import {
  dot, exactTemperature, factorPositiveDefinite, forwardSubstitute, heatSeed,
  seededUniform, sineMode, solveFactored, uniformGrid,
} from './heat-model.js';

export const nominalModes = [1, 0.65];
export const shiftedModes = [1, 0.65, 0.8];
export const trainingTime = 0.5;
export const trainingAlphas = [0.04, 0.06, 0.08, 0.10, 0.12, 0.14, 0.16];
// Diffusivity advances by 0.01 m²/s and time by 0.1 s, so every
// supported product is a multiple of 0.001 m². Snap away binary roundoff.
const productCoordinate = (alpha, time) => Math.round(alpha * time * 1000) / 1000;
export const trainingDomain = trainingAlphas.map(alpha => productCoordinate(alpha, trainingTime));
const trainingGrid = uniformGrid(20);

// The sampled snapshots lie in a known two-mode span. Compute the training
// covariance in that span (equivalent to a grid covariance in exact arithmetic).
const sampledModes = [1, 2].map(k => trainingGrid.map(x => sineMode(x, k)));
const projections = trainingAlphas.map(alpha => {
  const snapshot = trainingGrid.map(x => exactTemperature(x, trainingTime, alpha, nominalModes));
  return sampledModes.map(mode => dot(snapshot, mode) / dot(mode, mode));
});
const [aa, ab, bb] = [[0, 0], [0, 1], [1, 1]].map(([i, j]) =>
  projections.reduce((sum, coefficient) => sum + coefficient[i] * coefficient[j], 0),
);
const angle = 0.5 * Math.atan2(2 * ab, aa - bb);
const basis = [[Math.cos(angle), Math.sin(angle)], [-Math.sin(angle), Math.cos(angle)]];
const coefficients = projections.map(snapshot => basis.map(mode => dot(snapshot, mode)));
const explainedFraction = (aa + bb + Math.hypot(aa - bb, 2 * ab)) / (2 * (aa + bb));

function podSurrogate(x, query, rank) {
  // Fit a separate piecewise-linear coefficient rule after the basis fit.
  // Extend the nearest segment beyond its range to make extrapolation visible.
  const interval = trainingDomain.findIndex(z => z > query) - 1;
  const left = query >= trainingDomain.at(-1) ? trainingDomain.length - 2 : Math.max(0, interval);
  const fraction = (query - trainingDomain[left]) / (trainingDomain[left + 1] - trainingDomain[left]);
  const spatial = [sineMode(x), sineMode(x, 2)];
  return basis.slice(0, rank).reduce((value, mode, i) => {
    const coefficient = coefficients[left][i] + fraction * (coefficients[left + 1][i] - coefficients[left][i]);
    return value + coefficient * dot(mode, spatial);
  }, 0);
}

const signalSd = 0.3;
export const noiseSd = 0.01;
const lengthScale = 0.018; // m² on alpha × time
const priorMean = 0.6; // K
const covariance = (a, b) => signalSd ** 2 * Math.exp(-0.5 * ((a - b) / lengthScale) ** 2);

const random = seededUniform(heatSeed);
export const midpointTraining = trainingDomain.map((z, i) => ({
  z,
  // Uniform input error with this standard deviation. GP likelihood models
  // the scatter as Gaussian with the same variance.
  value: exactTemperature(0.5, trainingTime, trainingAlphas[i], nominalModes)
    + Math.sqrt(3) * noiseSd * (2 * random() - 1),
}));
const lower = factorPositiveDefinite(trainingDomain.map((z, i) =>
  trainingDomain.map((other, j) => covariance(z, other) + (i === j ? noiseSd ** 2 : 0)),
));
const weights = solveFactored(lower, midpointTraining.map(({ value }) => value - priorMean));

export function midpointGp(z) {
  const k = trainingDomain.map(trainingZ => covariance(z, trainingZ));
  const projected = forwardSubstitute(lower, k);
  const mean = priorMean + dot(k, weights);
  const latentSd = Math.sqrt(Math.max(0, signalSd ** 2 - dot(projected, projected)));
  return { mean, latentSd, observationSd: Math.hypot(latentSd, noiseSd) };
}

export function surrogateComparison({ alpha, time, rank, shifted }) {
  const modes = shifted ? shiftedModes : nominalModes;
  const x = trainingGrid;
  const exact = x.map(position => exactTemperature(position, time, alpha, modes));
  const z = productCoordinate(alpha, time);
  const reduced = x.map(position => podSurrogate(position, z, rank));
  const withinRange = z >= trainingDomain[0] && z <= trainingDomain.at(-1);
  return { x, exact, reduced, modes, z, withinRange, explainedFraction, gp: midpointGp(z) };
}
