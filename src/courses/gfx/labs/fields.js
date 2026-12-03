export const gridSize = 64;
export const sideMetres = 630;
export const datasets = {
  temperature: { title: 'Temperature', unit: '°C', base: 20, amplitude: 6, range: [14, 26], level: 21 },
  wind: { title: 'Wind speed', unit: 'm/s', base: 7, amplitude: 5, range: [2, 12], level: 8 },
};

export function fieldAt(x, y, dataset) {
  const { base, amplitude } = datasets[dataset];
  const x1 = dataset === 'wind' ? 0.32 : 0.30;
  const x2 = dataset === 'wind' ? 0.68 : 0.73;
  const centres = [[x1, 0.4], [x2, 0.62]];
  const width = 0.12;
  const gradient = [0, 0];
  let value = base;
  centres.forEach(([cx, cy], i) => {
    const dx = x - cx;
    const dy = y - cy;
    const contribution = (i === 0 ? 1 : -1) * amplitude * Math.exp(-(dx * dx + dy * dy) / (2 * width ** 2));
    value += contribution;
    gradient[0] -= dx * contribution / (width ** 2 * sideMetres);
    gradient[1] -= dy * contribution / (width ** 2 * sideMetres);
  });
  return { value, gradient };
}

export function fieldGrid(dataset, size = gridSize) {
  return Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) => fieldAt(x / (size - 1), y / (size - 1), dataset)));
}

const edges = [[0, 1], [1, 2], [2, 3], [3, 0]];

// Input rows run north to south. Corners are top-left, top-right, bottom-right, bottom-left.
export function contourSegments(grid, level) {
  const segments = [];
  for (let y = 0; y < grid.length - 1; y++) {
    for (let x = 0; x < grid[y].length - 1; x++) {
      const points = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
      const shifted = points.map(([px, py]) => grid[py][px].value - level);
      const crossing = edges.map(([a, b]) => {
        if ((shifted[a] >= 0) === (shifted[b] >= 0)) return null;
        const t = shifted[a] / (shifted[a] - shifted[b]);
        return points[a].map((value, i) => value + t * (points[b][i] - value));
      });
      const existing = crossing.filter(Boolean);
      if (existing.length === 2) segments.push(existing);
      if (existing.length === 4) {
        const q = shifted[0] * shifted[2] - shifted[1] * shifted[3];
        const pairs = q >= 0 ? [[0, 1], [2, 3]] : [[0, 3], [1, 2]];
        pairs.forEach(([a, b]) => segments.push([crossing[a], crossing[b]]));
      }
    }
  }
  return segments;
}

// Nine samples of the Matplotlib Viridis table and a coarse Jet diagnostic palette.
export const palettes = {
  viridis: [[68, 1, 84], [71, 45, 123], [59, 82, 139], [44, 114, 142], [33, 145, 140],
    [40, 174, 128], [94, 201, 98], [173, 220, 48], [253, 231, 37]],
  jet: [[0, 0, 128], [0, 0, 255], [0, 128, 255], [0, 255, 255], [128, 255, 128],
    [255, 255, 0], [255, 128, 0], [255, 0, 0], [128, 0, 0]],
};
