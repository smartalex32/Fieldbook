import { expect, test } from '@playwright/test';
import { courseHref, courseOverviewHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';

const sensors = catalog.resolveRoute('#domain/sensors').domain.courses;

for (const { width, height, colorScheme, hasTouch } of [
  { width: 1440, height: 900, colorScheme: 'light', hasTouch: false },
  { width: 390, height: 844, colorScheme: 'dark', hasTouch: true },
  { width: 320, height: 760, colorScheme: 'light', hasTouch: true },
]) {
  test.describe(`Sensors & aerospace learner flow at ${width}px`, () => {
    test.use({ viewport: { width, height }, hasTouch, colorScheme, reducedMotion: 'reduce' });

    for (const course of sensors) {
      test(`start ${course.title} and follow its introductory sequence to practice`, async ({ page }) => {
        const main = page.getByRole('main');
        const heading = main.getByRole('heading', { level: 1 });
        const activate = control => hasTouch ? control.tap() : control.press('Enter');
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));

        await page.goto('/' + courseOverviewHref(course));
        await expect(main.getByRole('progressbar')).toHaveAttribute('value', '0');
        const preparation = main.getByRole('region', { name: 'Before you start' });
        for (const item of course.overview.prerequisites.filter(item => item.note)) {
          if (item.comingSoon) {
            const row = preparation.getByRole('listitem').filter({ hasText: item.label });
            await expect(row).toContainText('Coming soon');
            await expect(row.getByRole('link')).toHaveCount(0);
          } else if (item.courseId) {
            const dest = '#course/' + item.courseId + '/' + (item.lessonId ?? 'overview');
            await expect(preparation.getByRole('link', { name: item.label, exact: true })).toHaveAttribute('href', dest);
          }
          await expect(preparation.getByText(item.note, { exact: true })).toBeVisible();
        }
        await activate(main.getByRole('link', { name: 'Start course' }));
        let count = 0;
        for (const lesson of course.lessons) {
          await expect(page).toHaveURL('/' + courseHref(course, lesson));
          await expect(heading).toHaveText(lesson.title);
          if (!lesson.intro) {
            await expect(main.getByRole('heading', { name: 'Practice', exact: true })).toBeVisible();
            break;
          }
          await expect(main.locator('#practice, #knowledge-check, .experiment')).toHaveCount(0);
          const figures = Object.values(lesson.conceptFigures ?? {}).flat().length + (lesson.figureAfter ? 1 : 0);
          const expand = main.getByRole('button', { name: 'Expand diagram' });
          if (figures) await expect(expand).toHaveCount(figures);
          for (let index = 0; index < figures; index++) await expect(expand.nth(index)).toBeVisible();
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
          await activate(main.getByRole('link', { name: 'Next lesson' }));
          count++;
        }
        await page.goto('/' + courseOverviewHref(course));
        await page.reload();
        await expect(main.getByRole('progressbar')).toHaveAttribute('value', String(count));
        await expect(main.getByRole('link', { name: 'Resume learning' })).toHaveAttribute('href', courseHref(course, course.lessons[count]));
        await page.goto('/' + courseHref(course));
        const bookmarked = course.lessonsById.get(course.defaultLessonId) ?? course.lessons[0];
        await expect(heading).toHaveText(bookmarked.title);
        expect(errors).toEqual([]);
      });
    }
  });
}

for (const width of [320, 1440]) {
  for (const colorScheme of ['light', 'dark']) {
    test(`planned preparation wraps at ${width}px in ${colorScheme} with enlarged text`, async ({ browser, baseURL }) => {
      const hasTouch = width <= 390;
      const page = await browser.newPage({
        baseURL, viewport: { width, height: 800 }, colorScheme, hasTouch, reducedMotion: 'reduce',
      });
      try {
        await page.goto('/browser/fixtures/?data=worst#course/calibration-references/overview');
        await page.addStyleTag({ content: `
          .preparation-list li, .preparation-note { font-size: 22px }
          .curriculum-unit h3 { font-size: 14px }
        ` });
        const main = page.getByRole('main');
        const preparation = main.getByRole('region', { name: 'Before you start' });
        await expect(preparation.getByText('Coming soon', { exact: true })).toBeVisible();
        await expect(preparation.getByRole('link')).toHaveCount(0);
        await expect(preparation.getByRole('listitem')).toHaveCount(2);
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        const secondLesson = main.getByRole('link', { name: 'Field telemetry calibration reference 1', exact: true });
        if (hasTouch) await secondLesson.tap();
        else await secondLesson.press('Enter');
        await expect(main.getByRole('heading', { level: 1 })).toHaveText('Field telemetry calibration reference 1');
        await expect(main.getByRole('button', { name: 'Mark complete' })).toBeVisible();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      } finally {
        await page.close();
      }
    });
  }
}
