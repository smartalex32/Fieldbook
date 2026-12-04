import { and, count, desc, eq } from 'drizzle-orm';
import type { z } from 'zod';
import type { suggestionStatus, suggestionWrite } from '../../shared/contracts/paths.ts';
import { pathSuggestion, user } from '../db/schema/index.ts';
import { PlatformError } from '../http.ts';
import type { Database } from '../http.ts';
import { auditCuration, insertDerivedDraft, requireKnownCourses } from './paths.ts';

type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];
type SuggestionStatus = z.infer<typeof suggestionStatus>;

const suggestionFields = {
  id: pathSuggestion.id,
  name: pathSuggestion.name,
  description: pathSuggestion.description,
  courseIds: pathSuggestion.courseIds,
  status: pathSuggestion.status,
  createdAt: pathSuggestion.createdAt,
  reviewedAt: pathSuggestion.reviewedAt,
};

export async function listOwnSuggestions(db: Database, userId: string) {
  return db.select(suggestionFields).from(pathSuggestion).where(eq(pathSuggestion.userId, userId))
    .orderBy(desc(pathSuggestion.createdAt), desc(pathSuggestion.id));
}

export async function submitSuggestion(
  db: Database, available: ReadonlySet<string>, userId: string, input: z.infer<typeof suggestionWrite>,
) {
  requireKnownCourses(input.courseIds, available);
  return db.transaction(async tx => {
    // Serialize quota checks for this account. Other learners can submit concurrently.
    const [account] = await tx.select({ id: user.id }).from(user).where(eq(user.id, userId)).for('no key update');
    if (!account) throw new PlatformError(401, 'unauthenticated', 'Sign in to continue.');
    const [{ open }] = await tx.select({ open: count() }).from(pathSuggestion)
      .where(and(eq(pathSuggestion.userId, userId), eq(pathSuggestion.status, 'open')));
    if (open >= 10) {
      throw new PlatformError(429, 'rate_limited', 'You can have up to 10 open suggestions.');
    }
    const [result] = await tx.insert(pathSuggestion).values({ ...input, userId }).returning({ id: pathSuggestion.id });
    return result;
  });
}

export async function listAdminSuggestions(db: Database, status?: SuggestionStatus) {
  return db.select({
    ...suggestionFields,
    convertedPathId: pathSuggestion.convertedPathId,
    submitter: { name: user.name },
  }).from(pathSuggestion).innerJoin(user, eq(pathSuggestion.userId, user.id))
    .where(status && eq(pathSuggestion.status, status))
    .orderBy(desc(pathSuggestion.createdAt), desc(pathSuggestion.id));
}

async function lockOpenSuggestion(tx: Transaction, id: string) {
  const [row] = await tx.select({
    id: pathSuggestion.id, name: pathSuggestion.name, description: pathSuggestion.description,
    courseIds: pathSuggestion.courseIds, status: pathSuggestion.status,
  }).from(pathSuggestion).where(eq(pathSuggestion.id, id)).for('update');
  if (!row) throw new PlatformError(404, 'not_found', 'Path suggestion not found.');
  if (row.status !== 'open') {
    throw new PlatformError(409, 'invalid_transition', 'This suggestion has already been reviewed.');
  }
  return row;
}

export async function dismissSuggestion(db: Database, actorId: string, id: string) {
  await db.transaction(async tx => {
    await lockOpenSuggestion(tx, id);
    await tx.update(pathSuggestion).set({ status: 'dismissed', reviewedBy: actorId, reviewedAt: new Date() })
      .where(eq(pathSuggestion.id, id));
    await auditCuration(tx, actorId, 'suggestion.dismiss', id);
  });
}

function suggestionSlug(name: string): string {
  return name.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'suggested-path';
}

export async function convertSuggestion(db: Database, available: ReadonlySet<string>, actorId: string, id: string) {
  return db.transaction(async tx => {
    const { name, description, courseIds } = await lockOpenSuggestion(tx, id);
    const slug = suggestionSlug(name);
    const draft = await insertDerivedDraft(tx, available, actorId, {
      slug, name, description, courseIds: courseIds.filter(courseId => available.has(courseId)),
    }, 'suggestion', '');
    await tx.update(pathSuggestion)
      .set({ status: 'converted', convertedPathId: draft.id, reviewedBy: actorId, reviewedAt: new Date() })
      .where(eq(pathSuggestion.id, id));
    await auditCuration(tx, actorId, 'suggestion.convert', id, { pathId: draft.id });
    return { ...draft, unknownCourseIds: courseIds.filter(courseId => !available.has(courseId)) };
  });
}
