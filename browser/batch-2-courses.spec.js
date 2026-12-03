import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { assessmentHref, courseHref, domainHref } from '../src/catalog.js';

test.describe.configure({ mode: 'parallel' });

const courseIds = [
  'electro-optical-infrared-engineering',
  'sensor-fusion-state-estimation',
  'software-architecture-system-design',
  'verification-validation-accreditation',
  'rf-electromagnetic-engineering',
];

async function answerAssessment(form, assessment) {
  const submit = form.getByRole('button', { name: 'Check answers' });
  await expect(submit).toBeDisabled();
  for (const [index, question] of assessment.questions.entries()) {
    await form.locator('fieldset').nth(index).getByRole('radio').nth(question.correct).check();
  }
  await submit.press('Enter');
  const result = `${assessment.questions.length} of ${assessment.questions.length} correct.`;
  await expect(form.getByRole('status')).toHaveText(result);
  await expect(form.getByRole('status')).toBeFocused();
  return result;
}

test('electro-optical-infrared-engineering shifts the blackbody peak with temperature', async ({ page }) => {
  await page.goto('/#course/electro-optical-infrared-engineering/thermal-spectra');
  const lab = page.getByRole('region', { name: 'Compare thermal spectra' });
  await expect(lab.getByText('9.66 µm', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Source temperature (K)' }).press('End');
  await expect(lab.getByText('5.27 µm', { exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(lab.getByText('9.66 µm', { exact: true })).toBeVisible();
});

test('sensor-fusion-state-estimation updates the covariance cross term and contour', async ({ page }) => {
  await page.goto('/#course/sensor-fusion-state-estimation/covariance-and-ellipses');
  const lab = page.getByRole('region', { name: 'Rotate a covariance ellipse' });
  await expect(lab.getByText('1.30 m²', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Sensor heading' }).press('Home');
  await expect(lab.getByText('0.00 m²', { exact: true })).toBeVisible();
  await expect(lab.getByRole('img', { name: /for a 0 degree sensor rotation/ })).toBeVisible();
});

test('software-architecture-system-design compares a blocking and deferred reminder handoff', async ({ page }) => {
  await page.goto('/#course/software-architecture-system-design/reliability-and-resilience');
  const lab = page.getByRole('region', { name: 'Trace a reminder process failure' });
  const reminder = lab.getByRole('combobox', { name: 'Reminder process' });
  await lab.getByRole('combobox', { name: 'Process layout' }).selectOption('separate');
  await reminder.selectOption('failed');
  await expect(lab.getByText('Confirmation unavailable', { exact: true })).toBeVisible();
  await lab.getByRole('combobox', { name: 'Reminder handoff' }).selectOption('deferred');
  await expect(lab.getByText('Durably confirmed', { exact: true })).toBeVisible();
  await expect(lab.getByText('Stored intent waiting', { exact: true })).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(reminder).toHaveValue('healthy');
});

test('verification-validation-accreditation checks the intended use in its evidence gate', async ({ page }) => {
  await page.goto('/#course/verification-validation-accreditation/accreditation-decision');
  const lab = page.getByRole('region', { name: 'Review the screening recommendation' });
  const use = lab.getByRole('combobox', { name: 'Requested use' });
  await use.selectOption('production');
  await expect(lab.getByText('Production control is outside the bench screening envelope.')).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(use).toHaveValue('bench');
  await expect(lab.getByText('Production control is outside the bench screening envelope.')).toHaveCount(0);
});

test('rf-electromagnetic-engineering plays and pauses the wave and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#course/rf-electromagnetic-engineering/waves-and-phase');
  const lab = page.getByRole('region', { name: 'Follow the phase of a travelling wave' });
  const phase = lab.getByRole('slider', { name: 'Source phase (°)' });
  const play = lab.getByRole('button', { name: 'Play wave' });
  const trace = lab.getByRole('img').locator('polyline');
  await expect(phase).toHaveValue('0');
  const initial = await trace.getAttribute('points');
  await play.press('Enter');
  await expect(trace).not.toHaveAttribute('points', initial);
  await lab.getByRole('button', { name: 'Pause wave' }).press('Enter');
  await expect(play).toBeEnabled();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(play).toBeDisabled();
  await phase.press('End');
  await expect(phase).toHaveValue('360');
});

test('rf-electromagnetic-engineering reports how the first standing-wave peak moves', async ({ page }) => {
  await page.goto('/#course/rf-electromagnetic-engineering/standing-waves');
  const lab = page.getByRole('region', { name: 'Compare standing-wave envelopes' });
  const resistance = lab.getByRole('slider', { name: 'Load resistance (Ω)' });
  await expect(lab.getByText('1.33 V at 0.000 λ', { exact: true })).toBeVisible();
  await resistance.fill('25');
  await expect(lab.getByText('1.33 V at 0.250 λ', { exact: true })).toBeVisible();
  await resistance.fill('50');
  await expect(lab.getByText('No standing wave', { exact: true })).toBeVisible();
});

for (const courseId of courseIds) {
  test.describe(courseId, () => {
    test('domain, preparation, concept search, scoring and completion', async ({ page }) => {
      const course = catalog.coursesById.get(courseId);
      expect(course, 'Course is registered').toBeDefined();
      const [first, next] = course.lessons;
      const base = courseHref(course);
      const main = page.getByRole('main');
      const progress = main.getByRole('progressbar', { name: course.title + ' progress' });
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.emulateMedia({ reducedMotion: 'reduce' });

      await page.goto('/' + domainHref(catalog.domainOf(course)));
      await main.getByRole('link', { name: course.title, exact: true }).click();
      await expect(page).toHaveURL('/' + base + '/overview');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(course.title);
      await expect(progress).toHaveAttribute('value', '0');

      const preparation = course.overview.prerequisites.filter(item => item.courseId);
      expect(preparation.length).toBeGreaterThan(0);
      for (const { label, courseId, lessonId } of preparation) {
        const href = '#course/' + courseId + '/' + (lessonId ?? 'overview');
        await expect(main.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', href);
      }
      await main.getByRole('link', { name: preparation[0].label, exact: true }).click();
      await expect(main.getByRole('button', { name: 'Mark complete' })).toBeVisible();
      await page.goBack();
      await main.getByRole('link', { name: 'Start course' }).click();
      await expect(page).toHaveURL('/' + courseHref(course, first));
      const practice = main.locator('.practice-question').first();
      const reveal = practice.locator('summary');
      await reveal.press('Enter');
      await expect(practice).toHaveAttribute('open', '');
      await reveal.press('Enter');
      await expect(practice).not.toHaveAttribute('open', '');

      const firstCheck = course.lessons.find(lesson => lesson.knowledgeCheck);
      expect(firstCheck).toBeDefined();
      await page.goto('/' + courseHref(course, firstCheck));
      await answerAssessment(main.locator('#knowledge-check .assessment-form'), firstCheck.knowledgeCheck);

      const sidebar = page.locator('#course-sidebar');
      const search = sidebar.getByRole('searchbox', { name: 'Search curriculum' });
      await search.fill('fieldbook-no-match-curriculum');
      await expect(sidebar.getByText('No matching concepts.')).toBeVisible();
      await search.fill(next.concepts[0].title);
      await sidebar.locator('.lesson-link[href="' + courseHref(course, next) + '"]').click();
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(next.title);

      const unitAssessment = [...course.assessments.values()].find(item => item.scope === 'Unit assessment');
      expect(unitAssessment).toBeDefined();
      await page.goto('/' + assessmentHref(course, unitAssessment));
      const form = main.locator('.assessment-form');
      const result = await answerAssessment(form, unitAssessment);
      await page.reload();
      await expect(form.getByText('Latest result: ' + result)).toBeVisible();
      await expect(form.getByRole('button', { name: 'Check answers' })).toBeDisabled();
      await page.goto('/' + base + '/overview');
      await expect(progress).toHaveAttribute('value', '0');

      await page.goto('/' + courseHref(course, first));
      await main.getByRole('button', { name: 'Mark complete' }).press('Enter');
      await main.getByRole('link', { name: 'Next lesson' }).click();
      await expect(page).toHaveURL('/' + courseHref(course, next));
      await page.goto('/' + base + '/overview');
      await page.reload();
      await expect(progress).toHaveAttribute('value', '1');
      await expect(main.getByRole('link', { name: 'Resume learning' })).toHaveAttribute('href', courseHref(course, next));
    });

    for (const width of [320, 1280]) {
      for (const theme of ['light', 'dark']) {
        test(`lessons, media and references at ${width}px in ${theme}`, async ({ page }) => {
          const course = catalog.coursesById.get(courseId);
          expect(course, 'Course is registered').toBeDefined();
          const base = '/' + courseHref(course);
          const main = page.getByRole('main');
          const pageErrors = [];
          page.on('pageerror', error => pageErrors.push(error.message));
          await page.setViewportSize({ width, height: 760 });
          await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
          const fits = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
          await page.goto(base + '/overview');
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          await expect(main.getByRole('progressbar')).toHaveAttribute('max', String(course.lessons.length));
          await fits();

          let checkedFigureZoom = false;
          for (const lesson of course.lessons) {
            await test.step(lesson.title, async () => {
              await page.goto(base + '/' + lesson.id);
              await expect(main.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
              if (course.Illustration && lesson.illustration !== false) {
                const figure = main.locator('.static-illustration').first();
                await expect(figure.getByRole('img').first()).toBeVisible();
                if (!checkedFigureZoom) {
                  const expand = figure.getByRole('button', { name: 'Expand diagram' });
                  await expand.press('Enter');
                  await expect(figure.getByRole('dialog')).toBeVisible();
                  await page.keyboard.press('Escape');
                  await expect(figure.getByRole('dialog')).not.toBeVisible();
                  await expect(expand).toBeFocused();
                  checkedFigureZoom = true;
                }
              }
              if (lesson.lab) {
                const lab = main.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
                await expect(lab.getByText('Loading lab…')).toHaveCount(0);
                const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
                const slider = lab.getByRole('slider').first();
                const select = lab.getByRole('combobox').first();
                if (await slider.count()) {
                  const initial = await slider.inputValue();
                  await slider.press('End');
                  if (await slider.inputValue() === initial) await slider.press('Home');
                  await expect(slider).not.toHaveValue(initial);
                  await reset.press('Enter');
                  await expect(slider).toHaveValue(initial);
                } else if (await select.count()) {
                  const initial = await select.inputValue();
                  const alternate = await select.locator('option:not(:disabled)').evaluateAll(
                    (options, value) => options.find(option => option.value !== value)?.value, initial,
                  );
                  expect(alternate).toBeDefined();
                  await select.selectOption(alternate);
                  await expect(select).toHaveValue(alternate);
                  await reset.press('Enter');
                  await expect(select).toHaveValue(initial);
                } else {
                  await reset.press('Enter');
                }
              }
              await expect(main.locator('.katex-error')).toHaveCount(0);
              await fits();
            });
          }

          await page.goto(base + '/reference');
          await expect(main.getByRole('heading', { name: 'Glossary', exact: true })).toBeVisible();
          await expect(main.locator('.katex-error')).toHaveCount(0);
          await fits();
          await main.getByRole('link', { name: 'Read course sources' }).click();
          await expect(page).toHaveURL(base + '/sources');
          await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
          await main.locator('.source-document > summary').press('Enter');
          await expect(main.getByRole('heading', { name: 'Coverage map', exact: true })).toBeVisible();
          await expect(main.locator('.katex-error')).toHaveCount(0);
          await fits();

          await page.goto('/' + assessmentHref(course, course.capstone));
          await expect(main.getByRole('heading', { name: 'Evidence to include' })).toBeVisible();
          await answerAssessment(main.locator('.assessment-form'), course.capstone);
          await fits();
          expect(pageErrors).toEqual([]);
        });
      }
    }
  });
}
