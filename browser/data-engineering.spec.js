import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { courseHref } from '../src/catalog.js';

const course = catalog.coursesById.get('data-engineering');

async function openLab(page, labId) {
  await page.goto('/' + courseHref(course, course.lessons.find(lesson => lesson.lab === labId)));
  const lab = page.getByRole('region', { name: course.labs[labId].title, exact: true });
  await expect(lab.locator('.lab-stage-plot svg').first()).toBeVisible();
  return lab;
}

/** Moves one control away from its opening value. */
async function change(control) {
  const kind = await control.evaluate(element => element.type ?? element.tagName);
  if (kind === 'range') await control.press(await control.evaluate(({ value, max }) => value === max) ? 'ArrowLeft' : 'ArrowRight');
  else if (kind.startsWith('select')) await control.selectOption({ index: await control.evaluate(({ selectedIndex }) => selectedIndex ? 0 : 1) });
  else await control.click();
}

for (const labId of Object.keys(course.labs)) {
  test('every control redraws ' + labId, async ({ page }) => {
    const lab = await openLab(page, labId);
    const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
    const markup = () => lab.locator('.lab-stage-plot').evaluateAll(plots => plots.map(plot => plot.innerHTML).join(''));
    const controls = lab.locator('input[type=range], input[type=checkbox], select, [role=radio][aria-checked=false]');
    const count = await controls.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index++) {
      const opening = await markup();
      await change(controls.nth(index));
      await expect.poll(markup, { message: labId + ' control ' + index }).not.toBe(opening);
      await reset.click();
      await expect.poll(markup).toBe(opening);
    }
  });
}

test('a reader without a default reports the failed read', async ({ page }) => {
  const lab = await openLab(page, 'schema-readers');
  await lab.getByRole('checkbox', { name: 'Reader has a default: unknown' }).uncheck();
  await expect(lab.getByText('Read fails')).toBeVisible();
  await expect(lab.locator('.lab-stage-plot')).toContainText('no value');
  await lab.getByRole('radiogroup', { name: 'Reader schema' }).getByRole('radio', { name: 'V1' }).click();
  await expect(lab.getByText('Read works')).toBeVisible();
});

test('the column layout reveals the controls that let a query skip blocks', async ({ page }) => {
  const lab = await openLab(page, 'blocks-read');
  await expect(lab.getByRole('slider')).toHaveCount(0);
  await lab.getByRole('radio', { name: 'Column after column' }).click();
  await expect(lab.getByText('120 of 1600 kB')).toBeVisible();
  await lab.getByRole('slider', { name: 'Lowest temperature wanted' }).fill('297');
  await expect(lab.getByText('60 of 1600 kB')).toBeVisible();
});

test('an old change brings a deleted station back without the position check', async ({ page }) => {
  const lab = await openLab(page, 'change-log');
  await lab.getByRole('slider', { name: 'Changes received' }).fill('4');
  await expect(lab.getByText('Old change ignored')).toBeVisible();
  await lab.getByRole('checkbox', { name: 'Check the position first' }).uncheck();
  await expect(lab.getByText('A is back by mistake')).toBeVisible();
});

test('the busy station is blamed only when its task is the slowest', async ({ page }) => {
  const lab = await openLab(page, 'busy-key');
  await expect(lab.getByText('One task has to handle every reading of A.')).toBeVisible();
  await lab.getByRole('slider', { name: 'Share of station A' }).fill('25');
  await expect(lab.getByText('Every task has the same amount of work')).toBeVisible();
  await lab.getByRole('slider', { name: 'Tasks' }).fill('8');
  await expect(lab.getByText('only four tasks get any work')).toBeVisible();
});

test('the pipeline shows a count only after the step that produces it', async ({ page }) => {
  const lab = await openLab(page, 'sensor-pipeline');
  const metric = name => lab.locator('.lab-metrics > div, .metrics > div, dl > div').filter({ hasText: name });
  await expect(metric('Accepted')).toContainText('–');
  await lab.getByRole('combobox', { name: 'Pipeline step' }).selectOption('validated');
  await expect(metric('Accepted')).toContainText('3');
});

test('each write strategy opens at the crash', async ({ page }) => {
  const lab = await openLab(page, 'delivery-replay');
  for (const [strategy, sentence] of [['replace', 'writes the same key again'], ['progress-first', 'Reading 12 is lost'], ['transaction', 'nothing to clean up'], ['append', 'a second time']]) {
    await lab.getByRole('combobox', { name: 'Write strategy' }).selectOption(strategy);
    await expect(lab.getByText(sentence)).toBeVisible();
  }
});
