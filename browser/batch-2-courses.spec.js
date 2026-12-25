import { expect, test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });

const courseIds = [
  'electro-optical-infrared-engineering',
  'sensor-fusion-state-estimation',
  'software-architecture-system-design',
  'verification-validation-accreditation',
  'rf-electromagnetic-engineering',
];

test('electro-optical-infrared-engineering shifts the blackbody peak with temperature', async ({ page }) => {
  await page.goto('/#course/electro-optical-infrared-engineering/thermal-spectra');
  const lab = page.getByRole('region', { name: 'Compare thermal spectra' });
  await expect(lab.getByText('9.66 µm', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Source temperature (K)' }).press('End');
  await expect(lab.getByText('5.27 µm', { exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(lab.getByText('9.66 µm', { exact: true })).toBeVisible();
});

test('sensor-fusion-state-estimation updates the covariance cross term and contour', async ({ page }) => {
  await page.goto('/#course/sensor-fusion-state-estimation/covariance-and-ellipses');
  const lab = page.getByRole('region', { name: 'Rotate a covariance ellipse' });
  await expect(lab.getByText('1.30 m²', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Sensor heading' }).press('Home');
  await expect(lab.getByText('0.00 m²', { exact: true })).toBeVisible();
  await expect(lab.getByRole('img', { name: /for a 0 degree sensor rotation/ })).toBeVisible();
});

test('software-architecture-system-design compares a blocking and deferred reminder handoff', async ({ page }) => {
  await page.goto('/#course/software-architecture-system-design/reliability-and-resilience');
  const lab = page.getByRole('region', { name: 'Trace a reminder process failure' });
  const reminder = lab.getByRole('combobox', { name: 'Reminder process' });
  await lab.getByRole('combobox', { name: 'Process layout' }).selectOption('separate');
  await reminder.selectOption('failed');
  await expect(lab.getByText('Confirmation unavailable', { exact: true })).toBeVisible();
  await lab.getByRole('combobox', { name: 'Reminder handoff' }).selectOption('deferred');
  await expect(lab.getByText('Durably confirmed', { exact: true })).toBeVisible();
  await expect(lab.getByText('Stored intent waiting', { exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(reminder).toHaveValue('healthy');
});

test('verification-validation-accreditation checks the intended use in its evidence gate', async ({ page }) => {
  await page.goto('/#course/verification-validation-accreditation/accreditation-decision');
  const lab = page.getByRole('region', { name: 'Review the screening recommendation' });
  const use = lab.getByRole('combobox', { name: 'Requested use' });
  await use.selectOption('production');
  await expect(lab.getByText('Production control is outside the bench screening envelope.')).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(use).toHaveValue('bench');
  await expect(lab.getByText('Production control is outside the bench screening envelope.')).toHaveCount(0);
});

test('rf-electromagnetic-engineering plays and pauses the wave and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#course/rf-electromagnetic-engineering/waves-and-phase');
  const lab = page.getByRole('region', { name: 'Follow the phase of a travelling wave' });
  const phase = lab.getByRole('slider', { name: 'Source phase (°)' });
  const play = lab.getByRole('button', { name: 'Play wave' });
  const trace = lab.getByRole('img', { name: /^Electric field along two metres/ }).locator('path[stroke-linecap="round"]');
  await expect(phase).toHaveValue('0');
  const initial = await trace.getAttribute('d');
  await play.press('Enter');
  await expect(trace).not.toHaveAttribute('d', initial);
  await lab.getByRole('button', { name: 'Pause wave' }).press('Enter');
  await expect(play).toBeEnabled();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(play).toBeDisabled();
  await phase.press('End');
  await expect(phase).toHaveValue('360');
});

test('rf-electromagnetic-engineering reports how the first standing-wave peak moves', async ({ page }) => {
  await page.goto('/#course/rf-electromagnetic-engineering/standing-waves');
  const lab = page.getByRole('region', { name: 'Compare standing-wave envelopes' });
  const resistance = lab.getByRole('slider', { name: 'Load resistance (Ω)' });
  await expect(lab.getByText('1.33 V at 0.000 λ', { exact: true })).toBeVisible();
  await resistance.fill('25');
  await expect(lab.getByText('1.33 V at 0.250 λ', { exact: true })).toBeVisible();
  await resistance.fill('50');
  await expect(lab.getByText('No standing wave', { exact: true })).toBeVisible();
});

for (const courseId of courseIds) checkCourseExperience(courseId);
