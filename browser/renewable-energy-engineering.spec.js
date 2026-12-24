import { expect, test } from '@playwright/test';
import { courseHref } from '../src/courses.js';
import course from '../src/courses/renewable-energy-engineering/course.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { labelProblems } from './fixtures/label-problems.js';

const renewable = '/#course/renewable-energy-engineering/';

// A broken curve logs an SVG error and leaves the page working, so every test here fails on one.
let problems;
test.beforeEach(({ page }) => {
  problems = [];
  page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
  page.on('pageerror', error => problems.push(error.message));
});
test.afterEach(() => expect(problems, 'browser errors').toEqual([]));

function labMetric(lab, name) {
  return lab.locator('.lab-metrics > div').filter({ hasText: name }).locator('dd');
}

test('fast-store lab fails the one-minute pulse when the lowest speed rises', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(renewable + 'pumped-gravity-fast-storage');
  const lab = page.getByRole('region', { name: 'Serve a one-minute pulse' });
  await expect(labMetric(lab, 'Usable energy')).toHaveText('225 kJ');
  await expect(labMetric(lab, 'Covers one minute')).toHaveText('Yes');
  await lab.getByRole('slider', { name: 'Lowest speed' }).press('End');
  await expect(labMetric(lab, 'Covers one minute')).toHaveText('No');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(labMetric(lab, 'Covers one minute')).toHaveText('Yes');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('wind farm lab recovers its output when the wind misses the rows', async ({ page }) => {
  await page.goto(renewable + 'wind-farm-design');
  const lab = page.getByRole('region', { name: 'Turn the wind on a wind farm' });
  await expect(labMetric(lab, 'Farm output')).toHaveText('63.8%');
  const direction = lab.getByRole('slider', { name: 'Wind direction' });
  await direction.fill('20');
  await expect(labMetric(lab, 'Farm output')).toHaveText('99.5%');
  await direction.press('End');
  await expect(labMetric(lab, 'Farm output')).toHaveText('63.8%');
  await lab.getByRole('slider', { name: 'Spacing' }).press('End');
  await expect(labMetric(lab, 'Farm output')).not.toHaveText('63.8%');
});

const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
const pictures = '.static-illustration > svg:visible, .experiment .lab-figure svg:visible';

/** Shapes that reach more than a pixel outside their picture. Arrow heads are polygons. The label check covers text only. A clipped group cannot leave it. */
function shapesOutside(drawings) {
  return drawings.flatMap(drawing => {
    const frame = drawing.getBoundingClientRect();
    return [...drawing.querySelectorAll('path, rect, circle, ellipse, line, polygon, polyline')].filter(shape => !shape.closest('[clip-path], clipPath')).flatMap(shape => {
      const bounds = shape.getBoundingClientRect();
      const over = Math.max(frame.left - bounds.left, bounds.right - frame.right, frame.top - bounds.top, bounds.bottom - frame.bottom);
      return over > 1 ? [`${shape.tagName} is ${over.toFixed(1)} px outside: ${drawing.getAttribute('aria-label') ?? drawing.querySelector('title')?.textContent}`] : [];
    });
  });
}

/** Curves with nothing to draw: no path, fewer than two points, or a coordinate that is not a number. */
function emptyCurves(drawings) {
  return drawings.flatMap(drawing => [...drawing.querySelectorAll('path')]
    .filter(path => {
      const d = path.getAttribute('d') ?? '';
      return !/^M.*[a-z]/i.test(d) || /NaN|undefined|Infinity/.test(d);
    })
    .map(path => `empty curve "${path.getAttribute('d')}" in ${drawing.getAttribute('aria-label') ?? drawing.querySelector('title')?.textContent}`));
}

/** Curves, areas and points that leave the axes of their chart, which can happen well inside the picture. Straight guide lines may leave them. */
function outsideAxes(drawings) {
  return drawings.flatMap(drawing => [...drawing.querySelectorAll('g > path')].flatMap(axes => {
    const corner = /^M([\d.-]+) ([\d.-]+)V([\d.-]+)H([\d.-]+)$/.exec(axes.getAttribute('d') ?? '')?.slice(1).map(Number);
    if (!corner || axes.getAttribute('stroke-width') !== '1.4' || !axes.previousElementSibling?.querySelector('line')) return [];
    const [left, top, bottom, right] = corner;
    const data = [];
    for (let next = axes.nextElementSibling; next; next = next.nextElementSibling) {
      if (next.matches('circle, rect, path[stroke-linecap="round"], path[fill-opacity]') && !(next.matches('[stroke-linecap]') && /[HV]/.test(next.getAttribute('d')))) data.push(next);
    }
    return data.flatMap(shape => {
      const box = shape.getBBox();
      const point = shape.tagName === 'circle' && { x: box.x + box.width / 2, y: box.y + box.height / 2, width: 0, height: 0 };
      const { x, y, width, height } = point || box;
      const over = Math.max(left - x, x + width - right, top - y, y + height - bottom);
      return over > 1 ? [`${shape.tagName} is ${over.toFixed(1)} units outside the axes: ${drawing.getAttribute('aria-label') ?? drawing.querySelector('title')?.textContent}`] : [];
    });
  }));
}

async function expectSound(page, where) {
  const drawings = page.locator(pictures);
  expect(await drawings.evaluateAll(emptyCurves), where).toEqual([]);
  expect(await drawings.evaluateAll(shapesOutside), where).toEqual([]);
  expect(await drawings.evaluateAll(outsideAxes), where).toEqual([]);
  expect(await drawings.evaluateAll(labelProblems), where).toEqual([]);
}

/** Runs `visit` for every combination of the given steps. Each step only changes what differs from the last combination. */
async function everyCombination(steps, visit, path = []) {
  if (!steps.length) return visit(path.join(', '));
  for (const { name, apply } of steps[0]) {
    await apply();
    await everyCombination(steps.slice(1), visit, [...path, name]);
  }
}

/** The moment a playback lab opens at, its start and its last moment. Stepping past the end starts again, which reveals the length. */
async function playbackSteps(lab) {
  if (!await lab.getByRole('button', { name: 'Reset playback' }).count()) return [];
  const next = lab.locator('.lab-playback-buttons button').nth(1);
  const now = async () => Number.parseFloat((await lab.locator('.lab-playback-readout').textContent()).replace(/^\D*/, ''));
  const toEnd = async () => {
    await lab.getByRole('button', { name: 'Reset playback' }).click();
    let steps = 0;
    for (let [before, after] = [-1, await now()]; after > before; steps += 1) {
      before = after;
      await next.click();
      after = await now();
    }
    await lab.getByRole('button', { name: 'Reset playback' }).click();
    for (let step = 1; step < steps; step += 1) await next.click();
  };
  return [[
    { name: 'as opened', apply: async () => {} },
    { name: 'at the start', apply: () => lab.getByRole('button', { name: 'Reset playback' }).click() },
    { name: 'played to the end', apply: toEnd },
  ]];
}

test.describe('every picture draws its curves and stays inside its frame', () => {
  test.describe.configure({ mode: 'parallel' });

  // A lab scales to its width, so a shape can leave the frame on a desktop and not on a phone.
  for (const width of [320, 1280]) {
    test(`in all lessons at ${width} px`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height: 740 });
      for (const lesson of lessons) {
        await page.goto('/' + courseHref(course, lesson));
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
        await expectLessonFigures(page, lesson);
        if (lesson.lab) await expect(page.locator('.experiment .lab-stage-plot').first()).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        await expectSound(page, lesson.id);
      }
    });

    // Two lessons that share a lab can open different views of it, so each lesson gets its own check.
    for (const lesson of lessons.filter(({ lab }) => lab)) {
      test(`with every combination of low, middle and high settings in ${lesson.id} at ${width} px`, async ({ page }) => {
        test.setTimeout(120_000);
        await page.setViewportSize({ width, height: 740 });
        await page.goto('/' + courseHref(course, lesson));
        const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
        await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
        await page.evaluate(() => document.fonts.ready);

        const steps = await playbackSteps(lab);
        for (const group of await lab.getByRole('radiogroup').all()) {
          const choices = await group.getByRole('radio').all();
          steps.push(choices.map((choice, index) => ({ name: 'choice ' + (index + 1), apply: () => choice.click() })));
        }
        for (const box of await lab.getByRole('checkbox').all()) {
          steps.push([true, false].map(on => ({ name: on ? 'ticked' : 'clear', apply: () => box.setChecked(on) })));
        }
        await everyCombination(steps, async options => {
          const sliders = [];
          for (const slider of await lab.getByRole('slider').all()) {
            const name = await slider.getAttribute('aria-label');
            const [min, max, step] = await slider.evaluate(input => [input.min, input.max, input.step || 1].map(Number));
            const middle = String(Number((min + Math.round((max - min) / 2 / step) * step).toFixed(4)));
            sliders.push([
              { name: `${name} low`, apply: () => slider.press('Home') },
              { name: `${name} ${middle}`, apply: () => slider.fill(middle) },
              { name: `${name} high`, apply: () => slider.press('End') },
            ]);
          }
          await everyCombination(sliders, limits => expectSound(page, [options, limits].filter(Boolean).join(', ')));
        });
      });
    }
  }
});

async function openLab(page, lessonId, labId) {
  await page.goto(renewable + lessonId);
  const lab = page.getByRole('region', { name: course.labs[labId].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return lab;
}

const height = locator => locator.evaluate(shape => shape.getBBox().height);
const width = locator => locator.evaluate(shape => shape.getBBox().width);

test('hydro lab draws half the power at half the height', async ({ page }) => {
  const lab = await openLab(page, 'hydropower', 'head-and-flow');
  const block = lab.getByRole('img', { name: /stored water lasts/ }).locator('rect[fill-opacity=".34"]');
  const [startHeight, startWidth] = [await height(block), await width(block)];
  await lab.getByRole('slider', { name: 'Flow' }).fill('1');
  expect(await height(block)).toBeCloseTo(startHeight / 2, 1);
  expect(await width(block)).toBeCloseTo(startWidth * 2, 1);
  await lab.getByRole('slider', { name: 'Flow' }).fill('2');
  await lab.getByRole('slider', { name: 'Net head' }).fill('60');
  expect(await height(block)).toBeCloseTo(startHeight * 2, 1);
  expect(await width(block)).toBeCloseTo(startWidth, 1);
});

test('hydrogen lab fills more tanks for a longer event and shortens bars for a better fuel cell', async ({ page }) => {
  const lab = await openLab(page, 'hydrogen-storage-chain', 'hydrogen-chain');
  const bars = lab.getByRole('img', { name: /kilowatt-hours of electricity to deliver/ }).locator('rect[fill-opacity=".36"]');
  const tanks = lab.getByRole('img', { name: /kilograms of hydrogen/ }).locator('rect[fill-opacity=".55"]');
  const lengths = () => bars.evaluateAll(shapes => shapes.map(shape => shape.getBBox().width));
  const before = await lengths();
  await expect(tanks).toHaveCount(4);
  await lab.getByRole('slider', { name: 'Hours to cover' }).fill('168');
  await expect(tanks).toHaveCount(12);
  expect(await lengths()).toEqual(before);
  await lab.getByRole('slider', { name: 'Fuel cell' }).fill('0.6');
  await expect(labMetric(lab, 'Electricity returned')).toHaveText('37.8%');
  const after = await lengths();
  for (const step of [0, 1, 2]) expect(after[step]).toBeCloseTo(before[step] * 5 / 6, 0);
  expect(after[3]).toBeCloseTo(before[3], 1);
});

test('charging lab needs more than half the time at twice the rate', async ({ page }) => {
  const lab = await openLab(page, 'battery-performance', 'battery-charging');
  await expect(labMetric(lab, 'Whole charge takes')).toHaveText('1.78 h');
  await expect(lab.getByText('79%: slow down', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Maximum charge rate' }).press('End');
  await expect(labMetric(lab, 'Whole charge takes')).toHaveText('1.17 h');
  await expect(lab.getByText('63%: slow down', { exact: true })).toBeVisible();
});

test('heat store lab stays below the limit for hot water', async ({ page }) => {
  const lab = await openLab(page, 'thermal-storage-services', 'thermal-storage');
  await expect(labMetric(lab, 'Direct heat delivered')).toHaveText('27.87 kWh');
  await expect(labMetric(lab, 'Electricity in place of direct heat')).toHaveText('2.23 kWh');
});

test('wind lab shows every power at the opening speed and says when a curve leaves the chart', async ({ page }) => {
  const lab = await openLab(page, 'wind-turbines', 'wind-curves');
  const chart = lab.getByRole('img', { name: /The wind through the rotor carries/ });
  await expect(chart.locator('circle')).toHaveCount(3);
  await expect(chart.getByText('off the chart')).toHaveCount(0);
  const speed = lab.getByRole('slider', { name: 'Wind speed' });
  await speed.fill('13');
  await expect(chart.getByText('dotted curve', { exact: true })).toBeVisible();
  await speed.fill('24');
  await expect(chart.getByText('two curves', { exact: true })).toBeVisible();
});

test('solar lab fades a Sun behind the panel and says where it is', async ({ page }) => {
  const lab = await openLab(page, 'solar-resource', 'solar-geometry');
  const scene = lab.locator('.lab-figure svg').first();
  await expect(scene.locator('polygon')).toHaveCount(1);
  await lab.getByRole('slider', { name: 'Panel tilt' }).fill('80');
  await lab.getByRole('slider', { name: 'Solar declination' }).fill('23.4');
  const time = lab.getByRole('slider', { name: 'Solar time' });
  await time.fill('7');
  await expect(scene.getByText('to the north-east', { exact: true })).toBeVisible();
  await expect(scene.locator('polygon')).toHaveCount(0);
  await expect(scene.locator('circle')).toHaveAttribute('fill-opacity', '0.3');
  await time.fill('17');
  await expect(scene.getByText('to the north-west', { exact: true })).toBeVisible();
});

test('tidal blades hold still while the current is too slow', async ({ page }) => {
  const lab = await openLab(page, 'marine-site-design', 'tidal-stream');
  const blade = lab.locator('.lab-figure svg').first().locator('path[transform^="rotate"]').first();
  const next = lab.getByRole('button', { name: 'Step 1 hour' });
  const still = lab.getByText('too slow to turn', { exact: true });
  // Weak tides at the gentlest site leave the blades still for several hours in a row.
  await lab.getByRole('slider', { name: 'Strongest current' }).press('Home');
  for (let step = 0; step < 24 * 7 && !(await still.count()); step += 1) await next.click();
  await expect(still).toBeVisible();
  const angle = await blade.getAttribute('transform');
  await next.click();
  await expect(still).toBeVisible();
  expect(await blade.getAttribute('transform')).toBe(angle);
});

test('dispatch lab sends no arrow to a load that gets nothing', async ({ page }) => {
  const lab = await openLab(page, 'microgrid-dispatch', 'station-dispatch');
  const bands = lab.getByRole('img', { name: /the load takes/ }).locator('path[transform^="translate"]');
  expect(await bands.count()).toBeGreaterThan(0);
  await lab.getByRole('slider', { name: 'Solar panels' }).press('Home');
  await lab.getByRole('slider', { name: 'Wind turbine' }).press('Home');
  await expect(bands).toHaveCount(0);
});

test('farm lab draws rotors one diameter long on the scale of the spacing', async ({ page }) => {
  const lab = await openLab(page, 'wind-farm-design', 'farm-wakes');
  const plan = lab.getByRole('img', { name: /Nine turbines/ });
  const rotor = await height(plan.locator('path[stroke-width="5"]').first());
  const centres = await plan.locator('circle').evaluateAll(points => points.map(point => Number(point.getAttribute('cx'))));
  expect((centres[1] - centres[0]) / rotor).toBeCloseTo(6, 1);
});
