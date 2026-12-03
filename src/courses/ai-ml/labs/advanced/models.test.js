import assert from 'node:assert/strict';
import test from 'node:test';
import { adapterBudget, fuseRetrieval, preferenceSlope, reverseSpiral, scalingLoss, scalingOptimum, signalRetention, transformerBudget } from './generative-models.js';
import { correlate, fitNetwork, gradientTrace } from './neural-models.js';
import { normal, randomSource } from './numerics.js';

test('a wider, deeper seeded network fits the oscillatory target more closely', () => {
  const small = fitNetwork(4, 1, 'ReLU', randomSource(17));
  const wide = fitNetwork(16, 2, 'ReLU', randomSource(17));
  assert.equal(wide.parameters, 321);
  assert.ok(small.mse > 0.25);
  assert.ok(wide.mse < small.mse / 10);
});

test('He initialization and residual skips sustain activation gradients through the seeded stack', () => {
  const ratio = (variance, residual) => {
    const random = randomSource(72);
    const result = gradientTrace(20, variance, residual, () => normal(random));
    return result.inputGradient / result.activationGradients.at(-1);
  };
  assert.ok(ratio(1, false) < 0.01);
  assert.ok(ratio(2, false) > 0.3);
  assert.ok(ratio(0.5, true) > 0.3);
});

test('convolution stride and padding control feature map size and edge sign', () => {
  const image = Array.from({ length: 8 }, (_, row) => Array.from({ length: 8 }, (_, col) =>
    Number(row >= 2 && row <= 5 && col >= 2 && col <= 5)));
  const sobel = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
  const response = correlate(image, sobel, 1, 1);
  assert.equal(response.length, 8);
  assert.equal(response[3][2], 4);
  assert.equal(response[3][5], -4);
  assert.equal(correlate(image, sobel, 0, 2).length, 3);
});

test('transformer cache and adapter budgets reproduce the dimensional accounting', () => {
  assert.equal(transformerBudget(32, 8, 8192, 8).cacheGiB, 8);
  assert.equal(transformerBudget(32, 8, 65536, 8).cacheGiB, 64);
  assert.equal(adapterBudget('7B', 16, true, true).trainable, 29360128);
  assert.ok(adapterBudget('7B', 16, true, true).totalGB < adapterBudget('7B', 16, true, false).totalGB);
});

test('the fitted compute optimum minimizes the displayed scaling law', () => {
  const compute = 64 * 989e12 * 0.4 * 14 * 86400;
  const optimum = scalingOptimum(compute);
  const expected = scalingLoss(optimum, compute).loss;
  assert.ok(expected < scalingLoss(optimum * 0.95, compute).loss);
  assert.ok(expected < scalingLoss(optimum * 1.05, compute).loss);
});

test('DPO gradients, retrieval fusion, and diffusion reproduce their reference behavior', () => {
  assert.ok(Math.abs(preferenceSlope(-1, 0.1).loss - 0.7444) < 0.0001);
  assert.ok(preferenceSlope(-1, 0.1).weight > preferenceSlope(5, 0.1).weight);
  assert.equal(fuseRetrieval('Exact code', 1).results.find(hit => hit.id === 'D1').rank, 4);
  for (const query of ['Conceptual', 'Exact code', 'Mixed']) {
    assert.equal(fuseRetrieval(query, 0.5).results[0].id, 'D1');
  }
  assert.equal(signalRetention(0, 'Cosine'), 1);
  assert.ok(Math.abs(signalRetention(50, 'Cosine') - 0.494) < 0.001);
  assert.ok(signalRetention(50, 'Linear') < signalRetention(50, 'Cosine'));
  const reverse = reverseSpiral([[0, 0], [1, 0]], [1, 2], 'Cosine');
  assert.deepEqual(reverse[100], [1, 2]);
  assert.ok(reverse.flat().every(Number.isFinite));
});
