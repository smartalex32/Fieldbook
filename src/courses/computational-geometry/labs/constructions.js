// Coordinates are metres, except for dimensionless interpolation fractions.
export const rectangle = (x, y, w, h) => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
export const floor = [
  [0, 0],
  [4, 0],
  [4, 2],
  [2, 2],
  [2, 4],
  [0, 4],
];
export const square = rectangle(-3, -3, 6, 6);
export const hole = rectangle(-1, -1, 2, 2);
// The samples form two straight sides, so at most one split is needed.
// Keep centimetres until after the comparison at the tolerance boundary.
export function surveyWall(toleranceCm) {
  const heights = [0, 6, 12, 6, 0];
  const samples = heights.map((h, i) => [i / 5, h / 100]);
  const split = toleranceCm < heights[2];
  const chosen = split ? [samples[0], samples[2], samples[4]] : [samples[0], samples[4]];
  return { samples, chosen, split, remainingGap: split ? 0 : heights[2] / 100 };
}

export const sitesAt = (height) => [
  [-2, -2],
  [2, -2],
  [2, 2],
  [-2, height],
];
export const saddleCorners = rectangle(0, 0, 1, 1);
export const saddleValues = [2, -1, 3, -6];

export const blend = (a, b, t) => a.map((v, i) => v + t * (b[i] - v));
export const sample = (fn, n = 80) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));

export function rail(x) {
  const t = x / 4;
  const foot = [x, 0];
  const closest = [4 * Math.min(1, Math.max(0, t)), 0];
  return { t, foot, closest, point: [x, 3], length: Math.hypot(x - closest[0], 3) };
}

export function plots(x) {
  const width = Math.max(0, 4 - x);
  return {
    first: rectangle(0, 0, 4, 3),
    second: rectangle(x, 1, 4, 3),
    common: rectangle(x, 1, width, 2),
    area: width * 2,
    kind: x > 4 ? 'Disjoint' : x === 4 ? 'Shared edge' : 'Shared area',
  };
}

export const controls = [
  [0, 0],
  [2, 2],
  [4, 0],
];
export function quadratic(t) {
  const left = blend(controls[0], controls[1], t);
  const right = blend(controls[1], controls[2], t);
  return { left, right, point: blend(left, right, t) };
}

export function quarterCircle(t) {
  const a = (1 - t) ** 2,
    b = Math.SQRT2 * t * (1 - t),
    c = t * t;
  return [(a + b) / (a + b + c), (b + c) / (a + b + c)];
}

// Use centimetres for the comparisons so contact at 15 cm is exact.
export function doorway(marginCm, widthCm = 140) {
  const inset = 55 + marginCm;
  const spare = widthCm - 2 * inset;
  return {
    width: widthCm / 100,
    inset: inset / 100,
    spare: spare / 100,
    kind: spare > 0 ? 'Open' : spare === 0 ? 'Touching' : 'Blocked',
  };
}

export function triangleAreas([a, b, c], p) {
  const area = ([x, y], [u, v], [s, t]) => ((u - x) * (t - y) - (v - y) * (s - x)) / 2;
  const total = area(a, b, c);
  const parts = [area(p, b, c), area(a, p, c), area(a, b, p)];
  return { total, parts, weights: parts.map((v) => v / total) };
}

export const oblique = ([x, y, z = 0]) => [x - y * 0.55, z + y * 0.45];
export function gapProfile(x) {
  return Math.abs(x) <= 1 ? 0.2 * (1 - x * x) : -0.25 * (Math.abs(x) - 1) ** 2;
}
