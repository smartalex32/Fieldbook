import { expect, test } from '@playwright/test';
import course from '../src/courses/digital-engineering-mbse/course.js';
import { checkPictures } from './fixtures/lifecycle-picture-checks.js';

checkPictures(course);

async function openLab(page, lessonId, labId) {
  await page.goto('/#course/digital-engineering-mbse/' + lessonId);
  const lab = page.getByRole('region', { name: course.labs[labId].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return lab;
}
const metric = (lab, name) => lab.locator('.lab-metrics > div').filter({ has: lab.page().getByText(name, { exact: true }) }).locator('dd');

test('a later crossing waits less and a shorter period breaks the power budget', async ({ page }) => {
  const lab = await openLab(page, 'constraints-and-budgets', 'crossing-wait');
  await expect(lab.getByText('35 s in all')).toBeVisible();
  await lab.getByRole('slider', { name: 'Moment of the crossing' }).fill('50');
  await expect(lab.getByText('20 s in all')).toBeVisible();
  await lab.getByRole('radio', { name: '15 s' }).click();
  await expect(lab.getByText('12.5 s in all')).toBeVisible();
  await expect(metric(lab, 'Longest case at this period')).toHaveText('15 + 5 = 20 s');
  await expect(metric(lab, 'Power budget of 1.15 W')).toHaveText('Exceeded');
});

test('an importer that uses the unit refuses a bare number', async ({ page }) => {
  const lab = await openLab(page, 'model-exchange', 'unit-exchange');
  await expect(metric(lab, 'Period in the firmware')).toHaveText('15 ms');
  await lab.getByRole('radio', { name: 'Uses the unit' }).click();
  await expect(metric(lab, 'Period in the firmware')).toHaveText('None, import refused');
  for (const sent of ['15 s', '15000 ms']) {
    await lab.getByRole('radio', { name: sent, exact: true }).click();
    await expect(metric(lab, 'Read-back check')).toHaveText('Same as the model');
  }
  await lab.getByRole('radio', { name: 'Assumes s' }).click();
  await expect(metric(lab, 'Period in the firmware')).toHaveText('4.2 h');
});

test('hiding a link drops the power sum from the review list', async ({ page }) => {
  const lab = await openLab(page, 'adoption-and-change', 'change-impact');
  await expect(metric(lab, 'Missed by the links')).toHaveText('None');
  await lab.getByRole('checkbox').uncheck();
  await expect(metric(lab, 'Missed by the links')).toHaveText('POWER-01');
  await expect(lab.getByRole('listitem')).toHaveCount(6);
});
