import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  batchGradients, calibration, compressField, densityObjectives, optimizerTrajectories, polynomialStudy,
  rankingPairs, ridgePath, ridgeResamples, sensorField, tripLoss,
} from './foundation-models.js';
import { inspect, machines } from './inspection.js';
import { bootstrapAccuracies, conformalRadius, winnerStudy } from './selection-models.js';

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

test('more flexible polynomials lower bias, and more readings lower their variance', () => {
  assert.ok(polynomialStudy(3, 20).testMse < polynomialStudy(1, 20).testMse);
  assert.ok(polynomialStudy(12, 150).variance < polynomialStudy(12, 20).variance);
  const study = polynomialStudy(3, 20);
  assert.equal(study.fits.length, 12);
  assert.ok(study.bias < polynomialStudy(1, 20).bias);
});

test('the trip example reproduces the losses and likelihoods in the lesson', () => {
  near(tripLoss(0.75).average, 0.562, 0.0005);
  near(tripLoss(0.75).excess, 0);
  near(tripLoss(0.5).excess, 0.131, 0.0005);
  near(tripLoss(0.75).likelihood, 0.1055, 0.00005);
  near(tripLoss(0.5).likelihood, 0.0625);
});

test('correlated predictors spread the refitted weights and a ridge penalty gathers them', () => {
  const spread = points => {
    const middle = points.reduce((sum, [w1]) => sum + w1, 0) / points.length;
    return Math.sqrt(points.reduce((sum, [w1]) => sum + (w1 - middle) ** 2, 0) / points.length);
  };
  const correlated = ridgeResamples(0.98, 0);
  assert.equal(correlated.length, 30);
  assert.ok(spread(correlated) > 2 * spread(ridgeResamples(0, 0)));
  assert.ok(spread(ridgeResamples(0.98, 0.5)) < spread(correlated) / 2);
});

test('the ten cases give 20 correctly ordered pairs out of 24', () => {
  const { positives, negatives, wins } = rankingPairs();
  assert.deepEqual([positives.length, negatives.length], [4, 6]);
  assert.equal(wins.flat().filter(Boolean).length, 20);
  const { cases, bins } = calibration(0.5, 1);
  assert.equal(cases.filter(item => item.flagged).length, 5);
  assert.equal(bins.reduce((sum, bin) => sum + (bin?.count ?? 0), 0), 10);
});

test('larger mini-batches scatter less around the full gradient', () => {
  const scatter = size => {
    const { full, batches } = batchGradients(size, 60);
    return batches.reduce((sum, [a, b]) => sum + Math.hypot(a - full[0], b - full[1]), 0) / batches.length;
  };
  assert.ok(scatter(64) < scatter(4) / 2.5);
});

test('the inspection list compares both rankings at the same capacity', () => {
  assert.equal(machines.filter(machine => machine.failed).length, 3);
  assert.deepEqual(inspect('vibration', 3).caught, 1);
  assert.deepEqual(inspect('model', 3).caught, 2);
  assert.deepEqual(inspect('leak', 3).caught, 3);
  assert.equal(inspect('vibration', 8).missed, 0);
});

test('picking the best of many equal models inflates its validation score', () => {
  const one = winnerStudy(1, 50);
  const many = winnerStudy(40, 50);
  near(one.averageWinner, 0.8, 0.01);
  near(many.averageFresh, 0.8, 0.015);
  assert.ok(many.averageWinner > 0.88);
  assert.ok(winnerStudy(40, 400).averageWinner < many.averageWinner - 0.03);
  assert.equal(many.scores.length, 40);
  assert.equal(many.scores[many.winner], Math.max(...many.scores));
});

test('conformal ranks and bootstrap intervals match the lesson', () => {
  const residuals = Array.from({ length: 19 }, (_, i) => i + 1);
  assert.equal(conformalRadius(residuals, 0.1), 18);
  assert.equal(conformalRadius([1, 2], 0.1), Infinity);
  const sorted = bootstrapAccuracies(882, 1000, 1000).toSorted((a, b) => a - b);
  near(sorted[25], 0.862, 0.005);
  near(sorted[974], 0.902, 0.005);
});
