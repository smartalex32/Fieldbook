// Two-dimensional ICP registration and odometry drift with loop closure. Bounded and deterministic.
import { mulberry32, normal } from './ranging-models.js';

const DEG = Math.PI / 180;

/** Apply a 2D rigid pose { theta (rad), tx, ty } to [x, y] points. */
export function applyPose(points, { theta, tx, ty }) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return points.map(([x, y]) => [c * x - s * y + tx, s * x + c * y + ty]);
}

/** Compose poses: apply first, then second. */
export function composePose(first, second) {
  const [[tx, ty]] = applyPose([[first.tx, first.ty]], second);
  return { theta: first.theta + second.theta, tx, ty };
}

/** Inverse of a 2D rigid pose. */
export function invertPose({ theta, tx, ty }) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return { theta: -theta, tx: -(c * tx + s * ty), ty: -(-s * tx + c * ty) };
}

/**
 * Closed-form least-squares rigid fit that maps source[i] onto target[i] (Arun et al. 1987, in 2D).
 * Optional weights. Rotation comes from atan2, so no reflection can occur.
 */
export function rigidFit2D(source, target, weights) {
  const w = weights ?? source.map(() => 1);
  const total = w.reduce((sum, value) => sum + value, 0);
  if (total === 0) return { theta: 0, tx: 0, ty: 0 };
  const mean = points => [0, 1].map(i => points.reduce((sum, p, j) => sum + w[j] * p[i], 0) / total);
  const [sx, sy] = mean(source);
  const [dx, dy] = mean(target);
  let cross = 0;
  let dot = 0;
  source.forEach(([x, y], i) => {
    const ax = x - sx;
    const ay = y - sy;
    const bx = target[i][0] - dx;
    const by = target[i][1] - dy;
    cross += w[i] * (ax * by - ay * bx);
    dot += w[i] * (ax * bx + ay * by);
  });
  const theta = Math.atan2(cross, dot);
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return { theta, tx: dx - (c * sx - s * sy), ty: dy - (s * sx + c * sy) };
}

function sampleSegments(segments, spacing, offset) {
  const points = [];
  const seen = new Set();
  for (const [[x1, y1], [x2, y2]] of segments) {
    const length = Math.hypot(x2 - x1, y2 - y1);
    for (let d = offset; d <= length + 1e-9; d += spacing) {
      const x = x1 + (x2 - x1) * d / length;
      const y = y1 + (y2 - y1) * d / length;
      const key = x.toFixed(9) + "," + y.toFixed(9);
      if (seen.has(key)) continue;
      seen.add(key);
      points.push([x, y]);
    }
  }
  return points;
}

/** Scene outlines in metres. The corridor has two long parallel walls and nothing to fix motion along them. */
export const icpScenes = {
  corner: { name: 'L-shaped wall corner (well constrained)', segments: [[[0, 0], [8, 0]], [[0, 0], [0, 6]], [[8, 0], [8, 1.5]]] },
  corridor: { name: 'Straight corridor (slides along the walls)', segments: [[[0, 0], [9, 0]], [[0, 2.5], [9, 2.5]]] },
  embankment: { name: 'Embankment with stray returns', segments: [[[0, 0], [4, 0]], [[4, 0], [7, 2]], [[7, 2], [10, 2]]], outliers: [[2, 3.5], [5, 4.2], [8.5, -1.5], [1, -2], [9.5, 4.5], [3, 5]] },
};

/** Target scan and the source scan displaced by the initial error. Source samples sit between target samples. */
export function icpProblem(sceneKey, initialYawDeg, initialShiftM, seed = 9) {
  const scene = icpScenes[sceneKey];
  const random = mulberry32(seed);
  const noisy = points => points.map(([x, y]) => [x + 0.01 * normal(random), y + 0.01 * normal(random)]);
  const target = noisy(sampleSegments(scene.segments, 0.5, 0));
  let source = noisy(sampleSegments(scene.segments, 0.5, 0.25));
  if (scene.outliers) source = source.concat(scene.outliers);
  const centre = [4, 1];
  const error = { theta: initialYawDeg * DEG, tx: initialShiftM, ty: -0.5 * initialShiftM };
  // Rotate about the scene centre so the yaw error does not also translate the scan far away.
  const toCentre = { theta: 0, tx: -centre[0], ty: -centre[1] };
  const back = { theta: 0, tx: centre[0], ty: centre[1] };
  const initial = composePose(composePose(toCentre, error), back);
  return { target, source: applyPose(source, initial), truth: invertPose(initial), outlierCount: scene.outliers?.length ?? 0 };
}

function nearest(point, target) {
  let best = 0;
  let bestDistance = Infinity;
  target.forEach(([x, y], i) => {
    const d = (x - point[0]) ** 2 + (y - point[1]) ** 2;
    if (d < bestDistance) {
      bestDistance = d;
      best = i;
    }
  });
  return [best, Math.sqrt(bestDistance)];
}

/** Unit normal of the target scan at each point from its two nearest neighbours. */
export function targetNormals(target) {
  return target.map((p, i) => {
    const others = target.map((q, j) => [j, (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2]).filter(([j]) => j !== i)
      .sort((a, b) => a[1] - b[1]).slice(0, 2).map(([j]) => target[j]);
    const dx = others[1][0] - others[0][0];
    const dy = others[1][1] - others[0][1];
    const length = Math.hypot(dx, dy) || 1;
    return [-dy / length, dx / length];
  });
}

function solve3(a, b) {
  const m = a.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < 3; col++) {
    let pivot = col;
    for (let row = col + 1; row < 3; row++) if (Math.abs(m[row][col]) > Math.abs(m[pivot][col])) pivot = row;
    if (Math.abs(m[pivot][col]) < 1e-12) return null;
    [m[col], m[pivot]] = [m[pivot], m[col]];
    for (let row = 0; row < 3; row++) {
      if (row === col) continue;
      const factor = m[row][col] / m[col][col];
      for (let k = col; k < 4; k++) m[row][k] -= factor * m[col][k];
    }
  }
  return m.map((row, i) => row[3] / row[i]);
}

/**
 * Run ICP for up to maxIterations (capped at 20).
 * method: 'point' (point-to-point), 'trimmed' (point-to-point keeping the closest 80 % of pairs) or 'plane' (linearised point-to-plane).
 * Pairs beyond maxDistance (metres) are rejected before trimming.
 * Returns pose, Euclidean RMS pair distance, pairs and status for each step starting at iteration 0.
 */
export function runIcp({ source, target, method = 'point', maxIterations = 20, tolerance = 1e-5, maxDistance = Infinity }) {
  if (!source.length || !target.length || (method === 'plane' && target.length < 3)) return [];
  const normals = method === 'plane' ? targetNormals(target) : null;
  let pose = { theta: 0, tx: 0, ty: 0 };
  const history = [];
  const limit = Math.min(20, maxIterations);
  for (let iteration = 0; iteration <= limit; iteration++) {
    const moved = applyPose(source, pose);
    const candidates = moved.map((point, sourceIndex) => {
      const [index, distance] = nearest(point, target);
      return { point, index, distance, sourceIndex };
    });
    const all = candidates.length;
    let pairs = candidates.filter(pair => pair.distance <= maxDistance);
    if (method === 'trimmed') {
      pairs = pairs.slice().sort((a, b) => a.distance - b.distance).slice(0, Math.max(3, Math.round(0.8 * pairs.length)));
    }
    const rmse = pairs.length ? Math.sqrt(pairs.reduce((sum, pair) => sum + pair.distance ** 2, 0) / pairs.length) : null;
    const residuals = normals ? pairs.map(({ point: [x, y], index }) => {
      const [nx, ny] = normals[index];
      const [qx, qy] = target[index];
      return (x - qx) * nx + (y - qy) * ny;
    }) : [];
    const planeRmse = residuals.length
      ? Math.sqrt(residuals.reduce((sum, residual) => sum + residual ** 2, 0) / residuals.length)
      : null;
    const objective = planeRmse ?? rmse;
    const previous = history[history.length - 1];
    let status = 'Iterating';
    if (pairs.length < 3) status = 'Too few pairs';
    else if (rmse < 1e-9) status = 'Exact match';
    else if (previous && Math.abs((previous.planeRmse ?? previous.rmse) - objective) < tolerance) status = 'Residual stabilised';
    else if (iteration === limit) status = 'Iteration limit';
    history.push({ iteration, pose, rmse, planeRmse, used: pairs.length, rejected: all - pairs.length, pairs, status });
    if (status !== 'Iterating') break;
    let step;
    if (method === 'plane') {
      const a = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      const b = [0, 0, 0];
      for (const [pairIndex, { point: [x, y], index }] of pairs.entries()) {
        const [nx, ny] = normals[index];
        const row = [x * ny - y * nx, nx, ny];
        const residual = residuals[pairIndex];
        for (let i = 0; i < 3; i++) {
          b[i] -= row[i] * residual;
          for (let j = 0; j < 3; j++) a[i][j] += row[i] * row[j];
        }
      }
      // Suppress the amplification of noisy normals in weakly observed directions.
      const damping = 0.005 * Math.max(a[0][0], a[1][1], a[2][2]);
      for (let i = 0; i < 3; i++) a[i][i] += damping;
      const solution = solve3(a, b) ?? [0, 0, 0];
      step = { theta: solution[0], tx: solution[1], ty: solution[2] };
    } else {
      step = rigidFit2D(pairs.map(pair => pair.point), pairs.map(pair => target[pair.index]));
    }
    pose = composePose(pose, step);
  }
  return history;
}

/** Error of an estimated pose against the true correction: rotation in degrees and translation in metres. */
export function poseError(estimate, truth) {
  const residual = composePose(estimate, invertPose(truth));
  let angle = residual.theta / DEG;
  angle -= 360 * Math.round(angle / 360);
  return { angleDeg: angle, shift: Math.hypot(residual.tx, residual.ty) };
}

/**
 * Drive a square loop of side sideM in steps of stepM. Odometry over-reads distance by scaleErrorPct
 * and adds headingBiasDeg each step. Loop closure measures the final gap and removes it in proportion to distance travelled.
 * With shareTurn it first spreads the total heading error found at the revisit evenly over the steps.
 */
export function loopDrift({ sideM = 40, stepM = 2, headingBiasDeg, scaleErrorPct, closeLoop, shareTurn = false }) {
  const stepsPerSide = Math.max(1, Math.round(sideM / stepM));
  const stepLength = sideM / stepsPerSide;
  const truth = [[0, 0]];
  const estimate = [[0, 0]];
  let heading = 0;
  let trueHeading = 0;
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < stepsPerSide; i++) {
      const [x, y] = truth[truth.length - 1];
      truth.push([x + stepLength * Math.cos(trueHeading), y + stepLength * Math.sin(trueHeading)]);
      heading += closeLoop && shareTurn ? 0 : headingBiasDeg * DEG;
      const [ex, ey] = estimate[estimate.length - 1];
      const distance = stepLength * (1 + scaleErrorPct / 100);
      estimate.push([ex + distance * Math.cos(heading), ey + distance * Math.sin(heading)]);
    }
    trueHeading += Math.PI / 2;
    heading += Math.PI / 2;
  }
  const last = estimate[estimate.length - 1];
  const gap = [last[0] - truth[truth.length - 1][0], last[1] - truth[truth.length - 1][1]];
  const steps = estimate.length - 1;
  const corrected = closeLoop ? estimate.map(([x, y], i) => [x - gap[0] * i / steps, y - gap[1] * i / steps]) : estimate;
  const errors = corrected.map(([x, y], i) => Math.hypot(x - truth[i][0], y - truth[i][1]));
  return {
    truth, estimate: corrected, rawEstimate: estimate,
    gap: Math.hypot(gap[0], gap[1]),
    maxError: Math.max(...errors),
    meanError: errors.reduce((sum, e) => sum + e, 0) / errors.length,
    pathLength: steps * stepLength,
  };
}
