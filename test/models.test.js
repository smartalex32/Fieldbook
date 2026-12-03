import assert from 'node:assert/strict';
import test from 'node:test';
import { clockBudget, dopplerResponse, gaussianTail, imageField, trackBuoy, weatherSample, wrappedDoppler, zeroEventBound } from '../src/courses/radar/labs/models.js';

test('Gaussian threshold yields the expected one-sided false-alarm rate', () => {
  assert.ok(Math.abs(gaussianTail(0) - .5) < 1e-6);
  assert.ok(Math.abs(gaussianTail(1.96) - .025) < 1e-4);
  assert.ok(Math.abs(gaussianTail(-1.96) - .975) < 1e-4);
  assert.ok(gaussianTail(2) < gaussianTail(1));
});

test('Buoy tracking produces finite positions and positive covariance', () => {
  const track = trackBuoy(4, .5);
  const error = key => track.reduce((sum, point) => sum + (point[key] - point.truth) ** 2, 0);
  assert.equal(track.length, 25);
  assert.ok(track.every(point => Number.isFinite(point.position) && point.uncertainty > 0));
  assert.ok(error('position') < error('measurement'));
  assert.ok(track.at(-1).velocity > track[0].velocity);
});

test('Weather radial velocity changes sign on opposite bearings', () => {
  const east = weatherSample(30, 0, 30, .5);
  const west = weatherSample(-30, 0, 30, .5);
  assert.equal(east.radial, 14);
  assert.equal(west.radial, -14);
  assert.ok(weatherSample(30, 0, 30, 6).height > east.height);
});

test('Coherent reflector image is finite and changes with both imaging controls', () => {
  const a = imageField(31, 23, 5, 100);
  const b = imageField(31, 23, 1, 100);
  const c = imageField(31, 23, 5, 25);
  assert.ok(a.every(Number.isFinite));
  const pixelNearReflector = 11 * 31 + 17;
  assert.ok(a[pixelNearReflector] > .8);
  assert.notDeepEqual(a, b);
  assert.notDeepEqual(a, c);
});

test('Slow-time Doppler repeats at integer offsets and folds into the Nyquist interval', () => {
  assert.equal(wrappedDoppler(700, 1000), -300);
  assert.equal(wrappedDoppler(-700, 1000), 300);
  assert.ok(Math.abs(dopplerResponse(1, 12, true)[0] - 1) < 1e-12);
  assert.ok(Math.abs(dopplerResponse(1 / 12, 12, false)[0]) < 1e-12);
});

test('Validation bounds invert the probability of a failure-free run', () => {
  const bound = zeroEventBound(3000, .95);
  assert.ok(Math.abs((1 - bound) ** 3000 - .05) < 1e-10);
  assert.ok(bound < zeroEventBound(300, .95));
  assert.deepEqual(clockBudget([10, 70, 25], 100), { total: 105, margin: -5 });
});
