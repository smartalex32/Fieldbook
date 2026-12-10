import { mulberry32, normal } from './ranging-models.js';

/** LAS signed 32-bit storage with an offset at the lower bound, scale and extent in metres. */
export function quantisation(scaleM, extentM) {
  const count = Math.round(extentM / scaleM);
  return { count, maxError: scaleM / 2, span: (2 ** 31 - 1) * scaleM, fits: count <= 2 ** 31 - 1 };
}

/** Perspective teaching model, spacing starts at 4 m, view vertical field of view in degrees. */
export function detailAt({ level, distanceM, heightPx, fieldDeg }) {
  const spacing = 4 / 2 ** level;
  const pixels = spacing * heightPx / (2 * distanceM * Math.tan(fieldDeg * Math.PI / 360));
  return { spacing, pixels };
}

export const changeThreshold = (sigma1M, sigma2M, factor = 1.96) => factor * Math.hypot(sigma1M, sigma2M);

/** One lane transect of 40 one-square-metre cells with deterministic independent epoch noise. */
export function laneChange({ sigma1M, sigma2M, factor, depthM, seed = 78 }) {
  const random = mulberry32(seed);
  const threshold = changeThreshold(sigma1M, sigma2M, factor);
  const cells = Array.from({ length: 40 }, (_, i) => {
    const x = i + 0.5;
    const truth = x >= 12 && x <= 28 ? -depthM * Math.sin(Math.PI * (x - 12) / 16) : 0;
    const observed = truth + sigma2M * normal(random) - sigma1M * normal(random);
    return { x, truth, observed, detected: Math.abs(observed) > threshold };
  });
  const detected = cells.filter(cell => cell.detected);
  return {
    threshold, cells, detected: detected.length,
    volume: detected.reduce((sum, cell) => sum + cell.observed, 0),
    falseFlags: detected.filter(cell => cell.truth === 0).length,
  };
}
