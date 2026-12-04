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
    { a: -1, b: 0, limit: 0 },
    { a: 0, b: -1, limit: 0 },
    { a: 2, b: 1, limit: 8 },
    { a: 1, b: 2, limit: capacity },
    { a: -1, b: -1, limit: -minimum },
    { a: 0, b: 1, limit: maxRepairs },
  ];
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
  if (!vertices.length) return { vertices, maximizers: [], score: null };

  const centreX = vertices.reduce((total, [x]) => total + x, 0) / vertices.length;
  const centreY = vertices.reduce((total, [, y]) => total + y, 0) / vertices.length;
  const angle = ([x, y]) => Math.atan2(y - centreY, x - centreX);
  vertices.sort((left, right) => angle(left) - angle(right));

  const value = ([x, y]) => inspectionValue * x + 2 * y;
  const score = Math.max(...vertices.map(value));
  return { vertices, maximizers: vertices.filter(p => score - value(p) <= tolerance), score };
}
