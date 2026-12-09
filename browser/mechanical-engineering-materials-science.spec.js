import { devices, expect, test } from '@playwright/test';
import { courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';

const id = 'mechanical-engineering-materials-science';

test.describe.configure({ mode: 'parallel' });
checkCourseExperience(id, { checkConsole: true });

async function openLab(page, lessonId) {
  const course = catalog.coursesById.get(id);
  const lesson = course.lessons.find(item => item.id === lessonId);
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
  await expect(lab.locator('.mech-lab')).toBeVisible();
  return lab;
}

for (const [width, colorScheme] of [[320, 'light'], [320, 'dark'], [1280, 'light'], [1280, 'dark']]) {
  test(`mechanics controls at ${width}px, ${colorScheme} and enlarged text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const course = catalog.coursesById.get(id);
    const invalid = /\b(?:NaN|Infinity|undefined)\b/;
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));

    for (const lesson of course.lessons.filter(item => item.lab)) {
      const lab = await openLab(page, lesson.id);
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await expect(lab.locator('.lab-metrics')).not.toContainText(invalid);
      const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
      for (const slider of await lab.getByRole('slider').all()) {
        const initial = await slider.inputValue();
        const [minimum, maximum] = await slider.evaluate(control => [control.min, control.max]);
        await expect(slider).toHaveAccessibleName(/\S/);
        for (const [key, value] of [['Home', minimum], ['End', maximum]]) {
          await slider.press(key);
          await expect(slider).toBeFocused();
          await expect(slider).toHaveValue(value);
          await expect(slider).toHaveAttribute('aria-valuetext', /\S/);
          await expect(lab.locator('.lab-metrics')).not.toContainText(invalid);
        }
        await reset.press('Enter');
        await expect(slider).toHaveValue(initial);
      }
      for (const select of await lab.getByRole('combobox').all()) {
        const initial = await select.inputValue();
        const alternate = await select.locator('option').evaluateAll((options, value) => options.find(option => option.value !== value).value, initial);
        await expect(select).toHaveAccessibleName(/\S/);
        await select.selectOption(alternate);
        await expect(lab.locator('.lab-metrics')).not.toContainText(invalid);
        await reset.press('Enter');
        await expect(select).toHaveValue(initial);
      }
      const summary = lab.locator('details > summary');
      await summary.press('Enter');
      await expect(lab.getByRole('table')).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    expect(errors).toEqual([]);
  });
}

for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
  test(`mechanics unit introductions lead to practice at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const course = catalog.coursesById.get(id);
    for (const { lessons } of course.curriculum.flatMap(group => group.units)) {
      const [intro] = lessons;
      const practice = lessons.find(item => !item.intro);
      await page.goto('/' + courseHref(course, practice));
      const link = page.locator('.lesson-preparation').getByRole('link', { name: intro.title, exact: true });
      await link.press('Enter');
      await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(intro.title);
      for (const next of lessons.slice(1, lessons.indexOf(practice) + 1)) {
        await page.getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(next.title);
      }
    }
  });
}

test('beam separates material stiffness, section stress and the probe readout', async ({ page }) => {
  const lab = await openLab(page, 'beam-deflection');
  const metrics = lab.locator('.lab-metrics');
  await expect(metrics.getByText('10.00 kN·m', { exact: true })).toBeVisible();
  await expect(metrics.getByText('3.25 mm', { exact: true })).toBeVisible();
  await lab.getByRole('combobox', { name: 'Material', exact: true }).selectOption('aluminium');
  await expect(metrics.getByText('9.43 mm', { exact: true })).toBeVisible();
  await expect(metrics.getByText('48.8 MPa', { exact: true })).toBeVisible();
  await lab.getByRole('combobox', { name: /Cross-section/ }).selectOption('square');
  await expect(lab.getByText(/exceed the elastic or small-deflection assumptions/)).toBeVisible();
  const probe = lab.getByRole('slider', { name: 'Probe position x/L' });
  await probe.press('Home');
  await expect(metrics.getByText('5.00 kN, 0.00 kN·m, 0.00 mm', { exact: true })).toBeVisible();
});

test('tensile, stress-life and selection controls expose distinct outcomes', async ({ page }) => {
  const tensile = await openLab(page, 'tensile-test-and-stress-strain-curve');
  await expect(tensile.getByText('250 MPa at 0.325% strain', { exact: true })).toBeVisible();
  const trueCurve = tensile.getByRole('checkbox', { name: /Overlay true stress/ });
  await trueCurve.press('Space');
  await expect(tensile.getByText('True curve to necking (dashed)')).toHaveCount(0);
  await tensile.getByRole('combobox', { name: 'Material' }).selectOption('alumina');
  await tensile.getByRole('slider', { name: 'Applied engineering strain' }).press('End');
  await expect(tensile.locator('.lab-metrics')).toContainText('Fractured');

  const fatigue = await openLab(page, 'fatigue-life-and-sn-curves');
  await expect(fatigue.locator('.lab-metrics')).toContainText('Below the endurance limit');
  const notch = fatigue.getByRole('slider', { name: /Fatigue notch factor/ });
  for (let i = 0; i < 10; i += 1) await notch.press('ArrowRight');
  await expect(fatigue.locator('.lab-metrics')).toContainText('1.3 × 10⁴');
  await fatigue.getByRole('slider', { name: /Mean stress/ }).press('End');
  await expect(fatigue.locator('.lab-metrics')).toContainText('Peak stress reaches the synthetic tensile strength');

  const materials = await openLab(page, 'material-selection-indices');
  await materials.getByRole('slider', { name: /Guide-line index/ }).press('End');
  await expect(materials.locator('.lab-metrics')).toContainText('1 of 8');
  await materials.getByRole('combobox', { name: 'Performance index' }).selectOption('stiff-tie');
  await expect(materials.locator('.lab-metrics').getByText('Alumina', { exact: true })).toBeVisible();
  await materials.getByRole('combobox', { name: 'Performance index' }).selectOption('strong-tie');
  await materials.getByText('Inspect material property table').press('Enter');
  await expect(materials.getByRole('columnheader', { name: 'Strength (MPa)' })).toBeVisible();
});

for (const colorScheme of ['light', 'dark']) {
  test(`beam responds to touch on Pixel 7 in ${colorScheme}`, async ({ browser, baseURL }) => {
    const device = devices['Pixel 7'];
    const page = await browser.newPage({ ...device, baseURL, colorScheme, reducedMotion: 'reduce' });
    try {
      const lab = await openLab(page, 'beam-deflection');
      const span = lab.getByRole('slider', { name: 'Span L' });
      const { width, height } = await span.boundingBox();
      await span.tap({ position: { x: width - 3, y: height / 2 } });
      await expect(span).toHaveValue('6');
      await expect(lab.locator('.lab-metrics').getByText('15.00 kN·m', { exact: true })).toBeVisible();
      await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(span).toHaveValue('4');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(device.viewport.width);
    } finally {
      await page.close();
    }
  });
}
