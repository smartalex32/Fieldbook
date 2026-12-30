// Continuous workload mix in batches, with capacities in hours and score in points.
const tolerance = 1e-9;

function intersection({ a, b, limit }, other) {
  const determinant = a * other.b - b * other.a;
  if (determinant === 0) return null;
  return [
    (limit * other.b - b * other.limit) / determinant || 0,
    (a * other.limit - limit * other.a) / determinant || 0,
  ];
}

export function evaluateMix({ capacity, minimum, maxRepairs = 8, inspectionValue }) {
  const rows = [
    { id: 'inspection-domain', a: -1, b: 0, limit: 0 },
    { id: 'repair-domain', a: 0, b: -1, limit: 0 },
    { id: 'operator', a: 2, b: 1, limit: 8 },
    { id: 'instrument', a: 1, b: 2, limit: capacity },
  ];
  // At their neutral settings these controls add no limit beyond the existing rows.
  if (minimum > 0) rows.push({ id: 'minimum', a: -1, b: -1, limit: -minimum });
  if (maxRepairs < 8) rows.push({ id: 'repair-limit', a: 0, b: 1, limit: maxRepairs });
  const objective = { id: 'objective', a: inspectionValue, b: 2 };
  const vertices = [];
  for (const [index, row] of rows.entries()) {
    for (const other of rows.slice(index + 1)) {
      const point = intersection(row, other);
      if (!point) continue;
      const [x, y] = point;
      const feasible = rows.every(({ a, b, limit }) => a * x + b * y <= limit + tolerance);
      const duplicate = vertices.some(([u, v]) => Math.hypot(x - u, y - v) <= tolerance);
      if (feasible && !duplicate) vertices.push(point);
    }
  }
  if (!vertices.length) return { rows, objective, vertices, maximizers: [], score: null };

  const centreX = vertices.reduce((total, [x]) => total + x, 0) / vertices.length;
  const centreY = vertices.reduce((total, [, y]) => total + y, 0) / vertices.length;
  const angle = ([x, y]) => Math.atan2(y - centreY, x - centreX);
  vertices.sort((left, right) => angle(left) - angle(right));

  const value = ([x, y]) => objective.a * x + objective.b * y;
  const score = Math.max(...vertices.map(value));
  return { rows, objective, vertices, maximizers: vertices.filter(p => score - value(p) <= tolerance), score };
}

// Classify the feasible set by its dimension: empty, a single point, a segment or an area.
export function regionShape(vertices) {
  if (!vertices.length) return 'empty';
  if (vertices.length === 1) return 'point';
  const [[x0, y0], [x1, y1]] = vertices;
  const collinear = vertices.every(([x, y]) => Math.abs((x1 - x0) * (y - y0) - (y1 - y0) * (x - x0)) <= 1e-7);
  return collinear ? 'segment' : 'polygon';
}

// Include nonnegativity whenever an optimal quantity is zero.
export function bindingRows(rows, [x, y]) {
  return rows.filter(({ a, b, limit }) => Math.abs(a * x + b * y - limit) <= 1e-7)
    .map(({ id }) => id);
}

// The largest total x + y allowed by the capacity rows alone, which certifies an empty region.
export function largestTotal({ capacity, maxRepairs = 8 }) {
  const { vertices } = evaluateMix({ capacity, minimum: 0, maxRepairs, inspectionValue: 2 });
  return Math.max(...vertices.map(([x, y]) => x + y));
}

// Maximise 3x + 2y + weight * sum(log(slack)) for the two eight-hour limits
// and x, y > 0. A damped Newton step keeps all four slacks positive.
export function barrierPlan(weight) {
  let x = 1, y = 1;
  const value = (u, v) => {
    const product = u * v * (8 - 2 * u - v) * (8 - u - 2 * v);
    return Math.min(u, v, 8 - 2 * u - v, 8 - u - 2 * v) > 0
      ? 3 * u + 2 * v + weight * Math.log(product) : -Infinity;
  };
  for (let i = 0; i < 50; i++) {
    const a = 1 / (8 - 2 * x - y), b = 1 / (8 - x - 2 * y);
    const gx = 3 + weight * (1 / x - 2 * a - b);
    const gy = 2 + weight * (1 / y - a - 2 * b);
    if (Math.hypot(gx, gy) < 1e-7) return [x, y];
    // Solve the two equations with the negative Hessian.
    const xx = weight * (1 / x ** 2 + 4 * a ** 2 + b ** 2);
    const xy = weight * 2 * (a ** 2 + b ** 2);
    const yy = weight * (1 / y ** 2 + a ** 2 + 4 * b ** 2);
    const det = xx * yy - xy ** 2;
    const dx = (yy * gx - xy * gy) / det, dy = (xx * gy - xy * gx) / det;
    let step = 1;
    while (step > 1e-12 && value(x + step * dx, y + step * dy) < value(x, y)) step /= 2;
    x += step * dx;
    y += step * dy;
  }
  throw new Error('Workshop barrier did not converge');
}
