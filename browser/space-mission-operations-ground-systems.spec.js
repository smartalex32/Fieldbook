import { expect, test } from '@playwright/test';

const courseRoute = '/#course/space-mission-operations-ground-systems/';
const scheduleRoute = courseRoute + 'station-scheduling';

for (const { width, colorScheme, enlarged } of [
  { width: 1440, colorScheme: 'light' },
  { width: 390, colorScheme: 'dark' },
  { width: 320, colorScheme: 'light', enlarged: true },
  { width: 320, colorScheme: 'dark', enlarged: true },
  { width: 1440, colorScheme: 'light', enlarged: true },
  { width: 1440, colorScheme: 'dark', enlarged: true },
]) {
  const mobile = width <= 390;
  test.describe(`lesson header at ${width}px in ${colorScheme}${enlarged ? ' with enlarged text' : ''}`, () => {
    test.use({ viewport: { width, height: mobile ? 844 : 900 }, colorScheme, isMobile: mobile, hasTouch: mobile });

    test('keeps the description and cross-course refresher above the lesson sections', async ({ page }) => {
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const main = page.getByRole('main');
      const header = main.locator('.page-heading');
      const previous = main.getByRole('link', { name: 'Previous', exact: true });
      const activate = control => mobile ? control.tap() : control.press('Enter');

      await page.goto(courseRoute + 'mission-lifecycle');
      if (enlarged) await page.addStyleTag({ content: 'html { font-size: 200%; }' });
      await expect(header.getByRole('heading', { level: 1 })).toHaveText('Mission phases from concept to disposal');
      await expect(header.getByText('Place operations work in the correct lifecycle phase', { exact: false })).toBeVisible();
      await expect(header.getByText('Learning outcome', { exact: true })).toBeVisible();
      await expect(header.getByText('18 min', { exact: true })).toBeVisible();
      await expect(header.getByText(/Recommended first/)).toHaveCount(0);
      await expect(header.getByRole('link', { name: 'What do mission operators do?', exact: true })).toHaveCount(0);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      await expect(previous).toHaveAttribute('href', (courseRoute + 'what-mission-operations-do').slice(1));
      const refresher = header.getByRole('link', { name: 'Open the refresher', exact: true });
      await expect(refresher).toHaveAttribute('href', '#course/systems-engineering/system-lifecycle');
      await activate(refresher);
      await expect(main.getByRole('heading', { level: 1 })).toHaveText('A system across its lifecycle');
      await page.goBack();
      await activate(previous);
      await expect(main.getByRole('heading', { level: 1 })).toHaveText('What do mission operators do?');
      await expect(header.getByRole('link', { name: 'Open the refresher', exact: true })).toHaveCount(0);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect(errors).toEqual([]);
    });
  });
}

test('station schedule draws all requests and separates overlapping unserved bars', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(scheduleRoute);
  const lab = page.getByRole('region', { name: 'Allocate shared ground stations' });
  const chart = lab.getByRole('img', { name: /^Station schedule/ });
  const bar = id => chart.getByText(id, { exact: true }).locator('..').locator('rect').first();
  const booked = chart.locator('rect[fill-opacity]:not([stroke-dasharray])');
  const unserved = chart.locator('rect[stroke-dasharray="4 3"]');
  const hatches = chart.locator('rect[fill^="url("]');
  for (const id of Array.from({ length: 10 }, (_, index) => `R${index + 1}`)) {
    await expect(bar(id)).toBeVisible();
  }
  await expect(booked).toHaveCount(5);
  await expect(unserved).toHaveCount(5);
  await expect(hatches).toHaveCount(4);
  await expect(lab.getByText('5 of 10', { exact: true })).toBeVisible();

  await lab.getByRole('combobox', { name: 'Scheduling policy' }).selectOption('optimal');
  await expect(booked).toHaveCount(6);
  await expect(unserved).toHaveCount(4);
  await expect(lab.getByText('6 of 10', { exact: true })).toBeVisible();

  const turnaround = lab.getByRole('slider', { name: 'Turnaround per station (min)' });
  await turnaround.press('End');
  await expect(turnaround).toBeFocused();
  await expect(booked).toHaveCount(4);
  await expect(unserved).toHaveCount(6);
  await expect(lab.getByText('4 of 10', { exact: true })).toBeVisible();
  await expect(bar('R1')).toHaveAttribute('stroke-dasharray', '4 3');
  await expect(bar('R2')).toHaveAttribute('stroke-dasharray', '4 3');
  const firstRow = await bar('R1').getAttribute('y');
  await expect(bar('R2')).not.toHaveAttribute('y', firstRow);

  await turnaround.press('Home');
  await expect(booked).toHaveCount(7);
  await expect(hatches).toHaveCount(0);
  await expect(lab.getByText('7 of 10', { exact: true })).toBeVisible();
});

test.describe('on a touch phone', () => {
  test.use({ isMobile: true, hasTouch: true, colorScheme: 'dark' });

  for (const viewportWidth of [320, 390]) {
    test(`station chart and request ledger remain usable at ${viewportWidth}px`, async ({ page }) => {
      await page.setViewportSize({ width: viewportWidth, height: 667 });
      await page.goto(scheduleRoute);
      const lab = page.getByRole('region', { name: 'Allocate shared ground stations' });
      const chart = lab.getByRole('img', { name: /^Station schedule/ });
      await expect(chart).toBeVisible();
      const turnaround = lab.getByRole('slider', { name: 'Turnaround per station (min)' });
      await turnaround.scrollIntoViewIfNeeded();
      const { width, height } = await turnaround.boundingBox();
      await turnaround.tap({ position: { x: 2, y: height / 2 } });
      await expect(turnaround).toHaveValue('0');
      await expect(lab.getByText('7 of 10', { exact: true })).toBeVisible();
      await turnaround.tap({ position: { x: width - 2, y: height / 2 } });
      await expect(turnaround).toHaveValue('15');

      await lab.getByText('Inspect requests and conflicts', { exact: true }).tap();
      await expect(lab.getByRole('row')).toHaveCount(11);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewportWidth);
      await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(turnaround).toHaveValue('5');
      await expect(lab.getByText('5 of 10', { exact: true })).toBeVisible();
    });
  }
});
