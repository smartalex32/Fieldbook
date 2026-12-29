import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { labMetric, openLab } from './fixtures/picture-checks.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('messaging-protocols-event-driven-architecture');

checkCoursePictures(course);

const press = async (lab, name, count) => { for (let step = 0; step < count; step += 1) await lab.getByRole('button', { name }).click(); };
const slide = (lab, name, value) => lab.getByRole('slider', { name }).fill(String(value));
const choose = (lab, name, value) => lab.getByRole('combobox', { name }).selectOption(value);

test('routing and delivery labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'queues-and-topics');
  await press(lab, 'Publish a reading', 2);
  await expect(labMetric(lab, 'Archive received')).toHaveText('3 of 3');
  await lab.getByRole('checkbox', { name: 'Put the archive on the alert queue' }).check();
  await expect(labMetric(lab, 'Archive received')).toHaveText('3 of 3');
  await press(lab, 'Publish a reading', 2);
  await expect(labMetric(lab, 'Archive received')).toHaveText('4 of 5');

  lab = await openLab(page, course, 'topic-routing');
  await expect(labMetric(lab, 'Copies delivered')).toHaveText('2');
  await choose(lab, 'Published message', 'heartbeat');
  await expect(labMetric(lab, 'Copies delivered')).toHaveText('1');

  lab = await openLab(page, course, 'retries-and-duplicates');
  await press(lab, 'Next step', 16);
  await expect(labMetric(lab, 'Repeated alerts')).toHaveText('1');
  await choose(lab, 'Delivery contract', 'dedup');
  for (let step = 0; step < 40 && !await lab.getByText('its key was already in the inbox').count(); step += 1) await press(lab, 'Next step', 1);
  await expect(labMetric(lab, 'Repeated alerts')).toHaveText('0');
  await expect(labMetric(lab, 'Times the program received a message')).toHaveText('5');

  lab = await openLab(page, course, 'dead-letters-and-expiry');
  await press(lab, 'Next turn', 7);
  await expect(labMetric(lab, 'Valid readings saved')).toHaveText('2 of 5');
  await slide(lab, 'Attempts before giving up', 3);
  for (let turn = 0; turn < 12 && await labMetric(lab, 'Valid readings saved').textContent() !== '5 of 5'; turn += 1) await press(lab, 'Next turn', 1);
  await expect(labMetric(lab, 'Dead letters')).toHaveText('1');

  lab = await openLab(page, course, 'ordering-scopes');
  await press(lab, 'Next arrival', 1);
  await expect(labMetric(lab, 'On the display now')).toHaveText('42');
  await lab.getByRole('radio', { name: 'Wait for the gap' }).click();
  await press(lab, 'Next arrival', 2);
  await expect(labMetric(lab, 'Held back')).toHaveText('43');
  await press(lab, 'Next arrival', 1);
  await expect(labMetric(lab, 'Shown in turn')).toHaveText('41, 42, 43');

  lab = await openLab(page, course, 'partitions-and-groups');
  await slide(lab, 'Workers in the group', 8);
  await expect(labMetric(lab, 'Workers with a partition')).toHaveText('6');
  await lab.getByRole('radio', { name: 'Take turns' }).click();
  await expect(labMetric(lab, 'Stations kept together')).toHaveText('0 of 6');
});

test('flow and protocol labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'retention-and-replay');
  await expect(labMetric(lab, 'Records read again')).toHaveText('300');
  await slide(lab, 'Records kept in the log', 200);
  await expect(labMetric(lab, 'Bad records deleted')).toHaveText('100');

  lab = await openLab(page, course, 'backpressure');
  await expect(labMetric(lab, 'Lost so far')).toHaveText('120');
  await lab.getByRole('radio', { name: 'Slow the sender' }).click();
  await expect(labMetric(lab, 'Held back so far')).toHaveText('120');

  lab = await openLab(page, course, 'batching-and-fan-out');
  await slide(lab, 'Readings in a full batch', 10);
  await expect(labMetric(lab, 'Bytes per reading')).toHaveText('204.0');
  await expect(labMetric(lab, 'Oldest reading waits')).toHaveText('75 ms');

  lab = await openLab(page, course, 'disconnection-and-recovery');
  await expect(labMetric(lab, 'Time to drain')).toHaveText('85.5 min');
  await slide(lab, 'Disk holds', 4);
  await expect(labMetric(lab, 'Lost')).toHaveText('864,000');
  await slide(lab, 'Link after the outage', 150);
  await expect(labMetric(lab, 'Lost')).toHaveText('4,833,000');
  await expect(lab.locator('svg[role="img"]')).toHaveAttribute('aria-label', /4,833,000 are lost in total/);

  lab = await openLab(page, course, 'coap');
  await press(lab, 'Next step', 2);
  await expect(lab.getByText('The sonde heard copy 4')).toBeVisible();
  await slide(lab, 'Sonde wakes after', 40);
  await press(lab, 'Next step', 5);
  await expect(lab.getByText('Gave up', { exact: true })).toBeVisible();
  await slide(lab, 'First wait', 3);
  await press(lab, 'Next step', 5);
  await expect(lab.getByText('The sonde heard copy 5')).toBeVisible();

  lab = await openLab(page, course, 'websockets-and-sse');
  await expect(labMetric(lab, 'Missing from the log')).toHaveText('0');
  await slide(lab, 'Browser away', 41);
  await expect(labMetric(lab, 'Missing from the log')).toHaveText('1');

  lab = await openLab(page, course, 'protocol-selection');
  await choose(lab, 'Hop', 'vessel');
  await expect(labMetric(lab, 'Candidates left')).toHaveText('1');
  await choose(lab, 'Hop', 'dashboard');
  await choose(lab, 'Also require', 'replay');
  await expect(labMetric(lab, 'Candidates left')).toHaveText('2');
});

test('contract and state labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'schema-evolution');
  await expect(labMetric(lab, 'New message, old reader')).toHaveText('fails');
  await choose(lab, 'Change', 'rename');
  await lab.getByRole('radio', { name: 'Protobuf' }).click();
  await expect(labMetric(lab, 'New message, old reader')).toHaveText('works');

  lab = await openLab(page, course, 'outbox-and-inbox');
  const toEnd = async () => { for (let step = 0; step < 12; step += 1) { const before = await lab.locator('.lab-playback-readout').textContent(); await press(lab, 'Next step', 1); if (Number.parseInt(await lab.locator('.lab-playback-readout').textContent(), 10) < Number.parseInt(before, 10)) return; } };
  await expect(labMetric(lab, 'Consumer acted')).toHaveText('0');
  const acted = async () => { let most = 0; await toEnd(); for (let step = 0; step < 12; step += 1) { most = Math.max(most, Number(await labMetric(lab, 'Consumer acted').textContent())); await press(lab, 'Next step', 1); } return most; };
  await lab.getByRole('radio', { name: 'Outbox', exact: true }).click();
  await lab.getByRole('radio', { name: 'After publishing' }).click();
  expect(await acted()).toBe(2);
  await lab.getByRole('radio', { name: 'Outbox + inbox' }).click();
  expect(await acted()).toBe(1);

  lab = await openLab(page, course, 'event-sourcing-and-cqrs');
  await slide(lab, 'Events stored', 12);
  await expect(labMetric(lab, 'Events read to load the state')).toHaveText('2');
  await lab.getByRole('checkbox', { name: 'Use the snapshot at version 10' }).uncheck();
  await expect(labMetric(lab, 'Events read to load the state')).toHaveText('12');
  await slide(lab, 'Events the view has not read', 2);
  await expect(labMetric(lab, 'Value on the page')).toHaveText('+0.02 m');

  lab = await openLab(page, course, 'stream-processing');
  await expect(labMetric(lab, 'Latest result')).toHaveText('1.5 m');
  await press(lab, 'Next arrival', 1);
  await expect(labMetric(lab, 'Latest result')).toHaveText('1.6 m');
  await slide(lab, 'Watermark trails by', 3);
  await expect(labMetric(lab, 'Latest result')).toHaveText('none yet');
  await press(lab, 'Next arrival', 1);
  await expect(labMetric(lab, 'Latest result')).toHaveText('1.6 m');
});
