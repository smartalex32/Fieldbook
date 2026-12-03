import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  boostingRun, circleClassifier, mixtureHistory, moonClassifier, principalProjection, trainSvm,
} from './classical-models.js';
import {
  calibration, compressField, densityObjectives, optimizerTrajectories, polynomialStudy, ridgePath, sensorField,
} from './foundation-models.js';

function near(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' differs from ' + expected);
}

test('SVD recovers the noiseless modes and increasing retained rank reduces relative error', () => {
  const original = sensorField(0);
  const rank1 = compressField(original, 1);
  near(rank1.singularValues[0], 10);
  near(rank1.singularValues[1], 3);
  near(rank1.relativeError, 3 / Math.sqrt(109));
  near(compressField(original, 2).relativeError, 0);
  const noisy = sensorField(0.1);
  const rank2 = compressField(noisy, 2);
  assert.ok(rank2.relativeError > 0.1);
  assert.ok(compressField(noisy, 8).relativeError < rank2.relativeError);
});

test('forward KL favors covering both modes and reverse KL favors a mode-centered fit', () => {
  const covered = densityObjectives(0, 2.1, 0.5);
  const centered = densityObjectives(2, 0.6, 0.5);
  assert.ok(covered.forward < centered.forward);
  assert.ok(covered.reverse > centered.reverse);
  near(covered.crossEntropy - covered.entropy, covered.forward);
});

test('ridge improves conditioning for correlated predictors and stabilizes this seeded fit', () => {
  const [ols, , , ridge] = ridgePath(0.98);
  assert.ok(ridge.condition < ols.condition);
  assert.ok(ridge.test < ols.test);
  assert.ok(ridge.train > ols.train);
});

test('temperature leaves score ranking and threshold-0.5 decisions fixed', () => {
  const baseline = calibration(0.5, 1);
  const warmer = calibration(0.5, 2);
  near(baseline.auroc, 20 / 24);
  near(baseline.precision, 3 / 5);
  near(baseline.recall, 3 / 4);
  near(baseline.bce, 0.5404608356646976);
  assert.equal(warmer.auroc, baseline.auroc);
  assert.equal(warmer.truePositive, baseline.truePositive);
  assert.equal(warmer.falsePositive, baseline.falsePositive);
  assert.ok(warmer.bce < baseline.bce);
  assert.equal(calibration(0.95, 4).precision, undefined);
});

test('quadratic gradient descent loses stability above its eigenvalue bound', () => {
  const [stable] = optimizerTrajectories(20, 0.08);
  const [unstable, , adam] = optimizerTrajectories(20, 0.11);
  near(stable.losses.at(-1), 8 * 0.92 ** 100, 1e-12);
  assert.ok(unstable.losses.at(-1) > 1e7);
  assert.ok(adam.losses.at(-1) < adam.losses[0]);
});

test('classical lab datasets distinguish overfit from held-out performance', () => {
  assert.ok(polynomialStudy(3, 20).testMse < polynomialStudy(1, 20).testMse);
  assert.ok(polynomialStudy(12, 150).variance < polynomialStudy(12, 20).variance);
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
