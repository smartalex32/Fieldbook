import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';

const viewports = [320, 1280].flatMap(width => ['light', 'dark'].map(theme => ({ width, theme })));

for (const { width, theme } of viewports) {
  test(`landing, domain, course and overview navigation at ${width}px in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const compact = width <= 800;
    const main = page.getByRole('main');
    const sidebar = page.locator('#course-sidebar');
    const heading = page.getByRole('heading', { level: 1 });
    const fits = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const openNavigation = async (name = 'Course navigation') => {
      if (!compact) return;
      await page.getByRole('button', { name: 'Open navigation' }).click();
      await expect(page.getByRole('dialog', { name })).toBeVisible();
    };

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expect(heading).toHaveText('Learn engineering by working the problem.');
    await main.getByRole('link', { name: 'Browse by domain' }).click();
    await expect(page).toHaveURL(/#courses$/);
    await expect(main.getByRole('heading', { name: 'Electromagnetics, RF & Photonics' })).toBeVisible();
    await expect(page.getByText(/learning path/i)).toHaveCount(0);
    await openNavigation('Domain navigation');
    const domainNav = sidebar.getByRole('navigation', { name: 'Domains' });
    await expect(domainNav.getByRole('link')).toHaveCount(15);
    await expect(domainNav.getByRole('link', { name: /^Energy & Environment/ })).toHaveAttribute('href', '#domain/energy');
    await expect(sidebar.getByRole('link', { name: 'Radar Engineering', exact: true })).toHaveCount(0);
    await fits();

    await domainNav.getByRole('link', { name: /^RF & Photonics/ }).click();
    await expect(page).toHaveURL(/#domain\/electromagnetics-photonics$/);
    await expect(heading).toHaveText('Electromagnetics, RF & Photonics');
    await expect(page).toHaveTitle('Electromagnetics, RF & Photonics | Fieldbook');
    await expect(main.locator('.course-card')).toHaveCount(catalog.resolveRoute('#domain/electromagnetics-photonics').domain.courses.length);
    await expect(main.getByText('6 registered · 1 planned · 7 total', { exact: false })).toBeVisible();
    const planned = main.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Photonics & Laser Engineering' }) });
    await expect(planned.getByText('Planned', { exact: true })).toBeVisible();
    await expect(planned.getByRole('link')).toHaveCount(0);
    await fits();
    await openNavigation('Domain navigation');
    await expect(domainNav.getByRole('link', { name: /^RF & Photonics/ })).toHaveAttribute('aria-current', 'page');
    await sidebar.getByRole('link', { name: 'Radar Engineering', exact: true }).click();

    await expect(page).toHaveURL(/#course\/radar\/overview$/);
    await expect(heading).toHaveText('Radar Engineering');
    await expect(main.getByRole('link', { name: 'Start course' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'Curriculum' })).toBeVisible();
    await expect(main.locator('#curriculum a[aria-current="step"]')).toHaveAttribute('href', '#course/radar/listening-for-an-echo');
    await fits();
    await main.getByRole('link', { name: 'Start course' }).click();
    await expect(page).toHaveURL(/#course\/radar\/listening-for-an-echo$/);

    await openNavigation();
    await expect(sidebar.getByRole('link', { name: 'Overview', exact: true })).toHaveCount(0);
    const title = sidebar.getByRole('link', { name: 'Radar Engineering', exact: true });
    await expect(title).not.toHaveAttribute('aria-current', 'page');
    await expect(sidebar.locator('.group-button small')).toHaveCount(0);
    await title.click();
    await expect(page).toHaveURL(/#course\/radar\/overview$/);
    await expect(main.getByRole('link', { name: 'Resume learning' })).toBeVisible();
    await openNavigation();
    await expect(title).toHaveAttribute('aria-current', 'page');
    if (compact) {
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
    }
    await main.getByRole('link', { name: 'Sources' }).click();
    await expect(page).toHaveURL(/#course\/radar\/sources$/);
    await page.goBack();
    await main.getByRole('link', { name: 'Course reference' }).click();
    await expect(main.getByRole('heading', { name: 'Equations' })).toBeVisible();

    await openNavigation();
    await sidebar.getByRole('link', { name: 'RF & Photonics' }).click();
    await expect(heading).toHaveText('Electromagnetics, RF & Photonics');
    await expect(main.getByRole('link', { name: 'Radar Engineering', exact: true })).toContainText('Continue');
    await openNavigation('Domain navigation');
    const home = compact ? sidebar : page.getByRole('banner');
    await home.getByRole('link', { name: 'Fieldbook', exact: true }).click();
    await expect(main.getByRole('heading', { name: 'Continue learning' })).toBeVisible();
    await expect(main.getByRole('link', { name: /Radar/ }).first()).toHaveAttribute('href', '#course/radar/listening-for-an-echo');
    await fits();
    expect(errors).toEqual([]);
  });
}

test('legacy hashes keep their destinations', async ({ page }) => {
  const heading = page.getByRole('heading', { level: 1 });
  await page.goto('/#courses');
  await expect(heading).toHaveText('Learn engineering by working the problem');
  await page.goto('/#course/containerization');
  await expect(page).toHaveURL(/#course\/containerization$/);
  await expect(page.getByRole('button', { name: 'Mark complete' })).toBeVisible();
  await page.goto('/#pulse-echo');
  await expect(heading).toHaveText('Pulse radar & ranging');
  await page.goto('/#domain/sensors');
  await expect(heading).toHaveText('Sensors, aerospace and physical systems');
  await expect(page.getByRole('main').getByRole('link', { name: 'Radar Engineering', exact: true })).toBeVisible();
  await page.goto('/#domain/not-a-domain');
  await expect(heading).toHaveText('Learn engineering by working the problem.');
});

test('phone touch navigation opens planned scope and registered courses in the new domains', async ({ browser }) => {
  const context = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined });
  try {
    const page = await context.newPage();
    await page.goto('/browser/fixtures/?data=planned#curriculum');
    const curriculum = page.getByRole('region', { name: 'Course catalog' });
    await curriculum.getByRole('button', { name: 'Signals, Sensing & Imaging', exact: true }).tap();
    const planned = curriculum.getByRole('article').filter({ hasText: 'Field Measurements' });
    const trigger = planned.getByRole('button', { name: 'View planned scope' });
    await trigger.tap();
    const dialog = page.getByRole('dialog', { name: 'Field Measurements' });
    await expect(dialog.getByText('In development', { exact: true })).toBeVisible();
    await expect(dialog.getByRole('link')).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Close syllabus' }).tap();
    await expect(trigger).toBeFocused();
    await page.goto('/#curriculum');
    await curriculum.getByRole('button', { name: 'Space Systems', exact: true }).tap();
    await curriculum.getByRole('link', { name: 'Open domain overview' }).tap();
    const main = page.getByRole('main');
    const space = catalog.domains.find(domain => domain.id === 'space-systems');
    const total = space.courses.length + space.planned.length;
    await expect(main.getByText(`${space.courses.length} registered · ${space.planned.length} planned · ${total} total`)).toBeVisible();
    await main.getByRole('link', { name: 'Orbital Mechanics & Space Systems', exact: true }).tap();
    await expect(page).toHaveURL(/#course\/orbital-mechanics-space-systems\/overview$/);
    await expect(main.getByRole('link', { name: 'Start course' })).toBeVisible();
  } finally {
    await context.close();
  }
});

for (const { width, theme } of viewports) {
  test(`domain listings at ${width}px in ${theme} with enlarged text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/#courses');
    await page.addStyleTag({ content: 'html { font-size: 150%; }' });
    const main = page.getByRole('main');
    const fits = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const software = main.getByRole('link', { name: 'Software Architecture & Development', exact: true });
    await expect(software).toContainText('14 registered · 0 planned · 14 total');
    await fits();
    await software.press('Enter');
    await expect(main.locator('.course-card')).toHaveCount(14);
    await expect(main.getByRole('link', { name: 'Messaging Protocols & Event-Driven Architecture', exact: true })).toBeVisible();
    await fits();

    await page.goto('/browser/fixtures/?data=adversarial#courses');
    await page.addStyleTag({ content: 'html { font-size: 150%; }' });
    await main.getByRole('link', { name: 'Signal Processing, Sensing & Imaging', exact: true }).press('Enter');
    await expect(main.getByRole('link', { name: /Konfigurationsänderungsfreigabeprotokoll/ })).toBeVisible();
    await fits();
    expect(errors).toEqual([]);
  });
}

test('startup follows a bookmark change from the bare course route', async ({ page }) => {
  await page.addInitScript(() => {
    const subscribe = window.addEventListener;
    window.addEventListener = function (type, ...args) {
      if (type === 'hashchange') {
        window.addEventListener = subscribe;
        // Simulate a bookmark change whose event has already passed before subscription.
        window.history.replaceState(null, '', '#course/ai-ml/foundations-sup-framing');
      }
      return subscribe.call(this, type, ...args);
    };
  });
  await page.goto('/#course/ai-ml');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Problem Framing, Data Pipelines, and Baselines');
});
