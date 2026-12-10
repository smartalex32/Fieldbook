import { toRadians } from './common.js';

/**
 * Classify a planar slope seen by a side-looking radar on locally flat ground with parallel rays.
 * slopeDeg is positive when the slope faces the radar and negative when it faces away.
 */
export function classifySlope({ incidenceDeg, slopeDeg }) {
  if (slopeDeg >= incidenceDeg) return 'Layover';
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
  const front = Math.max(1, frontSlopeDeg);
  const back = Math.max(1, backSlopeDeg);
  const frontRun = height / Math.tan(toRadians(front));
  const backRun = height / Math.tan(toRadians(back));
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
  for (const point of points) {
    // A point is shadowed when terrain nearer the radar rises above the ray that would reach it.
    point.shadow = points.some(other => other.x < point.x
      && other.z > point.z + (point.x - other.x) / Math.tan(theta) + 1e-6);
  }
  points.forEach((point, i) => {
    const previous = points[i - 1];
    point.layover = Boolean(previous && point.slant < previous.slant - 1e-9 && !point.shadow);
  });
  return { points, peakX, footLeft, footRight, end, height };
}
