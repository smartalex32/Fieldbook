// Direction of a small neighbourhood, line finding by random samples, and triangles between scattered points.
import { mulberry32, normal } from './ranging-models.js';

/** Section through a bank, in metres: flat, a rise of 2 m over 3 m, then flat again. */
export const bankHeight = x => 2 * Math.max(0, Math.min(1, (x - 4.5) / 3));
/** True tilt of that ground in degrees. */
export const bankTilt = x => x > 4.5 && x < 7.5 ? Math.atan2(2, 3) * 180 / Math.PI : 0;

/** Points measured every 0.1 m along the bank, with height noise in metres. */
export function bankPoints(noiseM, seed = 4) {
  const random = mulberry32(seed);
  return Array.from({ length: 121 }, (_, k) => [k / 10, bankHeight(k / 10) + noiseM * normal(random)]);
}

/** Points within `radius` of [x, z]. */
export const within = (points, [x, z], radius) => points.filter(([px, pz]) => Math.hypot(px - x, pz - z) <= radius);

/**
 * Centre, spread and directions of 2D points from their covariance matrix. `most` and `least` are variances in m².
 * `tiltDeg` is the direction of most spread, between −90° and 90° from level. The normal is square to it and points up.
 */
export function neighbourhood(points) {
  const n = points.length;
  const [mx, mz] = [0, 1].map(axis => points.reduce((sum, point) => sum + point[axis], 0) / n);
  let [xx, xz, zz] = [0, 0, 0];
  for (const [x, z] of points) {
    xx += (x - mx) ** 2 / n;
    xz += (x - mx) * (z - mz) / n;
    zz += (z - mz) ** 2 / n;
  }
  const middle = (xx + zz) / 2;
  const half = Math.hypot((xx - zz) / 2, xz);
  const tilt = 0.5 * Math.atan2(2 * xz, xx - zz);
  return { centre: [mx, mz], most: middle + half, least: Math.max(0, middle - half), tiltDeg: tilt * 180 / Math.PI, normal: [-Math.sin(tilt), Math.cos(tilt)] };
}

/** Section with 40 points on sloping ground, 14 on a wall top and 16 strays in the scrub. `on` marks the ground. */
export function mixedSection(seed = 12) {
  const random = mulberry32(seed);
  const ground = Array.from({ length: 40 }, (_, k) => {
    const x = 0.15 + 0.3 * k;
    return { x, z: 0.6 + 0.12 * x + 0.04 * normal(random), on: true };
  });
  const wall = Array.from({ length: 14 }, (_, k) => ({ x: 7.6 + 0.2 * k, z: 3.1 + 0.03 * normal(random), on: false }));
  const strays = Array.from({ length: 16 }, () => ({ x: 0.4 + 6.6 * random(), z: 1.9 + 2.6 * random(), on: false }));
  return [...ground, ...wall, ...strays];
}

/**
 * Random sample consensus for a line. Each try joins two points picked at random and counts the points within `tolerance` of the line.
 * Returns every try, each with the index of the best one so far.
 */
export function lineTries(points, tolerance, tries, seed = 31) {
  const random = mulberry32(seed);
  const all = [];
  let best = 0;
  for (let k = 0; k < tries; k++) {
    const i = Math.floor(random() * points.length);
    const j = (i + 1 + Math.floor(random() * (points.length - 1))) % points.length;
    const [a, b] = [points[i], points[j]];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const direction = [(b.x - a.x) / length, (b.z - a.z) / length];
    const near = points.map(p => Math.abs((p.x - a.x) * direction[1] - (p.z - a.z) * direction[0]) <= tolerance);
    const support = near.filter(Boolean).length;
    if (k && support > all[best].support) best = k;
    all.push({ sample: [i, j], from: [a.x, a.z], direction, near, support, best });
  }
  return all;
}

/** Height of the fields and the gorge on a 40 m × 24 m patch, in metres. The gorge is 8 m deep. */
export const gorgeHeight = (x, y) => 12 + 0.05 * x - 8 * Math.exp(-(((x - 20 - 0.12 * (y - 12)) / 3.4) ** 2));

/** Scattered [x, y, height] around the gorge. Its sides and bed were hidden from the scanner, so they hold no points. */
export function gorgePoints(seed = 17) {
  const random = mulberry32(seed);
  const points = [];
  for (let i = 0; i < 14; i++) {
    for (let j = 0; j < 9; j++) {
      const x = 0.8 + 2.95 * (i + 0.7 * random() - 0.2);
      const y = 0.6 + 2.8 * (j + 0.7 * random() - 0.1);
      if (x < 0 || x > 40 || y < 0 || y > 24 || Math.abs(x - 20 - 0.12 * (y - 12)) < 5.2) continue;
      points.push([x, y, gorgeHeight(x, y)]);
    }
  }
  return points;
}

/** Delaunay triangles of 2D points as index triples (Bowyer–Watson). For at most a few hundred points. */
export function triangulate(points) {
  const n = points.length;
  const all = [...points, [-1e4, -1e4], [1e4, -1e4], [0, 1e4]];
  const triangle = (a, b, c) => {
    const [[ax, ay], [bx, by], [cx, cy]] = [all[a], all[b], all[c]];
    const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    const [sa, sb, sc] = [ax * ax + ay * ay, bx * bx + by * by, cx * cx + cy * cy];
    const x = (sa * (by - cy) + sb * (cy - ay) + sc * (ay - by)) / d;
    const y = (sa * (cx - bx) + sb * (ax - cx) + sc * (bx - ax)) / d;
    return { corners: [a, b, c], x, y, r2: (ax - x) ** 2 + (ay - y) ** 2 };
  };
  let triangles = [triangle(n, n + 1, n + 2)];
  for (let k = 0; k < n; k++) {
    const [x, y] = points[k];
    const inside = t => (x - t.x) ** 2 + (y - t.y) ** 2 < t.r2;
    const edges = new Map();
    for (const { corners: [a, b, c] } of triangles.filter(inside)) {
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const key = Math.min(p, q) + ',' + Math.max(p, q);
        if (!edges.delete(key)) edges.set(key, [p, q]);
      }
    }
    triangles = triangles.filter(t => !inside(t));
    for (const [p, q] of edges.values()) triangles.push(triangle(p, q, k));
  }
  return triangles.map(t => t.corners).filter(corners => corners.every(index => index < n));
}

/** Longest side of a triangle on the map, in metres. */
export const longestSide = (points, corners) => Math.max(...corners.map((a, k) => {
  const [p, q] = [points[a], points[corners[(k + 1) % 3]]];
  return Math.hypot(p[0] - q[0], p[1] - q[1]);
}));

/** Height of the mesh at [x, y], or null where no kept triangle covers the spot. */
export function meshHeight(points, triangles, x, y) {
  for (const corners of triangles) {
    const [[ax, ay, az], [bx, by, bz], [cx, cy, cz]] = corners.map(index => points[index]);
    const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d;
    const v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d;
    if (u >= -1e-9 && v >= -1e-9 && u + v <= 1 + 1e-9) return u * az + v * bz + (1 - u - v) * cz;
  }
  return null;
}
