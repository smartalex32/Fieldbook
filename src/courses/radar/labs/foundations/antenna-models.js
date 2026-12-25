import { DEG } from '../core/physics.js';
import { spread } from '../../figures/spread.js';

/** Standard-normal quantile (Abramowitz & Stegun 26.2.23). */
function normQuantile(p) {
  const q = p < 0.5 ? p : 1 - p;
  const t = Math.sqrt(-2 * Math.log(q));
  const x = t - (2.515517 + 0.802853 * t + 0.010328 * t * t) / (1 + 1.432788 * t + 0.189269 * t * t + 0.001308 * t * t * t);
  return p < 0.5 ? -x : x;
}

/** Strength of each element. `edge` lowers the outer elements on a cosine, down to a fifth. */
export const weights = (count, taper) => Array.from({ length: count }, (_, k) => (taper === 'edge' && count > 1 ? 0.6 - 0.4 * Math.cos(2 * Math.PI * k / (count - 1)) : 1));

/** Contributions of a row of elements in one direction, as [x, y] arrows whose lengths sum to 1. */
export function contributions({ count, spacing, steer = 0, taper = 'even' }, angle) {
  const list = weights(count, taper); const total = list.reduce((sum, w) => sum + w, 0);
  const step = 2 * Math.PI * spacing * (Math.sin(angle * DEG) - Math.sin(steer * DEG));
  return list.map((w, k) => { const phase = step * (k - (count - 1) / 2); return [w / total * Math.cos(phase), w / total * Math.sin(phase)]; });
}
/** Relative one-way power of the row in one direction, 1 at the peak. */
export function rowPower(row, angle) {
  const [x, y] = contributions(row, angle).reduce((sum, [a, b]) => [sum[0] + a, sum[1] + b], [0, 0]);
  return x * x + y * y;
}
export const rowLevel = (row, angle, floor = -50) => Math.max(floor, 10 * Math.log10(Math.max(1e-12, rowPower(row, angle))));

/** Width of the main beam at half power, in degrees. */
export function halfPowerWidth(row) {
  const edge = side => { let a = row.steer ?? 0; while (Math.abs(a) < 90 && rowPower(row, a) > 0.5) a += side * 0.02; return Math.abs(a) >= 90 ? null : a; };
  const [low, high] = [edge(-1), edge(1)];
  return low === null || high === null ? null : high - low;
}
/** Angles of extra full-strength lobes. */
export function gratingAngles({ spacing, steer = 0 }) {
  const list = [];
  for (let order = -3; order <= 3; order++) { const s = Math.sin(steer * DEG) + order / spacing; if (order && Math.abs(s) <= 1 + 1e-9) list.push(Math.asin(Math.max(-1, Math.min(1, s))) / DEG); }
  return list;
}
/** Sides, −90 or 90, where an extra lobe has partly entered the pattern without reaching its full strength. */
export function enteringLobes(row) {
  if (gratingAngles(row).length) return [];
  return [-90, 90].filter(angle => Math.round(row.spacing * (Math.sin(angle * DEG) - Math.sin((row.steer ?? 0) * DEG))) !== 0 && rowLevel(row, angle) > -10);
}
/** Phase step from one element to the next that points the beam, in degrees. */
export const steeringStep = (spacing, steer) => -360 * spacing * Math.sin(steer * DEG);

/** Time to visit every beam position once, in seconds. Dwell and settling in milliseconds. */
export const revisitSeconds = (beams, dwell, settle) => beams * (dwell + settle) / 1e3;

/** Elevation patterns that radiate the same total power. Angles in degrees. */
const shapes = {
  pencil: (angle, tilt) => Math.exp(-4 * Math.LN2 * ((angle - tilt) / 3) ** 2),
  fan: (angle, tilt) => Math.exp(-4 * Math.LN2 * ((angle - tilt) / 24) ** 2),
  shaped: (angle, tilt) => { const low = Math.max(1, tilt); return angle < 0 || angle > 45 ? 0 : angle <= low ? Math.exp(-4 * Math.LN2 * ((angle - low) / 6) ** 2) : (Math.sin(low * DEG) / Math.sin(angle * DEG)) ** 2; },
};
const share = (kind, tilt) => { let sum = 0; for (let a = -60; a <= 90; a += 0.25) sum += shapes[kind](a, tilt) * 0.25; return sum; };
export const elevationGain = (kind, tilt) => { const total = share(kind, tilt); return angle => shapes[kind](angle, tilt) / total; };
/** Farthest detection along an elevation angle, in km. A 3° pencil beam reaches 170 km. */
const reference = 1 / share('pencil', 3);
export function coverage(kind, tilt) { const gain = elevationGain(kind, tilt); return angle => 170 * Math.sqrt(gain(angle) / reference); }
/** Echo above the detection limit, in dB, for an aircraft at a height and ground distance in km. */
export function echoMargin(kind, tilt, height, ground) {
  const reach = coverage(kind, tilt)(Math.atan2(height, ground) / DEG);
  return Math.max(-30, 40 * Math.log10(Math.max(1e-6, reach) / Math.hypot(height, ground)));
}

/** Eight parts of a dish with bumps of exactly `errorMm` RMS, as arrows whose lengths sum to 1. */
const parts = spread(8, 1569); const middle = parts.reduce((sum, v) => sum + v, 0) / 8; const rms = Math.sqrt(parts.reduce((sum, v) => sum + (v - middle) ** 2, 0) / 8);
export const roughParts = (errorMm, wavelengthMm) => parts.map(v => 4 * Math.PI * errorMm * (v - middle) / rms / wavelengthMm).map(phase => [Math.cos(phase) / 8, Math.sin(phase) / 8]);

/** Random surface error of a dish, with the exact spread asked for, and the share of gain that is left. */
const bumps = [7, 18, 2, 12, 21, 5, 15, 0, 10, 23, 4, 13, 20, 8, 1, 17, 11, 22, 6, 14, 3, 19, 9, 16].map(k => normQuantile((k + 0.5) / 24));
const scale = Math.sqrt(bumps.length / bumps.reduce((sum, b) => sum + b * b, 0));
export function surface(errorMm, wavelengthMm) {
  const heights = bumps.map(b => b * scale * errorMm); const phases = heights.map(h => 4 * Math.PI * h / wavelengthMm);
  const spreadDeg = 4 * Math.PI * errorMm / wavelengthMm / DEG;
  const kept = Math.exp(-((4 * Math.PI * errorMm / wavelengthMm) ** 2));
  return { heights, phases, spreadDeg, kept, lossDb: 10 * Math.log10(kept) };
}
