import { expect, test } from '@playwright/test';
import course from '../src/courses/infrastructure-cloud-architecture/course.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { labelProblems } from './fixtures/label-problems.js';

const base = '/#course/' + course.id + '/';
test.describe(course.id, () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, reducedMotion: 'reduce' });
  for (const colorScheme of ['light', 'dark']) {
    test('Alder Basin diagrams and lab labels in ' + colorScheme, async ({ page }) => {
      test.setTimeout(90_000);
      await page.emulateMedia({ colorScheme });
      for (const lesson of course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons))) {
        await page.goto(base + lesson.id);
        await expect(page.locator('main h1')).toHaveText(lesson.title);
        await expectLessonFigures(page, lesson);
        if (lesson.lab) await expect(page.locator('.experiment svg[role=img]').first()).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        const drawings = page.locator('.static-illustration > svg:visible, .experiment svg:visible');
        await expect.poll(() => drawings.evaluateAll(labelProblems), { message: lesson.id }).toEqual([]);
      }
    });
  }

  test('a queue, a copy and a tile deadline can each change the decision', async ({ page }) => {
    const lab = page.locator('.experiment');
    const choose = (name, value) => lab.getByRole('combobox', { name, exact: true }).selectOption(value);
    const metrics = lab.locator('.lab-metrics');
    await page.goto(base + 'regions-zones');
    await expect(metrics).toContainText('0 of 6');
    await choose('Queue', 'Survives either');
    await expect(metrics).toContainText('3 of 6');
    await choose('Zone lost', 'None');
    await expect(metrics).toContainText('6 of 6');
    await expect(lab).toContainText('All 6 workers have a path to the queue.');
    await page.goto(base + 'infrastructure-as-code');
    await expect(metrics).toContainText('0 of 12');
    await choose('Route', 'Old');
    await expect(metrics).toContainText('0 of 12');
    await choose('Verified copy', 'Yes');
    await expect(metrics).toContainText('12 of 12');
    await expect(lab).toContainText('Before switching, check for tiles written since the copy');
    await page.goto(base + 'architecture-decision');
    await expect(metrics).toContainText('Pass');
    await expect(lab.locator('.lab-stage-plot')).toContainText('4 tiles can wait');
    await choose('Tiles may wait', 'No');
    await expect(metrics).toContainText('Fail');
    await expect(lab.locator('.lab-stage-plot')).toContainText('4 tiles miss the deadline');
    await choose('Design', 'Owned');
    await expect(metrics).toContainText('Pass');
    await choose('Design', 'Cloud');
    await choose('Link', 'Up');
    await expect(metrics).toContainText('Forbidden');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(metrics).toContainText('Pass');
  });

  test('the return path, name lookup and first remote win are visible in the plots', async ({ page }) => {
    const lab = page.locator('.experiment');
    const plot = lab.locator('.lab-stage-plot');
    await page.goto(base + 'cloud-network-topology');
    await expect(plot.getByRole('img')).toHaveAccessibleName(/reply goes back through the application/);
    await lab.getByRole('checkbox', { name: 'Portal DNS resolves' }).press('Space');
    await expect(plot).toContainText('Blocked at DNS lookup');
    await expect(plot).not.toContainText('Tile returned');

    await page.goto(base + 'specialised-compute');
    const link = lab.getByRole('slider', { name: 'Link rate (Gbit/s)' });
    await expect(link).toHaveValue('0.4');
    await link.press('ArrowRight');
    await expect(plot).toContainText('1 min left');
    await lab.getByRole('slider', { name: 'Queue wait (min)' }).press('ArrowRight');
    await expect(plot).not.toContainText('min left');
    await expect(plot).toContainText('Remote · 35 min');
  });

  test('recovery distinguishes no path, capacity and backup age', async ({ page }) => {
    await page.goto(base + 'recovery-objectives');
    const lab = page.locator('.experiment');
    const metrics = lab.locator('.lab-metrics');
    const scenario = lab.getByRole('combobox');
    await lab.getByRole('slider', { name: /Sustained/ }).press('Home');
    await expect(metrics).toContainText('Unavailable');
    await lab.getByRole('slider', { name: /Backup/ }).press('Home');
    await expect(metrics).toContainText('10 min');
    await scenario.selectOption('pool-loss');
    await lab.getByRole('slider').press('Home');
    await expect(metrics).toContainText('Capacity shortfall90 requests/s');
    await lab.getByRole('slider').press('End');
    await expect(metrics).toContainText('Surviving capacity180 requests/s');
  });
});
