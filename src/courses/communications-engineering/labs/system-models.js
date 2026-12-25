/** Sampled tone in a receiver whose converter spans −1 to 1. Frequencies are in kHz and times in ms. */
export function capture({ level, toneKHz, rateKHz, spanMs = 2 }) {
  const turns = toneKHz / rateKHz;
  const seen = turns - Math.round(turns);
  const input = t => level * Math.cos(2 * Math.PI * toneKHz * t);
  const samples = Array.from({ length: Math.floor(spanMs * rateKHz + 1e-9) + 1 }, (_, k) => {
    const t = k / rateKHz;
    return { t, value: Math.max(-1, Math.min(1, input(t))), clipped: Math.abs(input(t)) > 1 + 1e-9 };
  });
  return { input, samples, seenKHz: Math.abs(seen) * rateKHz, aliased: toneKHz > rateKHz / 2 + 1e-9, onLimit: Math.abs(toneKHz - rateKHz / 2) < 1e-9, clipped: samples.filter(sample => sample.clipped).length };
}

export const station = { transmitW: 0.12, airtimeS: 0.256, receiveW: 0.04, sensingJ: 0.005, sleepMw: 0.05, failure: 0.1 };

/** Average power of a battery station in mW, split by job. Listening and retries only happen when reports are confirmed. */
export function stationPower({ intervalS, listenS, confirmed }) {
  const attempts = confirmed ? 1 + station.failure : 1;
  const perCycle = value => 1000 * value / intervalS;
  const parts = {
    transmit: perCycle(attempts * station.transmitW * station.airtimeS),
    listen: confirmed ? perCycle(attempts * station.receiveW * listenS) : 0,
    sensing: perCycle(station.sensingJ),
    sleep: station.sleepMw,
  };
  return { parts, attempts, total: Object.values(parts).reduce((sum, value) => sum + value, 0), lost: confirmed ? station.failure ** 2 : station.failure };
}

export const chanceOfNoFailures = (trials, failure) => (1 - failure) ** trials;
/** One-sided 95% upper bound on the failure chance after a run with no failures. */
export const zeroFailureBound = trials => 1 - 0.05 ** (1 / trials);
