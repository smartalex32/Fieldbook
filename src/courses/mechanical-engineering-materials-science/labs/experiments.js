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
export function column(length) {
  return {
    buckling: eulerLoad({ modulus: 200, inertia: 2.866e-6, length }) / 1000,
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
