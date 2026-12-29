import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('concurrency-parallel-programming');

checkCoursePictures(course);

/** Opens the lab of one lesson, with short ways to read a result and set a control. */
async function openLab(page, lessonId) {
  const lesson = course.lessonsById.get(lessonId);
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return {
    lab,
    said: text => expect(lab.getByRole('status')).toContainText(text),
    badge: text => expect(lab.locator('.lab-stage-badge')).toHaveText(text),
    reads: (label, value) => expect(lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd')).toHaveText(value),
    set: (name, value) => lab.getByRole('slider', { name, exact: true }).fill(String(value)),
    end: () => lab.getByRole('slider', { name: 'Step', exact: true }).press('End'),
    next: () => lab.getByRole('button', { name: 'Next step' }).click(),
    press: name => lab.getByRole('button', { name, exact: true }).click(),
    pick: name => lab.getByRole('radio', { name, exact: true }).click(),
    choose: (name, value) => lab.getByRole('combobox', { name, exact: true }).selectOption(value),
  };
}

test('execution labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, pick, said, next, badge, end } = await openLab(page, 'conc-concurrency-vs-parallelism');
  await reads('Time with both on a core', '0 ms');
  await reads('Both finished after', '7 ms');
  await pick('Two cores');
  await reads('Time with both on a core', '2 ms');
  await reads('Both finished after', '6 ms');

  ({ lab, reads, set, pick, badge } = await openLab(page, 'conc-scaling-laws-amdahl-gustafson'));
  await set('Extra cost of each added core', 0.01);
  await reads('Speed against one core', '3.27 times');
  await expect(lab.getByText('limit without extra cost', { exact: true })).toBeVisible();
  await set('Cores', 9);
  await reads('Speed against one core', '3.57 times');
  await pick('Work in flight');
  await reads('Inside on average', '20.0');
  await set('Time inside', 20);
  await reads('Inside on average', '10.0');
  await pick('Larger batch');
  await set('Cores', 64);
  await set('Share of the time that is not split', 1);
  await badge('same speed');
  await expect(lab.getByRole('img')).toHaveAccessibleName(/same speed as one core/);
  await pick('Same batch');
  await set('Share of the work that can be split', 1);
  await set('Extra cost of each added core', 0.05);
  await expect(lab.getByRole('img').getByText('0.32×')).toBeVisible();

  ({ reads, set, pick } = await openLab(page, 'conc-python-gil-free-threading'));
  await reads('One thread alone', '80 ms');
  await reads('This choice', '80 ms');
  await pick('Waits for a station');
  await reads('This choice', '40 ms');
  await pick('Calculates');
  await pick('Processes');
  await reads('This choice', '48 ms');
  await set('Length of a task', 5);
  await set('Cost of sending a task', 20);
  await reads('One thread alone', '20 ms');
  await reads('This choice', '50 ms');

  ({ reads, set, pick } = await openLab(page, 'conc-parallel-decomposition-patterns'));
  await reads('Lower bound', '16 ms');
  await set('Cores', 2);
  await reads('Lower bound', '10 ms');
  await set('Cores', 4);
  await reads('Lower bound', '10 ms');

  ({ lab, reads, set, pick, next, badge } = await openLab(page, 'conc-work-stealing-thread-pools'));
  await badge('gets stuck');
  await next();
  await reads('Jobs in the queue', '2');
  await set('Workers', 3);
  await expect(lab.locator('.lab-stage-badge')).toContainText('done at');
  await set('Workers', 4);
  await set('Parents', 4);
  await badge('gets stuck');
  await pick('Frees its worker');
  await expect(lab.locator('.lab-stage-badge')).toContainText('done at');

  ({ said, set, reads, pick } = await openLab(page, 'conc-cpu-caches-false-sharing'));
  await reads('Copies taken away', '3');
  await set('Step', 8);
  await reads('Copies taken away', '7');
  await pick('64 bytes');
  await reads('Copies taken away', '0');
  await reads('Space for both counters', '128 bytes');
});

test('shared-state labs follow the orders named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, pick, said, press, badge, end, choose } = await openLab(page, 'conc-mutual-exclusion-primitives');
  await said('No set of samples has this mean.');
  await pick('One lock for both');
  await press('Undo step');
  await expect(lab.getByRole('button', { name: 'Step writer', exact: true })).toBeDisabled();

  ({ lab, press, said, choose, reads, badge } = await openLab(page, 'conc-races-deadlocks-liveness'));
  await press('Step A');
  await expect(lab.getByRole('button', { name: 'Step A', exact: true })).toBeDisabled();
  await press('Step B');
  await badge('deadlock');
  await choose('Protocol', 'ordered');
  for (let k = 0; k < 6 && await lab.locator('.lab-stage-badge').textContent() !== 'finished'; k += 1) {
    await lab.getByRole('button', { name: /^Step [AB]$/, disabled: false }).first().click();
  }
  await badge('finished');
  await choose('Protocol', 'split');
  while (await lab.getByRole('button', { name: 'Undo step', exact: true }).isEnabled()) await press('Undo step');
  for (const step of ['Step A', 'Step B', 'Step A', 'Step B']) await press(step);
  await said('one addition was lost');

  ({ lab, press, said, reads, choose } = await openLab(page, 'conc-testing-sanitizers-determinism'));
  await reads('A has read', '0');
  await reads('B has read', '0');
  await press('Step A');
  await press('Step B');
  await expect(lab.getByRole('img').first()).toHaveAccessibleName(/1/);
  for (let k = 0; k < 4; k += 1) await press('Undo step');
  await expect(lab.getByRole('button', { name: 'Undo step', exact: true })).toBeDisabled();
  await expect(lab.getByRole('button', { name: 'Undo step', exact: true })).toBeFocused();
  for (const step of ['Step A', 'Step A', 'Step B', 'Step B']) await press(step);
  await expect(lab.getByRole('img').first()).toHaveAccessibleName(/2/);

  ({ pick, end, badge, reads } = await openLab(page, 'conc-condition-variables-monitors'));
  await end();
  await badge('closed');
  await pick('Takes at once');
  await badge('fault');

  ({ press, reads, pick, badge } = await openLab(page, 'conc-lock-free-atomics-aba'));
  await reads('Shared peak', '25');
  await press('Step A');
  await reads('Refused swaps', '1');
  await press('Step A');
  await reads('Shared peak', '30');
  await pick('Just store');
  for (const step of ['Undo step', 'Undo step', 'Undo step', 'Undo step']) { const button = page.getByRole('button', { name: step, exact: true }); if (await button.isEnabled()) await button.click(); }
  for (const step of ['Step A', 'Step B', 'Step A', 'Step B']) await press(step);
  await reads('Shared peak', '25');
  await badge('wrong');

  ({ lab, pick, badge } = await openLab(page, 'conc-memory-models-happens-before'));
  await badge('290 is guaranteed');
  await pick('Relaxed');
  await badge('not guaranteed');
  await expect(lab.getByRole('img')).toHaveAccessibleName(/No solid arrow.*dashed arrow.*old value/);
  await pick('Release and acquire');
  await lab.getByRole('checkbox', { name: 'The reader looks before the flag is set' }).check();
  await badge('reader waits');
});

test('waiting and hardware labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, pick, end, choose, badge } = await openLab(page, 'conc-message-passing-backpressure');
  await end();
  const refused = async () => Number(await lab.getByRole('term').getByText('Refused so far', { exact: true }).locator('..').locator('dd').textContent());
  const small = await refused();
  await set('Places in the queue', 16);
  await end();
  expect(await refused()).toBeLessThan(small);

  ({ lab, end, choose } = await openLab(page, 'conc-async-event-loops'));
  await end();
  await expect(lab.getByText('thread free', { exact: true })).toBeVisible();
  await choose('Packet handler', 'nested');
  await end();
  await choose('Packet handler', 'blocking');
  await expect(lab.getByText('parsing: the thread is held')).toBeVisible();

  ({ reads, pick } = await openLab(page, 'conc-structured-concurrency'));
  await reads('Caller hears of the failure', '500 ms');
  await pick('Do nothing');
  await reads('Caller hears of the failure', '300 ms');
  await reads('South has ended', '800 ms');

  ({ reads, pick } = await openLab(page, 'conc-simd-vectorization'));
  await reads('Calculations', '4 + 2 = 6');
  await reads('Loads from memory', '6');
  await pick('Array of records');
  await reads('Loads from memory', '10');
  await pick('8');
  await reads('Calculations', '2 + 2 = 4');

  ({ lab, reads, set, badge } = await openLab(page, 'conc-gpu-simt-architecture'));
  await reads('GPU path', '5.8 ms');
  await set('Filter rounds', 10);
  await reads('GPU path', '58.0 ms');
  await lab.getByRole('checkbox', { name: 'Keep the grids on the GPU between rounds' }).check();
  await badge('GPU is faster');
  await reads('GPU wins from', '2 rounds');
});
