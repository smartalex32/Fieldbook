import { C0, DEG, KB, T_REF } from '../core/physics.js';

export const toDb = ratio => 10 * Math.log10(ratio);
export const fromDb = value => 10 ** (value / 10);
/** Power in picowatts for a level in dBm. */
export const picowatts = dbm => fromDb(dbm) * 1e9;
/** Level of two independent powers together. */
export const sumLevels = (...levels) => toDb(levels.reduce((sum, level) => sum + fromDb(level), 0));

/** Echo of one small reflector in free space. Gain in dB for each direction, range in km. */
export const radarSet = { wavelength: 0.1, lossDb: 2, bandwidth: 1e6, noiseDb: 3, needDb: 13 };
export function echoBudget({ kilowatts, gainDb, area, rangeKm }) {
  const { wavelength, lossDb, bandwidth, noiseDb, needDb } = radarSet;
  const sphere = 4 * Math.PI * (rangeKm * 1e3) ** 2;
  const start = toDb(kilowatts * 1e6);
  const steps = [
    ['sent', start], ['antenna', start + gainDb],
    ['at the reflector', start + gainDb - toDb(sphere)],
    ['scattered', start + gainDb - toDb(sphere) + toDb(area)],
    ['back at the radar', start + gainDb - 2 * toDb(sphere) + toDb(area)],
    ['received', start + gainDb - 2 * toDb(sphere) + toDb(area) + gainDb + toDb(wavelength ** 2 / (4 * Math.PI)) - lossDb],
  ];
  const received = steps.at(-1)[1];
  const noise = toDb(KB * T_REF * bandwidth * 1e3) + noiseDb;
  return { steps, received, noise, snr: received - noise, limitKm: rangeKm * 10 ** ((received - noise - needDb) / 40) };
}

/** Complex samples of a steady rotation, one every `step` seconds. */
export const rotation = (frequency, count, step = 1e-3) => Array.from({ length: count }, (_, n) => [Math.cos(2 * Math.PI * frequency * n * step), Math.sin(2 * Math.PI * frequency * n * step)]);
/** How well the samples match a candidate rotation, from 0 to 1. */
export function match(samples, candidate, step = 1e-3) {
  let re = 0; let im = 0;
  samples.forEach(([i, q], n) => { const a = -2 * Math.PI * candidate * n * step; re += i * Math.cos(a) - q * Math.sin(a); im += i * Math.sin(a) + q * Math.cos(a); });
  return Math.hypot(re, im) / samples.length;
}
/** Frequency in the band from −rate/2 up to rate/2 that has the same samples. */
export const alias = (frequency, rate) => ((frequency + rate / 2) % rate + rate) % rate - rate / 2;

/** Motion toward the radar is positive. `heading` is the angle between the motion and the line to the radar. */
export function closing({ speed, heading, wavelength, prf }) {
  const radial = speed * Math.cos(heading * DEG);
  const shift = 2 * radial / wavelength;
  const seen = alias(shift, prf);
  return { radial, shift, seen, reported: seen * wavelength / 2, limit: wavelength * prf / 4, rangeKm: C0 / (2 * prf) / 1e3, turn: 360 * shift / prf, seenTurn: 360 * seen / prf };
}
