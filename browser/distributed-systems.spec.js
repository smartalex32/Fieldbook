import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { labMetric, openLab } from './fixtures/picture-checks.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('distributed-systems');

checkCoursePictures(course);

const steps = async (lab, name, count) => { for (let step = 0; step < count; step += 1) await lab.getByRole('button', { name }).click(); };

test('message and clock labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'distributed-state');
  await lab.getByRole('button', { name: 'Handler B takes a step' }).click();
  await lab.getByRole('button', { name: 'Handler A takes a step' }).click();
  await lab.getByRole('button', { name: 'Handler B takes a step' }).click();
  await expect(labMetric(lab, 'Holds in the list')).toHaveText('2');
  await lab.getByRole('radio', { name: 'One atomic step' }).click();
  await lab.getByRole('button', { name: 'Handler B takes a step' }).click();
  await lab.getByRole('button', { name: 'Handler A takes a step' }).click();
  await expect(labMetric(lab, 'Holds in the list')).toHaveText('1');

  lab = await openLab(page, course, 'latency-and-throughput');
  await lab.getByRole('slider', { name: 'Calls in one join' }).fill('5');
  await expect(labMetric(lab, 'The whole join is fast')).toHaveText('95.1%');
  await lab.getByRole('radio', { name: 'One shared stall' }).click();
  await expect(labMetric(lab, 'The whole join is fast')).toHaveText(/^99/);

  lab = await openLab(page, course, 'delivery-and-idempotency');
  const toEnd = async () => { for (let step = 0; step < 12 && (await lab.getByText('Step on to see').count()); step += 1) await lab.getByRole('button', { name: 'Next step' }).click(); };
  await toEnd();
  await expect(labMetric(lab, 'Holds saved so far')).toHaveText('2');
  await lab.getByRole('combobox', { name: 'What a worker does' }).selectOption('known');
  await toEnd();
  await expect(labMetric(lab, 'Holds saved so far')).toHaveText('1');
  await lab.getByRole('combobox', { name: 'What a worker does' }).selectOption('ack');
  await toEnd();
  await expect(labMetric(lab, 'Holds saved so far')).toHaveText('0');

  lab = await openLab(page, course, 'physical-clocks');
  await expect(labMetric(lab, 'Order')).toHaveText('not known');
  await lab.getByRole('slider', { name: 'B’s reading' }).fill('110');
  await expect(labMetric(lab, 'Order')).toHaveText('A first');

  lab = await openLab(page, course, 'logical-clocks');
  await steps(lab, 'Next event', 1);
  await expect(labMetric(lab, 'Against A’s send')).toHaveText('concurrent');
  await lab.getByRole('slider', { name: 'C’s wall-clock offset' }).fill('-50');
  await expect(labMetric(lab, 'Calendar time')).toHaveText('−25 ms');
  await expect(labMetric(lab, 'Lamport counter')).toHaveText('1');
});

test('replica and ownership labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'replication-and-sharding');
  await expect(labMetric(lab, 'Shared in the worst case')).toHaveText('1');
  await lab.getByRole('slider', { name: 'Replicas that answer the read' }).fill('1');
  await expect(labMetric(lab, 'Shared in the worst case')).toHaveText('0');

  lab = await openLab(page, course, 'consistency-contracts');
  await expect(lab.getByText('Not allowed', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Read starts at' }).fill('22');
  await expect(lab.getByText('Allowed', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'partitions-and-pacelc');
  await lab.getByRole('combobox', { name: 'Replica links' }).selectOption('partition');
  await steps(lab, 'Next step', 3);
  await expect(labMetric(lab, 'Read at C')).toHaveText('version 0');
  await lab.getByRole('checkbox', { name: 'Require two replicas for reads' }).check();
  await steps(lab, 'Next step', 3);
  await expect(labMetric(lab, 'Read at C')).toHaveText('no answer');

  lab = await openLab(page, course, 'consensus');
  await expect(lab.getByText('One side can decide', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Voters stopped' }).fill('1');
  await expect(lab.getByText('No side can decide', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'coordination-and-fencing');
  await expect(labMetric(lab, 'A’s write is')).toHaveText('refused');
  await lab.getByRole('checkbox', { name: 'Store checks the token' }).uncheck();
  await expect(labMetric(lab, 'Store ends with')).toHaveText('A’s old work');
});

test('workflow and load labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'atomic-commit');
  await steps(lab, 'Next step', 3);
  await expect(labMetric(lab, 'West')).toHaveText('saved');
  await lab.getByRole('combobox', { name: 'West' }).selectOption('gives up');
  await steps(lab, 'Next step', 5);
  await expect(lab.getByText('Branches disagree', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'sagas-and-compensation');
  await steps(lab, 'Next step', 4);
  await expect(labMetric(lab, 'Seat')).toHaveText('released');
  await expect(labMetric(lab, 'Calls sent')).toHaveText('3');

  lab = await openLab(page, course, 'deadlines-and-retries');
  await expect(labMetric(lab, 'Calls at the database')).toHaveText('27');
  await lab.getByRole('slider', { name: 'Attempts allowed' }).fill('4');
  await expect(labMetric(lab, 'Calls at the database')).toHaveText('64');
  await lab.getByRole('radio', { name: 'Only the last caller' }).click();
  await expect(labMetric(lab, 'Calls at the database')).toHaveText('4');

  lab = await openLab(page, course, 'backpressure-and-capacity');
  await steps(lab, 'Next second', 5);
  await expect(labMetric(lab, 'Rejected so far')).toHaveText('90');
  await lab.getByRole('checkbox', { name: 'Apply backpressure' }).check();
  await expect(labMetric(lab, 'Rejected so far')).toHaveText('0');
  await expect(labMetric(lab, 'Deferred so far')).toHaveText('120');
});
