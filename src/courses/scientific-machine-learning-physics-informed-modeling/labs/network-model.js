import { fundamentalWavenumberSquared, referenceAlpha, seededUniform, heatSeed } from './heat-model.js';

/** The midpoint of the one-hump strip cools as du/dt = −k u. */
export const decayRate = referenceAlpha * fundamentalWavenumberSquared; // 1/s
export const endTime = 2; // s
export const trainingPasses = 1500;
export const passesPerSnapshot = 25;
export const readingTimes = [0.2, 0.5, 0.8];
export const ruleTimes = Array.from({ length: 13 }, (_, k) => k * endTime / 12);
const offsets = [0.6, -1, 0.7]; // fixed share of the chosen reading error
const units = 8;

export const coolingAt = time => Math.exp(-decayRate * time);

/** Output and time derivative of a network with one hidden layer of tanh units. Weights are [v, w, b] for each unit, then a constant. */
export function network(weights, time) {
  const s = time - 1;
  let value = weights[3 * units];
  let slope = 0;
  for (let j = 0; j < units; j++) {
    const [v, w, b] = [weights[3 * j], weights[3 * j + 1], weights[3 * j + 2]];
    const h = Math.tanh(w * s + b);
    value += v * h;
    slope += v * w * (1 - h * h);
  }
  return { value, slope };
}

/** Loss of one weight set, and its gradient by the chain rule. `parts` keeps the terms before they are added. */
export function lossAndGradient(weights, readings, useRule) {
  const gradient = new Float64Array(weights.length);
  const parts = { readings: 0, rule: 0, start: 0 };
  function add(time, share, part, alongValue, alongSlope, target) {
    const s = time - 1;
    const { value, slope } = network(weights, time);
    const miss = alongValue * value + alongSlope * slope - target;
    parts[part] += share * miss * miss;
    const pull = 2 * share * miss;
    for (let j = 0; j < units; j++) {
      const [v, w, b] = [weights[3 * j], weights[3 * j + 1], weights[3 * j + 2]];
      const h = Math.tanh(w * s + b);
      const d = 1 - h * h;
      gradient[3 * j] += pull * (alongValue * h + alongSlope * w * d);
      gradient[3 * j + 1] += pull * (alongValue * v * d * s + alongSlope * v * d * (1 - 2 * w * h * s));
      gradient[3 * j + 2] += pull * (alongValue * v * d - alongSlope * 2 * v * w * h * d);
    }
    gradient[3 * units] += pull * alongValue;
  }
  readings.forEach(([time, value]) => add(time, 1 / readings.length, 'readings', 1, 0, value));
  if (useRule) {
    ruleTimes.forEach(time => add(time, 1 / ruleTimes.length, 'rule', decayRate, 1, 0));
    add(0, 1, 'start', 1, 0, 1);
  }
  return { loss: parts.readings + parts.rule + parts.start, parts, gradient };
}

export function firstWeights() {
  const random = seededUniform(heatSeed);
  return Float64Array.from({ length: 3 * units + 1 }, (_, k) => k === 3 * units ? 0 : k % 3 === 0 ? random() - 0.5 : 3 * (random() - 0.5));
}

const rms = values => Math.sqrt(values.reduce((sum, value) => sum + value * value, 0) / values.length);
/** Residuals and errors are checked half-way between the training times. */
const checkTimes = Array.from({ length: 40 }, (_, k) => (k + 0.5) * endTime / 40);

/** Full-batch training with the Adam rule. mode: 'readings', 'rule' or 'both'. */
export function trainCooling(mode, readingError) {
  const readings = mode === 'rule' ? [] : readingTimes.map((time, k) => [time, coolingAt(time) + readingError * offsets[k]]);
  const weights = firstWeights();
  const [mean, square] = [new Float64Array(weights.length), new Float64Array(weights.length)];
  const snapshots = [];
  for (let pass = 0; pass <= trainingPasses; pass++) {
    const { loss, parts, gradient } = lossAndGradient(weights, readings, mode !== 'readings');
    if (pass % passesPerSnapshot === 0) {
      const made = checkTimes.map(time => network(weights, time));
      snapshots.push({ pass, loss, parts, weights: Float64Array.from(weights),
        residual: rms(made.map(({ value, slope }) => slope + decayRate * value)),
        error: rms(made.map(({ value }, k) => value - coolingAt(checkTimes[k]))) });
    }
    for (let k = 0; k < weights.length; k++) {
      mean[k] = 0.9 * mean[k] + 0.1 * gradient[k];
      square[k] = 0.999 * square[k] + 0.001 * gradient[k] ** 2;
      weights[k] -= 0.02 * (mean[k] / (1 - 0.9 ** (pass + 1))) / (Math.sqrt(square[k] / (1 - 0.999 ** (pass + 1))) + 1e-8);
    }
  }
  return { readings, snapshots };
}
