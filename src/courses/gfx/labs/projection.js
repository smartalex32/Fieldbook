export const projectionDefaults = {
  x: 0, y: 0, z: -5, rotation: 0, scale: 1,
  cameraX: 0, cameraY: 0, cameraZ: 0, targetX: 0, targetY: 0,
  fov: 60, near: 0.5, far: 50, projection: 'perspective', api: 'webgpu',
};

const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const unit = a => a.map(value => value / Math.hypot(...a));
const subtract = (a, b) => a.map((value, i) => value - b[i]);
const mix = (a, b, t) => a.map((value, i) => value + t * (b[i] - value));
const radians = degrees => degrees * Math.PI / 180;

// Rows are printed explicitly and multiply column vectors. Aspect is width / height.
export function projectionMatrix({ projection, api, fov, near, far, aspect = 1 }) {
  const halfHeightAtUnitDepth = Math.tan(radians(fov) / 2);
  const webgl = api === 'webgl';
  const depthScale = webgl ? 2 : 1;
  const depthOffset = webgl ? -1 : 0;
  if (projection === 'orthographic') {
    const h = 5 * halfHeightAtUnitDepth;
    return [
      [1 / (h * aspect), 0, 0, 0],
      [0, 1 / h, 0, 0],
      [0, 0, -depthScale / (far - near), depthOffset - depthScale * near / (far - near)],
      [0, 0, 0, 1],
    ];
  }
  const a = depthScale * far / (far - near) + depthOffset;
  const b = -depthScale * far * near / (far - near);
  return [
    [1 / (halfHeightAtUnitDepth * aspect), 0, 0, 0],
    [0, 1 / halfHeightAtUnitDepth, 0, 0],
    [0, 0, -a, b],
    [0, 0, -1, 0],
  ];
}

export function transform(matrix, point) {
  return matrix.map(row => dot(row, point));
}

function multiply(a, b) {
  const columns = b[0].map((_, i) => b.map(row => row[i]));
  return a.map(row => columns.map(col => dot(row, col)));
}

export function divideClip([x, y, z, w]) {
  return w > 0 ? [x / w, y / w, z / w] : null;
}

function planeValues([x, y, z, w], api) {
  // Treat rounding at a homogeneous clip plane consistently in the segment and point tests.
  const tolerance = 8 * Number.EPSILON * Math.max(Math.abs(x), Math.abs(y), Math.abs(z), Math.abs(w));
  return [w + x, w - x, w + y, w - y, api === 'webgl' ? w + z : z, w - z]
    .map(distance => Math.abs(distance) <= tolerance ? 0 : distance);
}

// Restrict the parametric segment against the same six homogeneous half-spaces used for polygons.
export function clipSegment(a, b, api) {
  const start = planeValues(a, api);
  const end = planeValues(b, api);
  let first = 0;
  let last = 1;
  for (let plane = 0; plane < start.length; plane++) {
    const x = start[plane];
    const y = end[plane];
    if (x < 0 && y < 0) return null;
    if (x < 0) first = Math.max(first, x / (x - y));
    if (y < 0) last = Math.min(last, x / (x - y));
  }
  return first <= last ? [mix(a, b, first), mix(a, b, last)] : null;
}

const corners = Array.from({ length: 8 }, (_, i) =>
  [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, 1]);
const cubeEdges = corners.flatMap((_, i) => [1, 2, 4].filter(bit => !(i & bit)).map(bit => [i, i | bit]));

export function projectionScene(options = {}) {
  const settings = { ...projectionDefaults, ...options };
  const { x, y, z, rotation, scale, cameraX, cameraY, cameraZ, targetX, targetY, api } = settings;
  const c = scale * Math.cos(radians(rotation));
  const s = scale * Math.sin(radians(rotation));
  const M = [[c, 0, s, x], [0, scale, 0, y], [-s, 0, c, z], [0, 0, 0, 1]];
  const eye = [cameraX, cameraY, cameraZ];
  // Target Z is fixed behind the whole selectable camera Z interval.
  const back = unit(subtract(eye, [targetX, targetY, -8]));
  const right = unit(cross([0, 1, 0], back));
  const up = cross(back, right);
  const V = [...[right, up, back].map(axis => [...axis, -dot(axis, eye)]), [0, 0, 0, 1]];
  const P = projectionMatrix(settings);
  const PVM = multiply(P, multiply(V, M));
  const world = corners.map(point => transform(M, point));
  const view = world.map(point => transform(V, point));
  const clip = corners.map(point => transform(PVM, point));
  const ndcEdges = cubeEdges.flatMap(([i, j]) => {
    const clipped = clipSegment(clip[i], clip[j], api);
    return clipped ? [clipped.map(divideClip)] : [];
  });
  const frustumSection = distance => {
    const width = Math.tan(radians(settings.fov) / 2)
      * (settings.projection === 'orthographic' ? 5 : distance);
    return [-width, width].map(sign => eye.map((value, i) => value - back[i] * distance + right[i] * sign));
  };
  return {
    matrices: { M, V, P, PVM },
    worldEdges: cubeEdges.map(([i, j]) => [world[i], world[j]]),
    ndcEdges, eye,
    frustum: [...frustumSection(settings.near), ...frustumSection(Math.min(settings.far, 14))],
    world, view, clip,
    firstNdc: divideClip(clip[0]),
    insideCount: clip.filter(point => planeValues(point, api).every(value => value >= 0)).length,
  };
}
