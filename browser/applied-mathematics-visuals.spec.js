import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { outsideAxes } from './fixtures/outside-axes.js';
import { labelProblems } from './fixtures/label-problems.js';

const domain = catalog.domains.find(item => item.id === 'applied-mathematics');

test.describe('Applied Mathematics at the narrowest phone width', () => {
  test.describe.configure({ mode: 'parallel' });
  test.use({ viewport: { width: 320, height: 740 }, hasTouch: true, colorScheme: 'dark', reducedMotion: 'reduce' });

  for (const course of domain.courses) {
    test(course.title + ' keeps the lesson diagrams and lab labels readable', { tag: '@course:' + course.id }, async ({ page }) => {
      test.setTimeout(90_000);
      for (const lesson of course.lessons) {
        const figure = course.Illustration && lesson.illustration !== false;
        if (!lesson.lab && !figure) continue;
        await test.step(lesson.title, async () => {
          await page.goto('/' + courseHref(course, lesson));
          await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
          if (figure) {
            if (lesson.conceptFigures) await expectLessonFigures(page, lesson);
            else await expect(page.locator('.static-illustration > svg')).toBeVisible();
          }
          if (lesson.lab) {
            const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
            await expect(lab.locator('.lab-stage-plot:visible')).not.toHaveCount(0);
          }
          await page.evaluate(() => document.fonts.ready);
          const drawings = page.locator('.static-illustration > svg:visible, .experiment svg:visible');
          await expect.poll(() => drawings.evaluateAll(labelProblems)).toEqual([]);
          expect(await drawings.evaluateAll(outsideAxes, { nested: true, ignoreClipped: true })).toEqual([]);
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        });
      }
    });
  }

  test('the three-cluster spectrum keeps every vertex label inside the drawing',
    { tag: '@course:graph-theory-network-science' }, async ({ page }) => {
      await page.goto('/#course/graph-theory-network-science/spectral-partitioning');
      const lab = page.locator('.experiment');
      await lab.getByRole('combobox', { name: 'Graph family' }).selectOption('three');
      await expect(lab.locator('svg').getByText('B2', { exact: true })).toBeVisible();
      await expect.poll(() => lab.locator('svg:visible').evaluateAll(labelProblems)).toEqual([]);
    });

  test('changing capacity constraints keeps their labels clear of the axes',
    { tag: '@course:optimization-operations-research' }, async ({ page }) => {
      await page.goto('/#course/optimization-operations-research/feasibility');
      const lab = page.locator('.experiment');
      await lab.getByRole('slider', { name: 'Minimum total (batches)' }).press('End');
      await expect(lab.getByText('Empty · no feasible mix')).toBeVisible();
      await expect.poll(() => lab.locator('svg:visible').evaluateAll(labelProblems)).toEqual([]);
      await lab.getByRole('slider', { name: 'Minimum total (batches)' }).press('Home');
      await lab.getByRole('slider', { name: 'Maximum repairs (batches)' }).press('Home');
      await expect(lab.getByText(/Feasible segment · no area/)).toBeVisible();
      await expect.poll(() => lab.locator('svg:visible').evaluateAll(labelProblems)).toEqual([]);
    });

  test('the alert comparison switches denominators and resets by touch',
    { tag: '@course:probability-statistics-data-analysis' }, async ({ page }) => {
      await page.goto('/#course/probability-statistics-data-analysis/conditional-probability');
      const lab = page.locator('.experiment');
      const prevalence = lab.getByRole('slider', { name: 'Fault prevalence (%)' });
      const share = lab.getByRole('img', { name: /of expected alerts/ });
      await expect(share).toHaveAccessibleName(/^26\.9%/);
      await prevalence.press('Home');
      await expect(share).toHaveAccessibleName(/^0\.0%/);
      await prevalence.press('End');
      await expect(share).toHaveAccessibleName(/^100\.0%/);
      await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(prevalence).toHaveValue('2');
      await expect(share).toHaveAccessibleName(/^26\.9%/);
    });
});

test('the phasor clock advances both views and cancellation has no phase',
  { tag: '@course:applied-engineering-mathematics' }, async ({ page }) => {
    await page.goto('/#course/applied-engineering-mathematics/phasors-and-phase');
    const lab = page.locator('.experiment');
    const vectors = lab.getByRole('img', { name: /Head-to-tail/ });
    const cursor = lab.getByRole('img', { name: /vibration contributions/ }).locator('circle');
    const start = await cursor.getAttribute('cx');
    await lab.getByRole('button', { name: 'Step', exact: true }).press('Enter');
    await expect(vectors).toHaveAccessibleName(/0\.05 s/);
    await expect(cursor).not.toHaveAttribute('cx', start);
    await lab.getByRole('slider', { name: 'Relative phase (°)' }).press('End');
    await expect(vectors).toHaveAccessibleName(/Horizontal sum 0\.00 mm/);
    await expect(lab.locator('dd').filter({ hasText: /^Undefined$/ })).toBeVisible();
    await lab.getByRole('button', { name: 'Reset playback' }).click();
    await expect(cursor).toHaveAttribute('cx', start);
    await expect(lab.getByText('Cancellation', { exact: true })).toBeVisible();
  });

test('the capped outlet meets the flow limit with about four centimetres of depth left',
  { tag: '@course:applied-engineering-mathematics' }, async ({ page }) => {
    await page.goto('/#course/applied-engineering-mathematics/choosing-a-model');
    const lab = page.locator('.experiment');
    const inflow = lab.getByRole('slider', { name: 'Pulse inflow (m³/s)' });
    for (let i = 0; i < 3; i++) await inflow.press('ArrowRight');
    await expect(inflow).toHaveValue('0.65');
    const section = lab.getByRole('img', { name: /Basin section/ });
    await expect(section).toHaveAccessibleName(/300 seconds.*Capped depth 1\.1558 m, flow 0\.400/);
    await expect(lab.getByText(/0\.0442 m below the depth limit/)).toBeVisible();
    await lab.getByRole('button', { name: 'Reset playback' }).click();
    await expect(section).toHaveAccessibleName(/0 seconds.*Capped depth 0\.2000 m/);
    await expect(inflow).toHaveValue('0.65');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
    await expect(inflow).toHaveValue('0.5');
    await expect(section).toHaveAccessibleName(/300 seconds.*Capped depth 0\.8227 m/);
  });

test('at zero radius changing the input direction cannot recover an azimuth',
  { tag: '@course:coordinate-systems-transformations' }, async ({ page }) => {
    await page.goto('/#course/coordinate-systems-transformations/cartesian-and-polar');
    const lab = page.locator('.experiment');
    await lab.getByRole('slider', { name: 'Planar radius (m)' }).press('Home');
    await lab.getByRole('slider', { name: 'Mathematical azimuth (°)' }).press('End');
    await expect(lab.locator('dd').filter({ hasText: /^Undefined$/ })).toHaveCount(2);
    await expect(lab.getByText(/there is no unique direction/)).toBeVisible();
  });

test('a square offers both diagonals while its mesh contains just two triangles',
  { tag: '@course:computational-geometry' }, async ({ page }) => {
    await page.goto('/#course/computational-geometry/delaunay-triangulations');
    const lab = page.locator('.experiment');
    const site = lab.getByRole('slider', { name: 'Site D y (m)' });
    await site.press('ArrowRight');
    await expect(lab.getByText('Four-site tie')).toBeVisible();
    await expect(lab.locator('dd').filter({ hasText: /A–C, B–D/ })).toBeVisible();
    await expect(lab.locator('dt').filter({ hasText: 'Triangles in chosen mesh' }).locator('..').locator('dd')).toHaveText('2');
    await site.press('ArrowRight');
    await expect(lab.getByText('Unique diagonal')).toBeVisible();
  });

test('the emissions cap can select the efficient design missed by every weight',
  { tag: '@course:optimization-operations-research' }, async ({ page }) => {
    await page.goto('/#course/optimization-operations-research/pareto-tradeoffs');
    const lab = page.locator('.experiment');
    const selected = lab.locator('dt').filter({ hasText: 'Selected options' }).locator('..').locator('dd');
    await expect(selected).toHaveText('A, C');
    await lab.getByRole('radio', { name: 'Weighted sum' }).press('ArrowRight');
    await expect(selected).toHaveText('B');
    await lab.getByRole('slider', { name: 'Emissions cap' }).press('Home');
    await expect(selected).toHaveText('None meet the cap');
  });

test('a singular system can show zero residual with nonzero forward error',
  { tag: '@course:numerical-methods' }, async ({ page }) => {
    await page.goto('/#course/numerical-methods/direct-linear-solvers');
    const lab = page.locator('.experiment');
    const coupling = lab.getByRole('slider', { name: 'Coupling (dimensionless)' });
    await coupling.press('End');
    await coupling.press('ArrowLeft');
    await coupling.press('ArrowLeft');
    await expect(coupling).toHaveValue('1');
    await expect(lab.locator('dd').filter({ hasText: /^Singular$/ })).toBeVisible();
    const result = lab.locator('dt').filter({ hasText: 'Relative residual / error' });
    await expect(result.locator('..').locator('dd')).toHaveText('0.00e+0 / 5.00e-1');
  });

test('the expanded quadrature diagram owns its shading and returns focus on close',
  { tag: '@course:numerical-methods' }, async ({ page }) => {
    await page.goto('/#course/numerical-methods/numerical-quadrature');
    const figure = page.locator('.static-illustration').filter({
      has: page.getByText('Two straight edges overestimate the flow', { exact: true }),
    });
    const trigger = figure.getByRole('button', { name: 'Expand diagram' });
    await trigger.press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Zoom in on diagram' }).press('Enter');
    const panels = figure.locator('svg[role="img"]');
    await expect(panels).toHaveCount(2);
    const patterns = panels.locator('pattern');
    await expect(patterns).toHaveCount(2);
    const ids = await patterns.evaluateAll(items => items.map(item => item.id));
    expect(ids[0]).not.toBe(ids[1]);
    for (const [i, id] of ids.entries()) {
      await expect(panels.nth(i).locator('[fill="url(#' + id + ')"]')).toBeVisible();
    }
    await page.keyboard.press('Escape');
    await expect(figure.getByRole('region', { name: 'Expanded diagram', includeHidden: true })).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

test('the Euler stability boundary preserves amplitude before the solution grows off scale',
  { tag: '@course:numerical-methods' }, async ({ page }) => {
    await page.goto('/#course/numerical-methods/stiffness-and-stability');
    const lab = page.locator('.experiment');
    const rate = lab.getByRole('slider', { name: 'Decay rate (s⁻¹)' });
    await lab.getByRole('slider', { name: 'Steps over 4 s' }).press('Home');
    await rate.press('End');
    await expect(lab.getByText(/off scale: FE y/)).toBeVisible();
    for (let i = 0; i < 8; i++) await rate.press('ArrowLeft');
    await expect(rate).toHaveValue('4');
    await expect(lab.getByText(/alternates between .1 and .1 without decaying/)).toBeVisible();
    await expect(lab.getByText(/off scale: FE y/)).toHaveCount(0);
  });

for (const [course, lesson, slider, finalReading] of [
  ['coordinate-systems-transformations', 'earth-rotation-and-epochs', 'Elapsed time since alignment (h)', '24.00 h since alignment epoch'],
  ['coordinate-systems-transformations', 'quaternions-and-slerp', 'Elapsed fraction', 'Fraction 1.00'],
  ['computational-geometry', 'ear-triangulation', 'Triangles emitted', 'Complete'],
  ['graph-theory-network-science', 'random-walks-markov', 'Time step (updates)', 'Step 24 of 24'],
]) {
  test(lesson + ' stops playback at the final slider value', { tag: '@course:' + course }, async ({ page }) => {
    await page.goto('/#course/' + course + '/' + lesson);
    const lab = page.locator('.experiment');
    const control = lab.getByRole('slider', { name: slider, exact: true });
    await control.press('End');
    const end = await control.inputValue();
    await control.press('ArrowLeft');
    await control.press('ArrowLeft');
    await expect(control).not.toHaveValue(end);
    const play = lab.getByRole('button', { name: 'Play playback' });
    await play.press('Enter');
    await expect(lab.locator('.lab-playback-readout')).toHaveText(finalReading);
    await expect(play).toBeVisible();
    await expect(control).toHaveValue(end);
  });
}
