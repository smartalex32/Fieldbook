import { expect, test } from '@playwright/test';
import { courseHref } from '../src/courses.js';
import course from '../src/courses/sensor-fusion-state-estimation/course.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { labelProblems } from './fixtures/label-problems.js';

const fusion = '/#course/sensor-fusion-state-estimation/';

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

test('matching lab shows the conflict and resolves it with a joint choice', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(fusion + 'measurement-association');
  const lab = page.getByRole('region', { name: 'Match readings to carts' });
  await expect(lab.getByText('one reading used twice', { exact: true })).toBeVisible();
  await expect(labMetric(lab, 'Cart A gets')).toHaveText('Reading 1');
  await expect(labMetric(lab, 'Cart B gets')).toHaveText('Reading 1');
  await lab.getByText('Both together', { exact: true }).click();
  await expect(lab.getByText('no conflict', { exact: true })).toBeVisible();
  await expect(labMetric(lab, 'Cart B gets')).toHaveText('Reading 2');
  await expect(labMetric(lab, 'Lowest total cost')).toHaveText('8.0');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('correction lab moves velocity only while the errors are linked', async ({ page }) => {
  await page.goto(fusion + 'kalman-filter');
  const lab = page.getByRole('region', { name: 'Correct with one reading' });
  await expect(labMetric(lab, 'Corrected position')).toHaveText('10.00 m');
  await expect(labMetric(lab, 'Velocity correction')).toHaveText('0.25 m/s');
  await lab.getByRole('slider', { name: /Link to velocity/ }).press('Home');
  await expect(labMetric(lab, 'Velocity correction')).toHaveText('0.00 m/s');
  await expect(labMetric(lab, 'Corrected position')).toHaveText('10.00 m');
});

const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
const pictures = '.static-illustration > svg:visible, .experiment .lab-figure svg:visible';

/** Shapes that reach more than a pixel outside their picture. The label check covers text only. A clipped group cannot leave it. */
function shapesOutside(drawings) {
  return drawings.flatMap(drawing => {
    const frame = drawing.getBoundingClientRect();
    return [...drawing.querySelectorAll('path, rect, circle, ellipse, line')].filter(shape => !shape.closest('[clip-path], clipPath')).flatMap(shape => {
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

async function expectSound(page, where) {
  const drawings = page.locator(pictures);
  expect(await drawings.evaluateAll(emptyCurves), where).toEqual([]);
  expect(await drawings.evaluateAll(shapesOutside), where).toEqual([]);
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
      test(`with every combination of control limits in ${lesson.id} at ${width} px`, async ({ page }) => {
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
            sliders.push(['Home', 'End'].map(end => ({ name: `${name} ${end}`, apply: () => slider.press(end) })));
          }
          await everyCombination(sliders, limits => expectSound(page, [options, limits].filter(Boolean).join(', ')));
        });
      });
    }
  }
});

test('fit lab keeps its cost curve on the chart and flattens it for a shared error', async ({ page }) => {
  await page.goto(fusion + 'weighted-least-squares');
  const lab = page.getByRole('region', { name: course.labs['weighted-fit'].title, exact: true });
  for (const name of ['Reader 1 spread', 'Reader 2 spread']) await lab.getByRole('slider', { name }).press('Home');
  const cost = lab.getByRole('img', { name: /Weighted cost/ });
  await expect(cost).toHaveAccessibleName(/lowest point is 32\.0, at 12\.00 metres/);
  const curve = cost.locator('path[stroke-linecap="round"]');
  const width = async () => (await curve.boundingBox()).width;
  const sharp = await width();
  expect(sharp).toBeGreaterThan(20);
  await lab.getByRole('slider', { name: 'Shared error spread' }).press('End');
  await expect(labMetric(lab, /^Variance of the fit/)).toHaveText('4.13 m²');
  await expect.poll(width).toBeGreaterThan(2 * sharp);
});

test('nonlinear lab says when the extended estimate leaves the chart', async ({ page }) => {
  for (const [lesson, note] of [['extended-kalman-filter', 'estimate 6.70 m, off the chart'], ['unscented-kalman-filter', 'extended filter 6.70 m, off the chart']]) {
    await page.goto(fusion + lesson);
    const lab = page.getByRole('region', { name: course.labs['nonlinear-comparison'].title, exact: true });
    await expect(lab.getByText('off the chart')).toHaveCount(0);
    for (const [name, value] of [['Prior mean', '0.5'], ['Prior spread', '2'], ['Reading', '8']]) await lab.getByRole('slider', { name, exact: true }).fill(value);
    await expect(lab.getByText(note, { exact: true })).toBeVisible();
    await expectSound(page, lesson);
  }
});

test('survey cart lab marks NEES values above the top of the chart', async ({ page }) => {
  await page.goto(fusion + 'estimator-consistency');
  const lab = page.getByRole('region', { name: course.labs['cart-trajectory'].title, exact: true });
  await expect(lab.getByText('arrow: above 12', { exact: true })).toBeVisible();
  await lab.getByRole('checkbox', { name: /outage/ }).uncheck();
  await lab.getByRole('slider', { name: 'Assumed push spread' }).press('End');
  await expect(lab.getByText('arrow: above 12', { exact: true })).toHaveCount(0);
});

test('prediction lab explains the band that is on the screen', async ({ page }) => {
  await page.goto(fusion + 'recursive-estimation');
  const lab = page.getByRole('region', { name: 'Let doubt grow while you wait', exact: true });
  await expect(lab.getByText(/The band widens because the speed is uncertain/)).toBeVisible();
  await lab.getByRole('slider', { name: 'Velocity spread' }).press('Home');
  await expect(lab.getByText(/the band keeps its width/)).toBeVisible();
  await expect(labMetric(lab, 'Position variance')).toHaveText('1.00 m²');
  await lab.getByRole('slider', { name: 'Random push' }).press('End');
  await expect(lab.getByText(/a random push can change it on the way/)).toBeVisible();
});
