import { expect, test } from '@playwright/test';
import { courses } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';
import { openCourseUnits } from './fixtures/course-navigation.js';
import { labMetric, openLab } from './fixtures/picture-checks.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';
import { eachEquation } from './fixtures/each-equation.js';

const id = 'photonics-laser-engineering';
const course = courses.find(entry => entry.id === id);
const route = lessonId => '/#course/' + id + '/' + lessonId;

test.describe('Photonics', () => {
  test.describe.configure({ mode: 'parallel' });
  test.skip(!course, 'Course acceptance runs once the integration registry includes photonics.');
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
    test.setTimeout(60_000);
    const main = page.getByRole('main');
    for (const lesson of course.lessons.filter(entry => entry.equationNotation)) {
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

  test('light and bench labs reach the results named in their prompts', async ({ page }) => {
    test.slow();
    let lab = await openLab(page, course, 'coherence-and-interference');
    const path = lab.getByRole('slider', { name: 'Optical path difference' });
    await expect(labMetric(lab, 'Selected port power')).toHaveText('1.000');
    await path.fill('0.5');
    await expect(labMetric(lab, 'Selected port power')).toHaveText('0.000');
    await lab.getByRole('slider', { name: 'Coherence magnitude' }).fill('0.4');
    await expect(labMetric(lab, 'Lowest and highest power')).toHaveText('0.30 and 0.70');

    lab = await openLab(page, course, 'polarization-of-light');
    const analyser = lab.getByRole('slider', { name: 'Analyser angle' });
    await expect(labMetric(lab, 'Power passed')).toHaveText('0.50 of 2.0 µW');
    await analyser.fill('90');
    await expect(labMetric(lab, 'Power passed')).toHaveText('0.00 of 2.0 µW');
    await lab.getByRole('slider', { name: 'Incoming field angle' }).fill('45');
    await lab.getByRole('slider', { name: 'Plate delay' }).fill('0.25');
    for (const angle of ['0', '55', '180']) {
      await analyser.fill(angle);
      await expect(labMetric(lab, 'Power passed')).toHaveText('1.00 of 2.0 µW');
    }

    lab = await openLab(page, course, 'refraction-and-rays');
    await expect(labMetric(lab, 'Angle after the surface')).toHaveText('19.5°');
    await lab.getByRole('radio', { name: 'Glass into air' }).click();
    await lab.getByRole('slider', { name: 'Angle from the normal' }).fill('41.8');
    await expect(labMetric(lab, 'Angle after the surface')).toHaveText('88.9°');
    await lab.getByRole('slider', { name: 'Angle from the normal' }).fill('42');
    await expect(labMetric(lab, 'Angle after the surface')).toHaveText('No ray');

    lab = await openLab(page, course, 'diffraction-and-divergence');
    await expect(labMetric(lab, 'Angle to the first dark ring')).toHaveText('0.336 mrad');
    await lab.getByRole('slider', { name: 'Opening diameter' }).fill('1');
    await expect(labMetric(lab, 'Angle to the first dark ring')).toHaveText('0.671 mrad');

    lab = await openLab(page, course, 'gaussian-beams');
    await lab.getByRole('slider', { name: 'Distance from waist' }).fill('1.24');
    await expect(labMetric(lab, 'Rayleigh length')).toHaveText('1.241 m');
    await expect(labMetric(lab, 'Radius at your plane')).toHaveText('0.707 mm');
    await expect(labMetric(lab, 'Divergence half-angle')).toHaveText('0.403 mrad');

    lab = await openLab(page, course, 'focus-and-resolution');
    const object = lab.getByRole('slider', { name: 'Object distance' });
    await expect(labMetric(lab, 'Image distance')).toHaveText('100.0 mm');
    await object.fill('40');
    await expect(labMetric(lab, 'Can a screen show it?')).toHaveText('No');
    await object.fill('50');
    await expect(labMetric(lab, 'Image distance')).toHaveText('None');
  });

  test('source and link labs reach the results named in their prompts', async ({ page }) => {
    test.slow();
    let lab = await openLab(page, course, 'gain-and-inversion');
    await expect(lab.getByText('light dies away', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Gain for weak light' }).fill('1.6');
    await expect(lab.getByText('light grows', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Round trip' }).press('End');
    await expect(lab.getByText('light holds steady', { exact: true })).toBeVisible();
    await expect(labMetric(lab, 'Threshold gain')).toHaveText('1.33');

    lab = await openLab(page, course, 'optical-resonators');
    await expect(labMetric(lab, 'Resonance spacing')).toHaveText('999.3 MHz');
    await expect(labMetric(lab, 'Peak linewidth')).toHaveText('33.55 MHz');
    await expect(labMetric(lab, 'Share passed halfway between')).toHaveText('0.00277');
    await lab.getByRole('slider', { name: 'One-way cavity length' }).fill('0.3');
    await expect(labMetric(lab, 'Resonance spacing')).toHaveText('499.7 MHz');

    lab = await openLab(page, course, 'laser-families-and-pulses');
    await expect(labMetric(lab, 'Peak ÷ average power')).toHaveText('5.0');
    await lab.getByRole('slider', { name: 'Number of modes' }).press('End');
    await expect(labMetric(lab, 'Peak ÷ average power')).toHaveText('15.0');
    await lab.getByRole('checkbox', { name: 'Modes in step' }).click();
    await expect(labMetric(lab, 'Pulse width, about')).toHaveText('No single pulse');

    lab = await openLab(page, course, 'guided-modes');
    await expect(labMetric(lab, 'V-number')).toHaveText('1.994');
    await expect(labMetric(lab, 'Guided families')).toHaveText('Fundamental only');
    await lab.getByRole('slider', { name: 'Vacuum wavelength' }).press('Home');
    await expect(labMetric(lab, 'Guided families')).toHaveText('2, higher-order included');

    lab = await openLab(page, course, 'modulating-light');
    await expect(labMetric(lab, /^Low level/)).toHaveText('0.00 µW');
    await lab.getByRole('slider', { name: 'Drive swing' }).fill('0.25');
    await expect(labMetric(lab, /^Low level/)).toHaveText('5.00 µW');
    await lab.getByRole('slider', { name: 'Resting phase' }).fill('0.5');
    await expect(lab.getByText('a 1 is the darker level', { exact: true })).toBeVisible();

    lab = await openLab(page, course, 'optical-links-and-amplifiers');
    await expect(labMetric(lab, 'Received power')).toHaveText('−12.00 dBm');
    await expect(labMetric(lab, 'Chromatic spread')).toHaveText('136.0 ps');
    await lab.getByRole('slider', { name: 'Source spectral width' }).fill('0.25');
    await expect(labMetric(lab, 'Chromatic spread')).toHaveText('85.0 ps');
    await expect(lab.getByText('timing passes', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Fibre span' }).press('End');
    await expect(lab.getByText('power fails', { exact: true })).toBeVisible();
  });

  test('detector, mirror and chip labs reach the results named in their prompts', async ({ page }) => {
    test.slow();
    let lab = await openLab(page, course, 'photodiode-response');
    const power = lab.getByRole('slider', { name: 'Incident optical power' });
    await expect(labMetric(lab, 'Readout current')).toHaveText('0.40 µA');
    await expect(labMetric(lab, 'Shot noise')).toHaveText('11.3 pA');
    await power.press('Home');
    await expect(labMetric(lab, 'Signal-to-noise ratio')).toHaveText('No signal');
    await power.fill('25');
    await expect(lab.getByText('at the ceiling', { exact: true })).toBeVisible();
    await power.fill('30');
    await expect(labMetric(lab, 'Readout current')).toHaveText('10.00 µA');
    await expect(labMetric(lab, 'Signal-to-noise ratio')).toHaveText('Not valid while clipped');

    lab = await openLab(page, course, 'detector-noise');
    for (const [choice, noise] of [['4,000 Hz', '1265 pA'], ['1,000 Hz', '632 pA'], ['250 Hz', '316 pA']]) {
      await lab.getByRole('radio', { name: choice }).click();
      await expect(labMetric(lab, 'Noise, root-mean-square')).toHaveText(noise);
    }

    lab = await openLab(page, course, 'optical-spectroscopy');
    await expect(labMetric(lab, 'True absorbance')).toHaveText('0.602');
    await lab.getByRole('slider', { name: 'Path length' }).fill('2');
    await expect(labMetric(lab, 'True absorbance')).toHaveText('1.204');
    await lab.getByRole('slider', { name: 'Stray light' }).fill('1');
    await lab.getByRole('slider', { name: 'Relative concentration' }).fill('4');
    await expect(labMetric(lab, 'Displayed absorbance')).toHaveText('2.004');

    lab = await openLab(page, course, 'interferometric-displacement');
    const mirror = lab.getByRole('slider', { name: 'Mirror displacement' });
    for (const [motion, sine] of [['79.1', '1.000'], ['-79.1', '−1.000']]) {
      await mirror.fill(motion);
      await expect(labMetric(lab, /^Cosine reading/)).toHaveText('0.000');
      await expect(labMetric(lab, /^Sine reading/)).toHaveText(sine);
    }
    await mirror.fill('316.4');
    await expect(labMetric(lab, 'Signed fringe count')).toHaveText('1.000');

    lab = await openLab(page, course, 'photonic-integrated-circuits');
    await expect(labMetric(lab, 'Resonance spacing')).toHaveText('749.5 GHz');
    await lab.getByRole('slider', { name: 'Loop length' }).fill('200');
    await expect(labMetric(lab, 'Resonance spacing')).toHaveText('374.7 GHz');

    lab = await openLab(page, course, 'nonlinear-light');
    const slip = lab.getByRole('slider', { name: 'Slip along the crystal' });
    await slip.fill('0.5');
    await expect(labMetric(lab, 'Power compared with a matched crystal')).toHaveText('0.405');
    await slip.fill('1');
    await expect(lab.getByText('they cancel', { exact: true })).toBeVisible();
  });
});
