import { expect, test } from '@playwright/test';
import { labelProblems } from './fixtures/label-problems.js';

const experiments = [
  ['applied-engineering-mathematics', 'sensitivity-and-optima', 'Bottom width (m)', [
    ['2', 'minimum of 4 m'], ['3', 'Extra bottom width now costs more'],
  ]],
  ['probability-statistics-data-analysis', 'factorial-experiments', 'Closed, high speed (°C)', [
    ['42', 'Parallel lines mean equal cooling'], ['46', 'Both 46'],
  ]],
  ['numerical-methods', 'adaptive-time-stepping', 'Volume (m³)', [
    ['19', 'Retry from the same time'], ['20', 'Accept the trial'],
  ]],
  ['coordinate-systems-transformations', 'precision-and-diagnostics', 'Offset (m)', [
    ['0.25', 'This is a tie'], ['0.26', 'Rounding first gives 0.5 m'],
  ]],
  ['optimization-operations-research', 'routing', 'Travel from C to B (min)', [
    ['2', 'tie at 11 minutes'], ['3', 'A→B→D→F takes 11 minutes'],
  ]],
  ['optimization-operations-research', 'network-flow', 'Capacity from A to T (t/h)', [
    ['4', 'Both cuts limit flow to 6 t/h'], ['5', 'The source can send only 6 t/h'],
  ]],
  ['optimization-operations-research', 'queues-monte-carlo', 'Service rate (jobs/h)', [
    ['12', '10 min waiting'], ['8', 'No finite steady mean'],
  ]],
];

test.use({ viewport: { width: 320, height: 740 }, hasTouch: true, reducedMotion: 'reduce' });

for (const [id, lesson, label, steps] of experiments) {
  test(lesson + ' updates its drawing and explanation at the decision boundary',
    { tag: '@course:' + id }, async ({ page }) => {
      await page.goto('/#course/' + id + '/' + lesson);
      const lab = page.locator('.experiment');
      const control = lab.getByRole('slider', { name: label, exact: true });
      const drawing = lab.locator('.lab-stage-plot svg').first();
      const initial = await control.inputValue();
      const marks = () => drawing.evaluate(svg => svg.innerHTML);
      for (const [value, reading] of steps) {
        const previous = await marks();
        await control.fill(value);
        await expect(lab).toContainText(reading);
        await expect.poll(marks).not.toBe(previous);
        await expect.poll(() => drawing.evaluateAll(labelProblems)).toEqual([]);
      }
      await lab.getByRole('button', { name: 'Reset lab parameters' }).tap();
      await expect(control).toHaveValue(initial);
    });
}

test('the narrow convexity plot labels the start and last step before intermediate steps',
  { tag: '@course:optimization-operations-research' }, async ({ page }) => {
    await page.goto('/#course/optimization-operations-research/convexity');
    const lab = page.locator('.experiment');
    const plot = lab.locator('.lab-stage-plot svg').first();
    await lab.getByRole('slider', { name: 'Start x' }).fill('1.2');
    await lab.getByRole('slider', { name: 'Start y' }).fill('0.8');
    await lab.getByRole('slider', { name: 'Step budget' }).fill('20');
    await expect(plot.getByText('start', { exact: true })).toBeVisible();
    await expect(plot.getByText('20', { exact: true })).toBeVisible();
    await expect(plot.getByText('15', { exact: true })).toHaveCount(0);
    await expect.poll(() => plot.evaluateAll(labelProblems)).toEqual([]);
  });
