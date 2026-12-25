import { expect, test } from '@playwright/test';
import { courses } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';
import { openCourseUnits } from './fixtures/course-navigation.js';
import { labMetric, openLab } from './fixtures/picture-checks.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';
import { eachEquation } from './fixtures/each-equation.js';

const id = 'electro-optical-infrared-engineering';
const course = courses.find(entry => entry.id === id);
const route = lessonId => '/#course/' + id + '/' + lessonId;

test.describe('Electro-optical and infrared', () => {
  test.describe.configure({ mode: 'parallel' });
  test.skip(!course, 'Course acceptance runs once the integration registry includes EO/IR.');
  checkCourseExperience(id, { checkConsole: true });
  checkLabAcceptance(id);
  checkCoursePictures(course);

  test('unit openings lead into practice and direct links provide preparation', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const main = page.getByRole('main');
    for (const { units } of course.curriculum) {
      for (const { lessons } of units) {
        const [opening] = lessons;
        const practice = lessons.find(lesson => !lesson.intro);
        await page.goto(route(opening.id));
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(opening.title);
        for (const lesson of lessons.slice(1, lessons.indexOf(practice) + 1)) {
          await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
          await expect(main.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
        }
        await page.goto(route(practice.id));
        await expect((await openCourseUnits(page)).getByRole('link', { name: opening.title, exact: true }))
          .toHaveAttribute('href', route(opening.id).slice(1));
      }
    }
  });

  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test('diagrams and equation tooltips at 200% text, ' + width + 'px ' + colorScheme, async ({ page }) => {
        test.setTimeout(120_000);
        await page.setViewportSize({ width, height: 850 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        for (const lesson of course.lessons) {
          await page.goto(route(lesson.id));
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          const main = page.getByRole('main');
          await expect(main.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
          const labelsFit = main.locator('.static-illustration').getByRole('img').evaluateAll(drawings => drawings.every(svg => {
            const { width, height } = svg.viewBox.baseVal;
            return [...svg.querySelectorAll('text')].every(text => {
              const bounds = text.getBBox();
              return bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= width && bounds.y + bounds.height <= height;
            });
          }));
          expect(await labelsFit, lesson.id).toBe(true);
          const equation = main.locator('#concepts .equation-trigger.equation-display').first();
          if (await equation.count()) {
            await equation.press('Enter');
            const definitions = page.getByRole('tooltip');
            await expect(definitions.getByRole('term').first()).toBeVisible();
            await expect(definitions).not.toContainText('Definition unavailable.');
            await page.keyboard.press('Escape');
            await expect(equation).toBeFocused();
          }
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
      });
    }
  }

  test('every concept and reference equation defines its symbols', async ({ page }) => {
    test.setTimeout(180_000);
    const main = page.getByRole('main');
    for (const lesson of course.lessons) {
      await page.goto(route(lesson.id));
      const equations = main.locator('#concepts .equation-trigger.equation-display');
      for await (const equation of eachEquation(page, equations)) {
        await equation.press('Enter');
        const definitions = page.getByRole('tooltip');
        await expect(definitions.getByRole('term').first()).toBeVisible();
        await expect(definitions, lesson.id).not.toContainText('Definition unavailable.');
        await page.keyboard.press('Escape');
        await expect(equation).toBeFocused();
      }
    }
    await page.goto(route('reference'));
    const equations = main.locator('.equation-trigger.equation-display');
    await expect(equations).toHaveCount(course.reference.equations.length);
    for await (const equation of eachEquation(page, equations)) {
      await equation.press('Enter');
      const definitions = page.getByRole('tooltip');
      await expect(definitions.getByRole('term').first()).toBeVisible();
      await expect(definitions).not.toContainText('Definition unavailable.');
      await page.keyboard.press('Escape');
      await expect(equation).toBeFocused();
    }
  });

  test('light and optics labs reach the results named in their prompts', async ({ page }) => {
    test.slow();
    let lab = await openLab(page, course, 'light-and-bands');
    await expect(labMetric(lab, 'Main source')).toHaveText('mostly reflected sunlight');
    await lab.getByRole('radio', { name: '11 µm' }).click();
    await expect(labMetric(lab, 'Main source')).toHaveText('mostly its own light');
    await lab.getByRole('radio', { name: '4 µm', exact: true }).click();
    await expect(labMetric(lab, 'Main source')).toHaveText('a mixture of both');
    await lab.getByRole('slider', { name: 'Surface temperature' }).fill('400');
    await expect(labMetric(lab, 'Main source')).toHaveText('mostly its own light');
    await lab.getByRole('checkbox', { name: 'Sunlight' }).click();
    await lab.getByRole('radio', { name: '0.86 µm' }).click();
    await expect(labMetric(lab, 'Main source')).toHaveText('almost no light');

    lab = await openLab(page, course, 'radiometric-quantities');
    const tilt = lab.getByRole('slider', { name: 'Tilt of the receiver' });
    await expect(labMetric(lab, /^Irradiance/)).toHaveText('0.080 W/m²');
    await tilt.fill('60');
    await expect(labMetric(lab, /^Irradiance/)).toHaveText('0.040 W/m²');
    await tilt.fill('0');
    await lab.getByRole('slider', { name: 'Solid angle of the cone' }).fill('0.01');
    await expect(labMetric(lab, /^Irradiance/)).toHaveText('0.040 W/m²');

    lab = await openLab(page, course, 'thermal-spectra');
    await expect(labMetric(lab, 'Band radiance')).toHaveText('54.93 W/(m²·sr)');
    await lab.getByRole('slider', { name: 'Source temperature' }).fill('450');
    await expect(labMetric(lab, 'Wavelength peak')).toHaveText('6.44 µm');
    await expect(lab.getByText('peak is at shorter waves', { exact: true })).toBeVisible();

    lab = await openLab(page, course, 'rays-and-focus');
    await expect(labMetric(lab, 'Defocus diameter')).toHaveText('0.00 mm');
    await lab.getByRole('slider', { name: 'Object distance' }).fill('100');
    await expect(labMetric(lab, 'Best image plane')).toHaveText('66.7 mm');
    await expect(labMetric(lab, 'Defocus diameter')).toHaveText('3.00 mm');

    lab = await openLab(page, course, 'apertures-and-field');
    await lab.getByRole('slider', { name: 'Lens opening' }).fill('6');
    await expect(labMetric(lab, 'Best image plane')).toHaveText('66.7 mm');
    await expect(labMetric(lab, 'Defocus diameter')).toHaveText('1.50 mm');

    lab = await openLab(page, course, 'optical-diffraction');
    await expect(labMetric(lab, 'Airy radius')).toHaveText('1.34 µm');
    await lab.getByRole('slider', { name: 'Vacuum wavelength' }).fill('900');
    await expect(labMetric(lab, 'Airy radius')).toHaveText('2.20 µm');
    await lab.getByRole('slider', { name: 'Pupil diameter' }).fill('6');
    await expect(labMetric(lab, 'Airy radius')).toHaveText('4.39 µm');
    await expect(lab.getByText('disc is 1.1 pixels wide', { exact: true })).toBeVisible();
    await expect(lab.getByRole('slider', { name: 'Grating frequency' })).toHaveCount(0);
  });

  test('sampling, detector and scene labs reach the results named in their prompts', async ({ page }) => {
    test.slow();
    let lab = await openLab(page, course, 'contrast-and-sampling');
    await expect(labMetric(lab, 'Sampled frequency')).toHaveText('45.0 cycles/mm');
    await lab.getByRole('slider', { name: 'Pixel pitch' }).fill('16');
    await expect(labMetric(lab, 'Nyquist')).toHaveText('31.3 cycles/mm');
    await expect(labMetric(lab, 'Alias frequency')).toHaveText('17.5 cycles/mm');

    lab = await openLab(page, course, 'design-tradeoffs');
    await expect(labMetric(lab, 'Pre-sampling transfer')).toHaveText('0.458');
    await lab.getByRole('slider', { name: 'Grating frequency' }).fill('45');
    await expect(lab.getByText('very faint false pattern', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Grating frequency' }).fill('20');
    await lab.getByRole('slider', { name: 'Pupil diameter' }).fill('24');
    await expect(labMetric(lab, 'Optical cutoff')).toHaveText('100.0 cycles/mm');
    await lab.getByRole('slider', { name: 'Grating frequency' }).fill('45');
    await expect(labMetric(lab, 'Alias frequency')).toHaveText('38.3 cycles/mm');

    lab = await openLab(page, course, 'focal-plane-arrays');
    await expect(labMetric(lab, 'Photons arriving')).toHaveText('1,385');
    await expect(labMetric(lab, 'Electrons collected')).toHaveText('830');
    await lab.getByRole('slider', { name: 'Quantum efficiency' }).fill('0.3');
    await expect(labMetric(lab, 'Electrons collected')).toHaveText('415');

    lab = await openLab(page, course, 'signal-and-noise');
    await expect(labMetric(lab, 'Signal-to-noise ratio')).toHaveText('17.31');
    await lab.getByRole('slider', { name: 'Exposure' }).press('End');
    await expect(labMetric(lab, 'Signal-to-noise ratio')).toHaveText('Saturated');

    lab = await openLab(page, course, 'atmospheric-paths');
    await expect(labMetric(lab, 'Path transmission')).toHaveText('90.5%');
    await lab.getByRole('slider', { name: 'Path length' }).fill('50');
    await expect(labMetric(lab, 'Path transmission')).toHaveText('60.7%');

    lab = await openLab(page, course, 'thermal-interpretation');
    const surroundings = lab.getByRole('slider', { name: 'Surroundings' });
    await expect(labMetric(lab, 'Apparent difference')).toHaveText('−9.08 K');
    await surroundings.fill('310');
    await expect(labMetric(lab, 'Apparent difference')).toHaveText('0.00 K');
    await surroundings.fill('320');
    await expect(lab.getByText('frame looks warmer', { exact: true })).toBeVisible();
  });

  test('correction and averaging labs reach the results named in their prompts', async ({ page }) => {
    let lab = await openLab(page, course, 'calibrated-imagery');
    await lab.getByRole('radio', { name: 'Gain and offset removed' }).click();
    await expect(labMetric(lab, 'Largest error after correction')).toHaveText('0.00 W/(m²·sr)');
    await lab.getByRole('slider', { name: 'Offset drift since calibration' }).fill('30');
    await expect(labMetric(lab, 'Largest error after correction')).toHaveText('3.17 W/(m²·sr)');
    await lab.getByRole('radio', { name: 'Narrow' }).click();
    await expect(labMetric(lab, 'Largest error after correction')).toHaveText('3.17 W/(m²·sr)');

    lab = await openLab(page, course, 'validating-performance');
    await expect(labMetric(lab, 'Standard error of the average')).toHaveText('0.058 K');
    await lab.getByRole('slider', { name: 'Number of readings' }).fill('50');
    await expect(labMetric(lab, 'Average minus reference')).toHaveText('+0.40 K');
    await expect(labMetric(lab, 'Standard error of the average')).toHaveText('0.014 K');
    await lab.getByRole('slider', { name: 'Bias' }).fill('0');
    await expect(lab.getByText('agrees with the reference', { exact: true })).toBeVisible();
  });
});
