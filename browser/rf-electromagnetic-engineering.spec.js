import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { labMetric, openLab } from './fixtures/picture-checks.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('rf-electromagnetic-engineering');

checkCoursePictures(course);

test('field and boundary labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'maxwell-laws');
  await expect(labMetric(lab, 'While the flux rises')).toHaveText('−20.0 mV');
  await lab.getByRole('slider', { name: 'Rise time' }).fill('0.5');
  await expect(labMetric(lab, 'While the flux rises')).toHaveText('−40.0 mV');

  lab = await openLab(page, course, 'waves-and-phase');
  await expect(lab.getByText('B is 0.67 ns later', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Relative permittivity (ratio)' }).fill('4');
  await expect(lab.getByText('B is 1.33 ns later', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'polarisation');
  await lab.getByRole('slider', { name: 'Antenna angle' }).fill('60');
  await expect(labMetric(lab, 'Power taken in')).toHaveText('25.0%');
  await lab.getByRole('slider', { name: 'Antenna angle' }).fill('90');
  await expect(labMetric(lab, 'Below the best')).toHaveText('nothing received');
  await lab.getByRole('radio', { name: 'Circular' }).click();
  await expect(labMetric(lab, 'Power taken in')).toHaveText('50.0%');

  lab = await openLab(page, course, 'reflection-and-refraction');
  await lab.getByRole('slider', { name: 'Arrival angle' }).fill('63');
  await expect(labMetric(lab, 'Returned, TM')).toHaveText('0.0%');
  await lab.getByRole('radio', { name: 'From material into air' }).click();
  await lab.getByRole('slider', { name: 'Arrival angle' }).fill('31');
  await expect(lab.getByText('nothing passes on', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'diffraction');
  await expect(labMetric(lab, 'Verdict')).toHaveText('enters the zone');
  await lab.getByRole('slider', { name: 'Distance from the transmitter' }).fill('200');
  await expect(labMetric(lab, 'Zone radius at the roof')).toHaveText('4.47 m');
  await lab.getByRole('slider', { name: 'Distance from the transmitter' }).fill('500');
  await lab.getByRole('slider', { name: 'Frequency' }).fill('3.1');
  await expect(labMetric(lab, 'Verdict')).toHaveText('stays outside the zone');
});

test('line and link labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'transmission-lines');
  await expect(labMetric(lab, 'Echo height')).toHaveText('no echo');
  await lab.getByRole('slider', { name: 'Load resistance' }).fill('100');
  await expect(labMetric(lab, 'Echo height')).toHaveText('0.33 V');
  await expect(labMetric(lab, 'Echo arrives after')).toHaveText('20.0 ns');

  lab = await openLab(page, course, 'impedance-matching');
  await expect(labMetric(lab, 'Returned power')).toHaveText('under 0.1%');
  await lab.getByRole('slider', { name: 'Frequency' }).fill('1000');
  await expect(labMetric(lab, 'Input impedance')).toHaveText('100.0 + j0.0 Ω');
  await lab.getByRole('slider', { name: 'Frequency' }).fill('1500');
  await expect(labMetric(lab, 'Returned power')).toHaveText('under 0.1%');
  await lab.getByRole('slider', { name: 'Frequency' }).fill('500');
  await lab.getByRole('slider', { name: 'Section impedance' }).fill('50');
  await expect(lab.getByText('nothing from the front', { exact: true })).toBeVisible();
  await expect(labMetric(lab, 'Input impedance')).toHaveText('25.0 + j0.0 Ω');

  lab = await openLab(page, course, 'propagation-paths');
  await lab.getByRole('slider', { name: 'Extra path length' }).fill('6.25');
  await expect(labMetric(lab, 'Sum of the arrows')).toHaveText('0.30');

  lab = await openLab(page, course, 'receivers-and-noise');
  await expect(labMetric(lab, 'Noise figure')).toHaveText('1.38 dB');
  await lab.getByRole('checkbox', { name: 'Cable comes first' }).check();
  await expect(labMetric(lab, 'Noise figure')).toHaveText('4.18 dB');
});
