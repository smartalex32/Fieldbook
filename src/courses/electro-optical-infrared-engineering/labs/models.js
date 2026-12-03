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
