import { expect } from '@playwright/test';
import { courseHref } from '../../src/courses.js';
import { eachEquation } from './each-equation.js';

/** Opens the lab of one lesson, with short ways to read a result and set a control. */
export async function openLab(page, course, lessonId) {
  const lesson = course.lessonsById.get(lessonId);
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return {
    lab,
    reads: (label, value) => expect(lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd')).toHaveText(value),
    set: (name, value) => lab.getByRole('slider', { name, exact: true }).fill(String(value)),
    pick: (name, value) => lab.getByRole('combobox', { name, exact: true }).selectOption(value),
    choose: name => lab.getByRole('radio', { name, exact: true }).click(),
    tick: (name, on = true) => lab.getByRole('checkbox', { name, exact: true }).setChecked(on),
  };
}

/** Opens every equation of a course and expects each symbol to have a meaning. */
export async function expectEquationsExplained(page, course) {
  for (const lesson of course.lessons) {
    await page.goto('/' + courseHref(course, lesson));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
    if (lesson.markdown) await expect(page.locator('#concepts article .lesson-markdown').first()).toBeVisible();
    for await (const equation of eachEquation(page, page.locator('main .equation-trigger'))) {
      if (!await equation.isVisible()) continue;
      await equation.press('Enter');
      const terms = page.getByRole('tooltip');
      await expect(terms).toBeVisible();
      await expect(terms, lesson.id).not.toContainText('unavailable');
      await page.keyboard.press('Escape');
      await expect(terms).toHaveCount(0);
    }
  }
}
