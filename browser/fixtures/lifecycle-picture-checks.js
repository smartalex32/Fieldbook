import { expect, test } from '@playwright/test';
import { courseHref } from '../../src/courses.js';
import { expectLessonFigures } from './course-experience.js';
import { labelProblems } from './label-problems.js';

const pictures = '.static-illustration > svg:visible, .experiment .lab-figure svg:visible';

/** Shapes that reach more than a pixel outside their picture. The label check covers text only. */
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

/** Paths with nothing to draw, and any shape with a coordinate that is not a number. */
function brokenShapes(drawings) {
  return drawings.flatMap(drawing => [...drawing.querySelectorAll('path, rect, circle, line, text')].filter(shape => {
    const values = [...shape.attributes].filter(({ name }) => /^(d|x|y|x1|x2|y1|y2|cx|cy|r|width|height|transform)$/.test(name)).map(({ value }) => value);
    return values.some(value => /NaN|undefined|Infinity/.test(value)) || (shape.tagName === 'path' && !/^M.*[a-z]/i.test(shape.getAttribute('d') ?? ''))
      || (shape.tagName === 'text' && /NaN|undefined|Infinity/.test(shape.textContent));
  }).map(shape => `${shape.outerHTML.slice(0, 120)} in ${drawing.getAttribute('aria-label') ?? drawing.querySelector('title')?.textContent}`));
}

/** Curves, areas and points that leave the axes of their FigurePlot. Straight dashed guides may leave them. */
function outsideAxes(drawings) {
  return drawings.flatMap(drawing => [...drawing.querySelectorAll('g > path')].flatMap(axes => {
    const corner = /^M([\d.-]+) ([\d.-]+)V([\d.-]+)H([\d.-]+)$/.exec(axes.getAttribute('d') ?? '')?.slice(1).map(Number);
    if (!corner || axes.getAttribute('stroke-width') !== '1.4' || !axes.previousElementSibling?.querySelector('line')) return [];
    const [left, top, bottom, right] = corner;
    const over = [];
    for (let next = axes.nextElementSibling; next; next = next.nextElementSibling) {
      if (!next.matches('circle, rect, path[stroke-linecap="round"], path[fill-opacity]')) continue;
      const box = next.getBBox();
      const point = next.tagName === 'circle' ? { x: box.x + box.width / 2, y: box.y + box.height / 2, width: 0, height: 0 } : box;
      const past = Math.max(left - point.x, point.x + point.width - right, top - point.y, point.y + point.height - bottom);
      if (past > 1) over.push(`${next.tagName} is ${past.toFixed(1)} units outside the axes: ${drawing.getAttribute('aria-label') ?? drawing.querySelector('title')?.textContent}`);
    }
    return over;
  }));
}

async function expectSound(page, where) {
  const drawings = page.locator(pictures);
  for (const check of [brokenShapes, shapesOutside, outsideAxes, labelProblems]) expect(await drawings.evaluateAll(check), where).toEqual([]);
  expect(await page.locator('.experiment').evaluateAll(labs => labs.filter(lab => /NaN|undefined|Infinity/.test(lab.textContent)).length), where).toBe(0);
}

/** Opens each equation in the lesson text and checks that every symbol in it has a meaning. */
async function expectDefinedSymbols(page, where) {
  for (const equation of await page.locator('#concepts .equation-trigger').all()) {
    await equation.click();
    const legend = page.locator('.equation-legend, [role="tooltip"], .definition-popover').first();
    await expect(legend, where).toBeVisible();
    await expect(page.getByText('Definition unavailable.'), where).toHaveCount(0);
    await page.keyboard.press('Escape');
  }
}

/** Runs `visit` for every combination of the given steps. */
async function everyCombination(steps, visit, path = []) {
  if (!steps.length) return visit(path.join(', '));
  for (const { name, apply } of steps[0]) {
    await apply();
    await everyCombination(steps.slice(1), visit, [...path, name]);
  }
}

async function sliderSteps(lab) {
  const steps = [];
  for (const slider of await lab.getByRole('slider').all()) {
    const name = await slider.getAttribute('aria-label');
    const middle = await slider.evaluate(({ min, max, step }) => String(Number((Number(min) + Math.round((max - min) / 2 / (step || 1)) * (step || 1)).toFixed(4))));
    steps.push([['low', () => slider.press('Home')], ['middle', () => slider.fill(middle)], ['high', () => slider.press('End')]].map(([at, apply]) => ({ name: `${name} ${at}`, apply })));
  }
  return steps;
}

/**
 * Checks every drawing of a course at both widths, and every lab lesson in all combinations of its choices with low,
 * middle and high slider settings. A lab with a sequence is also taken to its last step for each choice.
 */
export function checkPictures(course) {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  test.describe('every picture draws its curves and stays inside its frame', { tag: '@course:' + course.id }, () => {
    test.describe.configure({ mode: 'parallel' });
    let problems;
    test.beforeEach(({ page }) => {
      problems = [];
      page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
      page.on('pageerror', error => problems.push(error.message));
    });
    test.afterEach(() => expect(problems, 'browser errors').toEqual([]));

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
          if (width === 1280) await expectDefinedSymbols(page, lesson.id);
        }
      });

      for (const lesson of lessons.filter(({ lab }) => lab)) {
        test(`with every combination of settings in ${lesson.id} at ${width} px`, async ({ page }) => {
          test.setTimeout(180_000);
          await page.setViewportSize({ width, height: 740 });
          await page.goto('/' + courseHref(course, lesson));
          const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
          await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          const next = lab.getByRole('button', { name: 'Next step' });
          const visit = async where => {
            await expectSound(page, where);
            for (let step = 0; step < 24 && await next.count() && await next.isEnabled(); step += 1) {
              await next.click();
              await expectSound(page, `${where}, ${step + 1} steps on`);
            }
          };
          // A choice can add or remove other controls, so each group is looked up again when it is used.
          const choices = async path => {
            const groups = lab.getByRole('radiogroup');
            const index = path.length;
            if (index < await groups.count()) {
              for (let option = 0; index < await groups.count() && option < await groups.nth(index).getByRole('radio').count(); option += 1) {
                await groups.nth(index).getByRole('radio').nth(option).click();
                await choices([...path, option + 1]);
              }
              return;
            }
            // A list can remove a checkbox too, so they are looked up after the lists are set.
            const boxes = async () => (await lab.getByRole('checkbox').all()).slice(0, 4).map((box, at) => [false, true].map(on => ({ name: `box ${at + 1} ${on ? 'on' : 'off'}`, apply: async () => { if (await box.isEnabled()) await box.setChecked(on); } })));
            const lists = [];
            for (const list of await lab.locator('select').all()) {
              const values = await list.locator('option').evaluateAll(options => options.map(option => option.value));
              lists.push(values.map(value => ({ name: value, apply: () => list.selectOption(value) })));
            }
            await everyCombination(lists, async picked => everyCombination(await boxes(), async ticked => everyCombination(await sliderSteps(lab), limits =>
              visit([path.join('-'), picked, ticked, limits].filter(Boolean).join(', ')))));
          };
          await choices([]);
        });
      }
    }
  });
}
