import { binomialMasses } from './models.js';
export const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export const sample = (f, a, b, n = 100) =>
  series(n + 1, (i) => {
    const x = a + ((b - a) * i) / n;
    return [x, f(x)];
  });
export const longShare = (k) => 2 * (9 + k);
export const jobs = (p) => binomialMasses(5, p / 100);
export const peaks = (masses) => masses.flatMap((p, k) => (Math.abs(p - Math.max(...masses)) < 1e-12 ? [k] : []));
export const passes = binomialMasses(10, 0.5);
export const tail = (k) => passes.slice(k).reduce((a, b) => a + b, 0);
export const density = (ml) => Math.exp(-0.5 * ((ml - 500) / 3) ** 2) / (3 * Math.sqrt(2 * Math.PI));
// Composite Simpson integration to ten standard deviations, beyond the displayed tails.
export function fillTail(limit) {
  const h = (530 - limit) / 400;
  return (
    (series(401, (i) => density(limit + i * h) * (i === 0 || i === 400 ? 1 : i % 2 ? 4 : 2)).reduce(
      (a, b) => a + b,
      0,
    ) *
      h) /
    3
  );
}
export const quiet = (t) => Math.exp(-t / 20);
export const repeatError = (n) => 0.3 / Math.sqrt(n);
export const budget = (n) => Math.hypot(repeatError(n), 0.2);

// The first two panels use evenly spaced fitted readings. The third uses time order.
export const residualPatterns = [
  ['Curve', [3, 0.5, -1.25, -2.25, -2.25, -1.25, 0.5, 3]],
  ['Widening fan', [-0.5, 0.5, 1, -1, 2, -2, -2.5, 2.5]],
  ['Drift with time', [-3, -2, -1, -1, 0, 2, 2, 3]],
];

export function adjusted(a, b) {
  return [a, b].map((light, i) => {
    const heavy = 120 - light;
    const lightPass = (light * (i ? 90 : 95)) / 100;
    const heavyPass = (heavy * (i ? 65 : 70)) / 100;
    const total = lightPass + heavyPass;
    const rate = (total * 100) / 120;
    return { light, heavy, lightPass, heavyPass, total, rate, label: rate.toFixed(1) + '%' };
  });
}
export const interaction = (closed) => closed - 48 - (46 - 52);
export const pairCount = (d) => Math.ceil((28.02 / d) ** 2);
export const rejectionChance = (n) => 1 - 0.95 ** n;

// The ten-trial rule rejects for nine or ten passes, whatever the true pass rate.
export const tenTrialPower = (p) =>
  binomialMasses(10, p)
    .slice(9)
    .reduce((sum, v) => sum + v, 0);

// The mean of n independent exponential waits has shape n and rate n / 12.
export const warmUpMean = 12;
export function meanDensity(seconds, n) {
  const rate = n / warmUpMean;
  let density = rate * Math.exp(-rate * seconds);
  for (let k = 1; k < n; k++) density *= (rate * seconds) / k;
  return density;
}

// The Poisson mean is one request per window.
export function requestMass(count) {
  let mass = Math.exp(-1);
  for (let k = 1; k <= count; k++) mass /= k;
  return mass;
}

export function deliveries() {
  const times = [
    5, 6, 6, 7, 7, 8, 8, 8, 9, 9, 10, 10, 10, 10, 11, 11, 11, 12, 12, 12, 13, 13, 14, 14, 14, 15, 15, 16, 16, 17,
    18, 19, 21, 23, 26, 29, 32, 38, 42, 49,
  ];
  const middle = (values) => (values[values.length / 2 - 1] + values[values.length / 2]) / 2;
  const mean = times.reduce((a, b) => a + b) / times.length;
  const width = 5;
  const counts = series(10, (i) => times.filter((t) => Math.floor(t / width) === i).length);
  return {
    mean,
    median: middle(times),
    lower: middle(times.slice(0, 20)),
    upper: middle(times.slice(20)),
    counts,
    width,
  };
}

export function precisionCheck(n, p) {
  const events = n * p;
  const others = n - events;
  return { events, others, warn: Math.min(events, others) < 10 - 1e-10 };
}

export function durationAt(temp, lineB, interaction) {
  const x = temp - 20;
  return 20 + 0.6 * x + (lineB ? -2 + (interaction ? 0.3 * x : 0) : 0);
}

export function tankMargins() {
  const pairedError = 3 / Math.sqrt(9);
  const independentError = Math.sqrt(9 ** 2 / 9 + 9 ** 2 / 9);
  return [2.306 * pairedError, 2.12 * independentError];
}

export function defectCounts() {
  const observed = [40, 35, 25];
  const total = observed.reduce((a, b) => a + b, 0);
  return [0.5, 0.3, 0.2].map((share, i) => [observed[i], share * total]);
}

export function runTimes() {
  const machines = [
    [1, 2, 3],
    [3, 4, 5],
    [5, 6, 7],
  ];
  const mean = (values) => values.reduce((sum, v) => sum + v, 0) / values.length;
  return { machines, means: machines.map(mean), grand: mean(machines.flat()) };
}
