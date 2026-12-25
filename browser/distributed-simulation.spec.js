import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { expectEquationsExplained, openLab } from './fixtures/lab-readings.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

const course = catalog.coursesById.get('distributed-simulation');

checkCoursePictures(course);

test('labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, choose, tick } = await openLab(page, course, 'interoperability-contracts');
  await reads('Applied at the display, wall time', '220 ms');
  await lab.getByRole('button', { name: 'Forward 40 ms' }).click();
  await lab.getByRole('button', { name: 'Forward 40 ms' }).click();
  await lab.getByRole('button', { name: 'Play', exact: false }).click();
  await expect(lab.getByText('message on its way')).toBeVisible();
  await set('Extra wall delay', 400);
  await expect(lab.getByText('nothing sent yet')).toBeVisible();
  await expect(lab.getByRole('button', { name: /^Pause/ })).toHaveCount(0);
  await reads('Applied at the display, wall time', '620 ms');
  await reads('Timestamp in the message', '5 s of simulation time');

  ({ lab, reads, set } = await openLab(page, course, 'simulation-clocks'));
  await reads('Late by', '0.00 s');
  await set('Work per step', 0.7);
  await reads('Late by', '2.00 s');
  await set('Target pace', 1);
  await expect(lab.getByText('every step on time')).toBeVisible();

  ({ reads, set } = await openLab(page, course, 'step-and-event-execution'));
  await reads('Crossings found in one look', 'more than one, at 5 s');
  await set('Step between looks', 3);
  await reads('Longest wait', '3.90 s');

  ({ reads, set } = await openLab(page, course, 'conservative-synchronization'));
  for (const [lookahead, safe] of [[2, '10 s'], [3, '10 s'], [4, '10 s, 12 s'], [5, '10 s, 12 s, 13 s']]) {
    await set('Sender lookahead', lookahead);
    await reads('Safe to process', safe);
  }

  ({ reads, set } = await openLab(page, course, 'optimistic-synchronization'));
  for (const [late, replay] of [[12, '12 s, 13 s'], [13, '13 s'], [14, 'None']]) {
    await set('Late input timestamp', late);
    await reads('Local events to replay', replay);
  }

  ({ reads, set } = await openLab(page, course, 'interactive-state-exchange'));
  await reads('Reports in 8 s', '5');
  await set('Error threshold', 0);
  await reads('Reports in 8 s', '9');

  ({ reads, set, tick } = await openLab(page, course, 'latency-and-dead-reckoning'));
  await set('Render time', 550);
  await tick('Burst loss: samples at 200, 300 and 400 ms');
  await reads('Age of the sample', '450 ms');
  await reads('Held position', '0.31 m, out by 1.64 m');
  await reads('Projected position', '1.75 m, out by 0.20 m');

  ({ reads, set, choose } = await openLab(page, course, 'hla-federation-lifecycle'));
  await reads('Order in the recorder', '3 s, 5 s, 4 s, 6 s');
  await set('Extra delay for the 4 s message', 300);
  await reads('Order in the recorder', '3 s, 5 s, 6 s, 4 s');
  await choose('Time-stamp order');
  await reads('Order in the recorder', '3 s, 4 s, 5 s, 6 s');

  ({ lab, reads, tick } = await openLab(page, course, 'helics-time-grants'));
  await expect(lab.getByRole('button', { name: 'Next message' })).toBeVisible();
  await reads('Feeder first knows about 9 kW at', '4 s');
  await tick('Feeder refuses early grants');
  await reads('Feeder first knows about 9 kW at', '8 s');

  ({ reads, set, choose } = await openLab(page, course, 'coupling-and-model-interfaces'));
  await reads('Sweeps used', '6');
  await choose('Newest answer');
  await reads('Sweeps used', '3');
  await set('Charger power', 70);
  await reads('Sweeps used', '14');
  await choose('Old answers');
  await reads('Sweeps used', '28');
  await set('Charger power', 80);
  await reads('Voltage', 'no agreed value');

  ({ reads, set } = await openLab(page, course, 'synthetic-co-simulation'));
  await reads('Largest gap error', '0.236 m');
  await set('Communication step', 5);
  await reads('First negative depth', '8 s');
  await reads('Change in total volume', 'none');

  ({ reads, tick } = await openLab(page, course, 'lifecycle-and-replay'));
  await reads('Alarm in the replay', 'not in 12 steps');
  await tick('Recorded starting level');
  await reads('Alarm in the replay', 'step 11');
  await tick('Recorded request order', false);
  await reads('Alarm in the replay', 'step 7');

  ({ reads, set, choose } = await openLab(page, course, 'scaling-and-credibility'));
  await reads('Best of these sizes', '4 computers, 2.56 times');
  await choose('Two neighbours');
  await reads('Best of these sizes', '16 computers, 6.40 times');
});

test('every equation symbol has a meaning', async ({ page }) => {
  test.slow();
  await expectEquationsExplained(page, course);
});
