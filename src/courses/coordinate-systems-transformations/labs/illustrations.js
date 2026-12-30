import {
  applyMatrix,
  add,
  dot,
  scale,
  eulerRotation,
  transpose,
  axisAngleQuaternion,
  axisAngleRotation,
  axisRotation,
  radians,
  cartesianFromCylindrical,
  project,
} from './geometry.js';
import { ecefToEnuBasis, geodeticToEcef, wgs84 } from './earth.js';

export const radial = (angle, r = 1) => cartesianFromCylindrical(r, radians(angle), 0).slice(0, 2);
export const arc = (x, y, r, a, b) =>
  Array.from({ length: 101 }, (_, i) => {
    const [dx, dy] = radial(a + ((b - a) * i) / 100, r);
    return [x + dx, y - dy];
  });
export function ruler(degrees) {
  const fixed = [2, 1];
  const axes = [radial(degrees), radial(degrees + 90)];
  const readings = axes.map((axis) => dot(fixed, axis));
  const feet = axes.map((axis, i) => scale(axis, readings[i]));
  const turned = applyMatrix(axisRotation('Z', radians(degrees)), [...fixed, 0]).slice(0, 2);
  return { fixed, turned, axes, readings, feet };
}
export function turn(degrees) {
  const { turned, readings } = ruler(degrees);
  return [turned, readings];
}
export const hinge = (angle) => applyMatrix(axisAngleRotation([1, 1, 0], radians(angle)), [1, 0, 0]);
export const stored = (d) => [Math.fround(6400000 + d) - 6400000, Math.fround(d)];
export function picture(p, x = 200, y = 138, unit = 91, view = 38, elevation = 24) {
  return screen(project(p, view, elevation), x, y, unit);
}

// Looking from the positive pin towards the foot. The foot projects to the origin.
export const pinTip = (angle) => picture(hinge(angle), 188, 131, 88 * Math.SQRT2, 135, 0);
export const orderProbe = (sequence) =>
  applyMatrix(eulerRotation(sequence, [Math.PI / 2, Math.PI / 2], false), [0, 1, 0]);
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

// Rows here list the images of the original x, y and z unit directions.
export const turnedAxes = transpose(axisRotation('Z', Math.PI / 2));
export const reflectedAxes = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, -1],
];
export function secondTurn(moving, angle) {
  return applyMatrix(eulerRotation('ZY', [Math.PI / 2, radians(angle)], moving), [1, 0, 0]);
}
export const storedQuarterTurn = axisAngleQuaternion([0, 0, 1], Math.PI / 2);

// On the teaching sphere, up and the radius coincide. East and north span
// the tangent plane, so its four corners have the same projection on up.
export function localGlobe() {
  const axes = ecefToEnuBasis(radians(40), 0);
  const [east, north, anchor] = axes;
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([e, n]) => add(anchor, add(scale(east, e * 0.51), scale(north, n * 0.28))));
  const equator = Array.from({ length: 101 }, (_, i) => [...radial(i * 3.6), 0]);
  return { axes, anchor, corners, equator };
}

export function anchorDifference() {
  const anchor = geodeticToEcef(0, 0, 0);
  const delta = [2, 4, 6];
  const magnification = 400000;
  return { anchor, point: add(anchor, delta), enlarged: add(anchor, scale(delta, magnification)) };
}
