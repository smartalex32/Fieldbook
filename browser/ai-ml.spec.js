import { expect, test } from '@playwright/test';
import aiMl from '../src/courses/ai-ml/course.js';

const lessons = aiMl.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));

test('AI and ML renders manuscript structure, math, glossary, and practice on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/#domain/modeling');
  await page.getByRole('main').getByRole('link', { name: 'AI and Machine Learning', exact: true }).click();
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
  await expect(rank).toHaveValue('2');
  await rank.press('End');
  await expect(rank).toHaveValue('16');
  await expect(page.getByRole('img', { name: /Rank 16 approximation/ })).toBeVisible();
  await page.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(rank).toHaveValue('2');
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
    await expect(page.locator('.static-illustration svg')).toBeVisible();
    if (lesson.lab) {
      const lab = page.getByRole('region', { name: aiMl.labs[lesson.lab].title, exact: true });
      await expect(lab.locator('.experiment-body > :not([role=status], .lab-prompt)')).toBeVisible();
    }
    await expect(page.locator('.katex-error')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: lesson.id }).toBe(360);
  }
  await page.goto('/#course/ai-ml/genai-aa-eval');
  const evaluation = page.getByRole('region', { name: 'Pass@k and attempt budget' });
  await expect(evaluation.getByText('46.43%', { exact: true })).toBeVisible();
  await evaluation.getByRole('slider', { name: 'Attempt budget k' }).press('ArrowRight');
  await expect(evaluation.getByText('64.29%', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
