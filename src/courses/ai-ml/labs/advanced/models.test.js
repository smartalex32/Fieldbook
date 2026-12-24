import assert from 'node:assert/strict';
import test from 'node:test';
import { adapterBudget, denoise, fuseRetrieval, noiseLevels, pictures, preferencePair, reversePath, scalingLoss, scalingOptimum, signalRetention, transformerBudget } from './generative-models.js';
import { fitNetwork, gradientTrace } from '../neural/network-models.js';
import { attentionSpread, correlate } from './neural-models.js';
import { normal, randomSource } from './numerics.js';
import { banditMeans, clipWindow, gradientVariance, missLimit, reusedRatios, runRelease, trainBandit, trainGridworld } from './operations-models.js';
import { trainWithRegularisers } from './training-models.js';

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
  const pair = preferencePair(2, -5, 0.1);
  assert.ok(Math.abs(pair.probability - 0.6682) < 0.0001 && Math.abs(pair.loss - 0.4032) < 0.0001);
  assert.equal(preferencePair(-1, -8, 0.1).loss, pair.loss);
  assert.ok(preferencePair(0, 1, 0.1).push > pair.push);
  assert.equal(fuseRetrieval('Exact code', 1).results.find(hit => hit.id === 'D1').rank, 4);
  for (const query of ['Conceptual', 'Exact code', 'Mixed']) {
    assert.equal(fuseRetrieval(query, 0.5).results[0].id, 'D1');
  }
  assert.equal(signalRetention(0, 'Cosine'), 1);
  assert.ok(Math.abs(signalRetention(50, 'Cosine') - 0.494) < 0.001);
  assert.ok(signalRetention(50, 'Linear') < signalRetention(50, 'Cosine'));
  const reverse = reversePath([[0, 0], [1, 0]], [1, 2], 'Cosine');
  assert.deepEqual(reverse[100], [1, 2]);
  assert.ok(reverse.flat().every(Number.isFinite));
});

test('dividing scores by the root of the width keeps attention from collapsing onto one key', () => {
  const lengths = [4, 8, 16, 32, 64, 128, 256];
  const [raw, scaled] = [false, true].map(mode => lengths.map(length => attentionSpread(length, mode)));
  for (let i = 1; i < lengths.length; i++) {
    assert.ok(raw[i].weights[0] > raw[i - 1].weights[0], 'the best key gains with every step of length');
    assert.ok(raw[i].entropy < raw[i - 1].entropy && raw[i].slope < raw[i - 1].slope);
  }
  assert.ok(raw.at(-1).weights[0] > 0.9);
  assert.ok(scaled.every(({ weights, slope }) => weights[0] < 0.4 && slope > 0.3));
});

test('validation loss turns back up while training loss keeps falling', () => {
  const [, early, late] = trainWithRegularisers({ dropout: 0, copies: 0, checkpoints: [0, 20, 1000] });
  assert.ok(late.training < early.training);
  assert.ok(late.validation > early.validation);
});

test('removing noise from any start ends on one of the known pictures', () => {
  const points = Object.values(pictures);
  const random = randomSource(5);
  const end = reversePath(points, points[0].map(() => normal(random)), 'Linear')[0];
  assert.ok(points.some(point => point.every((value, index) => Math.abs(value - end[index]) < 1e-6)));
});

test('eight denoising moves reach a target, and two stop short of all of them', () => {
  const targets = [[-1, -0.7], [1, -0.8], [0.1, 1]];
  const gap = count => {
    const [a, b] = denoise(targets, [2, 0.8], 'Cosine', noiseLevels(count)).at(-1);
    return Math.min(...targets.map(([p, q]) => Math.hypot(a - p, b - q)));
  };
  assert.ok(gap(8) < 0.05);
  assert.ok(gap(2) > 0.2);
});

test('reusing the same runs for many updates pushes ratios out of the clip window', () => {
  const outside = updates => reusedRatios(updates).filter(ratio => ratio < clipWindow[0] || ratio > clipWindow[1]).length;
  assert.deepEqual([0, 2, 20].map(outside), [0, 0, 33]);
});

test('Q-learning finds the shortest safe route, and exploring more costs return while it learns', () => {
  const late = exploration => trainGridworld({ discount: 0.95, exploration, episodes: 300 });
  const collected = run => run.history.slice(-50).reduce((sum, { collected: value }) => sum + value, 0) / 50;
  for (const exploration of [0.1, 0.5]) assert.ok(Math.abs(late(exploration).squares[0].value - late(exploration).best) < 1e-6);
  assert.ok(collected(late(0.5)) < collected(late(0)) - 0.2);
  assert.deepEqual(trainGridworld({ discount: 0.95, exploration: 0.1, episodes: 40 }).history, late(0.1).history.slice(0, 40));
  assert.deepEqual(trainGridworld({ discount: 0.95, exploration: 0.1, episodes: 0 }).squares[0], { value: 0, direction: null });
});

test('the bandit variance formula agrees with simulated draws, and the usual pay lowers it', () => {
  const policy = [0.5, 0.3, 0.2];
  const usual = policy.reduce((sum, share, index) => sum + share * banditMeans[index], 0);
  const random = randomSource(11);
  const count = 200_000;
  const total = [0, 0, 0];
  let square = 0;
  for (let i = 0; i < count; i++) {
    const draw = random();
    const action = draw < 0.5 ? 0 : draw < 0.8 ? 1 : 2;
    const advantage = banditMeans[action] + normal(random) - usual;
    policy.forEach((share, index) => {
      const push = advantage * (Number(index === action) - share);
      total[index] += push;
      square += push ** 2;
    });
  }
  const simulated = square / count - total.reduce((sum, value) => sum + (value / count) ** 2, 0);
  assert.ok(Math.abs(simulated - gradientVariance(policy, 1, usual)) < 0.02);
  assert.ok(gradientVariance(policy, 1, usual) < gradientVariance(policy, 1, 0));
  assert.ok(trainBandit({ noise: 1, withBaseline: true }).at(-1).policy[1] > 0.9);
});

test('the release gate lets an equal model through and stops a worse one early', () => {
  const chance = (failures, from) => {
    let term = 0.88 ** failures;
    let below = 0;
    for (let k = 0; k < from; k++) { below += term; term *= (failures - k) / (k + 1) * 0.12 / 0.88; }
    return 1 - below;
  };
  assert.ok(chance(24, missLimit(24)) < 0.01 && chance(24, missLimit(24) - 1) >= 0.01);
  assert.equal(runRelease({ newMissRate: 0.12, daysPerStage: 1 }).at(-1).reason, null);
  const [quick, slow] = [1, 4].map(daysPerStage => runRelease({ newMissRate: 0.25, daysPerStage }).at(-1));
  assert.equal(quick.reason, 'misses');
  assert.ok(slow.share < quick.share && quick.share < 1);
  assert.deepEqual(runRelease({ newMissRate: 0.12, daysPerStage: 1, inputDrift: 0.41 }).map(day => [day.failures, day.reason]), [[0, 'inputs']]);
});
