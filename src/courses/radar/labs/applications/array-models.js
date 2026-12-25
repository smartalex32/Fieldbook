import { C0 } from '../core/physics.js';

/* Models for digital arrays, a moving radar and synthetic apertures. Angles in degrees, lengths in the unit named. */

const rad = degrees => degrees * Math.PI / 180;

/** Element positions in wavelengths, centred on zero. */
export const lineArray = (count, spacing = 0.5) => Array.from({ length: count }, (_, k) => (k - (count - 1) / 2) * spacing);

/** Complex sum of the channels for a wave from `angle` when the array is steered to `steer`. One means full strength. */
export function arraySum(positions, angle, steer = 0, weights) {
  const turn = 2 * Math.PI * (Math.sin(rad(angle)) - Math.sin(rad(steer)));
  const total = weights ? weights.reduce((sum, w) => sum + w, 0) : positions.length;
  let re = 0;
  let im = 0;
  positions.forEach((x, k) => { const w = weights ? weights[k] : 1; re += w * Math.cos(turn * x); im += w * Math.sin(turn * x); });
  return [re / total, im / total];
}

export const arrayPower = (...args) => { const [re, im] = arraySum(...args); return re * re + im * im; };

/** Decibels with a floor, so that an exact zero stays on the chart. */
export const toDb = (power, floor = -40) => Math.max(floor, 10 * Math.log10(Math.max(power, 1e-30)));

/** Broadside beam of an evenly weighted, centred array after its weights are made blind to `blocked`. Returns the amplitude at `angle`. */
export function nulledResponse(positions, angle, blocked) {
  const [toBlocked] = arraySum(positions, blocked);
  return arraySum(positions, angle)[0] - toBlocked * arraySum(positions, angle, blocked)[0];
}

/** Sums of transmit and receive positions, sorted, with how many pairs share each one. */
export function virtualPositions(transmit, receive) {
  const counts = new Map();
  for (const t of transmit) for (const r of receive) { const at = Math.round((t + r) * 1000) / 1000; counts.set(at, (counts.get(at) ?? 0) + 1); }
  return [...counts].sort((a, b) => a[0] - b[0]);
}

/** Speed at which still ground appears to approach a radar moving at `speed`, `look` degrees from its heading. */
export const groundClosing = (speed, look) => speed * Math.cos(rad(look));
export const dopplerHz = (closing, wavelength) => 2 * closing / wavelength;

/** Two-way phase change in degrees for a change of distance, both in the same unit. */
export const twoWayPhase = (distance, wavelength) => 720 * distance / wavelength;

export const slantResolution = bandwidthMHz => C0 / (2e6 * bandwidthMHz);
export const crossResolution = (wavelength, range, aperture) => wavelength * range / (2 * aperture);

/** Side bump of the flight path, as a share of its peak, for a position from −1 to 1 along the aperture. */
const bump = at => Math.cos(1.5 * Math.PI * at);

/**
 * Focused response of one point to a synthetic aperture. `across` is the offset of the image point in metres.
 * The processor assumes a straight path. An error of `error` metres towards the scene is left uncorrected.
 */
export function sarResponse({ across, aperture, range, wavelength, error = 0, pulses = 61 }) {
  let re = 0;
  let im = 0;
  for (let k = 0; k < pulses; k += 1) {
    const at = -1 + 2 * k / (pulses - 1);
    const u = at * aperture / 2;
    const difference = Math.hypot(range, u - across) - Math.hypot(range, u) - error * bump(at);
    const phase = 4 * Math.PI * difference / wavelength;
    re += Math.cos(phase);
    im += Math.sin(phase);
  }
  return Math.hypot(re, im) / pulses;
}

/** Range from each place on the path to the point, less the shortest range. */
export const rangeHistory = (range, u) => Math.hypot(range, u) - range;

/** Slant distance from a radar far up and to the left, for ground at (x, height), up to a constant. */
export const slantPosition = (x, height, incidence) => x * Math.sin(rad(incidence)) - height * Math.cos(rad(incidence));

/** Strongest response outside the main beam of a centred array steered to broadside, in dB. */
export function strongestSidelobe(positions, weights) {
  let previous = 1;
  let outside = false;
  let strongest = 0;
  for (let angle = 0.25; angle <= 90; angle += 0.25) {
    const power = arrayPower(positions, angle, 0, weights);
    if (power > previous) outside = true;
    if (outside) strongest = Math.max(strongest, power);
    previous = power;
  }
  return toDb(strongest, -60);
}

/** Width of the main beam between its half-power points, in degrees, for a centred array steered to broadside. */
export function beamWidth(positions, weights) {
  let angle = 0;
  while (angle < 90 && arrayPower(positions, angle, 0, weights) > 0.5) angle += 0.05;
  return 2 * angle;
}

/** What each channel adds, as [real, imaginary], for a wave from `angle` while the weights are blind to `blocked` (or to nothing when it is null). */
export function channelSteps(positions, angle, blocked) {
  const cancel = blocked === null ? 0 : arraySum(positions, blocked)[0];
  return positions.map(x => {
    const wave = 2 * Math.PI * x * Math.sin(rad(angle));
    const copy = wave - 2 * Math.PI * x * Math.sin(rad(blocked ?? 0));
    return [(Math.cos(wave) - cancel * Math.cos(copy)) / positions.length, (Math.sin(wave) - cancel * Math.sin(copy)) / positions.length];
  });
}

/** Change in signal to noise for a wave from broadside after the array is made blind to `blocked`, as a power ratio. */
export const nullKeeps = (positions, blocked) => 1 - arraySum(positions, blocked)[0] ** 2;
