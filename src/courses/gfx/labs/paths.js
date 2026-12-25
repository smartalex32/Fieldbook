/** Catmull–Rom curve through waypoints. `u` runs from 0 to 1, with equal steps for each section. */
export function curvePoint(points, u) {
  const sections = points.length - 1;
  const index = Math.min(sections - 1, Math.floor(u * sections));
  const t = u * sections - index;
  const at = k => k < 0 ? points[0].map((value, axis) => 2 * value - points[1][axis]) : k > sections ? points[sections].map((value, axis) => 2 * value - points[sections - 1][axis]) : points[k];
  const [a, b, c, d] = [-1, 0, 1, 2].map(offset => at(index + offset));
  return b.map((_, axis) => 0.5 * (2 * b[axis] + (c[axis] - a[axis]) * t + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t ** 2 + (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t ** 3));
}

/** Straight lines through the same waypoints, with equal steps for each section. */
export function linePoint(points, u) {
  const sections = points.length - 1;
  const index = Math.min(sections - 1, Math.floor(u * sections));
  const t = u * sections - index;
  return points[index].map((value, axis) => value + t * (points[index + 1][axis] - value));
}

/** Table of travelled distance, and the inverse: the point at a share of the whole length. */
export function measurePath(points, path = curvePoint, count = 400) {
  const table = [{ u: 0, distance: 0, point: path(points, 0) }];
  for (let k = 1; k <= count; k += 1) {
    const point = path(points, k / count);
    const last = table[k - 1];
    table.push({ u: k / count, point, distance: last.distance + Math.hypot(...point.map((value, axis) => value - last.point[axis])) });
  }
  const length = table[count].distance;
  const parameterAt = share => {
    const goal = share * length;
    const next = table.findIndex(({ distance }) => distance >= goal);
    if (next <= 0) return 0;
    const [a, b] = [table[next - 1], table[next]];
    return a.u + (goal - a.distance) / (b.distance - a.distance || 1) * (b.u - a.u);
  };
  return { length, table, parameterAt, pointAt: share => path(points, parameterAt(share)) };
}

/** Heading in degrees between two headings. `short` takes the smaller turn. */
export function heading(from, to, t, short = true) {
  const turn = short ? ((to - from) % 360 + 540) % 360 - 180 : to - from;
  return ((from + t * turn) % 360 + 360) % 360;
}
