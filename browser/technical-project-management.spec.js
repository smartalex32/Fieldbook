import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import course from '../src/courses/technical-project-management/course.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

const base = '/#course/' + course.id + '/';
const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);

test.skip(!catalog.coursesById.has(course.id), 'Requires Technical Project Management in the catalog.');

checkCoursePictures(course);

function metric(lab, label) {
  return lab.locator('.lab-metrics').getByText(label, { exact: true }).locator('..').locator('dd');
}

async function openLab(page, lessonId, labId) {
  await page.goto(base + lessonId);
  const lab = page.getByRole('region', { name: course.labs[labId].title, exact: true });
  await expect(lab.getByRole('img').first()).toBeVisible();
  return lab;
}

for (const width of [320, 1280]) {
  for (const theme of ['light', 'dark']) {
    test(`all Birch lessons and media fit at ${width}px in ${theme} at 200% root text`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      const main = page.getByRole('main');
      const fits = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.goto(base + 'overview');
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(main.getByRole('progressbar', { name: 'Technical Project Management progress' })).toHaveAttribute('max', '18');
      await fits();

      for (const lesson of lessons) {
        await test.step(lesson.title, async () => {
          await page.goto(base + lesson.id);
          await expect(main.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
          if (lesson.illustration !== false) {
            await expect(main.locator('.static-illustration').getByRole('img').first()).toBeVisible();
          }
          if (lesson.lab) {
            const lab = main.getByRole('region', { name: course.labs[lesson.lab].title });
            await expect(lab.getByRole('img').first()).toBeVisible();
            const slider = lab.getByRole('slider').first();
            if (await slider.count()) await slider.press('End');
            else await lab.getByRole('checkbox').first().click();
            await fits();
            await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
          }
          await expect(main.locator('.katex-error')).toHaveCount(0);
          await fits();
        });
      }

      for (const route of ['reference', 'sources', 'assessment/' + course.capstone.id]) {
        await page.goto(base + route);
        await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
        if (route === 'sources') {
          await main.getByText('Source inventory', { exact: true }).press('Enter');
          await main.getByText('Curriculum coverage map', { exact: true }).press('Enter');
          await expect(main.getByRole('heading', { name: 'Coverage map' })).toBeVisible();
        }
        await fits();
      }
      expect(errors).toEqual([]);
    });
  }
}

test('preparation, catalog search, glossary, answers and scored progress work through the normal routes', async ({ page }) => {
  test.slow();
  const main = page.getByRole('main');
  const progress = main.getByRole('progressbar', { name: 'Technical Project Management progress' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/#domain/technical-leadership');
  await main.getByRole('link', { name: course.title, exact: true }).click();
  await expect(page).toHaveURL(base + 'overview');
  await expect(progress).toHaveAttribute('value', '0');
  await main.getByRole('link', { name: 'Start course' }).click();
  await expect(page).toHaveURL(base + lessons[0].id);
  const expand = main.getByRole('button', { name: 'Expand diagram' }).first();
  await expand.press('Enter');
  const dialog = main.getByRole('dialog');
  await expect(dialog.getByText(/look at a complete record and accept it/)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(expand).toBeFocused();

  for (const unit of units) {
    const [intro] = unit.lessons;
    const firstPractice = unit.lessons.find(lesson => lesson.questions.length);
    await page.goto(base + intro.id);
    await expect(main.locator('.practice-question')).toHaveCount(0);
    for (const lesson of unit.lessons.slice(1, unit.lessons.indexOf(firstPractice) + 1)) {
      const next = main.getByRole('link', { name: 'Next lesson' });
      await expect(next).toHaveAttribute('href', base.slice(1) + lesson.id);
      await next.press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
    }
    await expect(page).toHaveURL(base + firstPractice.id);
    await page.goto(base + firstPractice.id);
    await page.reload();
    await expect(page.getByRole('navigation', { name: 'Course units' }).getByRole('link', { name: intro.title, exact: true })).toHaveAttribute('href', '#course/' + course.id + '/' + intro.id);
  }

  await page.goto(base + 'build-a-work-breakdown');
  const term = main.locator('#concepts .definition-term').filter({ hasText: /^work breakdown structure$/i }).first();
  await term.press('Enter');
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await expect(term).toBeFocused();
  const reveal = main.getByRole('button', { name: 'Reveal answer' }).first();
  await reveal.press('Enter');
  await main.getByRole('button', { name: 'Hide answer' }).press('Enter');
  await expect(reveal).toHaveAttribute('aria-expanded', 'false');

  const search = page.getByRole('searchbox', { name: 'Search curriculum' });
  await search.fill('compare three quantities');
  await page.getByRole('link', { name: 'Measure earned value from evidence', exact: true }).first().click();
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Measure earned value from evidence');

  await page.goto(base + 'overview');
  const completedBeforeScoring = await progress.getAttribute('value');
  expect(completedBeforeScoring).toBe('5');
  for (const assessment of [units[0].assessment, course.capstone]) {
    await page.goto(base + 'assessment/' + assessment.id);
    if (assessment === course.capstone) {
      await expect(main.getByRole('link', { name: 'schedule lab' })).toHaveAttribute('href', base.slice(1) + 'critical-path-and-float');
      await expect(main.getByRole('link', { name: 'readiness packet' })).toHaveAttribute('href', base.slice(1) + 'build-a-release-gate');
      await expect(main.getByText(/conditional on a day-9 trial slot/)).toBeVisible();
    }
    const form = main.locator('.assessment-form');
    for (const [index, question] of assessment.questions.entries()) {
      await form.locator('fieldset').nth(index).getByRole('radio').nth(question.correct).check();
    }
    await form.getByRole('button', { name: 'Check answers' }).press('Enter');
    await expect(form.getByRole('status')).toContainText(assessment.questions.length + ' of ' + assessment.questions.length + ' correct');
    await expect(form.getByRole('status')).toBeFocused();
    await page.reload();
    await expect(form.getByText(/^Latest result:/)).toBeVisible();
  }

  await page.goto(base + 'overview');
  await expect(progress).toHaveAttribute('value', completedBeforeScoring);
  await page.goto(base + lessons.at(-1).id);
  await main.getByRole('button', { name: 'Mark complete' }).press('Enter');
  await page.reload();
  await expect(main.getByRole('button', { name: 'Completed', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('reference formula legends define complete earned-value symbols', async ({ page }) => {
  await page.goto(base + 'reference');
  const legends = page.locator('.reference-list > div');
  const signals = legends.filter({ has: page.locator('dt', { hasText: 'Earned-value signals' }) });
  const forecast = legends.filter({ has: page.locator('dt', { hasText: 'Forecast total cost' }) });
  for (const [row, index, definition] of [
    [signals, 0, 'Schedule variance'],
    [signals, 1, 'Cost variance'],
    [signals, 2, 'Schedule performance index'],
    [signals, 3, 'Cost performance index'],
    [forecast, 1, 'Cost performance index'],
  ]) {
    const equation = row.locator('.equation-trigger').nth(index);
    await equation.press('Enter');
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toContainText(definition);
    await expect(tooltip).not.toContainText('Definition unavailable');
    await page.keyboard.press('Escape');
    await expect(equation).toBeFocused();
  }
});

test('lab keyboard witnesses, section jump and the final ledger column remain reachable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  const estimate = await openLab(page, 'three-point-estimates-and-pert', 'fixture-estimate');
  const formula = page.locator('#concepts .equation-trigger.equation-display');
  await formula.press('Enter');
  await expect(page.getByRole('tooltip')).toContainText('Optimistic activity duration');
  await page.keyboard.press('Escape');
  await expect(formula).toBeFocused();
  const pess = estimate.getByRole('slider', { name: 'Pessimistic duration' });
  for (let i = 0; i < 6; i++) await pess.press('ArrowRight');
  await expect(metric(estimate, 'Selected mean')).toHaveText('4 working days');
  await expect(metric(estimate, 'Selected spread')).toHaveText('1.333 working days');
  await pess.press('Home');
  await estimate.getByRole('slider', { name: 'Optimistic duration' }).press('End');
  await expect(metric(estimate, 'Selected spread')).toHaveText('0 working days');

  const schedule = await openLab(page, 'critical-path-and-float', 'dependency-schedule');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.getByRole('navigation', { name: 'Lesson sections' }).getByRole('button', { name: 'Illustrations' }).press('Enter');
  await expect(page.locator('#illustrations')).toBeFocused();
  const duration = schedule.getByRole('slider', { name: 'Fixture build duration' });
  expect((await duration.boundingBox()).height).toBeGreaterThanOrEqual(28);
  await duration.press('ArrowRight');
  await expect(metric(schedule, 'Tied critical paths').getByRole('listitem')).toHaveCount(2);
  await expect(metric(schedule, 'Scenario finish')).toHaveText('Day 12');
  await duration.press('ArrowRight');
  await expect(metric(schedule, 'Scenario finish')).toHaveText('Day 13');
  await expect(metric(schedule, 'Critical path')).toHaveText('A → C → E → F → G');
  await expect(metric(schedule, 'Requirement comparison')).toHaveText('1 working day after requirement');
  const evidence = schedule.getByRole('region', { name: 'Scenario activity ledger' });
  await schedule.getByRole('slider', { name: 'Required finish' }).press('Tab');
  await expect(evidence).toBeFocused();
  await evidence.press('ArrowRight');
  await expect.poll(() => evidence.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  await evidence.press('ArrowLeft');
  await expect.poll(() => evidence.evaluate(el => el.scrollLeft)).toBe(0);
  await evidence.press('End');
  await expect.poll(() => evidence.evaluate(el => {
    const heading = el.querySelector('thead th:last-child');
    const last = heading.getBoundingClientRect();
    const region = el.getBoundingClientRect();
    const header = document.querySelector('.lesson-tabs').getBoundingClientRect();
    const center = document.elementFromPoint(last.left + last.width / 2, last.top + last.height / 2);
    return last.left >= region.left && last.right <= region.right + 1 &&
      last.top > header.bottom + 2 && heading.contains(center);
  })).toBe(true);
  await evidence.press('Home');
  await expect.poll(() => evidence.evaluate(el => el.scrollLeft)).toBe(0);
  const reset = schedule.getByRole('button', { name: 'Reset lab parameters' });
  await reset.press('Enter');
  await expect(reset).toBeFocused();
  await expect(metric(schedule, 'Scenario finish')).toHaveText('Day 12');

  const capacity = await openLab(page, 'level-capacity-and-reforecast', 'bench-capacity');
  await capacity.getByRole('combobox', { name: 'Available bench capacity' }).selectOption('4');
  await expect(metric(capacity, 'Overloaded working days')).toHaveText('3');
  await expect(metric(capacity, 'Feasible finish at this capacity')).toHaveText('Unresolved overlap');
  const deferral = capacity.getByRole('slider', { name: 'Fixture deferral after logic start' });
  await deferral.press('End');
  await expect(metric(capacity, 'Overloaded working days')).toHaveText('0');
  await expect(metric(capacity, 'Feasible finish at this capacity')).toHaveText('Day 15');
});

test.describe('touch controls', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 800 }, colorScheme: 'light' });

  test('a mobile tap changes the capacity scenario and resets it', async ({ page }) => {
    const lab = await openLab(page, 'level-capacity-and-reforecast', 'bench-capacity');
    const slider = lab.getByRole('slider', { name: 'Fixture deferral after logic start' });
    const bounds = await slider.boundingBox();
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    await slider.tap({ position: { x: bounds.width - 3, y: bounds.height / 2 } });
    await expect(slider).toHaveValue('4');
    await expect(metric(lab, 'Feasible finish at this capacity')).toHaveText('Day 15');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(slider).toHaveValue('0');
    await expect(metric(lab, 'Feasible finish at this capacity')).toHaveText('Day 12');
  });
});
