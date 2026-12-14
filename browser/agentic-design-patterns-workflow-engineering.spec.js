import { expect, test } from '@playwright/test';
import { labelProblems } from './fixtures/label-problems.js';

const courseId = 'agentic-design-patterns-workflow-engineering';
const base = '/#course/' + courseId + '/';
const tag = '@course:' + courseId;

test('a request selects a route and a failed gate stops the report', { tag }, async ({ page }) => {
  await page.goto(base + 'chains-and-routes');
  const lab = page.getByRole('region', { name: 'Route a request and check a report' });
  const request = lab.getByRole('combobox', { name: 'Request type' });
  const router = lab.getByRole('img', { name: /Router/ });
  const chain = lab.getByRole('img', { name: /Fixed report chain/ });
  await expect(request).toHaveValue('data');
  await expect(router).toHaveAccessibleName(/Fixture review: selected/);
  await request.selectOption('documentation');
  await expect(router).toHaveAccessibleName(/Source review: selected/);
  await request.selectOption('uncertain');
  await expect(router).toHaveAccessibleName(/Maintainer triage: selected/);
  await lab.getByRole('combobox', { name: 'Extracted unit' }).selectOption('in');
  await expect(chain).toHaveAccessibleName(/Unit gate: Blocked.*Format report: Not reached/);
  await expect(chain.getByText('NOT REACHED')).toHaveCount(2);
  await expect(router).toHaveAccessibleName(/Maintainer triage: selected/);
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(request).toHaveValue('data');
  await expect(chain).toHaveAccessibleName(/Report: Ready/);
});

test('the join waits for both checks and loses its time saving on one worker', { tag }, async ({ page }) => {
  await page.goto(base + 'parallel-join');
  const lab = page.getByRole('region', { name: 'Compare workflow schedules' });
  const workers = lab.getByRole('slider', { name: 'Available workers' });
  const schedule = lab.getByRole('img', { name: /Schedule on one clock/ });
  await expect(workers).toHaveValue('2');
  await expect(lab.getByRole('combobox', { name: 'Request type' })).toHaveCount(0);
  await expect(lab.locator('dd')).toHaveText(['12 s', '8 s', '4 s', '6 s']);
  await workers.press('Home');
  await expect(schedule.getByText('No second worker')).toBeVisible();
  await expect(lab.locator('dd')).toHaveText(['12 s', '12 s', '0 s', '10 s']);
  await workers.press('End');
  await expect(schedule.getByText('No second worker')).toHaveCount(0);
  await lab.getByRole('slider', { name: 'Fixture check duration (s)' }).press('Home');
  await expect(lab.locator('dd')).toHaveText(['7 s', '6 s', '1 s', '4 s']);
});

test('review rounds are visible on arrival and stop at the chosen cap', { tag }, async ({ page }) => {
  await page.goto(base + 'bounded-review-loop');
  const lab = page.getByRole('region', { name: 'Follow a bounded review loop' });
  const cap = lab.getByRole('slider', { name: 'Maximum review rounds' });
  const rounds = lab.getByRole('img', { name: /Share of runs/ });
  await expect(cap).toBeVisible();
  await expect(rounds).toHaveAccessibleName(/Round 3: .*16%.*9.6%.*6.4%/);
  await expect(lab.locator('dd')).toHaveText(['93.6%', '1.56', '6.4%']);
  await cap.press('Home');
  await expect(rounds).not.toHaveAccessibleName(/Round 2:/);
  await expect(lab.locator('dd')).toHaveText(['60.0%', '1.00', '40.0%']);
  await cap.press('End');
  const chance = lab.getByRole('slider', { name: /pass chance per round/ });
  await chance.press('Home');
  await expect(lab.locator('dd')).toHaveText(['0.0%', '5.00', '100.0%']);
  await chance.press('End');
  await expect(lab.locator('dd')).toHaveText(['100.0%', '1.00', '0.0%']);
  await chance.press('ArrowLeft');
  await expect(lab.locator('dd')).toHaveText(['>99.9%', '1.05', '<0.1%']);
});

test('execution diagrams keep labels separate at phone width', { tag }, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const id of ['chains-and-routes', 'parallel-join', 'bounded-review-loop']) {
    await page.goto(base + id);
    const lab = page.locator('.experiment');
    const plots = lab.locator('svg[role="img"]');
    await expect(plots.first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    if (id === 'chains-and-routes') {
      await lab.getByRole('combobox', { name: 'Request type' }).selectOption('documentation');
    } else if (id === 'parallel-join') {
      const duration = lab.getByRole('slider', { name: /Fixture check duration/ });
      await duration.press('ArrowLeft');
      await duration.press('ArrowLeft');
      await expect(duration).toHaveValue('4');
    }
    await expect.poll(() => plots.evaluateAll(labelProblems), { message: id }).toEqual([]);
  }
});

test('context reservations change which records fit', { tag }, async ({ page }) => {
  await page.goto(base + 'context-selection');
  const budget = page.getByRole('region', { name: 'Fit evidence into a worker’s context' });
  await expect(budget.getByText('500 tokens', { exact: true })).toBeVisible();
  const reserve = budget.getByRole('slider', { name: 'Reserved output (tokens)' });
  for (let step = 0; step < 8; step++) await reserve.press('ArrowRight');
  await expect(budget.getByText('unit-test@b2, 190 tokens. Withheld', { exact: true })).toBeVisible();
  await expect(budget.getByText('history-note@v1, 80 tokens. Included', { exact: true })).toBeVisible();
});

test('a conflicting retry and an out-of-scope request stay visible in their traces', { tag }, async ({ page }) => {
  await page.goto(base + 'idempotency-and-backoff');
  const recovery = page.getByRole('region', { name: 'Recover an interrupted run' });
  await recovery.getByRole('checkbox', { name: 'Change the fixture on retry' }).press('Space');
  await expect(recovery.getByText('Conflicting request', { exact: true })).toBeVisible();
  await recovery.getByRole('checkbox', { name: 'Reuse the operation key' }).press('Space');
  await expect(recovery.getByText('Duplicate effect', { exact: true })).toBeVisible();

  await page.goto(base + 'untrusted-evidence');
  const review = page.getByRole('region', { name: 'Review the exact revision' });
  await review.getByRole('combobox', { name: 'Fixture request' }).selectOption('write-status');
  const span = review.getByRole('slider', { name: 'Trace operation' });
  await expect(span).toHaveAttribute('max', '2');
  await span.press('End');
  await expect(review.getByText('Read-only role', { exact: true })).toBeVisible();
  await review.getByRole('checkbox', { name: 'Select shared branch' }).press('Space');
  await expect(review.getByText('Request approval for this operation', { exact: true })).toBeVisible();
});

test('the source view publishes runnable examples and chapter references', { tag }, async ({ page }) => {
  await page.goto(base + 'sources');
  const main = page.getByRole('main');
  for (const [name, file, code] of [
    ['Download the TypeScript review example', 'review.ts', 'export function review'],
    ['Download the Python recovery example', 'recover.py', 'def store_fixture'],
  ]) {
    const link = main.getByRole('link', { name });
    await expect(link).toHaveAttribute('download', file);
    const path = await link.getAttribute('href');
    const response = await page.request.get(new URL(path, page.url()).href);
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain(code);
  }
});
