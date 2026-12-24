import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  boostingRun, circleClassifier, kMeans, mixtureHistory, moonClassifier, principalProjection, readingPath, trainSvm,
} from './classical-models.js';

function near(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' differs from ' + expected);
}

test('tree depth and boosting rounds separate training fit from held-out performance', () => {
  const shallow = circleClassifier(3, 5);
  const deep = circleClassifier(12, 1);
  assert.ok(deep.leaves > shallow.leaves);
  assert.ok(deep.trainAccuracy > shallow.trainAccuracy);
  assert.ok(deep.testAccuracy < shallow.testAccuracy);
  const { history } = boostingRun(0.15, 2);
  assert.ok(history[19].testMse < history[0].testMse);
});

test('the radial-basis SVM satisfies the dual constraint and scores a symmetric two-point case', () => {
  const simple = trainSvm([{ x: [-1, 0], y: -1 }, { x: [1, 0], y: 1 }], 2, 1);
  assert.equal(simple.supports.length, 2);
  near(simple.supports.reduce((sum, row) => sum + row.alpha * row.y, 0), 0);
  near(simple.score([0, 0]), 0);
  assert.ok(simple.score([1, 0]) > 0);
  assert.ok(moonClassifier(1, 1).testAccuracy > moonClassifier(0.1, 0.05).testAccuracy);
});

test('mixture EM increases likelihood and PCA exchanges projected and residual variance', () => {
  const { history, parameters } = mixtureHistory(3, false);
  assert.equal(parameters, 17);
  assert.ok(history.every((entry, i) => i === 0 || entry.likelihood >= history[i - 1].likelihood - 1e-7));
  assert.ok(history[15].bic < mixtureHistory(2, false).history[15].bic);
  near(principalProjection(0).variance, 3.25);
  near(principalProjection(30).variance, 4);
  near(principalProjection(30).reconstructionMse, 1);
  near(principalProjection(120).variance, 1);
  near(principalProjection(120).reconstructionMse, 4);
});

test('a reading follows one route no longer than the depth limit', () => {
  const { tree, rows } = circleClassifier(3, 5);
  const longest = Math.max(...rows.map(row => readingPath(tree, row.x).length));
  assert.ok(longest >= 2 && longest <= 3);
});

test('each boosting tree is fitted to the errors left by the trees before it', () => {
  const { baseline, history, train } = boostingRun(0.5, 1);
  near(history[0].residuals[0][1], train[0][1] - baseline);
  const [x, y] = train[0];
  const update = 0.5 * history[0].tree.find(([at]) => at >= x)[1];
  near(history[1].residuals[0][1], y - baseline - update);
});

test('k-means reproduces the lesson round and can stop at a poor grouping', () => {
  const line = [1, 2, 8, 10].map(x => [x, 0]);
  const [first, second] = kMeans(line, [[3, 0], [7, 0]], 2);
  assert.deepEqual(first.choices, [0, 0, 1, 1]);
  assert.deepEqual(second.centers, [[1.5, 0], [9, 0]]);
  near(second.total, 2.5);
  const corners = [[0, 0], [0, 1], [4, 0], [4, 1]];
  near(kMeans(corners, [[2, 0], [2, 1]], 5).at(-1).total, 16);
  near(kMeans(corners, [[0, 0], [4, 1]], 5).at(-1).total, 1);
});
