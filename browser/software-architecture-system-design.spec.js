import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { labMetric, openLab } from './fixtures/picture-checks.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('software-architecture-system-design');

checkCoursePictures(course);

const press = async (lab, name, count) => { for (let step = 0; step < count; step += 1) await lab.getByRole('button', { name }).click(); };
const slide = (lab, name, value) => lab.getByRole('slider', { name }).fill(String(value));
const select = (lab, name, value) => lab.getByRole('combobox', { name }).selectOption(value);
const pick = (lab, name) => lab.getByRole('radio', { name, exact: true }).click();

test('boundary and message labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'modules-and-dependencies');
  await expect(labMetric(lab, 'To edit')).toHaveText('Web form, Kiosk, Reminders');
  await pick(lab, 'One owner');
  await expect(labMetric(lab, 'To edit')).toHaveText('Availability');
  await select(lab, 'Requested change', 'answer');
  await expect(labMetric(lab, 'To edit')).toHaveText('Web form, Kiosk, Reminders, Availability');
  await select(lab, 'Requested change', 'table');
  await pick(lab, 'Owner, open table');
  await expect(labMetric(lab, 'To edit')).toHaveText('Reporting, Availability');

  lab = await openLab(page, course, 'software-contracts');
  await press(lab, 'Next step', 3);
  await expect(labMetric(lab, 'Reader was told')).toHaveText('R401');
  await expect(labMetric(lab, 'Bookings stored')).toHaveText('1');
  await pick(lab, 'New key');
  await expect(labMetric(lab, 'Reader was told')).toHaveText('taken');
  await pick(lab, 'Any free room');
  await expect(labMetric(lab, 'Bookings stored')).toHaveText('2');

  lab = await openLab(page, course, 'state-and-invariants');
  await press(lab, 'Next step', 2);
  await expect(labMetric(lab, 'Active bookings')).toHaveText('2');
  await slide(lab, 'Reader B is later by', 40);
  await expect(labMetric(lab, 'Active bookings')).toHaveText('1');
  await pick(lab, 'One claim per slot');
  await slide(lab, 'Reader B is later by', 20);
  await expect(labMetric(lab, 'Active bookings')).toHaveText('1');

  lab = await openLab(page, course, 'events-and-delivery');
  await press(lab, 'Next message', 1);
  await expect(labMetric(lab, 'View of R401')).toHaveText('v2, Cancelled');
  await pick(lab, 'Applies everything');
  await select(lab, 'Delivery sequence', 'reversed');
  await press(lab, 'Next message', 2);
  await expect(labMetric(lab, 'View of R401')).toHaveText('v1, Booked');
});

test('load, evidence and change labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'capacity-and-bottlenecks');
  await expect(labMetric(lab, 'Backlog after 60 s')).toHaveText('1,800 requests');
  await slide(lab, 'App replicas', 3);
  await expect(labMetric(lab, 'Bottleneck')).toHaveText('Booking store');
  await slide(lab, 'Arrival rate', 100);
  await slide(lab, 'App replicas', 5);
  await expect(labMetric(lab, 'Backlog after 60 s')).toHaveText('600 requests');

  lab = await openLab(page, course, 'observability');
  await expect(labMetric(lab, 'Confirmed in time')).toHaveText('87 of 96');
  await lab.getByRole('checkbox', { name: 'Count bookings with no reply' }).check();
  await expect(labMetric(lab, 'Timely rate')).toHaveText('87.0%');
  await select(lab, 'What happened', 'reminders');
  await expect(labMetric(lab, 'Timely rate')).toHaveText('100.0%');

  lab = await openLab(page, course, 'defensive-architecture');
  await pick(lab, 'Importer');
  await expect(lab.getByText('Wrongly cancelled', { exact: true })).toBeVisible();
  await pick(lab, 'Bookings, from the message');
  await expect(lab.getByText('Wrongly cancelled', { exact: true })).toBeVisible();
  await pick(lab, 'Bookings, from its record');
  await expect(lab.getByText('Rightly refused', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'evaluating-tradeoffs');
  await slide(lab, 'Isolation weight', 60);
  await expect(labMetric(lab, 'Decision at these settings')).toHaveText('Tie');
  await slide(lab, 'Connection ceiling', 39);
  await expect(labMetric(lab, 'Decision at these settings')).toHaveText('Joint release');
  await slide(lab, 'Connection ceiling', 31);
  await expect(labMetric(lab, 'Decision at these settings')).toHaveText('No eligible design');

  lab = await openLab(page, course, 'incremental-modernisation');
  await expect(labMetric(lab, 'Minutes with two writers')).toHaveText('4');
  await slide(lab, 'Old writer stops after', 10);
  await slide(lab, 'New writer opens after', 10);
  await expect(labMetric(lab, 'Minutes with two writers')).toHaveText('0');
  await lab.getByRole('radio', { name: 'Go back', exact: true }).click();
  await expect(labMetric(lab, 'Accepted but missing')).toHaveText('8');
  await lab.getByRole('radio', { name: 'Copy, then go back' }).click();
  await expect(labMetric(lab, 'Accepted but missing')).toHaveText('0');
});
