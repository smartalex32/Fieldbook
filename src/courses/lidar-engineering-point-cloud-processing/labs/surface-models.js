import { wrenGround } from './cloud-models.js';
import { mulberry32, normal } from './ranging-models.js';

/** Wren Hollow local east/up profile at northing y (all in metres). Missing ground near x = 30 m models canopy occlusion. */
export function terrainTransect(y = 20, seed = 21) {
  const random = mulberry32(seed);
  const points = [];
  for (let x = 0.25; x < 40; x += 0.5) {
    const z = wrenGround(x, y);
    if (x < 29 || x > 33) points.push({ x, z: z + 0.025 * normal(random), cls: 2 });
    if (x > 8 && x < 34) {
      const height = x > 28 ? 10 + 2 * Math.cos(x) : 0.35 + 2 * (1 + Math.cos(x * 1.4));
      points.push({ x, z: z + height + 0.15 * random(), cls: height < 1 ? 3 : 5 });
    }
    if (x > 35 && x < 38) points.push({ x, z: z + 3, cls: 6 });
  }
  return points;
}

function extrema(elevations, radius, find) {
  return elevations.map((_, i) => {
    const supported = elevations.slice(Math.max(0, i - radius), i + radius + 1).filter(Number.isFinite);
    return supported.length ? find(...supported) : null;
  });
}

function grid(points, cellM, values, summarise = heights => heights.reduce((sum, height) => sum + height, 0) / heights.length) {
  return Array.from({ length: Math.ceil(40 / cellM) }, (_, index) => {
    const start = index * cellM;
    const end = Math.min(start + cellM, 40);
    const heights = points.filter(point => point.x >= start && point.x < end && values(point)).map(point => point.z);
    const elevation = heights.length ? summarise(heights) : null;
    return { x: (start + end) / 2, elevation, count: heights.length };
  });
}

/**
 * Progressive 1D morphological teaching model. Opens a half-metre minimum envelope
 * at radii up to half windowM, using a threshold in metres and slope in m/m.
 * Class labels are held-out truth and are used only for scoring.
 */
export function filterTerrain({ points, windowM, slope, thresholdM, cellM, y = 20 }) {
  const samples = grid(points, 0.5, () => true, heights => Math.min(...heights)).map(cell => cell.elevation);
  const ground = points.map(() => true);
  const maxRadius = Math.max(1, Math.round(windowM));
  for (let radius = 1; ; radius = Math.min(maxRadius, radius * 2)) {
    const opened = extrema(extrema(samples, radius, Math.min), radius, Math.max);
    for (let i = 0; i < points.length; i++) {
      const { x, z } = points[i];
      const local = opened[Math.floor(x / 0.5)];
      if (local === null || z - local > thresholdM + slope * radius * 0.5) ground[i] = false;
    }
    if (radius === maxRadius) break;
  }
  const classified = points.map((point, i) => ({ ...point, ground: ground[i] }));
  const dtm = grid(classified, cellM, point => point.ground);
  const dsm = grid(classified, cellM, () => true, heights => Math.max(...heights));
  const cells = dtm.map(({ x, count, elevation }, i) => {
    const upper = dsm[i].elevation;
    return { x, count, dtm: elevation, dsm: upper,
      chm: elevation === null || upper === null ? null : upper - elevation, truth: wrenGround(x, y) };
  });
  const supported = cells.filter(cell => cell.dtm !== null);
  const rmse = supported.length
    ? Math.sqrt(supported.reduce((sum, cell) => sum + (cell.dtm - cell.truth) ** 2, 0) / supported.length)
    : null;
  return {
    classified, cells, rmse,
    groundCount: classified.filter(point => point.ground).length,
    rejectGround: classified.filter(point => point.cls === 2 && !point.ground).length,
    admitObject: classified.filter(point => point.cls !== 2 && point.ground).length,
    validCells: supported.length,
  };
}
