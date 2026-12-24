export function grid(width, height, valueAt) {
  return Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, col) => valueAt(col, row)));
}

function mapGrid(image, operation) {
  return grid(image[0].length, image.length, operation);
}

function sample(image, col, row, border) {
  if (border === 'replicate') {
    const y = Math.max(0, Math.min(image.length - 1, row));
    const x = Math.max(0, Math.min(image[0].length - 1, col));
    return image[y][x];
  }
  return image[row]?.[col] ?? 0;
}

const byte = value => Math.max(0, Math.min(255, Math.round(value)));

export function histogram(values, bins = 16) {
  const counts = Array(bins).fill(0);
  for (const value of values) counts[Math.floor(value * bins / 256)]++;
  return counts;
}

export function displayStretch(values, gain, blackPoint) {
  const scaled = values.map(value => gain * (value - blackPoint));
  return {
    output: scaled.map(byte),
    clippedLow: scaled.filter(value => value < 0).length,
    clippedHigh: scaled.filter(value => value > 255).length,
  };
}

// Mulberry32 provides an exact, reproducible sequence across browser sessions.
export function uniformRandom(seed) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let word = Math.imul(state ^ (state >>> 15), state | 1);
    word ^= word + Math.imul(word ^ (word >>> 7), word | 61);
    return ((word ^ (word >>> 14)) >>> 0) / 4294967296;
  };
}

export function corruptedPatch(kind, strength, seed = 142) {
  const random = uniformRandom(seed);
  const reference = 128;
  const image = grid(16, 12, () => {
    if (kind === 'impulse') {
      const selected = random() < strength / 100;
      const high = random() < 0.5;
      return selected ? (high ? 255 : 0) : reference;
    }
    const u = Math.max(Number.EPSILON, random());
    const v = random();
    const gaussian = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return byte(reference + strength * gaussian);
  });
  const values = image.flat().sort((a, b) => a - b);
  const half = values.length / 2;
  return {
    image,
    mean: values.reduce((sum, value) => sum + value, 0) / values.length,
    median: (values[half - 1] + values[half]) / 2,
    rmse: Math.sqrt(values.reduce((sum, value) => sum + (value - reference) ** 2, 0) / values.length),
    changed: values.filter(value => value !== reference).length,
  };
}

// Kernels have odd dimensions and a centred anchor. Signed results retain input precision.
export function applyKernel(image, kernel, { convolution = false, border = 'replicate' } = {}) {
  const centreY = Math.floor(kernel.length / 2);
  const centreX = Math.floor(kernel[0].length / 2);
  const direction = convolution ? -1 : 1;
  return mapGrid(image, (col, row) => {
    let total = 0;
    for (const [kRow, weights] of kernel.entries()) {
      for (const [kCol, weight] of weights.entries()) {
        total += weight * sample(image, col + direction * (kCol - centreX), row + direction * (kRow - centreY), border);
      }
    }
    return total;
  });
}

export function median3(image, border = 'replicate') {
  return mapGrid(image, (col, row) => {
    const neighbours = grid(3, 3, (dx, dy) => sample(image, col + dx - 1, row + dy - 1, border)).flat();
    return neighbours.sort((a, b) => a - b)[4];
  });
}

const difference = [[-1, 0, 1]];
const gaussian = [[1, 2, 1], [2, 4, 2], [1, 2, 1]].map(row => row.map(value => value / 16));
export const kernelFixture = grid(12, 9, (col, row) => {
  if (col === 3 && row === 4) return 255;
  return col < 6 ? 40 : 160;
});

export function filterImage(image, kind, options) {
  if (kind === 'median') return median3(image, options.border);
  if (kind === 'difference') return applyKernel(image, difference, options);
  const blurred = applyKernel(image, gaussian, options);
  if (kind === 'sharpen') return mapGrid(image, (col, row) => 2 * image[row][col] - blurred[row][col]);
  return blurred;
}

const sobelX = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
const sobelY = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]];
export const sobelResponses = image => ({ gx: applyKernel(image, sobelX), gy: applyKernel(image, sobelY) });
export function sobelMagnitude(image) {
  const { gx, gy } = sobelResponses(image);
  return mapGrid(image, (col, row) => Math.hypot(gx[row][col], gy[row][col]));
}

export function thresholdImage(image, cutoff, method = 'global', offset = 0) {
  const local = method === 'adaptive'
    ? applyKernel(image, Array.from({ length: 5 }, () => Array(5).fill(1))).map(row => row.map(sum => sum / 25))
    : null;
  return mapGrid(image, (col, row) => Number(image[row][col] > (local ? local[row][col] + offset : cutoff)));
}

function morphologyPass(mask, operation) {
  return mapGrid(mask, (col, row) => {
    const neighbours = grid(3, 3, (dx, dy) => sample(mask, col + dx - 1, row + dy - 1, 'zero')).flat();
    return operation(...neighbours);
  });
}

export function morphology(mask, operation) {
  if (operation === 'erosion') return morphologyPass(mask, Math.min);
  if (operation === 'dilation') return morphologyPass(mask, Math.max);
  if (operation === 'opening') return morphologyPass(morphologyPass(mask, Math.min), Math.max);
  if (operation === 'closing') return morphologyPass(morphologyPass(mask, Math.max), Math.min);
  return mask;
}

export function componentAreas(mask, connectivity) {
  const height = mask.length;
  const width = mask[0].length;
  const seen = new Set();
  const offsets = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  if (connectivity === 8) offsets.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
  const sizes = [];

  function enqueue(col, row, queue) {
    if (!mask[row]?.[col]) return;
    const id = row * width + col;
    if (seen.has(id)) return;
    seen.add(id);
    queue.push([col, row]);
  }

  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const queue = [];
      enqueue(col, row, queue);
      for (let i = 0; i < queue.length; i++) {
        const [x, y] = queue[i];
        for (const [dx, dy] of offsets) enqueue(x + dx, y + dy, queue);
      }
      if (queue.length) sizes.push(queue.length);
    }
  }
  return sizes;
}

export function maskOverlap(prediction, truth) {
  let intersection = 0;
  let union = 0;
  let falsePositive = 0;
  let falseNegative = 0;
  for (const [row, values] of truth.entries()) {
    for (const [col, actual] of values.entries()) {
      const predicted = prediction[row][col];
      if (actual || predicted) union++;
      if (actual && predicted) intersection++;
      if (!actual && predicted) falsePositive++;
      if (actual && !predicted) falseNegative++;
    }
  }
  return { intersection, union, falsePositive, falseNegative, iou: union ? intersection / union : null };
}

export const morphologyFixture = grid(15, 10, (col, row) => Number(
  (row >= 2 && row <= 6 && col >= 2 && col <= 7 && !(row === 4 && col === 4))
  || (col === 8 && row === 7) || (col === 11 && row === 3)
));
export const edgeFixture = grid(15, 10, col => col < 7 ? 40 : 170);
export const segmentationTruth = grid(18, 12, (col, row) => Number(
  row >= 3 && row <= 7 && ((col >= 2 && col <= 4) || (col >= 12 && col <= 14))
));
export const segmentationImage = segmentationTruth.map(row =>
  row.map((value, col) => 33 + 7 * col + 42 * value));
