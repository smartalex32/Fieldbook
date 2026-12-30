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
export const budget = (n) => Math.hypot(0.3 / Math.sqrt(n), 0.2);
export const adjusted = (percent) => [70, 65].map((r) => r + percent / 4);
export const interaction = (closed) => closed - 48 - (46 - 52);
export const pairCount = (d) => Math.ceil((28.02 / d) ** 2);
export const rejectionChance = (n) => 1 - 0.95 ** n;

// The ten-trial rule rejects for nine or ten passes, whatever the true pass rate.
export const tenTrialPower = (p) =>
  binomialMasses(10, p)
    .slice(9)
    .reduce((sum, v) => sum + v, 0);
