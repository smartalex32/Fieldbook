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
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn engineering by working the problem.');
  await page.getByRole('link', { name: 'Browse by domain' }).click();
  const sidebar = page.locator('#course-sidebar');
  await sidebar.getByRole('link', { name: /^RF & Photonics/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Electromagnetics, RF & Photonics');
  const radarEntry = sidebar.getByRole('link', { name: 'Radar Engineering', exact: true });
  await expect(radarEntry.getByRole('progressbar')).toHaveAttribute('value', '0');
  await expect(radarEntry).toContainText('0 / ' + lessons.length);
  await expect(radarEntry).not.toContainText('Lessons completed');
  await expect(page.locator('.topbar')).toHaveCount(0);
  await expect(page.getByRole('banner').getByRole('link', { name: 'Sign in' })).toHaveCount(0);
  await radarEntry.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Radar Engineering');
  await page.getByRole('link', { name: 'Start course' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[0].title);
  await expect(sidebar.getByRole('link', { name: 'Radar Engineering', exact: true })).toHaveAttribute('href', '#course/radar/overview');
  await expect(sidebar.getByRole('link', { name: 'Overview', exact: true })).toHaveCount(0);
  await expect(sidebar.getByRole('link', { name: 'Curriculum', exact: true })).toHaveCount(0);
  const sources = sidebar.getByRole('link', { name: 'Sources', exact: true });
  const progress = sidebar.getByRole('progressbar');
  expect((await sources.boundingBox()).y).toBeLessThan((await progress.boundingBox()).y);
  await expect(page.getByRole('button', { name: 'How radar works', exact: true })).toHaveAttribute('aria-expanded', 'true');
  await sidebar.locator('a[href="#course/radar/what-is-radar"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What is radar?');
  await expect(page.locator('.main .section-anchor')).toHaveCount(3);
  expect(await page.locator('.main .section-anchor').evaluateAll(items => items.map(item => item.id)))
    .toEqual(['concepts', 'illustrations', 'practice']);
  await expect(page.locator('#concepts .static-illustration')).toHaveCount(3);
  await expect(page.locator('#concepts .static-illustration').first()).toBeVisible();
  await expect(page.locator('#illustrations .experiment')).toBeVisible();
  await page.locator('.experiment').getByRole('radiogroup', { name: 'Stage' }).getByText('2 Scatter', { exact: true }).click();
  await expect(page.locator('.experiment .lab-status-banner')).toContainText('The drops scatter');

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
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[2].title);
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[1].title);
  await expect(sidebar.getByRole('progressbar')).toHaveAttribute('value', '1');
  await sidebar.getByRole('link', { name: 'RF & Photonics' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Electromagnetics, RF & Photonics');
  await expect(radarEntry.getByRole('progressbar')).toHaveAttribute('value', '1');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[1].title);
});

test('advancing completes lessons and passing the unit assessment reveals the next unit', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto('/#course/radar/pulse-echo');
  await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
  await expect(page).toHaveURL(/architecture-viewing-geometry$/);
  await expect(page.locator('#course-sidebar').getByRole('progressbar')).toHaveAttribute('value', '1');

  const takeAssessment = main.getByRole('link', { name: 'Take unit assessment' });
  await expect(takeAssessment).toHaveClass(/button-primary/);
  await expect(main.getByRole('link', { name: 'Next lesson' })).toHaveCount(0);
  await takeAssessment.click();
  await expect(page).toHaveURL(/radar-basics-check$/);
  await expect(page.locator('#course-sidebar').getByRole('progressbar')).toHaveAttribute('value', '2');
  const check = main.getByRole('button', { name: 'Check answers' });
  const nextUnit = main.getByRole('link', { name: 'Move to next unit' });
  const questions = main.locator('fieldset');
  await expect(questions).toHaveCount(5);
  for (const question of await questions.all()) {
    await question.getByRole('radio').first().check();
  }
  await check.click();
  await expect(main.getByRole('status')).toContainText('1 of 5 correct.');
  await expect(nextUnit).toHaveCount(0);
  await main.getByRole('button', { name: 'Try again' }).click();
  for (const [index, answer] of [0, 1, 2, 1, 2].entries()) {
    await questions.nth(index).getByRole('radio').nth(answer).check();
  }
  await check.click();
  await expect(main.getByRole('status')).toContainText('5 of 5 correct. Unit assessment passed.');
  await expect(nextUnit).toHaveAttribute('href', '#course/radar/what-travels-in-a-radio-wave');
  await page.reload();
  await expect(nextUnit).toBeVisible();
  await page.goBack();
  await expect(main.getByRole('button', { name: 'Completed', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await nextUnit.click();
  await expect(page).toHaveURL(/what-travels-in-a-radio-wave$/);
  await expect(page.locator('#course-sidebar').getByRole('progressbar')).toHaveAttribute('value', '2');
});

test('keyboard keeps a definition visible when late content moves the focused term', async ({ page }) => {
  const viewport = { width: 320, height: 760 };
  await page.setViewportSize(viewport);
  await page.goto('/#course/computer-networking/network-paths');
  const term = page.locator('#concepts article .definition-term').first();
  // Let the real lesson finish loading before injecting the two layout shifts.
  const lab = page.getByRole('region', { name: 'Trace a packet across two networks' });
  await expect(lab.getByRole('button', { name: 'Next step' })).toBeVisible();
  await term.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await term.scrollIntoViewIfNeeded();
  await term.focus();
  await expect(term).toBeInViewport();
  await term.evaluate(button => {
    document.documentElement.style.overflowAnchor = 'none';
    const intro = button.closest('#concepts').querySelector('.lesson-intuition');
    intro.style.minHeight = window.innerHeight * 2 + 'px';
  });
  await expect(term).toBeFocused();
  await expect(term).not.toBeInViewport();
  await term.evaluate(button => {
    const intro = button.closest('#concepts').querySelector('.lesson-intuition');
    const lateContent = new MutationObserver(() => {
      if (!document.querySelector('.definition-tooltip')) return;
      lateContent.disconnect();
      intro.style.minHeight = window.innerHeight * 4 + 'px';
    });
    lateContent.observe(document.body, { childList: true });
  });
  await page.keyboard.press('Enter');
  await expect(term).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#concepts .lesson-intuition')).toHaveCSS('min-height', viewport.height * 4 + 'px');
  const tooltip = page.getByRole('tooltip');
  await expect(tooltip).toBeVisible();
  await expect(term).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(tooltip).toHaveCount(0);
  await expect(term).toBeFocused();
});

test('a clicked term keeps its definition when drawings finish loading above it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 });
  let showDrawings;
  const held = new Promise(resolve => { showDrawings = resolve; });
  await page.route('**/courses/radar/figures/**', async route => { await held; await route.continue(); });
  await page.goto('/#course/radar/what-is-radar');
  const term = page.locator('.practice-question .definition-term').first();
  await expect(page.locator('.experiment')).toBeVisible();
  await term.click();
  const tooltip = page.getByRole('tooltip');
  await expect(tooltip).toBeVisible();
  await expect(page.locator('.static-illustration')).toHaveCount(0);
  showDrawings();
  await expect(page.locator('.static-illustration svg').first()).toBeAttached();
  await expect(page.locator('.lab-loading')).toHaveCount(0);
  await expect(term).toBeInViewport();
  await expect(tooltip).toBeVisible();
  await page.mouse.wheel(0, -4000);
  await expect(term).not.toBeInViewport();
  await expect(tooltip).toBeHidden();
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

test('each pulse timing calculation reveals its own answer', async ({ page }) => {
  await page.goto('/#course/radar/pulse-echo');
  await page.getByRole('navigation', { name: 'Lesson sections' }).getByRole('button', { name: 'Practice' }).click();
  const practice = page.locator('#practice');
  const unambiguous = practice.locator('.practice-question').filter({ hasText: 'What is its conventional unambiguous range?' });
  const resolution = practice.locator('.practice-question').filter({ hasText: 'What is its width-limited range resolution?' });
  const folded = practice.locator('.practice-question').filter({ hasText: 'What apparent range does a storm cell' });
  await unambiguous.getByRole('button', { name: 'Reveal answer' }).click();
  await expect(unambiguous.locator('.practice-answer')).toContainText('120');
  await expect(resolution.locator('.practice-answer')).toBeHidden();
  await expect(folded.locator('.practice-answer')).toBeHidden();
  await resolution.getByRole('button', { name: 'Reveal answer' }).press('Space');
  await expect(resolution.locator('.practice-answer')).toContainText('300');
  await expect(folded.locator('.practice-answer')).toBeHidden();
});

test('core lab controls still respond and reset', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await openLab(page, 'fmcw');
  await expect(page.getByText('9.00 MHz', { exact: true })).toBeVisible();
  await page.getByRole('slider', { name: /reflector range/i }).press('ArrowRight');
  await expect(page.getByText('9.25 MHz', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(page.getByText('9.00 MHz', { exact: true })).toBeVisible();
  await openLab(page, 'weather');
  await expect(page.getByRole('img', { name: /^Speed map/ })).toBeVisible();
  await page.getByRole('radio', { name: 'Reflectivity' }).click();
  await expect(page.getByRole('img', { name: /^Echo map/ })).toBeVisible();
  await page.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(page.getByRole('img', { name: /^Speed map/ })).toBeVisible();
  await openLab(page, 'scopes');
  await page.getByRole('radiogroup', { name: 'Radar display view' }).getByText('B-scope', { exact: true }).click();
  await expect(page.getByRole('img', { name: /bearing across and slant range up/i })).toBeVisible();
  await page.getByRole('radiogroup', { name: 'Radar display view' }).getByText('RHI', { exact: true }).click();
  await expect(page.getByRole('img', { name: /height versus ground range/i })).toBeVisible();
  expect(errors).toEqual([]);
});

test('sidebar search finds an integrated lesson and Sources works on mobile', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('link', { name: 'Browse by domain' }).click();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.locator('#course-sidebar').getByRole('link', { name: /^RF & Photonics/ }).click();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.locator('#course-sidebar').getByRole('link', { name: 'Radar Engineering', exact: true }).click();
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
  await page.getByRole('group', { name: 'Turn the view with the arrow keys' }).press('ArrowLeft');
  await expect(edges).not.toHaveAttribute('d', initial);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the three-dimensional view redraws on pointer rotation and on persistent theme changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await openLab(page, 'geometry');
  const view = page.getByRole('img', { name: /rotatable three-dimensional/i });
  await view.scrollIntoViewIfNeeded();
  const ground = view.locator('path').first();
  const colour = () => ground.evaluate(path => getComputedStyle(path).stroke);
  const before = await ground.getAttribute('d');
  const box = await view.boundingBox();
  const start = { x: box.x + box.width / 2, y: box.y + Math.min(100, box.height / 2) };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 45, start.y + 35, { steps: 4 });
  await page.mouse.up();
  await expect(ground).not.toHaveAttribute('d', before);

  const dark = await colour();
  await page.getByRole('switch', { name: 'Dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect.poll(colour).not.toBe(dark);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('switch', { name: 'Dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('switch', { name: 'Dark mode' })).toBeChecked();
});
