import { C0, DEG, pulseTiming } from '../core/physics.js';

/** Round-trip delay in microseconds for a range in kilometres. */
export const delayUs = rangeKm => pulseTiming(1, rangeKm).delaySeconds * 1e6;
/** Range in kilometres for a round-trip delay in microseconds. */
export const rangeKmOf = delay => C0 * delay * 1e-6 / 2 / 1e3;

/** Where a pulse is, in kilometres from the radar, `time` microseconds after it left. */
export function pulseFlight(time, rangeKm) {
  const total = delayUs(rangeKm);
  const gone = Math.min(total, Math.max(0, time)) / total * 2;
  return { at: rangeKm * (gone <= 1 ? gone : 2 - gone), leg: gone <= 1 ? 'out' : 'back', done: time >= total, travelled: rangeKm * gone };
}

/** Repeated pulses: which one the radar pairs with an echo, and the range it then reports. Times in ms. */
export function pulseTrain({ prf, rangeKm }) {
  const interval = 1e3 / prf;
  const delay = delayUs(rangeKm) / 1e3;
  const missed = Math.floor(delay / interval + 1e-9);
  const apparentDelay = delay - missed * interval;
  return { interval, delay, missed, apparentDelay, apparentKm: rangeKmOf(apparentDelay * 1e3), unambiguousKm: rangeKmOf(interval * 1e3) };
}

/** Power of two equal, independent echoes after a filter matched to a rectangular pulse. They count as separate when the power midway falls to half of the peak. Distances in metres. */
export function twoEchoes({ widthUs, separation }) {
  const resolution = pulseTiming(widthUs, 1).rangeResolutionMeters;
  const single = x => Math.max(0, 1 - Math.abs(x) / resolution) ** 2;
  const power = x => single(x) + single(x - separation);
  const peak = power(0); const ratio = Math.min(1, power(separation / 2) / peak);
  return { resolution, single, power, peak, ratio, separate: ratio <= 0.5 };
}

/** Sample number to range, after removing the delay inside the instrument. */
export function sampleRange({ sample, clockMHz = 10, internalUs = 0.2 }) {
  const elapsed = sample / clockMHz;
  return { elapsed, delay: elapsed - internalUs, rangeM: rangeKmOf(elapsed - internalUs) * 1e3, binM: C0 / (2 * clockMHz * 1e6) };
}

/** East, north and up in the units of `range`, with azimuth clockwise from north. */
export function localPosition({ range, azimuth, elevation }) {
  const ground = range * Math.cos(elevation * DEG);
  return { ground, east: ground * Math.sin(azimuth * DEG), north: ground * Math.cos(azimuth * DEG), up: range * Math.sin(elevation * DEG) };
}

/** Ellipse of equal path sum for two sites `baseline` apart. */
export function bistaticEllipse(baseline, pathSum) {
  const a = pathSum / 2;
  return { a, b: Math.sqrt(Math.max(0, a * a - baseline * baseline / 4)), excess: pathSum - baseline };
}

/** Four synthetic echoes. Range is along the ground, distances in kilometres. */
export const sceneReturns = [
  { name: 'Hill', bearing: 30, range: 23, height: 2, level: 0.83 },
  { name: 'Rain layer', bearing: 33, range: 23, height: 9, level: 0.63 },
  { name: 'Cloud cell', bearing: 53, range: 38, height: 13, level: 0.92 },
  { name: 'Low ridge', bearing: 42, range: 13, height: 1, level: 0.61 },
].map(item => ({ ...item, slant: Math.hypot(item.range, item.height) }));
export const halfBeam = 7;
export const inBeam = look => sceneReturns.filter(item => Math.abs(item.bearing - look) <= halfBeam);
/** Received strength along the slant range for one look direction. */
export const echoTrace = (look, range) => inBeam(look).reduce((sum, item) => sum + item.level * Math.exp(-0.5 * ((range - item.slant) / 0.55) ** 2), 0);
