import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recorder, shiftMm } from '../src/courses/spacecraft-systems-engineering/labs/experiments.js';

test('the balance point follows the battery in either direction', () => {
  for (const x of [-0.2, 0, 0.2]) assert.equal(+shiftMm(x).toFixed(2), 18 * x);
});

test('one contact drains only the images already on board', () => {
  for (const [after, peak, end] of [[1,21.6,21.6],[2,14.4,14.4],[3,21.6,7.2],[4,28.8,0]]) {
    const result = recorder(after);
    assert.equal(result.peak, peak);
    assert.equal(result.end, end);
    assert.equal(result.events[after + 1][1], 0);
  }
});
