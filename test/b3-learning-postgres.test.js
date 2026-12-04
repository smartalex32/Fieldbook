import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Hono } from 'hono';
import pg from 'pg';
import { attempt, preferences, snapshot } from '../shared/contracts/learning.ts';
import * as schema from '../server/db/schema/index.ts';
import { PlatformError } from '../server/http.ts';
import { createLearningRoutes } from '../server/routes/learning.ts';
import { cleanExpiredData } from '../server/auth/cleanup.ts';
import { maxAssessmentAttempts } from '../server/services/assessment-storage.ts';

const databaseUrl = process.env.FIELDBOOK_B3_TEST_DATABASE_URL;
const learningPath = '/api/me/learning';
const historyPath = '/api/me/assessment-attempts';
const preferencesPath = '/api/me/preferences';
const exportPath = '/api/me/export';
const jsonHeaders = { 'Content-Type': 'application/json' };

test('B3 learner routes on PostgreSQL', { skip: !databaseUrl && 'Set FIELDBOOK_B3_TEST_DATABASE_URL to a dedicated empty PostgreSQL database' }, async t => {
  // One pool per app so concurrent requests use independent connections.
  const pools = Array.from({ length: 2 }, () => new pg.Pool({ connectionString: databaseUrl, max: 1 }));
  t.after(() => Promise.all(pools.map(pool => pool.end())));
  const [db, deviceDb] = pools.map(pool => drizzle(pool, { schema }));
  await migrate(db, { migrationsFolder: 'server/db/migrations' });

  const catalog = {
    generatedFrom: '0'.repeat(64),
    courses: ['course-one', 'course-two', 'untouched'].map(id => ({
      id, title: id, summary: '', discipline: 'science', difficulty: 'Foundations', minutes: 20,
      lessonIds: ['lesson-one', 'lesson-two', 'lesson-three'], prerequisiteCourseIds: [],
      assessments: [{ id: 'check', title: 'Check', scope: 'Knowledge check', revision: 2, questions: [
        { id: 'question', choices: 2, correct: 1 },
      ] }],
    })),
  };
  const expiredCookieHeaders = new Headers([
    ['Set-Cookie', 'fixture.session_token=; Path=/; Max-Age=0; HttpOnly'],
    ['Set-Cookie', 'fixture.session_data.0=; Path=/; Max-Age=0; HttpOnly'],
  ]);

  function appFor(database) {
    const app = new Hono();
    app.onError((error, context) => {
      if (!(error instanceof PlatformError)) throw error;
      return context.json({ error: { code: error.code, details: error.details } }, error.status);
    });
    app.use('*', async (context, next) => {
      const token = context.req.header('Cookie')?.match(/^fixture\.session_token=(.+)$/)?.[1];
      const [record] = token ? await database.select({
        session: schema.session, user: schema.user, role: schema.appRole.role,
      }).from(schema.session)
        .innerJoin(schema.user, eq(schema.user.id, schema.session.userId))
        .leftJoin(schema.appRole, eq(schema.appRole.userId, schema.user.id))
        .where(eq(schema.session.token, token)) : [];
      context.set('db', database);
      context.set('catalog', catalog);
      context.set('actor', record && record.session.expiresAt > new Date() ? {
        ...record.user,
        isAdmin: record.role === 'admin',
        fresh: Date.now() - record.session.createdAt.getTime() < 15 * 60_000,
      } : null);
      await next();
    });
    app.route('/', createLearningRoutes({ clearSessionCookies: async () => expiredCookieHeaders }));
    return app;
  }

  const app = appFor(db);
  const device = appFor(deviceDb);
  const learner = { id: randomUUID(), token: randomUUID(), secondToken: randomUUID(), staleToken: randomUUID() };
  const other = { id: randomUUID(), token: randomUUID() };
  await db.insert(schema.user).values([learner, other].map(({ id }) => ({
    id, name: id, email: id + '@example.test',
  })));
  await db.insert(schema.session).values([
    [learner, learner.token], [learner, learner.secondToken], [learner, learner.staleToken], [other, other.token],
  ].map(([owner, token]) => ({
    id: randomUUID(), userId: owner.id, token, updatedAt: new Date(),
    expiresAt: new Date(Date.now() + 60 * 60_000),
    createdAt: new Date(Date.now() - (token === learner.staleToken ? 20 * 60_000 : 0)),
  })));
  await db.insert(schema.appRole).values({ userId: other.id, role: 'admin', grantedBy: 'fixture' });

  function request(path, { owner = learner, method = 'GET', body, headers = {}, from = app } = {}) {
    return from.request(path, {
      method,
      headers: {
        ...(owner ? { Cookie: 'fixture.session_token=' + owner.token, 'X-Fieldbook-Account': owner.id } : {}),
        ...(body === undefined ? {} : jsonHeaders),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }

  async function read(response, status = 200) {
    assert.equal(response.status, status, await response.clone().text());
    return response.json();
  }

  const now = Date.now();
  const time = offset => new Date(now + offset).toISOString();
  const op = (type, fields = {}) => ({ opId: randomUUID(), type, courseId: 'course-one', epoch: 0, occurredAt: time(-2000), ...fields });
  const complete = (lessonId, fields) => op('lesson.set', { lessonId, completed: true, ...fields });
  const submit = fields => op('assessment.submit', {
    assessmentId: 'check', attemptId: randomUUID(), correct: 0, total: 1, revision: 2, answers: { question: 1 }, ...fields,
  });
  const write = (ops, options) => request(learningPath + '/ops', { method: 'POST', body: { ops }, ...options });

  await t.test('every private route rejects anonymous requests and writes bind to the expected account', async () => {
    for (const [method, path] of [
      ['GET', learningPath], ['POST', learningPath + '/ops'], ['POST', learningPath + '/reset'],
      ['POST', learningPath + '/import'], ['GET', historyPath], ['GET', preferencesPath], ['PUT', preferencesPath],
      ['GET', exportPath], ['DELETE', '/api/me'],
    ]) {
      const failure = await read(await request(path, { method, owner: null }), 401);
      assert.equal(failure.error.code, 'unauthenticated');
      if (method === 'GET') continue;
      const switched = await read(await request(path, {
        method, owner: other, headers: { 'X-Fieldbook-Account': learner.id },
      }), 409);
      assert.equal(switched.error.code, 'account_changed');
      const missing = await (app.request(path, { method, headers: { Cookie: 'fixture.session_token=' + other.token } }));
      assert.equal(missing.status, 409);
    }
  });

  await t.test('independent devices merge lesson registers and replay terminal receipts', async () => {
    const empty = await request(learningPath);
    const { etag } = snapshot.parse(await read(empty));
    assert.equal(empty.headers.get('etag'), etag);
    assert.equal((await request(learningPath, { headers: { 'If-None-Match': 'W/' + etag } })).status, 304);
    assert.equal((await request(learningPath, { owner: other, headers: { 'If-None-Match': etag } })).status, 200);

    const lessonOne = complete('lesson-one', { occurredAt: time(-1000) });
    const lessonTwo = complete('lesson-two', { occurredAt: time(-1000), opId: '00000000-0000-4000-8000-000000000001' });
    const results = await Promise.all([
      write([lessonOne]), write([lessonTwo], { from: device, owner: { ...learner, token: learner.secondToken } }),
    ]);
    for (const response of results) assert.equal((await read(response)).results[0].status, 'applied');

    const remove = complete('lesson-two', { completed: false, occurredAt: time(-1000), opId: '00000000-0000-4000-8000-000000000002' });
    const known = op('course.visit', { lessonId: 'lesson-one', occurredAt: time(-500) });
    const rejected = complete('missing');
    const superseded = complete('lesson-two', { occurredAt: time(-2500) });
    const badEpoch = complete('lesson-three', { epoch: 1 });
    const missingCourse = complete('lesson-three', { courseId: 'missing' });
    const olderVisit = op('course.visit', { lessonId: 'lesson-three', occurredAt: time(-550) });
    const batch = await read(await write([remove, lessonOne, rejected, superseded, known, badEpoch, missingCourse, olderVisit]));
    assert.deepEqual(batch.results.map(result => [result.status, result.reason]), [
      ['applied', undefined], ['duplicate', undefined], ['rejected', 'unknown_lesson'],
      ['superseded', undefined], ['applied', undefined], ['rejected', 'invalid'], ['rejected', 'unknown_course'],
      ['superseded', undefined],
    ]);
    const replay = await read(await write([rejected, superseded, badEpoch]));
    assert.deepEqual(replay.results.map(result => result.status), ['duplicate', 'duplicate', 'duplicate']);
    assert.equal(replay.etag, batch.etag);
    const state = snapshot.parse(await read(await request(learningPath)));
    assert.equal(state.etag, batch.etag);
    assert.equal(state.courses['course-one'].lastLessonId, 'lesson-one');
    assert.deepEqual(state.courses['course-one'].completed.map(row => row.lessonId), ['lesson-one']);
    assert.deepEqual((await read(await request(learningPath, { owner: other }))).courses, {});
  });

  await t.test('scores current answers on the server and paginates immutable attempts without gaps', async () => {
    const first = submit();
    const second = submit();
    const invalid = [submit({ revision: 1 }), submit({ total: 3 }), submit({ answers: { bad: 1 } }),
      submit({ answers: { question: 2 } }), submit({ assessmentId: 'missing' })];
    const [a, b] = await Promise.all([
      write([first, ...invalid, second]), write([{ ...first, opId: randomUUID() }], { from: device }),
    ]);
    const responses = await Promise.all([read(a), read(b)]);
    assert.deepEqual([responses[0].results[0].status, responses[1].results[0].status].sort(), ['applied', 'duplicate']);
    assert.deepEqual(responses[0].results.slice(1).map(row => [row.status, row.reason]), [
      ['rejected', 'invalid'], ['rejected', 'invalid'], ['rejected', 'invalid'], ['rejected', 'invalid'],
      ['rejected', 'unknown_assessment'], ['applied', undefined],
    ]);

    const page = await read(await request(historyPath + '?courseId=course-one&assessmentId=check&limit=1'));
    assert.deepEqual([page.attempts[0].id, attempt.parse(page.attempts[0]).correct, page.attempts[0].scoredBy],
      [[first.attemptId, second.attemptId].sort()[1], 1, 'server']);
    assert.equal(page.attempts[0].current, true);
    assert.equal('answers' in page.attempts[0], false);
    const next = await read(await request(historyPath + '?limit=1&before=' + encodeURIComponent(page.next)));
    assert.equal(next.attempts[0].id, [first.attemptId, second.attemptId].sort()[0]);
    assert.equal(next.next, undefined);
    assert.equal((await request(historyPath + '?before=invalid')).status, 400);
    const zeroYear = '0000-01-01T00:00:00.000000Z|' + first.attemptId;
    assert.equal((await request(historyPath + '?before=' + encodeURIComponent(zeroYear))).status, 400);
    assert.deepEqual(await read(await request(historyPath, { owner: other })), { attempts: [] });
  });

  await t.test('import unions missing lessons and resume, reports stale epochs, and keeps legacy scores in history', async () => {
    const fixture = {
      format: 'fieldbook-progress', version: 1, exportedAt: time(-100), origin: 'https://static.example.test',
      completion: {
        'course-one': ['lesson-two', 'lesson-three', 'missing', 'lesson-three'],
        'course-two': ['lesson-two'],
        untouched: ['lesson-one'],
        removed: ['lesson-one'],
      },
      resume: { 'course-one': 'lesson-three', 'course-two': 'lesson-two' },
      latestScores: {
        'course-one': { check: { correct: 4, total: 8, revision: 1 } },
        'course-two': { check: { correct: 1, total: 1, revision: 2 }, missing: { correct: 0, total: 1, revision: 1 } },
      },
    };
    const fullImport = progress => request(learningPath + '/import', {
      method: 'POST', body: { progress, epochs: { 'course-one': 0, 'course-two': 0, removed: 0 } },
    });
    const result = await read(await fullImport(fixture));
    assert.deepEqual(result.lessons, { added: 2, kept: 1 });
    assert.deepEqual(result.attempts, { added: 2, duplicate: 0 });
    assert.deepEqual(result.courses, ['course-one', 'course-two']);
    assert.deepEqual(result.ignored.map(item => item.reason), ['unknown_lesson', 'unknown_assessment', 'unknown_course', 'invalid']);
    const replay = await read(await fullImport({ ...fixture, exportedAt: time(-50) }));
    assert.deepEqual(replay.lessons, { added: 0, kept: 3 });
    assert.deepEqual(replay.attempts, { added: 0, duplicate: 2 });
    const state = snapshot.parse(await read(await request(learningPath)));
    assert.equal(state.courses['course-one'].lastLessonId, 'lesson-one');
    assert.deepEqual(state.courses['course-one'].completed.map(row => row.lessonId), ['lesson-one', 'lesson-three']);
    assert.equal(state.courses['course-one'].latest.check.revision, 2);
    assert.equal(state.courses['course-two'].lastLessonId, 'lesson-two');
    assert.equal(state.courses['course-two'].latest.check.scoredBy, 'client');
    const page = await read(await request(historyPath));
    assert.deepEqual(page.attempts.filter(row => row.source === 'import').map(row => row.current).sort(), [false, true]);

    const assessment = catalog.courses[0].assessments[0];
    assessment.revision = 3;
    const revised = await read(await request(historyPath + '?courseId=course-one'));
    assert.equal(revised.attempts.length, 3);
    assert.ok(revised.attempts.every(row => !row.current));
    assert.equal((await read(await write([submit()]))).results[0].status, 'rejected');
    assessment.revision = 2;

    const removedCourse = await db.insert(schema.courseState)
      .values({ userId: learner.id, courseId: 'retired', epoch: 4 }).returning();
    assert.equal(removedCourse.length, 1);
    const stale = complete('lesson-one', { courseId: 'untouched' });
    const reset = await read(await request(learningPath + '/reset', { method: 'POST', body: { scope: 'all' } }));
    assert.deepEqual(reset.epochs, { 'course-one': 1, 'course-two': 1, untouched: 1, retired: 5 });
    assert.equal((await read(await write([stale]))).results[0].status, 'stale_epoch');
    assert.equal((await read(await fullImport(fixture))).ignored.filter(row => row.reason === 'stale_epoch').length, 2);
    const cleared = snapshot.parse(await read(await request(learningPath)));
    assert.deepEqual(cleared.courses['course-one'], { epoch: 1, completed: [], latest: {} });
    assert.ok((await read(await request(historyPath))).attempts.every(row => !row.current));
    const resumed = await read(await write([complete('lesson-three', { epoch: 1 })]));
    assert.equal(resumed.results[0].status, 'applied');
    const single = await read(await request(learningPath + '/reset', {
      method: 'POST', body: { scope: 'course', courseId: 'course-one' },
    }));
    assert.deepEqual(single.epochs, { 'course-one': 2 });

    const racingLesson = complete('lesson-two', { courseId: 'course-two', epoch: 1 });
    const [racingWrite, racingReset] = await Promise.all([
      write([racingLesson], { from: device }), request(learningPath + '/reset', {
        method: 'POST', body: { scope: 'course', courseId: 'course-two' },
      }),
    ]);
    assert.ok(['applied', 'stale_epoch'].includes((await read(racingWrite)).results[0].status));
    assert.deepEqual((await read(racingReset)).epochs, { 'course-two': 2 });
    const afterRace = snapshot.parse(await read(await request(learningPath)));
    assert.deepEqual(afterRace.courses['course-two'].completed, []);
  });

  await t.test('preferences are versioned and self-service export and deletion affect only the signed-in learner', async () => {
    const empty = preferences.parse(await read(await request(preferencesPath)));
    assert.equal(empty.version, 0);
    const writePreference = (version, options) => request(preferencesPath, {
      method: 'PUT', body: { version, interests: ['science'], experienceLevel: 'Applied', goals: ['course-two'] }, ...options,
    });
    const writes = await Promise.all([writePreference(0), writePreference(0, { from: device })]);
    assert.deepEqual(writes.map(response => response.status).sort(), [200, 409]);
    const stored = preferences.parse(await read(writes.find(response => response.status === 200)));
    const conflict = await read(writes.find(response => response.status === 409), 409);
    assert.deepEqual(conflict.error.details, stored);
    assert.equal(stored.version, 1);
    assert.equal((await read(await request(preferencesPath, { owner: other }))).version, 0);

    await db.insert(schema.account).values([
      [learner, 'google', 'test-access-secret'], [other, 'oidc', 'other-access-secret'],
    ].map(([owner, providerId, accessToken]) => ({
      id: randomUUID(), accountId: randomUUID(), providerId, userId: owner.id, accessToken, updatedAt: new Date(),
    })));
    const [path] = await db.insert(schema.learningPath).values({
      slug: 'b3-test-' + randomUUID(), name: 'Shared path', createdBy: learner.id, updatedBy: other.id, origin: 'admin',
    }).returning();
    await db.insert(schema.savedLearningPath).values([learner, other].map(owner => ({ userId: owner.id, pathId: path.id })));
    await db.insert(schema.pathSuggestion).values([learner, other].map(owner => ({
      userId: owner.id, name: 'Suggestion of ' + owner.id, description: '', courseIds: ['course-one'],
    })));

    const staleActor = { ...learner, token: learner.staleToken };
    assert.equal((await read(await request(exportPath, { owner: staleActor }), 403)).error.code, 'fresh_session_required');
    const exported = await request(exportPath);
    assert.match(exported.headers.get('Content-Disposition'), /^attachment;/);
    const data = await read(exported);
    assert.deepEqual(data.profile.providers, ['google']);
    assert.equal(data.attempts.length, 4);
    assert.equal(data.progress.courses.length, 4);
    assert.equal(data.savedPaths.length, 1);
    assert.equal(data.suggestions.length, 1);
    assert.equal(data.preferences.version, 1);
    assert.doesNotMatch(JSON.stringify(data), /secret|Token|answers|session|oidc/);
    const adminData = await read(await request(exportPath, { owner: other }));
    assert.deepEqual(adminData.profile.providers, ['oidc']);
    assert.deepEqual(adminData.attempts, []);
    assert.match(adminData.suggestions[0].name, new RegExp(other.id));

    const remove = (owner, confirm = 'delete') => request('/api/me', { method: 'DELETE', owner, body: { confirm } });
    assert.equal((await remove(staleActor)).status, 403);
    assert.equal((await remove(learner, 'yes')).status, 400);
    const removed = await remove(learner);
    assert.equal(removed.status, 204);
    assert.deepEqual(removed.headers.getSetCookie(), expiredCookieHeaders.getSetCookie());
    for (const token of [learner.token, learner.secondToken, learner.staleToken]) {
      assert.equal((await request(learningPath, { owner: { ...learner, token } })).status, 401);
    }
    for (const table of [
      schema.session, schema.account, schema.courseState, schema.lessonCompletion, schema.assessmentAttempt,
      schema.learningOperationReceipt, schema.userPreference, schema.savedLearningPath, schema.pathSuggestion,
    ]) assert.deepEqual(await db.select().from(table).where(eq(table.userId, learner.id)), []);
    assert.equal((await read(await request(exportPath, { owner: other }))).savedPaths.length, 1);
    const [kept] = await db.select().from(schema.learningPath).where(eq(schema.learningPath.id, path.id));
    assert.equal(kept.createdBy, null);
    assert.equal(kept.updatedBy, other.id);
  });

  await t.test('bounds queued operation age and account storage growth without removing history', async () => {
    const expiredId = randomUUID();
    await db.insert(schema.learningOperationReceipt).values({
      userId: other.id, opId: expiredId, receivedAt: new Date(now - 32 * 86_400_000),
    });
    await cleanExpiredData(db);
    assert.equal((await db.select().from(schema.learningOperationReceipt)
      .where(eq(schema.learningOperationReceipt.opId, expiredId))).length, 0);
    const expired = complete('lesson-one', { opId: expiredId, occurredAt: time(-32 * 86_400_000) });
    assert.deepEqual((await read(await write([expired], { owner: other }))).results,
      [{ opId: expiredId, status: 'rejected', reason: 'expired' }]);

    await db.execute(sql`
      insert into assessment_attempt (user_id, id, course_id, assessment_id, revision, correct, total, scored_by, source, course_epoch, submitted_at)
      select ${other.id}, gen_random_uuid(), 'course-one', 'check', 2, 0, 1, 'server', 'app', 0, now()
      from generate_series(1, ${maxAssessmentAttempts})
    `);
    const assessment = submit();
    assert.deepEqual((await read(await write([assessment], { owner: other }))).results,
      [{ opId: assessment.opId, status: 'rejected', reason: 'attempt_limit' }]);
    const [limit] = await db.select().from(schema.rateLimit).where(
      eq(schema.rateLimit.key, 'fieldbook:ops:' + Math.floor(now / 86_400_000) + ':' + other.id),
    );
    await db.update(schema.rateLimit).set({ count: 2500 }).where(eq(schema.rateLimit.id, limit.id));
    assert.equal((await write([complete('lesson-one')], { owner: other })).status, 429);
    const retained = await db.execute(sql`select count(*)::int as total from assessment_attempt where user_id=${other.id}`);
    assert.equal(retained.rows[0].total, maxAssessmentAttempts);
  });
});
