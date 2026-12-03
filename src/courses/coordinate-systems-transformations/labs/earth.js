import { applyMatrix, axisRotation, radians, subtract } from './geometry.js';

export const wgs84 = {
  semiMajorM: 6378137,
  flattening: 1 / 298.257223563,
  nominalSpinRadPerSecond: 7.292115e-5,
};

// Geodetic latitude and east-positive longitude in radians, ellipsoidal height in metres.
// At a mathematical pole, all longitude labels represent the same position at a given height.
export function geodeticToEcef(latitudeRad, longitudeRad, heightM, ellipsoid = wgs84) {
  const { semiMajorM, flattening } = ellipsoid;
  const e2 = flattening * (2 - flattening);
  const sinLat = Math.sin(latitudeRad);
  const n = semiMajorM / Math.sqrt(1 - e2 * sinLat * sinLat);
  const horizontalM = (n + heightM) * Math.cos(latitudeRad);
  return [
    horizontalM * Math.cos(longitudeRad),
    horizontalM * Math.sin(longitudeRad),
    (n * (1 - e2) + heightM) * sinLat,
  ];
}

// Rows are the local unit axes expressed in ECEF. Longitude fixes the tangent heading at a pole.
export function ecefToEnuBasis(latitudeRad, longitudeRad) {
  const sLat = Math.sin(latitudeRad);
  const cLat = Math.cos(latitudeRad);
  const sLon = Math.sin(longitudeRad);
  const cLon = Math.cos(longitudeRad);
  return [
    [-sLon, cLon, 0],
    [-sLat * cLon, -sLat * sLon, cLat],
    [cLat * cLon, cLat * sLon, sLat],
  ];
}

export function ecefToEnu(pointEcefM, originEcefM, latitudeRad, longitudeRad) {
  return applyMatrix(ecefToEnuBasis(latitudeRad, longitudeRad), subtract(pointEcefM, originEcefM));
}

export const enuToNed = ([east, north, up]) => [north, east, -up];

// Constant positive spin, axes aligned at elapsedSeconds = 0. Position only.
export function ecefToToyInertial(pointEcefM, elapsedSeconds) {
  return applyMatrix(axisRotation('Z', wgs84.nominalSpinRadPerSecond * elapsedSeconds), pointEcefM);
}

export const station = { latitudeRad: radians(45), longitudeRad: radians(-90), heightM: 120 };
