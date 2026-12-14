import { devices, expect, test } from '@playwright/test';
import { catalog, courseHref } from '../../src/courses.js';

function courseLabs(courseId) {
  const course = catalog.coursesById.get(courseId);
  expect(course, 'Course is registered').toBeDefined();
  const lessons = course.lessons.filter(lesson => lesson.lab);
  expect(lessons.length).toBeGreaterThan(0);
  return { course, lessons };
}

function labRegion(page, course, lesson) {
  return page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
}

const invalidNumbers = /\b(?:NaN|Infinity|undefined)\b/;
const controlRoles = ['slider', 'combobox', 'button', 'img', 'checkbox', 'radio', 'spinbutton', 'textbox'];

async function expectNoOverflow(page, width) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
}

export async function reloadLabAfterFailure(page, lab, moduleUrl) {
  const [response] = await Promise.all([
    page.waitForResponse(moduleUrl),
    lab.getByRole('button', { name: 'Reload lesson' }).press('Enter'),
  ]);
  expect(response.ok(), 'The retried lab module loaded successfully').toBe(true);
}

export function checkLabAcceptance(courseId) {
  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test(`${courseId} keyboard, limits and enlarged text at ${width}px in ${colorScheme}`,
        { tag: '@course:' + courseId },
        async ({ page, browserName }) => {
          const { course, lessons } = courseLabs(courseId);
          test.setTimeout(Math.max(30_000, lessons.length * 5_000));
          await page.setViewportSize({ width, height: 800 });
          await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
          const errors = [];
          page.on('pageerror', error => errors.push(error.message));
          page.on('console', message => {
            if (message.type() === 'error') errors.push(message.text());
          });
          for (const lesson of lessons) {
            await test.step(lesson.title, async () => {
              await page.goto('/' + courseHref(course, lesson));
              await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
              const lab = labRegion(page, course, lesson);
              const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
              await expect(reset).toBeEnabled();
              await expect(lab.locator('.experiment-body :is(input, button, select, textarea, summary):visible').first()).toBeVisible();
              await reset.focus();
              const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
              await page.keyboard.press(tab);
              await expect(lab.locator(':focus')).toHaveCount(1);
              for (const role of controlRoles) {
                for (const control of await lab.getByRole(role).all()) {
                  await expect(control).toHaveAccessibleName(/\S/);
                }
              }
              for (const slider of await lab.getByRole('slider').all()) {
                if (!await slider.isEnabled()) continue;
                const initial = await slider.inputValue();
                const [min, max] = await slider.evaluate(input => [input.min || '0', input.max || '100']);
                for (const [key, value] of [['Home', min], ['End', max]]) {
                  await slider.press(key);
                  await expect(slider).toHaveValue(value);
                  await expect(slider).toBeFocused();
                  await expect(lab).not.toContainText(invalidNumbers);
                }
                await reset.press('Enter');
                await expect(slider).toHaveValue(initial);
              }
              for (const checkbox of await lab.getByRole('checkbox').all()) {
                if (!await checkbox.isEnabled()) continue;
                const initial = await checkbox.isChecked();
                await checkbox.press('Space');
                await expect(checkbox).toBeChecked({ checked: !initial });
                await expect(lab).not.toContainText(invalidNumbers);
                await reset.press('Enter');
                await expect(checkbox).toBeChecked({ checked: initial });
              }
              for (const select of await lab.getByRole('combobox').all()) {
                if (!await select.isEnabled()) continue;
                const initial = await select.inputValue();
                const values = await select.locator('option:not(:disabled)').evaluateAll(
                  options => options.map(option => option.value),
                );
                for (const value of values) {
                  await select.selectOption(value);
                  await expect(select).toHaveValue(value);
                  await expect(lab).not.toContainText(invalidNumbers);
                }
                await reset.press('Enter');
                await expect(select).toHaveValue(initial);
              }
              for (const details of await lab.locator('details:visible').all()) {
                if (!await details.evaluate(element => element.open)) await details.locator('summary').first().press('Enter');
                await expect(details).toHaveJSProperty('open', true);
              }
              for (const region of await lab.getByRole('region').all()) {
                const overflows = await region.evaluate(element => element.scrollWidth > element.clientWidth);
                if (overflows && await region.getByRole('table').count()) {
                  await region.press('End');
                  await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
                  await region.press('Home');
                  await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBe(0);
                }
              }
              await expectNoOverflow(page, width);
            });
          }
          expect(errors).toEqual([]);
        });
    }
  }

  for (const colorScheme of ['light', 'dark']) {
    test(`${courseId} operates and resets a lab by touch in ${colorScheme}`,
      { tag: '@course:' + courseId },
      async ({ browser, browserName, baseURL }) => {
        const { course, lessons } = courseLabs(courseId);
        const phone = devices['iPhone SE'];
        const context = await browser.newContext({
          ...phone,
          isMobile: browserName !== 'firefox',
          baseURL,
          colorScheme,
          reducedMotion: 'reduce',
        });
        try {
          const page = await context.newPage();
          await page.goto('/' + courseHref(course, lessons[0]));
          const lab = labRegion(page, course, lessons[0]);
          const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
          await expect(reset).toBeEnabled();
          const checkbox = lab.getByRole('checkbox').first();
          const slider = lab.getByRole('slider').first();
          const select = lab.getByRole('combobox').first();
          await expect(checkbox.or(slider).or(select).first()).toBeVisible();
          if (await checkbox.count() && await checkbox.isEnabled()) {
            const initial = await checkbox.isChecked();
            await checkbox.tap();
            await expect(checkbox).toBeChecked({ checked: !initial });
            await reset.tap();
            await expect(checkbox).toBeChecked({ checked: initial });
          } else if (await slider.count()) {
            await expect(slider).toBeEnabled();
            const initial = await slider.inputValue();
            const [min, max] = await slider.evaluate(input => [input.min || '0', input.max || '100']);
            await slider.scrollIntoViewIfNeeded();
            const bounds = await slider.boundingBox();
            await slider.tap({ position: { x: initial === max ? 3 : bounds.width - 3, y: bounds.height / 2 } });
            const changed = initial === max ? min : max;
            await expect(slider).toHaveValue(changed);
            await reset.tap();
            await expect(slider).toHaveValue(initial);
          } else {
            const initial = await select.inputValue();
            const alternate = await select.locator('option:enabled:not(:checked)').first().getAttribute('value');
            await select.tap();
            await select.selectOption(alternate);
            await expect(select).toHaveValue(alternate);
            await reset.tap();
            await expect(select).toHaveValue(initial);
          }
          await expect(lab).not.toContainText(invalidNumbers);
          await expectNoOverflow(page, phone.viewport.width);
        } finally {
          await context.close();
        }
      });
  }
}
