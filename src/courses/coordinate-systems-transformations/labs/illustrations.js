import {
  applyMatrix,
  axisAngleRotation,
  axisRotation,
  radians,
  cartesianFromCylindrical,
  project,
} from './geometry.js';
import { wgs84 } from './earth.js';

export const radial = (angle, r = 1) => cartesianFromCylindrical(r, radians(angle), 0).slice(0, 2);
export const arc = (x, y, r, a, b) =>
  Array.from({ length: 101 }, (_, i) => {
    const [dx, dy] = radial(a + ((b - a) * i) / 100, r);
    return [x + dx, y - dy];
  });
export function turn(degrees) {
  return [degrees, -degrees].map((a) => applyMatrix(axisRotation('Z', radians(a)), [2, 1, 0]).slice(0, 2));
}
export const hinge = (angle) => applyMatrix(axisAngleRotation([1, 1, 0], radians(angle)), [1, 0, 0]);
export const stored = (d) => [Math.fround(6400000 + d) - 6400000, Math.fround(d)];
export function picture(p) {
  const [x, y] = project(p, 38);
  return [200 + 91 * x, 138 - 91 * y];
}
export function swept(lambda, spin, radius) {
  return Array.from({ length: 97 }, (_, i) => {
    const a = lambda + (spin * i) / 96;
    return [radius * Math.cos(a), radius * Math.sin(a)];
  });
}
export const equatorialTravel = (seconds) => wgs84.semiMajorM * wgs84.nominalSpinRadPerSecond * seconds;
export const screen = ([x, y], ox, oy, unit) => [ox + unit * x, oy - unit * y];

// Spherical teaching model. The half-angle identity avoids cancellation on short arcs.
export function tangentDrop(distanceM, radiusM = 6371000) {
  return 2 * radiusM * Math.sin(distanceM / (2 * radiusM)) ** 2;
}
