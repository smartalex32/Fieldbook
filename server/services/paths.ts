import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import type { z } from 'zod';
import type { CatalogIndex } from '../../shared/catalog-index.ts';
import type { PathDetail, PathSummary, pathExport, pathSeed, pathStatus, pathWrite } from '../../shared/contracts/paths.ts';
import { adminAuditEvent, learningPath, learningPathCourse, savedLearningPath } from '../db/schema/index.ts';
import { PlatformError } from '../http.ts';
import type { Database } from '../http.ts';

type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];
type PathWrite = z.infer<typeof pathWrite>;
type PathExport = z.infer<typeof pathExport>;
type PathSeed = z.infer<typeof pathSeed>;
type PathStatus = z.infer<typeof pathStatus>;
type PathRow = typeof learningPath.$inferSelect;

const orderedCourses = sql<string[]>`array(
  select ${learningPathCourse.courseId}
  from ${learningPathCourse}
  where ${learningPathCourse.pathId} = ${learningPath.id}
  order by ${learningPathCourse.position}
)`;

// Batch writers may claim multiple slugs. Give them a common lock order.
const lockPathBatch = sql`select pg_advisory_xact_lock(hashtext('fieldbook-path-batch'))`;

const pathFields = {
  id: learningPath.id,
  slug: learningPath.slug,
  name: learningPath.name,
  description: learningPath.description,
  courseIds: orderedCourses,
  status: learningPath.status,
  origin: learningPath.origin,
  version: learningPath.version,
  createdAt: learningPath.createdAt,
  updatedAt: learningPath.updatedAt,
  publishedAt: learningPath.publishedAt,
  archivedAt: learningPath.archivedAt,
};

type StoredPath = Pick<PathRow, Exclude<keyof typeof pathFields, 'courseIds'>> & { courseIds: string[] };

function summarize(path: StoredPath, courseIds: string[]): PathSummary {
  return {
    id: path.id, slug: path.slug, name: path.name, description: path.description,
    courseIds, updatedAt: path.updatedAt.toISOString(),
  };
}

export function catalogCourseIds(catalog: CatalogIndex): ReadonlySet<string> {
  return new Set(catalog.courses.map(course => course.id));
}

function detail(path: StoredPath, available: ReadonlySet<string>): PathDetail {
  return {
    ...summarize(path, path.courseIds),
    status: path.status,
    origin: path.origin,
    version: path.version,
    createdAt: path.createdAt.toISOString(),
    publishedAt: path.publishedAt?.toISOString(),
    archivedAt: path.archivedAt?.toISOString(),
    unavailableCourseIds: path.courseIds.filter(id => !available.has(id)),
  };
}

export function requireKnownCourses(courseIds: string[], available: ReadonlySet<string>, existing: string[] = []) {
  const unknownCourseIds = courseIds.filter(id => !available.has(id) && !existing.includes(id));
  if (unknownCourseIds.length) {
    throw new PlatformError(422, 'unknown_course', 'Choose courses from the current catalog.', { unknownCourseIds });
  }
}

function requireAvailableCourse(courseIds: string[], available: ReadonlySet<string>) {
  if (!courseIds.some(id => available.has(id))) {
    throw new PlatformError(422, 'empty_path', 'A published path needs at least one available course.');
  }
}

function notFound() {
  return new PlatformError(404, 'not_found', 'Learning path not found.');
}

export async function listPublishedPaths(db: Database, available: ReadonlySet<string>): Promise<PathSummary[]> {
  const rows = await db.select(pathFields).from(learningPath)
    .where(eq(learningPath.status, 'published')).orderBy(asc(learningPath.slug));
  return rows.map(row => summarize(row, row.courseIds.filter(id => available.has(id))));
}

export async function getPublishedPath(db: Database, available: ReadonlySet<string>, slug: string): Promise<PathSummary> {
  const [row] = await db.select(pathFields).from(learningPath)
    .where(eq(learningPath.slug, slug));
  if (!row || row.status === 'draft') throw notFound();
  if (row.status === 'archived') throw new PlatformError(404, 'path_archived', 'This learning path is archived.');
  return summarize(row, row.courseIds.filter(id => available.has(id)));
}

export async function listSavedPaths(db: Database, userId: string): Promise<string[]> {
  const rows = await db.select({ id: savedLearningPath.pathId }).from(savedLearningPath)
    .innerJoin(learningPath, eq(learningPath.id, savedLearningPath.pathId))
    .where(and(eq(savedLearningPath.userId, userId), eq(learningPath.status, 'published')))
    .orderBy(asc(savedLearningPath.createdAt), asc(savedLearningPath.pathId));
  return rows.map(row => row.id);
}

export async function savePath(db: Database, userId: string, pathId: string) {
  await db.transaction(async tx => {
    const [path] = await tx.select({ id: learningPath.id }).from(learningPath)
      .where(and(eq(learningPath.id, pathId), eq(learningPath.status, 'published'))).for('share');
    if (!path) throw notFound();
    await tx.insert(savedLearningPath).values({ userId, pathId }).onConflictDoNothing();
  });
}

export async function unsavePath(db: Database, userId: string, pathId: string) {
  await db.delete(savedLearningPath).where(and(eq(savedLearningPath.pathId, pathId), eq(savedLearningPath.userId, userId)));
}

export async function listAdminPaths(db: Database, available: ReadonlySet<string>, status?: PathStatus) {
  const rows = await db.select(pathFields).from(learningPath)
    .where(status && eq(learningPath.status, status)).orderBy(asc(learningPath.slug));
  return rows.map(row => detail(row, available));
}

async function readPath(db: Database | Transaction, id: string): Promise<StoredPath> {
  const [row] = await db.select(pathFields).from(learningPath).where(eq(learningPath.id, id));
  if (!row) throw notFound();
  return row;
}

export async function getAdminPath(db: Database, available: ReadonlySet<string>, id: string) {
  return detail(await readPath(db, id), available);
}

async function lockVersion(tx: Transaction, available: ReadonlySet<string>, id: string, version: number) {
  // Acquire the parent lock first. A separate read then sees course rows committed by an editor we waited for.
  const [locked] = await tx.select({ id: learningPath.id }).from(learningPath)
    .where(eq(learningPath.id, id)).for('update');
  if (!locked) throw notFound();
  const current = await readPath(tx, id);
  if (current.version !== version) {
    throw new PlatformError(409, 'version_conflict', 'The path changed. Reload the latest version.', detail(current, available));
  }
  return current;
}

async function insertCourses(tx: Transaction, id: string, courseIds: string[]) {
  if (courseIds.length) {
    await tx.insert(learningPathCourse).values(courseIds.map((courseId, position) => ({ pathId: id, courseId, position })));
  }
}

type InsertPath = Omit<typeof learningPath.$inferInsert, 'id'> & { courseIds: string[] };

async function tryInsertPath(tx: Transaction, { courseIds, ...fields }: InsertPath) {
  const [row] = await tx.insert(learningPath).values(fields).onConflictDoNothing().returning();
  if (!row) return undefined;
  await insertCourses(tx, row.id, courseIds);
  return { ...row, courseIds };
}

export async function auditCuration(
  tx: Transaction, actorId: string, action: string, targetId: string, detail?: { pathId: string },
) {
  await tx.insert(adminAuditEvent).values({ actorId, action, targetId, detail });
}

export async function createPath(db: Database, available: ReadonlySet<string>, actorId: string, input: PathWrite) {
  requireKnownCourses(input.courseIds, available);
  return db.transaction(async tx => {
    const row = await tryInsertPath(tx, { ...input, origin: 'admin', createdBy: actorId, updatedBy: actorId });
    if (!row) throw new PlatformError(409, 'slug_taken', 'That path URL is already in use.');
    await auditCuration(tx, actorId, 'path.create', row.id);
    return detail(row, available);
  });
}

function isSlugConflict(error: unknown): boolean {
  const cause = error instanceof Error ? error.cause : undefined;
  return typeof cause === 'object' && cause !== null && 'code' in cause && cause.code === '23505'
    && 'constraint' in cause && cause.constraint === 'learning_path_slug_unique';
}

export async function updatePath(
  db: Database, available: ReadonlySet<string>, actorId: string, id: string, input: PathWrite & { version: number },
) {
  try {
    return await db.transaction(async tx => {
      const { courseIds, version, ...fields } = input;
      const current = await lockVersion(tx, available, id, version);
      requireKnownCourses(courseIds, available, current.courseIds);
      if (current.status === 'published') requireAvailableCourse(courseIds, available);

      const [row] = await tx.update(learningPath)
        .set({ ...fields, version: version + 1, updatedAt: new Date(), updatedBy: actorId })
        .where(and(eq(learningPath.id, id), eq(learningPath.version, version))).returning();
      await tx.delete(learningPathCourse).where(eq(learningPathCourse.pathId, id));
      await insertCourses(tx, id, courseIds);
      await auditCuration(tx, actorId, 'path.update', id);
      return detail({ ...row, courseIds }, available);
    });
  } catch (error) {
    if (isSlugConflict(error)) throw new PlatformError(409, 'slug_taken', 'That path URL is already in use.');
    throw error;
  }
}

const transitions = {
  publish: { from: ['draft'], to: 'published' },
  archive: { from: ['draft', 'published'], to: 'archived' },
  unarchive: { from: ['archived'], to: 'draft' },
} satisfies Record<string, { from: PathStatus[]; to: PathStatus }>;

export async function transitionPath(
  db: Database, available: ReadonlySet<string>, actorId: string, id: string, version: number,
  action: keyof typeof transitions,
) {
  return db.transaction(async tx => {
    const current = await lockVersion(tx, available, id, version);
    const transition: { from: PathStatus[]; to: PathStatus } = transitions[action];
    if (!transition.from.includes(current.status)) {
      throw new PlatformError(409, 'invalid_transition', 'That action is unavailable for the current path status.');
    }
    const now = new Date();
    if (action === 'publish') requireAvailableCourse(current.courseIds, available);
    const [row] = await tx.update(learningPath).set({
      status: transition.to, version: version + 1, updatedAt: now, updatedBy: actorId,
      publishedAt: action === 'publish' ? now : action === 'unarchive' ? null : current.publishedAt,
      archivedAt: action === 'archive' ? now : null,
    }).where(and(eq(learningPath.id, id), eq(learningPath.version, version))).returning();
    await auditCuration(tx, actorId, `path.${action}`, id);
    return detail({ ...row, courseIds: current.courseIds }, available);
  });
}

export async function insertDerivedDraft(
  tx: Transaction, available: ReadonlySet<string>, actorId: string, input: PathWrite,
  origin: 'admin' | 'import' | 'suggestion', suffix: string,
) {
  for (let attempt = 0; attempt < 1000; attempt += 1) {
    let ending = suffix;
    if (origin === 'import') {
      ending = attempt === 0 ? '' : attempt === 1 ? '-imported' : `-imported-${attempt}`;
    } else if (attempt > 0) {
      ending = `${suffix}-${attempt + 1}`;
    }
    const slug = input.slug.slice(0, 160 - ending.length).replace(/-+$/, '') + ending;
    const row = await tryInsertPath(tx, { ...input, slug, origin, createdBy: actorId, updatedBy: actorId });
    if (row) return detail(row, available);
  }
  throw new PlatformError(409, 'slug_taken', 'Could not find an available path URL.');
}

export async function duplicatePath(db: Database, available: ReadonlySet<string>, actorId: string, id: string) {
  return db.transaction(async tx => {
    const { slug, name, description, courseIds } = await readPath(tx, id);
    const draft = await insertDerivedDraft(tx, available, actorId, { slug, name, description, courseIds }, 'admin', '-copy');
    await auditCuration(tx, actorId, 'path.duplicate', id, { pathId: draft.id });
    return draft;
  });
}

export async function exportPaths(db: Database, ids?: string[]): Promise<PathExport> {
  const rows = await db.select({
    slug: learningPath.slug, name: learningPath.name, description: learningPath.description,
    courseIds: orderedCourses, status: learningPath.status,
  }).from(learningPath).where(ids && inArray(learningPath.id, ids)).orderBy(asc(learningPath.slug)).limit(101);
  if (!rows.length || (ids && rows.length !== ids.length)) throw notFound();
  if (rows.length > 100) throw new PlatformError(400, 'invalid_request', 'Select at most 100 paths to export.');
  return { format: 'fieldbook-paths', version: 1, paths: rows };
}

export async function importPaths(db: Database, available: ReadonlySet<string>, actorId: string, input: PathExport) {
  const unknown = input.paths.flatMap(({ slug, courseIds }, index) => {
    const unknownCourseIds = courseIds.filter(id => !available.has(id));
    return unknownCourseIds.length ? [{ path: ['paths', String(index), 'courseIds'], slug, unknownCourseIds }] : [];
  });
  if (unknown.length) {
    throw new PlatformError(422, 'unknown_course', 'Some path definitions use unavailable courses.', unknown);
  }
  return db.transaction(async tx => {
    await tx.execute(lockPathBatch);
    const results = [];
    for (const { slug, name, description, courseIds } of input.paths) {
      const draft = await insertDerivedDraft(tx, available, actorId, { slug, name, description, courseIds }, 'import', '');
      await auditCuration(tx, actorId, 'path.import', draft.id);
      results.push({ path: draft, unknownCourseIds: [] });
    }
    return { results };
  });
}

export async function seedPaths(db: Database, available: ReadonlySet<string>, seeds: PathSeed[]) {
  for (const { courseIds } of seeds) {
    requireKnownCourses(courseIds, available);
    requireAvailableCourse(courseIds, available);
  }
  return db.transaction(async tx => {
    await tx.execute(lockPathBatch);
    let inserted = 0;
    for (const { seedKey, ...seed } of seeds) {
      const row = await tryInsertPath(tx, { ...seed, seedKey, origin: 'seed', status: 'published', publishedAt: new Date() });
      if (row) inserted += 1;
    }
    return { inserted, skipped: seeds.length - inserted };
  });
}
