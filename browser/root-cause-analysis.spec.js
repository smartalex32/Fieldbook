import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkPictures } from './fixtures/lifecycle-picture-checks.js';

const id = 'root-cause-analysis';
const path = lesson => `/#course/${id}/${lesson}`;
const metric = (lab, title) => lab.getByText(title, { exact: true }).locator('xpath=following-sibling::dd');

checkCourseExperience(id, { checkConsole: true });
checkPictures(catalog.coursesById.get(id));

test('clock uncertainty and shared conditions change the supported conclusion', async ({ page }) => {
  await page.goto(path('bound-event-order'));
  const timeline = page.getByRole('region', { name: 'Compare two clock intervals' });
  const clock = timeline.getByRole('slider', { name: 'Bound per clock' });
  await expect(metric(timeline, 'Ingress and worker')).toHaveText('Either could be first, or both together');
  await clock.press('ArrowLeft');
  await clock.press('ArrowLeft');
  await expect(metric(timeline, 'Ingress and worker')).toHaveText('Ingress was first, or both together');
  await clock.press('Home');
  await expect(metric(timeline, 'Ingress and worker')).toHaveText('Ingress was first');
  await timeline.locator('summary').press('Enter');
  await expect(timeline.getByRole('row', { name: /^Ingress/ })).toContainText('12–12 s');
  await timeline.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(clock).toHaveValue('4');

  await page.goto(path('build-a-fault-tree'));
  const tree = page.getByRole('region', { name: 'Test fault-tree combinations' });
  await tree.getByRole('checkbox', { name: /Primary queue blocked/ }).press('Space');
  await expect(metric(tree, 'Top event')).toHaveText('Inactive');
  await tree.getByRole('checkbox', { name: /Standby unavailable/ }).press('Space');
  await expect(metric(tree, 'Top event')).toHaveText('Active');
  await tree.getByRole('combobox', { name: 'Fault model' }).selectOption('shared');
  await tree.getByRole('checkbox', { name: /Shared dependency/ }).press('Space');
  await expect(metric(tree, 'Top event')).toHaveText('Active');
  await tree.locator('summary').press('Enter');
  await expect(tree.getByRole('row', { name: 'C Shared dependency unavailable' })).toBeVisible();
});

for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
  test(`Cedar evidence and closure criteria stay readable at ${width}px in ${colorScheme}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto(path('isolate-a-software-change'));
    const replay = page.getByRole('region', { name: 'Replay the Cedar evidence' });
    await replay.getByRole('combobox', { name: 'Station sequence' }).selectOption('b');
    await expect(metric(replay, 'Station A output')).toHaveText('31 µg/L');
    const stage = replay.getByRole('slider', { name: 'Replay stage' });
    await stage.press('ArrowRight');
    await replay.locator('summary').press('Enter');
    await expect(replay.getByRole('row', { name: 'B 2030-01-17 31 C14-B' })).toBeVisible();
    await stage.press('ArrowRight');
    await expect(replay.getByText('RUN-3 · P3 · K2 · cold cache', { exact: true })).toBeVisible();
    await stage.press('ArrowRight');
    await expect(replay.getByText('RUN-P · P4 · K2 · cold cache', { exact: true })).toBeVisible();
    await expect(replay.getByRole('row', { name: /^B C14-B 31 31 / })).toContainText('Fill');
    await stage.press('End');
    await expect(replay.getByText('RUN-K · P4 · K2 · cold cache', { exact: true })).toBeVisible();
    await expect(metric(replay, 'Station A output')).toHaveText('23 µg/L');
    // Keep the evidence disclosure open while moving between replay stages.
    await expect(replay.getByRole('row', { name: /^A C14-A 23 23 / })).toContainText('Fill');
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await page.goto(path('test-action-effectiveness'));
    const effect = page.getByRole('region', { name: 'Check the follow-up window' });
    await expect(metric(effect, 'Follow-up criteria')).toHaveText('Met in this comparison');
    const window = effect.getByRole('combobox', { name: 'Follow-up window' });
    await window.selectOption('short');
    await expect(effect.getByText('Observation window has too few eligible runs')).toBeVisible();
    await window.selectOption('changed');
    await expect(effect.getByText('Workload does not match the baseline')).toBeVisible();
    await expect(effect.getByText(/they could not have failed this way/)).toBeVisible();
    await expect(effect.getByText('1,200 runs, few count', { exact: true })).toBeVisible();
    await window.selectOption('repeated');
    await expect(effect.getByText('Observed failure rate exceeds the ceiling')).toBeVisible();
    await effect.locator('summary').press('Enter');
    await expect(effect.getByRole('row', { name: /^Recurring failures / })).toContainText('1.17%');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await page.goto(path('assessment/cedar-investigation'));
    await expect(page.getByRole('row', { name: /^RUN-4 / })).toContainText('day-only key K1');
    const selfReview = page.getByRole('main').getByRole('link', { name: 'Write a reviewable causal account and reopen rule' });
    await expect(selfReview).toHaveAttribute('href', '#course/root-cause-analysis/write-the-investigation-record');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('fault condition selection and reset respond to emulated phone touch', async ({ browser, browserName, baseURL }) => {
  const device = devices[browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7'];
  const page = await browser.newPage({ ...device, baseURL, colorScheme: 'dark', reducedMotion: 'reduce' });
  try {
    await page.goto(path('build-a-fault-tree'));
    const tree = page.getByRole('region', { name: 'Test fault-tree combinations' });
    await tree.getByText('C · Invalid configuration', { exact: true }).tap();
    await expect(metric(tree, 'Top event')).toHaveText('Active');
    await tree.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(metric(tree, 'Top event')).toHaveText('Inactive');
  } finally {
    await page.close();
  }
});

test('equal mixes show the slowdown that the overall mean hides', async ({ page }) => {
  await page.goto(path('compare-performance-cohorts'));
  const lab = page.getByRole('region', { name: 'Separate the build from the workload' });
  await expect(metric(lab, 'Old mean')).toHaveText('72.0 ms');
  await expect(metric(lab, 'New mean')).toHaveText('52.0 ms');
  await lab.getByRole('slider', { name: 'Old build' }).fill('50');
  await lab.getByRole('slider', { name: 'New build' }).fill('50');
  await expect(metric(lab, 'Change in the mean')).toHaveText('+4.0 ms');
  await lab.getByRole('slider', { name: 'New build' }).fill('40');
  await expect(lab.getByText(/The mean did not move/)).toBeVisible();
});

test('a healthy probe hides a queue that grows until workers are allowed', async ({ page }) => {
  await page.goto(path('diagnose-a-stalled-service'));
  const lab = page.getByRole('region', { name: 'Balance a stalled queue' });
  await expect(metric(lab, 'Health check')).toHaveText('OK');
  await expect(metric(lab, 'Waiting at the end')).toHaveText('45');
  await lab.getByRole('radio', { name: 'Two', exact: true }).click();
  await expect(metric(lab, 'Jobs finished')).toHaveText('40');
  await expect(metric(lab, 'Waiting at the end')).toHaveText('5');
  await lab.getByRole('radio', { name: 'One', exact: true }).click();
  await lab.getByRole('slider', { name: 'Arrivals per minute' }).fill('2');
  await expect(lab.getByText(/the queue stays the same length/)).toBeVisible();
});

test('the shared dependency tree in the lesson on minimal sets marks both smallest sets', async ({ page }) => {
  await page.goto(path('find-minimal-sets'));
  const tree = page.getByRole('region', { name: 'Test fault-tree combinations' });
  await tree.getByRole('combobox', { name: 'Fault model' }).selectOption('shared');
  await tree.getByRole('checkbox', { name: /Primary local fault/ }).check();
  await expect(metric(tree, 'Top event')).toHaveText('Inactive');
  await tree.getByRole('checkbox', { name: /Standby local fault/ }).check();
  await expect(metric(tree, 'Top event')).toHaveText('Active');
  await expect(tree.getByText('A with B reach the top. Nothing here is spare.')).toBeVisible();
});
