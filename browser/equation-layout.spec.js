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

test('opening an equation lists its named quantities and restores keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/#course/radar/pulse-echo');
  const trigger = page.locator('#concepts .equation-trigger').filter({
    has: page.locator('annotation').filter({ hasText: 'R = \\frac{c \\tau}{2}' }),
  });
  await expect(trigger).toHaveCSS('border-bottom-style', 'dotted');
  await trigger.press('Enter');
  const tooltip = page.getByRole('tooltip');
  await expect(tooltip.getByRole('term')).toHaveCount(3);
  await expect(tooltip).toContainText('Straight-line distance');
  await expect(tooltip).toContainText('Radio-wave propagation speed');
  await expect(tooltip).toContainText('Calibrated time from transmission');
  await page.keyboard.press('Escape');
  await expect(tooltip).toHaveCount(0);
  await expect(trigger).toBeFocused();

  const repetition = page.locator('#concepts .equation-trigger').filter({
    has: page.locator('annotation').filter({ hasText: '\\mathrm{PRI} = \\frac{1}{\\mathrm{PRF}}' }),
  });
  await repetition.click();
  await expect(tooltip.getByRole('term')).toHaveCount(2);
  await expect(tooltip).toContainText('Pulse repetition interval');
  await expect(tooltip).toContainText('Pulse repetition frequency');
  await repetition.click();
  await expect(tooltip).toHaveCount(0);

  await page.goto('/#course/radar/reference');
  await page.locator('main .equation-trigger').first().click();
  await expect(tooltip).toContainText('Round-trip echo delay');
});

test.describe('equation definitions on a narrow touch screen', () => {
  test.use({ viewport: { width: 320, height: 650 }, isMobile: true, hasTouch: true });

  test('Markdown display math opens a readable legend at large text sizes', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/#course/numerical-methods/euler-and-runge-kutta');
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    const stages = page.locator('.equation-trigger.equation-display').filter({
      has: page.locator('annotation').filter({ hasText: 'k_1 &= f(t,y)' }),
    });
    await stages.tap();
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toContainText('Runge–Kutta stage');
    await expect(tooltip).toContainText('Time step in seconds');
    await expect(tooltip).toContainText('Current state');
    await expect(tooltip).toContainText('Rate of change of the state');
    await expect(tooltip).toContainText('Numerical estimate of the state after the step');
    await expect(tooltip).not.toContainText('Definition unavailable');
    const { x, y, width, height } = await tooltip.boundingBox();
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x + width).toBeLessThanOrEqual(320);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y + height).toBeLessThanOrEqual(650);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await stages.tap();
    await expect(tooltip).toHaveCount(0);
  });
});

for (const [width, scheme] of [[320, 'light'], [1280, 'dark']]) {
  test(`long equation legends stay within ${width}px in the ${scheme} theme`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/browser/fixtures/?data=adversarial#course/calibration-references/reference-stress');
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    const trigger = page.locator('main .equation-trigger.equation-display');
    await trigger.press('Enter');
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip.getByRole('term')).toHaveCount(18);
    await expect(tooltip).toContainText('台灣現場儀器');
    const box = await tooltip.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    await trigger.press('ArrowDown');
    await expect.poll(() => tooltip.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    await trigger.press('Escape');
    await expect(tooltip).toHaveCount(0);
    await expect(trigger).toBeFocused();

    const check = page.locator('#knowledge-check');
    const choice = check.locator('.assessment-choice').last();
    await choice.locator('.equation-trigger').click();
    await expect(tooltip).toContainText('instrument reading');
    await expect(choice.getByRole('radio')).not.toBeChecked();
    await choice.locator('span[id]').click({ position: { x: 1, y: 1 } });
    await expect(choice.getByRole('radio')).toBeChecked();
    await expect(choice.getByRole('radio')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(check.getByRole('radio').nth(1)).toBeChecked();
    await expect(tooltip).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('a squared change keeps its delta and explains it as one quantity', async ({ page }) => {
  await page.goto('/#course/scientific-machine-learning-physics-informed-modeling/heat-baselines');
  await page.locator('main .equation-trigger').filter({ has: page.locator('annotation', { hasText: '\\Delta x^2' }) }).press('Enter');
  const tooltip = page.getByRole('tooltip');
  await expect(tooltip).toContainText('Grid spacing in metres.');
  await expect(tooltip).not.toContainText('unavailable');
});
