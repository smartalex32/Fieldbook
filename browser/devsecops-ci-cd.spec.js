import { expect, test } from '@playwright/test';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';
import { catalog } from '../src/courses.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('devsecops-ci-cd');

checkCoursePictures(course);

const metric = (lab, label) => lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd');

async function open(page, lessonId) {
  await page.goto('/#course/devsecops-ci-cd/' + lessonId);
  const lab = page.getByRole('region', { name: course.labs[course.lessonsById.get(lessonId).lab].title, exact: true });
  await expect(lab.locator('.lab-stage-plot')).toBeVisible();
  return lab;
}

test('the combined state fails although the branch alone is green', async ({ page }) => {
  const lab = await open(page, 'git-integration');
  await expect(lab.getByText('Check is green', { exact: true })).toBeVisible();
  await lab.getByRole('radio', { name: 'Merged result' }).click();
  await expect(metric(lab, 'Got')).toHaveText('0.0125 m');
  await lab.getByRole('checkbox', { name: 'Converter repaired for metres' }).check();
  await expect(metric(lab, 'Got')).toHaveText('1.25 m');
});

test('one installation at a time still leaves the older version unless older ones are refused', async ({ page }) => {
  const lab = await open(page, 'environment-promotion');
  await expect(metric(lab, 'Overlap')).toHaveText('4 min');
  await lab.getByRole('checkbox', { name: 'One at a time' }).check();
  await expect(metric(lab, 'Stays')).toHaveText('version 41');
  await lab.getByRole('checkbox', { name: 'Refuse older releases' }).check();
  await expect(metric(lab, 'Stays')).toHaveText('version 42');
});

test('a change by hand does not last while the controller is active', async ({ page }) => {
  const lab = await open(page, 'gitops-reconciliation');
  const check = lab.getByRole('button', { name: 'Let the controller check' });
  await lab.getByRole('button', { name: 'Install A by hand' }).click();
  await expect(metric(lab, 'Running')).toHaveText('A');
  await check.click();
  await expect(metric(lab, 'Running')).toHaveText('B');
  await lab.getByRole('button', { name: 'Approve A in the record' }).click();
  await check.click();
  await expect(metric(lab, 'Running')).toHaveText('A');
});

test('green jobs do not release a candidate without good reports', async ({ page }) => {
  const lab = await open(page, 'defensive-checks');
  await expect(lab.getByText('Hold B: 2 reasons', { exact: true })).toBeVisible();
  await lab.getByRole('combobox', { name: 'Packages' }).selectOption('clean');
  await lab.getByRole('combobox', { name: 'Running copy' }).selectOption('clean');
  await expect(lab.getByText('B may go on', { exact: true })).toBeVisible();
});

test('candidate B is admitted only when builder and signer both fit', async ({ page }) => {
  const lab = await open(page, 'signing-and-provenance');
  await expect(lab.getByText('Held at: builder', { exact: true })).toBeVisible();
  await lab.getByRole('radio', { name: 'municipal-release' }).click();
  await expect(metric(lab, 'Decision')).toHaveText('admit');
  await lab.getByRole('checkbox', { name: 'Changed after signing' }).check();
  await expect(lab.getByText('Held at: signature', { exact: true })).toBeVisible();
});
