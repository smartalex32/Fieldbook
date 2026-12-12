import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { courseHref } from '../src/catalog.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

const id = 'programming-languages-compiler-engineering';
const route = lesson => `/#course/${id}/${lesson}`;
const labOf = (page, name) => page.getByRole('main').getByRole('region', { name, exact: true });
const fits = page => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth));
const metricsOf = lab => lab.locator('.lab-metrics');

test.describe.configure({ mode: 'parallel' });
checkCourseExperience(id, { checkConsole: true });

for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
  test(`Calx unit openings prepare direct arrivals at ${width}px in ${colorScheme}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const course = catalog.coursesById.get(id);
    const main = page.getByRole('main');
    for (const { lessons } of course.curriculum.flatMap(group => group.units)) {
      const [intro] = lessons;
      const practice = lessons.find(lesson => !lesson.intro);
      await page.goto('/' + courseHref(course, practice));
      const prepare = (await openCourseUnits(page)).getByRole('link', { name: intro.title, exact: true });
      await expect(prepare).toHaveAttribute('href', courseHref(course, intro));
      await prepare.press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(intro.title);
      await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(practice.title);
    }
  });
}

for (const [width, colorScheme] of [[320, 'light'], [320, 'dark'], [1280, 'light'], [1280, 'dark']]) {
  test(`Calx lab edges fit ${width}px in ${colorScheme} at 200% root text size`, async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const course = catalog.coursesById.get(id);
    const labLessons = [...new Map(course.lessons.filter(lesson => lesson.lab).map(lesson => [lesson.lab, lesson])).values()];
    for (const lesson of labLessons) {
      await test.step(lesson.id, async () => {
        await page.goto(route(lesson.id));
        const lab = labOf(page, course.labs[lesson.lab].title);
        await expect(metricsOf(lab)).toBeVisible();
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
        for (const slider of await lab.getByRole('slider').all()) {
          const initial = await slider.inputValue();
          for (const [key, attribute] of [['Home', 'min'], ['End', 'max']]) {
            if (await slider.getAttribute('min') === await slider.getAttribute('max')) continue;
            const bound = await slider.getAttribute(attribute);
            await slider.press(key);
            await expect(slider).toBeFocused();
            await expect(slider).toHaveValue(bound);
            await expect(metricsOf(lab)).not.toContainText(/\b(?:NaN|Infinity|undefined)\b/);
          }
          await reset.press('Enter');
          await expect(slider).toHaveValue(initial);
        }
        const summary = lab.locator('details > summary').first();
        if (await summary.count()) await summary.press('Enter');
        const source = lab.getByRole('textbox', { name: /Calx source/ });
        if (await source.count()) {
          await source.fill('let ' + 'a'.repeat(1000) + ' = 1;\nreturn é🌿;');
          await expect(lab.getByText(/Lexical error at 2:8/)).toBeVisible();
          await fits(page).toBe(width);
          await reset.press('Enter');
          await expect(metricsOf(lab)).toBeVisible();
        }
        await fits(page).toBe(width);
      });
    }
    expect(pageErrors).toEqual([]);
  });
}

test('Calx token highlights, parse trace, typed tree and checker stay in sync', async ({ page }) => {
  await page.goto(route('recursive-descent'));
  const syntax = labOf(page, 'Trace Calx tokens, parsing and syntax trees');
  const mode = syntax.getByRole('combobox', { name: 'View mode' });
  const preset = syntax.getByRole('combobox', { name: 'Program preset' });
  await mode.selectOption('tokens');
  await expect(syntax.locator('mark')).toHaveText('return');
  await syntax.getByRole('button', { name: 'Next token' }).click();
  await expect(syntax.locator('mark')).toHaveText('2');
  await mode.selectOption('trace');
  await expect(syntax.getByRole('region', { name: 'Parse trace', exact: true })).toContainText('binding power');
  await mode.selectOption('ast');
  await preset.selectOption('parenthesised');
  await syntax.getByRole('slider', { name: 'Tree node' }).press('Home');
  await syntax.getByRole('slider', { name: 'Tree node' }).press('ArrowRight');
  await syntax.getByRole('slider', { name: 'Tree node' }).press('ArrowRight');
  await expect(syntax.getByRole('img', { name: /highlighted node is Binary \*/ })).toBeVisible();
  await preset.selectOption('type-err');
  await expect(syntax.getByText(/Type error at 2:8/)).toBeVisible();

  await page.goto(route('type-checking'));
  const types = labOf(page, 'Inspect Calx types and lexical scopes');
  await expect(types.getByRole('img', { name: /Syntax tree/ }).getByText(': ! error')).toBeVisible();
  await types.getByText('Inspect symbol table and type rules applied').press('Enter');
  await expect(types.getByRole('table', { name: 'Symbol table' })).toContainText('bool');
});

test('Calx IR and VM show observable results and changing execution costs', async ({ page }) => {
  await page.goto(route('local-optimisations'));
  const ir = labOf(page, 'Inspect and optimise Calx intermediate code');
  await expect(metricsOf(ir)).toContainText('5 → 1');
  await ir.getByRole('checkbox', { name: 'Dead-code elimination' }).press('Space');
  await expect(metricsOf(ir)).toContainText('5 → 5');
  await ir.getByRole('combobox', { name: 'Program preset' }).selectOption('abs-branch');
  await ir.getByRole('combobox', { name: 'IR view' }).selectOption('ssa');
  await expect(ir.getByRole('img', { name: /Control-flow graph.*when true.*when false/ })).toBeVisible();
  await ir.getByText('Inspect IR listings, pass log and dominance').press('Enter');
  await expect(ir.getByRole('region', { name: 'Before passes, main' })).toContainText('phi(');

  await page.goto(route('bytecode-vm'));
  const vm = labOf(page, 'Step through the Calx bytecode machine');
  const state = metricsOf(vm);
  await expect(state).toContainText('Total steps executed75');
  await expect(state).toContainText('Return value15');
  await vm.getByRole('button', { name: 'Step forward' }).click();
  await expect(vm.getByRole('slider', { name: 'VM execution step' })).toHaveValue('1');
  await vm.getByRole('combobox', { name: 'Program preset' }).selectOption('const-fold');
  await expect(state).toContainText('Total steps executed14');
  await vm.getByRole('checkbox', { name: /Run optimised bytecode/ }).check();
  await expect(state).toContainText('Total steps executed2');
  await expect(state).toContainText('Return value28');
  await vm.getByRole('textbox', { name: 'Calx source' }).fill('while true {}');
  await expect(state).toContainText('Total steps executed256');
  await expect(state).toContainText('Return valueIncomplete');
  await expect(vm.getByText('Comparison incomplete')).toBeVisible();
  await vm.getByRole('textbox', { name: 'Calx source' }).fill('return 10 / 0;');
  await expect(vm.getByText('Matches interpreter')).toBeVisible();
  await expect(vm.getByText(/Division by zero/)).toBeVisible();
});

test('Calx CFG routes large branch graphs and labels only natural loop edges', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 790 });
  await page.goto(route('static-single-assignment'));
  const ir = labOf(page, 'Inspect and optimise Calx intermediate code');
  const editor = ir.getByRole('textbox', { name: 'Calx source' });
  const graph = ir.getByRole('img', { name: /^Control-flow graph/ });
  await editor.fill('if (x < 0) { if (x < -1) { print 1; } else { print 2; } } return x;');
  await expect(graph).toHaveAccessibleName(/B5 to B2/);
  await expect(graph).not.toHaveAccessibleName(/back edge/);
  await ir.getByText('Inspect control-flow edges', { exact: true }).press('Enter');
  await expect(ir.getByRole('row', { name: 'B5 B2 Unconditional No' })).toBeVisible();

  await editor.fill('if (x < 0) { print x; }\n'.repeat(12) + 'return x;');
  await expect(graph).toHaveAccessibleName(/25 basic blocks/);
  expect(await graph.evaluate(svg => Array.from(svg.querySelectorAll('path[d]:not(defs path)')).every(path => {
    const bounds = path.getBBox();
    const view = svg.viewBox.baseVal;
    return bounds.x >= view.x && bounds.x + bounds.width <= view.x + view.width;
  }))).toBe(true);
  await fits(page).toBe(320);

  await ir.getByRole('combobox', { name: 'Program preset' }).selectOption('sum-loop');
  await expect(graph).toHaveAccessibleName(/B2 to B1 \(back edge\)/);
});

test('Calx VM input and reset work with touch', async ({ browser, browserName, baseURL }) => {
  const device = devices[browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7'];
  const page = await browser.newPage({ ...device, baseURL, colorScheme: 'dark', reducedMotion: 'reduce' });
  try {
    await page.goto(route('bytecode-vm'));
    const lab = labOf(page, 'Step through the Calx bytecode machine');
    const slider = lab.getByRole('slider', { name: 'Input argument n' });
    await expect(slider).toHaveValue('5');
    const { width, height } = await slider.boundingBox();
    await slider.tap({ position: { x: width - 3, y: height / 2 } });
    await expect(slider).toHaveValue('8');
    await expect(metricsOf(lab)).toContainText('Return value36');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(slider).toHaveValue('5');
    await expect(metricsOf(lab)).toContainText('Return value15');
    await fits(page).toBe(device.viewport.width);
  } finally {
    await page.close();
  }
});

test('Calx collector compares the same cycle after dropping the root', async ({ page }) => {
  await page.goto(route('manual-and-counted-memory'));
  const lab = labOf(page, 'Compare heap collection policies');
  const collector = lab.getByRole('combobox', { name: 'Collector', exact: true });
  await expect(collector).toHaveValue('refcount');
  await lab.getByRole('slider', { name: 'Collector step' }).press('End');
  await expect(metricsOf(lab)).toContainText('Leaked at endC, D');
  await collector.selectOption('mark-sweep');
  await lab.getByRole('checkbox', { name: 'Drop the root before marking' }).check();
  await lab.getByRole('slider', { name: 'Collector step' }).press('End');
  await expect(metricsOf(lab)).toContainText('Reclaimed9 words');
  await expect(lab.getByRole('img', { name: /C is freed, D is freed/ })).toBeVisible();
});

test('Calx explains its typing and dataflow notation in the rendered equations', async ({ page }) => {
  for (const [lesson, definition] of [
    ['type-checking', 'Type environment, which gives the types of the names in scope.'],
    ['dataflow-analysis', 'Variables live on entry to the block.'],
  ]) {
    await page.goto(route(lesson));
    const main = page.getByRole('main');
    const equation = main.getByRole('button', { name: /Show equation terms/ })
      .and(main.locator('.equation-display')).first();
    await expect(equation).toBeVisible();
    await equation.press('Enter');
    await expect(page.getByRole('tooltip').getByText(definition)).toBeVisible();
    await expect(page.getByRole('tooltip').getByText('Definition unavailable.')).toHaveCount(0);
    await page.keyboard.press('Escape');
  }
});
