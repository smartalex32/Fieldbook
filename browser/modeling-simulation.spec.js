import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';
import { expectEquationsExplained, openLab } from './fixtures/lab-readings.js';

const course = catalog.coursesById.get('modeling-simulation');

checkCoursePictures(course);

test('labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, tick, choose } = await openLab(page, course, 'conceptual-models');
  await set('Clock', 0);
  await expect(lab.getByText('3 in line')).toHaveCount(2);
  await set('Clock', 60);
  await expect(lab.getByText('0 in line')).toHaveCount(1);
  await expect(lab.getByText('2 in line')).toHaveCount(1);
  await set('Bay B comes free at', 5);
  await expect(lab.getByText('0 in line')).toHaveCount(2);

  ({ lab, reads, set, choose } = await openLab(page, course, 'discrete-events'));
  await expect(lab.getByText('Depot at 80 s')).toBeVisible();
  await reads('Vehicle 2 waits', '50 s');
  await set('Event', 6);
  await expect(lab.getByText('Depot at 195 s')).toBeVisible();
  await choose('Two bays');
  await reads('Vehicle 2 waits', '0 s');
  await reads('Vehicle 3 waits', '0 s');
  await expect(lab.getByText('longest wait 0 s')).toBeVisible();

  ({ reads, set } = await openLab(page, course, 'continuous-time'));
  await set('Inflow', 0.5);
  await reads('Settles at', '50 m³');

  ({ lab, reads, set } = await openLab(page, course, 'step-size'));
  for (const [index, error] of [[2, '7.284 m³'], [3, '3.522 m³'], [4, '1.727 m³'], [5, '0.855 m³']]) {
    await set('Number of equal steps', index);
    await reads('Endpoint error', error);
  }
  await set('Number of equal steps', 0);
  await reads('Euler at 200 s', '−100.000 m³');
  await expect(lab.getByText('below empty')).toBeVisible();

  ({ reads, set, choose } = await openLab(page, course, 'stochastic-inputs'));
  await reads('Longest wait', '80 s');
  await choose('Two bays');
  await reads('Longest wait', '0 s');
  await choose('One bay');
  for (const [chance, wait] of [[50, '80 s'], [75, '220 s']]) {
    await set('Chance of long service', chance);
    await reads('Longest wait', wait);
  }

  ({ reads, set } = await openLab(page, course, 'replication-and-uncertainty'));
  await reads('Paired reduction', '25.0 pp');
  await reads('Sampling standard error', '7.8 pp');
  await set('Replicated waves', 4);
  await reads('Paired reduction', '32.8 pp');
  await reads('Sampling standard error', '2.9 pp');

  ({ lab, reads, set } = await openLab(page, course, 'sensitivity-and-robustness'));
  await reads('One bay over 60 s', '84/256 (32.8%)');
  await expect(lab.getByText('one bay is enough')).toBeVisible();
  await set('Time between arrivals', 45);
  await reads('One bay over 60 s', '144/256 (56.3%)');
  await expect(lab.getByText('needs two bays')).toBeVisible();
  await set('Chance of long service', 50);
  await reads('One bay over 60 s', '243/256 (94.9%)');

  ({ reads, set, tick } = await openLab(page, course, 'verification-and-validation'));
  await set('Loss coefficient k', 0.014);
  await reads('Worst gap, tuning run', '7.0 m³');
  await reads('Worst gap, fresh run', 'not opened');
  await tick('Open the fresh run');
  await reads('Worst gap, fresh run', '9.2 m³');
  await reads('Both within 8 m³', 'no');
});

test('every equation symbol has a meaning', async ({ page }) => {
  test.slow();
  await expectEquationsExplained(page, course);
});
