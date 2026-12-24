import { expect, test } from '@playwright/test';
import { courseHref } from '../src/courses.js';
import course from '../src/courses/guidance-navigation-control/course.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { labelProblems } from './fixtures/label-problems.js';

const gnc = '/#course/guidance-navigation-control/';

function labMetric(lab, name) {
  return lab.locator('.lab-metrics > div').filter({ hasText: name }).locator('dd');
}

test('feeder lab uses only the first planned move and replans from where the belt stopped', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(gnc + 'model-predictive-control');
  const lab = page.getByRole('region', { name: 'Plan, move and plan again' });
  const move = lab.getByRole('button', { name: 'Make the first move' });
  await expect(labMetric(lab, 'Speeds in the plan')).toHaveText('0.6, 0.6 m/s');
  for (const position of ['0.45 m', '0.90 m', '1.20 m']) {
    await move.click();
    await expect(labMetric(lab, 'Measured position')).toHaveText(position);
  }
  await lab.getByRole('slider', { name: /Goal/ }).press('End');
  await expect(labMetric(lab, 'Measured position')).toHaveText('0.00 m');
  await expect(labMetric(lab, 'Plan misses the goal by')).toHaveText('1.20 m');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('tuning lab shows windup only when conditional integration is off', async ({ page }) => {
  await page.goto(gnc + 'tuning-and-saturation');
  const lab = page.getByRole('region', { name: 'Tune a sampled loop under limits' });
  const speed = labMetric(lab, 'Speed at 8 s');
  const held = parseFloat(await speed.textContent());
  await lab.getByText('Conditional integration', { exact: true }).click();
  await expect.poll(async () => parseFloat(await speed.textContent())).toBeGreaterThan(held + 0.1);
});

const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
const pictures = '.static-illustration > svg:visible, .experiment .lab-figure svg:visible';

/** Shapes that reach more than a pixel outside their picture. The label check covers text only. */
function shapesOutside(drawings) {
  return drawings.flatMap(drawing => {
    const frame = drawing.getBoundingClientRect();
    return [...drawing.querySelectorAll('path, rect, circle, ellipse, line')].flatMap(shape => {
      const bounds = shape.getBoundingClientRect();
      const over = Math.max(frame.left - bounds.left, bounds.right - frame.right, frame.top - bounds.top, bounds.bottom - frame.bottom);
      return over > 1 ? [`${shape.tagName} is ${over.toFixed(1)} px outside: ${drawing.getAttribute('aria-label') ?? drawing.querySelector('title')?.textContent}`] : [];
    });
  });
}

async function expectInside(page, where) {
  const drawings = page.locator(pictures);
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

/** The feeder lab has no playback. Changing a control starts its run again, so the moves come after the controls. */
async function expectMovesInside(page, lab, where) {
  const move = lab.getByRole('button', { name: 'Make the first move' });
  for (let moves = 1; await move.count() && await move.isEnabled(); moves += 1) {
    await move.click();
    await expectInside(page, `${where}, after ${moves} moves`);
  }
}

test.describe('every picture stays inside its frame', () => {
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
        await expectInside(page, lesson.id);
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

        // Some switches only appear once a gain is above zero.
        for (const slider of await lab.getByRole('slider').all()) await slider.press('End');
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
          await everyCombination(sliders, async limits => {
            const where = [options, limits].filter(Boolean).join(', ');
            await expectInside(page, where);
            await expectMovesInside(page, lab, where);
          });
        });
      });
    }
  }
});

test('feeder lab says a near miss comes from the listed speeds, not from the length of the plan', async ({ page }) => {
  await page.goto(gnc + 'model-predictive-control');
  const lab = page.getByRole('region', { name: 'Plan, move and plan again' });
  for (let move = 0; move < 2; move += 1) await lab.getByRole('button', { name: 'Make the first move' }).click();
  await expect(labMetric(lab, 'Measured position')).toHaveText('0.90 m');
  await expect(lab.getByText('closest listed speeds miss by 0.10 m')).toBeVisible();
  await lab.getByRole('slider', { name: /Goal/ }).press('End');
  await expect(lab.getByText('goal is beyond this plan')).toBeVisible();
});

test('effort lab counts the command limit in the cost of the run', async ({ page }) => {
  await page.goto(gnc + 'linear-quadratic-regulation');
  const lab = page.getByRole('region', { name: course.labs['effort-price'].title, exact: true });
  await lab.getByRole('slider', { name: 'Price of effort' }).fill('1');
  await lab.getByRole('slider', { name: 'Gain', exact: true }).fill('2');
  await lab.getByRole('slider', { name: 'Command limit' }).fill('1');
  await expect(labMetric(lab, 'Cost of your gain')).toHaveText('2.17');
  await expect(labMetric(lab, 'Its cost with no limit')).toHaveText('2.00');
});

test('response lab opens a second-order system that overshoots less as damping rises', async ({ page }) => {
  await page.goto(gnc + 'first-and-second-order');
  const lab = page.getByRole('region', { name: course.labs['feedback-step-bode'].title, exact: true });
  await lab.getByRole('radio', { name: 'Second-order system' }).click();
  await expect(labMetric(lab, 'Overshoot')).toHaveText('16.3%');
  const damping = lab.getByRole('slider', { name: 'Damping ratio' });
  await damping.press('Home');
  await expect(labMetric(lab, 'Overshoot')).toHaveText('52.7%');
  await damping.press('End');
  await expect(labMetric(lab, 'Overshoot')).toHaveText('none');
});

test('wheel lab does not report a wheel exactly at the limit as over it', async ({ page }) => {
  await page.goto(gnc + 'trajectory-tracking');
  const lab = page.getByRole('region', { name: course.labs['wheel-limits'].title, exact: true });
  await expect(lab.getByText('over the limit', { exact: true })).toBeVisible();
  for (const slider of await lab.getByRole('slider').all()) await slider.press('End');
  await expect(lab.getByText('asked 1.20', { exact: true })).toBeVisible();
  await expect(lab.getByText('within the limit', { exact: true })).toBeVisible();
});
