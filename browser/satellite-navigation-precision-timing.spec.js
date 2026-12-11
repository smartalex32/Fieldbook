import { devices, expect, test } from '@playwright/test';
import { courses } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';

const id = 'satellite-navigation-precision-timing';
const course = courses.find(entry => entry.id === id);
const route = lesson => '/#course/' + id + '/' + lesson;
const labNames = {
  range: 'Compare travel time and receiver clock',
  geometry: 'Fit position and receiver clock',
  corrections: 'Inspect a signed correction budget',
  timing: 'Compare a clock holdover bound',
};

test.describe('Satellite Navigation & Precision Timing', () => {
  test.describe.configure({ mode: 'parallel' });
  test.skip(!course, 'Course acceptance runs with the integration registry entry.');
  checkCourseExperience(id, { checkConsole: true });
  checkLabAcceptance(id);

  test('unit introductions lead into practice and preparation appears at a direct route', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const main = page.getByRole('main');
    for (const { units } of course.curriculum) {
      for (const { lessons } of units) {
        const [opening, practice] = lessons;
        await page.goto(route(opening.id));
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(opening.title);
        await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(practice.title);
        await page.goto(route(practice.id));
        await expect(main.locator('.lesson-preparation').getByRole('link', { name: opening.title }))
          .toHaveAttribute('href', route(opening.id).slice(1));
      }
    }
    await page.goto(route('least-squares-fix'));
    await expect(main.locator('.lesson-preparation').getByRole('link', { name: 'Predict a small range change' }))
      .toHaveAttribute('href', route('range-rows').slice(1));
  });

  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test('diagram marks and controls fit at 200% text, ' + width + 'px ' + colorScheme, async ({ page }) => {
        await page.setViewportSize({ width, height: 820 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        for (const lesson of course.lessons.filter(entry => entry.illustration)) {
          await page.goto(route(lesson.id));
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          const figure = page.locator('.static-illustration');
          const svg = figure.getByRole('img');
          await expect(svg).toBeVisible();
          expect(await svg.evaluate(element => {
            const { width, height } = element.viewBox.baseVal;
            return [...element.querySelectorAll('text')].every(text => {
              const bounds = text.getBBox();
              return bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= width
                && bounds.y + bounds.height <= height;
            });
          }), lesson.id).toBe(true);
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
      });
    }
  }

  test('clock signs and geometry states agree with the synthetic witnesses', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 850 });
    await page.goto(route('pseudorange-and-clock'));
    const range = page.getByRole('region', { name: labNames.range });
    await expect(range.locator('dl').getByText('+29.9792 m', { exact: true })).toBeVisible();
    const clock = range.getByRole('slider', { name: 'Receiver clock offset' });
    await clock.fill('-100');
    await expect(range.locator('dl').getByText('-29.9792 m', { exact: true })).toBeVisible();
    await range.locator('summary').filter({ hasText: 'Inspect exact values' }).press('Enter');
    await expect(range.getByRole('row', { name: 'Clock contribution -29.9792458 m' })).toBeVisible();

    await page.goto(route('residuals-and-integrity'));
    const geometry = page.getByRole('region', { name: labNames.geometry });
    await expect(geometry.locator('dl').getByText('2.51661')).toBeVisible();
    await geometry.getByRole('slider', { name: 'North measurement mismatch' }).fill('8');
    await expect(geometry.locator('p[role="status"]')).toContainText('Residual warning');
    await expect(geometry.locator('dl').getByText('2.000 m', { exact: true })).toBeVisible();
    const sky = geometry.getByRole('img', { name: /satellite directions/i });
    await expect(sky.locator('.station-observation')).toHaveCount(4);
    await expect(sky.locator('.station-model-point')).toHaveCount(1);
    await geometry.locator('summary').filter({ hasText: 'Inspect exact satellite values' }).press('Enter');
    await expect(geometry.getByRole('rowheader', { name: 'N', exact: true }).locator('..'))
      .toContainText('+2.000000');
    await geometry.getByRole('combobox', { name: 'Observation count' }).selectOption('minimum');
    await expect(geometry.locator('p[role="status"]')).toContainText('no extra observation');
    await geometry.getByRole('slider', { name: 'Fifth satellite elevation' }).press('Home');
    await expect(geometry.locator('p[role="status"]')).toContainText('unresolved');
    await expect(geometry.locator('dl').getByText('3 of 4')).toBeVisible();
    await expect(geometry.getByText('Position DOP')).toHaveCount(0);
    await expect(geometry.getByRole('columnheader', { name: 'Residual (m)' })).toHaveCount(0);
  });

  test('correction and holdover keep unavailable evidence and the inclusive boundary distinct', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 820 });
    await page.goto(route('shared-errors-and-augmentation'));
    const correction = page.getByRole('region', { name: labNames.corrections });
    await correction.getByRole('slider', { name: 'Estimated common contribution' }).press('End');
    await expect(correction.locator('dl').getByText('-4 m', { exact: true })).toBeVisible();
    await correction.getByRole('combobox', { name: 'Reference evidence' }).selectOption('missing');
    await expect(correction.locator('p[role="status"]')).toContainText('Correction unavailable');
    await expect(correction.locator('dl').getByText('Unavailable', { exact: true })).toHaveCount(2);
    await expect(correction.locator('dl').getByText('+8 m', { exact: true })).toBeVisible();

    await page.goto(route('clock-holdover'));
    const timing = page.getByRole('region', { name: labNames.timing });
    const elapsed = timing.getByRole('slider', { name: 'Time since last accepted update' });
    await elapsed.fill('40');
    await expect(timing.locator('p[role="status"]')).toContainText('within');
    await elapsed.press('ArrowRight');
    await expect(timing.locator('p[role="status"]')).toContainText('Withhold');
    await expect(timing.locator('dl').getByText('102 ns', { exact: true })).toBeVisible();
    await timing.locator('summary').filter({ hasText: 'Read the frozen independent clock checks' }).press('Enter');
    await expect(timing.getByRole('row', { name: '30 s +62 ns Inside or at bound' })).toBeVisible();
    await timing.getByRole('slider', { name: 'Maximum rate error' }).press('Home');
    await expect(timing.getByRole('row', { name: '30 s +62 ns Exceeds bound' })).toBeVisible();
    await timing.getByRole('combobox', { name: 'Recorded receiver report' }).selectOption('inconsistent');
    await expect(timing.locator('p[role="status"]')).toContainText('Withhold');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('touch changes the correction and resets it on a phone', async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      ...devices['iPhone 13'], baseURL, colorScheme: 'dark', reducedMotion: 'reduce',
    });
    try {
      const page = await context.newPage();
      await page.goto(route('shared-errors-and-augmentation'));
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      const correction = page.getByRole('region', { name: labNames.corrections });
      const apply = correction.getByRole('checkbox', { name: 'Apply reference estimate' });
      await expect(apply).toBeChecked();
      await apply.tap();
      await expect(apply).not.toBeChecked();
      await expect(correction.locator('dl').getByText('+8 m', { exact: true })).toHaveCount(2);
      await correction.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(apply).toBeChecked();
      await expect(correction.locator('dl').getByText('+2 m', { exact: true })).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    } finally {
      await context.close();
    }
  });

  test('a failed lazy lab leaves the lesson readable and recovers after reload', async ({ page }) => {
    const module = /\/GeometryLab(?:\.jsx(?:\?|$)|-[^/]+\.js(?:\?|$))/;
    await page.route(module, request => request.abort());
    await page.goto(route('least-squares-fix'));
    const lab = page.getByRole('region', { name: labNames.geometry });
    await expect(lab.getByRole('alert')).toHaveText('This lab could not load.');
    await expect(page.getByRole('main').getByRole('heading', { name: 'Fit east, north, up and receiver clock together' })).toBeVisible();
    await page.unroute(module);
    await lab.getByRole('button', { name: 'Reload lesson' }).press('Enter');
    await expect(lab.getByRole('slider', { name: 'North measurement mismatch' })).toBeVisible();
  });
});
