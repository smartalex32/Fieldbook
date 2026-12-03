import { expect, test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });

checkCourseExperience('software-testing-quality-engineering');
checkCourseExperience('distributed-systems');
checkCourseExperience('distributed-simulation');

test('simulation preparation opens distributed systems with independent progress', async ({ page }) => {
  await page.goto('/#course/distributed-simulation/overview');
  const main = page.getByRole('main');
  await main.getByRole('link', { name: 'Start course' }).click();
  await main.getByRole('button', { name: 'Mark complete' }).click();

  await page.goto('/#course/distributed-simulation/overview');
  await main.getByRole('link', { name: 'Review communication, causality and failures' }).click();
  await expect(page).toHaveURL('/#course/distributed-systems/overview');
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '0');
  await page.goBack();
  await page.reload();
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '1');
});

test('testing distinguishes branch coverage, exact expectations and boundary detection', async ({ page }) => {
  await page.goto('/#course/software-testing-quality-engineering/coverage-and-mutation');
  const lab = page.getByRole('region', { name: 'Compare coverage and fault detection' });
  const metric = name => lab.locator('dl > div').filter({ hasText: name }).locator('dd');
  await expect(metric('Branch coverage')).toHaveText('100%');
  await expect(metric('Mutants detected')).toHaveText('0 / 3');
  await lab.getByRole('combobox', { name: 'Assertion' }).selectOption('exact');
  await expect(metric('Mutants detected')).toHaveText('2 / 3');
  await lab.getByRole('checkbox', { name: '1000 mm', exact: true }).press('Space');
  await expect(metric('Branch coverage')).toHaveText('100%');
  await expect(metric('Mutants detected')).toHaveText('3 / 3');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(metric('Mutants detected')).toHaveText('0 / 3');
});
