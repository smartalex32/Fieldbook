import { devices, expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { assessmentHref, courseHref, courseOverviewHref } from '../src/catalog.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { openCourseUnits } from './fixtures/course-navigation.js';

const courseIds = [
  'algorithms-data-structures',
  'communications-engineering',
  'computational-geometry',
  'environmental-modeling',
  'game-simulation-engine-architecture',
];

const invalidReading = /\b(?:NaN|Infinity|undefined)\b/;

test.describe.configure({ mode: 'parallel' });

function labFor(page, course, lesson) {
  return page.getByRole('main').getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
}

async function assertFits(page, width) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
}

function labValues(lab) {
  return lab.evaluate(region => ({
    metrics: [...region.querySelectorAll('.lab-metrics')].map(node => node.textContent),
    inputs: [...region.querySelectorAll('input, select, textarea')].map(node => ({
      value: node.value, checked: node.checked,
    })),
  }));
}

for (const id of courseIds) {
  checkCourseExperience(id, { checkConsole: true });

  for (const [width, colorScheme] of [[320, 'light'], [320, 'dark'], [1280, 'light'], [1280, 'dark']]) {
    test(id + ` keyboard bounds and enlarged text at ${width}px in ${colorScheme}`, async ({ page }) => {
      test.slow();
      const course = catalog.coursesById.get(id);
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });

      const labLessons = course.lessons.filter(lesson => lesson.lab);
      const uniqueLabs = new Map(labLessons.map(lesson => [lesson.lab, lesson]));
      for (const lesson of uniqueLabs.values()) {
        await test.step(lesson.title, async () => {
          await page.goto('/' + courseHref(course, lesson));
          const lab = labFor(page, course, lesson);
          const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
          await expect(reset).toBeVisible();
          await expect(lab.getByText('Loading lab…')).toHaveCount(0);
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });

          const initial = await labValues(lab);
          if (lesson.lab === 'uncertainty') {
            const threshold = lab.getByRole('slider', { name: 'Event runoff threshold' });
            const marker = lab.getByRole('img', { name: /cumulative trial shares/i }).locator('line[stroke-dasharray="4 4"]');
            await expect(marker).not.toHaveCSS('stroke', 'none');
            const initialPosition = await marker.getAttribute('x1');
            await threshold.press('Home');
            await expect(marker).not.toHaveAttribute('x1', initialPosition);
            await reset.press('Enter');
            await expect(marker).toHaveAttribute('x1', initialPosition);
          }
          const widgets = ['img', 'button', 'slider', 'combobox', 'spinbutton', 'checkbox', 'radio', 'textbox'];
          for (const role of widgets) {
            for (const control of await lab.getByRole(role).all()) {
              await expect(control).toHaveAccessibleName(/\S/);
            }
          }
          for (const control of await lab.getByRole('slider').all()) {
            const value = await control.inputValue();
            const bounds = await control.evaluate(input => [input.min || '0', input.max || '100']);
            for (const [index, key] of ['Home', 'End'].entries()) {
              await control.press(key);
              await expect(control).toBeFocused();
              await expect(control).toHaveValue(bounds[index]);
              for (const readout of await lab.locator('.lab-metrics').all()) {
                await expect(readout).not.toContainText(invalidReading);
              }
              await assertFits(page, width);
            }
            await reset.press('Enter');
            await expect(reset).toBeFocused();
            await expect(control).toHaveValue(value);
          }
          for (const control of await lab.getByRole('combobox').all()) {
            const value = await control.inputValue();
            const alternate = await control.locator('option:not(:disabled)').evaluateAll(
              (options, selected) => options.find(option => option.value !== selected)?.value, value,
            );
            if (alternate === undefined) continue;
            await control.selectOption(alternate);
            await expect(control).toHaveValue(alternate);
            await assertFits(page, width);
            await reset.press('Enter');
            await expect(control).toHaveValue(value);
          }
          for (const control of await lab.getByRole('checkbox').all()) {
            const checked = await control.isChecked();
            await control.press('Space');
            await expect(control).toBeChecked({ checked: !checked });
            await reset.press('Enter');
            await expect(control).toBeChecked({ checked });
          }
          await expect.poll(() => labValues(lab)).toEqual(initial);
          await assertFits(page, width);
        });
      }
    });
  }

  for (const colorScheme of ['light', 'dark']) {
    test(id + ' responds to touch and resets in ' + colorScheme, async ({ browser, browserName, baseURL }) => {
      const course = catalog.coursesById.get(id);
      const device = devices[browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7'];
      const page = await browser.newPage({ ...device, baseURL, colorScheme, reducedMotion: 'reduce' });
      try {
        const lesson = course.lessons.find(lesson => lesson.lab);
        await page.goto('/' + courseHref(course, lesson));
        const drawerButton = page.getByRole('button', { name: 'Open navigation' });
        await drawerButton.tap();
        const drawer = page.getByRole('dialog', { name: 'Course navigation' });
        await expect(drawer).toBeVisible();
        await drawer.getByRole('button', { name: 'Close navigation' }).tap();
        await expect(drawer).toHaveCount(0);

        const lab = labFor(page, course, lesson);
        const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
        await expect(reset).toBeVisible();
        await expect(lab.getByText('Loading lab…')).toHaveCount(0);
        const initial = await labValues(lab);
        const control = lab.getByRole('slider').first();
        if (await control.count()) {
          const value = await control.inputValue();
          const midpoint = await control.evaluate(input => (Number(input.min) + Number(input.max)) / 2);
          const { width, height } = await control.boundingBox();
          await control.tap({ position: { x: Number(value) < midpoint ? width - 3 : 3, y: height / 2 } });
          await expect(control).not.toHaveValue(value);
        } else {
          const action = lab.getByRole('button', { name: /^(?!Reset lab parameters$).+/ }).first();
          if (await action.count() && await action.isEnabled()) await action.tap();
        }
        await reset.tap();
        await expect.poll(() => labValues(lab)).toEqual(initial);
        await assertFits(page, device.viewport.width);
      } finally {
        await page.close();
      }
    });
  }
}

for (const [width, colorScheme] of [[320, 'dark'], [1280, 'light']]) {
  for (const id of courseIds) {
    test(`${id} landing syllabus and direct lesson preparation at ${width}px in ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      const course = catalog.coursesById.get(id);
      await page.goto('/#curriculum');
      const curriculum = page.getByRole('region', { name: 'Course catalog' });
      const filter = curriculum.getByRole('button', { name: catalog.domainOf(course).label, exact: true });
      await filter.press('Enter');
      const card = curriculum.getByRole('article').filter({
        has: page.getByRole('heading', { name: course.title, exact: true }),
      });
      const more = curriculum.getByRole('button', { name: 'Show more courses' });
      while (await card.count() === 0 && await more.count() > 0) await more.press('Enter');
      await expect(card).toHaveCount(1);
      const opener = card.getByRole('button', { name: 'Preview syllabus' });
      await opener.press('Enter');
      const dialog = page.getByRole('dialog', { name: course.title });
      const start = dialog.getByRole('link', { name: 'Start lesson 1' });
      await expect(start).toHaveAttribute('href', courseHref(course, course.lessons[0]));
      await expect(dialog.getByRole('link', { name: /^Capstone:/ })).toBeVisible();
      await assertFits(page, width);
      await page.keyboard.press('Escape');
      await expect(opener).toBeFocused();

      for (const { lessons } of course.curriculum.flatMap(group => group.units)) {
        const [intro] = lessons;
        const practice = lessons.find(lesson => !lesson.intro);
        await page.goto('/' + courseHref(course, practice));
        const main = page.getByRole('main');
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(practice.title);
        const preparation = (await openCourseUnits(page)).getByRole('link', { name: intro.title, exact: true });
        await expect(preparation).toHaveAttribute('href', courseHref(course, intro));
        await preparation.click();
        await expect(main.getByRole('heading', { level: 1 })).toHaveText(intro.title);
        for (const next of lessons.slice(1, lessons.indexOf(practice) + 1)) {
          await main.getByRole('link', { name: 'Next lesson' }).press('Enter');
          await expect(main.getByRole('heading', { level: 1 })).toHaveText(next.title);
        }
      }
    });
  }
}

test('Batch 10 replay of saved course and capstone progress stays course-scoped', async ({ page }) => {
  const [started, ...otherCourses] = courseIds.map(id => catalog.coursesById.get(id));
  const main = page.getByRole('main');
  await page.goto('/' + courseHref(started, started.lessons[0]));
  const completion = main.getByRole('button', { name: 'Mark complete' });
  await expect(completion).toBeEnabled();
  await completion.press('Enter');
  await expect(main.getByRole('button', { name: 'Completed', exact: true })).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/' + assessmentHref(started, started.capstone));
  const form = main.locator('.assessment-form');
  for (const [index, question] of started.capstone.questions.entries()) {
    const selected = index === 0 ? (question.correct + 1) % question.choices.length : question.correct;
    await form.locator('fieldset').nth(index).getByRole('radio').nth(selected).check();
  }
  await form.getByRole('button', { name: 'Check answers' }).press('Enter');
  const count = started.capstone.questions.length;
  const result = `${count - 1} of ${count} correct.`;
  await expect(form.getByRole('status')).toHaveText(result);
  for (const course of otherCourses) {
    await page.goto('/' + courseOverviewHref(course));
    await expect(main.getByRole('progressbar')).toHaveAttribute('value', '0');
    await expect(main.getByText(/^Latest result:/)).toHaveCount(0);
  }
  await page.goto('/' + assessmentHref(started, started.capstone));
  await page.reload();
  await expect(form.getByText('Latest result: ' + result)).toBeVisible();
  await page.goto('/' + courseOverviewHref(started));
  await expect(main.getByRole('progressbar')).toHaveAttribute('value', '1');
});

test('colony queues, saves, restores and replays a fixed-step run at 320px', async ({ page }) => {
  const course = catalog.coursesById.get('game-simulation-engine-architecture');
  const lesson = course.lessonsById.get('ship-the-colony');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/' + courseHref(course, lesson));
  const lab = labFor(page, course, lesson);
  const message = lab.getByRole('status').first();
  const save = lab.getByRole('textbox', { name: 'Save data (JSON)' });
  const activate = label => lab.getByRole('button', { name: label, exact: true }).press('Enter');

  await activate('Queue visit');
  await expect(message).toContainText('at tick 1');
  await activate('Advance one tick');
  await expect(message).toHaveText('Advanced to tick 1.');
  await expect(lab.getByText(/Last tick events.*accepted visit/)).toBeVisible();
  await expect(lab.getByRole('heading', { name: 'Worker 0 behaviour tree' })).toBeVisible();
  await activate('Capture save');
  await expect(save).not.toBeEmpty();
  const saved = await save.inputValue();
  expect(JSON.parse(saved).tick).toBe(1);

  await activate('Advance six ticks');
  await expect(message).toHaveText('Advanced to tick 7.');
  await activate('Verify replay');
  await expect(message).toContainText('Replay matches the saved state at tick 7');
  await save.fill('{');
  await activate('Restore save');
  await expect(message).toContainText('Save rejected.');
  await activate('Verify replay');
  await expect(message).toContainText('Replay matches the saved state at tick 7');

  await save.fill(saved);
  await activate('Restore save');
  await expect(message).toContainText('Restored tick 1');
  await activate('Verify replay');
  await expect(message).toContainText('Replay matches the saved state at tick 1');
  await activate('Measure 240 ticks');
  await expect(lab.getByText(/Median of three means .+ ms\/tick/)).toBeVisible();
  await assertFits(page, 320);

  await activate('Reset lab parameters');
  await expect(save).toHaveValue('');
  await expect(lab.getByText('Last tick events none.')).toBeVisible();
});

test('the ordering trace shows selection sort reversing equal keys', async ({ page }) => {
  const course = catalog.coursesById.get('algorithms-data-structures');
  const lesson = course.lessonsById.get('scalable-ordering');
  await page.goto('/' + courseHref(course, lesson));
  const lab = labFor(page, course, lesson);
  const algorithm = lab.getByRole('combobox', { name: 'Algorithm' });
  const kept = lab.getByRole('term').getByText('Equal keys', { exact: true }).locator('..').locator('dd');
  await lab.getByRole('combobox', { name: 'Input order' }).selectOption('instability');
  await algorithm.selectOption('merge');
  await lab.getByRole('slider', { name: 'Step' }).press('End');
  await expect(lab.getByRole('img', { name: /Records 1C, 3A, 3B/ })).toBeVisible();
  await expect(kept).toHaveText('arrival order kept');
  await algorithm.selectOption('selection');
  await lab.getByRole('slider', { name: 'Step' }).press('End');
  await expect(lab.getByRole('img', { name: /Records 1C, 3B, 3A/ })).toBeVisible();
  await expect(kept).toHaveText('arrival order lost');
});

test('the tone lab separates guard contents from guard duration', async ({ page }) => {
  const course = catalog.coursesById.get('communications-engineering');
  await page.goto('/' + courseHref(course, course.lessonsById.get('channel-estimation-and-equalisation')));
  let lab = labFor(page, course, course.lessonsById.get('channel-estimation-and-equalisation'));
  await expect(lab.getByText('Gain at this tone', { exact: true })).toBeVisible();
  await expect(lab.getByRole('slider', { name: 'Guard length' })).toHaveCount(0);
  await page.goto('/' + courseHref(course, course.lessonsById.get('ofdm-guard-and-overhead')));
  lab = labFor(page, course, course.lessonsById.get('ofdm-guard-and-overhead'));
  await lab.getByRole('radio', { name: 'Guard against an echo' }).click();
  const guardLength = lab.getByRole('slider', { name: 'Guard length' });
  const error = lab.getByText('Largest sample error', { exact: true }).locator('..');
  const firstTone = lab.getByRole('img', { name: /^Received divided by sent/ });
  await expect(error).toContainText('0.50');
  await expect(firstTone).toHaveAccessibleName(/0 to 7: 1\.83, .* it would be 1\.50,/);
  await guardLength.press('ArrowRight');
  await expect(error).toContainText('0.00');
  await expect(firstTone).toHaveAccessibleName(/0 to 7: 1\.50, .* it would be 1\.50,/);
  await lab.getByRole('radio', { name: 'Silence' }).click();
  await expect(error).toContainText('0.25');
  await expect(firstTone).toHaveAccessibleName(/0 to 7: 1\.33, .* it would be 1\.50,/);
  await expect(guardLength).toHaveValue('2');
});

test('rollback cancels speculative moves and exposes duplicate effect playback', async ({ page }) => {
  const course = catalog.coursesById.get('game-simulation-engine-architecture');
  const lesson = course.lessonsById.get('prediction-and-rollback');
  await page.goto('/' + courseHref(course, lesson));
  const lab = labFor(page, course, lesson);
  const delay = lab.getByRole('slider', { name: 'One-way delay (ticks)' });
  const metrics = lab.locator('.lab-metrics');
  await lab.getByRole('slider', { name: 'Observation (tick)' }).press('End');
  await delay.press('End');
  await delay.press('ArrowLeft');
  await delay.press('ArrowLeft');
  await expect(metrics).toContainText('resynchronised');
  await expect(metrics.getByText('Speculative moves cancelled').locator('..')).toContainText('7');
  await expect(metrics.getByText('Stop effects played').locator('..')).toContainText('1');
  await lab.getByRole('combobox', { name: 'Repeated effects' }).selectOption('repeat');
  await expect(metrics.getByText('Stop effects played').locator('..')).toContainText('2');
  await expect(metrics).toContainText('Agrees');
});
