import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { labMetric, openLab } from './fixtures/picture-checks.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('software-design-patterns');

checkCoursePictures(course);

const slide = (lab, name, value) => lab.getByRole('slider', { name }).fill(String(value));
const select = (lab, name, value) => lab.getByRole('combobox', { name }).selectOption(value);
const pick = (lab, name) => lab.getByRole('radio', { name, exact: true }).click();
const tick = (lab, name) => lab.getByRole('checkbox', { name });
const says = (lab, text) => expect(lab.getByText(text, { exact: true })).toBeVisible();

test('rule, clock and wrapper labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'pat-composition-over-inheritance');
  await expect(labMetric(lab, 'Note stores')).toHaveText('10');
  await pick(lab, 'Guide');
  await expect(labMetric(lab, 'Note stores')).toHaveText('12');
  await pick(lab, 'Free');
  await expect(labMetric(lab, 'Note stores')).toHaveText('13');
  await pick(lab, 'Rectangle');
  await pick(lab, 'Grid');
  await expect(labMetric(lab, 'Rectangle stores')).toHaveText('30');
  await expect(labMetric(lab, 'Note stores')).toHaveText('13');

  lab = await openLab(page, course, 'pat-dependency-injection-ioc');
  await expect(labMetric(lab, 'Runs that pass')).toHaveText('3 of 5');
  await slide(lab, 'First run starts after', 56);
  await expect(labMetric(lab, 'Runs that pass')).toHaveText('5 of 5');
  await slide(lab, 'First run starts after', 61);
  await expect(labMetric(lab, 'Runs that pass')).toHaveText('0 of 5');
  await pick(lab, 'Fixed clock');
  await expect(labMetric(lab, 'Runs that pass')).toHaveText('5 of 5');
  await slide(lab, 'Fixed clock shows', 61);
  await expect(labMetric(lab, 'Runs that pass')).toHaveText('0 of 5');

  lab = await openLab(page, course, 'pat-structural-adapter-facade-proxy');
  await expect(labMetric(lab, 'The app gets')).toHaveText('an error');
  for (const [need, wrapper] of [['legacy', 'Adapter'], ['import', 'Facade'], ['lazy', 'Proxy'], ['timing', 'Decorator']]) {
    await select(lab, 'Requirement', need);
    await pick(lab, wrapper);
    await says(lab, 'Does the job');
  }

  lab = await openLab(page, course, 'pat-structural-decorator-composite');
  await expect(labMetric(lab, 'Timer logs')).toHaveText('13 ms');
  await pick(lab, 'Inside the retry');
  await expect(labMetric(lab, 'Timer logs')).toHaveText('5 + 8 ms');
  await slide(lab, 'Pause before a retry', 20);
  await expect(labMetric(lab, 'Not in the log')).toHaveText('20 ms');
  await pick(lab, 'Outside the retry');
  await expect(labMetric(lab, 'Timer logs')).toHaveText('33 ms');
});

test('history, connection and data labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'pat-behavioral-strategy-command');
  for (const name of ['Undo', 'Undo', 'Redo', 'Move']) await lab.getByRole('button', { name, exact: true }).click();
  await expect(labMetric(lab, 'Position')).toHaveText('x = 40');
  await expect(labMetric(lab, 'Edits to redo')).toHaveText('0');
  await expect(lab.getByRole('button', { name: 'Redo', exact: true })).toBeDisabled();

  lab = await openLab(page, course, 'pat-behavioral-observer-state');
  await expect(labMetric(lab, 'Connection says')).toHaveText('ready');
  await expect(labMetric(lab, 'Really')).toHaveText('idle');
  await tick(lab, 'Check the attempt number').check();
  await expect(labMetric(lab, 'Connection says')).toHaveText('idle');
  await pick(lab, 'Told, then saved');
  await expect(labMetric(lab, 'Badge shows')).toHaveText('connecting');
  await pick(lab, 'Saved, then told');
  await tick(lab, 'Check the attempt number').uncheck();
  await lab.getByLabel('What happens').selectOption('again');
  await expect(lab.getByText('Right only by luck', { exact: true })).toBeVisible();

  lab = await openLab(page, course, 'pat-enterprise-data-boundaries');
  await expect(labMetric(lab, 'History')).toHaveText('100, 110, 120');
  await expect(labMetric(lab, 'Latest points to')).toHaveText('110');
  await pick(lab, 'Together');
  await expect(labMetric(lab, 'History')).toHaveText('100, 110');
  await pick(lab, '120, works');
  await expect(labMetric(lab, 'Latest points to')).toHaveText('120');
  await pick(lab, '105, late');
  await expect(labMetric(lab, 'History')).toHaveText('100, 105, 110');
  await expect(labMetric(lab, 'Latest points to')).toHaveText('110');
});

test('selection, refactoring and packet labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let lab = await openLab(page, course, 'pat-frontend-component-patterns');
  await tick(lab, 'Fresh stations only').check();
  await expect(labMetric(lab, 'Details')).toHaveText('nothing selected');
  await tick(lab, 'Fresh stations only').uncheck();
  await expect(labMetric(lab, 'Picker')).toHaveText('nothing selected');
  await pick(lab, 'A copy in each');
  await tick(lab, 'Fresh stations only').check();
  await expect(labMetric(lab, 'Picker')).toHaveText('nothing selected');
  await expect(labMetric(lab, 'Details')).toHaveText('Hill');

  lab = await openLab(page, course, 'pat-refactoring-toward-patterns');
  for (const stage of ['0', '1', '2', '3']) {
    await select(lab, 'Refactoring stage', stage);
    await expect(labMetric(lab, 'Answers as expected')).toHaveText('8/8');
  }
  await select(lab, 'Refactoring stage', '2');
  await tick(lab, 'Advance injected clock by 1 s').check();
  await expect(labMetric(lab, 'The clock shows')).toHaveText('second 1000');
  await select(lab, 'Refactoring stage', '3');
  await tick(lab, 'Advance injected clock by 1 s').check();
  await says(lab, '4 answers differ');

  lab = await openLab(page, course, 'pat-extensible-plugin-architectures');
  await expect(labMetric(lab, 'Answer')).toHaveText('accepted');
  await pick(lab, 'No binary/v1');
  await expect(labMetric(lab, 'Answer')).toHaveText('unsupported');
  await pick(lab, 'All three');
  await select(lab, 'Packet', 'short');
  await expect(labMetric(lab, 'Answer')).toHaveText('invalid');
  await pick(lab, 'legacy/v1 twice');
  await expect(labMetric(lab, 'Answer')).toHaveText('Duplicate decoder: legacy/v1');
});
