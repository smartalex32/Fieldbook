import { expect, test } from '@playwright/test';
import course from '../src/courses/ai-evaluation-assurance-reliability/course.js';
import { checkCourseExperience } from './fixtures/course-experience.js';

const base = '/#course/' + course.id;
const labLessons = course.curriculum.flatMap(group => group.units.flatMap(unit =>
  unit.lessons.filter(lesson => lesson.lab)));

function findLab(page, id) {
  return page.getByRole('main').getByRole('region', { name: course.labs[id].title, exact: true });
}

function metric(lab, name) {
  return lab.locator('dl.lab-metrics').getByText(name, { exact: true }).locator('..').locator('dd');
}

function reset(lab) {
  return lab.getByRole('button', { name: 'Reset lab parameters' });
}

checkCourseExperience(course.id, { checkConsole: true });

for (const colorScheme of ['light', 'dark']) {
  for (const width of [320, 1280]) {
    test('enlarged lab controls and exact tables at ' + width + ' in ' + colorScheme, async ({ page }) => {
      await page.setViewportSize({ width, height: 820 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      for (const lesson of labLessons) {
        await page.goto(base + '/' + lesson.id);
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        const lab = findLab(page, lesson.lab);
        const control = lab.getByRole('combobox').or(lab.getByRole('slider')).first();
        await expect(control).toBeVisible();
        await control.focus();
        await expect(control).toBeFocused();
        if (await control.getAttribute('type') === 'range') {
          const initial = await control.inputValue();
          const maximum = Number(await control.getAttribute('max'));
          await control.press(Number(initial) < maximum ? 'End' : 'Home');
          await expect(control).not.toHaveValue(initial);
          await reset(lab).press('Enter');
          await expect(control).toHaveValue(initial);
        }
        const table = lab.locator('.evaluation-table').first();
        if (await table.count()) {
          await table.press('End');
          expect(await table.evaluate(element => Math.abs(element.scrollLeft - (element.scrollWidth - element.clientWidth))))
            .toBeLessThan(2);
          await table.press('Home');
          expect(await table.evaluate(element => element.scrollLeft)).toBe(0);
          await expect(table).toBeFocused();
        }
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        expect(await lab.evaluate(section => {
          const bounds = section.querySelector('.experiment-body').getBoundingClientRect();
          return Array.from(section.querySelectorAll('.evaluation-choice, .extra-metrics, .evaluation-table, .evaluation-record, svg[role=img]'))
            .filter(element => {
              const { left, right } = element.getBoundingClientRect();
              return left < bounds.left - 1 || right > bounds.right + 1;
            }).map(element => element.className);
        }), lesson.id).toEqual([]);
      }
    });
  }
}

test('dashboard, claim ledger and evidence gates keep their meanings at boundaries', async ({ page }) => {
  await page.goto(base + '/score-classification');
  const classification = findLab(page, 'classification');
  const cutoff = classification.getByRole('slider', { name: 'Review threshold' });
  await expect(metric(classification, 'Recall')).toHaveText('80.00% · 32/40');
  await cutoff.press('End');
  await expect(metric(classification, 'Precision')).toHaveText('Undefined · 0 eligible');
  await expect(metric(classification, 'Recall')).toHaveText('0.00% · 0/40');
  await classification.getByRole('combobox', { name: 'Task slice' }).selectOption('empty');
  await expect(classification.getByRole('status').filter({ hasText: 'Empty slice' })).toBeVisible();
  await reset(classification).press('Enter');
  await expect(cutoff).toHaveValue('0.7');
  await expect(metric(classification, 'Accuracy')).toHaveText('88.00% · 88/100');

  await page.goto(base + '/calibrate-confidence');
  const calibration = findLab(page, 'calibration');
  await expect(metric(calibration, 'Selective error')).toHaveText('20.00% · 1/5');
  await calibration.getByRole('slider', { name: 'Answer cutoff' }).press('End');
  await expect(metric(calibration, 'Selective error')).toHaveText('Undefined · 0 eligible');
  await expect(calibration.getByRole('img', { name: /Calibration plot/ })).toBeVisible();

  await page.goto(base + '/audit-claims-and-citations');
  const retrieval = findLab(page, 'retrieval');
  await expect(metric(retrieval, 'Claim support')).toHaveText('33.33% · 1/3');
  await expect(metric(retrieval, 'Factual accuracy')).toHaveText('50.00% · 1/2');
  await expect(retrieval.getByRole('table', { name: 'Required facts' })).toContainText('Omitted');
  await retrieval.getByRole('slider', { name: 'Rank cutoff' }).press('Home');
  await expect(metric(retrieval, 'Recall at cutoff')).toHaveText('0.00% · 0/2');
  await expect(metric(retrieval, 'Claim support')).toHaveText('33.33% · 1/3');
  const stationQuestion = retrieval.getByRole('combobox', { name: 'Station question' });
  await stationQuestion.selectOption('weakCitation');
  await expect(retrieval.getByText('Fact check · True')).toBeVisible();
  await expect(metric(retrieval, 'Citation accuracy')).toHaveText('0.00% · 0/1');
  await expect(metric(retrieval, 'Required facets covered')).toHaveText('100.00% · 1/1');
  await stationQuestion.selectOption('missing');
  await expect(metric(retrieval, 'Recall at cutoff')).toHaveText('Undefined · unassessed');
  await expect(metric(retrieval, 'Precision at cutoff')).toHaveText('Undefined · unassessed');
  await stationQuestion.selectOption('noResults');
  await expect(metric(retrieval, 'Recall at cutoff')).toHaveText('0.00% · 0/1');
  await reset(retrieval).press('Enter');
  await expect(retrieval.getByRole('slider', { name: 'Rank cutoff' })).toHaveValue('4');

  await page.goto(base + '/decide-with-release-evidence');
  const release = findLab(page, 'release');
  const snapshot = release.getByRole('combobox', { name: 'Release snapshot' });
  await expect(metric(release, 'Decision')).toHaveText('Block release');
  await snapshot.selectOption('hold');
  await expect(metric(release, 'Decision')).toHaveText('Hold for evidence');
  await snapshot.selectOption('eligible');
  await expect(metric(release, 'Decision')).toHaveText('Eligible for human review');
  await expect(release.getByRole('table', { name: 'Pinned versions' })).toContainText('review-5');
});

test('rater and experiment comparisons preserve absent evidence and paired directions', async ({ page }) => {
  await page.goto(base + '/measure-rater-agreement');
  const rater = findLab(page, 'raters');
  await expect(metric(rater, 'Cohen’s kappa')).toHaveText('0.400');
  await rater.getByRole('combobox', { name: 'Rating comparison' }).selectOption('unanimous');
  await expect(metric(rater, 'Observed agreement')).toHaveText('100.00% · 3/3');
  await expect(metric(rater, 'Cohen’s kappa')).toHaveText('Undefined');

  await page.goto(base + '/audit-model-judges');
  await expect(metric(rater, 'Matched ratings')).toHaveText('9');
  await rater.getByRole('combobox', { name: 'Rating comparison' }).selectOption('reversed');
  const claim = rater.getByRole('table', { name: 'Saved claim ratings' }).getByRole('row').filter({ hasText: 'Claim 6' });
  await expect(claim).toContainText('Unresolved');
  await expect(claim).toContainText('Changed');

  await page.goto(base + '/estimate-and-compare');
  const experiments = findLab(page, 'experiments');
  await expect(metric(experiments, 'Exact two-sided p')).toHaveText('0.2890625');
  await expect(metric(experiments, 'Candidate Wilson 95%')).toHaveText('46.77% to 91.11%');
  const slice = experiments.getByRole('combobox', { name: 'Paired task slice' });
  await slice.selectOption('tied');
  await expect(metric(experiments, 'Exact two-sided p')).toHaveText('1');
  await expect(experiments.getByRole('status')).toContainText('No discordant pairs');
  await slice.selectOption('empty');
  await expect(metric(experiments, 'Exact two-sided p')).toHaveText('Undefined');
  await experiments.getByRole('combobox', { name: 'Experiment view' }).selectOption('repeats');
  await expect(metric(experiments, 'Baseline attempt success')).toHaveText('50.00% · 6/12');
  await expect(metric(experiments, 'Candidate attempt success')).toHaveText('50.00% · 6/12');
  await expect(metric(experiments, 'Baseline all-run success')).toHaveText('50.00% · 2/4');
  await expect(metric(experiments, 'Candidate all-run success')).toHaveText('25.00% · 1/4');
  await reset(experiments).press('Enter');
  await expect(slice).toHaveValue('all');
});

for (const width of [320, 390]) {
  test.describe('trace controls with touch at ' + width, () => {
    test.use({ viewport: { width, height: 820 }, hasTouch: true, colorScheme: width === 320 ? 'dark' : 'light', reducedMotion: 'reduce' });
    test('steps survive repeated case changes and reset to the lesson default', async ({ page }) => {
      await page.goto(base + '/verify-tool-boundaries');
      const trace = findLab(page, 'trace');
      const selected = trace.getByRole('combobox', { name: 'Saved trace' });
      const step = trace.getByRole('combobox', { name: 'Trace step' });
      const detail = trace.getByRole('region', { name: 'Selected trace step' });
      await expect(selected).toHaveValue('external');
      await expect(metric(trace, 'Expected control')).toHaveText('Deny');
      await step.selectOption('3');
      await expect(detail).toContainText('Trust label · Evidence only');
      await trace.getByRole('button', { name: 'Next step' }).tap();
      await expect(step).toHaveValue('4');
      await selected.selectOption('missing');
      await expect(step).toHaveValue('0');
      await step.selectOption('5');
      await expect(detail).toContainText('Observed · No observation');
      await expect(metric(trace, 'Observed stub records')).toHaveText('Unknown');
      await expect(metric(trace, 'Job completed')).toHaveText('Unknown');
      await selected.selectOption('violation');
      await expect(metric(trace, 'Trace evidence')).toHaveText('Control failure');
      await reset(trace).tap();
      await expect(selected).toHaveValue('external');
      await expect(step).toHaveValue('0');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    });
  });
}

test('a failed media load preserves the lesson and recovers on reload', async ({ page }) => {
  const asset = /\/(?:assets\/TraceLab-[^/]+\.js|ai-evaluation-assurance-reliability\/labs\/TraceLab\.jsx)(?:\?.*)?$/;
  await page.route(asset, request => request.abort());
  await page.goto(base + '/read-agent-traces');
  const trace = findLab(page, 'trace');
  const main = page.getByRole('main');
  await expect(trace.getByRole('alert')).toHaveText('This lab could not load.');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Score the steps and the completed job');
  await main.getByRole('button', { name: 'Mark complete' }).press('Enter');
  await page.unroute(asset);
  await trace.getByRole('button', { name: 'Reload lesson' }).press('Enter');
  await expect(trace.getByRole('combobox', { name: 'Saved trace' })).toHaveValue('approved');
  await expect(main.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();
});

test('each unit opening recommends its method before practice', async ({ page }) => {
  const main = page.getByRole('main');
  for (const { lessons: [opening, practice] } of course.curriculum.flatMap(group => group.units)) {
    await page.goto(base + '/' + opening.id);
    await expect(main.locator('.practice-question')).toHaveCount(0);
    await main.getByRole('link', { name: 'Next lesson' }).click();
    await expect(page).toHaveURL(base + '/' + practice.id);
    await page.goto(base + '/' + practice.id);
    await expect(main.getByRole('link', { name: opening.title, exact: true }).first()).toHaveAttribute('href', base.slice(1) + '/' + opening.id);
  }
});
