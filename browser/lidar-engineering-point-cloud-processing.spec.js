import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';
import { eachEquation } from './fixtures/each-equation.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('lidar-engineering-point-cloud-processing');

checkCourseExperience(course.id, { checkConsole: true });
checkCoursePictures(course);

/** Opens the lab of one lesson, with short ways to read a result and set a control. */
async function openLab(page, lessonId) {
  const lesson = course.lessonsById.get(lessonId);
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return {
    lab,
    reads: (label, value) => expect(lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd')).toHaveText(value),
    set: (name, value) => lab.getByRole('slider', { name, exact: true }).fill(String(value)),
    end: (name, key = 'End') => lab.getByRole('slider', { name, exact: true }).press(key),
    choose: (name, value) => lab.getByRole('combobox', { name, exact: true }).selectOption(value),
    check: name => lab.getByRole('checkbox', { name }).check(),
  };
}

test('ranging and scanning labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, choose, check } = await openLab(page, 'pulsed-time-of-flight');
  await reads('Reported distance', '600.0 m');
  await set('Flashes a second', 400);
  await reads('Reported distance', '225.3 m');

  ({ lab, reads, set } = await openLab(page, 'phase-and-fmcw-ranging'));
  await reads('Average of the 40 readings', '51.50 m');
  await set('Fine wave', 100);
  await set('Phase noise', 1.5);
  await expect(lab.getByText('12 of 40', { exact: false }).first()).toBeVisible();

  ({ reads, set } = await openLab(page, 'light-on-the-way'));
  await set('Distance', 1000);
  await reads('Chance of counting the echo', '27.9%');
  await set('Distance', 500);
  await set('Haze', 1);
  await reads('Chance of counting the echo', '98.9%');

  ({ reads, set } = await openLab(page, 'receivers-and-detection'));
  await reads('Chance of counting the echo', '86.1%');
  await set('Threshold, in noise spreads', 5);
  await reads('Chance of counting the echo', '18.0%');

  ({ reads, set } = await openLab(page, 'multiple-and-full-waveform-returns'));
  await reads('Heights in the point cloud', '22.0, 4.0, 0.0 m');
  await set('Rest after a return', 40);
  await reads('Heights in the point cloud', '22.0, 4.0 m');

  ({ reads, set } = await openLab(page, 'accuracy-precision-resolution'));
  await set('Random timing error', 0);
  await reads('Bias', '+3.0 cm');
  await reads('Scatter', '0.0 cm');

  ({ reads, set, check } = await openLab(page, 'intensity-and-radiometric-calibration'));
  await reads('Second pass, panel', '80 of 320');
  await check('Correct for distance');
  await reads('Second pass, panel', '320 of 320');
  await reads('Second pass, wet stone', '84 of 210');

  ({ lab, reads, set } = await openLab(page, 'airborne-footprint-and-density'));
  await reads('Patch of light, middle', '30.0 cm');
  await set('Height above ground', 2400);
  await reads('Patch of light, middle', '60.0 cm');
  await expect(lab.getByText('strip 1747 m wide', { exact: true })).toBeVisible();
  await set('Speed', 40);
  await expect(lab.getByText('5.7 pulses per m²', { exact: true })).toBeVisible();
  await set('Full scan angle', 30);
  await expect(lab.getByText('7.8 pulses per m²', { exact: true })).toBeVisible();

  ({ lab, reads, set } = await openLab(page, 'infrastructure-surveying-and-robotics'));
  await expect(lab.getByText('strip 22.5 m tall', { exact: true })).toBeVisible();
  await expect(lab.getByText('50 cm', { exact: true })).toHaveCount(2);
  await set('Speed', 30);
  await reads('Widest gap at the edge', '30.0 cm');
  await expect(lab.getByText('50 cm', { exact: true })).toHaveCount(2);

  ({ lab, set } = await openLab(page, 'error-budgets-and-uncertainty'));
  const pointingBar = lab.locator('.lab-stage-plot').last().locator('rect[stroke-width="1.8"]').nth(1);
  const barHeight = async () => Number(await pointingBar.getAttribute('height'));
  const lowBar = await barHeight();
  await set('Height above ground', 2000);
  expect(await barHeight() / lowBar).toBeCloseTo(2, 1);
  await set('Scan angle to inspect', 0);
  expect(await barHeight()).toBe(0);
  // The scale stays still when an error grows, so its bar grows in step.
  await set('Scan angle to inspect', 30);
  await set('Pointing', 0.1);
  const small = await barHeight();
  await set('Pointing', 0.3);
  expect(await barHeight() / small).toBeCloseTo(3, 1);
  await expect(lab.getByRole('slider', { name: 'Pointing' })).toHaveAttribute('max', '0.3');
  await expect(lab.getByRole('slider', { name: 'Fixed roll error' })).toHaveAttribute('max', '0.3');

  ({ reads, choose } = await openLab(page, 'mechanical-and-solid-state-scanners'));
  await reads('Widest gap at the edge', '1.00 m');
  await choose('Mirror', 'elliptical');
  await reads('Widest gap at the edge', 'lines cross here');

  ({ reads, set, check } = await openLab(page, 'direct-georeferencing'));
  await reads('Off to the side', '−12.86 m');
  await check('Use the measured roll');
  await reads('Off to the side', '0.00 m');
  await set('Clock late by', 20);
  await reads('Off along the track', '+1.20 m');

  ({ reads, set } = await openLab(page, 'boresight-and-strip-adjustment'));
  await set('Scan angle to inspect', -20);
  await reads('Shift at this angle', '−7.3 cm');
  await reads('Scatter at this angle', '8.1 cm');

  ({ reads, choose } = await openLab(page, 'frames-and-rigid-transforms'));
  await reads('Corner on the map', '(10.0, 22.0) m');
  await choose('Order', 'Shift, then turn');
  await reads('Corner on the map', '(−20.0, 12.0) m');
});

test('processing and product labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, end, choose } = await openLab(page, 'downsampling-and-outlier-filters');
  await reads('Strays caught', '14 of 14');
  await set('Allowed spreads above average', 3);
  await reads('Strays caught', '7 of 14');

  ({ reads, end } = await openLab(page, 'segmentation-and-classification'));
  await end('Tries so far');
  await reads('Best line so far', '39 of 70 points');

  ({ reads, end, choose } = await openLab(page, 'icp-registration'));
  await end('Round');
  await reads('True error in position', '0.17 m');
  await choose('How to measure a gap', 'Point to plane');
  await end('Round');
  await reads('True error in position', '0.03 m');

  ({ reads, end } = await openLab(page, 'when-icp-fails'));
  await end('Round');
  await reads('True error in position', '2.04 m');

  ({ reads, set, lab } = await openLab(page, 'lidar-slam-and-loop-closure'));
  await set('Turns too far by', 0.3);
  const correction = lab.getByRole('combobox', { name: 'Correction' });
  for (const [index, worst] of [[0, '11.3 m'], [1, '12.8 m'], [2, '0.6 m']]) {
    await correction.selectOption({ index });
    await reads('Worst error', worst);
  }

  ({ reads, set } = await openLab(page, 'ground-filtering'));
  await reads('Ground points lost', '1');
  await set('Slope allowed', 0);
  await reads('Ground points lost', '5');
  await reads('Other points kept', '0');
  await set('Height allowed', 1);
  await reads('Ground points lost', '0');
  await reads('Other points kept', '9');
  await set('Slope allowed', 0.15);
  await set('Height allowed', 0.3);
  await reads('Ground points lost', '0');
  await reads('Other points kept', '0');

  ({ reads, set, lab } = await openLab(page, 'meshes-and-reconstruction'));
  await reads('Worst error along the section', '7.9 m');
  await set('Longest side allowed', 14);
  await expect(lab.getByText('the mesh crosses the gorge')).toHaveCount(0);

  ({ reads, set } = await openLab(page, 'tiling-lod-and-web-rendering'));
  await reads('Gap on the screen', '0.87 pixels');

  ({ reads, set, end, lab } = await openLab(page, 'coasts-and-bathymetry'));
  await reads('Depth with both corrections', '5.00 m');
  await reads('Depth with neither', '6.47 m');
  await end('Light lost in each metre');
  await expect(lab.getByText('bed echo too weak to find')).toBeVisible();

  ({ reads, choose } = await openLab(page, 'change-detection-and-uncertainty'));
  await reads('Real changes found', '8 of 16');
  await reads('False alarms', '1 of 24');
});

test('symbols with subscripts are explained in the equation legends', async ({ page }) => {
  test.slow();
  for (const id of ['direct-georeferencing', 'error-budgets-and-uncertainty', 'normals-and-local-geometry', 'coasts-and-bathymetry']) {
    await page.goto('/' + courseHref(course, course.lessonsById.get(id)));
    const equations = page.locator('.equation-trigger');
    await expect(equations.first()).toBeVisible();
    for await (const equation of eachEquation(page, equations)) {
      if (!await equation.isVisible()) continue;
      await equation.click();
      await expect(page.locator('dl.equation-legend').first()).toBeAttached();
      await expect(page.getByText('Definition unavailable')).toHaveCount(0);
      await page.keyboard.press('Escape');
    }
  }
});
