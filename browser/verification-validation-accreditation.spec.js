import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { expectEquationsExplained, openLab } from './fixtures/lab-readings.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

const course = catalog.coursesById.get('verification-validation-accreditation');

checkCoursePictures(course);

test('labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, pick, choose, tick } = await openLab(page, course, 'conceptual-validation');
  await reads('Gap at 600 s, 0.50 K allowed', '1.21 K');
  await set('Vent opening', 0.4);
  await expect(lab.getByText('needs two temperatures')).toBeVisible();
  await set('Vent opening', 0.5);
  await expect(lab.getByText('one temperature will do')).toBeVisible();

  ({ lab, reads, pick, choose, tick } = await openLab(page, course, 'software-verification'));
  await expect(lab.getByText('fault found')).toBeVisible();
  await choose('10, 10, 10 K');
  await expect(lab.getByText('fault missed')).toBeVisible();
  await choose('10, 5, 2.5 K');
  await pick('Fault in the program', 'sign');
  await reads('Checks that fail', '2');
  await tick('Fault was already in the saved run', false);
  await reads('Checks that fail', '3');

  ({ lab, reads, set } = await openLab(page, course, 'numerical-verification'));
  for (const [count, error] of [[5, '0.0939 K'], [8, '0.0582 K']]) {
    await set('Coarse step count', count);
    await reads('Finest error', error);
    await expect(lab.getByText('finest within 0.10 K')).toBeVisible();
  }

  ({ lab, reads, set } = await openLab(page, course, 'data-provenance'));
  await reads('Model minus reading', '−0.41 K');
  await set('Assumed shutoff on the logger clock', 45);
  await reads('Reading', '3.80 K');
  await reads('Model minus reading', '−0.12 K');

  ({ reads, set } = await openLab(page, course, 'experimental-design'));
  await reads('Difference between reductions', '2.00 K');
  await set('Interaction strength', 0);
  await reads('Difference between reductions', '0.00 K');

  ({ reads, set } = await openLab(page, course, 'sensitivity-analysis'));
  await reads('Fan reduction, selected opening', '3.00 K');
  await set('Vent opening', 1);
  await reads('Fan reduction, selected opening', '4.00 K');

  ({ reads, set } = await openLab(page, course, 'uncertainty-quantification'));
  await reads('Lowest to highest possible', '3.01 to 4.07 K');
  await set('Number of draws', 5);
  await reads('Standard error of that mean', '0.011 K');
  await reads('Lowest to highest possible', '3.01 to 4.07 K');

  ({ lab, reads, set, tick } = await openLab(page, course, 'calibration-and-holdout'));
  await set('Cooling rate', 153);
  await reads('Fitting run: model minus reading', '−0.01 K');
  await tick('Open the kept-back run');
  await reads('Kept-back run: model minus reading', '−0.51 K');
  await reads('Independent test?', 'yes');
  await tick('Open the kept-back run', false);
  await reads('Independent test?', 'yes, if the rate stays put');
  await reads('Kept-back run: model minus reading', 'hidden again');
  await expect(lab.getByText('reading hidden again')).toBeVisible();
  await set('Cooling rate', 140);
  await reads('Independent test?', 'no, needs a fresh run');

  ({ reads, set } = await openLab(page, course, 'statistical-validation'));
  await reads('95% interval for the mean', '0.015 to 0.385 K');
  await set('Scatter scale', 2);
  await reads('Mean-bias criterion', 'Inconclusive');

  ({ reads, pick } = await openLab(page, course, 'reproducible-baselines'));
  await reads('Still stands', 'E-07');
  await pick('What changed', 'wording');
  await reads('Check again', 'nothing');

  ({ reads, pick } = await openLab(page, course, 'accreditation-decision'));
  await pick('Observed mean agreement', 'Inconclusive');
  await reads('Recommendation', 'Collect more evidence');

  ({ lab, reads, set } = await openLab(page, course, 'continuous-validation'));
  await set('Misses in a row before a review', 1);
  await reads('Review opens', 'week 2');
  await expect(lab.getByText('false alarm')).toBeVisible();
  await set('Misses in a row before a review', 2);
  await reads('First review after the change', 'week 14');
  await reads('Review opens', 'week 14');
  await set('Shift caused by the new screen', 0.4);
  await reads('Review opens', 'week 30');
});

test('every equation symbol has a meaning', async ({ page }) => {
  test.slow();
  await expectEquationsExplained(page, course);
});
