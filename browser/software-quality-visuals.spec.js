import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { courseHref } from '../src/catalog.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

const rebuilt = ['human-computer-interaction', 'software-modernization', 'software-testing-quality-engineering'];

async function openLab(page, course, labId) {
  await page.goto('/' + courseHref(course, course.lessons.find(lesson => lesson.lab === labId)));
  const lab = page.getByRole('region', { name: course.labs[labId].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return lab;
}

/** The moment of silence can only be seen once the clock has passed it. */
const prepare = {
  'stream-clock': async lab => { for (let minute = 0; minute < 8; minute += 1) await lab.getByRole('button', { name: '1 min' }).click(); },
};

/** Moves one control away from its opening value. */
async function change(control) {
  const kind = await control.evaluate(element => element.type ?? element.tagName);
  if (kind === 'range') await control.press(await control.evaluate(({ value, max }) => value === max) ? 'ArrowLeft' : 'ArrowRight');
  else if (kind.startsWith('select')) await control.selectOption({ index: await control.evaluate(({ selectedIndex }) => selectedIndex ? 0 : 1) });
  else await control.click();
}

for (const id of rebuilt) {
  const course = catalog.coursesById.get(id);
  test.describe(id, { tag: `@course:${id}` }, () => {
    checkCoursePictures(course);

    for (const labId of Object.keys(course.labs)) {
      test('every control has a visible effect in ' + labId, async ({ page }) => {
        const lab = await openLab(page, course, labId);
        // Generated IDs differ after a reset and are not visible.
        const state = () => lab.evaluate(element => [...element.querySelectorAll('.lab-stage-plot, .system-takeaway, .lab-stage-status, .lab-metrics')]
          .map(part => part.innerHTML.replace(/(id|for|aria-describedby|aria-labelledby|clip-path)="[^"]*"/g, '')).join(''));
        const controls = lab.locator('input[type=range]:enabled, input[type=checkbox]:enabled, select:enabled, [role=radio][aria-checked=false]');
        await prepare[labId]?.(lab);
        for (let index = 0; index < await controls.count(); index++) {
          const opening = await state();
          await change(controls.nth(index));
          await expect.poll(state, { message: `${labId} control ${index}` }).not.toBe(opening);
          await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
          await prepare[labId]?.(lab);
          await expect.poll(state).toBe(opening);
        }
      });
    }
  });
}

test.describe('human-computer-interaction labs', { tag: '@course:human-computer-interaction' }, () => {
  const course = catalog.coursesById.get('human-computer-interaction');

  test('one new role value repairs three badges and leaves the copy behind', async ({ page }) => {
    const lab = await openLab(page, course, 'theme-tokens');
    await expect(lab.getByText('All readable')).toBeVisible();
    await lab.getByRole('radio', { name: 'Dark' }).click();
    await expect(lab.getByText('4 of 4 too faint')).toBeVisible();
    await lab.getByRole('radio', { name: 'amber-300' }).click();
    await expect(lab.getByText('1 of 4 too faint')).toBeVisible();
  });

  test('the prototype saves nothing until its error path is linked', async ({ page }) => {
    const lab = await openLab(page, course, 'prototype-path');
    const walk = async () => { for (const name of ['Open North 07', 'Hand off', 'Submit']) await lab.getByRole('button', { name, exact: true }).press('Enter'); };
    await walk();
    await expect(lab.getByText('Saved nothing')).toBeVisible();
    await lab.getByRole('radio', { name: 'With an error path' }).click();
    await walk();
    await expect(lab.getByText('Needs a note')).toBeVisible();
    await lab.getByRole('button', { name: 'Write the note' }).press('Enter');
    await lab.getByRole('button', { name: 'Submit', exact: true }).press('Enter');
    await expect(lab.getByText('The task is complete, and the result says so.')).toBeVisible();
  });

  test('Escape closes the station details and returns the focus', async ({ page }) => {
    const lab = await openLab(page, course, 'accessibility');
    await lab.getByRole('radio', { name: 'Focus and status' }).click();
    const open = lab.getByRole('button', { name: 'Open station details' });
    await open.press('Enter');
    await expect(page.getByRole('dialog', { name: 'North 07 station details' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(open).toBeFocused();
    await expect(lab.getByText('The focus came back to the button that opened the dialog')).toBeVisible();
    await lab.getByRole('button', { name: 'Refresh view' }).press('Enter');
    await expect(lab.getByRole('status')).toContainText('Refresh 1 complete');
  });

  test('the station table explains an empty result, clears the filter and sorts by keyboard', async ({ page }) => {
    const lab = await openLab(page, course, 'dashboard-density');
    await lab.getByRole('combobox', { name: 'Filter' }).selectOption('windy');
    await expect(lab.getByText('No station has a wind above 20 m/s.')).toBeVisible();
    await lab.getByRole('button', { name: 'Clear the filter' }).press('Enter');
    await expect(lab.getByRole('rowheader')).toHaveCount(4);
    await lab.getByRole('button', { name: 'Age (s)' }).press('Enter');
    await lab.getByRole('button', { name: 'Age (s)' }).press('Enter');
    await expect(lab.getByRole('columnheader', { name: 'Age (s)' })).toHaveAttribute('aria-sort', 'ascending');
    await expect(lab.getByRole('rowheader').first()).toHaveText('West 02');
    await expect(lab.getByRole('rowheader').last()).toHaveText('South 01');
  });

  test('the frozen screen stays hidden until all three answers are given', async ({ page }) => {
    const lab = await openLab(page, course, 'freeze-probe');
    await lab.getByRole('button', { name: 'Freeze and ask' }).click();
    await expect(lab.getByRole('img', { name: 'The screen is hidden.' })).toBeVisible();
    const lists = lab.getByRole('combobox');
    await lists.nth(0).selectOption('a');
    await lists.nth(1).selectOption('no');
    await lists.nth(2).selectOption('no');
    await expect(lab.getByText('2 of 3 right')).toBeVisible();
    await expect(lab.getByRole('img', { name: /North 07 90 seconds old/ })).toBeVisible();
  });

  test('reserved space keeps every focus above the panel', async ({ page }) => {
    const lab = await openLab(page, course, 'sticky-panel');
    for (let step = 0; step < 2; step += 1) await lab.getByRole('button', { name: 'Next control' }).press('Enter');
    await expect(lab.getByText('Focus hidden')).toBeVisible();
    await lab.getByRole('checkbox', { name: 'Reserve space for it' }).press('Space');
    await expect(lab.getByText('Focus visible')).toBeVisible();
    await expect(lab.getByText('0 of 5').first()).toBeVisible();
  });
});

test.describe('software-modernization labs', { tag: '@course:software-modernization' }, () => {
  const course = catalog.coursesById.get('software-modernization');

  test('the last affected part appears only with the job schedule', async ({ page }) => {
    const lab = await openLab(page, course, 'impact-map');
    await expect(lab.getByText('2 not found yet')).toBeVisible();
    await lab.getByRole('checkbox', { name: 'Daytime trace' }).press('Space');
    await expect(lab.getByText('1 not found yet')).toBeVisible();
    await lab.getByRole('checkbox', { name: 'Job schedule' }).press('Space');
    await expect(lab.getByText('All found')).toBeVisible();
  });

  test('moving the saves past a direct job leaves two writers', async ({ page }) => {
    const lab = await openLab(page, course, 'route-share');
    await lab.getByRole('radio', { name: 'Both desks' }).click();
    await expect(lab.getByText('One program writes')).toBeVisible();
    await lab.getByRole('checkbox', { name: 'Send saves there too' }).press('Space');
    await expect(lab.getByText('Two programs write')).toBeVisible();
  });

  test('a service-first rollout fails until an adapter helps the old clients', async ({ page }) => {
    const lab = await openLab(page, course, 'version-pairs');
    await lab.getByRole('slider', { name: 'Step' }).press('ArrowRight');
    await expect(lab.getByText('A pair fails')).toBeVisible();
    await lab.getByRole('checkbox', { name: 'Adapter for old clients' }).press('Space');
    await expect(lab.getByText('All pairs work')).toBeVisible();
  });

  test('each loan ends up in the ledger once when it keeps its number', async ({ page }) => {
    const lab = await openLab(page, course, 'operation-ledger');
    await expect(lab.getByText('3 missing')).toBeVisible();
    for (const id of ['K41', 'K42', 'K43']) await lab.getByRole('combobox', { name: id }).selectOption('same');
    await expect(lab.getByText('Each loan once')).toBeVisible();
    await lab.getByRole('combobox', { name: 'Work from' }).selectOption('saved');
    await expect(lab.getByText('Each loan once')).toBeVisible();
    await lab.getByRole('combobox', { name: 'K41' }).selectOption('new');
    await expect(lab.getByText('1 stored twice')).toBeVisible();
  });
});

test.describe('software-testing-quality-engineering labs', { tag: '@course:software-testing-quality-engineering' }, () => {
  const course = catalog.coursesById.get('software-testing-quality-engineering');

  test('the upper edge is the only depth that exposes the gate', async ({ page }) => {
    const lab = await openLab(page, course, 'boundary-design');
    await expect(lab.getByText('All agree')).toBeVisible();
    await lab.getByRole('checkbox', { name: '3000 mm', exact: true }).press('Space');
    await expect(lab.getByText('Fault found')).toBeVisible();
  });

  test('a repeated confirmation reveals the faulty version by keyboard', async ({ page }) => {
    const lab = await openLab(page, course, 'station-states');
    await lab.getByRole('checkbox', { name: 'Faulty version' }).press('Space');
    for (const name of ['Commit', 'Confirm']) await lab.getByRole('button', { name, exact: true }).press('Enter');
    await expect(lab.getByText('All three states have been visited.')).toBeVisible();
    await lab.getByRole('button', { name: 'Confirm', exact: true }).press('Enter');
    await expect(lab.getByText('Too many records')).toBeVisible();
  });

  test('a failing input shrinks to the shortest label', async ({ page }) => {
    const lab = await openLab(page, course, 'parser-inputs');
    await expect(lab.getByText('All pass')).toBeVisible();
    await lab.getByRole('checkbox', { name: 'Plus sign' }).press('Space');
    for (let cut = 0; cut < 3; cut += 1) await lab.getByRole('button', { name: 'Shrink the failing input' }).press('Enter');
    await expect(lab.locator('dd').last()).toHaveText('LEVEL:+0');
  });

  test('the closed loop hides the queue at the same moment', async ({ page }) => {
    const lab = await openLab(page, course, 'load-driver');
    await expect(lab.getByText('2 waiting')).toBeVisible();
    await lab.getByRole('radio', { name: 'Closed loop' }).click();
    await expect(lab.getByText('No queue', { exact: true })).toBeVisible();
    await lab.getByRole('radio', { name: 'Open loop' }).click();
    for (let second = 0; second < 2; second += 1) await lab.getByRole('button', { name: '1 s' }).press('Enter');
    await expect(lab.getByText('3 waiting')).toBeVisible();
  });

  test('the steps of a lost update end at one', async ({ page }) => {
    const lab = await openLab(page, course, 'lost-update');
    for (let step = 0; step < 4; step += 1) await lab.getByRole('slider', { name: 'Steps done' }).press('ArrowRight');
    await expect(lab.getByText('One lost')).toBeVisible();
    await lab.getByRole('combobox', { name: 'Counter operation' }).selectOption('atomic');
    for (let step = 0; step < 2; step += 1) await lab.getByRole('slider', { name: 'Steps done' }).press('ArrowRight');
    await expect(lab.getByText('Both counted')).toBeVisible();
  });

  test('the gate opens only with passes on the candidate', async ({ page }) => {
    const lab = await openLab(page, course, 'release-evidence');
    await lab.getByRole('combobox', { name: 'Replay integrity' }).selectOption('pass');
    await expect(lab.getByText('Gate closed')).toBeVisible();
    await lab.getByRole('combobox', { name: 'Performance workload' }).selectOption('pass');
    await expect(lab.getByText('Gate open', { exact: true })).toBeVisible();
  });
});
