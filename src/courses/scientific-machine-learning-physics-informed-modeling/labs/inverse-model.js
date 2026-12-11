import { heatSeed, referenceAlpha, seededUniform, fundamentalWavenumberSquared } from './heat-model.js';

export const minAlpha = 0.02;
export const maxAlpha = 0.22;
const candidateCount = 101;
const random = seededUniform(heatSeed);
const readingFractions = [2 * random() - 1, 2 * random() - 1];

// Sensor at x = 0.5 m. Optional second sample is at twice the first time.
// Unknown starting amplitude is profiled over [0.2, 2] K for each candidate.
export function inverseEstimate(time, noiseBound, fitAmplitude = false, secondSample = false) {
  const times = secondSample ? [time, 2 * time] : [time];
  const observations = times.map((t, i) => Math.exp(-referenceAlpha * t * fundamentalWavenumberSquared) + noiseBound * readingFractions[i]);
  const evaluate = alpha => {
    const factors = times.map(t => Math.exp(-alpha * t * fundamentalWavenumberSquared));
    const cross = factors.reduce((total, v, i) => total + v * observations[i], 0);
    const squares = factors.reduce((total, v) => total + v ** 2, 0);
    const amplitude = fitAmplitude ? Math.max(0.2, Math.min(2, cross / squares)) : 1;
    const y = factors.reduce((total, v, i) => total + (amplitude * v - observations[i]) ** 2, 0) / factors.length;
    return { x: alpha, y, amplitude };
  };
  const losses = Array.from({ length: candidateCount }, (_, i) =>
    evaluate(minAlpha + i * (maxAlpha - minAlpha) / (candidateCount - 1)),
  );
  const observation = observations[0];
  const sensitivity = -fundamentalWavenumberSquared * time * Math.exp(-referenceAlpha * time * fundamentalWavenumberSquared);
  const shared = { observation, observations, times, losses, sensitivity };
  if (time === 0) {
    // At zero elapsed time each decay factor is one. Profiling therefore
    // returns the same bounded mean amplitude at every trial diffusivity.
    const { amplitude, y: minimumLoss } = losses[0];
    return {
      ...shared, estimate: null, amplitude, minimumLoss,
      status: fitAmplitude
        ? 'Time-zero readings estimate the starting amplitude. Diffusivity is unavailable.'
        : 'Diffusivity is unavailable at time zero. The starting amplitude is known.',
    };
  }
  if (fitAmplitude) {
    const best = losses.reduce((prior, candidate) => candidate.y < prior.y ? candidate : prior);
    const tied = losses.filter(candidate => candidate.y - best.y < 1e-12);
    if (tied.length > 1) {
      return { ...shared, estimate: null, tied, status: 'Several parameter pairs fit equally well' };
    }
    const atLimit = best === losses[0] || best === losses.at(-1) || best.amplitude === 0.2 || best.amplitude === 2;
    return {
      ...shared, estimate: best.x, amplitude: best.amplitude, minimumLoss: best.y,
      status: atLimit ? 'Best grid fit hits a search bound' : 'Best fit on the diffusivity grid',
    };
  }
  // One known-amplitude sample has an analytic inverse. For two samples use
  // the same discrete sweep as for the profiled fit.
  const rawEstimate = fitReading(time, observation) ?? Infinity;
  const best = secondSample
    ? losses.reduce((prior, candidate) => candidate.y < prior.y ? candidate : prior)
    : evaluate(Math.max(minAlpha, Math.min(maxAlpha, rawEstimate)));
  return {
    ...shared, estimate: best.x, amplitude: best.amplitude, minimumLoss: best.y,
    status: best.x <= minAlpha || best.x >= maxAlpha ? 'Best fit hits search bound' : secondSample ? 'Best fit on the diffusivity grid' : 'Interior fit',
  };
}

export function fitReading(time, measured) {
  return time > 0 && measured > 0 ? -Math.log(measured) / (fundamentalWavenumberSquared * time) : null;
}

export function scalarAssimilation(forecast, forecastVariance, reading, measurementVariance) {
  const gain = forecastVariance / (forecastVariance + measurementVariance);
  return { gain, estimate: forecast + gain * (reading - forecast), variance: (1 - gain) * forecastVariance };
}
