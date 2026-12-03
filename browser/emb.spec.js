import { expect, test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });

checkCourseExperience('emb', { checkConsole: true });

const coursePath = '/#course/emb/';
const labAt = (page, title) => page.getByRole('region', { name: title, exact: true });

test('the GPIO workbench exposes the midpoint code and restores pin state on reset', async ({ page }) => {
  await page.goto(coursePath + 'emb-gpio-adc-dac');
  const lab = labAt(page, 'Virtual GPIO, ADC & PWM Workbench');
  const mode = lab.getByRole('checkbox', { name: /MODER/ });
  const latch = lab.getByRole('checkbox', { name: /ODR/ });
  await expect(lab.getByText('2047', { exact: true })).toBeVisible();
  await latch.press('Space');
  await expect(lab.getByText('Off ○')).toBeVisible();
  await mode.press('Space');
  await expect(lab.getByText('On ●')).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(latch).not.toBeChecked();
  await expect(mode).not.toBeChecked();
  await expect(lab.getByText('50.0%', { exact: true })).toBeVisible();
});

test('the interrupt lab contrasts captured edges and missed polled pulses', async ({ page }) => {
  await page.goto(coursePath + 'emb-interrupts-polling-latency');
  const lab = labAt(page, 'Interrupt Latency & ISR Preemption Sim');
  await lab.getByRole('button', { name: 'Trigger external IRQs' }).press('Enter');
  const status = lab.getByRole('status');
  await expect(status.getByText('12 cycles (0.250 µs)')).toHaveCount(2);
  await lab.getByText('Read CPU intervals').press('Enter');
  await expect(lab.getByRole('row', { name: 'Entry 2 40 52' })).toBeVisible();
  await lab.getByRole('combobox', { name: 'Detection mode' }).selectOption('polling');
  await expect(status.getByText('Missed pulse')).toHaveCount(2);
});

test('a negative I²C address acknowledgement stops before the payload', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(coursePath + 'emb-buses-uart-spi-i2c');
  const lab = labAt(page, 'Serial Bus Timing & Protocol Decoder');
  await lab.getByRole('combobox', { name: 'Protocol' }).selectOption('I²C');
  await lab.getByRole('combobox', { name: 'Receiver response' }).selectOption('address-nack');
  await expect(lab.getByRole('status', { name: 'Decoded frame' })).toContainText('No data sent');
  const trace = lab.getByRole('figure', { name: 'Scrollable timing diagram' });
  await trace.press('ArrowRight');
  await expect.poll(() => trace.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  await lab.getByText('Read decoder table').press('Enter');
  await expect(lab.getByRole('table').getByRole('row')).toHaveCount(10);
  await expect(lab.getByRole('row', { name: /^NACK 1/ })).toBeVisible();
});

test('stepping the scheduler exposes the RM miss and EDF alternative', async ({ page }) => {
  await page.goto(coursePath + 'emb-scheduling-rm-edf');
  const lab = labAt(page, 'RM & EDF Real-Time Scheduler Lab');
  const status = lab.getByRole('status', { name: 'Schedule results' });
  await lab.getByRole('button', { name: 'Go to start' }).press('Enter');
  const step = lab.getByRole('button', { name: 'Step 1 ms' });
  for (let i = 0; i < 7; i++) await step.press('Enter');
  await expect(status).toContainText('Task B at 7 ms');
  await lab.getByRole('combobox', { name: 'Scheduling policy' }).selectOption('EDF');
  await expect(status.getByText('First miss in visible trace').locator('..')).toContainText('None');
  await expect(lab.getByRole('row', { name: /^B 4 → 6 → 8/ })).toBeVisible();
});

test('the capstone opens with the submission and review criteria', async ({ page }) => {
  await page.goto(coursePath + 'assessment/autonomous-solar-hydrology-node');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Autonomous solar hydrology node firmware' })).toBeVisible();
  await expect(main.getByText(/synthetic Cascade Basin river-stage node/)).toBeVisible();
  await expect(main.getByText(/Compute baseline RM responses 2, 3 and 18 ms/)).toBeVisible();
});
