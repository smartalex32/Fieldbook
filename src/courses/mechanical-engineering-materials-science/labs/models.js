// Pure models for the Mechanical Engineering & Materials Science labs.
// Units: lengths in m unless the name says mm, forces in kN or N as named, stress in MPa, modulus in GPa.
// Each model states its assumptions beside the calculation. None of them is a design method.

export const gravity = 9.80665;

// ---------------------------------------------------------------- Tensile test

// Ramberg–Osgood hardening, strain = stress/E + 0.002 (stress/yield)^n. The offset form makes the
// stress at the 0.2% offset exactly the yield strength. The exponent is fitted so the curve reaches the
// tensile strength at the uniform strain, after which engineering stress falls linearly to 85% of the
// tensile strength at fracture to mimic necking. Valid for monotonic uniaxial loading at room temperature.
export function hardeningExponent(material) {
  const { modulus, yield: yieldStrength, tensile, uniformStrain } = material;
  const plastic = uniformStrain - tensile / (modulus * 1000);
  return Math.log(plastic / 0.002) / Math.log(tensile / yieldStrength);
}

function strainAtStress(material, stress, exponent) {
  return stress / (material.modulus * 1000) + 0.002 * (stress / material.yield) ** exponent;
}

// Engineering stress (MPa) at engineering strain, with permanent set after elastic unloading.
export function tensileState(material, strain) {
  const point = tensileCurvePoint(material, strain);
  return { ...point, carriedStress: point.regime === 'Fractured' ? 0 : point.stress };
}

// The curve stops at the last intact reading, including when integrating its area.
function tensileCurvePoint(material, strain) {
  const modulusMPa = material.modulus * 1000;
  if (strain <= 0) return { stress: 0, plasticStrain: 0, regime: 'Elastic' };
  if (!material.ductile) {
    const stress = Math.min(modulusMPa * strain, material.tensile);
    return { stress, plasticStrain: 0, regime: strain >= material.fractureStrain ? 'Fractured' : 'Elastic' };
  }
  const exponent = hardeningExponent(material);
  let stress;
  if (strain <= material.uniformStrain) {
    let low = 0;
    let high = material.tensile;
    for (let step = 0; step < 80; step += 1) {
      const middle = (low + high) / 2;
      if (strainAtStress(material, middle, exponent) < strain) low = middle; else high = middle;
    }
    stress = (low + high) / 2;
  } else {
    const fraction = (strain - material.uniformStrain) / (material.fractureStrain - material.uniformStrain);
    stress = material.tensile * (1 - 0.15 * Math.min(1, fraction));
  }
  const fractured = strain >= material.fractureStrain;
  const plasticStrain = Math.max(0, strain - stress / modulusMPa);
  const reachedProofPoint = strain >= material.yield / modulusMPa + 0.002;
  return {
    stress,
    plasticStrain,
    regime: fractured ? 'Fractured' : reachedProofPoint ? 'At or above the 0.2% proof point' : 'Below the 0.2% proof point',
  };
}

export function tensileCurve(material, points = 160) {
  const data = [];
  for (let index = 0; index <= points; index += 1) {
    const strain = material.fractureStrain * index / points;
    data.push([strain, tensileState(material, strain).stress]);
  }
  return data;
}

// Area under the engineering curve up to `strain`, in MJ/m³ (MPa × strain is MJ/m³).
export function strainEnergyDensity(material, strain, intervals = 400) {
  let area = 0;
  let previous = 0;
  for (let index = 1; index <= intervals; index += 1) {
    const current = tensileState(material, strain * index / intervals).stress;
    area += (previous + current) / 2 * strain / intervals;
    previous = current;
  }
  return area;
}

// True stress and strain are only defined before necking, while the specimen stays uniform.
export function trueCurve(material, points = 80) {
  if (!material.ductile) return [];
  return Array.from({ length: points + 1 }, (_, index) => {
    const strain = material.uniformStrain * index / points;
    return [Math.log1p(strain), tensileState(material, strain).stress * (1 + strain)];
  });
}

// ---------------------------------------------------------------- Sections and beams

// Second moment of area I (m⁴), distance to extreme fibre c (m) and area A (m²) for the lab sections.
export const sections = {
  square: { name: 'Solid square', area: 0.0029 },
  box: { name: 'Hollow box tube', area: 0.0029 },
  wide: { name: 'Wide-flange I-beam', area: 0.0029 },
};

export function sectionProperties(shape) {
  if (shape === 'square') {
    const side = Math.sqrt(sections.square.area);
    return { area: sections.square.area, inertia: side ** 4 / 12, c: side / 2 };
  }
  if (shape === 'box') {
    const outer = 0.07;
    const inner = Math.sqrt(outer ** 2 - sections.box.area);
    return { area: sections.box.area, inertia: (outer ** 4 - inner ** 4) / 12, c: outer / 2 };
  }
  // 200 mm deep, 100 mm wide, 10 mm flanges and a 5 mm web.
  const depth = 0.2;
  const width = 0.1;
  const flange = 0.01;
  const web = 0.005;
  const clear = depth - 2 * flange;
  return {
    area: 2 * width * flange + web * clear,
    inertia: (width * depth ** 3 - (width - web) * clear ** 3) / 12,
    c: depth / 2,
  };
}

// Euler–Bernoulli beams, small deflections, linear elastic, constant EI, shear deformation neglected.
// Sign convention: M is positive when it sags the beam (tension at the bottom). Downward load P or q.
// The cantilever is fixed at x = 0 and loaded at the free end x = L, so its moment is negative (hogging).
// Shear V satisfies dM/dx = V and dV/dx = −q. Deflection w is positive downward, in metres.
export function beamResponse({ kind, span, load, position = 0.5, modulus, inertia }) {
  // load: point force in kN, or total distributed load q·L in kN
  const L = span;
  const EI = modulus * 1e9 * inertia; // N·m²
  const force = load * 1000; // N
  const a = position * L;
  const b = L - a;
  if (kind === 'ss-point') {
    const reaction = force * b / L;
    return {
      shear: x => (x < a ? reaction : reaction - force) / 1000,
      moment: x => (x <= a ? reaction * x : reaction * x - force * (x - a)) / 1000,
      deflection: x => x <= a
        ? force * b * x * (L * L - b * b - x * x) / (6 * EI * L)
        : force * a * (L - x) * (L * L - a * a - (L - x) ** 2) / (6 * EI * L),
      reactions: [reaction / 1000, (force - reaction) / 1000],
    };
  }
  if (kind === 'ss-uniform') {
    const q = force / L;
    return {
      shear: x => q * (L / 2 - x) / 1000,
      moment: x => q * x * (L - x) / 2 / 1000,
      deflection: x => q * x * (L ** 3 - 2 * L * x * x + x ** 3) / (24 * EI),
      reactions: [force / 2000, force / 2000],
    };
  }
  if (kind === 'cantilever-point') {
    return {
      shear: () => force / 1000,
      moment: x => -force * (L - x) / 1000,
      deflection: x => force * x * x * (3 * L - x) / (6 * EI),
      reactions: [force / 1000, 0],
    };
  }
  const q = force / L;
  return {
    shear: x => q * (L - x) / 1000,
    moment: x => -q * (L - x) ** 2 / 2 / 1000,
    deflection: x => q * x * x * (6 * L * L - 4 * L * x + x * x) / (24 * EI),
    reactions: [force / 1000, 0],
  };
}

export function beamSummary(options) {
  const response = beamResponse(options);
  const { kind, section, span, position = 0.5 } = options;
  let maxMomentAt = kind.startsWith('cantilever') ? 0 : span / 2;
  let maxDeflectionAt = kind.startsWith('cantilever') ? span : span / 2;
  if (kind === 'ss-point') {
    maxMomentAt = position * span;
    // The sag peaks where its slope vanishes, on the longer side of the load.
    const shortSide = span * Math.min(position, 1 - position);
    const fromFarSupport = Math.sqrt((span ** 2 - shortSide ** 2) / 3);
    maxDeflectionAt = position <= 0.5 ? span - fromFarSupport : fromFarSupport;
  }
  const maxMoment = Math.abs(response.moment(maxMomentAt));
  const maxDeflection = Math.abs(response.deflection(maxDeflectionAt));
  const stress = maxMoment * 1000 * section.c / section.inertia / 1e6; // MPa
  return {
    maxMoment,
    maxDeflectionMm: maxDeflection * 1000,
    maxDeflectionAt,
    stress,
    safetyFactor: stress > 0 ? options.yield / stress : Infinity,
    spanRatio: maxDeflection > 0 ? options.span / maxDeflection : Infinity,
    ...response,
  };
}

// One sag range for the elevation and plot. Move out by whole steps only
// when the peak would leave the frame, so a load change can move the line.
export function beamView(span, maxDeflectionMm) {
  const extent = Math.max(4, span);
  let depth = 12;
  while (Number.isFinite(maxDeflectionMm) && maxDeflectionMm > depth) depth *= 4;
  return {
    extent,
    depth,
    rescaled: depth > 12,
    xTicks: [0, extent / 4, extent / 2, 3 * extent / 4, extent],
    yTicks: [0, depth / 4, depth / 2, 3 * depth / 4, depth],
  };
}

// ---------------------------------------------------------------- Plane stress (Mohr's circle)

// Positive σ is tension. Positive τxy acts in +y on the +x face. The element rotates anticlockwise by θ.
export function planeStress(sigmaX, sigmaY, tauXY, thetaDegrees = 0) {
  const centre = (sigmaX + sigmaY) / 2;
  const half = (sigmaX - sigmaY) / 2;
  const radius = Math.hypot(half, tauXY);
  const theta = thetaDegrees * Math.PI / 180;
  const principalAngle = radius === 0 ? null : 0.5 * Math.atan2(tauXY, half) * 180 / Math.PI;
  return {
    centre,
    radius,
    sigma1: centre + radius,
    sigma2: centre - radius,
    tauMax: radius,
    principalAngle,
    sigmaXPrime: centre + half * Math.cos(2 * theta) + tauXY * Math.sin(2 * theta),
    sigmaYPrime: centre - half * Math.cos(2 * theta) - tauXY * Math.sin(2 * theta),
    tauPrime: thetaDegrees === principalAngle ? 0 : -half * Math.sin(2 * theta) + tauXY * Math.cos(2 * theta),
    // Plane stress with σz = 0.
    vonMises: Math.sqrt(sigmaX ** 2 - sigmaX * sigmaY + sigmaY ** 2 + 3 * tauXY ** 2),
    tresca: Math.max(Math.abs(centre + radius - (centre - radius)), Math.abs(centre + radius), Math.abs(centre - radius)),
  };
}

// ---------------------------------------------------------------- Fatigue and fracture

// Stress-life lines for plain, polished specimens at room temperature. The synthetic reference
// lines extend beyond the elastic screen. Basquin's relation passes through
// 0.9 σu at 10³ cycles. Steel flattens at an endurance limit of 0.4 σu from 10⁶ cycles. The aluminium
// line has no knee and reaches 0.3 σu at 5 × 10⁸ cycles. The ratios fall within published rules of thumb
// for these metal classes, so treat them as illustrations rather than allowables.
export const fatigueMaterials = {
  steel: { name: 'Structural steel', tensile: 450, proof: 250, knee: 1e6, limit: 0.4 * 450, hasLimit: true, base: 1e3, baseStress: 0.9 * 450, slopeCycles: 1e6, slopeStress: 0.4 * 450 },
  aluminium: { name: '6061-T6 aluminium', tensile: 310, proof: 276, hasLimit: false, base: 1e3, baseStress: 0.9 * 310, slopeCycles: 5e8, slopeStress: 0.3 * 310 },
};

function basquinExponent(material) {
  return Math.log10(material.slopeStress / material.baseStress) / Math.log10(material.slopeCycles / material.base);
}

// Fully reversed stress amplitude (MPa) that causes failure at N cycles.
export function strengthAtLife(material, cycles) {
  if (material.hasLimit && cycles >= material.knee) return material.limit;
  return material.baseStress * (cycles / material.base) ** basquinExponent(material);
}

// Goodman: σa/σar + σm/σu = 1, so the equivalent fully reversed amplitude is σa/(1 − σm/σu).
// Kf corrects the fatigue amplitude. Mean plus corrected amplitude is only a screening proxy for
// the peak stress. A local elastic stress or strain analysis is needed to assess notch yielding.
export function fatigueLife(material, { amplitude, mean = 0, notchFactor = 1 }) {
  const local = amplitude * notchFactor;
  const peak = mean + local;
  if (peak >= material.tensile) return { peak, equivalent: null, cycles: null, status: 'Screening peak reaches the synthetic tensile strength' };
  const equivalent = local / (1 - mean / material.tensile);
  if (equivalent > material.baseStress) return { peak, equivalent, cycles: null, status: 'Below the modelled cycle range' };
  if (peak >= material.proof) return { peak, equivalent, cycles: null, status: 'Outside the elastic stress–life screen' };
  if (material.hasLimit && equivalent <= material.limit) return { peak, equivalent, cycles: Infinity, status: 'Below the endurance limit' };
  if (!material.hasLimit && equivalent < material.slopeStress) {
    return { peak, equivalent, cycles: material.slopeCycles, status: 'Above the modelled cycle range' };
  }
  const cycles = material.base * (equivalent / material.baseStress) ** (1 / basquinExponent(material));
  return { peak, equivalent, cycles, status: 'Finite life' };
}

// Palmgren–Miner linear damage: sum of n_i/N_i. Failure is predicted at 1.
export function minerDamage(blocks) {
  return blocks.reduce((sum, [applied, life]) => sum + applied / life, 0);
}

// Mode I stress intensity for a through-crack: K = Y σ √(π a), σ in MPa and a in m, giving MPa√m.
export function stressIntensity(stress, crackLength, geometry = 1) {
  return geometry * stress * Math.sqrt(Math.PI * crackLength);
}

export function criticalCrackLength(toughness, stress, geometry = 1) {
  return (toughness / (geometry * stress)) ** 2 / Math.PI;
}

// Paris law da/dN = C (ΔK)^m with ΔK in MPa√m and a in m. Integrate over the steady-growth
// regime at constant stress range. The special case m = 2 has a logarithmic integral.
export function parisCycles({ range, initial, final, geometry = 1, coefficient = 6.9e-12, exponent = 3 }) {
  if (final <= initial) return 0;
  const power = 1 - exponent / 2;
  const factor = coefficient * (geometry * range * Math.sqrt(Math.PI)) ** exponent;
  return (power === 0 ? Math.log(final / initial) : (final ** power - initial ** power) / power) / factor;
}

// ---------------------------------------------------------------- Selection

export const indices = {
  'stiff-tie': { name: 'Stiff, light tie', symbol: 'E/ρ', axis: 'modulus', exponent: 1, score: (m) => m.modulus * 1e9 / m.density },
  'stiff-beam': { name: 'Stiff, light beam', symbol: '√E/ρ', axis: 'modulus', exponent: 0.5, score: (m) => (m.modulus * 1e9) ** 0.5 / m.density },
  'stiff-plate': { name: 'Stiff, light plate', symbol: '∛E/ρ', axis: 'modulus', exponent: 1 / 3, score: (m) => (m.modulus * 1e9) ** (1 / 3) / m.density },
  'strong-tie': { name: 'Strong, light tie', symbol: 'σ/ρ', axis: 'strength', exponent: 1, score: (m) => m.strength * 1e6 / m.density },
  'strong-beam': { name: 'Strong, light beam', symbol: '∛(σ²)/ρ', axis: 'strength', exponent: 2 / 3, score: (m) => (m.strength * 1e6) ** (2 / 3) / m.density },
};

// Scale the fraction first so that the 100% setting always includes the best score.
export function indexThreshold(best, threshold) {
  return best * (threshold / 100);
}

// Rank candidates by an index. The mass of a component that meets the requirement scales as 1/index with
// the other design variables fixed, so the mass relative to a reference material is index_ref / index.
export function rankMaterials(list, indexId, referenceId = 'a36') {
  const index = indices[indexId];
  const reference = list.find(item => item.id === referenceId);
  const base = index.score(reference);
  return list
    .map(item => ({ ...item, score: index.score(item), relativeMass: base / index.score(item) }))
    .sort((first, second) => second.score - first.score);
}

// ---------------------------------------------------------------- Finite elements

// One-dimensional bar with area A(x) tapering linearly from `rootArea` at x = 0 to `tipArea` at x = L. It is
// fixed at the root and carries an axial force at the tip. Each of `elements` linear elements uses the area at
// its midpoint. Small strain, linear elasticity and uniform modulus.
export function taperedBar({ length, rootArea, tipArea, modulus, force, elements }) {
  const size = length / elements;
  const area = x => rootArea + (tipArea - rootArea) * x / length;
  const stiffness = Array.from({ length: elements }, (_, index) => modulus * area((index + 0.5) * size) / size);
  // Equilibrium gives the same axial force in each element. Accumulate the resulting extensions
  // from the fixed root. The assembled system below gives the same nodal displacements.
  const displacement = [0];
  for (let index = 0; index < elements; index += 1) {
    displacement.push(displacement[index] + force / stiffness[index]);
  }
  const exactTip = Math.abs(tipArea - rootArea) < 1e-12 * rootArea
    ? force * length / (modulus * rootArea)
    : force * length * Math.log(rootArea / tipArea) / (modulus * (rootArea - tipArea));
  const exactStress = x => force / area(x);
  const stresses = stiffness.map((_, index) => modulus * (displacement[index + 1] - displacement[index]) / size);
  return {
    displacement,
    nodes: displacement.map((_, index) => index * size),
    tip: displacement[elements],
    exactTip,
    error: exactTip === 0 ? 0 : (displacement[elements] - exactTip) / exactTip,
    stresses,
    exactStress,
    exactDisplacement: x => Math.abs(tipArea - rootArea) < 1e-12 * rootArea
      ? force * x / (modulus * rootArea)
      : force * length * Math.log(rootArea / area(x)) / (modulus * (rootArea - tipArea)),
  };
}

// Full assembled-matrix solve for a general check of the substitution above.
export function assembleAndSolve({ length, rootArea, tipArea, modulus, force, elements }) {
  const size = length / elements;
  const nodes = elements + 1;
  const matrix = Array.from({ length: nodes }, () => new Array(nodes).fill(0));
  for (let element = 0; element < elements; element += 1) {
    const k = modulus * (rootArea + (tipArea - rootArea) * (element + 0.5) * size / length) / size;
    matrix[element][element] += k;
    matrix[element][element + 1] -= k;
    matrix[element + 1][element] -= k;
    matrix[element + 1][element + 1] += k;
  }
  const load = new Array(nodes).fill(0);
  load[elements] = force;
  // Fix node 0 by dropping its row and column, then eliminate.
  const free = nodes - 1;
  const reduced = matrix.slice(1).map(row => row.slice(1));
  const rhs = load.slice(1);
  for (let pivot = 0; pivot < free; pivot += 1) {
    for (let row = pivot + 1; row < free; row += 1) {
      const factor = reduced[row][pivot] / reduced[pivot][pivot];
      for (let column = pivot; column < free; column += 1) reduced[row][column] -= factor * reduced[pivot][column];
      rhs[row] -= factor * rhs[pivot];
    }
  }
  const solution = new Array(free).fill(0);
  for (let row = free - 1; row >= 0; row -= 1) {
    let sum = rhs[row];
    for (let column = row + 1; column < free; column += 1) sum -= reduced[row][column] * solution[column];
    solution[row] = sum / reduced[row][row];
  }
  return [0, ...solution];
}

// ---------------------------------------------------------------- Short helpers used by lessons and tests

// Euler critical load for a column, N, with effective length factor K.
export function eulerLoad({ modulus, inertia, length, effectiveFactor = 1 }) {
  return Math.PI ** 2 * modulus * 1e9 * inertia / (effectiveFactor * length) ** 2;
}

// Rule of mixtures for aligned continuous fibres: loaded along (Voigt) and across (Reuss) the fibres.
export function compositeModulus(fibre, matrix, fibreFraction) {
  return {
    along: fibreFraction * fibre + (1 - fibreFraction) * matrix,
    across: 1 / (fibreFraction / fibre + (1 - fibreFraction) / matrix),
  };
}

// Lever rule: fraction of the phase on the left of the tie line, for overall composition `overall`.
export function leverRule(overall, left, right) {
  return (right - overall) / (right - left);
}

// Keep the rounded control and the displayed strain in step. The last step is the exact fracture strain.
export function tensileControl(material, strain) {
  const maximum = material.fractureStrain;
  const steps = Math.ceil(maximum / (material.id === 'a36' ? 0.00025 : material.ductile ? 0.001 : 0.00001));
  const sliderValue = Math.min(steps, Math.round(strain / maximum * steps));
  const fromStep = value => value === steps ? maximum : maximum * value / steps;
  return { maximum, steps, sliderValue, fromStep, applied: fromStep(sliderValue) };
}
