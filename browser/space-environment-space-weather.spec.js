import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { labelProblems } from './fixtures/label-problems.js';

const course = catalog.coursesById.get('space-environment-space-weather');
const cases = {
  'particle-exposure': ['9,000 per cm²', 12, '12,000 per cm²', '6,000 per cm²', '15,000 per cm²'],
  'solar-irradiance': ['1,361 W/m²', 10, '604.89 W/m²', '5,444 W/m²', '340.25 W/m²'],
};

async function checkLab(lab, id, activate) {
  const [initial, steps, comparison, minimum, maximum] = cases[id];
  const slider = lab.getByRole('slider');
  const result = lab.locator('.lab-stage-badge').last();
  await expect(result).toHaveText(initial);
  // Longer readouts must not wrap the header and move the slider during a drag.
  const sliderOffset = () => slider.evaluate(el => el.getBoundingClientRect().top - el.closest('.experiment').getBoundingClientRect().top);
  const initialOffset = await sliderOffset();
  for (let i = 0; i < steps; i++) await slider.press('ArrowRight');
  await expect(result).toHaveText(comparison);
  await expect(lab.locator('.lab-caption')).toContainText(id === 'particle-exposure' ? 'contribute equally' : '2.25 times');
  for (const [key, expected] of [['Home', minimum], ['End', maximum]]) {
    await slider.press(key);
    await expect(result).toHaveText(expected);
    await expect.poll(sliderOffset).toBeCloseTo(initialOffset, 0);
    await expect.poll(() => lab.locator('.system-drawing svg').evaluateAll(labelProblems)).toEqual([]);
  }
  await activate(lab.getByRole('button', { name: 'Reset lab parameters' }));
  await expect(result).toHaveText(initial);
}

for (const width of [320, 1280]) {
  test.describe('Solar observations at ' + width + 'px', { tag: '@course:' + course.id }, () => {
    test.use({ viewport: { width, height: 820 }, hasTouch: width === 320, reducedMotion: 'reduce' });
    for (const colorScheme of ['light', 'dark']) {
      test('read, enlarge and compare in ' + colorScheme, async ({ page }) => {
        test.setTimeout(90_000);
        await page.emulateMedia({ colorScheme });
        const activate = button => width === 320 ? button.tap() : button.click();
        for (const lesson of course.lessons.slice(0, 6)) {
          await page.goto('/' + courseHref(course, lesson));
          await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
          await expectLessonFigures(page, lesson);
          await page.evaluate(() => document.fonts.ready);
          const pictures = page.locator('.static-illustration > svg, .experiment .system-drawing svg');
          await expect.poll(() => pictures.evaluateAll(labelProblems), lesson.id).toEqual([]);
          for (const open of await page.locator('.expand-figure').all()) {
            await activate(open);
            const dialog = page.getByRole('dialog');
            await activate(dialog.getByRole('button', { name: 'Zoom in on diagram' }));
            const region = dialog.getByRole('region', { name: 'Expanded diagram' });
            await region.press('End');
            await expect.poll(() => region.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
            await expect.poll(() => region.locator('svg').evaluateAll(labelProblems)).toEqual([]);
            await page.keyboard.press('Escape');
            await expect(open).toBeFocused();
          }
          if (lesson.lab) await checkLab(page.locator('.experiment'), lesson.lab, activate);
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
          await expect.poll(() => pictures.evaluateAll(labelProblems)).toEqual([]);
          await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
        }
      });
    }
  });
}
