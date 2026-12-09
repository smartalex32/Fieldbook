import { devices, expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { readUpcomingCourses } from '../src/app/landing/roadmap.js';
import { catalog } from '../src/courses.js';

const notesKey = 'fieldbook:landing:demo-notes';
const landingPath = '/#curriculum';
const fits = (page, width) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
const upcoming = readUpcomingCourses(readFileSync(new URL('../docs/course-roadmap.md', import.meta.url), 'utf8'));

test('landing filters the real catalog and opens a keyboard-accessible resume syllabus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.addInitScript(() => {
    localStorage.setItem('fieldbook-learning-records', JSON.stringify({ radar: { lastLesson: 'pulse-echo' } }));
  });
  await page.goto('/');
  const stats = page.locator('.landing-stats');
  await expect(stats.locator('dt')).toHaveText(['Available courses', 'Interactive labs', 'Disciplines']);
  await expect(stats.locator('dd')).toHaveText([
    String(catalog.courses.length),
    String(catalog.courses.reduce((total, course) => total + Object.keys(course.labs ?? {}).length, 0)),
    String(catalog.domains.length),
  ]);
  await expect(page.getByRole('link', { name: 'Try a lesson' })).toHaveAttribute('href', '#course/radar/how-an-echo-measures-distance');

  await page.getByRole('link', { name: 'Browse curriculum', exact: true }).press('Enter');
  await expect(page).toHaveURL(/#curriculum$/);
  const curriculum = page.getByRole('region', { name: 'Course catalog' });
  await expect(curriculum).toBeFocused();
  await expect(curriculum).toHaveCSS('outline-style', 'none');
  const domainLink = curriculum.getByRole('link', { name: 'Browse by domain' });
  await domainLink.focus();
  await expect(domainLink).toBeFocused();
  await expect(domainLink).toHaveCSS('outline-style', 'solid');
  const filter = curriculum.getByRole('button', { name: 'Sensors & aerospace', exact: true });
  await filter.press('Enter');
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  const sensorCount = catalog.resolveRoute('#domain/sensors').domain.courses.length +
    upcoming.filter(course => course.discipline === 'sensors' && !catalog.coursesById.has(course.id)).length;
  await expect(curriculum.getByRole('status')).toHaveText(`Showing 6 of ${sensorCount} courses`);
  const more = curriculum.getByRole('button', { name: 'Show more courses' });
  await more.press('Enter');
  await expect(curriculum.getByRole('status')).toHaveText(`Showing ${Math.min(12, sensorCount)} of ${sensorCount} courses`);
  await expect(curriculum.getByRole('button', { name: 'Preview syllabus' }).nth(6)).toBeFocused();
  for (let shown = 12; shown < sensorCount; shown += 6) await more.press('Enter');
  await expect(curriculum.getByRole('status')).toHaveText(`Showing ${sensorCount} of ${sensorCount} courses`);

  const card = curriculum.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Radar', exact: true }) });
  const trigger = card.getByRole('button', { name: 'Preview syllabus' });
  await trigger.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Radar' });
  await expect(dialog.getByRole('heading', { name: 'Radar', exact: true })).toBeFocused();
  await expect(dialog.getByText('Foundations', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'How radar works' })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'How an echo measures distance Lab' })).toHaveAttribute(
    'href', '#course/radar/how-an-echo-measures-distance',
  );
  await expect(dialog.getByText('Unit assessment', { exact: false }).first()).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(dialog.locator(':focus')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.click();
  const resume = dialog.getByRole('link', { name: 'Resume reading' });
  await expect(resume).toHaveAttribute('href', '#course/radar/pulse-echo');
  await resume.click();
  await expect(page).toHaveURL(/#course\/radar\/pulse-echo$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pulse radar & ranging');
  await expect(page.getByRole('main')).toBeFocused();
});

test('planned scope comes from the roadmap and a landing hash supports browser history', async ({ page }) => {
  await page.goto('/browser/fixtures/?data=planned#curriculum');
  const curriculum = page.getByRole('region', { name: 'Course catalog' });
  await expect(curriculum).toBeFocused();
  await curriculum.getByRole('button', { name: 'Sensors & aerospace' }).click();
  const card = curriculum.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Field Measurements', exact: true }) });
  await expect(card.getByText('Planned', { exact: true })).toBeVisible();
  await card.getByRole('button', { name: 'View planned scope' }).click();
  const dialog = page.getByRole('dialog', { name: 'Field Measurements' });
  await expect(dialog.getByText('Applied cases in measurement and calibration')).toBeVisible();
  await expect(dialog.getByText('The syllabus will be available when this course is published.')).toBeVisible();
  await expect(dialog.getByRole('link')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Close syllabus' }).click();
  const nav = page.getByRole('navigation', { name: 'Landing page' });
  await nav.getByRole('link', { name: 'Lesson preview' }).click();
  await expect(page.locator('#workspace')).toBeFocused();
  await page.goBack();
  await expect(curriculum).toBeFocused();
  await expect(curriculum.getByRole('button', { name: 'Sensors & aerospace' })).toHaveAttribute('aria-pressed', 'true');
});

test('a section hash update preserves focus inside its destination', async ({ page }) => {
  await page.addInitScript(() => window.addEventListener('hashchange', event => {
    if (location.hash !== '#interactive-labs' || window.deferredLabNavigation) return;
    window.deferredLabNavigation = true;
    event.stopImmediatePropagation();
  }, true));
  await page.goto('/#methodology');
  const labsLink = page.getByRole('navigation', { name: 'Landing page' }).getByRole('link', { name: 'Interactive Labs' });
  await labsLink.click();
  await page.waitForFunction(() => Boolean(window.deferredLabNavigation));
  const radarTab = page.getByRole('tab', { name: 'Radar pulse-echo' });
  await radarTab.focus();
  await page.evaluate(() => window.dispatchEvent(new HashChangeEvent('hashchange')));
  await expect(labsLink).toHaveAttribute('aria-current', 'location');
  await expect(radarTab).toBeFocused();
});

test('the landing and reading workspace use the same theme and primary controls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  const body = page.locator('body');
  const theme = page.getByRole('switch', { name: 'Dark mode' });
  const landingAction = page.getByRole('link', { name: 'Browse curriculum', exact: true });
  const radius = await landingAction.evaluate(link => getComputedStyle(link).borderRadius);
  await expect(theme.getByText('Field Paper', { exact: true })).toBeVisible();
  await expect(body).toHaveCSS('background-color', 'rgb(247, 245, 240)');
  await expect(landingAction).toHaveCSS('background-color', 'rgb(29, 78, 216)');
  await theme.click();
  await expect(body).toHaveCSS('background-color', 'rgb(11, 18, 32)');
  await expect(landingAction).toHaveCSS('background-color', 'rgb(255, 171, 118)');

  await page.goto('/#course/radar/overview');
  const courseAction = page.getByRole('link', { name: 'Start course' });
  await expect(theme).toBeChecked();
  await expect(theme.getByText('Blueprint Dark', { exact: true })).toBeVisible();
  await expect(theme).toHaveCSS('border-radius', radius);
  await expect(body).toHaveCSS('background-color', 'rgb(11, 18, 32)');
  await expect(courseAction).toHaveCSS('background-color', 'rgb(255, 171, 118)');
  await expect(courseAction).toHaveCSS('border-radius', radius);
  await theme.press('Space');
  await expect(theme.getByText('Field Paper', { exact: true })).toBeVisible();
  await expect(body).toHaveCSS('background-color', 'rgb(247, 245, 240)');
  await expect(courseAction).toHaveCSS('background-color', 'rgb(29, 78, 216)');
  await courseAction.click();
  await expect(page.getByRole('button', { name: 'Mark complete' })).toBeVisible();
  await expect(body).toHaveCSS('background-color', 'rgb(247, 245, 240)');
});

test('both lab plots and landing accents follow the selected theme at 320 pixels', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/#interactive-labs');
  const lab = page.locator('#interactive-labs');
  const theme = page.getByRole('switch', { name: 'Dark mode' });
  const curriculum = page.getByRole('link', { name: 'Browse curriculum', exact: true });
  await expect(lab).toBeFocused();

  for (const mode of ['Radar pulse-echo', 'Gradient descent']) {
    await lab.getByRole('tab', { name: mode }).click();
    const panel = lab.getByRole('tabpanel', { name: mode });
    const lesson = panel.getByRole('link', { name: /^Open .* lesson$/ });
    const plot = panel.locator('canvas');
    const frame = panel.locator('.landing-lab-plot');
    const brightness = () => frame.evaluate(element => {
      const sample = document.createElement('canvas').getContext('2d');
      sample.fillStyle = getComputedStyle(element).backgroundColor;
      sample.fillRect(0, 0, 1, 1);
      const [r, g, b] = sample.getImageData(0, 0, 1, 1).data;
      return (r + g + b) / 3;
    });
    const pixels = () => plot.evaluate(canvas => {
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      return data.some((value, index) => index % 4 === 3 && value > 0) ? canvas.toDataURL() : '';
    });

    await expect(lab).toHaveCSS('color-scheme', 'light');
    await expect(curriculum).toHaveCSS('background-color', 'rgb(29, 78, 216)');
    await expect(lesson).toHaveCSS('color', 'rgb(37, 71, 208)');
    await expect.poll(brightness).toBeGreaterThan(180);
    await expect.poll(pixels).not.toBe('');
    const lightPlot = await pixels();

    await theme.click();
    await expect(lab).toHaveCSS('color-scheme', 'dark');
    await expect(curriculum).toHaveCSS('background-color', 'rgb(255, 171, 118)');
    await expect(lesson).toHaveCSS('color', 'rgb(255, 171, 118)');
    await expect.poll(brightness).toBeLessThan(100);
    await expect.poll(pixels).not.toBe(lightPlot);
    await fits(page, 320);
    await theme.click();
  }

  await page.addStyleTag({ content: 'html { font-size: 150%; }' });
  await lab.getByRole('tab', { name: 'Radar pulse-echo' }).click();
  const badge = lab.getByText('Echo above threshold', { exact: true });
  await expect.poll(() => badge.evaluate(element => (
    element.scrollWidth <= element.clientWidth && element.scrollHeight <= element.clientHeight
  ))).toBe(true);
  await fits(page, 320);
});

test('instrument updates both physical models and suspends animation offscreen and when hidden', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.addInitScript(() => {
    window.plotPaints = 0;
    const clear = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (this.canvas.classList.contains('landing-lab-canvas')) window.plotPaints++;
      return clear.apply(this, args);
    };
  });
  await page.goto('/#interactive-labs');
  const lab = page.locator('#interactive-labs');
  const radar = lab.getByRole('tabpanel', { name: 'Radar pulse-echo' });
  const painted = () => page.evaluate(() => window.plotPaints);
  const framesElapsed = () => page.evaluate(() => new Promise(resolve => {
    let count = 0;
    const next = () => ++count >= 10 ? resolve() : requestAnimationFrame(next);
    requestAnimationFrame(next);
  }));
  await expect.poll(painted).toBeGreaterThan(2);
  const echoStatus = radar.getByText('Echo above threshold', { exact: true });
  await expect(echoStatus).toBeVisible();
  await expect(echoStatus).toHaveCSS('text-transform', 'uppercase');
  await radar.getByRole('slider', { name: 'Target range' }).press('End');
  await expect(radar.getByText('30.02 µs')).toBeVisible();
  await radar.getByRole('slider', { name: 'Echo SNR' }).press('Home');
  await expect(radar.getByText('8 dB', { exact: true }).last()).toBeVisible();
  await expect(radar.getByText('Echo below threshold', { exact: true })).toBeVisible();
  await radar.getByRole('slider', { name: 'Pulse width' }).press('End');
  await expect(radar.getByText('510 m', { exact: true })).toBeVisible();

  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const hiddenPaints = await painted();
  await framesElapsed();
  expect(await painted()).toBe(hiddenPaints);
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(painted).toBeGreaterThan(hiddenPaints);
  await page.getByRole('navigation', { name: 'Landing page' }).getByRole('link', { name: 'Methodology' }).click();
  await expect(lab).not.toBeInViewport();
  await framesElapsed();
  const offscreenPaints = await painted();
  await framesElapsed();
  expect(await painted()).toBe(offscreenPaints);

  await page.getByRole('navigation', { name: 'Landing page' }).getByRole('link', { name: 'Interactive Labs' }).click();
  await expect(lab).toBeFocused();
  await lab.getByRole('tab', { name: 'Radar pulse-echo' }).press('ArrowRight');
  await expect(lab.getByRole('tab', { name: 'Gradient descent' })).toBeFocused();
  const descent = lab.getByRole('tabpanel', { name: 'Gradient descent' });
  await expect(descent.getByText('Converging', { exact: true })).toBeVisible();
  await descent.getByRole('button', { name: 'Step', exact: true }).press('Enter');
  await expect(descent.getByText('01', { exact: true })).toBeVisible();
  await descent.getByRole('button', { name: 'Play' }).click();
  await expect(descent.getByText('02', { exact: true })).toBeVisible();
  await descent.getByRole('button', { name: 'Pause' }).click();
  await descent.getByRole('slider', { name: 'Learning rate (α)' }).press('End');
  await descent.getByRole('slider', { name: 'Momentum' }).press('Home');
  await expect(descent.getByText('Diverging', { exact: true })).toBeVisible();
  await descent.getByRole('button', { name: 'Step', exact: true }).click();
  await expect(descent.getByText('01', { exact: true })).toBeVisible();
  await descent.getByRole('button', { name: 'Reset' }).click();
  await expect(descent.getByText('00', { exact: true })).toBeVisible();
  const momentum = descent.getByRole('slider', { name: 'Momentum' });
  await momentum.press('End');
  for (let i = 0; i < 3; i++) await momentum.press('ArrowLeft');
  const stabilityStatus = descent.getByText('Marginal · α = 0.600', { exact: true });
  await expect(stabilityStatus).toBeVisible();
  await expect(stabilityStatus).toHaveCSS('text-transform', 'none');

  await descent.getByRole('link', { name: 'Open optimization lesson' }).click();
  await expect(page).toHaveURL(/#course\/ai-ml\/foundations-sup-opt$/);
  const optimizer = page.getByRole('region', { name: 'Optimizers in a narrow loss ravine' });
  await expect(optimizer.getByRole('slider').first()).toBeVisible();
});

test('touch reading preview checks answers and keeps notes through a theme change and reload', async ({ browser }) => {
  const context = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined, colorScheme: 'light' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Landing page' });
  await nav.getByRole('link', { name: 'Interactive Labs' }).tap();
  const lab = page.locator('#interactive-labs');
  await lab.getByRole('tab', { name: 'Gradient descent' }).tap();
  await lab.getByRole('button', { name: 'Step', exact: true }).tap();
  await expect(lab.getByText('01', { exact: true })).toBeVisible();
  await nav.getByRole('link', { name: 'Curriculum' }).tap();
  const curriculum = page.getByRole('region', { name: 'Course catalog' });
  await expect(curriculum).toBeFocused();
  await expect(curriculum).toHaveCSS('outline-style', 'none');
  await page.getByRole('button', { name: 'Modeling & data science', exact: true }).tap();
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'AI and Machine Learning', exact: true }) });
  await card.getByRole('button', { name: 'Preview syllabus' }).tap();
  const dialog = page.getByRole('dialog', { name: 'AI and Machine Learning' });
  await expect(dialog.getByRole('link', { name: 'Start lesson 1' })).toHaveAttribute('href', '#course/ai-ml/foundations-sup-framing');
  await dialog.getByRole('button', { name: 'Close syllabus' }).tap();
  await expect(card.getByRole('button', { name: 'Preview syllabus' })).toBeFocused();
  await nav.getByRole('link', { name: 'Lesson preview' }).tap();
  await expect(page.locator('#workspace math')).not.toHaveCount(0);
  const check = page.getByRole('button', { name: 'Check answers' });
  await expect(check).toBeDisabled();
  await page.getByText('About 300 m', { exact: true }).tap();
  await check.tap();
  await expect(page.locator('#workspace').getByRole('status').filter({ hasText: '0 of 1 correct.' })).toBeFocused();
  await expect(page.getByText('Best answer')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).tap();
  await page.getByText('About 600 m', { exact: true }).tap();
  await check.tap();
  await expect(page.getByText('1 of 1 correct.')).toBeVisible();
  const notes = page.getByRole('textbox', { name: 'Preview scratchpad' });
  const text = '台灣 field notes — 4 µs → 600 m';
  await notes.fill(text);
  await expect(page.getByText('Saved locally in this browser')).toBeVisible();
  const theme = page.getByRole('switch', { name: 'Dark mode' });
  await theme.tap();
  await expect(theme).toBeChecked();
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', /^#0b1220$/i);
  await page.reload();
  await expect(theme).toBeChecked();
  await expect(notes).toHaveValue(text);
  await expect(check).toBeDisabled();
  expect(await page.evaluate(key => localStorage.getItem(key), notesKey)).toBe(text);
  await fits(page, devices['iPhone 13'].viewport.width);
  await page.getByRole('link', { name: 'Open full lesson' }).tap();
  await expect(page.getByRole('heading', { name: 'How an echo measures distance', level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Pulse and echo', exact: true }).getByRole('slider').first()).toBeVisible();
  await expect(notes).toHaveCount(0);
  await page.getByRole('banner').getByRole('link', { name: 'Fieldbook', exact: true }).tap();
  await nav.getByRole('link', { name: 'Interactive Labs' }).tap();
  await page.getByRole('link', { name: 'Open radar lesson' }).tap();
  await expect(page.getByRole('heading', { name: 'Pulse radar & ranging', level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Pulse and echo', exact: true }).getByRole('slider').first()).toBeVisible();
  expect(errors).toEqual([]);
  await context.close();
});

for (const width of [320, 1440]) {
  for (const colorScheme of ['light', 'dark']) {
    test(`large syllabus and blocked scratchpad at ${width}px in ${colorScheme} with enlarged text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 760 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.addInitScript(key => {
        const original = Storage.prototype.setItem;
        Storage.prototype.setItem = function (name, value) {
          if (name === key) throw new DOMException('Storage quota exceeded', 'QuotaExceededError');
          return original.call(this, name, value);
        };
      }, notesKey);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto('/browser/fixtures/?data=adversarial#curriculum');
      await page.addStyleTag({ content: 'html { font-size: 150%; }' });
      await fits(page, width);
      const trigger = page.getByRole('button', { name: 'Preview syllabus' }).first();
      await trigger.press('Enter');
      const syllabus = page.getByRole('dialog');
      await expect(syllabus.getByRole('link', { name: 'Field telemetry calibration reference 1000', exact: true })).toBeAttached();
      await expect(syllabus.getByRole('heading', { name: /Konfigurationsänderungsfreigabeprotokoll/ }).first()).toBeFocused();
      await expect(syllabus.getByRole('link', { name: 'Start lesson 1' })).toBeVisible();
      await fits(page, width);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await page.getByRole('navigation', { name: 'Landing page' }).getByRole('link', { name: 'Lesson preview' }).click();
      const notes = page.getByRole('textbox', { name: 'Preview scratchpad' });
      await notes.fill('漢字' + 'LongUnbrokenWord'.repeat(25));
      await expect(page.getByText('Browser storage is unavailable.')).toBeVisible();
      await expect(notes).toHaveValue(/LongUnbrokenWord/);
      await fits(page, width);
      expect(errors).toEqual([]);
    });
  }
}
