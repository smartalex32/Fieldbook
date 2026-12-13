export function alertOutcomes(prevalence, sensitivity, falsePositiveRate, checks = 10_000) {
  const faulty = checks * prevalence;
  const healthy = checks - faulty;
  const trueAlerts = faulty * sensitivity;
  const falseAlerts = healthy * falsePositiveRate;
  const alerts = trueAlerts + falseAlerts;
  return { faulty, healthy, trueAlerts, falseAlerts, alerts, posterior: alerts === 0 ? null : trueAlerts / alerts };
}

// Work outwards from the mode with relative masses, then normalise.
// This avoids starting a recurrence with a tiny or underflowed tail.
export function binomialMasses(n, p) {
  const masses = Array(n + 1).fill(0);
  if (p === 0 || p === 1) {
    masses[p === 0 ? 0 : n] = 1;
    return masses;
  }
  const mode = Math.floor((n + 1) * p);
  masses[mode] = 1;
  for (let k = mode; k > 0; k--) {
    masses[k - 1] = masses[k] * k / (n - k + 1) * ((1 - p) / p);
  }
  for (let k = mode; k < n; k++) {
    masses[k + 1] = masses[k] * (n - k) / (k + 1) * (p / (1 - p));
  }
  const total = masses.reduce((sum, mass) => sum + mass, 0);
  return masses.map(mass => mass / total);
}

export function proportionStandardError(n, p) {
  return Math.sqrt(p * (1 - p) / n);
}

export const baseline = [[1, 3], [2, 5], [3, 8], [4, 9], [5, 11]];

export function fitLine(points) {
  if (points.length < 2) return null;
  const n = points.length;
  const meanX = points.reduce((sum, [x]) => sum + x, 0) / n;
  const meanY = points.reduce((sum, [, y]) => sum + y, 0) / n;
  const spreadX = points.reduce((sum, [x]) => sum + (x - meanX) ** 2, 0);
  if (spreadX === 0) return null;
  const crossDeviation = points.reduce((sum, [x, y]) => sum + (x - meanX) * (y - meanY), 0);
  const slope = crossDeviation / spreadX;
  return { slope, intercept: meanY - slope * meanX };
}

// With an intercept, the added row's leverage is its diagonal entry in the hat matrix.
export const baselineFit = fitLine(baseline);
export const predict = (line, load) => line.intercept + line.slope * load;

export function calibrationInfluence(load, offset) {
  const reading = predict(baselineFit, load) + offset;
  const observations = [...baseline, [load, reading]];
  const updated = fitLine(observations);
  const mean = observations.reduce((sum, [x]) => sum + x, 0) / observations.length;
  const spread = observations.reduce((sum, [x]) => sum + (x - mean) ** 2, 0);
  const leverage = 1 / observations.length + (load - mean) ** 2 / spread;
  return {
    reading, updated, leverage,
    slopeChange: updated.slope - baselineFit.slope,
    residual: reading - predict(updated, load),
  };
}
