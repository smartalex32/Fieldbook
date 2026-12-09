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

/** Half-power full beamwidth in degrees around the strongest direction found on a scan of the visible range. */
export function halfPowerLobe(fieldAt, rangeRad = [-Math.PI / 2, Math.PI / 2], samples = 7200) {
  const [lo, hi] = rangeRad;
  const angles = Array.from({ length: samples + 1 }, (_, i) => lo + (hi - lo) * i / samples);
  const values = angles.map(angle => fieldAt(angle) ** 2);
  const peakIndex = values.indexOf(Math.max(...values));
  const half = values[peakIndex] / 2;
  if (half === 0) return null;
  const cross = direction => {
    for (let i = peakIndex; i > 0 && i < samples; i += direction) {
      const next = i + direction;
      if (next < 0 || next > samples) return null;
      if (values[next] <= half) {
        const fraction = (values[i] - half) / (values[i] - values[next]);
        return angles[i] + fraction * (angles[next] - angles[i]);
      }
    }
    return null;
  };
  const left = cross(-1);
  const right = cross(1);
  if (left === null || right === null) return null;
  return { lowerDeg: left * 180 / Math.PI, upperDeg: right * 180 / Math.PI };
}

/** Half-power full beamwidth in degrees, or null when either crossing is outside the cut. */
export function halfPowerBeamwidth(fieldAt) {
  const lobe = halfPowerLobe(fieldAt);
  return lobe ? lobe.upperDeg - lobe.lowerDeg : null;
}

export const relativePower = (field, peak) => peak > 0 ? (field / peak) ** 2 : 0;

/** Normalised dB value for plots. Floors at FLOOR_DB. */
export const normalisedDb = (field, peak) => (field > 0 && peak > 0 ? Math.max(FLOOR_DB, 20 * Math.log10(field / peak)) : FLOOR_DB);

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
export function arrayFieldAt({ alpha, count, spacing, steerDeg, taper = 'uniform', element = 'isotropic' }) {
  const effectiveSpacing = element === 'dipole' ? Math.max(spacing, 0.5) : spacing;
  const factor = arrayFactor({ alpha, count, spacing: effectiveSpacing, steerDeg, weights: tapers[taper].weights(count) });
  return element === 'dipole' ? factor * dipoleFieldAtElevation(alpha, 0.5) : factor;
}

/** Peak sidelobe level in dB relative to the main beam, scanning outside the first nulls of the main lobe. */
export function peakSidelobeDb(fieldAt, samples = 7200) {
  const alphas = Array.from({ length: samples + 1 }, (_, i) => -Math.PI / 2 + Math.PI * i / samples);
  const values = alphas.map(alpha => fieldAt(alpha));
  const peakIndex = values.indexOf(Math.max(...values));
  const peak = values[peakIndex];
  const walk = step => {
    let i = peakIndex;
    while (i + step >= 0 && i + step <= samples && values[i + step] <= values[i]) i += step;
    return i;
  };
  const leftNull = walk(-1);
  const rightNull = walk(1);
  let side = 0;
  values.forEach((value, i) => { if (i < leftNull || i > rightNull) side = Math.max(side, value); });
  return side > 0 ? 20 * Math.log10(side / peak) : -Infinity;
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
