export const C0 = 299792458; // m/s

export const KB = 1.380649e-23; // J/K
export const T_REF = 290; // K
export const EARTH_KM = 6371; // km
export const DEG = Math.PI / 180;

// Pulse duration in microseconds and range in kilometres for an uncompressed
// pulse in free space.
export function pulseTiming(pulseWidthUs, rangeKm) {
  const durationSeconds = pulseWidthUs * 1e-6;
  return {
    durationSeconds,
    delaySeconds: 2 * rangeKm * 1e3 / C0,
    rangeResolutionMeters: C0 * durationSeconds / 2,
  };
}
