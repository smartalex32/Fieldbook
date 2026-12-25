import { clamp, complexGaussian, gaussian, mulberry32, toRadians, wrapPhase } from './common.js';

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

/** One window of paired complex samples with the stated agreement and phase difference. */
function pairedWindow({ random, coherence, looks, phase }) {
  const independentScale = Math.sqrt(1 - coherence ** 2);
  const [cos, sin] = [Math.cos(phase), Math.sin(phase)];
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
  return { first, second };
}

/**
 * The products behind one of the windows of coherenceWindows, as [length, radians] arrows.
 * They are scaled so that their sum has the length of the estimated coherence. Angle 0 is the true phase.
 */
export function windowArrows({ coherence, looks, index = 0, seed = 1515, phase = 0.7 }) {
  const random = mulberry32(seed);
  for (let k = 0; k < index; k++) pairedWindow({ random, coherence, looks, phase });
  const { first, second } = pairedWindow({ random, coherence, looks, phase });
  const power = list => list.reduce((sum, [a, b]) => sum + a * a + b * b, 0);
  const scale = Math.sqrt(power(first) * power(second));
  return first.map(([a, b], i) => { const [c, d] = second[i]; return [Math.hypot(a * c + b * d, b * c - a * d) / scale, Math.atan2(b * c - a * d, a * c + b * d) - phase]; });
}

export function coherenceWindows({ coherence, looks, count = 64, seed = 1515, phase = 0.7 }) {
  if (!(coherence >= 0 && coherence <= 1) || !Number.isFinite(phase)
    || !Number.isInteger(looks) || looks < 1 || !Number.isInteger(count) || count < 1) return null;
  const random = mulberry32(seed);
  const estimates = Array.from({ length: count }, () => {
    const { first, second } = pairedWindow({ random, coherence, looks, phase });
    const estimate = estimateCoherence(first, second);
    return { ...estimate, error: wrapPhase(estimate.phase - phase) };
  });
  const mean = estimates.reduce((total, entry) => total + entry.coherence, 0) / count;
  const real = estimates.reduce((total, entry) => total + Math.cos(entry.error), 0) / count;
  const imaginary = estimates.reduce((total, entry) => total + Math.sin(entry.error), 0) / count;
  const circularLength = clamp(Math.hypot(real, imaginary), 1e-12, 1);
  return { estimates, mean, scatter: Math.sqrt(-2 * Math.log(circularLength)) };
}

/**
 * Phase along a 10 km line from motion, weather and an orbit error, averaged over several pairs with the same motion.
 * Weather is a smooth random pattern that differs from pair to pair. The ramp is the same in every pair.
 * Phases are in radians at `wavelength`. `motionMm` is the line-of-sight displacement at the centre.
 */
export function stackedLine({ pairs, motionMm, weather, ramp, wavelength, seed = 191, count = 81 }) {
  const random = mulberry32(seed);
  const patterns = Array.from({ length: pairs }, () => Array.from({ length: 4 }, (_, k) => [gaussian(random) / Math.sqrt(4), (k + 1) * 0.5, 2 * Math.PI * random()]));
  const line = Array.from({ length: count }, (_, i) => {
    const x = -5 + 10 * i / (count - 1);
    const truth = motionPhase(motionMm / 1000, wavelength) * Math.exp(-((x / 1.4) ** 2) / 2);
    const air = patterns.map(waves => weather * Math.SQRT2 * waves.reduce((sum, [size, cycles, start]) => sum + size * Math.sin(2 * Math.PI * cycles * (x + 5) / 10 + start), 0));
    const tilt = ramp * x / 5;
    const mean = air.reduce((sum, value) => sum + value, 0) / pairs;
    return { x, truth, single: truth + air[0] + tilt, stacked: truth + mean + tilt };
  });
  const rms = key => Math.sqrt(line.reduce((sum, point) => sum + (point[key] - point.truth) ** 2, 0) / count);
  return { line, singleError: rms('single'), stackedError: rms('stacked') };
}

/** Names the larger error left in the average of `stackedLine`. An even ramp from end to end has a typical size of its edge value over √3. */
export function stackVerdict({ motionMm, wavelength, ramp, ...rest }) {
  const mm = wavelength * 1000 / (4 * Math.PI);
  const setup = { motionMm, wavelength, ...rest };
  const error = stackedLine({ ...setup, ramp }).stackedError * mm;
  const airError = stackedLine({ ...setup, ramp: 0 }).stackedError * mm;
  if (error < 0.5) return 'close to the true motion';
  if (motionMm === 0) return 'no motion, only errors';
  if (ramp / Math.sqrt(3) * mm > airError) return 'a slope remains';
  return error > Math.abs(motionMm) / 3 ? 'weather hides the motion' : 'the motion shows through';
}
