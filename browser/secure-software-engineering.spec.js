import { expect, test } from '@playwright/test';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';
import { catalog } from '../src/courses.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('secure-software-engineering');

checkCoursePictures(course);

const metric = (lab, label) => lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd');

async function open(page, lessonId) {
  await page.goto('/#course/secure-software-engineering/' + lessonId);
  const lab = page.getByRole('region', { name: course.labs[course.lessonsById.get(lessonId).lab].title, exact: true });
  await expect(lab.locator('.lab-stage-plot')).toBeVisible();
  return lab;
}

test('a missing tenant rule returns the South value and fails the report', async ({ page }) => {
  const lab = await open(page, 'security-requirements');
  await lab.getByRole('radio', { name: 'South' }).click();
  await expect(metric(lab, 'Answer')).toHaveText('nothing');
  await lab.getByRole('checkbox', { name: 'Tenant rule' }).uncheck();
  await expect(metric(lab, 'Answer')).toHaveText('2.3 m');
  await expect(metric(lab, 'Cases passed')).toHaveText('1 of 2');
});

test('a batch is accepted only when count and measured size agree', async ({ page }) => {
  const lab = await open(page, 'input-contracts');
  await expect(lab.getByText('Accepted', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Measured size (bytes)' }).press('ArrowRight');
  await expect(lab.getByText('1 byte is left over', { exact: false })).toBeVisible();
  await expect(lab.getByText('Refused', { exact: true })).toBeVisible();
});

test('the second operator is refused for the right reason', async ({ page }) => {
  const lab = await open(page, 'atomic-state');
  await expect(metric(lab, 'Second')).toHaveText('Stale version');
  await lab.getByRole('radio', { name: 'Version 5, loaded again' }).click();
  await expect(metric(lab, 'Second')).toHaveText('Already acknowledged');
});

test('a copied session ends only when the server ends it', async ({ page }) => {
  const lab = await open(page, 'people-and-sessions');
  await lab.getByRole('radio', { name: 'Clear only the cookie' }).click();
  await expect(metric(lab, 'Copied session')).toHaveText('works');
  await lab.getByRole('radio', { name: 'End it on the server' }).click();
  await expect(metric(lab, 'Copied session')).toHaveText('refused');
});

test('new records are needed after a package changes', async ({ page }) => {
  const lab = await open(page, 'build-and-supply-chain');
  await lab.getByRole('radio', { name: 'Version 2.2' }).click();
  await expect(lab.getByText('0 of 3 records fit')).toBeVisible();
  await lab.getByRole('button', { name: 'Make the records again' }).click();
  await expect(lab.getByText('3 of 3 records fit')).toBeVisible();
});

test('each release packet is held for its own reason', async ({ page }) => {
  const lab = await open(page, 'release-evidence');
  const packet = lab.getByRole('combobox', { name: 'Release evidence packet' });
  for (const [id, owner] of [['stale', 'Dependency owner'], ['absent', 'Runtime operator'], ['mixed', 'Runtime operator']]) {
    await packet.selectOption(id);
    await expect(metric(lab, 'Who can fix it')).toHaveText(owner);
  }
  await packet.selectOption('sealed');
  await expect(lab.getByText('May be released')).toBeVisible();
});
