import { expect, test } from '@playwright/test';
import { definitions } from '../src/courses.js';
import course from '../src/courses/fluid-dynamics-computational-fluid-dynamics/course.js';

const route = '/#course/' + course.id + '/';
const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const labLessons = lessons.filter(lesson => lesson.lab);
const figureLessons = lessons.filter(lesson => lesson.illustration !== false);
const labAt = (page, id) => page.getByRole('region', { name: course.labs[id].title, exact: true });
const metric = (lab, key) => lab.getByRole('term').filter({ hasText: new RegExp('^' + key + '$') }).locator('..').getByRole('definition');
const series = (lab, name) => lab.locator('polyline[data-series="' + name + '"]');

test.skip(!definitions.some(definition => definition.id === course.id), 'The course needs its Batch 17 integration registration.');

test('course routes, preparation, exercises and independently persisted scores', async ({ page }) => {
  await page.goto(route + 'overview');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: course.title, exact: true })).toBeVisible();
  await main.getByRole('link', { name: 'Start course' }).press('Enter');
  await expect(page).toHaveURL(/flow-case-briefing$/);
  await main.getByRole('button', { name: 'Expand diagram' }).first().press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(main.getByRole('button', { name: 'Expand diagram' }).first()).toBeFocused();

  for (const { lessons: [intro, first] } of units) {
    await page.goto(route + intro.id);
    await expect(main.getByRole('heading', { name: intro.title, exact: true })).toBeVisible();
    await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
    await expect(page).toHaveURL(route + first.id);
    await page.goto(route + first.id);
    await expect(main.getByRole('link', { name: 'Previous', exact: true })).toHaveAttribute('href', route.slice(1) + intro.id);
    await expect(main.getByRole('heading', { name: 'Worked examples' })).toBeVisible();
    await main.getByRole('button', { name: 'Reveal answer' }).first().press('Enter');
    await expect(main.getByRole('button', { name: 'Hide answer' })).toBeVisible();
  }

  for (const lesson of lessons) {
    await page.goto(route + lesson.id);
    await expect(main.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
    await expect(main.locator('.katex-error')).toHaveCount(0);
  }

  await page.goto(route + 'material-derivative');
  await main.locator('.equation-trigger').filter({ has: page.locator('annotation', { hasText: 'Du/Dt' }) }).first().press('Enter');
  await expect(page.getByText('Equation terms', { exact: true })).toBeVisible();
  await expect(page.locator('.equation-legend')).toContainText('Axial velocity in metres per second.');
  await page.keyboard.press('Escape');

  await page.goto(route + 'sources');
  await expect(main.getByRole('heading', { name: 'Fluid dynamics and CFD sources' })).toBeVisible();
  await main.getByText('Public benchmarks and provenance', { exact: true }).press('Enter');
  await expect(main.getByRole('link', { name: /Current benchmark index/ })).toHaveAttribute('href', 'https://tmbwg.github.io/turbmodels/');
  await page.goto(route + 'reference');
  await main.getByRole('searchbox', { name: 'Search the glossary' }).fill('streakline');
  await expect(main.getByText('The current locations of parcels that have passed through a fixed point.')).toBeVisible();

  await page.goto(route + 'assessment/internal-flow-review');
  const unitForm = main.locator('form');
  for (const name of ['Use twice the speed', 'One quarter', '2300 Pa']) {
    await unitForm.getByRole('radio', { name, exact: true }).check();
  }
  await unitForm.getByRole('button', { name: 'Check answers' }).press('Enter');
  await expect(unitForm.getByRole('status')).toContainText('3 of 3 correct.');
  await page.reload();
  await expect(unitForm.getByText('Latest result: 3 of 3 correct.')).toBeVisible();

  await page.goto(route + 'assessment/station-flow-brief');
  await expect(main.getByRole('heading', { name: 'Evidence to include' })).toBeVisible();
  const capstoneForm = main.locator('form');
  await expect(capstoneForm.getByRole('button', { name: 'Check answers' })).toBeDisabled();
  await expect(main.getByText(/A justified decision to withhold a validation error/)).toBeVisible();
  for (const name of ['19.2 Pa', 'Ideal surface pressure coefficient', '40 steps', 'Compare predicted arrival time with a new timed trace at the same flow']) {
    await capstoneForm.getByRole('radio', { name, exact: true }).check();
  }
  await capstoneForm.getByRole('button', { name: 'Check answers' }).press('Enter');
  await expect(capstoneForm.getByRole('status')).toHaveText('4 of 4 correct.');
});

test('the signed cell balance is taught and scored with outward flux positive', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto(route + 'three-discretizations');
  await expect(main.getByText('the sum of signed outward face fluxes equals the integrated source', { exact: true })).toBeVisible();
  await expect(main.getByRole('heading', { name: 'Finite volume · Close the signed balance' })).toBeVisible();
  await expect(main.getByRole('heading', { name: 'Finite element · Assemble a weighted source' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'integrals and net change', exact: true }))
    .toHaveAttribute('href', '#course/applied-engineering-mathematics/accumulation-and-balance');

  await page.goto(route + 'assessment/discrete-models-review');
  const form = main.locator('form');
  for (const name of [
    'Move the outer boundary while preserving the near-body mesh',
    'Set the sum of signed outward face fluxes equal to the integrated cell source',
    'Increase outflow by 0.03 kg/s',
    'Wall distance in viscous units',
  ]) {
    await form.getByRole('radio', { name, exact: true }).check();
  }
  await form.getByRole('button', { name: 'Check answers' }).press('Enter');
  await expect(form.getByRole('status')).toContainText('4 of 4 correct.');
  await expect(form.getByText(/the sum of outward fluxes minus the integrated source/)).toBeVisible();
  await page.reload();
  await expect(form.getByText('Latest result: 4 of 4 correct.')).toBeVisible();
});

test('external comparisons identify their point values, conditions and original sources', async ({ page }) => {
  await page.goto(route + 'solver-benchmark-workflows');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Read the upper-surface pressure at 10°' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'digitised pressure file' })).toHaveAttribute('href',
    'https://tmbwg.github.io/turbmodels/NACA0012_validation/CP_Gregory_expdata.dat');
  await expect(main.getByText(/0\.515284.*figure 4\(c\).*2\.88 million/)).toBeVisible();
  await expect(main.getByText(/0\.00153.*0\.00149.*\+0\.00004/)).toBeVisible();
  const references = main.getByRole('region', { name: 'Lesson references' });
  await expect(references.getByRole('link', { name: /turb_naca0012\.cfg/ })).toHaveAttribute('href', /turb_naca0012\.cfg$/);
  await expect(references.getByRole('link', { name: /WIND skin-friction output/ })).toHaveAttribute('href', /fplam01\/cf\.d$/);
  await expect(references.getByRole('link', { name: /Blasius skin-friction reference/ })).toHaveAttribute('href', /fplam\/cf\.blasius$/);
});

test('the thinnest plate profile keeps separate velocity arrows', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto(route + 'wall-layers-and-separation');
  const lab = labAt(page, 'wall-layer');
  await lab.getByRole('slider', { name: /Freestream speed/ }).press('End');
  await lab.getByRole('slider', { name: /Plate station/ }).press('Home');
  await expect(metric(lab, 'Approximate 99% thickness')).toContainText('0.559 mm');
  const plate = lab.getByRole('img', { name: /Side view of a smooth plate/ });
  const reading = plate.getByText('δ₉₉ 0.56 mm', { exact: true });
  const station = plate.getByText('x 0.05 m', { exact: true });
  await expect(reading).toBeVisible();
  expect(await reading.getAttribute('x')).toBe(await station.getAttribute('x'));
  const heads = await plate.locator('polygon[fill="var(--chart-secondary)"]').evaluateAll(arrows =>
    arrows.map(arrow => {
      const { top, bottom } = arrow.getBoundingClientRect();
      return { top, bottom };
    }).sort((a, b) => a.top - b.top));
  expect(heads.length).toBeGreaterThan(1);
  for (let i = 1; i < heads.length; i++) expect(heads[i].top).toBeGreaterThan(heads[i - 1].bottom);
});

test('known values appear in pressure and transport charts and all three methods refine', async ({ page }) => {
  await page.goto(route + 'laminar-pipe-reference');
  let lab = labAt(page, 'pipe-profile');
  await expect(metric(lab, 'Pressure loss')).toHaveText('19.20 Pa');
  const pressureLine = series(lab, 'Poiseuille pressure');
  await expect(pressureLine).toBeVisible();
  const pressurePoints = await pressureLine.getAttribute('points');
  const [[inletX, inletY], [outletX, outletY]] = pressurePoints.split(' ').map(point => point.split(',').map(Number));
  expect(inletX).toBeLessThan(outletX);
  expect(inletY).toBeLessThan(outletY);
  const pipeSpeed = lab.getByRole('slider', { name: 'Mean pipe speed (m/s)' });
  await pipeSpeed.press('Home');
  await expect(metric(lab, 'Pressure loss')).toHaveText('9.60 Pa');
  await expect(pressureLine).not.toHaveAttribute('points', pressurePoints);
  await pipeSpeed.press('End');
  await expect(metric(lab, 'Reynolds number')).toHaveText('8000');
  const bore = lab.getByRole('slider', { name: 'Bore diameter (mm)' });
  await bore.press('Home');
  await expect(lab.locator('.cfd-status')).toContainText('Transition');
  await expect(metric(lab, 'Pressure loss')).toHaveText('Undetermined in transition');
  await expect(pressureLine).toHaveCount(0);
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(metric(lab, 'Pressure loss')).toHaveText('19.20 Pa');

  await page.goto(route + 'three-discretizations');
  lab = labAt(page, 'method-comparison');
  const lines = ['Exact sine', 'Finite difference', 'Finite volume', 'Finite element'].map(name => series(lab, name));
  for (const line of lines) await expect(line).toBeVisible();
  const error = Number.parseFloat(await metric(lab, 'Finite difference RMS profile error').textContent());
  const volumePath = await lines[2].getAttribute('points');
  await lab.getByRole('combobox', { name: 'Intervals or cells' }).selectOption('32');
  await expect.poll(async () => Number.parseFloat(await metric(lab, 'Finite difference RMS profile error').textContent())).toBeLessThan(error / 50);
  await expect(lines[2]).not.toHaveAttribute('points', volumePath);

  await page.goto(route + 'time-steps-and-cfl');
  lab = labAt(page, 'tracer-transport');
  await expect(metric(lab, 'Time step')).toHaveText('0.050 s');
  await expect(metric(lab, 'Signed mass')).toHaveText('0.800000 kg');
  await expect(metric(lab, 'Highest value')).toHaveText('0.92165 kg/m³');
  const exact = series(lab, 'Exact cell averages');
  const computed = series(lab, 'Computed cell averages');
  await expect(exact).toBeVisible();
  await expect(computed).toBeVisible();
  const exactlyShifted = await exact.getAttribute('points');
  await expect(computed).not.toHaveAttribute('points', exactlyShifted);
  const courant = lab.getByRole('slider', { name: 'Courant number (cell widths travelled per step)' });
  for (let i = 0; i < 10; i++) await courant.press('ArrowRight');
  await expect(lab.getByRole('combobox', { name: 'Transport scheme' })).toHaveCount(0);
  await expect(metric(lab, 'Upwind numerical diffusivity')).toHaveCount(0);
  await page.goto(route + 'numerical-diffusion');
  for (let i = 0; i < 10; i++) await courant.press('ArrowRight');
  await expect(metric(lab, 'Upwind numerical diffusivity')).toHaveText('0.0000 m²/s');
  await expect(metric(lab, 'RMS error')).toHaveText('0.00000 kg/m³');
  await lab.getByRole('combobox', { name: 'Transport scheme' }).selectOption('centred');
  await courant.press('End');
  await lab.getByRole('slider', { name: 'Requested time steps' }).press('End');
  await expect(lab.locator('.cfd-status')).toContainText('Amplitude limit reached at step 26');
  await expect(metric(lab, 'Upwind numerical diffusivity')).toHaveCount(0);
});

test('hatching shows the size and position of the visible tracer undershoot', async ({ page }) => {
  await page.goto(route + 'numerical-diffusion');
  const lab = labAt(page, 'tracer-transport');
  await lab.getByRole('combobox', { name: 'Transport scheme' }).selectOption('laxWendroff');
  await expect(metric(lab, 'Lowest value')).toHaveText('-0.18845 kg/m³');
  const channel = lab.getByRole('img', { name: /^Periodic channel/ });
  const marks = channel.locator('rect[fill^="url("]');
  await expect(marks).toHaveCount(5);
  const cells = await marks.evaluateAll(nodes => {
    const start = nodes[0].ownerSVGElement.querySelector('rect').x.baseVal.value;
    return nodes.map(node => ({
      index: Math.round((node.x.baseVal.value - start) / node.width.baseVal.value),
      opacity: Number(node.getAttribute('fill-opacity')),
    }));
  });
  expect(cells.map(cell => cell.index)).toEqual([8, 9, 13, 14, 15]);
  expect(cells[3].opacity).toBeGreaterThan(cells[0].opacity);
  expect(cells[3].opacity).toBeLessThan(1);
});

test('three-grid fit and decision disappear for an indeterminate sequence', async ({ page }) => {
  await page.goto(route + 'residuals-and-refinement');
  const lab = labAt(page, 'grid-refinement');
  await expect(metric(lab, 'Observed order')).toHaveText('2.000');
  await expect(metric(lab, 'Extrapolated pressure')).toHaveText('10.000 Pa');
  await expect(lab.getByText('Tolerance · 0.20 Pa', { exact: true })).toBeVisible();
  await expect(metric(lab, 'Fine-grid convergence index')).toHaveText('0.3117%');
  await expect(lab.locator('.cfd-status')).toContainText('Outside the teaching tolerance');
  await expect(lab.locator('circle[data-reading^="Pressure at spacing"]')).toHaveCount(3);
  const fine = lab.locator('circle[data-reading="Pressure at spacing 1"]');
  const priorY = await fine.getAttribute('cy');
  const fit = series(lab, 'Richardson curve');
  await expect(fit).toBeVisible();

  const benchmark = lab.getByRole('slider', { name: 'Teaching benchmark pressure (Pa)' });
  for (let i = 0; i < 7; i++) await benchmark.press('ArrowLeft');
  await expect(lab.locator('.cfd-status')).toContainText('Within the teaching tolerance');

  const preset = lab.getByRole('combobox', { name: 'Pressure refinement sequence' });
  for (const value of ['equal', 'oscillatory']) {
    await preset.selectOption(value);
    await expect(fine).not.toHaveAttribute('cy', priorY);
    await expect(lab.locator('.cfd-status')).toContainText('Order is indeterminate');
    await expect(metric(lab, 'Observed order')).toHaveCount(0);
    await expect(metric(lab, 'Gauge-selection comparison')).toHaveCount(0);
    await expect(fit).toHaveCount(0);
  }
});

for (const width of [320, 1280]) {
  test.describe(width + 'px lab layout', () => {
    test.use({ viewport: { width, height: 780 }, isMobile: width === 320, hasTouch: width === 320 });
    for (const theme of ['light', 'dark']) {
      test('lab placements and exact values fit with 200% text in ' + theme, async ({ page }) => {
        test.setTimeout(60_000);
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await page.addInitScript(() => {
          document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = '200%'; });
        });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => {
          if (message.type() === 'error') errors.push(message.text());
        });

        for (const lesson of figureLessons) {
          await page.goto(route + lesson.id);
          const drawings = page.locator('.static-illustration > svg');
          await expect(drawings).toHaveCount(1 + Object.values(lesson.conceptFigures).flat().length);
          const failures = await drawings.evaluateAll(async svgs => {
            await document.fonts.ready;
            const problems = [];
            for (const svg of svgs) {
              const bounds = svg.getBoundingClientRect();
              const labels = [...svg.querySelectorAll('text')];
              if (!labels.length) problems.push('Missing labels');
              const seen = [];
              for (const text of labels) {
                const box = text.getBoundingClientRect();
                const size = parseFloat(getComputedStyle(text).fontSize) * text.getScreenCTM().d;
                if (size < 10 || box.left < bounds.left - 1 || box.top < bounds.top - 1 ||
                  box.right > bounds.right + 1 || box.bottom > bounds.bottom + 1) problems.push(text.textContent);
                for (const other of seen) {
                  if (Math.min(box.right, other.right) - Math.max(box.left, other.left) > 1 &&
                    Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top) > 2) problems.push('Overlap at ' + text.textContent);
                }
                seen.push(box);
              }
            }
            return problems;
          });
          expect(failures, lesson.id).toEqual([]);
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: lesson.id }).toBe(width);
        }

        for (const lesson of labLessons) {
          await page.goto(route + lesson.id);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          await expect(page.locator('html')).toHaveCSS('font-size', '32px');
          const lab = labAt(page, lesson.lab);
          await expect(lab.getByRole('img').first()).toBeVisible();

          for (const slider of await lab.getByRole('slider').all()) {
            await slider.press('Home');
            await expect(slider).toBeFocused();
            await slider.press('End');
            await expect(slider).toBeFocused();
          }
          await expect(lab).not.toContainText(/NaN|Infinity|undefined/);
          const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
          await reset.press('Enter');

          for (const summary of await lab.getByText('Inspect exact values', { exact: true }).all()) {
            if (width === 320 && lesson.lab === 'flow-traces') await summary.tap();
            else await summary.press('Enter');
          }
          const table = lab.getByRole('table').first();
          await expect(table).toBeVisible();
          await expect(table.getByRole('columnheader').first()).toBeVisible();
          const tableRegion = table.locator('..');
          await tableRegion.press('End');
          await expect(tableRegion).toBeFocused();
          const scrollEnd = await tableRegion.evaluate(region => region.scrollWidth - region.clientWidth);
          if (scrollEnd > 0) {
            await expect.poll(() => tableRegion.evaluate(region => region.scrollLeft)).toBe(scrollEnd);
            await tableRegion.press('Home');
            await expect.poll(() => tableRegion.evaluate(region => region.scrollLeft)).toBe(0);
          }
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: lesson.id }).toBe(width);
        }
        expect(errors).toEqual([]);
      });
    }
  });
}

test.describe('phone touch input', () => {
  test.use({ viewport: { width: 320, height: 740 }, isMobile: true, hasTouch: true });

  test('tracer buttons retain focus at zero and slider taps reach both ends', async ({ page }) => {
    await page.goto(route + 'numerical-diffusion');
    const lab = labAt(page, 'tracer-transport');
    const steps = lab.getByRole('slider', { name: 'Requested time steps' });
    await steps.scrollIntoViewIfNeeded();
    const { width, height } = await steps.boundingBox();
    await steps.tap({ position: { x: 2, y: height / 2 } });
    await expect(steps).toHaveValue('0');
    const previous = lab.getByRole('button', { name: 'Previous step' });
    await previous.press('Enter');
    await expect(previous).toBeFocused();
    await expect(previous).toHaveAttribute('aria-disabled', 'true');
    await expect(steps).toHaveValue('0');
    await steps.tap({ position: { x: width - 2, y: height / 2 } });
    await expect(steps).toHaveValue('40');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(steps).toHaveValue('20');
    await lab.getByText('Inspect exact values', { exact: true }).tap();
    await expect(lab.getByRole('table')).toBeVisible();
  });
});

test('the new comparisons update their readings and reset from both extremes', async ({ page }) => {
  for (const [id, low, high, start] of [
    ['nozzle-area', '1.20 m/s', '0.30 m/s', '0.60 m/s'],
    ['balance-outlet', '+0.04 kg/s', '-0.04 kg/s', '+0.02 kg/s'],
    ['dispersion', '0.447 m', '1.265 m', '0.632 m'],
    ['grid-cost', '80 MB', '5120 MB', '640 MB'],
    ['flap-motion', '10.00 mm left', '18.00 mm left', '15.00 mm left'],
  ]) {
    await page.goto(route + lessons.find(lesson => lesson.lab === id).id);
    const lab = labAt(page, id);
    const drawing = lab.getByRole('img');
    await expect(drawing).toContainText(start);
    for (const [key, reading] of [['Home', low], ['End', high]]) {
      if (id === 'grid-cost') await lab.getByRole('combobox').selectOption(key === 'Home' ? '1' : '4');
      else await lab.getByRole('slider').press(key);
      await expect(drawing).toContainText(reading);
      await lab.locator('.lab-reset').press('Enter');
      await expect(drawing).toContainText(start);
    }
  }
});

test('each pipe lesson exposes only the controls and graphs it explains', async ({ page }) => {
  const lab = labAt(page, 'pipe-profile');
  for (const lesson of ['reynolds-and-similarity', 'laminar-pipe-reference']) {
    await page.goto(route + lesson);
    await expect(lab.getByRole('slider')).toHaveCount(2);
    await expect(lab).not.toContainText(/Haaland|Darcy/);
    await expect(series(lab, 'Poiseuille velocity')).toHaveCount(lesson === 'laminar-pipe-reference' ? 1 : 0);
  }
  await page.goto(route + 'pipe-loss-budget');
  const straight = await metric(lab, 'Straight loss').textContent();
  const k = lab.getByRole('slider', { name: 'Combined fitting K' });
  for (let i = 0; i < 8; i++) await k.press('ArrowRight');
  await expect(metric(lab, 'Straight loss')).toHaveText(straight);
  await expect(metric(lab, 'Fitting loss')).toHaveText('100.00 Pa');
  const speed = lab.getByRole('slider', { name: 'Mean pipe speed (m/s)' });
  for (let i = 0; i < 20; i++) await speed.press('ArrowLeft');
  await expect(metric(lab, 'Fitting loss')).toHaveText('36.00 Pa');
  await expect(metric(lab, 'Total loss')).toHaveText('Undetermined in transition');
});

test('the gas lesson opens its own experiment without plate controls', async ({ page }) => {
  await page.goto(route + 'compressibility-and-mach');
  const lab = labAt(page, 'gas-ratios');
  await expect(lab.getByRole('slider')).toHaveCount(1);
  await expect(lab.getByRole('combobox')).toHaveCount(0);
});

test('flow speed changes the paused velocity arrows without changing the pressure coefficient', async ({ page }) => {
  await page.goto(route + 'pressure-drag-and-lift');
  const speed = page.getByRole('slider', { name: /Cylinder freestream speed/ });
  const vector = page.locator('[data-vector="1"] polygon');
  const curve = series(page, 'Cylinder pressure coefficient');
  await speed.press('Home');
  const start = await vector.getAttribute('points');
  const profile = await curve.getAttribute('points');
  await speed.press('End');
  await expect(vector).not.toHaveAttribute('points', start);
  await expect(curve).toHaveAttribute('points', profile);
});
