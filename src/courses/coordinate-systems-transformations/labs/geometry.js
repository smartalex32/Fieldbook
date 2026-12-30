// SI metres and radians. Vectors are columns, matrices are arrays of rows.
export const radians = degrees => degrees * Math.PI / 180;
export const degrees = angleRad => angleRad * 180 / Math.PI;
export const add = (a, b) => a.map((value, i) => value + b[i]);
export const subtract = (a, b) => a.map((value, i) => value - b[i]);
export const scale = (v, factor) => v.map(value => value * factor);
export const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
export const transpose = matrix => matrix[0].map((_, i) => matrix.map(row => row[i]));
export const applyMatrix = (matrix, vector) => matrix.map(row => dot(row, vector));

export function multiply(a, b) {
  const columns = transpose(b);
  return a.map(row => columns.map(column => dot(row, column)));
}

export const identity = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

export function cartesianFromCylindrical(radiusM, azimuthRad, zM) {
  return [radiusM * Math.cos(azimuthRad), radiusM * Math.sin(azimuthRad), zM];
}

export function cartesianFromSpherical(rangeM, azimuthRad, elevationRad) {
  return cartesianFromCylindrical(
    Math.abs(elevationRad) === Math.PI / 2 ? 0 : rangeM * Math.cos(elevationRad),
    azimuthRad,
    rangeM * Math.sin(elevationRad),
  );
}

// Azimuth uses atan2's signed branch. Null records an unidentified angle.
export function angularCoordinates([x, y, z]) {
  const radiusM = Math.hypot(x, y);
  const rangeM = Math.hypot(radiusM, z);
  return {
    radiusM,
    rangeM,
    azimuthRad: radiusM === 0 ? null : Math.atan2(y, x),
    elevationRad: rangeM === 0 ? null : Math.atan2(z, radiusM),
  };
}

export function axisRotation(axis, angleRad) {
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  switch (axis) {
    case 'X': return [[1, 0, 0], [0, c, -s], [0, s, c]];
    case 'Y': return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
    case 'Z': return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
    default: throw new RangeError('Expected axis X, Y or Z.');
  }
}

// Sequence describes the chronological order of active right-hand rotations.
// An intrinsic step uses the current body axis. An extrinsic step uses a fixed axis.
export function eulerRotation(sequence, anglesRad, intrinsic) {
  return Array.from(sequence).reduce((rotation, axis, i) => {
    const step = axisRotation(axis, anglesRad[i]);
    return intrinsic ? multiply(rotation, step) : multiply(step, rotation);
  }, identity);
}

export function axisAngleRotation(axis, angleRad) {
  const length = Math.hypot(...axis);
  if (length === 0) throw new RangeError('Axis must be nonzero.');
  const [x, y, z] = scale(axis, 1 / length);
  const skew = [[0, -z, y], [z, 0, -x], [-y, x, 0]];
  const skewSquared = multiply(skew, skew);
  return identity.map((row, i) => row.map((value, j) =>
    value + Math.sin(angleRad) * skew[i][j] + (1 - Math.cos(angleRad)) * skewSquared[i][j]));
}

// Scalar-first Hamilton quaternions [w, x, y, z].
export function axisAngleQuaternion(axis, angleRad) {
  const length = Math.hypot(...axis);
  if (length === 0) throw new RangeError('Axis must be nonzero.');
  const half = angleRad / 2;
  return [Math.cos(half), ...scale(axis, Math.sin(half) / length)];
}

function unitQuaternion(q) {
  const length = Math.hypot(...q);
  if (length === 0) throw new RangeError('Quaternion must be nonzero.');
  return scale(q, 1 / length);
}

export function quaternionRotation(q) {
  const [w, x, y, z] = unitQuaternion(q);
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
    [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
    [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
  ];
}

// Interpolation fraction is in [0, 1]. At an exact half-turn either arc is valid.
export function slerp(start, end, fraction) {
  const a = unitQuaternion(start);
  let b = unitQuaternion(end);
  let alignment = dot(a, b);
  if (alignment < 0) {
    b = scale(b, -1);
    alignment = -alignment;
  }
  if (alignment > 0.9995) {
    return unitQuaternion(add(scale(a, 1 - fraction), scale(b, fraction)));
  }
  const angle = Math.acos(alignment);
  return add(scale(a, Math.sin((1 - fraction) * angle) / Math.sin(angle)),
    scale(b, Math.sin(fraction * angle) / Math.sin(angle)));
}

export function rigidTransform(rotation, offsetM) {
  return [...rotation.map((row, i) => [...row, offsetM[i]]), [0, 0, 0, 1]];
}

export function applyTransform(transform, vector, weight = 1) {
  return applyMatrix(transform, [...vector, weight]).slice(0, 3);
}

export function inverseRigid(transform) {
  const rotation = transpose(transform.slice(0, 3).map(row => row.slice(0, 3)));
  const offset = transform.slice(0, 3).map(row => row[3]);
  return rigidTransform(rotation, scale(applyMatrix(rotation, offset), -1));
}

export function transformCovariance(jacobian, covariance) {
  return multiply(multiply(jacobian, covariance), transpose(jacobian));
}

// Planar azimuth runs anticlockwise from +x. Evaluate range (m) and azimuth (rad) at the mean.
export function polarJacobian(rangeM, azimuthRad) {
  const c = Math.cos(azimuthRad);
  const s = Math.sin(azimuthRad);
  return [[c, -rangeM * s], [s, rangeM * c]];
}

// Right, up and towards the viewer form a right-handed camera basis.
// Discard depth only after the rotation. SVG reverses up at the final drawing step.
export function cameraCoordinates([x, y, z], viewDeg, elevationDeg = 24) {
  const azimuth = radians(viewDeg);
  const tilt = radians(elevationDeg);
  const right = x * Math.cos(azimuth) + y * Math.sin(azimuth);
  const away = -x * Math.sin(azimuth) + y * Math.cos(azimuth);
  return [right, z * Math.cos(tilt) + away * Math.sin(tilt), z * Math.sin(tilt) - away * Math.cos(tilt)];
}

export function project(point, viewDeg, elevationDeg) {
  return cameraCoordinates(point, viewDeg, elevationDeg).slice(0, 2);
}

// The slider and both drawings use the same 101 samples on [0, 1].
// Angles enter and leave the lab in degrees. A quaternion sign change
// leaves the end rotation unchanged even across the ±180° display cut.
export function yawPaths(start, end, negative) {
  const axis = [0, 0, 1];
  const xAxis = [1, 0, 0];
  const a = axisAngleQuaternion(axis, radians(start));
  const b = scale(axisAngleQuaternion(axis, radians(end)), negative ? -1 : 1);
  const paths = Array.from({ length: 101 }, (_, i) => {
    const t = i / 100;
    const q = slerp(a, b, t);
    const yaw = start * (1 - t) + end * t;
    return {
      t, q, yaw,
      short: applyMatrix(quaternionRotation(q), xAxis),
      raw: applyMatrix(axisAngleRotation(axis, radians(yaw)), xAxis),
    };
  });
  return { paths, endQuaternion: b };
}
