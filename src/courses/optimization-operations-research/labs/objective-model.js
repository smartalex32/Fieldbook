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

// Marching squares on a sampled grid. The contours are drawn for orientation; the oracle stays analytic.
export function contourPath(surface, level, x, y) {
  const nx = 60;
  const ny = 40;
  const sx = (xDomain[1] - xDomain[0]) / nx;
  const sy = (yDomain[1] - yDomain[0]) / ny;
  const at = (i, j) => surface.value(xDomain[0] + i * sx, yDomain[0] + j * sy);
  const lerp = (a, b, va, vb) => a + (level - va) / (vb - va) * (b - a);
  let d = '';
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      const x0 = xDomain[0] + i * sx;
      const y0 = yDomain[0] + j * sy;
      const v = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      const corners = [[x0, y0], [x0 + sx, y0], [x0 + sx, y0 + sy], [x0, y0 + sy]];
      const crossings = [];
      for (let k = 0; k < 4; k++) {
        const [a, b] = [k, (k + 1) % 4];
        if ((v[a] < level) !== (v[b] < level)) {
          crossings.push([lerp(corners[a][0], corners[b][0], v[a], v[b]), lerp(corners[a][1], corners[b][1], v[a], v[b])]);
        }
      }
      for (let k = 0; k + 1 < crossings.length; k += 2) {
        const [[ax, ay], [bx, by]] = [crossings[k], crossings[k + 1]];
        d += `M${x(ax).toFixed(1)} ${y(ay).toFixed(1)}L${x(bx).toFixed(1)} ${y(by).toFixed(1)}`;
      }
    }
  }
  return d;
}
