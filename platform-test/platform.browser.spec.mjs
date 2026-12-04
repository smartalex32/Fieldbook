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
const evidence = fileURLToPath(new URL('../platform-test-results/evidence/', import.meta.url));
const fullEvidence = process.env.FIELDBOOK_CAPTURE_PLATFORM === '1';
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
  if (fullEvidence && claims.name === 'Fixture Learner' && destination === '#learning') {
    await expect(page.getByRole('button', { name: /Fixture OIDC/ })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Fieldbook', exact: true })).toBeVisible();
    await capture(page, 'sign-in');
  }
  await page.getByRole('button', { name: /Fixture OIDC/ }).click();
  await expect(page).toHaveURL(origin + '/' + destination);
}

async function promote(subject) {
  const { db, pool } = connectDatabase(databaseUrl, 1, () => {});
  try {
    const [record] = await db.select({ id: account.userId }).from(account).where(eq(account.accountId, subject));
    expect(record?.id).toBeTruthy();
    expect(await changeAdminRole(db, 'grant', { providerId: provider, subject }, 'browser-test', record.id))
      .toMatchObject({ state: 'changed' });
  } finally {
    await pool.end();
  }
}

async function capture(page, name, fallback) {
  if (!fullEvidence) {
    if (fallback) await page.screenshot({ path: evidence + fallback, fullPage: true, animations: 'disabled' });
    return;
  }
  const original = page.viewportSize();
  const originalTheme = await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  for (const [size, width, height] of [['phone', 390, 844], ['tablet', 820, 1180], ['desktop', 1440, 900]]) {
    await page.setViewportSize({ width, height });
    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: theme });
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const reflows = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
      expect(reflows, name + ' at ' + width + 'px in ' + theme).toBe(true);
      await page.screenshot({ path: evidence + name + '-' + size + '-' + theme + '.png', fullPage: true, animations: 'disabled' });
    }
  }
  await page.setViewportSize(original);
  await page.emulateMedia({ colorScheme: originalTheme });
}

function lessonHash(course) {
  return '#course/' + course.id + '/' + course.lessons.at(-1).id;
}

async function checkPath(page, title, progress) {
  await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
  const bar = page.getByRole('progressbar', { name: 'Path progress', exact: true });
  await expect(bar).toHaveAttribute('max', '2');
  await expect(bar).toHaveAttribute('value', String(progress));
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
    if (fullEvidence) {
      await page.goto(origin + '/#courses');
      await capture(page, 'catalog');
    }
    await page.goto(origin + '/' + lessonHash(first));
    await page.getByRole('button', { name: 'Mark complete', exact: true }).click();
    await signIn(page, learnerIdentity, '#learning');
    const importButton = page.getByRole('button', { name: 'Import progress', exact: true });
    await expect(importButton).toBeVisible();
    await capture(page, 'guest-import', 'guest-import-desktop-light.png');
    await importButton.click();
    await expect(importButton).toBeHidden();

    const mobile = await secondBrowser.newPage();
    await signIn(mobile, learnerIdentity, '#course/' + first.id + '/overview');
    const completedProgress = mobile.getByRole('main').getByRole('progressbar', { name: first.title + ' progress' });
    await expect(completedProgress).toHaveAttribute('value', String(first.lessons.length));
    if (fullEvidence) await capture(mobile, 'course-overview');
    await mobile.goto(origin + '/#learning');
    await expect(mobile.getByRole('heading', { name: 'My learning', exact: true })).toBeVisible();
    await capture(mobile, 'my-learning', 'my-learning-mobile-dark.png');
    if (fullEvidence) {
      await mobile.goto(origin + '/#learning/assessments');
      await expect(mobile.getByRole('heading', { level: 1, name: 'Practice history' })).toBeVisible();
      await capture(mobile, 'practice-history');
      await mobile.goto(origin + '/#account');
      await expect(mobile.getByRole('heading', { level: 1, name: /Account/ })).toBeVisible();
      await capture(mobile, 'account');
    }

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
    const editorUrl = admin.url();
    await capture(admin, 'curator-editor', 'curator-editor-desktop-light.png');
    if (fullEvidence) {
      await admin.getByRole('link', { name: 'Preview', exact: true }).click();
      await expect(admin.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await capture(admin, 'curator-preview');
      await admin.goto(editorUrl);
    }
    await admin.getByRole('button', { name: /^Publish(?:…|\.\.\.)?$/ }).click();
    await admin.getByRole('button', { name: 'Publish path', exact: true }).click();

    const { user } = await (await admin.request.get(origin + '/api/me')).json();
    const headers = { Origin: origin, 'Content-Type': 'application/json', 'X-Fieldbook-Account': user.id };
    const overlappingPath = await admin.request.post(origin + '/api/admin/paths', {
      headers, data: { name: title + ' companion', slug: 'companion-' + randomUUID(), description: '', courseIds: [second.id, first.id] },
    });
    await expect(overlappingPath).toBeOK();
    const companion = await overlappingPath.json();
    const publishCompanion = await admin.request.post(origin + '/api/admin/paths/' + companion.id + '/publish', {
      headers, data: { version: companion.version },
    });
    await expect(publishCompanion).toBeOK();

    await mobile.goto(origin + '/#paths');
    const publishedLink = mobile.getByRole('region', { name: 'All paths' }).getByRole('link', { name: title, exact: true });
    await expect(publishedLink).toBeVisible();
    if (fullEvidence) await capture(mobile, 'path-catalog');
    const pathUrl = new URL(await publishedLink.getAttribute('href'), mobile.url()).href;
    await publishedLink.click();
    await expect(mobile).toHaveURL(pathUrl);
    await checkPath(mobile, title, 1);
    await capture(mobile, 'path-detail', 'path-detail-mobile-dark.png');
    await mobile.goto(origin + '/' + lessonHash(second));
    await mobile.getByRole('button', { name: 'Mark complete', exact: true }).click();
    await expect.poll(async () => {
      const response = await mobile.request.get(origin + '/api/me/learning');
      return (await response.json()).courses?.[second.id]?.completed.length;
    }).toBe(second.lessons.length);
    await mobile.goto(pathUrl);
    await checkPath(mobile, title, 2);
    await mobile.goto(origin + '/#paths');
    await mobile.getByRole('region', { name: 'All paths' }).getByRole('link', { name: companion.name, exact: true }).click();
    await checkPath(mobile, companion.name, 2);
    expect((await mobile.request.get(origin + '/api/admin/paths')).status()).toBe(403);

    await admin.goto(editorUrl);
    await admin.getByRole('button', { name: 'Move ' + second.title + ' up' }).click();
    await admin.getByRole('button', { name: 'Publish changes…', exact: true }).click();
    await admin.getByRole('button', { name: 'Publish changes', exact: true }).click();
    await expect(admin.getByText('Published path updated.', { exact: true })).toBeVisible();
    await mobile.goto(pathUrl);
    await checkPath(mobile, title, 2);
    await expect(mobile.locator('.path-step').first()).toContainText(second.title);

    if (fullEvidence) {
      await mobile.goto(origin + '/#courses');
      const featured = mobile.getByRole('region', { name: 'Learning paths' });
      await expect(featured.getByRole('button', { name: /^Save / }).first()).toBeVisible();
      await capture(mobile, 'catalog-signed-in');
      await mobile.goto(origin + '/#paths/suggest');
      await expect(mobile.getByRole('heading', { level: 1, name: /Suggest a (?:learning )?path/i })).toBeVisible();
      await capture(mobile, 'suggest-path');
      await admin.goto(origin + '/#admin/paths');
      await expect(admin.getByRole('link', { name: title, exact: true })).toBeVisible();
      await capture(admin, 'curator-paths');
      await admin.goto(origin + '/#admin/suggestions');
      await expect(admin.getByRole('heading', { level: 1, name: /suggestions/i })).toBeVisible();
      await capture(admin, 'curator-suggestions');
    }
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

test('the path catalog shows loading and recovery when the service is unavailable', async ({ page }) => {
  const pathEndpoint = origin + '/api/paths';
  const failure = Promise.withResolvers();
  await page.route(pathEndpoint, async route => {
    await failure.promise;
    await route.fulfill({ status: 503, json: { error: { code: 'unavailable', message: 'Service unavailable.' } } });
  });

  try {
    await page.goto(origin + '/#paths');
    const catalog = page.getByRole('region', { name: 'All paths' });
    await expect(catalog.locator('.skeleton')).toBeVisible();
    await capture(page, 'paths-loading');

    failure.resolve();
    await expect(catalog.getByRole('alert')).toContainText('Couldn’t load learning paths');
    await capture(page, 'paths-unavailable');

    await page.unroute(pathEndpoint);
    await catalog.getByRole('button', { name: 'Retry', exact: true }).click();
    await expect(catalog.getByRole('alert')).toHaveCount(0);
    await expect(catalog.getByText('Loading learning paths')).toHaveCount(0);
  } finally {
    failure.resolve();
  }
});

test('a failed session check after reload does not expose or overwrite guest progress', async ({ page }) => {
  await signIn(page, identity('Returning learner'), lessonHash(first));
  const completion = page.getByRole('button', { name: 'Mark complete', exact: true });
  await expect(completion).toBeEnabled();
  const progressKey = 'fieldbook-course-progress';
  const guestProgress = JSON.stringify({ [first.id]: [first.lessons[0].id] });
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [progressKey, guestProgress]);
  const sessionEndpoint = origin + '/api/me';
  await page.route(sessionEndpoint, route => route.fulfill({
    status: 503, json: { error: { code: 'unavailable', message: 'Service unavailable.' } },
  }));
  await page.reload();
  await expect(page.getByText('Couldn’t verify your session', { exact: true })).toBeVisible();
  await expect(completion).toBeDisabled();
  await page.goto(origin + '/#course/' + first.id + '/overview');
  await expect(page.getByRole('main').getByRole('progressbar', { name: first.title + ' progress', exact: true })).toHaveAttribute('value', '0');
  expect(await page.evaluate(key => localStorage.getItem(key), progressKey)).toBe(guestProgress);
  await capture(page, 'session-unavailable');

  await page.unroute(sessionEndpoint);
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Account:/ })).toBeVisible();
  await expect(page.getByText('Couldn’t verify your session', { exact: true })).toHaveCount(0);
});
