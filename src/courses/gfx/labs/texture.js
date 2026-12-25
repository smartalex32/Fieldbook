import { average, weightsAt } from './scene.js';

/** Height of the camera above an endless floor of square tiles, in metres. */
export const floorView = { height: 1.5, fov: 50, tile: 1 };

/** Point on the floor seen at a place in the picture, or null above the horizon. `pitch` tilts the camera down, in degrees. */
export function floorPoint(px, py, { width, height, pitch }) {
  const reach = Math.tan(floorView.fov * Math.PI / 360);
  const [a, s] = [pitch * Math.PI / 180, height / 2];
  const [x, y] = [(px - width / 2) / s * reach, (s - py) / s * reach];
  const down = Math.sin(a) - y * Math.cos(a);
  const forward = Math.cos(a) + y * Math.sin(a);
  if (down <= 1e-6) return null;
  return [floorView.height * x / down, floorView.height * forward / down];
}

const light = [0.72, 0.6, 0.42];
const dark = [0.12, 0.07, 0.04];
export const tileAt = ([x, z]) => ((Math.floor(x / floorView.tile) + Math.floor(z / floorView.tile)) % 2 + 2) % 2 ? dark : light;
const flat = average([light, dark]);
const sky = [0.42, 0.58, 0.76];

/** Length and width, in tiles, of the patch of floor inside one pixel. */
export function footprint(px, py, view) {
  const [centre, right, up] = [[px, py], [px + 0.5, py], [px, py - 0.5]].map(([x, y]) => floorPoint(x, y, view));
  if (!centre || !right || !up) return [Infinity, Infinity];
  const size = p => 2 * Math.hypot(p[0] - centre[0], p[1] - centre[1]) / floorView.tile;
  return [size(up), size(right)];
}

// Mean of the tile pattern over a square of `size` tiles. A mip level stores such means.
function blurred(point, size) {
  if (size < 0.15) return tileAt(point);
  if (size > 6) return flat;
  const n = Math.min(10, Math.max(3, Math.ceil(size * 6)));
  return average(Array.from({ length: n * n }, (_, index) => tileAt([point[0] + ((index % n + 0.5) / n - 0.5) * size * floorView.tile, point[1] + ((Math.floor(index / n) + 0.5) / n - 0.5) * size * floorView.tile])));
}

/**
 * Picture of the tiled floor. `point` takes one sample. `mip` averages over a square as long as the patch.
 * `aniso` takes up to 8 small averages along the patch. `best` averages 100 samples inside the pixel.
 */
export function floorPicture({ width, height, pitch = 18, filter = 'point', shift = 0 }) {
  const view = { width, height, pitch };
  return Array.from({ length: height }, (_, row) => Array.from({ length: width }, (_, column) => {
    const [px, py] = [column + 0.5, row + 0.5];
    const moved = p => p && [p[0], p[1] + shift];
    const point = moved(floorPoint(px, py, view));
    if (!point) return sky;
    if (filter === 'point') return tileAt(point);
    if (filter === 'best') return average(Array.from({ length: 100 }, (_, index) => { const p = moved(floorPoint(column + (index % 10 + 0.5) / 10, row + (Math.floor(index / 10) + 0.5) / 10, view)); return p ? tileAt(p) : sky; }));
    const [long, short] = footprint(px, py, view);
    if (filter === 'mip') return blurred(point, long);
    if (!Number.isFinite(long)) return flat;
    const taps = Math.min(8, Math.max(1, Math.ceil(long / short)));
    const [from, to] = [moved(floorPoint(px, py + 0.5, view)), moved(floorPoint(px, py - 0.5, view))];
    if (!to) return flat;
    return average(Array.from({ length: taps }, (_, index) => { const t = (index + 0.5) / taps; return blurred([from[0] + t * (to[0] - from[0]), from[1] + t * (to[1] - from[1])], Math.max(short, long / taps)); }));
  }));
}

export const difference = (a, b) => {
  let [sum, count] = [0, 0];
  a.forEach((row, r) => row.forEach((colour, k) => { sum += Math.abs(colour[1] - b[r][k][1]); count += 1; }));
  return 100 * sum / count / (light[1] - dark[1]);
};

/** Square picture with tiles, seen in perspective and drawn as two triangles. With or without the division by distance. */
export function tiltedTiles({ width, height, corrected }) {
  // The far side is drawn 0.28 wide and the near side 0.76, so it is that many times farther away.
  const far = 0.76 / 0.28;
  const corners = [[0.12, 0.96, 1, 0, 0], [0.88, 0.96, 1, 1, 0], [0.64, 0.16, far, 1, 1], [0.36, 0.16, far, 0, 1]];
  const triangles = [[0, 1, 2], [0, 2, 3]].map(t => t.map(index => corners[index]));
  return Array.from({ length: height }, (_, row) => Array.from({ length: width }, (_, column) => {
    for (const triangle of triangles) {
      const weights = weightsAt(triangle.map(([x, y]) => [x * width, y * height]), [column + 0.5, row + 0.5]);
      if (!weights) continue;
      const scaled = weights.map((value, index) => corrected ? value / triangle[index][2] : value);
      const total = scaled.reduce((sum, value) => sum + value, 0);
      const [u, v] = [3, 4].map(key => scaled.reduce((sum, value, index) => sum + value * triangle[index][key], 0) / total);
      return tileAt([Math.min(5.999, u * 6), Math.min(5.999, v * 6)]);
    }
    return null;
  }));
}

