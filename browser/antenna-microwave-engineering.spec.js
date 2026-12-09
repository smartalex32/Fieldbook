import { devices, expect, test } from '@playwright/test';
import { courseHref } from '../src/catalog.js';
import course from '../src/courses/antenna-microwave-engineering/course.js';
import { checkCourseExperience } from './fixtures/course-experience.js';

const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const labLessons = [...new Map(lessons.filter(lesson => lesson.lab).map(lesson => [lesson.lab, lesson])).values()];

async function openLab(page, lesson) {
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.getByRole('main').getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
  await expect(lab).toBeVisible();
  await expect(lab.getByText('Loading lab…')).toHaveCount(0);
  return lab;
}

test.describe.configure({ mode: 'parallel' });

checkCourseExperience(course.id, { checkConsole: true });

for (const [width, colorScheme] of [[320, 'light'], [320, 'dark'], [1280, 'light'], [1280, 'dark']]) {
  test(`lab boundaries, controls and tables at ${width}px in ${colorScheme} with 200% text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const lesson of labLessons) {
      await test.step(lesson.lab, async () => {
        const lab = await openLab(page, lesson);
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
        for (const role of ['slider', 'combobox', 'img']) {
          for (const item of await lab.getByRole(role).all()) await expect(item).toHaveAccessibleName(/\S/);
        }
        for (const slider of await lab.getByRole('slider').all()) {
          const initial = await slider.inputValue();
          const [min, max] = await slider.evaluate(element => [element.min, element.max]);
          for (const [key, value] of [['Home', min], ['End', max]]) {
            await slider.press(key);
            await expect(slider).toBeFocused();
            await expect(slider).toHaveValue(value);
            await expect(lab.locator('.lab-metrics')).not.toContainText(/\b(?:NaN|Infinity)\b/);
            expect(await lab.locator('svg path[d*="NaN"], svg path[d*="Infinity"]').count()).toBe(0);
          }
          await reset.press('Enter');
          await expect(reset).toBeFocused();
          await expect(slider).toHaveValue(initial);
        }
        for (const select of await lab.getByRole('combobox').all()) {
          const initial = await select.inputValue();
          const alternative = await select.locator('option').evaluateAll((options, value) =>
            options.find(option => !option.disabled && option.value !== value)?.value, initial,
          );
          if (alternative === undefined) continue;
          await select.selectOption(alternative);
          await expect(select).toHaveValue(alternative);
          await expect(lab.locator('.lab-metrics')).not.toContainText(/\b(?:NaN|Infinity)\b/);
          await reset.press('Enter');
          await expect(select).toHaveValue(initial);
        }
        for (const summary of await lab.locator('details > summary').all()) {
          await summary.press('Enter');
          await expect(summary.locator('..').getByRole('table')).toBeVisible();
        }
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      });
    }
    expect(errors).toEqual([]);
  });
}

for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
  test(`each unit leads from its introduction into practice at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const main = page.getByRole('main');
    for (const { lessons: unitLessons } of units) {
      const [intro] = unitLessons;
      const practice = unitLessons.find(lesson => !lesson.intro);
      await page.goto('/' + courseHref(course, practice));
      const preparation = main.locator('.lesson-preparation').getByRole('link', { name: intro.title, exact: true });
      await expect(preparation).toHaveAttribute('href', courseHref(course, intro));
      await preparation.press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(intro.title);
      for (const next of unitLessons.slice(1, unitLessons.indexOf(practice) + 1)) {
        await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(next.title);
      }
    }
  });
}

test('key laboratory readouts match their numeric equivalents and sign conventions', async ({ page }) => {
  const byId = id => lessons.find(lesson => lesson.id === id);
  const pattern = await openLab(page, byId('directivity-gain-efficiency'));
  await expect(pattern.getByText('2.15 dBi', { exact: true })).toBeVisible();
  await pattern.getByRole('slider', { name: 'Radiation efficiency' }).press('End');
  await pattern.getByRole('slider', { name: 'Reflection magnitude |Γ|' }).press('Home');
  await expect(pattern.getByText('2.15 dBi', { exact: true })).toHaveCount(3);
  await pattern.getByRole('combobox', { name: 'Scale' }).selectOption('linear');
  await pattern.getByText('Inspect tabular data').press('Enter');
  await expect(pattern.getByRole('row', { name: '90 0.0000 −∞ (null)', exact: true })).toBeVisible();

  const polarisation = await openLab(page, byId('polarisation-and-loss-factor'));
  await expect(polarisation.getByText('Undefined for a circle', { exact: true }).first()).toBeVisible();
  await polarisation.getByRole('combobox', { name: 'Receiving antenna' }).selectOption('lhcp');
  await expect(polarisation.getByText('0.000 (−∞ dB, cross-polar null)', { exact: true })).toBeVisible();
  await polarisation.getByRole('slider', { name: 'Amplitude ratio Ey/Ex' }).press('Home');
  await polarisation.getByRole('combobox', { name: 'Receiving antenna' }).selectOption('vertical');
  await expect(polarisation.getByText('0.000 (−∞ dB, cross-polar null)', { exact: true })).toBeVisible();

  const matching = await openLab(page, byId('matching-with-reactances-and-stubs'));
  await matching.getByRole('combobox', { name: 'Matching topology' }).selectOption('series-first');
  await expect(matching.getByRole('status').filter({ hasText: 'Forbidden region' })).toBeVisible();
  await matching.getByRole('combobox', { name: 'Matching topology' }).selectOption('stub');
  const resistance = matching.getByRole('slider', { name: 'Load resistance RL' });
  await resistance.press('Home');
  for (let i = 0; i < 8; i++) await resistance.press('ArrowRight');
  await expect(resistance).toHaveValue('50');
  await expect(matching.getByText('Open stub: l = 0.0000 λ')).toBeVisible();

  const waveguide = await openLab(page, byId('rectangular-waveguide-modes'));
  await expect(waveguide.getByText('6.557 GHz', { exact: true }).first()).toBeVisible();
  await waveguide.getByRole('slider', { name: 'Operating frequency f' }).press('Home');
  await expect(waveguide.getByText('Evanescent (f < fc)', { exact: true })).toBeVisible();
  await waveguide.getByText('Inspect tabular data').press('Enter');
  await expect(waveguide.getByRole('row', { name: '0.5 0 1.000', exact: true })).toBeVisible();

  const network = await openLab(page, byId('scattering-parameters'));
  const readouts = network.locator('.lab-metrics');
  await expect(readouts.getByText('6.00 dB', { exact: true })).toBeVisible();
  await network.getByRole('slider', { name: 'Pad attenuation' }).press('Home');
  await expect(readouts.getByText('0.00 dB', { exact: true })).toBeVisible();
  await expect(readouts.getByText('Undefined at a null', { exact: true })).toBeVisible();
  await expect(readouts.getByText('1.0000', { exact: true })).toBeVisible();
});

for (const colorScheme of ['light', 'dark']) {
  test(`waveguide frequency and reset respond to phone touch in ${colorScheme}`, async ({ browser, baseURL }) => {
    const device = devices['Pixel 7'];
    const page = await browser.newPage({ ...device, baseURL, colorScheme, reducedMotion: 'reduce' });
    try {
      const lab = await openLab(page, lessons.find(lesson => lesson.id === 'rectangular-waveguide-modes'));
      const slider = lab.getByRole('slider', { name: 'Operating frequency f' });
      const { height } = await slider.boundingBox();
      await slider.tap({ position: { x: 3, y: height / 2 } });
      await expect(slider).toHaveValue('4');
      await expect(lab.getByText('Evanescent (f < fc)', { exact: true })).toBeVisible();
      await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(slider).toHaveValue('10');
      await expect(lab.getByText('Propagating', { exact: true })).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(device.viewport.width);
    } finally {
      await page.close();
    }
  });
}
