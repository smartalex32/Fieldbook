import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { Hono } from 'hono';
import migrationJournal from '../server/db/migrations/meta/_journal.json' with { type: 'json' };
import { eq, sql } from 'drizzle-orm';
import { createApp } from '../server/app.ts';
import { cleanExpiredData } from '../server/auth/cleanup.ts';
import { createAuth } from '../server/auth/create-auth.ts';
import { clearSessionCookies } from '../server/auth/session.ts';
import { changeAdminRole } from '../server/cli/admin.ts';
import { migrateDatabase } from '../server/cli/migrate.ts';
import { readConfig } from '../server/config.ts';
import { account, adminAuditEvent, appRole, rateLimit, session, user, verification } from '../server/db/schema/index.ts';
import { connectDatabase } from '../server/entry/database.ts';
import { requireAccount } from '../server/http.ts';
import { oidcFixture, signingKeys } from './oidc-fixture.mjs';

const databaseUrl = process.env.PLATFORM_TEST_DATABASE_URL;
if (!databaseUrl && process.env.npm_lifecycle_event === 'test:platform') {
  throw new Error('Set PLATFORM_TEST_DATABASE_URL to a dedicated, empty PostgreSQL test database.');
}

const origin = 'http://127.0.0.1:54987';
const env = {
  PUBLIC_ORIGIN: origin,
  BETTER_AUTH_SECRET: randomBytes(32).toString('base64url'),
};
const catalog = { courses: [], generatedFrom: '0'.repeat(64) };

test('validates the deployment environment without exposing credentials', () => {
  assert.equal(readConfig(env).guestAccess, true);
  assert.throws(() => readConfig({ ...env, GUEST_ACCESS: 'disabled' }), /AUTH_PROVIDERS/);
  assert.throws(() => readConfig({ ...env, PUBLIC_ORIGIN: 'null' }), /PUBLIC_ORIGIN/);
  assert.throws(() => readConfig({ ...env, PUBLIC_ORIGIN: 'http://example.test' }), /PUBLIC_ORIGIN/);
  assert.throws(() => readConfig({ ...env, AUTH_PROVIDERS: 'oidc,oidc' }), /AUTH_PROVIDERS/);
  assert.throws(() => readConfig({ ...env, BETTER_AUTH_SECRET: 'CHANGE_ME_' + env.BETTER_AUTH_SECRET }), error => {
    assert.equal(error.message, 'Missing or invalid configuration: BETTER_AUTH_SECRET');
    return true;
  });
  const internal = {
    ...env, FIELDBOOK_PROFILE: 'internal', PUBLIC_ORIGIN: 'https://fieldbook.example.test',
    AUTH_PROVIDERS: 'google', AUTH_GOOGLE_CLIENT_ID: 'client-id', AUTH_GOOGLE_CLIENT_SECRET: 'fixture-client-credential',
  };
  assert.throws(() => readConfig(internal), /AUTH_GOOGLE_ALLOWED_HD/);
  assert.throws(() => readConfig({ ...internal, AUTH_GOOGLE_ALLOWED_HD: '*' }), /AUTH_GOOGLE_ALLOWED_HD/);
});

function appFor(input, db, routers = [], appCatalog = catalog) {
  const config = readConfig(input);
  const authOptions = { clientIpHeader: 'x-fixture-ip' };
  let auth;
  let oauth;
  return createApp({
    config, database: () => db, catalog: appCatalog, version: 'test', routers,
    auth: () => auth ??= createAuth(config, db, { ...authOptions, loadProviders: false }),
    oauth: () => oauth ??= createAuth(config, db, authOptions),
    assets: context => context.text('course asset'),
  });
}

let ip = 1;
async function begin(app, provider, site = origin, address = `192.0.2.${ip++}`) {
  const response = await app.request(site + '/api/auth/sign-in/social', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: site, 'x-fixture-ip': address },
    body: JSON.stringify({ provider, callbackURL: '/#course/example', disableRedirect: true }),
  });
  const result = await response.json();
  assert.equal(response.status, 200, JSON.stringify(result));
  return { url: new URL(result.url), stateCookie: cookies(response), address };
}

function cookies(response) {
  return response.headers.getSetCookie().map(cookie => cookie.split(';')[0]).join('; ');
}

async function completeOidc(app, started) {
  const authorization = await fetch(started.url, { redirect: 'manual' });
  assert.equal(authorization.status, 302);
  return app.request(authorization.headers.get('Location'), {
    headers: { Cookie: started.stateCookie, 'x-fixture-ip': started.address },
  });
}

function sessionCookie(response) {
  assert.equal(response.status, 302);
  assert.equal(response.headers.get('Location'), '/#course/example');
  const raw = response.headers.getSetCookie().find(cookie => cookie.includes('.session_token='));
  assert.match(raw, /HttpOnly/i);
  assert.match(raw, /SameSite=Lax/i);
  return { raw, cookie: raw.split(';')[0] };
}

test('platform foundation and auth with PostgreSQL', { skip: !databaseUrl }, async t => {
  const { db, pool } = connectDatabase(databaseUrl, 5, () => {});
  t.after(() => pool.end());
  const fixture = await oidcFixture();
  t.after(() => fixture.close());
  await Promise.all([migrateDatabase(pool), migrateDatabase(pool)]);
  const migrations = await db.execute(sql`select count(*)::int as count from drizzle.__drizzle_migrations`);
  assert.equal(migrations.rows[0].count, migrationJournal.entries.length);

  const oidc = {
    ...env, AUTH_PROVIDERS: 'oidc', AUTH_OIDC_ID: 'corp', AUTH_OIDC_NAME: 'Company SSO',
    AUTH_OIDC_DISCOVERY_URL: fixture.issuer + '/.well-known/openid-configuration',
    AUTH_OIDC_CLIENT_ID: 'fixture-client', AUTH_OIDC_CLIENT_SECRET: 'fixture-client-credential',
  };
  const router = new Hono();
  router.get('/api/me/owner', context => context.json({ owner: requireAccount(context).id }));
  router.post('/api/me/owner', context => context.json({ owner: requireAccount(context).id }));
  router.get('/api/admin/check', context => context.json({ admin: context.get('actor').isAdmin }));
  router.post('/api/admin/check', context => context.json({ admin: context.get('actor').isAdmin }));
  router.post('/api/me/path-suggestions', context => context.body(null, 201));
  router.delete('/api/me/fixture-delete', async context => {
    await context.get('db').delete(user).where(eq(user.id, requireAccount(context).id));
    const headers = await clearSessionCookies(context);
    for (const cookie of headers.getSetCookie()) context.header('Set-Cookie', cookie, { append: true });
    return context.body(null, 204);
  });
  const app = appFor(oidc, db, [router]);
  const privateApp = appFor({ ...oidc, GUEST_ACCESS: 'disabled' }, db);

  await t.test('reports readiness, liveness and safe configuration, and gates anonymous assets', async () => {
    const read = await app.request(origin + '/healthz');
    assert.equal(read.status, 200);
    assert.deepEqual(await read.json(), { status: 'ok', db: 'ok', version: 'test' });
    const unavailable = createApp({
      version: 'test', catalog, config: readConfig(env),
      database() { throw new Error('private connection information'); },
    });
    assert.equal((await unavailable.request(origin + '/healthz?live=1')).status, 200);
    const degraded = await unavailable.request(origin + '/healthz');
    assert.equal(degraded.status, 503);
    assert.deepEqual(await degraded.json(), { status: 'degraded', db: 'unreachable', version: 'test' });
    const config = await privateApp.request(origin + '/api/config');
    assert.equal(config.headers.get('Cache-Control'), 'no-store');
    assert.deepEqual(await config.json(), {
      profile: 'development', guestAccess: false,
      providers: [{ id: 'corp', name: 'Company SSO', kind: 'oidc' }],
      catalogVersion: catalog.generatedFrom,
    });
    const page = await privateApp.request(origin + '/');
    assert.match(await page.text(), /Sign in to access/);
    assert.match(page.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);
    assert.equal(page.headers.get('Cache-Control'), 'no-store');
    assert.equal((await privateApp.request(origin + '/sign-in.js')).status, 200);
    for (const path of ['/assets/course.js', '/assets/lab.png', '/api/paths']) {
      assert.equal((await privateApp.request(origin + path)).status, 403);
    }
    assert.equal((await app.request(origin + '/assets/course.js')).status, 200);
    assert.equal((await privateApp.request(origin + '/api/me')).status, 401);
    assert.equal((await privateApp.request(origin + '/api/admin/check')).status, 401);
  });

  await t.test('requires exact origin, JSON, bounded bodies and a safe auth route and redirect', async () => {
    const post = (path, source, body, contentType = 'application/json') => app.request(origin + path, {
      method: 'POST', headers: { 'Content-Type': contentType, ...(source ? { Origin: source } : {}) }, body,
    });
    for (const source of [undefined, 'null', origin + '.example.test']) {
      assert.equal((await post('/api/auth/sign-in/social', source, '{}')).status, 403);
    }
    assert.equal((await post('/api/auth/sign-in/social', origin, '{}', 'text/plain')).status, 400);
    assert.equal((await post('/api/auth/sign-in/social', origin, ' '.repeat(16_385))).status, 413);
    for (const callbackURL of ['https://host.test', origin, '//host.test', '/\\host.test']) {
      const result = await post('/api/auth/sign-in/social', origin, JSON.stringify({ provider: 'corp', callbackURL }));
      assert.equal(result.status, 400, callbackURL);
    }
    assert.equal((await post('/api/auth/sign-in/social', origin, JSON.stringify({
      provider: 'corp', idToken: { token: 'unused' },
    }))).status, 400);
    for (const path of ['link-social', 'sign-up/email', 'update-user', 'delete-user', 'get-access-token']) {
      assert.equal((await post('/api/auth/' + path, origin, '{}')).status, 404);
    }
    const failed = await app.request(origin + '/api/auth/callback/corp?error=provider_private_error');
    assert.equal(failed.headers.get('Location'), '/#sign-in?error=1');
  });

  await t.test('requires a signed, audience-, issuer-, nonce- and time-bound OIDC token', async () => {
    for (const claims of [
      { iss: 'https://another-issuer.example.test' }, { aud: 'other-client' }, { nonce: 'wrong' },
      { exp: Math.floor(Date.now() / 1000) - 90 }, { signedByUnknownKey: true }, { email_verified: false },
    ]) {
      fixture.setClaims(claims);
      const response = await completeOidc(app, await begin(app, 'corp'));
      assert.equal(response.status, 302);
      assert.equal(response.headers.get('Location'), '/#sign-in?error=1', JSON.stringify(claims));
    }
    fixture.setClaims({});
    fixture.setMissingToken(true);
    try {
      const missing = await completeOidc(app, await begin(app, 'corp'));
      assert.equal(missing.headers.get('Location'), '/#sign-in?error=1');
    } finally {
      fixture.setMissingToken(false);
    }
    fixture.setMissingJwks(true);
    try {
      const noJwks = appFor(oidc, db);
      const response = await noJwks.request(origin + '/api/auth/sign-in/social', {
        method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: 'corp' }),
      });
      assert.equal(response.status, 400);
    } finally {
      fixture.setMissingJwks(false);
    }
    assert.equal((await db.select().from(user)).length, 0);
    assert.equal((await db.select().from(session)).length, 0);
  });

  let id;
  let learner;
  let other;
  await t.test('creates an isolated session and resolves the account and role from PostgreSQL', async () => {
    fixture.setClaims({ role: 'admin' });
    const started = await begin(app, 'corp');
    learner = sessionCookie(await completeOidc(app, started));
    assert.match(learner.raw, /^fieldbook-development\.session_token=/);
    assert.doesNotMatch(learner.raw, /;\s*Secure/i);
    assert.ok(!started.stateCookie.includes(learner.cookie));
    const inApp = await app.request(origin + '/api/me', { headers: { Cookie: learner.cookie } });
    const data = await inApp.json();
    id = data.user.id;
    assert.equal(data.user.email, 'user@example.test');
    assert.deepEqual(data.roles, []);
    assert.equal(inApp.headers.get('Cache-Control'), 'no-store');
    assert.equal(inApp.headers.get('Vary'), 'Cookie');
    assert.equal((await privateApp.request(origin + '/assets/site.js', { headers: { Cookie: learner.cookie } })).status, 200);
    const [oauthAccount] = await db.select().from(account);
    assert.equal(oauthAccount.accountId, 'uid');
    assert.equal(oauthAccount.accessToken, null);
    assert.equal(oauthAccount.idToken, null);
    assert.equal(oauthAccount.refreshToken, null);
    assert.equal((await db.select().from(appRole)).length, 0);
    assert.equal((await app.request(origin + '/api/admin/check', { headers: { Cookie: learner.cookie } })).status, 403);

    fixture.setClaims({ sub: 'second-subject', email: 'second@example.test' });
    other = sessionCookie(await completeOidc(app, await begin(app, 'corp')));
    const otherId = (await (await app.request(origin + '/api/me/owner', {
      headers: { Cookie: other.cookie },
    })).json()).owner;
    assert.notEqual(otherId, id);
    const mutation = await app.request(origin + '/api/me/owner', {
      method: 'POST', headers: {
        Cookie: learner.cookie, Origin: origin, 'Content-Type': 'application/json', 'X-Fieldbook-Account': otherId,
      }, body: '{}',
    });
    assert.equal(mutation.status, 409);
    fixture.setClaims({ sub: 'third-subject' });
    const collision = await completeOidc(app, await begin(app, 'corp'));
    assert.equal(collision.headers.get('Location'), '/#sign-in?error=1');
    assert.equal((await db.select().from(account)).length, 2);
    fixture.setClaims({});
  });

  await t.test('publishes signed-in feedback once and attaches new details to matching GitHub issues', async t => {
    const token = 'fixture-feedback-credential';
    const feedbackApp = appFor({ ...oidc, FEEDBACK_GITHUB_TOKEN: token, FEEDBACK_GITHUB_REPOSITORY: 'fixture/fieldbook' },
      db, [], { ...catalog, courses: [{ id: 'radar', lessonIds: ['range'] }] });
    const configResponse = await feedbackApp.request(origin + '/api/config');
    const configText = await configResponse.text();
    assert.equal(JSON.parse(configText).feedbackEnabled, true);
    assert.ok(!configText.includes(token));

    const getAccount = async cookie => (await (await feedbackApp.request(
      origin + '/api/me', { headers: { Cookie: cookie } },
    )).json()).user.id;
    const otherId = await getAccount(other.cookie);
    const post = (body, cookie, expected) => feedbackApp.request(origin + '/api/me/feedback', {
      method: 'POST', headers: {
        Origin: origin, 'Content-Type': 'application/json',
        ...(cookie && { Cookie: cookie, 'X-Fieldbook-Account': expected }),
      }, body: JSON.stringify(body),
    });
    const request = { kind: 'course-request', summary: 'Signal processing', comment: 'More examples, please.' };
    const topic = { kind: 'course-topic', courseId: 'radar',
      summary: 'Range equation units', comment: 'Cover units in the second equation.\n@maintainer' };

    const issues = [{ number: 17, title: 'Course request: Signal processing', body: null, comments: 0, state: 'open' }];
    const pullRequest = { ...issues[0], number: 18, pull_request: {} };
    const unrelatedTopic = {
      number: 16, title: 'Course topic: Range equation units', comments: 0, state: 'open',
      body: 'Course: <https://fieldbook.example.test/#course/other-course/overview>',
    };
    const comments = [];
    const arrived = Promise.withResolvers();
    const resume = Promise.withResolvers();
    let failLookup = false;
    const github = t.mock.method(globalThis, 'fetch', async (url, options) => {
      const { pathname, searchParams } = new URL(url);
      if (!options.method && pathname.endsWith('/issues')) {
        if (failLookup) return new Response(null, { status: 429 });
        if (searchParams.get('page') === '1') {
          arrived.resolve();
          await resume.promise;
          return Response.json([pullRequest, unrelatedTopic], {
            headers: { Link: '<https://api.github.com/?page=2>; rel="next"' },
          });
        }
        return Response.json(issues);
      }
      if (options.method === 'POST' && pathname.endsWith('/issues')) {
        const created = { ...JSON.parse(options.body), number: 19, comments: 0, state: 'open' };
        issues.push(created);
        return Response.json(created, { status: 201 });
      }
      if (!options.method && pathname.endsWith('/17/comments')) return Response.json(comments);
      if (options.method === 'POST' && pathname.endsWith('/17/comments')) {
        const created = { ...JSON.parse(options.body), id: 1 };
        comments.push(created);
        issues[0].comments = comments.length;
        return Response.json(created, { status: 201 });
      }
      throw new Error('Unexpected GitHub request');
    });

    assert.equal((await post(request)).status, 401);
    assert.equal((await post(request, learner.cookie, otherId)).status, 409);
    const missingCourse = await post({ ...topic, courseId: 'missing' }, other.cookie, otherId);
    assert.equal(missingCourse.status, 404);
    assert.equal((await missingCourse.json()).error.code, 'unknown_course');
    assert.equal((await post({ ...topic, kind: 'lesson-error', lessonId: 'missing' }, other.cookie, otherId)).status, 404);
    assert.equal(github.mock.callCount(), 0);

    const first = post(topic, learner.cookie, id);
    await Promise.race([arrived.promise, first]);
    try {
      const simultaneous = await post(topic, other.cookie, otherId);
      assert.equal(simultaneous.status, 409);
      assert.equal((await simultaneous.json()).error.code, 'feedback_pending');
    } finally {
      resume.resolve();
    }
    const created = await first;
    assert.equal(created.status, 201);
    assert.deepEqual(await created.json(), {
      number: 19, url: 'https://github.com/fixture/fieldbook/issues/19', status: 'created',
    });
    assert.equal(issues[1].title, 'Course topic: Range equation units');
    assert.ok(issues[1].body.includes(origin + '/#course/radar/overview'));
    assert.ok(issues[1].body.includes('    Cover units in the second equation.\n    @maintainer'));
    for (const privateValue of [id, 'user@example.test', token]) assert.ok(!issues[1].body.includes(privateValue));
    issues[1].title = 'Renamed by a maintainer';
    const requestsBeforeRetry = github.mock.callCount();
    const repeated = await post({ ...topic, summary: 'Range  EQUATION units' }, learner.cookie, id);
    assert.equal((await repeated.json()).status, 'duplicate');
    assert.equal(github.mock.callCount(), requestsBeforeRetry);

    const commented = await post(request, learner.cookie, id);
    assert.equal(commented.status, 200);
    assert.deepEqual(await commented.json(), {
      number: 17, url: 'https://github.com/fixture/fieldbook/issues/17', status: 'commented',
    });
    const sameComment = await post(request, learner.cookie, id);
    assert.equal((await sameComment.json()).status, 'duplicate');
    assert.equal(comments.length, 1);
    assert.ok(comments[0].body.includes(request.comment));
    assert.equal((await post(request, learner.cookie, id)).status, 429);

    failLookup = true;
    const unavailable = await post({ ...request, summary: 'Unmatched topic' }, other.cookie, otherId);
    assert.equal(unavailable.status, 503);
    assert.equal((await unavailable.json()).error.code, 'feedback_unavailable');
    assert.equal(issues.length, 2);
    assert.equal(comments.length, 1);
    for (const { arguments: [url, options] } of github.mock.calls) {
      assert.ok(url.startsWith('https://api.github.com/repos/fixture/fieldbook/issues'));
      assert.equal(options.headers.Authorization, 'Bearer ' + token);
    }
  });

  await t.test('operator CLI confirms the target, records changes and revokes sessions', async () => {
    const args = ['server/cli/admin.ts', 'grant', '--provider', 'corp', '--subject', 'uid', '--operator', 'fixture-operator'];
    const cli = (...extra) => spawnSync(process.execPath, [...args, ...extra], {
      env: { ...process.env, DATABASE_URL: databaseUrl }, encoding: 'utf8',
    });
    assert.equal(cli().status, 1);
    assert.equal((await db.select().from(appRole)).length, 0);
    const granted = cli('--confirm-user', id);
    assert.equal(granted.status, 0, granted.stderr);
    assert.equal((await app.request(origin + '/api/me', { headers: { Cookie: learner.cookie } })).status, 401);
    const current = sessionCookie(await completeOidc(app, await begin(app, 'corp')));
    assert.equal((await app.request(origin + '/api/admin/check', { headers: { Cookie: current.cookie } })).status, 200);
    const adminPost = () => app.request(origin + '/api/admin/check', {
      method: 'POST', headers: {
        Cookie: current.cookie, Origin: origin, 'Content-Type': 'application/json', 'X-Fieldbook-Account': id,
      }, body: '{}',
    });
    assert.equal((await adminPost()).status, 200);
    await db.update(session).set({ createdAt: new Date(Date.now() - 2 * 86_400_000) }).where(eq(session.userId, id));
    const stale = await adminPost();
    assert.equal(stale.status, 403);
    assert.equal((await stale.json()).error.code, 'fresh_session_required');
    assert.equal((await changeAdminRole(db, 'revoke', { userId: id }, 'fixture-operator', id)).state, 'changed');
    assert.equal((await app.request(origin + '/api/me', { headers: { Cookie: current.cookie } })).status, 401);
    assert.equal((await app.request(origin + '/api/me', { headers: { Cookie: other.cookie } })).status, 200);
    const audit = await db.select().from(adminAuditEvent).orderBy(adminAuditEvent.at);
    assert.deepEqual(audit.map(row => row.action), ['admin.grant', 'admin.revoke']);
    assert.ok(audit.every(row => row.targetUserId === id && row.detail.operator === 'fixture-operator'));
  });

  await t.test('redacts session credentials, signs out, and clears cookies after a cascade', async () => {
    const active = sessionCookie(await completeOidc(app, await begin(app, 'corp')));
    const requestHeaders = {
      Cookie: active.cookie, Origin: origin, 'Content-Type': 'application/json', 'X-Fieldbook-Account': id,
    };
    for (const path of ['get-session', 'list-sessions']) {
      const response = await app.request(origin + '/api/auth/' + path, { headers: requestHeaders });
      assert.equal(response.status, 200);
      const data = await response.json();
      assert.equal((Array.isArray(data) ? data[0] : data.session).token, undefined);
    }

    const second = sessionCookie(await completeOidc(app, await begin(app, 'corp')));
    const revoked = await app.request(origin + '/api/auth/revoke-other-sessions', {
      method: 'POST', headers: requestHeaders, body: '{}',
    });
    assert.equal(revoked.status, 200);
    assert.equal((await app.request(origin + '/api/me', { headers: { Cookie: second.cookie } })).status, 401);

    const signedOut = await app.request(origin + '/api/auth/sign-out', {
      method: 'POST', headers: requestHeaders, body: '{}',
    });
    assert.equal(signedOut.status, 200);
    assert.ok(signedOut.headers.getSetCookie().some(cookie => /session_token=.*Max-Age=0/i.test(cookie)));
    assert.equal((await app.request(origin + '/api/me', { headers: { Cookie: active.cookie } })).status, 401);
    const renewed = sessionCookie(await completeOidc(app, await begin(app, 'corp')));
    const removed = await app.request(origin + '/api/me/fixture-delete', {
      method: 'DELETE', headers: { ...requestHeaders, Cookie: renewed.cookie }, body: '{}',
    });
    assert.equal(removed.status, 204);
    assert.ok(removed.headers.getSetCookie().some(cookie => /session_token=.*Max-Age=0/i.test(cookie)));
  });

  await t.test('shares database auth rate limits and cleans expired records', async () => {
    const instances = [app, appFor(oidc, db)];
    const statuses = await Promise.all(Array.from({ length: 14 }, (_, index) =>
      instances[index % instances.length].request(origin + '/api/auth/sign-in/social', {
        method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'x-fixture-ip': '198.51.100.24' },
        body: JSON.stringify({ provider: 'corp' }),
      }).then(response => response.status)));
    assert.equal(statuses.filter(status => status === 200).length, 12);
    assert.equal(statuses.filter(status => status === 429).length, 2);
    const me = await app.request(origin + '/api/me', { headers: { Cookie: other.cookie } });
    const otherId = (await me.json()).user.id;
    const suggestionStatuses = await Promise.all(Array.from({ length: 14 }, () =>
      app.request(origin + '/api/me/path-suggestions', {
        method: 'POST', headers: {
          Origin: origin, 'Content-Type': 'application/json', Cookie: other.cookie, 'X-Fieldbook-Account': otherId,
        }, body: '{}',
      }).then(response => response.status)));
    assert.equal(suggestionStatuses.filter(status => status === 201).length, 12);
    assert.equal(suggestionStatuses.filter(status => status === 429).length, 2);
    const expired = new Date(0);
    const [remaining] = await db.select().from(user);
    const expiredId = randomUUID();
    await db.insert(session).values({
      id: expiredId, token: randomUUID(), userId: remaining.id, expiresAt: expired, updatedAt: expired,
    });
    await db.insert(verification).values({ id: expiredId, identifier: 'fixture', value: 'fixture', expiresAt: expired });
    await db.insert(rateLimit).values({ id: expiredId, key: 'fixture-expired', count: 1, lastRequest: 1 });
    await cleanExpiredData(db);
    assert.equal((await db.select().from(session).where(eq(session.id, expiredId))).length, 0);
    assert.equal((await db.select().from(verification).where(eq(verification.id, expiredId))).length, 0);
    assert.equal((await db.select().from(rateLimit).where(eq(rateLimit.id, expiredId))).length, 0);
    assert.equal((await app.request(origin + '/api/me', { headers: { Cookie: other.cookie } })).status, 200);
  });

  await t.test('validates exact Google Workspace domain on signed tokens and keeps collision handling generic', async () => {
    const site = 'https://fieldbook.example.test';
    const google = appFor({
      ...env, PUBLIC_ORIGIN: site, FIELDBOOK_PROFILE: 'internal',
      AUTH_GOOGLE_ALLOWED_HD: 'example.test', AUTH_PROVIDERS: 'google',
      AUTH_GOOGLE_CLIENT_ID: 'fixture-google', AUTH_GOOGLE_CLIENT_SECRET: 'fixture-client-credential',
    }, db);
    const savedFetch = globalThis.fetch;
    const keys = signingKeys();
    const unknown = signingKeys();
    let claims;
    let key = keys;
    globalThis.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input.url ?? input.href;
      if (url === 'https://www.googleapis.com/oauth2/v3/certs') return Response.json({ keys: [keys.jwk] });
      if (url === 'https://oauth2.googleapis.com/token') {
        return Response.json({ id_token: key.token(claims), access_token: 'fixture-token', token_type: 'Bearer' });
      }
      return savedFetch(input, init);
    };
    try {
      async function googleCallback(override, tokenKey = keys) {
        const started = await begin(google, 'google', site);
        assert.equal(started.url.searchParams.get('hd'), 'example.test');
        assert.equal(started.url.searchParams.get('prompt'), 'select_account');
        const nonce = started.url.searchParams.get('nonce');
        assert.ok(nonce);
        const now = Math.floor(Date.now() / 1000);
        claims = {
          iss: 'https://accounts.google.com', aud: 'fixture-google', sub: 'google-uid', iat: now, exp: now + 60,
          email: 'google@example.test', email_verified: true, name: 'Google Fixture', nonce, ...override,
        };
        key = tokenKey;
        const params = new URLSearchParams({ code: 'fixture-code', state: started.url.searchParams.get('state') });
        return google.request(site + '/api/auth/callback/google?' + params, {
          headers: { Cookie: started.stateCookie, 'x-fixture-ip': started.address },
        });
      }
      for (const override of [{}, { hd: 'other.test' }, { hd: 'example.test', email_verified: false },
        { hd: 'example.test', email: 'second@example.test' }]) {
        const rejected = await googleCallback(override);
        assert.equal(rejected.headers.get('Location'), '/#sign-in?error=1', JSON.stringify(override));
      }
      const unsigned = await googleCallback({ hd: 'example.test' }, unknown);
      assert.equal(unsigned.headers.get('Location'), '/#sign-in?error=1');
      const accepted = sessionCookie(await googleCallback({ hd: 'example.test' }));
      assert.match(accepted.raw, /^__Secure-fieldbook-internal\.session_token=/);
      assert.match(accepted.raw, /;\s*Secure/i);
      const moved = await googleCallback({ hd: 'other.test' });
      assert.equal(moved.headers.get('Location'), '/#sign-in?error=1');
    } finally {
      globalThis.fetch = savedFetch;
    }
  });

  await t.test('can trust a directory-managed email claim from the configured OIDC issuer', async () => {
    fixture.setClaims({ sub: 'directory-managed', email: 'directory-managed@example.test', email_verified: undefined });
    const strict = await completeOidc(app, await begin(app, 'corp'));
    assert.equal(strict.headers.get('Location'), '/#sign-in?error=1');
    const trusted = appFor({ ...oidc, AUTH_OIDC_TRUST_EMAIL_CLAIM: 'true' }, db);
    const signedIn = sessionCookie(await completeOidc(trusted, await begin(trusted, 'corp')));
    const me = await trusted.request(origin + '/api/me', { headers: { Cookie: signedIn.cookie } });
    assert.equal((await me.json()).user.email, 'directory-managed@example.test');
  });
});
