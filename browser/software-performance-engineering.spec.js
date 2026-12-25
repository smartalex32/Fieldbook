import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { checkCoursePictures, expectSound } from './fixtures/sensing-pictures.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('software-performance-engineering');

// Each profile in the flame graph has its own call paths, so that lab has its own sweep below.
const flame = 'sampling-and-flame-graphs';
checkCoursePictures({ ...course, curriculum: course.curriculum.map(group => ({ ...group, units: group.units.map(unit => ({ ...unit,
  lessons: unit.lessons.map(lesson => lesson.id === flame ? { ...lesson, lab: undefined } : lesson) })) })) });

for (const width of [320, 1280]) {
  test(`the flame graph stays sound for every call path of both profiles at ${width} px`, async ({ page }) => {
    const errors = [];
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height: 740 });
    const { lab, pick } = await openLab(page, flame);
    await page.evaluate(() => document.fonts.ready);
    for (const profile of ['CPU stacks', 'Waiting stacks']) {
      await pick(profile);
      const paths = lab.getByRole('combobox', { name: 'Call path', exact: true });
      const values = await paths.locator('option').evaluateAll(options => options.map(option => option.value));
      expect(values.length).toBeGreaterThan(3);
      for (const value of values) {
        await paths.selectOption(value);
        await expectSound(page, `${profile}, ${value}`);
      }
    }
    expect(errors).toEqual([]);
  });
}

/** Opens the lab of one lesson, with short ways to read a result and set a control. */
async function openLab(page, lessonId) {
  const lesson = course.lessonsById.get(lessonId);
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return {
    lab,
    reads: (label, value) => expect(lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd')).toHaveText(value),
    set: (name, value) => lab.getByRole('slider', { name, exact: true }).fill(String(value)),
    choose: (name, value) => lab.getByRole('combobox', { name, exact: true }).selectOption(value),
    pick: name => lab.getByRole('radio', { name, exact: true }).click(),
    tick: (name, on = true) => lab.getByRole('checkbox', { name, exact: true }).setChecked(on),
  };
}

test('profile, memory and data labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, choose, pick } = await openLab(page, 'sampling-and-flame-graphs');
  await choose('Call path', 'request → decode');
  await reads('Inclusive', '60 samples');
  await reads('Self', '10 samples');
  await pick('Waiting stacks');
  await reads('Inclusive', '100 ms');
  await lab.locator('.lab-figure svg text', { hasText: 'socket' }).click();
  await reads('Inclusive', '75 ms');
  await expect(lab.getByRole('combobox', { name: 'Call path' })).toHaveValue('request → socket');

  ({ reads, set, pick } = await openLab(page, 'allocations-gc-and-leaks'));
  await set('Request cycles', 8);
  await reads('Allocated', '64 KiB');
  await reads('Reachable now', '5 KiB');
  await pick('Keep everything');
  await reads('Allocated', '64 KiB');
  await reads('Reachable now', '17 KiB');

  ({ reads, set, pick } = await openLab(page, 'complexity-and-locality'));
  await reads('Fetches for the whole table', '8');
  await pick('Down columns');
  await reads('Fetches for the whole table', '64');
  await set('Rows the cache keeps', 8);
  await reads('Fetches for the whole table', '8');

  ({ lab, set } = await openLab(page, 'serialisation-costs'));
  await expect(lab).toContainText('Compression is 20.0 ms faster');
  await set('Link speed', 100);
  await expect(lab).toContainText('slower');
});

test('waiting and release labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { reads, set, tick } = await openLab(page, 'blocking-and-async');
  await reads('Slowest press', '87 ms');
  await set('Cut into pieces', 12);
  await reads('Slowest press', '7 ms');
  await reads('Long job finished at', '150 ms');

  ({ reads, set } = await openLab(page, 'locks-and-pools'));
  await reads('Long-run rate', '100 a second');
  await set('Workers', 8);
  await reads('Long-run rate', '200 a second');
  await set('Lock held', 2);
  await reads('Long-run rate', '471 a second');

  ({ reads, set, tick } = await openLab(page, 'batching-and-backpressure'));
  await reads('Rejected', '10');
  await set('Waiting slots', 0);
  await reads('Rejected', '13');
  await reads('Completed p95', '5 ms');
  await tick('Every fifth job needs 15 ms');
  await reads('Completed p95', '15 ms');

  ({ reads, set, tick } = await openLab(page, 'caches-and-invalidation'));
  await reads('Stale reads', '2');
  await tick('Invalidate on write');
  await reads('Stale reads', '0');
  await tick('Invalidate on write', false);
  await set('Time to live', 2);
  await reads('Stale reads', '0');
  await reads('Hits', '0');

  ({ reads, set } = await openLab(page, 'load-and-capacity'));
  await reads('p95', '51 ms');
  await set('Arrivals a second', 90);
  await reads('p95', '248 ms');

  ({ reads, set } = await openLab(page, 'regression-and-tradeoffs'));
  await reads('Wrong decisions', '10%');
  await set('Pairs measured', 9);
  await reads('Wrong decisions', '0%');
});
