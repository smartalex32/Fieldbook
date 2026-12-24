import { normalSampler } from './noise.js';

// One-epoch additive model z = h(p) + n, h(p) = p². Position is in m,
// observations in m² and observation variance in m⁴. All spreads are
// positive throughout the lab's declared control ranges.
export function extendedUpdate(mean, variance, reading, noiseVariance) {
  const predictedReading = mean ** 2;
  const slope = 2 * mean;
  const innovationVariance = slope ** 2 * variance + noiseVariance;
  const gain = variance * slope / innovationVariance;
  return {
    predictedReading,
    innovationVariance,
    gain,
    mean: mean + gain * (reading - predictedReading),
    variance: (1 - gain * slope) ** 2 * variance + gain ** 2 * noiseVariance,
  };
}

export function unscentedUpdate(mean, variance, reading, noiseVariance) {
  const offset = Math.sqrt(3 * variance);
  const points = [mean, mean + offset, mean - offset];
  const weights = [2 / 3, 1 / 6, 1 / 6];
  const readings = points.map(point => point ** 2);
  const predictedReading = readings.reduce((sum, value, i) => sum + weights[i] * value, 0);
  const innovationVariance = readings.reduce((sum, value, i) =>
    sum + weights[i] * (value - predictedReading) ** 2, noiseVariance);
  const crossCovariance = readings.reduce((sum, value, i) =>
    sum + weights[i] * (points[i] - mean) * (value - predictedReading), 0);
  const gain = crossCovariance / innovationVariance;
  return {
    predictedReading,
    innovationVariance,
    gain,
    mean: mean + gain * (reading - predictedReading),
    variance: variance - gain ** 2 * innovationVariance,
  };
}

// Equal-weight samples from a predicted Gaussian, reweighted by the
// observed reading. The likelihood normaliser is common to all particles.
export function particleUpdate(mean, spread, reading, readingSpread, count, seed = 29) {
  const normal = normalSampler(seed);
  const positions = Array.from({ length: count }, () => mean + spread * normal());
  const logWeights = positions.map(position => -0.5 * ((reading - position ** 2) / readingSpread) ** 2);
  const largest = Math.max(...logWeights);
  const weights = logWeights.map(logWeight => Math.exp(logWeight - largest));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const particles = positions.map((position, i) => ({ position, weight: weights[i] / total }));
  const inverseEffectiveCount = particles.reduce((sum, particle) => sum + particle.weight ** 2, 0);
  const positiveMass = particles.reduce((sum, particle) => sum + (particle.position > 0 ? particle.weight : 0), 0);
  return { particles, effectiveCount: 1 / inverseEffectiveCount, positiveMass };
}

export function weightedHistogram(particles, min, max, binCount) {
  const width = (max - min) / binCount;
  const masses = Array(binCount).fill(0);
  for (const { position, weight } of particles) {
    if (position < min || position > max) continue;
    const bin = Math.min(binCount - 1, Math.floor((position - min) / width));
    masses[bin] += weight;
  }
  return masses.map((mass, i) => ({ start: min + i * width, width, density: mass / width }));
}

/**
 * Posterior density of position on a fine grid, from the Gaussian prior and the squared-offset reading.
 * This is the shape that each filter tries to approximate. Returns [position, density] pairs.
 */
export function exactPosterior(mean, variance, reading, noiseVariance, [min, max], count = 640) {
  const step = (max - min) / count;
  const rows = Array.from({ length: count + 1 }, (_, index) => {
    const position = min + index * step;
    return [position, -((position - mean) ** 2) / (2 * variance) - (reading - position ** 2) ** 2 / (2 * noiseVariance)];
  });
  const largest = Math.max(...rows.map(row => row[1]));
  const heights = rows.map(row => Math.exp(row[1] - largest));
  const area = heights.reduce((sum, height) => sum + height, 0) * step;
  return rows.map(([position], index) => [position, heights[index] / area]);
}
