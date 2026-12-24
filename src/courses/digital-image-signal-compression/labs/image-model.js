import { cosineForward, cosineInverse, haarForward, haarInverse } from './representations.js';

export const imageSize = 32;
const blockSize = 8;
export const quantisationSteps = [2, 4, 8, 12, 20, 28, 36, 48, 64];
export const imageNames = ['Smooth gradient', 'Edge across blocks', 'Fine detail', 'Faint point source'];
export const pointSourceRegion = { column: 15, row: 16, radius: 3 };

// Treat computed values within 1e-10 of a half level as exact ties in this bounded model.
const roundLevel = value => Math.floor(value + 0.5 + 1e-10);
const clampPixel = value => Math.min(255, Math.max(0, roundLevel(value)));
const fixedIndex = (v, step) => Math.sign(v) * roundLevel(Math.abs(v) / step);
const sourceDistanceSquared = (x, y) => (x - pointSourceRegion.column) ** 2 + (y - pointSourceRegion.row) ** 2;
const sourceBackground = x => 40 + x / 8;

export function makeImage(name) {
  return Array.from({ length: imageSize ** 2 }, (_, index) => {
    const x = index % imageSize;
    const y = Math.floor(index / imageSize);
    switch (name) {
      case 'Edge across blocks': return x >= 11 + y / 4 ? 210 : 40;
      case 'Gentle slope': return clampPixel(60 + 1.5 * x + 1.5 * y);
      case 'Fine detail': return clampPixel(52 + 3 * x + 2 * y + (x % 4 < 2 ? 28 : -28) * (y % 4 < 2 ? 1 : -1));
      case 'Faint point source': return clampPixel(sourceBackground(x) + 18 * Math.exp(-sourceDistanceSquared(x, y) / 3));
      default: return clampPixel(22 + 4 * x + 3 * y);
    }
  });
}

export function pointSourceAperture(pixels) {
  return pixels.reduce((sum, value, index) => {
    const x = index % imageSize;
    const y = Math.floor(index / imageSize);
    // The radius of three pixels and rounded background are fixed by this synthetic experiment.
    return sourceDistanceSquared(x, y) <= pointSourceRegion.radius ** 2 ? sum + value - clampPixel(sourceBackground(x)) : sum;
  }, 0);
}

/** Positions of an 8 by 8 block in scan order, from the constant term to the finest pattern. */
export const zigzag = Array.from({ length: blockSize ** 2 }, (_, i) => i).sort((a, b) => {
  const rowA = Math.floor(a / blockSize);
  const rowB = Math.floor(b / blockSize);
  const diagonalA = rowA + a % blockSize;
  const diagonalB = rowB + b % blockSize;
  return diagonalA - diagonalB || (diagonalA % 2 ? rowA - rowB : rowB - rowA);
});

/** Applies a one-dimensional transform to the rows and then to the columns of an 8 by 8 block. */
export function transformBlock(samples, oneDimensionalTransform) {
  const rows = Array.from({ length: blockSize }, (_, row) =>
    oneDimensionalTransform(samples.slice(row * blockSize, (row + 1) * blockSize)),
  );
  const columns = rows[0].map((_, col) => oneDimensionalTransform(rows.map(row => row[col])));
  return rows.flatMap((_, row) => columns.map(col => col[row]));
}

function appendInteger(bytes, value) {
  while (value >= 128) {
    bytes.push(value % 128 + 128);
    value = Math.floor(value / 128);
  }
  bytes.push(value);
}

function encodeIndices(indices, step, mode) {
  const bytes = [imageSize, imageSize, mode === 'Haar blocks' ? 2 : 1, step];
  for (let i = 0; i < indices.length;) {
    const index = indices[i++];
    if (index === 0) {
      let run = 1;
      while (run < 255 && indices[i] === 0) {
        i++;
        run++;
      }
      bytes.push(0, run);
    } else appendInteger(bytes, index < 0 ? -2 * index - 1 : 2 * index);
  }
  return Uint8Array.from(bytes);
}

export function decodeImage(bytes) {
  const [width, height, mode, step] = bytes;
  if (width !== imageSize || height !== imageSize || ![1, 2].includes(mode) || !step) {
    throw new Error('Invalid image header');
  }
  const size = width * height;
  const indices = [];
  for (let offset = 4; offset < bytes.length && indices.length < size;) {
    let value = bytes[offset++];
    if (value === 0) {
      const run = bytes[offset++];
      if (!run || indices.length + run > size) throw new Error('Invalid zero run');
      indices.push(...Array(run).fill(0));
    } else {
      let part = value;
      let factor = 1;
      value %= 128;
      while (part >= 128) {
        part = bytes[offset++];
        factor *= 128;
        if (part === undefined || factor > 16384) throw new Error('Invalid coefficient');
        value += (part % 128) * factor;
      }
      indices.push(value % 2 ? -(value + 1) / 2 : value / 2);
    }
    if (indices.length === size && offset !== bytes.length) throw new Error('Trailing image data');
  }
  if (indices.length !== size) throw new Error('Incomplete image data');
  const restored = new Array(size);
  const inverse = mode === 2 ? haarInverse : cosineInverse;
  forEachBlock((positions, block) => {
    const coefficients = new Array(blockSize ** 2);
    zigzag.forEach((position, i) => { coefficients[position] = indices[block * blockSize ** 2 + i] * step; });
    transformBlock(coefficients, inverse).forEach((value, index) => {
      restored[positions[index]] = clampPixel(value + 128);
    });
  });
  return restored;
}

function forEachBlock(visit) {
  let block = 0;
  for (let y = 0; y < imageSize; y += blockSize) {
    for (let x = 0; x < imageSize; x += blockSize) {
      const positions = Array.from({ length: blockSize ** 2 }, (_, i) =>
        (y + Math.floor(i / blockSize)) * imageSize + x + i % blockSize,
      );
      visit(positions, block++);
    }
  }
}

export function compressImage(original, step, mode = 'Cosine blocks') {
  const indices = [];
  const forward = mode === 'Haar blocks' ? haarForward : cosineForward;
  forEachBlock(positions => {
    const coefficients = transformBlock(positions.map(i => original[i] - 128), forward);
    indices.push(...zigzag.map(position => fixedIndex(coefficients[position], step)));
  });
  const bytes = encodeIndices(indices, step, mode);
  const pixels = decodeImage(bytes);
  const errors = pixels.map((value, i) => value - original[i]);
  const mse = errors.reduce((total, error) => total + error ** 2, 0) / errors.length;
  return {
    bytes, pixels, errors, mse,
    bpp: bytes.length * 8 / original.length,
    psnr: mse === 0 ? null : 10 * Math.log10(255 ** 2 / mse),
    maxError: Math.max(...errors.map(Math.abs)),
    nonzero: indices.filter(value => value !== 0).length,
  };
}
