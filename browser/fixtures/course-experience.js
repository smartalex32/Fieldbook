import { expect, test } from '@playwright/test';
import { catalog } from '../../src/courses.js';
import { assessmentHref, courseHref, domainHref } from '../../src/catalog.js';

/** Waits for every drawing of a lesson that places drawings by concept. They load separately, so the first one can change. */
export async function expectLessonFigures(page, lesson) {
  if (!lesson.conceptFigures) return;
  const count = (lesson.figureAfter ? 1 : 0) + Object.values(lesson.conceptFigures).flat().length;
  await expect(page.locator('.static-illustration')).toHaveCount(count);
}

async function answerAssessment(form, assessment) {
  const submit = form.getByRole('button', { name: 'Check answers' });
  await expect(submit).toBeDisabled();
  for (const [index, question] of assessment.questions.entries()) {
    await form.locator('fieldset').nth(index).getByRole('radio').nth(question.correct).check();
  }
  await submit.press('Enter');
  const result = `${assessment.questions.length} of ${assessment.questions.length} correct.`;
  await expect(form.getByRole('status')).toHaveText(
    assessment.scope === 'Unit assessment' ? result + ' Unit assessment passed.' : result,
  );
  await expect(form.getByRole('status')).toBeFocused();
  return result;
}

export function checkCourseExperience(courseId, { checkConsole = false, archivalFigures = {} } = {}) {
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
      if (preparation[0].lessonId) {
        await expect(main.getByRole('button', { name: 'Mark complete' })).toBeVisible();
      } else {
        await expect(main.getByRole('link', { name: 'Start course' })).toBeVisible();
      }
      await page.goBack();
      await main.getByRole('link', { name: 'Start course' }).click();
      await expect(page).toHaveURL('/' + courseHref(course, first));
      if (first.intro) {
        await expect(main.locator('.practice-question')).toHaveCount(0);
        const firstPractice = course.lessons.find(lesson => lesson.questions.length);
        await page.goto('/' + courseHref(course, firstPractice));
      }
      const practice = main.locator('.practice-question').first();
      const reveal = practice.getByRole('button', { name: 'Reveal answer' });
      await expect(practice.locator('.reveal .definition-term')).toHaveCount(0);
      await reveal.press('Enter');
      const hide = practice.getByRole('button', { name: 'Hide answer' });
      await expect(hide).toHaveAttribute('aria-expanded', 'true');
      await hide.press('Enter');
      await expect(reveal).toHaveAttribute('aria-expanded', 'false');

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
      const markComplete = main.getByRole('button', { name: 'Mark complete' });
      await expect(markComplete).toBeEnabled();
      await markComplete.press('Enter');
      await expect(main.getByRole('button', { name: 'Completed', exact: true })).toHaveAttribute('aria-pressed', 'true');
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
          test.setTimeout(Math.max(30_000, course.lessons.length * 2_000));
          const base = '/' + courseHref(course);
          const main = page.getByRole('main');
          const pageErrors = [];
          page.on('pageerror', error => pageErrors.push(error.message));
          if (checkConsole) {
            page.on('console', message => {
              if (message.type() === 'error') pageErrors.push(message.text());
            });
          }
          await page.setViewportSize({ width, height: 760 });
          await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
          const fits = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
          await page.goto(base + '/overview');
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          await expect(main.getByRole('progressbar')).toHaveAttribute('max', String(course.lessons.length));
          await fits();

          let checkedFigureZoom = false;
          let checkedGlossary = false;
          for (const lesson of course.lessons) {
            await test.step(lesson.title, async () => {
              await page.goto(base + '/' + lesson.id);
              await expect(main.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
              if (!checkedGlossary && lesson.markdown) {
                await expect(main.locator('#concepts article .lesson-markdown').first()).toBeVisible();
              }
              // Wait for the lazy figure first: it can render above the glossary term and push it out of view.
              const archivalCount = archivalFigures[lesson.id];
              if (archivalCount) {
                const images = main.locator('figure > img');
                await expect(images).toHaveCount(archivalCount);
                for (const image of await images.all()) {
                  await expect(image).toHaveAccessibleName(/\S/);
                  await image.scrollIntoViewIfNeeded();
                  await expect.poll(() => image.evaluate(element => element.naturalWidth)).toBeGreaterThan(0);
                }
              } else if (course.Illustration && lesson.illustration !== false) {
                await expectLessonFigures(page, lesson);
                const figure = main.locator('.static-illustration').first();
                await expect(figure.getByRole('img').first()).toBeVisible();
                if (!checkedFigureZoom) {
                  const expand = figure.getByRole('button', { name: 'Expand diagram' });
                  const dialog = figure.getByRole('dialog');
                  const expandedDiagram = figure.getByRole('region', { name: 'Expanded diagram', includeHidden: true });
                  await expand.press('Enter');
                  await expect(dialog).toBeVisible();
                  await expect(expandedDiagram).toBeVisible();
                  await page.keyboard.press('Escape');
                  await expect(dialog).not.toBeVisible();
                  await expect(expandedDiagram).toHaveCount(0);
                  await expect(expand).toBeFocused();
                  checkedFigureZoom = true;
                }
              }
              const term = main.locator('#concepts .definition-term:visible').first();
              if (!checkedGlossary && await term.count()) {
                // Lazy lesson content can insert another term before this trigger.
                const trigger = await term.elementHandle();
                await trigger.scrollIntoViewIfNeeded();
                await trigger.press('Enter');
                await expect(page.getByRole('tooltip')).toBeVisible();
                await page.keyboard.press('Escape');
                await expect(page.getByRole('tooltip')).toHaveCount(0);
                await expect.poll(() => trigger.evaluate(button => button === button.ownerDocument.activeElement), {
                  message: 'Escape returns focus to the glossary button that opened the tooltip',
                }).toBe(true);
                await trigger.dispose();
                checkedGlossary = true;
              }
              if (lesson.lab) {
                const lab = main.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
                await expect(lab).toBeVisible();
                await expect(lab.getByText('Loading lab…')).toHaveCount(0);
                const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
                const slider = lab.getByRole('slider').first();
                const select = lab.getByRole('combobox').first();
                if (await slider.count()) {
                  const initial = await slider.inputValue();
                  const maximum = Number(await slider.getAttribute('max') ?? 100);
                  await slider.press(Number(initial) < maximum ? 'End' : 'Home');
                  await expect(slider).not.toHaveValue(initial);
                  await fits();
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
                  await fits();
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
          const documentSummaries = main.locator('.source-document > summary');
          await expect(documentSummaries.first()).toBeVisible();
          for (const documentSummary of await documentSummaries.all()) {
            await documentSummary.press('Enter');
          }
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
