import { normal, randomSource, softmax } from './numerics.js';

export function correlate(image, kernel, padding, stride) {
  const outputSize = Math.floor((image.length + 2 * padding - kernel.length) / stride) + 1;
  return Array.from({ length: outputSize }, (_, row) =>
    Array.from({ length: outputSize }, (_, col) => {
      let sum = 0;
      for (let y = 0; y < kernel.length; y++) {
        for (let x = 0; x < kernel.length; x++) {
          sum += kernel[y][x] * (image[stride * row + y - padding]?.[stride * col + x - padding] ?? 0);
        }
      }
      return sum;
    }),
  );
}

const smooth = [[1, 2, 1], [2, 4, 2], [1, 2, 1]];
export const filters = {
  vertical: { weights: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], divide: 1 },
  horizontal: { weights: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], divide: 1 },
  outline: { weights: [[0, -1, 0], [-1, 4, -1], [0, -1, 0]], divide: 1 },
  blur: { weights: smooth, divide: 16 },
};

/** Bright 4 × 4 square on a dark 8 × 8 picture, moved right by `shift` pixels. */
export const squarePicture = shift => Array.from({ length: 8 }, (_, row) => Array.from({ length: 8 }, (_, col) =>
  Number(row >= 2 && row <= 5 && col >= 1 + shift && col <= 4 + shift)));

const random = randomSource(491);
const draw = () => Array.from({ length: 256 }, () => normal(random));
export const attentionDraws = 200;
let trials;

/**
 * Attention of one random query over eight random keys of `dimension` numbers, averaged over the
 * same 200 draws every time. Each draw sorts its keys from the highest score to the lowest first.
 * One draw alone can go against the trend, because longer keys also change which key wins.
 */
export function attentionSpread(dimension, scaled) {
  trials ??= Array.from({ length: attentionDraws }, () => ({ query: draw(), keys: Array.from({ length: 8 }, draw) }));
  const total = { scores: Array(8).fill(0), weights: Array(8).fill(0), entropy: 0, slope: 0 };
  trials.forEach(({ query, keys }) => {
    const scores = keys.map(key => {
      let sum = 0;
      for (let index = 0; index < dimension; index++) sum += key[index] * query[index];
      return sum / (scaled ? Math.sqrt(dimension) : 1);
    }).sort((a, b) => b - a);
    const weights = softmax(scores);
    scores.forEach((score, index) => { total.scores[index] += score; total.weights[index] += weights[index]; });
    total.entropy -= weights.reduce((sum, value) => sum + (value > 0 ? value * Math.log(value) : 0), 0);
    total.slope += Math.hypot(...weights.flatMap((weight, i) => weights.map((value, j) => weight * (Number(i === j) - value))));
  });
  const average = value => value / attentionDraws;
  return { scores: total.scores.map(average), weights: total.weights.map(average), entropy: average(total.entropy), slope: average(total.slope) };
}
