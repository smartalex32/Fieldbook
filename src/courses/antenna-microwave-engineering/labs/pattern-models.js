import { C, abs, add, mul, polar } from './complex.js';

// Angles in this module are in radians unless a name ends in Deg.
// Single thin dipole: theta is measured from the wire axis. Arrays: alpha is measured from broadside.
// All patterns here are azimuthally symmetric about the wire or array axis, so one cut describes the whole sphere.

export const FLOOR_DB = -30;

/** Field pattern of a centre-fed thin dipole with a sinusoidal current, length in wavelengths. */
export function dipoleField(thetaFromAxis, lengthWavelengths) {
  const sine = Math.sin(thetaFromAxis);
  if (Math.abs(sine) < 1e-9) return 0;
  const halfAngle = Math.PI * lengthWavelengths;
  return Math.abs((Math.cos(halfAngle * Math.cos(thetaFromAxis)) - Math.cos(halfAngle)) / sine);
}

/** Dipole field as a function of elevation alpha above the plane perpendicular to the wire. */
export const dipoleFieldAtElevation = (alpha, lengthWavelengths) => dipoleField(Math.PI / 2 - alpha, lengthWavelengths);

function simpson(fn, from, to, intervals = 2000) {
  const h = (to - from) / intervals;
  let sum = fn(from) + fn(to);
  for (let i = 1; i < intervals; i++) sum += fn(from + i * h) * (i % 2 ? 4 : 2);
  return sum * h / 3;
}

/** Directivity from a field pattern that depends only on elevation: D = 2 Pmax / integral(P cos(alpha) d alpha). */
export function directivityFromElevation(fieldAt) {
  const power = alpha => fieldAt(alpha) ** 2;
  let peak = 0;
  for (let i = 0; i <= 3600; i++) peak = Math.max(peak, power(-Math.PI / 2 + Math.PI * i / 3600));
  const total = simpson(alpha => power(alpha) * Math.cos(alpha), -Math.PI / 2, Math.PI / 2);
  return total > 0 ? 2 * peak / total : 0;
}

const degrees = radians => radians * 180 / Math.PI;

/** Locate the main lobe and its landmarks on one visible cut. An array starts the search at its commanded scan angle. */
export function analysePatternCut(fieldAt, { steerDeg, rangeRad = [-Math.PI / 2, Math.PI / 2], samples = 7200 } = {}) {
  const [lo, hi] = rangeRad;
  const step = (hi - lo) / samples;
  const angleAt = i => lo + i * step;
  const values = Array.from({ length: samples + 1 }, (_, i) => fieldAt(angleAt(i)));
  const strongest = Math.max(...values);
  const scanIndex = steerDeg === undefined
    ? values.indexOf(strongest)
    : Math.max(0, Math.min(samples, Math.round((steerDeg * Math.PI / 180 - lo) / step)));
  const walk = (start, direction, continues) => {
    let i = start;
    while (i + direction >= 0 && i + direction <= samples && continues(values[i + direction], values[i])) i += direction;
    return i;
  };
  // Stay in the lobe containing the scan direction, even if another lobe is equally strong or stronger.
  const leftPeak = walk(scanIndex, -1, (next, current) => next > current);
  const rightPeak = walk(scanIndex, 1, (next, current) => next > current);
  const peakIndex = values[leftPeak] >= values[rightPeak] ? leftPeak : rightPeak;
  const peak = values[peakIndex];
  const half = peak ** 2 / 2;
  const cross = direction => {
    for (let i = peakIndex; i + direction >= 0 && i + direction <= samples; i += direction) {
      const next = i + direction;
      if (values[next] ** 2 <= half) {
        const fraction = (values[i] ** 2 - half) / (values[i] ** 2 - values[next] ** 2);
        return degrees(angleAt(i + direction * fraction));
      }
    }
    return null;
  };
  const lowerDeg = peak > 0 ? cross(-1) : null;
  const upperDeg = peak > 0 ? cross(1) : null;
  const leftMinimum = walk(peakIndex, -1, (next, current) => next <= current);
  const rightMinimum = walk(peakIndex, 1, (next, current) => next <= current);
  const nullAngleAt = i => {
    // Refine the sampled minimum before deciding whether it is a null or just a dip.
    let a = angleAt(Math.max(0, i - 1));
    let b = angleAt(Math.min(samples, i + 1));
    for (let pass = 0; pass < 24; pass++) {
      const left = (2 * a + b) / 3;
      const right = (a + 2 * b) / 3;
      if (fieldAt(left) < fieldAt(right)) b = right;
      else a = left;
    }
    const angle = (a + b) / 2;
    const field = fieldAt(angle);
    if (Math.min(field, values[i]) > peak * 1e-6) return null;
    return degrees(field < values[i] ? angle : angleAt(i));
  };
  let secondary = 0;
  values.forEach((value, i) => {
    if (i < leftMinimum || i > rightMinimum) secondary = Math.max(secondary, value);
  });
  return {
    peakAngle: degrees(angleAt(peakIndex)),
    peak,
    strongest,
    lowerDeg,
    upperDeg,
    firstNulls: peak > 0 ? [nullAngleAt(leftMinimum), nullAngleAt(rightMinimum)] : [null, null],
    secondaryDb: secondary > 0 ? 20 * Math.log10(secondary / peak) : -Infinity,
  };
}

export function halfPowerLobe(fieldAt, rangeRad, samples) {
  const { lowerDeg, upperDeg } = analysePatternCut(fieldAt, { rangeRad, samples });
  return lowerDeg === null || upperDeg === null ? null : { lowerDeg, upperDeg };
}

/** Half-power full beamwidth in degrees, or null when either crossing is outside the cut. */
export function halfPowerBeamwidth(fieldAt) {
  const lobe = halfPowerLobe(fieldAt);
  return lobe ? lobe.upperDeg - lobe.lowerDeg : null;
}

/** Every stretch of a cut with at least half the peak power, as [from, to] in degrees. */
export function halfPowerSectors(fieldAt, samples = 3600) {
  const angleAt = i => -90 + 180 * i / samples;
  const values = Array.from({ length: samples + 1 }, (_, i) => fieldAt(angleAt(i) * Math.PI / 180));
  const half = Math.max(...values) * Math.SQRT1_2;
  const found = [];
  let from = null;
  values.forEach((value, i) => {
    if (value >= half && from === null) from = angleAt(i);
    if (from !== null && (value < half || i === samples)) {
      found.push([from, angleAt(value < half ? i - 1 : i)]);
      from = null;
    }
  });
  return found;
}

export const relativePower = (field, peak) => peak > 0 ? (field / peak) ** 2 : 0;

/** Normalised dB value for plots, held at the bottom of the chart. */
export const normalisedDb = (field, peak, floor = FLOOR_DB) => (field > 0 && peak > 0 ? Math.max(floor, 20 * Math.log10(field / peak)) : floor);

const chebyshevT = (order, x) => (Math.abs(x) <= 1 ? Math.cos(order * Math.acos(x))
  : x > 1 ? Math.cosh(order * Math.acosh(x)) : (order % 2 ? -1 : 1) * Math.cosh(order * Math.acosh(-x)));

/** Dolph-Chebyshev weights for equal sidelobes at the requested level (dB below the main beam). */
export function chebyshevWeights(count, sidelobeDb) {
  if (count === 1) return [1];
  const order = count - 1;
  const beta = Math.cosh(Math.acosh(10 ** (Math.abs(sidelobeDb) / 20)) / order);
  const spectrum = Array.from({ length: count }, (_, k) => {
    const value = chebyshevT(order, beta * Math.cos(Math.PI * k / count));
    const phase = count % 2 ? 0 : Math.PI * k / count;
    return polar(value, phase);
  });
  const real = Array.from({ length: count }, (_, n) => spectrum.reduce((sum, [re, im], k) => {
    const angle = -2 * Math.PI * k * n / count;
    return sum + re * Math.cos(angle) - im * Math.sin(angle);
  }, 0));
  const weights = count % 2
    ? [...real.slice(0, (count + 1) / 2).slice(1).reverse(), ...real.slice(0, (count + 1) / 2)]
    : [...real.slice(1, count / 2 + 1).reverse(), ...real.slice(1, count / 2 + 1)];
  const peak = Math.max(...weights);
  return weights.map(weight => weight / peak);
}

export const tapers = {
  uniform: { label: 'Uniform', weights: count => Array(count).fill(1) },
  hamming: { label: 'Raised cosine (0.54 − 0.46 cos)', weights: count => (count === 1 ? [1]
    : Array.from({ length: count }, (_, n) => 0.54 - 0.46 * Math.cos(2 * Math.PI * n / (count - 1)))) },
  chebyshev: { label: 'Dolph–Chebyshev, −30 dB sidelobes', weights: count => chebyshevWeights(count, 30) },
};

/**
 * Array factor magnitude for N elements spaced d wavelengths apart along the array axis.
 * alpha is measured from broadside, steerDeg is the scan angle from broadside, and the progressive phase
 * is chosen so the main beam points at steerDeg: psi = 2 pi d (sin alpha - sin steer).
 */
export function arrayFactor({ alpha, count, spacing, steerDeg = 0, weights }) {
  const w = weights ?? Array(count).fill(1);
  const psi = 2 * Math.PI * spacing * (Math.sin(alpha) - Math.sin(steerDeg * Math.PI / 180));
  const total = w.reduce((sum, weight, n) => add(sum, mul(C(weight), polar(1, n * psi))), C(0, 0));
  return abs(total) / w.reduce((sum, weight) => sum + weight, 0);
}

/** Collinear half-wave dipoles share the elevation plane of the array axis. Spacing cannot go below the dipole length. */
export function arrayFieldAt({ alpha, count, spacing, steerDeg, taper = 'uniform', element = 'isotropic', weights = tapers[taper].weights(count) }) {
  const effectiveSpacing = element === 'dipole' ? Math.max(spacing, 0.5) : spacing;
  const factor = arrayFactor({ alpha, count, spacing: effectiveSpacing, steerDeg, weights });
  return element === 'dipole' ? factor * dipoleFieldAtElevation(alpha, 0.5) : factor;
}

/** Angles (degrees from broadside) of fully developed grating lobes in visible space, other than the scanned beam. */
export function gratingLobes({ spacing, steerDeg }) {
  const sinSteer = Math.sin(steerDeg * Math.PI / 180);
  const found = [];
  for (let order = -4; order <= 4; order++) {
    if (order === 0) continue;
    const s = sinSteer + order / spacing;
    if (Math.abs(s) <= 1 + 1e-12) found.push(Math.asin(Math.min(1, Math.max(-1, s))) * 180 / Math.PI);
  }
  return found.sort((a, b) => a - b);
}

/**
 * What else the total pattern holds beside the aimed beam, judged after the element pattern is multiplied in.
 * `copies` are the angles from gratingLobes and `beam` comes from analysePatternCut.
 */
export function secondBeamStatus({ fieldAt, copies, beam }) {
  const toBeam = field => field > 0 ? 20 * Math.log10(field / beam.peak) : -Infinity;
  // The element pattern can move a copy a little, so read its level at the top of its own lobe.
  const visible = copies.filter(at => toBeam(fieldAt(at * Math.PI / 180)) > -20)
    .map(at => analysePatternCut(fieldAt, { steerDeg: at, samples: 1800 }))
    .filter(({ peakAngle }) => Math.abs(peakAngle - beam.peakAngle) > 1).map(({ peak }) => toBeam(peak));
  const copyDb = visible.length ? Math.max(...visible) : null;
  if (copyDb > 0.05) return { kind: 'stronger-copy', copyDb };
  if (beam.secondaryDb > 0.05) return { kind: 'stronger-lobe', copyDb };
  if (copyDb !== null) return { kind: copyDb > -0.05 ? 'full-copy' : 'weaker-copy', copyDb };
  if (beam.secondaryDb > -3) return { kind: 'strong-lobe', copyDb };
  return { kind: copies.length ? 'hidden-copy' : 'one-beam', copyDb };
}

/** Largest spacing in wavelengths that keeps all grating lobes out of visible space at the scan angle. */
export const maxGratingFreeSpacing = steerDeg => 1 / (1 + Math.abs(Math.sin(steerDeg * Math.PI / 180)));

/** Sample field magnitude on a full polar cut, with angles in degrees counter-clockwise from broadside. */
export function polarCut(fieldAt, steps = 721) {
  const raw = Array.from({ length: steps }, (_, i) => {
    const alpha = 2 * Math.PI * i / (steps - 1);
    // sin(alpha) is the same on both sides of the array normal, so fold the full circle onto [-90, 90] degrees.
    const folded = Math.asin(Math.max(-1, Math.min(1, Math.sin(alpha))));
    const value = fieldAt(folded);
    return [alpha * 180 / Math.PI, value];
  });
  return raw;
}
