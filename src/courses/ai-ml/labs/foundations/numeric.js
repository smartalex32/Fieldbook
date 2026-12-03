export function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return (state + 0.5) / 4294967296;
  };
}

export function gaussian(uniform) {
  return Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());
}

export function linspace(min, max, size) {
  return Array.from({ length: size }, (_, i) => min + (max - min) * i / (size - 1));
}

export function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function dot(a, b) {
  return a.reduce((sum, value, i) => sum + value * b[i], 0);
}

export function distanceSquared(a, b) {
  return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
}

export function quadraticForm([x, y], [a, b, c]) {
  return a * x * x + 2 * b * x * y + c * y * y;
}

export function covarianceEigenvalues([a, b, c]) {
  const radius = Math.hypot(a - c, 2 * b);
  return [(a + c + radius) / 2, (a + c - radius) / 2];
}

// Cholesky solve for the positive-definite, ridge-stabilized normal equations.
export function solvePositive(matrix, target) {
  const size = target.length;
  const lower = Array.from({ length: size }, () => Array(size).fill(0));
  for (let i = 0; i < size; i++) {
    for (let j = 0; j <= i; j++) {
      let value = matrix[i][j];
      for (let k = 0; k < j; k++) value -= lower[i][k] * lower[j][k];
      lower[i][j] = i === j ? Math.sqrt(value) : value / lower[j][j];
    }
  }
  const result = target.slice();
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < i; j++) result[i] -= lower[i][j] * result[j];
    result[i] /= lower[i][i];
  }
  for (let i = size - 1; i >= 0; i--) {
    for (let j = i + 1; j < size; j++) result[i] -= lower[j][i] * result[j];
    result[i] /= lower[i][i];
  }
  return result;
}
