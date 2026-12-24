import { makeImage, transformBlock, zigzag } from './image-model.js';
import { cosineBasis, cosineForward, cosineInverse } from './representations.js';

const sum = values => values.reduce((total, value) => total + value, 0);
const rms = values => Math.sqrt(sum(values.map(value => value ** 2)) / values.length);

/** Average information per symbol in bits. Outcomes that never occur add nothing. */
export const entropy = weights => { const total = sum(weights); return total ? -sum(weights.filter(Boolean).map(weight => weight / total * Math.log2(weight / total))) : 0; };

/**
 * Huffman code for `weights`, a map from symbol to a positive count. The two lightest subtrees merge first and the
 * older one wins a tie. In every node the branch that holds the earliest symbol gets the digit 0.
 */
export function huffmanCode(weights) {
  const symbols = Object.keys(weights);
  let nodes = symbols.map((symbol, order) => ({ symbol, order, weight: weights[symbol] }));
  let made = symbols.length;
  const merges = [];
  while (nodes.length > 1) {
    const [a, b] = [...nodes].sort((p, q) => p.weight - q.weight || p.order - q.order);
    const [left, right] = first(a) < first(b) ? [a, b] : [b, a];
    const parent = { left, right, weight: a.weight + b.weight, order: made++ };
    merges.push(parent);
    nodes = [...nodes.filter(node => node !== a && node !== b), parent];
  }
  const codes = {};
  const visit = (node, code) => { if (node.symbol) codes[node.symbol] = code; else { visit(node.left, code + '0'); visit(node.right, code + '1'); } };
  visit(nodes[0], '');
  const total = sum(Object.values(weights));
  return { root: nodes[0], merges, codes, mean: sum(symbols.map(symbol => weights[symbol] * codes[symbol].length)) / total, entropy: entropy(Object.values(weights)) };

  function first(node) { return node.symbol ? symbols.indexOf(node.symbol) : Math.min(first(node.left), first(node.right)); }
}

/** Intervals after each symbol of a message of A and B. A takes the lower share `shareA` of every interval. */
export function nestedIntervals(message, shareA) {
  const steps = [{ symbol: '', low: 0, high: 1 }];
  for (const symbol of message) {
    const { low, high } = steps.at(-1);
    const split = low + (high - low) * shareA;
    steps.push(symbol === 'A' ? { symbol, low, high: split } : { symbol, low: split, high });
  }
  return steps;
}

/** Reads `count` symbols back from a value in the interval from 0 to 1. */
export function decodeInterval(value, shareA, count) {
  let [low, high] = [0, 1];
  let message = '';
  for (let k = 0; k < count; k++) {
    const split = low + (high - low) * shareA;
    if (value < split) { message += 'A'; high = split; } else { message += 'B'; low = split; }
  }
  return message;
}

/** Shortest binary digits after the point for which every number that starts with them lies in [low, high), and the smallest such number. */
export function shortestCode(low, high) {
  for (let digits = 1; ; digits++) {
    const top = Math.ceil(low * 2 ** digits - 1e-12) || 0;
    if ((top + 1) / 2 ** digits <= high + 1e-12) return { bits: top.toString(2).padStart(digits, '0'), value: top / 2 ** digits };
  }
}

/** Temperatures of a slowly warming room in tenths of a degree. */
export const warmingRecord = [200, 203, 206, 209, 212, 214, 217, 220, 222, 225, 228, 231];

/**
 * Previous-sample prediction with rounded residuals. With `closed` the encoder predicts from the value the decoder has.
 * Without it the encoder predicts from the original. `restart` sends an exact value every so many samples.
 * `damaged` is the position of a residual that arrives as zero.
 */
export function predictionLoop(samples, { step = 1, closed = true, restart = 0, damaged = -1 } = {}) {
  let known = samples[0];
  let received = samples[0];
  const rows = samples.map((sample, n) => {
    if (n === 0 || (restart && n % restart === 0)) {
      known = received = sample;
      return { sample, fresh: true, prediction: null, residual: 0, sent: sample, decoded: sample };
    }
    const prediction = closed ? known : samples[n - 1];
    const residual = sample - prediction;
    const sent = Math.round(residual / step) * step;
    known += sent;
    received += n === damaged ? 0 : sent;
    return { sample, fresh: false, prediction, residual, sent, decoded: received };
  });
  return { rows, errors: rows.map(row => row.decoded - row.sample), maxError: Math.max(...rows.map(row => Math.abs(row.decoded - row.sample))) };
}

/** Rounds to the nearest multiple of `step` and clips at the outermost level that fits in `limit`. */
export function quantise(value, step, limit = Infinity) {
  const top = Math.floor(limit / step + 1e-9);
  const nearest = Math.sign(value) * Math.floor(Math.abs(value) / step + 0.5 + 1e-10);
  const index = Math.min(top, Math.max(-top, nearest)) || 0;
  return { index, decoded: index * step, error: index * step - value, saturated: Math.abs(nearest) > top };
}

/** Step for the coefficient in `row` and `col`. It grows from `base` at the constant term as patterns get finer. */
export const blockStep = (row, col, base) => base * (4 + row + col) / 4;

/** One 8 by 8 block through the level shift, cosine transform, rounding, scan and back. */
export function codeGreyBlock(block, base) {
  const coefficients = transformBlock(block.map(value => value - 128), cosineForward);
  const steps = coefficients.map((_, i) => blockStep(Math.floor(i / 8), i % 8, base));
  const indices = coefficients.map((value, i) => quantise(value, steps[i]).index);
  const decoded = transformBlock(indices.map((index, i) => index * steps[i]), cosineInverse).map(value => Math.min(255, Math.max(0, Math.round(value + 128))));
  const scan = zigzag.map(position => indices[position]);
  return { coefficients, steps, indices, decoded, scan, last: scan.findLastIndex(Boolean), kept: scan.filter(Boolean).length, maxError: Math.max(...decoded.map((value, i) => Math.abs(value - block[i]))) };
}

/** One 8 by 8 block of a 32 by 32 test image. */
export const imageBlock = (name, left, top) => { const image = makeImage(name); return Array.from({ length: 64 }, (_, i) => image[(top + Math.floor(i / 8)) * 32 + left + i % 8]); };

const paeth = (left, up, corner) => {
  const guess = left + up - corner;
  const [a, b, d] = [left, up, corner].map(value => Math.abs(guess - value));
  return a <= b && a <= d ? left : b <= d ? up : corner;
};
export const rowFilters = {
  none: () => 0, left: left => left, above: (_, up) => up, average: (left, up) => Math.floor((left + up) / 2), paeth,
};

/** Every pixel minus its prediction, from −255 to 255. Neighbours outside the picture count as 0. */
export function predictionErrors(rows, name) {
  const at = (r, k) => rows[r]?.[k] ?? 0;
  return rows.map((row, r) => row.map((value, k) => value - rowFilters[name](at(r, k - 1), at(r - 1, k), at(r - 1, k - 1))));
}

/** The same differences kept within one byte, as PNG stores them. */
export const filterRows = (rows, name) => predictionErrors(rows, name).map(row => row.map(value => (value + 256) % 256));

/** Rebuilds the pixels from filtered bytes, in reading order. */
export function unfilterRows(filtered, name) {
  const rows = [];
  filtered.forEach((row, r) => { rows.push([]); row.forEach((value, k) => rows[r].push((value + rowFilters[name](rows[r][k - 1] ?? 0, rows[r - 1]?.[k] ?? 0, rows[r - 1]?.[k - 1] ?? 0)) % 256)); });
  return rows;
}

/** Entropy in bits per pixel when every byte is coded on its own. */
export function byteEntropy(rows) {
  const counts = Array(256).fill(0);
  rows.flat().forEach(value => { counts[value]++; });
  return entropy(counts);
}

export const clickStart = 44;
/** A quiet hum of 64 samples with a short click near the end. */
export const clickSignal = Array.from({ length: 64 }, (_, n) => 6 * Math.cos(2 * Math.PI * n / 32) + (n >= clickStart ? 90 * (-0.55) ** (n - clickStart) : 0));

/** Codes a signal in separate windows of cosine coefficients rounded to `step`. `early` is the largest error in the first 32 samples. */
export function windowCoding(signal, size, step) {
  const patterns = cosineBasis(size);
  let kept = 0;
  const decoded = [];
  for (let from = 0; from < signal.length; from += size) {
    const part = signal.slice(from, from + size);
    const indices = patterns.map(pattern => quantise(sum(pattern.map((value, n) => value * part[n])), step).index);
    kept += indices.filter(Boolean).length;
    for (let n = 0; n < size; n++) decoded.push(sum(indices.map((index, k) => index * step * patterns[k][n])));
  }
  const errors = decoded.map((value, n) => value - signal[n]);
  const from = Math.floor(clickStart / size) * size;
  return { decoded, errors, kept, windowStart: from, early: Math.max(...errors.slice(0, 32).map(Math.abs)), before: from < clickStart ? rms(errors.slice(from, clickStart)) : 0, maxError: Math.max(...errors.map(Math.abs)) };
}

/** Side view of a bank, a post and a wire, in metres within a square of 1.6 m. `kind` is the attached class. */
export const scanPoints = [
  ...Array.from({ length: 27 }, (_, k) => { const x = 0.05 + 0.056 * k; return { x, y: 0.24 + 0.16 * x + 0.03 * Math.sin(9 * x), kind: 'ground' }; }),
  ...Array.from({ length: 14 }, (_, k) => ({ x: 0.52 + 0.012 * (k % 2), y: 0.4 + 0.075 * k, kind: 'post' })),
  ...Array.from({ length: 11 }, (_, k) => ({ x: 0.6 + 0.085 * k, y: 1.32 - 0.22 * Math.sin(Math.PI * k / 13), kind: 'wire' })),
];
export const scanWidth = 1.6;

/** Snaps points to the centres of square cells and lists the occupied cells of every coarser level. */
export function occupancy(points, depth, width = scanWidth) {
  const cell = width / 2 ** depth;
  const index = (value, size) => Math.min(Math.round(width / size) - 1, Math.floor(value / size));
  const levels = Array.from({ length: depth + 1 }, (_, level) => {
    const size = width / 2 ** level;
    return { size, cells: [...new Set(points.map(point => index(point.x, size) + ',' + index(point.y, size)))].map(key => key.split(',').map(Number)) };
  });
  const snapped = points.map(point => ({ x: (index(point.x, cell) + 0.5) * cell, y: (index(point.y, cell) + 0.5) * cell, kind: point.kind }));
  const groups = Map.groupBy(snapped, point => point.x + ',' + point.y);
  return {
    cell, levels, snapped,
    merged: points.length - groups.size,
    mixed: [...groups.values()].filter(group => new Set(group.map(point => point.kind)).size > 1).length,
    maxShift: Math.max(...points.map((point, k) => Math.hypot(point.x - snapped[k].x, point.y - snapped[k].y))),
    treeBits: 4 * sum(levels.slice(0, -1).map(level => level.cells.length)),
  };
}

/** Seconds for one array sent raw or compressed. Sizes in original MB and speeds in original MB per second, except the link. */
export function pathTimes({ size, link, ratio, encode, decode }) {
  const stages = [size / encode, size / ratio / link, size / decode];
  const rates = [encode, link * ratio, decode];
  return { raw: size / link, stages, serial: sum(stages), rates, overlapped: Math.min(...rates), slowest: rates.indexOf(Math.min(...rates)) };
}

/** Start and end of every chunk in every stage when each stage takes one chunk at a time and hands it on. */
export function chunkSchedule(stages, chunks) {
  const free = stages.map(() => 0);
  return Array.from({ length: chunks }, () => {
    let ready = 0;
    return stages.map((time, stage) => {
      const start = Math.max(ready, free[stage]);
      ready = free[stage] = start + time / chunks;
      return { start, end: ready };
    });
  });
}
