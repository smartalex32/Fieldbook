import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { courseHref } from '../src/catalog.js';
import { checkCourseExperience } from './fixtures/course-experience.js';

const courseIds = ['digital-image-signal-compression'];

test.describe.configure({ mode: 'parallel' });

for (const id of courseIds) {
  checkCourseExperience(id, { checkConsole: true });

  for (const [width, scheme] of [[320, 'dark'], [1280, 'light']]) {
    test(`${id} follows unit preparation at ${width}px in ${scheme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      const course = catalog.coursesById.get(id);
      const main = page.getByRole('main');
      for (const { lessons } of course.curriculum.flatMap(group => group.units)) {
        const [intro] = lessons;
        const practice = lessons.find(lesson => !lesson.intro);
        await page.goto('/' + courseHref(course, practice));
        const preparation = main.locator('.lesson-preparation').getByRole('link', { name: intro.title, exact: true });
        await expect(preparation).toHaveAttribute('href', courseHref(course, intro));
        await preparation.press('Enter');
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(intro.title);
        for (const next of lessons.slice(1, lessons.indexOf(practice) + 1)) {
          await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
          await expect(main.getByRole('heading', { level: 1 })).toHaveText(next.title);
        }
      }
    });
  }

  for (const [width, scheme] of [[320, 'light'], [320, 'dark'], [1280, 'light'], [1280, 'dark']]) {
    test(`${id} lab boundaries at ${width}px, ${scheme}, and 200% text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      const course = catalog.coursesById.get(id);
      const labLessons = [...new Map(course.lessons.filter(lesson => lesson.lab).map(lesson => [lesson.lab, lesson])).values()];
      for (const lesson of labLessons) {
        await test.step(lesson.title, async () => {
          await page.goto('/' + courseHref(course, lesson));
          const lab = page.getByRole('main').getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
          await expect(lab).toBeVisible();
          await expect(lab.getByText('Loading lab…')).toHaveCount(0);
          const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          for (const role of ['slider', 'button', 'combobox', 'img', 'checkbox', 'radio', 'spinbutton', 'textbox']) {
            for (const element of await lab.getByRole(role).all()) await expect(element).toHaveAccessibleName(/\S/);
          }
          for (const slider of await lab.getByRole('slider').all()) {
            const initial = await slider.inputValue();
            const bounds = await slider.evaluate(control => [control.min || '0', control.max || '100']);
            for (const [index, key] of ['Home', 'End'].entries()) {
              await slider.press(key);
              await expect(slider).toBeFocused();
              await expect(slider).toHaveValue(bounds[index]);
              for (const readout of await lab.locator('.lab-metrics').all()) {
                await expect(readout).not.toContainText(/\b(?:NaN|Infinity|undefined)\b/);
              }
            }
            await reset.press('Enter');
            await expect(reset).toBeFocused();
            await expect(slider).toHaveValue(initial);
          }
          for (const select of await lab.getByRole('combobox').all()) {
            const initial = await select.inputValue();
            const alternate = await select.locator('option:not(:disabled)').evaluateAll((options, value) =>
              options.find(option => option.value !== value)?.value, initial,
            );
            if (alternate === undefined) continue;
            await select.selectOption(alternate);
            await expect(select).toHaveValue(alternate);
            await reset.press('Enter');
            await expect(select).toHaveValue(initial);
          }
          const details = lab.locator('details > summary').first();
          if (await details.count()) await details.press('Enter');
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        });
      }
    });
  }
}

for (const colorScheme of ['light', 'dark']) {
  test(`compression preserves its measurement default after touch reset in ${colorScheme}`, async ({ browser, browserName, baseURL }) => {
    const device = devices[browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7'];
    const page = await browser.newPage({ ...device, baseURL, colorScheme, reducedMotion: 'reduce' });
    try {
      await page.goto('/#course/digital-image-signal-compression/scientific-data-compression');
      const lab = page.getByRole('region', { name: 'Audit reconstructed temperatures' });
      const slider = lab.getByRole('slider', { name: 'Temperature rounding step' });
      await expect(slider).toHaveValue('1');
      const { width, height } = await slider.boundingBox();
      await slider.tap({ position: { x: width - 3, y: height / 2 } });
      await expect(slider).toHaveValue('10');
      await expect(lab.locator('.lab-metrics')).toContainText('Changed alarm decisions2');
      await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(slider).toHaveValue('1');
      await expect(lab.locator('.lab-metrics')).toContainText('Changed alarm decisions0');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(device.viewport.width);
    } finally {
      await page.close();
    }
  });
}

test('compression contrasts display quality with aperture accuracy for the same reconstruction', async ({ page }) => {
  await page.goto('/#course/digital-image-signal-compression/rate-distortion-and-metrics');
  const lab = page.getByRole('region', { name: 'Inspect reconstructed images and stored rate' });
  await lab.getByRole('combobox', { name: 'Synthetic image' }).selectOption('Faint point source');
  const quantisation = lab.getByRole('slider', { name: 'Quantisation step' });
  await quantisation.press('Home');
  for (let i = 0; i < 4; i++) await quantisation.press('ArrowRight');
  await expect(quantisation).toHaveAttribute('aria-valuetext', '20 coefficient levels');
  const metrics = lab.locator('.lab-metrics');
  await expect(metrics.getByText('0.45 bits/pixel', { exact: true })).toBeVisible();
  await expect(metrics.getByText('46.17 dB', { exact: true })).toBeVisible();
  await expect(metrics.getByText('-27.2%', { exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(metrics.getByText('Point-source aperture change')).toHaveCount(0);
});
