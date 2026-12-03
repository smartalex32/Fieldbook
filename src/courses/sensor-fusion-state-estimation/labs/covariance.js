// A 2D Gaussian's squared normalised distance has CDF 1 − exp(−d²/2).
export const contour95 = -2 * Math.log(0.05);

// Symmetric 2D position covariance in compact [xx, xy, yy] order (m²).
export function rotateCovariance([xx, xy, yy], angleRadians) {
  const c = Math.cos(angleRadians);
  const s = Math.sin(angleRadians);
  return [
    c * c * xx - 2 * c * s * xy + s * s * yy,
    c * s * (xx - yy) + (c * c - s * s) * xy,
    s * s * xx + 2 * c * s * xy + c * c * yy,
  ];
}

// Centre and semiaxes are in metres. Covariance entries are in m² and the
// squared-distance threshold is dimensionless. Also supports a
// zero-width direction when a positive-semidefinite covariance is singular.
export function covarianceEllipse([east, north], [xx, xy, yy], squaredDistanceThreshold = contour95) {
  const separation = Math.hypot(xx - yy, 2 * xy);
  const major = Math.sqrt(squaredDistanceThreshold * Math.max(0, (xx + yy + separation) / 2));
  const minor = Math.sqrt(squaredDistanceThreshold * Math.max(0, (xx + yy - separation) / 2));
  const angle = Math.atan2(2 * xy, xx - yy) / 2;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const points = Array.from({ length: 73 }, (_, index) => {
    const phase = index * Math.PI / 36;
    const along = major * Math.cos(phase);
    const across = minor * Math.sin(phase);
    return [east + c * along - s * across, north + s * along + c * across];
  });
  return { major, minor, angle, points };
}
