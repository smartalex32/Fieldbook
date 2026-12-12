import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { reloadLabAfterFailure } from './fixtures/lab-acceptance.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

const id = 'knowledge-graphs-semantic-engineering';
const course = catalog.coursesById.get(id);
const route = lesson => '/#course/' + id + '/' + lesson;
const region = (page, lab) => page.getByRole('region', { name: course.labs[lab].title, exact: true });
const metric = (lab, label) => lab.locator('dt').filter({ hasText: label }).locator('..').locator('dd');
const enlargeText = async page => {
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await expect(page.locator('html')).toHaveCSS('font-size', '32px');
};

async function checkFigureGeometry(image) {
  await expect(image).toBeVisible();
  await image.evaluate(() => document.fonts.ready.then(() => undefined));
  const collisions = await image.evaluate(svg => {
    const { width, height } = svg.viewBox.baseVal;
    const nodes = [...svg.querySelectorAll('.kg-node rect')];
    const labels = [...svg.querySelectorAll('text')];
    const overlaps = (a, b) =>
      a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    const contains = (a, b) =>
      a.x <= b.x && a.y <= b.y && a.x + a.width >= b.x + b.width && a.y + a.height >= b.y + b.height;
    const bounds = { x: 0, y: 0, width, height };
    const issues = [];
    for (const [index, node] of nodes.entries()) {
      if (nodes.slice(index + 1).some(other => overlaps(node.getBBox(), other.getBBox()))) {
        issues.push('Overlapping node: ' + node.parentElement.textContent);
      }
    }
    for (const [index, label] of labels.entries()) {
      const box = label.getBBox();
      const node = label.parentElement.querySelector('rect');
      const hit = nodes.some(other => other !== node && overlaps(other.getBBox(), box));
      const labelHit = labels.slice(index + 1).some(other => overlaps(box, other.getBBox()));
      if (!contains(bounds, box) || (node && !contains(node.getBBox(), box)) || hit || labelHit) {
        issues.push('Label outside its space: ' + label.textContent);
      }
    }
    return issues;
  });
  expect(collisions).toEqual([]);
}

test.describe('Knowledge Graphs', () => {
  test.describe.configure({ mode: 'parallel' });
  test.skip(!course, 'The integration registry runs course acceptance after registration.');
  checkCourseExperience(id, { checkConsole: true });


  test('direct links and ordered navigation prepare every unit', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const main = page.getByRole('main');
    for (const { units } of course.curriculum) {
      for (const { lessons } of units) {
        const first = lessons[0];
        const practice = lessons.find(lesson => !lesson.intro);
        await page.goto(route(first.id));
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(first.title);
        for (const lesson of lessons.slice(1, lessons.indexOf(practice) + 1)) {
          await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
          await expect(main.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
        }
        await page.goto(route(practice.id));
        await expect((await openCourseUnits(page)).getByRole('link', { name: first.title, exact: true }))
          .toHaveAttribute('href', route(first.id).slice(1));
      }
    }
  });

  test('subclass closure and shape reports remain independent through reset', async ({ page }) => {
    await page.goto(route('compare-three-views'));
    const lab = region(page, 'construct-and-check');
    const view = lab.getByRole('combobox', { name: 'Graph view' });
    const edge = lab.getByRole('checkbox', { name: 'Add pump subclass' });
    const serial = lab.getByRole('checkbox', { name: 'Add serial literal' });
    await expect(metric(lab, 'Component rows in this view')).toHaveText('0');
    await expect(metric(lab, 'Serial violations')).toHaveText('1');
    await view.selectOption('closure');
    await expect(metric(lab, 'Component rows in this view')).toHaveText('1');
    await expect(lab.getByRole('row', { name: 'Pump17 rdf:type Component Derived' })).toBeVisible();
    await edge.press('Space');
    await expect(metric(lab, 'Component rows in this view')).toHaveText('0');
    await expect(lab.getByRole('row', { name: 'Pump17 rdf:type Pump Derived' })).toBeVisible();
    await expect(metric(lab, 'Serial violations')).toHaveText('1');
    await serial.press('Space');
    await expect(lab.getByRole('status')).toContainText('conforms');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(view).toHaveValue('asserted');
    await expect(serial).not.toBeChecked();
    await lab.getByRole('combobox', { name: 'Graph preset' }).selectOption('completed');
    await expect(serial).toBeChecked();
    await expect(metric(lab, 'Serial violations')).toHaveText('0');
    const inspect = lab.getByRole('combobox', { name: 'Inspect entity' });
    await inspect.selectOption('Component');
    await expect(lab.getByText('Component occurs in 1 triple in this view.', { exact: false })).toBeVisible();
  });

  test('revision paths, cycles and source identity retain exact rows', async ({ page }) => {
    await page.goto(route('provenance-time'));
    const lab = region(page, 'query-a-revision');
    await expect(metric(lab, 'Matching paths')).toHaveText('2');
    await expect(metric(lab, 'Distinct reports')).toHaveText('1');
    const depth = lab.getByRole('combobox', { name: 'Maximum path length' });
    await depth.selectOption('1');
    await expect(lab.getByRole('status').filter({ hasText: 'the report pattern needs two hops and was skipped' })).toBeVisible();
    await lab.getByText('Fixed query example', { exact: true }).press('Enter');
    await expect(lab.locator('pre[aria-label="Query"]')).toHaveCount(0);
    await expect(lab.getByText('Running that two-edge pattern', { exact: false })).toBeVisible();
    await lab.getByText('Runnable projection', { exact: true }).press('Enter');
    const projection = lab.locator('pre[aria-label="Projection"]');
    await expect(projection).toContainText('st:T1 st:hasReport st:D1');
    await expect(projection).not.toContainText('st:D2');
    await depth.selectOption('3');
    await lab.getByRole('checkbox', { name: 'Include reference link back to requirement' }).press('Space');
    await expect(metric(lab, 'Traversed paths')).toHaveText('6');
    await lab.getByRole('slider', { name: 'Valid day' }).press('ArrowRight');
    await expect(metric(lab, 'Distinct reports')).toHaveText('2');
    await expect(lab.getByRole('row', { name: 'D2 T1 Report ledger v2 [3, 5) 4' })).toBeVisible();
    await lab.getByRole('combobox', { name: 'Query language' }).selectOption('cypher');
    await expect(lab.locator('pre[aria-label="Query"]')).toContainText('CYPHER 5');
    await expect(projection).toContainText('(T1)-[:HAS_REPORT {source: "Report ledger v2"');
    await expect(projection).toContainText('SEE_ALSO');

    await page.goto(route('entity-resolution'));
    const evidence = lab.getByRole('combobox', { name: 'Inventory evidence' });
    const decision = lab.getByRole('combobox', { name: 'Identity decision' });
    await expect(decision).toBeDisabled();
    await evidence.selectOption('conflicting');
    await expect(decision).toBeDisabled();
    await evidence.selectOption('same');
    await decision.selectOption('confirm');
    await expect(lab.getByRole('row', { name: 'Pump17 REG-A, REG-B North pump' })).toBeVisible();
    await expect(lab.getByText('REG-A = NS-044, REG-B = NS-044', { exact: false })).toBeVisible();
    await lab.getByText('Fixed query example', { exact: true }).press('Enter');
    await expect(lab.getByText('The raw query always returns', { exact: false })).toBeVisible();
    await lab.getByText('Runnable projection', { exact: true }).press('Enter');
    await expect(projection).toContainText('st:REG-B st:submittedLabel "North pump" ; st:candidateAsset st:Pump22');
    await evidence.selectOption('missing');
    await expect(decision).toHaveValue('separate');
    await expect(lab.getByRole('row', { name: 'Pump22 REG-B North pump' })).toBeVisible();
  });

  test('the capstone leads to reproducible dated sources and the fixed judged pool', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(route('assessment/station-evidence-review'));
    const main = page.getByRole('main');
    await expect(main.getByText('6 May 2026', { exact: true })).toBeVisible();
    await expect(main.getByText('cutoff two', { exact: true })).toBeVisible();
    await main.getByRole('link', { name: 'course Sources' }).press('Enter');
    const packet = main.locator('details').filter({ has: page.locator('summary', { hasText: 'Capstone evidence packet' }) });
    await packet.locator('summary').click();
    await expect(packet).toHaveJSProperty('open', true);
    await expect(packet.getByRole('row').filter({ hasText: 'Report17-v1#flow' }).filter({ hasText: '0.41 L/s' })).toBeVisible();
    await expect(packet.getByText('INS-17-v1#serial', { exact: false })).toBeVisible();
    await expect(packet.getByRole('row').filter({ hasText: 'REG-B-CHECK' })).toContainText('P-022');
    await expect(packet.getByRole('row').filter({ hasText: 'Corrected measurement' })).toContainText('10 May 2026');
    await expect(packet.getByRole('row', { name: /B Report17#flow Test17 on Pump17/ })).toContainText('Relevant');
    await expect(packet.getByRole('row', { name: /C RequirementsV0#limit/ })).toContainText('Irrelevant');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('graph retrieval retrieves both passages but the draft still fails its audit', async ({ page }) => {
    await page.goto(route('retrieval-evaluation'));
    const lab = region(page, 'compare-ranked-evidence');
    const method = lab.getByRole('combobox', { name: 'Retrieval method' });
    await expect(metric(lab, 'Precision')).toHaveText('1/2 = 0.50');
    await expect(metric(lab, 'Reciprocal rank')).toHaveText('1/2 = 0.50');
    await method.selectOption('embedding');
    await expect(metric(lab, 'Reciprocal rank')).toHaveText('1/1 = 1.00');
    await method.selectOption('graph');
    await expect(metric(lab, 'Precision')).toHaveText('2/2 = 1.00');
    await expect(metric(lab, 'Recall')).toHaveText('2/2 = 1.00');
    await expect(lab.getByText('It records 0.43 L/s, so the claim is unsupported.', { exact: false })).toBeVisible();
    await lab.getByRole('combobox', { name: 'Question' }).selectOption('unrecorded');
    await expect(lab.getByRole('status').filter({ hasText: 'Abstain' })).toBeVisible();
    await expect(metric(lab, 'Precision')).toHaveText('Unavailable');
    await expect(lab.getByRole('table')).toHaveCount(0);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(method).toHaveValue('lexical');
  });

  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test(`all lab controls and exact tables at 200% text at ${width}px in ${colorScheme}`, async ({ page, browserName }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        for (const lesson of course.lessons.filter(entry => entry.lab)) {
          await page.goto(route(lesson.id));
          await enlargeText(page);
          const lab = region(page, lesson.lab);
          const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
          const firstControl = lab.locator('.experiment-body :is(input, select):visible').first();
          await expect(firstControl).toBeEnabled();
          await reset.focus();
          const tabKey = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
          for (let step = 0; step < 12; step += 1) {
            await page.keyboard.press(tabKey);
            if (await firstControl.evaluate(control => control === document.activeElement)) break;
          }
          await expect(firstControl).toBeFocused();
          for (const control of await lab.getByRole('checkbox').all()) {
            if (!await control.isEnabled()) continue;
            const initial = await control.isChecked();
            await expect(control).toHaveAccessibleName(/\S/);
            await control.press('Space');
            await expect(control).toBeChecked({ checked: !initial });
            await reset.press('Enter');
            await expect(control).toBeChecked({ checked: initial });
          }
          for (const slider of await lab.getByRole('slider').all()) {
            const initial = await slider.inputValue();
            const [min, max] = await slider.evaluate(input => [input.min, input.max]);
            await slider.press('Home');
            await expect(slider).toHaveValue(min);
            await slider.press('End');
            await expect(slider).toHaveValue(max);
            await reset.press('Enter');
            await expect(slider).toHaveValue(initial);
          }
          for (const tableRegion of await lab.getByRole('region').all()) {
            if (!await tableRegion.getByRole('table').count()) continue;
            if (!await tableRegion.evaluate(table => table.scrollWidth > table.clientWidth)) continue;
            await tableRegion.press('End');
            await expect.poll(() => tableRegion.evaluate(table => table.scrollLeft)).toBeGreaterThan(0);
            await tableRegion.press('Home');
            await expect.poll(() => tableRegion.evaluate(table => table.scrollLeft)).toBe(0);
          }
          if (lesson.id === 'rdf-triples' && width === 320) {
            const field = lab.getByRole('rowheader').first();
            await field.evaluate(cell => { cell.textContent = '長い観測識別子' + 'StationRecord'.repeat(20); });
            const tableRegion = lab.getByRole('region', { name: 'Triple ledger' });
            await tableRegion.press('End');
            await expect.poll(() => tableRegion.evaluate(table => table.scrollLeft)).toBeGreaterThan(0);
          }
          await expect(lab).not.toContainText(/\b(?:NaN|Infinity|undefined)\b/);
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
        expect(errors).toEqual([]);
      });

      test(`figures, equations and Sources at 200% text at ${width}px in ${colorScheme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        const main = page.getByRole('main');
        for (const lesson of course.lessons.filter(entry => entry.illustration)) {
          await page.goto(route(lesson.id));
          await enlargeText(page);
          const figure = main.locator('.kg-graph-content');
          const image = figure.getByRole('img');
          await checkFigureGeometry(image);
          if (width === 320) {
            const text = figure.getByRole('list');
            await expect(text.getByRole('listitem').first()).toBeVisible();
            await expect(text).toHaveCSS('font-size', '28px');
          } else {
            await expect(figure.getByRole('table')).toBeVisible();
            const fontSize = await image.evaluate(svg => {
              const text = svg.querySelector('text');
              return parseFloat(getComputedStyle(text).fontSize) * text.getScreenCTM().a;
            });
            expect(fontSize).toBeGreaterThanOrEqual(13);
            if (lesson.id === 'station-evidence') {
              const span = await figure.evaluate(element => {
                const card = element.closest('article');
                return card.getBoundingClientRect().width / card.parentElement.getBoundingClientRect().width;
              });
              expect(span).toBeGreaterThan(0.98);
            }
          }
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
        const equationLessons = course.lessons.filter(entry => entry.equationNotation);
        for (const lesson of [...equationLessons, { id: 'reference' }]) {
          await page.goto(route(lesson.id));
          await enlargeText(page);
          const equations = main.locator('.equation-trigger.equation-display');
          await expect(equations.first()).toBeVisible();
          for (const equation of await equations.all()) {
            await equation.press('Enter');
            const definitions = page.getByRole('tooltip');
            await expect(definitions.getByRole('term').first()).toBeVisible();
            await expect(definitions).not.toContainText('Definition unavailable.');
            await page.keyboard.press('Escape');
            await expect(equation).toBeFocused();
          }
        }
        await page.goto(route('sources'));
        await enlargeText(page);
        await main.getByText('Run the station examples', { exact: true }).press('Enter');
        await expect(main.getByRole('heading', { name: 'verify.py' })).toBeVisible();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      });
    }
  }

  for (const colorScheme of ['light', 'dark']) {
    test(`changes and resets labs by touch in ${colorScheme}`, async ({ browser, browserName, baseURL }) => {
      const phone = devices['iPhone SE'];
      const context = await browser.newContext({
        ...phone, baseURL, colorScheme, reducedMotion: 'reduce', isMobile: browserName !== 'firefox',
      });
      try {
        const page = await context.newPage();
        await page.goto(route('rdf-triples'));
        const construction = region(page, 'construct-and-check');
        const addType = construction.getByRole('checkbox', { name: 'Add pump type' });
        await expect(addType).toBeChecked();
        await addType.tap();
        await expect(addType).not.toBeChecked();
        await construction.getByRole('button', { name: 'Reset lab parameters' }).tap();
        await expect(addType).toBeChecked();

        await page.goto(route('retrieval-evaluation'));
        const retrieval = region(page, 'compare-ranked-evidence');
        const cutoff = retrieval.getByRole('slider', { name: 'Top k' });
        await cutoff.scrollIntoViewIfNeeded();
        const bounds = await cutoff.boundingBox();
        await cutoff.tap({ position: { x: bounds.width - 3, y: bounds.height / 2 } });
        await expect(cutoff).toHaveValue('3');
        await retrieval.getByRole('button', { name: 'Reset lab parameters' }).tap();
        await expect(cutoff).toHaveValue('2');
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(phone.viewport.width);
      } finally {
        await context.close();
      }
    });
  }

  test('a failed retrieval lab stays local and recovers with progress intact', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    const asset = /\/(?:assets\/RetrievalLab-[^/]+\.js|labs\/RetrievalLab\.jsx)(?:\?.*)?$/;
    await page.route(asset, request => request.abort());
    await page.goto(route('retrieval-evaluation'));
    const main = page.getByRole('main');
    const lab = region(page, 'compare-ranked-evidence');
    await expect(lab.getByRole('alert')).toHaveText('This lab could not load.');
    await main.getByRole('button', { name: 'Mark complete' }).press('Enter');
    await expect(main.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();
    await page.unroute(asset);
    await reloadLabAfterFailure(page, lab, asset);
    await expect(lab.getByRole('combobox', { name: 'Retrieval method' })).toBeEnabled();
    await expect(main.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();
  });
});
