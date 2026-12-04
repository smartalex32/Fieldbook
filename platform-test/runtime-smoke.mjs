import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { createServer } from 'node:net';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

import { oidcFixture } from './oidc-fixture.mjs';

const databaseUrl = process.env.PLATFORM_TEST_DATABASE_URL;
assert.ok(databaseUrl, 'Set PLATFORM_TEST_DATABASE_URL to a dedicated PostgreSQL test database.');
const connection = new URL(databaseUrl);
// Local Hyperdrive requires a password in the URL, even for loopback trust authentication.
if (!connection.password && ['localhost', '127.0.0.1', '[::1]'].includes(connection.hostname)) {
  connection.password = 'local-fixture';
}
const root = fileURLToPath(new URL('..', import.meta.url));
const issuer = await oidcFixture();
const dir = await mkdtemp('/tmp/fieldbook-runtime-smoke.');
const connectionString = connection.toString();
const subject = randomUUID();
const email = `runtime-test-${subject}@example.test`;
const input = {
  FIELDBOOK_PROFILE: 'development', GUEST_ACCESS: 'disabled', AUTH_PROVIDERS: 'oidc',
  AUTH_OIDC_ID: 'fixture-runtime', AUTH_OIDC_NAME: 'Fixture OIDC',
  AUTH_OIDC_CLIENT_ID: 'fixture-client', AUTH_OIDC_CLIENT_SECRET: 'fixture-client-credential',
  AUTH_OIDC_DISCOVERY_URL: issuer.issuer + '/.well-known/openid-configuration',
};
async function availablePort() {
  const server = createServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  return port;
}

function cookies(response) {
  return response.headers.getSetCookie().map(cookie => cookie.split(';')[0]).join('; ');
}
async function waitForRuntime(base, child) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null || child.signalCode !== null) throw new Error('Runtime exited on startup.');
    const live = await fetch(base + '/healthz?live=1').catch(() => null);
    if (live?.ok) return;
    await delay(100);
  }
  throw new Error('Runtime did not become live.');
}

async function smokePrivate(base) {
  for (let repeat = 0; repeat < 3; repeat++) {
    const response = await fetch(base + '/healthz');
    assert.equal(response.status, 200, await response.clone().text());
    assert.equal((await response.json()).db, 'ok');
  }
  assert.deepEqual((await (await fetch(base + '/api/config')).json()).providers,
    [{ id: 'fixture-runtime', kind: 'oidc', name: 'Fixture OIDC' }]);
  const guest = await fetch(base + '/');
  assert.match(await guest.text(), /Sign in to access/);
  assert.equal((await fetch(base + '/assets/library.js')).status, 403);

  const initiated = await fetch(base + '/api/auth/sign-in/social', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base },
    body: JSON.stringify({ provider: 'fixture-runtime', callbackURL: '/?fieldbookAuth=1#learning' }),
  });
  assert.equal(initiated.status, 200, await initiated.clone().text());
  const destination = await fetch((await initiated.json()).url, { redirect: 'manual' });
  assert.equal(destination.status, 302);
  const callback = await fetch(destination.headers.get('Location'), {
    headers: { Cookie: cookies(initiated) }, redirect: 'manual',
  });
  assert.equal(callback.status, 302);
  assert.equal(callback.headers.get('Location'), '/?fieldbookAuth=1#learning');
  const cookie = cookies(callback);
  const me = await fetch(base + '/api/me', { headers: { Cookie: cookie } });
  assert.equal(me.status, 200, await me.clone().text());
  const { user } = await me.json();
  assert.equal(user.email, email);
  const learning = await fetch(base + '/api/me/learning', { headers: { Cookie: cookie } });
  assert.equal(learning.status, 200, await learning.clone().text());
  const before = await learning.json();
  const completion = JSON.stringify({ ops: [{
    opId: randomUUID(), occurredAt: new Date().toISOString(), courseId: 'radar', epoch: 0,
    type: 'lesson.set', lessonId: 'what-is-radar', completed: true,
  }] });
  const mutation = accountId => fetch(base + '/api/me/learning/ops', {
    method: 'POST', headers: { Cookie: cookie, Origin: base, 'Content-Type': 'application/json', 'X-Fieldbook-Account': accountId },
    body: completion,
  });
  assert.equal((await mutation('a-different-account')).status, 409);
  const applied = await mutation(user.id);
  assert.equal(applied.status, 200, await applied.clone().text());
  assert.equal((await applied.json()).results[0].status, 'applied');
  const updated = await fetch(base + '/api/me/learning', { headers: { Cookie: cookie, 'If-None-Match': before.etag } });
  assert.deepEqual((await updated.json()).courses.radar.completed.map(item => item.lessonId), ['what-is-radar']);
  assert.equal((await fetch(base + '/api/admin/paths', { headers: { Cookie: cookie } })).status, 403);
  const paths = await fetch(base + '/api/paths', { headers: { Cookie: cookie } });
  assert.ok(Array.isArray((await paths.json()).paths));
  const authenticated = await fetch(base + '/', { headers: { Cookie: cookie } });
  assert.equal(authenticated.status, 200);
  assert.equal(authenticated.headers.get('Cache-Control'), 'no-store');
  assert.match(await authenticated.text(), /id="root"/);
  const signedOut = await fetch(base + '/api/auth/sign-out', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base, Cookie: cookie }, body: '{}',
  });
  assert.equal(signedOut.status, 200);
  assert.equal((await fetch(base + '/api/me', { headers: { Cookie: cookie } })).status, 401);
}

async function smokePublic(base) {
  const page = await fetch(base + '/');
  assert.equal(page.status, 200);
  assert.match(page.headers.get('Content-Security-Policy'), /default-src 'self'; form-action 'self'/);
  assert.match(await page.text(), /id="root"/);
  const ready = await fetch(base + '/healthz');
  assert.equal(ready.status, 200);
  assert.equal((await ready.json()).db, 'ok');
  const configuration = await fetch(base + '/api/config');
  assert.equal(configuration.status, 200);
  assert.equal(configuration.headers.get('Cache-Control'), 'no-store');
  const { profile, guestAccess, providers } = await configuration.json();
  assert.equal(profile, 'public');
  assert.equal(guestAccess, true);
  assert.deepEqual(providers, [{ id: 'google', name: 'Google', kind: 'google' }]);
  const paths = await fetch(base + '/api/paths');
  assert.equal(paths.status, 200);
  assert.ok(Array.isArray((await paths.json()).paths));
  assert.equal((await fetch(base + '/api/me')).status, 401);
}

try {
  for (const runtime of ['node', 'private worker', 'public worker']) {
    const worker = runtime !== 'node';
    const publicProfile = runtime === 'public worker';
    const port = await availablePort();
    const base = `http://127.0.0.1:${port}`;
    issuer.setClaims({ sub: subject, email });
    const settings = publicProfile ? {
      FIELDBOOK_PROFILE: 'public', GUEST_ACCESS: 'enabled', PUBLIC_ORIGIN: 'https://fieldbook.test',
      AUTH_PROVIDERS: 'google', AUTH_GOOGLE_CLIENT_ID: 'local-smoke-client', AUTH_GOOGLE_CLIENT_SECRET: 'local-smoke-credential',
    } : { ...input, PUBLIC_ORIGIN: base };
    const vars = { ...settings, BETTER_AUTH_SECRET: randomBytes(32).toString('base64url') };
    const filename = dir + '/wrangler.json';
    const args = worker ? [
      'node_modules/wrangler/bin/wrangler.js', 'dev', '--config', filename, '--port', String(port), '--ip', '127.0.0.1',
    ] : ['server/entry/node.ts'];
    if (worker) {
      await writeFile(filename, JSON.stringify({
        name: 'fieldbook-local', main: root + '/server/entry/worker.ts',
        compatibility_date: '2026-12-04', compatibility_flags: ['nodejs_compat'],
        assets: { directory: root + '/dist', binding: 'ASSETS', run_worker_first: publicProfile ? ['/api/*', '/healthz'] : true },
        hyperdrive: [{ binding: 'HYPERDRIVE', id: '00000000000000000000000000000000', localConnectionString: connectionString }],
        vars,
      }));
    }
    const child = spawn(process.execPath, args, {
      cwd: root,
      env: { ...process.env, ...vars, DATABASE_URL: connectionString, HOST: '127.0.0.1', PORT: String(port),
        MIGRATE_ON_START: 'true', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const exit = once(child, 'exit');
    let log = '';
    child.stdout.on('data', buffer => { log += buffer; });
    child.stderr.on('data', buffer => { log += buffer; });
    try {
      await waitForRuntime(base, child);
      await (publicProfile ? smokePublic(base) : smokePrivate(base));
      console.log(`${runtime} HTTP smoke passed`);
    } catch (error) {
      console.error(log.split('\n').filter(line => !line.includes('SECRET'))
        .join('\n').replaceAll(connectionString, '<test-database>'));
      throw error;
    } finally {
      if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM');
      await exit;
    }
  }
} finally {
  await issuer.close();
  await rm(dir, { recursive: true, force: true });
}
