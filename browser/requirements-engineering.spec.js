import { expect, test } from '@playwright/test';
import course from '../src/courses/requirements-engineering/course.js';
import { checkPictures } from './fixtures/lifecycle-picture-checks.js';

checkPictures(course);

async function openLab(page, lessonId, labId) {
  await page.goto('/#course/requirements-engineering/' + lessonId);
  const lab = page.getByRole('region', { name: course.labs[labId].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return lab;
}
const metric = (lab, name) => lab.locator('.lab-metrics > div').filter({ has: lab.page().getByText(name, { exact: true }) }).locator('dd');

test('a reading turns stale one second past the limit and recovers with the next reading', async ({ page }) => {
  const lab = await openLab(page, 'req-conops-operational-scenarios', 'lab-req-06');
  const clock = lab.getByRole('slider', { name: 'Clock time' });
  await expect(metric(lab, 'Label')).toHaveText('Stale');
  await clock.press('ArrowLeft');
  await expect(metric(lab, 'Label')).toHaveText('Current');
  await clock.fill('225');
  await expect(metric(lab, 'Age')).toHaveText('1 s');
  await lab.getByRole('radio', { name: 'Missing' }).click();
  await expect(metric(lab, 'Label')).toHaveText('Unknown');
  await expect(clock).toHaveCount(0);
});

test('rewriting the sentence clears the marks one by one', async ({ page }) => {
  const lab = await openLab(page, 'req-iso29148-gtwr-quality', 'lab-req-01');
  const sentence = lab.getByRole('textbox', { name: 'Draft requirement' });
  await expect(metric(lab, 'Vague words found')).toHaveText('2');
  await sentence.fill('The workspace shall display the update within 2 seconds.');
  await expect(metric(lab, 'Reviewer’s prompts')).toHaveText('0');
  await sentence.fill('');
  await expect(lab.getByText('Write a candidate obligation to review.').first()).toBeVisible();
  await sentence.fill('W'.repeat(260));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await lab.getByRole('button', { name: 'Show a worked rewrite' }).click();
  await expect(metric(lab, 'Reviewer’s prompts')).toHaveText('0');
});

test('an unfinished update stays in the count and takes the top percentile with it', async ({ page }) => {
  const lab = await openLab(page, 'req-nonfunctional-quality-attributes', 'lab-req-05');
  await lab.getByRole('slider', { name: 'Time limit' }).fill('1.4');
  await expect(metric(lab, 'Pass fraction')).toHaveText('4 ÷ 8 = 50.0%');
  await lab.getByRole('slider', { name: 'Percentile' }).fill('95');
  await expect(metric(lab, '95th percentile')).toHaveText('3.4 s');
  await lab.getByRole('checkbox').check();
  await expect(metric(lab, '95th percentile')).toHaveText('never finished');
});

test('a release with too little time for required work has no plan to rank', async ({ page }) => {
  const lab = await openLab(page, 'req-prioritization-tradeoffs', 'lab-req-04');
  const days = lab.getByRole('slider', { name: 'Timebox capacity' });
  await days.fill('4');
  await expect(metric(lab, 'Planned order')).toHaveText('No workable plan');
  await days.fill('11');
  await lab.getByRole('slider', { name: 'Export cost of delay' }).fill('20');
  await expect(metric(lab, 'Planned order')).toHaveText('Timestamp contract, Freshness status, History filter, Filtered export');
});
