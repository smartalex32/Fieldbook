import { asc, desc, eq } from 'drizzle-orm';
import {
  account, assessmentAttempt, courseState, lessonCompletion, pathSuggestion, savedLearningPath, user, userPreference,
} from '../db/schema/index.ts';
import type { CatalogIndex } from '../../shared/catalog-index.ts';
import { epoch, type Preferences } from '../../shared/contracts/learning.ts';
import { PlatformError, type Database } from '../http.ts';
import { lockAccount } from './account-lock.ts';
import { catalogRevisions, serializeAttempt } from './learning-read.ts';

function serializePreferences(row: typeof userPreference.$inferSelect | undefined): Preferences {
  return row ? {
    interests: row.interests, experienceLevel: row.experienceLevel, goals: row.goals,
    version: row.version, updatedAt: row.updatedAt.toISOString(),
  } : { interests: [], experienceLevel: null, goals: [], version: 0, updatedAt: null };
}

export async function getPreferences(db: Database, userId: string) {
  const [row] = await db.select().from(userPreference).where(eq(userPreference.userId, userId));
  return serializePreferences(row);
}

export async function putPreferences(db: Database, userId: string, input: Omit<Preferences, 'updatedAt'>) {
  return db.transaction(async tx => {
    await lockAccount(tx, userId);
    const [existing] = await tx.select().from(userPreference).where(eq(userPreference.userId, userId));
    const current = serializePreferences(existing);
    if (input.version !== current.version || current.version === epoch.maxValue) {
      throw new PlatformError(409, 'version_conflict', 'Preferences changed. Refresh and try again.', current);
    }
    const values = { ...input, version: current.version + 1, updatedAt: new Date() };
    const [row] = await tx.insert(userPreference).values({ userId, ...values }).onConflictDoUpdate({
      target: userPreference.userId, set: values,
    }).returning();
    return serializePreferences(row);
  });
}

export async function exportAccount(db: Database, userId: string, catalog: CatalogIndex) {
  return db.transaction(async tx => {
    const [profile] = await tx.select({
      id: user.id, name: user.name, email: user.email, emailVerified: user.emailVerified, image: user.image,
      createdAt: user.createdAt, updatedAt: user.updatedAt,
    }).from(user).where(eq(user.id, userId));
    if (!profile) throw new PlatformError(401, 'unauthenticated', 'Sign in to continue.');

    const providers = await tx.selectDistinct({ id: account.providerId })
      .from(account).where(eq(account.userId, userId)).orderBy(account.providerId);
    const courses = await tx.select({
      courseId: courseState.courseId, epoch: courseState.epoch, lastLessonId: courseState.lastLessonId,
      lastActivityAt: courseState.lastActivityAt, firstActivityAt: courseState.firstActivityAt,
      resetAt: courseState.resetAt, updatedAt: courseState.updatedAt,
    }).from(courseState).where(eq(courseState.userId, userId)).orderBy(courseState.courseId);
    const completions = await tx.select({
      courseId: lessonCompletion.courseId, lessonId: lessonCompletion.lessonId,
      completed: lessonCompletion.completed, changedAt: lessonCompletion.changedAt, source: lessonCompletion.source,
    }).from(lessonCompletion).where(eq(lessonCompletion.userId, userId))
      .orderBy(asc(lessonCompletion.courseId), asc(lessonCompletion.lessonId));
    const attempts = await tx.select().from(assessmentAttempt).where(eq(assessmentAttempt.userId, userId))
      .orderBy(desc(assessmentAttempt.submittedAt), desc(assessmentAttempt.id));
    const [preference] = await tx.select().from(userPreference).where(eq(userPreference.userId, userId));
    const savedPaths = await tx.select({ pathId: savedLearningPath.pathId, createdAt: savedLearningPath.createdAt })
      .from(savedLearningPath).where(eq(savedLearningPath.userId, userId))
      .orderBy(savedLearningPath.createdAt, savedLearningPath.pathId);
    const suggestions = await tx.select({
      id: pathSuggestion.id, name: pathSuggestion.name, description: pathSuggestion.description,
      courseIds: pathSuggestion.courseIds, status: pathSuggestion.status, convertedPathId: pathSuggestion.convertedPathId,
      reviewedAt: pathSuggestion.reviewedAt, createdAt: pathSuggestion.createdAt,
    }).from(pathSuggestion).where(eq(pathSuggestion.userId, userId))
      .orderBy(pathSuggestion.createdAt, pathSuggestion.id);
    const revisions = catalogRevisions(catalog);
    const epochs = new Map(courses.map(course => [course.courseId, course.epoch]));

    return {
      profile: { ...profile, providers: providers.map(provider => provider.id) },
      progress: { courses, completions },
      attempts: attempts.map(row => ({
        ...serializeAttempt(row, epochs.get(row.courseId) ?? null, revisions),
        courseEpoch: row.courseEpoch,
      })),
      preferences: serializePreferences(preference), savedPaths, suggestions,
    };
  }, { isolationLevel: 'repeatable read', accessMode: 'read only' });
}

export async function deleteAccount(db: Database, userId: string) {
  await db.transaction(async tx => {
    // The foreign keys remove every session and user-owned record in the same transaction.
    await tx.delete(user).where(eq(user.id, userId));
  });
}
