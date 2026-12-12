import { expect, test } from '@playwright/test';
import { definitions } from '../src/courses.js';
import course from '../src/courses/scientific-machine-learning-physics-informed-modeling/course.js';
import { reloadLabAfterFailure } from './fixtures/lab-acceptance.js';

test.skip(!definitions.some(candidate => candidate.id === course.id), 'Register the Batch 18 course before testing its routes.');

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
  await main.getByRole('button', { name: 'Expand diagram' }).press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(main.getByRole('button', { name: 'Expand diagram' })).toBeFocused();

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
  await expect(main.getByText(/trains on both endpoints at 0\.50 s/)).toBeVisible();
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

  await page.goto(route + 'pod-surrogates');
  lab = labAt(page, 'surrogate-comparison');
  await expect(findValue(lab, 'Gaussian process midpoint mean')).toHaveCount(0);
  await page.goto(route + 'gp-surrogates');
  lab = labAt(page, 'surrogate-comparison');
  const gpMean = findValue(lab, 'Gaussian process midpoint mean');
  await expect(gpMean).toHaveText('0.769716 K');
  await expect(findValue(lab, 'Exact midpoint')).toHaveText('0.781344 K');
  const interval = findValue(lab, 'Nominal 95% latent interval');
  await expect(interval).toHaveText('0.749303 K to 0.790129 K');
  await lab.getByRole('combobox', { name: 'Starting profile' }).selectOption('shifted');
  await expect(lab.locator('[role=status]')).toContainText('Unseen starting shape. Within the training range');
  await expect(findValue(lab, 'Exact midpoint')).toHaveText('0.694514 K');
  await expect(gpMean).toHaveText('0.769716 K');
  await expect(interval).toHaveText('0.749303 K to 0.790129 K');
  await lab.getByRole('slider', { name: 'Thermal diffusivity' }).press('End');
  await expect(lab.locator('[role=status]')).toContainText('Extrapolation');

  await page.goto(route + 'residual-fit');
  lab = labAt(page, 'constraint-fit');
  const residual = findValue(lab, 'Held-out interior root mean square residual');
  const weight = lab.getByRole('slider', { name: 'Equation weight' });
  await expect(residual).toHaveText('0.038590 K/s');
  await weight.press('Home');
  await expect(findValue(lab, 'Equation loss')).toHaveText('0.0525283');
  await expect(findValue(lab, 'Weighted equation contribution')).toHaveText('0.00000');
  await expect(findValue(lab, 'Coefficient penalty')).toHaveText('1.28800e-8');
  await expect(findValue(lab, 'Weighted total')).toHaveText('1.28800e-8');
  await expect(residual).toHaveText('0.277527 K/s');
  await weight.press('End');
  await expect(residual).toHaveText('0.018165 K/s');
  await lab.getByRole('combobox', { name: 'Condition treatment' }).selectOption('hard');
  await expect(findValue(lab, 'Largest sampled endpoint violation')).toHaveText('0.000000 K');
  await expect(findValue(lab, 'Initial profile loss')).toHaveText('0.00000');
  await lab.getByRole('combobox', { name: 'Condition treatment' }).selectOption('zero');
  await expect(lab.getByRole('heading', { name: 'Training objective' })).toHaveCount(0);
  await expect(residual).toHaveText('0.000000 K/s');
  await expect(findValue(lab, 'Field root mean square error at 0.50 s')).toHaveText('0.421284 K');

  await page.goto(route + 'estimate-diffusivity');
  lab = labAt(page, 'inverse-estimate');
  await expect(findValue(lab, 'Estimated diffusivity')).toHaveText('0.100000 m²/s');
  await lab.getByRole('combobox', { name: 'Starting amplitude' }).selectOption('fit');
  await expect(lab.locator('[role=status]')).toHaveText('Several parameter pairs fit equally well');
  await lab.getByRole('combobox', { name: 'Number of samples' }).selectOption('two');
  await expect(findValue(lab, 'Estimated diffusivity')).toHaveText('0.100000 m²/s');
  await lab.getByRole('slider', { name: 'Observation time' }).press('Home');
  await expect(lab.locator('[role=status]')).toContainText('Time-zero readings estimate the starting amplitude');
  await expect(findValue(lab, 'Estimated diffusivity')).toHaveText('Unavailable');
  await expect(findValue(lab, 'Starting amplitude')).toHaveText('1.000000 K');

  await page.goto(route + 'heat-operator');
  lab = labAt(page, 'heat-operator');
  const operatorError = findValue(lab, 'Fitted operator field root mean square error');
  await expect(operatorError).toHaveText('0.000000 K');
  const unseen = lab.getByRole('slider', { name: 'Unseen third mode amplitude' });
  await unseen.press('End');
  await expect(lab.locator('[role=status]')).toHaveText('Mode three is outside the fitted span.');
  await expect(operatorError).toHaveText('0.074898 K');
  for (let i = 0; i < 5; i++) await unseen.press('ArrowLeft');
  await expect(operatorError).toHaveText('0.037449 K');
  await unseen.press('ArrowLeft');
  await expect(operatorError).toHaveText('0.029959 K');
});

for (const width of [320, 1280]) {
  test.describe(`${width}px training range`, () => {
    test.use({ viewport: { width, height: 800 }, isMobile: width === 320, hasTouch: width === 320 });

    test('training limits agree with the Gaussian process table while editing controls', async ({ page }) => {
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
      const lab = labAt(page, 'surrogate-comparison');
      const status = lab.getByRole('status').filter({ hasText: 'training range' });
      const diffusivity = lab.getByRole('slider', { name: 'Thermal diffusivity' });
      const time = lab.getByRole('slider', { name: 'Elapsed time' });
      const disclosure = lab.getByText('Inspect exact values', { exact: true }).last();
      if (width === 320) await disclosure.tap();
      else await disclosure.press('Enter');
      const table = lab.getByRole('table', { name: /Gaussian process midpoint chart data/ });
      await expect(table).toBeVisible();
      const trainingRow = coordinate => table.getByRole('row').filter({
        has: page.getByRole('rowheader', { name: coordinate, exact: true }),
      });
      for (let i = 0; i < 5; i++) await diffusivity.press('ArrowRight');
      await expect(diffusivity).toHaveValue('0.1');
      await time.press('Home');
      await expect(status).toContainText('Extrapolation');
      await time.press('ArrowRight');
      await expect(status).toContainText('Within the training range');
      await expect(trainingRow('0.020000')).toHaveCount(1);
      await expect(trainingRow('0.020000').getByRole('cell').last()).toHaveText('0.812290');
      await time.press('ArrowRight');
      await expect(status).toContainText('Within the training range');

      for (let i = 0; i < 4; i++) await time.press('ArrowRight');
      await expect(time).toHaveValue('0.7');
      await expect(trainingRow('0.070000')).toHaveCount(1);
      await time.press('ArrowRight');
      await expect(status).toContainText('Within the training range');
      await expect(trainingRow('0.080000')).toHaveCount(1);
      await expect(trainingRow('0.080000').getByRole('cell').last()).toHaveText('0.452215');
      await time.press('ArrowRight');
      await expect(status).toContainText('Extrapolation');

      await diffusivity.press('End');
      for (let i = 0; i < 5; i++) await diffusivity.press('ArrowLeft');
      for (let i = 0; i < 5; i++) await time.press('ArrowLeft');
      await expect(diffusivity).toHaveValue('0.2');
      await expect(time).toHaveValue('0.4');
      await expect(status).toContainText('Within the training range');
      await expect(trainingRow('0.080000')).toHaveCount(1);
      await expect(trainingRow('0.080000').getByRole('cell').last()).toHaveText('0.452215');
      await expect(time).toBeFocused();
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
        for (const lesson of lessons.filter(lesson => lesson.lab || lesson.illustration)) {
          await page.goto(route + lesson.id);
          await expect(page.locator('html')).toHaveCSS('font-size', '32px');
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          const main = page.getByRole('main');
          await expect(main.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
          if (lesson.illustration) {
            await expect(main.locator('figure.static-illustration').first()).toBeVisible();
            if (width < 400) await expect(main.getByRole('list', { name: 'Diagram labels' }).first()).toBeVisible();
          }
          if (lesson.lab) {
            const lab = labAt(page, lesson.lab);
            const chart = lab.locator('.extra-plot').first();
            await expect(chart).toBeVisible();
            await expect(lab.locator('.sciml-axis-label').first()).toBeVisible();
            const disclosure = lab.getByText('Inspect exact values', { exact: true }).first();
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
            const anyPlotPointClipped = await lab.locator('.extra-plot svg').evaluateAll(plots => plots.some(plot => {
              const bounds = plot.viewBox.baseVal;
              const anyOutside = Array.from(plot.querySelectorAll('polyline')).some(line =>
                line.getAttribute('points').split(' ').some(point => {
                  const [x, y] = point.split(',').map(Number);
                  return !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > bounds.width || y > bounds.height;
                }),
              );
              return anyOutside;
            }));
            expect(anyPlotPointClipped, lesson.id).toBe(false);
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
  const asset = /\/(?:assets\/InverseLab-[^/]+\.js|src\/courses\/scientific-machine-learning-physics-informed-modeling\/labs\/InverseLab\.jsx)(?:\?.*)?$/;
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
