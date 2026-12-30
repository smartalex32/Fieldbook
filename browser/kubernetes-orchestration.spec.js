import { devices, expect, test } from '@playwright/test';
import course from '../src/courses/kubernetes-orchestration/course.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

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
        await page.evaluate(async () => {
          document.documentElement.style.fontSize = '200%';
          await document.fonts.ready;
        });
        await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
        await expect.poll(() => page.evaluate(() => {
          const header = document.querySelector('.site-header');
          const tabs = document.querySelector('.lesson-tabs');
          return parseInt(getComputedStyle(document.documentElement).getPropertyValue('--site-header-height'), 10) === header.offsetHeight
            && parseInt(getComputedStyle(tabs.closest('main')).getPropertyValue('--lesson-tabs-height'), 10) === tabs.offsetHeight;
        })).toBe(true);
        const disclosure = lab.locator('details > summary');
        await disclosure.evaluate(element => element.scrollIntoView({ block: 'start', behavior: 'instant' }));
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
          expect((await slider.boundingBox()).height).toBeGreaterThanOrEqual(24);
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
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(practice.title);
      // The lesson moves focus on the next frame. Let that finish before using the sidebar.
      await page.evaluate(() => new Promise(requestAnimationFrame));
      const preparation = (await openCourseUnits(page)).getByRole('link', { name: intro.title, exact: true });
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

test('reconciliation resumes after API loss and the topology explains a shared forwarding failure', async ({ page }) => {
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
  const path = page.getByRole('list', { name: 'Observed request path' });
  await scenario.selectOption('selector');
  await expect(status).toContainText('First failed check: Service selector match.');
  await expect(path).toContainText('resolves to the Service');
  await expect(path).toContainText('Forwarding fails');
  await expect(path).not.toContainText('Service selector');
  await page.getByText('Backend configuration evidence', { exact: true }).press('Enter');
  const configuration = page.getByRole('region', { name: 'Backend configuration evidence' });
  await expect(configuration).toContainText('app=cedr matches no Pods.');
  await scenario.selectOption('unready');
  await expect(status).toContainText('First failed check: Endpoint readiness.');
  await expect(path).toContainText('Forwarding fails');
  await expect(configuration).toContainText('Both matching addresses are unready.');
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
  await page.getByRole('slider', { name: 'Allowed unavailable' }).press('End');
  for (let index = 0; index < 4; index++) await advance.press('Enter');
  await expect(status).toContainText('Blocked by readiness');
  await expect(page.locator('.lab-metrics')).toContainText('Availability floor2');
  await expect(page.locator('.lab-metrics')).toContainText('Available replicas2');
  await expect(page.locator('.lab-metrics')).toContainText('Occupied slots3 / 4');
  await page.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  for (let index = 0; index < 12; index++) await advance.press('Enter');
  await expect(page.locator('.lab-metrics')).toContainText('Old / new available0 / 3');
  await expect(page.locator('.lab-metrics')).toContainText('Available replicas3');
  await expect(page.getByText(/Target cedar-r18/)).toBeVisible();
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
      await expect(page.locator('.cedar-diagram')).toContainText('Tried capacity');
      await repair.selectOption('revert');
      await page.getByRole('button', { name: 'Apply selected repair' }).tap();
      await expect(page.getByText(/Observed revision cedar-r19/)).toBeVisible();
      await expect(page.getByRole('list', { name: 'Current EndpointSlice snapshot' })).toContainText('192.0.2.33:8080 (ready)');
      await expect(page.locator('.lab-metrics')).toContainText('Representative requestUntested');
      await page.getByRole('button', { name: 'Verify request' }).tap();
      await expect(status).toContainText('Verified');
      await expect(page.getByText(/Observed response.*HTTP 200.*index-042/)).toBeVisible();
      await page.getByRole('combobox', { name: 'Simulated fault' }).selectOption('worker');
      await expect(status).toContainText('West is lost with Catalogue B and C');
      await page.getByRole('button', { name: 'Inspect evidence' }).tap();
      await expect(status).toContainText('no eligible capacity');
      await expect(page.locator('.cedar-diagram')).toContainText('250 mCPU · 256 MiB');
      await repair.selectOption('capacity');
      await page.getByRole('button', { name: 'Apply selected repair' }).tap();
      await expect(status).toContainText('West-R');
      await expect(page.getByText(/Observed revision cedar-r17/)).toBeVisible();
      await page.getByRole('button', { name: 'Verify request' }).tap();
      await expect(status).toContainText('Verified');
      await expect(page.getByText(/Observed response.*HTTP 200.*index-042.*192.0.2.15/)).toBeVisible();
      await page.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(page.getByRole('combobox', { name: 'Simulated fault' })).toHaveValue('release');
      await expect(page.locator('.lab-metrics')).toContainText('Available replicas2');
      await fits(page, device.viewport.width);
    } finally {
      await page.close();
    }
  });
}

for (const width of [320, 1280]) {
  test(`direct capstone links support timed restore and a stale response at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme: width === 320 ? 'dark' : 'light', reducedMotion: 'reduce' });
    const path = base + 'assessment/cedar-release-rehearsal';
    const main = page.getByRole('main');
    await page.goto(path);
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    for (const [label, lesson] of [['worker ledger', 'schedule-a-pod'], ['rollout lab', 'roll-a-deployment'], ['recovery lab', 'recover-a-release']]) {
      await expect(main.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', (base + lesson).slice(1));
    }
    await main.getByRole('link', { name: 'worked Cedar evidence packet' }).press('Enter');
    await expect(main.getByText('Replay the Cedar evidence packet')).toBeVisible();
    for (const record of [
      /cedar-r18.*cedar-r19/,
      /ReadOnlyMany.*West-R/,
      /maintenance Pod on West.*250 mCPU and 768 MiB free/,
      /Promotion observation.*192.0.2.23:8080.*index-042/,
      /10:05 UTC.*10:12 UTC/,
      /10:23 UTC.*7 min.*11 min/,
    ]) {
      await expect(main.getByText(record).last()).toBeVisible();
    }
    await fits(page, width);
    await main.getByRole('link', { name: 'recovery lab', exact: true }).press('Enter');
    await main.getByRole('button', { name: 'Inspect evidence' }).press('Enter');
    await main.getByRole('button', { name: 'Apply selected repair' }).press('Enter');
    await main.getByRole('combobox', { name: 'Simulated index response' }).selectOption('stale');
    const verify = main.getByRole('button', { name: 'Verify request' });
    await verify.press('Enter');
    await expect(verify).toBeFocused();
    await expect(verify).toBeDisabled();
    await expect(main.locator('.cedar-status')).toContainText('Withhold recovery acceptance');
    await expect(main.locator('.lab-metrics')).toContainText('Available replicas3');
    await expect(main.getByText(/Observed response.*HTTP 200.*index-041/)).toBeVisible();
    await main.getByText('Observed event trace', { exact: true }).press('Enter');
    const ledger = main.getByRole('region', { name: 'Observed event trace' });
    await expect(ledger.getByRole('row').last()).toContainText('cedar-r19');
    await expect(ledger.getByRole('row').last()).toContainText('index-041');
    await fits(page, width);
  });
}

test('both equation tooltips define the quantities and units', async ({ page }) => {
  for (const [lesson, term] of [
    ['roll-a-deployment', 'Planned availability floor in replicas.'],
    ['scale-work-and-nodes', 'Observed request-weighted CPU utilisation as a percentage of total requests.'],
  ]) {
    await page.goto(base + lesson);
    const equation = page.locator('#concepts').getByRole('button', { name: /Show equation terms/ }).first();
    await equation.press('Enter');
    await expect(page.getByRole('tooltip')).toContainText(term);
    await page.keyboard.press('Escape');
    await expect(equation).toBeFocused();
  }
});

test('Cedar distinguishes missing evidence, a stale sample and an old snapshot', async ({page}) => {
  await page.setViewportSize({ width: 320, height: 840 });
  await page.goto(base + 'rehearse-cedar');
  const lab = page.locator('.experiment');
  const outcome = lab.locator('.cedar-status');
  await expect(outcome).toContainText('Wrong reply');
  await lab.getByLabel('Edge reply').selectOption('Absent');
  await lab.getByLabel('Snapshot time').selectOption('10:00');
  await expect(outcome).toContainText('No sample. Backup too old.');
  await lab.getByLabel('Edge reply').selectOption('Approved');
  await lab.getByLabel('Snapshot time').selectOption('10:05');
  await expect(outcome).toContainText('three checks pass');
  await lab.getByLabel('Maintenance').selectOption('Off');
  await expect(lab.locator('.lab-metrics')).toContainText('First placements2');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(outcome).toContainText('Wrong reply');
  await fits(page, 320);
});

test('Cedar prompts change the selector, ratio, volume and live revision in the plots', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 812 });
  const lab = page.locator('.experiment');
  const plot = lab.locator('.lab-stage-plot');
  await page.goto(base + 'read-api-objects');
  await lab.getByRole('combobox', { name: 'Tier', exact: true }).selectOption('any');
  await expect(plot).toContainText('app=cedar');
  await expect(plot).toContainText('2 of 3');
  await expect(plot).not.toContainText('app=cedar,tier=');

  await page.goto(base + 'scale-work-and-nodes');
  const use = lab.getByRole('slider', { name: 'Use per reader' });
  for (let i = 0; i < 5; i++) await use.press('ArrowRight');
  await expect(plot).toContainText('Before rounding: 4.25');
  await expect(plot).toContainText('5 copies');

  await page.goto(base + 'bind-persistent-data');
  await lab.getByRole('combobox', { name: 'Old disc size (GiB)', exact: true }).selectOption('40');
  await lab.getByRole('combobox', { name: 'Storage', exact: true }).selectOption('New delayed');
  await lab.getByRole('combobox', { name: 'Reader', exact: true }).selectOption('East');
  for (const label of ['Old · index', '40 GiB', 'New · empty', '10 GiB']) {
    await expect(plot.locator('.cedar-diagram')).toContainText(label);
  }
  await page.goto(base + 'reconcile-from-git');
  await lab.getByRole('combobox', { name: 'Revision', exact: true }).selectOption('c · v1');
  await lab.getByRole('combobox', { name: 'Apply revision', exact: true }).selectOption('No');
  await expect(plot).toContainText('b · v2');
  await expect(lab.locator('.cedar-status')).toContainText('Revision b remains');
});
