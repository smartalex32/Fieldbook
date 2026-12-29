import { expect, test } from '@playwright/test';
import { catalog, courseHref } from '../src/courses.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

test.describe.configure({ mode: 'parallel' });

const course = catalog.coursesById.get('algorithms-data-structures');

checkCoursePictures(course);

/** Opens the lab of one lesson, with short ways to read a result and set a control. */
async function openLab(page, lessonId) {
  const lesson = course.lessonsById.get(lessonId);
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
  await expect(lab.locator('.lab-stage-plot').first()).toBeVisible();
  return {
    lab,
    said: text => expect(lab.locator('.step-kit-said')).toContainText(text),
    reads: (label, value) => expect(lab.getByRole('term').getByText(label, { exact: true }).locator('..').locator('dd')).toHaveText(value),
    set: (name, value) => lab.getByRole('slider', { name, exact: true }).fill(String(value)),
    end: () => lab.getByRole('slider', { name: 'Step', exact: true }).press('End'),
    next: () => lab.getByRole('button', { name: 'Next step' }).click(),
    pick: name => lab.getByRole('radio', { name, exact: true }).click(),
    choose: (name, value) => lab.getByRole('combobox', { name, exact: true }).selectOption(value),
  };
}

test('foundation labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, end, pick, choose, said, next } = await openLab(page, 'contracts-and-invariants');
  await end();
  await reads('Records left', '0');
  await expect(lab.getByText('the rule holds', { exact: true })).toBeVisible();
  await pick('Ignore the check');
  await expect(lab.getByText('the rule is broken', { exact: true })).toBeVisible();
  await pick('Forget to move on');
  await end();
  await expect(lab.getByText('the rule holds', { exact: true })).toBeVisible();
  await reads('Records left', '3');
  await reads('Comparisons', '4');

  ({ lab, reads, set } = await openLab(page, 'growth-and-inputs'));
  await reads('Compare with all earlier ones', '28');
  await set('Input size', 16);
  await reads('Compare with all earlier ones', '120');
  await reads('Halvings', '4');
  await set('Input size', 1);
  await expect(lab.getByRole('img')).toHaveAccessibleName(/for 1 record,/);
  await set('Input size', 2);
  await expect(lab.getByRole('img').getByText('1 comparison', { exact: true })).toBeVisible();

  ({ lab, reads } = await openLab(page, 'sequences-and-deques'));
  await lab.getByRole('button', { name: 'Add an item' }).click();
  await expect(lab.getByText('Item 3 goes in slot (3 + 2) mod 4 = 1.')).toBeVisible();
  await lab.getByRole('button', { name: 'Remove the front item' }).click();
  await reads('Front slot', '0');

  ({ reads, pick } = await openLab(page, 'hash-tables'));
  await reads('Slots looked at', '3');
  await reads('Result', 'found');
  await pick('Separate chaining');
  await reads('Slots looked at', '1');

  ({ reads, set } = await openLab(page, 'amortised-capacity'));
  await reads('All writes', '15');
  await set('Input size', 9);
  await reads('All writes', '24');

  ({ end, reads, choose } = await openLab(page, 'search-and-elementary-sorts'));
  await end();
  await reads('Answer', 'index 2');
  await choose('Algorithm', 'selection');
  await choose('Input order', 'instability');
  await end();
  await reads('Equal keys', 'arrival order lost');

  ({ reads, end, choose } = await openLab(page, 'scalable-ordering'));
  await reads('Equal keys', 'arrival order kept');
  await choose('Algorithm', 'selection');
  await end();
  await reads('Equal keys', 'arrival order lost');

  ({ reads, said, next, pick, choose, end } = await openLab(page, 'balanced-search-trees'));
  await next();
  await said('Delete 40.');
  await next();
  await said('Rotate right at 30.');
  await reads('Levels', '3');
  await choose('Insertion order', 'inside');
  await pick('AVL');
  await said('One side of 30 is now two levels taller');
  await next();
  await said('Rotate left at 10.');
  await next();
  await said('Rotate right at 30.');
  await reads('Levels', '2');
});

test('graph and strategy labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, end, pick, choose } = await openLab(page, 'range-indexes');
  await reads('Stored totals used', '3');
  await pick('Running totals');
  await reads('Stored totals used', '2');
  await pick('Change an entry');
  await reads('Stored totals changed', '6');

  ({ reads, end, pick } = await openLab(page, 'traversals-and-dependencies'));
  await end();
  await pick('F');
  await reads('Route to F', 'none');

  ({ reads, end, choose } = await openLab(page, 'shortest-paths'));
  await end();
  await reads('Route to D', 'A → C → B → D');
  await reads('Cost of it', '5');
  await choose('Algorithm', 'bfs');
  await reads('Links on it', '2');
  await choose('Graph', 'reopening');
  await choose('Algorithm', 'astar');
  await end();
  await reads('Cost of it', '4');
  await choose('Algorithm', 'closed');
  await end();
  await reads('Cost of it', '5');

  ({ lab, reads, end } = await openLab(page, 'flows-and-cuts'));
  await reads('Units arriving at T', '2');
  await lab.getByRole('checkbox').uncheck();
  await end();
  await reads('Units arriving at T', '1');

  ({ reads, end, pick } = await openLab(page, 'two-pointers-and-windows'));
  await pick('Some negative');
  await end();
  const [found, truth] = await page.locator('.lab-metrics dd').allTextContents();
  expect(Number(found)).toBeLessThan(Number(truth));

  ({ reads, pick } = await openLab(page, 'greedy-and-spanning-trees'));
  await reads('Cost of the tree', '11');
  await pick('Prim');
  await reads('Cost of the tree', '11');

  ({ reads, pick } = await openLab(page, 'dynamic-programming'));
  await reads('Cells worked out in all', '18');
  await pick('Memoisation');
  await reads('Cells worked out in all', '6');
  await pick('Tied optimum');
  await reads('Best value', '11');

  ({ lab, reads } = await openLab(page, 'backtracking-and-bounds'));
  await reads('Points opened in all', '11');
  await lab.getByRole('checkbox').uncheck();
  await reads('Points opened in all', '13');

  ({ reads, set } = await openLab(page, 'stream-summaries'));
  await expect(page.getByText('it was certainly never stored', { exact: false })).toBeVisible();
  await set('Key to check', 18);
  await expect(page.getByText('This is a false positive.', { exact: false })).toBeVisible();

  ({ reads, pick } = await openLab(page, 'memory-and-external-data'));
  await reads('Line fills in all', '4');
  await pick('Strided');
  await reads('Line fills in all', '32');

  ({ reads, set } = await openLab(page, 'practice-and-performance'));
  await reads('Line fills in all', '32');
  await set('Cache lines', 4);
  await reads('Line fills in all', '4');

  ({ reads, pick } = await openLab(page, 'approximation-and-online'));
  await reads('Ratio on this list', '1.25');
  await pick('Round and round');
  await reads('Ratio on this list', '1.50');
  await pick('Mostly nearby');
  await reads('Ratio on this list', '1.00');
});
