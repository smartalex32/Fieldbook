import { evaluateMix } from './linear-model.js';
import { jobs } from './schedule-model.js';

export const curve = (low, high, steps, fn) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const x = low + ((high - low) * i) / steps;
    return [x, fn(x)];
  });
export const shift = (capacity = 8, minimum = 0, inspectionValue = 3, maxRepairs = 8) =>
  evaluateMix({ capacity, minimum, inspectionValue, maxRepairs });
export const hours = (x, y) => [2 * x + y, x + 2 * y];
export const reward = (x, y) => 3 * x + 2 * y;
export const shiftScores = (lo, hi, minimum = 0, value = 3, cap = 8) =>
  curve(lo, hi, hi - lo, (b) => shift(b, minimum, value, cap).score).filter(([, score]) => score !== null);
export const pivotWalk = () => [[0, 0], [Math.min(8 / 2, 8), 0], shift().maximizers[0]];
export const upgrades = (x, y, rewardY = 3) => ({ x, y, units: 2 * x + 2 * y, score: 4 * x + rewardY * y });
export const candidates = [0, 1].flatMap((y) => [0, 1].map((x) => upgrades(x, y)));
export function branch(step, rewardY = 3) {
  const root = upgrades(1, (3 - 2) / 2, rewardY),
    left = upgrades(1, 0),
    right = upgrades((3 - 2) / 2, 1, rewardY);
  const best = step === 0 ? null : left.score;
  const ceiling = [
    root.score,
    Math.max(left.score, right.score),
    Math.max(...candidates.filter((v) => v.units <= 3).map((v) => upgrades(v.x, v.y, rewardY).score)),
  ][step];
  return { root, left, right, best, ceiling, gap: best === null ? null : ceiling - best };
}
export function flow(capacity) {
  const upper = Math.min(4, capacity),
    lower = Math.min(2, 5);
  const cuts = [4 + 2, capacity + 2];
  return {
    upper,
    lower,
    cuts,
    total: upper + lower,
    arcs: [
      [upper, 4],
      [lower, 2],
      [upper, capacity],
      [lower, 5],
    ],
  };
}
// All arc times are nonnegative. Save the tentative labels after each settlement.
export function fastest(minutes) {
  const arcs = [
    ['A', 'B', 4],
    ['A', 'C', 2],
    ['C', 'B', minutes],
    ['B', 'D', 5],
    ['C', 'D', 8],
    ['C', 'E', 10],
    ['D', 'F', 2],
    ['E', 'F', 3],
  ];
  const open = new Set('ABCDEF'),
    costs = { A: 0 },
    routes = { A: ['A'] },
    steps = [];
  while (open.size) {
    const from = [...open].filter((k) => k in costs).sort((a, b) => costs[a] - costs[b])[0];
    if (!from) break;
    open.delete(from);
    const changes = [];
    for (const [u, v, time] of arcs) {
      if (u !== from || !open.has(v)) continue;
      const proposal = costs[u] + time,
        old = costs[v] ?? Infinity;
      if (proposal > old) continue;
      costs[v] = proposal;
      routes[v] = [...(proposal === old ? routes[v] : []), ...routes[u].map((path) => path + v)];
      changes.push(
        v + ' ' + (proposal === old ? 'ties at ' : old === Infinity ? 'gets ' : old + ' → ') + proposal + ' min',
      );
    }
    steps.push({ from, costs: { ...costs }, changes });
  }
  return { arcs, steps, routes: routes.F, time: costs.F };
}
export function roster(rooms) {
  const starts = rooms === 1 ? [0, 5, 3] : [0, 0, 3];
  const intervals = jobs.map(({ id, duration }, i) => ({
    id,
    start: starts[i],
    end: starts[i] + duration,
    room: id === 'B' ? rooms : 1,
  }));
  const work = jobs.reduce((sum, j) => sum + j.duration, 0);
  return {
    intervals,
    finish: Math.max(...intervals.map((j) => j.end)),
    workBound: Math.ceil(work / rooms),
    chain: jobs[0].duration + jobs[2].duration,
  };
}
export function rounds(closed) {
  const choices = [];
  for (let i = 1; i <= 6; i++)
    for (let j = i + 2; j <= 6; j++)
      for (let k = j + 2; k <= 6; k++) {
        if (!closed || ![i, j, k].includes(3)) choices.push([i, j, k]);
      }
  return choices.sort((a, b) => a[2] - b[2])[0];
}
export const storage = (price) => ({ charge: price, wait: 4, best: Math.min(price, 4) });
export function kits(p) {
  const small = 4 * 2 + p * (8 - 4) * 6,
    large = 8 * 2;
  return { small, large, best: Math.min(small, large) };
}
export function queue(rate) {
  if (rate <= 8) return null;
  const total = 60 / (rate - 8),
    service = 60 / rate;
  return { total, service, wait: total - service };
}
// Hours saved per job. The optional Python example supplies the paired estimate and its standard error.
export function queueComparison(estimate, standardError) {
  const exact = (queue(10).total - queue(12).total) / 60;
  return {
    exact,
    estimate,
    low: estimate - standardError,
    high: estimate + standardError,
    distance: (estimate - exact) / standardError,
  };
}

export function serviceTrace(arrivals, duration) {
  let free = 0;
  return arrivals.map((arrival) => {
    const start = Math.max(free, arrival);
    free = start + duration;
    return { arrival, start, end: free };
  });
}
const legs = { '01': 3, 12: 4, 24: 8, 34: 6, '03': 2, 23: 5, '04': 7 };
export function tour(reverse) {
  const stops = reverse ? [0, 1, 2, 3, 4, 0] : [0, 1, 2, 4, 3, 0];
  const lengths = stops.slice(1).map((v, i) => legs[[stops[i], v].sort().join('')]);
  return { stops, lengths, total: lengths.reduce((a, b) => a + b, 0) };
}
export const acceptChance = (t) => Math.exp(-(tour(true).total - tour(false).total) / t);
export const orders = (n) => (n <= 1 ? 1 : n * orders(n - 1));
