import { C0 } from '../core/physics.js';

/* Models for shared spectrum, requirements, interfaces, real-time software and displays. */

const decibels = ratio => 10 * Math.log10(ratio);
export const ratioDb = decibels;

export const echoCell = 18;
/** Cells reached by the interference: across the echo and its neighbours, or a short block beside it. */
export const interferenceCells = { across: [6, 31], beside: [22, 25] };

/**
 * One line of 40 range cells with noise of 1, an echo of 15 in cell 18 and interference in a block of cells.
 * The threshold is a cell-averaging CFAR: 8 cells on each side after 2 guard cells, for one false alarm in 1,000 cells of plain noise.
 */
export function cfarScene({ interference, placement = 'across', echo = 15, falseAlarm = 1e-3 }) {
  const [from, to] = interferenceCells[placement];
  const background = Array.from({ length: 40 }, (_, k) => 1 + (k >= from && k <= to ? interference : 0));
  const power = background.map((value, k) => value + (k === echoCell ? echo : 0));
  const threshold = power.map((_, k) => {
    const training = power.filter((__, j) => Math.abs(j - k) > 2 && Math.abs(j - k) <= 10);
    const factor = training.length * (falseAlarm ** (-1 / training.length) - 1);
    return factor * training.reduce((sum, value) => sum + value, 0) / training.length;
  });
  const hits = power.flatMap((value, k) => value > threshold[k] ? [k] : []);
  return { power, threshold, hits, found: hits.includes(echoCell), falsePlots: hits.filter(k => k !== echoCell).length, sinrDb: decibels(echo / background[echoCell]), snrDb: decibels(echo) };
}

/** One scan of eight planned looks. Spare looks at the end repeat lost ones. Each look takes `seconds`. */
export function sharedScan({ lost, spare, planned = 8, seconds = 0.5 }) {
  const repeated = Math.min(lost, spare);
  return { repeated, valid: planned - lost + repeated, time: (planned + spare) * seconds };
}

/** What a report on the scan may say when `needed` valid looks and `limit` seconds are required. A shortage of looks comes first. */
export function scanReport({ valid, time }, needed = 6, limit = 5) {
  if (valid === 0) return 'no valid data';
  if (valid < needed) return `requirement not met: ${valid} of ${needed} looks`;
  return time > limit ? 'complete, but late' : 'full quality';
}

/** Thermal range limit and scan time of a design that starts from 30 km with a dwell of 8 ms. */
export function designOutcome({ gainDb, dwellMs, horizonKm }) {
  const totalDb = gainDb + decibels(dwellMs / 8);
  const thermalKm = 30 * 10 ** (totalDb / 40);
  return { totalDb, thermalKm, rangeKm: Math.min(thermalKm, horizonKm), scanS: 350 * (dwellMs + 2) / 1000 };
}

/** Reported range when `insideNs` of the measured delay was spent in the instrument and `removedNs` was taken away. */
export const reportedRange = (rangeM, insideNs, removedNs) => rangeM + C0 * (insideNs - removedNs) * 1e-9 / 2;

/** Latency of 200 updates in milliseconds. A share of them, spread evenly, takes 40 ms longer. */
export function updateTimes({ pulses, computeMs, slowPercent, prf = 2000, queueMs = 7, displayMs = 11 }) {
  const usual = 1000 * pulses / prf + computeMs + queueMs + displayMs;
  const slow = Math.round(2 * slowPercent);
  const every = slow ? 200 / slow : Infinity;
  const slowAt = new Set(Array.from({ length: slow }, (_, k) => Math.floor((k + 0.5) * every)));
  return Array.from({ length: 200 }, (_, k) => usual + (slowAt.has(k) ? 40 : 0));
}

/** Smallest listed value that at least `percent` of the values do not exceed. */
export const percentile = (values, percent) => [...values].sort((a, b) => a - b)[Math.ceil(percent / 100 * values.length) - 1];

/** Radius in metres that holds 95% of positions, `age` seconds after a fix with 10 m error and a velocity error of 2 m/s on each axis. */
export const predictionRadius = age => Math.sqrt(-2 * Math.log(0.05)) * Math.hypot(10, 2 * age);

/** Distance between a straight prediction and a ferry that turned by `turn` degrees at the last fix, both at `speed`. */
export const turnError = (speed, age, turn) => 2 * speed * age * Math.sin(turn * Math.PI / 360);
