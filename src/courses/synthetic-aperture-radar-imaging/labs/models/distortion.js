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
 * Returns ground points with slant-range coordinate (distance along the look direction) and shadow flags.
 */
export function ridgeProjection({ incidenceDeg, frontSlopeDeg, backSlopeDeg, height = 1000, samples = 121 }) {
  if (!(incidenceDeg > 0 && incidenceDeg < 90) || !(frontSlopeDeg >= 1 && frontSlopeDeg <= 85)
    || !(backSlopeDeg >= 1 && backSlopeDeg <= 85) || !Number.isFinite(height) || height <= 0
    || !Number.isInteger(samples) || samples < 2) return null;
  const frontRun = height / Math.tan(toRadians(frontSlopeDeg));
  const backRun = height / Math.tan(toRadians(backSlopeDeg));
  const margin = 800;
  const start = 0;
  const footLeft = margin;
  const peakX = footLeft + frontRun;
  const footRight = peakX + backRun;
  const end = footRight + margin;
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
