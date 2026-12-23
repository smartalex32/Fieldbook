import { expect, test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });

checkCourseExperience('emb', { checkConsole: true });

const coursePath = '/#course/emb/';
const labAt = (page, title) => page.getByRole('region', { name: title, exact: true });

test('the pin lab shows a floating input and a finer converter, and restores both on reset', async ({ page }) => {
  await page.goto(coursePath + 'emb-gpio-adc-dac');
  const lab = labAt(page, 'Give a pin a level and a voltage a number');
  const circuit = lab.getByRole('img', { name: /pin/i }).first();
  await expect(circuit).toHaveAccessibleName(/The pin reads 1/);
  await lab.getByRole('checkbox', { name: 'Press the switch' }).press('Space');
  await expect(circuit).toHaveAccessibleName(/The pin reads 0. 0.33 milliamps/);
  await lab.getByRole('checkbox', { name: 'Press the switch' }).press('Space');
  await lab.getByRole('checkbox', { name: 'Fit the pull-up resistor' }).press('Space');
  await expect(circuit).toHaveAccessibleName(/may read 0 or 1/);
  await lab.getByRole('slider', { name: 'Converter bits' }).press('End');
  await expect(lab.getByText('2047', { exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(circuit).toHaveAccessibleName(/The pin reads 1/);
  await expect(lab.getByText('471 mV', { exact: true })).toBeVisible();
});

test('the interrupt lab contrasts captured edges and missed polled pulses', async ({ page }) => {
  await page.goto(coursePath + 'emb-interrupts-polling-latency');
  const lab = labAt(page, 'Catch two short pulses');
  await expect(lab.getByText('12 cycles (0.25 µs)')).toHaveCount(2);
  const priority = lab.getByRole('slider', { name: 'Priority of request 2' });
  await priority.press('ArrowRight');
  await priority.press('ArrowRight');
  await expect(lab.getByText('32 cycles (0.67 µs)')).toBeVisible();
  await lab.getByRole('radio', { name: 'Polling' }).click();
  await expect(lab.getByRole('img', { name: 'Pulse 1 is missed. Pulse 2 is missed.' })).toBeVisible();
  await expect(priority).toHaveCount(0);
});

test('a negative I²C address acknowledgement stops before the payload', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(coursePath + 'emb-buses-uart-spi-i2c');
  const lab = labAt(page, 'Read a byte from the wire');
  await lab.getByRole('radio', { name: 'I²C' }).click();
  await lab.getByRole('combobox', { name: 'Receiver response' }).selectOption('address-nack');
  await expect(lab.getByRole('status', { name: 'Decoded frame' })).toContainText('No data sent');
  await expect(lab.getByRole('img', { name: /9 of 9 bits read.*NACK/ })).toBeVisible();
  await lab.getByText('Read every bit as a table').press('Enter');
  await expect(lab.getByRole('table').getByRole('row')).toHaveCount(10);
  await expect(lab.getByRole('row', { name: /^NACK 1/ })).toBeVisible();
});

test('stepping the scheduler exposes the RM miss and EDF alternative', async ({ page }) => {
  await page.goto(coursePath + 'emb-scheduling-rm-edf');
  const lab = labAt(page, 'Schedule tasks with RM and EDF');
  const status = lab.getByRole('status', { name: 'Schedule results' });
  await lab.getByRole('button', { name: 'Reset playback' }).press('Enter');
  const step = lab.getByRole('button', { name: 'Next ms' });
  for (let i = 0; i < 6; i++) await step.press('Enter');
  await expect(status).not.toContainText('Task B at 7 ms');
  await step.press('Enter');
  await expect(status).toContainText('Task B at 7 ms');
  await lab.getByRole('radio', { name: 'EDF: earliest deadline' }).click();
  await expect(status.getByText('First miss in the picture').locator('..')).toContainText('None');
  // Response-time analysis is taught one lesson later.
  await expect(lab.getByText('Read the rounds for every task')).toHaveCount(0);
  await page.goto(coursePath + 'emb-wcet-schedulability');
  await lab.getByText('Read the rounds for every task').press('Enter');
  await expect(lab.getByRole('row', { name: /^C 2 → 5 → 6/ })).toBeVisible();
});

test('the watchdog lab hides a dead valve check until the supervisor decides', async ({ page }) => {
  await page.goto(coursePath + 'emb-watchdogs-fault-safety');
  const lab = labAt(page, 'Catch a program that stops making progress');
  await lab.getByRole('radio', { name: 'Valve check stops' }).click();
  await expect(lab.getByText('Fault not noticed')).toBeVisible();
  await lab.getByRole('radio', { name: 'Supervisor' }).click();
  await expect(lab.getByText('Reset at 120 ms')).toBeVisible();
  await lab.getByRole('radio', { name: 'Runaway loop' }).click();
  await expect(lab.getByText('Reset at 20 ms')).toBeVisible();
});

test('a watchdog reset caused only by a wrong period is not shown as a success', async ({ page }) => {
  await page.goto(coursePath + 'emb-watchdogs-fault-safety');
  const lab = labAt(page, 'Catch a program that stops making progress');
  await lab.getByRole('radio', { name: 'Valve check stops' }).click();
  await lab.getByRole('slider', { name: 'Refresh every' }).press('End');
  await expect(lab.getByText('only because the period is wrong')).toBeVisible();
  await expect(lab.locator('[data-tone="danger"]').filter({ hasText: 'Reset at 120 ms' })).toBeVisible();
});

test('the DMA lab marks samples replaced after the DMA has moved on', async ({ page }) => {
  await page.goto(coursePath + 'emb-dma-zero-copy');
  const lab = labAt(page, 'Read one half while the other fills');
  await expect(lab.getByRole('img', { name: /has been overwritten/ })).toHaveCount(0);
  await lab.getByRole('slider', { name: 'CPU start delay' }).press('End');
  await lab.getByRole('radio', { name: '128' }).click();
  await lab.getByRole('button', { name: 'Reset playback' }).click();
  for (let i = 0; i < 10; i++) await lab.getByRole('button', { name: 'Next 0.4 ms' }).click();
  await expect(lab.getByRole('img', { name: /filling half B. The CPU is using half A. Part of what it is using has been overwritten/ })).toBeVisible();
});

test('simultaneous requests are not described as one cutting into the other', async ({ page }) => {
  await page.goto(coursePath + 'emb-interrupts-polling-latency');
  const lab = labAt(page, 'Catch two short pulses');
  await expect(lab.getByText('so it cuts into handler 1')).toBeVisible();
  await lab.getByRole('slider', { name: 'Second pulse starts at' }).press('Home');
  await expect(lab.getByText('before handler 1 has started, so it runs first')).toBeVisible();
});

test('the capstone opens with the submission and review criteria', async ({ page }) => {
  await page.goto(coursePath + 'assessment/autonomous-solar-hydrology-node');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Autonomous solar hydrology node firmware' })).toBeVisible();
  await expect(main.getByText(/synthetic Cascade Basin river-stage node/)).toBeVisible();
  await expect(main.getByText(/Compute baseline RM responses 2, 3 and 18 ms/)).toBeVisible();
});
