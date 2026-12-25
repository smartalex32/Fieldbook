import assert from 'node:assert/strict';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { catalog as published } from '../src/courses.js';
import gfx from '../src/courses/gfx/course.js';
import { clipSegment, divideClip, projectionDefaults, projectionMatrix, projectionScene, transform } from '../src/courses/gfx/labs/projection.js';
import { decodeSrgb, encodeSrgb, evaluateBrdf, lightDirection, lobeSlice, shadeSphere } from '../src/courses/gfx/labs/lighting.js';
import { boxEntry, circles, circleHit, closestHit, rayDefaults, rayTree, traceScene } from '../src/courses/gfx/labs/rays.js';
import { contourSegments, datasets, fieldAt, fieldGrid, gridSize, palettes, sideMetres } from '../src/courses/gfx/labs/fields.js';

const near = (actual, expected, tolerance = 1e-9) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`);
};

test('gfx keeps all preflight lesson routes, assessments and lab reuse', () => {
  const catalog = createCatalog([gfx]);
  const course = catalog.coursesById.get('gfx');
  assert.deepEqual(course.lessons.map(({ id }) => id), [
    'gfx-raster-vector-sampling', 'gfx-color-spaces-linear', 'gfx-primitives-meshes', 'gfx-coordinate-spaces-mvp',
    'gfx-cameras-projections-frustums', 'gfx-clipping-culling-rasterization', 'gfx-depth-buffers-transparency',
    'gfx-textures-filtering-aa', 'gfx-shaders-vertex-fragment', 'gfx-lighting-phong-blinn', 'gfx-pbr-materials',
    'gfx-ray-tracing-fundamentals', 'gfx-scene-graphs-bvh', 'gfx-animation-interpolation',
    'gfx-gpu-architecture-perf', 'gfx-webgl-webgpu-apis', 'gfx-sciviz-fields-volumes', 'gfx-pointclouds-terrain-uncertainty',
  ]);
  assert.equal(course.curriculum.length, 3);
  assert.equal(course.curriculum.flatMap(group => group.units).length, 7);
  assert.equal(course.assessments.size, 26);
  const checkQuestionCounts = course.lessons.map(lesson => lesson.knowledgeCheck.questions.length);
  assert.deepEqual([...new Set(checkQuestionCounts)], [2]);
  const earlier = new Set();
  for (const lesson of course.lessons) {
    assert.ok(lesson.sources.length > 1);
    assert.ok(lesson.examples.length && lesson.questions.length);
    assert.ok(lesson.prerequisites.every(id => earlier.has(id)));
    assert.equal(catalog.resolveRoute('#course/gfx/' + lesson.id).lesson?.id, lesson.id);
    earlier.add(lesson.id);
  }
  assert.deepEqual(
    Object.fromEntries(Object.keys(gfx.labs).map(id => [id, course.lessons.filter(lesson => lesson.lab === id).length])),
    { alias: 1, blend: 1, mesh: 1, mvp: 2, edges: 1, depth: 1, filter: 1, lighting: 3, rays: 2, path: 1, detail: 2, compute: 1, fields: 1 },
  );
});

test('gfx preparation targets exist in the published catalog', () => {
  const targets = {
    'applied-engineering-mathematics': ['vectors-and-projections', 'matrix-models'],
    'coordinate-systems-transformations': ['homogeneous-transforms', 'quaternions-and-slerp'],
    'numerical-methods': ['binary-floating-point', 'interpolation-and-splines'],
    'human-computer-interaction': ['ux-colormaps-perceptual-uniformity', 'ux-uncertainty-visualization', 'ux-accessibility-wcag-audit'],
    'concurrency-parallel-programming': ['conc-gpu-simt-architecture'],
  };
  for (const [id, lessons] of Object.entries(targets)) {
    for (const lesson of lessons) assert.ok(published.coursesById.get(id).lessonsById.has(lesson), lesson);
  }
});

test('MVP depth endpoints and the independent cube-centre fixture agree with both conventions', () => {
  const cases = [
    ['webgpu', [0, 10 / 11, 1]], ['webgl', [-1, 9 / 11, 1]],
  ];
  for (const [api, expected] of cases) {
    const matrix = projectionMatrix({ ...projectionDefaults, api });
    [0.5, 5, 50].forEach((distance, i) => {
      const clip = transform(matrix, [0, 0, -distance, 1]);
      near(clip[3], distance);
      near(divideClip(clip)[2], expected[i]);
    });
  }
});

test('perspective foreshortens and orthographic XY stays fixed with distance', () => {
  for (const projection of ['perspective', 'orthographic']) {
    const matrix = projectionMatrix({ ...projectionDefaults, projection });
    const xAt = distance => divideClip(transform(matrix, [1, 0, -distance, 1]))[0];
    near(xAt(5), Math.sqrt(3) / 5);
    near(xAt(10), xAt(5) / (projection === 'perspective' ? 2 : 1));
  }
});

test('cube faces on the near and far planes survive both clip conventions', () => {
  for (const api of ['webgl', 'webgpu']) {
    for (const z of [-2.75, -19]) {
      const scene = projectionScene({ z, near: 1.75, far: 20, api });
      assert.equal(scene.insideCount, 8);
      assert.equal(scene.ndcEdges.length, 12);
    }
  }
});

test('MVP keeps the target centred and clips a cube as the near plane advances', () => {
  const scene = projectionScene({ cameraX: 3, cameraY: 2, targetX: 1, targetY: -1 });
  const target = transform(scene.matrices.V, [1, -1, -8, 1]);
  near(target[0], 0);
  near(target[1], 0);
  const clipped = projectionScene({ near: 5 });
  assert.equal(clipped.insideCount, 4);
  assert.equal(clipped.ndcEdges.length, 8);
  assert.ok(clipped.ndcEdges.flat().every(([, , depth]) => depth >= -1e-12 && depth <= 1));
  assert.equal(projectionScene({ near: 7 }).ndcEdges.length, 0);
  assert.equal(clipSegment([0, 0, -2, 1], [0, 0, -1, 2], 'webgpu'), null);
  const crossing = clipSegment([0, 0, -2, -1], [0, 0, 0.5, 2], 'webgpu');
  near(divideClip(crossing[0])[2], 0);
});

test('sRGB transfer and blending match independent fixtures', () => {
  near(decodeSrgb(0.5), 0.21404114, 1e-8);
  near(encodeSrgb(0.5), 0.73535698, 1e-8);
  for (const sample of [0, 0.02, 0.1, 0.5, 1]) near(encodeSrgb(decodeSrgb(sample)), sample);
  const config = { model: 'pbr', roughness: 0.3, metalness: 0 };
  const normal = [0, 0, 1];
  const light = lightDirection(0, 65);
  const correct = shadeSphere(normal, light, config);
  const encodedError = shadeSphere(normal, light, { ...config, encodedError: true });
  assert.ok(correct.every((channel, i) => channel > encodedError[i]));
});

test('GGX roughness broadens its normal-incidence slice and lowers its peak', () => {
  const light = [0, 0, 1];
  const sliceFor = roughness => lobeSlice({ roughness, metalness: 0, model: 'pbr' }, light);
  const smooth = sliceFor(0.3);
  const rough = sliceFor(0.7);
  const width = slice => slice.filter(d => d.value >= slice[90].value / 2).length;
  assert.ok(smooth[90].value > rough[90].value);
  assert.ok(width(rough) > width(smooth));
  const { diffuse } = evaluateBrdf({
    roughness: 0.6, metalness: 1, model: 'pbr', base: [0.6, 0.3, 0.5], view: light, normal: light, light,
  });
  assert.deepEqual(diffuse, [0, 0, 0]);
});

test('cosine-weighted GGX fixtures include the grazing-angle energy overshoot', () => {
  for (const [roughness, metalness, angle, reflectance, expected] of [
    [0.3, 0, 0, 0.25, 0.2791], [0.65, 0, 0.95, 1, 0.9939], [0.65, 1, 0, 1, 0.7646],
    [0.3, 0, 80 * Math.PI / 180, 1, 1.221262],
  ]) {
    const light = [Math.sin(angle), 0, Math.cos(angle)];
    const base = [reflectance, reflectance, reflectance];
    const steps = 240;
    const azimuths = 240;
    const cellSolidAngle = 2 * Math.PI / (steps * azimuths);
    let reflected = 0;
    for (let i = 0; i < steps; i++) {
      const cos = (i + 0.5) / steps;
      const sin = Math.sqrt(1 - cos * cos);
      for (let j = 0; j < azimuths; j++) {
        const phi = 2 * Math.PI * j / azimuths;
        const view = [sin * Math.cos(phi), sin * Math.sin(phi), cos];
        const { diffuse, specular } = evaluateBrdf({ roughness, metalness, base, view, normal: [0, 0, 1], light, model: 'pbr' });
        reflected += (diffuse[0] + specular[0]) * cos * cellSolidAngle;
      }
    }
    near(reflected, expected, 0.01);
  }
});

test('ray primitives handle an interior origin, tangent, finite shadow range and parallel slabs', () => {
  const sphere = { center: [5, 0], radius: 1 };
  assert.equal(circleHit([0, 0], [1, 0], sphere), 4);
  assert.equal(circleHit([5, 0], [1, 0], sphere), 1);
  assert.equal(circleHit([0, 1], [1, 0], sphere), 5);
  assert.equal(circleHit([0, 0], [1, 0], sphere, 0, 3), null);
  assert.equal(boxEntry([0, 2], [1, 0], { min: [3, -1], max: [6, 1] }), null);
  assert.equal(boxEntry([0, 0], [1, 0], { min: [3, -1], max: [6, 1] }), 3);
});

test('SAH hierarchy matches brute-force hits and prunes the sixteen-circle default scene', () => {
  assert.equal(circles.length, 16);
  const baseline = traceScene(rayDefaults);
  const accelerated = traceScene(rayDefaults, rayTree);
  assert.deepEqual(accelerated.points, baseline.points);
  assert.deepEqual(accelerated.points.filter(point => point.kind === 'hit').map(point => point.id), [9, 10]);
  assert.ok(accelerated.primitives < 0.4 * baseline.primitives);
  assert.ok(accelerated.boxes > 0);
  for (const max of [4, 12, Infinity]) {
    for (let i = 0; i < 180; i++) {
      const theta = i * Math.PI / 90;
      const direction = [Math.cos(theta), Math.sin(theta)];
      const origin = [i % 7 - 8, i % 13 - 6];
      assert.deepEqual(closestHit(origin, direction, { tree: rayTree, max }).hit,
        closestHit(origin, direction, { max }).hit);
    }
  }
});

test('the sampled Gaussian dipole resolves both extrema and reports the analytic gradient', () => {
  for (const dataset of Object.keys(datasets)) {
    const grid = fieldGrid(dataset);
    assert.equal(grid.length, gridSize);
    assert.ok(grid.every(row => row.length === gridSize));
    const readings = grid.flat().map(sample => sample.value);
    const [low, high] = datasets[dataset].range;
    assert.ok(Math.min(...readings) < low + 0.1);
    assert.ok(Math.max(...readings) > high - 0.1);
    assert.ok(contourSegments(grid, datasets[dataset].level).length > 20);
    assert.equal(contourSegments(grid, high + 1).length, 0);
  }
  const h = 1e-5;
  const a = fieldAt(0.33 + h, 0.52, 'temperature').value;
  const b = fieldAt(0.33 - h, 0.52, 'temperature').value;
  near(fieldAt(0.33, 0.52, 'temperature').gradient[0], (a - b) / (2 * h * sideMetres), 1e-8);
});

test('Marching Squares interpolates levels and resolves both saddle orientations', () => {
  const grid = values => values.map(row => row.map(value => ({ value })));
  assert.deepEqual(contourSegments(grid([[19, 23], [19, 23]]), 21), [[[0.5, 0], [0.5, 1]]]);
  const highDiagonal = contourSegments(grid([[2, -1], [-1, 2]]), 0);
  const lowDiagonal = contourSegments(grid([[1, -2], [-2, 1]]), 0);
  assert.deepEqual(highDiagonal.map(([, end]) => end[0] === 1), [true, false]);
  assert.deepEqual(lowDiagonal.map(([, end]) => end[0] === 0), [true, false]);
});

test('the default Viridis anchors increase in luminance while diagnostic Jet reverses', () => {
  const luminance = ([r, g, b]) => [r, g, b].map(channel => decodeSrgb(channel / 255))
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
  const viridis = palettes.viridis.map(luminance);
  const jet = palettes.jet.map(luminance);
  assert.ok(viridis.slice(1).every((value, i) => value > viridis[i]));
  assert.ok(jet.slice(1).some((value, i) => value > jet[i]));
  assert.ok(jet.slice(1).some((value, i) => value < jet[i]));
});
