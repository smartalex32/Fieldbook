import { expect, test } from '@playwright/test';
import aiMl from '../src/courses/ai-ml/course.js';
import { expectLessonFigures } from './fixtures/course-experience.js';

const lessons = aiMl.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));

test('AI and ML renders manuscript structure, math, glossary, and practice on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/#domain/ai-data');
  await page.getByRole('main').getByRole('link', { name: 'AI & Machine Learning', exact: true }).click();
  await page.getByRole('link', { name: 'Start course' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[0].title);

  await page.goto('/#course/ai-ml');
  const framing = page.getByRole('link', { name: 'Start with Problem Framing, Data Pipelines, and Baselines' });
  await expect(framing).toHaveAttribute('href', '#course/ai-ml/foundations-sup-framing');
  await framing.click();
  await expect(page.getByRole('heading', { name: 'Evaluate one complete inspection baseline' })).toBeVisible();
  await page.goto('/#course/ai-ml/foundations-math-vectors');
  await expect(page.locator('#concepts .katex').first()).toBeVisible();
  const term = page.getByRole('button', { name: 'Automatic Differentiation', exact: true }).first();
  await term.scrollIntoViewIfNeeded();
  await term.press('Enter');
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Escape');
  const exercise = page.locator('.practice-question').first();
  await exercise.locator('.reveal').click();
  await expect(exercise.locator('.lesson-markdown ul')).toBeVisible();
  await expect(exercise.locator('.katex').first()).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

  const rank = page.getByRole('slider', { name: 'Truncation rank' });
  await expect(rank).toHaveValue('1');
  await rank.press('End');
  await expect(rank).toHaveValue('16');
  await expect(page.getByRole('img', { name: /Rank 16 approximation/ })).toBeVisible();
  await page.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(rank).toHaveValue('1');
  await page.getByRole('button', { name: 'Mark complete' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();

  await page.goto('/#course/ai-ml/sources');
  await page.getByText('Audience, outcomes, outline and coverage', { exact: true }).click();
  const outline = page.locator('.source-document[open]').filter({ hasText: 'Audience, outcomes, outline and coverage' });
  await page.getByText('Glossary and notation', { exact: true }).click();
  await expect(page.locator('.source-document[open] .lesson-table').first()).toBeVisible();
  await outline.locator('.equation-trigger').first().click();
  await expect(page.getByRole('tooltip')).toBeVisible();
  const notation = page.locator('.source-document[open]').filter({ hasText: 'Glossary and notation' });
  await notation.locator('.equation-trigger').first().click();
  await expect(page.getByRole('tooltip')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await page.getByText('Curriculum review and additions', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Manuscript Findings and Corrections' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('Each AI and ML lesson, figure, and registered lab renders without browser errors', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 360, height: 800 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#course/ai-ml');
  for (const lesson of lessons) {
    await page.evaluate(id => { window.location.hash = 'course/ai-ml/' + id; }, lesson.id);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
    await expectLessonFigures(page, lesson);
    if (lesson.lab) {
      const lab = page.getByRole('region', { name: aiMl.labs[lesson.lab].title, exact: true });
      await expect(lab.locator('.experiment-body > :not([role=status], .lab-prompt)')).toBeVisible();
    }
    await expect(page.locator('.katex-error')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: lesson.id }).toBe(360);
  }
  await page.goto('/#course/ai-ml/genai-aa-eval');
  const evaluation = page.getByRole('region', { name: 'Give the model more attempts', exact: true });
  await expect(evaluation.getByText('46.43%', { exact: true })).toBeVisible();
  await evaluation.getByRole('slider', { name: 'Attempt budget k' }).press('ArrowRight');
  await expect(evaluation.getByText('64.29%', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

/** Opens a lesson and returns its lab once the controls are ready. */
async function openLab(page, id) {
  const lesson = lessons.find(entry => entry.id === id);
  await page.goto('/#course/ai-ml/' + id);
  const lab = page.getByRole('region', { name: aiMl.labs[lesson.lab].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return lab;
}

test('Ranking by the later repair code finds every fault, and the lab says why that is not allowed', async ({ page }) => {
  const lab = await openLab(page, 'foundations-sup-framing');
  await lab.getByText('Repair code', { exact: true }).click();
  await expect(lab.locator('.ml-lab-message')).toContainText('Repair codes are written after the fault');
});

test('Raising the learning rate past the stability limit makes gradient descent diverge', async ({ page }) => {
  const lab = await openLab(page, 'foundations-sup-opt');
  const loss = async () => (await lab.getByRole('img', { name: /Loss on a logarithmic scale/ }).getAttribute('aria-label'));
  const calm = await loss();
  await lab.getByRole('slider', { name: 'Learning rate' }).press('End');
  await expect.poll(loss).not.toBe(calm);
  await expect(lab.locator('.ml-lab-message')).toContainText('lands further out');
});

test('Turning the projection line to the long axis of the cloud keeps the most variance', async ({ page }) => {
  const lab = await openLab(page, 'classical-unsup-dimred');
  const angle = lab.getByRole('slider', { name: 'Projection angle' });
  await expect(angle).toHaveValue('75');
  await angle.fill('30');
  await expect(lab.locator('.ml-lab-message')).toContainText('first principal component');
});

test('Moving both answers together leaves the preference loss unchanged', async ({ page }) => {
  const lab = await openLab(page, 'genai-aa-rlhf');
  const loss = lab.locator('.lab-metrics div', { hasText: 'Loss for this pair' }).locator('dd');
  const before = await loss.textContent();
  await lab.getByRole('slider', { name: 'Preferred answer, change (nats)' }).press('ArrowRight');
  await expect(loss).not.toHaveText(before);
  await lab.getByRole('slider', { name: 'Rejected answer, change (nats)' }).press('ArrowRight');
  await expect(loss).toHaveText(before);
});

test('A new rule for faults raises the mistakes while the drift index stays at zero', async ({ page }) => {
  const lab = await openLab(page, 'rlprod-ops-risk');
  await lab.getByRole('slider', { name: 'Average live reading' }).fill('0');
  await lab.getByRole('slider', { name: 'Reading at which faults start' }).press('Home');
  await expect(lab.locator('.ml-lab-message')).toContainText('no change at all. The model is right on fewer readings');
});

test('The release gate rolls back a worse model before it reaches every pump', async ({ page }) => {
  const lab = await openLab(page, 'rlprod-ops-capstone');
  await lab.getByRole('button', { name: 'Next day' }).click();
  await expect(lab.locator('.ml-lab-message')).toContainText('Rolled back at 25%');
  await expect(lab.getByRole('button', { name: 'Next day' })).toBeDisabled();
  await lab.getByRole('radio', { name: 'The wrong unit' }).click();
  await expect(lab.locator('.ml-lab-message')).toContainText('no pump was affected');
});
