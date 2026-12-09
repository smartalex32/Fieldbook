import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { courseHref } from '../src/catalog.js';
import { checkCourseExperience } from './fixtures/course-experience.js';

const id = 'software-modernization';
const base = '/#course/' + id;
checkCourseExperience(id, { checkConsole: true });

async function fits(page, width) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
}

for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
  test('Software Modernization preparation and figure order at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const course = catalog.coursesById.get(id);
    const main = page.getByRole('main');
    for (const { lessons } of course.curriculum.flatMap(group => group.units)) {
      const [intro] = lessons;
      const practice = lessons.find(lesson => !lesson.intro);
      await page.goto('/' + courseHref(course, practice));
      const preparation = main.locator('.lesson-preparation').getByRole('link', { name: intro.title, exact: true });
      await expect(preparation).toHaveAttribute('href', courseHref(course, intro));
      await preparation.press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(intro.title);
      for (const next of lessons.slice(1, lessons.indexOf(practice) + 1)) {
        await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(next.title);
      }
    }
    await page.goto(base + '/recover-architecture');
    const first = main.getByRole('img', { name: 'Before · recovered fee path' });
    const second = main.getByRole('img', { name: 'After · proposed fee interface' });
    await expect(second).toBeVisible();
    const a = await first.boundingBox();
    const b = await second.boundingBox();
    expect(width === 320 ? b.y > a.y + a.height : b.x > a.x + a.width).toBe(true);
    await fits(page, width);
  });
}

for (const width of [320, 1280]) {
  for (const colorScheme of ['light', 'dark']) {
    test('Software Modernization gates reject, recover and reset at ' + width + 'px in ' + colorScheme, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + '/gate-the-cutover');
      const lab = page.getByRole('region', { name: 'Workshop Cutover', exact: true });
      const button = name => lab.getByRole('button', { name, exact: true });
      const status = lab.getByRole('status');
      const comparison = lab.getByRole('combobox', { name: 'Comparison evidence' });
      await expect(comparison).toHaveValue('divergent');
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await button('Start shadow').press('Enter');
      await button('Attempt canary').press('Enter');
      await expect(button('Attempt canary')).toBeFocused();
      await expect(status).toContainText('Promotion blocked');
      await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 0 percent/i);
      await expect(lab.getByRole('row', { name: /Fee for 12.345/ })).toContainText('Divergence');
      const table = lab.getByRole('region', { name: 'Cutover comparison table' });
      await table.press('ArrowRight');
      await expect(table).toBeFocused();
      await expect.poll(() => table.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);

      await comparison.selectOption('missing');
      await button('Attempt canary').press('Enter');
      await expect(status).toContainText('Promotion held');
      await expect(lab.getByRole('row', { name: /Fee for 12.345/ })).toContainText('Indeterminate');
      await comparison.selectOption('matching');
      await button('Attempt canary').press('Enter');
      await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 10 percent/i);

      const compatibility = lab.getByRole('checkbox', { name: /Earlier path can read/ });
      await compatibility.press('Space');
      await button('Attempt cutover').press('Enter');
      await expect(status).toContainText('Promotion blocked');
      await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 10 percent/i);
      await button('Request rollback').press('Enter');
      await expect(status).toContainText('Rollback blocked');
      await compatibility.press('Space');
      await button('Request rollback').press('Enter');
      await expect(status).toContainText('Rolled back');
      await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 0 percent/i);
      await button('Attempt canary').press('Enter');
      await button('Attempt cutover').press('Enter');
      await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 100 percent/i);
      await button('Attempt retirement').press('Enter');
      await expect(status).toContainText('Retirement held');
      await lab.getByRole('checkbox', { name: /All consumers verified/ }).press('Space');
      await button('Attempt retirement').press('Enter');
      await expect(button('Retirement complete')).toBeDisabled();
      await button('Request rollback').press('Enter');
      await expect(status).toContainText('earlier route is retired');
      await fits(page, width);
      await button('Reset lab parameters').press('Enter');
      await expect(button('Reset lab parameters')).toBeFocused();
      await expect(comparison).toHaveValue('divergent');

      await page.goto(base + '/migrate-data-formats');
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      const data = page.getByRole('region', { name: 'Notice Data', exact: true });
      const action = name => data.getByRole('button', { name, exact: true }).press('Enter');
      await action('Expand fields');
      await data.locator('summary').press('Enter');
      await action('Compare by key');
      await expect(data.getByRole('row', { name: /R2/ })).toContainText('Indeterminate');
      await action('Copy from text');
      await action('Apply late edit');
      await action('Compare by key');
      await action('Promote reads');
      await expect(data.getByRole('status')).toContainText('Promotion blocked');
      await expect(data.getByRole('row', { name: /R2/ })).toContainText('Divergence');
      await data.getByRole('combobox').selectOption('compatible');
      await action('Apply late edit');
      await action('Compare by key');
      await action('Promote reads');
      await expect(data.getByRole('status')).toContainText('Read promotion approved');
      await expect(data.getByRole('row', { name: /R2/ })).toContainText('Match');
      await fits(page, width);
      expect(errors).toEqual([]);
    });
  }
}

test('Software Modernization switches cases and resets on a touch viewport', async ({ browser, browserName, baseURL }) => {
  const device = devices[browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7'];
  const page = await browser.newPage({
    ...device, isMobile: browserName !== 'firefox',
    baseURL, colorScheme: 'dark', reducedMotion: 'reduce',
  });
  try {
    await page.goto(base + '/gate-the-cutover');
    const lab = page.getByRole('region', { name: 'Workshop Cutover', exact: true });
    await lab.getByRole('combobox', { name: 'Candidate case' }).selectOption('notice');
    await lab.getByRole('button', { name: 'Start shadow' }).tap();
    await lab.getByRole('button', { name: 'Attempt canary' }).tap();
    await expect(lab.getByRole('row', { name: /Notice with explicit zero/ })).toContainText('Divergence');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(lab.getByRole('combobox', { name: 'Candidate case' })).toHaveValue('fee');
    await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 0 percent/i);
    await fits(page, device.viewport.width);
  } finally {
    await page.close();
  }
});
