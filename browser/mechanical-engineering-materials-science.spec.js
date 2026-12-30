import { devices, expect, test } from '@playwright/test';
import { assessmentHref, courseHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

const id = 'mechanical-engineering-materials-science';

test.describe.configure({ mode: 'parallel' });
checkCourseExperience(id, { checkConsole: true });

test('scored feedback shows subscripts and defines them on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  const course = catalog.coursesById.get(id);
  for (const [name, count] of [
    ['equilibrium-and-free-bodies-knowledge-check', 2],
    ['column-buckling-knowledge-check', 1],
    ['stress-concentration-and-fracture-knowledge-check', 3],
    ['phase-diagrams-and-microstructure-knowledge-check', 1],
    ['beams-and-columns-check', 1],
    ['fracture-fatigue-creep-check', 1],
  ]) {
    const assessment = course.assessments.get(name);
    const lesson = assessment.scope === 'Knowledge check' && assessment.owner;
    await page.goto('/' + (lesson ? courseHref(course, lesson) : assessmentHref(course, assessment)));
    const form = page.locator(lesson ? '#knowledge-check form' : '.assessment-form');
    for (const [index, question] of assessment.questions.entries()) {
      await form.locator('fieldset').nth(index).getByRole('radio').nth(question.correct).check();
    }
    await form.getByRole('button', { name: 'Check answers' }).click();
    const feedback = form.locator('.assessment-feedback');
    await expect(feedback.locator('.equation-trigger math msub'), name).toHaveCount(count);
    for (const symbol of await feedback.locator('.equation-trigger').all()) {
      await symbol.click();
      const terms = page.locator('.equation-legend');
      await expect(terms).toBeVisible();
      await expect(terms).not.toContainText('Definition unavailable.');
      await page.keyboard.press('Escape');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});

async function openLab(page, lessonId) {
  const course = catalog.coursesById.get(id);
  const lesson = course.lessons.find(item => item.id === lessonId);
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
  await expect(lab.locator('.mech-lab')).toBeVisible();
  return lab;
}

for (const [width, colorScheme] of [[320, 'light'], [320, 'dark'], [1280, 'light'], [1280, 'dark']]) {
  test(`mechanics controls at ${width}px, ${colorScheme} and enlarged text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const course = catalog.coursesById.get(id);
    const invalid = /\b(?:NaN|Infinity|undefined)\b/;
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));

    for (const lesson of course.lessons.filter(item => item.lab)) {
      const lab = await openLab(page, lesson.id);
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await expect(lab.locator('.lab-metrics')).not.toContainText(invalid);
      const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
      for (const slider of await lab.getByRole('slider').all()) {
        const initial = await slider.inputValue();
        const [minimum, maximum] = await slider.evaluate(control => [control.min, control.max]);
        await expect(slider).toHaveAccessibleName(/\S/);
        for (const [key, value] of [['Home', minimum], ['End', maximum]]) {
          await slider.press(key);
          await expect(slider).toBeFocused();
          await expect(slider).toHaveValue(value);
          await expect(slider).toHaveAttribute('aria-valuetext', /\S/);
          await expect(lab.locator('.lab-metrics')).not.toContainText(invalid);
        }
        await reset.press('Enter');
        await expect(slider).toHaveValue(initial);
      }
      for (const select of await lab.getByRole('combobox').all()) {
        const initial = await select.inputValue();
        const alternate = await select.locator('option').evaluateAll((options, value) => options.find(option => option.value !== value).value, initial);
        await expect(select).toHaveAccessibleName(/\S/);
        await select.selectOption(alternate);
        await expect(lab.locator('.lab-metrics')).not.toContainText(invalid);
        await reset.press('Enter');
        await expect(select).toHaveValue(initial);
      }
      const summary = lab.locator('details > summary');
      await summary.press('Enter');
      await expect(lab.getByRole('table')).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    expect(errors).toEqual([]);
  });
}

for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
  test(`mechanics unit introductions lead to practice at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const course = catalog.coursesById.get(id);
    const heading = page.getByRole('main').getByRole('heading', { level: 1 });
    for (const { lessons } of course.curriculum.flatMap(group => group.units)) {
      const [intro] = lessons;
      const practice = lessons.find(item => !item.intro);
      await page.goto('/' + courseHref(course, practice));
      await expect(heading).toHaveText(practice.title);
      const link = (await openCourseUnits(page)).getByRole('link', { name: intro.title, exact: true });
      await expect(link).toHaveAttribute('href', courseHref(course, intro));
      await link.focus();
      await expect(link).toBeFocused();
      await link.press('Enter');
      await expect(heading).toHaveText(intro.title);
      for (const next of lessons.slice(1, lessons.indexOf(practice) + 1)) {
        await page.getByRole('link', { name: 'Next lesson' }).press('Enter');
        await expect(heading).toHaveText(next.title);
      }
    }
  });
}

test('figures and sources expose the corrected assumptions', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark' });
  const base = '/#course/' + id + '/';
  const main = page.getByRole('main');
  const figure = main.locator('.static-illustration').first();

  await page.goto(base + 'column-buckling');
  const columnDiagram = main.getByRole('img', { name: 'Buckled shapes and effective-length factors' });
  await expect(columnDiagram).toBeVisible();
  await expect(main.getByText(/A pin allows rotation. A fixed end prevents it/)).toBeVisible();
  const modes = await columnDiagram.locator('path[stroke-width="5"]').evaluateAll(paths => paths.map(path => {
    const length = path.getTotalLength();
    const top = path.getPointAtLength(0).x;
    const bottom = path.getPointAtLength(length).x;
    return [top, bottom, path.getPointAtLength(0.25).x - top, path.getPointAtLength(length - 0.25).x - bottom];
  }));
  expect(modes.map(mode => mode.slice(0, 2))).toEqual([[0, 0], [0, 0], [0, 0], [42, 0]]);
  expect(modes[0][2]).toBeGreaterThan(0.05);
  expect(modes[1][3]).toBeCloseTo(0, 2);
  expect(modes[2][2]).toBeCloseTo(0, 2);
  expect(modes[2][3]).toBeCloseTo(0, 2);
  expect(modes[3][3]).toBeCloseTo(0, 2);

  await page.goto(base + 'phase-diagrams-and-microstructure');
  const phaseDiagram = figure.getByRole('img', { name: 'Lead–tin eutectic diagram with a tie line' });
  await expect(phaseDiagram).toBeVisible();
  const fractions = await phaseDiagram.evaluate(svg => {
    const tie = svg.querySelector('path[stroke-dasharray="8 4"]');
    const left = tie.getPointAtLength(0);
    const right = tie.getPointAtLength(tie.getTotalLength());
    const points = [...svg.querySelectorAll('circle')].filter(point => point.cy.baseVal.value === left.y)
      .map(point => point.cx.baseVal.value);
    return [right.y - left.y, points[0] - left.x, points[1] - right.x, (right.x - points[2]) / (right.x - left.x)];
  });
  expect(fractions[0]).toBeCloseTo(0);
  expect(fractions[1]).toBeCloseTo(0);
  expect(fractions[2]).toBeCloseTo(0);
  expect(fractions[3]).toBeCloseTo(0.502, 3);
  const expand = figure.getByRole('button', { name: 'Expand diagram' });
  await expand.press('Enter');
  await expect(figure.getByRole('dialog').getByText('Limiting tie line at 183 °C, approached from above')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(expand).toBeFocused();

  await page.goto(base + 'thermal-expansion-and-stress');
  const coefficient = main.getByRole('button', { name: 'coefficient of linear thermal expansion', exact: true });
  await coefficient.press('Enter');
  await expect(page.getByRole('tooltip')).toContainText('fractional change in length per kelvin');
  await page.keyboard.press('Escape');
  await expect(coefficient).toBeFocused();

  await page.goto(base + 'sources');
  await main.getByText('Verified curricula and coverage', { exact: true }).press('Enter');
  await expect(main.getByRole('link', { name: 'Charts of multiple index lines', exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('beam separates material stiffness, section stress and the probe readout', async ({ page }) => {
  const lab = await openLab(page, 'beam-deflection');
  const metrics = lab.locator('.lab-metrics');
  await expect(metrics.getByText('10.00 kN·m', { exact: true })).toBeVisible();
  await expect(metrics.getByText('3.25 mm', { exact: true })).toBeVisible();
  const elevation = lab.getByRole('img', { name: /^Beam elevation/ });
  const sag = () => elevation.locator('polyline:not([stroke-dasharray])').evaluate(line => {
    const points = Array.from(line.points);
    return Math.max(...points.map(point => point.y)) - points[0].y;
  });
  const start = await sag();
  const span = lab.getByRole('slider', { name: 'Span L' });
  for (let i = 0; i < 4; i++) await span.press('ArrowLeft');
  expect(await sag()).toBeCloseTo(start / 8, 1);
  await expect(elevation.getByText(/^B 5/)).toHaveAttribute('x', '200');
  const plots = lab.locator('.mech-stack svg[role="img"]');
  const probePositions = () => plots.evaluateAll(charts => charts.map(chart =>
    chart.querySelector('circle').getBoundingClientRect().x));
  await expect(plots).toHaveCount(3);
  expect(new Set(await probePositions()).size).toBe(1);
  for (const plot of await plots.all()) {
    const [probe, end] = await plot.evaluate(chart => {
      const axis = chart.querySelector('.axisline').getBBox();
      const curve = chart.querySelector('polyline:not([stroke-dasharray])');
      return [(chart.querySelector('circle').cx.baseVal.value - axis.x) / axis.width,
        curve.getBBox().width / axis.width];
    });
    expect(probe).toBeCloseTo(0.25);
    expect(end).toBeCloseTo(0.5);
  }
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  const load = lab.getByRole('slider', { name: 'Point load P' });
  for (let i = 0; i < 5; i++) await load.press('ArrowRight');
  expect(await sag()).toBeCloseTo(2 * start, 0);
  await expect(elevation).toContainText('Fixed sag scale');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await lab.getByRole('combobox', { name: 'Material', exact: true }).selectOption('aluminium');
  await expect(metrics.getByText('9.43 mm', { exact: true })).toBeVisible();
  expect(await sag()).toBeCloseTo(start * 200 / 69, 0);
  await expect(elevation).toContainText('Fixed sag scale');
  await expect(metrics.getByText('48.8 MPa', { exact: true })).toBeVisible();
  await lab.getByRole('combobox', { name: /Cross-section/ }).selectOption('square');
  await expect(elevation).toContainText('Sag rescaled');
  expect(new Set(await probePositions()).size).toBe(1);
  await expect(lab.getByText(/peak stress reaches or exceeds the preset yield strength/)).toBeVisible();
  await expect(lab.getByText(/sag exceeds one twentieth of the span/)).toBeVisible();
  const probe = lab.getByRole('slider', { name: 'Probe position x/L' });
  await probe.press('Home');
  await expect(metrics.getByText('5.00 kN, 0.00 kN·m, 0.00 mm', { exact: true })).toBeVisible();
});

test('tensile and selection controls expose distinct outcomes', async ({ page }) => {
  const tensile = await openLab(page, 'tensile-test-and-stress-strain-curve');
  await expect(tensile.getByText('250 MPa at 0.325% strain', { exact: true })).toBeVisible();
  await expect(tensile.locator('.lab-metrics')).toContainText('Below the 0.2% proof point');
  await expect(tensile.locator('.lab-metrics')).toContainText('0.09%');
  await expect(tensile.getByText('Elastic unloading path (dashed)')).toBeVisible();
  const strain = tensile.getByRole('slider', { name: 'Applied engineering strain' });
  for (let i = 0; i < 5; i++) await strain.press('ArrowRight');
  await expect(strain).toHaveAttribute('aria-valuetext', /0.325%/);
  await expect(tensile.locator('.lab-metrics')).toContainText('At or above the 0.2% proof point');
  const trueCurve = tensile.getByRole('checkbox', { name: /Overlay true stress/ });
  await trueCurve.press('Space');
  await expect(tensile.getByText('True curve to necking (dashed)')).toHaveCount(0);
  for (const preset of ['a36', 'al6061', 'ti64', 'alumina']) {
    await tensile.getByRole('combobox', { name: 'Material' }).selectOption(preset);
    await strain.press('End');
    await expect(tensile.locator('.lab-metrics')).toContainText('Fractured');
    await strain.press('ArrowLeft');
    await expect(tensile.locator('.lab-metrics')).not.toContainText('Fractured');
  }

  const materials = await openLab(page, 'material-selection-indices');
  await materials.getByRole('slider', { name: /Guide-line index/ }).press('End');
  for (const index of ['stiff-beam', 'stiff-plate', 'strong-tie', 'strong-beam', 'stiff-tie']) {
    await materials.getByRole('combobox', { name: 'Performance index' }).selectOption(index);
    await expect(materials.locator('.lab-metrics')).toContainText('1 of 8');
    await expect(materials.getByRole('img', { name: /^Material chart/ })).toHaveAccessibleName(/1 of 8 materials/);
  }
  await expect(materials.locator('.mech-takeaway')).toContainText('0.997');
  await expect(materials.locator('.lab-metrics').getByText('Alumina', { exact: true })).toBeVisible();
  await materials.getByRole('combobox', { name: 'Performance index' }).selectOption('strong-tie');
  await materials.getByText('Inspect material property table').press('Enter');
  await expect(materials.getByRole('columnheader', { name: 'Strength (MPa)' })).toBeVisible();
});

for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
  test(`stress–life plots distinguish actual life and fit boundaries at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme });
    const fatigue = await openLab(page, 'fatigue-life-and-sn-curves');
    const metrics = fatigue.locator('.lab-metrics');
    const plot = fatigue.getByRole('img', { name: /S–N curves from/ });
    const marker = plot.locator('g:has(> title)');
    const notch = fatigue.getByRole('slider', { name: /Fatigue notch factor/ });
    const amplitude = fatigue.getByRole('slider', { name: /Nominal stress amplitude/ });
    const mean = fatigue.getByRole('slider', { name: /Mean stress/ });

    const reading = fatigue.locator('.mech-takeaway');
    await amplitude.press('Home');
    await expect(reading).toContainText('10 MPa');
    await expect(reading).toContainText('runout');
    await fatigue.getByRole('button', { name: 'Reset lab parameters' }).click();
    await expect(marker.locator('rect')).toBeVisible();
    await expect(metrics).toContainText('Runout at the synthetic steel knee');
    for (let step = 0; step < 5; step += 1) await notch.press('ArrowRight');
    await expect(metrics).toContainText('225 / 250 MPa');
    await expect(reading).toContainText('225 MPa');
    await expect(reading).toContainText('1.5 × 10⁵ cycles');
    await expect(metrics).toContainText('1.5 × 10⁵');
    await mean.press('ArrowRight');
    await mean.press('ArrowRight');
    await mean.press('ArrowRight');
    await expect(metrics).toContainText('Outside the elastic stress–life screen');
    await expect(reading).toContainText('255 MPa reaches or exceeds the 250 MPa proof stress');
    await expect(metrics).toContainText('No life estimate');
    await expect(marker).toHaveCount(0);
    await mean.press('End');
    await expect(metrics).toContainText('Screening peak reaches the synthetic tensile strength');
    await mean.press('Home');
    for (let step = 0; step < 20; step += 1) await mean.press('ArrowRight');
    for (let step = 0; step < 2; step += 1) await amplitude.press('ArrowRight');
    await expect(metrics).toContainText('Below the 10³-cycle fit boundary');
    await expect(marker.locator('path')).toHaveAttribute('fill', 'var(--plot)');
    await expect(marker.locator('title')).toHaveText('Below the modelled cycle range');

    await fatigue.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await fatigue.getByRole('combobox', { name: 'Material' }).selectOption('aluminium');
    for (let step = 0; step < 10; step += 1) await amplitude.press('ArrowLeft');
    const start = plot.locator('text').filter({ hasText: /^10³$/ });
    const end = plot.locator('text').filter({ hasText: /^5 × 10⁸$/ });
    await expect(plot.getByText('10⁶', { exact: true })).toBeVisible();
    await expect(plot.getByText('10⁸', { exact: true })).toBeVisible();
    if (width >= 1000) await expect(end).toBeVisible();
    const left = Number(await start.getAttribute('x'));
    const right = Number(await end.getAttribute('x'));
    for (const [stress, cycles, readout] of [[100, 210142987, '2.1 × 10⁸'], [105, 117332827, '1.2 × 10⁸']]) {
      await expect(amplitude).toHaveValue(String(stress));
      await expect(metrics).toContainText(readout);
      await expect(marker.locator('title')).toHaveText('Finite life');
      const d = await marker.locator('path').getAttribute('d');
      const x = Number(d.slice(1).split(' ')[0]);
      const expected = left + (Math.log10(cycles) - 3) / (Math.log10(5e8) - 3) * (right - left);
      expect(x).toBeCloseTo(expected, 3);
      await amplitude.press('ArrowRight');
    }
    for (let step = 0; step < 4; step += 1) await amplitude.press('ArrowLeft');
    await expect(amplitude).toHaveValue('90');
    await expect(metrics).toContainText('Beyond the 5 × 10⁸-cycle fit boundary');
    await expect(reading).toContainText('lower bound');
    await expect(marker.locator('circle')).toHaveAttribute('cx', String(right));
    await fatigue.getByText('Inspect S–N values').press('Enter');
    await expect(fatigue.getByRole('row', { name: '5 × 10⁸ 180 93' })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });

  test(`finite element and crack-growth examples match their lab readouts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme });
    const fem = await openLab(page, 'finite-element-fundamentals');
    const main = page.getByRole('main');
    await expect(main.getByText('Assemble a two-element uniform bar')).toBeVisible();
    await expect(main.locator('.katex-display').filter({ has: page.locator('annotation').filter({ hasText: /bmatrix/ }) })).toBeVisible();
    const metric = label => fem.locator('.lab-metrics > div').filter({ has: page.getByText(label, { exact: true }) }).locator('dd');
    await expect(metric('First element stress (constant)')).toHaveText('13.3 MPa');
    await expect(metric('Exact stress at first element midpoint')).toHaveText('13.3 MPa');
    await expect(metric('Exact stress at fixed root')).toHaveText('10.0 MPa');
    await expect(metric('Signed tip error')).toHaveText('-3.820%');
    await expect(fem.getByRole('img', { name: /Absolute tip displacement error/ })).toHaveAccessibleName(/3.8203 percent/);
    await fem.getByText('Inspect convergence table').press('Enter');
    await expect(fem.getByRole('columnheader', { name: 'Signed error (%)' })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await fem.getByRole('slider', { name: /Tip area/ }).press('End');
    await fem.getByRole('slider', { name: 'Number of elements' }).press('End');
    await expect(metric('Signed tip error')).toHaveText('0.000%');
    await expect(fem.getByText('No error to plot')).toBeVisible();
    const plate = await openLab(page, 'stress-concentration-and-fracture');
    await plate.getByRole('slider', { name: /Crack length/ }).press('Home');
    await plate.getByRole('slider', { name: /Remote tensile stress/ }).press('End');
    await expect(plate.locator('.lab-metrics')).toContainText('Yield stress reached');
    await expect(plate.locator('.lab-metrics')).not.toContainText('Below fracture toughness');
    const crack = await openLab(page, 'crack-growth-and-damage-tolerance');
    const range = crack.getByRole('slider', { name: /Stress range/ });
    await expect(crack.getByText(/The stress ratio is R = σmin\/σmax/)).toBeVisible();
    await expect(crack.locator('.lab-metrics')).toContainText('50 mm (model limit)');
    await expect(crack.locator('.lab-metrics')).toContainText('1.0 × 10⁶');
    for (let step = 0; step < 10; step += 1) await range.press('ArrowRight');
    await expect(crack.locator('.lab-metrics')).toContainText('28.2 mm (critical length)');
    await expect(crack.locator('.lab-metrics')).toContainText('2.8 × 10⁵');
    await range.press('Home');
    await expect(crack.locator('.lab-metrics')).toContainText('Below the range where this growth law applies');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

for (const colorScheme of ['light', 'dark']) {
  test(`beam responds to touch on Pixel 7 in ${colorScheme}`, async ({ browser, baseURL }) => {
    const device = devices['Pixel 7'];
    const page = await browser.newPage({ ...device, baseURL, colorScheme, reducedMotion: 'reduce' });
    try {
      const lab = await openLab(page, 'beam-deflection');
      const span = lab.getByRole('slider', { name: 'Span L' });
      const { width, height } = await span.boundingBox();
      await span.tap({ position: { x: width - 3, y: height / 2 } });
      await expect(span).toHaveValue('6');
      await expect(lab.locator('.lab-metrics').getByText('15.00 kN·m', { exact: true })).toBeVisible();
      await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(span).toHaveValue('4');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(device.viewport.width);
    } finally {
      await page.close();
    }
  });
}

test('read the cost crossing and a quarter-turn on Mohr’s circle by keyboard', async ({ page }) => {
  const cost = await openLab(page, 'manufacturing-processes');
  const batch = cost.getByRole('slider', { name: 'Batch size' });
  await batch.evaluate(input => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '888');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(cost.locator('.lab-metrics')).toContainText('-40 units');
  await batch.press('ArrowRight');
  await expect(cost.locator('.lab-metrics')).toContainText('5 units');
  await expect(cost.locator('.mech-takeaway')).toContainText('Casting costs 5 units less');
  const mohr = await openLab(page, 'combined-stress-and-yield-criteria');
  const turn = mohr.getByRole('slider', { name: /Element rotation/ });
  await turn.evaluate(input => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '45');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(mohr.locator('.lab-metrics')).toContainText('70.0, -50.0 MPa');
  await mohr.getByRole('button', { name: 'Turn to principal' }).press('Enter');
  await expect(mohr.locator('.lab-metrics')).toContainText('94.0, 0.0 MPa');
  await expect(mohr.getByText('Principal planes · τ = 0')).toBeVisible();
});
for (const width of [320, 375, 1280]) {
  for (const colorScheme of ['light', 'dark']) {
    test(`batch comparison keeps focus at ${width}px in ${colorScheme}`, async ({ browser, baseURL }) => {
      const page = await browser.newPage({ baseURL, colorScheme, hasTouch: true, reducedMotion: 'reduce', viewport: { width, height: 820 } });
      try {
        const lab = await openLab(page, 'manufacturing-processes');
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        const expand = page.getByRole('button', { name: 'Expand diagram' }).last();
        await expand.tap();
        const dialog = page.getByRole('dialog');
        await dialog.getByRole('button', { name: 'Zoom in on diagram' }).tap();
        await dialog.getByRole('region', { name: 'Expanded diagram' }).press('End');
        await page.keyboard.press('Escape');
        await expect(expand).toBeFocused();
        const slider = lab.getByRole('slider', { name: /Batch size/ });
        const bounds = await slider.boundingBox();
        await slider.tap({ position: { x: bounds.width - 3, y: bounds.height / 2 } });
        await expect(slider).toHaveValue('2000');
        await expect(lab.locator('.lab-metrics')).toContainText('50000 units');
        await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
        await expect(slider).toHaveValue('500');
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      } finally {
        await page.close();
      }
    });
  }
}
