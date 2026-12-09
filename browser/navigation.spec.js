import { expect, test } from '@playwright/test';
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
    await expect(main.getByRole('heading', { name: 'Sensors, aerospace and physical systems' })).toBeVisible();
    await expect(page.getByText(/learning path/i)).toHaveCount(0);
    await openNavigation('Domain navigation');
    const domainNav = sidebar.getByRole('navigation', { name: 'Domains' });
    await expect(domainNav.getByRole('link')).toHaveCount(7);
    await expect(domainNav.getByRole('link', { name: /^Energy & environment/ })).toHaveAttribute('href', '#domain/energy');
    await expect(sidebar.getByRole('link', { name: 'Radar', exact: true })).toHaveCount(0);
    await fits();

    await domainNav.getByRole('link', { name: /^Sensors & aerospace/ }).click();
    await expect(page).toHaveURL(/#domain\/sensors$/);
    await expect(heading).toHaveText('Sensors, aerospace and physical systems');
    await expect(page).toHaveTitle('Sensors, aerospace and physical systems | Fieldbook');
    await expect(main.locator('.course-card')).toHaveCount(catalog.resolveRoute('#domain/sensors').domain.courses.length);
    await expect(main.getByRole('link', { name: 'Computer Vision & Image Processing', exact: true })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Electrical Engineering Fundamentals', exact: true })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Robotics & Autonomous Systems', exact: true })).toBeVisible();
    await expect(main.getByRole('link', { name: 'GIS, Remote Sensing & Geospatial Engineering', exact: true })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Orbital Mechanics & Space Systems', exact: true })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Guidance, Navigation & Control', exact: true })).toBeVisible();
    await fits();
    await openNavigation('Domain navigation');
    await expect(domainNav.getByRole('link', { name: /^Sensors & aerospace/ })).toHaveAttribute('aria-current', 'page');
    await sidebar.getByRole('link', { name: 'Radar', exact: true }).click();

    await expect(page).toHaveURL(/#course\/radar\/overview$/);
    await expect(heading).toHaveText('Radar');
    await expect(main.getByRole('link', { name: 'Start course' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'Curriculum' })).toBeVisible();
    await expect(main.locator('#curriculum a[aria-current="step"]')).toHaveAttribute('href', '#course/radar/listening-for-an-echo');
    await fits();
    await main.getByRole('link', { name: 'Start course' }).click();
    await expect(page).toHaveURL(/#course\/radar\/listening-for-an-echo$/);

    await openNavigation();
    await expect(sidebar.getByRole('link', { name: 'Overview', exact: true })).toHaveCount(0);
    const title = sidebar.getByRole('link', { name: 'Radar', exact: true });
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
    await sidebar.getByRole('link', { name: 'Sensors & aerospace' }).click();
    await expect(heading).toHaveText('Sensors, aerospace and physical systems');
    await expect(main.getByRole('link', { name: 'Radar', exact: true })).toContainText('Continue');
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
  await page.goto('/#domain/not-a-domain');
  await expect(heading).toHaveText('Learn engineering by working the problem.');
});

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
