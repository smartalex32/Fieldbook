// Point cloud scene, projection, transforms, local geometry and cleaning filters. Bounded and deterministic.
import { mulberry32, normal } from './ranging-models.js';

const DEG = Math.PI / 180;

/** ASPRS LAS 1.4 class codes used in the labs, with the shape and tag that back up colour. */
export const lasClasses = {
  1: { name: 'Unclassified', tag: 'UNC', shape: 'circle', tone: 'var(--muted)' },
  2: { name: 'Ground', tag: 'GND', shape: 'triangle', tone: 'var(--chart-secondary)' },
  3: { name: 'Low vegetation', tag: 'VEG', shape: 'circle', tone: 'var(--chart-violet)' },
  4: { name: 'Medium vegetation', tag: 'VEG', shape: 'circle', tone: 'var(--chart-violet)' },
  5: { name: 'High vegetation', tag: 'VEG', shape: 'circle', tone: 'var(--chart-violet)' },
  6: { name: 'Building', tag: 'BLD', shape: 'square', tone: 'var(--chart-axis)' },
  7: { name: 'Low noise', tag: 'NOISE', shape: 'cross', tone: 'var(--chart-rose)' },
  9: { name: 'Water', tag: 'WATER', shape: 'diamond', tone: 'var(--chart-cyan)' },
  18: { name: 'High noise', tag: 'NOISE', shape: 'cross', tone: 'var(--chart-rose)' },
};

/** Bare-earth height in metres of the Wren Hollow test patch: a gentle slope, an enclosure bank and ditch, and a stream channel. */
export function wrenGround(x, y) {
  const slope = 0.04 * x + 0.015 * y;
  const radius = Math.hypot(x - 22, y - 20);
  const bank = 0.6 * Math.exp(-((radius - 11) ** 2) / (2 * 0.9 ** 2));
  const ditch = -0.8 * Math.exp(-((radius - 13.2) ** 2) / (2 * 0.7 ** 2));
  const stream = -1.2 * Math.exp(-((x - 4 - 0.1 * y) ** 2) / (2 * 1.1 ** 2));
  return slope + bank + ditch + stream;
}

/**
 * A 40 m × 40 m patch of Wren Hollow with `side` × `side` pulses. The default gives fewer than 200 points.
 * In a denser patch fewer than half of the pulses that meet a crown also reach the ground.
 * Each point has x (east), y (north), z (up) in metres, a LAS class, a return number and the number of returns.
 */
export function wrenScene(seed = 3, side = 9) {
  const random = mulberry32(seed);
  const step = 36 / (side - 1);
  const jitter = 2 * step / 4.5;
  const points = [];
  const trees = [[30, 30, 19, 3.2], [12, 32, 22, 3.6], [34, 10, 16, 2.8]];
  for (let i = 0; i < side; i++) {
    for (let j = 0; j < side; j++) {
      const x = 2 + i * step + (random() - 0.5) * jitter;
      const y = 2 + j * step + (random() - 0.5) * jitter;
      const ground = wrenGround(x, y);
      const tree = trees.find(([tx, ty, , r]) => Math.hypot(x - tx, y - ty) < r);
      const water = Math.abs(x - 4 - 0.1 * y) < 1.0;
      if (tree) {
        const [tx, ty, height, r] = tree;
        const crown = height - 3 * (Math.hypot(x - tx, y - ty) / r) ** 2;
        const reaches = side === 9 || random() < 0.4;
        const of = reaches ? 3 : 2;
        points.push({ x, y, z: ground + crown, cls: 5, ret: 1, of });
        points.push({ x: x + 0.3, y, z: ground + crown * 0.45, cls: 5, ret: 2, of });
        if (reaches) points.push({ x, y: y + 0.3, z: ground + 0.02 * normal(random), cls: 2, ret: 3, of });
      } else if (x > 26 && x < 32 && y > 16 && y < 22) {
        points.push({ x, y, z: ground + 3.1, cls: 6, ret: 1, of: 1 });
      } else {
        const groundZ = ground + 0.02 * normal(random);
        const underShrub = !water && random() < 0.12;
        if (underShrub) points.push({ x: x + 0.5, y: y - 0.4, z: ground + 0.6, cls: 3, ret: 1, of: 2 });
        points.push({ x, y, z: groundZ, cls: water ? 9 : 2, ret: underShrub ? 2 : 1, of: underShrub ? 2 : 1 });
      }
    }
  }
  points.push({ x: 18, y: 14, z: 48, cls: 18, ret: 1, of: 1 });
  points.push({ x: 9, y: 24, z: wrenGround(9, 24) - 4.5, cls: 7, ret: 1, of: 1 });
  return points;
}

/**
 * Orthographic view from azimuth (degrees anticlockwise from east) and elevation (degrees above the horizon).
 * Returns screen coordinates u (right) and v (up) in metres and depth (towards the viewer), sorted far to near.
 */
export function projectPoints(points, azimuthDeg, elevationDeg, centre = [20, 20, 2]) {
  const a = azimuthDeg * DEG;
  const e = elevationDeg * DEG;
  const right = [-Math.sin(a), Math.cos(a), 0];
  const up = [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)];
  const toward = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
  const dot = (p, axis) => (p.x - centre[0]) * axis[0] + (p.y - centre[1]) * axis[1] + (p.z - centre[2]) * axis[2];
  return points.map((point, index) => ({ ...point, index, u: dot(point, right), v: dot(point, up), depth: dot(point, toward) }))
    .sort((first, second) => first.depth - second.depth || first.index - second.index);
}

/** Project a direction vector to screen axes for an axis triad. */
export function projectDirection(vector, azimuthDeg, elevationDeg) {
  const [projected] = projectPoints([{ x: vector[0] + 20, y: vector[1] + 20, z: vector[2] + 2 }], azimuthDeg, elevationDeg);
  return [projected.u, projected.v];
}

/** 4×4 homogeneous transform for a rotation about z (yaw, degrees) followed by a translation in metres. */
export function yawTransform(yawDeg, tx, ty, tz) {
  const c = Math.cos(yawDeg * DEG);
  const s = Math.sin(yawDeg * DEG);
  return [[c, -s, 0, tx], [s, c, 0, ty], [0, 0, 1, tz], [0, 0, 0, 1]];
}

export function multiply4(a, b) {
  return a.map((row, i) => b[0].map((_, j) => row.reduce((sum, value, k) => sum + value * b[k][j], 0)));
}

export function applyTransform(matrix, [x, y, z]) {
  return [0, 1, 2].map(i => matrix[i][0] * x + matrix[i][1] * y + matrix[i][2] * z + matrix[i][3]);
}

/** Covariance matrix of 3D points given as [x, y, z] arrays. */
export function covariance(points) {
  const n = points.length;
  const mean = [0, 1, 2].map(i => points.reduce((sum, p) => sum + p[i], 0) / n);
  const matrix = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of points) {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) matrix[i][j] += (p[i] - mean[i]) * (p[j] - mean[j]) / n;
  }
  return { mean, matrix };
}

/**
 * Eigen-decomposition of a symmetric 3×3 matrix by cyclic Jacobi rotations (at most 50 sweeps).
 * Returns eigenvalues in descending order with unit eigenvectors.
 */
export function symmetricEigen3(input) {
  const a = input.map(row => row.slice());
  const v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let sweep = 0; sweep < 50; sweep++) {
    const off = Math.abs(a[0][1]) + Math.abs(a[0][2]) + Math.abs(a[1][2]);
    if (off < 1e-14) break;
    for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
      if (Math.abs(a[p][q]) < 1e-18) continue;
      const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
      const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
      const c = 1 / Math.sqrt(t * t + 1);
      const s = t * c;
      for (let k = 0; k < 3; k++) {
        const akp = a[k][p];
        const akq = a[k][q];
        a[k][p] = c * akp - s * akq;
        a[k][q] = s * akp + c * akq;
      }
      for (let k = 0; k < 3; k++) {
        const apk = a[p][k];
        const aqk = a[q][k];
        a[p][k] = c * apk - s * aqk;
        a[q][k] = s * apk + c * aqk;
      }
      for (let k = 0; k < 3; k++) {
        const vkp = v[k][p];
        const vkq = v[k][q];
        v[k][p] = c * vkp - s * vkq;
        v[k][q] = s * vkp + c * vkq;
      }
    }
  }
  return [0, 1, 2].map(i => ({ value: a[i][i], vector: [v[0][i], v[1][i], v[2][i]] }))
    .sort((first, second) => second.value - first.value);
}

/**
 * Local shape descriptors from covariance eigenvalues λ1 ≥ λ2 ≥ λ3.
 * The normal is the λ3 eigenvector, oriented upwards because the sensor looked down.
 */
export function localGeometry(neighbourhood) {
  const { matrix } = covariance(neighbourhood);
  const [first, second, third] = symmetricEigen3(matrix);
  const l1 = Math.max(first.value, 0);
  const l2 = Math.max(second.value, 0);
  const l3 = Math.max(third.value, 0);
  const sum = l1 + l2 + l3;
  const normal = third.vector[2] < 0 ? third.vector.map(value => -value) : third.vector;
  const normalReliable = l1 > 0 && (l2 - l3) / l1 > 1e-6;
  return {
    eigenvalues: [l1, l2, l3], normal, normalReliable,
    surfaceVariation: sum > 0 ? l3 / sum : 0,
    linearity: l1 > 0 ? (l1 - l2) / l1 : 0,
    planarity: l1 > 0 ? (l2 - l3) / l1 : 0,
    scattering: l1 > 0 ? l3 / l1 : 0,
  };
}

/** Indices of the k nearest neighbours (excluding the point itself) by brute force. Suitable for at most a few hundred points. */
export function nearestIndices(points, index, k, dimensions = 3) {
  const p = points[index];
  return points.map((q, j) => [j, distanceSquared(p, q, dimensions)])
    .filter(([j]) => j !== index)
    .sort((first, second) => first[1] - second[1] || first[0] - second[0])
    .slice(0, k)
    .map(([j]) => j);
}

function distanceSquared(p, q, dimensions) {
  let sum = 0;
  for (let i = 0; i < dimensions; i++) sum += (p[i] - q[i]) ** 2;
  return sum;
}

/** Normal and surface variation for each point of a scene using k neighbours in 3D. */
export function sceneGeometry(scene, k = 8) {
  const xyz = scene.map(point => [point.x, point.y, point.z]);
  return xyz.map((point, index) => localGeometry([point, ...nearestIndices(xyz, index, k).map(j => xyz[j])]));
}

/** RANSAC trials needed to draw at least one all-inlier sample with probability p, inlier fraction w and sample size s. */
export function ransacTrials(confidence, inlierFraction, sampleSize) {
  if (confidence <= 0) return 0;
  if (sampleSize < 1) return null;
  if (inlierFraction >= 1) return 1;
  if (inlierFraction <= 0) return Infinity;
  return Math.ceil(Math.log(1 - confidence) / Math.log(1 - inlierFraction ** sampleSize));
}

/**
 * A 2D cross-section of the Wren Hollow retaining wall and ground (x along, z up, metres) with labelled outliers.
 * About 220 surface points spaced 0.1 m with 2 cm noise, a dense cluster on the wall face, and 14 outliers.
 */
export function wallSection(seed = 5) {
  const random = mulberry32(seed);
  const points = [];
  for (let x = 0; x <= 12; x += 0.1) {
    const z = x < 6 ? 0.05 * x : 0.3 + 2.4 * Math.min(1, (x - 6) / 0.25);
    if (x > 6 && x < 6.25) continue;
    points.push({ x, z: z + 0.02 * normal(random), outlier: false });
  }
  for (let z = 0.35; z < 2.7; z += 0.05) points.push({ x: 6.1 + 0.01 * normal(random), z, outlier: false });
  const outliers = [[2, 1.6], [3.4, 2.2], [4.1, 0.9], [7.5, 4.1], [9.2, 3.6], [10.4, 1.2], [1.1, -0.6], [5.2, -0.5], [8.8, 4.6], [11.5, 3.9], [0.6, 1.0], [4.6, 1.9], [8.1, 0.8], [6.4, 3.7]];
  for (const [x, z] of outliers) points.push({ x, z, outlier: true });
  return points;
}

/** Statistical outlier removal: flag points whose mean distance to k neighbours exceeds μ̄ + multiplier·σ. */
export function statisticalOutliers(points, k, multiplier) {
  if (points.length < 2 || k < 1) {
    return { flagged: points.map(() => false), threshold: 0, mean: 0, std: 0, meanDistances: points.map(() => 0) };
  }
  const xy = points.map(p => [p.x, p.z]);
  const meanDistances = xy.map((p, i) => {
    const neighbours = nearestIndices(xy, i, k, 2);
    return neighbours.reduce((sum, j) => sum + Math.sqrt(distanceSquared(p, xy[j], 2)), 0) / neighbours.length;
  });
  const n = meanDistances.length;
  const mean = meanDistances.reduce((sum, d) => sum + d, 0) / n;
  const std = Math.sqrt(meanDistances.reduce((sum, d) => sum + (d - mean) ** 2, 0) / (n - 1));
  const threshold = mean + multiplier * std;
  return { flagged: meanDistances.map(d => d > threshold), threshold, mean, std, meanDistances };
}

/** Radius outlier removal: flag points with fewer than minNeighbours others within radius metres. */
export function radiusOutliers(points, radius, minNeighbours) {
  const r2 = radius * radius;
  const counts = points.map((p, i) => points.reduce((count, q, j) => count + (j !== i && (p.x - q.x) ** 2 + (p.z - q.z) ** 2 <= r2 ? 1 : 0), 0));
  return { flagged: counts.map(count => count < minNeighbours), counts };
}

/** Voxel (here pixel) downsampling: one centroid per occupied square cell of the given size in metres. */
export function voxelDownsample(points, cell) {
  if (!(cell > 0)) return [];
  const cells = new Map();
  for (const p of points) {
    const key = Math.floor(p.x / cell) + ',' + Math.floor(p.z / cell);
    const entry = cells.get(key) ?? { x: 0, z: 0, n: 0 };
    entry.x += p.x;
    entry.z += p.z;
    entry.n += 1;
    cells.set(key, entry);
  }
  return [...cells.values()].map(({ x, z, n }) => ({ x: x / n, z: z / n, n }));
}

/** Confusion counts for an outlier flag against the labelled truth. */
export function scoreFlags(points, flagged) {
  let caught = 0;
  let wrong = 0;
  points.forEach((p, i) => {
    if (flagged[i] && p.outlier) caught++;
    if (flagged[i] && !p.outlier) wrong++;
  });
  const outliers = points.filter(p => p.outlier).length;
  return { caught, missed: outliers - caught, wrong, kept: flagged.filter(flag => !flag).length };
}
