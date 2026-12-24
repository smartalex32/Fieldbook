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
  await expect(labMetric(lab, 'Largest score at')).toHaveText('lag 11');
  // The status, the slider and the metric agree at every start the slider allows.
  const lag = lab.getByRole('slider', { name: 'Lag' });
  const start = lab.getByRole('slider', { name: 'Where the shape starts' });
  await expect(lag).toHaveAttribute('max', '11');
  await expect(start).toHaveAttribute('max', '7');
  await lag.fill('11');
  for (const at of ['0', '4', '7']) {
    await start.fill(at);
    await expect(labMetric(lab, 'Largest score at')).toHaveText('lag 11');
    await expect(lab.getByText('largest score', { exact: true })).toBeVisible();
  }
});

test('aliasing lab warns at exactly half the sample rate', async ({ page }) => {
  const lab = await openLab(page, course, 'sampling-and-aliasing');
  await lab.getByRole('slider', { name: 'Source frequency' }).fill('55');
  await expect(lab.getByText('aliased', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Sample rate' }).fill('110');
  await expect(lab.getByText('at the limit', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Sample rate' }).fill('120');
  await expect(lab.getByText('reported correctly', { exact: true })).toBeVisible();
});

test('recursive lab lists a final value only when the chart shows it', async ({ page }) => {
  const lab = await openLab(page, course, 'iir-filter-design');
  const pole = lab.getByRole('slider', { name: 'Pole coefficient a' });
  await pole.fill('0.95');
  await expect(lab.getByText('Final value', { exact: true })).toBeVisible();
  await pole.fill('0.99');
  await expect(lab.getByText('final value 25 K,', { exact: true })).toBeVisible();
  await expect(lab.getByText('Final value', { exact: true })).toHaveCount(0);
  await pole.fill('1');
  await expect(lab.getByText(/final value 25/)).toHaveCount(0);
  await expect(lab.getByText('Final value', { exact: true })).toHaveCount(0);
});

test('filter design lab meets its limits when the cutoff is lowered', async ({ page }) => {
  const lab = await openLab(page, course, 'fir-filter-design');
  await expect(lab.getByText('misses: 30 Hz gain', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Ideal cutoff' }).fill('14');
  await expect(lab.getByText('meets all three limits', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Ideal cutoff' }).fill('20');
  await lab.getByText('none', { exact: true }).click();
  await lab.getByRole('slider', { name: 'Ideal cutoff' }).fill('32');
  // The tallest gain of all settings stays inside the plot, below its heading.
  const plot = lab.getByRole('img', { name: /^Gain / });
  const [curve, heading] = await plot.evaluate(svg => {
    const box = element => element.getBoundingClientRect();
    const widest = [...svg.querySelectorAll('path[fill="none"]')].sort((a, b) => box(b).width - box(a).width)[0];
    return [box(widest).top, box([...svg.querySelectorAll('text')].find(text => text.textContent === 'Gain')).bottom];
  });
  expect(curve).toBeGreaterThan(heading);
  await lab.getByText('Hann', { exact: true }).click();
  await lab.getByRole('slider', { name: 'Number of taps' }).press('End');
  await expect(labMetric(lab, 'Delay')).toHaveText('150 ms, missed');
});

test('equation legends name the frequencies that are easy to mix up', async ({ page }) => {
  for (const [route, math, meanings] of [
    ['reference', 'f_{\\mathrm{alias}}=', ['Apparent frequency of the sampled tone', 'Physical tone frequency in hertz']],
    ['reference', 'f_{\\text{out}}=', ['Output sample rate', 'Original sample rate']],
    ['resampling', 'f_{\\text{out}}=', ['Output sample rate', 'Original sample rate']],
    ['discrete-time-fourier-transform', '\\omega=2\\pi f/f_s', ['Physical frequency in hertz', 'Sample rate in samples per second']],
    ['z-transform-and-stability', '(1-r^N)/(1-r)', ['Repeated multiplier']],
    ['impulse-response-and-convolution', 'A\\sum_n', ['Bound on the input magnitude']],
  ]) {
    await page.goto(`/#course/${course.id}/${route}`);
    await page.locator('main .equation-trigger').filter({ has: page.locator('annotation').filter({ hasText: math }) }).first().press('Enter');
    for (const meaning of meanings) await expect(page.getByRole('tooltip')).toContainText(meaning);
    await page.keyboard.press('Escape');
  }
});
