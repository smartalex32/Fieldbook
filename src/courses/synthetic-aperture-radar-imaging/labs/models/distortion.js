import { toRadians } from './common.js';

/**
 * Classify a planar slope seen by a side-looking radar on locally flat ground with parallel rays.
 * slopeDeg is positive when the slope faces the radar and negative when it faces away.
 */
export function classifySlope({ incidenceDeg, slopeDeg }) {
  if (!(incidenceDeg > 0 && incidenceDeg < 90) || !(Math.abs(slopeDeg) < 90)) return null;
  if (slopeDeg === incidenceDeg) return 'Zero span';
  if (slopeDeg > incidenceDeg) return 'Layover';
  if (slopeDeg <= -(90 - incidenceDeg)) return 'Shadow';
  if (slopeDeg > 0) return 'Foreshortening';
  if (slopeDeg < 0) return 'Stretching';
  return 'Flat';
}

/**
 * Slant-range extent of a slope divided by the slant-range extent of flat ground of the same surface length:
 * sin(θi − α) / sin θi. Values below 1 compress the slope, zero collapses it into one range cell,
 * and negative values reverse the order of its points (layover).
 */
export function slopeCompression({ incidenceDeg, slopeDeg }) {
  if (!(incidenceDeg > 0 && incidenceDeg < 90) || !(Math.abs(slopeDeg) < 90)) return null;
  return Math.sin(toRadians(incidenceDeg - slopeDeg)) / Math.sin(toRadians(incidenceDeg));
}

/** Local incidence angle on the slope in degrees, θi − α. Values beyond 90° mean the slope is not illuminated. */
export const localIncidence = ({ incidenceDeg, slopeDeg }) => incidenceDeg - slopeDeg;

/**
 * Sample a symmetric-or-not ridge profile and project each point into slant range.
 * The radar is to the left (smaller x) and rays travel down and to the right at the incidence angle.
 * `before` and `after` are the lengths of level ground on each side, in the units of the height.
 * Returns ground points with slant-range coordinate (distance along the look direction) and shadow flags.
 */
export function ridgeProjection({ incidenceDeg, frontSlopeDeg, backSlopeDeg, height = 1000, samples = 121, before = 800, after = 800 }) {
  if (!(incidenceDeg > 0 && incidenceDeg < 90) || !(frontSlopeDeg >= 1 && frontSlopeDeg <= 85)
    || !(backSlopeDeg >= 1 && backSlopeDeg <= 85) || !Number.isFinite(height) || height <= 0
    || !Number.isInteger(samples) || samples < 2) return null;
  const frontRun = height / Math.tan(toRadians(frontSlopeDeg));
  const backRun = height / Math.tan(toRadians(backSlopeDeg));
  const start = 0;
  const footLeft = before;
  const peakX = footLeft + frontRun;
  const footRight = peakX + backRun;
  const end = footRight + after;
  const elevation = x => {
    if (x <= footLeft || x >= footRight) return 0;
    return x <= peakX ? height * (x - footLeft) / frontRun : height * (footRight - x) / backRun;
  };
  const theta = toRadians(incidenceDeg);
  const points = Array.from({ length: samples }, (_, i) => {
    const x = start + (end - start) * i / (samples - 1);
    const z = elevation(x);
    return { x, z, slant: x * Math.sin(theta) - z * Math.cos(theta) };
  });
  // A nearby point blocks the ray to a farther point if it rises above that ray.
  // Include the exact crest so the horizon does not depend on the sampling grid.
  const footSlant = footLeft * Math.sin(theta);
  const crestSlant = peakX * Math.sin(theta) - height * Math.cos(theta);
  const folds = frontSlopeDeg > incidenceDeg;
  let highestHorizon = -Infinity;
  for (const point of points) {
    if (point.x > peakX) {
      highestHorizon = Math.max(highestHorizon, height + peakX / Math.tan(theta));
    }
    const horizon = point.z + point.x / Math.tan(theta);
    point.shadow = point.x > peakX && highestHorizon > horizon + 1e-6;
    point.reversed = folds && point.x > footLeft && point.x < peakX;
    // Every illuminated branch intersecting the folded range interval contributes to mixed returns.
    point.layover = folds && !point.shadow && point.slant >= crestSlant - 1e-9 && point.slant <= footSlant + 1e-9;
    highestHorizon = Math.max(highestHorizon, horizon);
  }
  return { points, peakX, footLeft, footRight, end, height };
}

/** Ground distance by which a point at `height` appears too near the radar when flat ground is assumed. Same units as the height. */
export const reliefShift = (height, incidenceDeg) => height / Math.tan(toRadians(incidenceDeg));

/**
 * Brightness of a slope compared with level ground of the same material, in decibels, before terrain correction.
 * The model takes a constant gamma nought and the ground area that falls into each range sample. Valid while the slope is neither in layover nor in shadow.
 */
export function slopeBrightnessDb({ incidenceDeg, slopeDeg }) {
  const local = incidenceDeg - slopeDeg;
  if (!(local > 0 && local < 90)) return null;
  return 10 * Math.log10(Math.tan(toRadians(incidenceDeg)) / Math.tan(toRadians(local)));
}

/**
 * Lit ground that falls into each cell of an image that assumes flat ground, for a 1 km ridge with its summit at 0.
 * A place at height z lands z / tan θ nearer the radar. Each cell gives the lit length of ground divided by the cell length.
 */
export function ridgeImage({ incidenceDeg, frontSlopeDeg, backSlopeDeg, from = -3, to = 3.4, cells = 64 }) {
  const [frontRun, backRun] = [frontSlopeDeg, backSlopeDeg].map(slope => 1 / Math.tan(toRadians(slope)));
  const profile = ridgeProjection({ incidenceDeg, frontSlopeDeg, backSlopeDeg, height: 1, before: -from - frontRun, after: to - backRun, samples: 1281 });
  const places = profile.points.map(point => ({ ...point, x: point.x - profile.peakX, image: point.x - profile.peakX - point.z / Math.tan(toRadians(incidenceDeg)) }));
  const size = (to - from) / cells;
  const strip = Array(cells).fill(0);
  places.forEach(({ shadow, image }) => { const cell = Math.floor((image - from) / size); if (!shadow && cell >= 0 && cell < cells) strip[cell] += (to - from) / 1280 / size; });
  return { places, strip };
}
