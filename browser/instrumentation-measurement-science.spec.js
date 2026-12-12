import { devices, expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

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
    await expect(sampling.getByText('4.511 mV', { exact: true })).toBeVisible();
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
  });

  test('station decision and paired covariance have independent, exact witnesses', async ({ page }) => {
    await page.goto(base + '/build-an-uncertainty-budget');
    const budget = page.getByRole('region', { name: 'Combine and expand uncertainty' });
    const mode = budget.getByRole('combobox', { name: 'Measurement case' });
    const coverage = budget.getByRole('slider', { name: 'Coverage factor' });
    const correlation = budget.getByRole('slider', { name: 'Reference error correlation' });
    const intervals = budget.getByRole('img').locator('rect[fill-opacity="0.16"]');
    await expect(budget.getByText('0.748 °C at k = 2.0', { exact: true })).toBeVisible();
    await expect(budget.getByText('Below 21.00 °C under the rule', { exact: true })).toBeVisible();
    await expect(correlation).toHaveCount(0);
    await expect(intervals).toHaveCount(1);
    await budget.locator('summary').filter({ hasText: 'Inspect station uncertainty budget' }).click();
    const station = budget.getByRole('table', { name: 'Inspect station uncertainty budget' });
    await expect(station.getByRole('row', { name: /Reference and calibration/ })).toContainText('64.3%');
    for (const name of ['Repeat mean', 'Reference and calibration', 'Enclosure']) {
      await budget.getByRole('slider', { name: name + ' standard effect' }).press('Home');
    }
    await expect(budget.getByText('0.000 °C at k = 2.0', { exact: true })).toBeVisible();
    await expect(intervals).toHaveAttribute('width', '0');
    await expect(station.getByText('No active variance', { exact: true })).toBeVisible();
    await expect(station.getByRole('columnheader', { name: 'Variance share' })).toHaveCount(0);
    const reference = budget.getByRole('slider', { name: 'Reference and calibration standard effect' });
    await reference.press('End');
    for (let i = 0; i < 3; i++) await reference.press('ArrowLeft');
    await expect(budget.getByText('21.000 °C', { exact: true })).toBeVisible();
    await expect(budget.getByText('Below threshold unconfirmed', { exact: true })).toBeVisible();

    await mode.selectOption('paired');
    await expect(budget.getByText('Below threshold unconfirmed', { exact: true })).toHaveCount(0);
    await expect(budget.getByText('Zero input correlation', { exact: true })).toBeVisible();
    await expect(budget.locator('svg text').filter({ hasText: /^Bath average$/ })).toBeVisible();
    await expect(budget.locator('svg text').filter({ hasText: /^A minus B$/ })).toBeVisible();
    await budget.locator('summary').filter({ hasText: 'Inspect paired uncertainty budgets' }).press('Enter');
    const paired = budget.getByRole('table', { name: 'Inspect paired uncertainty budgets' });
    const cells = name => paired.getByRole('row', { name }).getByRole('cell');
    await expect(cells(/^Input covariance/)).toHaveText(['0.0000', '0.0000']);
    await expect(cells(/^Cross term in result variance/)).toHaveText(['0.0000', '0.0000']);
    const initialAverage = Number(await intervals.first().getAttribute('width'));
    const initialDifference = Number(await intervals.last().getAttribute('width'));
    await correlation.press('End');
    await expect.poll(async () => Number(await intervals.first().getAttribute('width'))).toBeGreaterThan(initialAverage);
    await expect.poll(async () => Number(await intervals.last().getAttribute('width'))).toBeLessThan(initialDifference);
    await expect(cells(/^Input covariance/)).toHaveText(['0.0600', '0.0600']);
    await expect(cells(/^Cross term in result variance/)).toHaveText(['0.0300', '-0.1200']);
    await expect(cells(/^Combined variance/)).toHaveText(['0.0675', '0.0300']);
    await expect(cells(/^Combined standard uncertainty/)).toHaveText(['0.260', '0.173']);
    await expect(cells(/^Expanded uncertainty/)).toHaveText(['0.520', '0.346']);
    await coverage.press('End');
    await expect(cells(/^Expanded uncertainty/)).toHaveText(['0.779', '0.520']);
    await correlation.press('Home');
    await expect(cells(/^Cross term in result variance/)).toHaveText(['-0.0300', '0.1200']);
    await budget.getByRole('slider', { name: 'Probe A reference standard uncertainty' }).press('Home');
    await expect(budget.getByText('Pair inactive because one reference effect is zero', { exact: true })).toBeVisible();
    await expect(cells(/^Cross term in result variance/)).toHaveText(['0.0000', '0.0000']);
    await expect(cells(/^Combined variance/)).toHaveText(['0.0275', '0.1100']);
    await budget.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(mode).toHaveValue('station');
    await expect(budget.getByText('0.748 °C at k = 2.0', { exact: true })).toBeVisible();
  });

  test('paired uncertainty readouts work with touch on a phone', async ({ browser, browserName, baseURL }) => {
    const phone = devices['iPhone SE'];
    const context = await browser.newContext({ ...phone, isMobile: browserName !== 'firefox', baseURL });
    try {
      const page = await context.newPage();
      await page.goto(base + '/build-an-uncertainty-budget');
      const budget = page.getByRole('region', { name: 'Combine and expand uncertainty' });
      await budget.getByRole('combobox', { name: 'Measurement case' }).selectOption('paired');
      const correlation = budget.getByRole('slider', { name: 'Reference error correlation' });
      await correlation.scrollIntoViewIfNeeded();
      const bounds = await correlation.boundingBox();
      await correlation.tap({ position: { x: bounds.width - 3, y: bounds.height / 2 } });
      await expect(correlation).toHaveValue('1');
      await budget.locator('summary').filter({ hasText: 'Inspect paired uncertainty budgets' }).tap();
      const table = budget.getByRole('table', { name: 'Inspect paired uncertainty budgets' });
      await expect(table.getByRole('row', { name: /^Expanded uncertainty/ }).getByRole('cell'))
        .toHaveText(['0.520', '0.346']);
      await budget.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(budget.getByRole('combobox', { name: 'Measurement case' })).toHaveValue('station');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(phone.viewport.width);
    } finally {
      await context.close();
    }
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
        const preparation = (await openCourseUnits(page)).getByRole('link', { name: intro.title, exact: true });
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
    const [moduleResponse] = await Promise.all([
      page.waitForResponse(response => asset.test(response.url())),
      lab.getByRole('button', { name: 'Reload lesson' }).press('Enter'),
    ]);
    expect(moduleResponse.ok()).toBe(true);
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
          expect(await image.evaluate(async svg => {
            await document.fonts.ready;
            const contains = (outer, inner, inset = 0) =>
              inner.x >= outer.x + inset && inner.y >= outer.y + inset
              && inner.x + inner.width <= outer.x + outer.width - inset
              && inner.y + inner.height <= outer.y + outer.height - inset;
            const issues = [];
            const labels = Array.from(svg.querySelectorAll('text'), label => {
              const { x, y, width, height } = label.getBBox();
              const halo = Number(label.getAttribute('stroke-width')) / 2;
              const box = { x: x - halo, y: y - halo, width: width + 2 * halo, height: height + 2 * halo };
              if (!contains(svg.viewBox.baseVal, box)) issues.push(label.textContent + ' exceeds the viewBox');
              const rect = label.parentElement.matches('g') && label.parentElement.querySelector(':scope > rect');
              if (rect && !contains(rect.getBBox(), box, 2)) issues.push(label.textContent + ' crowds its box');
              return { text: label.textContent, box };
            });
            for (const [index, { text, box }] of labels.entries()) {
              for (const { text: otherText, box: other } of labels.slice(index + 1)) {
                if (box.x < other.x + other.width && other.x < box.x + box.width
                  && box.y < other.y + other.height && other.y < box.y + box.height) {
                  issues.push(text + ' overlaps ' + otherText);
                }
              }
            }
            return issues;
          }), lesson.id).toEqual([]);
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
      });
    }
  }
});
