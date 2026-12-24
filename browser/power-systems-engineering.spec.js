import { expect, test } from '@playwright/test';
import { courseHref } from '../src/courses.js';
import course from '../src/courses/power-systems-engineering/course.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { labelProblems } from './fixtures/label-problems.js';

const power = '/#course/power-systems-engineering/';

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

test('route lab shows the overload after an outage and how local supply removes it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(power + 'contingency-studies');
  const lab = page.getByRole('region', { name: 'Lose one of two routes' });
  await expect(labMetric(lab, 'Route 1 now')).toHaveText('40.0 MW');
  await expect(labMetric(lab, 'Would survive losing a route')).toHaveText('No');
  await lab.getByText('Route 2 out of service', { exact: true }).click();
  await expect(labMetric(lab, 'Within its limit now')).toHaveText('No, 20.0 MW over');
  await lab.getByRole('slider', { name: 'Local supply' }).press('End');
  await expect(labMetric(lab, 'Route 1 now')).toHaveText('40.0 MW');
  await expect(labMetric(lab, 'Within its limit now')).toHaveText('Yes');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('rotor lab loses step when the event outlasts the equal-area limit', async ({ page }) => {
  await page.goto(power + 'angle-stability');
  const lab = page.getByRole('region', { name: 'Swing a rotor through an event' });
  await expect(labMetric(lab, 'Longest safe event')).toHaveText('0.29 s');
  await expect(labMetric(lab, 'Result')).toHaveText('Stays in step');
  const event = lab.getByRole('slider', { name: 'Event lasts' });
  for (let presses = 0; presses < 5; presses += 1) await event.press('ArrowRight');
  await expect(labMetric(lab, 'Result')).toHaveText('Loses step');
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
  await page.goto(power + lessonId);
  return page.getByRole('region', { name: course.labs[labId].title, exact: true });
}

test('rotor lab keeps a backward swing on its chart and never calls a failed event safe', async ({ page }) => {
  const lab = await openLab(page, 'angle-stability', 'rotor-swing');
  await expect(lab.getByText('−90°', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Event lasts' }).fill('0.28');
  await expect(labMetric(lab, 'Result')).toHaveText('Stays in step');
  await expectSound(page, 'event of 0.28 s');
  await lab.getByRole('slider', { name: 'Event lasts' }).fill('0.26');
  await lab.getByRole('slider', { name: 'Inertia' }).fill('4');
  await expect(labMetric(lab, 'Result')).toHaveText('Loses step');
  await expect(labMetric(lab, 'Longest safe event')).toHaveText('0.25 s');
});

test('reserve lab shows the full reach of two fast units', async ({ page }) => {
  const lab = await openLab(page, 'forecasting-dispatch', 'dispatch');
  await lab.getByRole('slider', { name: 'Demand', exact: true }).press('Home');
  await lab.getByRole('slider', { name: 'Ramp of each unit' }).press('End');
  await expect(labMetric(lab, 'Ready in 10 minutes')).toHaveText('80 MW');
  await expectSound(page, 'fast units at low demand');
});

test('transformer lab plots growth with load and the line lab plots heat against voltage', async ({ page }) => {
  let lab = await openLab(page, 'power-transformers', 'loading');
  await expect(lab.getByRole('img', { name: /Current and heat against delivered power/ })).toBeVisible();
  const power = lab.getByRole('slider', { name: 'Delivered power' });
  await power.fill('1.1');
  await expect(labMetric(lab, 'Rating used')).toHaveText('98%');
  await power.fill('1.15');
  await expect(labMetric(lab, 'Rating used')).toHaveText('102%');
  lab = await openLab(page, 'transmission-lines', 'loading');
  await expect(lab.getByRole('img', { name: /Heat lost in the feeder against line voltage/ })).toBeVisible();
});

test('sequence lab names every phase and pattern and gives each its own colour', async ({ page }) => {
  const lab = await openLab(page, 'sequence-components', 'sequence-patterns');
  const swatches = lab.locator('.extra-legend > span');
  await expect(swatches).toHaveText(['Phase a (solid)', 'Phase b (dashed)', 'Phase c (dotted)', 'Positive pattern', 'Negative pattern', 'Zero pattern']);
  const colours = await swatches.locator('i').evaluateAll(items => items.map(item => getComputedStyle(item).backgroundColor));
  expect(new Set(colours).size).toBe(6);
});

test('machine lab counts whole turns when the rotor is far behind', async ({ page }) => {
  const lab = await openLab(page, 'electric-machines', 'rotor-slip');
  await lab.getByRole('radio', { name: '2 poles' }).click();
  await lab.getByRole('slider', { name: 'Slip' }).press('End');
  for (let step = 0; step < 10; step += 1) await lab.getByRole('button', { name: 'Step 10 ms' }).click();
  await expect(lab.getByText('rotor 1 turn and 72° behind', { exact: true })).toBeVisible();
});
