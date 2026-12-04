import { expect, test } from '@playwright/test';
import { randomBytes, randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { eq } from 'drizzle-orm';
import { catalog } from '../src/courses.js';
import { changeAdminRole } from '../server/cli/admin.ts';
import { account } from '../server/db/schema/index.ts';
import { connectDatabase } from '../server/entry/database.ts';
import { oidcFixture } from './oidc-fixture.mjs';

const databaseUrl = process.env.PLATFORM_BROWSER_DATABASE_URL;
if (!databaseUrl) throw new Error('Set PLATFORM_BROWSER_DATABASE_URL to a dedicated PostgreSQL test database.');

const root = fileURLToPath(new URL('..', import.meta.url));
const evidence = fileURLToPath(new URL('../test-results/platform-evidence/', import.meta.url));
const first = catalog.coursesById.get('modeling-simulation');
const second = catalog.coursesById.get('systems-engineering');
const provider = 'fixture-browser';
let issuer, server, origin;
let serverOutput = '';

async function availablePort() {
  const socket = createServer().listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const { port } = socket.address();
  await new Promise((resolve, reject) => socket.close(error => error ? reject(error) : resolve()));
  return port;
}

test.beforeAll(async () => {
  issuer = await oidcFixture();
  const port = await availablePort();
  origin = 'http://127.0.0.1:' + port;
  await mkdir(evidence, { recursive: true });
  server = spawn(process.execPath, ['server/entry/node.ts'], {
    cwd: root,
    env: {
      ...process.env, HOST: '127.0.0.1', PORT: String(port), DATABASE_URL: databaseUrl, MIGRATE_ON_START: 'true',
      FIELDBOOK_PROFILE: 'development', PUBLIC_ORIGIN: origin, GUEST_ACCESS: 'enabled',
      BETTER_AUTH_SECRET: randomBytes(32).toString('base64url'),
      AUTH_PROVIDERS: 'oidc', AUTH_OIDC_ID: provider, AUTH_OIDC_NAME: 'Fixture OIDC',
      AUTH_OIDC_CLIENT_ID: 'fixture-client', AUTH_OIDC_CLIENT_SECRET: 'fixture-client-credential',
      AUTH_OIDC_DISCOVERY_URL: issuer.issuer + '/.well-known/openid-configuration',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', data => { serverOutput += data; });
  server.stderr.on('data', data => { serverOutput += data; });
  await expect.poll(async () => {
    if (server.exitCode !== null) throw new Error(serverOutput.replaceAll(databaseUrl, '<test-database>'));
    return (await fetch(origin + '/healthz').catch(() => null))?.status;
  }, { message: 'Node app should start with a migrated PostgreSQL database', timeout: 15_000 }).toBe(200);
});

test.afterAll(async () => {
  if (server?.exitCode === null && server.signalCode === null) {
    const exited = once(server, 'exit');
    server.kill('SIGTERM');
    await exited;
  }
  await issuer?.close();
});

function identity(name) {
  const subject = randomUUID();
  return { sub: subject, name, email: subject + '@example.test' };
}

async function signIn(page, claims, destination) {
  issuer.setClaims(claims);
  await page.goto(origin + '/#sign-in?return=' + encodeURIComponent(destination));
  await page.getByRole('button', { name: /Fixture OIDC/ }).click();
  await expect(page).toHaveURL(origin + '/' + destination);
}

async function promote(subject) {
  const { db, pool } = connectDatabase(databaseUrl, 1);
  try {
    const [record] = await db.select({ id: account.userId }).from(account).where(eq(account.accountId, subject));
    expect(record?.id).toBeTruthy();
    expect(await changeAdminRole(db, 'grant', { providerId: provider, subject }, 'browser-test', record.id))
      .toMatchObject({ state: 'changed' });
  } finally {
    await pool.end();
  }
}

function lessonHash(course) {
  return '#course/' + course.id + '/' + course.lessons.at(-1).id;
}

async function checkPath(page, title, progress) {
  await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  await expect(page.locator('main progress[max="2"]').first()).toHaveAttribute('value', String(progress));
}

test('guest progress follows the learner to another browser and updates a path published by a curator', async ({ browser }) => {
  const learnerIdentity = identity('Fixture Learner');
  const curatorIdentity = identity('Fixture Curator');
  const guest = await browser.newContext();
  const secondBrowser = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  const curator = await browser.newContext();

  try {
    await guest.addInitScript(storage => {
      if (localStorage.getItem('fieldbook-test-prepopulated')) return;
      localStorage.setItem('fieldbook-course-progress', JSON.stringify(storage));
      localStorage.setItem('fieldbook-test-prepopulated', '1');
    }, Object.fromEntries([first, second].map(course => [course.id, course.lessons.slice(0, -1).map(lesson => lesson.id)])));

    const page = await guest.newPage();
    await page.goto(origin + '/' + lessonHash(first));
    await page.getByRole('button', { name: 'Mark complete', exact: true }).click();
    await signIn(page, learnerIdentity, '#learning');
    const importButton = page.getByRole('button', { name: 'Import progress', exact: true });
    await expect(importButton).toBeVisible();
    await page.screenshot({ path: evidence + 'guest-import-desktop-light.png', fullPage: true });
    await importButton.click();
    await expect(importButton).toBeHidden();

    const mobile = await secondBrowser.newPage();
    await signIn(mobile, learnerIdentity, '#course/' + first.id + '/overview');
    const completedProgress = mobile.getByRole('main').getByRole('progressbar', { name: first.title + ' progress' });
    await expect(completedProgress).toHaveAttribute('value', String(first.lessons.length));
    await mobile.goto(origin + '/#learning');
    await expect(mobile.getByRole('heading', { name: 'My learning', exact: true })).toBeVisible();
    await mobile.screenshot({ path: evidence + 'my-learning-mobile-dark.png', fullPage: true });

    const admin = await curator.newPage();
    await signIn(admin, curatorIdentity, '#courses');
    await promote(curatorIdentity.sub);
    await signIn(admin, curatorIdentity, '#admin/paths/new');
    const title = 'Project modeling ' + randomUUID().slice(0, 8);
    await admin.getByRole('textbox', { name: /^(Path )?Name$/i }).fill(title);
    await admin.getByRole('textbox', { name: /Description/i }).fill('A short route through modeling and systems engineering.');
    const search = admin.getByRole('searchbox', { name: /Search courses/i });
    for (const course of [second, first]) {
      await search.fill(course.title);
      await admin.getByRole('button', { name: 'Add ' + course.title, exact: true }).click();
    }
    await admin.getByRole('button', { name: 'Move ' + first.title + ' up' }).click();
    await admin.getByRole('button', { name: 'Save draft' }).click();
    await expect(admin).toHaveURL(/#admin\/paths\/[a-f0-9-]{36}/);
    await admin.screenshot({ path: evidence + 'curator-editor-desktop-light.png', fullPage: true });
    await admin.getByRole('button', { name: /^Publish(?:…|\.\.\.)?$/ }).click();
    await admin.getByRole('button', { name: 'Publish path', exact: true }).click();

    await mobile.goto(origin + '/#paths');
    await mobile.getByRole('link', { name: title, exact: true }).click();
    const pathUrl = mobile.url();
    await checkPath(mobile, title, 1);
    await mobile.screenshot({ path: evidence + 'path-detail-mobile-dark.png', fullPage: true });
    await mobile.goto(origin + '/' + lessonHash(second));
    await mobile.getByRole('button', { name: 'Mark complete', exact: true }).click();
    await mobile.goto(pathUrl);
    await checkPath(mobile, title, 2);
    expect((await mobile.request.get(origin + '/api/admin/paths')).status()).toBe(403);
  } finally {
    await Promise.all([guest.close(), secondBrowser.close(), curator.close()]);
  }
});

test('a different account in the same browser starts with its own learning records', async ({ browser }) => {
  const previous = identity('First account');
  const next = identity('Second account');
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await signIn(page, previous, lessonHash(first));
    await page.getByRole('button', { name: 'Mark complete', exact: true }).click();
    await expect.poll(async () => {
      const response = await page.request.get(origin + '/api/me/learning');
      return (await response.json()).courses?.[first.id]?.completed.length;
    }).toBe(1);
    const { user: previousUser } = await (await page.request.get(origin + '/api/me')).json();
    await page.getByRole('button', { name: /^Account:/ }).click();
    await page.getByRole('menuitem', { name: 'Sign out', exact: true }).click();
    await expect(page.getByRole('button', { name: /^Account:/ })).toHaveCount(0);
    expect(await page.evaluate(accountId => localStorage.getItem('fieldbook-account-v1:' + accountId), previousUser.id)).toBeNull();

    await signIn(page, next, '#course/' + first.id + '/overview');
    await expect(page.getByRole('main').getByRole('progressbar', { name: first.title + ' progress' })).toHaveAttribute('value', '0');
    expect((await (await page.request.get(origin + '/api/me')).json()).user.email).toBe(next.email);
  } finally {
    await context.close();
  }
});
