import { expect, test } from '@playwright/test';

test('reveals an answer, saves lesson completion, and navigates', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/pulse radar/i);
  const firstQuestion = page.locator('.practice-question').first();
  await expect(firstQuestion.locator('p')).toBeHidden();
  await firstQuestion.locator('summary').click();
  await expect(firstQuestion.locator('p')).toBeVisible();
  await firstQuestion.locator('summary').click();
  await expect(firstQuestion.locator('p')).toBeHidden();
  await page.getByRole('button', { name: 'Mark complete' }).click();
  await expect(page.getByRole('button', { name: 'Completed', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Completed', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Next lesson' }).click();
  await expect(page.getByRole('button', { name: 'Mark complete' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/pulse radar/i);
});

test('every lab renders and the major plots respond to input', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#labs');
  const buttons = page.locator('.lab-picker button');
  for (const title of await buttons.allTextContents()) {
    await page.getByRole('button', { name: title, exact: true }).click();
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await expect(page.locator('.experiment-body > :not([role=status])')).toBeVisible();
  }
  await page.getByRole('button', { name: 'FMCW beat frequency' }).click();
  await expect(page.getByText('9.00 MHz', { exact: true })).toBeVisible();
  await page.getByRole('slider', { name: /reflector range/i }).press('ArrowRight');
  await expect(page.getByText('9.25 MHz', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(page.getByText('9.00 MHz', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Weather radar sweep' }).click();
  await page.getByRole('button', { name: 'Radial velocity' }).click();
  await expect(page.getByRole('img', { name: /showing radial velocity/i })).toBeVisible();
  await page.getByRole('button', { name: 'Compare radar displays' }).click();
  await page.getByRole('button', { name: 'RHI' }).click();
  await expect(page.getByRole('img', { name: /height versus ground range/i })).toBeVisible();
  expect(errors).toEqual([]);
});

test('mobile navigation searches across sections and fits the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open curriculum' }).click();
  await page.getByRole('searchbox', { name: 'Search curriculum' }).fill('display geometry');
  await page.getByRole('link', { name: 'Radar scopes & display geometry' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Radar scopes & display geometry');
  await expect(page.getByRole('button', { name: 'Open curriculum' })).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.getByRole('link', { name: 'Sources' }).click();
  await page.getByText('Curriculum cross-check', { exact: true }).click();
  await expect(page.locator('.markdown:visible')).toContainText(/radar/i);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('mobile labs fit the viewport and the 3D geometry rotates with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.goto('/#labs');
  const picker = page.getByRole('combobox', { name: 'Choose a lab' });
  for (const label of await picker.locator('option').allTextContents()) {
    await picker.selectOption({ label });
    await expect(page.getByRole('heading', { name: label, exact: true })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
  await picker.selectOption('geometry');
  const map = page.getByRole('img', { name: /rotatable three-dimensional/i });
  const edges = map.locator('path').first();
  const initial = await edges.getAttribute('d');
  await map.press('ArrowLeft');
  await expect(edges).not.toHaveAttribute('d', initial);
});

test('the antenna mesh responds to pointer rotation', async ({ page }) => {
  await page.goto('/#labs');
  await page.getByRole('button', { name: 'Antenna pattern in 3D' }).click();
  const mesh = page.getByRole('img', { name: /interactive 3D radiation pattern/i });
  await mesh.scrollIntoViewIfNeeded();
  const before = await mesh.evaluate(canvas => canvas.toDataURL());
  const box = await mesh.boundingBox();
  const start = { x: box.x + box.width / 2, y: box.y + Math.min(100, box.height / 2) };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 45, start.y + 35, { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => mesh.evaluate(canvas => canvas.toDataURL())).not.toBe(before);
});
