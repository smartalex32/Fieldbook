import { complexGaussian, dbToPower, mulberry32 } from './common.js';

/**
 * Intensity of one resolution cell built from many equal-strength scatterers with random phases,
 * normalised so the expected intensity is 1. With many scatterers this is fully developed speckle.
 */
export function cellIntensity(random, scatterers) {
  if (!Number.isInteger(scatterers) || scatterers < 1) return null;
  let re = 0;
  let im = 0;
  for (let k = 0; k < scatterers; k++) {
    const phase = 2 * Math.PI * random();
    re += Math.cos(phase);
    im += Math.sin(phase);
  }
  return (re * re + im * im) / scatterers;
}

/** Average of L independent single-look intensities (an L-look intensity with unit mean). */
export function multilookIntensity(random, looks, scatterers) {
  if (!Number.isInteger(looks) || looks < 1 || !Number.isInteger(scatterers) || scatterers < 1) return null;
  let sum = 0;
  for (let l = 0; l < looks; l++) sum += cellIntensity(random, scatterers);
  return sum / looks;
}

/** Sample mean, standard deviation, coefficient of variation and equivalent number of looks (ENL). */
export function speckleStatistics(values) {
  const n = values.length;
  if (!n) return { mean: null, std: null, cv: null, enl: null };
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, n - 1);
  const std = Math.sqrt(variance);
  return { mean, std, cv: mean > 0 ? std / mean : null, enl: variance > 0 ? mean * mean / variance : null };
}

/** Theoretical coefficient of variation of an L-look intensity in fully developed speckle: 1/√L. */
export const theoreticalContrast = looks => Number.isInteger(looks) && looks >= 1 ? 1 / Math.sqrt(looks) : null;

function logGamma(z) {
  // Lanczos approximation, adequate for the small positive integers used for looks.
  const g = 7;
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  const x = z - 1;
  let a = c[0];
  const t = x + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Probability density of a unit-mean L-look intensity (gamma distribution with shape L). */
export function multilookDensity(intensity, looks) {
  if (!Number.isInteger(looks) || looks < 1 || !Number.isFinite(intensity)) return null;
  if (intensity < 0) return 0;
  if (intensity === 0) return looks === 1 ? 1 : 0;
  return Math.exp(looks * Math.log(looks) + (looks - 1) * Math.log(intensity) - looks * intensity - logGamma(looks));
}

/** Synthetic three-class scene in σ⁰ dB: open water on the left, a field in the centre and a town on the right. */
export const SCENE_CLASSES = [
  { id: 'water', label: 'Open water', sigmaDb: -20 },
  { id: 'field', label: 'Field', sigmaDb: -10 },
  { id: 'town', label: 'Town', sigmaDb: 0 },
];

export function sceneClass(col, width) {
  if (col < width / 3) return SCENE_CLASSES[0];
  if (col < 2 * width / 3) return SCENE_CLASSES[1];
  return SCENE_CLASSES[2];
}

function boxcar(grid, width, height) {
  return grid.map((_, index) => {
    const row = Math.floor(index / width);
    const col = index % width;
    let sum = 0;
    let count = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const r = row + dr;
        const c = col + dc;
        if (r >= 0 && r < height && c >= 0 && c < width) {
          sum += grid[r * width + c];
          count += 1;
        }
      }
    }
    return sum / count;
  });
}

/**
 * Speckled scene of width × height linear σ⁰ values with a fixed seed.
 * Use exponential looks for fully developed speckle. Finite-scatterer sums are a separate sample.
 * filter: 'none' or 'boxcar' (3 × 3 moving average applied after multilooking).
 */
export function speckleScene({ looks = 1, filter = 'none', width = 60, height = 40, seed = 1515 }) {
  const grid = Array.from({ length: width * height }, (_, index) => {
    const col = index % width;
    const random = mulberry32(seed + index);
    let total = 0;
    for (let look = 0; look < looks; look++) total -= Math.log(Math.max(random(), 1e-12));
    return dbToPower(sceneClass(col, width).sigmaDb) * total / looks;
  });
  const values = filter === 'boxcar' ? boxcar(grid, width, height) : grid;
  const byClass = SCENE_CLASSES.map(cls => {
    // Use interior columns so the 3 × 3 filter never mixes classes in the statistics.
    const members = values.filter((_, index) => {
      const col = index % width;
      const row = Math.floor(index / width);
      const inside = col > 0 && col < width - 1 && row > 0 && row < height - 1
        && sceneClass(col, width) === cls && sceneClass(col - 1, width) === cls && sceneClass(col + 1, width) === cls;
      return inside;
    });
    return { ...cls, ...speckleStatistics(members) };
  });
  return { width, height, values, byClass };
}

/** Single complex sample with unit mean intensity, exported for the reading figure and tests. */
export const speckleSample = seed => complexGaussian(mulberry32(seed));
