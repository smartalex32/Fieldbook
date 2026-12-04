import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Hono } from 'hono';
import pg from 'pg';
import { loadPathSeeds } from '../server/cli/seed-paths.ts';
import * as schema from '../server/db/schema/index.ts';
import { PlatformError } from '../server/http.ts';
import { createPathRoutes } from '../server/routes/paths.ts';
import { catalogCourseIds, seedPaths } from '../server/services/paths.ts';
import { projectCatalog } from '../scripts/build-catalog-index.mjs';
import { snapshot } from '../shared/contracts/learning.ts';
import { pathDetail, pathExport, pathSummary } from '../shared/contracts/paths.ts';
import { pathProgress, courseProgressById } from '../shared/learning/progress.ts';
import { catalog } from '../src/courses.js';

const databaseUrl = process.env.FIELDBOOK_PATHS_TEST_DATABASE_URL;
const migrationsFolder = fileURLToPath(new URL('../server/db/migrations', import.meta.url));
const fullCatalog = projectCatalog(catalog);
const restrictedCatalog = { ...fullCatalog, courses: fullCatalog.courses.filter(item => item.id !== 'rf-electromagnetic-engineering') };
const admin = { id: 'curator', name: 'Curator', email: 'curator@example.test', isAdmin: true, fresh: true };
const learner = { id: 'learner', name: 'Learner', email: 'learner@example.test', isAdmin: false, fresh: true };
const second = { id: 'other', name: 'Other learner', email: 'other@example.test', isAdmin: false, fresh: true };
const pathBody = { slug: 'waves', name: 'Waves', description: 'Measure and interpret signals.', courseIds: ['radar', 'rf-electromagnetic-engineering'] };
const missingId = 'b69ed2c3-9305-49fc-9b90-d59ebe2dac33';

async function setupDatabase(t) {
  const adminPool = new pg.Pool({ connectionString: databaseUrl });
  const dbName = `fieldbook_path_test_${crypto.randomUUID().replaceAll('-', '')}`;
  try {
    await adminPool.query(`create database ${dbName}`);
  } finally {
    await adminPool.end();
  }
  const url = new URL(databaseUrl);
  url.pathname = `/${dbName}`;
  const pool = new pg.Pool({ connectionString: url.href });
  t.after(async () => {
    await pool.end();
    const cleanup = new pg.Pool({ connectionString: databaseUrl });
    try {
      await cleanup.query(`drop database ${dbName}`);
    } finally {
      await cleanup.end();
    }
  });
  const db = drizzle(pool, { schema });
  await migrate(db, { migrationsFolder });
  await db.insert(schema.user).values([admin, learner, second].map(({ id, name, email }) => ({ id, name, email })));
  return db;
}

test('path routes and curation against PostgreSQL', { skip: !databaseUrl && 'Set FIELDBOOK_PATHS_TEST_DATABASE_URL to an isolated PostgreSQL test server' }, async t => {
  const db = await setupDatabase(t);
  const routes = createPathRoutes();
  // Simulate the platform's authenticated request context while exercising the real route guards and SQL.
  routes.onError((error, context) => {
    if (!(error instanceof PlatformError)) throw error;
    return context.json({ error: { code: error.code, message: error.message, details: error.details } }, error.status);
  });
  function app(actor, index, guestAccess) {
    const instance = new Hono();
    instance.use('*', async (context, next) => {
      context.set('db', db);
      context.set('actor', actor);
      context.set('catalog', index);
      context.set('guestAccess', guestAccess);
      await next();
    });
    return instance.route('/', routes);
  }
  async function request(method, path, {
    actor = null, expectedAccount = actor?.id, body, index = fullCatalog, guestAccess = true,
  } = {}) {
    const headers = new Headers({ 'content-type': 'application/json' });
    if (expectedAccount) headers.set('X-Fieldbook-Account', expectedAccount);
    const response = await app(actor, index, guestAccess).request(path, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, body: response.status === 204 ? undefined : await response.json() };
  }
  async function expect(status, method, path, options) {
    const result = await request(method, path, options);
    assert.equal(result.status, status, JSON.stringify(result.body));
    return result.body;
  }
  const mutate = (status, method, path, body, options) => expect(status, method, path, { actor: admin, body, ...options });

  await t.test('every private and admin route enforces account, role and fresh mutation checks', async () => {
    const seen = new Set();
    for (const route of routes.routes.filter(item => item.path.startsWith('/api/admin/') || item.path.startsWith('/api/me/'))) {
      const key = route.method + route.path;
      if (seen.has(key)) continue;
      seen.add(key);
      const path = route.path.replace(/:\w+/g, missingId);
      assert.equal((await expect(401, route.method, path)).error.code, 'unauthenticated');
      if (path.startsWith('/api/admin/')) {
        assert.equal((await expect(403, route.method, path, { actor: learner })).error.code, 'forbidden');
        if (route.method !== 'GET') {
          assert.equal((await expect(403, route.method, path, {
            actor: { ...admin, fresh: false },
          })).error.code, 'fresh_session_required');
        }
      }
      if (route.method !== 'GET') {
        assert.equal((await expect(409, route.method, path, {
          actor: path.startsWith('/api/admin/') ? admin : learner, expectedAccount: 'previous-account',
        })).error.code, 'account_changed');
      }
    }
    for (const path of ['/api/paths', '/api/paths/waves']) {
      assert.equal((await expect(403, 'GET', path, { guestAccess: false })).error.code, 'guest_access_disabled');
    }
  });

  let path;
  let copy;
  await t.test('draft, publication, concurrent edit, ordering and saved-path lifecycle', async () => {
    const empty = await mutate(201, 'POST', '/api/admin/paths', { ...pathBody, slug: 'empty', courseIds: [] });
    assert.equal((await mutate(422, 'POST', `/api/admin/paths/${empty.id}/publish`, { version: 1 })).error.code, 'empty_path');
    assert.equal((await mutate(422, 'POST', '/api/admin/paths', { ...pathBody, courseIds: ['unknown'] })).error.code, 'unknown_course');
    assert.equal((await mutate(422, 'POST', '/api/admin/paths', { ...pathBody, courseIds: ['radar', 'radar'] })).error.code, 'duplicate_course');
    assert.equal((await mutate(400, 'POST', '/api/admin/paths', { ...pathBody, createdBy: learner.id })).error.code, 'invalid_request');
    assert.equal((await mutate(400, 'POST', '/api/admin/paths', { ...pathBody, name: 'nul\0text' })).error.code, 'invalid_request');
    assert.equal((await mutate(413, 'POST', '/api/admin/paths', { ...pathBody, description: 'x'.repeat(33 * 1024) })).error.code, 'too_large');
    path = pathDetail.parse(await mutate(201, 'POST', '/api/admin/paths', pathBody));
    const adminPath = `/api/admin/paths/${path.id}`;
    const savedPath = `/api/me/saved-paths/${path.id}`;
    await expect(404, 'GET', '/api/paths/waves');
    await expect(404, 'PUT', savedPath, { actor: learner });
    assert.equal((await mutate(409, 'POST', '/api/admin/paths', pathBody)).error.code, 'slug_taken');
    assert.equal((await mutate(409, 'PUT', adminPath, { ...pathBody, slug: 'empty', version: 1 })).error.code, 'slug_taken');

    path = await mutate(200, 'POST', adminPath + '/publish', { version: 1 });
    assert.equal(path.version, 2);
    assert.equal(path.status, 'published');
    assert.ok(path.publishedAt);
    assert.equal((await mutate(409, 'POST', adminPath + '/publish', { version: 2 })).error.code, 'invalid_transition');
    const summary = await expect(200, 'GET', '/api/paths/waves', { guestAccess: false, actor: learner });
    assert.deepEqual(pathSummary.parse(summary).courseIds, pathBody.courseIds);
    await expect(204, 'PUT', savedPath, { actor: learner });
    await expect(204, 'PUT', savedPath, { actor: learner });
    assert.deepEqual(await expect(200, 'GET', '/api/me/saved-paths', { actor: learner }), { pathIds: [path.id] });
    await expect(204, 'DELETE', savedPath, { actor: second });
    assert.deepEqual(await expect(200, 'GET', '/api/me/saved-paths', { actor: second }), { pathIds: [] });
    assert.deepEqual(await expect(200, 'GET', '/api/me/saved-paths', { actor: admin }), { pathIds: [] });

    const radarLesson = fullCatalog.courses.find(item => item.id === 'radar').lessonIds[0];
    const [persisted] = await db.insert(schema.lessonCompletion).values({
      userId: learner.id, courseId: 'radar', lessonId: radarLesson, completed: true,
      changedAt: new Date('2026-12-04T10:00:00Z'), opId: crypto.randomUUID(), source: 'app',
    }).returning();

    const race = await Promise.all([
      request('PUT', adminPath, { actor: admin, body: { ...pathBody, courseIds: [...pathBody.courseIds].reverse(), version: 2 } }),
      request('PUT', adminPath, { actor: admin, body: { ...pathBody, courseIds: ['digital-signal-processing', 'radar'], version: 2 } }),
    ]);
    const winner = race.find(item => item.status === 200);
    const stale = race.find(item => item.status === 409);
    assert.ok(winner && stale, JSON.stringify(race));
    assert.equal(stale.body.error.code, 'version_conflict');
    assert.deepEqual(stale.body.error.details, winner.body);
    assert.deepEqual((await expect(200, 'GET', '/api/paths/waves')).courseIds, winner.body.courseIds);

    path = await mutate(200, 'PUT', adminPath, { ...pathBody, courseIds: [...pathBody.courseIds].reverse(), version: 3 });
    const stored = snapshot.parse({ etag: 'unchanged', courses: { radar: {
      epoch: 0, latest: {}, completed: fullCatalog.courses.find(item => item.id === 'radar').lessonIds.map(lessonId => ({
        lessonId, at: '2026-12-04T10:00:00Z',
      })),
    } } });
    const learnerProgress = courseProgressById(fullCatalog, stored);
    assert.equal(pathProgress(path, learnerProgress).completedCount, 1);
    assert.deepEqual(path.courseIds, ['rf-electromagnetic-engineering', 'radar']);

    const filtered = await expect(200, 'GET', '/api/paths', { index: restrictedCatalog });
    assert.deepEqual(filtered.paths.map(item => item.courseIds), [['radar']]);
    const withUnavailable = await mutate(200, 'GET', adminPath, undefined, { index: restrictedCatalog });
    assert.deepEqual(withUnavailable.unavailableCourseIds, ['rf-electromagnetic-engineering']);
    path = await mutate(200, 'PUT', adminPath, { ...pathBody, version: 4 }, { index: restrictedCatalog });
    assert.deepEqual(path.courseIds, pathBody.courseIds);
    assert.equal((await mutate(422, 'PUT', adminPath, {
      ...pathBody, courseIds: ['rf-electromagnetic-engineering'], version: 5,
    }, { index: restrictedCatalog })).error.code, 'empty_path');

    copy = await mutate(201, 'POST', adminPath + '/duplicate', undefined, { index: restrictedCatalog });
    assert.equal(copy.slug, 'waves-copy');
    assert.equal(copy.status, 'draft');
    assert.deepEqual(copy.unavailableCourseIds, ['rf-electromagnetic-engineering']);
    assert.equal((await mutate(201, 'POST', adminPath + '/duplicate')).slug, 'waves-copy-2');
    path = await mutate(200, 'POST', adminPath + '/archive', { version: 5 });
    assert.ok(path.archivedAt);
    await expect(404, 'GET', '/api/paths/waves');
    assert.deepEqual(await expect(200, 'GET', '/api/me/saved-paths', { actor: learner }), { pathIds: [] });
    path = await mutate(200, 'POST', adminPath + '/unarchive', { version: 6 });
    assert.equal(path.status, 'draft');
    assert.equal(path.archivedAt, undefined);
    path = await mutate(200, 'POST', adminPath + '/publish', { version: 7 });
    assert.deepEqual(await expect(200, 'GET', '/api/me/saved-paths', { actor: learner }), { pathIds: [path.id] });
    await expect(204, 'DELETE', savedPath, { actor: learner });
    await expect(204, 'DELETE', savedPath, { actor: learner });
    assert.deepEqual(await expect(200, 'GET', '/api/me/saved-paths', { actor: learner }), { pathIds: [] });
    assert.deepEqual(await db.select().from(schema.lessonCompletion), [persisted]);
  });

  await t.test('portable export excludes identities, import validates the full batch and creates drafts', async () => {
    const document = pathExport.parse(await mutate(200, 'GET', `/api/admin/paths/export?ids=${path.id},${copy.id}`));
    assert.equal(document.paths.length, 2);
    assert.deepEqual(Object.keys(document.paths[0]).sort(), ['courseIds', 'description', 'name', 'slug', 'status']);
    const invalid = await mutate(422, 'POST', '/api/admin/paths/import', document, { index: restrictedCatalog });
    assert.equal(invalid.error.code, 'unknown_course');
    assert.deepEqual(invalid.error.details[0].path, ['paths', '0', 'courseIds']);
    assert.equal((await mutate(400, 'POST', '/api/admin/paths/import', {
      ...document, paths: [{ ...document.paths[0], owner: admin.id }],
    })).error.code, 'invalid_request');
    const result = await mutate(201, 'POST', '/api/admin/paths/import', document);
    assert.deepEqual(result.results.map(item => item.path.slug), ['waves-imported', 'waves-copy-imported']);
    assert.ok(result.results.every(item => item.path.status === 'draft' && item.path.origin === 'import'));
    await expect(404, 'GET', '/api/paths/waves-imported');
  });

  await t.test('suggestions stay private, enforce the quota concurrently and convert once', async () => {
    const { slug, ...suggestion } = pathBody;
    const endpoint = '/api/me/path-suggestions';
    const responses = await Promise.all(Array.from({ length: 11 }, () => request('POST', endpoint, { actor: learner, body: suggestion })));
    const created = responses.filter(result => result.status === 201);
    assert.equal(created.length, 10, JSON.stringify(responses));
    assert.equal(responses.find(result => result.status === 429).body.error.code, 'rate_limited');
    assert.equal((await expect(200, 'GET', endpoint, { actor: learner })).suggestions.length, 10);
    assert.deepEqual(await expect(200, 'GET', endpoint, { actor: second }), { suggestions: [] });
    assert.deepEqual(await expect(200, 'GET', endpoint, { actor: admin }), { suggestions: [] });
    const reviewed = await mutate(200, 'GET', '/api/admin/suggestions?status=open');
    assert.equal(reviewed.suggestions.length, 10);
    assert.deepEqual(reviewed.suggestions[0].submitter, { name: learner.name });
    assert.deepEqual(Object.keys(reviewed.suggestions[0]).sort(), [
      'convertedPathId', 'courseIds', 'createdAt', 'description', 'id', 'name', 'reviewedAt', 'status', 'submitter',
    ]);
    const id = created[0].body.id;
    const convertPath = `/api/admin/suggestions/${id}/convert`;
    const race = await Promise.all(Array.from({ length: 2 }, () => request('POST', convertPath, { actor: admin, index: restrictedCatalog })));
    const converted = race.find(result => result.status === 201)?.body;
    assert.ok(converted, JSON.stringify(race));
    assert.equal(race.find(result => result.status === 409).body.error.code, 'invalid_transition');
    assert.equal(converted.origin, 'suggestion');
    assert.equal(converted.slug, 'waves-2');
    assert.deepEqual(converted.courseIds, ['radar']);
    assert.deepEqual(converted.unknownCourseIds, ['rf-electromagnetic-engineering']);
    assert.equal((await expect(200, 'GET', endpoint, { actor: learner })).suggestions.find(item => item.id === id).status, 'converted');
    await mutate(204, 'POST', `/api/admin/suggestions/${created[1].body.id}/dismiss`);
    await expect(201, 'POST', endpoint, { actor: learner, body: suggestion });
    await expect(201, 'POST', endpoint, { actor: second, body: suggestion });
  });

  await t.test('seeding is idempotent across seed edits, archive and curator slug conflicts', async () => {
    const seeds = await loadPathSeeds();
    const [first, last] = [seeds[0], seeds.at(-1)];
    const available = catalogCourseIds(fullCatalog);
    const conflict = await mutate(201, 'POST', '/api/admin/paths', { ...pathBody, slug: last.slug });
    const concurrent = await Promise.all([seedPaths(db, available, seeds), seedPaths(db, available, seeds)]);
    assert.deepEqual(concurrent.sort((a, b) => b.inserted - a.inserted), [
      { inserted: seeds.length - 1, skipped: 1 },
      { inserted: 0, skipped: seeds.length },
    ]);
    const { id, courseIds } = await expect(200, 'GET', `/api/paths/${first.slug}`);
    const { seedKey, ...firstWrite } = first;
    const newSlug = 'curator-edited';
    const edited = await mutate(200, 'PUT', `/api/admin/paths/${id}`, {
      ...firstWrite, slug: newSlug, version: 1, courseIds: [...courseIds].reverse(),
    });
    const archived = await mutate(200, 'POST', `/api/admin/paths/${id}/archive`, { version: edited.version });
    assert.deepEqual(await seedPaths(db, available, seeds), { inserted: 0, skipped: seeds.length });
    await expect(404, 'GET', `/api/paths/${first.slug}`);
    const { paths } = await mutate(200, 'GET', '/api/admin/paths?status=archived');
    assert.deepEqual(paths, [archived]);
    assert.deepEqual(await mutate(200, 'GET', `/api/admin/paths/${conflict.id}`), conflict);

    const audit = await db.select().from(schema.adminAuditEvent);
    assert.equal(audit.filter(event => event.action === 'suggestion.convert').length, 1);
    assert.equal(audit.filter(event => event.action === 'path.import').length, 2);
    assert.ok(audit.every(event => event.actorId === admin.id && event.targetId && event.targetUserId === null));
    assert.ok(audit.every(event => Object.keys(event.detail).every(key => key === 'pathId')));
  });
});
