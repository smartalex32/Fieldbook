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
    { id: 'minimum', a: -1, b: -1, limit: -minimum },
    { id: 'repair-limit', a: 0, b: 1, limit: maxRepairs },
  ];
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
