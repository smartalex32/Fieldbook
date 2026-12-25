import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { expectEquationsExplained, openLab } from './fixtures/lab-readings.js';
import { checkCoursePictures } from './fixtures/sensing-pictures.js';

const course = catalog.coursesById.get('hpc');

test.describe.configure({ mode: 'parallel' });
checkCourseExperience('hpc', { checkConsole: true });
checkCoursePictures(course);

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
  await expect(lab.getByText('col_ptr', { exact: true }).locator('..')).toContainText('[0, 0, 0, 1, 1, 1, 1]');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(metric(lab, 'Nonzero entries')).toHaveText('20');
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
  await expect(metric(lab, 'Cell updates per sent value')).toHaveText('85.33');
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

test('labs reach the results named in their prompts', async ({ page }) => {
  test.slow();
  let { lab, reads, set, pick, choose, tick } = await openLab(page, course, 'hpc-scientific-workflows-models');
  await reads('Within 24 steps', 'stays between 280 and 288 K');
  await set('Step ratio r', 24);
  await reads('Within 24 steps', 'goes below 280 K');

  ({ reads, set, choose } = await openLab(page, course, 'hpc-floating-point-reproducibility'));
  await reads('Error', '−13.581');
  await set('Threads sharing the work', 2);
  await reads('Error', '8.093');
  await choose('In pairs');
  await reads('Error', '0');

  ({ reads, choose } = await openLab(page, course, 'hpc-complexity-dense-structures'));
  await reads('Jump in the inner loop', '8 B');
  await choose('A column');
  await reads('Jump in the inner loop', '32 B');
  await choose('Column by column');
  await reads('Jump in the inner loop', '8 B');

  ({ reads, set } = await openLab(page, course, 'hpc-blas-lapack-concepts'));
  await reads('Best tile here', '8, with 83 kB');
  await set('Cache size', 0);
  await reads('Best tile here', '4, with 139 kB');

  ({ reads, set } = await openLab(page, course, 'hpc-cpu-gpu-simd-architectures'));
  await set('Lanes that take path B', 0);
  await reads('Instructions issued', '4');
  await set('Lanes that take path B', 1);
  await reads('Instructions issued', '8');

  ({ reads, set, choose } = await openLab(page, course, 'hpc-openmp-shared-memory'));
  await reads('Finished after', '68 units');
  await choose('Dynamic');
  await set('Rows in a chunk', 1);
  await reads('Finished after', '34 units');
  await set('Cost of handing out a chunk', 4);
  await reads('Finished after', '46 units');

  ({ reads, tick } = await openLab(page, course, 'hpc-mpi-distributed-memory'));
  await reads('Sum of absolute differences', '0.00');
  await tick('Exchange edge values before every step', false);
  await reads('Sum of absolute differences', '3.33');

  ({ reads, tick } = await openLab(page, course, 'hpc-gpu-acceleration-offload'));
  await reads('Copying', '40.0 ms');
  await tick('Keep the field on the device');
  await reads('Copying', '4.0 ms');

  ({ reads, set, choose } = await openLab(page, course, 'hpc-strong-weak-scaling'));
  await set('Ranks', 4);
  await reads('Speed-up', '30.1 times');
  await choose('Cells per rank');
  await reads('Efficiency', '97%');

  ({ reads, set, choose } = await openLab(page, course, 'hpc-parallel-io-formats'));
  await reads('Unpacked for each byte wanted', '4,096 bytes');
  await choose('One whole map');
  await reads('Unpacked for each byte wanted', '1 byte');
  await set('Frames in a chunk', 4);
  await set('Cells along a chunk side', 1);
  await reads('The same for one place', '64 bytes');
  await reads('Unpacked for each byte wanted', '16 bytes');
  await choose('One place, all times');
  await reads('Chunks read', '4');
  await reads('Unpacked for each byte wanted', '64 bytes');
  await set('Frames in a chunk', 0);
  await reads('Chunks read', '64');
  await reads('Unpacked for each byte wanted', '64 bytes');

  ({ lab, reads, set } = await openLab(page, course, 'hpc-clusters-slurm-profiling'));
  await set('OpenMP threads', 8);
  await reads('Most threads on one core', '2');
  await set('Tasks per node', 3);
  await expect(lab.getByText('node is too small')).toBeVisible();

  ({ reads, set, pick } = await openLab(page, course, 'hpc-verification-reproducibility-tradeoffs'));
  await reads('Observed order here', '1.97');
  await pick('Version of the program', 'halo');
  await set('Grid', 3);
  await reads('Error on this grid', '0.03489 K');
});

test('every equation symbol has a meaning', async ({ page }) => {
  test.slow();
  await expectEquationsExplained(page, course);
});
