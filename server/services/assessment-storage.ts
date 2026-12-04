import { and, count, eq } from 'drizzle-orm';
import { assessmentAttempt } from '../db/schema/index.ts';
import type { AccountTransaction } from './account-lock.ts';

export const maxAssessmentAttempts = 10_000;

export async function assessmentCapacity(tx: AccountTransaction, userId: string) {
  const [current] = await tx.select({ total: count() }).from(assessmentAttempt)
    .where(eq(assessmentAttempt.userId, userId));
  return { remaining: Math.max(0, maxAssessmentAttempts - current.total) };
}

export async function recordAttempt(
  tx: AccountTransaction, capacity: { remaining: number }, attempt: typeof assessmentAttempt.$inferInsert,
) {
  if (!capacity.remaining) {
    const [previous] = await tx.select({ id: assessmentAttempt.id }).from(assessmentAttempt).where(and(
      eq(assessmentAttempt.userId, attempt.userId), eq(assessmentAttempt.id, attempt.id),
    ));
    return previous ? 'duplicate' : 'attempt_limit';
  }
  const [inserted] = await tx.insert(assessmentAttempt).values(attempt).onConflictDoNothing()
    .returning({ id: assessmentAttempt.id });
  if (!inserted) return 'duplicate';
  capacity.remaining--;
  return 'applied';
}
