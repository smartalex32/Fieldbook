import { devices, expect, test } from '@playwright/test';
import { courses } from '../src/courses.js';
import { labelProblems } from './fixtures/label-problems.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance, reloadLabAfterFailure } from './fixtures/lab-acceptance.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

const id = 'satellite-navigation-precision-timing';
const course = courses.find(entry => entry.id === id);
const route = lesson => '/#course/' + id + '/' + lesson;
const labNames = {
  range: 'Compare travel time and receiver clock',
  geometry: 'Fit position and receiver clock',
  corrections: 'Inspect a signed correction budget',
  timing: 'Compare a clock holdover bound',
};

test.describe('Satellite Navigation & Precision Timing', () => {
  test.describe.configure({ mode: 'parallel' });
  test.skip(!course, 'Course acceptance runs with the integration registry entry.');
  checkCourseExperience(id, { checkConsole: true });
  checkLabAcceptance(id);

  test('unit introductions and earlier bridge lessons remain reachable from practice', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const main = page.getByRole('main');
    for (const { units } of course.curriculum) {
      for (const { lessons } of units) {
        const [opening, practice] = lessons;
        await page.goto(route(opening.id));
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(opening.title);
        await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(practice.title);
        await page.goto(route(practice.id));
        const units = await openCourseUnits(page);
        await units.getByRole('link', { name: opening.title, exact: true }).press('Enter');
        await expect(page).toHaveURL(route(opening.id));
      }
    }
    await page.goto(route('least-squares-fix'));
    const navigation = await openCourseUnits(page);
    const range = course.lessonsById.get('range-rows');
    await page.getByRole('searchbox', { name: 'Search curriculum' }).fill(range.title);
    await navigation.getByRole('link', { name: range.title, exact: true }).press('Enter');
    await expect(page).toHaveURL(route(range.id));
    await page.goto(route('synchronize-stations'));
    const uncertainty = course.lessonsById.get('uncertainty-budget');
    await openCourseUnits(page);
    await page.getByRole('searchbox', { name: 'Search curriculum' }).fill(uncertainty.title);
    await navigation.getByRole('link', { name: uncertainty.title, exact: true }).press('Enter');
    await expect(page).toHaveURL(route(uncertainty.id));
  });

  test('the RTK and PPP comparison fits on desktop and scrolls locally on a phone', async ({ page }) => {
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route('rtk-and-ppp'));
      const box = page.getByRole('group', { name: 'Scrollable lesson table' });
      await expect(box.getByText('Seconds to minutes')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const overflow = await box.evaluate(el => el.scrollWidth - el.clientWidth);
      if (width === 1280) {
        expect(overflow).toBe(0);
      } else {
        expect(overflow).toBeGreaterThan(0);
        await box.evaluate(el => { el.scrollLeft = el.scrollWidth; });
        await expect.poll(() => box.evaluate(el => el.scrollLeft)).toBe(overflow);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
    }
  });

  test('the worked fit, optional geometry calculation and broadcast metadata are readable', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto(route('frames-and-epochs'));
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    const main = page.getByRole('main');
    const table = main.getByRole('table');
    await expect(table.getByRole('row', { name: /GPS.*WGS 84.*GPS Time/ })).toBeVisible();
    await expect(table.getByRole('row', { name: /Galileo.*GTRF.*GST/ })).toBeVisible();
    await expect(table.getByRole('row', { name: /GLONASS.*PZ-90.11.*UTC\(SU\)/ })).toBeVisible();
    await expect(table.getByRole('row', { name: /BeiDou.*BDCS.*BDT/ })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    await page.goto(route('least-squares-fix'));
    await expect(main.getByText(/42.4074 m, so observed minus fitted is \+2.0 m/)).toBeVisible();
    await page.goto(route('geometry-and-dop'));
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await expect(main.getByText(/squared-slope sum, 2 × cos² 30° = 1.5/)).toBeVisible();
    const details = main.locator('article').filter({
      has: page.getByRole('heading', { name: 'Find the Up and clock multipliers together' }),
    }).locator('details');
    await expect(details.getByText(/The inverse has rows/)).toBeHidden();
    await details.locator('summary').press('Enter');
    await expect(details.getByText(/The inverse has rows/)).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test('capstone evidence stays neutral until review, ' + width + 'px ' + colorScheme, async ({ page }) => {
        await page.setViewportSize({ width, height: 820 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await page.goto(route('assessment/river-station-capstone'));
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        const main = page.getByRole('main');
        const project = main.locator('section').filter({ has: page.getByRole('heading', { name: 'Evidence to include' }) });
        await expect(project.getByText(/documented horizontal uncertainty bound/)).toBeVisible();
        await expect(project).not.toContainText(/1\.0 m|102 ns|one missed|keep the location provisional|precise orbit and clock products/i);
        await expect(main.locator('.assessment-feedback')).toHaveCount(0);
        const submit = main.getByRole('button', { name: 'Check answers' });
        await expect(submit).toBeDisabled();
        for (const name of [
          '1.0 m', 'Keep it provisional and investigate the repeat’s consistency warning.', '102 ns',
          '125 ns', 'Compare recorded event times with an approved independent clock.',
          'Compatible precise orbit and clock products covering the session',
        ]) {
          const choice = main.getByRole('radio', { name, exact: true });
          if (width === 320) await choice.press('Space');
          else await choice.check();
          await expect(choice).toBeChecked();
        }
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        await submit.press('Enter');
        await expect(main.getByRole('status').filter({ hasText: '6 of 6 correct.' })).toBeFocused();
        await expect(main.locator('.assessment-feedback')).toHaveCount(6);
        await page.reload();
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        await expect(main.getByText('Latest result: 6 of 6 correct.')).toBeVisible();

        await project.getByRole('link', { name: 'final lesson' }).press('Enter');
        await expect(page).toHaveURL(route('station-acceptance'));
        const memo = main.locator('.practice-question').filter({ hasText: 'Worked capstone memo' });
        const reveal = memo.getByRole('button', { name: 'Reveal answer' });
        await expect(reveal).toHaveAttribute('aria-expanded', 'false');
        await expect(memo.getByText('Survey. Keep the location provisional.')).toBeHidden();
        await reveal.press('Enter');
        await expect(memo.getByText('Survey. Keep the location provisional.')).toBeVisible();
        await expect(memo.getByText(/inside the tested 120 s interval/)).toContainText('102 ns');
        await expect(memo.getByText(/repeat passes the screen/)).toContainText('at most 1.5 m');
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      });

      test('diagram marks and controls fit at 200% text, ' + width + 'px ' + colorScheme, async ({ page }) => {
        await page.setViewportSize({ width, height: 820 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        for (const lesson of course.lessons.filter(entry => entry.illustration)) {
          await page.goto(route(lesson.id));
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          const figures = page.locator('.static-illustration > svg');
          await expect(figures).toHaveCount(1 + Object.keys(lesson.conceptFigures ?? {}).length);
          // Paired sky plots scale and translate their labels into the outer view.
          await page.evaluate(() => document.fonts.ready);
          await expect.poll(() => figures.evaluateAll(labelProblems), lesson.id).toEqual([]);
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
      });
    }
  }

  test('clock signs and geometry states agree with the synthetic witnesses', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 850 });
    await page.goto(route('pseudorange-and-clock'));
    const range = page.getByRole('region', { name: labNames.range });
    await expect(range.locator('dl').getByText('+29.9792 m', { exact: true })).toBeVisible();
    const clock = range.getByRole('slider', { name: 'Receiver clock offset' });
    await clock.fill('-100');
    await expect(range.locator('dl').getByText('-29.9792 m', { exact: true })).toBeVisible();
    await range.locator('summary').filter({ hasText: 'Inspect exact values' }).press('Enter');
    await expect(range.getByRole('row', { name: 'Clock contribution -29.9792458 m' })).toBeVisible();

    await page.goto(route('residuals-and-integrity'));
    const geometry = page.getByRole('region', { name: labNames.geometry });
    await expect(geometry.locator('dl').getByText('2.51661')).toBeVisible();
    await geometry.getByRole('slider', { name: 'North measurement mismatch' }).fill('8');
    await expect(geometry.locator('p[role="status"]')).toContainText('Residual warning');
    await expect(geometry.locator('dl').getByText('2.000 m', { exact: true })).toBeVisible();
    const sky = geometry.getByRole('img', { name: /satellite directions/i });
    await expect(sky.locator('.station-observation')).toHaveCount(4);
    await expect(sky.locator('.station-model-point')).toHaveCount(1);
    await geometry.locator('summary').filter({ hasText: 'Inspect exact satellite values' }).press('Enter');
    await expect(geometry.getByRole('rowheader', { name: 'N', exact: true }).locator('..'))
      .toContainText('+2.000000');
    await geometry.getByRole('slider', { name: 'North measurement mismatch' }).fill('6');
    await geometry.getByRole('slider', { name: 'Satellite H elevation' }).fill('35');
    await expect(geometry.locator('p[role="status"]')).toContainText('59.1 m from the known position');
    await geometry.getByRole('slider', { name: 'Satellite H elevation' }).fill('90');
    await geometry.getByRole('slider', { name: 'North measurement mismatch' }).fill('8');
    await geometry.getByRole('combobox', { name: 'Observation count' }).selectOption('minimum');
    await expect(geometry.locator('dl').getByText('No check possible')).toBeVisible();
    await expect(geometry.locator('dl').getByText('10.3 m', {exact:true})).toBeVisible();
    await expect(geometry.locator('p[role="status"]')).toContainText('no extra observation');
    await geometry.getByRole('slider', { name: 'Satellite H elevation' }).press('Home');
    await expect(geometry.locator('p[role="status"]')).toContainText('Height and clock cannot be separated');
    await expect(geometry.locator('dl').getByText('3 of 4')).toBeVisible();
    await expect(geometry.getByText('Position DOP')).toHaveCount(0);
    await expect(geometry.getByRole('columnheader', { name: 'Residual (m)' })).toHaveCount(0);
    const north = sky.locator('circle.station-observation').first();
    const satelliteH = sky.locator('.station-model-point');
    await expect(north).toHaveAttribute('cy', '66');
    await expect(satelliteH).toHaveAttribute('d', 'M130 56l10 10-10 10-10-10Z');
    await expect(satelliteH).toHaveCSS('fill', 'none');
    await expect(geometry.getByRole('rowheader', { name: 'H', exact: true }).locator('..')).toContainText('30°');
  });

  test('correction and holdover keep unavailable evidence and the inclusive boundary distinct', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 820 });
    await page.goto(route('shared-errors-and-augmentation'));
    const correction = page.getByRole('region', { name: labNames.corrections });
    const estimate = correction.getByRole('slider', { name: 'Estimated common contribution' });
    const feedback = correction.locator('p[role="status"]');
    for (const [value, tone, words] of [[6,'success','Only the local'],[8,'primary','by chance'],[0,'primary','leaves +8 m'],[-6,'danger','worse than the raw'],[12,'signal','Overshoot']]) {
      await estimate.fill(String(value));
      await expect(feedback).toHaveAttribute('data-tone',tone);
      await expect(feedback).toContainText(words);
      await expect(correction.locator('.lab-stage-badge').filter({hasText:/^APPLIED$/})).toHaveAttribute('data-tone',tone);
    }
    await expect(correction.locator('dl').getByText('-4 m', { exact: true })).toBeVisible();
    await correction.getByRole('combobox', { name: 'Reference evidence' }).selectOption('missing');
    await expect(correction.locator('p[role="status"]')).toContainText('Correction unavailable');
    await expect(correction.locator('dl').getByText('Unavailable', { exact: true })).toHaveCount(2);
    await expect(correction.locator('dl').getByText('+8 m', { exact: true })).toBeVisible();

    await page.goto(route('clock-holdover'));
    const timing = page.getByRole('region', { name: labNames.timing });
    const elapsed = timing.getByRole('slider', { name: 'Time since last accepted update' });
    const report = timing.getByRole('combobox', { name: 'Recorded receiver report' });
    const status = timing.locator('p[role="status"]');
    await expect(status).toContainText('A receiver update is unavailable.');
    await elapsed.fill('40');
    await expect(status).toContainText('Holdover within');
    await elapsed.press('ArrowRight');
    await expect(status).toContainText('The magnitude allowance exceeds the timestamp requirement.');
    await expect(timing.locator('dl').getByText('102 ns', { exact: true })).toBeVisible();
    await timing.locator('summary').filter({ hasText: 'Read the frozen independent clock checks' }).press('Enter');
    await expect(timing.getByRole('row', { name: '30 s +62 ns Inside or at bound' })).toBeVisible();
    await report.selectOption('valid');
    await elapsed.press('Home');
    await expect(status).toContainText('Use the fresh accepted update.');
    await elapsed.fill('29');
    await timing.getByRole('slider', { name: 'Maximum rate error' }).press('Home');
    await expect(status).toContainText('The valid receiver report is from the starting epoch.');
    await expect(timing.getByRole('row', { name: '30 s +62 ns Future check. Exceeds bound' })).toBeVisible();
    await expect(timing.getByText(/still in the future for the selected time/)).toBeVisible();
    await elapsed.press('ArrowRight');
    await expect(timing.getByRole('row', { name: '30 s +62 ns Exceeds bound' })).toBeVisible();
    await expect(status).toContainText('An independent check already recorded exceeds its model allowance.');
    await report.selectOption('inconsistent');
    await expect(status).toContainText('The recorded receiver report is inconsistent.');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('touch restores correction and holdover defaults on a phone', async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      ...devices['iPhone 13'], baseURL, colorScheme: 'dark', reducedMotion: 'reduce',
    });
    try {
      const page = await context.newPage();
      await page.goto(route('shared-errors-and-augmentation'));
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      const correction = page.getByRole('region', { name: labNames.corrections });
      const apply = correction.getByRole('checkbox', { name: 'Apply reference estimate' });
      await expect(apply).toBeChecked();
      await apply.tap();
      await expect(apply).not.toBeChecked();
      await expect(correction.locator('dl').getByText('+8 m', { exact: true })).toHaveCount(2);
      await correction.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(apply).toBeChecked();
      await expect(correction.locator('dl').getByText('+2 m', { exact: true })).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

      await page.goto(route('clock-holdover'));
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      const timing = page.getByRole('region', { name: labNames.timing });
      const report = timing.getByRole('combobox', { name: 'Recorded receiver report' });
      const status = timing.locator('p[role="status"]');
      await report.selectOption('inconsistent');
      await expect(status).toContainText('The recorded receiver report is inconsistent.');
      await timing.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(report).toHaveValue('unavailable');
      await expect(status).toContainText('A receiver update is unavailable.');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    } finally {
      await context.close();
    }
  });

  test('a failed lazy lab leaves the lesson readable and recovers after reload', async ({ page }) => {
    const module = /\/GeometryLab(?:\.jsx(?:\?|$)|-[^/]+\.js(?:\?|$))/;
    await page.route(module, request => request.abort());
    await page.goto(route('least-squares-fix'));
    const lab = page.getByRole('region', { name: labNames.geometry });
    await expect(lab.getByRole('alert')).toHaveText('This lab could not load.');
    await expect(page.getByRole('main').getByRole('heading', { name: 'Fit east, north, up and receiver clock together' })).toBeVisible();
    await page.unroute(module);
    await reloadLabAfterFailure(page, lab, module);
    await expect(lab.getByRole('slider', { name: 'North measurement mismatch' })).toBeVisible();
  });
});

for (const width of [320, 1280]) {
  test('adjustable explanations show boundaries and reset at '+width, {tag:'@course:'+id}, async ({page})=>{
    await page.setViewportSize({width,height:800});
    await page.emulateMedia({colorScheme:width===320?'dark':'light',reducedMotion:'reduce'});
    const demo=page.locator('.navigation-example');
    for (const [lesson,inputs,initial] of [
      ['fix-overview',[[10,'just touch'],[12,'No point'],[2,'4.90 km']],'4.00 km'],
      ['range-rows',[[-1,'0.866 m'],[0,'0.000 m'],[-10,'8.660 m'],[10,'-8.660 m']],'-0.866 m'],
      ['assurance-overview',[[1,'misses'],[2,'interrupts'],[7,'misses'],[9,'misses'],[0,'misses']],'interrupts'],
    ]){
      await page.goto(route(lesson));
      const status=demo.getByRole('status').filter({hasText:/ring|range change|service strips|shells|centres/i});
      for(const [value,text] of inputs){
        await demo.getByRole('slider').first().fill(String(value));
        await expect(status).toContainText(text);
      }
      if(lesson==='range-rows'){
        const elevation=demo.getByRole('slider',{name:'Elevation'});
        await elevation.press('Home');
        await expect(status).toContainText('-10.000 m');
        await elevation.press('End');
        await expect(status).toContainText('0.000 m');
      }
      await demo.getByRole('button',{name:'Reset diagram'}).press('Enter');
      await expect(status).toContainText(initial);
      await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    }
  });

  test('field numbers follow the controls at '+width, {tag:'@course:'+id}, async ({page})=>{
    await page.setViewportSize({width,height:800});
    const lab=page.locator('.experiment');
    const set=(name,n)=>lab.getByRole('slider',{name}).fill(String(n));
    const choose=name=>lab.getByRole('radio',{name,exact:true}).press('Space');
    const read=value=>expect(lab.locator('dl')).toContainText(value);
    await page.goto(route('satellites-and-visibility'));
    await read('-5°');
    await choose('West');
    await read('+5°');
    await choose('East');
    await set('Elevation',20);
    await read('Keep');
    await page.goto(route('frames-and-epochs'));
    await set('Geoid separation',-27.5);
    await read('147.5 m');
    await page.goto(route('phase-and-ambiguity'));
    await set('Whole turns',121);
    await read('23.0375 m');
    await read('90.0°');
    await set('Fraction of a turn',.35);
    await read('23.0565 m');
    await page.goto(route('clock-rates-and-scales'));
    await set('Clock rate difference',-2);
    await read('-155.0 ns');
    await page.goto(route('synchronize-stations'));
    await set('Equipment delay',-8);
    await read('+41 ns');
    await page.goto(route('inertial-and-independent-checks'));
    await set('Time without a fix',20);
    await read('+4.000 m');
    await page.goto(route('station-acceptance'));
    await read('1 of 4 requests');
    await choose('Second');
    await read('2 of 4 requests');
    await read('0 of 1 outside');
    await read('0 of 2 inside');
  });
}
