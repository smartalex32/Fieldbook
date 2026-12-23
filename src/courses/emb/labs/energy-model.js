export const serviceHours = 5 * 365.25 * 24;

/** Average battery current in microamps for one report every `interval` seconds, and the resulting life. */
export function energyBudget({ sleepMicroamps, interval, radioSeconds, batteryAh }) {
  const radio = 60_000 * radioSeconds / interval;
  const measure = 12_000 * 0.1 / interval;
  const sleep = sleepMicroamps * (interval - radioSeconds - 0.1) / interval;
  const average = radio + measure + sleep;
  return {
    radio, measure, sleep, average,
    needAh: average * serviceHours / 1e6,
    years: batteryAh * 1e6 / average / (365.25 * 24),
    allowance: batteryAh * 1e6 / serviceHours,
  };
}
