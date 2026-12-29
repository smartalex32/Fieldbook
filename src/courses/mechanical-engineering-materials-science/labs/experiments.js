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

import { eulerLoad } from './models.js';

// Pinned length in metres. Return ideal limits in kN for the classroom tube.
export function column(length) {
 return { buckling:eulerLoad({modulus:200,inertia:2.866e-6,length})/1000,yieldLoad:250*1900/1000 };
}

import { leverRule, compositeModulus } from './models.js';

// Percentages by mass for lead–tin and by volume for the carbon composite.
export const solder = tin => leverRule(tin, 18.3, 61.9);
export const ply = percent => compositeModulus(230, 3.5, percent / 100);
export const clipForce = hours => Math.exp(-hours / 1000);
