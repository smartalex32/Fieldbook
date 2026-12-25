import { expect, test } from '@playwright/test';
import { definitions } from '../src/courses.js';
import course from '../src/courses/scientific-machine-learning-physics-informed-modeling/course.js';
import { catalog } from '../src/courses.js';
import { reloadLabAfterFailure } from './fixtures/lab-acceptance.js';
import { expectEquationsExplained, openLab } from './fixtures/lab-readings.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

test.skip(!definitions.some(candidate => candidate.id === course.id), 'Register the Batch 18 course before testing its routes.');

checkCoursePictures(catalog.coursesById.get(course.id));

const route = '/#course/' + course.id + '/';
const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const labAt = (page, id) => page.getByRole('region', { name: course.labs[id].title, exact: true });
const findValue = (lab, name) => lab.locator('dt').filter({ hasText: new RegExp('^' + name + '$') }).locator('..').getByRole('definition');
const noOverflow = (page, width) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

test('Scientific ML course entry, search and lesson completion survive reload', async ({ page }) => {
  await page.goto('/#domain/' + course.overview.discipline);
  const main = page.getByRole('main');
  await main.getByRole('link', { name: course.title, exact: true }).click();
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '0');
  await expect(main.getByRole('heading', { name: course.title, exact: true })).toBeVisible();
  await main.getByRole('link', { name: 'Start course' }).press('Enter');
  await expect(page).toHaveURL(route + 'heat-brief');
  await main.getByRole('button', { name: 'Expand diagram' }).first().press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(main.getByRole('button', { name: 'Expand diagram' }).first()).toBeFocused();

  const search = page.getByRole('searchbox', { name: 'Search curriculum' });
  await search.fill('one smooth, easy case');
  await page.locator('.lesson-link[href="' + route.slice(1) + 'heat-baselines"]').click();
  await expect(page).toHaveURL(route + 'heat-baselines');
  await search.fill('');
  await main.locator('.equation-trigger').filter({ has: page.locator('annotation', { hasText: '\\mathrm{Fo}' }) }).first().press('Enter');
  await expect(page.locator('.equation-legend')).toContainText('Dimensionless diffusion number.');
  await page.keyboard.press('Escape');
  await main.getByRole('button', { name: 'Mark complete', exact: true }).press('Enter');
  await page.reload();
  await expect(main.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();
});

for (const unit of units) {
  test(`Scientific ML preparation, practice and lesson headings in ${unit.title}`, async ({ page }) => {
    const main = page.getByRole('main');
    const [intro, next] = unit.lessons;
    const practice = unit.lessons.find(lesson => !lesson.intro);
    await page.goto(route + intro.id);
    await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
    await expect(page).toHaveURL(route + next.id);
    await page.goto(route + practice.id);
    await expect(page.getByRole('navigation', { name: 'Course units' }).getByRole('link', { name: intro.title, exact: true })).toBeVisible();
    await main.getByRole('button', { name: 'Practice', exact: true }).click();
    const reveal = main.getByRole('button', { name: 'Reveal answer' }).first();
    await reveal.focus();
    await expect(reveal).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(main.getByRole('button', { name: 'Hide answer' })).toBeVisible();

    for (const lesson of unit.lessons) {
      await page.goto(route + lesson.id);
      await expect(main.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
      const header = main.locator('.page-heading');
      await expect(header.getByText(lesson.outcome, { exact: true })).toHaveCount(1);
      await expect(header.getByText(lesson.summary, { exact: true })).toBeVisible();
      await expect(main.locator('.katex-error')).toHaveCount(0);
    }
  });
}

test('Scientific ML defines collocation and explains the evidence behind the examples', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto(route + 'neural-surrogates');
  await expect(main.getByText(/both ends at 11 times from 0 to 1 s/)).toBeVisible();
  await page.goto(route + 'reference');
  await main.getByRole('searchbox', { name: 'Search the glossary' }).fill('collocation');
  await expect(main.getByText('A chosen location and time where training evaluates an equation residual.')).toBeVisible();
  await page.goto(route + 'sources');
  await expect(main.getByRole('heading', { name: 'Course sources' })).toBeVisible();
  await main.getByText('Lesson coverage', { exact: true }).press('Enter');
  await expect(main.getByRole('link', { name: 'Predict with uncertainty' })).toHaveAttribute('href', route.slice(1) + 'gp-surrogates');
  await expect(main.getByRole('link', { name: 'Differentiate the solver' })).toHaveAttribute('href', route.slice(1) + 'differentiate-the-solver');
  await expect(main.getByRole('link', { name: 'Fit and check a heat operator' })).toHaveAttribute('href', route.slice(1) + 'heat-operator');
  await main.getByText('PyTorch heat comparison', { exact: true }).press('Enter');
  await expect(main.locator('pre').filter({ hasText: 'import torch' })).toBeVisible();
});

for (const assessment of [units[0].assessment, course.capstone]) {
  test(`Scientific ML keeps the scored result for ${assessment.title} after reload`, async ({ page }) => {
    await page.goto(route + 'assessment/' + assessment.id);
    const form = page.getByRole('main').locator('form');
    await expect(form.getByRole('button', { name: 'Check answers' })).toBeDisabled();
    for (const item of assessment.questions) {
      await form.getByRole('radio', { name: item.choices[item.correct], exact: true }).check();
    }
    await form.getByRole('button', { name: 'Check answers' }).press('Enter');
    await expect(form.getByRole('status')).toContainText(`${assessment.questions.length} of ${assessment.questions.length} correct.`);
    await page.reload();
    await expect(form.getByText(`Latest result: ${assessment.questions.length} of ${assessment.questions.length} correct.`)).toBeVisible();
  });
}

test('numerical and learned comparisons expose boundary and shifted cases and reset', async ({ page }) => {
  await page.goto(route + 'heat-baselines');
  let lab = labAt(page, 'heat-reference');
  await expect(findValue(lab, 'Exact midpoint')).toHaveText('0.610498 K');
  await expect(findValue(lab, 'Numerical midpoint')).toHaveText('0.609252 K');
  await expect(findValue(lab, 'Interior updates')).toHaveText('180');
  await lab.getByRole('combobox', { name: 'Grid intervals' }).selectOption('20');
  await expect(findValue(lab, 'Numerical midpoint')).toHaveText('0.610188 K');
  const elapsed = lab.getByRole('slider', { name: 'Elapsed time' });
  await elapsed.press('Home');
  await expect(elapsed).toBeFocused();
  await expect(findValue(lab, 'Time steps')).toHaveText('0');
  await expect(findValue(lab, 'Exact midpoint')).toHaveText('1.000000 K');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(findValue(lab, 'Interior updates')).toHaveText('180');

  await page.goto(route + 'gp-surrogates');
  lab = labAt(page, 'probe-uncertainty');
  const mean = findValue(lab, 'Prediction');
  const band = findValue(lab, '95% band');
  await expect(mean).toHaveText('0.769716 K');
  await expect(findValue(lab, 'True value')).toHaveText('0.781344 K');
  await expect(band).toHaveText('0.7493 K to 0.7901 K');
  await expect(lab.getByText('truth is inside the band')).toBeVisible();
  await lab.getByRole('combobox', { name: 'Starting profile' }).selectOption('shifted');
  await expect(findValue(lab, 'True value')).toHaveText('0.694514 K');
  await expect(mean).toHaveText('0.769716 K');
  await expect(band).toHaveText('0.7493 K to 0.7901 K');
  await expect(lab.getByText('truth is outside the band')).toBeVisible();
  await lab.getByRole('slider', { name: 'Thermal diffusivity' }).press('End');
  await expect(findValue(lab, 'Diffusivity × time')).toContainText('outside the training range');

  await page.goto(route + 'residual-fit');
  lab = labAt(page, 'constraint-fit');
  const residual = findValue(lab, 'Residual at 16 fresh points');
  const weight = lab.getByRole('slider', { name: 'Equation weight' });
  await expect(residual).toHaveText('0.038590 K/s');
  await weight.press('Home');
  await expect(findValue(lab, 'Equation loss before weighting')).toHaveText('0.0525');
  await expect(findValue(lab, 'Equation loss after weighting')).toHaveText('0.00');
  await expect(residual).toHaveText('0.277527 K/s');
  await weight.press('End');
  await expect(residual).toHaveText('0.018165 K/s');
  await lab.getByRole('combobox', { name: 'Condition treatment' }).selectOption('hard');
  await expect(findValue(lab, 'Largest error at an end')).toHaveText('0.000000 K');
  await expect(findValue(lab, 'Error of the starting profile')).toHaveText('0.000000 K');
  await lab.getByRole('combobox', { name: 'Condition treatment' }).selectOption('zero');
  await expect(findValue(lab, 'Weighted total')).toHaveCount(0);
  await expect(residual).toHaveText('0.000000 K/s');
  await expect(findValue(lab, 'Error of the field')).toHaveText('0.421284 K');

  await page.goto(route + 'estimate-diffusivity');
  lab = labAt(page, 'inverse-estimate');
  await expect(findValue(lab, 'Estimated diffusivity')).toHaveText('0.100000 m²/s');
  await lab.getByRole('combobox', { name: 'Starting amplitude' }).selectOption('fit');
  await expect(lab.getByText('Several parameter pairs fit equally well')).toBeVisible();
  await expect(findValue(lab, 'Estimated diffusivity')).toHaveText('Unavailable');
  await lab.getByRole('combobox', { name: 'Number of samples' }).selectOption('two');
  await expect(findValue(lab, 'Estimated diffusivity')).toHaveText('0.100000 m²/s');
  await lab.getByRole('slider', { name: 'Observation time' }).press('Home');
  await expect(lab.getByText(/Time-zero readings estimate the starting amplitude/)).toBeVisible();
  await expect(findValue(lab, 'Estimated diffusivity')).toHaveText('Unavailable');
  await expect(findValue(lab, 'Starting excess in the fit')).toHaveText('1.000000 K');

  await page.goto(route + 'heat-operator');
  lab = labAt(page, 'heat-operator');
  const operatorError = findValue(lab, 'Error of the fitted map');
  await expect(operatorError).toHaveText('0.059918 K');
  const unseen = lab.getByRole('slider', { name: 'Third shape, never seen in training' });
  await unseen.press('Home');
  await expect(operatorError).toHaveText('0.000000 K');
  await unseen.press('End');
  await expect(operatorError).toHaveText('0.074898 K');
  for (let i = 0; i < 5; i++) await unseen.press('ArrowLeft');
  await expect(operatorError).toHaveText('0.037449 K');
  await unseen.press('ArrowLeft');
  await expect(operatorError).toHaveText('0.029959 K');
});

test('every lab prompt gives the result it promises', async ({ page }) => {
  test.slow();
  const published = catalog.coursesById.get(course.id);
  const open = id => openLab(page, published, id);

  let lab = await open('heat-model');
  await lab.reads('Rate of change', '−4.0 K/s');
  await lab.set('Left', 0.6);
  await lab.set('Centre', 0.8);
  await lab.set('Right', 1);
  await expect(lab.lab.getByText('no change')).toBeVisible();
  await lab.set('Centre', 0.6);
  await lab.reads('Rate of change', '+4.0 K/s');

  lab = await open('compare-surrogates');
  await lab.reads('Root mean square test error', '0.051 K');
  await lab.choose('One whole run');
  await lab.set('Run held back', 9);
  await lab.reads('Root mean square test error', '0.102 K');
  await lab.set('Run held back', 4);
  await lab.reads('Root mean square test error', '0.042 K');

  lab = await open('pod-surrogates');
  await lab.reads('Error of the stored shapes', '0.034687 K');
  await lab.choose('Two');
  await lab.reads('Error of the stored shapes', '0.001113 K');
  await lab.pick('Starting profile', 'shifted');
  await lab.reads('Error of the stored shapes', '0.004317 K');

  lab = await open('neural-surrogates');
  await lab.reads('Prediction at the end', '0.771 K, exact 0.139 K');
  await lab.set('Error in the readings', 0.1);
  await lab.reads('Prediction at the end', '1.172 K, exact 0.139 K');
  await lab.choose('Cooling rule');
  await lab.reads('Error over the whole run', '0.0017 K');
  await expect(lab.lab.getByRole('slider', { name: 'Error in the readings' })).toHaveCount(0);
  await lab.choose('Both');
  await expect(lab.lab.getByRole('slider', { name: 'Error in the readings' })).toBeVisible();

  lab = await open('derivative-bridge');
  await lab.reads('From two points', '4.4000');
  await lab.set('Step', 7);
  await lab.reads('Error', /^−?7\.7/);
  await lab.set('Step', 1);
  await lab.choose('Behind and ahead');
  await lab.reads('From two points', '4.0000');

  lab = await open('enforce-constraints');
  await lab.reads('Largest error at an end', /^0\.0165/);
  await lab.pick('Condition treatment', 'hard');
  await lab.reads('Largest error at an end', '0.000000 K');
  await lab.set('Equation weight', 20);
  await lab.reads('Error of the field', /^0\.0020/);

  lab = await open('differentiate-the-solver');
  await lab.set('Steps', 2);
  await lab.reads('Sensitivity carried through the steps', '−3.200');
  await lab.set('Steps', 10);
  await lab.reads('Sensitivity carried through the steps', '−2.684');

  lab = await open('assimilate-readings');
  await lab.lab.getByRole('button', { name: 'Reset playback' }).click();
  await lab.reads('Share of the gap applied (gain)', '0.80');

  lab = await open('neural-dynamics');
  await lab.reads('Largest swing', '0.80 m, exact 0.50 m');
  await lab.choose('Midpoint');
  await lab.reads('Largest swing', '0.50 m, exact 0.50 m');

  lab = await open('operator-architectures');
  await lab.reads('Root mean square error', '0.247');
  await lab.set('Highest frequency kept', 9);
  await lab.reads('Root mean square error', '0.000');
  await lab.tick('32 samples instead of 16', false);
  await lab.reads('Root mean square error', '0.350');

  lab = await open('conserve-transport');
  await lab.reads('Total now', '8.00 g');
  await lab.set('Missing on the receiving side', 20);
  await lab.reads('Total now', '7.20 g');
  await lab.set('Missing on the receiving side', 0);
  await lab.set('Share of a cell moved on', 1.2);
  await lab.reads('Total now', '8.00 g');
  await lab.reads('Smallest cell', '−1.20 g');

  lab = await open('release-evidence');
  await lab.reads('All together', '0.0202 K, passes');
  await lab.set('Starts with the third shape', 5);
  await lab.reads('All together', '0.0307 K, fails');

  lab = await open('compare-cost');
  await lab.reads('Fitted route, with its setup', '300 ms');
  await lab.set('Fields needed', 50);
  await lab.reads('Solver', '250 ms');
  await lab.reads('Fitted route, with its setup', '250 ms');
  await lab.set('Fitted map', 5);
  await lab.reads('Lines cross at', /never/);

  lab = await open('station-decision');
  await lab.reads('Sent to the solver without need', '5');
  await lab.set('Largest third shape the map may take', 0.4);
  await lab.reads('Cost', '166 units, solver alone 250');
  await lab.set('Largest third shape the map may take', 0.5);
  await lab.reads('Accepted but above the gate', '5');
});

test('every symbol in every equation has a meaning', async ({ page }) => {
  test.slow();
  await expectEquationsExplained(page, catalog.coursesById.get(course.id));
});

for (const width of [320, 1280]) {
  test.describe(`${width}px training range`, () => {
    test.use({ viewport: { width, height: 800 }, isMobile: width === 320, hasTouch: width === 320 });

    test('the training limits belong to the range at both ends', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
          document.documentElement.style.fontSize = '200%';
        });
      });
      const errors = [];
      page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(route + 'gp-surrogates');
      const lab = labAt(page, 'probe-uncertainty');
      const product = findValue(lab, 'Diffusivity × time');
      const diffusivity = lab.getByRole('slider', { name: 'Thermal diffusivity' });
      const time = lab.getByRole('slider', { name: 'Elapsed time' });
      const disclosure = lab.getByText('Inspect exact values', { exact: true });
      if (width === 320) await disclosure.tap();
      else await disclosure.press('Enter');
      const table = lab.getByRole('table', { name: 'Prediction at the seven training inputs' });
      await expect(table).toBeVisible();
      await expect(table.getByRole('row')).toHaveCount(8);
      const reading = coordinate => table.getByRole('row').filter({ hasText: coordinate }).getByRole('cell').first();
      await expect(reading('0.020')).toHaveText('0.812290');
      await expect(reading('0.080')).toHaveText('0.452215');
      for (const [alpha, seconds, text] of [
        ['0.1', '0.1', '0.010 m², outside the training range'],
        ['0.1', '0.2', '0.020 m², inside the training range'],
        ['0.1', '0.7', '0.070 m², inside the training range'],
        ['0.1', '0.8', '0.080 m², inside the training range'],
        ['0.1', '0.9', '0.090 m², outside the training range'],
        ['0.2', '0.4', '0.080 m², inside the training range'],
      ]) {
        await diffusivity.fill(alpha);
        await time.fill(seconds);
        await expect(product).toHaveText(text);
      }
      await noOverflow(page, width);
      expect(errors).toEqual([]);
    });
  });
}

for (const width of [320, 390, 1280]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 800 }, isMobile: width < 400, hasTouch: width < 400 });
    for (const theme of ['light', 'dark']) {
      test(`figures, plots and exact tables fit with ${theme} theme and enlarged text`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await page.addInitScript(() => {
          document.addEventListener('DOMContentLoaded', () => {
            document.documentElement.style.fontSize = '200%';
          });
        });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        for (const lesson of lessons) {
          await page.goto(route + lesson.id);
          await expect(page.locator('html')).toHaveCSS('font-size', '32px');
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          const main = page.getByRole('main');
          await expect(main.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
          if (lesson.figureAfter || lesson.conceptFigures) {
            await expect(main.locator('figure.static-illustration').first()).toBeVisible();
          }
          if (lesson.lab) {
            const lab = labAt(page, lesson.lab);
            await expect(lab.locator('.lab-stage-plot svg').first()).toBeVisible();
            const disclosure = lab.getByText('Inspect exact values', { exact: true });
            if (!await disclosure.count()) { await noOverflow(page, width); continue; }
            if (width < 400) await disclosure.tap();
            else await disclosure.press('Enter');
            const table = lab.getByRole('table').first();
            await expect(table).toBeVisible();
            const region = lab.locator('.sciml-scroll').first();
            await region.press('End');
            await expect(region).toBeFocused();
            const end = await region.evaluate(element => element.scrollWidth - element.clientWidth);
            if (end > 0) {
              await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBe(end);
              await region.press('Home');
              await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBe(0);
            }
          }
          await noOverflow(page, width);
        }
        await page.goto(route + 'sources');
        const setup = page.getByText('Example setup and verification', { exact: true });
        if (width < 400) await setup.tap();
        else await setup.press('Enter');
        await expect(page.getByText(/comparison with the exact reference overlaps zero supervised training coordinates/)).toBeVisible();
        const heatCode = page.getByText('PyTorch heat comparison', { exact: true });
        if (width < 400) await heatCode.tap();
        else await heatCode.press('Enter');
        await expect(page.locator('pre').filter({ hasText: 'import torch' })).toBeVisible();
        await noOverflow(page, width);
        await page.goto(route + 'assessment/' + course.capstone.id);
        await expect(page.getByText(/third-mode amplitude magnitude at most 0\.40 K/)).toBeVisible();
        await expect(page.getByText(/separate scored cost question assumes 100 accepted queries/)).toBeVisible();
        await noOverflow(page, width);
        expect(errors).toEqual([]);
      });
    }
  });
}

test.describe('touch control', () => {
  test.use({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });

  test('touch changes diffusivity and reset restores the initial comparison', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto(route + 'heat-baselines');
    const lab = labAt(page, 'heat-reference');
    const diffusivity = lab.getByRole('slider', { name: 'Thermal diffusivity' });
    await diffusivity.scrollIntoViewIfNeeded();
    const { width, height } = await diffusivity.boundingBox();
    await diffusivity.tap({ position: { x: width - 2, y: height / 2 } });
    await expect(diffusivity).toHaveValue('0.2');
    await expect(findValue(lab, 'Exact midpoint')).toHaveText('0.372708 K');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(findValue(lab, 'Exact midpoint')).toHaveText('0.610498 K');
    await noOverflow(page, 390);
  });
});

test('failed lazy media keeps the lesson usable and reload restores the lab', async ({ page }) => {
  const asset = /\/(?:assets\/StateLabs-[^/]+\.js|src\/courses\/scientific-machine-learning-physics-informed-modeling\/labs\/StateLabs\.jsx)(?:\?.*)?$/;
  await page.route(asset, request => request.abort());
  await page.goto(route + 'estimate-diffusivity');
  const lab = labAt(page, 'inverse-estimate');
  await expect(lab.getByRole('alert')).toHaveText('This lab could not load.');
  await page.getByRole('button', { name: 'Reveal answer' }).first().press('Enter');
  await expect(page.getByRole('button', { name: 'Hide answer' })).toBeVisible();
  await page.unroute(asset);
  await reloadLabAfterFailure(page, lab, asset);
  await expect(findValue(lab, 'Estimated diffusivity')).toHaveText('0.100000 m²/s');
});
