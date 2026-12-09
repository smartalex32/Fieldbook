import { fatigueLife, fatigueMaterials } from '../labs/models.js';

// Synthetic workshop hoist beam. All limits are illustrative project values, not code values.
// The case is deliberately outside any standard: it shows how screens combine, not how to certify a beam.
const gravity = 9.81;
const rated = 500;
const hoistFactor = 1.25;

export const hoist = {
  span: 3.0,
  rated,
  hoistFactor,
  gravity,
  designLoad: rated * gravity * hoistFactor,
  minimumFactor: 2.0,
  deflectionDivisor: 360,
  massLimit: 35,
  requiredCycles: 2_000_000,
  notchFactor: 2.5, // Illustrative fatigue penalty at the mid-span detail.
};

export const options = [
  { id: 'A', name: 'A36 steel, 100 × 100 × 5 mm', modulus: 200, density: 7850, yield: 250, outer: 0.1, wall: 0.005, fatigue: fatigueMaterials.steel },
  { id: 'B', name: '6061-T6 aluminium, 100 × 100 × 5 mm', modulus: 69, density: 2700, yield: 276, outer: 0.1, wall: 0.005, fatigue: fatigueMaterials.aluminium },
  { id: 'C', name: '6061-T6 aluminium, 120 × 120 × 8 mm', modulus: 69, density: 2700, yield: 276, outer: 0.12, wall: 0.008, fatigue: fatigueMaterials.aluminium },
];

// Square hollow section screened as a simply supported beam with a central point load plus self-weight.
export function screenOption(option) {
  const { span, designLoad, notchFactor } = hoist;
  const inner = option.outer - 2 * option.wall;
  const area = option.outer ** 2 - inner ** 2;
  const inertia = (option.outer ** 4 - inner ** 4) / 12;
  const c = option.outer / 2;
  const weight = option.density * area * gravity; // N/m
  const moment = designLoad * span / 4 + weight * span ** 2 / 8; // N·m
  const stress = moment * c / inertia / 1e6; // MPa
  const stiffness = option.modulus * 1e9 * inertia;
  const deflection = designLoad * span ** 3 / (48 * stiffness) + 5 * weight * span ** 4 / (384 * stiffness); // m
  const selfStress = weight * span ** 2 / 8 * c / inertia / 1e6;
  const amplitude = (stress - selfStress) / 2;
  const mean = (stress + selfStress) / 2;
  const life = fatigueLife(option.fatigue, { amplitude, mean, notchFactor });
  const mass = option.density * area * span;
  return {
    id: option.id,
    mass,
    moment,
    stress,
    factor: option.yield / stress,
    deflection: deflection * 1000,
    spanRatio: span / deflection,
    amplitude,
    mean,
    equivalent: life.equivalent,
    cycles: life.cycles,
    fatigueStatus: life.status,
    passes: {
      strength: option.yield / stress >= hoist.minimumFactor,
      stiffness: deflection <= span / hoist.deflectionDivisor,
      mass: mass <= hoist.massLimit,
      fatigue: life.cycles !== null && life.cycles >= hoist.requiredCycles,
    },
  };
}

function cycleText({ cycles, fatigueStatus }) {
  if (fatigueStatus === 'Above the modelled cycle range') return 'beyond the 5 × 10⁸-cycle fit';
  if (cycles === Infinity) return 'below the synthetic steel knee';
  if (cycles === null) return 'no life estimate within the screen';
  const exponent = Math.floor(Math.log10(cycles));
  return `${(cycles / 10 ** exponent).toFixed(1)} × 10${superscript(exponent)} cycles`;
}

function superscript(value) {
  return String(value).split('').map(digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[digit]).join('');
}

export const results = options.map(screenOption);

const row = result => `${result.id}: moment ${result.moment.toFixed(0)} N·m, stress ${result.stress.toFixed(1)} MPa (FS ${result.factor.toFixed(2)}), deflection ${result.deflection.toFixed(1)} mm (span/${Math.round(result.spanRatio)}), mass ${result.mass.toFixed(1)} kg, fatigue ${cycleText(result)}.`;

export const resultsText = results.map(row).join(' ')
  + ' Option A fails the mass screen, option B fails the stiffness screen, and only option C passes all four.';
