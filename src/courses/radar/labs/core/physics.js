export const C0 = 299792458; // m/s

export const KB = 1.380649e-23; // J/K
export const T_REF = 290; // K
export const EARTH_KM = 6371; // km
export const DEG = Math.PI / 180;
export const TWO_PI = Math.PI * 2;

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

export const BANDS = {
  S: { id: 'S', name: 'S-band', f: 2.8e9, ghz: 2.8, lambda: C0 / 2.8e9, rain: { k: 3.1e-4, a: 1.04 }, tone: 'lime' },
  C: { id: 'C', name: 'C-band', f: 5.6e9, ghz: 5.6, lambda: C0 / 5.6e9, rain: { k: 1.48e-3, a: 1.276 }, tone: 'teal' },
  X: { id: 'X', name: 'X-band', f: 9.4e9, ghz: 9.4, lambda: C0 / 9.4e9, rain: { k: 9.27e-3, a: 1.276 }, tone: 'amber' },
};
export const BAND_OPTIONS = Object.values(BANDS).map((b) => ({ value: b.id, label: `${b.name} · ${b.ghz} GHz` }));
