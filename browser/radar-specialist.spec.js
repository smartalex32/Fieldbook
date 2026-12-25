import { expect, test } from '@playwright/test';
import { specialistEngineering } from '../src/courses/radar/content/specialist/engineering.js';
import { specialistEnvironment } from '../src/courses/radar/content/specialist/environment.js';
import { specialistImaging } from '../src/courses/radar/content/specialist/imaging.js';
import { specialistTransportation } from '../src/courses/radar/content/specialist/transportation.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { specialistModels } from '../src/courses/radar/labs/specialist-models.js';

const lessons = [...specialistEngineering, ...specialistEnvironment, ...specialistImaging, ...specialistTransportation];

test('specialist lessons show readable concepts, dedicated diagrams, labs, and practice', async ({ page }) => {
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
    await expectLessonFigures(page, lesson);
    // The main drawing of a lesson comes first unless a concept above it has its own.
    const figure = page.locator('.static-illustration > svg').first();
    await expect(figure).toBeVisible();
    figures.add(await figure.locator('title').textContent());
    await expect(page.locator('.experiment-body > :not([role=status], .lab-prompt)').first()).toBeVisible();

    if (lesson.lab === 'specialist-model') {
      const { name, initial, max } = specialistModels[lesson.labOptions.model].controls[0];
      const slider = page.getByRole('slider', { name });
      await expect(slider).toHaveValue(String(initial));
      await slider.press('End');
      await expect(slider).toHaveValue(String(max));
      await page.getByRole('button', { name: 'Reset lab parameters' }).click();
      await expect(slider).toHaveValue(String(initial));
    }

    const exercise = page.locator('.practice-question').first();
    await exercise.locator('.reveal').click();
    await expect(exercise.locator('p').first()).toBeVisible();
    await expect(page.locator('.katex-error')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: lesson.id }).toBe(360);
  }

  expect(figures.size).toBe(lessons.length);
  expect(errors).toEqual([]);
});
