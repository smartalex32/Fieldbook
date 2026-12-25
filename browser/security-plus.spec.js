import { expect, test } from '@playwright/test';
import { cases } from '../src/courses/security-plus/content/cases.js';
import { objectives } from '../src/courses/security-plus/content/exam.js';

test('joins the catalog and renders every Security+ objective on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('link', { name: 'Browse by domain' }).click();
  await page.getByRole('main').getByRole('link', { name: 'Cybersecurity & Cryptography' }).click();
  await page.getByRole('main').getByRole('link', { name: 'Security+', exact: true }).click();
  await page.getByRole('link', { name: 'Start course' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('study plan');
  const titles = new Set();

  for (const { id, number } of objectives) {
    await page.evaluate(lesson => { window.location.hash = 'course/security-plus/' + lesson; }, id);
    await expect(page.getByRole('link', { name: 'CompTIA Security+ SY0-801 objectives v2.0 · ' + number, exact: true })).toBeVisible();
    const illustration = page.locator('.static-illustration svg').first();
    await expect(illustration).toBeVisible();
    titles.add(await illustration.locator('title').textContent());
    await expect(page.getByLabel('Scenario evidence')).toBeVisible();
    await expect(page.locator('#concepts article').first().locator('p').first()).toBeVisible();
    await expect(page.locator('.katex-error')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: id }).toBe(360);
  }

  expect(titles.size).toBe(objectives.length);
  expect(errors).toEqual([]);
  await page.goto('/#course/security-plus/sources');
  await page.getByText('Objective-to-lesson index', { exact: true }).click();
  await page.getByRole('link', { name: /^2\.6 ·/ }).click();
  await expect(page).toHaveURL(/objective-2-6$/);

  const { decisions } = cases['objective-2-6'];
  const lab = page.getByRole('region', { name: 'Defensive decision exercise' });
  const check = lab.getByRole('button', { name: 'Check decisions' });
  await expect(check).toBeDisabled();
  for (const { choices, correct } of decisions) await lab.getByRole('radio', { name: choices[correct], exact: true }).check();
  await check.click();
  await expect(lab.getByRole('status')).toHaveText('2 of 2 decisions correct.');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(check).toBeDisabled();

  const exercise = page.locator('.practice-question').first();
  await exercise.locator('.reveal').click();
  await expect(exercise.locator('p').first()).toBeVisible();
});

test('retains answers during a mixed-domain attempt and links results to lessons', async ({ page }) => {
  await page.goto('/#course/security-plus/practice-exam');
  const lab = page.getByRole('region', { name: 'Mixed-domain practice exam' });
  await lab.getByRole('button', { name: 'Start untimed' }).click();
  await lab.getByRole('radio').first().check();
  await lab.getByRole('button', { name: 'Next question' }).click();
  await expect(lab.getByText('Question 2 of 50', { exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Previous question' }).click();
  await expect(lab.getByRole('radio').first()).toBeChecked();
  await lab.getByRole('button', { name: 'Review answers' }).click();
  await expect(lab.getByRole('button', { name: 'Question 1, answered', exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Submit practice exam' }).click();
  await expect(lab.getByRole('status')).toContainText('49 unanswered');
  await expect(lab.getByRole('progressbar')).toHaveCount(5);
  await lab.locator('.security-review summary').first().click();
  const revisit = lab.locator('.security-review[open]').getByRole('link', { name: /Review objective/ });
  const url = await revisit.getAttribute('href');
  await revisit.click();
  await expect(page).toHaveURL(new RegExp(url + '$'));
});

test('timed practice scores the current form when the time ends', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#course/security-plus/practice-exam');
  const lab = page.getByRole('region', { name: 'Mixed-domain practice exam' });
  await lab.getByRole('button', { name: 'Start timed' }).click();
  await expect(lab.getByRole('timer')).toContainText('50:00');
  await page.clock.fastForward(50 * 60_000 + 1000);
  await expect(lab.getByText('Your time ended and the form was scored.')).toBeVisible();
  await expect(lab.getByRole('status')).toContainText('50 unanswered');
  await page.goto('/#course/security-plus/overview');
  await expect(page.getByRole('main').getByText('0 of 8 correct on latest practice', { exact: true })).toBeVisible();
  await expect(page.getByRole('main').getByText(/Latest timed practice.*50 unanswered/)).toBeVisible();
});

test('the official acronym glossary opens and closes within the course', async ({ page }) => {
  await page.goto('/#course/security-plus/network-and-system-primer');
  const primer = page.locator('#concepts article').filter({ has: page.getByRole('heading', { name: 'Trace one request', exact: true }) });
  const term = primer.locator('p').first().getByRole('button', { name: 'DNS', exact: true });
  await term.click();
  await expect(page.getByRole('tooltip')).toContainText(/domain name system/i);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await expect(term).toBeFocused();
});
