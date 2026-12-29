import { expect, test } from '@playwright/test';
import course from '../src/courses/physics-for-engineers/course.js';
import { labelProblems } from './fixtures/label-problems.js';

const lessons = course.curriculum.flatMap((group) => group.units.flatMap((unit) => unit.lessons));
for (const [width, colorScheme] of [
  [320, 'light'],
  [375, 'dark'],
  [1280, 'dark'],
]) {
  test(
    `Physics concept drawings at ${width}px in ${colorScheme}`,
    { tag: '@course:physics-for-engineers' },
    async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      for (const lesson of lessons) {
        await test.step(lesson.title, async () => {
          await page.goto('/#course/' + course.id + '/' + lesson.id);
          await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
          await expect(page.locator('.static-illustration')).toHaveCount(1 + Object.keys(lesson.conceptFigures).length);
          if (lesson.lab) await expect(page.locator('.lab-stage-plot').first()).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          const diagrams = page.locator('.static-illustration > svg, .experiment svg:visible');
          await expect.poll(() => diagrams.evaluateAll(labelProblems)).toEqual([]);
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        });
      }
    },
  );
}

test(
  'Physics experiments show the intended changes and reset',
  { tag: '@course:physics-for-engineers' },
  async ({ page }) => {
    test.setTimeout(60_000);
    const lab = page.locator('.experiment');
    for (const [id, before, after, role, key, index = 0] of [
      ['lift', '98.00 W', '196.00 W', 'slider', 'Home'],
      ['tie', '100.0 N', '50.0 N', 'slider', 8],
      ['probe', '107.84 kPa', '112.84 kPa', 'slider', 'End', 1],
      ['similarity', '0.707×', '0.500×', 'slider', 'Home'],
      ['cooler', '4.0 W', '8.0 W', 'slider', 'End'],
      ['modes', '200.00 Hz', '100.00 Hz', 'radio', 'End'],
      ['cooling', '2.500 K', '3.164 K', 'radio', 'ArrowRight'],
      ['station', '4 of 4', '0 of 4', 'radio', 'End'],
    ]) {
      const lesson = lessons.find((item) => item.lab === id);
      await page.goto('/#course/' + course.id + '/' + lesson.id);
      const readings = lab.locator('.lab-metrics');
      await expect(readings).toContainText(before);
      const control = role === 'radio' ? lab.getByRole(role, { checked: true }) : lab.getByRole(role).nth(index);
      if (typeof key === 'number') {
        for (let i = 0; i < key; i++) await control.press('ArrowRight');
      } else {
        await control.press(key);
      }
      await expect(readings).toContainText(after);
      await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
      await expect(readings).toContainText(before);
    }
  },
);
