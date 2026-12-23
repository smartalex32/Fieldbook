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

/** Checks which wires of the datapath drawing are lit and which stay grey. */
async function expectWires(figure, lit, grey = []) {
  for (const name of lit) await expect(figure.locator(`[data-path="${name}"]`), name).toHaveAttribute('data-active', 'true');
  for (const name of grey) await expect(figure.locator(`[data-path="${name}"]`), name).toHaveAttribute('data-active', 'false');
}

test.describe('Computer Architecture', () => {
  test.skip(!course, 'The integration branch owns catalog registration.');
  test.describe.configure({ mode: 'parallel' });

  checkCourseExperience(id, { checkConsole: true });

  test('the call lab opens just before the first inner call, with the return address saved', async ({ page }) => {
    const lab = await openLab(page, 'branches-calls-and-the-stack');
    await expect(lab.getByRole('slider', { name: 'Program step' })).toHaveValue('5');
    await expect(readout(lab, 'PC')).toHaveText('24');
    await expect(lab.locator('p[role="status"]')).toHaveText('Next comes a call. It will replace the 8 in ra.');
  });

  test('traces the physical routes for stores, loads, branches and calls', async ({ page }) => {
    const datapath = await openLab(page, 'datapath-and-control');
    const step = datapath.getByRole('slider', { name: 'Inspect instruction' });
    const diagram = datapath.getByRole('img');
    await expectWires(page.getByRole('img', { name: 'The path of lw x3, 0(x1)', exact: true }), ['address', 'memory-write-back', 'write-back-output'], ['store-data', 'alu-write-back']);
    await expect(step).toHaveValue('3');
    await expect(readout(datapath, 'MemWrite')).toHaveText('1');
    await expect(readout(datapath, 'RegWrite')).toHaveText('0');
    await expectWires(diagram, ['address', 'store-data', 'sequential-pc'], ['write-back-output', 'memory-write-back', 'target-pc']);
    await datapath.getByRole('button', { name: 'Next step' }).click();
    await expect(datapath.getByRole('status').filter({ hasText: '42, goes to x3' })).toBeVisible();
    await expect(readout(datapath, 'WriteBackSelect')).toHaveText('memory');
    await expectWires(diagram, ['address', 'memory-write-back', 'write-back-output'], ['store-data', 'alu-write-back']);

    const program = datapath.getByRole('combobox', { name: 'Program', exact: true });
    await program.selectOption('loop');
    for (let i = 0; i < 4; i++) await step.press('ArrowRight');
    await expect(readout(datapath, 'Next PC')).toHaveText('8');
    await expectWires(diagram, ['branch-decision', 'target-pc'], ['sequential-pc', 'write-back-output']);
    await step.press('End');
    await expect(readout(datapath, 'Next PC')).toHaveText('20');
    await expectWires(diagram, ['branch-decision', 'sequential-pc'], ['target-pc']);

    await program.selectOption('call');
    await step.press('ArrowRight');
    await expect(readout(datapath, 'WriteBackSelect')).toHaveText('PC + 4');
    await expectWires(diagram, ['link', 'target-pc', 'write-back-output'], ['alu-write-back', 'indirect-target']);
    await step.press('ArrowRight');
    await step.press('ArrowRight');
    await expect(readout(datapath, 'Next PC')).toHaveText('8');
    await expectWires(diagram, ['indirect-target', 'target-pc'], ['branch-decision', 'sequential-pc']);
    await datapath.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(step).toHaveValue('3');
  });

  test('shows the supplying register and transfer cycle for ALU and load operands', async ({ page }) => {
    const pipeline = await openLab(page, 'data-hazards-forwarding');
    const forwarding = pipeline.getByRole('checkbox', { name: 'Use forwarding' });
    const bypasses = pipeline.getByRole('table', { name: 'Forwarded operands' });
    await expect(pipeline.getByText('x1 goes from EX/MEM straight to EX.', { exact: true })).toBeVisible();
    await pipeline.getByText('See the full table').press('Enter');
    for (const transfer of ['EX/MEM → EX in cycle 4', 'MEM/WB → EX in cycle 5']) {
      await expect(bypasses.getByRole('row').filter({ hasText: transfer }).filter({ hasText: 'x1' }).first()).toContainText('end of EX in cycle 3');
    }
    await expect(readout(pipeline, 'Total cycles')).toHaveText('9');
    await forwarding.press('Space');
    await expect(readout(pipeline, 'Total cycles')).toHaveText('17');
    await expect(bypasses).toHaveCount(0);
    await forwarding.press('Space');
    await pipeline.getByRole('combobox', { name: 'Program' }).selectOption('loaduse');
    await expect(readout(pipeline, 'Added cycles')).toHaveText('1');
    await expect(pipeline.getByRole('table', { name: 'Every instruction in every cycle' }).getByText('STALL', { exact: true })).toHaveCount(1);
    await expect(bypasses.getByRole('row').filter({ hasText: 'MEM/WB → EX in cycle 6' })).toContainText('end of MEM in cycle 5');
  });

  test('the new foundation labs reproduce the worked results', async ({ page }) => {
    const integers = await openLab(page, 'bits-and-integers');
    await expect(readout(integers, 'Stored value')).toHaveText('−56');
    await integers.getByRole('radio', { name: 'Unsigned' }).click();
    await expect(readout(integers, 'Stored value')).toHaveText('200');
    const clock = await openLab(page, 'clocks-and-registers');
    await expect(readout(clock, 'Shortest safe period')).toHaveText('440 ps');
    await clock.getByRole('slider', { name: 'Adder logic' }).press('Home');
    await expect(readout(clock, 'Shortest safe period')).toHaveText('440 ps');
    const calls = await openLab(page, 'branches-calls-and-the-stack');
    await calls.getByRole('slider', { name: 'Program step' }).press('End');
    await expect(readout(calls, 'a0')).toHaveText('24');
    await calls.getByRole('checkbox', { name: 'quad saves ra on the stack' }).click();
    await calls.getByRole('slider', { name: 'Program step' }).press('End');
    await expect(calls.getByRole('status').filter({ hasText: 'main never gets its answer' })).toBeVisible();
    const encoding = await openLab(page, 'instruction-encoding');
    await expect(readout(encoding, 'Word')).toHaveText('0x00532423');
    const issue = await openLab(page, 'superscalar-and-dependences');
    await issue.getByRole('slider', { name: 'Issue width' }).press('End');
    await expect(readout(issue, 'IPC')).toHaveText('1.33');
    const schedule = await openLab(page, 'out-of-order-execution');
    await expect(readout(schedule, 'Total cycles')).toHaveText('37');
    await schedule.getByRole('radio', { name: 'Out of order' }).click();
    await expect(readout(schedule, 'Total cycles')).toHaveText('14');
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

  test('the memory and parallel labs reproduce the worked results', async ({ page }) => {
    const translation = await openLab(page, 'page-tables-and-tlb');
    await expect(readout(translation, 'Table reads in the trace')).toHaveText('36');
    await translation.getByRole('combobox', { name: 'Page mapping' }).selectOption('mega');
    await expect(readout(translation, 'Table reads in the trace')).toHaveText('1');
    const reach = await openLab(page, 'tlb-reach-and-cache-indexing');
    await expect(readout(reach, 'Effective bandwidth')).toHaveText('7.1 GB/s');
    await reach.getByRole('radio', { name: '2 MiB' }).click();
    await expect(readout(reach, 'Effective bandwidth')).toHaveText('12.8 GB/s');
    await reach.getByRole('radio', { name: 'Streaming' }).click();
    await expect(reach.getByRole('slider')).toHaveCount(0);
    const coherence = await openLab(page, 'cache-coherence');
    await expect(readout(coherence, 'Bus transactions in trace')).toHaveText('6');
    await coherence.getByRole('combobox', { name: 'Layout' }).selectOption('padded');
    await expect(readout(coherence, 'Bus transactions in trace')).toHaveText('2');
    const counter = await openLab(page, 'ordering-and-atomics');
    await expect(readout(counter, 'Final counter')).toHaveText('43');
    await counter.getByRole('radio', { name: 'Reserve and retry' }).click();
    await expect(readout(counter, 'Final counter')).toHaveText('44');
    const lanes = await openLab(page, 'simd-and-vectors');
    await expect(readout(lanes, 'Additions issued')).toHaveText('5');
    await lanes.getByRole('radio', { name: 'One at a time' }).click();
    await expect(readout(lanes, 'Additions issued')).toHaveText('7');
    const warps = await openLab(page, 'gpu-execution');
    await expect(readout(warps, 'Lane time used')).toHaveText('50%');
    await warps.getByRole('checkbox', { name: 'Group threads that take the same path' }).click();
    await expect(readout(warps, 'Steps for both warps')).toHaveText('20');
    await warps.getByRole('radio', { name: 'A memory wait' }).click();
    await expect(readout(warps, 'Core busy')).toHaveText('38.1%');
    await expect(readout(warps, 'Warps needed to stay busy')).toHaveText('21');
  });

  test('the decision labs reproduce the worked results', async ({ page }) => {
    const offload = await openLab(page, 'accelerators-and-unified-memory');
    await expect(readout(offload, 'Accelerator time')).toHaveText('129.02 ms');
    await offload.getByRole('checkbox', { name: 'Unified memory' }).click();
    await expect(readout(offload, 'Accelerator time')).toHaveText('20.02 ms');
    const power = await openLab(page, 'power-and-dvfs');
    await power.getByRole('slider', { name: 'Operating point' }).press('ArrowRight');
    await expect(power.getByText('Least energy', { exact: true }).first()).toBeVisible();
    await expect(readout(power, 'Task energy')).toHaveText('10.94 J');
    const heat = await openLab(page, 'thermals-and-heterogeneity');
    await expect(readout(heat, 'Fastest sustainable point')).toHaveText('3 GHz');
    await heat.getByRole('slider', { name: 'Ambient temperature' }).press('End');
    await expect(readout(heat, 'Fastest sustainable point')).toHaveText('No operating point fits');
    const amdahl = await openLab(page, 'amdahl-roofline-benchmarks');
    await expect(readout(amdahl, 'Overall speedup')).toHaveText('5.26×');
    await amdahl.getByRole('slider', { name: 'Improvable fraction' }).press('End');
    await expect(readout(amdahl, 'Upper limit')).toHaveText('Unbounded in this model');
    const platforms = await openLab(page, 'choosing-a-platform');
    await expect(platforms.getByText('Platform B passes', { exact: true })).toBeVisible();
    const headroom = platforms.getByRole('slider', { name: 'Headroom' });
    await headroom.press('ArrowLeft');
    await headroom.press('ArrowLeft');
    await expect(platforms.getByText('Platforms A and B pass', { exact: true })).toBeVisible();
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
            if (await disclosure.count()) {
              await disclosure.press('Enter');
              await expect(lab.getByRole('table').first()).toBeVisible();
            }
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
        await expectWires(datapath.getByRole('img'), ['store-data']);
        await datapath.getByRole('button', { name: 'Next step' }).tap();
        await expectWires(datapath.getByRole('img'), ['memory-write-back'], ['store-data']);
        const lab = await openLab(page, 'data-hazards-forwarding');
        const cycle = lab.getByRole('slider', { name: 'Inspect cycle' });
        await lab.getByRole('button', { name: 'Next cycle' }).tap();
        await expect(cycle).toHaveAttribute('aria-valuetext', 'Cycle 5');
        await lab.getByRole('checkbox', { name: 'Use forwarding' }).tap();
        await expect(lab.getByRole('checkbox', { name: 'Use forwarding' })).not.toBeChecked();
        await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
        await expect(cycle).toHaveValue('4');
        await expect(lab.getByRole('checkbox', { name: 'Use forwarding' })).toBeChecked();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(devices['Pixel 7'].viewport.width);
      } finally {
        await page.close();
      }
    });
  }
});
