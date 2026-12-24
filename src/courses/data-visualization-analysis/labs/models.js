import { forecasts, observations, shadeGroups } from '../study/cedar-basin.js';

export const mean = values => values.length ? values.reduce((total, value) => total + value, 0) / values.length : null;

export const comparisonBars = [
  { label: 'Valley', value: 20 },
  { label: 'Ridge', value: 22 },
];

// Accepted readings of each terrain. A count has a true zero, so bar lengths may be compared as ratios.
export const readingCounts = ['Ridge', 'Valley'].map(label =>
  ({ label, value: observations.filter(row => row.terrain === label && row.quality === 'valid').length }));

// The ratio concerns displayed length and depends on the origin. The default bars are °C.
export function barLengths(baseline, bars = comparisonBars) {
  const lengths = bars.map(({ value }) => Math.max(0, value - baseline));
  return { lengths, ratio: lengths[0] > 0 ? lengths[1] / lengths[0] : null };
}

export const distributionValues = [18, 19, 19, 20, 20, 21, 22, 22, 24, 25, 26];
export const flaggedValue = 35;
export const distributionDomain = [17, 35];

// Edges increase strictly. Bins use [left, right) except the last, which includes the right edge.
export function distribution(values, edges) {
  const valid = values.filter(Number.isFinite).sort((a, b) => a - b);
  const bins = edges.slice(1).map((right, index) => {
    const left = edges[index];
    const isLast = index === edges.length - 2;
    const count = valid.filter(value => value >= left && (value < right || (isLast && value === right))).length;
    return { left, right, count, density: valid.length ? count / (valid.length * (right - left)) : 0 };
  });
  const middle = Math.floor(valid.length / 2);
  const median = valid.length % 2 ? valid[middle] : mean(valid.slice(Math.max(0, middle - 1), middle + 1));
  return { bins, count: valid.length, mean: mean(valid), median };
}

function meanAt(terrain, exposure) {
  return shadeGroups.find(group => group.terrain === terrain && group.exposure === exposure).meanC;
}

function ridgeShare(exposure) {
  const groups = shadeGroups.filter(group => group.exposure === exposure);
  return groups.find(group => group.terrain === 'Ridge').count / groups.reduce((total, group) => total + group.count, 0);
}

export const observedOpenRidgeShare = ridgeShare('Open');
export const observedShadeRidgeShare = ridgeShare('Shade');

// Ridge shares describe composition within each exposure group.
export function shadeContrast(openRidgeShare, shadeRidgeShare = observedShadeRidgeShare) {
  const valleyOpen = meanAt('Valley', 'Open');
  const valleyShade = meanAt('Valley', 'Shade');
  const ridgeOpen = meanAt('Ridge', 'Open');
  const ridgeShade = meanAt('Ridge', 'Shade');
  const combine = (valley, ridge, ridgeShare) => (1 - ridgeShare) * valley + ridgeShare * ridge;
  // Rounding removes floating-point dust, so equal means give exactly zero.
  const contrast = (open, shade) => ({ open, shade, delta: Math.round((shade - open) * 1e9) / 1e9 });
  return {
    pooled: contrast(combine(valleyOpen, ridgeOpen, openRidgeShare), combine(valleyShade, ridgeShade, shadeRidgeShare)),
    valley: contrast(valleyOpen, valleyShade),
    ridge: contrast(ridgeOpen, ridgeShade),
  };
}

// One fitted offset with four independent Gaussian calibration errors of known standard deviation (K).
export function intervalHalfWidth(noiseK, target, calibrationCount = 4) {
  return 1.96 * noiseK * Math.sqrt(1 / calibrationCount + (target === 'prediction' ? 1 : 0));
}

export function compareForecasts(model, regime, halfWidthK) {
  const rows = forecasts.filter(row => regime === 'All' || row.regime === regime).map(row => {
    const estimateC = model === 'candidate' ? row.candidateC : row.baselineC;
    return { ...row, estimateC, residualK: row.observedC - estimateC };
  });
  const residuals = rows.map(({ residualK }) => residualK);
  return {
    rows,
    biasK: mean(residuals),
    maeK: mean(residuals.map(Math.abs)),
    inside: residuals.filter(value => Math.abs(value) <= halfWidthK).length,
  };
}

// A value describes a signed residual in K. Missing cells have no numeric palette position.
export function colourPosition(value, limitK, palette) {
  if (!Number.isFinite(value)) return null;
  const lower = palette === 'sequential' ? 0 : -limitK;
  const input = palette === 'sequential' ? Math.abs(value) : value;
  const position = (input - lower) / (limitK - lower);
  return { position: Math.min(1, Math.max(0, position)), clipped: position < 0 || position > 1 };
}

// Filter the valid paired records first. A null range means no active brush.
export function linkedObservations({ terrain, exposure, interval }, rows = observations) {
  const eligible = rows.filter(row => row.quality === 'valid'
    && Number.isFinite(row.temperatureC) && Number.isFinite(row.windMs)
    && (terrain === 'All' || row.terrain === terrain)
    && (exposure === 'All' || row.exposure === exposure));
  const selected = interval === null ? [] : eligible.filter(row => row.hour >= interval[0] && row.hour <= interval[1]);
  return { eligible, selected };
}

/** Pseudo-random numbers that repeat for the same seed, so a drawing never changes between visits. */
export function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export function normalSamples(count, seed, spread = 1) {
  const random = seededRandom(seed);
  return Array.from({ length: count }, () => spread * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()));
}

/** Shade-minus-open differences for 24 hours when chance is the only cause, in K. A second set stands for new days. */
export function chanceDifferences(seed = 8) {
  const past = normalSamples(24, seed, 0.6);
  const future = normalSamples(24, seed + 100, 0.6);
  const hour = past.reduce((best, value, index) => value < past[best] ? index : best, 0);
  return { past, future, hour };
}

/** One row per reading, per station or per terrain. The overall mean gives every row the same weight. */
export function groupReadings(level) {
  const valid = observations.filter(row => row.quality === 'valid');
  const key = level === 'reading' ? 'id' : level;
  const rows = [...new Set(valid.map(row => row[key]))].map(name => {
    const readings = valid.filter(row => row[key] === name);
    return { name, terrain: readings[0].terrain, readings, meanC: mean(readings.map(row => row.temperatureC)) };
  });
  return { rows, meanC: mean(rows.map(row => row.meanC)) };
}

/** Quantile by linear interpolation between sorted values. */
export function quantile(values, share) {
  const sorted = values.toSorted((a, b) => a - b);
  const position = share * (sorted.length - 1);
  const below = Math.floor(position);
  return sorted[below] + (position - below) * ((sorted[below + 1] ?? sorted[below]) - sorted[below]);
}

/** Quartiles and the fences 1.5 interquartile ranges beyond them. */
export function boxSummary(values) {
  const [q1, median, q3] = [0.25, 0.5, 0.75].map(share => quantile(values, share));
  const iqr = q3 - q1;
  const [lower, upper] = [q1 - 1.5 * iqr, q3 + 1.5 * iqr];
  const inside = values.filter(value => value >= lower && value <= upper);
  return { q1, median, q3, iqr, lower, upper, whiskers: [Math.min(...inside), Math.max(...inside)], flagged: values.filter(value => value < lower || value > upper) };
}

/** Station R1 after a rule for unusable hours. `rule` is gap, join, mean or zero. Made-up values are marked. */
export function handleGaps(rule, keepSuspect) {
  const series = observations.filter(row => row.station === 'R1').map(({ hour, temperatureC, quality }) =>
    ({ hour, suspect: quality === 'suspect', valueC: quality === 'valid' || (quality === 'suspect' && keepSuspect) ? temperatureC : null }));
  const measured = series.filter(({ valueC }) => valueC !== null);
  const measuredMeanC = mean(measured.map(({ valueC }) => valueC));
  const fill = hour => {
    if (rule === 'zero') return 0;
    if (rule === 'mean') return measuredMeanC;
    const before = measured.findLast(point => point.hour < hour);
    const after = measured.find(point => point.hour > hour);
    return before.valueC + (after.valueC - before.valueC) * (hour - before.hour) / (after.hour - before.hour);
  };
  const points = series.map(point => point.valueC === null && rule !== 'gap' ? { ...point, valueC: fill(point.hour), made: true } : { ...point, made: false });
  const used = points.filter(({ valueC }) => valueC !== null).map(({ valueC }) => valueC);
  const meanC = mean(used);
  return { points, measured: measured.length, meanC, deviationK: mean(used.map(value => Math.abs(value - meanC))) };
}

// A hot afternoon in °C. The logger in this made-up example stops working above its limit.
export const hotAfternoon = [20, 22, 25, 28, 31, 33, 32, 29, 26, 23];
export const loggerLimitC = 30;

/** Smooth density at one point: the average of a Gaussian bump centred on every reading, in 1/K. */
export function kernelDensity(values, bandwidthK, at) {
  return mean(values.map(value => Math.exp(-(((at - value) / bandwidthK) ** 2) / 2) / (bandwidthK * Math.sqrt(2 * Math.PI))));
}

// Two groups of readings, near 18 °C and near 25 °C.
export const twoPeaks = [16.6, 17.1, 17.4, 17.8, 18, 18.1, 18.3, 18.6, 18.9, 19.4, 20.2, 22.9, 23.6, 24.2, 24.6, 24.9, 25.1, 25.2, 25.5, 25.9, 26.3, 27.2];

/** Least-squares line, Pearson correlation included. Points are [x, y]. */
export function fitLine(points) {
  const xMean = mean(points.map(([x]) => x));
  const yMean = mean(points.map(([, y]) => y));
  const sum = pick => points.reduce((total, [x, y]) => total + pick(x - xMean, y - yMean), 0);
  const [sxx, syy, sxy] = [sum(dx => dx * dx), sum((_, dy) => dy * dy), sum((dx, dy) => dx * dy)];
  const slope = sxx ? sxy / sxx : null;
  return { slope, intercept: slope === null ? null : yMean - slope * xMean, correlation: sxx && syy ? sxy / Math.sqrt(sxx * syy) : null };
}

const orderedValues = normalSamples(24, 5).map(value => Math.round((20 + value) * 10) / 10);

/** The same 24 readings put into a different time order. */
export function readingsInOrder(order) {
  if (order === 'mixed') return orderedValues;
  const sorted = orderedValues.toSorted((a, b) => a - b);
  const jitter = seededRandom(3);
  const place = {
    drift: index => index + 9 * jitter(),
    step: index => (index < 12 ? 0 : 100) + jitter(),
    wave: index => Math.sin(2 * Math.PI * index / 8) + 0.3 * jitter(),
  }[order];
  // Rank every time slot, then hand the sorted readings to the slots by rank.
  const slots = sorted.map((_, index) => ({ index, rank: place(index) })).sort((a, b) => a.rank - b.rank);
  const result = [];
  slots.forEach(({ index }, rank) => { result[index] = sorted[rank]; });
  return result;
}

export const lagPairs = (values, lag) => values.slice(lag).map((value, index) => [values[index], value]);

/** Mean temperature of the accepted readings at every wind speed, with the number of readings. */
export function meanByWind() {
  const valid = observations.filter(row => row.quality === 'valid');
  return [...new Set(valid.map(row => row.windMs))].sort((a, b) => a - b).map(windMs => {
    const temperatures = valid.filter(row => row.windMs === windMs).map(row => row.temperatureC);
    return { windMs, count: temperatures.length, meanC: mean(temperatures) };
  });
}

// Wind (m/s) and temperature (°C) in two terrains. More wind means cooler air inside each one.
export const windGroups = {
  Valley: [[1, 19.4], [1.5, 18.6], [2, 18.9], [2.5, 17.8], [3, 17.9], [3.5, 17]],
  Ridge: [[4, 26.3], [4.5, 25.2], [5, 25.6], [5.5, 24.4], [6, 24.6], [6.5, 23.6]],
};
