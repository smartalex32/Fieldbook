import { exactTemperature, referenceAlpha, rms, rmsError, seededUniform, heatSeed, sineMode, uniformGrid } from './heat-model.js';
import { applyOperator } from './operator-model.js';
import { decayRate } from './network-model.js';

/** Curvature at the middle of three readings, the cooling rate it causes and the middle value a moment later. */
export function neighbourRate([left, centre, right], spacing = 0.1, alpha = referenceAlpha, step = 0.01) {
  const curvature = (left - 2 * centre + right) / spacing ** 2;
  const rate = alpha * curvature;
  return { curvature, rate, next: centre + rate * step, average: (left + right) / 2 };
}

const splitTimes = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
const splitPlaces = Array.from({ length: 19 }, (_, k) => (k + 1) / 20);
/** Runs that differ in how lopsided the start is. The predictor averages the four nearest training samples, the nearest counting most. */
export const splitRuns = 10;
export function splitStudy(method, heldRun) {
  const random = seededUniform(heatSeed);
  const lopsided = Array.from({ length: splitRuns }, () => 2 * random() - 1);
  const samples = lopsided.flatMap((amount, run) => splitTimes.flatMap((time, row) => splitPlaces.map((x, column) =>
    ({ run, row, column, amount, time, x, value: exactTemperature(x, time, referenceAlpha, [1, amount]) }))));
  const held = method === 'runs' ? ({ run }) => run === heldRun : ({ run, row, column }) => (run + row * 2 + column) % 4 === 0;
  const training = samples.filter(sample => !held(sample));
  const tested = samples.filter(held).map(sample => {
    const near = training.map(other => [Math.hypot(2 * (other.amount - sample.amount), other.x - sample.x, 2 * (other.time - sample.time)), other])
      .sort((a, b) => a[0] - b[0]).slice(0, 4);
    const total = near.reduce((sum, [distance]) => sum + 1 / distance, 0);
    return { ...sample, copied: near.reduce((sum, [distance, { value }]) => sum + value / distance, 0) / total, sameRun: near[0][1].run === sample.run };
  });
  return { lopsided, samples, held, tested, error: rmsError(tested.map(({ copied }) => copied), tested.map(({ value }) => value)),
    sameRun: tested.filter(({ sameRun }) => sameRun).length / tested.length };
}

/** Slope of f = (2t)² worked out in 32-bit numbers from two nearby values. */
export function differenceSlope(t, step, kind) {
  const f32 = Math.fround;
  const value = input => { const a = f32(2 * f32(input)); return f32(a * a); };
  const [low, high] = [f32(kind === 'centred' ? t - step : t), f32(t + step)];
  const estimate = high === low ? 0 : f32(value(high) - value(low)) / (kind === 'centred' ? 2 * step : step);
  return { estimate, exact: 8 * t, error: estimate - 8 * t };
}

/** Midpoint amplitude and its sensitivity to diffusivity through `steps` updates a → (1 − cα)a. */
export function sensitivitySteps(alpha, steps, factor = 2) {
  const rows = [{ amplitude: 1, sensitivity: 0 }];
  for (let n = 0; n < steps; n++) {
    const { amplitude, sensitivity } = rows[n];
    rows.push({ amplitude: (1 - factor * alpha) * amplitude, sensitivity: (1 - factor * alpha) * sensitivity - factor * amplitude,
      carried: (1 - factor * alpha) * sensitivity, added: -factor * amplitude });
  }
  const run = value => (1 - factor * value) ** steps;
  return { rows, check: (run(alpha + 0.01) - run(alpha - 0.01)) / 0.02 };
}

const wobble = [0.9, -0.7, 0.2, -1.1, 0.6, 1.2, -0.4, -0.8];
/** Forecast of the cooling midpoint, corrected by a reading every quarter of a second. The first forecast is 0.3 K too low. */
export function blendedForecast(forecastSpread, readingSpread, offset, useReadings = true) {
  const gap = 0.25;
  const factor = Math.exp(-decayRate * gap);
  let [value, variance] = [0.7, forecastSpread ** 2];
  const steps = [];
  for (let k = 0; k < wobble.length; k++) {
    if (k > 0) { value *= factor; variance = variance * factor ** 2 + 1e-4; }
    const time = k * gap;
    const truth = Math.exp(-decayRate * time);
    const reading = truth + offset + readingSpread * wobble[k];
    const gain = useReadings ? variance / (variance + readingSpread ** 2) : 0;
    const updated = value + gain * (reading - value);
    steps.push({ time, truth, reading, forecast: value, forecastSd: Math.sqrt(variance), gain, updated, updatedSd: Math.sqrt((1 - gain) * variance) });
    [value, variance] = [updated, (1 - gain) * variance];
  }
  return steps;
}

export const motionTime = 6;
/** Mount displacement from a rate that may be a little wrong, stepped through time. The true rate is −4q. */
export function motionRun(rateError, step, method) {
  const stiffness = 4 * (1 + rateError);
  const count = Math.round(motionTime / step);
  const rows = [{ time: 0, q: 0.5, v: 0, exact: 0.5 }];
  for (let n = 0; n < count; n++) {
    const { q, v } = rows[n];
    const [qHalf, vHalf] = method === 'midpoint' ? [q + step * v / 2, v - step * stiffness * q / 2] : [q, v];
    const time = (n + 1) * step;
    rows.push({ time, q: q + step * vHalf, v: v - step * stiffness * qHalf, exact: 0.5 * Math.cos(2 * time) });
  }
  return rows;
}

export const signal = position => Math.sin(2 * Math.PI * position) + 0.5 * Math.sin(6 * Math.PI * position) + 0.35 * Math.sin(18 * Math.PI * position);
/** Discrete Fourier parts of a sampled signal and the signal rebuilt from the lowest `kept` frequencies. */
export function keepFrequencies(count, kept) {
  const xs = Array.from({ length: count }, (_, k) => k / count);
  const values = xs.map(signal);
  const parts = Array.from({ length: count / 2 + 1 }, (_, k) => {
    const scale = (k === 0 || k === count / 2 ? 1 : 2) / count;
    const cosine = scale * values.reduce((sum, value, n) => sum + value * Math.cos(2 * Math.PI * k * n / count), 0);
    const sine = scale * values.reduce((sum, value, n) => sum + value * Math.sin(2 * Math.PI * k * n / count), 0);
    return { cosine, sine, size: Math.hypot(cosine, sine) };
  });
  const rebuild = position => parts.reduce((sum, { cosine, sine }, k) => k > kept ? sum
    : sum + cosine * Math.cos(2 * Math.PI * k * position) + sine * Math.sin(2 * Math.PI * k * position), 0);
  const fine = Array.from({ length: 128 }, (_, k) => k / 128);
  return { xs, values, parts, rebuild, error: rmsError(fine.map(rebuild), fine.map(signal)) };
}

/** Dye carried through eight closed cells. A shared transfer uses one number for both sides of a face. */
export function dyeRun(share, loss, steps) {
  const rows = [[0, 6, 2, 0, 0, 0, 0, 0]];
  for (let n = 0; n < steps; n++) {
    const old = rows[n];
    rows.push(old.map((mass, k) => mass - (k < old.length - 1 ? share * mass : 0) + (k > 0 ? share * (1 - loss) * old[k - 1] : 0)));
  }
  return rows;
}

/** Field error of the fitted two-shape map on twenty starts, of which the last few contain a third shape. */
export function conditionCheck(shifted) {
  const runs = Array.from({ length: 20 }, (_, k) => {
    const isShifted = k >= 20 - shifted;
    const { fitted, reference } = applyOperator(0.5 + 0.025 * k, 0.3 - 0.03 * k, isShifted ? 0.8 : 0.1);
    return { shifted: isShifted, error: rmsError(fitted, reference) };
  });
  const pooled = list => list.length ? rms(list.map(({ error }) => error)) : null;
  return { runs, pooled: pooled(runs), familiar: pooled(runs.filter(run => !run.shifted)), changed: pooled(runs.filter(run => run.shifted)) };
}

/** Total milliseconds after a number of fields, and where the two routes meet. */
export function costRoutes(setup, solver, fitted) {
  return { solver: count => solver * count, fitted: count => setup + fitted * count, meet: solver > fitted ? setup / (solver - fitted) : null };
}

/** Fifty starts whose third shape grows from 0 to 0.98 K, sent to the fitted map or to the solver. */
export function routeRuns(limit, gate = 0.03) {
  const runs = Array.from({ length: 50 }, (_, k) => {
    const third = k / 50;
    const { fitted, numerical, reference } = applyOperator(0.7, 0.1, third);
    const quick = third <= limit + 1e-9;
    const [fittedError, solverError] = [rmsError(fitted, reference), rmsError(numerical, reference)];
    return { third, quick, fittedError, solverError, error: quick ? fittedError : solverError };
  });
  const accepted = runs.filter(({ quick }) => quick);
  return { runs, accepted: accepted.length, failing: accepted.filter(({ error }) => error > gate).length,
    needless: runs.filter(run => !run.quick && run.fittedError <= gate).length, cost: accepted.length + 5 * (runs.length - accepted.length) };
}

export const fieldOf = modes => uniformGrid(20).map(x => modes.reduce((sum, amount, k) => sum + amount * sineMode(x, k + 1), 0));
