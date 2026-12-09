import { C, abs, add, conj, mul, polar } from './complex.js';

// Time factor exp(j w t), wave travelling along +z. Ex = cos(wt), Ey = r cos(wt + delta).
// IEEE sense: seen by an observer looking along the propagation direction, clockwise is right-handed.
// With this time factor delta = -90 degrees is right-handed and delta = +90 degrees is left-handed.

export const receivers = {
  horizontal: { label: 'Horizontal linear', jones: [C(1), C(0)] },
  vertical: { label: 'Vertical linear', jones: [C(0), C(1)] },
  slant: { label: '45° slant linear', jones: [C(Math.SQRT1_2), C(Math.SQRT1_2)] },
  rhcp: { label: 'Right-hand circular', jones: [C(Math.SQRT1_2), polar(Math.SQRT1_2, -Math.PI / 2)] },
  lhcp: { label: 'Left-hand circular', jones: [C(Math.SQRT1_2), polar(Math.SQRT1_2, Math.PI / 2)] },
};

/** Unit Jones vector of a wave with amplitude ratio Ey/Ex = ratio and phase difference delta (degrees). */
export function waveJones(ratio, deltaDeg) {
  const norm = Math.hypot(1, ratio);
  return [C(1 / norm), polar(ratio / norm, deltaDeg * Math.PI / 180)];
}

/** Polarisation loss factor |w . a*|^2 between a unit wave vector and the unit vector of the wave the antenna matches. */
export function polarisationLossFactor(wave, antenna) {
  const inner = wave.reduce((sum, component, i) => add(sum, mul(component, conj(antenna[i]))), C(0));
  const power = abs(inner) ** 2;
  return power < 1e-24 ? 0 : Math.min(1, power);
}

/** Ellipse parameters from the Stokes parameters. Tilt and ellipticity angles are in degrees. */
export function ellipse(ratio, deltaDeg) {
  const delta = deltaDeg * Math.PI / 180;
  const s0 = 1 + ratio ** 2;
  const s1 = 1 - ratio ** 2;
  const s2 = 2 * ratio * Math.cos(delta);
  const s3 = 2 * ratio * Math.sin(delta);
  const tilt = 0.5 * Math.atan2(s2, s1) * 180 / Math.PI;
  const chi = 0.5 * Math.asin(Math.max(-1, Math.min(1, s3 / s0)));
  const linear = Math.abs(Math.sin(chi)) < 1e-9;
  const axialRatio = linear ? Infinity : 1 / Math.abs(Math.tan(chi));
  const sense = linear ? 'Linear' : s3 > 0 ? 'Left-handed (LHCP sense)' : 'Right-handed (RHCP sense)';
  let kind = 'Elliptical';
  if (linear) kind = 'Linear';
  else if (Math.abs(chi) > Math.PI / 4 - 1e-6) kind = 'Circular';
  return { tiltDeg: kind === 'Circular' ? null : tilt, axialRatio, axialRatioDb: linear ? Infinity : 20 * Math.log10(axialRatio), sense, kind, stokes: [s0, s1, s2, s3] };
}

/** Instantaneous field tip, normalised so the larger component has peak 1. */
export function fieldAt(ratio, deltaDeg, phaseDeg) {
  const norm = Math.max(1, ratio);
  const t = phaseDeg * Math.PI / 180;
  return [Math.cos(t) / norm, ratio * Math.cos(t + deltaDeg * Math.PI / 180) / norm];
}

export function trace(ratio, deltaDeg, points = 121) {
  return Array.from({ length: points }, (_, i) => fieldAt(ratio, deltaDeg, 360 * i / (points - 1)));
}

/** Tip trajectory of the receiving antenna's matched wave, for a dashed reference ellipse. */
export function receiverTrace(key, points = 121) {
  const jones = receivers[key].jones;
  const normalisation = Math.max(...jones.map(abs));
  return Array.from({ length: points }, (_, i) => {
    const phase = polar(1, 2 * Math.PI * i / (points - 1));
    return jones.map(component => mul(component, phase)[0] / normalisation);
  });
}

export const toDb = value => (value === 0 ? -Infinity : 10 * Math.log10(value));
