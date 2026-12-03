export const VACUUM_SPEED = 299_792_458;
export const BOLTZMANN = 1.380649e-23;

// Lossless, non-magnetic and nondispersive medium. Frequency in Hz, position in m.
export function planeWave(frequencyHz, relativePermittivity) {
  const speed = VACUUM_SPEED / Math.sqrt(relativePermittivity);
  return { speed, wavelength: speed / frequencyHz };
}

export function normalisedField(positionM, wavelengthM, sourcePhaseDegrees) {
  return Math.cos(2 * Math.PI * (sourcePhaseDegrees / 360 - positionM / wavelengthM));
}

// Each pair represents real and imaginary parts. Use a real positive reference in ohms.
export function reflection(resistance, reactance, referenceOhms = 50) {
  const r = resistance / referenceOhms;
  const x = reactance / referenceOhms;
  const denominator = (r + 1) ** 2 + x ** 2;
  return [(r ** 2 + x ** 2 - 1) / denominator, 2 * x / denominator];
}

export function inputReflection([real, imaginary], distanceWavelengths) {
  const angle = -4 * Math.PI * distanceWavelengths;
  return [
    real * Math.cos(angle) - imaginary * Math.sin(angle),
    real * Math.sin(angle) + imaginary * Math.cos(angle),
  ];
}

export function impedance([real, imaginary], referenceOhms = 50) {
  const denominator = (1 - real) ** 2 + imaginary ** 2;
  if (denominator <= Number.EPSILON ** 2) return [Infinity, 0];
  return [
    referenceOhms * (1 - real ** 2 - imaginary ** 2) / denominator,
    referenceOhms * 2 * imaginary / denominator,
  ];
}

// Lossless line, fixed 1 V incident peak and passive loads. Distance increases toward the source.
export function standingVoltage(loadReflection, distanceWavelengths) {
  const [real, imaginary] = inputReflection(loadReflection, distanceWavelengths);
  return Math.hypot(1 + real, imaginary);
}

// Distances increase towards the source. Report the first extremum of each kind.
// For a match the envelope is flat and neither extremum has a unique location.
export function standingExtrema([real, imaginary]) {
  const magnitude = Math.hypot(real, imaginary);
  const maxAt = (Math.atan2(imaginary, real) / (4 * Math.PI) + 0.5) % 0.5;
  return {
    maximum: 1 + magnitude,
    minimum: 1 - magnitude,
    maxAt: magnitude === 0 ? null : maxAt,
    minAt: magnitude === 0 ? null : (maxAt + 0.25) % 0.5,
  };
}

export function reflectionMetrics(loadReflection) {
  const computedMagnitude = Math.hypot(...loadReflection);
  const magnitude = computedMagnitude >= 1 - Number.EPSILON ? 1 : computedMagnitude;
  return {
    powerFraction: magnitude ** 2,
    vswr: (1 + magnitude) / (1 - magnitude),
    returnLossDb: -20 * Math.log10(magnitude),
  };
}

// Positive frequency (Hz), distance (m), and bandwidth (Hz). Matched antennas,
// fixed directional gains, 290 K source temperature and no interference.
export function linkBudget({
  frequencyHz, distanceM, bandwidthHz, extraLossDb, transmitDbm = 20,
  transmitGainDbi = 6, receiveGainDbi = 6, noiseFigureDb = 5, requiredSnrDb = 13,
}) {
  const pathLossDb = 20 * Math.log10(4 * Math.PI * distanceM * frequencyHz / VACUUM_SPEED);
  const receiveDbm = transmitDbm + transmitGainDbi + receiveGainDbi - pathLossDb - extraLossDb;
  const noiseDbm = 10 * Math.log10(BOLTZMANN * 290 * bandwidthHz / 0.001) + noiseFigureDb;
  const sensitivityDbm = noiseDbm + requiredSnrDb;
  return { pathLossDb, receiveDbm, noiseDbm, sensitivityDbm, marginDb: receiveDbm - sensitivityDbm };
}
