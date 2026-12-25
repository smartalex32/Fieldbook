import { expect, test } from '@playwright/test';
import { courses } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';
import { openCourseUnits } from './fixtures/course-navigation.js';
import { labMetric, openLab } from './fixtures/picture-checks.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';
import { eachEquation } from './fixtures/each-equation.js';

const id = 'synthetic-aperture-radar-imaging';
const course = courses.find(entry => entry.id === id);
const route = lessonId => '/#course/' + id + '/' + lessonId;

test.describe('Synthetic aperture radar', () => {
  test.describe.configure({ mode: 'parallel' });
  test.skip(!course, 'Course acceptance runs once the integration registry includes SAR.');
  checkCourseExperience(id, { checkConsole: true, archivalFigures: { 'flood-mapping-with-sentinel-1': 2 } });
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
    // This reference sheet writes its equations inside sentences.
    const equations = main.locator('.equation-trigger');
    await expect(main.locator('.equation-trigger').first()).toBeVisible();
    expect(await equations.count()).toBeGreaterThanOrEqual(course.reference.equations.length);
    for await (const equation of eachEquation(page, equations)) {
      await equation.press('Enter');
      const definitions = page.getByRole('tooltip');
      await expect(definitions.getByRole('term').first()).toBeVisible();
      await expect(definitions).not.toContainText('Definition unavailable.');
      await page.keyboard.press('Escape');
      await expect(equation).toBeFocused();
    }
  });

  test('image formation labs reach the results named in their prompts', async ({ page }) => {
    test.slow();
    let lab = await openLab(page, course, 'side-looking-geometry');
    await expect(labMetric(lab, 'Incidence, round Earth')).toHaveText('39.49°');
    await expect(labMetric(lab, 'Slant range, flat ground')).toHaveText('846.0 km');
    await lab.getByRole('slider', { name: 'Look angle' }).fill('70');
    await expect(labMetric(lab, 'Slant range, round Earth')).toHaveText('No echo');

    lab = await openLab(page, course, 'range-resolution-and-sampling');
    await expect(lab.getByText('one merged peak', { exact: true })).toBeVisible();
    await expect(labMetric(lab, 'Ground resolution')).toHaveText('19.92 m');
    await lab.getByRole('slider', { name: 'Bandwidth' }).fill('20');
    await expect(lab.getByText('two peaks', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Look angle' }).fill('15');
    await expect(labMetric(lab, 'Slant resolution')).toHaveText('7.49 m');
    await expect(labMetric(lab, 'Ground resolution')).toHaveText('26.12 m');

    lab = await openLab(page, course, 'phase-history-and-doppler');
    await expect(labMetric(lab, 'Focused width')).toHaveText('5.78 m');
    await lab.getByRole('slider', { name: 'Place tested' }).fill('8');
    await expect(lab.getByText('the arrows line up', { exact: true })).toHaveCount(0);
    await lab.getByRole('slider', { name: 'Place tested' }).fill('0');
    await expect(lab.getByText('the arrows line up', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Path used' }).fill('50');
    await expect(labMetric(lab, 'Focused width')).toHaveText('11.01 m');

    lab = await openLab(page, course, 'azimuth-resolution-and-prf');
    await expect(lab.getByText('every shift is true', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Pulse rate' }).fill('1000');
    await expect(lab.getByText('the ends fold over', { exact: true })).toBeVisible();
    await expect(labMetric(lab, 'Range window')).toHaveText('149.9 km');
    await lab.getByRole('slider', { name: 'Pulse rate' }).fill('1700');
    await lab.getByRole('slider', { name: 'Antenna length' }).fill('6');
    await expect(labMetric(lab, 'Lowest safe pulse rate')).toHaveText('2503 Hz');
    await expect(lab.getByText('the ends fold over', { exact: true })).toBeVisible();

    lab = await openLab(page, course, 'image-formation-and-focusing');
    const follow = lab.getByRole('checkbox', { name: 'Follow the curved delay' });
    await follow.click();
    await expect(labMetric(lab, 'Echo collected')).toHaveText('45%');
    await follow.click();
    await expect(labMetric(lab, 'Echo collected')).toHaveText('100%');
    await lab.getByRole('slider', { name: 'Edge phase error' }).fill('0');
    await expect(labMetric(lab, 'Peak width')).toHaveText('0.86 cells');
    await lab.getByRole('slider', { name: 'Edge phase error' }).fill('180');
    await expect(labMetric(lab, 'Peak width')).toHaveText('2.75 cells');
    await expect(labMetric(lab, 'Peak height')).toHaveText('0.59');

    lab = await openLab(page, course, 'stripmap-spotlight-wide-swath');
    await lab.getByRole('slider', { name: 'Number of strips' }).fill('4');
    await expect(labMetric(lab, 'Time on the place')).toHaveText('0.13 s');
    await expect(labMetric(lab, 'Ideal along-track resolution')).toHaveText('24.6 m');
    await lab.getByRole('radio', { name: 'Spotlight' }).click();
    await expect(labMetric(lab, 'Ideal along-track resolution')).toHaveText('2.1 m');
  });

  test('brightness and terrain labs reach the results named in their prompts', async ({ page }) => {
    test.slow();
    let lab = await openLab(page, course, 'roughness-dielectric-and-wavelength');
    await expect(labMetric(lab, 'Smooth up to')).toHaveText('2.23 mm');
    await expect(lab.getByText('rough for C-band', { exact: true })).toBeVisible();
    await lab.getByRole('radio', { name: 'L-band' }).click();
    await expect(labMetric(lab, 'Smooth up to')).toHaveText('9.65 mm');
    await expect(lab.getByText('smooth for L-band', { exact: true })).toBeVisible();

    lab = await openLab(page, course, 'polarization-and-scattering-mechanisms');
    await lab.getByRole('slider', { name: 'Surface' }).fill('0');
    await lab.getByRole('slider', { name: 'Volume' }).fill('0');
    await expect(labMetric(lab, /^HV ÷ VV[\d.]/)).toHaveText('0.00');
    await expect(lab.getByText('mostly double bounce', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Volume' }).fill('60');
    await expect(labMetric(lab, /^HV ÷ VV[\d.]/)).toHaveText('0.18');

    lab = await openLab(page, course, 'sigma-beta-gamma-and-decibels');
    await expect(labMetric(lab, 'Gamma nought, area 0.78')).toHaveText('−13.91 dB');
    await lab.getByRole('slider', { name: 'Incidence' }).fill('15');
    await expect(labMetric(lab, 'Beta nought, area 0.26')).toHaveText('−9.13 dB');

    lab = await openLab(page, course, 'speckle-statistics');
    await lab.getByRole('slider', { name: 'Independent looks' }).fill('16');
    await expect(labMetric(lab, 'Field contrast')).toHaveText('0.250');

    lab = await openLab(page, course, 'multilook-and-speckle-filters');
    await expect(lab.getByText('edges are sharp', { exact: true })).toBeVisible();
    await lab.getByRole('checkbox', { name: '3 × 3 average' }).click();
    await expect(lab.getByText('edges are blended', { exact: true })).toBeVisible();
    await expect(labMetric(lab, 'Field contrast')).toHaveText('0.161');

    lab = await openLab(page, course, 'foreshortening-layover-shadow');
    const facing = lab.getByRole('slider', { name: 'Facing slope' });
    await facing.fill('35');
    await expect(lab.getByText('collapsed to one place', { exact: true })).toBeVisible();
    await facing.fill('50');
    await expect(lab.getByText('summit before foot', { exact: true })).toBeVisible();
    await expect(labMetric(lab, 'Ground in shadow')).toHaveText('0.0 km');
    await lab.getByRole('slider', { name: 'Back slope' }).fill('70');
    await expect(labMetric(lab, 'Ground in shadow')).toHaveText('0.7 km');

    lab = await openLab(page, course, 'geocoding-and-terrain-correction');
    await expect(labMetric(lab, 'Position error')).toHaveText('494 m');
    await lab.getByRole('slider', { name: 'Height above flat ground' }).fill('1000');
    await expect(labMetric(lab, 'Position error')).toHaveText('1235 m');
    await lab.getByRole('slider', { name: 'Slope towards the radar' }).fill('25');
    await expect(labMetric(lab, 'Brightness error')).toHaveText('5.1 dB');

    lab = await openLab(page, course, 'calibration-and-product-uncertainty');
    await expect(lab.getByText('only the edges differ', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Shift of the second image' }).fill('0');
    await expect(lab.getByText('no difference', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Real change of the field' }).fill('3');
    await expect(lab.getByText('the whole field differs', { exact: true })).toBeVisible();
  });

  test('phase labs reach the results named in their prompts', async ({ page }) => {
    test.slow();
    let lab = await openLab(page, course, 'interferogram-phase-and-wrapping');
    await expect(labMetric(lab, 'Motion for one turn')).toHaveText('2.77 cm');
    await lab.getByRole('radio', { name: 'L-band' }).click();
    await expect(labMetric(lab, 'Motion for one turn')).toHaveText('11.92 cm');
    await expect(lab.getByText('less than half a turn', { exact: true })).toBeVisible();
    await lab.getByRole('radio', { name: 'Centre' }).click();
    await expect(labMetric(lab, 'Phase at the reference')).toHaveText('0.0 rad');

    lab = await openLab(page, course, 'baselines-and-topography');
    await expect(labMetric(lab, 'Height for one turn')).toHaveText('84.8 m');
    await lab.getByRole('slider', { name: 'Perpendicular baseline' }).fill('0');
    await expect(lab.getByText('no phase difference', { exact: true })).toBeVisible();
    await expect(labMetric(lab, 'Height for one turn')).toHaveText('Height has no effect');

    lab = await openLab(page, course, 'coherence-and-decorrelation');
    await lab.getByRole('slider', { name: 'True coherence' }).fill('0.2');
    await lab.getByRole('slider', { name: 'Independent pairs' }).fill('1');
    await expect(labMetric(lab, 'Average estimate')).toHaveText('1.000');
    await lab.getByRole('slider', { name: 'Independent pairs' }).fill('16');
    await expect(labMetric(lab, 'Average estimate')).toHaveText('0.285');

    lab = await openLab(page, course, 'unwrapping-and-line-of-sight');
    const east = lab.getByRole('slider', { name: 'East motion' });
    await expect(labMetric(lab, 'Line-of-sight motion')).toHaveText('−7.77 mm');
    await east.fill('10');
    await expect(labMetric(lab, 'Line-of-sight motion')).toHaveText('−13.90 mm');
    await lab.getByRole('radio', { name: 'Descending' }).click();
    await expect(labMetric(lab, 'Line-of-sight motion')).toHaveText('−1.64 mm');
    await lab.getByRole('radio', { name: 'Ascending' }).click();
    await east.fill('0');
    await lab.getByRole('slider', { name: 'North motion' }).fill('10');
    await expect(labMetric(lab, 'Line-of-sight motion')).toHaveText('−9.19 mm');

    lab = await openLab(page, course, 'persistent-scatterers-and-time-series');
    await expect(labMetric(lab, 'Typical residual')).toHaveText('4.45 mm');
    await lab.getByRole('checkbox', { name: 'Fit a yearly cycle' }).click();
    await expect(labMetric(lab, 'Typical residual')).toHaveText('1.99 mm');
    await expect(labMetric(lab, 'Fitted rate')).toHaveText('−7.95 mm/yr');
    await lab.getByRole('checkbox', { name: 'Add one lost turn' }).click();
    await expect(labMetric(lab, 'Fitted rate')).toHaveText('+16.50 mm/yr');

    lab = await openLab(page, course, 'repeat-pass-and-atmosphere');
    await expect(lab.getByText('weather hides the motion', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Pairs averaged' }).fill('20');
    await expect(labMetric(lab, 'Error, average')).toHaveText('1.3 mm');
    await lab.getByRole('slider', { name: 'Orbit ramp' }).fill('2');
    await expect(lab.getByText('a slope remains', { exact: true })).toBeVisible();
  });

  test('application labs reach the results named in their prompts', async ({ page }) => {
    test.slow();
    let lab = await openLab(page, course, 'flood-mapping-with-sentinel-1');
    const limit = lab.getByRole('slider', { name: 'Darkness limit' });
    const wind = lab.getByRole('slider', { name: 'Wind on the water' });
    await expect(labMetric(lab, 'Flooded cells found')).toHaveText('639 of 846');
    await limit.fill('-26');
    await expect(labMetric(lab, 'Cells missed')).toHaveText('833');
    await expect(labMetric(lab, 'Dry cells called flooded')).toHaveText('0');
    await limit.fill('-10');
    await expect(labMetric(lab, 'Cells missed')).toHaveText('0');
    await expect(labMetric(lab, 'Dry cells called flooded')).toHaveText('72');
    await limit.fill('-17');
    await wind.fill('60');
    await expect(labMetric(lab, 'Cells missed')).toHaveText('574');
    await wind.fill('0');
    await lab.getByRole('slider', { name: 'Bright flooded trees' }).fill('100');
    await expect(labMetric(lab, 'Cells missed')).toHaveText('406');

    lab = await openLab(page, course, 'sar-and-optical-together');
    await lab.getByRole('slider', { name: 'Cloud cover' }).fill('0');
    await expect(labMetric(lab, 'Cells both sensors see')).toHaveText('98%');
    await lab.getByRole('slider', { name: 'Cloud cover' }).fill('50');
    await expect(labMetric(lab, 'Cells both sensors see')).toHaveText('48%');
    await lab.getByRole('checkbox', { name: 'Night' }).click();
    await expect(lab.getByText('night: optical sees nothing', { exact: true })).toBeVisible();
    await expect(labMetric(lab, 'Flooded cells found')).toHaveText('639 of 846');

    lab = await openLab(page, course, 'forests-agriculture-and-land-cover');
    const day = lab.getByRole('slider', { name: 'Day' });
    await expect(labMetric(lab, /^VH ÷ VV[\d.]/)).toHaveText('0.10');
    await day.fill('140');
    await expect(labMetric(lab, /^VH ÷ VV[\d.]/)).toHaveText('0.40');
    await expect(labMetric(lab, 'VH power')).toHaveText('0.040');
    await day.fill('170');
    await expect(labMetric(lab, 'VV power')).toHaveText('0.100');
    await expect(labMetric(lab, 'VH power')).toHaveText('0.010');

    lab = await openLab(page, course, 'ice-geology-and-coastal-change');
    await lab.getByRole('slider', { name: 'Trial offset' }).fill('3');
    await expect(lab.getByText('best match', { exact: true })).toBeVisible();
    await expect(labMetric(lab, 'Best offset on the ground')).toHaveText('60 m');
    await lab.getByRole('slider', { name: 'Surface that changed' }).fill('100');
    await expect(labMetric(lab, 'Best offset on the ground')).toHaveText('Not clear');
  });
});
