import { expect, test } from '@playwright/test';
import { catalog } from '../src/courses.js';
import { checkCourseExperience } from './fixtures/course-experience.js';
import { checkCoursePictures, expectSound } from './fixtures/sensing-pictures.js';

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

// The camera lab and the ray lab have too many sliders for every combination, so their lessons have their own sweeps below.
const manySliders = ['gfx-coordinate-spaces-mvp', 'gfx-cameras-projections-frustums'];
const rayLessons = ['gfx-ray-tracing-fundamentals', 'gfx-scene-graphs-bvh'];
const gfx = catalog.coursesById.get('gfx');
checkCoursePictures({ ...gfx, curriculum: gfx.curriculum.map(group => ({ ...group, units: group.units.map(unit => ({ ...unit,
  lessons: unit.lessons.map(lesson => [...manySliders, ...rayLessons].includes(lesson.id) ? { ...lesson, lab: undefined } : lesson) })) })) });

for (const width of [320, 1280]) {
  for (const id of manySliders) {
    test(`the camera lab in ${id} stays sound at both ends of every slider at ${width} px`, async ({ page }) => {
      test.setTimeout(180_000);
      const errors = [];
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      page.on('pageerror', error => errors.push(error.message));
      await page.setViewportSize({ width, height: 740 });
      await page.goto('/#course/gfx/' + id);
      const section = lab(page, 'Interactive MVP and Frustum Pipeline');
      await expect(section.locator('.lab-stage-plot').first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const names = await section.getByRole('slider').evaluateAll(sliders => sliders.map(slider => slider.getAttribute('aria-label')));
      expect(names.length).toBeGreaterThan(10);
      for (const api of ['webgpu', 'webgl']) {
        for (const projection of ['Perspective', 'Orthographic']) {
          const prepare = async () => {
            await section.getByRole('button', { name: 'Reset lab parameters' }).click();
            await section.getByRole('combobox', { name: 'Clip convention' }).selectOption(api);
            await section.getByRole('radio', { name: projection }).click();
          };
          for (const key of ['Home', 'End']) {
            for (const name of names) {
              await prepare();
              const slider = section.getByRole('slider', { name, exact: true });
              if (!await slider.count()) continue;
              await slider.press(key);
              await expectSound(page, [api, projection, name, key].join(', '));
            }
            await prepare();
            for (const slider of await section.getByRole('slider').all()) await slider.press(key);
            await expectSound(page, [api, projection, 'all', key].join(', '));
          }
        }
      }
      expect(errors).toEqual([]);
    });
  }
}

// The choice of what dragging moves changes nothing in the drawing, so it is not multiplied in.
for (const width of [320, 1280]) {
  for (const id of rayLessons) {
    test(`the ray lab in ${id} stays sound with every position low, middle and high at ${width} px`, async ({ page }) => {
      test.setTimeout(300_000);
      const errors = [];
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      page.on('pageerror', error => errors.push(error.message));
      await page.setViewportSize({ width, height: 740 });
      await page.goto('/#course/gfx/' + id);
      const section = lab(page, 'Ray and BVH Tracer');
      await expect(section.locator('.lab-stage-plot').first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const slider = name => section.getByRole('slider', { name, exact: true });
      const positions = ['Camera X (m)', 'Camera Y (m)', 'Aim X (m)', 'Aim Y (m)', 'Light X (m)', 'Light Y (m)'];
      const visit = async (rest, where) => {
        if (!rest.length) return expectSound(page, where);
        // Low, middle and high for the first ray, and both ends for the light.
        for (const value of rest.length > 2 ? [['X', -8, 4, 16], ['Y', -7, 0, 7]].find(([axis]) => rest[0].includes(axis)).slice(1) : rest[0].includes('X') ? [-8, 16] : [-7, 7]) {
          await slider(rest[0]).fill(String(value));
          await visit(rest.slice(1), `${where}, ${rest[0]} ${value}`);
        }
      };
      for (const [hits, boxes] of [[4, true], [1, false]]) {
        await slider('Maximum surface hits').fill(String(hits));
        await section.getByRole('checkbox', { name: 'Show BVH boxes' }).setChecked(boxes);
        await visit(positions, `${hits} hits`);
      }
      expect(errors).toEqual([]);
    });
  }
}

test('the sampling and colour labs show false stripes and missing light', async ({ page }) => {
  await page.goto('/#course/gfx/gfx-raster-vector-sampling');
  const stripes = lab(page, 'Stripes and Pixels');
  await expect(metric(stripes, 'Stripes in the picture')).toHaveText('0.10 per pixel');
  await expect(metric(stripes, 'Contrast kept by averaging')).toHaveText('100%');
  await stripes.getByRole('radio', { name: '8', exact: true }).click();
  await expect(metric(stripes, 'Contrast kept by averaging')).toHaveText('11%');
  await stripes.getByRole('radio', { name: '1', exact: true }).click();
  await stripes.getByRole('slider', { name: 'Stripes per pixel' }).fill('0.5');
  await expect(metric(stripes, 'Contrast of these pixels')).toHaveText('0%');
  await expect(stripes.getByText(/Here all samples meet the same tone/)).toBeVisible();
  await stripes.getByRole('button', { name: 'Move the stripes' }).click();
  await expect(stripes.getByText('moved by 0.13 pixels')).toBeVisible();

  await page.goto('/#course/gfx/gfx-color-spaces-linear');
  const blend = lab(page, 'Mixing Light in One Pixel');
  await expect(metric(blend, 'Correct light')).toHaveText('0.500');
  await expect(metric(blend, 'After mixing stored numbers')).toHaveText('0.214');
  // The reference pattern has to send out its share of light on every kind of screen, so no line may cover part of a pixel.
  const lines = await blend.locator('svg g[shape-rendering="crispEdges"]').evaluate(group => ({ density: devicePixelRatio, heights: [...group.children].map(line => Number(line.getAttribute('height'))) }));
  const [tall, ...ink] = lines.heights;
  expect(Math.abs(ink[0] * lines.density - Math.round(ink[0] * lines.density))).toBeLessThan(1e-6);
  expect(ink.length * ink[0] / tall).toBeCloseTo(0.5, 6);
  await blend.getByRole('slider', { name: 'Covered by the upper colour' }).fill('100');
  await expect(metric(blend, 'Light missing')).toHaveText('0%');
});

test('a face listed backwards leaves a hole only while culling is on', async ({ page }) => {
  await page.goto('/#course/gfx/gfx-primitives-meshes');
  const mesh = lab(page, 'Triangles, Winding and Culling');
  await expect(metric(mesh, 'Triangles drawn')).toHaveText('7 of 14');
  await mesh.getByRole('combobox', { name: 'Listed backwards' }).selectOption('front');
  await expect(mesh.getByText('hole', { exact: true })).toBeVisible();
  await expect(metric(mesh, 'Triangles drawn')).toHaveText('4 of 14');
  await mesh.getByRole('checkbox', { name: 'Skip triangles that face away' }).uncheck();
  await expect(mesh.getByText('hole', { exact: true })).toHaveCount(0);
  await expect(metric(mesh, 'Triangles drawn')).toHaveText('14 of 14');
});

test('edge, depth and filter labs change their numbers with the controls', async ({ page }) => {
  await page.goto('/#course/gfx/gfx-clipping-culling-rasterization');
  const edges = lab(page, 'Edge Tests on a Pixel Grid');
  await expect(edges.getByText('All three numbers are positive or zero', { exact: false })).toBeVisible();
  await edges.getByRole('slider', { name: 'Column' }).fill('0');
  await expect(metric(edges, 'Edges AB, BC, CA')).toContainText('−');

  await page.goto('/#course/gfx/gfx-depth-buffers-transparency');
  const depth = lab(page, 'Depth Precision and Flicker');
  await depth.getByRole('slider', { name: 'Near plane' }).fill('0');
  await expect(metric(depth, 'Sign pixels lost')).toHaveText('25%');
  await depth.getByRole('slider', { name: 'Near plane' }).fill('7');
  await depth.getByRole('slider', { name: 'Gap between sign and wall' }).fill('5');
  await expect(metric(depth, 'Sign pixels lost')).toHaveText('under 1%');
  await expect(depth.locator('svg[aria-label$="Under 1% of its pixels are lost."]')).toBeVisible();
  await depth.getByRole('slider', { name: 'Gap between sign and wall' }).fill('20');
  await depth.getByRole('slider', { name: 'Near plane' }).fill('0');
  await depth.getByRole('radio', { name: '24' }).click();
  await expect(metric(depth, 'Sign pixels lost')).toHaveText('0%');

  await page.goto('/#course/gfx/gfx-textures-filtering-aa');
  const filter = lab(page, 'Texture Filtering on a Tiled Floor');
  const error = async () => Number.parseFloat(await metric(filter, 'Mean error against 100 samples').textContent());
  const single = await error();
  await filter.getByRole('radio', { name: 'Along the patch' }).click();
  expect(await error()).toBeLessThan(single / 2);
});

test('flight, detail and compute labs reach the results in their prompts', async ({ page }) => {
  await page.goto('/#course/gfx/gfx-animation-interpolation');
  const flight = lab(page, 'Camera Flight');
  await expect(metric(flight, 'Camera turns by')).toHaveText('340°');
  await flight.getByRole('radio', { name: 'Shortest turn' }).click();
  await expect(metric(flight, 'Camera turns by')).toHaveText('20°');
  await flight.getByRole('radio', { name: 'Distance' }).click();
  await expect(flight.getByText('Equal times now cover equal distances', { exact: false })).toBeVisible();

  await page.goto('/#course/gfx/gfx-gpu-architecture-perf');
  const detail = lab(page, 'Terrain Detail and Screen Error');
  const drawn = metric(detail, 'Triangles drawn');
  await expect(drawn).toHaveText('1,000');
  await detail.getByRole('slider', { name: 'Allowed error' }).fill('6');
  await expect(drawn).toHaveText('58');

  await page.goto('/#course/gfx/gfx-webgl-webgpu-apis');
  const compute = lab(page, 'Compute Pass Stepper');
  const step = compute.getByRole('button', { name: 'Run a group' });
  for (let k = 0; k < 4; k += 1) await step.click();
  await expect(metric(compute, 'Groups finished')).toHaveText('4 of 4');
  await expect(metric(compute, 'Cells with a wrong result')).toHaveText('3');
  await compute.getByRole('radio', { name: 'A second buffer' }).click();
  await expect(metric(compute, 'Cells with a wrong result')).toHaveText('0');
});
