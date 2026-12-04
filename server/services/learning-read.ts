import { createHash } from 'node:crypto';
import { and, asc, desc, eq, sql } from 'drizzle-orm';
import type { z } from 'zod';
import type { CatalogIndex } from '../../shared/catalog-index.ts';
import { timestamp } from '../../shared/contracts/common.ts';
import type { assessmentHistoryQuery, Snapshot } from '../../shared/contracts/learning.ts';
import { assessmentAttempt, courseState, lessonCompletion } from '../db/schema/index.ts';
import { PlatformError, type Database } from '../http.ts';
import type { AccountTransaction } from './account-lock.ts';

const { courseId, assessmentId, submittedAt, id, source, revision } = assessmentAttempt;
// Preserve PostgreSQL's microsecond precision in the pagination boundary.
const sortableTime = sql<string>`to_char(${submittedAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;
const cursorTime = /^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{6}Z$/;
const cursorId = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

type Attempt = typeof assessmentAttempt.$inferSelect;

export function catalogRevisions(catalog: CatalogIndex) {
  return new Map(catalog.courses.map(course => [
    course.id, new Map(course.assessments.map(item => [item.id, item.revision])),
  ]));
}

export function serializeAttempt(
  row: Attempt, currentEpoch: number | null, revisions: ReturnType<typeof catalogRevisions>,
) {
  return {
    id: row.id, courseId: row.courseId, assessmentId: row.assessmentId,
    revision: row.revision, correct: row.correct, total: row.total,
    submittedAt: row.submittedAt.toISOString(), scoredBy: row.scoredBy, source: row.source,
    current: row.courseEpoch === currentEpoch && row.revision === revisions.get(row.courseId)?.get(row.assessmentId),
  };
}

export async function buildSnapshot(tx: AccountTransaction, userId: string, catalog: CatalogIndex): Promise<Snapshot> {
  const states = await tx.select().from(courseState)
    .where(eq(courseState.userId, userId)).orderBy(asc(courseState.courseId));
  const completed = await tx.select().from(lessonCompletion)
    .where(and(eq(lessonCompletion.userId, userId), eq(lessonCompletion.completed, true)))
    .orderBy(asc(lessonCompletion.courseId), asc(lessonCompletion.lessonId));
  const candidates = await tx.selectDistinctOn([courseId, assessmentId, source, revision], {
    attempt: assessmentAttempt, at: sortableTime,
  }).from(assessmentAttempt).innerJoin(courseState, and(
    eq(courseState.userId, assessmentAttempt.userId),
    eq(courseState.courseId, courseId),
    eq(courseState.epoch, assessmentAttempt.courseEpoch),
  )).where(eq(assessmentAttempt.userId, userId))
    .orderBy(courseId, assessmentId, source, revision, desc(submittedAt), desc(id));

  const courses: Snapshot['courses'] = Object.fromEntries(states.map(state => [state.courseId, {
    epoch: state.epoch,
    lastLessonId: state.lastLessonId ?? undefined,
    lastActivityAt: state.lastActivityAt?.toISOString(),
    completed: [],
    latest: Object.create(null),
  }]));

  for (const row of completed) {
    courses[row.courseId]?.completed.push({ lessonId: row.lessonId, at: row.changedAt.toISOString() });
  }

  const revisions = catalogRevisions(catalog);
  // Older imported revisions are history-only. Server-scored attempts remain eligible
  // for latest within the epoch, with their revision visible to the client.
  const newest = candidates.sort((a, b) => {
    if (a.at !== b.at) return a.at > b.at ? -1 : 1;
    return a.attempt.id > b.attempt.id ? -1 : 1;
  });
  for (const { attempt: row } of newest) {
    const { latest } = courses[row.courseId];
    if (Object.hasOwn(latest, row.assessmentId)) continue;
    if (row.source === 'import' && row.revision !== revisions.get(row.courseId)?.get(row.assessmentId)) continue;
    latest[row.assessmentId] = {
      attemptId: row.id, revision: row.revision, correct: row.correct, total: row.total,
      scoredBy: row.scoredBy, submittedAt: row.submittedAt.toISOString(),
    };
  }

  const digest = createHash('sha256').update(JSON.stringify([userId, courses])).digest('hex');
  return { etag: `"${digest}"`, courses };
}

export function readSnapshot(db: Database, userId: string, catalog: CatalogIndex) {
  return db.transaction(tx => buildSnapshot(tx, userId, catalog), {
    isolationLevel: 'repeatable read', accessMode: 'read only',
  });
}

export async function readAttemptPage(
  db: Database, userId: string, catalog: CatalogIndex, query: z.infer<typeof assessmentHistoryQuery>,
) {
  let boundary;
  if (query.before !== undefined) {
    const [at, attemptId, extra] = query.before.split('|');
    if (extra !== undefined || !cursorTime.test(at) || at.startsWith('0000-') ||
        !timestamp.safeParse(at).success || !cursorId.test(attemptId ?? '')) {
      throw new PlatformError(400, 'invalid_request', 'The history cursor is invalid.');
    }
    boundary = sql`(${submittedAt}, ${id}) < (${at}::timestamptz, ${attemptId}::uuid)`;
  }
  const rows = await db.select({ attempt: assessmentAttempt, epoch: courseState.epoch, at: sortableTime })
    .from(assessmentAttempt).leftJoin(courseState, and(
      eq(courseState.userId, assessmentAttempt.userId), eq(courseState.courseId, courseId),
    )).where(and(
      eq(assessmentAttempt.userId, userId),
      query.courseId === undefined ? undefined : eq(courseId, query.courseId),
      query.assessmentId === undefined ? undefined : eq(assessmentId, query.assessmentId),
      boundary,
    )).orderBy(desc(submittedAt), desc(id)).limit(query.limit + 1);

  const revisions = catalogRevisions(catalog);
  const page = rows.slice(0, query.limit);
  const last = page.at(-1);
  return {
    attempts: page.map(row => serializeAttempt(row.attempt, row.epoch, revisions)),
    next: rows.length > query.limit && last ? `${last.at}|${last.attempt.id}` : undefined,
  };
}
