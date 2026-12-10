import { clamp, complexGaussian, mulberry32, toRadians, wrapPhase } from './common.js';

export const PHASE_RANGE = 800_000;
export const PHASE_INCIDENCE = 35;

// Positive displacement is toward the radar. Use earlier times conjugate of later.
export const motionPhase = (displacement, wavelength) => -4 * Math.PI * displacement / wavelength;
export const phaseDisplacement = (phase, wavelength) => -phase * wavelength / (4 * Math.PI);

export function heightOfAmbiguity({ wavelength, baseline, range = PHASE_RANGE, incidence = PHASE_INCIDENCE }) {
  if (![wavelength, baseline, range, incidence].every(Number.isFinite)
    || wavelength <= 0 || baseline === 0 || range <= 0 || incidence <= 0 || incidence >= 90) return null;
  return wavelength * range * Math.sin(toRadians(incidence)) / (2 * Math.abs(baseline));
}

export function phaseScene({ wavelength, displacement, baseline, heightError, reference = 'edge', width = 64, height = 48 }) {
  if (!Number.isFinite(wavelength) || wavelength <= 0 || ![displacement, baseline, heightError].every(Number.isFinite)) return null;
  const ambiguity = heightOfAmbiguity({ wavelength, baseline });
  const phasePerMetre = ambiguity === null ? 0 : Math.sign(baseline) * 2 * Math.PI / ambiguity;
  const row = Math.floor(height / 2);
  const referenceCol = reference === 'centre' ? Math.floor(width / 2) : 0;
  const bowl = (x, y) => Math.exp(-((x / 1.55) ** 2 + (y / 1.18) ** 2) / 2);
  const station = (col, r) => ({
    x: (col - Math.floor(width / 2)) / (width / 2) * 5,
    y: (r - row) / (height / 2) * 3.75,
  });
  const at = (col, r) => {
    const { x, y } = station(col, r);
    return {
      x,
      displacement: displacement * bowl(x, y),
      height: heightError * bowl(x - 1.4, y + 0.7),
    };
  };
  const datum = at(referenceCol, row);
  const values = Array.from({ length: width * height }, (_, index) => {
    const point = at(index % width, Math.floor(index / width));
    const relativeDisplacement = point.displacement - datum.displacement;
    const relativeHeight = point.height - datum.height;
    const phase = motionPhase(relativeDisplacement, wavelength) + relativeHeight * phasePerMetre;
    return { x: point.x, displacement: relativeDisplacement, height: relativeHeight, phase, wrapped: wrapPhase(phase) };
  });
  return { ambiguity, values, width, height, row, referenceCol, transect: values.slice(row * width, (row + 1) * width) };
}

/** Magnitude and angle of the mean normalised earlier × conjugate(later) cross product. */
export function estimateCoherence(first, second) {
  let real = 0;
  let imaginary = 0;
  let firstPower = 0;
  let secondPower = 0;
  first.forEach(([a, b], i) => {
    const [c, d] = second[i];
    real += a * c + b * d;
    imaginary += b * c - a * d;
    firstPower += a ** 2 + b ** 2;
    secondPower += c ** 2 + d ** 2;
  });
  const denominator = Math.sqrt(firstPower * secondPower);
  if (denominator === 0) return { coherence: null, phase: null };
  return { coherence: clamp(Math.hypot(real, imaginary) / denominator, 0, 1), phase: Math.atan2(imaginary, real) };
}

export function phaseNoise(coherence, looks) {
  return coherence > 0 && coherence <= 1 && Number.isFinite(looks) && looks > 0
    ? Math.sqrt(1 - coherence ** 2) / (coherence * Math.sqrt(2 * looks)) : null;
}

export function coherenceWindows({ coherence, looks, count = 64, seed = 1515, phase = 0.7 }) {
  if (!(coherence >= 0 && coherence <= 1) || !Number.isFinite(phase)
    || !Number.isInteger(looks) || looks < 1 || !Number.isInteger(count) || count < 1) return null;
  const random = mulberry32(seed);
  const independentScale = Math.sqrt(1 - coherence ** 2);
  const cos = Math.cos(phase);
  const sin = Math.sin(phase);
  const estimates = Array.from({ length: count }, () => {
    const first = [];
    const second = [];
    for (let i = 0; i < looks; i++) {
      const [a, b] = complexGaussian(random);
      const [c, d] = complexGaussian(random);
      const real = coherence * a + independentScale * c;
      const imaginary = coherence * b + independentScale * d;
      first.push([a, b]);
      second.push([real * cos + imaginary * sin, imaginary * cos - real * sin]);
    }
    const estimate = estimateCoherence(first, second);
    return { ...estimate, error: wrapPhase(estimate.phase - phase) };
  });
  const mean = estimates.reduce((total, entry) => total + entry.coherence, 0) / count;
  const real = estimates.reduce((total, entry) => total + Math.cos(entry.error), 0) / count;
  const imaginary = estimates.reduce((total, entry) => total + Math.sin(entry.error), 0) / count;
  const circularLength = clamp(Math.hypot(real, imaginary), 1e-12, 1);
  return { estimates, mean, scatter: Math.sqrt(-2 * Math.log(circularLength)) };
}
