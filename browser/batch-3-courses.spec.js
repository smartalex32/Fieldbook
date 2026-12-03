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
