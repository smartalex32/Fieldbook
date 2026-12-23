import { expect, test } from '@playwright/test';
import { courseHref } from '../../src/courses.js';
import { expectLessonFigures } from './course-experience.js';
import { labelProblems } from './label-problems.js';

async function expectReadable(page, where) {
  await expect.poll(() => page.locator('.static-illustration > svg:visible, .experiment svg:visible').evaluateAll(labelProblems), where).toEqual([]);
}

/** Takes every slider to both ends, every list through its options and every choice in turn. */
async function sweepControls(page, lab) {
  for (const slider of await lab.getByRole('slider').all()) {
    for (const end of ['Home', 'End']) {
      await slider.press(end);
      await expectReadable(page, end);
    }
  }
  for (const list of await lab.locator('select').all()) {
    for (const value of await list.locator('option').evaluateAll(options => options.map(option => option.value))) {
      await list.selectOption(value);
      await expectReadable(page, value);
    }
  }
  for (const choice of await lab.locator('[aria-pressed], [role="radio"], input[type="radio"], input[type="checkbox"]').all()) {
    if (await choice.isVisible() && await choice.isEnabled()) await choice.click();
    await expectReadable(page, 'choice');
  }
  const next = lab.getByRole('button', { name: /^Next / });
  for (let step = 0; step < 20 && await next.count() === 1 && await next.isEnabled(); step += 1) {
    await next.click();
    await expectReadable(page, 'step ' + step);
  }
}

/** Checks every diagram and lab in a domain, through its controls, on the narrowest phone in dark mode. */
export function checkNarrowVisuals(domain) {
  test.describe(domain.title + ' at the narrowest phone width', () => {
    test.describe.configure({ mode: 'parallel' });
    test.use({ viewport: { width: 320, height: 740 }, hasTouch: true, colorScheme: 'dark', reducedMotion: 'reduce' });

    for (const course of domain.courses) {
      test(course.title + ' keeps the lesson diagrams and lab labels readable', { tag: '@course:' + course.id }, async ({ page }) => {
        test.setTimeout(240_000);
        const swept = new Set();
        for (const lesson of course.lessons) {
          const figure = course.Illustration && lesson.illustration !== false;
          if (!lesson.lab && !figure) continue;
          await test.step(lesson.title, async () => {
            await page.goto('/' + courseHref(course, lesson));
            await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
            if (figure) await expectLessonFigures(page, lesson);
            if (figure) await expect(page.locator('.static-illustration > svg').first()).toBeVisible();
            await page.evaluate(() => document.fonts.ready);
            if (lesson.lab) {
              const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
              await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
              await expectReadable(page, lesson.id);
              if (!swept.has(lesson.lab)) await sweepControls(page, lab);
              swept.add(lesson.lab);
            }
            await expectReadable(page, lesson.id);
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
          });
        }
      });
    }
  });
}
