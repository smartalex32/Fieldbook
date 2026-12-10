import { EARTH_RADIUS, SPEED_OF_LIGHT, toDegrees, toRadians } from './common.js';

/**
 * Side-looking geometry over a smooth sphere of radius EARTH_RADIUS.
 * Inputs: platform altitude in metres and look angle in degrees from nadir.
 * Returns the incidence angle at the ground point, the slant range and the ground distance from nadir.
 * Returns null when the look ray misses the Earth (look angle beyond the horizon).
 */
export function curvedGeometry({ altitude, lookDeg }) {
  const orbitRadius = EARTH_RADIUS + altitude;
  const look = toRadians(lookDeg);
  const sinIncidence = orbitRadius / EARTH_RADIUS * Math.sin(look);
  if (lookDeg <= 0) return { incidenceDeg: 0, slantRange: altitude, groundRange: 0, flatSlantRange: altitude, flatIncidenceDeg: 0 };
  if (sinIncidence >= 1) return null;
  const incidence = Math.asin(sinIncidence);
  const slantRange = orbitRadius * Math.cos(look) - Math.sqrt(EARTH_RADIUS ** 2 - (orbitRadius * Math.sin(look)) ** 2);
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
  return toDegrees(Math.asin(EARTH_RADIUS / (EARTH_RADIUS + altitude)));
}

/** Slant-range resolution c / 2B in metres for bandwidth B in hertz. */
export function slantRangeResolution(bandwidth) {
  return SPEED_OF_LIGHT / (2 * bandwidth);
}

/** Ground-range resolution on locally flat ground: slant resolution / sin(incidence). Null at grazing-free nadir. */
export function groundRangeResolution(bandwidth, incidenceDeg) {
  const sine = Math.sin(toRadians(incidenceDeg));
  if (sine < 1e-6) return null;
  return slantRangeResolution(bandwidth) / sine;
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
