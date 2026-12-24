import { expect, test } from '@playwright/test';
import { courseHref } from '../src/courses.js';
import course from '../src/courses/environmental-modeling/course.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { labelProblems } from './fixtures/label-problems.js';

const environmental = '/#course/environmental-modeling/';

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

test('wetland store runs away when the outlet rule is reversed', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(environmental + 'conservation-and-equilibrium');
  const lab = page.getByRole('region', { name: 'A disturbed wetland and its outlet rule' });
  await expect(labMetric(lab, 'Storage changes by')).toHaveText('−40 m³/h');
  await expect(labMetric(lab, 'Storage after 24 h')).toHaveText('502 m³');
  await lab.getByText('Less when full', { exact: true }).click();
  await expect(labMetric(lab, 'Storage after 24 h')).toHaveText('1,200 m³');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(labMetric(lab, 'Storage after 24 h')).toHaveText('502 m³');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('project lab separates less runoff from a later peak', async ({ page }) => {
  await page.goto(environmental + 'compare-interventions');
  const lab = page.getByRole('region', { name: 'Soak up or hold back a storm' });
  await expect(labMetric(lab, 'Within the limit?')).toHaveText('no');
  await lab.getByRole('slider', { name: 'Basin size' }).press('End');
  await expect(labMetric(lab, 'Within the limit?')).toHaveText('yes');
  await expect(labMetric(lab, 'Runoff against today')).toHaveText('100%');
  await lab.getByRole('slider', { name: 'Soil keeps extra' }).press('End');
  await expect(labMetric(lab, 'Runoff against today')).toHaveText('56%');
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
  await page.goto(environmental + lessonId);
  const lab = page.getByRole('region', { name: course.labs[labId].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return lab;
}

const play = async (lab, steps) => {
  const next = lab.locator('.lab-playback-buttons button').nth(1);
  for (let step = 0; step < steps; step += 1) await next.click();
};

test('predator lab stays a number when prey grow without predators', async ({ page }) => {
  const lab = await openLab(page, 'species-interactions', 'predator-prey');
  await expect(lab.getByText(/grow without limit/)).toHaveCount(0);
  await lab.getByRole('slider', { name: 'Predators at the start' }).press('Home');
  await lab.getByRole('slider', { name: 'Prey at the start' }).press('End');
  await expect(lab.getByText(/Without predators the prey grow without limit/)).toBeVisible();
  await play(lab, 40);
  await expect(labMetric(lab, 'Prey now')).toHaveText('over 10,000');
  await expect(labMetric(lab, 'Predators now')).toHaveText('0');
  await expect(lab.locator('.lab-figure svg').getByText('off the chart', { exact: true })).toHaveCount(2);
});

test('predator lab shows the whole loop when a single predator starts it', async ({ page }) => {
  const lab = await openLab(page, 'species-interactions', 'predator-prey');
  await lab.getByRole('slider', { name: 'Predators at the start' }).fill('1');
  await expect(lab.getByText(/grow without limit/)).toHaveCount(0);
  await expect(lab.getByText('off the chart', { exact: true })).toHaveCount(0);
  await play(lab, 20);
  await expect(lab.locator('.lab-figure svg').first().locator('circle')).toHaveCount(1);
});

test('wetland lab balances its flows when it is empty or full', async ({ page }) => {
  const lab = await openLab(page, 'conservation-and-equilibrium', 'wetland-store');
  const start = lab.getByRole('slider', { name: 'Storage at the start' });
  const store = lab.locator('.lab-figure svg').first();
  await lab.getByText('Less when full', { exact: true }).click();
  await start.fill('450');
  await play(lab, 22);
  await expect(store.getByText('out 100', { exact: true })).toBeVisible();
  await expect(labMetric(lab, 'Storage changes by')).toHaveText('0 m³/h, empty');
  await start.fill('550');
  await expect(store.getByText('spill 100', { exact: true })).toBeVisible();
  await expect(store.getByText('out 0', { exact: true })).toBeVisible();
  await expect(labMetric(lab, 'Storage changes by')).toHaveText('0 m³/h, overflowing');
});

test('step lab draws no bars once the mass is below zero', async ({ page }) => {
  const lab = await openLab(page, 'time-stepping-and-grids', 'step-size');
  const bars = lab.locator('.lab-figure svg').nth(1).locator('rect[stroke]');
  await lab.getByRole('slider', { name: 'Loss rate' }).press('End');
  await expect(bars).toHaveCount(3);
  await play(lab, 1);
  await expect(bars).toHaveCount(0);
  await expect(lab.getByText('less than nothing,', { exact: true })).toBeVisible();
});

test('basin lab leaves room in the storage bar at the largest storm', async ({ page }) => {
  const lab = await openLab(page, 'basin-water-budget', 'basin');
  await lab.getByRole('slider', { name: 'Storm rainfall' }).press('End');
  await lab.getByRole('slider', { name: 'Soil keeps up to' }).press('Home');
  await lab.getByRole('slider', { name: 'Routing time' }).press('End');
  await play(lab, 1);
  const store = lab.locator('.lab-figure svg').first();
  await expect(store.getByText('136,065 m³ still in the channels', { exact: true })).toBeVisible();
  const [frame, water] = await store.locator('rect[height="36"], rect[height="32"]').evaluateAll(bars => bars.map(bar => bar.getBBox().width));
  expect(water / (frame - 4)).toBeCloseTo(136_065 / 140_000, 2);
});

test('groundwater lab names no flow when the ground lets nothing through', async ({ page }) => {
  const lab = await openLab(page, 'groundwater-flow', 'groundwater');
  await expect(lab.getByText('the ground feeds the stream', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Hydraulic conductivity' }).press('Home');
  await expect(lab.getByText('nothing can pass through', { exact: true })).toBeVisible();
  await expect(lab.getByText('the ground feeds the stream', { exact: true })).toHaveCount(0);
});

test('life-cycle lab says when two designs are level from the start or always', async ({ page }) => {
  const lab = await openLab(page, 'life-cycle-and-trade-offs', 'life-cycle');
  await expect(labMetric(lab, 'Level after')).toHaveText('25.0 years');
  await lab.getByRole('slider', { name: 'Building B' }).fill('20');
  await expect(labMetric(lab, 'Level after')).toHaveText('at the start');
  await lab.getByRole('slider', { name: 'Running B' }).fill('0.7');
  await expect(labMetric(lab, 'Level after')).toHaveText('always');
  await lab.getByRole('slider', { name: 'Building B' }).fill('30');
  await expect(labMetric(lab, 'Level after')).toHaveText('never');
});
