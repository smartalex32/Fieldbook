import { conicState, dot, integrate, norm, subtract } from './orbit-model.js';

// Resolve the separation along the moving tangent to the unperturbed circle.
export function speedOffsets(duration) {
  const circle = conicState({ periapsis: 7e6, eccentricity: 0 });
  const [vx, vy, vz] = circle.velocity;
  const shifted = { ...circle, velocity: [vx, vy + 0.1, vz] };
  const reference = integrate(circle, duration, 10).samples;
  return integrate(shifted, duration, 10).samples.map(({ elapsed, position }, i) => {
    const state = reference[i];
    return [elapsed, dot(subtract(position, state.position), state.velocity) / norm(state.velocity)];
  });
}

// Distances are in metres. For the local fit the east coordinate stays fixed.
export const upCorrection = residual => residual / 0.8;

export function driftSpread(seconds) {
  const initial = 20, motion = seconds * 0.1;
  return { initial, motion, combined: Math.hypot(initial, motion) };
}

export function weightedMean(readings) {
  const weights = readings.map(([, spread]) => spread ** -2);
  const total = weights.reduce((a,b)=>a+b,0);
  return readings.reduce((sum,[value],i)=>sum+value*weights[i],0)/total;
}
