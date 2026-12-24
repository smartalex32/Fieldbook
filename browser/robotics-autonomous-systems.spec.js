import { expect, test } from '@playwright/test';
import { courseHref } from '../src/courses.js';
import course from '../src/courses/robotics-autonomous-systems/course.js';
import { expectLessonFigures } from './fixtures/course-experience.js';
import { labelProblems } from './fixtures/label-problems.js';

const robotics = '/#course/robotics-autonomous-systems/';

function labMetric(lab, name) {
  return lab.locator('.lab-metrics > div').filter({ hasText: name }).locator('dd');
}

test('arm lab distinguishes both velocity columns and exposes rank and components', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(robotics + 'jacobians-and-singularities');
  const lab = page.getByRole('region', { name: 'Explore arm workspace' });
  const plot = lab.getByRole('img', { name: /Planar arm/ });
  const elbow = lab.getByRole('slider', { name: /Elbow/ });
  await expect(plot).toHaveAccessibleName(/Rank one/);
  await expect(plot.locator('line[stroke-dasharray="6 3"] + path')).toHaveAttribute('fill', /var\(/);
  await expect(plot.locator('line[stroke-dasharray="2 2"] + path')).toHaveAttribute('fill', 'none');
  await expect(labMetric(lab, 'Shoulder column')).toHaveText('(0.000, 1.000) m/rad');
  await expect(labMetric(lab, 'Elbow column')).toHaveText('(0.000, 0.400) m/rad');
  await elbow.press('ArrowRight');
  await expect(labMetric(lab, 'Position Jacobian')).toHaveText('Rank two');
  await elbow.press('End');
  await expect(labMetric(lab, 'Position Jacobian')).toHaveText('Rank one (singular)');
  await expect(labMetric(lab, 'Elbow column')).toHaveText('(0.000, -0.400) m/rad');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  const practice = page.locator('.practice-question');
  await expect(practice.filter({ hasText: 'What tool displacement does the Jacobian predict?' })).toHaveCount(1);
  await expect(practice.filter({ hasText: 'What horizontal shift does the full geometry predict?' })).toHaveCount(1);
  const balance = practice.filter({ hasText: 'What actuator torques balance just that external load?' });
  await balance.getByRole('button', { name: 'Reveal answer' }).press('Enter');
  await expect(balance.getByText('to balance it.', { exact: false })).toBeVisible();
  await expect(practice.first().getByRole('button', { name: 'Reveal answer' })).toHaveAttribute('aria-expanded', 'false');
});

test('trajectory lab reports the worked run distance and checks both translation limits', async ({ page }) => {
  await page.goto(robotics + 'trajectory-planning');
  const lab = page.getByRole('region', { name: 'Compare route and trajectory' });
  const duration = lab.getByRole('slider', { name: /Time per straight run/ });
  await expect(labMetric(lab, 'Longest straight run')).toHaveText('4.00 m');
  await expect(labMetric(lab, 'Translation limits')).toHaveText('Limits exceeded');
  for (let i = 0; i < 8; i++) await duration.press('ArrowRight');
  await expect(duration).toHaveValue('10');
  await expect(labMetric(lab, 'Translation limits')).toHaveText('Within limits');
  await expect(labMetric(lab, 'Peak speed / limit')).toHaveText('0.60 m/s / 0.60 m/s');
  await expect(labMetric(lab, 'Peak acceleration / limit')).toHaveText('0.24 m/s² / 0.50 m/s²');
  await lab.getByRole('combobox', { name: 'Direct gate' }).selectOption('closed');
  await expect(labMetric(lab, 'Route distance')).toHaveText('7.00 m');
  await expect(labMetric(lab, 'Longest straight run')).toHaveText('2.50 m');
});

test('route search goes round when the direct gate closes', async ({ page }) => {
  await page.goto(robotics + 'graph-search');
  const lab = page.getByRole('region', { name: 'Compare route and trajectory' });
  await expect(labMetric(lab, 'Route cost')).toHaveText('8 moves');
  await lab.getByRole('combobox', { name: 'Direct gate' }).selectOption('closed');
  await expect(labMetric(lab, 'Route cost')).toHaveText('14 moves');
});

test('losing fresh position halts the running probe at the next tick', async ({ page }) => {
  await page.goto(robotics + 'mission-behaviour');
  const lab = page.getByRole('region', { name: 'Tick a behaviour tree' });
  await lab.getByRole('checkbox', { name: 'Position is fresh' }).uncheck();
  await expect(labMetric(lab, 'Active branch')).toHaveText('Sequence');
  await lab.getByRole('button', { name: 'Tick the tree' }).click();
  await expect(labMetric(lab, 'Active branch')).toHaveText('Enter hold');
  await expect(labMetric(lab, 'Probe')).toHaveText('1 of 3 steps down');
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

/** The state a playback lab opens in, and its last moment. Stepping past the end starts again, which reveals the length. */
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
  return [[{ name: 'as opened', apply: async () => {} }, { name: 'played to the end', apply: toEnd }]];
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

        const steps = await playbackSteps(lab);
        for (const list of await lab.locator('select').all()) {
          const values = await list.locator('option').evaluateAll(options => options.map(option => option.value));
          steps.push(values.map(value => ({ name: value, apply: () => list.selectOption(value) })));
        }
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
          await everyCombination(sliders, limits => expectInside(page, [options, limits].filter(Boolean).join(', ')));
        });
      });
    }
  }
});

test('stopping lab keeps drawing a person who stands still', async ({ page }) => {
  await page.goto(robotics + 'shared-space-safety');
  const lab = page.getByRole('region', { name: course.labs['stopping-room'].title, exact: true });
  const person = lab.locator('.lab-figure svg circle[cy="-49"]');
  await expect(person).toHaveCount(1);
  await lab.getByRole('slider', { name: /Walking speed/ }).press('Home');
  await expect(person).toHaveCount(1);
});

test('clean-run lab shows that 299 runs are the fewest that bring the bound below 1%', async ({ page }) => {
  await page.goto(robotics + 'verification-and-validation');
  const lab = page.getByRole('region', { name: course.labs['clean-runs'].title, exact: true });
  const runs = lab.getByRole('slider', { name: /Clean runs/ });
  await expect(labMetric(lab, '95% upper bound')).toHaveText('9.5%');
  await runs.fill('298');
  await expect(labMetric(lab, '95% upper bound')).toHaveText('1.000%');
  await runs.press('ArrowRight');
  await expect(labMetric(lab, '95% upper bound')).toHaveText('0.997%');
});
