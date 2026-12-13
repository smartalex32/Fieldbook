export const xDomain = [-1.5, 1.5];
export const yDomain = [-1, 1];

export const surfaces = {
  bowl: {
    label: 'Quadratic bowl',
    value: (x, y) => x ** 2 + 2 * y ** 2,
    gradient: (x, y) => [2 * x, 4 * y],
    minimum: [0, 0, 0],
    stationary: [{ point: [0, 0], kind: 'global' }],
  },
  wells: {
    label: 'Unequal double well',
    value: (x, y) => (x ** 2 - 1) ** 2 + x ** 3 / 3 - x + 2 * y ** 2,
    gradient: (x, y) => [(x ** 2 - 1) * (4 * x + 1), 4 * y],
    minimum: [1, 0, -2 / 3],
    // The x-gradient vanishes at x = ±1 and x = −1/4. At −1/4 the curvature in x is negative.
    stationary: [
      { point: [1, 0], kind: 'global' },
      { point: [-1, 0], kind: 'local' },
      { point: [-0.25, 0], kind: 'saddle' },
    ],
  },
};

// Normalised coordinates. An off-window proposal stops the drawing;
// it does not change the domain of the analytic optimisation.
export function descend(surface, start, stepSize, stepBudget) {
  const { value, gradient, minimum } = surfaces[surface];
  const path = [start];
  let status = 'Step limit';
  for (let step = 0; step < stepBudget; step++) {
    const [x, y] = path.at(-1);
    const [dx, dy] = gradient(x, y);
    if (Math.hypot(dx, dy) <= 1e-5) break;
    const nextX = x - stepSize * dx;
    const nextY = y - stepSize * dy;
    if (nextX < xDomain[0] || nextX > xDomain[1] || nextY < yDomain[0] || nextY > yDomain[1]) {
      status = 'Proposed point left the plot';
      break;
    }
    path.push([nextX, nextY]);
  }
  const end = path.at(-1);
  const gradientNorm = Math.hypot(...gradient(...end));
  if (gradientNorm <= 1e-5) status = 'Near stationary';
  return { path, status, gradientNorm, value: value(...end), minimum };
}

// Name the stationary point the search stopped at, if any, so a saddle is never reported as a minimum.
export function stoppingPoint(surface, result, radius = 0.02) {
  if (result.status !== 'Near stationary') return null;
  const [x, y] = result.path.at(-1);
  return surfaces[surface].stationary.find(({ point: [u, v] }) => Math.hypot(x - u, y - v) <= radius) ?? null;
}
