import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import course from '../src/courses/radar/course.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { labelProblems } from './fixtures/label-problems.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

// A broken curve logs an SVG error and leaves the page working, so every test here fails on one.
let problems;
test.beforeEach(({ page }) => {
  problems = [];
  page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
  page.on('pageerror', error => problems.push(error.message));
});
test.afterEach(() => expect(problems, 'browser errors').toEqual([]));

const lessons = course.curriculum.flatMap(group => group.units).slice(0, 8).flatMap(unit => unit.lessons);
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
    return data.filter(shape => !shape.closest('[clip-path]')).flatMap(shape => {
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
        for (const list of await lab.locator('select').all()) {
          const values = await list.locator('option').evaluateAll(options => options.map(option => option.value));
          steps.push(values.map(value => ({ name: value, apply: () => list.selectOption(value) })));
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

checkNarrowVisuals({ title: 'Radar units 1 to 8', courses: [{ ...catalog.coursesById.get('radar'), lessons }] });

async function openLab(page, lessonId) {
  const lesson = lessons.find(({ id }) => id === lessonId);
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return lab;
}

const metric = (lab, name) => lab.locator('.lab-metrics > div').filter({ hasText: name }).locator('dd');

test('every symbol in the equations of these lessons has a definition', async ({ page }) => {
  test.setTimeout(180_000);
  for (const lesson of lessons) {
    await page.goto('/' + courseHref(course, lesson));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
    for (const equation of await page.locator('.equation-trigger:visible').all()) {
      // Lesson content that arrives late can replace the button during the first click.
      await expect(async () => {
        if (await equation.getAttribute('aria-expanded') !== 'true') await equation.click();
        await expect(equation).toHaveAttribute('aria-expanded', 'true', { timeout: 500 });
      }).toPass();
      await expect(page.getByText('Definition unavailable.'), lesson.id).toHaveCount(0);
      await page.keyboard.press('Escape');
    }
  }
});

test('tracking lab runs past the turn when the filter allows no change of motion', async ({ page }) => {
  const lab = await openLab(page, 'tracking-models-kalman');
  await expect(metric(lab, 'Error of the estimates')).toHaveText('3.7 m');
  await lab.getByRole('slider', { name: 'Allowed change of motion' }).press('Home');
  await expect(metric(lab, 'Error of the estimates')).toHaveText('12.1 m');
  await lab.getByRole('button', { name: 'Next scan' }).click();
  await expect(lab.getByRole('status').filter({ hasText: 'Predicted' })).toContainText('The estimate moves by');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).click();
  await expect(metric(lab, 'Error of the estimates')).toHaveText('3.7 m');
});

test('gating lab pairs both boats by the lowest total and matches the practice answer', async ({ page }) => {
  const lab = await openLab(page, 'gating-association-lifecycle');
  await expect(lab.getByText('track B without a reading')).toBeVisible();
  await lab.getByText('Lowest total', { exact: true }).click();
  await expect(lab.getByText('both tracks have a reading')).toBeVisible();
  await lab.getByRole('slider', { name: 'Reading 1, east' }).fill('8');
  await lab.getByRole('slider', { name: 'Reading 1, north' }).fill('15');
  await expect(metric(lab, 'A to reading 1')).toHaveText('6.25');
});

test('estimation lab keeps a fixed error however many looks are averaged', async ({ page }) => {
  const lab = await openLab(page, 'estimation-accuracy-and-models');
  await lab.getByRole('slider', { name: 'Fixed error' }).fill('15');
  await lab.getByRole('slider', { name: 'Looks averaged' }).press('End');
  await expect(metric(lab, 'Scatter of the results')).toHaveText('1.5 m');
  await expect(metric(lab, 'Shift of the mean')).toHaveText('15.0 m');
  await lab.getByRole('checkbox', { name: 'Second buoy' }).check();
  await expect(lab.getByText('one merged peak')).toBeVisible();
  await lab.getByRole('slider', { name: 'Bandwidth' }).fill('3');
  await expect(lab.getByText('two peaks', { exact: true })).toBeVisible();
});

test('threshold lab opens on the scene that each lesson describes', async ({ page }) => {
  await expect((await openLab(page, 'cfar-detector-evaluation')).getByText('1 of 2 boats, 0 false alarms')).toBeVisible();
  const lab = await openLab(page, 'detection-models-and-clutter-edges');
  await expect(lab.getByText('3 of 3 boats, 1 false alarm', { exact: true })).toBeVisible();
  await lab.getByLabel('Background estimate').selectOption('larger');
  await expect(lab.getByText('2 of 3 boats, 0 false alarms')).toBeVisible();
});

const figure = (page, title) => page.locator('figure.static-illustration').filter({ hasText: title }).locator(':scope > svg');
async function openFigure(page, lessonId, title) {
  await page.goto('/' + courseHref(course, lessons.find(({ id }) => id === lessonId)));
  await expect(figure(page, title)).toBeVisible();
  return figure(page, title);
}
/** Straight lines of the arrows in a drawing, from tail to head. */
const arrows = drawing => drawing.locator('line').evaluateAll(lines => lines.filter(line => line.nextElementSibling?.matches('polygon')).map(line => ({
  ...Object.fromEntries(['x1', 'y1', 'x2', 'y2'].map(name => [name, Number(line.getAttribute(name))])), dashed: line.hasAttribute('stroke-dasharray'), width: Number(line.getAttribute('stroke-width')),
})));

test('crests reach the middle of the antenna before its edges', async ({ page }) => {
  const drawing = await openFigure(page, 'waves-polarization-farfield', 'Far away, the crests look flat');
  const crests = await drawing.locator('path').evaluateAll(paths => paths.map(path => /^M([\d.]+) [\d.]+Q([\d.]+) /.exec(path.getAttribute('d'))).filter(Boolean).map(([, edge, bend]) => (bend - edge) / 2));
  expect(crests).toHaveLength(8);
  // Crests are 34 units apart. The edge is late by 0.83 of a wavelength in the upper row and by 0.06 in the lower one.
  for (const [k, lag] of crests.entries()) expect(lag / 34).toBeCloseTo(k < 4 ? 0.83 : 0.06, 1);
});

test('a receiving rod lies along the field of its own wave', async ({ page }) => {
  const drawing = await openFigure(page, 'what-travels-in-a-radio-wave', 'Two directions for the electric field');
  const slanted = (await arrows(drawing)).find(({ x1, x2, y1, y2 }) => Math.abs(x2 - x1) > 1 && Math.abs(y2 - y1) > 1);
  const rods = await drawing.locator('path[stroke-width="5"]').evaluateAll(paths => paths.map(path => /^M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)$/.exec(path.getAttribute('d'))).filter(Boolean).map(match => match.slice(1).map(Number)));
  expect(rods).toHaveLength(1);
  const [[a, b, d, e]] = rods; const [u, v] = [slanted.x2 - slanted.x1, slanted.y2 - slanted.y1];
  expect(Math.abs((d - a) * u + (e - b) * v) / Math.hypot(d - a, e - b) / Math.hypot(u, v)).toBeGreaterThan(0.98);
});

test('waves leave the radar and echoes come back to it on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  const lab = await openLab(page, 'what-is-radar');
  await lab.getByRole('slider', { name: 'Distance to the rain' }).press('Home');
  for (const [stage, sent, echoes] of [['2 Scatter', 1, 0], ['3 Return', 0, 1], ['4 Receive', 0, 1], ['5 Show', 1, 1]]) {
    await lab.getByRole('radio', { name: stage }).click();
    const drawn = await arrows(lab.locator('.lab-figure svg').first());
    expect(drawn.filter(({ dashed }) => !dashed), stage).toHaveLength(sent);
    expect(drawn.filter(({ dashed }) => dashed), stage).toHaveLength(echoes);
    for (const { x1, x2, dashed } of drawn) expect(dashed ? x1 - x2 : x2 - x1, stage).toBeGreaterThan(8);
  }
});

test('speed map says when the ground hides the boat', async ({ page }) => {
  const lab = await openLab(page, 'range-doppler-mti');
  await lab.getByRole('slider', { name: 'Speed of the boat' }).fill('5');
  await lab.getByRole('slider', { name: 'Pulses in the record' }).fill('28');
  await expect(lab.getByText('boat is hidden by the ground')).toBeVisible();
  await lab.getByRole('checkbox', { name: /taper/i }).check();
  await expect(lab.getByText('boat at +5.0 m/s')).toBeVisible();
});

test('coupler lab shows both limits of a small reflection', async ({ page }) => {
  const lab = await openLab(page, 'rf-subassemblies');
  await lab.getByRole('slider', { name: 'Directivity' }).fill('14');
  await lab.getByRole('slider', { name: 'Reflected voltage' }).fill('0.1');
  await expect(lab.getByText('0.10 to 0.90 mW')).toBeVisible();
  await expect(lab.locator('.lab-stage-badge[data-tone="danger"]')).toHaveText('0.10 to 0.90 mW');
});

test('electrons are bunched between the cavities, before the strong wave leaves', async ({ page }) => {
  const drawing = await openFigure(page, 'waveguide-modes-and-rf-devices', 'How a klystron amplifies');
  const at = async name => Number(await drawing.getByText(name, { exact: true }).getAttribute('x'));
  const order = [await at('even stream'), await at('weak wave in'), await at('speeds differ'), await at('bunches'), await at('strong wave out')];
  expect(order).toEqual([...order].sort((a, b) => a - b));
});

test('a slanted sheet sends the strong echo off on the side of the radar', async ({ page }) => {
  const drawing = await openFigure(page, 'what-counts-as-an-echo', 'The same sheet, two echoes');
  const strong = (await arrows(drawing)).find(({ width, x1 }) => width === 5 && x1 > 212);
  const [ax, ay, bx, by] = (await drawing.locator('path[stroke-width="5"]').evaluateAll(paths => paths.map(path => path.getAttribute('d')))).map(d => /^M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)$/.exec(d)).find(Boolean).slice(1).map(Number);
  const side = (x, y) => Math.sign((bx - ax) * (y - ay) - (by - ay) * (x - ax));
  expect(side(strong.x1, strong.y1)).toBe(side(228, 78));
  expect(side(strong.x2, strong.y2)).toBe(side(228, 78));
  // A wave going right leaves a mirror at twice the angle of the mirror.
  const mirror = 2 * Math.atan2(by - ay, bx - ax);
  expect(Math.atan2(strong.y2 - strong.y1, strong.x2 - strong.x1)).toBeCloseTo(mirror, 1);
});
