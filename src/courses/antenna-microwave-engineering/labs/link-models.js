// Closed-form antenna and link relations used by worked examples, the capstone and the independent tests.

export const C0 = 299792458;
export const dB = ratio => 10 * Math.log10(ratio);
const fromDb = db => 10 ** (db / 10);
export const wavelength = frequencyHz => C0 / frequencyHz;

/** Far-field distance 2 D^2 / lambda for an aperture of largest dimension D in metres. */
export const farFieldDistance = (apertureMetres, frequencyHz) => 2 * apertureMetres ** 2 / wavelength(frequencyHz);
/** Outer limit of the reactive near field, 0.62 sqrt(D^3 / lambda). */
export const reactiveNearFieldLimit = (apertureMetres, frequencyHz) => 0.62 * Math.sqrt(apertureMetres ** 3 / wavelength(frequencyHz));
/** Effective area A = G lambda^2 / (4 pi) for gain as a linear ratio. */
export const effectiveArea = (gainLinear, frequencyHz) => gainLinear * wavelength(frequencyHz) ** 2 / (4 * Math.PI);
/** Free-space path loss in dB between isotropic antennas. */
export const freeSpaceLossDb = (distanceM, frequencyHz) => 20 * Math.log10(4 * Math.PI * distanceM / wavelength(frequencyHz));
/** Friis received power in watts with gains as linear ratios. */
export const friisPower = ({ transmitW, gainTx, gainRx, distanceM, frequencyHz }) =>
  transmitW * gainTx * gainRx * (wavelength(frequencyHz) / (4 * Math.PI * distanceM)) ** 2;

/** Parabolic reflector gain: G = eta (pi D / lambda)^2 for aperture efficiency eta. */
export const reflectorGain = (diameterM, frequencyHz, efficiency) => efficiency * (Math.PI * diameterM / wavelength(frequencyHz)) ** 2;
/** Ruze surface-error efficiency exp(-(4 pi eps / lambda)^2) for rms surface error eps in metres. */
export const ruzeEfficiency = (rmsErrorM, frequencyHz) => Math.exp(-(((4 * Math.PI * rmsErrorM) / wavelength(frequencyHz)) ** 2));
/** System noise temperature in kelvin referred to the input of a matched passive line ahead of an LNA. */
export function systemTemperature({ antennaK, lineLossDb, physicalK = 290, lnaNoiseK }) {
  const loss = fromDb(lineLossDb);
  return antennaK + physicalK * (loss - 1) + loss * lnaNoiseK;
}
/** Mismatch efficiency 1 - |Gamma|^2 from return loss in dB. */
export const mismatchEfficiency = returnLossDb => 1 - 10 ** (-returnLossDb / 10);
/** Microstrip patch design on a substrate (Balanis): width, effective permittivity, length extension and physical length. */
export function patchDimensions({ frequencyHz, epsilonR, heightM }) {
  const width = C0 / (2 * frequencyHz) * Math.sqrt(2 / (epsilonR + 1));
  const effective = (epsilonR + 1) / 2 + (epsilonR - 1) / 2 * (1 + 12 * heightM / width) ** -0.5;
  const extension = 0.412 * heightM * ((effective + 0.3) * (width / heightM + 0.264)) / ((effective - 0.258) * (width / heightM + 0.8));
  const length = C0 / (2 * frequencyHz * Math.sqrt(effective)) - 2 * extension;
  return { width, effective, extension, length };
}
/** Skin depth in metres for a conductor of conductivity sigma at frequency f (non-magnetic). */
export const skinDepth = (frequencyHz, conductivity) => 1 / Math.sqrt(Math.PI * frequencyHz * 4e-7 * Math.PI * conductivity);
