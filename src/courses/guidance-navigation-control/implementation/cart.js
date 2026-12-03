import { correctPosition, limitSymmetric } from '../labs/models.js';

const period = 0.1; // s
const timeConstant = 0.5; // s
const target = 4; // m along the aisle
const referenceSpeed = 0.5; // m/s
const maxCommand = 0.75; // m/s
const sampleCount = 140;
const processVariance = 0.0004; // m² per tick
const fixVariance = 0.01; // m²
const fixOffsets = [0.03, -0.02, 0.02, -0.01, 0.01]; // m, deterministic test fixture

// A constant speed command gives an exact speed and displacement over the held interval.
export function advanceCart(position, speed, command, eulerSubsteps) {
  if (eulerSubsteps === undefined) {
    const change = -Math.expm1(-period / timeConstant);
    return {
      position: position + command * period + (speed - command) * timeConstant * change,
      speed: speed + (command - speed) * change,
    };
  }

  const step = period / eulerSubsteps;
  for (let index = 0; index < eulerSubsteps; index++) {
    position += step * speed;
    speed += step * (command - speed) / timeConstant;
  }
  return { position, speed };
}

/**
 * Civil cart on a straight aisle with no obstacles. Simulated truth is used
 * only to synthesise observations and score performance. The estimator uses
 * a scalar independent-noise model even though the odometry has a fixed bias
 * in this fixture, so variance is not an empirical error bound.
 */
export function inspectionReplay({ useFixes = true, odometryBias = 0.035, eulerSubsteps } = {}) {
  if (eulerSubsteps !== undefined && (!Number.isInteger(eulerSubsteps) || eulerSubsteps < 1)) {
    throw new RangeError('Euler substeps must be a positive integer.');
  }
  const trace = [];
  let position = 0;
  let speed = 0;
  let estimate = 0;
  let variance = 0.04;
  let fix = null;
  let fixCount = 0;
  let peakCommand = 0;

  for (let tick = 0; tick <= sampleCount; tick++) {
    const time = tick / 10;
    const reference = Math.min(target, referenceSpeed * time);
    const feedforward = reference < target ? referenceSpeed : 0;
    const requested = tick < sampleCount ? feedforward + 1.4 * (reference - estimate) : null;
    const applied = requested === null ? null : limitSymmetric(requested, maxCommand);
    trace.push({ time, reference, position, speed, estimate, variance, fix, requested, applied });
    if (applied === null) break;
    peakCommand = Math.max(peakCommand, Math.abs(applied));

    const next = advanceCart(position, speed, applied, eulerSubsteps);
    estimate += next.position - position + odometryBias * period;
    variance += processVariance;
    ({ position, speed } = next);

    // A fixed marker would be available every 2 s, with an outage in [4 s, 8 s).
    const nextTick = tick + 1;
    fix = null;
    if (useFixes && nextTick % 20 === 0 && (nextTick < 40 || nextTick >= 80)) {
      fix = position + fixOffsets[fixCount % fixOffsets.length];
      ({ estimate, variance } = correctPosition(estimate, variance, fix, fixVariance));
      fixCount++;
    }
  }

  const finalError = Math.abs(target - position);
  return {
    trace,
    metrics: { finalError, peakCommand, fixCount, passes: finalError <= 0.10 && peakCommand <= maxCommand },
  };
}

export function replayCsv(trace) {
  const columns = ['time', 'reference', 'position', 'speed', 'estimate', 'variance', 'fix', 'requested', 'applied'];
  return [columns.join(','), ...trace.map(row => columns.map(column => row[column]).join(','))].join('\n');
}
