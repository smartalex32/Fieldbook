import { expect, test } from '@playwright/test';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';
import { catalog } from '../src/courses.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('security-plus');

checkCoursePictures(course);

const metric = (lab, label) => lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd');

async function open(page, lessonId) {
  await page.goto('/#course/security-plus/' + lessonId);
  const lab = page.getByRole('region', { name: course.labs[course.lessonsById.get(lessonId).lab].title, exact: true });
  await expect(lab.locator('.lab-stage-plot')).toBeVisible();
  return lab;
}

test('the order of the firewall rules decides about the administrator', async ({ page }) => {
  const lab = await open(page, 'objective-4-1');
  await expect(lab.getByText('rule 2: refused', { exact: true })).toBeVisible();
  await lab.getByRole('checkbox', { name: 'Refuse port 22 before the admin rule' }).uncheck();
  await expect(lab.getByText('rule 2: allowed', { exact: true })).toBeVisible();
  await lab.getByRole('radio', { name: 'Stranger, 22' }).click();
  await expect(lab.getByText('rule 3: refused', { exact: true })).toBeVisible();
});

test('the place of the person never changes the access decision', async ({ page }) => {
  const lab = await open(page, 'objective-3-2');
  const stage = lab.locator('.lab-stage-figure').first();
  await expect(stage).toContainText('from: home');
  const status = await lab.locator('.security-result').first().textContent();
  await lab.getByRole('radio', { name: 'Office', exact: true }).click();
  await expect(stage).toContainText('from: the office network');
  await expect(lab.locator('.security-result').first()).toContainText(status.trim());
});

test('backups and restore time answer two different goals', async ({ page }) => {
  const lab = await open(page, 'objective-3-4');
  await expect(lab.getByText('RPO missed', { exact: true })).toBeVisible();
  await lab.getByRole('combobox', { name: 'Backups' }).selectOption('1');
  await expect(lab.getByText('both goals met', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Restoring takes' }).press('End');
  await expect(lab.getByText('RTO missed', { exact: true })).toBeVisible();
});

test('one failed certificate check refuses, and the reset brings the wrong name back', async ({ page }) => {
  const lab = await open(page, 'objective-1-3');
  await expect(lab.getByText('Refused', { exact: true })).toBeVisible();
  await lab.getByRole('checkbox', { name: 'Made for this name' }).check();
  await expect(lab.getByText('Accepted', { exact: true })).toBeVisible();
  await lab.getByRole('checkbox', { name: 'Withdrawn by the issuer' }).check();
  await expect(lab.getByText('Refused', { exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(lab.getByRole('checkbox', { name: 'Made for this name' })).not.toBeChecked();
});

test('the safeguard estimate changes sign with the number of events', async ({ page }) => {
  const lab = await open(page, 'objective-5-2');
  await expect(metric(lab, 'Expected loss before')).toHaveText('$25,000');
  const events = lab.getByRole('slider', { name: 'Events in a year' });
  await events.press('ArrowLeft');
  await events.press('ArrowLeft');
  await expect(metric(lab, 'Expected loss before')).toHaveText('$15,000');
  await expect(lab.getByText('costs $3,000 a year more', { exact: true })).toBeVisible();
});

test('the exam squares show progress first and results by domain afterwards', async ({ page }) => {
  const lab = await open(page, 'practice-exam');
  await expect(lab.getByRole('img', { name: /Threats, Vulnerabilities, and Attacks: 12 questions/ })).toBeVisible();
  await lab.getByRole('button', { name: 'Start untimed' }).click();
  await lab.getByRole('radio').first().check();
  await expect(lab.getByRole('img', { name: 'Answered: 1 of 50. Question 1 is open in front of you.' })).toBeVisible();
  await expect(lab.getByRole('img', { name: /Threats/ })).toHaveCount(0);
  await lab.getByRole('button', { name: 'Review answers' }).click();
  await lab.getByRole('button', { name: 'Submit practice exam' }).click();
  await expect(lab.getByRole('img', { name: /of 12 right/ })).toBeVisible();
});
