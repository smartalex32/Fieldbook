import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { courseHref } from '../src/catalog.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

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

function datapathWire(figure, name) {
  return figure.locator(`[data-path="${name}"]`);
}

async function expectRoute(figure, name, start, end) {
  const wire = datapathWire(figure, name);
  await expect(wire).toHaveAttribute('data-active', 'true');
  await expect(wire.locator('polyline')).toHaveAttribute('points', new RegExp(`^${start} .*\\b${end}$`));
}

test.describe('Computer Architecture', () => {
  test.skip(!course, 'The integration branch owns catalog registration.');
  test.describe.configure({ mode: 'parallel' });

  checkCourseExperience(id, { checkConsole: true });

  test('traces the physical routes for stores, loads, branches and calls', async ({ page }) => {
    const datapath = await openLab(page, 'datapath-and-control');
    const step = datapath.getByRole('slider', { name: 'Inspect instruction' });
    const signals = datapath.getByRole('table', { name: 'Current control signals' });
    const diagram = datapath.getByRole('img');
    const staticLoad = page.getByRole('img', { name: 'The single-cycle load path', exact: true });
    await expectRoute(staticLoad, 'memory-write-back', '452,174', '477,174');
    await expectRoute(staticLoad, 'write-back-output', '522,200', '231,200');
    await step.press('ArrowRight');
    await step.press('ArrowRight');
    await expect(readout(datapath, 'Word')).toHaveText('0x0020A023');
    await expect(signals.getByRole('row', { name: 'Memory write On' })).toBeVisible();
    await expect(signals.getByRole('row', { name: 'Register write Off' })).toBeVisible();
    await expectRoute(diagram, 'address', '349,174', '371,174');
    await expectRoute(diagram, 'store-data', '268,187', '407,200');
    await expect(datapathWire(diagram, 'write-back-output')).toHaveAttribute('data-active', 'false');
    await datapath.getByRole('button', { name: 'Next step' }).click();
    await expect(readout(datapath, 'Register result')).toHaveText('x3 = 42');
    await expect(signals.getByRole('row', { name: 'Write-back source Data memory' })).toBeVisible();
    await expectRoute(diagram, 'memory-write-back', '452,174', '477,174');
    await expectRoute(diagram, 'write-back-output', '522,200', '231,200');
    await expect(datapathWire(diagram, 'store-data')).toHaveAttribute('data-active', 'false');

    const program = datapath.getByRole('combobox', { name: 'Program', exact: true });
    await program.selectOption('loop');
    for (let i = 0; i < 4; i++) await step.press('ArrowRight');
    await expect(readout(datapath, 'PC → next PC')).toHaveText('16 → 8 B');
    await expectRoute(diagram, 'target-pc', '277,51', '255,100');
    await expectRoute(diagram, 'next-pc-output', '228,126', '38,144');
    await expect(datapathWire(diagram, 'sequential-pc')).toHaveAttribute('data-active', 'false');
    await step.press('End');
    await expect(readout(datapath, 'PC → next PC')).toHaveText('16 → 20 B');
    await expectRoute(diagram, 'sequential-pc', '167,51', '201,100');
    await expect(datapathWire(diagram, 'target-pc')).toHaveAttribute('data-active', 'false');

    await program.selectOption('call');
    await step.press('ArrowRight');
    await expect(readout(datapath, 'Register result')).toHaveText('x1 = 8');
    await expectRoute(diagram, 'link', '121,34', '538,144');
    await expectRoute(diagram, 'target-pc', '277,51', '255,100');
    await expect(datapathWire(diagram, 'alu-write-back')).toHaveAttribute('data-active', 'false');
    await step.press('ArrowRight');
    await step.press('ArrowRight');
    await expect(readout(datapath, 'PC → next PC')).toHaveText('20 → 8 B');
    await expect(readout(datapath, 'Register result')).toHaveText('No write');
    await expectRoute(diagram, 'indirect-target', '337,144', '337,68');
    await expectRoute(diagram, 'target-pc', '277,51', '255,100');
    await datapath.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(step).toHaveValue('1');
  });

  test('shows the supplying register and transfer cycle for ALU and load operands', async ({ page }) => {
    const pipeline = await openLab(page, 'data-hazards-forwarding');
    const forwarding = pipeline.getByRole('checkbox', { name: 'Enable forwarding' });
    const bypasses = pipeline.getByRole('table', { name: 'Forwarded operands' });
    await pipeline.getByText('Inspect cycle-by-cycle stage table').press('Enter');
    for (const transfer of ['EX/MEM → EX in cycle 4', 'MEM/WB → EX in cycle 5']) {
      await expect(bypasses.getByRole('row').filter({ hasText: transfer })).toContainText('End of EX in cycle 3');
      await expect(pipeline.locator('svg path title').filter({ hasText: 'x1: ' + transfer })).toHaveCount(1);
    }
    await expect(readout(pipeline, 'Total cycles')).toHaveText('9');
    await forwarding.press('Space');
    await expect(readout(pipeline, 'Total cycles')).toHaveText('17');
    await forwarding.press('Space');
    await pipeline.getByRole('combobox', { name: 'Program workload' }).selectOption('loaduse');
    await expect(readout(pipeline, 'Added cycles')).toHaveText('1');
    await expect(pipeline.getByRole('table', { name: 'Full pipeline trace' }).getByText('STALL', { exact: true })).toHaveCount(1);
    await expect(bypasses.getByRole('row').filter({ hasText: 'MEM/WB → EX in cycle 6' })).toContainText('End of MEM in cycle 5');
  });

  test('typesets the reference with scoped symbols and keeps the Sources route', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto('/#course/' + id + '/reference');
    const main = page.getByRole('main');
    for (const title of ['Two\'s complement', 'RV32I registers', 'Pipeline cycles', 'Cache address split']) {
      const row = main.locator('dl.reference-list > div').filter({ has: page.getByText(title, { exact: true }) });
      await expect(row.locator('dd')).not.toContainText(/[$`]/);
    }
    const legend = page.getByRole('tooltip');
    for (const [title, definitions] of [
      ['Ideal pipeline cycles', ['Number of instructions in the pipeline trace', 'Number of pipeline stages']],
      ['Two-level average memory access time', ['Hit time of the first-level cache', 'Hit time of the second-level cache', 'Main memory access time']],
    ]) {
      const row = main.locator('dl.reference-list > div').filter({ has: page.getByText(title, { exact: true }) });
      await row.getByRole('button', { name: /Show equation terms/ }).first().press('Enter');
      for (const definition of definitions) await expect(legend).toContainText(definition);
      await page.keyboard.press('Escape');
    }
    await main.getByRole('link', { name: 'Read course sources' }).press('Enter');
    await main.getByText('Sources and curriculum coverage', { exact: true }).press('Enter');
    await expect(main.getByRole('link', { name: 'course site', exact: true })).toHaveAttribute('href', 'https://cs61c.org/fa26/');
    await main.getByText('Teaching models and worked results', { exact: true }).press('Enter');
    await expect(main.getByRole('heading', { name: 'Model witnesses' })).toBeVisible();
    await expect(main.getByText(/git show|^Adaptations$/)).toHaveCount(0);
    await expect(page).toHaveURL('/#course/' + id + '/sources');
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
        const preparation = (await openCourseUnits(page)).getByRole('link', { name: intro.title, exact: true });
        await preparation.press('Enter');
        await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(intro.title);
        await expect(page.locator('.practice-question, .experiment')).toHaveCount(0);
        await page.getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(practice.title);
      }
    }
  });

  for (const colorScheme of ['light', 'dark']) {
    test(`touch steps through a store and resets the pipeline on a Pixel 7 in ${colorScheme}`, async ({ browser, baseURL }) => {
      const page = await browser.newPage({ ...devices['Pixel 7'], baseURL, colorScheme, reducedMotion: 'reduce' });
      try {
        const datapath = await openLab(page, 'datapath-and-control');
        await datapath.getByRole('button', { name: 'Next step' }).tap();
        await datapath.getByRole('button', { name: 'Next step' }).tap();
        await expectRoute(datapath.getByRole('img'), 'store-data', '268,187', '407,200');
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
