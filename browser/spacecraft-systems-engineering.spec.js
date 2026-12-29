import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';

const course = catalog.coursesById.get('spacecraft-systems-engineering');

test.describe('Spacecraft Systems Engineering interactions', () => {
  async function openLab(page, lessonId) {
    const lesson = course.lessonsById.get(lessonId);
    await page.goto('/' + courseHref(course, lesson));
    const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
    await expect(lab.locator('.spacecraft-controls').first()).toBeVisible();
    return lab;
  }

  test('signed slews preserve overshoot and reset restores the forward slew', async ({ page }) => {
    const lab = await openLab(page, 'rigid-body-attitude-dynamics');
    const requested = lab.getByRole('slider', { name: 'Requested angle' });
    const overshoot = lab.locator('dl div').filter({ hasText: 'Overshoot along the target direction' }).locator('dd');
    const forward = await overshoot.textContent();
    await requested.fill('-30');
    await expect(requested).toHaveAttribute('aria-valuetext', '-30 °');
    await expect(overshoot).toHaveText(forward);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(requested).toHaveValue('30');
  });

  test('the displayed shared-path survival reflects the common-cause rate', async ({ page }) => {
    const lab = await openLab(page, 'reliability-and-redundancy');
    const rate = lab.getByRole('slider', { name: 'Common-cause failure rate' });
    const survival = lab.locator('dl div').filter({ hasText: 'Shared path survival' }).locator('dd');
    await expect(survival).toHaveText('95.7%');
    await rate.press('Home');
    await expect(survival).toHaveText('100.0%');
  });

  test('disabling the default heater lowers the minimum temperature and removes its load', async ({ page }) => {
    const lab = await openLab(page, 'heaters-and-thermal-transients');
    const minimum = lab.locator('dl div').filter({ hasText: 'Lowest temperature' }).locator('dd');
    const power = lab.locator('dl div').filter({ hasText: 'Average heater draw' }).locator('dd');
    await expect(minimum).toHaveText('10.0 °C');
    await expect(power).toHaveText('2.48 W');
    await lab.getByRole('combobox', { name: 'Survival heater' }).selectOption('off');
    await expect(minimum).toHaveText('5.0 °C');
    await expect(power).toHaveText('0.00 W');
  });

  test('the structure lab uses the selected material’s strength basis', async ({ page }) => {
    const lab = await openLab(page, 'strength-and-margins-of-safety');
    const material = lab.getByRole('combobox', { name: 'Illustrative material' });
    await expect(lab.locator('dt').getByText('Yield margin of safety')).toBeVisible();
    await material.selectOption('cfrp');
    await expect(lab.locator('dt').getByText('Ultimate margin of safety')).toBeVisible();
    await lab.getByText('Inspect exact model values', { exact: true }).press('Enter');
    await expect(lab.getByRole('row', { name: /Typical ultimate comparison/ })).toHaveText(/500\.00.*MPa/);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(material).toHaveValue('aluminium');
  });

  test('the coupled trade reflects array, battery and contact effects in the same budget', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    const lab = await openLab(page, 'coupled-resource-trade');
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await expect(lab.getByText('All five checks pass', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Solar array area' }).fill('0.35');
    await lab.getByText('Inspect exact model values', { exact: true }).press('Enter');
    const region = lab.getByRole('region', { name: 'Inspect exact model values' });
    const table = region.getByRole('table');
    for (const label of ['Array power', 'Depth of discharge']) {
      const check = table.getByRole('row').filter({ has: page.getByRole('rowheader', { name: label, exact: true }) });
      await expect(check.getByText('Fail', { exact: true })).toBeVisible();
    }
    await region.press('End');
    await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await lab.getByRole('slider', { name: 'Imaging per orbit' }).fill('10');
    await expect(lab.locator('dl div').filter({ hasText: 'Binding check' })).toContainText('Daily downlink capacity');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('keyboard users can change the bus path emphasis and pan the expanded figure', async ({ page }) => {
    await page.goto('/' + courseHref(course, course.lessonsById.get('payload-and-bus')));
    const main = page.getByRole('main');
    const allPaths = main.getByRole('radio', { name: 'All paths' });
    await allPaths.press('ArrowRight');
    const power = main.getByRole('radio', { name: 'Electrical power' });
    await expect(power).toBeChecked();
    await expect(power).toBeFocused();

    const expand = main.getByRole('button', { name: 'Expand diagram' });
    await expand.press('Enter');
    await page.getByRole('button', { name: 'Zoom in on diagram' }).press('Enter');
    await page.getByRole('region', { name: 'Expanded diagram' }).press('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(expand).toBeFocused();
  });

  test('battery equation defines usable depth and eclipse duration for the learner', async ({ page }) => {
    const lesson = course.lessonsById.get('batteries-and-depth-of-discharge');
    await page.goto('/' + courseHref(course, lesson));
    const equation = page.locator('#concepts .equation-trigger').filter({
      has: page.locator('annotation').filter({ hasText: 'C \\ge P_e' }),
    });
    await equation.press('Enter');
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toContainText('Permitted discharge as a fraction of capacity.');
    await expect(tooltip).toContainText('Eclipse duration in hours for this formula.');
    await page.keyboard.press('Escape');
    await expect(equation).toBeFocused();
  });
});
