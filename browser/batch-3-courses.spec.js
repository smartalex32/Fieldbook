import { expect, test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });

for (const courseId of [
  'coordinate-systems-transformations',
  'numerical-methods',
  'computer-networking',
  'devsecops-ci-cd',
  'digital-engineering-mbse',
]) {
  checkCourseExperience(courseId);
}

test('digital-engineering-mbse screens a shorter reporting deadline against the power budget', async ({ page }) => {
  await page.goto('/#course/digital-engineering-mbse/trade-studies');
  const lab = page.getByRole('region', { name: 'Compare candidate sample periods' });
  await expect(lab.getByText('35 s (timing pass), 1.000 W (power pass)', { exact: true })).toBeVisible();
  const deadline = lab.getByRole('slider', { name: 'Reporting deadline' });
  await deadline.fill('20');
  await expect(lab.getByText('20 s (timing pass), 1.200 W (power fail)', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Extra cycle energy' }).fill('3');
  await expect(lab.getByText('20 s (timing pass), 1.000 W (power pass)', { exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(deadline).toHaveValue('35');
});

test('digital-engineering-mbse retries the same record and ignores an unrelated receipt', async ({ page }) => {
  await page.goto('/#course/digital-engineering-mbse/state-machines');
  const lab = page.getByRole('region', { name: 'Replay a lost acknowledgement' });
  for (const event of ['Store and send M-1', 'Lose the link', 'Restore the link', 'Acknowledge M-2']) {
    await lab.getByRole('button', { name: event }).press('Enter');
  }
  await expect(lab.getByText('Acknowledge M-2 · ignored in this state', { exact: true })).toBeVisible();
  await expect(lab.getByText('Awaiting receipt', { exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Acknowledge M-1' }).press('Enter');
  await expect(lab.getByText('Idle', { exact: true })).toBeVisible();
  await expect(lab.locator('dl > div').filter({ hasText: 'Transmissions' }).locator('dd')).toHaveText('2');
  await expect(lab.locator('dl > div').filter({ hasText: 'Confirmations' }).locator('dd')).toHaveText('1');
});
