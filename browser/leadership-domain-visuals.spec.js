import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';
import { eachEquation } from './fixtures/each-equation.js';

const rebuilt = ['engineering-economics', 'engineering-ethics', 'people-management-for-engineers', 'technical-leadership', 'technical-project-management', 'technical-writing-communication'].map(id => catalog.coursesById.get(id));

checkNarrowVisuals({ title: 'Technical leadership', courses: rebuilt });

for (const course of rebuilt) {
  const withEquations = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons))
    .filter(lesson => lesson.concepts.some(({ text }) => /\\[([]/.test(text)));
  if (withEquations.length) test(`${course.title} defines every symbol in its equations`, async ({ page }) => {
    test.slow();
    for (const lesson of withEquations) {
      await page.goto('/' + courseHref(course, lesson));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
      const equations = page.locator('.equation-trigger');
      await expect(equations.first()).toBeVisible();
      for await (const equation of eachEquation(page, equations)) {
        await equation.click();
        await expect(equation).toHaveAttribute('aria-expanded', 'true');
        await expect(page.getByText('Definition unavailable.'), `${lesson.id}: ${await equation.textContent()}`).toHaveCount(0);
        await page.keyboard.press('Escape');
      }
    }
  });
}
