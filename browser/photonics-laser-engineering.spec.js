import { expect, test } from '@playwright/test';
import { courses } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

const id = 'photonics-laser-engineering';
const course = courses.find(entry => entry.id === id);
const route = lessonId => '/#course/' + id + '/' + lessonId;

test.describe('Photonics', () => {
  test.describe.configure({ mode: 'parallel' });
  test.skip(!course, 'Course acceptance runs once the integration registry includes photonics.');
  checkCourseExperience(id, { checkConsole: true });
  checkLabAcceptance(id);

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
        await page.setViewportSize({ width, height: 850 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        for (const lesson of course.lessons.filter(entry => entry.illustration || entry.equationNotation)) {
          await page.goto(route(lesson.id));
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          const main = page.getByRole('main');
          await expect(main.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
          if (lesson.illustration) {
            const figure = main.locator('.static-illustration');
            const labelsFit = figure.getByRole('img').evaluate(svg => {
              const { width, height } = svg.viewBox.baseVal;
              return [...svg.querySelectorAll('text')].every(text => {
                const bounds = text.getBBox();
                return bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= width && bounds.y + bounds.height <= height;
              });
            });
            expect(await labelsFit).toBe(true);
          }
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
      for (const equation of await equations.all()) {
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
    for (const equation of await equations.all()) {
      await equation.press('Enter');
      const definitions = page.getByRole('tooltip');
      await expect(definitions.getByRole('term').first()).toBeVisible();
      await expect(definitions).not.toContainText('Definition unavailable.');
      await page.keyboard.press('Escape');
      await expect(equation).toBeFocused();
    }
  });

  test('visible model traces agree with independent witnesses', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(route('coherence-and-interference'));
    const fringe = page.getByRole('region', { name: 'Change a two-path fringe' });
    const path = fringe.getByRole('slider', { name: 'Optical path difference' });
    const marker = fringe.getByRole('img').locator('[data-plot-point]');
    await expect(marker).toBeVisible();
    await expect(marker).toHaveAttribute('cy', '22');
    await path.fill('0.5');
    await expect(marker).toHaveAttribute('cy', '230');
    await expect(fringe.locator('dl').getByText('0.000', { exact: true })).toBeVisible();

    await page.goto(route('gaussian-beams'));
    const gaussian = page.getByRole('region', { name: 'Inspect a Gaussian beam' });
    await expect(gaussian.getByText('632.8 nm', { exact: true })).toBeVisible();
    await expect(gaussian.locator('dl').getByText('1.241 m', { exact: true })).toBeVisible();
    await expect(gaussian.locator('dl').getByText('0.707 mm', { exact: true })).toBeVisible();
    await expect(gaussian.locator('dl').getByText('1.414 mm', { exact: true })).toBeVisible();
    const beam = gaussian.getByRole('img', { name: /Gaussian 1\/e/ });
    await expect(beam.locator('[data-plot-point]')).toBeVisible();
    await expect(beam.locator('polygon')).toBeVisible();

    await page.goto(route('optical-resonators'));
    const cavity = page.getByRole('region', { name: 'Scan a passive resonator' });
    await expect(cavity.locator('dl').getByText('999.3 MHz', { exact: true })).toBeVisible();
    await expect(cavity.locator('dl').getByText('0.00277', { exact: true })).toBeVisible();
    await cavity.locator('summary').press('Enter');
    await expect(cavity.getByRole('row', { name: '0.0 0 1.00000' })).toBeVisible();
    await expect(cavity.getByRole('row', { name: '-16.77 -0.01678 0.50000' })).toBeVisible();
    await expect(cavity.getByRole('row', { name: '16.77 0.01678 0.50000' })).toBeVisible();
    await cavity.getByRole('slider', { name: 'Mirror power reflectance' }).press('End');
    await cavity.getByRole('checkbox', { name: 'Show central peak detail' }).press('Space');
    const peak = cavity.getByRole('img', { name: 'Central passive resonance with both half-power crossings' });
    await expect(peak.locator('[data-plot-point]')).toHaveCount(2);

    await page.goto(route('guided-modes'));
    const fibre = page.getByRole('region', { name: 'Find the fibre mode cutoff' });
    await expect(fibre.locator('dl').getByText('1.994', { exact: true })).toBeVisible();
    await fibre.getByRole('slider', { name: 'Vacuum wavelength' }).press('Home');
    await expect(fibre.locator('dl').getByText('Higher-order families available', { exact: true })).toBeVisible();

    await page.goto(route('optical-links-and-amplifiers'));
    const link = page.getByRole('region', { name: 'Check a fibre link budget' });
    await expect(link.locator('dl').getByText('-12.00 dBm', { exact: true })).toBeVisible();
    await expect(link.locator('dl').getByText('136.0 ps', { exact: true })).toBeVisible();
    await link.getByRole('slider', { name: 'Source spectral width' }).fill('0.25');
    await expect(link.locator('dl').getByText('85.0 ps', { exact: true })).toBeVisible();
    await expect(link.locator('dl').getByText('Meets 100 ps allowance', { exact: true })).toBeVisible();

    await page.goto(route('photodiode-response'));
    const detector = page.getByRole('region', { name: 'Compare detector signal and noise' });
    const incident = detector.getByRole('slider', { name: 'Incident optical power' });
    await expect(detector.locator('dl').getByText('0.40 µA', { exact: true })).toBeVisible();
    await incident.press('Home');
    await expect(detector.locator('dl').getByText('0 · no signal', { exact: true })).toBeVisible();
    await incident.fill('25');
    await expect(detector.locator('dl').getByText('Unresolved at the readout ceiling', { exact: true })).toBeVisible();
    await incident.press('End');
    await expect(detector.locator('dl').getByText('10.00 µA', { exact: true })).toBeVisible();
    await expect(detector.locator('dl').getByText('Unavailable while clipped', { exact: true })).toBeVisible();

    await page.goto(route('interferometric-displacement'));
    const mirror = page.getByRole('region', { name: 'Measure a moving mirror' });
    await expect(mirror.locator('dl').getByText('316.4 nm', { exact: true })).toBeVisible();
    await mirror.getByRole('slider', { name: 'Mirror displacement' }).fill('-79.1');
    await expect(mirror.locator('dl').getByText('-1.000', { exact: true })).toBeVisible();
    await mirror.locator('summary').press('Enter');
    await expect(mirror.getByRole('row', { name: '-79.1 -0.250 0.000 -1.000' })).toBeVisible();
  });
});
