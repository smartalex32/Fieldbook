import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { reloadLabAfterFailure } from './fixtures/lab-acceptance.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

const id = 'materials-characterization-failure-analysis';
const course = catalog.coursesById.get(id);
const route = lessonId => '/#course/' + id + '/' + lessonId;

if (!course) throw new Error('Materials characterization needs its permanent catalog registration.');

checkCourseExperience(id, { checkConsole: true });

test.describe('Materials characterization application', () => {
  test('inspection, thermal and mechanical outputs agree with the independent witnesses', async ({ page }) => {
    await page.goto(route('optical-microscopy'));
    const micro = page.getByRole('region', { name: 'Sample prepared microstructure fields' });
    await expect(micro.getByText('8%', { exact: true })).toBeVisible();
    const annotations = micro.getByRole('checkbox', { name: 'Show annotations' });
    await annotations.click();
    await expect(annotations).not.toBeChecked();
    await micro.getByRole('combobox', { name: 'Sample', exact: true }).selectOption('both');
    await expect(micro.getByText('14%', { exact: true })).toBeVisible();
    await expect(micro.getByRole('option', { name: 'C-04-A + C-04-B' })).toHaveCount(1);
    await micro.getByRole('combobox', { name: 'Prepared field' }).selectOption('B');
    await expect(micro.getByRole('option', { name: 'C-04-B + C-04-A' })).toHaveCount(1);
    await micro.getByRole('combobox', { name: 'Prepared field' }).selectOption('unusable');
    await expect(micro.getByText('20%', { exact: true })).toBeVisible();
    await micro.getByRole('combobox', { name: 'Sample', exact: true }).selectOption('selected');
    await expect(micro.getByRole('status')).toContainText('No usable cells remain');

    await page.goto(route('x-ray-diffraction'));
    const pattern = page.getByRole('region', { name: 'Compare overlapping material patterns' });
    await expect(pattern.getByRole('definition').filter({ hasText: /^44\.670 °$/ })).toBeVisible();
    await pattern.getByRole('slider', { name: 'Instrument zero offset' }).press('End');
    await expect(pattern.getByRole('definition').filter({ hasText: /^45\.070 °$/ })).toBeVisible();
    await pattern.getByRole('combobox', { name: 'Candidate mixture' }).selectOption('both');
    await pattern.getByText('Inspect exact values').press('Enter');
    await expect(pattern.getByRole('table').getByText('64.179 °', { exact: true })).toBeVisible();
    const width = pattern.getByRole('slider', { name: 'Line width at half height' });
    await width.press('Home');
    await expect(width).toHaveValue('0.2');
    await width.press('End');
    await expect(width).toHaveValue('1');
    await expect(pattern.getByRole('img',{name:/Peak shift \+0.4/})).toHaveCount(2);
    const powder = pattern.getByRole('img', { name: /^Diffractometer/ });
    const planes = () => powder.locator('g[transform^="rotate"] path').evaluateAll(paths =>
      paths.map(path => [path.parentElement.getAttribute('transform'), path.getAttribute('d')]));
    const fixed = await planes();
    expect(fixed).toHaveLength(45);
    for (const [spacing, phases] of [['0.2027', 'A and B'], ['0.1500', 'A'], ['0.1450', 'B']]) {
      await pattern.getByRole('button', { name: 'Advance scan' }).click();
      await expect(powder.getByText('Parallel planes · d = ' + spacing + ' nm')).toBeVisible();
      await expect(powder.getByText('Grains in step · ' + phases, { exact: true })).toBeVisible();
      expect(await planes()).toEqual(fixed);
    }
    for (const phase of ['A', 'B']) {
      await pattern.getByRole('combobox', { name: 'Candidate mixture' }).selectOption(phase);
      await expect(powder.getByText(phase, { exact: true })).toHaveCount(phase === 'A' ? 5 : 4);
      await expect(powder.getByText(phase === 'A' ? 'B' : 'A', { exact: true })).toHaveCount(0);
    }

    await page.goto(route('differential-scanning-calorimetry'));
    const heat = page.getByRole('region', { name: 'Compare heat flow and mass change' });
    await expect(heat.getByText('24 J/g', { exact:true })).toBeVisible();
    await expect(heat.getByText('18%')).toBeVisible();
    await heat.getByRole('combobox', { name: 'Heating record' }).selectOption('second');
    await expect(heat.getByText('0 J/g')).toBeVisible();
    await expect(heat.getByText('0%', { exact: true })).toBeVisible();

    await page.goto(route('tensile-stress-strain'));
    const tensile = page.getByRole('region', { name: 'Convert tensile force and extension' });
    await expect(tensile.getByText('100 MPa / 0.0005 m/m')).toBeVisible();
    await expect(tensile.getByText('200 GPa')).toBeVisible();
    await expect(tensile.getByText('240 MPa')).toBeVisible();
    await tensile.getByRole('slider', { name: 'Original area' }).press('Home');
    await expect(tensile.locator('[data-point-label="Row 2: 200 MPa"]')).toBeVisible();
    await expect(page.getByRole('cell', { name: '1038.563785', exact: true })).toBeVisible();
    const tensileCheck = page.locator('#knowledge-check');
    await tensileCheck.getByRole('radio', { name: 'The maximum load divided by the original cross-sectional area.' }).check();
    await tensileCheck.getByRole('button', { name: 'Check answers' }).press('Enter');
    await expect(tensileCheck.getByRole('status')).toHaveText('1 of 1 correct.');

    await page.goto(route('fatigue-testing'));
    const fatigue = page.getByRole('region', { name: 'Read fatigue failures and runouts' });
    await expect(fatigue.locator('[data-outcome="runout"]')).toHaveCount(2);
    await expect(fatigue.getByText('Unresolved', { exact: true })).toBeVisible();
    await fatigue.getByRole('combobox', { name: 'Stress amplitude' }).selectOption('180');
    await expect(fatigue.locator('[data-outcome="failure"]')).toHaveCount(3);
    await expect(fatigue.getByText('300,000 cycles', { exact: true })).toBeVisible();

    await page.goto(route('ultrasonic-inspection'));
    const echo = page.getByRole('region', { name: 'Locate a pulse-echo indication' });
    await expect(echo.getByRole('definition').filter({ hasText: /^15 mm$/ })).toBeVisible();
    await echo.getByRole('combobox', { name: 'Echo evidence' }).selectOption('wall');
    await expect(echo.getByRole('img').getByText('Wall + return', { exact: true })).toBeVisible();
    await expect(echo.getByRole('img').locator('circle')).toHaveCount(0);
    await expect(echo.getByRole('definition').filter({ hasText: /^Unavailable$/ })).toBeVisible();
    await echo.getByText('Inspect exact values').press('Enter');
    await expect(echo.getByRole('row', { name: /Recorded echo 16⅔ µs/ })).toBeVisible();
    await echo.getByRole('combobox', { name: 'Echo evidence' }).selectOption('late');
    await expect(echo.locator('p[role=status]')).toContainText('outside the section');
    await expect(echo.locator('p[role=status]')).toContainText('No echo appears at 10 µs');
    const arrival = await echo.getByText('Late',{exact:true}).boundingBox();
    const wall = await echo.getByText('Wall',{exact:true}).boundingBox();
    expect(arrival.x).toBeGreaterThan(wall.x);
    await expect(echo.getByRole('row', { name: /Recorded echo 20 µs/ })).toBeVisible();
    await expect(echo.getByRole('definition').filter({ hasText: /^Unavailable$/ })).toBeVisible();
  });

  test('the dossier releases records in order and preserves O1 when the U1 map is withheld', async ({ page }) => {
    await page.goto(route('trace-the-root-cause'));
    const lab = page.getByRole('region', { name: 'Build a failure dossier' });
    const step = lab.getByRole('slider', { name: 'Evidence step' });
    const table = lab.getByRole('table');
    const map = table.getByRole('row', { name: /C-17-U1/ });
    const opposite = table.getByRole('row', { name: /C-17-O1/ });
    await lab.getByText('Inspect exact values').press('Enter');
    const scan = lab.getByRole('img', { name: /^C-17 inspection/ });
    await expect(scan).toHaveAccessibleName(/hatched strip.*missed/);
    await expect(lab.getByRole('img', { name: /pulse-echo/ })).toHaveCount(0);
    await expect(map).toHaveCount(0);
    await step.press('ArrowRight');
    await expect(map).toContainText('24 mm²');
    await expect(opposite).toHaveCount(0);
    const echo = lab.getByRole('combobox', { name: 'U1 echo evidence' });
    await echo.selectOption('wall');
    await expect(lab.getByRole('img').getByText('Wall + return', { exact: true })).toBeVisible();
    await expect(lab.getByRole('img', { name: /pulse-echo/ }).locator('circle')).toHaveCount(0);
    await expect(lab.getByRole('definition').filter({ hasText: /^Unavailable$/ })).toBeVisible();
    await echo.selectOption('missing');
    await expect(scan).toHaveAccessibleName(/24 mm²/);
    await expect(lab.getByRole('definition').filter({ hasText: /^15 mm$/ })).toBeVisible();
    await echo.selectOption('available');
    await step.press('ArrowRight');
    await expect(opposite).toContainText(/09:50.*Face B.*10 mm from B.*matched sound insert/);
    const loadTimes = table.getByRole('cell', { exact: true, name: '10:20' });
    await expect(loadTimes).toHaveCount(1);
    await expect(lab.locator('.evidence-record')).toContainText('10 mm from B');
    await lab.getByRole('button', { name: /C-18-L1/ }).press('Enter');
    await expect(lab.locator('.evidence-record')).toContainText('320 kN');
    await expect(table.getByRole('cell', { exact: true, name: '11:35' })).toHaveCount(0);
    await expect(lab.locator('p[role=status]')).toHaveCount(0);
    await step.press('End');
    await expect(table.getByRole('cell', { exact: true, name: /^(10:20|10:40|11:05|11:35)$/ })).toHaveText(['10:20', '10:40', '11:05', '11:35']);
    await expect(lab.getByText('67.5% / 90%', { exact: true })).toBeVisible();
    await expect(lab.getByText('+36 mm²', { exact: true })).toBeVisible();
    await expect(lab.locator('p[role=status]')).toContainText('Hold.');
    await lab.getByRole('checkbox', { name: 'Pre-load map available' }).press('Space');
    await expect(lab.getByText(/O1 still records a response before the 10:20 load.*start time and cause remain open/)).toBeVisible();
    await expect(map).toContainText('Record withheld');
    await expect(map).not.toContainText('24 mm²');
    await expect(opposite).toBeVisible();
    await expect(scan).toHaveAccessibleName(/missing map.*60 mm²/);
    await expect(scan.getByText('24 mm²')).toHaveCount(0);
    await expect(lab.getByRole('img', { name: /pulse-echo/ })).toHaveCount(0);
    await expect(lab.getByText('Unavailable without U1', { exact: true })).toBeVisible();
    await lab.getByRole('combobox', { name: 'Compression record' }).selectOption('304');
    await expect(lab.locator('p[role=status]')).toContainText('Production evidence and release approval remain pending.');
    await lab.getByRole('combobox', { name: 'Case file' }).selectOption('electronics');
    await expect(lab.getByText(/Hold the return and companion units/).first()).toBeVisible();
    await lab.getByRole('combobox', { name: 'Case file' }).selectOption('aerospace');
    await expect(table.getByText(/Hold the bracket/)).toBeVisible();
    await expect(lab.getByText('Retention / teaching gate')).toHaveCount(0);
    await expect(scan).toHaveCount(0);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(step).toHaveValue('1');

    await page.goto('/' + assessmentHref(course, course.capstone));
    await expect(page.getByRole('row', { name: /REF-P1/ })).toContainText('known planar reflector');
    await expect(page.getByRole('row', { name: /C-17-O1/ })).toContainText('matched sound insert');
    const timing = page.getByRole('group', { name: /With C-17-U1 withheld/ });
    await expect(timing.getByRole('radio', { name: /O1 dates the response to before load/ })).toBeVisible();
  });

  test('radiography shows one shared detector band and two separated bands in the angled view', async ({ page }) => {
    await page.goto(route('radiographic-inspection'));
    const figure = page.getByRole('img', { name: 'One projection combines two possible paths' });
    await expect(figure).toBeVisible();
    await expect(figure.getByText('View 1 · Same band')).toBeVisible();
    await expect(figure.getByText('View 2 · Separate bands')).toBeVisible();
    const bars = figure.locator('.detector-band');
    await expect(bars).toHaveCount(4);
    const bands = await bars.evaluateAll(paths => paths.map(path => {
      const { y, height } = path.getBBox();
      return [y, y + height];
    }));
    expect(bands[0]).toEqual(bands[1]);
    expect(bands[2][1]).toBeLessThan(bands[3][0]);
  });

  test('all orientations lead to practice and figures stay contained at 320px with 200% text', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    const main = page.getByRole('main');
    for (const unit of course.curriculum.flatMap(group => group.units)) {
      const [opening, next] = unit.lessons;
      const firstPractice = unit.lessons.find(lesson => !lesson.intro);
      await page.goto('/' + courseHref(course, opening));
      const action = main.getByRole('link', { name: 'Next lesson' });
      await expect(action).toHaveAttribute('href', courseHref(course, next));
      await action.press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(next.title);
      await page.goto('/' + courseHref(course, firstPractice));
      await expect((await openCourseUnits(page)).getByRole('link', { name: opening.title, exact: true })).toBeVisible();
    }
    for (const lesson of course.lessons.filter(lesson => lesson.illustration || lesson.lab)) {
      await page.goto(route(lesson.id));
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      if (lesson.lab === 'dossier') {
        const step = main.getByRole('slider', { name: 'Evidence step' });
        for (const key of ['Home','ArrowRight','ArrowRight','End']) {
          await step.press(key);
          expect(await step.evaluate(slider => {
            const control = slider.closest('label');
            const frame = control.getBoundingClientRect();
            return [slider,control.querySelector('output')].every(item=>{
              const box=item.getBoundingClientRect();
              return box.left>=frame.left-1 && box.right<=frame.right+1 && item.scrollWidth<=item.clientWidth+1;
            });
          })).toBe(true);
        }
      }
      const marks = main.locator('svg[role="img"]:visible');
      await expect(marks.first()).toBeVisible();
      const clipped = await marks.evaluateAll(figures => figures.flatMap(figure => {
        const frame = figure.getBoundingClientRect();
        return [...figure.querySelectorAll('text')].filter(text => {
          const box = text.getBoundingClientRect();
          return box.left < frame.left - 0.5 || box.top < frame.top - 0.5 ||
            box.right > frame.right + 0.5 || box.bottom > frame.bottom + 0.5;
        }).map(text => text.textContent);
      }));
      expect(clipped, lesson.id).toEqual([]);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  });

  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test(`all labs keep controls and exact values usable at ${width}px in ${colorScheme}`, async ({ page, browserName }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
        for (const lesson of course.lessons.filter(lesson => lesson.lab)) {
          await test.step(lesson.id, async () => {
            await page.goto(route(lesson.id));
            await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
            const lab = page.getByRole('region', { name: course.labs[lesson.lab].title });
            const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
            const exact = lab.getByText('Inspect exact values');
            await expect(exact).toBeVisible();
            await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
            await reset.focus();
            await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
            await expect(lab.locator(':focus')).toHaveCount(1);
            for (const slider of await lab.getByRole('slider').all()) {
              const initial = await slider.inputValue();
              await expect(slider).toHaveAccessibleName(/\S/);
              await slider.press('Home');
              await expect(slider).toHaveValue(await slider.getAttribute('min'));
              await slider.press('End');
              await expect(slider).toHaveValue(await slider.getAttribute('max'));
              await expect(slider).toBeFocused();
              await expect(lab).not.toContainText(/\b(?:NaN|Infinity|undefined)\b/);
              await reset.press('Enter');
              await expect(slider).toHaveValue(initial);
            }
            for (const select of await lab.getByRole('combobox').all()) {
              const initial = await select.inputValue();
              await expect(select).toHaveAccessibleName(/\S/);
              for (const value of await select.locator('option').evaluateAll(options => options.map(option => option.value))) {
                await select.selectOption(value);
                await expect(select).toHaveValue(value);
                await expect(lab).not.toContainText(/\b(?:NaN|Infinity|undefined)\b/);
              }
              await reset.press('Enter');
              await expect(select).toHaveValue(initial);
            }
            for (const checkbox of await lab.getByRole('checkbox').all()) {
              const initial = await checkbox.isChecked();
              await checkbox.press('Space');
              await expect(checkbox).toBeChecked({ checked: !initial });
              await reset.press('Enter');
              await expect(checkbox).toBeChecked({ checked: initial });
            }
            await exact.press('Enter');
            const values = lab.getByRole('region', { name: 'Exact values' });
            await expect(values.getByRole('table')).toBeVisible();
            if (await values.evaluate(node => node.scrollWidth > node.clientWidth)) {
              await values.press('End');
              await expect.poll(() => values.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
              await values.press('Home');
              await expect.poll(() => values.evaluate(node => node.scrollLeft)).toBe(0);
            }
            for (const graphic of await lab.getByRole('img').all()) await expect(graphic).toHaveAccessibleName(/\S/);
            await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
          });
        }
        expect(errors).toEqual([]);
      });
    }
  }

  for (const width of [320, 390]) {
    for (const colorScheme of ['light', 'dark']) {
      test.describe(`touch at ${width}px in ${colorScheme}`, () => {
        test.use({ viewport: { width, height: 800 }, hasTouch: true, colorScheme, reducedMotion: 'reduce' });
        test('tap and reset at 200% text', async ({ page }) => {
          await page.goto(route('optical-microscopy'));
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          const lab = page.getByRole('region', { name: 'Sample prepared microstructure fields' });
          const overlay = lab.getByRole('checkbox', { name: 'Show annotations' });
          await overlay.tap();
          await expect(overlay).not.toBeChecked();
          await lab.getByText('Inspect exact values').tap();
          await expect(lab.getByRole('table')).toBeVisible();
          await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
          await expect(overlay).toBeChecked();
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        });
      });
    }
  }

  test('an interrupted diffraction lab stays local and recovers', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const asset = /\/(?:assets\/Diffraction-[^/]+\.js|labs\/Diffraction\.jsx)(?:\?.*)?$/;
    await page.route(asset, request => request.abort());
    await page.goto(route('x-ray-diffraction'));
    const lab = page.getByRole('region', { name: 'Compare overlapping material patterns' });
    await expect(lab.getByRole('alert')).toHaveText('This lab could not load.');
    await expect(page.getByRole('link', { name: 'Next lesson' })).toBeVisible();
    await expect(lab.getByRole('button', { name: 'Reset lab parameters' })).toBeDisabled();
    await page.getByRole('button', { name: 'Reveal answer' }).first().press('Enter');
    await expect(page.getByRole('button', { name: 'Hide answer' })).toBeVisible();
    await page.unroute(asset);
    await reloadLabAfterFailure(page, lab, asset);
    await expect(lab.getByRole('slider', { name: 'Instrument zero offset' })).toBeEnabled();
  });
});

test('uncertainty, counting and crack controls distinguish the physical quantities', async ({ page }) => {
  await page.goto(route('sampling-and-uncertainty'));
  const band = page.getByRole('region', { name: 'Compare the two sources of uncertainty' });
  const calibration = band.getByRole('slider', { name: 'Calibration contribution' });
  await expect(band.locator('.lab-metrics')).toContainText('4.050 µm');
  await calibration.press('End');
  for (let i = 0; i < 4; i++) await calibration.press('ArrowLeft');
  await expect(band.locator('.lab-metrics')).toContainText('3.980 µm');
  await expect(band.locator('.lab-metrics')).toContainText('4.380 µm');
  await calibration.press('Home');
  await expect(band.locator('.lab-metrics')).toContainText('0.120 µm');

  await page.goto(route('optical-microscopy'));
  const micro = page.getByRole('region', { name: 'Sample prepared microstructure fields' });
  await micro.getByRole('combobox', { name: 'Prepared field' }).selectOption('unscaled');
  await expect(micro.getByText('Length scale missing')).toBeVisible();
  await expect(micro.locator('.lab-metrics')).toContainText('8%');
  await micro.getByRole('button', { name: 'Reset playback' }).press('Enter');
  await expect(micro.locator('.lab-metrics')).toContainText('No centres counted');
  await micro.getByRole('button', { name: 'Count row' }).press('Enter');
  await expect(micro.locator('.lab-metrics')).toContainText('0 / 10');

  await page.goto(route('fracture-toughness'));
  const crack = page.getByRole('region', { name: 'Change the crack length and the pull' });
  await expect(crack.locator('.lab-metrics')).toContainText('7.10 MPa√m');
  await crack.getByRole('slider', { name: 'Edge crack length' }).press('End');
  await expect(crack.locator('.lab-metrics')).toContainText('14.20 MPa√m');
  await crack.getByRole('slider', { name: 'Remote stress' }).press('End');
  await expect(crack.locator('.lab-metrics')).toContainText('28.41 MPa√m');
  await expect(crack.locator('.lab-metrics')).toContainText('None · toughness reached');
  await expect(crack.locator('p[role=status]')).toContainText('expected to run');
});

for (const width of [320, 375, 1280]) {
  for (const colorScheme of ['light', 'dark']) {
    test.describe(`projection at ${width}px in ${colorScheme}`, () => {
      test.use({ viewport: { width, height: 820 }, hasTouch: true, colorScheme, reducedMotion: 'reduce' });
      test('zoom returns focus and the detector bands merge at zero', async ({ page }) => {
        await page.goto(route('radiographic-inspection'));
        const lab = page.getByRole('region', { name: 'Separate two projected centres' });
        const slider = lab.getByRole('slider', { name: 'View angle' });
        await expect(slider).toHaveValue('30');
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        const expand = page.getByRole('button', { name: 'Expand diagram' }).last();
        await expand.tap();
        const dialog = page.getByRole('dialog');
        await dialog.getByRole('button', { name: 'Zoom in on diagram' }).tap();
        await dialog.getByRole('region', { name: 'Expanded diagram' }).press('End');
        await page.keyboard.press('Escape');
        await expect(expand).toBeFocused();
        const bounds = await slider.boundingBox();
        for (const [x, value, distance] of [[3, '0', '0.00'], [bounds.width - 3, '60', '8.66']]) {
          await slider.tap({ position: { x, y: bounds.height / 2 } });
          await expect(slider).toHaveValue(value);
          await expect(lab.locator('.lab-metrics')).toContainText(distance + ' mm');
          const separation = await lab.locator('.detector-band').evaluateAll(([a, b]) =>
            Math.abs(b.getBBox().y - a.getBBox().y) / 6);
          expect(separation.toFixed(2)).toBe(distance);
        }
        await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
        await expect(lab.locator('.lab-metrics')).toContainText('5.00 mm');
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      });
    });
  }
}
