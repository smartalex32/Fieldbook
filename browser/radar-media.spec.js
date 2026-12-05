import { expect, test } from '@playwright/test';
import { curriculum } from '../src/courses/radar/content/curriculum.js';
import { lessonDiagrams } from '../src/courses/radar/illustrations/lesson-diagrams.js';
import { lessonModels } from '../src/courses/radar/labs/lesson-models.js';

const lessons = curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));

function clippedLabels(figure) {
  return figure.evaluate(svg => {
    const bounds = svg.getBoundingClientRect();
    return Array.from(svg.querySelectorAll('text')).flatMap(label => {
      const box = label.getBoundingClientRect();
      const outside = box.left < bounds.left - 1 || box.right > bounds.right + 1
        || box.top < bounds.top - 1 || box.bottom > bounds.bottom + 1;
      return outside ? [label.textContent] : [];
    });
  });
}

for (const { width, colorScheme } of [{ width: 320, colorScheme: 'dark' }, { width: 1280, colorScheme: 'light' }]) {
  test(`every Radar lesson renders distinct, usable media at ${width}px in ${colorScheme}`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const figures = new Map();
    await page.goto('/#course/radar/' + lessons[0].id);

    for (const lesson of lessons) {
      await page.evaluate(id => { window.location.hash = 'course/radar/' + id; }, lesson.id);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
      const figure = page.locator('.static-illustration > svg');
      await expect(figure, lesson.id).toBeVisible();
      const title = await figure.locator('title').textContent();
      expect(figures.get(title), `${lesson.id} reuses the illustration "${title}"`).toBeUndefined();
      figures.set(title, lesson.id);
      if (lessonDiagrams[lesson.id]) {
        await expect.poll(() => clippedLabels(figure), { message: lesson.id }).toEqual([]);
      }

      const lab = page.locator('.experiment');
      await expect(lab.locator('.experiment-body > .lab-loading')).toHaveCount(0);
      await expect(lab.locator('.experiment-body > :not([role=status], .lab-prompt, .lab-model-note)')).toBeVisible();
      const model = lessonModels[lesson.id];
      if (model) {
        await expect(lab.getByRole('heading', { name: model.title })).toBeVisible();
        await expect.poll(() => clippedLabels(lab.locator('.lab-figure svg')), { message: lesson.id }).toEqual([]);
        const { name, initial, min, max } = model.controls[0];
        const slider = lab.getByRole('slider', { name });
        await expect(slider).toHaveValue(String(initial));
        await slider.press(initial === max ? 'Home' : 'End');
        await expect(slider).toHaveValue(String(initial === max ? min : max));
        await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
        await expect(slider).toHaveValue(String(initial));
      }
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: lesson.id }).toBe(width);
    }
    expect(errors).toEqual([]);
  });
}
