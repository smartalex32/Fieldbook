import { CONSTANTS } from './models.js';

// Fixed detector orientation. Each rate is in particles per cm² per second.
// At zero seconds the second interval contributes nothing.
export function particleExposure(weakSeconds = 60) {
  if (!Number.isFinite(weakSeconds) || weakSeconds < 0) throw new RangeError('Expected a non-negative duration');
  const strongSeconds = 30;
  const strongRate = 200;
  const weakRate = 50;
  const strong = strongSeconds * strongRate;
  const weak = weakSeconds * weakRate;
  return { strongRate, weakRate, strongSeconds, end: strongSeconds + weakSeconds, strong, weak, total: strong + weak };
}

// At distanceAu astronomical units the same cone of sunlight covers
// areaRatio times its area at Earth. A panel faces a steady Sun.
export function sunlight(distanceAu = 1) {
  if (!Number.isFinite(distanceAu) || distanceAu <= 0) throw new RangeError('Expected a positive distance');
  const areaRatio = distanceAu ** 2;
  return { distanceAu, areaRatio, irradiance: CONSTANTS.totalSolarIrradiance / areaRatio };
}
