import { expect, test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });
checkCourseExperience('hpc', { checkConsole: true });

const metric = (lab, label) => lab.getByText(label, { exact: true }).locator('..').locator('dd');

test('sparse editor supports keyboard edits, row traversal and reset', async ({ page }) => {
  await page.goto('/#course/hpc/hpc-sparse-matrix-formats');
  const lab = page.getByRole('region', { name: 'Sparse matrix and SpMV format explorer' });
  await lab.getByRole('button', { name: 'Clear matrix' }).press('Enter');
  await expect(metric(lab, 'Nonzero entries')).toHaveText('0');
  await page.keyboard.press('Tab');
  await expect(lab.getByRole('button', { name: 'Row 0, column 0, value 0' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(lab.getByRole('button', { name: 'Row 0, column 2, value 0' })).toBeFocused();
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  await expect(lab.getByRole('combobox', { name: 'Sparse storage format' })).toBeFocused();
  await lab.getByRole('button', { name: 'Next term' }).press('Enter');
  await expect(lab.getByText('Running sum 3', { exact: false })).toBeVisible();
  await lab.getByRole('combobox', { name: 'Sparse storage format' }).selectOption('csc');
  await expect(lab.getByText('col_ptr', { exact: true }).locator('..')).toContainText('[0, 0, 0, 1, 1, 1, 1, 1, 1]');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(metric(lab, 'Nonzero entries')).toHaveText('28');
});

test('cache trace distinguishes layout and associativity', async ({ page }) => {
  await page.goto('/#course/hpc/hpc-vectorization-cache-locality');
  const lab = page.getByRole('region', { name: 'Cache blocking and stride trace' });
  await lab.getByRole('button', { name: 'Jump to end' }).press('Enter');
  await expect(metric(lab, 'Hit rate')).toHaveText('75.0%');
  await lab.getByRole('combobox', { name: 'Traversal' }).selectOption('column');
  await lab.getByRole('button', { name: 'Jump to end' }).press('Enter');
  await expect(metric(lab, 'Hit rate')).toHaveText('0.0%');
  await lab.getByRole('slider', { name: 'Cache capacity (lines)' }).press('End');
  await lab.getByRole('button', { name: 'Jump to end' }).press('Enter');
  await expect(metric(lab, 'Hit rate')).toHaveText('75.0%');
  await lab.getByRole('combobox', { name: 'Cache mapping' }).selectOption('direct');
  await lab.getByRole('button', { name: 'Jump to end' }).press('Enter');
  await expect(metric(lab, 'Hit rate')).toHaveText('0.0%');
});

test('halo controls distinguish boundary payload and directed messages', async ({ page }) => {
  await page.goto('/#course/hpc/hpc-domain-decomposition-load');
  const lab = page.getByRole('region', { name: 'Domain decomposition and halo budget' });
  await expect(metric(lab, 'Values sent per exchange')).toHaveText('30,720');
  await lab.getByRole('combobox', { name: 'Decomposition' }).selectOption('block');
  await expect(metric(lab, 'Values sent per exchange')).toHaveText('12,288');
  await expect(metric(lab, 'Directed messages')).toHaveText('48');
  await expect(lab.getByRole('group', { name: 'Cell updates per sent value by layout' }))
    .toContainText('85.33 updates per sent value');
  await lab.getByRole('combobox', { name: 'Exterior boundary' }).selectOption('periodic');
  await expect(metric(lab, 'Values sent per exchange')).toHaveText('16,384');
});

test('Roofline distinguishes synthetic observations and hardware ceilings', async ({ page }) => {
  await page.goto('/#course/hpc/hpc-roofline-bottlenecks');
  const lab = page.getByRole('region', { name: 'Roofline model explorer' });
  await expect(metric(lab, 'Ridge')).toHaveText('10 FLOP/B');
  await expect(metric(lab, 'Intensity')).toHaveText('0.160 FLOP/B');
  await expect(metric(lab, 'Model bound')).toHaveText('16.0 GFLOP/s');
  await expect(metric(lab, 'Observed rate input')).toHaveText('8.00 GFLOP/s');
  await lab.getByRole('combobox', { name: 'Kernel preset' }).selectOption('dense');
  await expect(lab.getByText('Compute ceiling.', { exact: true })).toBeVisible();
  await lab.getByRole('slider', { name: 'Elapsed time (ms)' }).press('Home');
  await expect(lab.getByText('The observed rate exceeds the selected bound.', { exact: false })).toBeVisible();
});
