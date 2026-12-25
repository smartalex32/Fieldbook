import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { learningRecordKey } from '../src/learning.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { openCourseUnits } from './fixtures/course-navigation.js';
import { labelProblems } from './fixtures/label-problems.js';
import { checkPictures } from './fixtures/lifecycle-picture-checks.js';

const id = 'risk-management-decision-analysis';
const base = '/#course/' + id + '/';

test.describe.configure({ mode: 'parallel' });
checkCourseExperience(id, { checkConsole: true });
checkPictures(catalog.coursesById.get(id));

async function openLab(page, lessonId, name) {
  await page.goto(base + lessonId);
  const lab = page.getByRole('region', { name, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return lab;
}

async function advanceRollback(lab, steps) {
  const next = lab.getByRole('button', { name: 'Next rollback step' });
  for (let step = 0; step < steps; step++) await next.press('Enter');
}

test('conditional and independent rollback reach different starting actions', async ({ page }) => {
  const lab = await openLab(page, 'decision-tree-rollback', 'Alder pre-shift inspection');
  const metrics = lab.locator('.lab-metrics');
  const status = lab.getByRole('status').filter({ hasText: /^Step/ });
  await expect(status).toContainText('Step 1 of 5');
  await lab.getByText('Read the decision tree', { exact: true }).press('Enter');
  await expect(lab.getByText('Terminal · 126.0 labour h').first()).toBeVisible();
  await expect(metrics.getByText('Not worked out yet', { exact: true })).toHaveCount(4);
  await advanceRollback(lab, 1);
  await expect(lab.getByText('Chance · Failure outcome · 36.0 labour h', { exact: true })).toBeVisible();
  await advanceRollback(lab, 1);
  await expect(lab.getByText('Decision · Choose setup after inspection · 36.0 labour h')).toBeVisible();
  await advanceRollback(lab, 2);
  await expect(metrics.locator('dd').filter({ hasText: /^Inspect first$/ })).toBeVisible();
  await expect(metrics.getByText('23.4 labour h', { exact: true })).toBeVisible();
  await lab.getByText('Inspect terminal paths', { exact: true }).press('Enter');
  const ledger = lab.getByRole('table');
  await expect(ledger.getByRole('row')).toHaveCount(17);
  const failure = ledger.getByRole('row', { name: /Inspect first → High load → Reinforced → Failure/ });
  await expect(failure).toContainText('3.00%');
  await expect(failure).toContainText('Included');
  await lab.getByRole('checkbox', { name: 'Use load–failure independence' }).press('Space');
  await expect(metrics.locator('dd').filter({ hasText: /^Reinforced now$/ })).toBeVisible();
  await expect(metrics.getByText('32.5 labour h', { exact: true })).toHaveCount(1);
  await lab.getByRole('slider', { name: 'High-load probability' }).press('Home');
  await expect(ledger.getByRole('row', { name: /Inspect first → High load → Reinforced → Failure/ })).toContainText('Unreachable');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(status).toContainText('Step 1 of 5');
  await expect(lab.getByRole('checkbox')).not.toBeChecked();
});

test('new severity codes change the scores and leave the estimates alone', async ({ page }) => {
  const lab = await openLab(page, 'ordinal-risk-matrices', 'Alder risk matrix check');
  await expect(lab.getByText('The scores say B first. The estimates say A first.')).toBeVisible();
  const code = lab.getByRole('slider', { name: 'Code for high severity' });
  await code.fill('4');
  await expect(lab.getByText('The scores say a tie.')).toBeVisible();
  await code.fill('5');
  await expect(lab.locator('.lab-metrics')).toContainText('1 × 5 = 5, 2 × 2 = 4');
  await lab.getByRole('slider', { name: 'Chance of B' }).fill('9');
  await lab.getByRole('slider', { name: 'Loss from B' }).fill('9');
  await expect(lab.locator('.lab-metrics')).toContainText('0.81 h per shift');
  await expect(lab.getByText('The scores say A first. The estimates say B first.')).toBeVisible();
});

test('halving the shared feed helps more than halving both pump failures', async ({ page }) => {
  const lab = await openLab(page, 'fault-trees-and-common-causes', 'Alder fault tree');
  const metrics = lab.locator('.lab-metrics');
  const pumps = ['Pump A fails', 'Pump B fails'].map(name => lab.getByRole('slider', { name }));
  const feed = lab.getByRole('slider', { name: 'Shared feed lost' });
  await expect(metrics).toContainText('2.98% of shifts');
  for (const pump of pumps) await pump.fill('5');
  await expect(metrics).toContainText('2.25% of shifts');
  for (const pump of pumps) await pump.fill('10');
  await feed.fill('1');
  await expect(metrics).toContainText('1.99% of shifts');
  await feed.fill('0');
  await expect(metrics.getByText('1.00%', { exact: true })).toHaveCount(2);
  for (const pump of pumps) await pump.fill('0');
  await expect(lab.getByText('Nothing in this tree can stop the loop.')).toBeVisible();
});

test('sampling preserves the replay prefix and distinguishes a rare miss from zero probability', async ({ page }) => {
  const lab = await openLab(page, 'monte-carlo-replay', 'Alder outage rehearsal');
  const metrics = lab.locator('.lab-metrics');
  await expect(metrics).toContainText('0.00% / 5.00%');
  const summary = lab.getByText('Inspect the first eight draws', { exact: true });
  await summary.press('Enter');
  const trace = lab.getByRole('region', { name: 'Inspect the first eight draws' }).getByRole('table');
  const prefix = await trace.innerText();
  await lab.getByRole('combobox', { name: 'Trial count' }).selectOption('2000');
  await expect(metrics).toContainText('93 of 2000 windows');
  await expect.poll(() => trace.innerText()).toBe(prefix);
  await lab.getByRole('slider', { name: 'Replay seed' }).press('ArrowRight');
  await expect.poll(() => trace.innerText()).not.toBe(prefix);
  await lab.getByRole('slider', { name: 'Severe-loss probability' }).press('Home');
  await expect(metrics).toContainText('0.00% / 0.00%');
  await expect(lab.getByRole('img', { name: /0 severe samples in 2000 windows/ })).toBeVisible();
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await summary.press('Enter');
  await expect.poll(() => trace.innerText()).toBe(prefix);
});

test('the score switch and hard gate drive different mitigation changes', async ({ page }) => {
  const lab = await openLab(page, 'mitigation-comparison-and-sensitivity', 'Alder pump mitigation review');
  const metrics = lab.locator('.lab-metrics');
  await expect(metrics).toContainText('Better pumps');
  await expect(metrics).toContainText('76.92%');
  await expect(metrics).toContainText('-0.1100');
  await lab.getByText('Inspect the score margin by weight').press('Enter');
  await expect(lab.getByRole('row', { name: /76.9231%/ })).toContainText('0.0000');
  await lab.getByRole('slider', { name: 'Residual risk weight' }).press('End');
  await expect(metrics).toContainText('Split feed');
  const shared = lab.getByRole('slider', { name: 'Baseline shared interruption probability' });
  for (let i = 0; i < 4; i++) await shared.press('ArrowRight');
  await expect(shared).toHaveAttribute('aria-valuetext', '3.00% per shift');
  await lab.getByText('Inspect the mitigation decision table').press('Enter');
  await expect(lab.getByRole('row', { name: /Better pumps/ })).toContainText('3.2425%');
  await expect(lab.getByRole('row', { name: /Better pumps/ })).toContainText('Over limit');
  await expect(lab.getByRole('row', { name: /Split feed/ }).first()).toBeVisible();
  await shared.press('End');
  await expect(metrics).toContainText('No option passes');
});

test('keyboard reaches the final mitigation scores at 320px with enlarged text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  const lab = await openLab(page, 'mitigation-comparison-and-sensitivity', 'Alder pump mitigation review');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  const label = 'Inspect the mitigation decision table';
  await lab.getByText(label, { exact: true }).press('Enter');
  await page.keyboard.press('Tab');
  const evidence = lab.getByRole('region', { name: label, exact: true });
  await expect(evidence).toBeFocused();
  await expect(evidence).toHaveAccessibleDescription(/Home and End/);
  await page.keyboard.press('ArrowRight');
  const position = () => evidence.evaluate(region => region.scrollLeft);
  await expect.poll(position).toBeGreaterThan(0);

  await page.keyboard.press('End');
  const header = evidence.getByRole('columnheader', { name: 'Weighted value' });
  await expect.poll(() => header.evaluate(cell => {
    const region = cell.closest('[role="region"]');
    const { right, left } = cell.getBoundingClientRect();
    const frame = region.getBoundingClientRect();
    return left >= frame.left && right <= frame.right + 1;
  })).toBe(true);
  await expect(evidence.getByRole('row', { name: /Split feed/ }).getByRole('cell').last()).toHaveText('0.5806');
  await expect(evidence).toBeFocused();
  await page.keyboard.press('Home');
  await expect.poll(position).toBe(0);
});

for (const [width, assessmentId, correctChoices, feedback] of [
  [1280, 'decision-paths-review', [0, 2, 1, 0], '13 labour h'],
  [320, 'mitigation-review', [1, 2, 0, 2], '2/3'],
]) {
  test(`revised ${assessmentId} reasoning scores and persists at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const course = catalog.coursesById.get(id);
    const records = { [id]: { scores: { [assessmentId]: { correct: 1, total: 4, revision: 2 } } } };
    await page.addInitScript(({ key, records }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(records));
    }, { key: learningRecordKey, records });
    await page.goto('/' + assessmentHref(course, course.assessments.get(assessmentId)));
    const form = page.locator('.assessment-form');
    await expect(form.getByText('Latest result: 1 of 4 correct.')).toBeVisible();
    for (const [index, choice] of correctChoices.entries()) {
      const radio = form.getByRole('group').nth(index).getByRole('radio').nth(choice);
      await radio.press('Space');
      await expect(radio).toBeChecked();
    }
    await form.getByRole('button', { name: 'Check answers' }).press('Enter');
    await expect(form.getByRole('status')).toContainText('4 of 4 correct');
    await expect(form.getByRole('status')).toBeFocused();
    await expect(form.getByRole('group').last().locator('.assessment-feedback')).toContainText(feedback);
    await page.reload();
    await expect(form.getByText('Latest result: 4 of 4 correct.')).toBeVisible();
  });
}

for (const width of [320, 1280]) {
  for (const colorScheme of ['light', 'dark']) {
    test(`risk controls and expanded evidence fit at ${width}px in ${colorScheme} with enlarged text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      const course = catalog.coursesById.get(id);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      for (const lesson of course.lessons.filter(item => item.lab)) {
        const lab = await openLab(page, lesson.id, course.labs[lesson.lab].title);
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        if (lesson.lab === 'decision-rollback') await advanceRollback(lab, 4);
        for (const slider of await lab.getByRole('slider').all()) {
          const initial = await slider.inputValue();
          const [min, max] = await slider.evaluate(control => [control.min, control.max]);
          await expect(slider).toHaveAccessibleName(/\S/);
          for (const [key, limit] of [['Home', min], ['End', max]]) {
            await slider.press(key);
            await expect(slider).toHaveValue(limit);
            await expect(slider).toBeFocused();
            await expect(slider).toHaveAttribute('aria-valuetext', /\S/);
            await expect(lab.locator('.lab-metrics')).not.toContainText(/NaN|Infinity|undefined/);
          }
          await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
          await expect(slider).toHaveValue(initial);
        }
        const closedDisclosures = lab.locator('details:not([open]) > summary');
        for (let remaining = await closedDisclosures.count(); remaining > 0; remaining--) {
          await closedDisclosures.first().press('Enter');
        }
        for (const table of await lab.getByRole('table').all()) {
          await expect(table).toBeVisible();
          const widthIsBounded = await table.locator('..').evaluate(region =>
            region.getBoundingClientRect().right <= document.documentElement.clientWidth,
          );
          expect(widthIsBounded).toBe(true);
        }
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
      expect(errors).toEqual([]);
    });
  }
}

test('first practice opens its introduction before continuing at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const course = catalog.coursesById.get(id);
  const heading = page.getByRole('main').getByRole('heading', { level: 1 });
  for (const { lessons } of course.curriculum.flatMap(group => group.units)) {
    const practice = lessons.find(lesson => !lesson.intro);
    await page.goto('/' + courseHref(course, practice));
    const intro = (await openCourseUnits(page)).getByRole('link', { name: lessons[0].title, exact: true });
    await intro.press('Enter');
    await expect(heading).toHaveText(lessons[0].title);
    for (const next of lessons.slice(1, lessons.indexOf(practice) + 1)) {
      await page.getByRole('link', { name: 'Next lesson' }).press('Enter');
      await expect(heading).toHaveText(next.title);
    }
  }
});

test('display equations expose their model quantities', async ({ page }) => {
  const definitions = [
    ['conditional-probability-and-dependence', 'The condition used to restrict the reference population.'],
    ['expected-value-and-tail-risk', 'Loss in outcome i, in the same unit as X.'],
    ['fault-trees-and-common-causes', 'Probability per shift of a shared supply interruption that stops both pumps.'],
    ['weighted-trade-studies', 'Nonnegative dimensionless swing weight for criterion j'],
  ];
  for (const [lessonId, expected] of definitions) {
    await page.goto(base + lessonId);
    const equation = page.locator('button.equation-display').first();
    await equation.press('Enter');
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toContainText(expected);
    await expect(tooltip).not.toContainText('Definition unavailable');
    await page.keyboard.press('Escape');
    await expect(equation).toBeFocused();
  }
});

test('the conditional probability bridge shows each reference group at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(base + 'conditional-probability-and-dependence');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  const ledger = page.getByRole('main').getByRole('table');
  await expect(ledger.getByRole('row', { name: 'High 18 12 30' })).toBeVisible();
  await expect(ledger.getByRole('row', { name: 'Ordinary 7 63 70' })).toBeVisible();
  await expect(ledger.getByRole('row', { name: 'All loads 25 75 100' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test.describe('touch operation', () => {
  const { viewport, deviceScaleFactor, hasTouch, isMobile, userAgent } = devices['iPhone 13'];
  test.use({ viewport, deviceScaleFactor, hasTouch, isMobile, userAgent });
  test('taps advance, inspect and reset without horizontal overflow', async ({ page }) => {
    const lab = await openLab(page, 'decision-tree-rollback', 'Alder pre-shift inspection');
    const next = lab.getByRole('button', { name: 'Next rollback step' });
    for (let i = 0; i < 4; i++) await next.tap();
    await expect(lab.locator('.lab-metrics')).toContainText('23.4 labour h');
    await lab.getByText('Inspect terminal paths', { exact: true }).tap();
    await expect(lab.getByRole('table')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(lab.getByRole('status').filter({ hasText: /^Step/ })).toContainText('Step 1 of 5');
  });
});

test('current pumps are drawn when they pass the limit and win', async ({ page }) => {
  const lab = await openLab(page, 'mitigation-comparison-and-sensitivity', 'Alder pump mitigation review');
  await lab.getByRole('slider', { name: 'Baseline shared interruption probability' }).fill('1');
  await lab.getByRole('slider', { name: 'Residual risk weight' }).fill('20');
  await expect(lab.getByText(/At this weight the highest score goes to current pumps/)).toBeVisible();
  await expect(lab.getByRole('img', { name: /current pumps 0\.9204/ })).toBeVisible();
});

for (const width of [320, 1280]) {
  test(`the count above a tall bar stays clear of the axis title at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const { labs, lessonsById } = catalog.coursesById.get(id);
    const lab = await openLab(page, 'monte-carlo-replay', labs[lessonsById['monte-carlo-replay'].lab].title);
    await lab.getByRole('slider', { name: 'Severe-loss probability' }).fill('0');
    await expect(lab.getByText('0 of 20 windows', { exact: true })).toBeVisible();
    expect(await lab.locator('svg:visible').evaluateAll(labelProblems)).toEqual([]);
  });
}
