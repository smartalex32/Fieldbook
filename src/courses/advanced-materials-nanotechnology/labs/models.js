export const atomicStructures = {
  water: { label: 'Water molecule', sites: '2 hydrogen + 1 oxygen', share: '3 atoms in the molecule', connection: '2 covalent bonds' },
  simple: { label: 'Simple cubic', sites: '8 corners', share: '1 atom per conventional cell', connection: 'One eighth of each corner' },
  body: { label: 'Body-centred cubic', sites: '8 corners + 1 body centre', share: '2 atoms per conventional cell', connection: 'One eighth of each corner plus the whole centre' },
  face: { label: 'Face-centred cubic', sites: '8 corners + 6 face centres', share: '4 atoms per conventional cell', connection: 'One eighth of each corner plus half of each face centre' },
  graphene: { label: 'Graphene honeycomb', sites: '2 carbon sites per primitive cell', share: '3 nearest neighbours per carbon', connection: 'Covalent network in one plane' },
};

export const carbonForms = {
  sheet: { label: 'Graphene sheet', layers: '1', topology: 'Flat honeycomb', change: 'Strong in-plane bonding' },
  stack: { label: 'Stacked carbon sheets', layers: '3 shown', topology: 'Layered honeycombs', change: 'Load and heat cross layer interfaces' },
  tube: { label: 'Single-wall nanotube', layers: '1 wall', topology: 'Wrapped honeycomb', change: 'Wrap direction affects electronic structure' },
  oxide: { label: 'Graphene oxide', layers: '1 shown', topology: 'Oxygen-bearing sheet', change: 'Surface groups affect dispersion and transport' },
  reduced: { label: 'Reduced graphene oxide', layers: '1 shown', topology: 'Sheet with residual groups and defects', change: 'Partial recovery of conducting paths' },
};

function requireRange(value, min, max, label) {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new RangeError(label + ' must be finite and between ' + min + ' and ' + max + '.');
  }
}

function requirePositive(value, label) {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(label + ' must be finite and positive.');
}

export function cubeScaling(edgeNm, divisions, separated = true) {
  requirePositive(edgeNm, 'Cube edge');
  if (!Number.isSafeInteger(divisions) || divisions < 1) throw new RangeError('Use a positive integer subdivision count.');
  const edge = edgeNm / divisions;
  return {
    edge,
    pieces: divisions ** 3,
    volume: edgeNm ** 3,
    exposedArea: 6 * edgeNm ** 2 * (separated ? divisions : 1),
    totalArea: 6 * edgeNm ** 2 * divisions,
    ratio: 6e9 / edge,
  };
}

// Shapes relative to their peak values. Phase changes the real part only.
export function wellProfile(n, positionFraction, phase) {
  const shape = Math.sin(n * Math.PI * positionFraction);
  return { real: shape * Math.cos(n * n * phase), density: shape ** 2 };
}

// CODATA 2022, plus exact SI definitions for h and the joule per eV.
const planck = 6.62607015e-34;
const electronMass = 9.1093837139e-31;
const joulesPerEv = 1.602176634e-19;

export function wellLevels(widthNm, massRatio = 1) {
  requirePositive(widthNm, 'Well width');
  requirePositive(massRatio, 'Carrier mass ratio');
  const width = widthNm * 1e-9;
  const first = planck ** 2 / (8 * electronMass * massRatio * width ** 2 * joulesPerEv);
  return { first, second: 4 * first, spacing: 3 * first };
}

export function stripTransport(lengthMm, contactMultiplier) {
  requirePositive(lengthMm, 'Strip length');
  requireRange(contactMultiplier, 0, Infinity, 'Contact multiplier');
  const length = lengthMm / 1000;
  const area = 2e-6;
  const electricalStrip = 2e-6 * length / area;
  const thermalStrip = length / (10 * area);
  const electricalContact = 0.005 * contactMultiplier;
  const thermalContact = 50 * contactMultiplier;
  const electricalTotal = electricalStrip + 2 * electricalContact;
  const thermalTotal = thermalStrip + 2 * thermalContact;
  return {
    electricalStrip, thermalStrip, electricalContact, thermalContact, electricalTotal, thermalTotal,
    thermalConductance: 1 / thermalTotal,
  };
}

export const alignments = {
  axial: { label: 'Aligned fibres', factor: 1 },
  planar: { label: 'Random in-plane', factor: 0.375 },
  spatial: { label: 'Random 3D', factor: 0.20 },
};

export function compositeModulus(fibrePercent, fibreModulus = 120, alignmentFactor = 1, transferFactor = 1, voidPercent = 0) {
  requireRange(fibrePercent, 0, 100, 'Fibre percentage');
  requirePositive(fibreModulus, 'Reinforcement modulus');
  requireRange(alignmentFactor, 0, 1, 'Alignment factor');
  requireRange(transferFactor, 0, 1, 'Load transfer factor');
  requireRange(voidPercent, 0, 100, 'Void percentage');
  const matrixModulus = 3;
  const fibre = fibrePercent / 100;
  const matrix = 1 - fibre;
  const equalStrain = fibre * fibreModulus + matrix * matrixModulus;
  const equalStress = 1 / (fibre / fibreModulus + matrix / matrixModulus);
  // With no matrix, the pure-reinforcement endpoint uses the supplied directional modulus.
  const adjusted = matrix === 0 ? fibreModulus : fibre * fibreModulus * alignmentFactor * transferFactor + matrix * matrixModulus;
  return { equalStrain, equalStress, adjusted, porous: adjusted * (1 - voidPercent / 100) };
}

export const candidates = [
  { id: 'laminate', label: 'Laminate', mass: 1, nominal: 50, lower: 40, retention: 88, density: 1.55 },
  { id: 'metal', label: 'Metal', mass: 1.1, nominal: 70, lower: 60, retention: 95, density: 2.70 },
  { id: 'polymer', label: 'Filled polymer', mass: 0.82, nominal: 32, lower: 24, retention: 90, density: 1.20 },
];

export function screenEnclosures(maxMass, minModulus, minRetention) {
  return candidates.map(candidate => {
    const failures = [];
    if (candidate.mass > maxMass) failures.push('mass');
    if (candidate.lower < minModulus) failures.push('stiffness');
    if (candidate.retention < minRetention) failures.push('wet retention');
    return { ...candidate, failures };
  });
}

export function stiffnessIndex(modulus, density, geometry) {
  requirePositive(modulus, 'Modulus');
  requirePositive(density, 'Density');
  if (geometry !== 'panel' && geometry !== 'tie') throw new RangeError('Choose a panel or a tie.');
  return modulus ** (geometry === 'panel' ? 1 / 3 : 1) / density;
}

// Dividing force per width (N/m) by thickness in nm gives gigapascals.
export function sheetConvention(thicknessNm) {
  requirePositive(thicknessNm, 'Reporting thickness');
  return { modulus: 340 / thicknessNm, strength: 42 / thicknessNm };
}

// Uniform 30 Ω per square film contacted across the entire width at both ends.
export function filmStrip(lengthMm, widthMm) {
  requirePositive(lengthMm, 'Strip length');
  requirePositive(widthMm, 'Strip width');
  const squares = lengthMm / widthMm;
  return { squares, resistance: 30 * squares };
}

// Fixed 20 K difference. Conductances in W/K give independent heat flows in watts.
export function supportLoss(count) {
  if (!Number.isInteger(count)) throw new RangeError('Use a whole number of supports.');
  requireRange(count, 0, 4, 'Support count');
  const insulation = 20 * 0.020;
  const supports = 20 * 0.015 * count;
  return { insulation, supports, total: insulation + supports };
}

// Measured shares in per cent for the example. The smaller signed margin is in percentage points.
export function filterTest(angle) {
  if (angle !== 0 && angle !== 30) throw new RangeError('Only 0° and 30° were measured.');
  const desired = angle === 0 ? 90 : 82;
  const glare = angle === 0 ? 8 : 23;
  return { desired, glare, margin: Math.min(desired - 80, 10 - glare) };
}

// Mass in grams. Only the powder contributes capacity, rated at 300 mAh/g.
export function electrodeCapacity(extraMass) {
  requireRange(extraMass, 0, 0.8, 'Extra mass');
  const active = 0.8;
  const charge = 300 * active;
  const total = active + extraMass;
  return { active, charge, total, perGram: charge / total };
}

// Six years of matched service. All energies in MJ. Positive saving favours keeping the panel.
export function panelEnergy(repair) {
  requireRange(repair, 0, 20, 'Repair energy');
  const replacement = (6 / 2) * 18;
  const durable = 42 + repair;
  return { replacement, durable, saving: replacement - durable };
}
