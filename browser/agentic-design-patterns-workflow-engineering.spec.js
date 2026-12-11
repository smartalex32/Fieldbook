import { expect, test } from '@playwright/test';

const courseId = 'agentic-design-patterns-workflow-engineering';
const base = '/#course/' + courseId + '/';
const tag = '@course:' + courseId;

test('review caps and context reservations change the values shown to the learner', { tag }, async ({ page }) => {
  await page.goto(base + 'bounded-review-loop');
  const pattern = page.getByRole('region', { name: 'Compare workflow schedules' });
  await pattern.getByText('Compare a bounded review loop', { exact: true }).press('Enter');
  await expect(pattern.getByText('93.6%', { exact: true })).toBeVisible();
  await pattern.getByRole('slider', { name: 'Maximum review rounds' }).press('Home');
  await expect(pattern.getByText('60.0%', { exact: true })).toBeVisible();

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
