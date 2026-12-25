const lightSpeedMetresPerSecond = 299_792_458;
const boltzmannJoulesPerKelvin = 1.380649e-23;

// Reference source at 290 K, with receiver noise figure applied at that temperature.
export function linkBudget({ distanceKm, excessLossDb, bandwidthKHz }) {
  const pathLossDb = 20 * Math.log10(4 * Math.PI * distanceKm * 1_000 * 915e6 / lightSpeedMetresPerSecond);
  const receivedDbm = -pathLossDb - excessLossDb;
  const thermalWatts = boltzmannJoulesPerKelvin * 290 * bandwidthKHz * 1_000;
  const noiseDbm = 10 * Math.log10(thermalWatts / 0.001) + 6;
  const sensitivityDbm = noiseDbm + 6;
  return { pathLossDb, receivedDbm, noiseDbm, sensitivityDbm, marginDb: receivedDbm - sensitivityDbm };
}

// Bandwidth in kHz. Both outputs are in kbit/s. The receiver SNR is an independent input.
export function rateBounds({ bandwidthKHz, snrDb, levels }) {
  return {
    nyquistKbps: 2 * bandwidthKHz * Math.log2(levels),
    capacityKbps: bandwidthKHz * Math.log2(1 + 10 ** (snrDb / 10)),
  };
}

/** Free-space loss in dB between isotropic antennas at 915 MHz. */
export const spreadingLossDb = distanceKm => linkBudget({ distanceKm, excessLossDb: 0, bandwidthKHz: 1 }).pathLossDb;

/** Bits, seconds and duty of one frame sent every `intervalS`. */
export function reportTiming({ payloadBits, overheadBits, lineRate, intervalS }) {
  const frameBits = payloadBits + overheadBits;
  const airtimeS = frameBits / lineRate;
  return { frameBits, airtimeS, duty: airtimeS / intervalS, offeredRate: payloadBits / intervalS };
}

/** Evenly spaced levels with unit average power. */
export function evenLevels(count) {
  const scale = Math.sqrt((count * count - 1) / 3);
  return Array.from({ length: count }, (_, k) => (2 * k - count + 1) / scale);
}
