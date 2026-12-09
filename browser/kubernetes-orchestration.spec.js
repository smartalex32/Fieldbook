import { devices, expect, test } from '@playwright/test';
import course from '../src/courses/kubernetes-orchestration/course.js';
import { checkCourseExperience } from './fixtures/course-experience.js';

const base = '/#course/kubernetes-orchestration/';
const units = course.curriculum.flatMap(group => group.units);
const labLessons = units.flatMap(unit => unit.lessons).filter(lesson => lesson.lab);
const fits = (page, width) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

test.describe.configure({ mode: 'parallel' });
checkCourseExperience(course.id, { checkConsole: true });

for (const width of [320, 1280]) {
  for (const colorScheme of ['light', 'dark']) {
    test(`Cedar labs fit ${width}px in ${colorScheme} with enlarged text and exposed traces`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      for (const lesson of labLessons) {
        await page.goto(base + lesson.id);
        const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
        await expect(lab.locator('.cedar-lab')).toBeVisible();
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
        const disclosure = lab.locator('details > summary');
        await disclosure.evaluate(element => element.scrollIntoView({ block: 'start' }));
        await disclosure.press('Enter');
        await expect.poll(() => disclosure.evaluate(element => {
          const rect = element.getBoundingClientRect();
          const visible = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
          return element.contains(visible);
        })).toBe(true);
        const ledger = lab.getByRole('region', { name: await disclosure.textContent(), exact: true });
        await expect(ledger.getByRole('columnheader').first()).toBeVisible();
        await page.keyboard.press('Tab');
        await expect(ledger).toBeFocused();
        await ledger.press('ArrowRight');
        for (const slider of await lab.getByRole('slider').all()) {
          await slider.press('Home');
          await expect(slider).toHaveValue(await slider.getAttribute('min'));
          await slider.press('End');
          await expect(slider).toHaveValue(await slider.getAttribute('max'));
          await fits(page, width);
        }
        for (const checkbox of await lab.getByRole('checkbox').all()) {
          await checkbox.press('Space');
          await expect(checkbox).not.toBeChecked();
        }
        const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
        await reset.press('Enter');
        await expect(reset).toBeFocused();
        await expect(lab.locator('.lab-metrics')).not.toContainText(/\b(?:NaN|Infinity|undefined)\b/);
        await fits(page, width);
      }
      expect(errors).toEqual([]);
    });
  }

  test(`each introduction leads to its first practice at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const main = page.getByRole('main');
    for (const unit of units) {
      const intro = unit.lessons[0];
      const practice = unit.lessons.find(lesson => !lesson.intro);
      await page.goto(base + practice.id);
      const preparation = main.locator('.lesson-preparation').getByRole('link', { name: intro.title, exact: true });
      await preparation.press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(intro.title);
      for (const next of unit.lessons.slice(1, unit.lessons.indexOf(practice) + 1)) {
        await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(next.title);
      }
      await fits(page, width);
    }
  });
}

test('reconciliation resumes after API loss and the topology distinguishes the failed hop', async ({ page }) => {
  await page.goto(base + 'reconcile-replicas');
  const step = page.getByRole('button', { name: 'Advance one step' });
  await step.press('Enter');
  const api = page.getByRole('checkbox', { name: 'API reachable' });
  await api.press('Space');
  await step.press('Enter');
  const status = page.locator('.cedar-status');
  await expect(status).toContainText('API unavailable');
  await expect(page.locator('.lab-metrics')).toContainText('Available replicas2');
  await api.press('Space');
  await step.press('Enter');
  await expect(status).toContainText('records a worker assignment');
  await step.press('Enter');
  await step.press('Enter');
  await expect(page.locator('.lab-metrics')).toContainText('Available replicas3');

  await page.goto(base + 'follow-a-service');
  const scenario = page.getByRole('combobox', { name: 'Request case' });
  await scenario.selectOption('selector');
  await expect(status).toContainText('First stopped hop: Service selector.');
  await expect(page.getByRole('list', { name: 'Observed request path' })).toContainText('resolves to the Service');
  await scenario.selectOption('unready');
  await expect(status).toContainText('First stopped hop: Endpoint readiness.');
  await expect(page.locator('.lab-metrics')).toContainText('Matched Pods2');
  await page.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(status).toContainText('Request succeeds');
});

test('placement and rollout explain physical and readiness blocks', async ({ page }) => {
  await page.goto(base + 'schedule-a-pod');
  await page.getByRole('slider', { name: 'CPU request' }).press('ArrowRight');
  await page.getByRole('combobox', { name: 'Required location' }).selectOption('West');
  const status = page.locator('.cedar-status');
  await expect(status).toContainText('Pending');
  await expect(page.getByRole('list', { name: 'Worker topology' })).toContainText('CPU short by 250 mCPU');
  await expect(page.locator('.lab-metrics')).toContainText('1250 mCPU');

  await page.goto(base + 'roll-a-deployment');
  await page.getByRole('slider', { name: 'Physical spare slots' }).press('Home');
  const advance = page.getByRole('button', { name: 'Advance one step' });
  await advance.click();
  await advance.click();
  await expect(status).toContainText('Blocked by placement capacity');
  await page.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await page.getByRole('checkbox', { name: 'Replacement passes readiness' }).press('Space');
  for (let index = 0; index < 3; index++) await advance.press('Enter');
  await expect(status).toContainText('Blocked by readiness');
  await expect(page.locator('.lab-metrics')).toContainText('Occupied slots4 / 4');
  await expect(page.locator('.lab-metrics')).toContainText('Available replicas3');
});

for (const colorScheme of ['light', 'dark']) {
  test(`Cedar fail-and-recover flow responds to phone touch in ${colorScheme}`, async ({ browser, browserName, baseURL }) => {
    const device = devices[browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7'];
    const page = await browser.newPage({ ...device, baseURL, colorScheme, reducedMotion: 'reduce' });
    try {
      await page.goto(base + 'recover-a-release');
      const status = page.locator('.cedar-status');
      const repair = page.getByRole('combobox', { name: 'Selected repair' });
      await page.getByRole('button', { name: 'Inspect evidence' }).tap();
      await expect(status).toContainText('Readiness check fails');
      await repair.selectOption('capacity');
      await page.getByRole('button', { name: 'Apply selected repair' }).tap();
      await expect(status).toContainText('Still blocked');
      await repair.selectOption('revert');
      await page.getByRole('button', { name: 'Apply selected repair' }).tap();
      await expect(page.locator('.lab-metrics')).toContainText('Representative requestUntested');
      await page.getByRole('button', { name: 'Verify request' }).tap();
      await expect(status).toContainText('Verified');
      await page.getByRole('combobox', { name: 'Simulated fault' }).selectOption('worker');
      await page.getByRole('button', { name: 'Inspect evidence' }).tap();
      await expect(status).toContainText('no eligible capacity');
      await repair.selectOption('capacity');
      await page.getByRole('button', { name: 'Apply selected repair' }).tap();
      await page.getByRole('button', { name: 'Verify request' }).tap();
      await expect(status).toContainText('Verified');
      await page.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(page.getByRole('combobox', { name: 'Simulated fault' })).toHaveValue('release');
      await expect(page.locator('.lab-metrics')).toContainText('Available replicas2');
      await fits(page, device.viewport.width);
    } finally {
      await page.close();
    }
  });
}

test('both equation tooltips define the quantities and units', async ({ page }) => {
  for (const [lesson, term] of [
    ['roll-a-deployment', 'Planned availability floor in replicas.'],
    ['scale-work-and-nodes', 'Observed mean CPU utilisation in percent of request.'],
  ]) {
    await page.goto(base + lesson);
    const equation = page.locator('#concepts').getByRole('button', { name: /Show equation terms/ }).first();
    await equation.press('Enter');
    await expect(page.getByRole('tooltip')).toContainText(term);
    await page.keyboard.press('Escape');
    await expect(equation).toBeFocused();
  }
});
