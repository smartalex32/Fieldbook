import { expect, test } from '@playwright/test';

for (const [route, title] of [
  ['radar/pulse-echo', 'Pulse echo'],
  ['rf-electromagnetic-engineering/waves-and-phase', 'Waves and phase'],
]) {
  test(`${title} equations fit at desktop width`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/#course/' + route);
    const equations = page.locator('main .lesson-equation:visible');
    await expect(equations.first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    const overflowing = await equations.evaluateAll(elements => elements.flatMap(equation => {
      const horizontal = equation.scrollWidth - equation.clientWidth;
      const vertical = equation.scrollHeight - equation.clientHeight;
      return horizontal > 0 || vertical > 0 ? [{
        math: equation.querySelector('annotation')?.textContent, horizontal, vertical,
      }] : [];
    }));
    expect(overflowing).toEqual([]);
  });
}

test('a wide equation stays readable on a phone without widening the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#course/numerical-methods/euler-and-runge-kutta');
  const stages = page.locator('.equation-display').filter({
    has: page.locator('annotation').filter({ hasText: 'k_1 &= f(t,y)' }),
  });
  await expect(stages).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  const dimensions = await stages.evaluate(equation => {
    equation.scrollLeft = equation.scrollWidth;
    return {
      lastPosition: equation.scrollLeft,
      horizontal: equation.scrollWidth - equation.clientWidth,
      vertical: equation.scrollHeight - equation.clientHeight,
      pageWidth: document.documentElement.scrollWidth,
    };
  });
  expect(dimensions.horizontal).toBeGreaterThan(0);
  expect(dimensions.lastPosition).toBe(dimensions.horizontal);
  expect(dimensions.vertical).toBe(0);
  expect(dimensions.pageWidth).toBe(390);
});
