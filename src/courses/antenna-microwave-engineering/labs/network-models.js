import { C, abs, add, arg, div, mul, polar, scale } from './complex.js';

// Two-port networks as ABCD matrices of complex entries, converted to S-parameters for real port impedances (power waves).

const identity = [[C(1), C(0)], [C(0), C(1)]];
const matrixProduct = (p, q) => [
  [add(mul(p[0][0], q[0][0]), mul(p[0][1], q[1][0])), add(mul(p[0][0], q[0][1]), mul(p[0][1], q[1][1]))],
  [add(mul(p[1][0], q[0][0]), mul(p[1][1], q[1][0])), add(mul(p[1][0], q[0][1]), mul(p[1][1], q[1][1]))],
];
export const cascade = (...sections) => sections.reduce(matrixProduct, identity);

export const seriesImpedance = z => [[C(1), z], [C(0), C(1)]];
export const shuntAdmittance = y => [[C(1), C(0)], [y, C(1)]];
/** Lossless line of characteristic impedance zc and electrical length theta (radians). */
export const lineSection = (zc, theta) => [
  [C(Math.cos(theta)), C(0, zc * Math.sin(theta))],
  [C(0, Math.sin(theta) / zc), C(Math.cos(theta))],
];

/** S-parameters from an ABCD matrix with port impedances z1 and z2 (real, positive). */
export function sParameters(abcd, z1 = 50, z2 = z1) {
  const [[a, b], [c, d]] = abcd;
  const denominator = add(add(scale(a, z2), b), add(scale(c, z1 * z2), scale(d, z1)));
  const determinant = add(mul(a, d), scale(mul(b, c), -1));
  const root = Math.sqrt(z1 * z2);
  return {
    s11: div(add(add(scale(a, z2), b), scale(add(scale(c, z1 * z2), scale(d, z1)), -1)), denominator),
    s21: div(C(2 * root), denominator),
    s12: div(scale(determinant, 2 * root), denominator),
    s22: div(add(add(scale(a, -z2), b), add(scale(c, -z1 * z2), scale(d, z1))), denominator),
  };
}

export const magnitudeDb = (z, floor = -80) => {
  const m = abs(z);
  return m > 0 ? Math.max(floor, 20 * Math.log10(m)) : floor;
};

/** Move the port-1 reference plane outward by electrical length theta: S11 gains exp(-j2 theta), S21 gains exp(-j theta). */
export function shiftReference({ s11, s21, s12, s22 }, theta) {
  return { s11: mul(s11, polar(1, -2 * theta)), s21: mul(s21, polar(1, -theta)), s12: mul(s12, polar(1, -theta)), s22 };
}

// Low-pass prototype element values g1..gN for equal terminations (g0 = g(N+1) = 1).
export function butterworthPrototype(order) {
  return Array.from({ length: order }, (_, i) => 2 * Math.sin((2 * (i + 1) - 1) * Math.PI / (2 * order)));
}

export function chebyshevPrototype(order, rippleDb) {
  const beta = Math.log(1 / Math.tanh(rippleDb / (40 / Math.LN10)));
  const gamma = Math.sinh(beta / (2 * order));
  const a = k => Math.sin((2 * k - 1) * Math.PI / (2 * order));
  const b = k => gamma ** 2 + Math.sin(k * Math.PI / order) ** 2;
  const g = [2 * a(1) / gamma];
  for (let k = 2; k <= order; k++) g.push(4 * a(k - 1) * a(k) / (b(k - 1) * g[k - 2]));
  return g;
}

/** Ladder ABCD at frequency ratio f/fc. Odd elements are shunt capacitors, even elements series inductors. */
export function ladderAbcd(prototype, ratio, z0 = 50) {
  const sections = prototype.map((g, index) => (index % 2 === 0
    ? shuntAdmittance(C(0, g * ratio / z0))
    : seriesImpedance(C(0, g * ratio * z0))));
  return cascade(...sections);
}

export const networks = {
  quarter: { label: 'Quarter-wave transformer' },
  butterworth: { label: 'Butterworth low-pass filter' },
  chebyshev: { label: 'Chebyshev low-pass filter, 0.5 dB ripple' },
  pad: { label: 'Resistive 6 dB attenuator pad' },
};

export const CHEBYSHEV_RIPPLE_DB = 0.5;

/** Resistive T-pad for attenuation in dB between equal port impedances. */
export function padAbcd(attenuationDb, z0 = 50) {
  const k = 10 ** (attenuationDb / 20);
  const series = z0 * (k - 1) / (k + 1);
  const shunt = 2 * z0 * k / (k * k - 1);
  return cascade(seriesImpedance(C(series)), shuntAdmittance(C(1 / shunt)), seriesImpedance(C(series)));
}

/**
 * S-parameters of a named network at frequency ratio f/f0. `parameter` is the load impedance in ohms for the
 * quarter-wave transformer, the order for filters and the attenuation in dB for the pad.
 * The transformer is quarter-wave long at f0 and its port 2 reference impedance equals the load.
 */
export function evaluateNetwork({ network, ratio, parameter, z0 = 50, referenceShiftTheta = 0 }) {
  let s;
  if (network === 'quarter') {
    s = sParameters(lineSection(Math.sqrt(z0 * parameter), Math.PI / 2 * ratio), z0, parameter);
  } else if (network === 'butterworth') {
    s = sParameters(ladderAbcd(butterworthPrototype(parameter), ratio, z0), z0);
  } else if (network === 'chebyshev') {
    s = sParameters(ladderAbcd(chebyshevPrototype(parameter, CHEBYSHEV_RIPPLE_DB), ratio, z0), z0);
  } else {
    s = sParameters(padAbcd(parameter, z0), z0);
  }
  return referenceShiftTheta ? shiftReference(s, referenceShiftTheta * ratio) : s;
}

export function sweep({ network, parameter, from = 0.2, to = 2, points = 181, z0 = 50 }) {
  return Array.from({ length: points }, (_, i) => {
    const ratio = from + (to - from) * i / (points - 1);
    const { s11, s21 } = evaluateNetwork({ network, ratio, parameter, z0 });
    return { ratio, s11Db: magnitudeDb(s11), s21Db: magnitudeDb(s21) };
  });
}

/** Group delay times f0, using a local phase difference to avoid branch-cut jumps. */
export function normalisedDelay(settings) {
  const step = 1e-4;
  const before = evaluateNetwork({ ...settings, ratio: settings.ratio - step }).s21;
  const after = evaluateNetwork({ ...settings, ratio: settings.ratio + step }).s21;
  return -arg(div(after, before)) / (4 * Math.PI * step);
}
