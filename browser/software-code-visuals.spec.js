import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { eachEquation } from './fixtures/each-equation.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

const rebuilt = ['algorithms-data-structures', 'concurrency-parallel-programming', 'programming-languages-compiler-engineering'];
checkNarrowVisuals({ title: 'Code and concurrency', courses: rebuilt.map(id => catalog.coursesById.get(id)) });

for (const id of rebuilt) {
  test(`${id} defines every symbol of its equations`, async ({ page }) => {
    test.slow();
    const course = catalog.coursesById.get(id);
    for (const lesson of course.lessons.filter(entry => JSON.stringify([entry.concepts, entry.examples ?? []]).includes('$'))) {
      await page.goto('/' + courseHref(course, lesson));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
      const equations = page.getByRole('main').locator('button.equation-trigger:visible');
      const seen = new Set();
      for await (const equation of eachEquation(page, equations)) {
        const text = await equation.textContent();
        if (seen.has(text)) continue;
        seen.add(text);
        await equation.press('Enter');
        await expect(page.getByRole('tooltip')).toBeVisible();
        await expect(page.getByRole('tooltip').getByText('Definition unavailable.'), `${lesson.id}: ${text}`).toHaveCount(0);
        await page.keyboard.press('Escape');
      }
    }
  });
}
