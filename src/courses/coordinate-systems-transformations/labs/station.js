import { add, applyTransform, axisRotation, multiply, rigidTransform, scale, subtract, transformCovariance } from './geometry.js';

// Site frame W is topocentric ENU. The mast body has +x forward, +y left and +z up.
// Sensor axes align with the body at the mount, then yaw about its +z by mountYawRad.
export function stationChain({ pointSensorM, mountYawRad, bodyYawRad, bodyEastM }) {
  const sensorToBody = rigidTransform(axisRotation('Z', mountYawRad), [1, 0, 2]);
  const bodyToWorld = rigidTransform(axisRotation('Z', bodyYawRad), [bodyEastM, 3, 0]);
  const sensorToWorld = multiply(bodyToWorld, sensorToBody);
  return {
    sensorToBody,
    bodyToWorld,
    sensorToWorld,
    pointBodyM: applyTransform(sensorToBody, pointSensorM),
    pointWorldM: applyTransform(sensorToWorld, pointSensorM),
    originWorldM: applyTransform(sensorToWorld, [0, 0, 0]),
  };
}

export function yawCovariance(yawRad, sigmaXM, sigmaYM) {
  const rotation = axisRotation('Z', yawRad).slice(0, 2).map(row => row.slice(0, 2));
  return transformCovariance(rotation, [[sigmaXM ** 2, 0], [0, sigmaYM ** 2]]);
}

// A 1-standard-deviation contour parameterised from the original independent axes.
export function covarianceContour(yawRad, sigmaXM, sigmaYM) {
  return Array.from({ length: 65 }, (_, i) => {
    const angle = i * Math.PI / 32;
    return add(scale([Math.cos(yawRad), Math.sin(yawRad)], sigmaXM * Math.cos(angle)),
      scale([-Math.sin(yawRad), Math.cos(yawRad)], sigmaYM * Math.sin(angle)));
  });
}

// Coordinates relative to the mast base, still using the fixed world axes.
export function mastPlan(chain) {
  const base = applyTransform(chain.bodyToWorld, [0, 0, 0]);
  return {
    base,
    sensor: subtract(chain.originWorldM, base),
    tip: subtract(chain.pointWorldM, base),
  };
}
