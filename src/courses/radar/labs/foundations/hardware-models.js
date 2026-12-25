import { C0 } from '../core/physics.js';
import { spread } from '../../figures/spread.js';
import { fromDb, toDb } from './signals-models.js';

export function waveguideCutoffs(widthMm, heightMm) {
  return [C0 / (2 * widthMm * 1e6), C0 / (widthMm * 1e6), C0 / (2 * heightMm * 1e6)];
}

export const groupSpeed = (frequency, cutoff) =>
  frequency > cutoff ? Math.sqrt(1 - (cutoff / frequency) ** 2) : 0;

/** Pulsed transmitter. Watts, microseconds and hertz in; energy per second and timing out. */
export function transmitter({ peak = 4000, pulse, prf, recovery = 0, efficiency = 0.4 }) {
  const duty = pulse * prf / 1e6; const average = peak * duty;
  return { duty, average, input: average / efficiency, heat: average / efficiency - average, blindKm: (pulse + recovery) * 1e-6 * C0 / 2e3, maxKm: C0 / (2 * prf) / 1e3 };
}
/** Amplifier that bends smoothly. The output is 1 dB below the straight line at an input of 0 dB. */
const bend = 10 ** 0.1 - 1;
export const amplifier = inputDb => inputDb - 10 * Math.log10(1 + bend * 10 ** (inputDb / 10));

/** Phases of eight pulses, in degrees, and the sum of their echoes with or without a measured reference. */
export function pulseTrainPhases(kind, drift) {
  const random = spread(8, 3);
  return Array.from({ length: 8 }, (_, k) => (kind === 'random' ? 360 * random[k] : drift * k));
}
export function phaseSum(phases) {
  const turn = phases.map(p => p * Math.PI / 180);
  const x = turn.reduce((s, p) => s + Math.cos(p), 0) / turn.length; const y = turn.reduce((s, p) => s + Math.sin(p), 0) / turn.length;
  return { x, y, power: x * x + y * y };
}

/** Line of 50 Ω with a resistive load. z is the distance from the load in wavelengths. */
export function mismatch(load, line = 50) {
  const gamma = (load - line) / (load + line); const size = Math.abs(gamma);
  return { gamma, reflected: gamma * gamma, vswr: (1 + size) / (1 - size), lossDb: size ? -20 * Math.log10(size) : Infinity };
}
export const forwardWave = (z, turn) => Math.cos(2 * Math.PI * (turn + z));
export const backwardWave = (gamma, z, turn) => gamma * Math.cos(2 * Math.PI * (turn - z));
export const standingEnvelope = (gamma, z) => Math.sqrt(1 + gamma ** 2 + 2 * gamma * Math.cos(4 * Math.PI * z));

/** 20 dB coupler on a line that carries 1 W. Samples in milliwatts. The leak can add or subtract. */
export function coupler(reflection, directivity) {
  const leak = 10 ** (-directivity / 20);
  return { forward: 10, reverse: 10 * reflection ** 2, leak: 10 * leak ** 2, low: 10 * (reflection - leak) ** 2, high: 10 * (reflection + leak) ** 2 };
}

/** Noise of a cable, an amplifier and a mixer in terms of the antenna noise, which counts as 1. */
export function noiseChain({ loss, gain, lna = 2.5, mixer = 9.5, bandwidth = 8e6, limit = -10 }) {
  const l = fromDb(loss);
  const parts = [1, l - 1, l * (fromDb(lna) - 1), l * (fromDb(mixer) - 1) / fromDb(gain)];
  const factor = parts.reduce((sum, p) => sum + p, 0); const figure = toDb(factor);
  return { parts, factor, figure, floor: -174 + toDb(bandwidth) + figure, ceiling: limit + loss - gain };
}

/** Mixer that keeps the difference frequency. All in MHz. */
export const difference = (rf, lo) => Math.abs(rf - lo);
export const image = (rf, lo) => 2 * lo - rf;

/** Reflection seen through a cable, in degrees, before folding into one turn. */
export const cablePhase = (length, ghz, factor = 0.66) => -720 * length * ghz * 1e9 / (C0 * factor);
export const cableDelay = (length, factor = 0.66) => 2 * length * 1e9 / (C0 * factor);

/** First three modes of a rectangular guide in millimetres and gigahertz. */
export function guide(frequency, width, height = 10) {
  const cutoffs = waveguideCutoffs(width, height);
  const modes = ['TE₁₀', 'TE₂₀', 'TE₀₁'].map((name, k) => ({ name, cutoff: cutoffs[k], open: frequency > cutoffs[k], speed: groupSpeed(frequency, cutoffs[k]) }));
  const free = 300 / frequency * (C0 / 3e8); const ratio = 1 - (cutoffs[0] / frequency) ** 2;
  return { modes, wavelength: ratio > 1e-9 ? free / Math.sqrt(ratio) : null, decay: ratio < 0 ? 2 * Math.PI / free * Math.sqrt(-ratio) : 0 };
}

/** Range bias in metres for a delay in nanoseconds. */
export const delayBias = ns => C0 * ns * 1e-9 / 2;
