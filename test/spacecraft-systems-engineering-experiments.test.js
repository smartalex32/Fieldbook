import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MATERIALS } from '../src/courses/spacecraft-systems-engineering/labs/models.js';
import {
  cameraCurrent, cameraStart,
  chargeCurve,
  emission,
  extensionMicrons,
  gyroError,
  linkMargin,
  lowRuns,
  panelOutput,
  recorder,
  scaledBody,
  shiftMm,
} from '../src/courses/spacecraft-systems-engineering/labs/experiments.js';

test('the balance point follows the battery in either direction', () => {
  for (const x of [-0.2, 0, 0.2]) assert.equal(+shiftMm(x).toFixed(2), 18 * x);
});

test('one contact drains only the images already on board', () => {
  for (const [after, peak, end] of [
    [1, 21.6, 21.6],
    [2, 14.4, 14.4],
    [3, 21.6, 7.2],
    [4, 28.8, 0],
  ]) {
    const result = recorder(after);
    assert.equal(result.peak, peak);
    assert.equal(result.end, end);
    assert.equal(result.events[after + 1][1], 0);
  }
});

test('free thermal mismatch reverses on cooling', () => {
  for (const delta of [-40, -25, 0, 25, 40]) {
    const mismatch = extensionMicrons(MATERIALS.aluminium, delta) - extensionMicrons(MATERIALS.titanium, delta);
    assert.equal(+mismatch.toFixed(1), 5.92 * delta);
  }
});

test('projected area halves at 60 degrees and vanishes edge on', () => {
  assert.equal(panelOutput(0).areaM2.toFixed(3), '0.389');
  assert.equal(panelOutput(60).areaM2.toFixed(3), '0.779');
  assert.equal(panelOutput(90).areaM2, Infinity);
  assert.equal(panelOutput(90).eolPerArea, 0);
});

test('the smaller array ends the third night with less stored energy', () => {
  assert.equal(chargeCurve(94).at(-1)[1].toFixed(2), '88.36');
  assert.equal(chargeCurve(85).at(-1)[1].toFixed(2), '82.67');
});

test('radiation depends on absolute temperature to the fourth power', () => {
  assert.equal(emission(300).toFixed(2), '73.49');
  assert.equal(emission(150).toFixed(2), '4.59');
  assert.equal(emission(150) * 16, emission(300));
});

test('a constant bias builds linearly from a perfect fix', () => {
  assert.equal(gyroError(3, 0.002), 0.006);
  assert.equal(gyroError(10, 0.002), 0.02);
  assert.equal(gyroError(20, 0.004), 0.08);
  assert.equal(gyroError(20, 0), 0);
});

test('each doubling of the bit rate uses about 3 dB', () => {
  assert.deepEqual(
    [25, 50, 100, 200].map(rate => +linkMargin(rate).toFixed(2)),
    [7.88, 4.87, 1.86, -1.15]
  );
});

test('a normal sample breaks the run for every three-sample pattern', () => {
  for (let mask = 0; mask < 8; mask++) {
    const samples = [1, 2, 4].map(bit => (mask & bit ? 'low' : 'normal'));
    const runs = lowRuns(samples);
    assert.equal(runs[2] === 3, mask === 7);
    if (mask === 5) assert.deepEqual(runs, [1, 0, 1]);
  }
});

test('area, volume and inertia scale with different powers of length', () => {
  assert.deepEqual(scaledBody(1), { area: 2, volume: 0.2, inertia: 16 });
  assert.deepEqual(scaledBody(0.5), { area: 0.5, volume: 0.025, inertia: 0.5 });
  assert.equal(scaledBody(0.25).inertia, 1 / 64);
});

test('each switch and connector trace uses the full imaging load after a ten millisecond pulse', () => {
  assert.equal(cameraCurrent.toFixed(2), '1.79');
  assert.equal(cameraCurrent, (42 + 8) / 28);
  for (const end of [50, 200]) {
    assert.deepEqual(cameraStart(end), [[0, 2], [10, 2], [10, cameraCurrent], [end, cameraCurrent]]);
  }
});
