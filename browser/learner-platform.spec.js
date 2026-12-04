import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { progressKey } from '../src/catalog.js';
import { learningRecordKey } from '../src/learning.js';

const fixture = '/browser/fixtures/learner/';
const radar = catalog.coursesById.get('radar');
const modeling = catalog.coursesById.get('modeling-simulation');
const assessment = [...modeling.assessments.values()].find(item => item.revision === 2);
const lesson = radar.lessons[1];
const accountId = 'learner-1';
const date = '2026-12-03T14:00:00.000Z';
const path = {
  id: 'b8da8bfb-3849-4786-bc5f-6307e99a7418',
  name: 'Systems practice', slug: 'systems-practice', description: 'Combine radar and simulation.',
  courseIds: [radar.id, 'unavailable-course', modeling.id],
};
const member = { user: { id: accountId, name: 'Test Learner', email: 'learner@example.com' }, roles: [] };
const config = {
  profile: 'development', guestAccess: true, catalogVersion: 'test',
  providers: [{ id: 'google', kind: 'google', name: 'Google' }],
};

async function mockPlatform(page, { account, endpoints = {} } = {}) {
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const request = route.request();
    const url = new URL(request.url());
    const custom = endpoints[url.pathname];
    if (custom) return custom(route, url);
    switch (url.pathname) {
      case '/api/config': return route.fulfill({ json: config });
      case '/api/me': return account
        ? route.fulfill({ json: account }) : route.fulfill({ status: 401, json: {} });
      case '/api/me/learning': return route.fulfill({ json: { etag: '"empty"', courses: {} } });
      case '/api/me/assessment-attempts': return route.fulfill({ json: { attempts: [] } });
      case '/api/me/preferences': return route.fulfill({ json: { goals: [], interests: [], experienceLevel: null } });
      case '/api/me/saved-paths': return route.fulfill({ json: { pathIds: [] } });
      case '/api/paths': return route.fulfill({ json: { paths: [path] } });
      case '/api/paths/systems-practice': return route.fulfill({ json: path });
      default: return route.fulfill({ status: 404, json: {} });
    }
  });
}

test('guest records drive resume and paths while practice stays separate from completion', async ({ page }) => {
  await mockPlatform(page);
  await page.addInitScript(({ models, scores }) => {
    localStorage.setItem(models.key, JSON.stringify(models.value));
    localStorage.setItem(scores.key, JSON.stringify(scores.value));
  }, {
    models: { key: progressKey, value: { [radar.id]: radar.lessons.map(item => item.id) } },
    scores: {
      key: learningRecordKey,
      value: { [modeling.id]: { scores: {
        [assessment.id]: { correct: 1, total: assessment.questions.length, revision: assessment.revision },
      } } },
    },
  });
  await page.goto(fixture + '#learning');
  await expect(page.getByText('Saved in this browser only')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Resume lesson' })).toHaveAttribute('href', /#course\/modeling-simulation\//);
  await expect(page.getByText('1 / ' + assessment.questions.length, { exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Completed courses' }).getByRole('link', { name: /Radar/ })).toBeVisible();

  await page.goto(fixture + '#paths');
  await page.getByRole('searchbox', { name: 'Search paths' }).fill(modeling.title);
  const card = page.locator('.path-card').filter({ has: page.getByRole('heading', { name: path.name }) }).last();
  await expect(card).toContainText('1 of 2 courses completed');
  const save = card.getByRole('button', { name: 'Save ' + path.name });
  await save.press('Enter');
  await expect(card.getByRole('link', { name: 'Sign in', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(save).toBeFocused();
  await expect(save).toHaveAttribute('aria-pressed', 'false');

  await card.getByRole('link', { name: path.name }).click();
  await expect(page.getByRole('link', { name: 'Continue ' + modeling.title })).toHaveAttribute('href', '#course/modeling-simulation/overview');
  await expect(page.getByRole('progressbar', { name: 'Path progress' })).toHaveAttribute('max', '2');
  await expect(page.locator('.path-step')).toHaveCount(2);
  await expect(page.getByRole('link', { name: 'Step 1: ' + radar.title })).toHaveAttribute('href', '#course/radar/overview');
});

test('history uses the account cursor, raw scores, and the assessment revision', async ({ page }) => {
  const queries = [];
  const attempts = Array.from({ length: 25 }, (_, index) => ({
    id: `attempt-${index}`, courseId: modeling.id, assessmentId: assessment.id,
    revision: index === 0 ? 1 : 2, correct: index === 0 ? 3 : 1, total: 7,
    submittedAt: date, scoredBy: 'server', source: 'app', current: index !== 0,
  }));
  await mockPlatform(page, { account: member, endpoints: {
    '/api/me/assessment-attempts': (route, url) => {
      expect(route.request().headers()['x-fieldbook-account']).toBe(accountId);
      queries.push(Object.fromEntries(url.searchParams));
      return route.fulfill({ json: url.searchParams.has('before')
        ? { attempts: [{ ...attempts[0], id: 'older', correct: 4 }] }
        : { attempts: attempts.slice(0, Number(url.searchParams.get('limit'))), next: 'history-cursor' } });
    },
  } });

  await page.goto(fixture + '#learning');
  await expect(page.getByRole('row')).toHaveCount(6);
  await expect(page.getByText('3 / 7', { exact: true })).toBeVisible();
  await expect(page.getByText(/earlier version of this assessment/)).toBeVisible();
  await page.getByRole('link', { name: 'All attempts' }).click();
  await expect(page.getByRole('row')).toHaveCount(26);
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('4 / 7', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
  await page.getByRole('button', { name: 'Previous' }).click();
  await expect(page.getByRole('row')).toHaveCount(26);
  await page.getByText('Filter by course', { exact: true }).click();
  await page.getByRole('group', { name: 'Choose a course' }).getByRole('button', { name: modeling.title, exact: true }).click();
  await expect.poll(() => queries).toContainEqual({ limit: '25', courseId: modeling.id });
  expect(queries).toContainEqual({ limit: '5' });
  expect(queries).toContainEqual({ limit: '25', before: 'history-cursor' });
});

test('account bookmarks stay in sync across cards and requests carry the expected account', async ({ page }) => {
  let saved = false;
  const methods = [];
  await mockPlatform(page, { account: member, endpoints: {
    '/api/me/learning': route => route.fulfill({ json: { etag: '"active"', courses: {
      [radar.id]: { epoch: 0, lastLessonId: lesson.id, lastActivityAt: date, completed: [], latest: {} },
    } } }),
    '/api/me/saved-paths': route => route.fulfill({ json: { pathIds: saved ? [path.id] : [] } }),
    ['/api/me/saved-paths/' + path.id]: route => {
      expect(route.request().headers()['x-fieldbook-account']).toBe(accountId);
      const method = route.request().method();
      methods.push(method);
      saved = method === 'PUT';
      return route.fulfill({ status: 204 });
    },
  } });

  await page.goto(fixture + '#paths');
  const buttons = page.getByRole('button', { name: 'Save ' + path.name });
  await expect(buttons).toHaveCount(2);
  await expect(page.getByText('You’ve already started a course in this path')).toBeVisible();
  await buttons.first().click();
  await expect(buttons).toHaveCount(1);
  await expect(buttons).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Saved 1', exact: true }).click();
  await expect(page.getByRole('link', { name: path.name })).toBeVisible();
  await buttons.click();
  await expect(page.getByRole('heading', { name: 'No saved paths yet' })).toBeVisible();
  expect(methods).toEqual(['PUT', 'DELETE']);
});

test('suggestions validate, reorder, and submit with the learner’s account and status labels', async ({ page }) => {
  let posted;
  let suggestions = [
    { id: 'converted', name: 'Old idea', status: 'converted', createdAt: date, courseIds: [radar.id, modeling.id] },
    { id: 'dismissed', name: 'Closed idea', status: 'dismissed', createdAt: date, courseIds: [radar.id, modeling.id] },
  ];
  await mockPlatform(page, { account: member, endpoints: {
    '/api/me/path-suggestions': route => {
      if (route.request().method() === 'GET') return route.fulfill({ json: { suggestions } });
      expect(route.request().headers()['x-fieldbook-account']).toBe(accountId);
      posted = route.request().postDataJSON();
      suggestions = [{ ...posted, id: 'received', status: 'open', createdAt: date }, ...suggestions];
      return route.fulfill({ status: 201, json: { id: 'received' } });
    },
  } });

  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(fixture + '#paths/suggest');
  await page.getByRole('button', { name: 'Send suggestion' }).click();
  await expect(page.getByRole('alert')).toBeFocused();
  await expect(page.getByRole('textbox', { name: 'Proposed name' })).toHaveAttribute('aria-invalid', 'true');
  await page.getByRole('textbox', { name: 'Proposed name' }).fill('Sensor modeling');
  await page.getByRole('textbox', { name: /What should someone/ }).fill('Model the response to a radar pulse.');
  await page.getByRole('searchbox', { name: 'Search courses' }).fill(radar.title);
  await page.getByRole('button', { name: 'Add ' + radar.title, exact: true }).click();
  await expect(page.getByRole('button', { name: radar.title + ' added', exact: true })).toBeDisabled();
  await page.getByRole('searchbox', { name: 'Search courses' }).fill(modeling.title);
  await page.getByRole('button', { name: 'Add ' + modeling.title, exact: true }).click();
  await page.getByRole('button', { name: 'Move ' + modeling.title + ' up' }).press('Enter');
  await expect(page.locator('.order-item').first()).toContainText(modeling.title);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('textbox', { name: /Anything else/ }).fill('Use a practical example.');
  await page.getByRole('button', { name: 'Send suggestion' }).click();
  await expect(page.getByText('Thanks, your suggestion was sent.')).toBeVisible();
  const list = page.getByRole('region', { name: 'Your suggestions' });
  for (const status of ['Received', 'Used for a path', 'Closed']) {
    await expect(list.getByText(status, { exact: true })).toBeVisible();
  }
  expect(posted).toEqual({
    name: 'Sensor modeling', description: 'Model the response to a radar pulse.\n\nUse a practical example.',
    courseIds: [modeling.id, radar.id],
  });
});

test('path routes handle unknown slugs, archived details, guest gating, and preview', async ({ page }) => {
  await mockPlatform(page, { endpoints: {
    '/api/paths/archived': route => route.fulfill({ json: { ...path, slug: 'archived', status: 'archived' } }),
  } });
  await page.goto(fixture + '#path/unknown');
  await expect(page.getByRole('heading', { name: 'Path not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Browse paths' })).toHaveAttribute('href', '#paths');
  await page.goto(fixture + '#path/archived');
  await expect(page.getByText('This path is no longer maintained.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save ' + path.name })).toHaveCount(0);
  await page.goto(fixture + '#preview');
  await expect(page.getByRole('region', { name: 'Preview' }).getByRole('link', { name: 'Back to editor' })).toHaveAttribute('href', '#admin/paths/draft');
  await expect(page.getByRole('button', { name: 'Copy link' })).toHaveCount(0);
  await page.goto(fixture + '#paths/suggest');
  await expect(page).toHaveURL(/#sign-in\?return=%23paths%2Fsuggest$/);
});

test('cached practice results remain visible when history is offline and Retry loads the full history', async ({ page }) => {
  let reachable = false;
  const latest = { attemptId: 'eb639ae9-8c50-4cc4-9cd3-d3381857705f', correct: 2, total: 7,
    revision: assessment.revision, submittedAt: date, scoredBy: 'server' };
  await mockPlatform(page, { account: member, endpoints: {
    '/api/me/learning': route => route.fulfill({ json: { etag: '"cached"', courses: {
      [modeling.id]: { epoch: 0, completed: [], latest: { [assessment.id]: latest } },
    } } }),
    '/api/me/assessment-attempts': route => reachable
      ? route.fulfill({ json: { attempts: [{ ...latest, id: latest.attemptId, correct: 3,
        courseId: modeling.id, assessmentId: assessment.id }] } })
      : route.abort('internetdisconnected'),
  } });
  await page.goto(fixture + '#learning/assessments');
  await expect(page.getByText('2 / 7', { exact: true })).toBeVisible();
  await expect(page.getByText('Check your connection and try again.')).toBeVisible();
  await expect(page.getByText('No practice attempts here yet.')).toHaveCount(0);
  reachable = true;
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(page.getByText('3 / 7', { exact: true })).toBeVisible();
  await expect(page.getByText('Check your connection and try again.')).toHaveCount(0);
});
