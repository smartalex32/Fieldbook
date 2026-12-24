import { devices, expect, test } from '@playwright/test';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';

const courseIds = [
  'physics-for-engineers',
  'computer-vision-image-processing',
  'secure-software-engineering',
  'infrastructure-cloud-architecture',
  'data-visualization-analysis',
];

const widgetRoles = ['button', 'slider', 'combobox', 'checkbox', 'spinbutton', 'radio', 'textbox', 'img'];
const invalidReading = /\b(?:NaN|Infinity|undefined)\b/;

test.describe.configure({ mode: 'parallel' });

function labRegion(page, course, lesson) {
  return page.getByRole('main').getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
}

async function assertViewport(page, width) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
}

async function assertValidationFieldFocus(page, lab) {
  const count = lab.getByRole('spinbutton', { name: 'Number of samples' });
  const size = lab.getByRole('spinbutton', { name: 'Measured size (bytes)' });
  await page.evaluate(() => document.fonts.ready);
  await count.evaluate(input => input.focus({ preventScroll: true }));
  await size.evaluate(input => {
    const tabs = document.querySelector('.lesson-tabs');
    const obscuredTop = tabs.getBoundingClientRect().bottom - input.offsetHeight;
    window.scrollBy(0, input.getBoundingClientRect().top - obscuredTop);
  });
  await page.keyboard.press('Tab');
  await expect(size).toBeFocused();
  await expect.poll(() => size.evaluate(input => {
    const tabsBottom = document.querySelector('.lesson-tabs').getBoundingClientRect().bottom;
    return input.getBoundingClientRect().top >= tabsBottom;
  })).toBe(true);
}

for (const id of courseIds) {
  checkCourseExperience(id, { checkConsole: true });

  for (const [width, colorScheme] of [[320, 'light'], [320, 'dark'], [1280, 'light'], [1280, 'dark']]) {
    test(id + ` lab boundaries and enlarged text at ${width}px in ${colorScheme}`, async ({ page }) => {
      test.slow();
      const course = catalog.coursesById.get(id);
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      const uniqueLabs = new Map(course.lessons.filter(lesson => lesson.lab).map(lesson => [lesson.lab, lesson]));
      for (const lesson of uniqueLabs.values()) {
        await test.step(lesson.title, async () => {
          await page.goto('/' + courseHref(course, lesson));
          const lab = labRegion(page, course, lesson);
          const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
          await expect(reset).toBeVisible();
          await expect(lab.getByText('Loading lab…')).toHaveCount(0);
          if (width === 320 && lesson.lab === 'reading-validation') {
            await assertValidationFieldFocus(page, lab);
          }
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });

          for (const role of widgetRoles) {
            for (const control of await lab.getByRole(role).all()) {
              await expect(control).toHaveAccessibleName(/\S/);
            }
          }
          for (const slider of await lab.getByRole('slider').all()) {
            const initial = await slider.inputValue();
            const bounds = await slider.evaluate(input => [input.min || '0', input.max || '100']);
            for (const [index, key] of ['Home', 'End'].entries()) {
              await slider.press(key);
              await expect(slider).toBeFocused();
              await expect(slider).toHaveValue(bounds[index]);
              for (const readouts of await lab.locator('.lab-metrics').all()) {
                await expect(readouts).not.toContainText(invalidReading);
              }
              await assertViewport(page, width);
            }
            await reset.press('Enter');
            await expect(slider).toHaveValue(initial);
          }
          await assertViewport(page, width);
        });
      }
    });
  }

  for (const colorScheme of ['light', 'dark']) {
    test(id + ' touch controls and assessment in ' + colorScheme, async ({ browser, browserName, baseURL }) => {
      const course = catalog.coursesById.get(id);
      const device = devices[browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7'];
      const page = await browser.newPage({ ...device, baseURL, colorScheme, reducedMotion: 'reduce' });
      try {
        const lesson = course.lessons.find(item => item.lab);
        await page.goto('/' + courseHref(course, lesson));
        const lab = labRegion(page, course, lesson);
        const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
        const drawerButton = page.getByRole('button', { name: 'Open navigation' });
        await drawerButton.tap();
        const drawer = page.getByRole('dialog', { name: 'Course navigation' });
        await expect(drawer).toBeVisible();
        await drawer.getByRole('button', { name: 'Close navigation' }).tap();
        await expect(drawer).toHaveCount(0);
        await expect(lab.getByText('Loading lab…')).toHaveCount(0);
        const toggle = lab.getByRole('checkbox').first();
        const slider = lab.getByRole('slider').first();
        if (await toggle.count()) {
          const initial = await toggle.isChecked();
          await toggle.tap();
          await expect(toggle).toBeChecked({ checked: !initial });
          await reset.tap();
          await expect(toggle).toBeChecked({ checked: initial });
        } else if (await slider.count()) {
          await expect(slider).toBeVisible();
          const initial = await slider.inputValue();
          const { width, height } = await slider.boundingBox();
          const midpoint = await slider.evaluate(input => (Number(input.min) + Number(input.max)) / 2);
          await slider.tap({ position: { x: Number(initial) < midpoint ? width - 3 : 3, y: height / 2 } });
          await expect(slider).not.toHaveValue(initial);
          await reset.tap();
          await expect(slider).toHaveValue(initial);
        } else {
          await reset.tap();
        }
        await assertViewport(page, device.viewport.width);

        await page.goto('/' + assessmentHref(course, course.capstone));
        const form = page.getByRole('main').locator('.assessment-form');
        for (const [index, question] of course.capstone.questions.entries()) {
          const choice = index === 0 ? (question.correct + 1) % question.choices.length : question.correct;
          await form.locator('fieldset').nth(index).getByRole('radio').nth(choice).tap();
        }
        await form.getByRole('button', { name: 'Check answers' }).tap();
        const total = course.capstone.questions.length;
        await expect(form.getByRole('status')).toHaveText(`${total - 1} of ${total} correct.`);
        await assertViewport(page, device.viewport.width);
      } finally {
        await page.close();
      }
    });
  }
}

test('Batch 9 progress stays with the selected course across navigation and reload', async ({ page }) => {
  const [started, ...others] = courseIds.map(id => catalog.coursesById.get(id));
  await page.goto('/' + courseHref(started, started.lessons[0]));
  const markComplete = page.getByRole('button', { name: 'Mark complete' });
  await expect(markComplete).toBeEnabled();
  await markComplete.press('Enter');
  await expect(page.getByRole('button', { name: 'Completed', exact: true })).toHaveAttribute('aria-pressed', 'true');

  const progress = page.getByRole('main').getByRole('progressbar');
  for (const course of others) {
    await page.goto('/' + courseHref(course) + '/overview');
    await expect(progress).toHaveAttribute('value', '0');
  }
  await page.goto('/' + courseHref(started) + '/overview');
  await page.reload();
  await expect(progress).toHaveAttribute('value', '1');
});

test('Data Visualization distinguishes cleared ranges and interval targets', async ({ page }) => {
  const course = catalog.coursesById.get('data-visualization-analysis');
  const linkedLesson = course.lessons.find(lesson => lesson.lab === 'linked-views');
  await page.goto('/' + courseHref(course, linkedLesson));
  const linked = labRegion(page, course, linkedLesson);
  const start = linked.getByRole('slider', { name: 'Brush start hour' });
  await expect(linked.getByText('Cleared', { exact: true })).toBeVisible();
  await expect(start).toHaveCount(0);
  await linked.getByRole('button', { name: 'Select all hours' }).press('Enter');
  await expect(linked.getByText('Hours 1–6', { exact: true })).toBeVisible();
  await start.press('ArrowRight');
  await expect(linked.getByText('Hours 2–6', { exact: true })).toBeVisible();
  await linked.getByRole('button', { name: 'Clear brush' }).press('Enter');
  await expect(start).toHaveCount(0);

  const modelLesson = course.lessons.find(lesson => lesson.lab === 'model-uncertainty');
  await page.goto('/' + courseHref(course, modelLesson));
  const model = labRegion(page, course, modelLesson);
  const interval = model.getByRole('combobox', { name: 'Interval target' });
  await expect(interval).toHaveValue('mean');
  const inside = model.getByText('Observed values inside prediction interval');
  await expect(inside).toHaveCount(0);
  await interval.selectOption('prediction');
  await expect(inside).toBeVisible();
  await expect(model.getByText('8 / 8', { exact: true })).toBeVisible();
});
