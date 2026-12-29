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

// NOAA radio blackout thresholds in multiples of the M1 irradiance.
export const flareLevels = {
  M1: { multiple: 1, level: 'R1' },
  M5: { multiple: 5, level: 'R2' },
  X1: { multiple: 10, level: 'R3' },
};

// The slider advances in hundredths of a decade. Snap to a tenth of a class.
export function flarePeak(step) {
  const raw = 10 ** (step / 100);
  const base = raw >= 100 ? 100 : raw >= 10 ? 10 : 1;
  const value = Math.round(10 * raw / base) * base / 10;
  const level = [10, 50, 100, 1000, 2000].filter(threshold => value >= threshold).length;
  const name = value >= 100 ? 'X' + value / 100 : value >= 10 ? 'M' + value / 10 : 'C' + value;
  return { name, value, level: level ? 'R' + level : 'Below R1' };
}
