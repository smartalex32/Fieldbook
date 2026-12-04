import { createHash } from 'node:crypto';
import type { z } from 'zod';
import type { CatalogIndex } from '../../shared/catalog-index.ts';
import type { importProgress } from '../../shared/contracts/learning.ts';
import { courseState, lessonCompletion } from '../db/schema/index.ts';
import type { Database } from '../http.ts';
import { lockAccount } from './account-lock.ts';
import { assessmentCapacity, recordAttempt } from './assessment-storage.ts';
import { lockCourse, scopeCourse } from './learning.ts';

// Stable across retries, even if the same records arrive in a newly exported file.
function importId(fields: (string | number)[]): string {
  const hash = createHash('sha256').update(JSON.stringify(fields)).digest();
  // RFC 9562 version 8 and RFC variant bits for a SHA-256-derived UUID.
  hash[6] = (hash[6] & 0x0f) | 0x80;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.toString('hex', 0, 16);
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

type Ignored = {
  kind: 'course' | 'lesson' | 'resume' | 'assessment';
  id: string;
  reason: 'unknown_course' | 'unknown_lesson' | 'unknown_assessment' | 'stale_epoch' | 'invalid' | 'attempt_limit';
};

export async function mergePortableProgress(
  db: Database, userId: string, catalog: CatalogIndex, { progress, epochs }: z.infer<typeof importProgress>,
) {
  return db.transaction(async tx => {
    await lockAccount(tx, userId);
    const now = new Date();
    const capacity = Object.keys(progress.latestScores).length
      ? await assessmentCapacity(tx, userId) : { remaining: 0 };
    // Portable files have one export timestamp and no per-record clocks.
    const at = new Date(Math.max(0, Math.min(Date.parse(progress.exportedAt), now.getTime())));
    const report = {
      lessons: { added: 0, kept: 0 }, attempts: { added: 0, duplicate: 0 },
      courses: [] as string[], ignored: [] as Ignored[],
    };
    const courseIds = [...new Set([
      ...Object.keys(progress.completion), ...Object.keys(progress.resume), ...Object.keys(progress.latestScores),
    ])].sort();

    for (const courseId of courseIds) {
      const ignore = (kind: Ignored['kind'], id: string, reason: Ignored['reason']) =>
        report.ignored.push({ kind, id, reason });
      const course = catalog.courses.find(item => item.id === courseId);
      if (!course) {
        ignore('course', courseId, 'unknown_course');
        continue;
      }
      const [existing] = await tx.select().from(courseState).where(scopeCourse(userId, courseId)).for('update');
      const confirmed = Object.hasOwn(epochs, courseId) ? epochs[courseId] : undefined;
      const current = existing?.epoch ?? 0;
      if (confirmed !== current) {
        ignore('course', courseId, confirmed !== undefined && confirmed < current ? 'stale_epoch' : 'invalid');
        continue;
      }

      const lessons = new Set(Object.hasOwn(progress.completion, courseId) ? progress.completion[courseId] : []);
      const resume = Object.hasOwn(progress.resume, courseId) ? progress.resume[courseId] : undefined;
      const scores = Object.entries(Object.hasOwn(progress.latestScores, courseId) ? progress.latestScores[courseId] : {});
      let accepted = false;
      let newActivity = false;

      for (const lessonId of lessons) {
        if (!course.lessonIds.includes(lessonId)) {
          ignore('lesson', lessonId, 'unknown_lesson');
          continue;
        }
        accepted = true;
        const opId = importId(['lesson', userId, courseId, lessonId, current]);
        const [added] = await tx.insert(lessonCompletion).values({
          userId, courseId, lessonId, opId, completed: true, changedAt: at, receivedAt: now, source: 'import',
        }).onConflictDoNothing().returning({ lessonId: lessonCompletion.lessonId });
        if (added) {
          report.lessons.added++;
          newActivity = true;
        } else report.lessons.kept++;
      }

      for (const [assessmentId, score] of scores) {
        const assessment = course.assessments.find(item => item.id === assessmentId);
        if (!assessment) {
          ignore('assessment', assessmentId, 'unknown_assessment');
          continue;
        }
        const isCurrent = score.revision === assessment.revision;
        if (score.revision > assessment.revision || score.total > 2147483647 ||
            (isCurrent && score.total !== assessment.questions.length)) {
          ignore('assessment', assessmentId, 'invalid');
          continue;
        }
        accepted = true;
        const id = importId(['assessment', userId, courseId, assessmentId, score.revision, score.correct, score.total]);
        const stored = await recordAttempt(tx, capacity, {
          ...score, id, userId, courseId, assessmentId, courseEpoch: current,
          submittedAt: at, receivedAt: now, scoredBy: 'client', source: 'import',
        });
        if (stored === 'attempt_limit') {
          ignore('assessment', assessmentId, 'attempt_limit');
        } else if (stored === 'applied') {
          report.attempts.added++;
          if (isCurrent) newActivity = true;
        } else report.attempts.duplicate++;
      }

      const validResume = resume !== undefined && course.lessonIds.includes(resume);
      if (resume !== undefined && !validResume) ignore('resume', resume, 'unknown_lesson');
      if (!accepted && !validResume) continue;

      report.courses.push(courseId);
      const state = existing ?? await lockCourse(tx, userId, courseId);
      const addResume = validResume && state.lastLessonId === null;
      if (newActivity || addResume) {
        await tx.update(courseState).set({
          lastLessonId: addResume ? resume : undefined,
          firstActivityAt: state.firstActivityAt ?? at,
          lastActivityAt: state.lastActivityAt === null || at > state.lastActivityAt ? at : undefined,
          updatedAt: now,
        }).where(scopeCourse(userId, courseId));
      }
    }
    return report;
  });
}
