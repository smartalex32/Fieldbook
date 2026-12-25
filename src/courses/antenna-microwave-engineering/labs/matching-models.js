import { C, abs, add, arg, div, mul, polar, sub } from './complex.js';

export const gammaOf = (z, z0 = 50) => div(sub(z, C(z0)), add(z, C(z0)));
export const impedanceOf = (gamma, z0 = 50) => mul(C(z0), div(add(C(1), gamma), sub(C(1), gamma)));
export const vswrOf = gammaMagnitude => (gammaMagnitude >= 1 - 1e-12 ? Infinity : (1 + gammaMagnitude) / (1 - gammaMagnitude));
export const returnLossDb = gammaMagnitude => (gammaMagnitude <= 1e-12 ? Infinity : -20 * Math.log10(gammaMagnitude));
export const mismatchLossDb = gammaMagnitude => -10 * Math.log10(1 - gammaMagnitude ** 2);

/** Input impedance of a lossless line of electrical length theta (radians) terminated in zLoad. */
export function lineInput(zLoad, theta, z0 = 50) {
  const sine = Math.sin(theta);
  const cosine = Math.cos(theta);
  const numerator = add(mul(C(cosine), zLoad), C(0, z0 * sine));
  const denominator = add(C(z0 * cosine), mul(C(0, sine), zLoad));
  return mul(C(z0), div(numerator, denominator));
}

/** Quarter-wave transformer impedance that matches a real load to the line. */
export const quarterWaveImpedance = (loadResistance, z0 = 50) => Math.sqrt(z0 * loadResistance);

/**
 * L-section match from a load R + jX to Z0 using two lossless reactances.
 * 'shunt-first': a shunt element sits across the load, then a series element toward the source. Needs load conductance g <= 1/Z0.
 * 'series-first': a series element sits next to the load, then a shunt element. Needs R <= Z0.
 * The branch sets the sign at the intermediate node. A reactive load can change the signs of the final elements.
 * Returns reactance X (ohms, series) and susceptance B (siemens, shunt), or { feasible: false }.
 */
export function lSection({ resistance, reactance, topology, branch = 'low-pass', z0 = 50 }) {
  const sign = branch === 'low-pass' ? 1 : -1;
  if (resistance <= 0) return { feasible: false };
  if (topology === 'shunt-first') {
    const denominator = resistance ** 2 + reactance ** 2;
    const g = resistance / denominator;
    const b = -reactance / denominator;
    const gap = 1 / z0 - g;
    if (gap < -1e-14) return { feasible: false };
    const target = sign * Math.sqrt(g * Math.max(0, gap));
    const shuntB = target - b;
    const seriesX = target / (g ** 2 + target ** 2);
    return { feasible: true, seriesX, shuntB, q: Math.abs(target) / g, nodeB: target };
  }
  const radicand = resistance * z0 - resistance ** 2;
  if (radicand < 0) return { feasible: false };
  const target = sign * Math.sqrt(radicand);
  const seriesX = target - reactance;
  const shuntB = target / (resistance * z0);
  return { feasible: true, seriesX, shuntB, q: Math.abs(target) / resistance, nodeX: target };
}

/**
 * Why an L-section cannot match a load, as two circles on the Smith chart with centres on its axis. The chart has radius 1.
 * `reach` holds every point the first part can move the load to. `finish` holds the points that one more part can bring to the centre.
 */
export function blockedMatchCircles({ resistance, reactance, topology, z0 = 50 }) {
  if (topology === 'series-first') {
    const r = resistance / z0;
    return { reach: { centre: r / (1 + r), radius: 1 / (1 + r) }, finish: { centre: -0.5, radius: 0.5 } };
  }
  const g = z0 * resistance / (resistance ** 2 + reactance ** 2);
  return { reach: { centre: -g / (1 + g), radius: 1 / (1 + g) }, finish: { centre: 0.5, radius: 0.5 } };
}

/** Input reflection coefficient of the load followed by a series reactance and a shunt susceptance, scaled to frequency ratio. */
export function lSectionGamma({ resistance, reactance, topology, seriesX, shuntB, ratio = 1, z0 = 50 }) {
  // Component reactances scale with frequency: an inductor grows with f, a capacitor shrinks. Sign gives the element type.
  const xs = seriesX >= 0 ? seriesX * ratio : seriesX / ratio;
  const bs = shuntB >= 0 ? shuntB * ratio : shuntB / ratio;
  const load = C(resistance, reactance);
  let z;
  if (topology === 'shunt-first') {
    const y = add(div(C(1), load), C(0, bs));
    z = add(div(C(1), y), C(0, xs));
  } else {
    const zs = add(load, C(0, xs));
    z = div(C(1), add(div(C(1), zs), C(0, bs)));
  }
  return gammaOf(z, z0);
}

const wrapHalf = value => ((value % 0.5) + 0.5) % 0.5;

/** Single open shunt stub. Find both g = 1 intersections on the load's constant-|Gamma| circle. */
export function singleStub({ resistance, reactance, z0 = 50 }) {
  const gamma = gammaOf(C(resistance, reactance), z0);
  const rho = abs(gamma);
  if (rho === 0) return [{ distance: 0, stubLength: 0, susceptance: 0 }];
  const re = -(rho ** 2);
  const im = rho * Math.sqrt(1 - rho ** 2);
  return [im, -im].map(imaginary => {
    const node = C(re, imaginary);
    const distance = wrapHalf((arg(gamma) - arg(node)) / (4 * Math.PI));
    const y = div(sub(C(1), node), add(C(1), node));
    const stubLength = wrapHalf(Math.atan(-y[1]) / (2 * Math.PI));
    return { distance, stubLength, susceptance: y[1] };
  }).sort((p, q) => p.distance - q.distance);
}

/** Input reflection after the stub. Distances are in wavelengths at the design frequency. */
export function stubGamma({ resistance, reactance, distance, stubLength, ratio = 1, z0 = 50 }) {
  const node = rotateToward(gammaOf(C(resistance, reactance), z0), 2 * Math.PI * distance * ratio);
  const yLine = div(sub(C(1), node), add(C(1), node));
  const angle = 2 * Math.PI * stubLength * ratio;
  const cosine = Math.cos(angle);
  // Multiply numerator and denominator by cos(angle) so the quarter-wave short is finite.
  const scaledY = add(mul(C(cosine), yLine), C(0, Math.sin(angle)));
  return div(sub(C(cosine), scaledY), add(C(cosine), scaledY));
}

/** Fractional bandwidth (relative to f0) over which |Gamma| stays at or below the threshold in dB, or null if f0 fails. */
export function fractionalBandwidth(gammaAt, thresholdDb = -10, span = [0.5, 1.5], steps = 400) {
  const limit = 10 ** (thresholdDb / 20);
  if (abs(gammaAt(1)) > limit) return null;
  const [lo, hi] = span;
  const step = (hi - lo) / steps;
  const findEdge = (direction, boundary) => {
    for (let i = 1; ; i++) {
      const point = 1 + direction * Math.min(i * step, Math.abs(boundary - 1));
      if (abs(gammaAt(point)) > limit) return { point: 1 + direction * (i - 1) * step, clipped: false };
      if (point === boundary || Math.abs(point - boundary) < 1e-12) return { point: boundary, clipped: true };
    }
  };
  const low = findEdge(-1, lo);
  const high = findEdge(1, hi);
  return { low: low.point, high: high.point, width: high.point - low.point, clipped: low.clipped || high.clipped };
}

/** Points (gamma real, imag) along the match: the load, then each element stepping from zero to its final value. */
export function matchTrajectory({ resistance, reactance, topology, seriesX, shuntB, z0 = 50, steps = 24 }) {
  const load = C(resistance, reactance);
  const arc = (fn) => Array.from({ length: steps + 1 }, (_, i) => fn(i / steps));
  if (topology === 'shunt-first') {
    const first = arc(f => gammaOf(div(C(1), add(div(C(1), load), C(0, shuntB * f))), z0));
    const mid = div(C(1), add(div(C(1), load), C(0, shuntB)));
    const second = arc(f => gammaOf(add(mid, C(0, seriesX * f)), z0));
    return { first, second, node: first[steps] };
  }
  const first = arc(f => gammaOf(add(load, C(0, seriesX * f)), z0));
  const mid = add(load, C(0, seriesX));
  const second = arc(f => gammaOf(div(C(1), add(div(C(1), mid), C(0, shuntB * f))), z0));
  return { first, second, node: first[steps] };
}

/** Constant-|Gamma| rotation toward the source (toward the generator): phase shifts by -2 theta. */
export const rotateToward = (gamma, thetaRad) => mul(gamma, polar(1, -2 * thetaRad));

export { arg };
