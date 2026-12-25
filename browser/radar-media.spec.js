import { expect, test } from '@playwright/test';
import { curriculum } from '../src/courses/radar/content/curriculum.js';
import { lessonDiagrams } from '../src/courses/radar/illustrations/lesson-diagrams.js';
import { lessonModels } from '../src/courses/radar/labs/lesson-models.js';
import { expectLessonFigures } from './fixtures/course-experience.js';

const units = curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
// Units 1 to 8 draw several figures for a lesson and have their own labs.
const rebuilt = new Set(units.slice(0, 8).flatMap(unit => unit.lessons.map(({ id }) => id)));

function clippedLabels(figure) {
  return figure.evaluate(svg => {
    const bounds = svg.getBoundingClientRect();
    return Array.from(svg.querySelectorAll('text')).flatMap(label => {
      const box = label.getBoundingClientRect();
      const outside = box.left < bounds.left - 1 || box.right > bounds.right + 1
        || box.top < bounds.top - 1 || box.bottom > bounds.bottom + 1;
      return outside ? [label.textContent] : [];
    });
  });
}

for (const { width, colorScheme } of [{ width: 320, colorScheme: 'dark' }, { width: 1280, colorScheme: 'light' }]) {
  test(`every Radar lesson renders distinct, usable media at ${width}px in ${colorScheme}`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const figures = new Map();
    await page.goto('/#course/radar/' + lessons[0].id);

    for (const lesson of lessons) {
      await page.evaluate(id => { window.location.hash = 'course/radar/' + id; }, lesson.id);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
      const figure = page.locator('.static-illustration > svg');
      if (rebuilt.has(lesson.id)) {
        await expectLessonFigures(page, lesson);
        await expect(figure.first(), lesson.id).toBeVisible();
        for (const drawing of await figure.all()) {
          const title = await drawing.locator('title').textContent();
          expect(figures.get(title), `${lesson.id} reuses the illustration "${title}"`).toBeUndefined();
          figures.set(title, lesson.id);
          await expect.poll(() => clippedLabels(drawing), { message: lesson.id }).toEqual([]);
        }
      } else if (lesson.illustration !== false) {
        await expect(figure, lesson.id).toBeVisible();
        const title = await figure.locator('title').textContent();
        expect(figures.get(title), `${lesson.id} reuses the illustration "${title}"`).toBeUndefined();
        figures.set(title, lesson.id);
        if (lessonDiagrams[lesson.id]) {
          await expect.poll(() => clippedLabels(figure), { message: lesson.id }).toEqual([]);
        }
      }

      const lab = page.locator('.experiment');
      if (lesson.intro) {
        await expect(lab).toHaveCount(0);
        await expect(page.locator('#practice, #knowledge-check')).toHaveCount(0);
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: lesson.id }).toBe(width);
        continue;
      }
      await expect(lab.locator('.experiment-body > .lab-loading')).toHaveCount(0);
      await expect(lab.locator('.experiment-body > :not([role=status], .lab-prompt, .lab-model-note)')).toBeVisible();
      const model = lessonModels[lesson.id];
      if (rebuilt.has(lesson.id)) {
        for (const drawing of await lab.locator('.lab-figure svg').all()) await expect.poll(() => clippedLabels(drawing), { message: lesson.id }).toEqual([]);
        const slider = lab.getByRole('slider').first();
        const initial = await slider.inputValue();
        const max = await slider.getAttribute('max');
        await slider.press(initial === max ? 'Home' : 'End');
        await expect(slider).not.toHaveValue(initial);
        await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
        await expect(slider).toHaveValue(initial);
      } else if (model) {
        await expect(lab.getByRole('heading', { name: model.title })).toBeVisible();
        await expect.poll(() => clippedLabels(lab.locator('.lab-figure svg')), { message: lesson.id }).toEqual([]);
        const { name, initial, min, max } = model.controls[0];
        const slider = lab.getByRole('slider', { name });
        await expect(slider).toHaveValue(String(initial));
        await slider.press(initial === max ? 'Home' : 'End');
        await expect(slider).toHaveValue(String(initial === max ? min : max));
        await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
        await expect(slider).toHaveValue(String(initial));
      }
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: lesson.id }).toBe(width);
    }
    expect(errors).toEqual([]);
  });

  test(`Radar readiness links and worked examples support the next lesson at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/#course/radar/pulse-echo');
    await expect(page.getByRole('heading', { name: 'From the timing chart to the 300 m reflector' })).toBeVisible();

    await page.goto('/#course/radar/iq-phasors-spectra');
    await expect(page.getByRole('table')).toContainText('Time (ms)');
    await page.getByRole('link', { name: 'the DFT and its fast algorithm', exact: true }).click();
    await expect(page).toHaveURL('/#course/digital-signal-processing/dft-and-fft');
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Check phase and frequency spacing' })).toBeVisible();

    await page.goto('/#course/radar/detection-roc-fluctuation');
    await expect(page.getByRole('table')).toContainText('Alerts above 5');
    const readiness = page.locator('#knowledge-check');
    await readiness.getByRole('radio', { name: '2/6', exact: true }).check();
    await readiness.getByRole('button', { name: 'Check answers' }).press('Enter');
    await expect(readiness.getByRole('status')).toHaveText('1 of 1 correct.');

    await page.goto('/#course/radar/tracking-models-kalman');
    await expect(page.getByRole('heading', { name: 'Predict first, then correct with one reading' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'read a covariance and its ellipse' })).toHaveAttribute(
      'href', '#course/sensor-fusion-state-estimation/covariance-and-ellipses',
    );
  });
}
