import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

const id = 'engineering-economics';
const path = lesson => `/#course/${id}/${lesson}`;
const metric = (lab, title) => lab.getByText(title, { exact: true }).locator('xpath=following-sibling::dd');

checkCourseExperience(id, { checkConsole: true });
checkCoursePictures(catalog.coursesById.get(id));

test('discount timing and multiple return roots change the visible economics', async ({ page }) => {
  await page.goto(path('discount-and-compound'));
  const discount = page.getByRole('region', { name: 'Compare the timing of receipts' });
  await expect(metric(discount, 'Present value')).toHaveText('101.51');
  await discount.getByRole('combobox', { name: 'Receipt timing' }).selectOption('start');
  await expect(metric(discount, 'First receipt')).toHaveText('Year 0');
  await expect(metric(discount, 'Present value')).toHaveText('106.59');
  await discount.getByRole('slider', { name: 'Annual discount rate' }).press('Home');
  await expect(metric(discount, 'Present value')).toHaveText('120.00');
  await discount.locator('summary').filter({ hasText: 'Inspect the discount ledger' }).press('Enter');
  await expect(discount.getByRole('region', { name: 'Inspect the discount ledger' }).getByRole('row', { name: '0 20.00 1.0000 20.00' })).toBeVisible();
  await discount.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(metric(discount, 'Present value')).toHaveText('101.51');

  await page.goto(path('internal-rate-of-return'));
  const profile = page.getByRole('region', { name: 'Inspect an NPV profile and its roots' });
  await expect(metric(profile, 'IRR in 0% to 40%')).toHaveText('10.0% and 20.0%');
  await expect(metric(profile, 'NPV at chosen rate')).toHaveText('0.19');
  await profile.getByRole('slider', { name: 'Annual discount rate' }).press('End');
  await expect(metric(profile, 'NPV at chosen rate')).toHaveText('−3.06');
  await profile.getByRole('combobox', { name: 'Cash-flow case' }).selectOption('conventional');
  await expect(metric(profile, 'IRR in 0% to 40%')).not.toContainText(' and ');
});

for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
  test(`pump ledgers and switching decisions stay usable at ${width}px in ${colorScheme}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto(path('build-life-cycle-cost'));
    const lifecycle = page.getByRole('region', { name: 'Compare pump life-cycle ledgers' });
    await expect(metric(lifecycle, 'Standard present cost')).toHaveText('247.46');
    await expect(metric(lifecycle, 'Efficient present cost')).toHaveText('232.15');
    const rate = lifecycle.getByRole('slider', { name: 'Annual discount rate' });
    expect((await rate.boundingBox()).height).toBeGreaterThanOrEqual(24);
    await lifecycle.getByRole('combobox', { name: 'Detailed ledger' }).selectOption('efficient');
    await lifecycle.locator('summary').filter({ hasText: 'Inspect the efficient pump ledger' }).press('Enter');
    await expect(lifecycle.getByRole('table').getByRole('row', { name: /^6 / })).toContainText('17.00');
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width === 320) {
      const ledger = lifecycle.getByRole('region', { name: 'Inspect the efficient pump ledger' });
      await ledger.press('ArrowRight');
      expect(await ledger.evaluate(region => region.scrollLeft)).toBeGreaterThan(0);
      await ledger.press('End');
      await expect.poll(() => ledger.evaluate(region => region.scrollWidth - region.clientWidth - region.scrollLeft)).toBeCloseTo(0, 0);
      await ledger.press('Home');
      expect(await ledger.evaluate(region => region.scrollLeft)).toBe(0);
    }
    await lifecycle.getByRole('slider', { name: 'Study period' }).press('Home');
    await expect(lifecycle.getByRole('table').getByRole('row', { name: /^6 / })).toHaveCount(0);
    await lifecycle.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(metric(lifecycle, 'Efficient present cost')).toHaveText('232.15');

    await page.goto(path('sensitivity-and-switching'));
    const switching = page.getByRole('region', { name: 'Find the pump cost switching price' });
    await expect(metric(switching, 'Switching multiplier')).toHaveText('0.605×');
    await expect(metric(switching, 'Model preference')).toHaveText('Efficient pump');
    await switching.getByRole('slider', { name: 'Energy price multiplier' }).press('Home');
    await expect(metric(switching, 'Model preference')).toHaveText('Standard pump');
    await switching.locator('summary').filter({ hasText: 'Inspect selected price scenarios' }).press('Enter');
    await expect(switching.getByRole('table').getByRole('row', { name: /^Break-even price / })).toContainText('0.00');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await page.goto(path('keeping-or-replacing'));
    const replacement = page.getByRole('region', { name: 'Compare defender and challenger costs' });
    await expect(metric(replacement, 'First-year defender minus challenger')).toHaveText('−1.11');
    await replacement.getByRole('slider', { name: 'Annual discount rate' }).press('Home');
    await expect(metric(replacement, 'First-year defender minus challenger')).toHaveText('0.00 · equal, retain');
    await expect(metric(replacement, 'First year defender costs more')).toHaveText('2');
  });
}

test('the replacement rate control and reset work with phone touch', async ({ browser, browserName, baseURL }) => {
  const device = devices[browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7'];
  const page = await browser.newPage({ ...device, baseURL, colorScheme: 'dark', reducedMotion: 'reduce' });
  try {
    await page.goto(path('keeping-or-replacing'));
    const lab = page.getByRole('region', { name: 'Compare defender and challenger costs' });
    const slider = lab.getByRole('slider', { name: 'Annual discount rate' });
    await expect(metric(lab, 'Challenger annual cost')).toHaveText('22.36');
    const { width, height } = await slider.boundingBox();
    expect(height).toBeGreaterThanOrEqual(44);
    await slider.tap({ position: { x: width - 3, y: height / 2 } });
    await expect(slider).toHaveValue('12');
    await expect(metric(lab, 'Challenger annual cost')).not.toHaveText('22.36');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(slider).toHaveValue('5');
    await expect(metric(lab, 'Challenger annual cost')).toHaveText('22.36');
  } finally {
    await page.close();
  }
});
