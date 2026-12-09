import { expect, test } from '@playwright/test';

const harness = '/browser/fixtures/account-harness.html';
const progressKey = 'fieldbook-course-progress';
const at = '2026-12-04T10:00:00.000Z';
const providers = [
  { id: 'company', name: 'Company SSO', kind: 'oidc' },
  { id: 'google', name: 'Google', kind: 'google' },
];
const profile = {
  user: { id: 'member-a', name: 'Sam Rivera', email: 'sam@example.test', image: 'https://avatar.example.test/a.png' },
  roles: [],
};
const preferences = { interests: [], experienceLevel: null, goals: [], version: 2, updatedAt: null };
const snapshot = {
  etag: '"before"',
  courses: { radar: { epoch: 3, completed: [{ lessonId: 'first', at }], latest: {} } },
};

async function api(page, { guest = false, guestAccess = true, feedbackEnabled } = {}) {
  const state = { profile: guest ? null : profile, snapshot, preferences, opsFail: true };
  await page.route('**/api/**', async route => {
    const request = route.request();
    const pathname = new URL(request.url()).pathname;
    const json = (body, status = 200) => route.fulfill({ json: body, status });
    if (pathname === '/api/config') return json({
      profile: 'development', guestAccess, providers, catalogVersion: 'test', feedbackEnabled,
    });
    if (pathname === '/api/me' && request.method() === 'GET') {
      return state.profile ? json(state.profile) : json({ error: { code: 'unauthenticated' } }, 401);
    }
    if (pathname === '/api/me/learning') return json(state.snapshot);
    if (pathname === '/api/me/learning/ops') {
      return state.opsFail ? json({ error: { code: 'invalid_request' } }, 400)
        : json({ results: request.postDataJSON().ops.map(op => ({ opId: op.opId, status: 'applied' })) });
    }
    if (pathname === '/api/me/preferences') {
      if (request.method() === 'PUT') {
        const body = request.postDataJSON();
        if (body.version !== state.preferences.version) {
          return json({ error: { code: 'version_conflict', details: state.preferences } }, 409);
        }
        state.preferences = { ...body, version: body.version + 1, updatedAt: at };
      }
      return json(state.preferences);
    }
    if (pathname === '/api/auth/sign-out') {
      state.profile = null;
      return json({ success: true });
    }
    return route.fallback();
  });
  return state;
}

test('signed-in learners can request courses, suggest topics and report lesson errors from the shared launcher', async ({ page }) => {
  await api(page, { feedbackEnabled: true });
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: 'dark' });
  const submissions = [];
  await page.route('**/api/me/feedback', async route => {
    expect(route.request().headers()['x-fieldbook-account']).toBe(profile.user.id);
    submissions.push(route.request().postDataJSON());
    if (submissions.length === 1) {
      return route.fulfill({ status: 503, json: { error: { message: 'Couldn’t send your feedback. Try again shortly.' } } });
    }
    return route.fulfill({ json: {
      status: submissions.length === 2 ? 'created' : 'commented',
      number: 17, url: 'https://github.com/smartalex32/Fieldbook/issues/17',
    } });
  });

  await page.goto('/#courses');
  const launcher = page.getByRole('button', { name: 'Feedback', exact: true });
  const menu = page.getByRole('menu', { name: 'Feedback options' });
  await expect(launcher).toBeVisible();
  await expect(launcher.getByText('Feedback', { exact: true })).toBeVisible();
  const tabBox = await launcher.boundingBox();
  expect(Math.round(tabBox.x + tabBox.width)).toBe(320);

  await launcher.click();
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: 'Request a course', exact: true })).toBeFocused();
  await expect(menu.getByRole('menuitem', { name: 'Suggest a lesson or topic', exact: true })).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: 'Report an error', exact: true })).toBeVisible();
  await menu.getByRole('menuitem', { name: 'Request a course', exact: true }).click();
  const requestDialog = page.getByRole('dialog', { name: 'Request a course' });
  await expect(requestDialog.getByRole('heading')).toBeFocused();
  await expect(requestDialog).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(launcher).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu.getByRole('menuitem', { name: 'Request a course', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await requestDialog.getByLabel('Proposed course title').fill('Optics 光学');
  const details = requestDialog.getByLabel('Details');
  await details.fill('Waveguides and integrated photonics.');
  await requestDialog.getByRole('button', { name: 'Submit feedback' }).click();
  await expect(requestDialog.getByRole('alert')).toContainText('Try again shortly');
  await expect(details).toHaveValue('Waveguides and integrated photonics.');
  await requestDialog.getByRole('button', { name: 'Submit feedback' }).click();
  await expect(requestDialog.getByRole('status')).toHaveText('Your feedback was submitted.');
  await expect(requestDialog.getByRole('link', { name: 'View issue #17' })).toHaveAttribute(
    'href', 'https://github.com/smartalex32/Fieldbook/issues/17',
  );
  await requestDialog.getByRole('button', { name: 'Done' }).click();
  await expect(launcher).toBeFocused();
  expect(submissions[1]).toEqual({
    kind: 'course-request', summary: 'Optics 光学', comment: 'Waveguides and integrated photonics.',
  });

  // Generic route allows choosing a course and lesson explicitly.
  await launcher.click();
  await menu.getByRole('menuitem', { name: 'Report an error', exact: true }).click();
  const genericReport = page.getByRole('dialog', { name: 'Report an error' });
  await expect(genericReport.getByLabel('Course')).toHaveValue('');
  await expect(genericReport.getByLabel('Lesson')).toBeDisabled();
  await genericReport.getByLabel('Course').selectOption('radar');
  await expect(genericReport.getByLabel('Lesson')).toBeEnabled();
  await genericReport.getByLabel('Lesson').selectOption('how-an-echo-measures-distance');
  await genericReport.getByLabel('Error summary').fill('Echo delay label');
  await genericReport.getByLabel('Details').fill('Clarify round-trip delay notation.');
  await genericReport.getByRole('button', { name: 'Submit feedback' }).click();
  await expect(genericReport.getByRole('status')).toHaveText('Your feedback was added to an existing issue.');
  expect(submissions[2]).toEqual({
    kind: 'lesson-error', courseId: 'radar', lessonId: 'how-an-echo-measures-distance',
    summary: 'Echo delay label', comment: 'Clarify round-trip delay notation.',
  });
  await genericReport.getByRole('button', { name: 'Done' }).click();
  await expect(launcher).toBeFocused();

  await page.goto('/#course/radar/overview');
  await launcher.click();
  await menu.getByRole('menuitem', { name: 'Suggest a lesson or topic', exact: true }).click();
  const suggestion = page.getByRole('dialog', { name: 'Suggest a lesson or topic' });
  await expect(suggestion.getByLabel('Course')).toHaveValue('radar');
  await suggestion.getByLabel('Proposed lesson or topic').fill('Radar dwell time');
  await suggestion.getByLabel('Details').fill('Show how dwell time affects scan coverage.');
  await suggestion.getByRole('button', { name: 'Submit feedback' }).click();
  await expect(suggestion.getByRole('status')).toHaveText('Your feedback was added to an existing issue.');
  expect(submissions[3]).toEqual({
    kind: 'course-topic', courseId: 'radar', summary: 'Radar dwell time',
    comment: 'Show how dwell time affects scan coverage.',
  });
  await suggestion.getByRole('button', { name: 'Done' }).click();
  await expect(launcher).toBeFocused();

  // Desktop circular ? launcher with keyboard navigation and route-defaulted lesson target.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/#course/radar/what-is-radar');
  await expect(launcher).toBeVisible();
  await expect(launcher.locator('.feedback-launcher-mark')).toHaveText('?');
  const desktopBox = await launcher.boundingBox();
  expect(desktopBox.width).toBeGreaterThanOrEqual(48);
  expect(Math.round(desktopBox.width)).toBe(Math.round(desktopBox.height));
  expect(desktopBox.x).toBeGreaterThan(1150);
  expect(desktopBox.y).toBeGreaterThan(800);

  await page.setViewportSize({ width: 1280, height: 300 });
  const reportItem = menu.getByRole('menuitem', { name: 'Report an error', exact: true });
  await launcher.focus();
  await page.keyboard.press('ArrowDown');
  await expect(menu.getByRole('menuitem', { name: 'Request a course', exact: true })).toBeFocused();
  await page.keyboard.press('End');
  await expect(reportItem).toBeFocused();
  await expect(reportItem).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(launcher).toBeFocused();
  await expect(menu).toHaveCount(0);

  await page.keyboard.press('ArrowUp');
  await expect(reportItem).toBeFocused();
  await expect(reportItem).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.keyboard.press('Enter');
  const report = page.getByRole('dialog', { name: 'Report an error' });
  await expect(report.getByLabel('Course')).toHaveValue('radar');
  await expect(report.getByLabel('Lesson')).toHaveValue('what-is-radar');
  await report.getByLabel('Error summary').fill('Units in equation');
  await report.getByLabel('Details').fill('The second term should be in metres.');
  await report.getByRole('button', { name: 'Submit feedback' }).click();
  await expect(report.getByRole('status')).toHaveText('Your feedback was added to an existing issue.');
  expect(submissions[4]).toEqual({
    kind: 'lesson-error', courseId: 'radar', lessonId: 'what-is-radar',
    summary: 'Units in equation', comment: 'The second term should be in metres.',
  });
});

test('guests only see a Sign in feedback entry on configured deployments and nothing when disabled', async ({ page }) => {
  await api(page, { guest: true, feedbackEnabled: true });
  const launcher = page.getByRole('button', { name: 'Feedback', exact: true });
  const menu = page.getByRole('menu', { name: 'Feedback options' });

  for (const [route, expectedReturn] of [
    ['/#courses', '#courses'],
    ['/#course/radar/overview', '#course/radar/overview'],
    ['/#course/radar/what-is-radar', '#course/radar/what-is-radar'],
  ]) {
    await page.goto(route);
    await expect(launcher).toBeVisible();
    await launcher.click();
    const signIn = menu.getByRole('menuitem', { name: 'Sign in', exact: true });
    await expect(signIn).toBeVisible();
    await expect(signIn).toHaveAttribute('href', '#sign-in?return=' + encodeURIComponent(expectedReturn));
    await expect(menu.getByRole('menuitem', { name: 'Request a course' })).toHaveCount(0);
    await expect(menu.getByRole('menuitem', { name: 'Suggest a lesson or topic' })).toHaveCount(0);
    await expect(menu.getByRole('menuitem', { name: 'Report an error' })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(launcher).toBeFocused();
  }

  await page.unroute('**/api/**');
  await api(page, { feedbackEnabled: false });
  for (const route of ['/', '/#courses', '/#course/radar/overview', '/#course/radar/what-is-radar']) {
    await page.goto(route);
    await expect(page.getByRole('button', { name: /^Account:/ })).toBeVisible();
    await expect(launcher).toHaveCount(0);
  }
});

test('provider order, busy state and callback keep only validated internal destinations', async ({ page }) => {
  await api(page, { guest: true, guestAccess: false });
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  const callbacks = [];
  await page.route('**/api/auth/sign-in/social', async route => {
    callbacks.push(route.request().postDataJSON());
    await pending;
    return route.fulfill({ status: 403, json: { error: { message: 'account-enumeration-test' } } });
  });
  await page.goto(harness + '#sign-in?return=' + encodeURIComponent('#course/radar/first'));
  await expect(page.getByRole('heading', { name: 'Sign in to Fieldbook' })).toBeFocused();
  await expect(page.getByRole('link', { name: 'Continue without an account' })).toHaveCount(0);
  const options = page.getByRole('list', { name: 'Sign-in options' }).getByRole('button');
  await expect(options).toHaveCount(2);
  await expect(options.nth(0)).toHaveAccessibleName('Continue with Company SSO');
  await expect(options.nth(1)).toHaveAccessibleName('Continue with Google');
  await page.getByRole('button', { name: 'Continue with Company SSO' }).click();
  await expect(page.getByRole('button', { name: 'Opening Company SSO…' })).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeDisabled();
  release();
  await expect(page.getByRole('alert')).toContainText('Fieldbook couldn’t sign you in.');
  await expect(page.getByText('account-enumeration-test')).toHaveCount(0);
  expect(callbacks[0]).toMatchObject({ provider: 'company', callbackURL: '/?fieldbookAuth=1#course/radar/first' });

  await page.goto(harness + '#sign-in?return=' + encodeURIComponent('#//example.test'));
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await expect.poll(() => callbacks[1]?.callbackURL).toBe('/?fieldbookAuth=1#courses');
});

test('guest review restores focus and reports the actual merge before clearing local records', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  const state = await api(page);
  await page.addInitScript(key => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem(key, JSON.stringify({ radar: ['first', 'second'] }));
      sessionStorage.setItem('seeded', 'yes');
    }
  }, progressKey);
  let imports = 0;
  await page.route('**/api/me/learning/import', async route => {
    imports++;
    expect(route.request().headers()['x-fieldbook-account']).toBe(profile.user.id);
    expect(route.request().postDataJSON().epochs).toEqual({ radar: 3 });
    if (imports === 1) return route.fulfill({ status: 503, json: { error: { code: 'unavailable' } } });
    return route.fulfill({ json: {
      lessons: { added: 1, kept: 1 }, attempts: { added: 0, duplicate: 0 }, courses: ['radar'], ignored: [],
    } });
  });
  await page.goto(harness + '#account');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading')).toBeFocused();
  await expect(dialog.getByText('2 lessons completed in 1 course')).toBeVisible();
  expect(await dialog.evaluate(panel => panel.scrollWidth)).toBe(390);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect(imports).toBe(0);
  await page.reload();
  const review = page.getByRole('button', { name: 'Review import…' });
  await expect(review).toBeVisible();
  await expect(dialog).toHaveCount(0);
  await review.click();
  await page.keyboard.press('Escape');
  await expect(review).toBeFocused();
  await review.click();
  await expect(dialog.getByRole('checkbox', { name: /Remove the guest copy/ })).toBeChecked();
  await dialog.getByRole('button', { name: 'Import progress' }).click();
  await expect(dialog.getByRole('alert')).toContainText('couldn’t import');
  expect(await page.evaluate(key => localStorage.getItem(key), progressKey)).toContain('second');
  await dialog.getByRole('button', { name: 'Retry import' }).click();
  await expect(page.getByText('Imported 1 lesson and 0 practice results.')).toBeVisible();
  await expect(dialog).toHaveCount(0);
  await expect(review).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), progressKey)).toBeNull();

  state.profile = { user: { id: 'another-member', name: 'Drew', email: 'drew@example.test' }, roles: [] };
  await page.evaluate(() => window.dispatchEvent(new StorageEvent('storage', { key: 'fieldbook-session-change' })));
  await expect(page.getByRole('button', { name: 'Account: Drew' })).toBeVisible();
  await expect(page.getByText('Imported 1 lesson and 0 practice results.')).toHaveCount(0);
});

test('account menu supports keyboard controls, retries sync and offers pending sign-out choices', async ({ page }) => {
  const state = await api(page);
  const avatarRequests = [];
  page.on('request', request => {
    if (request.url().includes('avatar.example.test')) avatarRequests.push(request.url());
  });
  await page.goto(harness);
  const button = page.getByRole('button', { name: /Account: Sam Rivera/ });
  await button.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'My learning' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Saved paths' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  await expect(page.getByRole('menu')).toHaveCount(0);

  await page.getByRole('button', { name: 'Complete a lesson' }).click();
  await expect(button).toHaveAccessibleName('Account: Sam Rivera, Sync needs attention');
  await button.click();
  const retry = page.getByRole('menuitem', { name: 'Retry' });
  await expect(retry).toBeVisible();
  const retried = page.waitForResponse(response => response.url().endsWith('/api/me/learning/ops'));
  await retry.click();
  expect((await retried).status()).toBe(400);
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog.getByRole('heading', { name: '1 change hasn’t synced yet' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Sync and sign out' }).click();
  await expect(dialog.getByRole('alert')).toContainText('couldn’t sync');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(button).toBeFocused();
  await button.press('Space');
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await dialog.getByRole('button', { name: 'Sign out anyway' }).click();
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByText('Completed lessons: 0')).toBeVisible();

  state.profile = { user: { id: 'member-b', name: 'Drew', email: 'drew@example.test' }, roles: ['admin'] };
  state.snapshot = { etag: '"empty"', courses: {} };
  await page.reload();
  const second = page.getByRole('button', { name: 'Account: Drew' });
  await second.click();
  await expect(page.getByRole('menuitem', { name: 'Manage learning paths' })).toBeVisible();
  await expect(page.getByText('Completed lessons: 0')).toBeVisible();
  expect(avatarRequests).toEqual([]);
});

test('a guest reviews and merges a portable progress file locally', async ({ page }) => {
  await api(page, { guest: true });
  await page.goto(harness + '#account');
  await expect(page.getByRole('link', { name: 'Sign in' }).first()).toBeVisible();
  const data = {
    format: 'fieldbook-progress', version: 1, exportedAt: at, origin: 'https://other.example.test',
    completion: { radar: ['first', 'unknown-lesson'] }, resume: {}, latestScores: {},
  };
  await page.locator('input[type=file]').setInputFiles({
    name: 'progress.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)),
  });
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Import progress from progress.json?' })).toBeFocused();
  await expect(dialog.getByText('Records with courses or material unavailable on this site: 1.')).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), progressKey)).toBeNull();
  await dialog.getByRole('button', { name: 'Import progress' }).click();
  await expect(page.getByText('Imported 1 lesson and 0 practice results. Skipped 1 item that couldn’t be imported.')).toBeVisible();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), progressKey)).toEqual({ radar: ['first'] });
});

test('preferences keep versions, account export is scoped and reset and deletion require confirmation', async ({ page }) => {
  const state = await api(page);
  await page.goto(harness + '#account');
  const interest = page.getByRole('checkbox', { name: 'Electromagnetics, RF & Photonics' });
  await interest.check();
  state.preferences = { ...preferences, version: 3, experienceLevel: 'Advanced' };
  await page.getByRole('button', { name: 'Save interests' }).click();
  await expect(page.getByText('Your preferences changed on another device.')).toBeVisible();
  await page.getByRole('button', { name: 'Load latest version' }).click();
  await expect(page.getByRole('radio', { name: /Advanced/ })).toBeChecked();
  await interest.check();
  await page.getByRole('button', { name: 'Save interests' }).click();
  await expect(page.locator('.save-state')).toHaveText('Saved');
  expect(state.preferences).toMatchObject({ version: 4, interests: ['electromagnetics-photonics'], experienceLevel: 'Advanced' });

  await page.getByRole('switch', { name: 'Dark mode' }).click();
  await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.route('**/api/me/export', route => {
    expect(route.request().headers()['x-fieldbook-account']).toBe(profile.user.id);
    return route.fulfill({ json: { profile: profile.user, progress: { courses: [], completions: [] } } });
  });
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  expect((await download).suggestedFilename()).toBe('fieldbook-account.json');

  await page.locator('input[type=file]').setInputFiles({ name: 'wrong.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByRole('dialog').getByRole('alert')).toHaveText('This file isn’t a Fieldbook progress export.');
  await page.keyboard.press('Escape');

  await page.route('**/api/me/learning/reset', route => {
    expect(route.request().headers()['x-fieldbook-account']).toBe(profile.user.id);
    expect(route.request().postDataJSON()).toEqual({ scope: 'all' });
    state.snapshot = { etag: '"reset"', courses: {} };
    return route.fulfill({ json: { epochs: { radar: 4 } } });
  });
  await page.getByRole('button', { name: 'Reset progress…' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Reset progress' }).click();
  await expect(page.getByText('Lesson completion and resume locations were reset.')).toBeVisible();

  await page.route('**/api/me', async route => {
    if (route.request().method() !== 'DELETE') return route.fallback();
    expect(route.request().headers()['x-fieldbook-account']).toBe(profile.user.id);
    expect(route.request().postDataJSON()).toEqual({ confirm: 'delete' });
    state.profile = null;
    return route.fulfill({ status: 204 });
  });
  await page.getByRole('button', { name: 'Delete account…' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog.getByRole('button', { name: 'Delete account' })).toBeDisabled();
  await dialog.getByLabel('Type delete to confirm').fill('delete');
  await dialog.getByRole('button', { name: 'Delete account' }).click();
  await expect(page.getByText('Your account was deleted.')).toBeVisible();
  await expect(page).toHaveURL(/#courses$/);
});

test.describe('mobile feedback launcher touch and responsive checks', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('landing uses the signed-in dashboard and shared touch feedback launcher without duplicate buttons', async ({ page }) => {
    await api(page, { feedbackEnabled: true });
    await page.goto('/');
    const header = page.getByRole('banner');
    await expect(header.getByRole('link', { name: 'My learning' })).toHaveAttribute('href', '#learning');
    await expect(header.getByRole('link', { name: 'Start reading' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Request a course' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Report an error' })).toHaveCount(0);

    const launcher = page.getByRole('button', { name: 'Feedback', exact: true });
    const menu = page.getByRole('menu', { name: 'Feedback options' });
    await expect(launcher.getByText('Feedback', { exact: true })).toBeVisible();
    await launcher.tap();
    await expect(menu).toBeVisible();
    await menu.getByRole('menuitem', { name: 'Report an error', exact: true }).tap();
    const dialog = page.getByRole('dialog', { name: 'Report an error' });
    await expect(dialog.getByLabel('Course')).toHaveValue('');
    await dialog.getByLabel('Course').selectOption('radar');
    await expect(dialog.getByLabel('Lesson')).toBeEnabled();
    await page.keyboard.press('Escape');
    await expect(launcher).toBeFocused();

    await header.getByRole('link', { name: 'My learning' }).tap();
    await expect(page).toHaveURL(/#learning$/);
    await expect(page.getByRole('heading', { name: 'My learning', exact: true })).toBeVisible();
    await expect(launcher).toBeVisible();

    // Mobile drawer dismisses an open feedback menu and marks the launcher inert.
    await page.goto('/#course/radar/what-is-radar');
    await launcher.tap();
    await expect(menu).toBeVisible();
    await page.getByRole('button', { name: 'Open navigation' }).tap();
    await expect(menu).toHaveCount(0);
    await expect(page.locator('.feedback-launcher')).toHaveAttribute('inert', '');
    await page.getByRole('button', { name: 'Close navigation' }).tap();
    await expect(page.locator('.feedback-launcher')).not.toHaveAttribute('inert', '');
  });
});

for (const width of [320, 390, 1280]) {
  test.describe(`feedback launcher geometry at ${width}px`, () => {
    const mobile = width < 1280;
    const height = mobile ? 720 : 844;
    test.use({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile });

    test('fits both themes with enlarged text and hides on sign-in and admin routes', async ({ page }) => {
      const state = await api(page, { feedbackEnabled: true });
      state.profile = { ...profile, roles: ['admin'] };
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));

      await page.goto('/#courses');
      await expect(page.getByRole('button', { name: /^Account:/ })).toBeVisible();
      await page.goto('/#course/radar/what-is-radar');
      await page.evaluate(() => { document.documentElement.style.fontSize = '150%'; });
      const launcher = page.getByRole('button', { name: 'Feedback', exact: true });
      const menu = page.getByRole('menu', { name: 'Feedback options' });
      const popover = page.locator('.feedback-menu');

      for (const dark of [false, true]) {
        const theme = page.getByRole('switch', { name: 'Dark mode' });
        if ((await theme.getAttribute('aria-checked') === 'true') !== dark) {
          await theme[mobile ? 'tap' : 'click']();
        }
        await expect(launcher).toBeVisible();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        await launcher[mobile ? 'tap' : 'click']();
        await expect(menu).toBeVisible();
        const box = await popover.boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height).toBeLessThanOrEqual(height);
        await page.keyboard.press('End');
        const reportItem = menu.getByRole('menuitem', { name: 'Report an error', exact: true });
        await expect(reportItem).toBeFocused();
        await expect(reportItem).toBeInViewport();
        await reportItem[mobile ? 'tap' : 'click']();
        const dialog = page.getByRole('dialog', { name: 'Report an error' });
        await expect(dialog).toBeVisible();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        await page.keyboard.press('Escape');
        await expect(launcher).toBeFocused();
      }

      await page.goto('/#sign-in');
      await expect(page.getByRole('heading', { name: 'Sign in to Fieldbook' })).toBeVisible();
      await expect(launcher).toHaveCount(0);

      await page.goto('/#admin/paths');
      await expect(launcher).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  });
}

for (const width of [1280, 390, 320]) {
  test.describe(`site header at ${width}px`, () => {
    const mobile = width < 1280;
    test.use({ viewport: { width, height: 844 }, hasTouch: mobile, isMobile: mobile, colorScheme: 'light' });

    test('keeps the landing and workspace controls in the same visual and keyboard order', async ({ page, browserName }) => {
      await api(page);
      await page.goto('/');
      const header = page.getByRole('banner');
      const learning = header.getByRole('link', { name: 'My learning' });
      const theme = header.getByRole('switch', { name: 'Dark mode' });
      const account = header.getByRole('button', { name: /^Account:/ });
      const controls = [learning, theme, account];
      const avatar = account.locator('.account-avatar');
      const brand = header.getByRole('link', { name: 'Fieldbook' });
      const mark = brand.locator('.brand-mark');
      // WebKit on macOS uses Option+Tab to include links in sequential focus.
      const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';

      async function checkHeader() {
        await expect(avatar).toHaveText('SR');
        const boxes = await Promise.all(controls.map(control => control.boundingBox()));
        const [learningBox, themeBox, accountBox] = boxes;
        expect(learningBox.x + learningBox.width).toBeLessThan(themeBox.x);
        expect(themeBox.x + themeBox.width).toBeLessThan(accountBox.x);
        for (const box of boxes) {
          expect(box.height).toBe(themeBox.height);
          expect(box.height).toBeGreaterThanOrEqual(44);
          expect(box.y).toBe(themeBox.y);
        }

        await expect(brand.getByText('Fieldbook', { exact: true })).toBeVisible();
        await brand.focus();
        for (const control of controls) {
          await page.keyboard.press(tab);
          await expect(control).toBeFocused();
        }
        return avatar.evaluate(element => {
          const style = getComputedStyle(element);
          return [style.width, style.height, style.borderRadius];
        });
      }

      const appearance = await checkHeader();
      await expect(mark).toHaveCSS('background-color', 'rgb(29, 78, 216)');
      const themeWidth = (await theme.boundingBox()).width;
      await theme[mobile ? 'tap' : 'click']();
      await expect(theme).toBeChecked();
      await expect(mark).toHaveCSS('background-color', 'rgb(255, 171, 118)');
      expect((await theme.boundingBox()).width).toBe(themeWidth);
      expect(await checkHeader()).toEqual(appearance);

      await learning[mobile ? 'tap' : 'click']();
      await expect(page).toHaveURL(/#learning$/);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('My learning');
      await expect(learning).toHaveAttribute('aria-current', 'page');
      expect(await checkHeader()).toEqual(appearance);

      for (const route of ['#courses', '#domain/sensors', '#course/radar/overview', '#course/radar/what-is-radar']) {
        await page.goto('/' + route);
        await expect(theme).toBeChecked();
        expect(await checkHeader()).toEqual(appearance);
        await account[mobile ? 'tap' : 'click']();
        await expect(header.getByRole('menu', { name: 'Account options' })).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(account).toBeFocused();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }

      await theme.press('Space');
      await expect(theme).not.toBeChecked();
      await expect(mark).toHaveCSS('background-color', 'rgb(29, 78, 216)');
      expect(await checkHeader()).toEqual(appearance);
      if (!mobile) {
        await header.getByRole('link', { name: 'Curriculum', exact: true }).press('Enter');
        await expect(page.getByRole('region', { name: 'Course catalog' })).toBeFocused();
      }
      await header.getByRole('link', { name: 'Fieldbook' }).press('Enter');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn engineering by working the problem.');
    });

    test('keeps the account menu reachable with enlarged text and a long or missing name', async ({ page }) => {
      const state = await api(page);
      const name = '王'.repeat(100) + ' ' + 'محمد'.repeat(30);
      const email = 'learner-without-a-display-name@example.test';
      state.profile = { ...profile, user: { ...profile.user, name, email } };
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));

      const header = page.getByRole('banner');
      const account = header.getByRole('button', { name: /^Account:/ });
      const menu = header.getByRole('menu', { name: 'Account options' });

      for (const route of ['/', '/#courses']) {
        await page.goto(route);
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        for (const dark of [false, true]) {
          const theme = header.getByRole('switch', { name: 'Dark mode' });
          if ((await theme.getAttribute('aria-checked') === 'true') !== dark) await theme.press('Space');
          await account[mobile ? 'tap' : 'click']();
          await expect(menu).toBeVisible();
          const popover = header.locator('.menu-popover');
          await expect(popover.getByText(name, { exact: true })).toBeVisible();
          const box = await popover.boundingBox();
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width);
          expect(box.y + box.height).toBeLessThanOrEqual(844);
          await page.keyboard.press('End');
          const signOut = menu.getByRole('menuitem', { name: 'Sign out' });
          await expect(signOut).toBeFocused();
          await expect(signOut).toBeInViewport();
          await page.keyboard.press('Escape');
          await expect(account).toBeFocused();
          expect(await header.evaluate(element => element.scrollWidth)).toBe(width);
        }
      }

      state.profile = { ...profile, user: { ...profile.user, name: '  ', email } };
      await page.reload();
      await expect(account).toHaveAccessibleName('Account: ' + email);
      await expect(account.locator('.account-avatar')).toHaveText('L');
      expect(errors).toEqual([]);
    });
  });
}
