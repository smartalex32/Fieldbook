import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('sonar-underwater-acoustics');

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
    metric: label => lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd'),
    set: (name, value) => lab.getByRole('slider', { name, exact: true }).fill(String(value)),
    choose: (name, value) => lab.getByRole('combobox', { name }).selectOption(value),
  };
}

test('sound and beam labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { metric, set, choose, lab } = await openLab(page, 'frequency-wavelength-and-phase');
  await expect(metric('Lag you can read')).toHaveText('90°');
  await set('Gap between them', 156.25);
  await expect(metric('Lag you can read')).toHaveText('90°');
  await expect(metric('Whole cycles hidden')).toHaveText('1');

  ({ metric, set } = await openLab(page, 'temperature-salinity-and-sound-speed'));
  await expect(metric('Depth error with 1500 m/s')).toHaveText('+0.14 m');
  await set('Surface salinity', 25);
  await expect(metric('Average speed for the timing')).toHaveText('1494.23 m/s');
  await set('Surface salinity', 31);
  await set('Bottom temperature', 2);
  await expect(metric('Depth error with 1500 m/s')).toHaveText('+0.61 m');

  ({ metric, set, choose, lab } = await openLab(page, 'refraction-through-layers'));
  await expect(metric('Rays that miss the bed')).toHaveText('0 of 7');
  await expect(lab.getByText('missed by this fan', { exact: true })).toBeVisible();
  await choose('Water', 'constant');
  await expect(metric('Rays that miss the bed')).toHaveText('3 of 7');
  await choose('Water', 'summer');
  await set('Source depth', 30);
  await expect(metric('Rays that miss the bed')).toHaveText('2 of 7');

  ({ metric, set, choose } = await openLab(page, 'ducts-channels-and-shadow-zones'));
  await expect(metric('Rays that miss the bed')).toHaveText('1 of 7');
  await set('Source depth', 200);
  await expect(metric('Rays that miss the bed')).toHaveText('3 of 7');
  await choose('Water', 'channel');
  await expect(metric('Rays that miss the bed')).toHaveText('7 of 7');

  ({ metric, set, choose } = await openLab(page, 'reflection-and-transmission'));
  await set('Angle from level', 20);
  await expect(metric('Power turned back')).toHaveText('100.0%');
  await set('Angle from level', 90);
  await expect(metric('Power turned back')).toHaveText('12.6%');
  await choose('Beyond the water', 'mud');
  await expect(metric('Power turned back')).toHaveText('2.2%');
  await choose('Beyond the water', 'air');
  await expect(metric('Shift within the cycle')).toHaveText('180°');

  ({ metric, set, choose, lab } = await openLab(page, 'spreading-and-absorption'));
  // The spreading bar keeps its length while the frequency adds heat.
  const spreadingBar = () => lab.locator('.lab-figure').first().locator('rect[height="24"]').nth(1).getAttribute('width');
  const before = await spreadingBar();
  await set('Frequency', 7);
  expect(await spreadingBar()).toBe(before);
  await expect(metric('Turned to heat')).toHaveText('34.34 dB');
  await choose('Room to spread', 'cylindrical');
  await expect(metric('Spreading')).toHaveText('50.00 dB');

  ({ metric, set, lab } = await openLab(page, 'beams-and-arrays'));
  await set('Wave comes from', 25);
  await expect(lab.getByText('sum is 17% of the best')).toBeVisible();
  await set('Array points to', 25);
  await expect(lab.getByText('sum is 100% of the best')).toBeVisible();
  await set('Array points to', 0);
  await set('Elements', 16);
  await expect(metric('Width of the main lobe')).toHaveText('6.4°');
});

test('echo, spectrum and survey labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { metric, set, choose, lab } = await openLab(page, 'passive-and-active-sonar-equations');
  await expect(metric('Spare after the margin')).toHaveText('+23.0 dB');
  await set('Distance', 3000);
  await expect(metric('Spare after the margin')).toHaveText('0.0 dB');
  await choose('Sonar', 'passive');
  await expect(lab.getByRole('slider', { name: 'Target strength' })).toHaveCount(0);

  ({ metric, set, choose } = await openLab(page, 'echo-timing-and-range-resolution'));
  await set('Noise, compared with the bed echo', 0.2);
  await expect(metric('Reported depth')).toHaveText('20.03 m');
  await choose('How to pick the echo', 'threshold');
  await expect(metric('Reported depth')).toHaveText('3.45 m');
  await set('Noise, compared with the bed echo', 0.08);
  await expect(metric('Reported depth')).toHaveText('8.06 m');

  ({ metric, set, choose, lab } = await openLab(page, 'single-beam-echo-sounding'));
  await expect(metric('Reported depth')).toHaveText('8.06 m');
  await lab.getByRole('checkbox', { name: 'Fish under the boat' }).uncheck();
  await expect(metric('Reported depth')).toHaveText('20.03 m');
  await set('Assumed sound speed', 1450);
  await expect(metric('Reported depth')).toHaveText('19.36 m');

  ({ metric, set, choose, lab } = await openLab(page, 'correlation-doppler-and-multipath'));
  await expect(metric('Expected shift')).toHaveText('+400.0 Hz');
  await choose('Recording', 'doppler-passive');
  // Even the coarsest window draws the record across the whole chart.
  await set('Window length', 0);
  await expect(lab.locator('.lab-stage-plot').last().locator('path[stroke-linecap="round"]')).toHaveCount(1);
  await expect(metric('Motion along the path')).toHaveText(/closing$/);
  await set('Moment to inspect', 3);
  await expect(metric('Motion along the path')).toHaveText(/opening$/);

  ({ metric, set, choose } = await openLab(page, 'multibeam-swath-geometry'));
  await choose('What is wrong', 'probe');
  await expect(metric('Error straight down')).toHaveText('0.00 m');
  await expect(metric('Error at the edge')).toHaveText('−0.34 m');
  await set('Edge beam from straight down', 65);
  await expect(metric('Error at the edge')).toHaveText('−0.73 m');

  ({ metric, set } = await openLab(page, 'side-scan-imaging-and-backscatter'));
  await expect(metric('Shadow on the bed')).toHaveText('6.0 m');
  for (const [altitude, shadow] of [[6, '18.0 m'], [30, '2.0 m']]) {
    await set('Height above the bed', altitude);
    await expect(metric('Shadow on the bed')).toHaveText(shadow);
    await expect(metric('Height worked out from the shadow')).toHaveText('3.0 m');
  }

  ({ metric, set } = await openLab(page, 'adcp-current-profiling'));
  await expect(metric('East')).toHaveText('+0.628 m/s');
  await set('Direction, clockwise from north', 0);
  await expect(metric('East')).toHaveText('0.000 m/s');
  await set('Change of the current from west to east', 0.04);
  await expect(metric('Error velocity')).toHaveText('+0.053 m/s');

  ({ metric, set, choose } = await openLab(page, 'reducing-soundings-to-a-datum'));
  await set('Water level above datum', 2);
  await expect(metric('Measured echo')).toHaveText('20.65 m');
  await expect(metric('Depth on the chart')).toHaveText('19.70 m');
  await choose('Calculation', 'tide');
  await expect(metric('Error on the chart')).toHaveText('+2.00 m');

  ({ metric, set, lab } = await openLab(page, 'uncertainty-and-survey-standards'));
  await set('Doubt in heave', 0.15);
  await expect(lab.getByText('Order 1a only')).toBeVisible();
  await set('Doubt in heave', 0.3);
  await expect(lab.getByText('over both limits')).toBeVisible();
});

test('the plain sum of the errors is drawn at its true size beside the combined one', async ({ page }) => {
  await page.goto('/' + courseHref(course, course.lessonsById.get('uncertainty-and-survey-standards')));
  const figure = page.locator('svg').filter({ hasText: 'plain sum' }).first();
  await expect(figure).toBeVisible();
  const [combined, sum] = (await figure.locator('rect').evaluateAll(bars => bars.map(bar => Number(bar.getAttribute('height'))))).slice(-2);
  expect(sum / combined).toBeCloseTo(0.29 / 0.1432, 1);
});
