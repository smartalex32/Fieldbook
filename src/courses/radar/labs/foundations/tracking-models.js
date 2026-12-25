import { sinc } from './waveform-models.js';

/** One buoy, seen every 3 s. It drifts away at 2 m/s, then comes back at 1 m/s. */
export const SCAN = 3;
export const SCANS = 25;
export const READING_SCATTER = 6;
const errors = [-0.3, 0.65, -1.2, 0.5, 0.2, -0.7, 1.4, -0.6, 0.5, 0.75, -0.4, -1.4, 0.6, 0.85, -0.4, 0.3, 1.25, -0.7, -0.55, 0.3, -0.9, 0.84, 0.4, -0.6, 0.5];
/** Scaled so that their RMS is exactly 1. */
const noise = errors.map(v => v / Math.sqrt(errors.reduce((s, e) => s + e * e, 0) / errors.length));
export const buoyAt = t => 100 + 2 * Math.min(t, 36) - Math.max(0, t - 36);
const rms = list => Math.sqrt(list.reduce((s, v) => s + v * v, 0) / list.length);

/** One step of a scalar filter: a prediction and a reading, each with a variance. */
export function combine(prediction, predictionVariance, reading, readingVariance) {
  const gain = predictionVariance / (predictionVariance + readingVariance);
  return { gain, estimate: prediction + gain * (reading - prediction), variance: (1 - gain) * predictionVariance };
}

/** Constant-velocity Kalman filter. `trust` is the reading scatter it assumes in m, `change` the acceleration it allows in m/s². */
export function trackBuoy({ trust, change, gap = false }) {
  const q = change ** 2; const dt = SCAN; let [x, v, a, b, d] = [100, 2, 16, 0, 0.25];
  const scans = noise.map((error, k) => {
    if (k > 0) { x += v * dt; a += 2 * dt * b + dt * dt * d + q * dt ** 4 / 4; b += dt * d + q * dt ** 3 / 2; d += q * dt * dt; }
    const time = k * dt; const truth = buoyAt(time); const reading = gap && k >= 15 && k <= 19 ? null : truth + READING_SCATTER * error;
    const scan = { time, truth, reading, prediction: x, predictionVariance: a, gain: 0, innovation: null };
    if (reading !== null) { const s = a + trust ** 2; const [g, h] = [a / s, b / s]; scan.gain = g; scan.innovation = reading - x; x += g * scan.innovation; v += h * scan.innovation; d -= h * b; b *= 1 - g; a *= 1 - g; }
    return { ...scan, estimate: x, variance: a, speed: v };
  });
  const seen = scans.filter(s => s.reading !== null);
  return { scans, estimateError: rms(scans.map(s => s.estimate - s.truth)), readingError: rms(seen.map(s => s.reading - s.truth)) };
}

/** Squared distance between a prediction and a reading in units of the expected scatter, for independent directions. */
export const gateDistance = (from, to, [sx, sy]) => ((to[0] - from[0]) / sx) ** 2 + ((to[1] - from[1]) / sy) ** 2;
/** Pairs tracks A and B with readings. A pair above the gate is not allowed. Leaving a track without a reading costs `gate`. */
export function assign(costs, gate, method) {
  const cost = (t, r) => (r === null ? gate : costs[t][r] <= gate ? costs[t][r] : Infinity); const readings = costs[0].map((_, k) => k);
  if (method === 'nearest') { const used = new Set(); return costs.map((_, t) => { const best = readings.filter(r => !used.has(r) && cost(t, r) < Infinity).sort((p, q) => cost(t, p) - cost(t, q))[0]; if (best === undefined) return null; used.add(best); return best; }); }
  let best = [null, null]; let total = 2 * gate;
  [null, ...readings].forEach(a => [null, ...readings].forEach(b => { if (a !== null && a === b) return; const sum = cost(0, a) + cost(1, b); if (sum < total) { best = [a, b]; total = sum; } }));
  return best;
}
export const pairCost = (costs, pairs, gate) => pairs.reduce((s, r, t) => s + (r === null ? gate : costs[t][r]), 0);

/** Life of one track: confirmed after 3 hits in 5 scans, deleted after `patience` misses in a row. */
export function trackLife(hits, patience = 3) {
  let state = 'none'; let misses = 0; const seen = [];
  return hits.map(hit => {
    if (state === 'deleted' || state === 'none') { if (!hit) return state; state = 'tentative'; seen.length = 0; misses = 0; }
    seen.push(hit); misses = hit ? 0 : misses + 1;
    if (misses >= patience) state = 'deleted';
    else if (state === 'tentative') { if (seen.slice(-5).filter(Boolean).length >= 3) state = 'confirmed'; }
    else state = hit ? 'confirmed' : 'coasting';
    return state;
  });
}

/** Distance measurement with a flat spectrum of `bandwidth` MHz. Distances in m. */
export const resolution = bandwidth => 150 / bandwidth;
/** Smallest scatter that the Cramér–Rao bound allows for one echo with a flat spectrum and unknown phase. */
export const rangeScatter = (bandwidth, snrDb) => resolution(bandwidth) * Math.sqrt(3) / (Math.PI * Math.sqrt(2 * 10 ** (snrDb / 10)));
export const rangeResponse = (x, bandwidth, second) => Math.abs(sinc(x / resolution(bandwidth)) + (second ? sinc((x - second) / resolution(bandwidth)) : 0));
/** Place of the first strong peak, which a simple detector reports as the distance of the first echo. */
export function reportedPeak(bandwidth, second) {
  if (!second) return 0;
  const step = 0.25; let found = null; let top = 0;
  for (let x = -20; x <= second + 20; x += step) { const v = rangeResponse(x, bandwidth, second); if (v > top) { top = v; found = x; } else if (top > 0.7 && v < top * 0.98) return found; }
  return found;
}
const normal = Array.from({ length: 640 }, (_, k) => { const u = v => { const s = Math.sin((k + 1) * v) * 43758.5453; return s - Math.floor(s); }; return Math.sqrt(-2 * Math.log(1 - 0.9999 * u(12.9898))) * Math.cos(2 * Math.PI * u(78.233)); });
/** Forty results, each the mean of `looks` single estimates. */
export function estimates({ bandwidth, snrDb, offset, looks, second }) {
  const bias = offset + reportedPeak(bandwidth, second); const scatter = rangeScatter(bandwidth, snrDb);
  return { bias, scatter: scatter / Math.sqrt(looks), single: scatter, rmse: Math.hypot(bias, scatter / Math.sqrt(looks)),
    values: Array.from({ length: 40 }, (_, k) => bias + scatter * normal.slice(k * 16, k * 16 + looks).reduce((s, v) => s + v, 0) / looks) };
}
