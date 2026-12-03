import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classifyFreshness } from '../src/courses/requirements-engineering/examples/freshness.js';

test('SW-01 / T-01: 120 seconds is the inclusive Current limit', () => {
  const acquiredAtMs = 100_000;
  for (const [evaluatedAtMs, expected] of [
    [100_000, 'Current'],
    [219_999, 'Current'],
    [220_000, 'Current'],
    [220_001, 'Stale'],
  ]) {
    assert.equal(classifyFreshness(acquiredAtMs, evaluatedAtMs), expected);
  }
});

test('SW-01 / T-01: an unusable clock or acquisition time yields Unknown', () => {
  for (const [acquiredAtMs, evaluatedAtMs] of [
    [undefined, 220_000],
    [null, 220_000],
    [100_000, NaN],
    [100_000, Infinity],
    [-1, 0],
    [220_001, 220_000],
    [100_000.5, 220_000],
    ['100000', 220_000],
  ]) {
    assert.equal(classifyFreshness(acquiredAtMs, evaluatedAtMs), 'Unknown');
  }
});
