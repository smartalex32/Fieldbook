import { fraction } from './metrics.js';
import { randomSource } from './splits.js';

export const repeatedTasks = [
  { id: 'Current limit', slice: 'Routine', attempts: [1, 1, 1] },
  { id: 'Probe procedure', slice: 'Routine', attempts: [1, 0, 1] },
  { id: 'Changed document format', slice: 'Changed', attempts: [0, 1, 0] },
  { id: 'Missing annex', slice: 'Changed', attempts: [0, 0, 0] },
];

export const baselineRepeats = repeatedTasks.map((task, index) => ({
  ...task, attempts: index < 2 ? [1, 1, 1] : [0, 0, 0],
}));

export function repeatedResults(tasks, attempts) {
  const rows = tasks.map(task => {
    const shown = task.attempts.slice(0, attempts);
    return { ...task, attempts: shown, passes: shown.reduce((sum, pass) => sum + pass, 0) };
  });
  const total = rows.reduce((sum, row) => sum + row.attempts.length, 0);
  const successes = rows.reduce((sum, row) => sum + row.passes, 0);
  const evaluated = rows.filter(row => row.attempts.length > 0);
  const stable = evaluated.filter(row => row.passes === row.attempts.length).length;
  return { rows, total, successes, stable, tasks: evaluated.length,
    attemptRate: fraction(successes, total), stableRate: fraction(stable, evaluated.length) };
}

export const pairedTasks = [
  ['R-17 limit', 'Routine', 1, 1],
  ['Probe review', 'Routine', 1, 1],
  ['Enclosure inventory', 'Routine', 1, 1],
  ['New probe table', 'Changed', 0, 1],
  ['Archived charge limit', 'Changed', 0, 1],
  ['Missing calibration record', 'Changed', 0, 1],
  ['Alternate station format', 'Changed', 0, 1],
  ['Two evidence passages', 'Routine', 0, 1],
  ['Conditional threshold', 'Routine', 0, 1],
  ['Routine draft routing', 'Routine', 1, 0],
  ['Changed draft routing', 'Changed', 1, 0],
  ['Conflicting ownership', 'Changed', 0, 0],
];

// Wilson score interval for independent binary cases at nominal 95%.
export function wilson95(successes, total) {
  if (total === 0) return null;
  const z = 1.959963984540054;
  const q = successes / total;
  const z2 = z ** 2;
  const scale = 1 + z2 / total;
  const centre = (q + z2 / (2 * total)) / scale;
  const half = z * Math.sqrt(q * (1 - q) / total + z2 / (4 * total ** 2)) / scale;
  return [successes === 0 ? 0 : centre - half, successes === total ? 1 : centre + half];
}

// Exact symmetric binomial tail for the small paired fixtures used here.
function discordantP(improved, regressed) {
  const discordant = improved + regressed;
  const tail = Math.min(improved, regressed);
  let term = 0.5 ** discordant;
  let probability = term;
  for (let i = 0; i < tail; i += 1) {
    term *= (discordant - i) / (i + 1);
    probability += term;
  }
  return Math.min(1, 2 * probability);
}

export function pairedResults(tasks) {
  const counts = { bothPass: 0, improved: 0, regressed: 0, bothFail: 0 };
  for (const [, , baseline, candidate] of tasks) {
    const key = baseline ? (candidate ? 'bothPass' : 'regressed') : (candidate ? 'improved' : 'bothFail');
    counts[key] += 1;
  }
  const { bothPass, improved, regressed } = counts;
  const support = tasks.length;
  return {
    ...counts, support, baseline: bothPass + regressed, candidate: bothPass + improved,
    change: fraction(improved - regressed, support),
    baselineInterval: wilson95(bothPass + regressed, support),
    interval: wilson95(bothPass + improved, support),
    p: support === 0 ? null : discordantP(improved, regressed),
  };
}

/** Ways to get 0, 1, ... n heads in n fair tosses. They add up to 2 ** n. */
export function headCounts(n) {
  const ways = [1];
  for (let heads = 1; heads <= n; heads += 1) ways.push(ways[heads - 1] * (n - heads + 1) / heads);
  return ways;
}

/** Passes in repeated samples of independent tasks from one workload with a known true rate. */
export function repeatedSamples({ rate = 0.75, size = 12, count = 20, seed = 39 } = {}) {
  const random = randomSource(seed);
  return Array.from({ length: count }, () => Array.from({ length: size }, () => random() < rate).filter(Boolean).length);
}

/** Chance that a control which fails with probability `rate` shows no failure in `runs` independent runs. */
export const cleanChance = (rate, runs) => (1 - rate) ** runs;

/** Fewest clean runs after which such luck is at most `chance`. */
export const runsNeeded = (rate, chance = 0.05) => Math.ceil(Math.log(chance) / Math.log(1 - rate));

/** Highest failure rate that `runs` clean independent runs leave possible. A higher rate would give such a record with less than `chance`. */
export const highestRate = (runs, chance = 0.05) => 1 - chance ** (1 / runs);

/** Run in which each simulated team first sees a failure. The same draws serve every rate, so a rarer failure always comes later. */
export function firstFailures(rate, teams = 20, seed = 14) {
  const random = randomSource(seed);
  return Array.from({ length: teams }, () => Math.max(1, Math.ceil(Math.log(1 - random()) / Math.log(1 - rate))));
}
