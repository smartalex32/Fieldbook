import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { courseHref } from '../src/catalog.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { openCourseUnits } from './fixtures/course-navigation.js';
import { checkCoursePictures, expectSound } from './fixtures/sensing-pictures.js';

const id = 'programming-languages-compiler-engineering';
const route = lesson => `/#course/${id}/${lesson}`;
const labOf = (page, name) => page.getByRole('main').getByRole('region', { name, exact: true });
const fits = page => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth));

test.describe.configure({ mode: 'parallel' });
checkCourseExperience(id, { checkConsole: true });
// The six passes of the `ir` lab only show in two of its four views and have 64 combinations, so its sweep is below.
checkCoursePictures(withoutLab(catalog.coursesById.get(id), 'ir'));

function withoutLab(course, lab) {
  const strip = lesson => lesson.lab === lab ? { ...lesson, lab: undefined } : lesson;
  return { ...course, curriculum: course.curriculum.map(group => ({ ...group, units: group.units.map(unit => ({ ...unit, lessons: unit.lessons.map(strip) })) })) };
}

for (const width of [320, 1280]) {
  test(`every program, view and pass of the intermediate code lab is drawn soundly at ${width} px`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height: 740 });
    const { lab } = await openLab(page, 'three-address-code');
    const list = lab.getByRole('combobox', { name: 'Program preset' });
    const boxes = lab.getByRole('checkbox');
    for (const program of await list.locator('option').evaluateAll(options => options.map(({ value }) => value))) {
      await list.selectOption(program);
      for (const view of ['Three-address code', 'SSA']) {
        await lab.getByRole('radio', { name: view, exact: true }).click();
        await expectSound(page, `${program}, ${view}`);
      }
      for (const view of ['After passes', 'LLVM text']) {
        await lab.getByRole('radio', { name: view, exact: true }).click();
        const count = await boxes.count();
        expect(count).toBe(6);
        // No pass, each pass alone, then all of them.
        for (const chosen of [[], ...Array.from({ length: count }, (_, k) => [k]), [...Array(count).keys()]]) {
          for (let k = 0; k < count; k += 1) await boxes.nth(k).setChecked(chosen.includes(k));
          await expectSound(page, `${program}, ${view}, passes ${chosen.join(' ')}`);
        }
      }
    }
  });
}

/** Opens the lab of one lesson, with short ways to read a result and set a control. */
async function openLab(page, lesson) {
  const course = catalog.coursesById.get(id);
  await page.goto(route(lesson));
  const lab = labOf(page, course.labs[course.lessonsById.get(lesson).lab].title);
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  const step = lab.getByRole('slider', { name: 'Step', exact: true });
  return {
    lab, step,
    said: text => expect(lab.locator('.step-kit-said').first()).toContainText(text),
    reads: (label, value) => expect(lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd')).toHaveText(value),
    set: (name, value) => lab.getByRole('slider', { name, exact: true }).fill(String(value)),
    next: () => lab.getByRole('button', { name: 'Next step' }).click(),
    end: () => step.press('End'),
    pick: name => lab.getByRole('radio', { name, exact: true }).click(),
    choose: (name, value) => lab.getByRole('combobox', { name, exact: true }).selectOption(value),
    /** Steps on until the sentence for a step contains `text`. */
    until: async text => {
      const last = Number(await step.getAttribute('max'));
      for (let k = 0; k <= last; k += 1) {
        if ((await lab.locator('.step-kit-said').first().textContent()).includes(text)) return;
        if (k < last) await lab.getByRole('button', { name: 'Next step' }).click();
      }
      throw new Error(`No step says: ${text}`);
    },
  };
}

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
    test.slow();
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
        await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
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
            await expect(lab).not.toContainText(/\b(?:NaN|Infinity|undefined)\b/);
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
          await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
        }
        await fits(page).toBe(width);
      });
    }
    expect(pageErrors).toEqual([]);
  });
}

test('front-end labs show what their prompts name', async ({ page }) => {
  test.slow();
  let { lab, said, reads, pick, choose, next, end, until, set } = await openLab(page, 'syntax-and-semantics');
  await reads('Exact result', '2147483648');
  await reads('Calx result', '−2147483648');
  await choose('First number', '-7');
  await pick('÷');
  await choose('Second number', '2');
  await reads('Exact result', '−3.5');
  await reads('Calx result', '−3');
  await choose('First number', '-2147483648');
  await choose('Second number', '-1');
  await reads('Calx result', 'trap');

  ({ said, pick, end, next, lab } = await openLab(page, 'compiler-pipeline'));
  await said('The lexer cut the text into 25 tokens');
  await end();
  await said('returns 28');
  await pick('Type error');
  await end();
  await said('The checker stops here.');
  await expect(lab.getByText('3. Types', { exact: true })).toBeVisible();

  ({ lab, until, said } = await openLab(page, 'lexical-analysis'));
  await until('“+”');
  await said('line 2, column 11 and is 1 character long');
  await lab.getByRole('textbox', { name: 'Calx source' }).fill('let 2ok: bool = true;');
  await expect(lab.getByText(/Lexical error at 1:5/)).toBeVisible();

  ({ lab, until, choose } = await openLab(page, 'top-down-parsing'));
  await until("Predict E' → ε");
  await lab.getByRole('textbox', { name: 'Input tokens' }).fill('*');
  await expect(lab.getByRole('img')).toHaveAccessibleName(/next token is \*\.$/);
  await choose('Grammar', 'expression-lr');
  await expect(lab.getByText('table conflict', { exact: true })).toBeVisible();

  ({ lab, until, choose } = await openLab(page, 'bottom-up-parsing'));
  await until('Shift *');
  await lab.getByRole('textbox', { name: 'Input tokens' }).fill('2 +');
  await lab.getByRole('slider', { name: 'Step' }).press('End');
  await expect(lab.getByRole('img')).toHaveAccessibleName(/state 6 for \$\.$/);
  await choose('Grammar', 'ambiguous');
  await expect(lab.getByText('table conflict', { exact: true })).toBeVisible();

  ({ until, said } = await openLab(page, 'recursive-descent'));
  await until('binary + (binding power 5) at depth 2');
  await until('binary * (binding power 6) at depth 3');

  ({ lab, until, choose, pick } = await openLab(page, 'abstract-syntax-trees'));
  await until('If, at depth');
  await choose('Program preset', 'parenthesised');
  await until('Binary *');
  await expect(lab.getByRole('img', { name: /marked node is Binary \*/ })).toBeVisible();
  await choose('Program preset', 'type-err');
  await expect(lab.getByText(/Type error at 2:8/)).toBeVisible();
  await pick('Tokens');
  await expect(lab.locator('[data-now]')).toHaveText('let');
  await lab.getByRole('button', { name: 'Next step' }).click();
  await expect(lab.locator('[data-now]')).toHaveText('ok');

  ({ lab } = await openLab(page, 'syntax-errors'));
  await expect(lab.getByText(/Syntax error at 1:/)).toBeVisible();
  const editor = lab.getByRole('textbox', { name: 'Calx source' });
  await editor.fill((await editor.inputValue()).replace('3 +;', '3;'));
  await expect(lab.getByText(/Syntax error at 1:/)).toHaveCount(0);
  await expect(lab.getByText(/Syntax error at 2:/)).toBeVisible();
});

test('labs on names, types and calls show what their prompts name', async ({ page }) => {
  test.slow();
  let { lab, until, said, reads, pick, choose, next, end, set, step } = await openLab(page, 'scopes-and-symbol-tables');
  await until('x, at line 4');
  await expect(lab.getByText('2 scopes open', { exact: true })).toBeVisible();
  await until('x, at line 6');
  await expect(lab.getByText('1 scope open', { exact: true })).toBeVisible();
  await choose('Program preset', 'unbound');
  await expect(lab.getByText(/totl/).first()).toBeVisible();

  ({ lab, until, said, choose } = await openLab(page, 'type-checking'));
  await until('ok, at line 2');
  await said('has type bool');
  await expect(lab.getByRole('img')).toHaveAccessibleName(/ok, .*has type bool, .*needs int\./);
  await expect(lab.getByRole('img').getByText('ok : bool !')).toBeVisible();
  await lab.getByText('Open the symbol table and the equations').press('Enter');
  await expect(lab.getByRole('table', { name: 'Symbol table' })).toContainText('bool');
  await choose('Program preset', 'missing-return');
  await expect(lab.getByText(/sign/).last()).toBeVisible();

  ({ lab, said, end, pick, until, reads } = await openLab(page, 'type-inference'));
  await end();
  await expect(lab.getByText('Every type is settled, and the program passes.')).toBeVisible();
  await pick('A clash');
  await until('can never be equal');
  await said('Line 4');
  await pick('Nothing known');
  await end();
  await expect(lab.getByText(/Cannot infer the type of parameter/)).toBeVisible();

  ({ lab, set, end, reads, choose, until } = await openLab(page, 'tree-walking-interpreters'));
  await set('Input n', 0);
  await reads('Printed', '0');
  await expect(lab.getByText('Skipped', { exact: true })).toBeVisible();
  await set('Input n', 4);
  await until('gives 2');
  await choose('Program preset', 'trap-divide');
  await set('Input n', 0);
  await reads('Result', 'trap');

  ({ set, reads, until, said } = await openLab(page, 'stack-frames'));
  await set('Input n', 3);
  await reads('Result', '6');
  await reads('Deepest call', '3');
  await set('Input n', 1);
  await reads('Deepest call', '1');
  await set('Input n', 8);
  await reads('Deepest call', '8');
});

test('intermediate code and optimiser labs show what their prompts name', async ({ page }) => {
  test.slow();
  let { lab, reads, choose, pick, said, until, end } = await openLab(page, 'local-optimisations');
  await reads('Instructions written', '5 → 1');
  await lab.getByRole('checkbox', { name: 'Dead-code elimination' }).press('Space');
  await reads('Instructions written', '5 → 5');
  await lab.getByRole('checkbox', { name: 'Dead-code elimination' }).press('Space');
  await choose('Program preset', 'trap-divide');
  await expect(lab.getByRole('img').getByText('div 10, n', { exact: false }).first()).toBeVisible();

  ({ lab, choose, reads } = await openLab(page, 'static-single-assignment'));
  await expect(lab.getByRole('img', { name: /Control-flow graph.*when true.*when false/ })).toBeVisible();
  await reads('Phis', '1');
  await choose('Program preset', 'sum-loop');
  await reads('Phis', '2');
  await lab.getByText('Open the listings, the changes and the edges').press('Enter');
  await expect(lab.getByRole('region', { name: 'Before passes, main' })).toContainText('phi(');

  ({ lab, reads } = await openLab(page, 'global-optimisations'));
  const counts = lab.getByRole('term').getByText('Instructions run, input 10', { exact: true }).locator('..').locator('dd');
  const moved = await counts.textContent();
  await lab.getByRole('checkbox', { name: 'Loop-invariant code motion' }).press('Space');
  await expect(counts).not.toHaveText(moved);
  for (const pass of await lab.getByRole('checkbox').all()) await pass.uncheck();
  await expect(lab.getByText('New or changed line')).toHaveCount(0);

  ({ lab, pick, choose } = await openLab(page, 'llvm-ir'));
  await expect(lab.getByRole('region', { name: 'LLVM text after the chosen passes' })).toContainText('phi i32');
  await choose('Program preset', 'trap-divide');
  await expect(lab.getByRole('region', { name: 'LLVM text after the chosen passes' })).toContainText('no meaning in that case');

  ({ reads, until, end, pick, said } = await openLab(page, 'dataflow-analysis'));
  await reads('Passes', '3');
  await until('Pass 2, B2');
  await said('New: n.');
  await pick('Absolute value branch');
  await reads('Passes', '2');
});

test('machine labs show what their prompts name', async ({ page }) => {
  test.slow();
  let { lab, reads, choose, pick, said, until, set, step, next } = await openLab(page, 'bytecode-vm');
  await reads('Instructions run', '75');
  await reads('Return value', '15');
  await next();
  await expect(step).toHaveValue('1');
  await until('JZ');
  await choose('Program preset', 'const-fold');
  await reads('Instructions run', '14');
  await lab.getByRole('checkbox', { name: 'Run optimised bytecode' }).check();
  await reads('Instructions run', '2');
  await reads('Return value', '28');
  await lab.getByRole('textbox', { name: 'Calx source' }).fill('while true {}');
  await reads('Instructions run', '256');
  await reads('Return value', 'incomplete');
  await expect(lab.getByText('Comparison incomplete')).toBeVisible();
  await lab.getByRole('textbox', { name: 'Calx source' }).fill('return 10 / 0;');
  await expect(lab.getByText('Matches interpreter')).toBeVisible();
  await expect(lab.getByText(/Division by zero/).first()).toBeVisible();

  ({ reads, set, said } = await openLab(page, 'jit-and-aot'));
  await said('Compile first is fastest so far, with 84 units');
  await set('Calls', 40);
  await reads('Compile when busy', '204 units');
  await set('Calls before compiling', 30);
  await reads('Compile when busy', '380 units');
  await set('Calls', 3);
  await said('Always interpret and Compile when busy are fastest so far, with 30 units');

  ({ reads, set } = await openLab(page, 'register-allocation'));
  await reads('Kept in memory', '2');
  await reads('Loads + stores', '4 + 2');
  await set('Registers', 4);
  await reads('Kept in memory', '1');
  await set('Registers', 5);
  await reads('Kept in memory', '0');

  ({ lab, pick, choose } = await openLab(page, 'webassembly-and-transpilers'));
  const text = lab.getByRole('region', { name: 'Generated target code' });
  await expect(text).toContainText('br_if 1');
  await pick('JavaScript');
  await expect(text).toContainText('| 0');
  await choose('Program preset', 'shadowing');
  await expect(text).toContainText('$v1_x');
});

test('engineering labs show what their prompts name', async ({ page }) => {
  let { lab, reads, set, choose, pick, said } = await openLab(page, 'domain-specific-languages');
  const badge = text => expect(lab.locator('.lab-stage-badge')).toHaveText(text);
  await badge('quiet');
  await set('Time so far', 5);
  await badge('alarm');
  await lab.getByRole('checkbox', { name: 'Maintenance' }).check();
  await badge('quiet');
  await lab.getByRole('checkbox', { name: 'Maintenance' }).uncheck();
  await set('cpu', 90);
  await badge('quiet');

  ({ lab, reads, set } = await openLab(page, 'compiler-infrastructure'));
  await badge('5 translators');
  await lab.getByRole('checkbox', { name: 'Use a shared form' }).uncheck();
  await badge('4 translators');
  await set('Languages', 4);
  await reads('With a shared form', '8');
  await reads('Without', '16');

  ({ lab, said, pick, choose } = await openLab(page, 'testing-compilers'));
  await said('differ for n = 0');
  await pick('Swaps the sides of a subtraction');
  await said('does not reveal the fault');
  await choose('Test program', 'absolute');
  await said('differ for n = −3, −2, −1');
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
  await ir.getByText('Open the listings, the changes and the edges', { exact: true }).press('Enter');
  await expect(ir.getByRole('row', { name: 'B5 B2 always no' })).toBeVisible();

  await editor.fill('if (x < 0) { print x; }\n'.repeat(12) + 'return x;');
  await expect(graph).toHaveAccessibleName(/25 basic blocks/);
  expect(await graph.evaluate(svg => Array.from(svg.querySelectorAll('polyline, path[d], rect, text')).every(shape => {
    const bounds = shape.getBoundingClientRect();
    const view = svg.getBoundingClientRect();
    return bounds.left >= view.left - 1 && bounds.right <= view.right + 1;
  }))).toBe(true);
  await fits(page).toBe(320);

  await ir.getByRole('combobox', { name: 'Program preset' }).selectOption('sum-loop');
  await expect(graph).toHaveAccessibleName(/B2 to B1 \(back edge\)/);
});

test('Calx VM input and reset work with touch', async ({ browser, browserName, baseURL }) => {
  const device = devices[browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7'];
  const page = await browser.newPage({ ...device, baseURL, colorScheme: 'dark', reducedMotion: 'reduce' });
  try {
    const { lab, reads } = await openLab(page, 'bytecode-vm');
    const slider = lab.getByRole('slider', { name: 'Input n' });
    await expect(slider).toHaveValue('5');
    const { width, height } = await slider.boundingBox();
    await slider.tap({ position: { x: width - 3, y: height / 2 } });
    await expect(slider).toHaveValue('8');
    await reads('Return value', '36');
    await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
    await expect(slider).toHaveValue('5');
    await reads('Return value', '15');
    await fits(page).toBe(device.viewport.width);
  } finally {
    await page.close();
  }
});

test('collector labs show what their prompts name', async ({ page }) => {
  let { lab, reads, choose, end, said } = await openLab(page, 'manual-and-counted-memory');
  await expect(lab.getByRole('combobox', { name: 'Collector', exact: true })).toHaveValue('refcount');
  await lab.getByRole('slider', { name: 'Step', exact: true }).fill('1');
  await said('E is freed, so C falls to 1.');
  await expect(lab.getByRole('img').getByText('root', { exact: true })).toBeVisible();
  await end();
  await reads('Never freed', 'C, D');
  await expect(lab.getByRole('img', { name: /C is never freed, D is never freed/ })).toBeVisible();
  await choose('Collector', 'mark-sweep');
  await lab.getByRole('checkbox', { name: 'Drop the root before marking' }).check();
  await end();
  await reads('Freed', '9 words');
  await expect(lab.getByRole('img', { name: /C is freed, D is freed/ })).toBeVisible();

  ({ choose, end, reads } = await openLab(page, 'tracing-collection'));
  await choose('Collector', 'copying');
  await end();
  await reads('Copied so far', 'A, B, C');

  ({ lab, choose, end, reads, said } = await openLab(page, 'generational-collection'));
  await end();
  await reads('Kept', 'Y3');
  await reads('Objects looked at', '2');
  await choose('Collector', 'minor-no-barrier');
  await end();
  await said('this is a mistake');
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
