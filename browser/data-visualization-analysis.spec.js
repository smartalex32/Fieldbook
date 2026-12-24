import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { courseHref } from '../src/catalog.js';

const course = catalog.coursesById.get('data-visualization-analysis');
const labLessons = course.lessons.filter(lesson => lesson.lab);

async function openLab(page, lessonId) {
  const lesson = course.lessonsById.get(lessonId);
  await page.goto('/' + courseHref(course, lesson));
  const lab = page.getByRole('region', { name: course.labs[lesson.lab].title, exact: true });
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

for (const { id } of labLessons) {
  test('every control redraws the lab in ' + id, async ({ page }) => {
    const lab = await openLab(page, id);
    const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
    const markup = () => lab.locator('.lab-stage-plot').evaluateAll(plots => plots.map(plot => plot.innerHTML).join(''));
    const controls = lab.locator('input[type=range], input[type=checkbox], select, [role=radio][aria-checked=false]');
    const count = await controls.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index++) {
      const opening = await markup();
      await change(controls.nth(index));
      await expect.poll(markup, { message: id + ' control ' + index }).not.toBe(opening);
      await reset.click();
      await expect.poll(markup).toBe(opening);
    }
  });
}

const drawing = (lab, name) => expect(lab.getByRole('img', { name }).first()).toBeVisible();

test('a reading finds its forecast through a wider tolerance or the nearest rule', async ({ page }) => {
  const lab = await openLab(page, 'align-time-series');
  await drawing(lab, /Reading 12:07: no match/);
  await expect(lab.getByRole('checkbox')).toHaveCount(0);
  await lab.getByRole('slider', { name: 'Tolerance' }).fill('7');
  await drawing(lab, /Reading 12:07: forecast 12:00/);
  await lab.getByRole('slider', { name: 'Tolerance' }).fill('5');
  await lab.getByRole('radio', { name: 'Nearest' }).click();
  await drawing(lab, /Reading 12:07: forecast 12:10/);
  await lab.getByRole('checkbox', { name: 'Only forecasts that have arrived' }).check();
  await drawing(lab, /Reading 12:07: no match/);
});

test('the spike survives only when the reduction rule or luck keeps it', async ({ page }) => {
  const lab = await openLab(page, 'stream-and-reduce-data');
  const spike = lab.getByRole('slider', { name: 'Spike arrives at' });
  const kept = /The highest point is 32\.0 degrees/;
  await expect(lab.getByRole('img', { name: kept })).toHaveCount(0);
  await spike.fill('40');
  await drawing(lab, kept);
  await spike.fill('41');
  await expect(lab.getByRole('img', { name: kept })).toHaveCount(0);
  await lab.getByRole('radio', { name: 'Mean' }).click();
  await expect(lab.getByRole('img', { name: kept })).toHaveCount(0);
  await lab.getByRole('radio', { name: 'Lowest and highest' }).click();
  await drawing(lab, kept);
});

test('a rerun needs the saved copy, and a suspect reading moves only R1', async ({ page }) => {
  const lab = await openLab(page, 'publish-reproducible-evidence');
  await drawing(lab, /R1: 23\.5 degrees/);
  await lab.getByRole('radio', { name: 'Saved copy' }).click();
  await drawing(lab, 'V1: 19.8 degrees, V2: 18.6 degrees, R1: 24.0 degrees, R2: 22.7 degrees');
  await lab.getByRole('checkbox', { name: 'Keep suspect readings' }).check();
  await drawing(lab, 'V1: 19.8 degrees, V2: 18.6 degrees, R1: 26.2 degrees, R2: 22.7 degrees');
});

test('the hidden cold spot appears when the surface turns', async ({ page }) => {
  const lab = await openLab(page, 'maps-and-three-dimensions');
  await drawing(lab, /The cold pocket is hidden/);
  await lab.getByRole('slider', { name: 'Turn' }).fill('180');
  await drawing(lab, /The cold pocket is visible/);
});

test('more calm cases in future remove the advantage of the candidate', async ({ page }) => {
  const lab = await openLab(page, 'compare-models-and-experiments');
  await lab.getByRole('slider', { name: 'Calm cases in future' }).fill('75');
  await drawing(lab, 'With 75 percent calm cases the baseline error is 1.75 and the candidate error 1.75 kelvin.');
});

test('the linked views say so when every reading is selected', async ({ page }) => {
  const lab = await openLab(page, 'link-filters-and-details');
  await lab.getByRole('button', { name: 'Select all hours' }).click();
  await expect(lab.getByText('All 21 readings that pass the filter light up in both charts.')).toBeVisible();
  await lab.getByRole('slider', { name: 'Brush end hour' }).fill('2');
  await expect(lab.getByText('The others stay visible for comparison.')).toBeVisible();
});
