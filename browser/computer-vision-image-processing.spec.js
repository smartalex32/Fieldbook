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

test('camera lab sliders stop before the lens model folds', async ({ page }) => {
  const lab = await openLab(page, course, 'camera-calibration');
  const focal = lab.getByRole('slider', { name: 'Focal scale' });
  const radial = lab.getByRole('slider', { name: 'Radial coefficient' });
  await expect(focal).toHaveAttribute('min', '400');
  for (const [name, value] of [['min', '-0.3'], ['max', '0.3']]) await expect(radial).toHaveAttribute(name, value);
  await radial.press('Home');
  // The upright grid lines keep their order from left to right at the top of the picture.
  const tops = await lab.getByRole('img', { name: /^The post lands at/ }).locator('g[clip-path] path').evaluateAll(lines =>
    lines.slice(0, 5).map(line => Number(line.getAttribute('d').slice(1).split(' ')[0])));
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
  expect(new Set(tops).size).toBe(5);
});

test('depth bands stay open at the top when they continue beyond the plot', async ({ page }) => {
  let lab = await openLab(page, course, 'epipolar-stereo');
  await lab.getByRole('slider', { name: 'disparity' }).fill('2');
  await expect(lab.getByText('continues to 40 m', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'disparity' }).fill('1');
  await expect(lab.getByText('continues without limit', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'disparity' }).fill('10');
  await expect(lab.getByText(/^continues/)).toHaveCount(0);
  lab = await openLab(page, course, 'reconstruction-and-photogrammetry');
  await lab.getByRole('slider', { name: 'Distance between positions' }).fill('0.5');
  await lab.getByRole('slider', { name: 'Distance to the point' }).fill('20');
  await expect(lab.getByText('continues to 66.27 m', { exact: true })).toBeVisible();
});

test('restoration lab blames rounding when there is no noise', async ({ page }) => {
  const lab = await openLab(page, course, 'restoration-and-enhancement');
  await lab.getByRole('slider', { name: 'Blur width' }).fill('3');
  await lab.getByRole('slider', { name: 'Noise' }).fill('0');
  await lab.getByRole('slider', { name: 'Holding back λ' }).fill('0');
  await expect(lab.getByText('rounding errors take over', { exact: true })).toBeVisible();
});

test('sharpening shows the blur and the sum behind its answer', async ({ page }) => {
  const lab = await openLab(page, course, 'smoothing-and-sharpening');
  await lab.getByText('sharpen', { exact: true }).click();
  await expect(lab.getByText('2 × 255 − 93.75 = 416.25', { exact: true })).toBeVisible();
});
