import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { checkCourseExperience, expectLessonFigures } from './fixtures/course-experience.js';
import { labelProblems } from './fixtures/label-problems.js';
import { reloadLabAfterFailure } from './fixtures/lab-acceptance.js';
import { openCourseUnits } from './fixtures/course-navigation.js';
import { eachEquation } from './fixtures/each-equation.js';

const id = 'knowledge-graphs-semantic-engineering';
const course = catalog.coursesById.get(id);
const route = lesson => '/#course/' + id + '/' + lesson;
const region = (page, lab) => page.getByRole('region', { name: course.labs[lab].title, exact: true });
const metric = (lab, label) => lab.locator('dt').filter({ hasText: label }).locator('..').locator('dd');
const enlargeText = async page => {
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await expect(page.locator('html')).toHaveCSS('font-size', '32px');
};

/** Moves one control away from its opening value. */
async function change(control) {
  if (await control.getAttribute('type') === 'range') {
    await control.press(await control.evaluate(({ value, max }) => value === max) ? 'ArrowLeft' : 'ArrowRight');
  } else await control.click();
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

  test('one removed link changes the derived type and leaves the query and the check', async ({ page }) => {
    await page.goto(route('compare-three-views'));
    const lab = region(page, 'three-results');
    const results = lab.locator('dd');
    await expect(results).toHaveText(['0', 'yes', '1']);
    await lab.getByRole('checkbox', { name: 'Pump is a subclass of Component' }).press('Space');
    await expect(results).toHaveText(['0', 'no', '1']);
    await lab.getByRole('checkbox', { name: 'Pump17 has serial "P-017"' }).press('Space');
    await expect(results).toHaveText(['0', 'no', '0']);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(results).toHaveText(['0', 'yes', '1']);

    await page.goto(route('rdfs-inference'));
    const rule = region(page, 'construct-and-check');
    await expect(metric(rule, 'Search for Component finds')).toHaveText('0');
    await rule.getByRole('slider', { name: 'Passes of the rule' }).press('End');
    await expect(metric(rule, 'Search for Component finds')).toHaveText('1');
  });

  test('query steps drop the clogged run, and paths are counted apart from documents', async ({ page }) => {
    await page.goto(route('sparql-queries'));
    const query = region(page, 'match-line-by-line');
    const drawing = query.getByRole('img');
    await expect(drawing).toHaveAccessibleName('After step 2: Pump17 Test17; Pump17 Test17Clogged');
    await query.getByRole('slider', { name: 'Lines applied' }).press('End');
    await expect(drawing).toHaveAccessibleName('After step 5: Pump17 Test17 0.43 Report17');
    await query.getByRole('checkbox', { name: 'Require the same condition' }).press('Space');
    await expect(drawing).toHaveAccessibleName(/Test17Clogged/);

    await page.goto(route('cypher-queries'));
    const paths = region(page, 'follow-the-hops');
    await expect(paths.locator('dd')).toHaveText(['2', '1', '4']);
    await paths.getByRole('radio', { name: 'Distinct reports' }).click();
    await expect(paths.locator('dd')).toHaveText(['1', '1', '4']);
    await paths.getByText('Fixed query example', { exact: true }).press('Enter');
    await expect(paths.locator('pre[aria-label="Query"]')).toContainText('SELECT DISTINCT ?report');
    await paths.getByRole('checkbox', { name: 'D1 has a link back to R-17' }).press('Space');
    await paths.getByRole('slider', { name: 'Hops allowed' }).press('End');
    await expect(metric(paths, 'Paths followed in all')).toHaveText('6');
    await paths.getByRole('radio', { name: 'Cypher 5' }).click();
    await expect(paths.locator('pre[aria-label="Query"]')).toContainText('CYPHER 5');
    await paths.getByText('Runnable projection', { exact: true }).press('Enter');
    await expect(paths.locator('pre[aria-label="Projection"]')).toContainText('SEE_ALSO');
  });

  test('two dates and two keys give the answers and data that Sources describes', async ({ page }) => {
    await page.goto(route('provenance-time'));
    const ledger = region(page, 'two-dates');
    await expect(ledger.locator('dd')).toHaveText(['D1', 'D2']);
    await ledger.getByRole('slider', { name: 'Known by the end of day' }).press('End');
    await expect(ledger.locator('dd')).toHaveText(['D2', 'D2']);
    await ledger.getByText('Fixed query example', { exact: true }).press('Enter');
    await ledger.getByText('Runnable projection', { exact: true }).press('Enter');
    const projection = ledger.locator('pre[aria-label="Projection"]');
    await expect(projection).toContainText('st:T1 st:hasReport st:D2');
    await ledger.getByRole('slider', { name: 'Day asked about' }).press('ArrowLeft');
    await expect(projection).toContainText('st:T1 st:hasReport st:D1');
    await expect(projection).not.toContainText('st:T1 st:hasReport st:D2');

    await page.goto(route('entity-resolution'));
    const match = region(page, 'match-two-records');
    const decision = match.getByRole('radio', { name: 'Confirm same pump' });
    await expect(decision).toHaveCount(0);
    await match.getByRole('radio', { name: 'Different keys' }).click();
    await expect(decision).toHaveCount(0);
    await match.getByRole('radio', { name: 'Same key' }).click();
    await decision.click();
    await expect(match.locator('dd')).toHaveText(['2', '1', '0.90']);
    await match.getByText('Fixed query example', { exact: true }).press('Enter');
    await match.getByText('Runnable projection', { exact: true }).press('Enter');
    await expect(match.locator('pre[aria-label="Projection"]')).toContainText('st:ROW-2 st:submittedLabel "North pump" ; st:candidateAsset st:Pump42');
    await match.getByRole('radio', { name: 'Missing' }).click();
    await expect(match.locator('dd')).toHaveText(['2', '2', '0.90']);
  });

  test('the keyboard reaches a control that another control adds', async ({ page }) => {
    await page.goto(route('entity-resolution'));
    const lab = region(page, 'match-two-records');
    const evidence = lab.getByRole('radiogroup', { name: 'Inventory evidence' });
    await lab.getByRole('slider', { name: 'Lowest score accepted' }).focus();
    await page.keyboard.press('Tab');
    await expect(evidence.getByRole('radio', { name: 'Missing' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(evidence.getByRole('radio', { name: 'Same key' })).toBeFocused();
    await expect(evidence.getByRole('radio', { name: 'Same key' })).toBeChecked();
    await page.keyboard.press('Tab');
    const decision = lab.getByRole('radiogroup', { name: 'Identity decision' });
    await expect(decision.getByRole('radio', { name: 'Keep separate' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(metric(lab, 'Pumps in the graph')).toHaveText('1');
  });

  test('a shape without a matching record passes and says that nothing was tested', async ({ page }) => {
    await page.goto(route('shacl-validation'));
    const lab = region(page, 'check-the-serial');
    await expect(lab.locator('dd')).toHaveText(['1', '1']);
    await lab.getByRole('radio', { name: 'By class Pump' }).click();
    await expect(lab.locator('dd')).toHaveText(['1', '1']);
    await lab.getByRole('checkbox', { name: 'Subclass link is in the file' }).press('Space');
    await expect(lab.locator('dd')).toHaveText(['0', '0']);
    await expect(lab.getByText('conforms, but nothing was tested')).toBeVisible();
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

  test('a search with links finds both passages and the draft still fails its audit', async ({ page }) => {
    await page.goto(route('retrieval-evaluation'));
    const lab = region(page, 'compare-ranked-evidence');
    const claims = lab.getByRole('list', { name: 'Claims in the draft' }).getByRole('listitem');
    await expect(lab.locator('dd')).toHaveText(['0.50', '0.50', '0.50']);
    await expect(claims.nth(1)).toContainText('cannot be checked here');
    await lab.getByRole('radio', { name: 'By meaning' }).click();
    await expect(lab.locator('dd')).toHaveText(['0.50', '0.50', '1.00']);
    await lab.getByRole('radio', { name: 'With links' }).click();
    await expect(lab.locator('dd')).toHaveText(['1.00', '1.00', '1.00']);
    await expect(claims.nth(1)).toContainText('not supported');
    await lab.getByRole('radio', { name: '0.43 L/s' }).click();
    await expect(claims.nth(1)).toHaveText(/0\.43 L\/s \[B\]\.supported/);
    await lab.getByRole('radio', { name: 'About R-99' }).click();
    await expect(lab.locator('dd')).toHaveText(['undefined', 'undefined', 'undefined']);
    await expect(claims).toHaveCount(0);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(lab.getByRole('radio', { name: 'By words' })).toBeChecked();
  });

  for (const { id: lessonId, lab: labId } of course.lessons.filter(({ lab }) => lab)) {
    test('every control redraws the lab in ' + lessonId, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(route(lessonId));
      const lab = region(page, labId);
      const plots = lab.locator('.lab-stage-plot svg');
      // A reset mounts the lab again, which gives generated ids new names.
      const markup = () => lab.locator('.lab-stage-plot, .kg-claims').evaluateAll(stages => stages.map(stage => stage.innerHTML).join('').replace(/_r_\w+?_/g, ''));
      const controls = lab.locator('input[type=range]:visible, input[type=checkbox]:visible, [role=radio][aria-checked=false]:visible');
      await expect(plots.first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const opening = await markup();
      const count = await controls.count();
      expect(count).toBeGreaterThan(0);
      for (let index = 0; index < count; index++) {
        await change(controls.nth(index));
        await expect.poll(markup, { message: 'control ' + index }).not.toBe(opening);
        await expect.poll(() => plots.evaluateAll(labelProblems), { message: 'labels after control ' + index }).toEqual([]);
        await expect(lab).not.toContainText(/\b(?:NaN|Infinity)\b/);
        await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
        await expect.poll(markup).toBe(opening);
      }
    });
  }

  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test(`labs stay within the page at 200% text at ${width}px in ${colorScheme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        for (const lesson of course.lessons.filter(entry => entry.lab)) {
          await page.goto(route(lesson.id));
          await enlargeText(page);
          const lab = region(page, lesson.lab);
          await expect(lab.locator('.lab-stage-plot svg').first()).toBeVisible();
          for (const slider of await lab.getByRole('slider').all()) {
            const [min, max] = await slider.evaluate(input => [input.min, input.max]);
            await slider.press('Home');
            await expect(slider).toHaveValue(min);
            await slider.press('End');
            await expect(slider).toHaveValue(max);
          }
          await expect(lab).not.toContainText(/\b(?:NaN|Infinity|undefined)\b/);
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: lesson.id }).toBe(width);
        }
        expect(errors).toEqual([]);
      });

      test(`figures, equations and Sources at 200% text at ${width}px in ${colorScheme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        const main = page.getByRole('main');
        for (const lesson of course.lessons) {
          await page.goto(route(lesson.id));
          await enlargeText(page);
          await expectLessonFigures(page, lesson);
          await page.evaluate(() => document.fonts.ready);
          await expect.poll(() => main.locator('.static-illustration svg[role="img"]').evaluateAll(labelProblems), { message: lesson.id }).toEqual([]);
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
        const equationLessons = course.lessons.filter(entry => entry.equationNotation);
        for (const lesson of [...equationLessons, { id: 'reference' }]) {
          await page.goto(route(lesson.id));
          await enlargeText(page);
          const equations = main.locator('.equation-trigger.equation-display');
          await expect(equations.first()).toBeVisible();
          for await (const equation of eachEquation(page, equations)) {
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
        const file = region(page, 'file-to-graph');
        const toggle = file.getByRole('checkbox').first();
        const initial = await toggle.isChecked();
        await toggle.tap();
        await expect(toggle).toBeChecked({ checked: !initial });
        await file.getByRole('button', { name: 'Reset lab parameters' }).tap();
        await expect(toggle).toBeChecked({ checked: initial });

        await page.goto(route('retrieval-evaluation'));
        const retrieval = region(page, 'compare-ranked-evidence');
        const cutoff = retrieval.getByRole('slider', { name: 'Passages returned' });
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
    await expect(lab.getByRole('radio', { name: 'By words' })).toBeEnabled();
    await expect(main.getByRole('button', { name: 'Completed', exact: true })).toBeVisible();
  });
});
