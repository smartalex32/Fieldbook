import { gaussian, mulberry32, toRadians } from './common.js';

export function lineOfSight({ east, north = 0, up, incidence, heading }) {
  const theta = toRadians(incidence);
  const psi = toRadians(heading);
  const vector = [-Math.sin(theta) * Math.cos(psi), Math.sin(theta) * Math.sin(psi), Math.cos(theta)];
  const contributions = vector.map((component, i) => component * [east, north, up][i]);
  return { vector, contributions, displacement: contributions.reduce((total, value) => total + value, 0) };
}

const basis = (time, annual) => annual ? [1, time, Math.sin(2 * Math.PI * time), Math.cos(2 * Math.PI * time)] : [1, time];
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);

export function fitMotion(samples, annual) {
  const columns = samples.map(({ time }) => basis(time, annual));
  const size = annual ? 4 : 2;
  if (samples.length < size) return null;
  const matrix = Array.from({ length: size }, (_, i) => [
    ...Array.from({ length: size }, (_, j) => columns.reduce((sum, row) => sum + row[i] * row[j], 0)),
    columns.reduce((sum, row, n) => sum + row[i] * samples[n].observed, 0),
  ]);
  for (let i = 0; i < size; i++) {
    const pivot = matrix.reduce((best, row, j) => j >= i && Math.abs(row[i]) > Math.abs(matrix[best][i]) ? j : best, i);
    if (Math.abs(matrix[pivot][i]) < 1e-10) return null;
    [matrix[pivot], matrix[i]] = [matrix[i], matrix[pivot]];
    const scale = matrix[i][i];
    matrix[i] = matrix[i].map(value => value / scale);
    for (let j = 0; j < size; j++) {
      if (i === j) continue;
      const factor = matrix[j][i];
      matrix[j] = matrix[j].map((value, k) => value - factor * matrix[i][k]);
    }
  }
  const coefficients = matrix.map(row => row[size]);
  const fitted = columns.map(row => dot(row, coefficients));
  const rms = Math.sqrt(samples.reduce((sum, { observed }, i) => sum + (observed - fitted[i]) ** 2, 0) / samples.length);
  return { fitted, velocity: coefficients[1], annualAmplitude: annual ? Math.hypot(coefficients[2], coefficients[3]) : null, rms };
}

export function motionSeries({ velocity, season, noise, cycleError, wavelength, seed = 1515 }) {
  const random = mulberry32(seed);
  const steps = 61;
  const cycleMm = wavelength * 1000 / 2;
  const referenceNoise = noise * gaussian(random);
  return Array.from({ length: steps }, (_, i) => {
    const time = i * 12 / 365.25;
    const truth = velocity * time + season * Math.sin(2 * Math.PI * time);
    const residual = i === 0 ? 0 : noise * gaussian(random) - referenceNoise;
    const error = cycleError && i >= 30 ? cycleMm : 0;
    return { time, truth, observed: truth + residual + error };
  });
}
