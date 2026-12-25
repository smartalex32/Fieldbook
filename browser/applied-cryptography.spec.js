import { expect, test } from '@playwright/test';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';
import { catalog } from '../src/courses.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('applied-cryptography');

checkCoursePictures(course);

const metric = (lab, label) => lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd');

async function open(page, lessonId) {
  await page.goto('/#course/applied-cryptography/' + lessonId);
  const lab = page.getByRole('region', { name: course.labs[course.lessonsById.get(lessonId).lab].title, exact: true });
  await expect(lab.locator('.lab-stage-plot')).toBeVisible();
  return lab;
}

test('the record accepts a repeat only when the number check is off', async ({ page }) => {
  const lab = await open(page, 'protection-properties');
  await lab.getByRole('button', { name: 'Deliver' }).click();
  await expect(metric(lab, 'Readings stored')).toHaveText('2');
  await lab.getByRole('radio', { name: 'Repeat' }).click();
  await lab.getByRole('button', { name: 'Deliver' }).click();
  await expect(metric(lab, 'Readings stored')).toHaveText('2');
  await lab.getByRole('checkbox', { name: 'Compare the number' }).uncheck();
  await lab.getByRole('button', { name: 'Deliver' }).click();
  await expect(metric(lab, 'Stored by mistake')).toHaveText('1');
});

test('reused numbers and repeated blocks show in the sealed pictures', async ({ page }) => {
  const lab = await open(page, 'modes-and-nonces');
  await expect(metric(lab, 'Equal squares')).toHaveText('114 of 120');
  await lab.getByRole('radio', { name: 'CTR' }).click();
  expect(Number.parseInt(await metric(lab, 'Equal squares').innerText(), 10)).toBeLessThan(10);
  await lab.getByRole('checkbox', { name: 'Reuse the numbers' }).check();
  await expect(metric(lab, 'Equal squares')).toHaveText('114 of 120');
});

test('real digests, tags and signatures decide what is accepted', async ({ page }) => {
  let lab = await open(page, 'hash-functions');
  await lab.getByRole('combobox', { name: 'Text to hash' }).selectOption('line-feed');
  await expect(metric(lab, 'Bits that differ from abc')).toHaveText('128');

  lab = await open(page, 'message-authentication');
  await expect(metric(lab, 'Tag calculated again')).toHaveText('60 c0 7b 18');
  await lab.getByRole('radio', { name: 'Reading changed' }).click();
  await expect(metric(lab, 'Tag calculated again')).toHaveText('14 71 8b 5f');

  lab = await open(page, 'digital-signatures');
  await expect(metric(lab, 'Record')).toHaveText('Stored');
  for (const arrival of ['changed', 'spaces', 'stranger']) {
    await lab.getByRole('combobox', { name: 'What arrives' }).selectOption(arrival);
    await expect(metric(lab, 'Signature check')).toHaveText('Does not fit');
  }
  await lab.getByRole('combobox', { name: 'What arrives' }).selectOption('untouched');
  await lab.getByRole('radio', { name: '7' }).click();
  await expect(metric(lab, 'Signature check')).toHaveText('Fits');
  await expect(metric(lab, 'Record')).toHaveText('Refused');
});

test('the station stops at a certificate with the wrong name', async ({ page }) => {
  const lab = await open(page, 'tls-and-forward-secrecy');
  const next = lab.getByRole('button', { name: 'Next message' });
  await next.click();
  await expect(metric(lab, 'Keys on both sides')).toHaveText('Handshake keys');
  await lab.getByRole('radio', { name: 'dashboard' }).click();
  await next.click();
  await expect(lab.getByText('The station stops', { exact: true })).toBeVisible();
  await expect(next).toBeDisabled();
  await lab.getByRole('radio', { name: 'collector' }).click();
  for (let step = 0; step < 4; step += 1) await next.click();
  await expect(metric(lab, 'Keys on both sides')).toHaveText('Traffic keys');
});

test('the server is called full only when no memory is left', async ({ page }) => {
  const lab = await open(page, 'key-derivation');
  await lab.getByRole('slider', { name: 'Memory for one check' }).fill('96');
  await expect(metric(lab, 'Memory needed')).toHaveText('960 MiB');
  await expect(lab.getByText('All checks fit, and 64 MiB is left.')).toBeVisible();
  await lab.getByRole('slider', { name: 'Memory for one check' }).fill('64');
  await lab.getByRole('slider', { name: 'Logins at once' }).fill('16');
  await expect(lab.getByText('The server is exactly full.')).toBeVisible();
});

test('the dial leaves the path of the jumps visible', async ({ page }) => {
  const lab = await open(page, 'modular-arithmetic');
  const path = lab.locator('svg path[stroke-opacity]').first();
  await expect(path).toBeVisible();
  expect(await path.evaluate(line => [...line.ownerSVGElement.querySelectorAll('circle')].filter(circle => Number(circle.getAttribute('r')) > 50 && getComputedStyle(circle).fill !== 'none').length)).toBe(0);
});

test('key operations report lost backups, repeated numbers and exposed years', async ({ page }) => {
  let lab = await open(page, 'key-management');
  await lab.getByRole('slider', { name: 'Day', exact: true }).fill('15');
  await lab.getByRole('slider', { name: 'Destroy version 3 on day' }).fill('15');
  await expect(metric(lab, 'Cannot be opened')).toHaveText('9');

  lab = await open(page, 'implementation-assurance');
  await expect(metric(lab, 'Used twice')).toHaveText('3');
  await lab.getByRole('checkbox', { name: 'Reserve numbers in advance' }).check();
  await expect(metric(lab, 'Continues at')).toHaveText('9');

  lab = await open(page, 'post-quantum-migration');
  await expect(metric(lab, 'Years exposed')).toHaveText('6');
  await lab.getByRole('slider', { name: 'The change takes' }).fill('1');
  await expect(metric(lab, 'Years exposed')).toHaveText('3');
});
