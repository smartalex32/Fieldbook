import { devices, expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';

const courseIds = [
  'lidar-engineering-point-cloud-processing',
  'synthetic-aperture-radar-imaging',
  'sonar-underwater-acoustics',
  'graph-theory-network-science',
  'messaging-protocols-event-driven-architecture',
];

test.describe.configure({ mode: 'parallel' });

test('MQTT syntax renders as literal routing tokens', async ({ page }) => {
  const course = catalog.coursesById.get('messaging-protocols-event-driven-architecture');
  const lesson = course.lessonsById.get('topic-routing');
  await page.goto('/' + courseHref(course, lesson));
  const reading = page.locator('main .lesson-markdown code');
  for (const token of ['$', '$share/group/filter', '$share/alerts/bay/+/alert/#']) {
    await expect(reading.and(page.getByText(token, { exact: true }))).toBeVisible();
  }
});

for (const id of courseIds) {
  checkCourseExperience(id, {
    checkConsole: true,
    archivalFigures: id === 'synthetic-aperture-radar-imaging' ? { 'flood-mapping-with-sentinel-1': 2 } : {},
  });

  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test(`${id} lab extremes at ${width}px in ${colorScheme} with enlarged text`, async ({ page }) => {
        const course = catalog.coursesById.get(id);
        const labLessons = course.lessons.filter(lesson => lesson.lab);
        test.setTimeout(Math.max(30_000, labLessons.length * 3_000));
        test.slow();
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));

        for (const lesson of labLessons) {
          await test.step(lesson.title, async () => {
            await page.goto('/' + courseHref(course, lesson));
            const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
            await expect(lab.getByText('Loading lab…')).toHaveCount(0);
            await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
            await expect(lab).toBeVisible();
            const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
            await expect(reset).toBeEnabled();
            await reset.focus();
            await page.keyboard.press('Tab');
            await expect(lab.locator(':focus')).toHaveCount(1);
            for (const role of ['slider', 'combobox', 'button', 'img', 'checkbox', 'radio', 'spinbutton', 'textbox']) {
              for (const control of await lab.getByRole(role).all()) {
                await expect(control).toHaveAccessibleName(/\S/);
              }
            }
            for (const slider of await lab.getByRole('slider').all()) {
              const initial = await slider.inputValue();
              const [min, max] = await slider.evaluate(input => [input.min || '0', input.max || '100']);
              for (const [key, value] of [['Home', min], ['End', max]]) {
                await slider.press(key);
                await expect(slider).toHaveValue(value);
                await expect(slider).toBeFocused();
                for (const metrics of await lab.locator('.lab-metrics').all()) {
                  await expect(metrics).not.toContainText(/\b(?:NaN|Infinity|undefined)\b/);
                }
              }
              await reset.press('Enter');
              await expect(slider).toHaveValue(initial);
            }
            for (const select of await lab.getByRole('combobox').all()) {
              const initial = await select.inputValue();
              const alternate = await select.locator('option:not(:disabled)').evaluateAll(
                (options, value) => options.find(option => option.value !== value)?.value, initial,
              );
              if (alternate === undefined) continue;
              await select.selectOption(alternate);
              await expect(select).toHaveValue(alternate);
              await reset.press('Enter');
              await expect(select).toHaveValue(initial);
            }
            for (const checkbox of await lab.getByRole('checkbox').all()) {
              if (!await checkbox.isEnabled()) continue;
              const initial = await checkbox.isChecked();
              await checkbox.press('Space');
              await expect(checkbox).toBeChecked({ checked: !initial });
              await reset.press('Enter');
              await expect(checkbox).toBeChecked({ checked: initial });
            }
            const details = lab.locator('details > summary').first();
            if (await details.count()) await details.press('Enter');
            await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
          });
        }
        expect(errors).toEqual([]);
      });
    }
  }
}

for (const colorScheme of ['light', 'dark']) {
  test(`phone touch operates a lab from each Batch 15 course in ${colorScheme}`, async ({ browser, browserName, baseURL }) => {
    const device = devices[browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7'];
    const page = await browser.newPage({ ...device, baseURL, colorScheme, reducedMotion: 'reduce' });
    try {
      for (const id of courseIds) {
        const course = catalog.coursesById.get(id);
        const lesson = course.lessons.find(item => item.lab);
        await test.step(course.title, async () => {
          await page.goto('/' + courseHref(course, lesson));
          const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
          const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
          await expect(lab).toBeVisible();
          await expect(lab.getByText('Loading lab…')).toHaveCount(0);
          const slider = lab.getByRole('slider').first();
          if (await slider.count()) {
            const initial = await slider.inputValue();
            const target = initial === await slider.getAttribute('max') ? 3 : (await slider.boundingBox()).width - 3;
            const { height } = await slider.boundingBox();
            await slider.tap({ position: { x: target, y: height / 2 } });
            await expect(slider).not.toHaveValue(initial);
            await reset.tap();
            await expect(slider).toHaveValue(initial);
          } else {
            await reset.tap();
            await expect(lab.getByText('Loading lab…')).toHaveCount(0);
          }
          const viewport = page.viewportSize();
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
        });
      }
    } finally {
      await page.close();
    }
  });
}
