import { expect, test } from '@playwright/test';
import { courseHref } from '../../src/courses.js';
import { expectLessonFigures } from './course-experience.js';
import { labelProblems } from './label-problems.js';

const pictures = '.static-illustration > svg:visible, .experiment .lab-figure svg:visible';

/** Shapes that reach more than a pixel outside their picture. Arrow heads are polygons. A clipped group cannot leave it. */
function shapesOutside(drawings) {
  return drawings.flatMap(drawing => {
    const frame = drawing.getBoundingClientRect();
    return [...drawing.querySelectorAll('path, rect, circle, ellipse, line, polygon, polyline')].filter(shape => !shape.closest('[clip-path], clipPath, pattern, defs')).flatMap(shape => {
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

export async function expectSound(page, where) {
  const drawings = page.locator(pictures);
  expect(await drawings.evaluateAll(emptyCurves), where).toEqual([]);
  expect(await drawings.evaluateAll(shapesOutside), where).toEqual([]);
  expect(await drawings.evaluateAll(outsideAxes), where).toEqual([]);
  await expect.poll(() => drawings.evaluateAll(labelProblems), where).toEqual([]);
  expect(await page.locator('.experiment').allTextContents(), where).not.toContainEqual(expect.stringMatching(/\b(NaN|Infinity|undefined)\b/));
}

/** Runs `visit` for every combination of the given steps. Each step only changes what differs from the last combination. */
async function everyCombination(steps, visit, path = []) {
  if (!steps.length) return visit(path.join(', '));
  for (const { name, apply } of steps[0]) {
    await apply();
    await everyCombination(steps.slice(1), visit, [...path, name]);
  }
}

/** The moment a playback lab opens at, its start and its last moment. */
async function playbackSteps(lab) {
  const back = lab.getByRole('button', { name: 'Reset playback' });
  if (!await back.count()) return [];
  const next = lab.locator('.lab-playback-buttons button').nth(1);
  const now = async () => Number.parseFloat((await lab.locator('.lab-playback-readout').textContent()).replace(/^\D*/, ''));
  const toEnd = async () => {
    await back.click();
    let steps = 0;
    for (let [before, after] = [-1, await now()]; after > before && steps < 200; steps += 1) {
      before = after;
      await next.click();
      after = await now();
    }
    await back.click();
    for (let step = 1; step < steps; step += 1) await next.click();
  };
  return [[
    { name: 'as opened', apply: async () => {} },
    { name: 'at the start', apply: () => back.click() },
    { name: 'played to the end', apply: toEnd },
  ]];
}

async function sliderSteps(lab) {
  const steps = [];
  for (const slider of await lab.getByRole('slider').all()) {
    const name = await slider.getAttribute('aria-label');
    const control = lab.getByRole('slider', { name, exact: true });
    // A control that has no effect at another setting is hidden there.
    const set = change => async () => { if (await control.count()) await change(); };
    const [min, max, step] = await slider.evaluate(input => [input.min, input.max, input.step || 1].map(Number));
    const middle = String(Number((min + Math.round((max - min) / 2 / step) * step).toFixed(4)));
    const ends = [
      { name: `${name} low`, apply: set(() => control.press('Home')) },
      { name: `${name} high`, apply: set(() => control.press('End')) },
    ];
    // Beyond four sliders the middle setting would multiply the states without a new limit.
    steps.push(steps.length < 4 ? [ends[0], { name: `${name} ${middle}`, apply: set(() => control.fill(middle)) }, ends[1]] : ends);
  }
  return steps;
}

async function choiceSteps(lab) {
  const steps = [];
  for (const group of await lab.getByRole('radiogroup').all()) {
    const choices = await group.getByRole('radio').all();
    steps.push(choices.map((choice, index) => ({ name: 'choice ' + (index + 1), apply: () => choice.click() })));
  }
  for (const box of await lab.getByRole('checkbox').all()) {
    // A box that another setting has locked keeps its state, and setChecked would wait for it for ever.
    steps.push([true, false].map(on => ({ name: on ? 'ticked' : 'clear', apply: async () => { if (await box.isEnabled()) await box.setChecked(on); } })));
  }
  return steps;
}

/** One test per course and width for every lesson, and one per lab lesson for every combination of its settings. */
export function checkCoursePictures(course) {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));

  test.describe('every picture draws its curves and stays inside its frame', () => {
    test.describe.configure({ mode: 'parallel' });
    // A broken curve logs an SVG error and leaves the page working, so every test here fails on one.
    let problems;
    test.beforeEach(({ page }) => {
      problems = [];
      page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
      page.on('pageerror', error => problems.push(error.message));
    });
    test.afterEach(() => expect(problems, 'browser errors').toEqual([]));

    // A lab scales to its width, so a shape can leave the frame on a desktop and not on a phone.
    for (const width of [320, 1280]) {
      test(`in all lessons at ${width} px`, async ({ page }) => {
        test.setTimeout(180_000);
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

      for (const lesson of lessons.filter(({ lab }) => lab)) {
        test(`with every combination of low, middle and high settings in ${lesson.id} at ${width} px`, async ({ page }) => {
          test.setTimeout(180_000);
          await page.setViewportSize({ width, height: 740 });
          await page.goto('/' + courseHref(course, lesson));
          const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
          await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          const sweep = async mode => {
            const visit = async options => everyCombination(await sliderSteps(lab), limits => expectSound(page, [mode, options, limits].filter(Boolean).join(', ')));
            await everyCombination([...await playbackSteps(lab), ...await choiceSteps(lab)], visit);
          };
          // A list can replace the other controls, so they are read again for each of its options.
          const list = lab.getByRole('combobox').first();
          if (!await list.count()) return sweep('');
          for (const value of await list.locator('option').evaluateAll(options => options.map(option => option.value))) {
            await list.selectOption(value);
            await sweep(value);
          }
        });
      }
    }
  });
}
