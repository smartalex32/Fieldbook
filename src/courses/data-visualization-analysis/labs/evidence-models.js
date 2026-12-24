import { compareForecasts, intervalHalfWidth, mean, normalSamples, seededRandom } from './models.js';

/** Estimates from repeated sets of `count` errors with known noise. The true offset is 0 K. */
export function repeatedIntervals(repeats, count, noiseK, seed) {
  const halfWidthK = intervalHalfWidth(noiseK, 'mean', count);
  return Array.from({ length: repeats }, (_, index) => {
    const estimateK = mean(normalSamples(count, seed + index, noiseK));
    return { estimateK, halfWidthK, covers: Math.abs(estimateK) <= halfWidthK };
  });
}

const regimeError = (model, regime) => compareForecasts(model, regime, 0).maeK;

/** Mean absolute errors when a share of the future cases is calm, and baseline minus candidate, in K. */
export function errorsAtCalmShare(share) {
  const [baselineK, candidateK] = ['baseline', 'candidate'].map(model => share * regimeError(model, 'Calm') + (1 - share) * regimeError(model, 'Windy'));
  return { baselineK, candidateK, improvementK: baselineK - candidateK };
}

export const rootMeanSquare = values => Math.sqrt(mean(values.map(value => value * value)));

// Improvement of a candidate at six independent stations in K. A separate made-up example.
export const stationImprovements = [0.2, 1.4, 0.6, -0.3, 1.1, 0.9];

/** Whole stations drawn with replacement, then averaged. */
export function resampleMeans(values, repeats, seed) {
  const random = seededRandom(seed);
  return Array.from({ length: repeats }, () => {
    const drawn = values.map(() => Math.floor(random() * values.length));
    return { drawn, meanK: mean(drawn.map(index => values[index])) };
  });
}

const insideChance = factor => {
  const steps = 200;
  const width = factor / steps;
  const height = at => Math.exp(-at * at / 2) / Math.sqrt(2 * Math.PI);
  return 2 * width * Array.from({ length: steps }, (_, index) => height((index + 0.5) * width)).reduce((sum, value) => sum + value, 0);
};

/** Spreads to each side that hold `count` independent bell-curve errors all at once with 95% chance. */
export function wholeCurveFactor(count) {
  let [low, high] = [0, 8];
  for (let step = 0; step < 40; step += 1) {
    const middle = (low + high) / 2;
    if (insideChance(middle) ** count < 0.95) low = middle; else high = middle;
  }
  return high;
}
