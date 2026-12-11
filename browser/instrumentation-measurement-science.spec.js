import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';

const courseId = 'instrumentation-measurement-science';
const course = catalog.coursesById.get(courseId);
const base = '/#course/' + courseId;

test.describe('instrumentation and measurement', () => {
  // The isolated course branch leaves registration to Batch 17 integration.
  test.skip(!course, 'Requires the Batch 17 registry entry.');
  test.describe.configure({ mode: 'parallel' });
  checkCourseExperience(courseId, { checkConsole: true });
  checkLabAcceptance(courseId);

  test('known inputs move the plotted estimates and exact-value witnesses', async ({ page }) => {
    await page.goto(base + '/fit-and-check-calibration');
    const calibration = page.getByRole('region', { name: 'Check a calibration curve' });
    const calibrationChart = calibration.getByRole('img');
    const midpoint = calibrationChart.locator('circle').nth(1);
    await expect(midpoint).toBeVisible();
    const originalY = await midpoint.getAttribute('cy');
    const residual = calibration.getByRole('slider', { name: 'Midpoint residual' });
    for (let i = 0; i < 4; i++) await residual.press('ArrowRight');
    await expect(calibration.getByText('0.80 °C', { exact: true })).toBeVisible();
    await expect.poll(async () => Number(await midpoint.getAttribute('cy'))).toBeLessThan(Number(originalY));
    await calibration.locator('summary').filter({ hasText: 'Inspect calibration check values' }).press('Enter');
    await expect(calibration.getByRole('row', { name: '20 1.600 1.640 40' })).toBeVisible();

    await calibration.getByRole('combobox', { name: 'Calibration comparison' }).selectOption('least-squares');
    await expect(calibration.getByRole('img', { name: /^Five observed-minus-fit/ }).locator('circle')).toHaveCount(5);
    await expect(calibration.getByText('0.04036 V/°C', { exact: true })).toBeVisible();
    await expect(calibration.getByText('0.01623 V', { exact: true })).toBeVisible();

    await page.goto(base + '/sample-and-quantize');
    const sampling = page.getByRole('region', { name: 'Compare a tone with its sampled record' });
    const sampleRate = sampling.getByRole('slider', { name: 'Sample rate' });
    const aliasLine = sampling.locator('svg polyline[stroke-dasharray="6 4"]');
    await expect(sampling.getByText('Aliases to 3 Hz', { exact: true })).toBeVisible();
    await expect(aliasLine).toBeVisible();
    await sampleRate.press('ArrowRight');
    await sampleRate.press('ArrowRight');
    await expect(sampling.getByText(/Nyquist boundary/)).toBeVisible();
    await expect(aliasLine).toHaveCount(0);
    await sampleRate.press('End');
    await expect(sampling.getByText('7 Hz below half the rate', { exact: true })).toBeVisible();
    await expect(sampling.locator('svg circle')).toHaveCount(25);
    await sampling.getByRole('slider', { name: 'Input span' }).press('Home');
    await expect(sampling.locator('svg rect[width="8"]')).not.toHaveCount(0);

    await page.goto(base + '/measure-step-response');
    const response = page.getByRole('region', { name: 'Compare a pulse with its sensor response' });
    await expect(response.getByText('3.30 °C', { exact: true })).toBeVisible();
    await response.getByRole('combobox', { name: 'Sensor model' }).selectOption('mechanical');
    const mechanical = response.getByRole('img', { name: /^Mechanical step/ });
    await expect(response.getByText('Critically damped', { exact: true })).toBeVisible();
    await expect(response.getByText('59.40% of step', { exact: true })).toBeVisible();
    const criticalLine = await mechanical.locator('polyline[stroke-dasharray="6 4"]').getAttribute('points');
    const damping = response.getByRole('slider', { name: 'Damping ratio' });
    await damping.press('Home');
    await expect(response.getByText('Underdamped', { exact: true })).toBeVisible();
    await expect(mechanical.locator('polyline[stroke-dasharray="6 4"]')).not.toHaveAttribute('points', criticalLine);
    await damping.press('End');
    await expect(response.getByText('Overdamped', { exact: true })).toBeVisible();

    await page.goto(base + '/build-an-uncertainty-budget');
    const budget = page.getByRole('region', { name: 'Combine and expand uncertainty' });
    await expect(budget.getByText('0.748 °C at k = 2.0', { exact: true }).first()).toBeVisible();
    await expect(budget.locator('dd').getByText('Zero input correlation', { exact: true })).toBeVisible();
    const intervals = budget.getByRole('img').locator('rect[fill-opacity="0.16"]');
    const initialWidth = Number(await intervals.first().getAttribute('width'));
    await budget.getByRole('slider', { name: 'Input correlation' }).press('End');
    await expect.poll(async () => Number(await intervals.first().getAttribute('width'))).toBeGreaterThan(initialWidth);
    await expect.poll(async () => Number(await intervals.last().getAttribute('width'))).toBeLessThan(initialWidth);
    const budgetDetails = budget.locator('summary').filter({ hasText: 'Inspect uncertainty budget' });
    await budgetDetails.press('Enter');
    const pairContribution = budget.getByRole('row', { name: /Pair contribution to sum variance/ });
    await expect(pairContribution.getByRole('cell', { name: '0.1200', exact: true })).toBeVisible();
    for (const name of ['Repeat mean', 'Reference', 'Enclosure']) {
      await budget.getByRole('slider', { name: name + ' standard effect' }).press('Home');
    }
    await expect(budget.getByText('No active correlated pair', { exact: true })).toBeVisible();
    await expect(budget.getByText('0.000 °C at k = 2.0', { exact: true })).toHaveCount(2);
    await expect(intervals.first()).toHaveAttribute('width', '0');
    await expect(budget.getByText('No active variance', { exact: true })).toBeVisible();
    await expect(budget.getByRole('columnheader', { name: 'Sum share' })).toHaveCount(0);
  });

  for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
    test('each introduction leads to its practice at ' + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      const main = page.getByRole('main');
      for (const unit of course.curriculum.flatMap(group => group.units)) {
        const [intro] = unit.lessons;
        const practice = unit.lessons.find(lesson => !lesson.intro);
        await page.goto('/' + courseHref(course, practice));
        const preparation = main.locator('.lesson-preparation').getByRole('link', { name: intro.title, exact: true });
        await expect(preparation).toHaveAttribute('href', courseHref(course, intro));
        await preparation.press('Enter');
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(intro.title);
        for (const next of unit.lessons.slice(1, unit.lessons.indexOf(practice) + 1)) {
          await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
          await expect(main.getByRole('heading', { level: 1 })).toHaveText(next.title);
        }
      }

      await page.goto(base + '/build-an-uncertainty-budget');
      const equation = main.locator('.equation-display.equation-trigger');
      await equation.press('Enter');
      const tooltip = page.getByRole('tooltip');
      await expect(tooltip).toContainText('Chosen coverage factor, dimensionless.');
      await expect(tooltip).not.toContainText('Definition unavailable.');
      await page.keyboard.press('Escape');
      await expect(tooltip).toHaveCount(0);
      await expect(equation).toBeFocused();

      await page.goto(base + '/measure-step-response');
      await main.locator('.equation-display.equation-trigger').press('Enter');
      await expect(tooltip).toContainText('Predicted temperature rise at the elapsed time, in degrees Celsius.');
      await expect(tooltip).not.toContainText('Definition unavailable.');
    });
  }

  test('a failed calibration lab preserves lesson completion and reloads', async ({ page }) => {
    const asset = /\/(?:assets\/CalibrationLab-[^/]+\.js|instrumentation-measurement-science\/labs\/CalibrationLab\.jsx)(?:\?.*)?$/;
    await page.route(asset, request => request.abort());
    await page.goto(base + '/fit-and-check-calibration');
    const lab = page.getByRole('region', { name: 'Check a calibration curve' });
    const main = page.getByRole('main');
    await expect(lab.getByRole('alert')).toHaveText('This lab could not load.');
    await expect(main.getByRole('link', { name: 'Next lesson' })).toBeVisible();
    await main.getByRole('button', { name: 'Mark complete' }).press('Enter');
    await expect(main.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();
    await page.unroute(asset);
    await lab.getByRole('button', { name: 'Reload lesson' }).press('Enter');
    await expect(lab.getByRole('slider', { name: 'Midpoint residual' })).toBeVisible();
    await expect(main.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();
  });

  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test('nested chart and table bounds at ' + width + ' in ' + colorScheme, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        for (const lesson of course.lessons.filter(item => item.lab)) {
          await page.goto('/' + courseHref(course, lesson));
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
          await expect(lab.getByRole('slider').first()).toBeVisible();
          const select = lab.getByRole('combobox');
          const modes = await select.count()
            ? await select.locator('option').evaluateAll(options => options.map(option => option.value))
            : ['default'];
          for (const mode of modes) {
            if (mode !== 'default') await select.selectOption(mode);
            await lab.locator('summary').press('Enter');
            expect(await lab.evaluate(region => {
              const body = region.querySelector('.experiment-body').getBoundingClientRect();
              return Array.from(region.querySelectorAll('.extra-plot, .lab-controls, .lab-metrics, .table-scroll')).filter(item => {
                const box = item.getBoundingClientRect();
                return box.left < body.left || box.right > body.right + 1;
              }).map(item => item.className);
            }), lesson.id + ' ' + mode).toEqual([]);
          }
        }
      });
    }
  }

  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test('figure geometry and expanded text at ' + width + ' in ' + colorScheme, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        for (const lesson of course.lessons.filter(item => item.illustration)) {
          await page.goto('/' + courseHref(course, lesson));
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          const image = page.locator('.static-illustration > svg');
          await expect(image).toBeVisible();
          expect(await image.evaluate(svg => {
            const box = svg.viewBox.baseVal;
            return Array.from(svg.querySelectorAll('text')).filter(label => {
              const { x, y, width, height } = label.getBBox();
              return x < 0 || y < 0 || x + width > box.width || y + height > box.height;
            }).map(label => label.textContent);
          }), lesson.id).toEqual([]);
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
      });
    }
  }
});
