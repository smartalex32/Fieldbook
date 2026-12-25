import assert from 'node:assert/strict';
import test from 'node:test';
import { depthStep, signOnWall, signSentence, storedDepth } from '../src/courses/gfx/labs/depth.js';
import { curvePoint, heading, linePoint, measurePath } from '../src/courses/gfx/labs/paths.js';
import { rayDefaults, rayTree, traceScene } from '../src/courses/gfx/labs/rays.js';
import { apparentFrequency, computePass, contrastLeft, coverPixels, edgeValues, inkLines, sampledStripes, stripeVerdict } from '../src/courses/gfx/labs/sampling.js';
import { createCamera, cross, dot, firstHit, hutTriangles, rasterise, subtract, sun, unit, weightsAt } from '../src/courses/gfx/labs/scene.js';
import { chooseDetail, levels, ridge, screenError, simplify } from '../src/courses/gfx/labs/terrain.js';
import { difference, floorPicture, floorPoint, footprint } from '../src/courses/gfx/labs/texture.js';

const near = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`);

test('every hut triangle faces outwards and the closed mesh has no net area', () => {
  const centre = [0, 0.8, 0];
  const sum = [0, 0, 0];
  for (const { points, normal } of hutTriangles) {
    assert.ok(dot(normal, subtract(points[0], centre)) > 0);
    cross(subtract(points[1], points[0]), subtract(points[2], points[0])).forEach((value, axis) => { sum[axis] += value; });
  }
  // The floor of the hut is open: 2 m by 2.6 m, and the cross products count it twice.
  near(sum[0], 0);
  near(sum[1], 2 * 2 * 2.6);
  near(sum[2], 0);
});

test('the rasterised picture agrees with rays through the same pixel centres', () => {
  const [width, height] = [32, 24];
  const camera = createCamera();
  const hits = rasterise({ width, height, camera });
  let compared = 0;
  hits.forEach((hit, index) => {
    const { origin, direction } = camera.ray(index % width + 0.5, Math.floor(index / width) + 0.5, width, height);
    const ray = firstHit(origin, direction);
    if (!hit || !ray) return;
    compared += 1;
    assert.equal(hit.triangle.object, ray.triangle.object);
    hit.point.forEach((value, axis) => near(value, ray.point[axis], 1e-6));
  });
  assert.ok(compared > 300);
  near(Math.hypot(...sun), 1);
});

test('stored depth reaches both planes and one step grows with the square of the distance', () => {
  near(storedDepth(1, 1, 30), 0);
  near(storedDepth(30, 1, 30), 1);
  near(storedDepth(3, 1, 9), 0.75);
  near(depthStep(100, 0.1, 1000, 24), 0.00596, 1e-5);
  near(depthStep(900, 0.1, 1000, 24), 0.4828, 1e-3);
  near(depthStep(20, 1, 500, 16) / depthStep(10, 1, 500, 16), 4);
  const lost = options => signOnWall({ gap: 0.2, ...options }).flat().filter(({ sign }) => !sign).length;
  assert.ok(lost({ near: 0.01 }) > lost({ near: 0.1 }));
  assert.equal(lost({ near: 1 }), 0);
  assert.equal(lost({ near: 0.01, bits: 24 }), 0);
});

test('stripes above half a cycle per pixel turn into slower ones', () => {
  near(apparentFrequency(0.75), 0.25);
  near(apparentFrequency(0.4), 0.4);
  const fine = sampledStripes({ frequency: 0.75, count: 1 });
  const broad = sampledStripes({ frequency: 0.25, count: 1 });
  // Pixel centres lie half a pixel from the origin, so the two waves agree after a shift by two pixels.
  broad.slice(0, 20).forEach((value, k) => near(value, fine[k + 2]));
  near(contrastLeft(0.9, 1), 1);
  near(contrastLeft(1, 4), 0);
  const row = sampledStripes({ frequency: 0.707, count: 8, pixels: 400 });
  near(Math.max(...row) - Math.min(...row), contrastLeft(0.707, 8), 0.001);
});

test('edge values give the weights and the covered area of a triangle', () => {
  const triangle = [[0, 0], [4, 0], [0, 4]];
  const values = edgeValues(triangle, [1, 1]);
  assert.deepEqual(values, [4, 8, 4]);
  assert.deepEqual(weightsAt(triangle, [1, 1]), [0.5, 0.25, 0.25]);
  assert.deepEqual(edgeValues([triangle[0], triangle[2], triangle[1]], [1, 1]).sort(), [...values].sort());
  assert.ok(edgeValues(triangle, [3, 3]).some(value => value < 0));
  const shape = [[1.3, 8.8], [12.6, 7.2], [6, 1]];
  const filled = count => coverPixels({ triangle: shape, columns: 14, rows: 10, count }).flat().reduce((sum, value) => sum + value, 0);
  const area = edgeValues(shape, [6, 5]).reduce((sum, value) => sum + value, 0) / 2;
  near(filled(4), area, 1);
  near(filled(1), area, 2);
  assert.equal(coverPixels({ triangle: [[1, 1], [2, 2], [3, 3]], columns: 5, rows: 5 }).flat().some(Boolean), false);
});

test('a filter that follows the footprint is closest to the true average', () => {
  const view = { width: 48, height: 36, pitch: 14 };
  const best = floorPicture({ ...view, filter: 'best' });
  const error = filter => difference(floorPicture({ ...view, filter }), best);
  assert.ok(error('aniso') < error('mip') && error('mip') < error('point'));
  assert.equal(floorPoint(24, 1, view), null);
  const [long, short] = footprint(24.5, 12.5, view);
  assert.ok(long > 3 * short);
  const [farther] = footprint(24.5, 11.5, view);
  assert.ok(farther > long);
});

test('both routes pass the waypoints, and the distance table evens out the speed', () => {
  const points = [[0, 0], [2, 3], [3, 3.2], [8, 0.4]];
  for (const path of [curvePoint, linePoint]) {
    points.forEach((point, k) => path(points, k / 3).forEach((value, axis) => near(value, point[axis])));
    const { length, pointAt } = measurePath(points, path);
    const parts = Array.from({ length: 20 }, (_, k) => Math.hypot(...subtract(pointAt((k + 1) / 20), pointAt(k / 20))));
    assert.ok(Math.max(...parts) / Math.min(...parts) < 1.2);
    assert.ok(length >= Math.hypot(8, 0.4));
  }
  near(heading(350, 10, 0.5), 0);
  near(heading(350, 10, 0.5, false), 180);
  near(heading(350, 10, 1), 10);
});

test('a hierarchy tests fewer circles and records exactly those', () => {
  const log = [];
  const quick = traceScene(rayDefaults, rayTree, log);
  assert.equal(log.length, quick.primitives);
  assert.ok(quick.primitives < traceScene(rayDefaults).primitives);
  assert.ok(quick.points.filter(({ kind }) => kind === 'hit').every(({ id }) => log.includes(id)));
});

test('terrain tiles use the coarsest version within the allowed error', () => {
  near(screenError(0.25, 250), 0.935, 1e-3);
  assert.ok(simplify(32).gap < simplify(8).gap);
  simplify(8).points.forEach(([x, y]) => near(y, ridge(x)));
  for (const budget of [0.5, 2, 32]) {
    for (const tile of chooseDetail({ camera: 300, budget })) assert.ok(tile.error <= budget || tile.count === levels.at(-1));
  }
  const total = budget => chooseDetail({ camera: 300, budget }).reduce((sum, { count }) => sum + count ** 2, 0);
  assert.ok(total(0.5) > total(2) && total(2) > total(32));
});

test('a second buffer makes the result independent of the group order', () => {
  const start = [0, 0, 0, 9, 9, 9, 9, 0, 0, 0, 0, 0, 9, 0, 0, 0];
  const orders = [[0, 1, 2, 3], [3, 2, 1, 0], [2, 0, 3, 1]];
  const [expected, ...others] = orders.map(order => computePass(start, { order, separate: true }));
  others.forEach(values => assert.deepEqual(values, expected));
  near(expected[4], 9);
  const single = orders.map(order => computePass(start, { order, separate: false }));
  single.forEach(values => assert.notDeepEqual(values, expected));
  // Only cells at the edge of a group can go wrong.
  single.flatMap(values => values.flatMap((value, k) => Math.abs(value - expected[k]) > 1e-9 ? [k % 4] : [])).forEach(place => assert.ok(place === 0 || place === 3));
  assert.deepEqual(computePass(start, { order: orders[0], separate: false, done: 0 }), start);
  near(unit([3, 0, 4])[2], 0.8);
});

test('the line pattern shows every slider share exactly', () => {
  for (const count of [20, 40, 60, 80, 100, 160, 240]) for (let share = 0; share <= 100; share += 5) assert.equal(inkLines(share / 100, count).length, count * share / 100);
});

test('the stripe lab never calls a flat or false picture faithful', () => {
  for (let k = 1; k <= 30; k += 1) for (const count of [1, 2, 4, 8]) for (let step = 0; step <= 16; step += 1) {
    const frequency = Number((k * 0.05).toFixed(2));
    const { kind, contrast, text } = stripeVerdict({ frequency, count, shift: step / 8 });
    const place = `${frequency} per pixel, ${count} samples, moved ${step / 8}`;
    assert.equal(kind === 'real', frequency < 0.5, place);
    if (kind === 'real') assert.ok(contrast > 0.5, place);
    if (kind === 'even') assert.ok(contrast < 0.02 && /gone|vanish/.test(text), place);
    if (kind === 'false' || kind === 'limit') assert.ok(contrast >= 0.02, place);
    if (kind === 'averaged') assert.ok(contrast < 0.25, place);
  }
  assert.deepEqual([0.5, 1, 1.5].map(frequency => stripeVerdict({ frequency, count: 1 }).kind), ['even', 'even', 'even']);
  assert.equal(stripeVerdict({ frequency: 0.5, count: 1, shift: 0.5 }).kind, 'limit');
});

test('the depth lab calls the sign safe only where the gap covers a whole step', () => {
  for (const nearest of [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2]) for (const bits of [16, 24]) for (let gap = 1; gap <= 50; gap += 1) {
    const cells = signOnWall({ near: nearest, far: 500, bits, gap: gap / 100, columns: 60, rows: 14 }).flat();
    const lost = cells.filter(({ sign }) => !sign).length / cells.length;
    const safe = Math.sqrt(gap / 100 * 500 * nearest * 2 ** bits / (500 - nearest));
    const text = signSentence({ lost, safe });
    const place = `near ${nearest}, ${bits} bits, gap ${gap} cm`;
    assert.equal(/whole wall/.test(text), depthStep(100, nearest, 500, bits) <= gap / 100, place);
    assert.equal(/Even at the near end/.test(text), depthStep(5, nearest, 500, bits) > gap / 100, place);
    if (/is complete/.test(text)) assert.equal(lost, 0, place);
  }
});

test('the ray lab starts with a free light, and every further mirror adds tests', () => {
  const run = bounces => traceScene({ ...rayDefaults, bounces });
  assert.deepEqual([1, 2, 3, 4].map(bounces => run(bounces).primitives), [32, 64, 96, 128]);
  assert.equal(run(4).points.filter(({ kind, id }) => kind === 'shadow' && id).length, 0);
  const blocked = y => traceScene({ ...rayDefaults, light: [-4, y] }).points.some(({ kind, id }) => kind === 'shadow' && id);
  assert.ok(blocked(3.5) && blocked(-5.5), 'moving the light up or down blocks a light ray');
});
