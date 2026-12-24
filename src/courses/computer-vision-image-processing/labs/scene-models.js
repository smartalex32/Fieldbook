import { applyKernel, grid, sobelResponses, uniformRandom } from './image-models.js';

const inside = (u, v, [cu, cv, ru, rv]) => ((u - cu) / ru) ** 2 + ((v - cv) / rv) ** 2 < 1;
export const matOutlines = [[0.34, 0.62, 0.2, 0.16], [0.7, 0.74, 0.1, 0.1]];
export const isVegetation = (u, v) => matOutlines.some(mat => inside(u, v, mat));

/** Linear light from the invented drainage basin at (u, v), each from 0 to 1 with v downwards. */
export function basinLight(u, v) {
  if (Math.abs(u - 0.88) < 0.024 && v > 0.06 && v < 0.62) return Math.floor((v - 0.06) / 0.08) % 2 ? 0.06 : 0.95;
  if (v < 0.2 + 0.03 * Math.sin(5 * u)) return 0.72;
  if (isVegetation(u, v)) return 0.52 + 0.05 * Math.sin(60 * u) * Math.sin(50 * v);
  return 0.18 + 0.1 * u + 0.02 * Math.sin(40 * v + 6 * Math.sin(5 * u));
}

/** Averages the light over each pixel of a `cols` by `rows` grid. `exposure` multiplies it. */
export function capture(cols, rows, { light = basinLight, exposure = 1, samples = 3 } = {}) {
  return grid(cols, rows, (col, row) => {
    let total = 0;
    for (let i = 0; i < samples; i++) for (let j = 0; j < samples; j++) total += light((col + (i + 0.5) / samples) / cols, (row + (j + 0.5) / samples) / rows);
    return exposure * total / samples ** 2;
  });
}

/** Rounds values between 0 and 1 to codes from 0 to `top`, clipping at both ends. */
export const toCodes = (image, top = 255) => image.map(row => row.map(value => Math.round(top * Math.min(1, Math.max(0, value)))));
export const mapImage = (image, change) => image.map((row, r) => row.map((value, col) => change(value, r, col)));

export function gaussianNoise(seed) {
  const random = uniformRandom(seed);
  return () => Math.sqrt(-2 * Math.log(Math.max(Number.EPSILON, random()))) * Math.cos(2 * Math.PI * random());
}

export function gaussianWeights(sigma, radius = Math.ceil(3 * sigma)) {
  const raw = Array.from({ length: 2 * radius + 1 }, (_, k) => Math.exp(-((k - radius) ** 2) / (2 * sigma ** 2)));
  const total = raw.reduce((sum, value) => sum + value, 0);
  return raw.map(value => value / total);
}

export function blur(image, sigma) {
  const weights = gaussianWeights(sigma);
  return applyKernel(applyKernel(image, [weights]), weights.map(value => [value]));
}

/** sRGB transfer function between a display value and linear light, both from 0 to 1. */
export const decodeSrgb = value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
export const encodeSrgb = light => light <= 0.0031308 ? 12.92 * light : 1.055 * light ** (1 / 2.4) - 0.055;

/** Apparent frequency of stripes after point sampling, in the same unit as `rate`. */
export const foldedFrequency = (frequency, rate) => Math.abs(frequency - rate * Math.round(frequency / rate));

const basis = Array.from({ length: 8 }, (_, k) => Array.from({ length: 8 }, (_, n) => (k ? 0.5 : Math.SQRT1_2 / 2) * Math.cos((2 * n + 1) * k * Math.PI / 16)));
const transform2 = (block, forward) => grid(8, 8, (col, row) => {
  let total = 0;
  for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) total += block[r][k] * (forward ? basis[row][r] * basis[col][k] : basis[r][row] * basis[k][col]);
  return total;
});

/** Codes one 8 by 8 block: cosine transform, rounding to steps that grow with frequency, and back. */
export function codeBlock(block, step) {
  const coefficients = transform2(block.map(row => row.map(value => value - 128)), true);
  const levels = coefficients.map((row, r) => row.map((value, col) => Math.round(value / (step * (1 + 0.5 * (r + col)))) || 0));
  const decoded = transform2(levels.map((row, r) => row.map((value, col) => value * step * (1 + 0.5 * (r + col)))), false)
    .map(row => row.map(value => Math.min(255, Math.max(0, Math.round(value + 128)))));
  return { coefficients, levels, decoded, kept: levels.flat().filter(Boolean).length };
}

/** Codes an image whose sides are multiples of eight, block by block. */
export function codeImage(image, step) {
  const output = image.map(row => [...row]);
  let kept = 0;
  for (let top = 0; top < image.length; top += 8) for (let left = 0; left < image[0].length; left += 8) {
    const block = codeBlock(grid(8, 8, (col, row) => image[top + row][left + col]), step);
    block.decoded.forEach((row, r) => row.forEach((value, col) => { output[top + r][left + col] = value; }));
    kept += block.kept;
  }
  return { output, kept };
}

/** Two-dimensional DFT with zero frequency in the centre. Each value is [real, imaginary]. */
export function spectrum2(image) {
  const height = image.length;
  const width = image[0].length;
  return grid(width, height, (col, row) => {
    const [ku, kv] = [col - Math.floor(width / 2), row - Math.floor(height / 2)];
    let real = 0;
    let imaginary = 0;
    image.forEach((line, r) => line.forEach((value, n) => {
      const angle = 2 * Math.PI * (ku * n / width + kv * r / height);
      real += value * Math.cos(angle);
      imaginary -= value * Math.sin(angle);
    }));
    return [real, imaginary];
  });
}
export const magnitudes = spectrum => spectrum.map(row => row.map(([real, imaginary]) => Math.hypot(real, imaginary)));

export const stripes = (size, across, down, phase = 0) => grid(size, size, (col, row) => 0.5 + 0.5 * Math.cos(2 * Math.PI * (across * col + down * row) / size + phase));

/** Between-class variance of a split after each bin. The largest value marks the Otsu cutoff. */
export function otsuCurve(counts) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  const mean = counts.reduce((sum, count, bin) => sum + count * bin, 0) / total;
  let below = 0;
  let moment = 0;
  return counts.map((count, bin) => {
    below += count;
    moment += count * bin;
    if (!below || below === total) return 0;
    const share = below / total;
    return (mean * share - moment / total) ** 2 / (share * (1 - share));
  });
}

/** Regularised inverse of a transfer value. With lambda at zero it is the plain inverse. */
export const inverseGain = (transfer, lambda) => transfer || lambda ? transfer / (transfer ** 2 + lambda) : Infinity;

const lineCount = 64;
/** Row of light across the basin: water, mat, water and a thin bright post, repeating at its ends. */
export const lineTruth = Array.from({ length: lineCount }, (_, n) => (n >= 14 && n < 32 ? 0.75 : n >= 46 && n < 49 ? 0.95 : 0.25));

/** Blurs a row with a Gaussian, adds noise and estimates the original with a regularised inverse. */
export function deblurLine({ sigma = 2, noise = 0.01, lambda = 0.01, seed = 51, truth = lineTruth }) {
  const count = truth.length;
  const next = gaussianNoise(seed);
  const added = truth.map(() => noise * next());
  const transfer = k => Math.exp(-2 * (Math.PI * sigma * Math.min(k, count - k) / count) ** 2);
  const spectrum = values => values.map((_, k) => values.reduce(([re, im], value, n) => {
    const angle = 2 * Math.PI * k * n / count;
    return [re + value * Math.cos(angle), im - value * Math.sin(angle)];
  }, [0, 0]));
  const invert = pairs => pairs.map((_, n) => pairs.reduce((sum, [re, im], k) => {
    const angle = 2 * Math.PI * k * n / count;
    return sum + re * Math.cos(angle) - im * Math.sin(angle);
  }, 0) / count);
  const observed = invert(spectrum(truth).map(([re, im], k) => [re * transfer(k), im * transfer(k)])).map((value, n) => value + added[n]);
  const restored = invert(spectrum(observed).map(([re, im], k) => { const gain = inverseGain(transfer(k), lambda); return [re * gain, im * gain]; }));
  const error = values => Math.sqrt(values.reduce((sum, value, n) => sum + (value - truth[n]) ** 2, 0) / count);
  return { truth, observed, restored, observedError: error(observed), restoredError: error(restored), transfer: Array.from({ length: count / 2 + 1 }, (_, k) => transfer(k)) };
}

/** Applies a 3 by 3 projective map to (u, v). Returns null when the scale is zero. */
export function warpPoint(h, [u, v]) {
  const [x, y, w] = h.map(([a, b, d]) => a * u + b * v + d);
  return Math.abs(w) < 1e-9 ? null : [x / w, y / w];
}

export function invert3([[a, b, d], [e, f, g], [h, i, j]]) {
  const determinant = a * (f * j - g * i) - b * (e * j - g * h) + d * (e * i - f * h);
  return [[f * j - g * i, d * i - b * j, b * g - d * f], [g * h - e * j, a * j - d * h, d * e - a * g], [e * i - f * h, b * h - a * i, a * f - b * e]]
    .map(row => row.map(value => value / determinant));
}

/** Map about the centre of a `cols` by `rows` image: turn, shift and perspective tilt. */
export function centredWarp({ cols, rows, shift = [0, 0], degrees = 0, tilt = 0 }) {
  const [cx, cy] = [(cols - 1) / 2, (rows - 1) / 2];
  const [cos, sin] = [Math.cos(degrees * Math.PI / 180), Math.sin(degrees * Math.PI / 180)];
  const multiply = (p, q) => p.map(row => q[0].map((_, col) => row.reduce((sum, value, k) => sum + value * q[k][col], 0)));
  return [[[cos, -sin, 0], [sin, cos, 0], [tilt, 0, 1]], [[1, 0, -cx], [0, 1, -cy], [0, 0, 1]]]
    .reduce(multiply, [[1, 0, cx + shift[0]], [0, 1, cy + shift[1]], [0, 0, 1]]);
}

/** Fills every output pixel by looking up its source position. `valid` is false where that lies outside the source. */
export function warpImage(image, h, nearest = false) {
  const back = invert3(h);
  const [rows, cols] = [image.length, image[0].length];
  const valid = grid(cols, rows, () => false);
  const output = grid(cols, rows, (col, row) => {
    const source = warpPoint(back, [col, row]);
    if (!source || source[0] < -1e-9 || source[1] < -1e-9 || source[0] > cols - 1 + 1e-9 || source[1] > rows - 1 + 1e-9) return 0;
    valid[row][col] = true;
    if (nearest) return image[Math.round(source[1])][Math.round(source[0])];
    const [left, top] = source.map(value => Math.floor(value + 1e-9));
    const [fx, fy] = [source[0] - left, source[1] - top];
    const at = (r, k) => image[Math.min(rows - 1, r)][Math.min(cols - 1, k)];
    return (1 - fy) * ((1 - fx) * at(top, left) + fx * at(top, left + 1)) + fy * ((1 - fx) * at(top + 1, left) + fx * at(top + 1, left + 1));
  });
  return { output, valid };
}

/** Change in a patch when it is moved by each small step. Corners change in every direction. */
export function shiftScores(image, [col, row], half = 1) {
  return grid(3, 3, (i, j) => {
    let total = 0;
    for (let r = -half; r <= half; r++) for (let k = -half; k <= half; k++) total += (image[row + r + j - 1][col + k + i - 1] - image[row + r][col + k]) ** 2;
    return total;
  });
}

/** Depths where two viewing rays cross when each angle can be wrong by `error` radians. Cameras stand at (0, 0) and (baseline, 0). */
export function crossingRange(baseline, depth, error) {
  const target = baseline / 2;
  const slope = target / depth;
  const at = delta => { const tangent = Math.tan(Math.atan(slope) + delta); return tangent > 1e-9 ? target / tangent : null; };
  return { near: at(error), far: at(-error), angle: 2 * Math.atan(slope) };
}

/**
 * Frames that arrive every `period` ms and take `service` ms each on one worker. A queue keeps every frame.
 * The fresh policy starts the newest frame waiting and drops the rest.
 */
export function runFrames({ period = 50, service = 55, count = 20, fresh = false }) {
  const done = [];
  const dropped = [];
  let waiting = Array.from({ length: count }, (_, id) => ({ id, arrival: id * period }));
  let free = 0;
  while (waiting.length) {
    const now = Math.max(free, waiting[0].arrival);
    const ready = waiting.filter(frame => frame.arrival <= now);
    const next = fresh ? ready.at(-1) : ready[0];
    if (fresh) dropped.push(...ready.slice(0, -1));
    waiting = waiting.filter(frame => frame.id > next.id);
    free = now + service;
    done.push({ ...next, start: now, end: free, age: free - next.arrival });
  }
  return { done, dropped };
}

const vegetation = grid(8, 8, (col, row) => Number(row >= 3 && row <= 4 && col >= 2 && col <= 5));
export const basinCases = ['normal', 'shadow', 'stale_reference', 'glare', 'occlusion', 'cropped'];
const shiftColumns = (image, by) => mapImage(image, (_, row, col) => image[row][col - by] ?? 0);
const region = image => image.slice(1, 7).map(row => row.slice(1, 7));

/** The capstone replay, with the same scenes and rules as examples/basin-monitoring.py. */
export function replayCase(name, glare = 45) {
  const background = name === 'shadow' || name === 'stale_reference' ? 25 : 60;
  const reference = name === 'stale_reference' ? 60 : background;
  const shift = name === 'cropped' ? 3 : 1;
  const hidden = row => name === 'occlusion' && (row === 1 || row === 2);
  const anchor = mapImage(vegetation, (value, row, col) => hidden(row) ? 0 : background + 50 * value + (name === 'glare' && row === 5 && (col === 3 || col === 4) ? glare : 0));
  const seen = mapImage(vegetation, (_, row) => Number(!hidden(row)));
  const moving = shiftColumns(anchor, shift);
  const aligned = shiftColumns(moving, -shift);
  const valid = shiftColumns(shiftColumns(seen, shift), -shift);
  const mask = rule => region(mapImage(aligned, (value, row, col) => Number(valid[row][col] && rule(value))));
  const [baseline, prediction] = [mask(value => value > 90), mask(value => value - reference > 30)];
  const truth = region(mapImage(vegetation, (value, row, col) => Number(value && valid[row][col])));
  const usable = region(valid);
  const count = image => image.flat().reduce((sum, value) => sum + value, 0);
  const overlap = count(mapImage(prediction, (value, row, col) => Number(value && truth[row][col])));
  const union = count(mapImage(prediction, (value, row, col) => Number(value || truth[row][col])));
  const coverage = count(usable) / 36;
  const lightingMatches = name !== 'stale_reference';
  const publish = coverage >= 0.8 && lightingMatches;
  return {
    moving, aligned, valid, shift, reference, baseline, prediction, truth, usable, coverage, lightingMatches, publish,
    baselinePixels: count(baseline), predictedPixels: count(prediction), iou: union ? overlap / union : null, area: publish ? 0.25 * count(prediction) : null,
  };
}

export function softmax(logits) {
  const top = Math.max(...logits);
  const powers = logits.map(value => Math.exp(value - top));
  const total = powers.reduce((sum, value) => sum + value, 0);
  return powers.map(value => value / total);
}

/** Two fixed 3 by 3 filters, their positive responses, averages and two class scores. */
export const netFilters = { upright: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], level: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]] };
export function smallNetwork(image) {
  const crop = rows => rows.slice(1, -1).map(row => row.slice(1, -1));
  const maps = Object.values(netFilters).map(kernel => crop(applyKernel(image, kernel)).map(row => row.map(value => Math.max(0, value))));
  const pooled = maps.map(map => map.flat().reduce((sum, value) => sum + value, 0) / map.flat().length);
  const logits = [4 * (pooled[0] - pooled[1]), 4 * (pooled[1] - pooled[0])];
  return { maps, pooled, logits, probabilities: softmax(logits) };
}

/** Keeps gradient pixels that are at least as strong as both neighbours across the edge. */
export function thinEdges(image) {
  const { gx, gy } = sobelResponses(image);
  const strength = mapImage(gx, (value, row, col) => Math.hypot(value, gy[row][col]));
  const thin = mapImage(strength, (value, row, col) => {
    if (!value) return 0;
    const [dx, dy] = [Math.round(gx[row][col] / value), Math.round(gy[row][col] / value)];
    const before = strength[row - dy]?.[col - dx] ?? 0;
    const after = strength[row + dy]?.[col + dx] ?? 0;
    return value > before + 1e-9 && value >= after - 1e-9 ? value : 0;
  });
  return { strength, thin };
}

/** Double threshold: weak candidates stay only when a chain of candidates joins them to a strong one. */
export function hysteresis(strength, low, high) {
  const kept = mapImage(strength, value => Number(value >= high));
  const queue = kept.flatMap((row, r) => row.flatMap((on, col) => on ? [[r, col]] : []));
  for (const [r, col] of queue) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    if (strength[r + i]?.[col + j] >= low && !kept[r + i][col + j]) { kept[r + i][col + j] = 1; queue.push([r + i, col + j]); }
  }
  return kept;
}

/** Smooth low-pass filter ahead of the sampler: near 1 well below `limit` and near 0 well above it. */
export const lowPassGain = (frequency, limit) => 1 / (1 + (frequency / (0.8 * limit)) ** 8);

/** Stripes of `frequency` cycles/mm read at `rate` samples/mm and stored with `bits` bits. */
export function sampleStripes({ frequency, rate = 200, bits = 8, filtered = false, count = 21 }) {
  const contrast = filtered ? lowPassGain(frequency, rate / 2) : 1;
  const top = 2 ** bits - 1;
  // A mean of 0.45 keeps stripes below 10% contrast on one level at 1 and 2 bits. A mean of 0.5 lies on a rounding boundary.
  const pattern = cycles => x => 0.45 + 0.45 * contrast * Math.cos(2 * Math.PI * cycles * x);
  const light = pattern(frequency);
  const apparent = foldedFrequency(frequency, rate);
  const values = Array.from({ length: count }, (_, n) => Math.round(light(n / rate) * top) / top);
  return { light, contrast, values, apparent, apparentLight: pattern(apparent), step: 1 / top };
}

/** Two codes mixed half and half: once as codes and once as light. */
export function mixCodes(a, b) {
  const light = (decodeSrgb(a / 255) + decodeSrgb(b / 255)) / 2;
  return { light, lightCode: Math.round(255 * encodeSrgb(light)), code: Math.round((a + b) / 2), codeLight: decodeSrgb((a + b) / 510) };
}

/** Cuts a square picture into patches and compares the mean brightness of each with one chosen patch. */
export function patchAttention(image, size, chosen, sharpness = 12) {
  const across = image.length / size;
  const means = grid(across, across, (col, row) => {
    let total = 0;
    for (let r = 0; r < size; r++) for (let k = 0; k < size; k++) total += image[row * size + r][col * size + k];
    return total / size ** 2;
  });
  const index = Math.min(chosen, across ** 2 - 1);
  const query = means[Math.floor(index / across)][index % across];
  const weights = softmax(means.flat().map(mean => -sharpness * Math.abs(mean - query)));
  return { across, tokens: across ** 2, pairs: across ** 4, means, index, weights };
}
