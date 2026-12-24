import { expect, test } from '@playwright/test';
import course from '../src/courses/digital-signal-processing/course.js';
import { checkPictures, labMetric, openLab } from './fixtures/picture-checks.js';

checkPictures(course);

test('converter lab shows clipping errors far beyond the rounding band', async ({ page }) => {
  const lab = await openLab(page, course, 'sampled-signals');
  await expect(labMetric(lab, 'Clipped readings')).toHaveText('0');
  await lab.getByRole('slider', { name: 'Top of the range' }).fill('19');
  await expect(labMetric(lab, 'Clipped readings')).toHaveText('3');
  await expect(lab.getByText('3 clipped', { exact: true })).toBeVisible();
});

test('system lab finds the rule that fails each test', async ({ page }) => {
  const lab = await openLab(page, course, 'discrete-lti-systems');
  await expect(labMetric(lab, 'Largest difference')).toHaveText('0');
  await lab.getByText('size', { exact: true }).click();
  await expect(labMetric(lab, 'Largest difference')).toHaveText('6');
  await lab.getByText('× index', { exact: true }).click();
  await expect(labMetric(lab, 'Largest difference')).toHaveText('0');
  await lab.getByRole('slider', { name: 'Scale' }).fill('1');
  await lab.getByRole('slider', { name: 'Delay' }).fill('1');
  await expect(labMetric(lab, 'Largest difference')).toHaveText('3');
});

test('correlation lab is misled by an offset', async ({ page }) => {
  const lab = await openLab(page, course, 'correlation-and-lag');
  await expect(labMetric(lab, 'Largest score at')).toHaveText('lag 4');
  await lab.getByText('repeating', { exact: true }).click();
  await expect(labMetric(lab, 'Largest score at')).toHaveText('lag 4, 9');
  await lab.getByText('with offset', { exact: true }).click();
  await expect(labMetric(lab, 'Largest score at')).toHaveText('lag 12');
});

test('filter design lab meets its limits when the cutoff is lowered', async ({ page }) => {
  const lab = await openLab(page, course, 'fir-filter-design');
  await expect(lab.getByText('misses: 30 Hz gain', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Ideal cutoff' }).fill('14');
  await expect(lab.getByText('meets all three limits', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Ideal cutoff' }).fill('20');
  await lab.getByRole('slider', { name: 'Number of taps' }).press('End');
  await expect(labMetric(lab, 'Delay')).toHaveText('150 ms, missed');
});
