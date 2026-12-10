import { EARTH_RADIUS, SPEED_OF_LIGHT, toDegrees, toRadians } from './common.js';

/**
 * Side-looking geometry over a smooth sphere of radius EARTH_RADIUS.
 * Inputs: platform altitude in metres and look angle in degrees from nadir.
 * Returns the incidence angle at the ground point, the slant range and the ground distance from nadir.
 * Returns null when the look ray misses the Earth (look angle beyond the horizon).
 */
export function curvedGeometry({ altitude, lookDeg }) {
  if (!Number.isFinite(altitude) || altitude <= 0 || !(lookDeg >= 0 && lookDeg < 90)) return null;
  const orbitRadius = EARTH_RADIUS + altitude;
  const look = toRadians(lookDeg);
  const sinIncidence = orbitRadius / EARTH_RADIUS * Math.sin(look);
  if (lookDeg === 0) return { incidenceDeg: 0, slantRange: altitude, groundRange: 0, flatSlantRange: altitude, flatIncidenceDeg: 0 };
  if (lookDeg > horizonLookDeg(altitude)) return null;
  const incidence = Math.asin(Math.min(1, sinIncidence));
  const slantRange = orbitRadius * Math.cos(look) - Math.sqrt(Math.max(0, EARTH_RADIUS ** 2 - (orbitRadius * Math.sin(look)) ** 2));
  const earthAngle = incidence - look;
  return {
    incidenceDeg: toDegrees(incidence),
    slantRange,
    groundRange: EARTH_RADIUS * earthAngle,
    flatSlantRange: altitude / Math.cos(look),
    flatIncidenceDeg: lookDeg,
  };
}

/** Largest look angle in degrees that still meets the sphere. */
export function horizonLookDeg(altitude) {
  return Number.isFinite(altitude) && altitude > 0 ? toDegrees(Math.asin(EARTH_RADIUS / (EARTH_RADIUS + altitude))) : null;
}

/** Slant-range resolution c / 2B in metres for bandwidth B in hertz. */
export function slantRangeResolution(bandwidth) {
  return Number.isFinite(bandwidth) && bandwidth > 0 ? SPEED_OF_LIGHT / (2 * bandwidth) : null;
}

/** Ground-range resolution on locally flat ground: slant resolution / sin(incidence). Null at grazing-free nadir. */
export function groundRangeResolution(bandwidth, incidenceDeg) {
  const sine = Math.sin(toRadians(incidenceDeg));
  const slant = slantRangeResolution(bandwidth);
  if (!(incidenceDeg > 0 && incidenceDeg <= 90) || sine < 1e-6 || slant === null) return null;
  return slant / sine;
}

/** Ground width of the swath between two look angles, in metres. */
export function swathWidth({ altitude, nearLookDeg, farLookDeg }) {
  const near = curvedGeometry({ altitude, lookDeg: nearLookDeg });
  const far = curvedGeometry({ altitude, lookDeg: farLookDeg });
  if (!near || !far) return null;
  return far.groundRange - near.groundRange;
}

/** Round-trip delay in seconds for a slant range in metres. */
export const roundTripDelay = slantRange => 2 * slantRange / SPEED_OF_LIGHT;
