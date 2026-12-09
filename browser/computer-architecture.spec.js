import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { courseHref } from '../src/catalog.js';
import { checkCourseExperience } from './fixtures/course-experience.js';

const id = 'computer-architecture';
const course = catalog.coursesById.get(id);

async function openLab(page, lessonId) {
  await page.goto('/#course/' + id + '/' + lessonId);
  const lesson = course.lessons.find(item => item.id === lessonId);
  const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
  await expect(lab.locator('.arch-lab')).toBeVisible();
  return lab;
}

function readout(lab, name) {
  return lab.locator('.lab-metrics').getByText(name, { exact: true }).locator('xpath=following-sibling::dd');
}

test.describe('Computer Architecture', () => {
  test.skip(!course, 'The integration branch owns catalog registration.');
  test.describe.configure({ mode: 'parallel' });

  checkCourseExperience(id, { checkConsole: true });

  test('traces a store and load, confirms forwarding, then exercises reset by keyboard', async ({ page }) => {
    const datapath = await openLab(page, 'datapath-and-control');
    const step = datapath.getByRole('slider', { name: 'Inspect instruction' });
    const signals = datapath.getByRole('table', { name: 'Current control signals' });
    await step.press('ArrowRight');
    await step.press('ArrowRight');
    await expect(readout(datapath, 'Word')).toHaveText('0x0020A023');
    await expect(signals.getByRole('row', { name: 'Memory write On' })).toBeVisible();
    await expect(signals.getByRole('row', { name: 'Register write Off' })).toBeVisible();
    await datapath.getByRole('button', { name: 'Next step' }).click();
    await expect(readout(datapath, 'Register result')).toHaveText('x3 = 42');
    await expect(signals.getByRole('row', { name: 'Write-back source Data memory' })).toBeVisible();
    await datapath.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(step).toHaveValue('1');

    const pipeline = await openLab(page, 'data-hazards-forwarding');
    const forwarding = pipeline.getByRole('checkbox', { name: 'Enable forwarding' });
    await expect(readout(pipeline, 'Total cycles')).toHaveText('9');
    await forwarding.press('Space');
    await expect(readout(pipeline, 'Total cycles')).toHaveText('17');
    await forwarding.press('Space');
    await pipeline.getByRole('combobox', { name: 'Program workload' }).selectOption('loaduse');
    await expect(readout(pipeline, 'Added cycles')).toHaveText('1');
    await pipeline.getByText('Inspect cycle-by-cycle stage table').press('Enter');
    await expect(pipeline.getByRole('table', { name: 'Full pipeline trace' }).getByText('STALL', { exact: true })).toHaveCount(1);
    await expect(pipeline.getByRole('table', { name: 'Forwarded operands' }).getByText('MEM → EX in cycle 6')).toBeVisible();
  });

  test('the predictor, cache and roofline traces show the worked comparisons', async ({ page }) => {
    const branch = await openLab(page, 'branch-prediction');
    await branch.getByRole('slider', { name: 'Inspect branch event' }).press('End');
    await expect(readout(branch, 'Accuracy')).toHaveText('64%');
    await branch.getByRole('combobox', { name: 'Predictor' }).selectOption('twobit');
    await expect(readout(branch, 'Accuracy')).toHaveText('80%');
    const cache = await openLab(page, 'cache-organisation');
    await expect(readout(cache, 'Trace hit rate')).toHaveText('0%');
    await cache.getByRole('combobox', { name: 'Associativity' }).selectOption('2');
    await expect(readout(cache, 'Trace hit rate')).toHaveText('96.9%');
    await expect(readout(cache, 'Compulsory / capacity / conflict')).toHaveText('2 / 0 / 0');
    const memory = await openLab(page, 'dram-latency-and-bandwidth');
    const intensity = memory.getByRole('slider', { name: 'Arithmetic intensity' });
    await intensity.press('Home');
    for (let i = 0; i < 3; i++) await intensity.press('ArrowRight');
    await expect(intensity).toHaveAttribute('aria-valuetext', '0.25 FLOP/B');
    await expect(readout(memory, 'Peak-bandwidth ridge')).toHaveText('2 FLOP/B');
    await expect(readout(memory, 'Attainable performance')).toHaveText('7.67 GFLOP/s');
    await memory.getByRole('combobox', { name: 'Page and access preset' }).selectOption('random4k');
    await expect(readout(memory, 'Attainable performance')).toHaveText('1.78 GFLOP/s');
  });

  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test(`all worked lab routes reflow with 200% text at ${width}px in ${colorScheme}`, async ({ page }) => {
        test.setTimeout(100_000);
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        for (const lesson of course.lessons.filter(lesson => lesson.lab)) {
          await test.step(lesson.id, async () => {
            const lab = await openLab(page, lesson.id);
            await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
            await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
            const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
            for (const slider of await lab.getByRole('slider').all()) {
              const initial = await slider.inputValue();
              for (const [key, attribute] of [['Home', 'min'], ['End', 'max']]) {
                const boundary = await slider.getAttribute(attribute);
                await slider.press(key);
                await expect(slider).toBeFocused();
                await expect(slider).toHaveValue(boundary);
                await expect(lab.locator('.lab-metrics')).not.toContainText(/\b(?:NaN|Infinity|undefined)\b/);
              }
              await reset.press('Enter');
              await expect(reset).toBeFocused();
              await expect(slider).toHaveValue(initial);
            }
            for (const control of await lab.getByRole('combobox').all()) {
              const first = await control.inputValue();
              const other = await control.locator('option').evaluateAll((options, first) =>
                options.find(option => option.value !== first)?.value, first);
              await control.selectOption(other);
              await expect(control).toHaveValue(other);
              await reset.press('Enter');
              await expect(control).toHaveValue(first);
            }
            const disclosure = lab.locator('details > summary').first();
            await disclosure.press('Enter');
            await expect(lab.getByRole('table').first()).toBeVisible();
            for (const control of await lab.locator('input, select, button, summary, svg[role="img"]').all()) {
              await expect(control).toHaveAccessibleName(/\S/);
            }
            await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
            expect(errors).toEqual([]);
          });
        }
      });
    }
  }

  test('all ten first practice lessons link back to their reading', async ({ page }) => {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      for (const { lessons: [intro, practice] } of course.curriculum.flatMap(group => group.units)) {
        await page.goto('/' + courseHref(course, practice));
        const preparation = page.locator('.lesson-preparation').getByRole('link', { name: intro.title });
        await preparation.press('Enter');
        await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(intro.title);
        await expect(page.locator('.practice-question, .experiment')).toHaveCount(0);
        await page.getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(practice.title);
      }
    }
  });

  for (const colorScheme of ['light', 'dark']) {
    test(`touch steps and resets a pipeline on a Pixel 7 in ${colorScheme}`, async ({ browser, baseURL }) => {
      const page = await browser.newPage({ ...devices['Pixel 7'], baseURL, colorScheme, reducedMotion: 'reduce' });
      try {
        const lab = await openLab(page, 'five-stage-pipeline');
        const cycle = lab.getByRole('slider', { name: 'Inspect cycle' });
        await lab.getByRole('button', { name: 'Next cycle' }).tap();
        await expect(cycle).toHaveAttribute('aria-valuetext', 'Cycle 2');
        await lab.getByRole('checkbox', { name: 'Enable forwarding' }).tap();
        await expect(lab.getByRole('checkbox', { name: 'Enable forwarding' })).not.toBeChecked();
        await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
        await expect(cycle).toHaveValue('1');
        await expect(lab.getByRole('checkbox', { name: 'Enable forwarding' })).toBeChecked();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(devices['Pixel 7'].viewport.width);
      } finally {
        await page.close();
      }
    });
  }
});
