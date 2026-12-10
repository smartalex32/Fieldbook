// Scan geometry, footprint, density, georeferencing error and bathymetric refraction. Flat ground unless stated.

const DEG = Math.PI / 180;
const positive = value => Number.isFinite(value) && value > 0;

/** Swath width in metres from height above ground and full scan angle in degrees: W = 2 H tan(Θ/2). */
export const swathWidth = (heightM, fullAngleDeg) => 2 * heightM * Math.tan(fullAngleDeg * DEG / 2);

/** Slant range in metres at scan angle θ from nadir over flat ground. */
export const slantRange = (heightM, scanAngleDeg) => heightM / Math.cos(scanAngleDeg * DEG);

/**
 * Footprint on flat ground for a beam of full divergence γ (mrad).
 * The design control floors divergence at 0.2 mrad. The along-track axis is Rγ. The across-track axis stretches to Rγ / cos θ.
 */
export function footprint(heightM, divergenceMrad, scanAngleDeg) {
  if (!positive(heightM) || !Number.isFinite(divergenceMrad) || divergenceMrad < 0 || !(Math.abs(scanAngleDeg) < 90)) return null;
  const range = slantRange(heightM, scanAngleDeg);
  const minor = range * Math.max(0.2, divergenceMrad) / 1000;
  return { range, minor, major: minor / Math.cos(scanAngleDeg * DEG) };
}

export const scanPatterns = {
  zigzag: { name: 'Oscillating mirror (zigzag)', linesPerCycle: 2 },
  parallel: { name: 'Rotating polygon (parallel lines)', linesPerCycle: 1 },
  elliptical: { name: 'Palmer scanner (ellipses)', linesPerCycle: 2 },
};

/**
 * Spacing and density for a line scanner on flat ground.
 * scanHz is the mirror frequency; an oscillating mirror draws two lines per cycle.
 * Palmer forward and backward arcs count as two sweeps. Spacings are equivalent mean values,
 * and density is pulses per square metre for one pass. The UI limits height, angles and speed to positive values.
 */
export function scanDensity({ heightM, fullAngleDeg, prfHz, speedMs, scanHz, pattern = 'zigzag' }) {
  if (![heightM, fullAngleDeg, prfHz, speedMs, scanHz].every(positive) || fullAngleDeg >= 180) return null;
  const width = swathWidth(heightM, fullAngleDeg);
  const linesPerSecond = scanHz * (scanPatterns[pattern]?.linesPerCycle ?? 1);
  const pointsPerLine = prfHz / linesPerSecond;
  const acrossSpacing = width / pointsPerLine;
  const alongSpacing = speedMs / linesPerSecond;
  const density = prfHz / (width * speedMs);
  return {
    width, linesPerSecond, pointsPerLine, acrossSpacing, alongSpacing, density,
    nominalSpacing: 1 / Math.sqrt(density),
    edgeAlongGap: pattern === 'zigzag' ? 2 * alongSpacing : alongSpacing,
  };
}

/** USGS Lidar Base Specification 2025 rev. A, Table 1 density classes (pulses per square metre). */
export function densityQualityLevel(density) {
  if (density >= 8) return 'meets QL0/QL1 density (≥ 8)';
  if (density >= 2) return 'meets QL2 density (≥ 2)';
  if (density >= 0.5) return 'meets QL3 density (≥ 0.5)';
  return 'below QL3 density';
}

/**
 * Ground positions of the first pulses of a scan pattern, in metres.
 * x is across track (positive right), y is along track. Bounded by maxPoints.
 */
export function patternPoints({ heightM, fullAngleDeg, prfHz, speedMs, scanHz, pattern = 'zigzag', maxPoints = 360, durationS }) {
  const half = fullAngleDeg * DEG / 2;
  const duration = durationS ?? 2.5 / scanHz;
  const step = Math.max(1 / prfHz, duration / maxPoints);
  const points = [];
  for (let t = 0; t <= duration && points.length < maxPoints; t += step) {
    const phase = (t * scanHz) % 1;
    let angle;
    let along = speedMs * t;
    if (pattern === 'zigzag') angle = phase < 0.5 ? -half + 4 * half * phase : 3 * half - 4 * half * phase;
    else if (pattern === 'parallel') angle = -half + 2 * half * phase;
    else {
      angle = half * Math.cos(2 * Math.PI * phase);
      along += heightM * Math.tan(half) * Math.sin(2 * Math.PI * phase) * 0.35;
    }
    points.push([heightM * Math.tan(angle), along]);
  }
  return points;
}

export const platformPresets = {
  airborne: { name: 'Crewed aircraft (Wren Hollow)', heightM: 1200, fullAngleDeg: 40, prfKHz: 400, speedMs: 60, scanHz: 60, divergenceMrad: 0.25 },
  drone: { name: 'Drone (ULS)', heightM: 80, fullAngleDeg: 70, prfKHz: 240, speedMs: 8, scanHz: 50, divergenceMrad: 0.5 },
  vehicle: { name: 'Road vehicle, side-looking', heightM: 20, fullAngleDeg: 90, prfKHz: 600, speedMs: 15, scanHz: 100, divergenceMrad: 0.3 },
};

/**
 * First-order georeferencing error for one return over flat ground.
 * σR in metres, σθ in mrad (combined pointing, attitude and boresight noise), GNSS terms in metres.
 * Horizontal = √((σR sin θ)² + (R σθ cos θ)² + σ_GNSS,xy²); vertical = √((σR cos θ)² + (R σθ sin θ)² + σ_GNSS,z²).
 */
export function errorBudget({ heightM, scanAngleDeg, sigmaRangeM, sigmaAngleMrad, sigmaGnssZM = 0, sigmaGnssXYM = 0 }) {
  const theta = scanAngleDeg * DEG;
  const range = slantRange(heightM, scanAngleDeg);
  const pointing = range * sigmaAngleMrad / 1000;
  const terms = {
    rangeHorizontal: Math.abs(sigmaRangeM * Math.sin(theta)),
    rangeVertical: sigmaRangeM * Math.cos(theta),
    pointingHorizontal: pointing * Math.cos(theta),
    pointingVertical: Math.abs(pointing * Math.sin(theta)),
    gnssHorizontal: sigmaGnssXYM,
    gnssVertical: sigmaGnssZM,
  };
  const horizontal = Math.hypot(terms.rangeHorizontal, terms.pointingHorizontal, terms.gnssHorizontal);
  const vertical = Math.hypot(terms.rangeVertical, terms.pointingVertical, terms.gnssVertical);
  const verticalParts = [['Range', terms.rangeVertical], ['Pointing', terms.pointingVertical], ['GNSS', terms.gnssVertical]];
  const dominant = verticalParts.reduce((best, part) => (part[1] > best[1] ? part : best))[0];
  return { range, pointing, horizontal, vertical, terms, dominant };
}

/**
 * Systematic height error from an uncorrected boresight roll δ (mrad) at signed scan angle θ:
 * the point moves along the range circle, so dz ≈ R δ sin θ. Opposite sides of the swath tilt in opposite directions.
 */
export function boresightRollError(heightM, scanAngleDeg, rollMrad) {
  const range = slantRange(heightM, scanAngleDeg);
  return range * rollMrad / 1000 * Math.sin(scanAngleDeg * DEG);
}

/**
 * Bathymetric depth from the delay between surface and bottom returns.
 * Snell's law bends the beam towards the vertical and light travels at c/n in water.
 */
export function bathymetricDepth({ inWaterDelayNs, incidenceDeg, refractiveIndex = 1.33, speedOfLight = 299792458 }) {
  if (!Number.isFinite(inWaterDelayNs) || inWaterDelayNs < 0 || !(Math.abs(incidenceDeg) < 90)
    || !Number.isFinite(refractiveIndex) || refractiveIndex < 1 || !positive(speedOfLight)) return null;
  const waterAngle = Math.asin(Math.sin(incidenceDeg * DEG) / refractiveIndex);
  const slantPath = speedOfLight / refractiveIndex * inWaterDelayNs * 1e-9 / 2;
  const depth = slantPath * Math.cos(waterAngle);
  const naiveSlant = speedOfLight * inWaterDelayNs * 1e-9 / 2;
  return { waterAngleDeg: waterAngle / DEG, slantPath, depth, naiveDepth: naiveSlant * Math.cos(incidenceDeg * DEG) };
}

/** Range normalisation of intensity to a reference range, with an optional Lambertian incidence correction. */
export function normaliseIntensity(intensity, rangeM, referenceRangeM, incidenceDeg = 0) {
  if (!Number.isFinite(intensity) || intensity < 0 || !positive(rangeM) || !positive(referenceRangeM)
    || !(Math.abs(incidenceDeg) < 90)) return null;
  return intensity * (rangeM / referenceRangeM) ** 2 / Math.cos(incidenceDeg * DEG);
}
