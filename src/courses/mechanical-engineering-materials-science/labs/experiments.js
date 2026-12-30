import { eulerLoad, leverRule, compositeModulus } from './models.js';

// Loads in kN on a weightless four-metre span. Position is measured from A.
export function reactions(position) {
  const right = (6 * position) / 4;
  return { left: 6 - right, right };
}

// The eccentric mass starts on the positive horizontal axis. Time is in milliseconds.
export function rotor(rpm, milliseconds = 0) {
  const speed = (2 * Math.PI * rpm) / 60;
  const angle = (speed * milliseconds) / 1000;
  const force = 2 * 0.05 * speed ** 2;
  return { force, angle, horizontal: force * Math.cos(angle) };
}

// First peak in mm. The static deflection under the same weight is 2 mm.
export function impact(gap) {
  return 2 * (1 + Math.sqrt(1 + gap));
}

// Pinned length in metres. Return ideal limits in kN for the classroom tube.
export function column(length, effectiveFactor = 1) {
  return {
    buckling: eulerLoad({ modulus: 200, inertia: 2.866e-6, length, effectiveFactor }) / 1000,
    yieldLoad: (250 * 1900) / 1000,
  };
}

// Percentages by mass for lead–tin and by volume for the carbon composite.
export const solder = (tin) => leverRule(tin, 18.3, 61.9);
export const ply = (percent) => compositeModulus(230, 3.5, percent / 100);
export const clipForce = (hours) => Math.exp(-hours / 1000);

// Heating in kelvin, free movement in mm and stress in MPa. Positive stress is tension.
export function expansion(temperature, fixed) {
  const strain = 12e-6 * temperature;
  return { movement: fixed ? 0 : 30000 * strain, stress: fixed && temperature ? -200000 * strain : 0 };
}

// Whole parts. Only the casting quote has a separate fixed charge.
export function quote(batch) {
  const machine = 50 * batch,
    cast = 40000 + 5 * batch;
  return { machine, cast, difference: machine - cast };
}

// Steady motion amplitude relative to the static displacement under the force amplitude.
export function responseRatio(ratio, damping) {
  return 1 / Math.hypot(1 - ratio ** 2, 2 * damping * ratio);
}

// Normalised central point load, with x expressed as a fraction of span.
export function midspanShape(x, fixed = false) {
  const a = 2 * Math.min(x, 1 - x);
  return fixed ? a ** 2 * (3 - 2 * a) : (a * (3 - a ** 2)) / 2;
}
export function midspanSlope(x) {
  const a = 2 * Math.min(x, 1 - x);
  return Math.sign(0.5 - x) * 3 * (1 - a ** 2);
}

// First buckling modes from the fixed or pinned base (s = 0) to the top (s = 1).
export function buckledOffset(s, k) {
  if (s === 0) return 0;
  if (s === 1) return k === 2 ? 1 : 0;
  if (k === 1) return Math.sin(Math.PI * s);
  if (k === 0.5) return (1 - Math.cos(2 * Math.PI * s)) / 2;
  if (k === 2) return 1 - Math.cos((Math.PI * s) / 2);
  const root = 4.493409457909064; // first positive non-zero solution of tan(x) = x
  return (1 - Math.cos(root * s) + Math.sin(root * s) / root - s) / 1.399;
}

export function bendAt(x) {
  const q = (x - 200) / 167;
  return { y: 122.5 - 65.5 * q * q, slope: (-131 * q) / 167 };
}

// Schematic Pb–Sn solvus shapes following the Bucknell diagram. Only the
// terminal compositions at the eutectic are used for lever calculations.
export function solubility(t) {
  const u = t / 183;
  return { alpha: 1 + 17.3 * u ** 2, beta: 100 - 2.2 * u ** 3 };
}

// Illustrative constant-load creep in percent. Smooth joins at 20 and 75 hours.
// The initial 0.5% elastic extension is followed by a decreasing rate, a
// 0.01%/h straight section and an increasing rate until rupture.
export function creepStrain(hours) {
  return (
    0.5 + 0.01 * hours + 0.5 * (1 - Math.max(0, 1 - hours / 20) ** 3) + Math.max(0, (hours - 75) / 25) ** 3
  );
}
