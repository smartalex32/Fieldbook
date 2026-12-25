// Exact SI constants and the wavelength-peak Wien displacement constant.
const c = 299_792_458;
const h = 6.62607015e-34;
const k = 1.380649e-23;
const wien = 2.897771955e-3;

export const peakWavelengthM = temperatureK => wien / temperatureK;

// Vacuum wavelength in metres and positive temperature in kelvin.
// Returns spectral radiance in W/(m² sr m). expm1 avoids cancellation for small exponents.
export function planckRadiance(wavelengthM, temperatureK) {
  const exponent = h * c / (wavelengthM * k * temperatureK);
  return 2 * h * c ** 2 / (wavelengthM ** 5 * Math.expm1(exponent));
}

// Midpoint quadrature over a rectangular passband within the teaching model's
// 1–20 µm range. Produces band radiance in W/(m² sr).
export function blackbodyBand(loM, hiM, temperatureK) {
  const intervals = 256;
  const widthM = (hiM - loM) / intervals;
  let sum = 0;
  for (let i = 0; i < intervals; i++) {
    sum += planckRadiance(loM + (i + 0.5) * widthM, temperatureK);
  }
  return sum * widthM;
}

export const directTransmission = (extinctionPerM, distanceM) => Math.exp(-extinctionPerM * distanceM);

// All four radiance terms can be spectral, or band-integrated with grey coefficients.
export function thermalRadiance(surfaceBlackbody, environmentRadiance, airBlackbody, emissivity, transmission) {
  const surfaceEmission = emissivity * surfaceBlackbody;
  const surfaceReflection = (1 - emissivity) * environmentRadiance;
  const pathEmission = (1 - transmission) * airBlackbody;
  return {
    surfaceEmission,
    surfaceReflection,
    pathEmission,
    received: transmission * (surfaceEmission + surfaceReflection) + pathEmission,
  };
}

export const buildingBand = [8e-6, 14e-6];

// All patch and environment temperatures in this lab are in [200, 500] K.
// The received radiance is a convex mixture of reference blackbody radiances.
function bandBrightnessK(radiance) {
  let loK = 200;
  let hiK = 500;
  for (let i = 0; i < 26; i++) {
    const midK = (loK + hiK) / 2;
    if (blackbodyBand(...buildingBand, midK) < radiance) loK = midK;
    else hiK = midK;
  }
  return (loK + hiK) / 2;
}

export function buildingPatches({ surfaceK, surroundingsK, airK, frameEmissivity, distanceM, extinctionPerM }) {
  const surface = blackbodyBand(...buildingBand, surfaceK);
  const environment = blackbodyBand(...buildingBand, surroundingsK);
  const air = blackbodyBand(...buildingBand, airK);
  const transmission = directTransmission(extinctionPerM, distanceM);
  const patch = emissivity => {
    const radiance = thermalRadiance(surface, environment, air, emissivity, transmission);
    return { ...radiance, apparentK: bandBrightnessK(radiance.received) };
  };
  return { transmission, wall: patch(0.95), frame: patch(frameEmissivity) };
}

// Positive thin lens with a real object beyond focus. All lengths use the
// same SI unit. The sensor can be on either side of the real image plane.
export function thinLens({ focalLengthM, objectDistanceM, apertureM, sensorDistanceM }) {
  const imageDistanceM = 1 / (1 / focalLengthM - 1 / objectDistanceM);
  return {
    imageDistanceM,
    magnification: -imageDistanceM / objectDistanceM,
    blurDiameterM: apertureM * Math.abs(1 - sensorDistanceM / imageDistanceM),
  };
}

// Clear circular pupil in air at infinity focus, incoherent monochromatic
// illumination. Image-space spatial frequencies use cycles/m.
export function circularPupilMtf(frequencyPerM, cutoffPerM) {
  const q = Math.abs(frequencyPerM / cutoffPerM);
  return q >= 1 ? 0 : (2 / Math.PI) * (Math.acos(q) - q * Math.sqrt(1 - q * q));
}

function pixelTransfer(frequencyPerM, pitchM) {
  const phase = Math.PI * frequencyPerM * pitchM;
  return phase === 0 ? 1 : Math.sin(phase) / phase;
}

export function imageGrating({ focalLengthM, apertureM, wavelengthM, pitchM, frequencyPerM }) {
  const fNumber = focalLengthM / apertureM;
  const cutoffPerM = 1 / (wavelengthM * fNumber);
  const nyquistPerM = 1 / (2 * pitchM);
  const opticalMtf = circularPupilMtf(frequencyPerM, cutoffPerM);
  const detectorTransfer = pixelTransfer(frequencyPerM, pitchM);
  const sampledFrequencyPerM = Math.abs(frequencyPerM - Math.round(frequencyPerM * pitchM) / pitchM);
  return {
    fNumber,
    airyRadiusM: 1.22 * wavelengthM * fNumber,
    cutoffPerM,
    nyquistPerM,
    opticalMtf,
    preSamplingMtf: opticalMtf * Math.abs(detectorTransfer),
    sampledFrequencyPerM,
    opticalAt: xM => 0.5 + 0.4 * opticalMtf * Math.cos(2 * Math.PI * frequencyPerM * xM),
    pixelAverageAt: xM => 0.5 + 0.4 * opticalMtf * detectorTransfer * Math.cos(2 * Math.PI * frequencyPerM * xM),
  };
}

// Rates are mean electron counts per second. Noise is input-referred in
// electrons. SNR applies below full well and assumes an ideal linear readout.
export function exposureBudget({ exposureS, signalRate, backgroundRate, darkRate, readNoise, fullWell }) {
  const signal = exposureS * signalRate;
  const background = exposureS * backgroundRate;
  const dark = exposureS * darkRate;
  const charge = signal + background + dark;
  const noise = Math.sqrt(charge + readNoise ** 2);
  const saturated = charge >= fullWell;
  return { signal, charge, noise, saturated, snr: saturated ? null : noise === 0 ? 0 : signal / noise };
}

// All the light from a blackbody, summed over every wavelength, in W/(m² sr).
const stefanBoltzmann = 2 * Math.PI ** 5 * k ** 4 / (15 * h ** 3 * c ** 2);
export const totalRadiance = temperatureK => stefanBoltzmann * temperatureK ** 4 / Math.PI;

// Sun treated as a blackbody at its nominal effective temperature, overhead, with no atmosphere.
// A matt surface sends back the sunlit irradiance spread over the hemisphere.
const sunK = 5772;
const sunRadiusOverDistance = 6.957e8 / 1.495978707e11;
export const sunlitRadiance = (wavelengthM, reflectance) =>
  reflectance * planckRadiance(wavelengthM, sunK) * sunRadiusOverDistance ** 2;

// One opaque matt surface at one wavelength, so emissivity is 1 − reflectance.
export function surfaceLight({ wavelengthM, temperatureK, reflectance, sunlit }) {
  const reflected = sunlit ? sunlitRadiance(wavelengthM, reflectance) : 0;
  const emitted = (1 - reflectance) * planckRadiance(wavelengthM, temperatureK);
  return { reflected, emitted, reflectedShare: reflected / (reflected + emitted) };
}

// Narrow uniform cone falling on a flat receiver. W/m² from W/(m² sr).
export const coneIrradiance = (radiance, solidAngleSr, tiltDeg) =>
  radiance * solidAngleSr * Math.max(0, Math.cos(tiltDeg * Math.PI / 180));
export const coneHalfAngle = solidAngleSr => Math.acos(1 - solidAngleSr / (2 * Math.PI));

export const fieldOfViewDeg = (sensorWidthM, focalLengthM) => 2 * Math.atan(sensorWidthM / (2 * focalLengthM)) * 180 / Math.PI;

// Mean photons and electrons in one fully lit square pixel.
export function pixelCharge({ irradiance, pitchM, exposureS, wavelengthM, efficiency }) {
  const energyJ = irradiance * pitchM ** 2 * exposureS;
  const photonJ = h * c / wavelengthM;
  const photons = energyJ / photonJ;
  return { energyJ, photonJ, photons, electrons: efficiency * photons };
}

// Relative brightness of the Airy pattern. The radius is in units of wavelength × f-number.
export function airyBrightness(radius) {
  const x = Math.PI * Math.abs(radius);
  if (x < 1e-6) return 1;
  const steps = 64;
  let bessel = 0;
  for (let i = 0; i < steps; i++) {
    const angle = Math.PI * (i + 0.5) / steps;
    bessel += Math.cos(angle - x * Math.sin(angle));
  }
  return (2 * bessel / steps / x) ** 2;
}

// Fixed pseudo-random numbers, so a drawing never changes between visits.
const chance = (index, seed) => {
  const value = Math.sin((index + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return value - Math.floor(value);
};
const normal = (index, seed) =>
  Math.sqrt(-2 * Math.log(1 - chance(index, seed) * 0.9999)) * Math.cos(2 * Math.PI * chance(index, seed + 0.5));

// Sensor image of three point marks on a card, `spacingM` apart. Each point becomes an even disc.
// Returns 1 for a cell that light reaches and 0 for one it misses, so the picture shows the size of the blur only.
export function defocusedMarks({ focalLengthM, objectDistanceM, apertureM, sensorDistanceM, spacingM, cellM, columns, rows, markM }) {
  const { blurDiameterM } = thinLens({ focalLengthM, objectDistanceM, apertureM, sensorDistanceM });
  const scale = sensorDistanceM / objectDistanceM;
  const mark = markM * scale / 2;
  const radius = Math.max(mark, blurDiameterM / 2);
  return Array.from({ length: rows }, (_, row) => Array.from({ length: columns }, (_, column) => {
    const x = (column + 0.5 - columns / 2) * cellM;
    const y = (row + 0.5 - rows / 2) * cellM;
    return [-1, 0, 1].some(k => Math.hypot(x, y - k * spacingM * scale) <= radius) ? 1 : 0;
  }));
}

// Small array with per-pixel gain (DN per radiance unit) and offset (DN). The mean response is
// 10 DN per unit with a 120 DN offset. References at 30 and 50 W/(m² sr) recover each pixel exactly
// until the offsets drift. Pixel 0 of the middle row has the mean response.
export const arrayColumns = 18;
export const arrayRows = 12;
export function calibratedArray({ driftDn = 0, contrast = 4 } = {}) {
  const pixels = Array.from({ length: arrayRows }, (_, row) => Array.from({ length: arrayColumns }, (_, column) => {
    const radiance = 40 + (Math.hypot((column - 11.5) / 4, (row - 5.5) / 3) < 1 ? contrast : 0);
    const gain = 10 * (1 + 0.12 * (chance(column, 3) - 0.5));
    const offset = 120 + 70 * (chance(column, 7) - 0.5) + 10 * (chance(row * arrayColumns + column, 5) - 0.5);
    const drift = driftDn * (column % 3 - 1);
    const raw = gain * radiance + offset + drift;
    const low = gain * 30 + offset;
    const high = gain * 50 + offset;
    const fittedGain = (high - low) / 20;
    const fittedOffset = low - fittedGain * 30;
    return { radiance, raw, gain: fittedGain, offset: fittedOffset, offsetOnly: raw - fittedOffset, corrected: (raw - fittedOffset) / fittedGain };
  }));
  const worst = Math.max(...pixels.flat().map(pixel => Math.abs(pixel.corrected - pixel.radiance)));
  return { pixels, worst };
}

// Repeated readings of a steady reference. Scatter averages away and bias stays.
export function repeatedReadings({ count, biasK, scatterK, referenceK = 303 }) {
  const draws = Array.from({ length: 50 }, (_, index) => normal(index, 2));
  const mean = draws.reduce((sum, value) => sum + value, 0) / draws.length;
  const deviation = Math.sqrt(draws.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (draws.length - 1));
  const readings = draws.slice(0, count).map(value => referenceK + biasK + scatterK * (value - mean) / deviation);
  const average = readings.reduce((sum, value) => sum + value, 0) / count;
  return { readings, average, residual: average - referenceK, standardError: scatterK / Math.sqrt(count) };
}

/** Corners of a ray through a flat block of glass between `left` and `right`. `rise` is the drop per unit of length before the glass. */
export function flatBlockRay({ start: [x, y], rise, index, left, right, end }) {
  const inside = Math.tan(Math.asin(Math.sin(Math.atan(rise)) / index));
  const enter = y + rise * (left - x);
  const leave = enter + inside * (right - left);
  return [[x, y], [left, enter], [right, leave], [end, leave + rise * (end - right)]];
}

/** Height at which a lens of focal length `focal` puts the image of a point, with heights measured from the axis. */
export function imageHeight(height, objectDistance, imageDistance) {
  return -height * imageDistance / objectDistance;
}
