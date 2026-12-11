import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { courseHref } from '../src/catalog.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';

const id = 'materials-characterization-failure-analysis';
const course = catalog.coursesById.get(id);
const route = lessonId => '/#course/' + id + '/' + lessonId;

if (course) {
  checkCourseExperience(id, { checkConsole: true });
  checkLabAcceptance(id);
}

test.describe('Materials characterization application', () => {
  test.skip(!course, 'The integration branch registers the course.');

  test('inspection, thermal and mechanical outputs agree with the independent witnesses', async ({ page }) => {
    await page.goto(route('optical-microscopy'));
    const micro = page.getByRole('region', { name: 'Sample prepared microstructure fields' });
    await expect(micro.getByText('8%', { exact: true })).toBeVisible();
    await micro.getByRole('combobox', { name: 'Sample', exact: true }).selectOption('both');
    await expect(micro.getByText('14%', { exact: true })).toBeVisible();
    await micro.getByRole('combobox', { name: 'Prepared field' }).selectOption('unusable');
    await expect(micro.getByText('20%', { exact: true })).toBeVisible();
    await micro.getByRole('combobox', { name: 'Sample', exact: true }).selectOption('selected');
    await expect(micro.getByRole('status')).toContainText('No usable cells remain');

    await page.goto(route('x-ray-diffraction'));
    const pattern = page.getByRole('region', { name: 'Compare overlapping material patterns' });
    await expect(pattern.getByText('44.66981 °', { exact: true })).toBeVisible();
    await pattern.getByRole('slider', { name: 'Instrument zero offset' }).press('End');
    await expect(pattern.getByText('45.06981 °', { exact: true })).toBeVisible();
    await pattern.getByRole('combobox', { name: 'Candidate mixture' }).selectOption('both');
    await pattern.getByText('Inspect exact values').press('Enter');
    await expect(pattern.getByRole('table').getByText('64.17874 °', { exact: true })).toBeVisible();
    await pattern.getByRole('combobox', { name: 'Pattern type' }).selectOption('raman');
    await expect(pattern.getByRole('slider', { name: 'Instrument zero offset' })).toHaveCount(0);
    await expect(pattern.getByRole('table').getByText('410 cm⁻¹', { exact: true })).toHaveCount(2);

    await page.goto(route('differential-scanning-calorimetry'));
    const heat = page.getByRole('region', { name: 'Compare heat flow and mass change' });
    await expect(heat.getByText('24 J/g')).toBeVisible();
    await expect(heat.getByText('18%')).toBeVisible();
    await heat.getByRole('combobox', { name: 'Heating record' }).selectOption('second');
    await expect(heat.getByText('0 J/g')).toBeVisible();
    await expect(heat.getByText('0%', { exact: true })).toBeVisible();

    await page.goto(route('tensile-stress-strain'));
    const tensile = page.getByRole('region', { name: 'Convert tensile force and extension' });
    await expect(tensile.getByText('100 MPa / 0.0005 m/m')).toBeVisible();
    await expect(tensile.getByText('200 GPa')).toBeVisible();
    await expect(tensile.getByText('240 MPa')).toBeVisible();
    await tensile.getByRole('slider', { name: 'Original area' }).press('Home');
    await expect(tensile.locator('[data-point-label="Row 2: 200 MPa"]')).toBeVisible();
    await expect(page.getByRole('cell', { name: '1038.563785', exact: true })).toBeVisible();

    await page.goto(route('fatigue-testing'));
    const fatigue = page.getByRole('region', { name: 'Read fatigue failures and runouts' });
    await expect(fatigue.locator('[data-outcome="runout"]')).toHaveCount(2);
    await expect(fatigue.getByText('Unresolved', { exact: true })).toBeVisible();
    await fatigue.getByRole('combobox', { name: 'Stress amplitude' }).selectOption('180');
    await expect(fatigue.locator('[data-outcome="failure"]')).toHaveCount(3);
    await expect(fatigue.getByText('300,000 cycles', { exact: true })).toBeVisible();

    await page.goto(route('ultrasonic-inspection'));
    const echo = page.getByRole('region', { name: 'Locate a pulse-echo indication' });
    await expect(echo.getByText('15 mm', { exact: true })).toBeVisible();
    await echo.getByRole('combobox', { name: 'Echo evidence' }).selectOption('late');
    await expect(echo.getByRole('status')).toContainText('outside the section');
    await expect(echo.getByText('15 mm', { exact: true })).toHaveCount(0);
  });

  test('the dossier carries missing evidence and keeps qualifications pending even after a passing coupon', async ({ page }) => {
    await page.goto(route('trace-the-root-cause'));
    const lab = page.getByRole('region', { name: 'Build a failure dossier' });
    const step = lab.getByRole('slider', { name: 'Evidence step' });
    await step.press('End');
    await expect(lab.getByText('67.5% / 90%', { exact: true })).toBeVisible();
    await expect(lab.getByRole('status')).toContainText('Hold.');
    await lab.getByRole('checkbox', { name: 'Earlier inspection available' }).press('Space');
    await expect(lab.getByText(/Timing remains unresolved/)).toBeVisible();
    await lab.getByText('Inspect exact values').press('Enter');
    await expect(lab.getByRole('table').getByText(/Record unavailable/)).toBeVisible();
    await lab.getByRole('combobox', { name: 'Compression record' }).selectOption('304');
    await expect(lab.getByRole('status')).toContainText('Production evidence and release approval remain pending.');
    await lab.getByRole('combobox', { name: 'Case file' }).selectOption('electronics');
    await expect(lab.getByText(/Hold the return and companion units/).first()).toBeVisible();
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(step).toHaveValue('1');
  });

  test('all orientations lead to practice and figures stay contained at 320px with 200% text', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    const main = page.getByRole('main');
    for (const unit of course.curriculum.flatMap(group => group.units)) {
      const [opening, next] = unit.lessons;
      const firstPractice = unit.lessons.find(lesson => !lesson.intro);
      await page.goto('/' + courseHref(course, opening));
      const action = main.getByRole('link', { name: 'Next lesson' });
      await expect(action).toHaveAttribute('href', courseHref(course, next));
      await action.press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(next.title);
      await page.goto('/' + courseHref(course, firstPractice));
      await expect(main.getByRole('link', { name: opening.title, exact: true })).toBeVisible();
    }
    for (const lesson of course.lessons.filter(lesson => lesson.illustration || lesson.lab)) {
      await page.goto(route(lesson.id));
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      const marks = main.locator('svg[role="img"]:visible');
      await expect(marks.first()).toBeVisible();
      const clipped = await marks.evaluateAll(figures => figures.flatMap(figure => {
        const { width, height } = figure.viewBox.baseVal;
        return [...figure.querySelectorAll('text')].filter(text => {
          const box = text.getBBox();
          return box.x < -0.5 || box.y < -0.5 || box.x + box.width > width + 0.5 || box.y + box.height > height + 0.5;
        }).map(text => text.textContent);
      }));
      expect(clipped, lesson.id).toEqual([]);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  });

  for (const colorScheme of ['light', 'dark']) {
    test.describe('narrow touch ' + colorScheme, () => {
      test.use({ viewport: { width: 320, height: 800 }, hasTouch: true, colorScheme, reducedMotion: 'reduce' });
      test('tap and reset at 200% text', async ({ page }) => {
        await page.goto(route('optical-microscopy'));
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        const lab = page.getByRole('region', { name: 'Sample prepared microstructure fields' });
        const overlay = lab.getByRole('checkbox', { name: 'Show annotations' });
        await overlay.tap();
        await expect(overlay).not.toBeChecked();
        await lab.getByText('Inspect exact values').tap();
        await expect(lab.getByRole('table')).toBeVisible();
        await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
        await expect(overlay).toBeChecked();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      });
    });
  }

  test('an interrupted diffraction lab stays local and recovers', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const asset = /\/(?:assets\/Diffraction-[^/]+\.js|labs\/Diffraction\.jsx)(?:\?.*)?$/;
    await page.route(asset, request => request.abort());
    await page.goto(route('x-ray-diffraction'));
    const lab = page.getByRole('region', { name: 'Compare overlapping material patterns' });
    await expect(lab.getByRole('alert')).toHaveText('This lab could not load.');
    await expect(page.getByRole('link', { name: 'Next lesson' })).toBeVisible();
    await expect(lab.getByRole('button', { name: 'Reset lab parameters' })).toBeDisabled();
    await page.getByRole('button', { name: 'Reveal answer' }).first().press('Enter');
    await expect(page.getByRole('button', { name: 'Hide answer' })).toBeVisible();
    await page.unroute(asset);
    await lab.getByRole('button', { name: 'Reload lesson' }).press('Enter');
    await expect(lab.getByRole('slider', { name: 'Instrument zero offset' })).toBeEnabled();
  });
});
