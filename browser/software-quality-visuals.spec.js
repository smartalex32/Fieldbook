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

/** Some controls act only later: the silence once the clock has passed it, the supplied results once a window is recorded. */
const prepare = {
  'stream-clock': async lab => { for (let minute = 0; minute < 8; minute += 1) await lab.getByRole('button', { name: '1 min' }).click(); },
  'workshop-cutover': async lab => { for (const name of ['Start shadow', 'Record shadow window']) await lab.getByRole('button', { name, exact: true }).click(); },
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
    await expect(lab.getByText('Ready to submit')).toBeVisible();
    await expect(lab.getByRole('button', { name: 'Submit', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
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

  test('a failing contrast is never rounded up to the passing threshold', async ({ page }) => {
    const lab = await openLab(page, course, 'accessibility');
    await lab.getByRole('button', { name: 'Grey on white' }).click();
    const text = lab.getByLabel('Text colour');
    await text.fill('#6f7b5d');
    await expect(lab.getByRole('img', { name: /less than 4.5 to 1/ })).toBeVisible();
    await expect(lab.getByText('<4.5:1', { exact: true })).toHaveCount(2);
    await expect(lab.getByText('Large text only', { exact: true })).toBeVisible();
    await expect(lab.getByText(/4\.500/)).toHaveCount(0);
    await text.fill('#767676');
    await expect(lab.getByText('Normal text passes')).toBeVisible();
  });

  test('a mouse click does not count as visible keyboard focus', async ({ page }) => {
    const lab = await openLab(page, course, 'accessibility');
    await lab.getByRole('radio', { name: 'Focus and status' }).click();
    await lab.getByRole('button', { name: 'Refresh view' }).click();
    await expect(lab.getByText('Use the keyboard')).toBeVisible();
    await page.keyboard.press('Shift+Tab');
    await expect(lab.getByText('Focus is visible')).toBeVisible();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    await expect(lab.getByRole('button', { name: 'Open station details' })).toBeFocused();
    const refresh = lab.getByRole('button', { name: 'Refresh view' });
    await refresh.click();
    await expect(refresh).toBeFocused();
    await expect(lab.getByText('Use the keyboard')).toBeVisible();
    await expect(lab.getByText('The focus came back')).toHaveCount(0);
    await page.keyboard.press('Shift+Tab');
    await expect(lab.getByText('Focus is visible')).toBeVisible();
    await page.keyboard.press('Shift+Tab');
    await expect(lab.getByText('Use the keyboard')).toBeVisible();
  });

  test('buttons of 20 px pass by spacing and buttons of 16 px do not', async ({ page }) => {
    const lab = await openLab(page, course, 'accessibility');
    await lab.getByRole('radio', { name: 'Target size' }).click();
    await expect(lab.getByText('Passes by spacing')).toBeVisible();
    await lab.getByRole('slider', { name: 'Button size' }).fill('16');
    await expect(lab.getByText('Too small, too close')).toBeVisible();
    await lab.getByRole('slider', { name: 'Button size' }).fill('24');
    await expect(lab.getByText('Meets 24 px')).toBeVisible();
    await expect(lab.getByText('Each button fits a 24 by 24 CSS pixel square.')).toBeVisible();
    await expect(lab.getByRole('img', { name: /4 pixel gap.*dashed circle/ })).toBeVisible();
  });

  test('a station that sends again changes the view only at the next refresh', async ({ page }) => {
    const lab = await openLab(page, course, 'refresh-times');
    const press = () => lab.getByRole('button', { name: 'Refresh view' }).press('Enter');
    await press();
    await lab.getByRole('checkbox', { name: 'Station is sending' }).press('Space');
    await expect(lab.getByText('It changes only when you press “Refresh view”.')).toBeVisible();
    await press();
    await expect(lab.getByText('this refresh fetched it')).toBeVisible();
    await lab.getByRole('checkbox', { name: 'Station is sending' }).press('Space');
    await expect(lab.getByText('The store keeps this last reading.')).toBeVisible();
  });

  test('the general error reports where the focus really stayed', async ({ page }) => {
    const lab = await openLab(page, course, 'form-recovery');
    await lab.getByLabel('Station identifier (required)').press('Enter');
    await expect(lab.locator('dd').last()).toHaveText('Station field');
    await lab.getByRole('button', { name: 'Submit handoff' }).press('Enter');
    await expect(lab.locator('dd').last()).toHaveText('Submit button');
  });

  for (const start of [0, 1, 3]) {
    test(`a trend paused at minute ${start} is released when the clock starts over`, async ({ page }) => {
      const lab = await openLab(page, course, 'stream-clock');
      const next = lab.getByRole('button', { name: '1 min' });
      const pause = lab.getByRole('checkbox', { name: 'Pause the trend' });
      for (let minute = 0; minute < start; minute += 1) await next.press('Enter');
      await pause.press('Space');
      for (let minute = start; minute < 12; minute += 1) await next.press('Enter');
      await expect(pause).toBeChecked();
      const restart = start === 3 ? lab.getByRole('button', { name: /^(Play|Pause) playback$/ }) : next;
      await restart.press('Enter');
      await expect(pause).not.toBeChecked();
      await expect(restart).toBeFocused();
    });
  }

  test('the colour map explains false edges before the silent cells have a cue', async ({ page }) => {
    const lab = await openLab(page, course, 'colour-scale');
    await expect(lab.getByText('The bright bands look like edges')).toBeVisible();
    await expect(lab.getByText('Cells without a reading still look like calm air.')).toBeVisible();
  });

  test('the station table explains an empty result, clears the filter and sorts by keyboard', async ({ page }) => {
    const lab = await openLab(page, course, 'dashboard-density');
    await lab.getByRole('combobox', { name: 'Filter' }).selectOption('windy');
    await expect(lab.getByText('No reading is above 20 m/s.')).toBeVisible();
    await lab.getByRole('button', { name: 'Clear the filter' }).press('Enter');
    await expect(lab.getByRole('region', { name: 'Station table' })).toBeFocused();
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
    await expect(lab.getByText('1 of 3 right')).toBeVisible();
    await expect(lab.getByRole('img', { name: /North 07 75 seconds old/ })).toBeVisible();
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
    await expect(lab.getByText('or stop the job before you move the saves')).toBeVisible();
  });

  test('a service-first rollout fails until an adapter helps the old clients', async ({ page }) => {
    const lab = await openLab(page, course, 'version-pairs');
    await lab.getByRole('slider', { name: 'Step' }).press('ArrowRight');
    await expect(lab.getByText('A pair fails')).toBeVisible();
    await lab.getByRole('checkbox', { name: 'Adapter for old clients' }).press('Space');
    await expect(lab.getByText('All pairs work')).toBeVisible();
  });

  test('the rollout text fits the first and the last step', async ({ page }) => {
    const lab = await openLab(page, course, 'version-pairs');
    await lab.getByRole('radio', { name: 'Client first' }).click();
    await expect(lab.getByText('Only the old versions are in use. The client is released first.')).toBeVisible();
    await lab.getByRole('slider', { name: 'Step' }).press('End');
    await expect(lab.getByText('Both sides are new. No failing pair met on the way.')).toBeVisible();
    await lab.getByRole('radio', { name: 'Service first' }).click();
    await expect(lab.getByText('Both sides are new.', { exact: true })).toBeVisible();
  });

  test('six changes pay for the work at five saved hours each', async ({ page }) => {
    const lab = await openLab(page, course, 'debt-break-even');
    for (let step = 0; step < 2; step += 1) await lab.getByRole('slider', { name: 'Later changes' }).press('ArrowLeft');
    await lab.getByRole('slider', { name: 'Saved per later change' }).press('ArrowRight');
    await expect(lab.getByText('3 h short')).toBeVisible();
    await lab.getByRole('slider', { name: 'Saved per later change' }).press('ArrowRight');
    await expect(lab.getByText('Just even')).toBeVisible();
  });

  test('a binary number loses the tie, and the lab warns about it', async ({ page }) => {
    const lab = await openLab(page, course, 'rounding-cases');
    await lab.getByRole('radio', { name: 'Binary number' }).click();
    await expect(lab.getByText('Tie lost')).toBeVisible();
    await expect(lab.getByText('Read money from decimal text.')).toBeVisible();
    await lab.getByRole('slider', { name: 'Fee' }).press('ArrowRight');
    await expect(lab.getByText('Rules agree')).toBeVisible();
  });

  test('two callers locked out for two reasons get both explanations', async ({ page }) => {
    const lab = await openLab(page, course, 'package-doors');
    await lab.getByRole('radio', { name: '.mjs', exact: true }).click();
    await lab.getByRole('combobox', { name: 'Exports map' }).selectOption('main');
    await expect(lab.getByText('2 locked out')).toBeVisible();
    await expect(lab.getByText(/lists only the main entrance.*Node\.js 18 refuses/)).toBeVisible();
  });

  test('a comparison without values is not a green result', async ({ page }) => {
    const lab = await openLab(page, course, 'notice-data');
    await lab.getByRole('button', { name: 'Expand fields' }).press('Enter');
    await lab.getByRole('button', { name: 'Compare by key' }).press('Enter');
    await expect(lab.getByText('Values missing')).toBeVisible();
  });

  test('the cutover drawing shows a result only after a window is recorded', async ({ page }) => {
    const lab = await openLab(page, course, 'workshop-cutover');
    const picture = lab.getByRole('img');
    const act = name => lab.getByRole('button', { name, exact: true }).press('Enter');
    const observe = value => lab.getByRole('combobox', { name: 'Boundary observation' }).selectOption(value);
    await expect(picture.getByText('not running')).toBeVisible();
    await lab.getByRole('combobox', { name: 'Candidate case' }).selectOption('notice');
    await expect(picture.getByText('0 days')).toBeVisible();
    await lab.getByRole('combobox', { name: 'Candidate case' }).selectOption('fee');
    await act('Start shadow');
    await observe('matching');
    await expect(picture.getByText('no result')).toBeVisible();
    await act('Record shadow window');
    await expect(picture.getByText('12.35')).toHaveCount(2);
    await act('Attempt canary');
    await observe('matching');
    await act('Record candidate cohort window');
    await act('Attempt cutover');
    await expect(picture.getByText('way back works')).toBeVisible();
    await lab.getByRole('checkbox', { name: /All consumers verified/ }).press('Space');
    await act('Attempt retirement');
    await expect(picture.getByText('old way back is gone')).toBeVisible();
    await expect(lab.getByRole('row', { name: /earlier-path drill/ })).toHaveCount(0);
  });

  test('each loan ends up in the ledger once when it keeps its number', async ({ page }) => {
    const lab = await openLab(page, course, 'operation-ledger');
    await expect(lab.getByText('3 missing')).toBeVisible();
    await expect(lab.getByText('Borrowers were promised something')).toBeVisible();
    for (const id of ['K41', 'K42']) await lab.getByRole('combobox', { name: id }).selectOption('same');
    await expect(lab.getByText('K43 was never confirmed.')).toBeVisible();
    await lab.getByRole('combobox', { name: 'K43' }).selectOption('new');
    await expect(lab.getByRole('img', { name: /K43 is stored once under a different number/ })).toBeVisible();
    await lab.getByRole('combobox', { name: 'K43' }).selectOption('same');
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
    for (let repeat = 0; repeat < 6; repeat += 1) await lab.getByRole('button', { name: 'Confirm', exact: true }).press('Enter');
    await expect(lab.getByText('+2 more')).toBeVisible();
    await lab.getByRole('checkbox', { name: 'Faulty version' }).press('Space');
    await expect(lab.getByText('0 of 5')).toBeVisible();
    await expect(lab.getByText('Too many records')).toBeHidden();
  });

  test('the plan text names quick tests only when quick tests are planned', async ({ page }) => {
    const lab = await openLab(page, course, 'tester-days');
    await expect(lab.getByText('The quick tests are green')).toBeVisible();
    for (const name of [/^Layout checks/, /^Export format/]) await lab.getByRole('checkbox', { name }).press('Space');
    await expect(lab.getByText('Nothing is planned, so every risk is open.')).toBeVisible();
    await lab.getByRole('checkbox', { name: /^Keyboard run/ }).press('Space');
    await expect(lab.getByText('Both severe risks are still open.', { exact: true })).toBeVisible();
  });

  test('a renamed field leaves the operator without a depth', async ({ page }) => {
    const lab = await openLab(page, course, 'contract-check');
    await lab.getByRole('combobox', { name: 'Change in the provider' }).selectOption('renamed');
    await lab.getByRole('checkbox', { name: 'Depth is a number' }).press('Space');
    await expect(lab.getByText('The operator sees no depth at all.')).toBeVisible();
  });

  test('random changes find the parser fault only a few times', async ({ page }) => {
    const lab = await openLab(page, course, 'parser-inputs');
    await lab.getByRole('checkbox', { name: 'Random changes' }).press('Space');
    await expect(lab.getByText('Only 6 of the 40 random labels find the fault')).toBeVisible();
  });

  test('the retest lab judges a plan only after the learner checks it', async ({ page }) => {
    const lab = await openLab(page, course, 'trace-retest');
    const check = lab.getByRole('button', { name: 'Check the plan' });
    await expect(lab.getByText('B7, old')).toHaveCount(0);
    await lab.getByRole('checkbox', { name: 'Run T-21' }).press('Space');
    const drawing = lab.getByRole('img');
    await expect(drawing.getByText('B7', { exact: true })).toHaveCount(4);
    await expect(drawing).toHaveAccessibleName(/T-21.*last pass on B7/);
    await expect(drawing).not.toHaveAccessibleName(/B8/);
    await expect(lab.getByText('Tests selected')).toBeVisible();
    await check.press('Enter');
    await expect(check).toBeFocused();
    await expect(lab.getByText('Still outdated: T-30.')).toBeVisible();
    await expect(drawing).toHaveAccessibleName(/T-21.*passed on B8/);
    await lab.getByRole('checkbox', { name: 'Run T-30' }).press('Space');
    await expect(lab.getByText('Not checked yet')).toBeVisible();
    await expect(drawing.getByText('B7', { exact: true })).toHaveCount(4);
    await check.press('Enter');
    await expect(lab.getByText('All results apply')).toBeVisible();
  });

  test('a fixed pause gets no credit for noticing a missing reading', async ({ page }) => {
    const lab = await openLab(page, course, 'browser-wait');
    for (let step = 0; step < 4; step += 1) await lab.getByRole('slider', { name: 'Reading appears after' }).press('ArrowRight');
    await expect(lab.getByText('The pause happened to be just long enough.')).toBeVisible();
    await lab.getByRole('checkbox', { name: 'It never appears' }).press('Space');
    await expect(lab.getByText('it stopped looking before the deadline')).toBeVisible();
    await expect(lab.getByText('never shows it')).toBeVisible();
    await lab.getByRole('combobox', { name: 'The test waits' }).selectOption('row');
    await expect(lab.getByText('the test says so')).toBeVisible();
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
    await lab.getByRole('slider', { name: 'Time between offers' }).fill('2');
    await expect(lab.getByText('by the time the next one arrives')).toBeVisible();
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
