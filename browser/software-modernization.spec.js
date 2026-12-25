import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

const id = 'software-modernization';
const base = '/#course/' + id;
checkCourseExperience(id, { checkConsole: true });
const course = catalog.coursesById.get(id);

async function fits(page, width) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
}

for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
  test('Software Modernization preparation and figure order at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const main = page.getByRole('main');
    for (const { lessons } of course.curriculum.flatMap(group => group.units)) {
      const [intro] = lessons;
      const practice = lessons.find(lesson => !lesson.intro);
      await page.goto('/' + courseHref(course, practice));
      const preparation = (await openCourseUnits(page)).getByRole('link', { name: intro.title, exact: true });
      await expect(preparation).toHaveAttribute('href', courseHref(course, intro));
      await preparation.press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(intro.title);
      for (const next of lessons.slice(1, lessons.indexOf(practice) + 1)) {
        await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(next.title);
      }
    }
    await page.goto(base + '/recover-architecture');
    const map = main.getByRole('img', { name: 'The fee path now and as proposed' });
    await expect(map).toBeVisible();
    const recovered = await map.getByText('Now, as recovered').boundingBox();
    const proposed = await map.getByText('Next, as proposed').boundingBox();
    const report = await map.getByText('Day-end report').first().boundingBox();
    expect(report.y > recovered.y && proposed.y > report.y + report.height).toBe(true);
    await fits(page, width);
  });
}

for (const width of [320, 1280]) {
  test('Software Modernization overview and capstone give direct preparation at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(base + '/overview');
    const main = page.getByRole('main');
    const preparation = main.getByRole('region', { name: 'Before you start' });
    const destinations = [
      '#course/software-architecture-system-design/modules-and-dependencies',
      '#course/software-testing-quality-engineering/partitions-boundaries',
      '#course/devsecops-ci-cd/deployment-recovery',
    ];
    await expect(preparation.getByRole('link')).toHaveCount(destinations.length);
    for (const href of destinations) {
      await expect(preparation.locator('a[href="' + href + '"]')).toBeVisible();
    }
    const capstone = '/' + assessmentHref(course, course.capstone);
    for (const [label, destination, example] of [
      ['Java fee runner', 'upgrade-the-java-runtime', 'FeeQuote divergent'],
      ['TypeScript notice runner', 'migrate-javascript-to-typescript', 'notice-check.mjs divergent'],
    ]) {
      await page.goto(capstone);
      await main.getByRole('link', { name: label }).click();
      await expect(page).toHaveURL(base + '/' + destination);
      await expect(main.locator('pre').filter({ hasText: example })).toBeVisible();
    }
    await page.goto(capstone);
    await main.getByRole('link', { name: 'Course sources', exact: true }).click();
    await expect(page).toHaveURL(base + '/sources');
    await main.getByText('Harbour Workshop source files', { exact: true }).click();
    await expect(main.locator('pre').filter({ hasText: 'java FeeQuote.java divergent' })).toBeVisible();
    await expect(main.locator('pre').filter({ hasText: 'node notice-check.mjs divergent' })).toBeVisible();
    await fits(page, width);

    await page.goto(capstone);
    await main.getByRole('link', { name: 'Recover after a cutover', exact: true }).click();
    await expect(page).toHaveURL(base + '/recover-after-cutover');
    for (const operation of ['K41', 'K42', 'K43, commit found', 'K43, no commit']) {
      await expect(main.getByRole('cell', { name: operation, exact: true })).toBeVisible();
    }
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
      const comparison = lab.getByRole('combobox', { name: 'Boundary observation' });
      const recordShadow = () => button('Record shadow window').press('Enter');
      const recordCandidate = () => button('Record candidate cohort window').press('Enter');
      await expect(comparison).toHaveValue('divergent');
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await button('Start shadow').press('Enter');
      await button('Attempt canary').press('Enter');
      await expect(status).toContainText('Record the shadow window');
      await recordShadow();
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
      await recordShadow();
      await button('Attempt canary').press('Enter');
      await expect(status).toContainText('Promotion held');
      await expect(lab.getByRole('row', { name: /Fee for 12.345/ })).toContainText('Indeterminate');
      await comparison.selectOption('matching');
      await recordShadow();
      await button('Attempt canary').press('Enter');
      await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 10 percent/i);
      await expect(comparison).toHaveValue('missing');
      await comparison.selectOption('matching');
      await button('Attempt cutover').press('Enter');
      await expect(status).toContainText('Record the candidate cohort window');
      await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 10 percent/i);

      const compatibility = lab.getByRole('checkbox', { name: /earlier path can read/i });
      await compatibility.press('Space');
      await recordCandidate();
      await button('Attempt cutover').press('Enter');
      await expect(status).toContainText('Promotion blocked');
      await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 10 percent/i);
      await button('Request rollback').press('Enter');
      await expect(status).toContainText('Rollback blocked');
      await compatibility.press('Space');
      await button('Request rollback').press('Enter');
      await expect(status).toContainText('Rolled back');
      await expect(button('Attempt canary')).toBeFocused();
      await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 0 percent/i);
      await button('Attempt canary').press('Enter');
      await expect(status).toContainText('Record the shadow window');
      await comparison.selectOption('matching');
      await recordShadow();
      await button('Attempt canary').press('Enter');
      await comparison.selectOption('matching');
      await recordCandidate();
      await button('Attempt cutover').press('Enter');
      await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 100 percent/i);
      await button('Attempt retirement').press('Enter');
      await expect(status).toContainText('Retirement held');
      await lab.getByRole('checkbox', { name: /All consumers verified/ }).press('Space');
      await button('Attempt retirement').press('Enter');
      await expect(button('Retirement complete')).toBeDisabled();
      await expect(button('Request rollback')).toBeFocused();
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
      const dataStatus = data.getByRole('status');
      const writer = data.getByRole('combobox', { name: 'Assumed active writer' });
      await action('Expand fields');
      await expect(data.getByRole('button', { name: 'Copy from text' })).toBeFocused();
      await data.locator('summary').press('Enter');
      await action('Compare by key');
      await expect(data.getByRole('row', { name: /R2/ })).toContainText('Indeterminate');
      await action('Copy from text');
      await action('Compare by key');
      await writer.selectOption('compatible');
      await action('Promote reads');
      await expect(dataStatus).toContainText('Observe a compatible writer edit');
      await writer.selectOption('earlier');
      await action('Apply late edit');
      await action('Compare by key');
      await action('Promote reads');
      await expect(dataStatus).toContainText('Promotion blocked');
      await expect(data.getByRole('row', { name: /R2/ })).toContainText('Divergence');
      await writer.selectOption('compatible');
      await action('Apply late edit');
      await action('Promote reads');
      await expect(dataStatus).toContainText('Obtain a current comparison');
      await action('Compare by key');
      await action('Promote reads');
      await expect(dataStatus).toContainText('Read promotion approved');
      await expect(dataStatus).toBeFocused();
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
    await lab.getByRole('button', { name: 'Record shadow window' }).tap();
    await lab.getByRole('button', { name: 'Attempt canary' }).tap();
    await expect(lab.getByRole('row', { name: /Notice with explicit zero/ })).toContainText('Divergence');
    const observation = lab.getByRole('combobox', { name: 'Boundary observation' });
    await observation.selectOption('matching');
    await lab.getByRole('button', { name: 'Record shadow window' }).tap();
    await lab.getByRole('button', { name: 'Attempt canary' }).tap();
    await lab.getByRole('button', { name: 'Attempt cutover' }).tap();
    await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 10 percent/i);
    await observation.selectOption('matching');
    await lab.getByRole('button', { name: 'Record candidate cohort window' }).tap();
    await lab.getByRole('button', { name: 'Attempt cutover' }).tap();
    await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 100 percent/i);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(lab.getByRole('combobox', { name: 'Candidate case' })).toHaveValue('fee');
    await expect(lab.getByRole('img')).toHaveAccessibleName(/candidate share 0 percent/i);
    await fits(page, device.viewport.width);

    await page.goto(base + '/migrate-data-formats');
    const data = page.getByRole('region', { name: 'Notice Data', exact: true });
    const tap = name => data.getByRole('button', { name, exact: true }).tap();
    await tap('Expand fields');
    await tap('Copy from text');
    await tap('Compare by key');
    await data.getByRole('combobox', { name: 'Assumed active writer' }).selectOption('compatible');
    await tap('Promote reads');
    await expect(data.getByRole('status')).toContainText('Observe a compatible writer edit');
    await tap('Apply late edit');
    await tap('Compare by key');
    await tap('Promote reads');
    await expect(data.getByRole('status')).toContainText('Read promotion approved');
    await fits(page, device.viewport.width);
  } finally {
    await page.close();
  }
});
