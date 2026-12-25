import { devices, expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { openCourseUnits } from './fixtures/course-navigation.js';
import { labMetric, openLab } from './fixtures/picture-checks.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

const course = catalog.coursesById.get('antenna-microwave-engineering');

const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const labLessons = [...new Map(lessons.filter(lesson => lesson.lab).map(lesson => [lesson.lab, lesson])).values()];

test.describe.configure({ mode: 'parallel' });

checkCourseExperience(course.id, { checkConsole: true });
checkCoursePictures(course);

for (const [width, colorScheme] of [[320, 'light'], [320, 'dark'], [1280, 'light'], [1280, 'dark']]) {
  test(`lab boundaries and controls at ${width}px in ${colorScheme} with 200% text`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const lesson of labLessons) {
      await test.step(lesson.lab, async () => {
        const lab = await openLab(page, course, lesson.id);
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
        for (const role of ['slider', 'combobox', 'img']) {
          for (const item of await lab.getByRole(role).all()) await expect(item).toHaveAccessibleName(/\S/);
        }
        for (const slider of await lab.getByRole('slider').all()) {
          const initial = await slider.inputValue();
          const [min, max] = await slider.evaluate(element => [element.min, element.max]);
          for (const [key, value] of [['Home', min], ['End', max]]) {
            await slider.press(key);
            await expect(slider).toBeFocused();
            await expect(slider).toHaveValue(value);
            await expect(lab.locator('.lab-metrics')).not.toContainText(/\b(?:NaN|Infinity)\b/);
            expect(await lab.locator('svg path[d*="NaN"], svg path[d*="Infinity"]').count()).toBe(0);
          }
          await reset.press('Enter');
          await expect(reset).toBeFocused();
          await expect(slider).toHaveValue(initial);
        }
        for (const select of await lab.getByRole('combobox').all()) {
          const initial = await select.inputValue();
          const alternative = await select.locator('option').evaluateAll((options, value) =>
            options.find(option => !option.disabled && option.value !== value)?.value, initial,
          );
          if (alternative === undefined) continue;
          await select.selectOption(alternative);
          await expect(select).toHaveValue(alternative);
          await expect(lab.locator('.lab-metrics')).not.toContainText(/\b(?:NaN|Infinity)\b/);
          await reset.press('Enter');
          await expect(select).toHaveValue(initial);
        }
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      });
    }
    expect(errors).toEqual([]);
  });
}

for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
  test(`each unit leads from its introduction into practice at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const main = page.getByRole('main');
    for (const { lessons: unitLessons } of units) {
      const [intro] = unitLessons;
      const practice = unitLessons.find(lesson => !lesson.intro);
      await page.goto('/' + courseHref(course, practice));
      const preparation = (await openCourseUnits(page)).getByRole('link', { name: intro.title, exact: true });
      await expect(preparation).toHaveAttribute('href', courseHref(course, intro));
      await preparation.press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(intro.title);
      for (const next of unitLessons.slice(1, unitLessons.indexOf(practice) + 1)) {
        await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(next.title);
      }
    }
  });
}

test('antenna labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'current-element-radiation');
  await expect(labMetric(lab, 'Directivity')).toHaveText('1.78 dBi');
  await lab.getByRole('slider', { name: 'Direction from broadside' }).fill('90');
  await expect(labMetric(lab, 'Level this way')).toHaveText('null');
  await lab.getByRole('slider', { name: 'Dipole length' }).fill('1.5');
  await expect(labMetric(lab, 'Strongest at')).toHaveText('±47.4°');

  lab = await openLab(page, course, 'field-regions-and-far-field');
  await lab.getByRole('slider', { name: 'Distance as a share' }).fill('1');
  await expect(labMetric(lab, 'Lag from the rule')).toHaveText('22.5°');

  lab = await openLab(page, course, 'directivity-gain-efficiency');
  await expect(labMetric(lab, 'Realised gain')).toHaveText('1.00 dBi');
  await lab.getByRole('slider', { name: 'Radiation efficiency' }).press('End');
  await lab.getByRole('slider', { name: 'Reflection magnitude |Γ|' }).press('Home');
  for (const name of ['Peak directivity', 'Peak gain', 'Realised gain']) await expect(labMetric(lab, name)).toHaveText('2.15 dBi');

  lab = await openLab(page, course, 'polarisation-and-loss-factor');
  const receiver = lab.getByRole('combobox', { name: 'Receiving antenna' });
  await expect(labMetric(lab, 'Tilt of the long axis')).toHaveText('none for a circle');
  await expect(lab.getByText('the tip turns clockwise', { exact: true })).toBeVisible();
  await expect(labMetric(lab, 'Loss factor')).toHaveText('1.000');
  await receiver.selectOption('lhcp');
  await expect(labMetric(lab, 'Polarisation loss')).toHaveText('nothing received');
  await lab.getByRole('slider', { name: 'Amplitude ratio Ey/Ex' }).press('Home');
  await receiver.selectOption('vertical');
  await expect(labMetric(lab, 'Polarisation loss')).toHaveText('nothing received');

  lab = await openLab(page, course, 'small-antennas-and-bandwidth');
  await lab.getByRole('slider', { name: 'Sphere radius' }).fill('0.036');
  await expect(labMetric(lab, 'Lowest Q')).toHaveText('90.8');
  await expect(labMetric(lab, 'Radiation efficiency')).toHaveText('51%');

  lab = await openLab(page, course, 'patch-antennas');
  await lab.getByRole('slider', { name: 'Feed depth' }).fill('0.355');
  await expect(labMetric(lab, 'Feed resistance')).toHaveText('48.4 Ω');
  await expect(labMetric(lab, 'Depth on a 28.8 mm patch')).toHaveText('10.2 mm');

  lab = await openLab(page, course, 'aperture-patterns-and-beamwidth');
  await expect(labMetric(lab, 'Half-power beamwidth')).toHaveText('5.9°');
  await lab.getByRole('slider', { name: 'Diameter' }).fill('20');
  await expect(labMetric(lab, 'Half-power beamwidth')).toHaveText('2.9°');
  await lab.getByRole('radio', { name: 'Square' }).click();
  await lab.getByRole('combobox', { name: 'Field across the opening' }).selectOption({ label: 'Cosine, both ways' });
  await expect(labMetric(lab, 'Taper efficiency')).toHaveText('0.657');

  lab = await openLab(page, course, 'reflector-antennas');
  await expect(labMetric(lab, 'Gain toward the target')).toHaveText('40.6 dBi');
});

test('network and evidence labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'matching-with-reactances-and-stubs');
  await expect(labMetric(lab, 'Transformation Q')).toHaveText('1.00');
  await lab.getByRole('combobox', { name: 'Network' }).selectOption('series-first');
  await expect(lab.getByRole('status').filter({ hasText: 'this network cannot match the load' })).toBeVisible();
  await expect(labMetric(lab, 'Band below −10 dB')).toHaveText('no network');
  await expect(lab.getByText('one more part can finish from here', { exact: true })).toBeVisible();
  await expect(lab.getByText('load without a match', { exact: true })).toBeVisible();
  await lab.getByRole('combobox', { name: 'Network' }).selectOption('stub');
  await lab.getByRole('slider', { name: 'Load resistance' }).fill('50');
  await expect(labMetric(lab, 'Second part')).toHaveText('stub 0.0000 λ');

  lab = await openLab(page, course, 'scattering-parameters');
  await expect(labMetric(lab, 'Insertion loss')).toHaveText('6.00 dB');
  await expect(lab.getByText('S₁₁: nothing returns', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Pad attenuation' }).press('Home');
  await expect(labMetric(lab, 'Insertion loss')).toHaveText('0.00 dB');
  await expect(labMetric(lab, 'Return loss')).toHaveText('nothing returns');
  await expect(labMetric(lab, 'Sum of the two powers')).toHaveText('1.0000');

  lab = await openLab(page, course, 'cascades-and-reference-planes');
  await expect(labMetric(lab, 'Angle of S₁₁')).toHaveText('−43.3°');
  await expect(labMetric(lab, 'Angle of S₂₁')).toHaveText('−43.3°');
  await lab.getByRole('slider', { name: 'Distance from the box' }).fill('0.25');
  await expect(labMetric(lab, 'Angle of S₁₁')).toHaveText('−133.3°');
  await expect(labMetric(lab, 'Angle of S₂₁')).toHaveText('−88.3°');
  await expect(labMetric(lab, 'Return loss')).toHaveText('12.30 dB');
  await lab.getByRole('slider', { name: 'Load on port 2' }).fill('50');
  await expect(lab.getByText('S₁₁ is zero, so only S₂₁ turns', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'filters-from-prototypes');
  await expect(labMetric(lab, 'Loss at f₀')).toHaveText('3.01 dB');
  await lab.getByRole('radio', { name: '7' }).click();
  await expect(labMetric(lab, 'Loss at 2 f₀')).toHaveText('42.1 dB');
  await lab.getByRole('radio', { name: /Chebyshev/ }).click();
  await expect(labMetric(lab, 'Loss at 2 f₀')).toHaveText('64.9 dB');
  await expect(labMetric(lab, 'Loss at f₀')).toHaveText('0.50 dB');

  lab = await openLab(page, course, 'resonators-and-quality-factor');
  await expect(labMetric(lab, 'Insertion loss at the peak')).toHaveText('6.02 dB');

  lab = await openLab(page, course, 'network-analyser-measurements');
  await expect(lab.getByText('two separate peaks', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Distance to the fault' }).fill('0.6');
  await expect(lab.getByText('the two peaks merge', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Distance to the fault' }).fill('0.65');
  await expect(lab.getByText('the two peaks merge', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Distance to the fault' }).fill('3');
  await lab.getByRole('slider', { name: 'Number of points' }).fill('31');
  await expect(lab.getByText('an echo is folded back', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'receive-noise-and-feed-loss');
  await expect(labMetric(lab, 'System noise')).toHaveText('121 K');
  await lab.getByRole('slider', { name: 'Lead loss' }).fill('3');
  await lab.getByRole('checkbox', { name: 'Amplifier at the antenna' }).check();
  await expect(labMetric(lab, 'System noise')).toHaveText('83 K');
});

for (const colorScheme of ['light', 'dark']) {
  test(`waveguide frequency and reset respond to phone touch in ${colorScheme}`, async ({ browser, baseURL }) => {
    const device = devices['Pixel 7'];
    const page = await browser.newPage({ ...device, baseURL, colorScheme, reducedMotion: 'reduce' });
    try {
      const lab = await openLab(page, course, 'rectangular-waveguide-modes');
      const slider = lab.getByRole('slider', { name: 'Operating frequency' });
      const { height } = await slider.boundingBox();
      await slider.tap({ position: { x: 3, y: height / 2 } });
      await expect(slider).toHaveValue('4');
      await expect(labMetric(lab, 'Status')).toHaveText('Below cutoff');
      await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(slider).toHaveValue('10');
      await expect(labMetric(lab, 'Status')).toHaveText('Travels');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(device.viewport.width);
    } finally {
      await page.close();
    }
  });
}

test('array landmarks follow the intended lobe with equal end-fire aliases', async ({ page }) => {
  const lab = await openLab(page, course, 'steering-and-grating-lobes');
  const spacing = lab.getByRole('slider', { name: 'Element spacing' });
  await spacing.fill('0.75');
  await expect(labMetric(lab, 'Grating lobes')).toHaveText('−56.4°');
  await expect(lab.getByText('full-strength copy in view', { exact: true })).toBeVisible();
  await spacing.fill('0.65');
  await expect(labMetric(lab, 'Grating lobes')).toHaveText('none in view');
  await expect(labMetric(lab, 'Highest other peak')).toHaveText('−0.6 dB');
  await expect(lab.getByText('strong second lobe', { exact: true })).toBeVisible();
  await spacing.fill('1');
  await lab.getByRole('slider', { name: 'Scan angle' }).fill('0');
  await expect(labMetric(lab, 'Beam peak')).toHaveText('0.00°');
  await expect(labMetric(lab, 'Beamwidth')).toHaveText('6.4°');
  await expect(labMetric(lab, 'Grating lobes')).toHaveText('−90.0°, 90.0°');
  await expect(lab.getByRole('img', { name: /aimed beam peaks at 0.00 degrees/ })).toBeVisible();
  await expect(labMetric(lab, 'Half-power edges')).toHaveText('−3.20° and 3.20°');
  await expect(labMetric(lab, 'First nulls')).toHaveText('−7.18° and 7.18°');
  await spacing.press('Home');
  await lab.getByRole('radio', { name: 'Half-wave dipoles in line' }).click();
  await expect(spacing).toHaveValue('0.5');
  await expect(spacing).toHaveAttribute('min', '0.5');
  await expect(lab.getByText('one main beam', { exact: true })).toBeVisible();
  await spacing.fill('1');
  await expect(labMetric(lab, 'Array-factor copies')).toHaveText('−90.0°, 90.0°');
  await expect(lab.getByText('copy hidden by the element pattern', { exact: true })).toBeVisible();
  await spacing.fill('0.75');
  await lab.getByRole('slider', { name: 'Scan angle' }).fill('60');
  await lab.getByRole('slider', { name: 'Chosen direction' }).fill('-28');
  await expect(lab.getByText('a copy is stronger than the beam', { exact: true })).toBeVisible();
  await expect(labMetric(lab, 'Highest other peak')).toHaveText('5.6 dB above the beam');
  await expect(labMetric(lab, 'Beam directivity')).toHaveText('4.21 dBi');
  await expect(labMetric(lab, 'Level this way')).toHaveText('0.0 dB');
});

test('one-port calibration separates fixed leakage, load errors and instrument symbols', async ({ page }) => {
  const lab = await openLab(page, course, 'calibration-and-error-correction');
  const equation = page.locator('button.equation-display').first();
  await equation.press('Enter');
  const legend = page.locator('.equation-legend');
  await expect(legend).toContainText('Raw measured reflection coefficient before error correction');
  await expect(legend).toContainText('Forward tracking factor');
  await expect(legend).toContainText('Reverse tracking factor');
  await expect(legend).not.toContainText('Definition unavailable');
  await page.keyboard.press('Escape');

  const device = lab.getByRole('slider', { name: 'True return loss' });
  const directivity = lab.getByRole('slider', { name: 'Leakage (directivity)' });
  const range = labMetric(lab, 'Range from leakage alone');
  await expect(range).toHaveText('17.61 to 23.30 dB');
  await device.fill('30');
  await directivity.fill('-25');
  await expect(range).toHaveText('21.12 to 32.18 dB');
  await device.fill('40');
  await directivity.fill('-40');
  await expect(range).toContainText('no upper limit');
  await lab.getByRole('combobox', { name: 'Calibration load' }).selectOption('40');
  await expect(labMetric(lab, 'Highest corrected reading')).toHaveText('over 60 dB');
  await expect(lab.getByText('An arrow at the top marks a reading above the chart.', { exact: true })).toBeVisible();
});

test('cutoff and pulse landmarks have written equivalents', async ({ page }) => {
  let lab = await openLab(page, course, 'rectangular-waveguide-modes');
  await expect(labMetric(lab, 'Cutoff of this mode')).toHaveText('6.557 GHz');
  await lab.getByRole('combobox', { name: 'Waveguide' }).selectOption('wr42');
  await expect(labMetric(lab, 'TE20 and TE01 cut off at')).toHaveText('28.102 and 34.714 GHz');
  await expect(lab.getByText('0 of 5 travel', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'dispersion-impedance-and-cutoff-attenuation');
  await lab.getByRole('slider', { name: 'Operating frequency' }).fill('7');
  await expect(labMetric(lab, 'Phase and group speed')).toHaveText('2.857 and 0.350 c');
  await lab.getByRole('slider', { name: 'Operating frequency' }).fill('6');
  await expect(labMetric(lab, 'Fades by')).toHaveText('0.482 dB/mm');

  lab = await openLab(page, course, 'meshes-grids-and-resolution');
  await expect(labMetric(lab, 'Reflected peak')).toHaveText('−0.3521 at 14.15 periods');
  await lab.getByRole('slider', { name: 'Relative permittivity' }).press('Home');
  await expect(labMetric(lab, 'Reflected peak')).toHaveText('none');
});

test('learner Sources and direct-entry preparation resolve at narrow width with enlarged text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/#course/antenna-microwave-engineering/sources');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  const main = page.getByRole('main');
  for (const name of ['Scope and curriculum coverage', 'Bibliography', 'Lab model assumptions']) {
    const summary = main.getByText(name, { exact: true });
    await summary.press('Enter');
    await expect(summary.locator('..')).toHaveAttribute('open', '');
  }
  await expect(main.getByRole('link', { name: 'Passivity requirement', exact: true })).toBeVisible();
  await expect(main).not.toContainText(/temporary copy|integration branch|acceptance evidence/i);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await main.getByRole('link', { name: 'radio-telescope front-end review', exact: true }).press('Enter');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Review a teaching radio telescope front end');

  await page.goto('/#course/antenna-microwave-engineering/network-analyser-measurements');
  await expect(main.getByRole('link', { name: /RF measurement/ })).toHaveAttribute('href', '#course/rf-electromagnetic-engineering/rf-measurement');
  for (const [practiceId, bridgeId] of [
    ['network-analyser-measurements', 'cascades-and-reference-planes'],
    ['aperture-patterns-and-beamwidth', 'field-regions-and-far-field'],
  ]) {
    await page.goto('/' + courseHref(course, { id: practiceId }));
    const navigation = await openCourseUnits(page);
    const bridge = lessons.find(lesson => lesson.id === bridgeId);
    await page.getByRole('searchbox', { name: 'Search curriculum' }).fill(bridge.title);
    await navigation.getByRole('link', { name: bridge.title, exact: true }).press('Enter');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(bridge.title);
  }
});
