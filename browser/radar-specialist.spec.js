import { expect, test } from '@playwright/test';
import { specialistEngineering } from '../src/courses/radar/content/specialist/engineering.js';
import { specialistEnvironment } from '../src/courses/radar/content/specialist/environment.js';
import { specialistImaging } from '../src/courses/radar/content/specialist/imaging.js';
import { specialistTransportation } from '../src/courses/radar/content/specialist/transportation.js';
import { specialistModels } from '../src/courses/radar/labs/specialist-models.js';
import { expectLessonFigures } from './fixtures/course-experience.js';

const lessons = [...specialistEngineering, ...specialistEnvironment, ...specialistImaging, ...specialistTransportation];

test('specialist lessons show readable concepts, dedicated diagrams, labs, and practice', async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 360, height: 800 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#course/radar/' + lessons[0].id);
  const figures = new Set();

  for (const lesson of lessons) {
    await page.evaluate(id => { window.location.hash = 'course/radar/' + id; }, lesson.id);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
    const concepts = page.locator('#concepts article');
    await expect(concepts.first().locator('p').nth(1)).toBeVisible();
    const figure = page.locator('.static-illustration svg');
    await expect(figure.first()).toBeVisible();
    await expectLessonFigures(page, lesson);
    const titles = await figure.locator('title').allTextContents();
    expect(titles.filter(title => figures.has(title)), lesson.id).toEqual([]);
    titles.forEach(title => figures.add(title));
    await expect(page.locator('.experiment-body > :not([role=status], .lab-prompt)').first()).toBeVisible();

    if (lesson.lab === 'specialist-model') {
      const { name, initial, max } = specialistModels[lesson.labOptions.model].controls[0];
      const slider = page.getByRole('slider', { name });
      await expect(slider).toHaveValue(String(initial));
      await slider.press('End');
      await expect(slider).toHaveValue(String(max));
      await page.getByRole('button', { name: 'Reset lab parameters' }).click();
      await expect(slider).toHaveValue(String(initial));
    } else {
      const slider = page.locator('.experiment').getByRole('slider').first();
      const [initial, min, max] = await slider.evaluate(input => [input.value, input.min, input.max]);
      await slider.press(initial === max ? 'Home' : 'End');
      await expect(slider).toHaveValue(initial === max ? min : max);
      await page.getByRole('button', { name: 'Reset lab parameters' }).click();
      await expect(slider).toHaveValue(initial);
    }

    const exercise = page.locator('.practice-question').first();
    await exercise.locator('.reveal').click();
    await expect(exercise.locator('p')).toBeVisible();
    await expect(page.locator('.katex-error')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: lesson.id }).toBe(360);
  }

  expect(figures.size).toBeGreaterThanOrEqual(lessons.length);
  expect(errors).toEqual([]);
});
