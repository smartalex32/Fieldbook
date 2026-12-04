import { expect, test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });
checkCourseExperience('gfx', { checkConsole: true });

const lab = (page, name) => page.getByRole('region', { name, exact: true });
const metric = (section, name) => section.getByText(name, { exact: true }).locator('..').locator('dd');

test('camera projection convention and near plane change the expected outputs', async ({ page }) => {
  await page.goto('/#course/gfx/gfx-coordinate-spaces-mvp');
  const section = lab(page, 'Interactive MVP and Frustum Pipeline');
  const vertices = metric(section, 'Cube vertices inside');
  const depth = metric(section, 'NDC XYZ before clipping');
  await expect(vertices).toHaveText('8 / 8');
  await expect(depth).toHaveText('-0.289, -0.289, 0.926');
  await section.getByRole('combobox', { name: 'Clip convention' }).selectOption('webgl');
  await expect(depth).toHaveText('-0.289, -0.289, 0.852');
  await section.getByRole('slider', { name: 'Near plane (m)' }).press('End');
  await expect(vertices).toHaveText('0 / 8');
  await section.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(vertices).toHaveText('8 / 8');
});

test('the encoded-space error changes the displayed blend and reset restores linear shading', async ({ page }) => {
  await page.goto('/#course/gfx/gfx-pbr-materials');
  const section = lab(page, 'Live Shader and Lighting Sandbox');
  const blend = metric(section, 'Black/white 50% blend, displayed sRGB');
  await expect(blend).toHaveText('0.735357');
  await section.getByRole('checkbox', { name: 'Simulate encoded-space error' }).check();
  await expect(blend).toHaveText('0.500000');
  await expect(section.getByRole('img', { name: /Polar BRDF slice/ })).toBeVisible();
  await section.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(blend).toHaveText('0.735357');
});

test('the lighting readouts distinguish azimuth, spread and peak intensity', async ({ page }) => {
  await page.goto('/#course/gfx/gfx-lighting-phong-blinn');
  const section = lab(page, 'Live Shader and Lighting Sandbox');
  const mirror = metric(section, 'Ideal mirror point (right, up; sphere radii)');
  const spread = metric(section, 'Slice samples at or above half peak');
  const peak = metric(section, 'Peak of plotted slice');
  await expect(mirror).toHaveText('0.00, 0.22');
  await section.getByRole('slider', { name: 'Light azimuth (°)' }).fill('90');
  await expect(mirror).toHaveText('0.22, 0.00');
  await expect(spread).toHaveText('59 of 181 (1° spacing)');
  await section.getByRole('slider', { name: 'Roughness (0–1)' }).fill('0.70');
  await expect(spread).toHaveText('154 of 181 (1° spacing)');
  await expect(peak).toHaveText('0.400 (relative)');
});

test('ray drag and keyboard positions update the counted traversal', async ({ page }) => {
  await page.goto('/#course/gfx/gfx-scene-graphs-bvh');
  const section = lab(page, 'Ray and BVH Tracer');
  const camera = section.getByRole('slider', { name: 'Camera X (m)' });
  await expect(metric(section, 'Fewer circle tests')).toHaveText('89%');
  await camera.press('ArrowRight');
  await expect(camera).toHaveValue('-6.75');
  const diagram = section.getByRole('img', { name: /Ray paths through/ });
  await diagram.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await diagram.boundingBox();
  await page.mouse.move(x + width * 0.2, y + height * 0.5);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.4, y + height * 0.4);
  await page.mouse.up();
  await expect(camera).not.toHaveValue('-6.75');
  await section.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(camera).toHaveValue('-7');
  await expect(metric(section, 'Fewer circle tests')).toHaveText('89%');
});

test('scientific palette and relief change appearance while leaving contour and probe values invariant', async ({ page }) => {
  await page.goto('/#course/gfx/gfx-sciviz-fields-volumes');
  const section = lab(page, 'Scientific Field and Isosurface Explorer');
  const probe = metric(section, 'Probe temperature');
  await expect(probe).toHaveText('26.00 °C');
  const segments = metric(section, 'Extracted contour segments');
  const original = await segments.textContent();
  await section.getByRole('combobox', { name: 'Colour scale' }).selectOption('jet');
  await section.getByRole('checkbox', { name: 'Apply Phong relief' }).check();
  await expect(segments).toHaveText(original);
  await expect(probe).toHaveText('26.00 °C');
  await section.getByRole('slider', { name: 'Probe column (grid index)' }).press('End');
  await expect(probe).not.toHaveText('26.00 °C');
  await section.getByRole('slider', { name: /Contour level/ }).press('End');
  await expect(segments).toHaveText('0');
  await section.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(segments).toHaveText(original);
});
