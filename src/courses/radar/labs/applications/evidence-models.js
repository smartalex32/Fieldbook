import { C0 } from '../core/physics.js';

/* Models for simulation evidence, research claims and acceptance. */

/** Probability of at most `count` events when `mean` are expected. */
export function poissonAtMost(count, mean) {
  let term = Math.exp(-mean);
  let sum = term;
  for (let k = 1; k <= count; k += 1) { term *= mean / k; sum += term; }
  return sum;
}

function solve(fn, low, high) {
  for (let step = 0; step < 80; step += 1) { const middle = (low + high) / 2; if (fn(middle) > 0) low = middle; else high = middle; }
  return (low + high) / 2;
}

/** One-sided 95% limits for the expected number of events after `count` were seen. */
export const upperMean = count => solve(mean => poissonAtMost(count, mean) - 0.05, 0, 3 * count + 20);
export const lowerMean = count => count === 0 ? 0 : solve(mean => 0.05 - (1 - poissonAtMost(count - 1, mean)), 0, count);

/** Cells, in millions, at which the simulated detector raised a false alert. The model's true rate is 0.2 per million. */
export const alertCells = [6.1, 9.4, 17.2, 19.8, 26.5, 33.1, 34.7, 41.9, 44.2, 52.6, 58.3, 63.9, 66.1, 71.8, 77.5, 79.2, 85.7, 90.4, 93.6, 98.1];
export const trueAlertRate = 0.2e-6;

/** What a run of `cells` noise-only cells shows about a limit on the false-alert probability. */
export function alertEvidence(cells, limit) {
  const seen = alertCells.filter(at => at * 1e6 <= cells).length;
  const [lower, upper] = [lowerMean(seen) / cells, upperMean(seen) / cells];
  return { seen, lower, upper, estimate: seen / cells, verdict: upper <= limit ? 'shown' : lower > limit ? 'failed' : 'open' };
}

/** Fixed pseudo-random numbers with a normal distribution. */
export const normalList = (count, seed) => Array.from({ length: count }, (_, k) => {
  const at = shift => { const v = Math.sin((k + 1) * 12.9898 + (seed + shift) * 78.233) * 43758.5453; return v - Math.floor(v); };
  return Math.sqrt(-2 * Math.log(1 - at(0) * 0.9999)) * Math.cos(2 * Math.PI * at(1));
});

/** Ranges from the model and from the bench for a reflector at 300 m. Each has a random spread of 4 m. The bench has `delayNs` of its own. */
export function modelAgainstBench({ runs, delayNs, included }) {
  const shift = C0 * delayNs * 1e-9 / 2;
  const model = normalList(runs, 3).map(z => 300 + (included ? shift : 0) + 4 * z);
  const bench = normalList(runs, 11).map(z => 300 + shift + 4 * z);
  const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;
  return { model, bench, modelMean: mean(model), benchMean: mean(bench), gap: mean(bench) - mean(model), spread: 2 * 4 / Math.sqrt(runs) };
}

/** Two readings of "15% higher" for a baseline probability in percent. */
export const claimReadings = baseline => ({ points: Math.min(100, baseline + 15), relative: baseline * 1.15 });

/** Detection in percent on easy and hard scenes, and pooled over a set with `hard` percent hard scenes. */
export const methods = { old: { easy: 92, hard: 65 }, new: { easy: 98, hard: 45 } };
export const pooled = (method, hard) => methods[method].easy + (methods[method].hard - methods[method].easy) * hard / 100;

export const coast = { wavelength: 0.03, prf: 2000, bandwidth: 20e6, sampleRate: 20e6 };
/** Peak of one noiseless reflector on the range–Doppler map of the capstone radar. Closing speed is positive. */
export function mapPeak({ rangeKm, speed, pulses, lateSamples }) {
  const limit = coast.wavelength * coast.prf / 4;
  const cell = 2 * limit / pulses;
  const wrapped = ((speed + limit) % (2 * limit) + 2 * limit) % (2 * limit) - limit;
  const bin = Math.round(wrapped / cell);
  const nearest = (bin >= pulses / 2 ? bin - pulses : bin) * cell;
  const sample = 3e8 / (2 * coast.sampleRate);
  // The span has one open end: −15 m/s is reported correctly and +15 m/s comes out as −15.
  return { limit, cell, wraps: speed >= limit || speed < -limit, apparent: nearest, sample, bin: Math.round(1000 * rangeKm / sample) + lateSamples, rangeKm: rangeKm + lateSamples * sample / 1000 };
}

/** Wilson interval with 95% confidence for a share seen in `trials`, as [lower, upper]. */
export function wilson(share, trials) {
  const z = 1.96;
  const middle = share + z * z / (2 * trials);
  const half = z * Math.sqrt(share * (1 - share) / trials + z * z / (4 * trials * trials));
  return [(middle - half) / (1 + z * z / trials), (middle + half) / (1 + z * z / trials)];
}

/** The acceptance checks of the capstone. Each has a verdict: pass, open or fail. */
export function reviewChecks({ coverage, ageMs, trials }) {
  const [lower, upper] = wilson(0.93, trials);
  return [
    { name: 'Detection', value: '93%', limit: 'at least 90%', verdict: lower >= 0.9 ? 'pass' : upper < 0.9 ? 'fail' : 'open', lower },
    { name: 'False alarms', value: '2 in 100,000', limit: 'at most 10 in 100,000', verdict: 'pass' },
    { name: 'Position error', value: '11.8 m', limit: 'at most 15 m', verdict: 'pass' },
    { name: 'Speed error', value: '1.2 m/s', limit: 'at most 2 m/s', verdict: 'pass' },
    { name: 'Display age', value: `${ageMs} ms`, limit: 'at most 100 ms', verdict: ageMs <= 100 ? 'pass' : 'fail' },
    { name: 'Coverage', value: `${coverage}%`, limit: 'at least 95%', verdict: coverage >= 95 ? 'pass' : 'fail' },
  ];
}
