import { expect, test } from '@playwright/test';
import { curriculum } from '../src/courses/radar/content/curriculum.js';

const lessons = curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
const lessonsByLab = new Map(lessons.map(lesson => [lesson.lab, lesson]));

function openLab(page, id) {
  return page.goto('/#' + lessonsByLab.get(id).id);
}

test('starts with beginner concepts, then static and interactive illustrations, then practice', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Fieldbook');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn engineering by working the problem');
  const sidebar = page.locator('#course-sidebar');
  await sidebar.getByRole('link', { name: /^Sensors & aerospace/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sensors, aerospace and physical systems');
  const radarEntry = sidebar.getByRole('link', { name: 'Radar', exact: true });
  await expect(radarEntry.getByRole('progressbar')).toHaveAttribute('value', '0');
  await expect(radarEntry).toContainText('0 / ' + lessons.length);
  await expect(radarEntry).not.toContainText('Lessons completed');
  await expect(page.locator('.topbar')).toHaveCount(0);
  await expect(page.locator('.workspace-controls').getByRole('link', { name: 'Sign in' })).toHaveCount(0);
  await radarEntry.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Radar');
  await page.getByRole('link', { name: 'Start course' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[0].title);
  await expect(sidebar.getByRole('link', { name: 'Radar', exact: true })).toHaveAttribute('href', '#course/radar/overview');
  await expect(sidebar.getByRole('link', { name: 'Overview', exact: true })).toHaveCount(0);
  await expect(sidebar.getByRole('link', { name: 'Curriculum', exact: true })).toHaveCount(0);
  const sources = sidebar.getByRole('link', { name: 'Sources', exact: true });
  const progress = sidebar.getByRole('progressbar');
  expect((await sources.boundingBox()).y).toBeLessThan((await progress.boundingBox()).y);
  await expect(page.getByRole('button', { name: 'How radar works', exact: true })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.main .section-anchor')).toHaveCount(3);
  expect(await page.locator('.main .section-anchor').evaluateAll(items => items.map(item => item.id)))
    .toEqual(['concepts', 'illustrations', 'practice']);
  await expect(page.locator('#concepts .static-illustration')).toBeVisible();
  await expect(page.locator('#illustrations .experiment')).toBeVisible();
  await page.locator('.experiment').getByRole('button', { name: 'Echo', exact: true }).click();
  await expect(page.locator('.chain-description')).toContainText('raindrops');

  const firstQuestion = page.locator('.practice-question').first();
  await expect(firstQuestion.locator('p')).toBeHidden();
  await firstQuestion.locator('.reveal').click();
  await expect(firstQuestion.locator('p')).toBeVisible();
  await firstQuestion.locator('.reveal').click();
  await expect(firstQuestion.locator('p')).toBeHidden();

  await page.getByRole('button', { name: 'Mark complete' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Completed', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Next lesson' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[1].title);
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[0].title);
  await expect(sidebar.getByRole('progressbar')).toHaveAttribute('value', '1');
  await sidebar.getByRole('link', { name: 'Sensors & aerospace' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sensors, aerospace and physical systems');
  await expect(radarEntry.getByRole('progressbar')).toHaveAttribute('value', '1');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[0].title);
});

test('key terms open definitions and equations render as readable math', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.goto('/#course/radar/what-is-radar');
  const radar = page.getByRole('heading', { level: 1 }).getByRole('button', { name: 'radar', exact: true });
  const tooltip = page.getByRole('tooltip');
  await expect(radar).toHaveCSS('text-decoration-line', 'underline');
  await radar.click();
  await expect(radar).toHaveAttribute('aria-expanded', 'true');
  await expect(tooltip).toContainText('Radio detection and ranging');
  const box = await tooltip.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  await page.getByRole('heading', { name: 'Concepts & definitions' }).click();
  await expect(tooltip).toHaveCount(0);

  await radar.press('Enter');
  await expect(tooltip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tooltip).toHaveCount(0);
  await expect(radar).toBeFocused();

  const firstQuestion = page.locator('.practice-question').first();
  await firstQuestion.locator('.definition-term').first().click();
  await expect(tooltip).toBeVisible();
  await expect(firstQuestion.locator('p')).toBeHidden();
  await firstQuestion.locator('.reveal').click();
  await expect(tooltip).toHaveCount(0);
  await expect(firstQuestion.locator('p')).toBeVisible();

  await page.getByRole('link', { name: 'Next lesson' }).click();
  await expect(page.locator('.equation-display .katex-html .mfrac')).toHaveCount(1);
  await expect(page.locator('.equation-display math')).toHaveCount(1);
  await page.goto('/#course/radar/pulse-echo');
  const answer = page.locator('.practice-question').first();
  await answer.locator('.reveal').click();
  await expect(answer.locator('p .katex-html .mfrac').first()).toBeVisible();
  await expect(page.locator('.katex-error')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('every lab renders in a lesson and interactive controls still respond', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  for (const lesson of lessonsByLab.values()) {
    await page.evaluate(id => { window.location.hash = id; }, lesson.id);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
    await expect(page.locator('.experiment-body > :not([role=status], .lab-prompt, .lab-model-note)')).toBeVisible();
  }
  await openLab(page, 'fmcw');
  await expect(page.getByText('9.00 MHz', { exact: true })).toBeVisible();
  await page.getByRole('slider', { name: /reflector range/i }).press('ArrowRight');
  await expect(page.getByText('9.25 MHz', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(page.getByText('9.00 MHz', { exact: true })).toBeVisible();
  await openLab(page, 'weather');
  await page.getByRole('button', { name: 'Radial velocity' }).click();
  await expect(page.getByRole('img', { name: /showing radial velocity/i })).toBeVisible();
  await openLab(page, 'scopes');
  await page.getByRole('group', { name: 'Radar display view' }).getByRole('button', { name: 'RHI', exact: true }).click();
  await expect(page.getByRole('img', { name: /height versus ground range/i })).toBeVisible();
  expect(errors).toEqual([]);
});

test('sidebar search finds an integrated lesson and Sources works on mobile', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.locator('#course-sidebar').getByRole('link', { name: /^Sensors & aerospace/ }).click();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.locator('#course-sidebar').getByRole('link', { name: 'Radar', exact: true }).click();
  await page.getByRole('link', { name: 'Start course' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[0].title);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('searchbox', { name: 'Search curriculum' }).fill('display geometry');
  const matchedUnit = page.locator('.side-unit').filter({ has: page.getByRole('button', { name: 'Tracking & displays', exact: true }) });
  await matchedUnit.getByRole('link', { name: 'Radar scopes & display geometry', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Radar scopes & display geometry');
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('link', { name: 'Sources', exact: true }).click();
  await page.getByText('Curriculum cross-check', { exact: true }).click();
  await expect(page.locator('.markdown:visible')).toContainText(/radar/i);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
});

test('legacy lab links open an embedded illustration and keyboard rotation works', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.goto('/#lab/geometry');
  await expect(page.getByRole('heading', { name: 'Radar labs', exact: true })).toHaveCount(0);
  const map = page.locator('#illustrations .experiment').getByRole('img', { name: /rotatable three-dimensional/i });
  const edges = map.locator('path').first();
  const initial = await edges.getAttribute('d');
  await map.press('ArrowLeft');
  await expect(edges).not.toHaveAttribute('d', initial);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the antenna mesh redraws on pointer rotation and on persistent theme changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await openLab(page, 'array');
  const mesh = page.getByRole('img', { name: /interactive 3D radiation pattern/i });
  await mesh.scrollIntoViewIfNeeded();
  const before = await mesh.evaluate(canvas => canvas.toDataURL());
  const box = await mesh.boundingBox();
  const start = { x: box.x + box.width / 2, y: box.y + Math.min(100, box.height / 2) };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 45, start.y + 35, { steps: 4 });
  await page.mouse.up();
  await expect.poll(async () => await mesh.evaluate(canvas => canvas.toDataURL()) !== before).toBe(true);

  const rotated = await mesh.evaluate(canvas => canvas.toDataURL());
  await page.getByRole('switch', { name: 'Dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect.poll(async () => await mesh.evaluate(canvas => canvas.toDataURL()) !== rotated).toBe(true);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('switch', { name: 'Dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('switch', { name: 'Dark mode' })).toBeChecked();
});
