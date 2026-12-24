export const size = 128;
export const cellMetres = 30;
const radius = 6371000;

export function elevation(col, row) {
  const x = (col - 64) / 64;
  const y = (row - 64) / 64;
  const ridge = (cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
  return 210 + 34 * y + 290 * ridge(-.55, -.1, .31, .74)
    + 225 * ridge(.55, -.43, .35, .38) + 100 * ridge(.48, .47, .33, .5)
    + 18 * Math.sin(6 * x + 2 * y) * Math.cos(5 * y);
}

export const dem = Float64Array.from({ length: size ** 2 }, (_, index) => elevation(index % size, Math.floor(index / size)));

// Rows increase south and inputs are elevations in metres. Edges return null.
export function terrainAt(grid, width, height, col, row, spacing) {
  if (col < 1 || row < 1 || col >= width - 1 || row >= height - 1) return null;
  const i = row * width + col;
  const [nw, n, ne] = grid.slice(i - width - 1, i - width + 2);
  const [w, , east] = grid.slice(i - 1, i + 2);
  const [sw, s, se] = grid.slice(i + width - 1, i + width + 2);
  const dx = (ne + 2 * east + se - nw - 2 * w - sw) / (8 * spacing);
  const dy = (nw + 2 * n + ne - sw - 2 * s - se) / (8 * spacing);
  const slope = Math.atan(Math.hypot(dx, dy));
  const aspect = slope < 1e-12 ? null : (Math.atan2(-dx, -dy) * 180 / Math.PI + 360) % 360;
  // Light from NW, 45° above horizon. Dot unit normal with unit sun vector.
  const shade = Math.max(0, (.5 * dx - .5 * dy + Math.SQRT1_2) / Math.hypot(dx, dy, 1));
  return { slope: slope * 180 / Math.PI, aspect, shade };
}

// One Bresenham path per target. Intermediate cell heights are samples of a
// surface in metres, including curvature relative to the observer tangent.
export function visible(grid, width, col, row, targetCol, targetRow, observerHeight, spacing, earthRadius = radius) {
  const dc = targetCol - col;
  const dr = targetRow - row;
  const squared = dc ** 2 + dr ** 2;
  if (squared === 0) return true;
  const start = grid[row * width + col] + observerHeight;
  const curvature = squared * spacing ** 2 / (2 * earthRadius);
  const end = grid[targetRow * width + targetCol] - curvature;
  const ax = Math.abs(dc);
  const ay = Math.abs(dr);
  const sx = Math.sign(dc);
  const sy = Math.sign(dr);
  let error = ax - ay;
  let x = col;
  let y = row;
  while (x !== targetCol || y !== targetRow) {
    const twice = 2 * error;
    if (twice > -ay) { error -= ay; x += sx; }
    if (twice < ax) { error += ax; y += sy; }
    if (x === targetCol && y === targetRow) return true;
    const t = ((x - col) * dc + (y - row) * dr) / squared;
    if (grid[y * width + x] - curvature * t ** 2 > start + t * (end - start)) return false;
  }
  return true;
}

export function viewshed(grid, width, height, col, row, observerHeight, spacing) {
  return Uint8Array.from({ length: width * height }, (_, i) =>
    Number(visible(grid, width, col, row, i % width, Math.floor(i / width), observerHeight, spacing)));
}

export function profileToEast(grid, width, col, row, observerHeight, spacing) {
  const start = grid[row * width + col] + observerHeight;
  const length = width - col - 1;
  const drop = i => (i * spacing) ** 2 / (2 * radius);
  const end = grid[row * width + width - 1] - drop(length);
  return Array.from({ length: length + 1 }, (_, i) => ({
    distance: i * spacing,
    terrain: grid[row * width + col + i] - drop(i),
    sight: length ? start + (end - start) * i / length : start,
  }));
}

// The endpoints define the sightline. Only interior samples can obstruct it.
export function minimumClearance(profile) {
  return profile.slice(1, -1).reduce((lowest, point) => {
    const value = point.sight - point.terrain;
    return !lowest || value < lowest.value ? { distance: point.distance, value } : lowest;
  }, null);
}

/** D8 rule: the neighbour with the largest drop per step length, or null in a hollow, on a flat or on the edge. */
export function steepestNeighbour(grid, width, height, col, row, spacing) {
  if (col < 1 || row < 1 || col >= width - 1 || row >= height - 1) return null;
  let best = null;
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]]) {
    const drop = grid[row * width + col] - grid[(row + dy) * width + col + dx];
    const rate = drop / (spacing * Math.hypot(dx, dy));
    if (drop > 0 && (!best || rate > best.rate)) best = { dx, dy, drop, rate };
  }
  return best;
}

/** Cells that water passes through when it follows D8 from one cell. It stops in a hollow or at the edge. */
export function flowPath(grid, width, height, col, row, spacing) {
  const path = [[col, row]];
  for (let step = steepestNeighbour(grid, width, height, col, row, spacing); step; step = steepestNeighbour(grid, width, height, ...path.at(-1), spacing)) {
    const [x, y] = path.at(-1);
    path.push([x + step.dx, y + step.dy]);
  }
  return path;
}
