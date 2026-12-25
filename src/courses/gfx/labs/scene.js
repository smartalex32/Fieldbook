import { decodeSrgb, encodeSrgb } from './lighting.js';

/*
 * One small scene for the whole course: a hut with a door, a crate and a square of ground.
 * Positions are in metres, right-handed, with Y up. Every picture of it is computed here,
 * from corners to triangles, pixels, depth and light.
 */
export const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
export const subtract = (a, b) => a.map((value, index) => value - b[index]);
export const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
export const unit = a => { const length = Math.hypot(...a); return a.map(value => value / length); };
const along = (o, d, t) => o.map((value, index) => value + t * d[index]);

// Linear base colours.
const paints = { wall: [0.62, 0.45, 0.28], roof: [0.56, 0.13, 0.08], door: [0.07, 0.16, 0.30], crate: [0.62, 0.42, 0.10], ground: [0.18, 0.32, 0.14] };
export const sky = [0.42, 0.58, 0.76];
export const sun = unit([-0.6, 0.85, 0.5]);

/** Corners of the hut: four on the ground, four at the top of the walls, two on the ridge. */
export const hutCorners = [
  [-1, 0, 1.3], [1, 0, 1.3], [1, 0, -1.3], [-1, 0, -1.3],
  [-1, 1.2, 1.3], [1, 1.2, 1.3], [1, 1.2, -1.3], [-1, 1.2, -1.3],
  [0, 2, 1.3], [0, 2, -1.3],
];
/** Every triangle lists its corners anticlockwise as seen from outside. */
export const hutFaces = [
  { name: 'front', paint: 'wall', triangles: [[0, 1, 5], [0, 5, 4], [4, 5, 8]] },
  { name: 'right wall', paint: 'wall', triangles: [[1, 2, 6], [1, 6, 5]] },
  { name: 'back', paint: 'wall', triangles: [[2, 3, 7], [2, 7, 6], [7, 9, 6]] },
  { name: 'left wall', paint: 'wall', triangles: [[3, 0, 4], [3, 4, 7]] },
  { name: 'right roof', paint: 'roof', triangles: [[5, 6, 9], [5, 9, 8]] },
  { name: 'left roof', paint: 'roof', triangles: [[7, 4, 8], [7, 8, 9]] },
];

function box([x0, y0, z0], [x1, y1, z1]) {
  const p = [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]];
  return [[0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7], [4, 5, 6], [4, 6, 7]].map(t => t.map(index => p[index]));
}

const solid = (points, object, paint, name = object) => ({ points, object, paint, name, normal: unit(cross(subtract(points[1], points[0]), subtract(points[2], points[0]))) });
export const hutTriangles = hutFaces.flatMap(({ name, paint, triangles }) => triangles.map(t => solid(t.map(index => hutCorners[index]), 'hut', paint, name)));
const door = [[-0.35, 0, 1.31], [0.35, 0, 1.31], [0.35, 0.95, 1.31], [-0.35, 0.95, 1.31]];
export const sceneTriangles = [
  ...hutTriangles,
  solid([door[0], door[1], door[2]], 'door', 'door'), solid([door[0], door[2], door[3]], 'door', 'door'),
  ...box([1.7, 0, 1.2], [2.4, 0.7, 1.9]).map(points => solid(points, 'crate', 'crate')),
  solid([[-4, 0, 4], [4, 0, 4], [4, 0, -4]], 'ground', 'ground'), solid([[-4, 0, 4], [4, 0, -4], [-4, 0, -4]], 'ground', 'ground'),
];

export const defaultCamera = { eye: [4.6, 2.9, 6.2], target: [0.45, 0.75, 0], fov: 32, aspect: 4 / 3, near: 1, far: 20, orthographic: false };

/** Camera that maps a world point to its forward distance, to −1…1 across the picture, and to a stored depth from 0 to 1. */
export function createCamera(options = {}) {
  const settings = { ...defaultCamera, ...options };
  const { eye, target, fov, aspect, near, far, orthographic } = settings;
  const back = unit(subtract(eye, target));
  const right = unit(cross([0, 1, 0], back));
  const up = cross(back, right);
  const reach = Math.tan(fov * Math.PI / 360);
  const middle = Math.hypot(...subtract(eye, target));
  const project = point => {
    const local = subtract(point, eye);
    const distance = -dot(local, back);
    const half = reach * (orthographic ? middle : distance);
    return { distance, x: dot(local, right) / (half * aspect), y: dot(local, up) / half, depth: (orthographic ? (distance - near) / (far - near) : far * (distance - near) / ((far - near) * distance)) };
  };
  return {
    ...settings, back, right, up, project,
    toPixel: (point, width, height) => { const p = project(point); return [(p.x + 1) * width / 2, (1 - p.y) * height / 2, p.distance]; },
    ray: (px, py, width, height) => {
      const [sx, sy] = [(2 * px / width - 1) * reach * aspect, (1 - 2 * py / height) * reach];
      if (orthographic) return { origin: eye.map((value, index) => value + middle * (sx * right[index] + sy * up[index])), direction: back.map(value => -value) };
      return { origin: eye, direction: unit(back.map((value, index) => -value + sx * right[index] + sy * up[index])) };
    },
  };
}

export const edge = ([ax, ay], [bx, by], [px, py]) => (bx - ax) * (py - ay) - (by - ay) * (px - ax);

/** Weights of the three corners for a point, or null outside. Works for both turning directions. */
export function weightsAt([a, b, c], p) {
  const area = edge(a, b, c);
  if (area === 0) return null;
  const weights = [edge(b, c, p) / area, edge(c, a, p) / area, edge(a, b, p) / area];
  return weights.every(value => value >= 0) ? weights : null;
}

/**
 * Draws triangles into a picture. One sample for each pixel, at `offset` inside it.
 * A sample keeps the nearest triangle, its distance and the point on it, or null for the sky.
 */
export function rasterise({ width, height, camera, triangles = sceneTriangles, offset = [0.5, 0.5] }) {
  const pixels = Array(width * height).fill(null);
  for (const triangle of triangles) {
    const corners = triangle.points.map(point => camera.toPixel(point, width, height));
    if (corners.some(([, , distance]) => distance < camera.near)) continue;
    const range = (axis, size) => [Math.max(0, Math.floor(Math.min(...corners.map(p => p[axis])) - 1)), Math.min(size - 1, Math.ceil(Math.max(...corners.map(p => p[axis]))))];
    const [[x0, x1], [y0, y1]] = [range(0, width), range(1, height)];
    for (let row = y0; row <= y1; row += 1) for (let column = x0; column <= x1; column += 1) {
      const weights = weightsAt(corners, [column + offset[0], row + offset[1]]);
      if (!weights) continue;
      // Distance and position are linear on the surface, not on the screen.
      const scale = camera.orthographic ? [1, 1, 1] : corners.map(p => 1 / p[2]);
      const total = dot(weights, scale);
      const proper = weights.map((value, index) => value * scale[index] / total);
      const distance = dot(proper, corners.map(p => p[2]));
      const index = row * width + column;
      if (pixels[index] && pixels[index].distance <= distance) continue;
      pixels[index] = { triangle, distance, weights: proper, point: [0, 1, 2].map(axis => dot(proper, triangle.points.map(p => p[axis]))) };
    }
  }
  return pixels;
}

/** Distance to a triangle along a ray, or null. */
export function hitTriangle(origin, direction, [a, b, c]) {
  const [e1, e2] = [subtract(b, a), subtract(c, a)];
  const p = cross(direction, e2);
  const scale = dot(e1, p);
  if (Math.abs(scale) < 1e-12) return null;
  const local = subtract(origin, a);
  const u = dot(local, p) / scale;
  const q = cross(local, e1);
  const v = dot(direction, q) / scale;
  const t = dot(e2, q) / scale;
  return u >= 0 && v >= 0 && u + v <= 1 && t > 1e-6 ? t : null;
}

export function firstHit(origin, direction, triangles = sceneTriangles) {
  let best = null;
  for (const triangle of triangles) {
    const t = hitTriangle(origin, direction, triangle.points);
    if (t !== null && (!best || t < best.t)) best = { t, triangle, point: along(origin, direction, t) };
  }
  return best;
}

export const inShadow = ({ point, triangle }, light = sun) => firstHit(along(point, triangle.normal, 1e-3), light) !== null;

/** Linear colour of a sample: paint × (soft light from everywhere + sunlight × cosine). */
export function shade(sample, { light = sun, shadows = true, ambient = 0.22, strength = 0.95, lit = true, paint } = {}) {
  if (!sample) return sky;
  const base = paint ? paint(sample) : paints[sample.triangle.paint];
  if (!lit) return base;
  const cosine = Math.max(0, dot(sample.triangle.normal, light));
  const direct = cosine > 0 && shadows && inShadow(sample, light) ? 0 : cosine;
  return base.map(value => value * (ambient + strength * direct));
}

export const toCss = colour => `rgb(${colour.map(value => Math.round(255 * encodeSrgb(Math.min(1, Math.max(0, value))))).join(' ')})`;
export const mix = (a, b, t) => a.map((value, index) => value + t * (b[index] - value));
export const average = colours => colours[0].map((_, index) => colours.reduce((sum, colour) => sum + colour[index], 0) / colours.length);

/** Finished picture as rows of linear colours. `grid` × `grid` samples for each pixel are averaged. */
export function renderPicture({ width, height, camera = createCamera({ aspect: width / height }), triangles, grid = 1, ...light }) {
  const passes = Array.from({ length: grid * grid }, (_, index) => rasterise({
    width, height, camera, triangles, offset: [(index % grid + 0.5) / grid, (Math.floor(index / grid) + 0.5) / grid],
  }));
  return Array.from({ length: height }, (_, row) => Array.from({ length: width }, (_, column) => average(passes.map(pass => shade(pass[row * width + column], light)))));
}

/** Straight line over 0…1, sampled at `count` places. */
export const steps = count => Array.from({ length: count + 1 }, (_, index) => index / count);

/** Share of each pixel that lies inside a shape, from 8 × 8 samples. */
export function coverage({ width, height, inside, grid = 8 }) {
  return Array.from({ length: height }, (_, row) => Array.from({ length: width }, (_, column) => {
    let count = 0;
    for (let j = 0; j < grid; j += 1) for (let i = 0; i < grid; i += 1) if (inside(column + (i + 0.5) / grid, row + (j + 0.5) / grid)) count += 1;
    return count / grid ** 2;
  }));
}

export { decodeSrgb, encodeSrgb };
