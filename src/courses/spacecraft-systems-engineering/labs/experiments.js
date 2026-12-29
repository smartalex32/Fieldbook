import { solarArraySizing, energyTimeline, STEFAN_BOLTZMANN } from './models.js';

// Current at a 28 V interface, in amperes. Times are milliseconds since switch-on.
export const cameraCurrent = 50 / 28;
export const cameraStart = end => [[0, 2], [10, 2], [10, cameraCurrent], [end, cameraCurrent]];

// Displacements from the initial balance point. All other masses stay put.
export const shiftMm = offsetM => (1000 * 1.5 * offsetM) / 83.4;

export function recorder(after) {
  const events = [['Start', 0]];
  let stored = 0;
  for (let i = 1; i <= 4; i++) {
    stored += (6 * 60 * 20) / 1000;
    events.push(['Image ' + i, stored]);
    if (i === after) {
      stored = Math.max(0, stored - 8 * 60 * 0.09);
      events.push(['Contact', stored]);
    }
  }
  return { events, peak: Math.max(...events.map(([, value]) => value)), end: stored };
}

export const extensionMicrons = (material, deltaK) => 0.4 * material.expansionPerK * 1e6 * deltaK;

export function panelOutput(incidenceDeg = 0, years = 5) {
  return solarArraySizing({ sunLoadW: 53.26, eclipseLoadW: 48, eclipseMin: 35.61, sunMin: 60.04, incidenceDeg, years });
}

export function chargeCurve(arrayPowerW) {
  return energyTimeline({
    periodMin: 95.6,
    eclipseMin: 35.6,
    sunLoadW: 53,
    eclipseLoadW: 48,
    capacityWh: 120,
    arrayPowerW,
  }).samples.map(([t, fraction]) => [t, 120 * fraction]);
}

export const emission = kelvin => 0.8 * STEFAN_BOLTZMANN * 0.2 * kelvin ** 4;

export const gyroError = (seconds, biasDegPerS) => seconds * biasDegPerS;

// Use the lesson's rounded carrier-to-noise density (85.86 dB-Hz).
export const linkMargin = rateMbps => 85.86 - 10 * Math.log10(rateMbps * 1e6) - 4;

export function lowRuns(samples) {
  let count = 0;
  return samples.map(sample => {
    count = sample === 'low' ? count + 1 : 0;
    return count;
  });
}

export const scaledBody = scale => ({
  area: 2 * scale ** 2,
  volume: 0.2 * scale ** 3,
  inertia: 16 * scale ** 5,
});
