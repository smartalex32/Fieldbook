import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { courseHref } from '../src/catalog.js';
import { labelProblems } from './fixtures/label-problems.js';
import { checkCourseExperience, expectLessonFigures } from './fixtures/course-experience.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

const courseId = 'advanced-materials-nanotechnology';
const course = catalog.coursesById.get(courseId);
const base = '/#course/' + courseId;

if (course) checkCourseExperience(courseId, { checkConsole: true });

test.describe('Advanced Materials lab acceptance', () => {
  test.skip(!course, 'The integration branch registers the course.');

  for (const width of [320, 1280]) {
    for (const theme of ['light', 'dark']) {
      test.describe(`${width}px ${theme} at 200% text`, () => {
        test.use({ viewport: { width, height: 850 }, colorScheme: theme, reducedMotion: 'reduce', hasTouch: width === 320 });

        test('every lab stays operable at its bounds and exposes exact values', async ({ page }) => {
          test.setTimeout(60_000);
          const errors = [];
          page.on('pageerror', error => errors.push(error.message));
          page.on('console', message => {
            if (message.type() === 'error') errors.push(message.text());
          });
          await page.goto(base + '/overview');
          const main = page.getByRole('main');
          await expect(main.getByRole('heading', { level: 1 })).toHaveText(course.title);
          await page.evaluate(() => {
            document.documentElement.style.fontSize = '200%';
          });

          for (const lesson of course.lessons.filter(lesson => lesson.lab)) {
            await test.step(lesson.id, async () => {
              await page.goto(base + '/' + lesson.id);
              const lab = main.getByRole('region', { name: course.labs[lesson.lab].title });
              const exact = lab.locator('summary').getByText('Inspect exact values');
              await expect(exact).toBeVisible();
              await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
              await expect(page.locator('html')).toHaveCSS('font-size', '32px');
              for (const slider of await lab.getByRole('slider').all()) {
                const initial = await slider.inputValue();
                await slider.press('Home');
                await expect(slider).toHaveValue(await slider.getAttribute('min'));
                await slider.press('End');
                await expect(slider).toHaveValue(await slider.getAttribute('max'));
                await expect(lab).not.toContainText(/\b(?:NaN|Infinity|undefined)\b/);
                const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
                if (width === 320) await reset.tap();
                else await reset.press('Enter');
                await expect(slider).toHaveValue(initial);
              }

              if (width === 320) await exact.tap();
              else await exact.press('Enter');
              const tableRegion = lab.getByRole('region', { name: 'Exact values' });
              await expect(tableRegion.getByRole('table')).toBeVisible();
              await tableRegion.press('End');
              if (await tableRegion.evaluate(element => element.scrollWidth > element.clientWidth)) {
                await expect.poll(() => tableRegion.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
                await tableRegion.press('Home');
                await expect.poll(() => tableRegion.evaluate(element => element.scrollLeft)).toBe(0);
              }
              await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
              const overflow = await lab.locator('svg[role="img"]').evaluateAll(figures => figures.flatMap(figure => {
                const view = figure.viewBox.baseVal;
                return [...figure.querySelectorAll('text')].flatMap(label => {
                  const box = label.getBoundingClientRect();
                  const bounds = figure.getBoundingClientRect();
                  if (bounds.width === 0 || bounds.height === 0 || !view.width) return [];
                  return box.left >= bounds.left - 0.5 && box.right <= bounds.right + 0.5 &&
                    box.top >= bounds.top - 0.5 && box.bottom <= bounds.bottom + 0.5 ? [] : [label.textContent];
                });
              }));
              expect(overflow).toEqual([]);
            });
          }
          expect(errors).toEqual([]);
        });
      });
    }
  }

  test('visible chart markers and decision states agree with the independent witnesses', async ({ page }) => {
    await page.goto(base + '/surface-area-at-small-scales');
    const surface = page.getByRole('region', { name: 'Expose surface at fixed volume' });
    await expect(surface.getByRole('slider', { name: 'Pieces along each edge' })).toHaveValue('2');
    await surface.getByRole('slider', { name: 'Separation' }).press('Home');
    await expect(surface.getByText('Pieces touching')).toBeVisible();
    await expect(surface.locator('circle[data-point-label="Selected area gain 1 times"]')).toBeVisible();
    await expect(surface.getByText('6.000e+4 nm²')).toBeVisible();
    await surface.getByRole('button', { name: /Separate/ }).click();
    await expect(surface.getByText('1.200e+5 nm²')).toBeVisible();
    await surface.getByRole('slider', { name: 'Pieces along each edge' }).press('Home');
    await expect(surface.locator('circle[data-point-label="Selected area gain 1 times"]')).toBeVisible();
    await surface.getByRole('slider', { name: 'Pieces along each edge' }).press('ArrowRight');
    await expect(surface.locator('circle[data-point-label="Selected area gain 2 times"]')).toBeVisible();
    await expect(surface.getByText('1.200e+8 m⁻¹')).toBeVisible();

    await page.goto(base + '/heat-and-charge-paths');
    const transport = page.getByRole('region', { name: 'Trace electrical and thermal resistance' });
    await expect(transport.locator('circle[data-point-label="Selected thermal total 600 K/W"]')).toBeVisible();
    const penalty = transport.getByRole('slider', { name: 'Contact multiplier' });
    await penalty.press('ArrowRight');
    await penalty.press('ArrowRight');
    await expect(transport.locator('circle[data-point-label="Selected thermal total 700 K/W"]')).toBeVisible();
    await expect(transport.getByText('30.0 mΩ')).toBeVisible();
    await expect(transport.getByText('×1.50')).toBeVisible();
    await expect(transport.getByText('×1.17')).toBeVisible();
    await expect(transport.getByText('Thermal · strip dominates')).toBeVisible();
    await expect(transport.getByText('Thermal resistance · contacts 29%')).toBeVisible();
    await expect(transport.getByText('Electrical resistance · contacts 67%')).toBeVisible();

    await page.goto(base + '/composite-load-sharing');
    const composite = page.getByRole('region', { name: 'Compare composite load sharing' });
    const metrics = composite.locator('.lab-metrics');
    await expect(metrics.getByText('49.80 GPa', { exact: true })).toHaveCount(2);
    await expect(composite.getByRole('img', { name: /Process estimate 49.80 GPa/ })).toBeVisible();
    await expect(metrics.getByText('4.92 GPa', { exact: true })).toBeVisible();
    const baseline = composite.locator('circle[data-point-label="Selected process estimate 49.80 GPa"]');
    await expect(baseline).toBeVisible();
    const initialY = await baseline.getAttribute('cy');
    await composite.getByRole('combobox', { name: 'Alignment' }).selectOption('planar');
    const transfer = composite.getByRole('slider', { name: 'Load-transfer factor' });
    for (let index = 0; index < 4; index++) await transfer.press('ArrowLeft');
    const adjusted = composite.locator('circle[data-point-label="Selected process estimate 12.60 GPa"]');
    await expect(adjusted).toBeVisible();
    expect(Number(await adjusted.getAttribute('cy'))).toBeGreaterThan(Number(initialY));
    await expect(composite.getByText('Below 35 GPa.')).toBeVisible();
    await composite.getByRole('combobox', { name: 'Alignment' }).selectOption('spatial');
    await composite.getByRole('slider', { name: 'Reinforcement modulus' }).press('Home');
    await transfer.press('Home');
    await expect(metrics.getByText('2.60 GPa', { exact: true })).toBeVisible();
    await expect(composite.getByRole('img', { name: /Process estimate 2.60 GPa/ })).toBeVisible();
    await expect(composite.getByText(/falls below the perfectly bonded solid comparison/)).toBeVisible();
    const fibre = composite.getByRole('slider', { name: 'Fibre volume in the solids' });
    await fibre.press('End');
    await expect(fibre).toHaveValue('60');

    await page.goto(base + '/quantum-confinement');
    const well = page.getByRole('region', { name: 'Compare confined energy levels' });
    await expect(well.locator('circle[data-point-label="Selected level 2 at 0.3760 eV"]')).toBeVisible();
    await expect(well.locator('circle[data-point-label="Selected level 1 at 0.0940 eV"]')).toBeVisible();
    await well.getByRole('slider', { name: 'Well width' }).press('End');
    const levelOne = well.locator('circle[data-point-label^="Selected level 1"]');
    const levelTwo = well.locator('circle[data-point-label^="Selected level 2"]');
    expect(Number(await levelOne.getAttribute('cy'))).toBeGreaterThan(Number(await levelTwo.getAttribute('cy')));
    await well.getByRole('slider', { name: 'Well width' }).press('Home');
    await expect(well.getByText('1.1281 eV', { exact: true })).toBeVisible();
    await expect(well.locator('circle[data-point-label="Selected level 2 at 1.5041 eV"]')).toBeVisible();
    const equation = page.locator('#concepts .equation-trigger').first();
    await equation.press('Enter');
    await expect(page.getByRole('tooltip')).toContainText('Well width in metres.');
    await page.keyboard.press('Escape');
    await expect(equation).toBeFocused();

    await page.goto(base + '/screen-material-options');
    const selection = page.getByRole('region', { name: 'Screen enclosure materials' });
    await expect(selection.getByText('Laminate is the lightest passing option.')).toBeVisible();
    await expect(selection.locator('g[data-candidate-result="Laminate passes"] circle')).toBeVisible();
    const panelGuide = selection.locator('line[data-index-guide="Panel equal-index guide"]');
    await expect(panelGuide).toBeVisible();
    const panelStart = await panelGuide.getAttribute('y1');
    await selection.getByRole('combobox', { name: 'Ideal index geometry' }).selectOption('tie');
    const tieGuide = selection.locator('line[data-index-guide="Tie equal-index guide"]');
    await expect(tieGuide).toBeVisible();
    expect(await tieGuide.getAttribute('y1')).not.toBe(panelStart);
    const retention = selection.getByRole('slider', { name: 'Minimum wet stiffness retention' });
    for (let index = 0; index < 5; index++) await retention.press('ArrowRight');
    await expect(selection.getByText('Metal is the lightest passing option.')).toBeVisible();
    for (let index = 0; index < 6; index++) await retention.press('ArrowRight');
    await expect(selection.getByText('No candidate passes all constraints.')).toBeVisible();
    await expect(tieGuide).toHaveCount(0);
    for (let index = 0; index < 6; index++) await retention.press('ArrowLeft');
    await expect(tieGuide).toBeVisible();
    await expect(selection.locator('g[data-candidate-result="Laminate fails"] path')).toBeVisible();
    await selection.getByRole('slider', { name: 'Maximum dry mass' }).press('Home');
    await expect(selection.getByText('No candidate passes all constraints.')).toBeVisible();
    await expect(selection.getByText('Passing dry mass')).toHaveCount(0);
    await expect(tieGuide).toHaveCount(0);
  });

  test('every orientation leads into the intended practice and direct route keeps the reading link', async ({ page }) => {
    for (const unit of course.curriculum.flatMap(group => group.units)) {
      const first = unit.lessons[0];
      const next = unit.lessons.find(lesson => !lesson.intro);
      const main = page.getByRole('main');
      await page.goto('/' + courseHref(course, first));
      const action = main.getByRole('link', { name: 'Next lesson' });
      await expect(action).toHaveAttribute('href', courseHref(course, unit.lessons[1]));
      await action.press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(unit.lessons[1].title);
      await page.goto('/' + courseHref(course, next));
      await expect((await openCourseUnits(page)).getByRole('link', { name: first.title, exact: true })).toHaveAttribute('href', courseHref(course, first));
    }
  });

  for (const [width, colorScheme] of [[320, 'light'], [375, 'dark']]) {
    test('all materials drawings fit with enlarged text at ' + width + 'px', async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      for (const lesson of course.lessons) {
        await test.step(lesson.title, async () => {
          await page.goto('/' + courseHref(course, lesson));
          await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
          await expectLessonFigures(page, lesson);
          if (lesson.lab) await expect(page.locator('.lab-stage-plot').first()).toBeVisible();
          await page.evaluate(async () => {
            document.documentElement.style.fontSize = '200%';
            await document.fonts.ready;
          });
          // Measure rendered positions, including translations inside the drawing.
          const svg = page.locator('.static-illustration > svg, .experiment svg:visible');
          await expect(svg.first()).toBeVisible();
          await expect.poll(() => svg.evaluateAll(labelProblems)).toEqual([]);
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        });
      }
    });
  }
});

test('materials prompts change visible values and reset on a narrow phone', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 375, height: 820 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  for (const [id, initial, next, action, index = 0] of [
    ['thickness', '1015 GPa', '680 GPa', 33],
    ['squares', '90.00 Ω', '45.00 Ω', 'End', 1],
    ['supports', '1.00 W', '0.40 W', 'Home'],
    ['filter', '+2 points', '-13 points', '30'],
    ['electrode', '200.00 mAh/g', '150.00 mAh/g', 'End'],
    ['repairs', '6 MJ', '0 MJ', 6],
  ]) {
    const lesson = course.lessons.find(item => item.lab === id);
    await page.goto('/' + courseHref(course, lesson));
    const lab = page.locator('.experiment');
    const metrics = lab.locator('.lab-metrics dd').last();
    await expect(metrics).toContainText(initial);
    const control = lab.getByRole('slider').nth(index);
    if (typeof action === 'number') {
      for (let i = 0; i < action; i++) await control.press('ArrowRight');
    } else if (id === 'filter') {
      await lab.getByRole('combobox').selectOption(action);
    } else {
      await control.press(action);
    }
    await expect(metrics).toContainText(next);
    if (id === 'repairs') {
      await expect(lab).toContainText('Both use the same energy.');
      for (let i = 0; i < 3; i++) await control.press('ArrowRight');
      await expect(lab).toContainText('Replacing panels saves 3 MJ.');
    }
    await expect.poll(() => lab.locator('svg:visible').evaluateAll(labelProblems)).toEqual([]);
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(metrics).toContainText(initial);
  }
});

test('counting and phase steps keep the complete result distinct from the current step', async ({ page }) => {
  const lab = page.locator('.experiment');
  await page.goto(base + '/bonds-and-repeat-cells');
  await expect(lab.getByText('Nothing counted yet')).toBeVisible();
  await lab.getByRole('combobox').selectOption('face');
  await lab.getByRole('button', { name: 'Reset playback' }).press('Enter');
  const step = lab.getByRole('button', { name: 'Count next' });
  const metrics = lab.locator('.lab-metrics');
  await expect(metrics).toContainText('Counting…');
  await expect(lab).not.toContainText('4 atoms per conventional cell');
  await step.press('Enter');
  await expect(metrics).toContainText('Counting…');
  await expect(lab.getByRole('img', { name: /Running total 1 atom per cell/ })).toBeVisible();
  await step.press('Enter');
  await expect(lab.getByRole('img', { name: /Running total 4 atoms per cell/ })).toBeVisible();
  await expect(metrics).toContainText('4 atoms per conventional cell');
  for (const structure of ['body', 'simple', 'graphene']) {
    await lab.getByRole('combobox').selectOption(structure);
    await expect.poll(() => lab.locator('svg:visible').evaluateAll(labelProblems)).toEqual([]);
  }

  await page.goto(base + '/carbon-forms-and-oxide');
  for (const form of ['stack', 'tube', 'oxide', 'reduced']) {
    await lab.getByRole('combobox').selectOption(form);
    await expect.poll(() => lab.locator('svg:visible').evaluateAll(labelProblems)).toEqual([]);
    if (form === 'stack') {
      await expect(lab.locator('.lab-metrics dd').last()).toHaveText('3 shown');
      await expect(lab.getByText('3 sheets · 2 gaps to cross')).toBeVisible();
      const gapToRowRatio = await lab.locator('svg.materials-schematic').first().evaluate(svg => {
        const rows = [...new Set([...svg.querySelectorAll('circle')].map(site => site.getBoundingClientRect().y))]
          .sort((a, b) => a - b);
        const gaps = rows.slice(1).map((y, i) => y - rows[i]).sort((a, b) => b - a);
        return gaps[1] / gaps[2];
      });
      expect(gapToRowRatio).toBeGreaterThanOrEqual(2);
    }
  }

  await page.goto(base + '/quantum-confinement');
  const well = lab.getByRole('img', { name: /Hard-wall well/ });
  const markers = lab.locator('[data-point-label^="Selected level"]');
  await expect(markers).toHaveCount(2);
  const spacing = () => markers.evaluateAll(points =>
    Math.abs(points[0].cy.baseVal.value - points[1].cy.baseVal.value));
  const initialSpacing = await spacing();
  await lab.getByRole('slider', { name: 'Well width' }).press('Home');
  await expect.poll(spacing).toBeCloseTo(4 * initialSpacing);
  const density = well.locator('polygon').first();
  const profile = await density.getAttribute('points');
  const next = lab.getByRole('button', { name: 'Advance phase' });
  const second = well.locator('polyline').last();
  const initial = await second.getAttribute('points');
  await next.press('Enter');
  await next.press('Enter');
  await expect(lab).toContainText('Level 1 phase 45°');
  await expect(second).not.toHaveAttribute('points', initial);
  await expect(density).toHaveAttribute('points', profile);
  await next.press('Enter');
  await next.press('Enter');
  await expect(lab).toContainText('Level 1 phase 90°');
  await expect(density).toHaveAttribute('points', profile);
  const heights = await well.locator('polyline').first().evaluate(line =>
    Array.from(line.points, point => point.y));
  expect(new Set(heights).size).toBe(1);
});
