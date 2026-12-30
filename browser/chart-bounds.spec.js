import { expect, test } from '@playwright/test';
import { outsideAxes } from './fixtures/outside-axes.js';

test('bars with a zero value retain their position and span in the axes check', async ({ page }) => {
  await page.setContent(`
    <svg aria-label="Readings">
      <g>
        <g><line x1="40" x2="180" y1="60" y2="60" /></g>
        <path d="M40 20V120H180" stroke-width="1.4" />
        <rect x="60" y="120" width="30" height="0" />
        <rect x="40" y="50" width="0" height="25" />
        <rect x="80" y="30" width="40" height="90" />
      </g>
    </svg>`);
  const drawing = page.locator('svg');
  expect(await drawing.evaluateAll(outsideAxes)).toEqual([]);

  await drawing.locator('rect').evaluateAll(([flat, narrow, normal]) => {
    flat.setAttribute('x', '160');
    narrow.setAttribute('y', '100');
    normal.setAttribute('x', '37');
  });
  expect(await drawing.evaluateAll(outsideAxes)).toEqual([
    'rect is 10.0 units outside the axes: Readings',
    'rect is 5.0 units outside the axes: Readings',
    'rect is 3.0 units outside the axes: Readings',
  ]);
});
