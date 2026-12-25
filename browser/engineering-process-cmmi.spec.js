import { devices, expect, test } from '@playwright/test';
import course from '../src/courses/engineering-process-cmmi/course.js';
import { catalog } from '../src/courses.js';
import { openCourseUnits } from './fixtures/course-navigation.js';
import { checkPictures } from './fixtures/lifecycle-picture-checks.js';

const route = '#course/' + course.id;
const evidenceTitle = course.labs['release-evidence'].title;
const turnaroundTitle = course.labs['turnaround-experiment'].title;
const labCases = [
  ['compare-process-performance', turnaroundTitle, 'Turnaround comparison'],
  ['evaluate-an-evidence-sample', evidenceTitle, 'Release evidence ledger'],
];

checkPictures(catalog.coursesById.get(course.id));

async function assertPageWidth(page, width) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
}

async function assertSelectedLabelFits(control) {
  await expect.poll(() => control.evaluate(async element => {
    await document.fonts.ready;
    const style = getComputedStyle(element);
    const context = document.createElement('canvas').getContext('2d');
    context.font = [style.fontWeight, style.fontSize, style.fontFamily].join(' ');
    const available = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    return context.measureText(element.selectedOptions[0].label).width <= available;
  })).toBe(true);
}

async function assertKeyboardTable(control, region) {
  const bounds = await region.evaluate(element => ({ viewport: element.clientWidth, total: element.scrollWidth }));
  await control.press('Tab');
  await expect(region).toBeFocused();
  if (bounds.total > bounds.viewport) {
    await region.press('ArrowRight');
    await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
    await region.press('End');
    await expect.poll(() => region.evaluate(element => Math.abs(element.scrollWidth - element.clientWidth - element.scrollLeft))).toBeLessThan(2);
    await expect.poll(() => region.evaluate(element => {
      const heading = element.querySelector('thead th:last-child');
      const column = heading.getBoundingClientRect();
      const viewport = element.getBoundingClientRect();
      const tabs = document.querySelector('.lesson-tabs').getBoundingClientRect();
      const visibleLeft = Math.max(column.left, viewport.left);
      return column.right - viewport.right < 2 && column.top > tabs.bottom + 2 &&
        heading.contains(document.elementFromPoint((visibleLeft + column.right) / 2, column.top + column.height / 2));
    })).toBe(true);
    await region.press('ArrowLeft');
    await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBeLessThan(bounds.total - bounds.viewport);
    await region.press('Home');
    await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBe(0);
  }
}

for (const width of [320, 1280]) {
  for (const scheme of ['light', 'dark']) {
    test(`both lab witnesses work at ${width}px in ${scheme} with 200% text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));

      for (const [id, title, tableLabel] of labCases) {
        await page.goto('/' + route + '/' + id);
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
        const main = page.getByRole('main');
        const sections = main.getByRole('navigation', { name: 'Lesson sections' });
        await sections.getByRole('button', { name: 'Illustrations' }).press('Enter');
        await expect(main.locator('#illustrations')).toBeFocused();
        const lab = main.getByRole('region', { name: title });
        const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
        const region = lab.getByRole('region', { name: tableLabel });
        await expect(region).toBeVisible();

        if (title === turnaroundTitle) {
          const cohort = lab.getByRole('combobox', { name: 'Comparison cohort' });
          await expect(cohort).toHaveValue('mix');
          await assertSelectedLabelFits(cohort);
          await expect(lab.getByRole('row', { name: /Pooled on time/ })).toHaveText(/19\/30.*63\.3%.*23\/30.*76\.7%/);
          await cohort.selectOption('pilot');
          await expect(lab.getByRole('row', { name: /At baseline mix/ })).toHaveText(/63\.3%.*78\.3%/);
          await expect(lab.getByRole('row', { name: /Seven-day rework/ })).toHaveText(/3\/30.*10\.0%.*4\/30.*13\.3%/);
          await assertSelectedLabelFits(cohort);
          await assertKeyboardTable(cohort, region);
          await reset.press('Enter');
          await expect(reset).toBeFocused();
          await expect(cohort).toHaveValue('mix');
        } else {
          const selection = lab.getByRole('combobox', { name: 'Release selection' });
          const evidence = lab.getByRole('combobox', { name: 'Evidence view' });
          const finding = lab.getByRole('status');
          await expect(finding).toContainText('0 supported, 4 unresolved, 0 contradicted');
          await evidence.selectOption('records');
          await expect(finding).toContainText('4 supported, 0 unresolved, 0 contradicted');
          await selection.selectOption('all');
          await expect(finding).toContainText('4 supported, 3 unresolved, 1 contradicted');
          await assertSelectedLabelFits(selection);
          await assertSelectedLabelFits(evidence);
          const ledger = region.getByRole('table');
          await expect(ledger.getByRole('row', { name: /^41 / })).toHaveText(/Candidate decision: Accepted/);
          await expect(ledger.getByRole('row', { name: /^42 / })).toHaveText(/r42.*r41.*Unresolved/);
          await expect(ledger.getByRole('row', { name: /^43 / })).toHaveText(/E-43.*Approved.*Supported/);
          await expect(ledger.getByRole('row', { name: /^44 / })).toHaveText(/expired.*Unresolved/);
          await expect(ledger.getByRole('row', { name: /^45 / })).toHaveText(/without review.*Contradicted/);
          await expect(ledger.getByRole('row', { name: /^47 / })).toHaveText(/Pending.*Unresolved/);
          await assertKeyboardTable(evidence, region);
          await selection.selectOption('elevated');
          await expect(finding).toContainText('2 supported, 2 unresolved, 0 contradicted');
          await assertSelectedLabelFits(selection);
          await reset.press('Enter');
          await expect(reset).toBeFocused();
          await expect(selection).toHaveValue('convenience');
          await expect(evidence).toHaveValue('index');
        }
        await expect(lab).not.toContainText(/\b(?:NaN|Infinity|undefined)\b/);
        await assertPageWidth(page, width);
      }
      await page.goto('/' + route + '/write-a-bounded-finding');
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await expect(page.getByText('A next step for Tarn', { exact: true })).toBeVisible();
      await assertPageWidth(page, width);
      expect(errors).toEqual([]);
    });
  }
}

for (const scheme of ['light', 'dark']) {
  test(`touch reader can reach and reset the ledger in ${scheme}`, async ({ browser, browserName, baseURL }) => {
    const device = devices[browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7'];
    const page = await browser.newPage({ ...device, baseURL, colorScheme: scheme, reducedMotion: 'reduce' });
    try {
      await page.goto('/' + route + '/evaluate-an-evidence-sample');
      await page.getByRole('navigation', { name: 'Lesson sections' }).getByRole('button', { name: 'Illustrations' }).tap();
      const lab = page.getByRole('region', { name: evidenceTitle });
      const evidence = lab.getByRole('combobox', { name: 'Evidence view' });
      const selection = lab.getByRole('combobox', { name: 'Release selection' });
      for (const control of [evidence, selection]) {
        expect((await control.boundingBox()).height).toBeGreaterThanOrEqual(44);
      }
      const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
      expect((await reset.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await evidence.selectOption('records');
      await selection.selectOption('all');
      await expect(lab.getByRole('status')).toContainText('4 supported, 3 unresolved, 1 contradicted');
      await reset.tap();
      await expect(evidence).toHaveValue('index');
      await expect(selection).toHaveValue('convenience');
      await assertPageWidth(page, device.viewport.width);
    } finally {
      await page.close();
    }
  });
}

for (const width of [320, 1280]) {
  test(`course navigation, figures, reference and review work at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme: width === 320 ? 'dark' : 'light', reducedMotion: 'reduce' });
    const main = page.getByRole('main');
    await page.goto('/#domain/systems-lifecycle');
    await main.getByRole('link', { name: course.title, exact: true }).click();
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(course.title);
    await main.getByRole('link', { name: 'Start course' }).click();
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Follow a change from request to release');

    for (const { lessons } of course.curriculum.flatMap(group => group.units)) {
      const [intro, practice] = lessons;
      await page.goto('/' + route + '/' + practice.id);
      // A lesson change moves focus to the lesson one frame later, which can take the key press from the link.
      await expect(async () => {
        await (await openCourseUnits(page)).getByRole('link', { name: intro.title, exact: true }).press('Enter', { timeout: 1000 });
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(intro.title, { timeout: 1000 });
      }).toPass({ timeout: 10000 });
      await main.getByRole('link', { name: /Next lesson/ }).press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(practice.title);
    }

    await page.goto('/' + route + '/read-cmmi-claims');
    const term = main.getByRole('button', { name: 'Practice Area', exact: true }).first();
    await term.press('Enter');
    await expect(page.getByRole('tooltip')).toContainText('grouping of practices');
    await page.keyboard.press('Escape');
    await main.getByRole('link', { name: 'Take unit assessment' }).click();
    const architecture = course.curriculum[0].units[0].assessment;
    const unitForm = main.locator('.assessment-form');
    for (const [index, question] of architecture.questions.entries()) {
      await unitForm.locator('fieldset').nth(index).getByRole('radio').nth(question.correct).check();
    }
    await unitForm.getByRole('button', { name: 'Check answers' }).press('Enter');
    await expect(unitForm.getByRole('status')).toHaveText('3 of 3 correct. Unit assessment passed.');
    await expect(unitForm.getByRole('status')).toBeFocused();
    await main.getByRole('link', { name: 'Move to next unit' }).press('Enter');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Fit the process to the work');

    for (const [id, title, caption] of [
      ['map-the-process', 'A request moves through decisions', /makes candidate r21\. If the review accepts it/],
      ['trace-a-release-baseline', 'Verify the revision across the release records', /package digest/],
      ['run-an-improvement-cycle', 'A pilot ends with a decision about the next cycle', /rework limit/],
    ]) {
      await page.goto('/' + route + '/' + id);
      const figure = main.getByRole('img', { name: title });
      await expect(figure).toHaveAccessibleDescription(caption);
      const expand = main.locator('.static-illustration').filter({ has: page.getByRole('img', { name: title }) }).getByRole('button', { name: 'Expand diagram' });
      await expand.press('Enter');
      const dialog = page.getByRole('dialog', { name: title });
      await expect(dialog.getByRole('img')).toHaveAccessibleDescription(caption);
      await dialog.getByRole('button', { name: 'Close expanded diagram' }).press('Enter');
      await expect(expand).toBeFocused();
    }

    await page.goto('/' + route + '/compare-process-performance');
    const formula = main.locator('button.equation-display');
    await formula.press('Enter');
    await expect(page.getByRole('tooltip')).toContainText('Dimensionless on-time fraction under the baseline work mix');
    await page.keyboard.press('Escape');

    await page.goto('/' + route + '/write-a-bounded-finding');
    const practice = main.locator('.practice-question').first();
    await practice.getByRole('button', { name: 'Reveal answer' }).press('Enter');
    await expect(practice.getByRole('button', { name: 'Hide answer' })).toHaveAttribute('aria-expanded', 'true');
    await main.getByRole('button', { name: 'Mark complete' }).click();
    await page.reload();
    await expect(main.getByRole('button', { name: 'Completed' })).toBeVisible();
    await main.getByRole('link', { name: 'Open the course capstone' }).click();
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(course.capstone.title);
    await expect(main.getByRole('link', { name: 'Tarn turnaround experiment' })).toHaveAttribute('href', route + '/compare-process-performance');
    await expect(main.getByRole('link', { name: 'release evidence ledger' })).toHaveAttribute('href', route + '/evaluate-an-evidence-sample');
    await expect(main.getByRole('link', { name: 'process map' })).toHaveAttribute('href', route + '/map-the-process');
    await expect(main.getByRole('link', { name: 'tailoring example' })).toHaveAttribute('href', route + '/tailor-a-project-process');

    const form = main.locator('.assessment-form');
    for (const [index, question] of course.capstone.questions.entries()) {
      await form.locator('fieldset').nth(index).getByRole('radio').nth(question.correct).check();
    }
    await form.getByRole('button', { name: 'Check answers' }).press('Enter');
    await expect(form.getByRole('status')).toHaveText('2 of 2 correct.');
    await expect(form.getByRole('status')).toBeFocused();

    await page.goto('/' + route + '/reference');
    await expect(main.getByRole('link', { name: 'Evaluate an evidence sample' }).first()).toHaveAttribute('href', route + '/evaluate-an-evidence-sample');
    await page.goto('/' + route + '/sources');
    await main.getByText('Source inventory', { exact: true }).press('Enter');
    await expect(main.getByRole('link', { name: 'Levels', exact: true })).toHaveAttribute('href', 'https://cmmiinstitute.com/learning/appraisals/levels');
    await main.getByText('Curriculum coverage', { exact: true }).press('Enter');
    await expect(main.getByRole('table')).toBeVisible();
    await assertPageWidth(page, width);
  });
}

test('a later edit needs its own review and check', async ({ page }) => {
  await page.goto('/' + route + '/trace-a-release-baseline');
  const lab = page.getByRole('region', { name: 'Tarn release match' });
  await expect(lab.getByText('Nobody has reviewed or checked r44.')).toBeVisible();
  await lab.getByRole('radiogroup', { name: 'Package holds' }).getByRole('radio', { name: 'r43' }).click();
  await expect(lab.getByText('This package may go out.')).toBeVisible();
  await lab.getByRole('radiogroup', { name: 'Check ran on' }).getByRole('radio', { name: 'r42' }).click();
  await expect(lab.getByText('A pass on r42 says nothing about r43.')).toBeVisible();
});

test('the chart notices a jump sooner than a drift of the same size', async ({ page }) => {
  await page.goto('/' + route + '/run-an-improvement-cycle');
  const lab = page.getByRole('region', { name: 'Tarn waiting time chart' });
  await expect(lab.getByText('The chart first shows it in week 22')).toBeVisible();
  await lab.getByRole('radio', { name: 'Sudden jump' }).click();
  await expect(lab.getByText('The chart first shows it in week 15')).toBeVisible();
  await lab.getByRole('slider', { name: 'Extra waiting from week 13' }).fill('5');
  await expect(lab.getByText('when a point (29.0 h) leaves the usual range')).toBeVisible();
  await expect(lab.getByText('13.02 to 28.98 h')).toBeVisible();
  await lab.getByRole('radio', { name: 'Slow drift' }).click();
  await lab.getByRole('slider', { name: 'Extra waiting by week 24' }).press('Home');
  await expect(lab.getByText(/neither rule notices it/)).toBeVisible();
  await lab.getByRole('radio', { name: 'Nothing' }).click();
  await expect(lab.getByRole('slider')).toHaveCount(0);
});
