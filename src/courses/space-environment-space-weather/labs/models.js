// Pure models for the Space Environment & Space Weather labs and lesson examples.
// Every function is independent of React. Units are SI unless a name says otherwise
// (for example `densityCm3`, `speedKmS`, `bzNt`). Each model states its fixed assumptions
// beside the calculation. Results never return NaN for inputs inside the documented ranges.

import { msisTable } from './msis-table.js';

export const CONSTANTS = Object.freeze({
  elementaryCharge: 1.602176634e-19, // C
  electronMass: 9.1093837015e-31, // kg
  protonMass: 1.67262192369e-27, // kg
  atomicMassUnit: 1.66053906660e-27, // kg
  speedOfLight: 299792458, // m/s
  vacuumPermittivity: 8.8541878128e-12, // F/m
  vacuumPermeability: 1.25663706212e-6, // N/A²
  boltzmann: 1.380649e-23, // J/K
  stefanBoltzmann: 5.670374419e-8, // W m⁻² K⁻⁴
  earthRadius: 6.371e6, // m
  earthMu: 3.986004418e14, // m³/s²
  // IGRF-14 epoch 2025 dipole: sqrt(29350.0² + 1410.3² + 4545.5²) nT.
  dipoleSurfaceField: 2.9733e-5, // T, magnitude at the magnetic equator on the surface
  astronomicalUnit: 1.495978707e11, // m
  totalSolarIrradiance: 1361, // W/m², ECSS-E-ST-10-04C Rev.1 Table 6-2
});

const { elementaryCharge: q0, electronMass, protonMass, speedOfLight: c, earthRadius: RE } = CONSTANTS;

export const SPECIES = Object.freeze({
  electron: { label: 'Electron', mass: electronMass, charge: -q0 },
  proton: { label: 'Proton', mass: protonMass, charge: q0 },
  alpha: { label: 'Helium nucleus', mass: 6.6446573357e-27, charge: 2 * q0 },
});

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const deg = Math.PI / 180;

// ---------------------------------------------------------------------------
// Units and particle kinematics

/** Converts electronvolts to joules. */
export const eVToJoule = energyEv => energyEv * q0;

/** Relativistic kinematics for kinetic energy `energyEv` and rest mass `mass` (kg). */
export function kinematics(energyEv, mass) {
  const restEnergy = mass * c * c;
  const kineticRatio = eVToJoule(Math.max(0, energyEv)) / restEnergy;
  const gamma = 1 + kineticRatio;
  const beta = Math.sqrt(kineticRatio * (kineticRatio + 2)) / gamma;
  const speed = beta * c;
  const momentum = gamma * mass * speed;
  return { gamma, beta, speed, momentum };
}

/**
 * Gyration in a uniform field. `fieldT` in tesla, `pitchDeg` between velocity and field.
 * Returns gyroradius (m), gyrofrequency (Hz), period (s) and the parallel speed (m/s).
 */
export function gyration({ energyEv, species = 'proton', fieldT, pitchDeg = 90 }) {
  const { mass, charge } = SPECIES[species];
  const { gamma, speed, momentum } = kinematics(energyEv, mass);
  const field = Math.max(fieldT, 0);
  const perpendicularMomentum = momentum * Math.sin(pitchDeg * deg);
  const gyroradius = perpendicularMomentum === 0 ? 0 : perpendicularMomentum / (Math.abs(charge) * field);
  const frequency = Math.abs(charge) * field / (2 * Math.PI * gamma * mass);
  return {
    gamma, speed, gyroradius, frequency, period: 1 / frequency,
    parallelSpeed: speed * Math.cos(pitchDeg * deg),
    pitchDeg,
  };
}

// ---------------------------------------------------------------------------
// Dipole field

/**
 * Centred, untilted dipole with its moment pointing to geographic south, so the field
 * points north (+z) at the magnetic equator. Position in metres, field in tesla.
 */
export function dipoleField(x, y, z, surfaceField = CONSTANTS.dipoleSurfaceField) {
  const r2 = x * x + y * y + z * z;
  const r = Math.sqrt(r2);
  const scale = -surfaceField * RE ** 3 / (r2 * r2 * r);
  return [3 * x * z * scale, 3 * y * z * scale, (2 * z * z - x * x - y * y) * scale];
}

/** Field magnitude (T) on shell L at magnetic latitude `latitudeDeg`, along the field line r = L RE cos²λ. */
export function dipoleMagnitude(L, latitudeDeg = 0, surfaceField = CONSTANTS.dipoleSurfaceField) {
  const s = Math.sin(latitudeDeg * deg);
  const cosine = Math.cos(latitudeDeg * deg);
  return surfaceField / L ** 3 * Math.sqrt(1 + 3 * s * s) / cosine ** 6;
}

/** Mirror latitude (degrees) for equatorial pitch angle `pitchDeg`; independent of L in a dipole. */
export function mirrorLatitude(pitchDeg) {
  const target = Math.sin(clamp(pitchDeg, 0.01, 90) * deg) ** 2;
  if (target >= 1) return 0;
  // ratio(λ) = B_eq / B(λ) = cos⁶λ / √(1 + 3 sin²λ) decreases from 1 to 0 on [0°, 90°).
  const ratio = lat => {
    const s = Math.sin(lat * deg);
    return Math.cos(lat * deg) ** 6 / Math.sqrt(1 + 3 * s * s);
  };
  let low = 0; let high = 89.999;
  for (let i = 0; i < 80; i += 1) {
    const mid = (low + high) / 2;
    if (ratio(mid) > target) low = mid; else high = mid;
  }
  return (low + high) / 2;
}

/**
 * Equatorial loss-cone half-angle (degrees) for shell L, taking loss at `lossAltitudeKm`.
 * The footpoint is where the field line r = L RE cos²λ reaches RE + h.
 */
export function lossCone(L, lossAltitudeKm = 100) {
  const footRadius = RE + lossAltitudeKm * 1e3;
  const cos2 = footRadius / (L * RE);
  if (cos2 >= 1) return { pitchDeg: 90, footLatitudeDeg: 0 };
  const footLatitudeDeg = Math.acos(Math.sqrt(cos2)) / deg;
  const ratio = dipoleMagnitude(L, 0) / dipoleMagnitude(L, footLatitudeDeg);
  return { pitchDeg: Math.asin(Math.sqrt(ratio)) / deg, footLatitudeDeg };
}

/**
 * Guiding-centre drift period (s) for an equatorially mirroring particle on shell L:
 * T = 4π |q| B0 RE² / (3 L p v). Valid when the gyroradius is small compared with L RE.
 */
export function equatorialDriftPeriod({ energyEv, species = 'proton', L }) {
  const { mass, charge } = SPECIES[species];
  const { speed, momentum } = kinematics(energyEv, mass);
  return 4 * Math.PI * Math.abs(charge) * CONSTANTS.dipoleSurfaceField * RE * RE / (3 * L * momentum * speed);
}

/**
 * Bounce-averaged drift period (s) for equatorial pitch angle α: the equatorial value scaled by
 * 0.5 / (0.35 + 0.15 sin α). This common dipole approximation is checked against traced orbits.
 */
export function driftPeriod({ energyEv, species = 'proton', L, pitchDeg = 90 }) {
  return equatorialDriftPeriod({ energyEv, species, L }) * 0.5 / (0.35 + 0.15 * Math.sin(clamp(pitchDeg, 0, 90) * deg));
}

/** Approximate bounce period (s): T_b ≈ 4 L RE / v × (1.30 − 0.56 sin α_eq). */
export function bouncePeriod({ energyEv, species = 'proton', L, pitchDeg }) {
  const { speed } = kinematics(energyEv, SPECIES[species].mass);
  return 4 * L * RE / speed * (1.30 - 0.56 * Math.sin(pitchDeg * deg));
}

// ---------------------------------------------------------------------------
// Relativistic Boris pusher

function borisStep(position, momentumPerMass, charge, mass, field, dt) {
  // momentumPerMass is u = γ v (m/s). With no electric field the magnitude of u is conserved.
  const [ux, uy, uz] = momentumPerMass;
  const gamma = Math.sqrt(1 + (ux * ux + uy * uy + uz * uz) / (c * c));
  const factor = charge * dt / (2 * gamma * mass);
  const tx = factor * field[0]; const ty = factor * field[1]; const tz = factor * field[2];
  const t2 = tx * tx + ty * ty + tz * tz;
  const sx = 2 * tx / (1 + t2); const sy = 2 * ty / (1 + t2); const sz = 2 * tz / (1 + t2);
  const px = ux + (uy * tz - uz * ty);
  const py = uy + (uz * tx - ux * tz);
  const pz = uz + (ux * ty - uy * tx);
  const nx = ux + (py * sz - pz * sy);
  const ny = uy + (pz * sx - px * sz);
  const nz = uz + (px * sy - py * sx);
  const nextGamma = Math.sqrt(1 + (nx * nx + ny * ny + nz * nz) / (c * c));
  return {
    position: [position[0] + nx / nextGamma * dt, position[1] + ny / nextGamma * dt, position[2] + nz / nextGamma * dt],
    momentumPerMass: [nx, ny, nz],
  };
}

/**
 * Traces a particle with the relativistic Boris scheme.
 * mode 'uniform': field `fieldT` along +z, particle starts at the origin, traced for `gyrations` periods.
 * mode 'dipole': particle starts at the magnetic equator on shell L with equatorial pitch angle `pitchDeg`,
 *   traced until it completes one drift orbit, `maxSteps` is reached, or it reaches 100 km altitude.
 * Each step uses dt = (local gyroperiod) / stepsPerGyration. Returns down-sampled points (≤ maxPoints).
 */
export function traceParticle({
  mode = 'dipole', species = 'proton', energyEv = 1e7, pitchDeg = 60, L = 4, fieldT = 1e-7,
  gyrations = 3, stepsPerGyration = 32, maxSteps = 60000, maxPoints = 1200, freeFlightSeconds = 1,
}) {
  const { mass, charge } = SPECIES[species];
  const { gamma, speed } = kinematics(energyEv, mass);
  const pitch = clamp(pitchDeg, 0, 90) * deg;
  const uniform = mode === 'uniform';
  const outsideAtmosphere = uniform || L * RE > RE + 1e5;
  if (speed === 0 || !outsideAtmosphere || (uniform && fieldT <= 0)) {
    const origin = [0, uniform ? 0 : Math.max(0, L) * RE, 0, 0];
    const time = uniform && fieldT <= 0 && speed > 0 ? Math.max(0, freeFlightSeconds) : 0;
    const points = time ? [origin, [time, 0, time * speed * Math.sin(pitch), time * speed * Math.cos(pitch)]] : [origin];
    return {
      points, time, steps: 0, lost: !outsideAtmosphere, capped: false, maxLatitudeDeg: 0,
      longitudeTravelledDeg: 0, driftDirection: null, measuredDriftPeriod: null, relativeSpeedChange: 0,
    };
  }
  const u = gamma * speed;
  const fieldAt = mode === 'uniform'
    ? () => [0, 0, fieldT]
    : (p) => dipoleField(p[0], p[1], p[2]);
  // Equator: the dipole field points along +z there, so the parallel velocity is along z.
  // With the perpendicular velocity along +y, the gyration centre lies at +x for a positive charge,
  // so the start point is shifted by one gyroradius to place the guiding centre on shell L.
  const equatorialRadius = mode === 'uniform' ? 0
    : u * mass * Math.sin(pitch) / (Math.abs(charge) * dipoleMagnitude(L, 0));
  let position = mode === 'uniform' ? [0, 0, 0] : [L * RE - Math.sign(charge) * equatorialRadius, 0, 0];
  let momentumPerMass = [0, u * Math.sin(pitch), u * Math.cos(pitch)];
  const raw = [[0, ...position]];
  let time = 0; let steps = 0; let maxLatitude = 0; let longitude = 0;
  let previousAngle = 0; let lost = false;
  const uniformEnd = uniform ? gyrations * 2 * Math.PI * gamma * mass / (Math.abs(charge) * fieldT) : 0;
  const driftEstimate = mode === 'dipole' ? equatorialDriftPeriod({ energyEv, species, L }) : 0;
  // A fixed step keeps Boris symmetric over each gyration. A step that follows the local field
  // changes with gyrophase and adds a spurious drift. Size it for the strongest field on the
  // orbit, the mirror-point field B_eq / sin²α (capped at 100 km altitude for small pitch angles).
  const strongest = mode === 'uniform'
    ? fieldT
    : Math.min(dipoleMagnitude(L, 0) / Math.sin(pitch) ** 2, dipoleMagnitude(L, lossCone(L).footLatitudeDeg));
  const dt = 2 * Math.PI * gamma * mass / (Math.abs(charge) * strongest) / stepsPerGyration;
  while (steps < maxSteps && (!uniform || time < uniformEnd)) {
    const field = fieldAt(position);
    const stepTime = mode === 'uniform' ? Math.min(dt, uniformEnd - time) : dt;
    ({ position, momentumPerMass } = borisStep(position, momentumPerMass, charge, mass, field, stepTime));
    time += stepTime; steps += 1;
    raw.push([time, position[0], position[1], position[2]]);
    if (mode === 'uniform') {
      if (time >= uniformEnd) break;
      continue;
    }
    const r = Math.hypot(position[0], position[1], position[2]);
    maxLatitude = Math.max(maxLatitude, Math.abs(Math.asin(position[2] / r)) / deg);
    const angle = Math.atan2(position[1], position[0]);
    let change = angle - previousAngle;
    if (change > Math.PI) change -= 2 * Math.PI;
    if (change < -Math.PI) change += 2 * Math.PI;
    longitude += change; previousAngle = angle;
    if (r < RE + 1e5) { lost = true; break; }
    if (Math.abs(longitude) >= 2 * Math.PI) break;
    if (time > 1.5 * driftEstimate && driftEstimate > 0) break;
  }
  const count = Math.min(raw.length, Math.max(2, maxPoints));
  const points = count === 1 ? raw : Array.from({ length: count }, (_, index) => raw[Math.round(index * (raw.length - 1) / (count - 1))]);
  const finalU = Math.hypot(...momentumPerMass);
  const measuredDriftPeriod = mode === 'dipole' && Math.abs(longitude) > 0.05
    ? 2 * Math.PI * time / Math.abs(longitude) : null;
  return {
    // Keep up to three unthinned turns for the enlarged projection.
    initialTurns: raw.slice(0, 1 + Math.ceil(3 * stepsPerGyration * strongest / (uniform ? fieldT : dipoleMagnitude(L, 0)))),
    points, steps, time, lost, capped: steps >= maxSteps,
    maxLatitudeDeg: maxLatitude,
    longitudeTravelledDeg: longitude / deg,
    // Positive longitude change is eastward (counter-clockwise viewed from north).
    driftDirection: longitude === 0 ? null : longitude > 0 ? 'east' : 'west',
    measuredDriftPeriod,
    relativeSpeedChange: u === 0 ? 0 : Math.abs(finalU - u) / u,
  };
}

// ---------------------------------------------------------------------------
// Plasma scales

/** Debye length (m) for electron density `densityM3` and electron temperature `temperatureEv`. */
export function debyeLength(densityM3, temperatureEv) {
  if (!(densityM3 > 0) || !(temperatureEv >= 0)) throw new RangeError('Use positive electron density and nonnegative temperature.');
  return Math.sqrt(CONSTANTS.vacuumPermittivity * temperatureEv / (densityM3 * q0));
}

/** Electron plasma frequency (Hz). */
export const plasmaFrequency = densityM3 =>
  Math.sqrt(densityM3 * q0 * q0 / (CONSTANTS.vacuumPermittivity * electronMass)) / (2 * Math.PI);

/** Plasma beta: thermal pressure n k (Te + Ti) over magnetic pressure B²/2μ0. */
export function plasmaBeta(densityM3, temperatureEv, fieldT) {
  if (!(fieldT > 0)) throw new RangeError('Use a positive magnetic field magnitude.');
  return densityM3 * 2 * temperatureEv * q0 / (fieldT * fieldT / (2 * CONSTANTS.vacuumPermeability));
}

/** Solar wind dynamic pressure (Pa) for a proton density in cm⁻³ and speed in km/s. */
export const dynamicPressure = (densityCm3, speedKmS) => densityCm3 * 1e6 * protonMass * (speedKmS * 1e3) ** 2;

// ---------------------------------------------------------------------------
// Magnetopause and storms

/** Pressure-balance standoff in RE: (f² B0² / (2 μ0 Pdyn))^(1/6) with compression factor f. */
export function pressureBalanceStandoff(pressurePa, compression = 2) {
  const magnetic = (compression * CONSTANTS.dipoleSurfaceField) ** 2 / (2 * CONSTANTS.vacuumPermeability);
  return (magnetic / Math.max(pressurePa, 1e-15)) ** (1 / 6);
}

/** ECSS-E-ST-10-04C Rev.1 Eq. E-2: Lmp = 107.4 (n u²)^(−1/6), n in cm⁻³ and u in km/s. */
export const ecssStandoff = (densityCm3, speedKmS) => 107.4 * (Math.max(densityCm3, 1e-6) * speedKmS ** 2) ** (-1 / 6);

/** Shue et al. (1998) standoff r0 (RE) and flaring exponent α; pressure in nPa, Bz in nT. */
export function shueMagnetopause(bzNt, pressureNpa) {
  const pressure = Math.max(pressureNpa, 0.05);
  const r0 = (10.22 + 1.29 * Math.tanh(0.184 * (bzNt + 8.14))) * pressure ** (-1 / 6.6);
  const alpha = (0.58 - 0.007 * bzNt) * (1 + 0.024 * Math.log(pressure));
  return { r0, alpha, radiusAt: thetaRad => r0 * (2 / (1 + Math.cos(thetaRad))) ** alpha };
}

export const GEOSTATIONARY_RE = 42164e3 / RE;

// Invert the Shue radius at GEO. The displayed band is an additive radial offset.
export function crossingAngle(shape, offset = 0) {
  const target = GEOSTATIONARY_RE - offset;
  if (shape.r0 >= target) return 0;
  return Math.acos(2 * (shape.r0 / target) ** (1 / shape.alpha) - 1);
}

/** Dawn–dusk electric field E_y = v Bs in mV/m (Bs = −Bz when Bz < 0, else 0). */
export const dawnDuskField = (speedKmS, bzNt) => speedKmS * Math.max(0, -bzNt) * 1e-3;

/** Converts a dynamic pressure in nPa to eV/cm³. */
export const npaToEvPerCm3 = pressureNpa => pressureNpa * 1e-9 / q0 / 1e6;

export const BURTON = Object.freeze({
  injectionPerHour: -1.5e-3 * 3600, // nT/h per mV/m
  thresholdMvPerM: 0.5,
  decayHours: 1 / (3.6e-5 * 3600), // 7.7 h
  pressureCoefficient: 0.20, // nT per √(eV/cm³)
  quietOffset: 20, // nT
});

/**
 * Synthetic CME driver: quiet wind, a sheath at `arrivalHour` lasting `sheathHours`, then a
 * magnetic cloud with `cloudBz` for `cloudHours`, then a recovering high-speed wake.
 */
export function syntheticCmeDriver({ cmeSpeedKmS = 800, sheathBz = -5, cloudBz = -20, cloudHours = 12,
  arrivalHour = 6, sheathHours = 6, quietDensityCm3 = 5 }) {
  return (hour) => {
    if (hour < arrivalHour) return { speed: 400, density: quietDensityCm3, bz: 1, phase: 'Quiet solar wind' };
    if (hour < arrivalHour + sheathHours) return { speed: cmeSpeedKmS, density: 4 * quietDensityCm3, bz: sheathBz, phase: 'Shocked sheath' };
    if (hour < arrivalHour + sheathHours + cloudHours) return { speed: 0.9 * cmeSpeedKmS, density: quietDensityCm3, bz: cloudBz, phase: 'Magnetic cloud' };
    return { speed: Math.max(400, 0.75 * cmeSpeedKmS), density: quietDensityCm3, bz: 1, phase: 'Recovering wind' };
  };
}

/**
 * Burton, McPherron and Russell (1975) storm model integrated with a forward step `stepHours`.
 * d(Dst*) / dt = Q(E_y) − Dst* / τ and Dst = Dst* + b√P − c.
 */
export function burtonStorm({ driver, hours = 72, stepHours = 0.1, initialDstStar = 0, decayHours = BURTON.decayHours }) {
  if (!(stepHours > 0 && stepHours <= decayHours / 2) || !(hours >= 0) || !Number.isFinite(hours)) {
    throw new RangeError('Use a finite simulation horizon and a step of at most half the positive decay time.');
  }
  const series = [];
  let dstStar = initialDstStar;
  const steps = Math.ceil(hours / stepHours);
  for (let i = 0; i <= steps; i += 1) {
    const hour = Math.min(hours, i * stepHours);
    const wind = driver(hour);
    const field = dawnDuskField(wind.speed, wind.bz);
    const injection = field > BURTON.thresholdMvPerM ? BURTON.injectionPerHour * (field - BURTON.thresholdMvPerM) : 0;
    const pressureNpa = dynamicPressure(wind.density, wind.speed) * 1e9;
    const dst = dstStar + BURTON.pressureCoefficient * Math.sqrt(npaToEvPerCm3(pressureNpa)) - BURTON.quietOffset;
    series.push({ hour, dst, dstStar, field, injection, pressureNpa, standoff: shueMagnetopause(wind.bz, pressureNpa).r0, phase: wind.phase });
    dstStar += Math.min(stepHours, hours - hour) * (injection - dstStar / decayHours);
  }
  const minimum = series.reduce((low, point) => (point.dst < low.dst ? point : low), series[0]);
  const closest = series.reduce((low, point) => (point.standoff < low.standoff ? point : low), series[0]);
  return { series, minimum, closest };
}

/** Illustrative bands for minimum Dst in nT. NOAA G levels require a separate Kp observation. */
export function stormClass(minimumDst) {
  if (minimumDst <= -250) return 'Super-storm (≤ −250 nT)';
  if (minimumDst <= -100) return 'Intense (−100 to −250 nT)';
  if (minimumDst <= -50) return 'Moderate (−50 to −100 nT)';
  return 'Below storm level (> −50 nT)';
}

/** Ring-current energy (J) in the dipole estimate for a pressure-corrected Dst depression. */
export function ringCurrentEnergy(dstStarNt) {
  const dipoleEnergy = 4 * Math.PI / (3 * CONSTANTS.vacuumPermeability) * CONSTANTS.dipoleSurfaceField ** 2 * RE ** 3;
  return Math.max(0, -1.5 * dipoleEnergy * (dstStarNt * 1e-9) / CONSTANTS.dipoleSurfaceField);
}

// ---------------------------------------------------------------------------
// Thermosphere density from the frozen NRLMSIS table

function bracket(nodes, value) {
  const v = clamp(value, nodes[0], nodes[nodes.length - 1]);
  let i = 0;
  while (i < nodes.length - 2 && v > nodes[i + 1]) i += 1;
  const span = nodes[i + 1] - nodes[i];
  return { i, w: span > 0 ? (v - nodes[i]) / span : 0 };
}

/**
 * Interpolates the NRLMSIS 2.1 global-mean table: log density varies linearly with altitude,
 * F10.7 and Ap between nodes. Altitudes outside 150–800 km extrapolate the end slope and set
 * `extrapolated`. F10.7 and Ap are clamped to the table range (65–250 sfu, Ap 0–240).
 */
export function thermosphereDensity({ altitudeKm, f107 = 140, ap = 15, quantity = 'massDensity' }) {
  const table = msisTable[quantity];
  const heights = msisTable.altitudesKm;
  const f = bracket(msisTable.f107, f107);
  const a = bracket(msisTable.ap, ap);
  const logAt = index => {
    const corner = (fi, ai) => Math.log(table[fi][ai][index]);
    const low = corner(f.i, a.i) * (1 - a.w) + corner(f.i, a.i + 1) * a.w;
    const high = corner(f.i + 1, a.i) * (1 - a.w) + corner(f.i + 1, a.i + 1) * a.w;
    return low * (1 - f.w) + high * f.w;
  };
  const last = heights.length - 1;
  let index; let weight;
  if (altitudeKm <= heights[0]) { index = 0; weight = (altitudeKm - heights[0]) / (heights[1] - heights[0]); }
  else if (altitudeKm >= heights[last]) { index = last - 1; weight = 1 + (altitudeKm - heights[last]) / (heights[last] - heights[last - 1]); }
  else { ({ i: index, w: weight } = bracket(heights, altitudeKm)); }
  const value = Math.exp(logAt(index) * (1 - weight) + logAt(index + 1) * weight);
  return { value, extrapolated: altitudeKm < heights[0] || altitudeKm > heights[last] };
}

/** Local density scale height (km) from the table slope: H = −Δh / Δln ρ. */
export function densityScaleHeight({ altitudeKm, f107, ap }) {
  const below = thermosphereDensity({ altitudeKm: altitudeKm - 5, f107, ap }).value;
  const above = thermosphereDensity({ altitudeKm: altitudeKm + 5, f107, ap }).value;
  return 10 / Math.log(below / above);
}

/** Isothermal scale height (km) H = kT / (m g) for temperature T (K) and molecular mass in u. */
export function isothermalScaleHeight({ temperatureK, massU, altitudeKm }) {
  const g = 9.80665 * (RE / (RE + altitudeKm * 1e3)) ** 2;
  return CONSTANTS.boltzmann * temperatureK / (massU * CONSTANTS.atomicMassUnit * g) / 1e3;
}

/** Circular-orbit decay rate (m/s, negative) da/dt = −ρ √(μ a) / C_b, with C_b = m / (C_D A) in kg/m². */
export function decayRate({ densityKgM3, altitudeKm, ballisticCoefficient }) {
  const a = RE + altitudeKm * 1e3;
  return -densityKgM3 * Math.sqrt(CONSTANTS.earthMu * a) / ballisticCoefficient;
}

/** F10.7 at time `years` for a sinusoidal 11-year cycle between `low` and `high`, starting at `phase` (0 = minimum). */
export function cycleF107(years, { low = 65, high = 250, periodYears = 11, phase = 0 } = {}) {
  const angle = 2 * Math.PI * (years / periodYears + phase);
  return low + (high - low) * (1 - Math.cos(angle)) / 2;
}

const SECONDS_PER_YEAR = 365.25 * 86400;

/**
 * Orbital lifetime of a circular orbit, stepping down in altitude by `stepKm`.
 * Activity is either constant (`f107`, `ap`) or follows `cycle` (an options object for cycleF107).
 * `densityAt(altitudeKm, f107, ap)` can replace the table for testing. Stops at `endKm` or `maxYears`.
 */
export function orbitalLifetime({
  startKm = 450, endKm = 150, ballisticCoefficient = 75.8, f107 = 140, ap = 15, cycle = null,
  stepKm = 1, maxYears = 200, densityAt = null, densityFactor = 1,
}) {
  if (!(Number.isFinite(stepKm) && stepKm > 0)) throw new RangeError('Altitude step must be positive and finite');
  if (!(Number.isFinite(ballisticCoefficient) && ballisticCoefficient > 0)) {
    throw new RangeError('Ballistic coefficient must be positive and finite');
  }
  if (!(Number.isFinite(maxYears) && maxYears >= 0)) throw new RangeError('Time horizon must be finite and nonnegative');
  const density = densityAt ?? ((h, f, a) => thermosphereDensity({ altitudeKm: h, f107: f, ap: a }).value);
  const track = [[0, startKm]];
  let years = 0; let altitude = startKm;
  while (altitude > endKm + 1e-9) {
    const step = Math.min(stepKm, altitude - endKm);
    const mid = altitude - step / 2;
    const activity = cycle ? cycleF107(years, cycle) : f107;
    const rate = -decayRate({ densityKgM3: density(mid, activity, ap) * densityFactor, altitudeKm: mid, ballisticCoefficient });
    const elapsed = step * 1e3 / rate / SECONDS_PER_YEAR;
    if (elapsed > maxYears - years) {
      track.push([maxYears, altitude - rate * (maxYears - years) * SECONDS_PER_YEAR / 1e3]);
      return { years: maxYears, capped: true, track };
    }
    years += elapsed;
    altitude -= step;
    track.push([years, altitude]);
  }
  return { years, capped: false, track };
}

// ---------------------------------------------------------------------------
// Ionosphere

/** First-order ionospheric group delay (m) for total electron content in TECU and frequency in Hz. */
export function ionosphericDelay(tecu, frequencyHz) {
  if (!(frequencyHz > 0)) throw new RangeError('Use a positive radio frequency.');
  return 40.3 * tecu * 1e16 / (frequencyHz * frequencyHz);
}

// ---------------------------------------------------------------------------
// Radiation exposure (synthetic teaching curves)

/**
 * Synthetic one-year dose–depth curves, in krad(Si) per year behind a solid aluminium sphere of
 * thickness t (mm). Direct electron dose falls quickly, the proton term falls more slowly,
 * and the cosmic-ray component is fixed. The MEO and GEO examples add a slowly attenuated
 * secondary X-ray term with synthetic coefficients. The curves illustrate those relationships.
 */
export const REGIMES = Object.freeze({
  'leo-low': { label: 'LEO 450 km, 51.6° (option A)', electrons: 3, electronScale: 0.55, protons: 0.6, protonScale: 1.5, protonPower: 1, floor: 0.01, letFlux: 3, aoExposed: true, hazards: 'Drag, atomic oxygen, South Atlantic Anomaly protons, debris' },
  'leo-polar': { label: 'LEO 700 km sun-synchronous (option B)', electrons: 15, electronScale: 0.6, protons: 1.6, protonScale: 1.5, protonPower: 1, floor: 0.02, letFlux: 10, aoExposed: true, hazards: 'Polar-cap solar particles, auroral charging, South Atlantic Anomaly, densest debris band' },
  meo: { label: 'MEO 20 200 km, 55°', electrons: 6000, electronScale: 0.85, protons: 3, protonScale: 2, protonPower: 1.2, secondaryXRayScale: 35, floor: 0.02, letFlux: 25, aoExposed: false, hazards: 'Outer-belt electrons, internal charging, high total dose' },
  geo: { label: 'GEO 35 786 km', electrons: 1500, electronScale: 0.7, protons: 0.5, protonScale: 2, protonPower: 1.2, secondaryXRayScale: 18, floor: 0.02, letFlux: 28, aoExposed: false, hazards: 'Surface and internal charging, outer-belt electrons, solar particles, magnetopause crossings' },
  interplanetary: { label: 'Interplanetary near 1 au', electrons: 0, electronScale: 1, protons: 4, protonScale: 1, protonPower: 1.3, floor: 0.02, letFlux: 30, aoExposed: false, hazards: 'Unshielded solar particle events and galactic cosmic rays' },
});

/** Synthetic annual dose (krad(Si)/year) behind `shieldMm` of aluminium in a regime. */
export function annualDose(regimeKey, shieldMm) {
  const r = REGIMES[regimeKey];
  const t = Math.max(0, shieldMm);
  const electron = r.electrons * Math.exp(-t / r.electronScale);
  const proton = r.protons / (1 + t / r.protonScale) ** r.protonPower;
  const secondaryXRay = (r.secondaryXRayScale ?? 0) * (1 - Math.exp(-t / 0.9)) * Math.exp(-t / 18);
  return { total: electron + proton + secondaryXRay + r.floor, electron, proton, secondaryXRay, floor: r.floor };
}

/** Mission dose with a radiation design margin compared with a part rating (krad(Si)). */
export function doseMargin({ regime, shieldMm, years, designMargin = 2, partRatingKrad = 30 }) {
  const dose = annualDose(regime, shieldMm).total * years;
  const required = designMargin * dose;
  return {
    dose, required, partRatingKrad, pass: partRatingKrad >= required,
    arealDensityGcm2: shieldMm * 0.1 * 2.70,
    marginRatio: partRatingKrad / Math.max(dose, 1e-12),
  };
}

/** Weibull single-event cross-section (cm²) at LET (MeV cm²/mg). */
export function weibullCrossSection(let_, { saturation = 1e-4, threshold = 5, width = 20, shape = 1.5 }) {
  if (let_ <= threshold) return 0;
  return saturation * (1 - Math.exp(-(((let_ - threshold) / width) ** shape)));
}

/**
 * Event rate (per day) = Σ σ(LET) × (heavy-ion flux in each LET bin). The integral spectrum is synthetic:
 * Φ(>LET) = letFlux × (LET^(−2) − 100^(−2)) per cm² per day from 1 to 100 MeV cm²/mg.
 * The shifted integral reaches zero smoothly at the upper cutoff.
 */
export function singleEventRate({ regime = 'leo-low', device = {} }) {
  const integral = let_ => REGIMES[regime].letFlux * Math.max(0, let_ ** -2 - 100 ** -2);
  const edges = Array.from({ length: 121 }, (_, i) => 10 ** (i / 60)); // 1 to 100, log spaced
  let rate = 0;
  const bins = [];
  for (let i = 0; i < edges.length - 1; i += 1) {
    const mid = Math.sqrt(edges[i] * edges[i + 1]);
    const flux = integral(edges[i]) - integral(edges[i + 1]);
    const contribution = weibullCrossSection(mid, device) * flux;
    rate += contribution;
    bins.push({ let: mid, flux, contribution });
  }
  return { perDay: rate, perYear: rate * 365.25, bins };
}

// ---------------------------------------------------------------------------
// Materials exposure

export const KAPTON = Object.freeze({ erosionYieldCm3: 3.0e-24, densityGcm3: 1.4273 });

/** Atomic-oxygen flux (atoms m⁻² s⁻¹) at ram speed `speedMs` with exposure factor 0–1. */
export function atomicOxygen({ altitudeKm, f107 = 140, ap = 15, speedMs = 7.6e3, exposure = 1 }) {
  const density = thermosphereDensity({ altitudeKm, f107, ap, quantity: 'oxygen' }).value;
  return { density, flux: density * speedMs * exposure };
}

/** Recession depth (µm) and fluence (atoms/cm²) for a material with erosion yield `yieldCm3`. */
export function aoErosion({ fluxM2s, years, yieldCm3 = KAPTON.erosionYieldCm3 }) {
  const fluence = fluxM2s * 1e-4 * years * SECONDS_PER_YEAR;
  return { fluence, recessionUm: fluence * yieldCm3 * 1e4 };
}

/** Radiative-equilibrium temperature (K) of a plate absorbing on `absorbingArea` and emitting on `emittingArea`. */
export function equilibriumTemperature({ absorptance, emissivity, irradiance = CONSTANTS.totalSolarIrradiance, areaRatio = 1 }) {
  if (!(emissivity > 0 && areaRatio > 0)) throw new RangeError('Use positive emissivity and emitting area ratio.');
  return (absorptance * irradiance / (emissivity * CONSTANTS.stefanBoltzmann * areaRatio)) ** 0.25;
}

/** Fully constrained thermal stress (Pa) σ = E Δα ΔT for modulus E (Pa), CTE mismatch (1/K) and swing (K). */
export const constrainedThermalStress = (modulusPa, cteMismatch, swingK) => modulusPa * cteMismatch * swingK;

/** Internal-charging field (V/m) after `seconds` for current density J (A/m²), resistivity (Ω m) and relative permittivity. */
export function internalChargingField({ currentDensity, resistivity, relativePermittivity = 3, seconds }) {
  const tau = CONSTANTS.vacuumPermittivity * relativePermittivity * resistivity;
  const steady = currentDensity * resistivity;
  return { field: -steady * Math.expm1(-seconds / tau), steady, timeConstant: tau };
}

// ---------------------------------------------------------------------------
// Debris and meteoroids

/** Probability of at least one impact: P = 1 − exp(−F A t), flux F per m² per year. */
export const impactProbability = (fluxPerM2Year, areaM2, years) => -Math.expm1(-fluxPerM2Year * areaM2 * years);

/** Kinetic energy (J) of a sphere of diameter (m) and density (kg/m³) at speed (m/s). */
export function impactEnergy({ diameterM, densityKgM3 = 2700, speedMs = 10e3 }) {
  const mass = densityKgM3 * Math.PI * diameterM ** 3 / 6;
  return { mass, energy: 0.5 * mass * speedMs * speedMs };
}

// ---------------------------------------------------------------------------
// Forecast timing and uncertainty

/** Constant-speed transit time (h) over `distanceKm` at `speedKmS`. */
export const transitHours = (speedKmS, distanceKm = CONSTANTS.astronomicalUnit / 1e3) => distanceKm / Math.max(speedKmS, 1e-6) / 3600;

/** Warning time (min) from an L1 monitor 1.5 million km upstream. */
export const l1LeadMinutes = (speedKmS, distanceKm = 1.5e6) => distanceKm / Math.max(speedKmS, 1e-6) / 60;

/** Mulberry32 pseudo-random generator returning numbers in [0, 1). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal sample using Box–Muller with a supplied uniform generator. */
export function normal(random) {
  const u = Math.max(random(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}

/** Linear-interpolated percentile p (0–100) of an ascending array. */
export function percentile(sorted, p) {
  if (!sorted.length) return null;
  const position = clamp(p, 0, 100) / 100 * (sorted.length - 1);
  const low = Math.floor(position);
  const high = Math.min(sorted.length - 1, low + 1);
  return sorted[low] + (sorted[high] - sorted[low]) * (position - low);
}

/** Counts `values` into `count` equal bins between `min` and `max`. */
export function histogram(values, min, max, count = 20) {
  if (!Number.isInteger(count) || count < 1) throw new RangeError('Choose at least one histogram bin.');
  const width = (max - min) / count || 1;
  const bins = Array.from({ length: count }, (_, i) => ({ start: min + i * width, end: min + (i + 1) * width, count: 0 }));
  for (const value of values) bins[clamp(Math.floor((value - min) / width), 0, count - 1)].count += 1;
  return bins;
}

function summarise(values, threshold, above) {
  const sorted = [...values].sort((x, y) => x - y);
  const exceed = values.filter(value => (above ? value > threshold : value < threshold)).length;
  return {
    samples: values, sorted,
    p10: percentile(sorted, 10), p50: percentile(sorted, 50), p90: percentile(sorted, 90),
    mean: values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1),
    probability: exceed / Math.max(values.length, 1),
  };
}

/**
 * CME arrival ensemble: each sample draws a speed from a normal distribution (clipped to 250–3000 km/s)
 * and travels the Sun–Earth distance at constant speed. Reports the probability of arrival before `windowHours`.
 */
export function arrivalEnsemble({ samples = 300, seed = 2026, speedMean = 900, speedSigma = 200, windowHours = 48 }) {
  const random = mulberry32(seed);
  const hours = Array.from({ length: clamp(Math.round(samples), 1, 2000) }, () =>
    transitHours(clamp(speedMean + speedSigma * normal(random), 250, 3000)));
  return summarise(hours, windowHours, false);
}

/**
 * Lifetime ensemble: each sample draws a ballistic coefficient, a mean F10.7 and an Ap from normal
 * distributions with relative standard deviations, clipped to the table range, then integrates the
 * lifetime with constant activity (or a cycle with a random phase when `cycle` is true).
 * Reports the probability that the lifetime exceeds `limitYears`.
 */
export function lifetimeEnsemble({
  samples = 200, seed = 2026, startKm = 450, ballisticCoefficient = 75.8, coefficientSpread = 0.15,
  f107 = 140, f107Spread = 0.3, ap = 15, apSpread = 0.5, cycle = false, limitYears = 5, stepKm = 2,
}) {
  const random = mulberry32(seed);
  const count = clamp(Math.round(samples), 1, 1000);
  const years = [];
  let capped = 0;
  for (let i = 0; i < count; i += 1) {
    const coefficient = Math.max(5, ballisticCoefficient * (1 + coefficientSpread * normal(random)));
    const activity = clamp(f107 * (1 + f107Spread * normal(random)), 65, 250);
    const index = clamp(ap * (1 + apSpread * normal(random)), 0, 240);
    const phase = random();
    const amplitude = Math.min(activity - 65, 250 - activity);
    const sample = orbitalLifetime({
      startKm, ballisticCoefficient: coefficient, f107: activity, ap: index, stepKm, maxYears: Math.max(100, limitYears),
      cycle: cycle ? { low: activity - amplitude, high: activity + amplitude, phase } : null,
    });
    years.push(sample.years);
    if (sample.capped) capped += 1;
  }
  const summary = summarise(years, limitYears, true);
  const probability = limitYears >= 100 ? capped / count : summary.probability;
  return { ...summary, probability, capped };
}

/** Altitude in km interpolated along a lifetime track; returns the endpoint after a run ends. */
export function altitudeAtYears(track, years) {
  const next = track.findIndex(([time]) => time >= years);
  if (next < 0) return track.at(-1)[1];
  if (next === 0) return track[0][1];
  const [t0, h0] = track[next - 1];
  const [t1, h1] = track[next];
  return h0 + (h1 - h0) * (years - t0) / (t1 - t0);
}

export const shellHeightKm = (L, latitude) => (L*Math.cos(latitude*deg)**2 - 1)*RE/1000;

export function noseDistances(density=5,speed=400,bz=0) {
  const p=dynamicPressure(density,speed);
  return [pressureBalanceStandoff(p),ecssStandoff(density,speed),shueMagnetopause(bz,p*1e9).r0];
}

export const beltExposure = minutes => 15 * 60 * minutes * 200;
export const recovery = hours => -100*Math.exp(-hours/7.7);

export const pulseDelayNs = (tecu, ghz) => ionosphericDelay(tecu,ghz*1e9)*1e9/c;
export const scaledDensity = km => 3*Math.exp(-km/50);

export const layerField = seconds => internalChargingField({
  seconds, currentDensity:1e-9, resistivity:1e14, relativePermittivity:2.66e-11/CONSTANTS.vacuumPermittivity,
}).field;
export const massPercent = mg => 100*mg/2000;

export const warningLead = (speed, processing) => Math.max(0,l1LeadMinutes(speed)-processing);

// Split each bar by actual outcomes, including bins that straddle a deadline.
export function outcomeBins(values, low, high, threshold, above, horizon) {
  const matches = values.filter(v=>above?v>threshold:v<threshold);
  const flagged = histogram(matches,low,high);
  const stopped = histogram(values.filter(v=>horizon!=null && v>=horizon),low,high);
  return histogram(values,low,high).map((bin,i)=>({
    ...bin, matches:flagged[i].count, stopped:stopped[i].count,
  }));
}

export const transmissionTest = final => ({loss:90-final,pass:90-final<=5});
