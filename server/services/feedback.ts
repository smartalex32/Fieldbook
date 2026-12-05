import { and, desc, eq, gt, sql } from 'drizzle-orm';
import { z } from 'zod';
import type { FeedbackSubmission } from '../../shared/contracts/feedback.ts';
import type { AppConfig } from '../config.ts';
import { feedbackReceipt } from '../db/schema/index.ts';
import { PlatformError, type Database } from '../http.ts';

const issueNumber = z.object({ number: z.int().positive() });
const issue = issueNumber.extend({
  title: z.string(),
  body: z.string().nullable(),
  pull_request: z.unknown().optional(),
  comments: z.int().nonnegative(),
  state: z.enum(['open', 'closed']),
});
const comment = z.object({ body: z.string().nullable() });
const issueMarkerPrefix = '<!-- fieldbook-feedback:';
const issueSubjects = {
  'course-request': 'Course request',
  'course-topic': 'Course topic',
  'lesson-error': 'Lesson error',
};
const normalizeTitle = (value: string) => value.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase();

async function fingerprint(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function publishFeedback(
  db: Database, config: NonNullable<AppConfig['feedback']>, origin: string, input: FeedbackSubmission,
) {
  const route = input.kind === 'course-request' ? null
    : `#course/${input.courseId}/${input.kind === 'lesson-error' ? input.lessonId : 'overview'}`;
  const title = `${issueSubjects[input.kind]}: ${input.summary}`;
  const normalizedTitle = normalizeTitle(title);
  const key = await fingerprint(JSON.stringify([route, normalizedTitle]));
  const issueMarker = `${issueMarkerPrefix}${key} -->`;
  const commentHash = await fingerprint(input.comment);
  const commentMarker = `<!-- fieldbook-feedback-comment:${commentHash} -->`;
  const contextLabel = input.kind === 'lesson-error' ? 'Lesson' : 'Course';
  const contextLink = route && `${contextLabel}: <${origin}/${route}>`;
  // Render user text literally, including Markdown syntax and mentions.
  const details = input.comment.split('\n').map(line => '    ' + line).join('\n');
  const report = [commentMarker, 'Submitted through Fieldbook.', details, contextLink].filter(Boolean).join('\n\n');
  const base = 'https://api.github.com/repos/' + config.repository + '/issues';
  const repository = config.repository.toLowerCase();
  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: 'Bearer ' + config.token,
    'Cache-Control': 'no-cache',
    'Content-Type': 'application/json',
    'User-Agent': 'Fieldbook',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  return db.transaction(async tx => {
    // Serialize the lookup and write for the same report across app instances.
    const lock = await tx.execute<{ acquired: boolean }>(sql`
      select pg_try_advisory_xact_lock(hashtextextended(${`fieldbook-feedback:${repository}:${key}`}, 0)) as acquired
    `);
    if (!lock.rows[0].acquired) {
      throw new PlatformError(409, 'feedback_pending', 'Matching feedback is being submitted. Try again in a moment.');
    }

    const result = (number: number, status: 'created' | 'commented' | 'duplicate') => ({
      number, url: `https://github.com/${config.repository}/issues/${number}`, status,
    });
    async function recordWrite(number: number, status: 'created' | 'commented') {
      await tx.insert(feedbackReceipt).values({ repository, feedbackKey: key, issueNumber: number, commentHash })
        .onConflictDoUpdate({ target: [
          feedbackReceipt.repository, feedbackReceipt.feedbackKey, feedbackReceipt.issueNumber, feedbackReceipt.commentHash,
        ], set: { receivedAt: sql`now()` } });
      return result(number, status);
    }

    // GitHub's issue and comment lists can lag behind a successful write.
    const cutoff = new Date(Date.now() - 2 * 60_000);
    const recent = await tx.select({ number: feedbackReceipt.issueNumber, commentHash: feedbackReceipt.commentHash })
      .from(feedbackReceipt).where(and(
        eq(feedbackReceipt.repository, repository), eq(feedbackReceipt.feedbackKey, key), gt(feedbackReceipt.receivedAt, cutoff),
      )).orderBy(desc(feedbackReceipt.receivedAt), desc(feedbackReceipt.issueNumber));
    const recentNumber = recent[0]?.number;
    if (recentNumber && recent.some(item => item.number === recentNumber && item.commentHash === commentHash)) {
      return result(recentNumber, 'duplicate');
    }

    const signal = AbortSignal.timeout(8_000);
    async function github<T>(path: string, schema: z.ZodType<T>, body?: object) {
      try {
        const response = await fetch(base + path, {
          headers, signal, redirect: 'error',
          ...(body && { method: 'POST', body: JSON.stringify(body) }),
        });
        if (!response.ok) throw new Error('GitHub request failed');
        return {
          data: schema.parse(await response.json()),
          hasNext: response.headers.get('Link')?.includes('rel="next"') ?? false,
        };
      } catch {
        throw new PlatformError(503, 'feedback_unavailable', 'Couldn’t send your feedback. Try again shortly.');
      }
    }

    async function find<T>(path: string, schema: z.ZodType<T>, matches: (item: T) => boolean, query = '') {
      for (let page = 1; ; page++) {
        const { data, hasNext } = await github(path + `?per_page=100&page=${page}` + query, z.array(schema));
        const match = data.find(matches);
        if (match || !hasNext) return match;
      }
    }

    const recentIssue = recentNumber ? (await github(`/${recentNumber}`, issue)).data : null;
    const existing = recentIssue?.state === 'open' ? recentIssue : await find('', issue, item => {
      if (item.pull_request || item.number === recentIssue?.number) return false;
      if (item.body?.startsWith(issueMarkerPrefix)) return item.body.startsWith(issueMarker);
      if (normalizeTitle(item.title) !== normalizedTitle) return false;
      return !route || (item.body?.match(/#course\/[a-z0-9-]+\/[a-z0-9-]+/g)?.includes(route) ?? false);
    }, '&state=open');
    if (existing) {
      const commentsPath = `/${existing.number}/comments`;
      // The issue has two marker lines separated by a blank line. A comment has one marker.
      const containsReport = (item: z.infer<typeof comment>) =>
        item.body?.split('\n', 3).includes(commentMarker) ?? false;
      if (containsReport(existing) || (existing.comments > 0 && await find(commentsPath, comment, containsReport))) {
        return result(existing.number, 'duplicate');
      }
      await github(commentsPath, z.object({ id: z.int().positive() }), {
        body: report,
      });
      return recordWrite(existing.number, 'commented');
    }

    const created = await github('', issueNumber, {
      title,
      body: [issueMarker, report].join('\n\n'),
    });
    return recordWrite(created.data.number, 'created');
  });
}
