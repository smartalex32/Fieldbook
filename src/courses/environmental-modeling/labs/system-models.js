import { routeStorm } from './water-models.js';

/* Models for the labs on balances, sampling, numerics, evidence and decisions. All values are teaching examples. */

const wetland = { inflowM3h: 100, balanceM3: 500, responsePerHour: 0.2, fullM3: 1_200 };

/**
 * Storage with steady inflow. A normal outlet releases more when storage rises. A reversed one releases less.
 * The outlet cannot release more than there is, and water above the full level spills over the top.
 * Each point holds the storage and the flows of the step that starts there, so inflow − release − spill = change.
 */
export function wetlandStore({ startM3, reversed = false, hours = 24, stepHours = 0.02 }) {
  const { inflowM3h, balanceM3, responsePerHour, fullM3 } = wetland;
  const pointAt = (hour, storageM3) => {
    const wanted = Math.max(0, inflowM3h + (reversed ? -1 : 1) * responsePerHour * (storageM3 - balanceM3));
    const releaseM3h = Math.min(wanted, storageM3 / stepHours + inflowM3h);
    const spillM3h = Math.max(0, inflowM3h - releaseM3h - (fullM3 - storageM3) / stepHours);
    return { hour, storageM3, releaseM3h, spillM3h, changeM3h: inflowM3h - releaseM3h - spillM3h };
  };
  const points = [pointAt(0, startM3)];
  for (let step = 1; step <= Math.round(hours / stepHours); step += 1) {
    const { storageM3, changeM3h } = points[step - 1];
    points.push(pointAt(step * stepHours, Math.min(fullM3, Math.max(0, storageM3 + changeM3h * stepHours))));
  }
  return points;
}

export const reservoirCapacityM3 = 4_000;
export const stormInflowM3h = [0, 300, 900, 1_700, 2_300, 1_800, 1_200, 700, 400, 200, 100, 0, 0, 0, 0, 0, 0, 0];

/** One-hour steps. The operator holds `keptM3` for supply and releases the rest up to `releaseM3h`. */
export function reservoirStorm({ keptM3, releaseM3h }) {
  let storageM3 = keptM3;
  const hours = stormInflowM3h.map((inflow, hour) => {
    const available = storageM3 + inflow;
    const release = Math.min(releaseM3h, Math.max(0, available - keptM3));
    const spill = Math.max(0, available - release - reservoirCapacityM3);
    storageM3 = available - release - spill;
    return { hour: hour + 1, inflow, release, spill, storageM3 };
  });
  return { hours, spillM3: hours.reduce((sum, h) => sum + h.spill, 0), peakM3h: Math.max(...hours.map(h => h.release + h.spill)) };
}

const lorenzRate = ([x, y, z]) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z];
const along = (state, rate, dt) => state.map((value, k) => value + rate[k] * dt);
export function lorenzStep(state, dt = 0.01) {
  const a = lorenzRate(state); const b = lorenzRate(along(state, a, dt / 2)); const d = lorenzRate(along(state, b, dt / 2)); const e = lorenzRate(along(state, d, dt));
  return state.map((value, k) => value + dt / 6 * (a[k] + 2 * b[k] + 2 * d[k] + e[k]));
}

/** Runs of the three Lorenz equations whose starting x values are spread evenly over ±`startError`. One value per 0.05 time units. */
export function toyForecasts({ startError, runs = 21, days = 15 }) {
  return Array.from({ length: runs }, (_, k) => {
    let state = [-5.6 + startError * (runs > 1 ? 2 * k / (runs - 1) - 1 : 0), -8.7, 18.4];
    const values = [state[0]];
    for (let step = 1; step <= days * 100; step += 1) {
      state = lorenzStep(state);
      if (step % 5 === 0) values.push(state[0]);
    }
    return values;
  });
}
export const spreadOf = values => { const mean = values.reduce((a, b) => a + b, 0) / values.length; return Math.sqrt(values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length); };

/** Storm flow in m³/s and concentration in g/m³ at an hour. The concentration peaks before the flow does. */
export const stormFlow = hour => 0.15 + 1.85 * Math.exp(-(((hour - 8) / (hour < 8 ? 2.6 : 4.6)) ** 2));
export const stormConcentration = hour => 1.2 + 6.8 * Math.exp(-(((hour - 6) / (hour < 6 ? 1.8 : 2.8)) ** 2));

/** Load over 24 hours in kg: the real value, and the estimate if each sample stands for the whole interval around it. */
export function sampledLoad({ everyHours, firstHour }) {
  const rate = hour => stormFlow(hour) * stormConcentration(hour) * 3.6; // kg per hour
  const slices = 2_400;
  let trueKg = 0;
  for (let k = 0; k < slices; k += 1) trueKg += rate((k + 0.5) * 24 / slices) * 24 / slices;
  const times = [];
  for (let hour = firstHour; hour <= 24 + 1e-9; hour += everyHours) times.push(hour);
  const blocks = times.map((hour, k) => {
    const from = k === 0 ? 0 : (times[k - 1] + hour) / 2;
    const to = k === times.length - 1 ? 24 : (hour + times[k + 1]) / 2;
    return { hour, from, to, rateKgH: rate(hour) };
  });
  return { trueKg, blocks, estimateKg: blocks.reduce((sum, b) => sum + b.rateKgH * (b.to - b.from), 0) };
}

const saturationMgL = 9;
const startDeficitMgL = 1;
const breakdownPerDay = 0.4;
/** Streeter–Phelps oxygen in mg/L after `day` days of travel below a single input of organic matter. */
export function streamOxygen({ demandMgL, reaerationPerDay, day }) {
  const gap = reaerationPerDay - breakdownPerDay;
  const shared = Math.abs(gap) < 1e-9 ? day * Math.exp(-breakdownPerDay * day) : (Math.exp(-breakdownPerDay * day) - Math.exp(-reaerationPerDay * day)) / gap;
  return saturationMgL - breakdownPerDay * demandMgL * shared - startDeficitMgL * Math.exp(-reaerationPerDay * day);
}

/** Explicit Euler steps for a mixed cell that starts with 100 kg and loses a fixed share per hour. */
export function eulerLoss({ ratePerHour, stepHours, hours = 10 }) {
  const points = [[0, 100]];
  for (let k = 1; k <= Math.round(hours / stepHours); k += 1) points.push([k * stepHours, points[k - 1][1] * (1 - ratePerHour * stepHours)]);
  return points;
}

export const field = { columns: 12, rows: 7, dryColumn: 7 };
const at = (row, column) => row * field.columns + column;
export const startPatterns = {
  compact: [at(2, 2), at(2, 3), at(2, 4), at(3, 2), at(3, 3), at(3, 4), at(4, 2), at(4, 3), at(4, 4)],
  scattered: [at(0, 1), at(0, 5), at(1, 3), at(2, 0), at(3, 4), at(4, 2), at(5, 5), at(6, 0), at(6, 3)],
};
/** One spread step. A wet empty cell is taken when at least one of its four neighbours is taken. */
export function spreadStep(taken, { dry = false, inPlace = false }) {
  const { columns, rows, dryColumn } = field;
  const next = [...taken];
  const seen = inPlace ? next : taken;
  for (let row = 0; row < rows; row += 1) for (let column = 0; column < columns; column += 1) {
    if (seen[at(row, column)] || (dry && column === dryColumn)) continue;
    const reached = [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]]
      .some(([r, k]) => r >= 0 && r < rows && k >= 0 && k < columns && seen[at(r, k)]);
    if (reached) next[at(row, column)] = true;
  }
  return next;
}
export function spreadRun(pattern, steps, rules) {
  let taken = Array.from({ length: field.columns * field.rows }, (_, k) => startPatterns[pattern].includes(k));
  const frames = [taken];
  for (let k = 0; k < steps; k += 1) { taken = spreadStep(taken, rules); frames.push(taken); }
  return frames;
}

/** Combines two independent, unbiased estimates of one storage. */
export function updateStorage({ forecastM3, forecastSd, observedM3, observedSd }) {
  const weight = forecastSd ** 2 / (forecastSd ** 2 + observedSd ** 2);
  return { weight, analysisM3: forecastM3 + weight * (observedM3 - forecastM3), incrementM3: weight * (observedM3 - forecastM3), analysisSd: Math.sqrt(1 - weight) * forecastSd };
}

/** Total burden in tonnes CO₂e. `units` is the number of copies needed to give the agreed service. */
export const lifeTotal = ({ buildT, yearlyT, units = 1 }, years) => units * (buildT + yearlyT * years);
/** Year from the start at which the totals are equal, or null if they never meet or are always equal. */
export function crossingYear(a, b) {
  const slope = (a.units ?? 1) * a.yearlyT - (b.units ?? 1) * b.yearlyT;
  const year = ((b.units ?? 1) * b.buildT - (a.units ?? 1) * a.buildT) / slope;
  return slope !== 0 && year >= 0 ? year + 0 : null;
}

function normals(seed) {
  let state = seed;
  const uniform = () => { state = (16_807 * state) % 2_147_483_647; return state / 2_147_483_647; };
  return () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());
}
export const watchedStorms = 24;
export const changeAfter = 12;
/** Peak flows of 24 storms in m³/s. After storm 12 the typical peak is higher by `change`. */
export function stormPeaks({ change, seed }) {
  const draw = normals(seed);
  return Array.from({ length: watchedStorms }, (_, k) => 3 * (k >= changeAfter ? 1 + change : 1) * Math.exp(0.22 * draw()));
}
/** Index of the storm at which `needed` of the last six peaks are above the limit, or −1. */
export function firstTrigger(peaks, { limit, needed }) {
  return peaks.findIndex((_, k) => peaks.slice(Math.max(0, k - 5), k + 1).filter(peak => peak > limit).length >= needed);
}
/** Over many synthetic records: the share that trigger before the change, and the share of the rest that trigger after it. */
export function triggerRates({ limit, needed, change, records = 300 }) {
  let early = 0; let later = 0;
  for (let k = 0; k < records; k += 1) {
    const at = firstTrigger(stormPeaks({ change, seed: 1_009 + 7_919 * k }), { limit, needed });
    if (at >= 0 && at < changeAfter) early += 1; else if (at >= changeAfter) later += 1;
  }
  return { early: early / records, later: early === records ? 0 : later / (records - early) };
}

const observedStorm = (rainMm, perviousLossMm) => routeStorm({ rainMm, imperviousFraction: 0.3, perviousLossMm, routingHours: 3.5 }).points
  .filter(p => p.hour % 1 === 0).map(p => [p.hour, p.dischargeM3s * (1 + 0.05 * Math.sin(p.hour * 2.3))]);
/** Synthetic gauge records. The second storm falls on wet soil, which the fitted model does not know about. */
export const gaugeRecords = { fit: { rainMm: 40, points: observedStorm(40, 14) }, test: { rainMm: 60, points: observedStorm(60, 0) } };
export function compareStorm(key, { perviousLossMm, routingHours }) {
  const { rainMm, points: observed } = gaugeRecords[key];
  const model = routeStorm({ rainMm, imperviousFraction: 0.3, perviousLossMm, routingHours }).points.map(p => [p.hour, p.dischargeM3s]);
  const modelAt = hour => model[hour * 4][1];
  const peak = Math.max(...observed.map(p => p[1])); const modelPeak = Math.max(...model.map(p => p[1]));
  return { observed, model, meanErrorM3s: observed.reduce((sum, [hour, q]) => sum + Math.abs(q - modelAt(hour)), 0) / observed.length, peakError: modelPeak / peak - 1 };
}

export const outletLimitM3s = 2;
/** A storm on improved soil that then passes a detention basin with a fixed largest release. */
export function projectStorm({ extraSoilMm, basinM3, fullAtStart }) {
  const storm = routeStorm({ rainMm: 40, imperviousFraction: 0.3, perviousLossMm: 12 + extraSoilMm, routingHours: 2 });
  let heldM3 = basinM3 * fullAtStart;
  const points = [{ hour: 0, flowM3s: 0, heldM3 }];
  for (let k = 1; k < storm.points.length; k += 1) {
    const inflowM3 = storm.points[k].releasedM3 - storm.points[k - 1].releasedM3;
    const available = heldM3 + inflowM3;
    const release = Math.min(outletLimitM3s * 900, basinM3 > 0 ? Math.max(0, available - basinM3 * fullAtStart) : available);
    const over = Math.max(0, available - release - basinM3);
    heldM3 = available - release - over;
    points.push({ hour: storm.points[k].hour, flowM3s: (release + over) / 900, heldM3 });
  }
  return { points, runoffM3: storm.runoffM3, peakM3s: Math.max(...points.map(p => p.flowM3s)), volumeM3: points.reduce((sum, p) => sum + p.flowM3s * 900, 0) };
}
