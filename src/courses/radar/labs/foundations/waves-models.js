import { C0, DEG, EARTH_KM } from '../core/physics.js';

export const wavelengthCm = ghz => C0 / (ghz * 1e9) * 100;
/** Angular scale of a beam, wavelength over aperture, in degrees. */
export const beamScaleDeg = (ghz, diameter) => wavelengthCm(ghz) / 100 / diameter / DEG;
/** Share of the power that a straight receiving element collects when it is turned by `angle` degrees. */
export const polarizationShare = angle => Math.cos(angle * DEG) ** 2;
/** Usual start of the far field, in metres. */
export const farFieldM = (diameter, wavelength) => 2 * diameter ** 2 / wavelength;
/** Extra path to the edge of an aperture, in wavelengths, for a point source at a distance. */
export const edgeError = (diameter, wavelength, distance) => (Math.hypot(distance, diameter / 2) - distance) / wavelength;

/** Two waves of the same frequency. The direct one has amplitude 1. */
export function twoPaths({ amplitude, extraCm, wavelength = 10 }) {
  const phase = extraCm / wavelength * 360;
  const field = angle => [Math.cos(angle * DEG), amplitude * Math.cos((angle - phase) * DEG)];
  return { phase, field, power: 1 + amplitude ** 2 + 2 * amplitude * Math.cos(phase * DEG), least: (1 - amplitude) ** 2, most: (1 + amplitude) ** 2 };
}

/** Height in kilometres of a ray above a sea-level Earth whose radius is multiplied by k. Good for low angles. */
export const rayHeight = (km, elevation, k = 4 / 3, antenna = 0) => {
  const radius = k * EARTH_KM;
  return Math.sqrt(km * km + radius * radius + 2 * km * radius * Math.sin(elevation * DEG)) - radius + antenna;
};
/** Distance to the horizon in kilometres for a height in kilometres. */
export const horizonKm = (height, k = 4 / 3) => Math.sqrt(2 * k * EARTH_KM * height);
/** Elevation angle in degrees of the ray that just touches a ridge. */
export const grazingAngle = (ridgeKm, height, k = 4 / 3, antenna = 0) => Math.atan((height - antenna) / ridgeKm - ridgeKm / (2 * k * EARTH_KM)) / DEG;
/** Radius in metres of the first Fresnel zone between two points, `at` kilometres from the first. */
export const fresnelRadius = (wavelength, at, total) => Math.sqrt(wavelength * at * 1e3 * (total - at) * 1e3 / (total * 1e3));
/** Rain loss in decibels, one way and there and back. */
export const rainLoss = (perKm, km) => ({ one: perKm * km, two: 2 * perKm * km });

/** The part of a beam that passes a ridge, and the height it samples at the storm. */
export function beamAtStorm({ elevation, width = 1, k, antenna, ridgeKm = 30, ridge, storm }) {
  const low = elevation - width / 2; const high = elevation + width / 2;
  const clear = ridge > 0 ? grazingAngle(ridgeKm, ridge, k, antenna) : -90;
  const sea = -Math.sqrt(2 * antenna / (k * EARTH_KM)) / DEG;
  const from = Math.max(low, clear, sea);
  const open = Math.max(0, Math.min(1, (high - from) / width));
  return { low, high, from, sea, open, centre: rayHeight(storm, elevation, k, antenna), lowest: Math.max(0, rayHeight(storm, from, k, antenna)), top: rayHeight(storm, high, k, antenna) };
}

/** Blocked parts of a beam as [lower ray, upper ray, end]. Rays below the horizon end at the sea, the others are cut by the ridge. */
export function beamShadows({ low, high, from, sea }, horizon) {
  const ridge = Math.min(high, from);
  return [low < sea && [low, Math.min(high, sea), horizon], ridge > Math.max(low, sea) + 1e-9 && [Math.max(low, sea), ridge, undefined]].filter(Boolean);
}
