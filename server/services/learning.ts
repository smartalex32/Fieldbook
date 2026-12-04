import { and, eq, inArray, sql } from 'drizzle-orm';
import type { z } from 'zod';
import type { CatalogIndex } from '../../shared/catalog-index.ts';
import { epoch, type LearningOperation, type OperationResult, type resetLearning } from '../../shared/contracts/learning.ts';
import { clampOccurredAt, compareEpoch, isNewerLessonChange, scoreSubmission } from '../../shared/learning/merge.ts';
import { adminAuditEvent, courseState, learningOperationReceipt, lessonCompletion, rateLimit } from '../db/schema/index.ts';
import { PlatformError, type Database } from '../http.ts';
import { lockAccount, type AccountTransaction } from './account-lock.ts';
import { buildSnapshot } from './learning-read.ts';
import { assessmentCapacity, recordAttempt } from './assessment-storage.ts';

const day = 86_400_000;
const dailyOperationLimit = 2_500;
const offlineWindow = 30 * day;
const clockSkew = 5 * 60_000;

export type CourseState = typeof courseState.$inferSelect;

export function scopeCourse(userId: string, courseId: string) {
  return and(eq(courseState.userId, userId), eq(courseState.courseId, courseId));
}

export async function lockCourse(tx: AccountTransaction, userId: string, courseId: string) {
  await tx.insert(courseState).values({ userId, courseId }).onConflictDoNothing();
  const [state] = await tx.select().from(courseState).where(scopeCourse(userId, courseId)).for('update');
  return state;
}

export async function recordActivity(
  tx: AccountTransaction, state: CourseState, at: Date, now: Date, lessonId?: string,
) {
  if (state.lastActivityAt !== null && at <= state.lastActivityAt) return false;
  await tx.update(courseState).set({
    lastLessonId: lessonId,
    lastActivityAt: at,
    firstActivityAt: state.firstActivityAt ?? at,
    updatedAt: now,
  }).where(scopeCourse(state.userId, state.courseId));
  return true;
}

async function applyOperation(
  tx: AccountTransaction, userId: string, op: LearningOperation, catalog: CatalogIndex, now: Date,
  capacity: { remaining: number },
): Promise<OperationResult> {
  const { courseId, opId } = op;
  const result = (status: OperationResult['status'], reason?: OperationResult['reason']): OperationResult =>
    reason ? { opId, status, reason } : { opId, status };

  const occurredAt = Date.parse(op.occurredAt);
  if (occurredAt < now.getTime() - offlineWindow) return result('rejected', 'expired');
  if (occurredAt > now.getTime() + clockSkew) return result('rejected', 'invalid');

  const [receipt] = await tx.insert(learningOperationReceipt).values({ userId, opId, receivedAt: now })
    .onConflictDoNothing().returning({ opId: learningOperationReceipt.opId });
  if (!receipt) return result('duplicate');

  const course = catalog.courses.find(item => item.id === courseId);
  if (!course) return result('rejected', 'unknown_course');

  // Check the epoch before inserting a course row, so rejected writes don't change the snapshot.
  const [existing] = await tx.select().from(courseState).where(scopeCourse(userId, courseId)).for('update');
  const epochMatch = compareEpoch(op.epoch, existing?.epoch ?? 0);
  if (epochMatch === 'stale_epoch') return result('stale_epoch');
  if (epochMatch === 'invalid') return result('rejected', 'invalid');

  const at = clampOccurredAt(op.occurredAt, now);
  if (op.type === 'assessment.submit') {
    const assessment = course.assessments.find(item => item.id === op.assessmentId);
    if (!assessment) return result('rejected', 'unknown_assessment');
    const correct = scoreSubmission(assessment, op);
    if (correct === null) return result('rejected', 'invalid');

    const stored = await recordAttempt(tx, capacity, {
      userId, id: op.attemptId, courseId, assessmentId: op.assessmentId, revision: op.revision,
      correct, total: op.total, submittedAt: at, receivedAt: now, courseEpoch: op.epoch,
      scoredBy: 'server', source: 'app',
    });
    if (stored === 'duplicate') return result('duplicate');
    if (stored === 'attempt_limit') return result('rejected', 'attempt_limit');

    await recordActivity(tx, existing ?? await lockCourse(tx, userId, courseId), at, now);
    return result('applied');
  }

  const { lessonId } = op;
  if (!course.lessonIds.includes(lessonId)) return result('rejected', 'unknown_lesson');
  const state = existing ?? await lockCourse(tx, userId, courseId);

  if (op.type === 'course.visit') {
    return result(await recordActivity(tx, state, at, now, lessonId) ? 'applied' : 'superseded');
  }

  const [previous] = await tx.select().from(lessonCompletion).where(and(
    eq(lessonCompletion.userId, userId), eq(lessonCompletion.courseId, courseId), eq(lessonCompletion.lessonId, lessonId),
  ));
  const change = { changedAt: at, opId };
  if (previous && !isNewerLessonChange(change, previous)) return result('superseded');
  const update = { ...change, completed: op.completed, source: 'app' as const, receivedAt: now };
  await tx.insert(lessonCompletion).values({ ...update, userId, courseId, lessonId }).onConflictDoUpdate({
    target: [lessonCompletion.userId, lessonCompletion.courseId, lessonCompletion.lessonId], set: update,
  });
  return result('applied');
}

export async function applyOperations(db: Database, userId: string, catalog: CatalogIndex, ops: LearningOperation[]) {
  return db.transaction(async tx => {
    await lockAccount(tx, userId);
    const now = new Date();
    const key = 'fieldbook:ops:' + Math.floor(now.getTime() / day) + ':' + userId;
    const [budget] = await tx.insert(rateLimit).values({
      id: crypto.randomUUID(), key, count: ops.length, lastRequest: now.getTime(),
    }).onConflictDoUpdate({
      target: rateLimit.key,
      set: { count: sql`${rateLimit.count} + ${ops.length}`, lastRequest: now.getTime() },
      setWhere: sql`${rateLimit.count} + ${ops.length} <= ${dailyOperationLimit}`,
    }).returning({ key: rateLimit.key });
    if (!budget) throw new PlatformError(429, 'rate_limited', 'Today’s learning sync limit was reached.');
    const capacity = ops.some(op => op.type === 'assessment.submit')
      ? await assessmentCapacity(tx, userId) : { remaining: 0 };
    const results: OperationResult[] = [];
    for (const op of ops) {
      results.push(await tx.transaction(savepoint => applyOperation(savepoint, userId, op, catalog, now, capacity)));
    }
    const { etag } = await buildSnapshot(tx, userId, catalog);
    return { results, etag };
  });
}

export async function resetProgress(
  db: Database, userId: string, catalog: CatalogIndex, reset: z.infer<typeof resetLearning>,
) {
  if (reset.scope === 'course' && !catalog.courses.some(course => course.id === reset.courseId)) {
    throw new PlatformError(422, 'unknown_course', 'This course is unavailable.');
  }
  return db.transaction(async tx => {
    await lockAccount(tx, userId);
    const states = reset.scope === 'all'
      ? await tx.select({ courseId: courseState.courseId }).from(courseState).where(eq(courseState.userId, userId))
      : [];
    const courseIds = reset.scope === 'course' ? [reset.courseId] : [...new Set([
      ...catalog.courses.map(course => course.id), ...states.map(state => state.courseId),
    ])].sort();
    if (!courseIds.length) return { epochs: {} };

    await tx.insert(courseState).values(courseIds.map(courseId => ({ userId, courseId }))).onConflictDoNothing();
    const selected = and(eq(courseState.userId, userId), inArray(courseState.courseId, courseIds));
    const locked = await tx.select({ epoch: courseState.epoch }).from(courseState).where(selected).for('update');
    if (locked.some(state => state.epoch === epoch.maxValue)) {
      throw new PlatformError(409, 'version_conflict', 'This progress version cannot be incremented.');
    }
    const now = new Date();
    const updated = await tx.update(courseState).set({
      epoch: sql`${courseState.epoch} + 1`, lastLessonId: null, firstActivityAt: null,
      lastActivityAt: null, resetAt: now, updatedAt: now,
    }).where(selected).returning({ courseId: courseState.courseId, epoch: courseState.epoch });
    await tx.delete(lessonCompletion).where(and(
      eq(lessonCompletion.userId, userId), inArray(lessonCompletion.courseId, courseIds),
    ));
    await tx.insert(adminAuditEvent).values({
      actorId: userId, targetUserId: userId, action: 'progress.reset',
      targetId: reset.scope === 'course' ? reset.courseId : null,
      detail: { scope: reset.scope },
    });
    return { epochs: Object.fromEntries(updated.map(state => [state.courseId, state.epoch])) };
  });
}
