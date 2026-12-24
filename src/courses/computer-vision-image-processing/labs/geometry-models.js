// World/camera points and translation use metres. The default rotation is identity.
/** Slider ranges of the camera lab. Inside them the lens model never folds: 1 + 3 k1 r² stays above 0 up to the corner of the frame. */
export const cameraRanges = { focal: [400, 800], k1: [-0.3, 0.3] };

export function projectPoint([x, y, z], {
  fx, fy = fx, cx = 320, cy = 240, k1 = 0,
  rotation = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], translation = [0, 0, 0],
}) {
  const [xc, yc, zc] = rotation.map(([a, b, c], i) => a * x + b * y + c * z + translation[i]);
  if (zc <= 0) return null;
  const xn = xc / zc;
  const yn = yc / zc;
  const radial = 1 + k1 * (xn * xn + yn * yn);
  return { u: cx + fx * xn * radial, v: cy + fy * yn * radial };
}

export const matchFixture = [
  { from: [1, 1], to: [3, 2], distances: [2, 10] },
  { from: [4, 1], to: [6.2, 2], distances: [4, 10] },
  { from: [1, 4], to: [3, 4.8], distances: [6, 10] },
  { from: [4, 4], to: [6, 5.2], distances: [7, 10] },
  { from: [2, 3], to: [7, 0], distances: [5, 10] },
  { from: [5, 3], to: [7, 4], distances: [8, 10] },
  { from: [1, 5], to: [0, 5], distances: [8, 8] },
  { from: [2, 5], to: [3, 5], distances: [4] },
];

export function ratioAccepts([nearest, next], ratio) {
  return next > 0 && nearest < ratio * next;
}

export function translationConsensus(pairs, ratio, tolerance) {
  const candidates = pairs.filter(({ distances }) => ratioAccepts(distances, ratio));
  const hypotheses = candidates.map(({ to, from }) => [to[0] - from[0], to[1] - from[1]]);
  let best = { inliers: [], translation: null, error: Infinity };

  for (const [dx, dy] of hypotheses) {
    const errors = hypotheses.map(([x, y]) => Math.hypot(x - dx, y - dy));
    const inliers = candidates.filter((_, i) => errors[i] <= tolerance);
    const error = errors.reduce((sum, value) => sum + (value <= tolerance ? value ** 2 : 0), 0);
    if (inliers.length > best.inliers.length || (inliers.length === best.inliers.length && error < best.error)) {
      best = { inliers, translation: [dx, dy], error };
    }
  }
  return { candidates, inliers: best.inliers, translation: best.translation };
}

export function cleanSampleChance(fraction, sampleSize, trials) {
  return 1 - (1 - fraction ** sampleSize) ** trials;
}

// Equal rectified intrinsics, positive baseline in metres, disparity in pixels.
export function stereoDepth(focal, baseline, disparity, uncertainty = 1) {
  if (disparity <= 0) return null;
  const scale = focal * baseline;
  return {
    depth: scale / disparity,
    near: scale / (disparity + uncertainty),
    far: disparity > uncertainty ? scale / (disparity - uncertainty) : null,
  };
}

// Each [Ix, Iy, It] row uses codes/pixel, codes/pixel and codes/frame interval.
export function solveFlow(constraints) {
  let xx = 0;
  let xy = 0;
  let yy = 0;
  let bx = 0;
  let by = 0;
  for (const [x, y, dt] of constraints) {
    xx += x * x;
    xy += x * y;
    yy += y * y;
    bx -= x * dt;
    by -= y * dt;
  }
  const determinant = xx * yy - xy * xy;
  const trace = xx + yy;
  if (determinant <= 1e-12 * trace ** 2) return null;
  return {
    du: (yy * bx - xy * by) / determinant,
    dv: (xx * by - xy * bx) / determinant,
  };
}

export function flowFixture(du, dv, texture) {
  const gradients = texture ? [[2, 0], [0, 4], [1, 2]] : [[2, 0], [4, 0], [1, 0]];
  return gradients.map(([x, y]) => [x, y, -(x * du + y * dv)]);
}
