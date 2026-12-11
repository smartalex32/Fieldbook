export const LIGHT_SPEED = 299792458;
export const PLANCK_CONSTANT = 6.62607015e-34;
export const ELEMENTARY_CHARGE = 1.602176634e-19;
export const FIRST_HIGHER_MODE_CUTOFF = 2.4048255577; // First zero of J₀.
export const BENCH_WAVELENGTH_NM = 632.8;
export const FIBRE_NUMERICAL_APERTURE = 0.12;
export const DETECTOR_RESPONSIVITY = 0.4;
export const DETECTOR_CURRENT_LIMIT_UA = 10;
const DARK_CURRENT_A = 1e-9;
const ELECTRONICS_NOISE_A_PER_ROOT_HZ = 20e-12;

export function photonEnergy(wavelengthNm) {
  return PLANCK_CONSTANT * LIGHT_SPEED / (wavelengthNm * 1e-9);
}

// One output of an ideal combiner, as a fraction of total input power.
export function fringePower(pathWaves, coherence) {
  return (1 + coherence * Math.cos(2 * Math.PI * pathWaves)) / 2;
}

export function gaussianBeam(wavelengthNm, waistMm, distanceM) {
  const wavelengthM = wavelengthNm * 1e-9;
  const waistM = waistMm * 1e-3;
  const rayleighM = Math.PI * waistM ** 2 / wavelengthM;
  return {
    rayleighM,
    radiusMm: waistMm * Math.hypot(1, distanceM / rayleighM),
    divergenceMrad: 1000 * wavelengthM / (Math.PI * waistM),
    curvatureM: distanceM === 0 ? null : distanceM + rayleighM ** 2 / distanceM,
  };
}

export function cavitySpacing(lengthM) {
  return LIGHT_SPEED / (2 * lengthM);
}

export function cavityTransmission(detuningSpacings, reflectance) {
  const airyCoefficient = 4 * reflectance / (1 - reflectance) ** 2;
  return 1 / (1 + airyCoefficient * Math.sin(Math.PI * detuningSpacings) ** 2);
}

export function fibreVNumber(coreRadiusUm, wavelengthNm, numericalAperture = FIBRE_NUMERICAL_APERTURE) {
  return 2 * Math.PI * coreRadiusUm * 1000 * numericalAperture / wavelengthNm;
}

export function detectorReading(powerUw, bandwidthHz) {
  const signalUa = DETECTOR_RESPONSIVITY * powerUw;
  const shotPa = 1e12 * Math.sqrt(2 * ELEMENTARY_CHARGE * (signalUa * 1e-6 + DARK_CURRENT_A) * bandwidthHz);
  const electronicsPa = 1e12 * ELECTRONICS_NOISE_A_PER_ROOT_HZ * Math.sqrt(bandwidthHz);
  const noisePa = Math.hypot(shotPa, electronicsPa);
  const clipped = signalUa > DETECTOR_CURRENT_LIMIT_UA;
  return {
    signalUa,
    outputUa: Math.min(signalUa, DETECTOR_CURRENT_LIMIT_UA),
    shotPa,
    electronicsPa,
    noisePa,
    signalToNoise: clipped ? null : signalUa * 1e6 / noisePa,
    clipped,
  };
}

export function mirrorFringes(displacementNm, wavelengthNm = BENCH_WAVELENGTH_NM, refractiveIndex = 1) {
  const cycles = 2 * refractiveIndex * displacementNm / wavelengthNm;
  const phaseRad = 2 * Math.PI * cycles;
  return { cycles, phaseRad, cosine: Math.cos(phaseRad), sine: Math.sin(phaseRad) };
}

export function cavityProfile(lengthM, reflectance) {
  const spacingHz = cavitySpacing(lengthM);
  const widthInSpacings = 2 * Math.asin((1 - reflectance) / (2 * Math.sqrt(reflectance))) / Math.PI;
  return { spacingHz, linewidthHz: spacingHz * widthInSpacings, finesse: 1 / widthInSpacings };
}

export const LINK_SCENARIO = {
  launchDbm: -4, fixedLossDb: 3, attenuationDbPerKm: 0.25, dispersionPsPerNmKm: 17,
  sensitivityDbm: -18, allowanceDb: 3, timingAllowancePs: 100,
};

export function fibreLink(lengthKm, widthNm) {
  const { launchDbm, fixedLossDb, attenuationDbPerKm, dispersionPsPerNmKm, sensitivityDbm, allowanceDb, timingAllowancePs } = LINK_SCENARIO;
  const fibreLossDb = attenuationDbPerKm * lengthKm;
  const receivedDbm = launchDbm - fixedLossDb - fibreLossDb;
  const reserveDb = receivedDbm - sensitivityDbm - allowanceDb;
  const spreadPs = Math.abs(dispersionPsPerNmKm) * lengthKm * widthNm;
  return { fibreLossDb, receivedDbm, reserveDb, spreadPs, powerPass: reserveDb >= 0, timingPass: spreadPs <= timingAllowancePs };
}

export function photodiodeResponsivity(wavelengthNm, efficiency) {
  return efficiency * ELEMENTARY_CHARGE / photonEnergy(wavelengthNm);
}
