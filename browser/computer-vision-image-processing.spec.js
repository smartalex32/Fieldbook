import { expect, test } from '@playwright/test';
import course from '../src/courses/computer-vision-image-processing/course.js';
import { checkPictures, labMetric, openLab } from './fixtures/picture-checks.js';

checkPictures(course);

test('sampling lab shows false stripes and the filter removes them', async ({ page }) => {
  const lab = await openLab(page, course, 'sampling-and-quantization');
  await expect(labMetric(lab, 'Stripes in the pixels')).toHaveText('70 cycles/mm');
  await lab.getByRole('checkbox', { name: 'Low-pass filter first' }).check();
  await expect(lab.getByText('stripes removed first', { exact: true })).toBeVisible();
});

test('edge lab thins two responding columns to one', async ({ page }) => {
  const lab = await openLab(page, course, 'sobel-and-canny');
  await expect(labMetric(lab, 'Pixels kept')).toHaveText('20');
  await lab.getByRole('checkbox', { name: 'Thin the edge first' }).check();
  await expect(labMetric(lab, 'Pixels kept')).toHaveText('10');
  await lab.getByRole('slider', { name: 'Sobel magnitude cutoff' }).press('End');
  await expect(lab.getByText('no edge left', { exact: true })).toBeVisible();
});

test('deblurring lab needs more restraint when the noise grows', async ({ page }) => {
  const lab = await openLab(page, course, 'restoration-and-enhancement');
  await expect(lab.getByText('closer to the truth', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Noise' }).fill('0.04');
  await expect(lab.getByText('worse than the recording', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Holding back λ' }).fill('4');
  await expect(lab.getByText('closer to the truth', { exact: true })).toBeVisible();
});

test('stereo lab reports no depth at zero disparity', async ({ page }) => {
  const lab = await openLab(page, course, 'epipolar-stereo');
  await expect(labMetric(lab, 'Depth')).toHaveText('4 m');
  await lab.getByRole('slider', { name: 'Signed left-minus-right disparity' }).fill('0');
  await expect(labMetric(lab, 'Depth')).toHaveText('no finite depth');
});

test('basin replay withholds or publishes each scene as the capstone does', async ({ page }) => {
  const lab = await openLab(page, course, 'monitoring-capstone');
  const area = labMetric(lab, 'Area to publish');
  for (const [scene, result] of [['normal', '2.00 m²'], ['shadow', '2.00 m²'], ['stale_reference', 'withheld'], ['glare', '2.50 m²'], ['occlusion', 'withheld'], ['cropped', 'withheld']]) {
    await lab.getByRole('combobox', { name: 'Scene' }).selectOption(scene);
    await expect(area).toHaveText(result);
  }
});
