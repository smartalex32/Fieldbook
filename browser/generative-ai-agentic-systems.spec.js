import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { courseHref } from '../src/catalog.js';

const course = catalog.coursesById.get('generative-ai-agentic-systems');

/** Moves one control away from its opening value. */
async function change(control) {
  const kind = await control.evaluate(element => element.type ?? element.tagName);
  if (kind === 'range') await control.press(await control.evaluate(({ value, max }) => value === max) ? 'ArrowLeft' : 'ArrowRight');
  else if (kind.startsWith('select')) await control.selectOption({ index: await control.evaluate(({ selectedIndex }) => selectedIndex ? 0 : 1) });
  else await control.click();
}

for (const [labId, { title }] of Object.entries(course.labs)) {
  test('every control redraws ' + labId, async ({ page }) => {
    await page.goto('/' + courseHref(course, course.lessons.find(lesson => lesson.lab === labId)));
    const lab = page.getByRole('region', { name: title, exact: true });
    const drawing = lab.locator('.lab-stage-plot').first();
    const reset = lab.getByRole('button', { name: 'Reset lab parameters' });
    await expect(drawing.locator('svg').first()).toBeVisible();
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
