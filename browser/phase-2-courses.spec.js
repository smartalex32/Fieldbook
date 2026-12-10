import { expect, test } from '@playwright/test';
import { catalog, courses } from '../src/courses.js';

test.describe.configure({ mode: 'parallel' });

const phaseTwoIds = [
  'applied-engineering-mathematics',
  'probability-statistics-data-analysis',
  'digital-signal-processing',
  'modeling-simulation',
  'systems-engineering',
];

const courseTags = phaseTwoIds.map(id => `@course:${id}`);

test('the five courses are reachable through the catalog and prerequisite links', { tag: courseTags }, async ({ page }) => {
  const main = page.getByRole('main');
  for (const id of phaseTwoIds) {
    await page.goto('/#domain/' + catalog.domainOf(catalog.coursesById.get(id)).id);
    await expect(main.locator('.course-card[href="#course/' + id + '/overview"]')).toBeVisible();
  }
  await page.goto('/#domain/simulation-computing');
  await main.getByRole('link', { name: 'Modeling & Simulation', exact: true }).click();
  await main.getByRole('link', { name: 'Review sampling variability before comparing replications' }).click();
  await expect(page).toHaveURL('/#course/probability-statistics-data-analysis/sampling-distributions');
  await expect(main.getByRole('button', { name: 'Mark complete' })).toBeVisible();
});

for (const course of courses.filter(({ id }) => phaseTwoIds.includes(id))) {
  for (const width of [320, 1280]) {
    for (const theme of ['light', 'dark']) {
      test(`${course.title} at ${width}px in ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 740 });
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        const base = '/#course/' + course.id;
        const main = page.getByRole('main');
        const fits = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

        await page.goto(base + '/overview');
        await expect(main.getByRole('heading', { name: course.title, level: 1 })).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(main.getByRole('progressbar')).toHaveAttribute('max', String(course.lessons.length));
        await main.getByRole('link', { name: 'Start course' }).click();
        await expect(page).toHaveURL(base + '/' + course.lessons[0].id);
        await fits();

        for (const [index, lesson] of course.lessons.entries()) {
          if (index > 0) await page.goto(base + '/' + lesson.id);
          await expect(main.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
          if (lesson.figureAfter || (course.Illustration && lesson.illustration !== false)) {
            const figure = main.locator('.static-illustration').first();
            await expect(figure).toBeVisible();
          }
          if (lesson.lab) {
            const lab = main.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
            const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
            await expect(reset).toBeVisible();
            await expect(lab.getByText('Loading lab…')).toHaveCount(0);
            await reset.press('Enter');
          }
          await expect(main.locator('.katex-error')).toHaveCount(0);
          await fits();
        }

        await page.goto(base + '/reference');
        await expect(main.getByRole('heading', { name: 'Glossary', exact: true })).toBeVisible();
        await fits();
        await main.getByRole('link', { name: 'Read course sources' }).click();
        await expect(page).toHaveURL(base + '/sources');
        await expect(main.locator('.source-document').first()).toBeVisible();
        await fits();

        await page.goto(base + '/assessment/' + course.capstone.id);
        await expect(main.getByRole('heading', { name: 'Evidence to include' })).toBeVisible();
        await expect(main.getByRole('button', { name: 'Check answers' })).toBeDisabled();
        await fits();
        expect(errors).toEqual([]);
      });
    }
  }
}
