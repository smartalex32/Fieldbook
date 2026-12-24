import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { labelProblems } from './fixtures/label-problems.js';

const courseId = 'agentic-design-patterns-workflow-engineering';
const base = '/#course/' + courseId + '/';
const tag = '@course:' + courseId;

test('a request selects a route and a failed gate stops the report', { tag }, async ({ page }) => {
  await page.goto(base + 'chains-and-routes');
  const lab = page.getByRole('region', { name: 'Route a request and check a report' });
  const request = lab.getByRole('combobox', { name: 'Request type' });
  const router = lab.getByRole('img', { name: /Router/ });
  const chain = lab.getByRole('img', { name: /Fixed report chain/ });
  await expect(request).toHaveValue('data');
  await expect(router).toHaveAccessibleName(/Fixture review: selected/);
  await request.selectOption('documentation');
  await expect(router).toHaveAccessibleName(/Source review: selected/);
  await request.selectOption('uncertain');
  await expect(router).toHaveAccessibleName(/Maintainer triage: selected/);
  await lab.getByRole('combobox', { name: 'Extracted unit' }).selectOption('in');
  await expect(chain).toHaveAccessibleName(/Unit gate: Blocked.*Format report: Not reached/);
  await expect(chain.getByText('NOT REACHED')).toHaveCount(2);
  await expect(router).toHaveAccessibleName(/Maintainer triage: selected/);
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(request).toHaveValue('data');
  await expect(chain).toHaveAccessibleName(/Report: Ready/);
});

test('the join waits for both checks and loses its time saving on one worker', { tag }, async ({ page }) => {
  await page.goto(base + 'parallel-join');
  const lab = page.getByRole('region', { name: 'Compare workflow schedules' });
  const workers = lab.getByRole('slider', { name: 'Available workers' });
  const schedule = lab.getByRole('img', { name: /Schedule on one clock/ });
  await expect(workers).toHaveValue('2');
  await expect(lab.getByRole('combobox', { name: 'Request type' })).toHaveCount(0);
  await expect(lab.locator('dd')).toHaveText(['12 s', '8 s', '4 s', '6 s']);
  await workers.press('Home');
  await expect(schedule.getByText('No second worker')).toBeVisible();
  await expect(lab.locator('dd')).toHaveText(['12 s', '12 s', '0 s', '10 s']);
  await workers.press('End');
  await expect(schedule.getByText('No second worker')).toHaveCount(0);
  await lab.getByRole('slider', { name: 'Fixture check duration (s)' }).press('Home');
  await expect(lab.locator('dd')).toHaveText(['7 s', '6 s', '1 s', '4 s']);
});

test('review rounds are visible on arrival and stop at the chosen cap', { tag }, async ({ page }) => {
  await page.goto(base + 'bounded-review-loop');
  const lab = page.getByRole('region', { name: 'Follow a bounded review loop' });
  const cap = lab.getByRole('slider', { name: 'Maximum review rounds' });
  const rounds = lab.getByRole('img', { name: /Share of runs/ });
  await expect(cap).toBeVisible();
  await expect(rounds).toHaveAccessibleName(/Round 3: .*16%.*9.6%.*6.4%/);
  await expect(lab.locator('dd')).toHaveText(['93.6%', '1.56', '6.4%']);
  await cap.press('Home');
  await expect(rounds).not.toHaveAccessibleName(/Round 2:/);
  await expect(lab.locator('dd')).toHaveText(['60.0%', '1.00', '40.0%']);
  await cap.press('End');
  const chance = lab.getByRole('slider', { name: /pass chance per round/ });
  await chance.press('Home');
  await expect(lab.locator('dd')).toHaveText(['0.0%', '5.00', '100.0%']);
  await chance.press('End');
  await expect(lab.locator('dd')).toHaveText(['100.0%', '1.00', '0.0%']);
  await chance.press('ArrowLeft');
  await expect(lab.locator('dd')).toHaveText(['>99.9%', '1.05', '<0.1%']);
});

test('execution diagrams keep labels separate at phone width', { tag }, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const id of ['chains-and-routes', 'parallel-join', 'bounded-review-loop']) {
    await page.goto(base + id);
    const lab = page.locator('.experiment');
    const plots = lab.locator('svg[role="img"]');
    await expect(plots.first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    if (id === 'chains-and-routes') {
      await lab.getByRole('combobox', { name: 'Request type' }).selectOption('documentation');
    } else if (id === 'parallel-join') {
      const duration = lab.getByRole('slider', { name: /Fixture check duration/ });
      await duration.press('ArrowLeft');
      await duration.press('ArrowLeft');
      await expect(duration).toHaveValue('4');
    }
    await expect.poll(() => plots.evaluateAll(labelProblems), { message: id }).toEqual([]);
  }
});

test('context reservations change which records fit', { tag }, async ({ page }) => {
  await page.goto(base + 'context-selection');
  const lab = page.getByRole('region', { name: 'Fit evidence into a worker’s context' });
  const rows = lab.getByRole('img', { name: /Window of 1000 tokens/ });
  await expect(rows).toHaveAccessibleName(/Fixture: 190 tokens\. History note: 80 tokens, does not fit/);
  await expect(lab.getByRole('slider', { name: 'Earlier handoffs' })).toHaveCount(0);
  const reserve = lab.getByRole('slider', { name: 'Reserved for the answer' });
  for (let step = 0; step < 8; step++) await reserve.press('ArrowRight');
  await expect(rows).toHaveAccessibleName(/Fixture: 190 tokens, does not fit\. History note: 80 tokens\./);

  await page.goto(base + 'memory-and-compression');
  await expect(lab.getByRole('slider', { name: 'Earlier handoffs' })).toHaveValue('3');
  await lab.getByRole('radio', { name: 'Full transcript' }).click();
  await expect(rows).toHaveAccessibleName(/3 earlier handoffs: 420 tokens\. Specification: 310 tokens, does not fit/);
  // Fixed parts longer than the window still show all six bars beside the window itself.
  await lab.getByRole('slider', { name: 'Context window' }).press('Home');
  await reserve.press('End');
  await expect(lab.locator('.lab-stage-plot svg rect')).toHaveCount(7);
});

test('a conflicting retry is refused and a new key duplicates the effect', { tag }, async ({ page }) => {
  await page.goto(base + 'idempotency-and-backoff');
  const recovery = page.getByRole('region', { name: 'Recover an interrupted run' });
  const outcome = recovery.locator('dd').last();
  await recovery.getByRole('checkbox', { name: 'Change the fixture on retry' }).press('Space');
  await expect(outcome).toHaveText('Conflicting request');
  await recovery.getByRole('checkbox', { name: 'Reuse the operation key' }).press('Space');
  await expect(outcome).toHaveText('Duplicate effect');
  await recovery.getByRole('checkbox', { name: 'Lose the reply' }).press('Space');
  await expect(recovery.getByRole('checkbox', { name: 'Reuse the operation key' })).toHaveCount(0);
});

test('several failures stop at the last call that fits the deadline', { tag }, async ({ page }) => {
  await page.goto(base + 'idempotency-and-backoff');
  const lab = page.getByRole('region', { name: 'Recover an interrupted run' });
  await lab.getByRole('radio', { name: 'Several failures' }).click();
  await expect(lab.locator('dd')).toHaveText(['3 of 4', '15 s', '23 s']);
  const plot = lab.getByRole('img', { name: /Call 4 from 20 to 23 s, not sent/ });
  await expect(plot).toBeVisible();
  const deadline = lab.getByRole('slider', { name: 'Deadline' });
  for (let step = 0; step < 3; step++) await deadline.press('ArrowRight');
  await expect(lab.locator('dd')).toHaveText(['4 of 4', '23 s', '23 s']);
  await expect(lab.getByText('exactly at the deadline')).toBeVisible();
  const drawing = () => lab.locator('.lab-stage-plot').innerHTML();
  for (const name of ['First wait', 'Cap on each wait', 'Deadline']) {
    const slider = lab.getByRole('slider', { name });
    await slider.press('Home');
    const steps = await slider.evaluate(({ min, max }) => max - min);
    for (let step = 0; step < steps; step++) {
      const before = await drawing();
      await slider.press('ArrowRight');
      await expect.poll(drawing, { message: `${name} step ${step + 1}` }).not.toBe(before);
    }
  }
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(lab.getByRole('checkbox', { name: 'Lose the reply' })).toBeChecked();
});

test('a rule repeats itself while the example agent differs in its third run', { tag }, async ({ page }) => {
  await page.goto(base + 'workflow-or-agent');
  const lab = page.getByRole('region', { name: 'Same task, three runs' });
  await expect(lab.locator('dd')).toHaveText(['3', '0', '0']);
  await lab.getByRole('radio', { name: 'Bounded agent' }).click();
  await expect(lab.locator('dd')).toHaveText(['2', '0', '1']);
  await lab.getByRole('combobox', { name: 'Task' }).selectOption('meaning');
  await lab.getByRole('radio', { name: 'Fixed rule' }).click();
  await expect(lab.locator('dd')).toHaveText(['0', '0', '3']);
});

test('the late fixture change is on screen as soon as its plan is chosen', { tag }, async ({ page }) => {
  await page.goto(base + 'planner-executor');
  const lab = page.getByRole('region', { name: 'Check a plan and run it' });
  const round = lab.getByRole('slider', { name: 'Round' });
  await lab.getByRole('combobox', { name: 'Plan' }).selectOption('changed');
  await expect(round).toHaveValue('4');
  await expect(lab.getByRole('img', { name: /Run test: stale/ })).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(round).toHaveValue('1');
  await expect(lab.getByRole('combobox', { name: 'Plan' })).toHaveValue('sound');
});

test('the gate opens for one tested and approved revision and branch', { tag }, async ({ page }) => {
  await page.goto(base + 'approval-and-isolation');
  const review = page.getByRole('region', { name: 'Review the exact revision' });
  const next = review.locator('dd').last();
  await expect(next).toHaveText('Test this revision');
  await review.getByRole('checkbox', { name: 'Use test for revision B' }).press('Space');
  await expect(next).toHaveText('Request approval for this revision');
  await review.getByRole('checkbox', { name: 'Use approval for revision B' }).press('Space');
  await expect(next).toHaveText('Integrate');
  await review.getByRole('checkbox', { name: 'Select shared branch' }).press('Space');
  await expect(next).toHaveText('Request approval for this operation');
});

test('a trace leads back from a false pass to its cause', { tag }, async ({ page }) => {
  await page.goto(base + 'trace-and-evaluate');
  const lab = page.getByRole('region', { name: 'Read a trace back' });
  await expect(lab.getByText('Supported by the trace', { exact: true })).toBeVisible();
  await lab.getByRole('radio', { name: 'Run 3' }).click();
  const operation = lab.getByRole('slider', { name: 'Trace operation' });
  await expect(operation).toHaveAttribute('max', '4');
  await expect(operation).toHaveValue('4');
  await operation.press('ArrowLeft');
  await expect(lab.getByText('Fault found', { exact: true })).toHaveCount(0);
  await operation.press('ArrowLeft');
  await expect(lab.getByText('Fault found', { exact: true })).toBeVisible();
});

test('the source view publishes runnable examples and chapter references', { tag }, async ({ page }) => {
  await page.goto(base + 'sources');
  const main = page.getByRole('main');
  for (const [name, file, code] of [
    ['Download the TypeScript review example', 'review.ts', 'export function review'],
    ['Download the Python recovery example', 'recover.py', 'def store_fixture'],
  ]) {
    const link = main.getByRole('link', { name });
    await expect(link).toHaveAttribute('download', file);
    const path = await link.getAttribute('href');
    const response = await page.request.get(new URL(path, page.url()).href);
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain(code);
  }
});

/** Moves one control away from its opening value. */
async function change(control) {
  const kind = await control.evaluate(element => element.type ?? element.tagName);
  if (kind === 'range') await control.press(await control.evaluate(({ value, max }) => value === max) ? 'ArrowLeft' : 'ArrowRight');
  else if (kind.startsWith('select')) await control.selectOption({ index: await control.evaluate(({ selectedIndex }) => selectedIndex ? 0 : 1) });
  else await control.click();
}

for (const { id, lab: labId } of catalog.coursesById.get(courseId).lessons.filter(({ lab }) => lab)) {
  test('every control redraws the lab in ' + id, { tag }, async ({ page }) => {
    await page.goto(base + id);
    const lab = page.locator('.experiment');
    // A reset mounts the lab again, which gives its clip paths new generated ids.
    const markup = () => lab.locator('.lab-stage-plot').evaluateAll(plots => plots.map(plot => plot.innerHTML).join('').replace(/_r_\w+?_/g, ''));
    const controls = lab.locator('input[type=range], input[type=checkbox], select, [role=radio][aria-checked=false]');
    await expect(lab.locator('.lab-stage-plot svg').first()).toBeVisible();
    const count = await controls.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index++) {
      const opening = await markup();
      await change(controls.nth(index));
      await expect.poll(markup, { message: labId + ' control ' + index }).not.toBe(opening);
      await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
      await expect.poll(markup).toBe(opening);
    }
  });
}
