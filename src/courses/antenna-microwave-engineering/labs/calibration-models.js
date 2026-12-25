import { C, abs, add, div, mul, polar, scale, sub } from './complex.js';

// One-port error model: measured = e00 + tracking * G / (1 - e11 * G), where G is the true reflection coefficient.
// e00 is directivity, e11 is source match and tracking is the product e10 e01 (reflection tracking).

export const dbToMagnitude = db => 10 ** (db / 20);
const returnLoss = magnitude => -20 * Math.log10(magnitude);

/** Error terms from magnitudes in dB (directivity and source match as return-loss-like levels, tracking error in dB). */
export function errorTerms({ directivityDb, sourceMatchDb, trackingDb, directivityPhaseDeg = 40, sourceMatchPhaseDeg = -70 }) {
  return {
    e00: polar(dbToMagnitude(directivityDb), directivityPhaseDeg * Math.PI / 180),
    e11: polar(dbToMagnitude(sourceMatchDb), sourceMatchPhaseDeg * Math.PI / 180),
    tracking: C(dbToMagnitude(trackingDb), 0),
  };
}

export function measure(terms, gamma) {
  const denominator = sub(C(1), mul(terms.e11, gamma));
  return add(terms.e00, div(mul(terms.tracking, gamma), denominator));
}

/** Solve the three error terms from raw readings of a short (-1), an open (+1) and a load (0 by assumption). */
export function solveOnePort({ short, open, load }) {
  const e00 = load;
  const a = sub(open, e00);
  const b = sub(short, e00);
  const e11 = div(add(a, b), sub(a, b));
  const tracking = scale(div(mul(a, b), sub(a, b)), -2);
  return { e00, e11, tracking };
}

/** Apply a solved error model to a raw reading: G = (m - e00) / (tracking + e11 (m - e00)). */
export function correct(terms, raw) {
  const delta = sub(raw, terms.e00);
  return div(delta, add(terms.tracking, mul(terms.e11, delta)));
}

/** Calibrate with ideal short and open and a load of finite return loss, then correct a device whose phase is swept. */
export function calibrationSweep({ deviceReturnLossDb, directivityDb, sourceMatchDb, trackingDb = 0.3, loadReturnLossDb = Infinity, points = 361 }) {
  const terms = errorTerms({ directivityDb, sourceMatchDb, trackingDb });
  const loadGamma = Number.isFinite(loadReturnLossDb) ? polar(dbToMagnitude(-loadReturnLossDb), 0.8) : C(0);
  const solved = solveOnePort({
    short: measure(terms, C(-1)), open: measure(terms, C(1)), load: measure(terms, loadGamma),
  });
  const magnitude = dbToMagnitude(-deviceReturnLossDb);
  const rows = Array.from({ length: points }, (_, i) => {
    const phase = 2 * Math.PI * i / (points - 1);
    const truth = polar(magnitude, phase);
    const raw = measure(terms, truth);
    const corrected = correct(solved, raw);
    const toRl = value => returnLoss(abs(value));
    return { phaseDeg: phase * 180 / Math.PI, trueDb: toRl(truth), rawDb: toRl(raw), correctedDb: toRl(corrected) };
  });
  const span = key => Math.max(...rows.map(row => row[key])) - Math.min(...rows.map(row => row[key]));
  return { rows, rawSpanDb: span('rawDb'), correctedSpanDb: span('correctedDb'), terms, solved };
}

/** A reading in dB, or a floor for one so large that near-perfect cancellation, not the instrument, sets it. */
export const upTo = (value, limit) => value > limit ? `over ${limit} dB` : `${value.toFixed(2)} dB`;

/** Chart limits that hold every low reading and at least 16 dB above the true value, in four equal steps of a round size. */
export function calibrationAxis(rows, deviceReturnLossDb) {
  const middle = 4 * Math.round(deviceReturnLossDb / 4);
  const smallest = Math.min(...rows.flatMap(row => [row.rawDb, row.correctedDb, row.trueDb]));
  const low = Math.max(0, Math.min(middle - 16, 4 * Math.floor(smallest / 4)));
  const step = Math.max(8, 4 * Math.ceil((middle + 16 - low) / 16));
  return { low, high: low + 4 * step, step };
}

/** Return loss of two fixed magnitudes with any relative phase and no other error terms. */
export const directivityBound = (deviceReturnLossDb, directivityDb) => {
  const g = dbToMagnitude(-deviceReturnLossDb);
  const d = dbToMagnitude(directivityDb);
  return { lowDb: returnLoss(g + d), highDb: returnLoss(Math.abs(g - d)) };
};
