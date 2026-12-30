import { devices, expect, test } from '@playwright/test';
import { assessmentHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';
import { polygonProperties } from '../src/courses/hydrostatics-buoyancy-floating-structures/labs/models.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkLabAcceptance } from './fixtures/lab-acceptance.js';

const courseId = 'hydrostatics-buoyancy-floating-structures';
const course = catalog.coursesById.get(courseId);
const route = lesson => '/#course/' + courseId + '/' + lesson;

test.describe('Hydrostatics and floating structures', () => {
  test.describe.configure({ mode: 'parallel' });
  // The course-only change can land before release integration adds it to the registry.
  test.skip(!course, 'Browser routes are available after registering the course locally or on the integration branch.');
  checkCourseExperience(courseId, { checkConsole: true });
  checkLabAcceptance(courseId);

  test('unit openings link to practice and each first practice links back', async ({ page }) => {
    for (const group of course.curriculum) {
      for (const unit of group.units) {
        const [first, next] = unit.lessons;
        await page.goto(route(first.id));
        await page.getByRole('main').getByRole('link', { name: 'Next lesson' }).click();
        await expect(page).toHaveURL(route(next.id));
        await page.goto(route(next.id));
        await expect(page.getByRole('main').getByRole('link', { name: 'Previous', exact: true })).toHaveAttribute('href', route(first.id).slice(1));
      }
    }
  });

  test('halving the vertical panel halves both dimensions of the pressure triangle', async ({ page }) => {
    await page.goto(route('loads-on-plane-surfaces'));
    const panel = page.getByRole('img', { name: /^Flat panel/ });
    const triangle = panel.locator('polygon').first();
    const size = () => triangle.evaluate(node => {
      const { width, height } = node.getBBox();
      return { width, height };
    });
    const before = await size();
    const length = page.getByRole('slider', { name: 'Length along panel' });
    await expect(length).toHaveValue('2');
    for (let step = 0; step < 4; step++) await length.press('ArrowLeft');
    await expect(length).toHaveValue('1');
    const after = await size();
    expect(after.height / before.height).toBeCloseTo(0.5);
    expect(after.width / before.width).toBeCloseTo(0.5);
    await expect(panel).toContainText('9.81 kPa');
  });

  test('known held heel reaches the curve and the section table', async ({ page }) => {
    await page.goto(route('submerged-section-geometry'));
    const lab = page.getByRole('region', { name: 'Heel the sealed pontoon', exact: true });
    const angle = lab.getByRole('slider', { name: 'Held heel · right down' });
    const depth = lab.getByRole('slider', { name: 'Hull depth' });
    await expect(angle).toHaveValue('25');
    await depth.press('End');
    for (let step = 0; step < 5; step++) await angle.press('ArrowLeft');
    await expect(depth).toHaveValue('1.5');
    await expect(angle).toHaveValue('20');
    const chart = lab.getByRole('img', { name: /Signed righting-arm curve/ });
    await expect(chart.locator('circle')).toHaveAttribute('data-point-label', '20° at 0.33868 m');
    await expect(chart).toHaveAccessibleName(/Selected heel 20°, righting arm 0.33868 m/);
    await expect(chart.locator('circle')).not.toHaveAttribute('aria-label', /./);
    await expect(lab.getByText('0.33868 m', { exact: true })).toBeVisible();
    await expect(lab.getByText('36.87°', { exact: true })).toBeVisible();
    await lab.locator('summary').filter({ hasText: 'Inspect the selected section' }).press('Enter');
    const table = lab.getByRole('table', { name: 'Inspect the selected section' });
    await expect(table.getByRole('row', { name: /First bottom-corner emergence/ })).toContainText('18.43');
    await expect(table.getByRole('row', { name: /Displaced volume/ })).toContainText('9.00000');
    await lab.locator('summary').filter({ hasText: 'Inspect arms and curve area' }).press('Enter');
    await expect(lab.getByRole('table', { name: 'Inspect arms and curve area' }).getByRole('row', { name: /^20 / }))
      .toContainText('Edge crossed');

    await lab.getByRole('slider', { name: 'Beam', exact: true }).press('Home');
    await depth.press('Home');
    await lab.getByRole('slider', { name: 'Fixed ballast mass' }).press('End');
    await expect(lab.getByText('Insufficient sealed volume')).toBeVisible();
    await expect(chart).toHaveCount(0);
    await expect(lab.locator('summary').filter({ hasText: 'Inspect the displacement limit' })).toBeVisible();
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(angle).toHaveValue('25');
    await expect(depth).toHaveValue('1.2');
    await expect(chart).toBeVisible();
  });

  test('the static restoring diagram conserves wet area and shows a restoring lever', async ({ page }) => {
    await page.goto(route('why-a-float-returns'));
    const figure = page.locator('.static-illustration > svg').filter({ has: page.locator('[data-section]') });
    await expect(figure).toBeVisible();
    const readSection = name => figure.locator('g[data-section="' + name + '"]').evaluate(section => {
      const [hull, wet] = [...section.querySelectorAll('polygon')].map(poly =>
        Array.from(poly.points, ({ x, y }) => [x, y]));
      const gravity = section.querySelector('rect');
      const buoyancy = section.querySelector('circle');
      const [centreline, normal, lever] = section.querySelectorAll('line');
      return {
        hull, wet,
        gravity: [gravity.x.baseVal.value + 4, gravity.y.baseVal.value + 4],
        buoyancy: [buoyancy.cx.baseVal.value, buoyancy.cy.baseVal.value],
        keel: [centreline.x1.baseVal.value, centreline.y1.baseVal.value],
        intersection: [centreline.x2.baseVal.value, centreline.y2.baseVal.value],
        vertical: [normal.x1.baseVal.value, normal.x2.baseVal.value],
        lever: lever ? [lever.x1.baseVal.value, lever.x2.baseVal.value, lever.y1.baseVal.value, lever.y2.baseVal.value] : null,
      };
    });
    const upright = await readSection('Upright');
    const tilted = await readSection('Small heel');
    const wet = polygonProperties(tilted.wet);
    // SVG points are exposed as single-precision coordinates.
    expect(wet.area).toBeCloseTo(polygonProperties(upright.wet).area, 2);
    expect(tilted.wet.every(([, y]) => y >= 113)).toBe(true);
    expect(tilted.buoyancy[0]).toBeCloseTo(wet.centroid[0], 3);
    expect(tilted.buoyancy[1]).toBeCloseTo(wet.centroid[1], 3);
    const [keelX, keelY] = tilted.keel;
    const [mX, mY] = tilted.intersection;
    const [gX, gY] = tilted.gravity;
    const [bX] = tilted.buoyancy;
    expect(tilted.vertical).toEqual([bX, bX]);
    expect(mX).toBeCloseTo(bX, 3);
    expect(gY - mY).toBeGreaterThan(20);
    expect(bX - gX).toBeGreaterThan(8);
    expect(tilted.lever).toEqual([gX, bX, gY, gY]);
    const [[leftX, leftY], [rightX, rightY]] = tilted.hull;
    expect(keelX).toBeCloseTo((leftX + rightX) / 2, 3);
    expect(keelY).toBeCloseTo((leftY + rightY) / 2, 3);
    expect((mX - keelX) / (keelY - mY)).toBeCloseTo((rightY - leftY) / (rightX - leftX), 3);
    expect((gX - keelX) / (keelY - gY)).toBeCloseTo((mX - keelX) / (keelY - mY), 3);
  });

  test('inclined pressure geometry stays above the legend and disappears at zero length', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto(route('loads-on-plane-surfaces'));
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    const lab = page.getByRole('region', { name: 'Find loads on a submerged panel', exact: true });
    const prism = lab.getByRole('img', { name: /^Flat panel/ });
    const depth = lab.getByRole('slider', { name: 'Top-edge depth' });
    const length = lab.getByRole('slider', { name: 'Length along panel' });
    const tilt = lab.getByRole('slider', { name: 'Tilt from horizontal' });
    await tilt.press('Home');
    for (let step = 0; step < 4; step++) await depth.press('ArrowRight');
    await expect(lab.getByText('29.43 kN', { exact: true })).toBeVisible();

    async function expectPrismInFrame() {
      await expect(prism.locator('polygon')).toHaveCount(1);
      const outside = await prism.evaluate(svg => {
        const { width } = svg.viewBox.baseVal;
        return [...svg.querySelectorAll('polygon, line, polyline, rect')].filter(shape => {
          const { x, y, width: w, height: h } = shape.getBBox();
          return x < 0 || x + w > width || y < 0 || y + h >= 185;
        }).map(shape => shape.tagName);
      });
      expect(outside).toEqual([]);
    }

    await expectPrismInFrame();
    await depth.press('End');
    await length.press('End');
    await expect(lab.getByText('198.65 kN', { exact: true })).toBeVisible();
    await expectPrismInFrame();
    await tilt.press('End');
    await expectPrismInFrame();
    await tilt.press('Home');
    await length.press('Home');
    await expect(lab.getByText('0.00 kN', { exact: true })).toBeVisible();
    await expect(prism.locator('polygon, line, polyline, rect')).toHaveCount(0);
    await expect(prism.getByText(/Water force/)).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('the loading models show the quantities each lesson asks learners to compare', async ({ page }) => {
    const lab = page.getByRole('region', { name: 'Load the research pontoon', exact: true });
    const metric = label => lab.locator('dl > div').filter({ has: page.getByText(label, { exact: true }) }).locator('dd');
    await page.goto(route('archimedes-and-draft'));
    await expect(metric('Reserve enclosed volume')).toHaveText('12.600 m³');
    await expect(lab.getByText(/metacentr|slack/i)).toHaveCount(0);
    await page.goto(route('weight-ledger-and-moments'));
    await lab.getByRole('slider', { name: 'Package sideways' }).press('End');
    await expect(metric('Centre of gravity offset (right positive)')).toHaveText('0.100 m');
    await expect(metric('Centre of gravity above keel')).toHaveText('0.850 m');
    await expect(lab.getByText(/metacentr|slack/i)).toHaveCount(0);

    await page.goto(route('heel-and-trim'));
    await lab.getByRole('slider', { name: 'Package towards bow' }).press('End');
    await expect(metric('Estimated bow draft')).toHaveText('0.611 m');
    await expect(metric('Estimated list (right down positive)')).toHaveText('0.00°');
    await lab.getByRole('slider', { name: 'Package sideways' }).press('End');
    await expect(metric('Estimated list (right down positive)')).toHaveText('6.34°');
    await expect(metric('Estimated bow draft')).toHaveText('0.611 m');
    await lab.getByRole('slider', { name: 'Hull depth' }).press('Home');
    const ballast = lab.getByRole('slider', { name: 'Ballast mass' });
    for (let step = 0; step < 80; step++) await ballast.press('ArrowRight');
    await expect(ballast).toHaveValue('4000');
    await expect(metric('Upright draft')).toHaveText('0.722 m');
    await expect(lab).toContainText('The bow would need to sink 0.11 m but only 0.03 m is dry.');
    await expect(lab).toContainText('The right side would need to sink');
    for (const label of ['Estimated trim angle (bow down positive)', 'Estimated bow draft', 'Estimated stern draft']) {
      await expect(metric(label)).toHaveText('Outside local estimate');
    }
    const profile = lab.getByRole('img', { name: /^Longitudinal pontoon profile/ });
    await expect(profile.locator('line[stroke-dasharray]')).toHaveCount(0);
    await ballast.press('Home');
    await expect(metric('Estimated bow draft')).toHaveText('0.611 m');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
    await expect(metric('Estimated bow draft')).toHaveText('0.500 m');
    await expect(profile.locator('line[stroke-dasharray]')).toHaveCount(1);
  });

  test('changing the tank moves only the effective gravity height at fixed displacement', async ({ page }) => {
    await page.goto(route('ballast-and-free-surface'));
    const lab = page.locator('.experiment');
    const tank = lab.getByRole('combobox', { name: 'Ballast arrangement' });
    const position = name => lab.locator('[data-point="' + name + '"]').evaluate(mark => {
      const { x, y, width, height } = mark.getBBox();
      return [x + width / 2, y + height / 2];
    });
    const reference = () => Promise.all(['gravity', 'buoyancy', 'waterline'].map(position));
    const fixed = await reference();
    expect(await position('effective')).toEqual(fixed[0]);
    await tank.selectOption('slack');
    expect(await reference()).toEqual(fixed);
    const rise = fixed[0][1] - (await position('effective'))[1];
    expect(rise).toBeGreaterThan(0);
    await tank.selectOption('split');
    expect(await reference()).toEqual(fixed);
    expect(fixed[0][1] - (await position('effective'))[1]).toBeCloseTo(rise / 4, 3);
  });

  test('the last trim prompt explains deck contact with the load centred across the beam', async ({ page }) => {
    await page.goto(route('heel-and-trim'));
    const lab = page.getByRole('region', { name: 'Load the research pontoon', exact: true });
    const position = lab.getByRole('slider', { name: 'Package towards bow' });
    await position.press('End');
    for (let step = 0; step < 6; step++) await position.press('ArrowLeft');
    await expect(position).toHaveValue('2.7');
    await lab.getByRole('slider', { name: 'Hull depth' }).press('Home');
    const ballast = lab.getByRole('slider', { name: 'Ballast mass' });
    for (let step = 0; step < 80; step++) await ballast.press('ArrowRight');
    await expect(lab).toContainText('The bow would need to sink 0.10 m but only 0.03 m is dry.');
    await expect(lab).toContainText('The load is centred across the beam.');
    await expect(lab).not.toContainText('The right side would need to sink');
  });

  test('gravity and metacentre labels remain distinct at zero initial stiffness', async ({ page }) => {
    for (const [lesson, labTitle] of [
      ['waterplane-and-metacentre', 'Load the research pontoon'],
      ['righting-arms-and-moments', 'Heel the sealed pontoon'],
    ]) {
      await page.goto(route(lesson));
      const lab = page.getByRole('region', { name: labTitle, exact: true });
      if (lesson === 'righting-arms-and-moments') {
        const heel = lab.getByRole('slider', { name: 'Held heel · right down' });
        for (let step = 0; step < 30; step++) await heel.press('ArrowLeft');
        await expect(heel).toHaveValue('0');
      }
      const height = lab.getByRole('slider', { name: 'Package height above keel' });
      await height.press('End');
      for (let step = 0; step < 20; step++) await height.press('ArrowLeft');
      await expect(height).toHaveValue('15.05');
      await expect(lab.getByText('0.000 m', { exact: true })).toBeVisible();
      const section = lab.getByRole('img', { name: /^(Upright pontoon|To-scale heeled hull)/ });
      const g = section.getByText('G', { exact: true });
      const m = section.getByText('M', { exact: true });
      await expect(g).toBeVisible();
      await expect(m).toBeVisible();
      const [gravity, metacentre] = await Promise.all([g.boundingBox(), m.boundingBox()]);
      expect(metacentre.x + metacentre.width).toBeLessThan(gravity.x);
    }
  });

  test('pressure and righting notation typesets and explains the symbols', async ({ page }) => {
    await page.goto(route('centre-of-pressure'));
    const derivation = page.locator('details.lesson-disclosure').filter({ has: page.getByText('Derivation', { exact: true }) });
    await derivation.locator('summary').press('Enter');
    const equation = derivation.getByRole('button', { name: /Show equation terms/ }).first();
    await equation.press('Enter');
    const terms = page.getByRole('tooltip');
    await expect(terms.getByText(/Second moment of wetted area/)).toBeVisible();
    await expect(terms.getByText('Face angle above horizontal.')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(terms).toHaveCount(0);

    const assessment = course.assessments.get('finite-heel-review');
    await page.goto('/' + assessmentHref(course, assessment));
    const prompt = page.locator('.assessment-form legend').filter({ hasText: 'world coordinates' });
    await expect(prompt.locator('.katex')).toHaveCount(2);
    await expect(prompt).not.toContainText(/\\\(/);
  });

  test('empty models report their limits without inventing a readout', async ({ page }) => {
    await page.goto(route('centre-of-pressure'));
    let lab = page.getByRole('region', { name: 'Find loads on a submerged panel', exact: true });
    await lab.getByRole('slider', { name: 'Length along panel' }).press('Home');
    await expect(lab.getByText('0.00 kN', { exact: true })).toBeVisible();
    await expect(lab.locator('dd').getByText('No resultant', { exact: true })).toBeVisible();
    await expect(lab.getByRole('img', { name: /offset decreases/ })).toHaveCount(0);

    await page.goto(route('integrate-hull-stations'));
    lab = page.getByRole('region', { name: 'Integrate a hull from stations', exact: true });
    await lab.getByRole('slider', { name: 'Upright draft' }).press('Home');
    await expect(lab.getByText('No relative error at zero volume')).toBeVisible();
    await expect(lab.getByRole('img', { name: /percentage underestimate/ })).toHaveCount(0);

    await page.goto(route('flooding-and-compartments'));
    lab = page.getByRole('region', { name: 'Load the research pontoon', exact: true });
    await expect(lab.getByText('0.656 m', { exact: true })).toBeVisible();
    await lab.getByRole('slider', { name: 'Flooded length' }).press('End');
    await expect(lab.getByText('Deck limit reached')).toBeVisible();
    await lab.locator('summary').filter({ hasText: 'Inspect flooding and sinkage values' }).press('Enter');
    await expect(lab.getByRole('row', { name: /Flooded draft/ })).toHaveCount(0);
  });

  for (const width of [320, 1280]) {
    for (const colorScheme of ['light', 'dark']) {
      test('static labels stay in frame at ' + width + ' px in ' + colorScheme + ' at 200% text', async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        for (const lesson of course.lessons.filter(lesson => lesson.illustration)) {
          await page.goto(route(lesson.id));
          await page.evaluate(async () => {
            document.documentElement.style.fontSize = '200%';
            await document.fonts.ready;
          });
          const figures = page.locator('.static-illustration > svg');
          await expect(figures).toHaveCount(1 + Object.values(lesson.conceptFigures).flat().length);
          const clippedLabels = await figures.evaluateAll(nodes => nodes.flatMap(svg => {
            // Paired drawings use translated groups. Compare in screen coordinates.
            const frame = svg.getBoundingClientRect();
            const labels = [...svg.querySelectorAll('text')];
            return labels.filter((label, index) => {
              const a = label.getBoundingClientRect();
              if (a.left < frame.left || a.right > frame.right || a.top < frame.top || a.bottom > frame.bottom) return true;
              return labels.slice(0, index).some(other => {
                const b = other.getBoundingClientRect();
                return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1
                  && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
              });
            }).map(label => label.textContent);
          }));
          expect(clippedLabels, lesson.title).toEqual([]);
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
      });
    }
  }

  for (const colorScheme of ['light', 'dark']) {
    test('touch opens and resets the finite-angle model at 320 px in ' + colorScheme, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        ...devices['iPhone SE'], viewport: { width: 320, height: 760 },
        colorScheme, reducedMotion: 'reduce', baseURL,
      });
      try {
        const page = await context.newPage();
        await page.goto(route('righting-arms-and-moments'));
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        const lab = page.getByRole('region', { name: 'Heel the sealed pontoon', exact: true });
        const slider = lab.getByRole('slider', { name: 'Held heel · right down' });
        await slider.scrollIntoViewIfNeeded();
        const bounds = await slider.boundingBox();
        await slider.tap({ position: { x: 3, y: bounds.height / 2 } });
        await expect(slider).toHaveValue('-90');
        await expect(lab.getByText('0.25000 m', { exact: true })).toBeVisible();
        await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
        await expect(slider).toHaveValue('30');
        await lab.locator('summary').filter({ hasText: 'Inspect arms and curve area' }).tap();
        await expect(lab.getByRole('table', { name: 'Inspect arms and curve area' })).toBeVisible();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      } finally {
        await context.close();
      }
    });
  }
});
