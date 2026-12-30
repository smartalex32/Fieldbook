import { expect, test } from '@playwright/test';

const lesson = '/#course/radar/pulse-echo';
const uxLesson = '/#course/human-computer-interaction/ux-perception-gestalt-attention';
const stress = '/browser/fixtures/?data=worst#course/calibration-references';

async function fitsViewport(page) {
  await expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
}

test.describe('phone viewport and touch', () => {
  test.use({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });

  test('keeps browse and sections available while reading and expands a diagram', async ({ page }) => {
    await page.goto(lesson);
    const jump = page.getByRole('navigation', { name: 'Lesson sections' });
    await jump.getByRole('button', { name: 'Practice', exact: true }).tap();
    await expect.poll(() => page.locator('#practice').evaluate(el => el.getBoundingClientRect().top)).toBeLessThan(170);
    await expect(jump.getByRole('button', { name: 'Practice', exact: true })).toHaveAttribute('aria-current', 'location');
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeInViewport();

    await jump.getByRole('button', { name: 'Illustrations', exact: true }).tap();
    // Drawings can appear in any order, so name one: the first button may change while it is open.
    const expand = page.getByRole('figure').filter({ hasText: 'Slant range is the direct line' })
      .getByRole('button', { name: 'Expand diagram' });
    await expand.tap();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const diagram = dialog.getByRole('region', { name: 'Expanded diagram' });
    const overflow = () => diagram.evaluate(el => el.scrollWidth - el.clientWidth);
    await expect.poll(overflow).toBe(0);
    await dialog.getByRole('button', { name: 'Zoom in on diagram' }).tap();
    await expect.poll(overflow).toBeGreaterThan(0);
    await diagram.evaluate(el => { el.scrollLeft = 60; });
    expect(await diagram.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
    await dialog.getByRole('button', { name: 'Fit diagram to screen' }).tap();
    await expect.poll(overflow).toBe(0);
    expect(await diagram.evaluate(el => el.scrollLeft)).toBe(0);
    await dialog.getByRole('button', { name: 'Close expanded diagram' }).tap();
    await expect(expand).toBeFocused();
    await fitsViewport(page);
  });

  test('the expanded UX shape diagram fits on open and after reopening', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 640 });
    await page.goto(uxLesson);
    const figure = page.locator('.static-illustration').filter({ hasText: 'A unique shape versus a shape–shade conjunction' });
    const expand = figure.getByRole('button', { name: 'Expand diagram' });
    await expand.tap();
    const dialog = page.getByRole('dialog', { name: 'A unique shape versus a shape–shade conjunction' });
    const diagram = dialog.getByRole('region', { name: 'Expanded diagram' });
    const caption = 'Both panels contain a filled triangle. On the left it is the only triangle. On the right several outlined triangles and filled circles share one of its features. Compare how you scan the two sets.';
    await expect(diagram.getByRole('img')).toHaveAccessibleDescription(caption);
    await expect(dialog.getByText(caption, { exact: true })).toBeVisible();
    const overflow = () => diagram.evaluate(el => el.scrollWidth - el.clientWidth);
    await expect.poll(overflow).toBe(0);

    await dialog.getByRole('button', { name: 'Zoom in on diagram' }).tap();
    await expect.poll(overflow).toBeGreaterThan(0);
    await dialog.getByRole('button', { name: 'Close expanded diagram' }).tap();
    await expect(expand).toBeFocused();
    await expand.tap();
    await expect.poll(overflow).toBe(0);
    await expect(dialog.getByRole('button', { name: 'Zoom in on diagram' })).toBeVisible();
    await fitsViewport(page);
  });

  test('the UX knowledge check keeps its prompt and feedback inside the card', async ({ page }) => {
    await page.goto(uxLesson);
    const check = page.locator('#knowledge-check');
    await expect(check.getByRole('heading', { name: 'Check your understanding' })).toBeVisible();

    const measureCard = () => check.locator('legend').evaluate(prompt => {
      const fieldset = prompt.closest('fieldset');
      const card = parseFloat(getComputedStyle(fieldset).borderTopWidth) > 0 ? fieldset : fieldset.parentElement;
      const bounds = card.getBoundingClientRect();
      return {
        topInset: prompt.getBoundingClientRect().top - bounds.top,
        horizontalOverflow: card.scrollWidth - card.clientWidth,
      };
    });
    const initial = await measureCard();
    expect(initial.topInset).toBeGreaterThanOrEqual(8);
    expect(initial.horizontalOverflow).toBe(0);

    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await check.getByRole('radio', { name: 'Make every tile pulse on refresh' }).check();
    await check.getByRole('button', { name: 'Check answers' }).tap();
    await expect(check.getByText('Best answer', { exact: true })).toBeVisible();
    expect((await measureCard()).horizontalOverflow).toBe(0);
    await fitsViewport(page);
  });

  test('fits short viewport and keeps focus inside the drawer', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 300 });
    await page.goto(lesson);
    const open = page.getByRole('button', { name: 'Open navigation' });
    await open.tap();
    const drawer = page.getByRole('dialog', { name: 'Course navigation' });
    const close = drawer.getByRole('button', { name: 'Close navigation' });
    await expect(close).toBeFocused();
    await expect(page.locator('main')).toHaveAttribute('inert', '');
    await page.keyboard.press('Shift+Tab');
    await expect(drawer.getByRole('link', { name: 'Sources', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();

    const search = drawer.getByRole('searchbox');
    await search.fill('no match wavelet-research-β123');
    await expect(drawer.getByRole('status')).toHaveText('No matching concepts.');
    await drawer.getByRole('button', { name: 'Clear search' }).tap();
    await expect(search).toHaveValue('');
    await search.fill('display geometry');
    await drawer.getByRole('link', { name: 'Radar scopes & display geometry', exact: true }).tap();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Radar scopes & display geometry');
    await expect(drawer).toHaveCount(0);
    await expect(page.locator('main')).toBeFocused();

    await open.tap();
    await page.keyboard.press('Escape');
    await expect(open).toBeFocused();
    await open.tap();
    await page.setViewportSize({ width: 1024, height: 700 });
    await expect(drawer).toHaveCount(0);
    await expect(page.locator('.sidebar')).toBeVisible();
    await page.setViewportSize({ width: 390, height: 500 });
    await expect(open).toHaveAttribute('aria-expanded', 'false');
    await fitsViewport(page);
  });

  test('3D visuals leave vertical touch scrolling available', async ({ page }) => {
    await page.goto('/#lab/geometry');
    await expect(page.getByRole('img', { name: /rotatable three-dimensional/i })).toBeVisible();
    const view = page.getByRole('group', { name: 'Turn the view with the arrow keys' });
    await expect(view).toHaveCSS('touch-action', /pan-y/);
    const slider = page.locator('.experiment input[type=range]').first();
    await expect(slider).toBeVisible();
    expect((await slider.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await fitsViewport(page);
  });
});

test('long course data, a 1,001-item curriculum, and large text fit narrow through wide', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 620 });
  await page.goto(stress);
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toContainText('台灣現場儀器');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await fitsViewport(page);
  const equation = page.locator('.equation-display');
  await expect(equation.locator('math')).toHaveCount(1);
  expect(await equation.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);

  await page.getByRole('button', { name: 'Open navigation' }).click();
  const drawer = page.getByRole('dialog', { name: 'Course navigation' });
  const search = drawer.getByRole('searchbox');
  await expect(drawer.getByRole('progressbar')).toHaveAttribute('max', '1001');
  await search.fill('calibration reference 1000');
  await expect(drawer.getByRole('link', { name: 'Field telemetry calibration reference 1000' })).toBeVisible();
  await expect(drawer.getByRole('link', { name: 'Field telemetry calibration reference 999' })).toHaveCount(0);
  await page.keyboard.press('Escape');

  for (const width of [800, 801, 1024, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await fitsViewport(page);
    await expect(title).toBeVisible();
  }
  const theme = page.getByRole('switch', { name: 'Dark mode' });
  if (await theme.getAttribute('aria-checked') !== 'true') await theme.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(theme).toBeChecked();
});

test('empty and single-course catalogs stay legible on mobile and desktop', async ({ page }) => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 650 });
    await page.goto('/browser/fixtures/?data=empty');
    await expect(page.getByRole('region', { name: 'Course catalog' }).getByRole('status')).toHaveText('No courses are available.');
    await fitsViewport(page);
    await page.goto('/browser/fixtures/?data=single#curriculum');
    await expect(page.getByRole('region', { name: 'Course catalog' }).getByRole('status')).toHaveText('Showing 1 of 1 course');
    await fitsViewport(page);
    await page.goto('/browser/fixtures/?data=single#domain/other');
    await expect(page.getByRole('main').getByRole('link', { name: 'Measurement basics', exact: true })).toHaveCount(1);
    await fitsViewport(page);
  }
});
