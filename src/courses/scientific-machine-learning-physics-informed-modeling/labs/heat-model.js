// Synthetic one-metre strip. Temperature is excess above the fixed mount
// temperature (K), position is in metres, time in seconds, alpha in m²/s.
export const stripLength = 1;
export const referenceAlpha = 0.1;
export const heatSeed = 42;
export const fundamentalWavenumberSquared = (Math.PI / stripLength) ** 2;

export function sineMode(x, index = 1) {
  return x === 0 || x === stripLength ? 0 : Math.sin(index * Math.PI * x / stripLength);
}

export function uniformGrid(intervals) {
  return Array.from({ length: intervals + 1 }, (_, index) => index * stripLength / intervals);
}

export function exactTemperature(x, time, alpha, modes = [1]) {
  return modes.reduce((sum, amplitude, index) => {
    const mode = index + 1;
    return sum + amplitude * Math.exp(-alpha * time * fundamentalWavenumberSquared * mode ** 2) * sineMode(x, mode);
  }, 0);
}

// The controlled lab uses interval counts 10–40 and nonnegative time/alpha.
// Choose Fo <= 1/4, below the stability ceiling of 1/2. Round step count
// upward and shorten every step as needed to land at the requested time.
export function finiteDifference(time, alpha, intervals, modes = [1]) {
  const x = uniformGrid(intervals);
  const spacing = stripLength / intervals;
  const steps = time === 0 || alpha === 0 ? 0 : Math.max(1, Math.ceil(4 * alpha * time / spacing ** 2 - 1e-12));
  const stepSize = steps === 0 ? 0 : time / steps;
  const diffusionNumber = alpha * stepSize / spacing ** 2;
  let values = x.map(position => exactTemperature(position, 0, alpha, modes));
  let next = new Float64Array(x.length);

  for (let step = 0; step < steps; step += 1) {
    for (let i = 1; i < intervals; i += 1) {
      next[i] = values[i] + diffusionNumber * (values[i - 1] - 2 * values[i] + values[i + 1]);
    }
    [values, next] = [next, values];
  }
  return { x, values: Array.from(values), steps, stepSize, diffusionNumber, updates: steps * (intervals - 1) };
}

export function rms(values) {
  return Math.sqrt(dot(values, values) / values.length);
}

export function dot(a, b) {
  return a.reduce((sum, value, index) => sum + value * b[index], 0);
}

export function rmsError(predicted, reference) {
  return rms(predicted.map((value, index) => value - reference[index]));
}

// Fixed reproducible 32-bit linear congruential generator. Outputs are uniform
// on [0, 1) for the exercise. They do not model any real sensor distribution.
export function seededUniform(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

// Cholesky factorization of the small, symmetric positive-definite systems in
// the GP fit and regularized residual least-squares fit.
export function factorPositiveDefinite(matrix) {
  const lower = matrix.map(row => row.map(() => 0));
  for (let i = 0; i < matrix.length; i += 1) {
    for (let j = 0; j <= i; j += 1) {
      const remainder = matrix[i][j] - dot(lower[i].slice(0, j), lower[j]);
      lower[i][j] = i === j ? Math.sqrt(remainder) : remainder / lower[j][j];
    }
  }
  return lower;
}

export function forwardSubstitute(lower, vector) {
  const result = vector.map(() => 0);
  for (let i = 0; i < lower.length; i += 1) {
    result[i] = (vector[i] - dot(lower[i], result)) / lower[i][i];
  }
  return result;
}

export function solveFactored(lower, vector) {
  const result = forwardSubstitute(lower, vector);
  for (let i = lower.length - 1; i >= 0; i -= 1) {
    for (let j = i + 1; j < lower.length; j += 1) {
      result[i] -= lower[j][i] * result[j];
    }
    result[i] /= lower[i][i];
  }
  return result;
}
