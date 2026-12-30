// The first pair supplies the primary illustration. Further drawings follow their own headings.
const placements = {
  'statics-introduction': [
    ['A load needs a path', 'shelf-path'],
    ['Drawing a body free', 'shelf-free'],
  ],
  'equilibrium-and-free-bodies': [
    ['Cut the body free', 'equilibrium-and-free-bodies'],
    ['Balance forces and moments', 'plank-turn'],
    ['Replace distributed loads and know the limits', 'uniform-replacement'],
  ],
  'structural-loads-and-safety': [
    ['Kinds of load and the load path', 'strip-width'],
    ['Combine loads, then keep a margin', 'line-load'],
  ],
  'trusses-and-internal-forces': [
    ['Why truss members carry only axial force', 'trusses-and-internal-forces'],
    ['The method of joints', 'apex-cut'],
    ['The method of sections', 'truss-section'],
  ],
  'dynamics-introduction': [
    ['Acceleration adds load', 'lift-start'],
    ['Sudden and repeated loads', 'repeated-lift'],
  ],
  'inertial-and-rotating-loads': [
    ['Newton’s law with moving parts', 'cable-load'],
    ['Rotating unbalance', 'eccentric-spin'],
  ],
  'impact-and-vibration': [
    ['A suddenly applied load doubles the deflection', 'step-sag'],
    ['A falling weight and the impact factor', 'drop-gap'],
    ['Natural frequency and resonance', 'fan-response'],
  ],
  'stress-and-strain-introduction': [
    ['Compare by stress and strain', 'strap-sections'],
    ['One graph, many properties', 'strap-slopes'],
  ],
  'normal-stress-and-strain': [
    ['Stress is force per area', 'tie-stress'],
    ['Strain is relative stretch', 'gauge-marks'],
  ],
  'hookes-law-and-elastic-constants': [
    ['Young’s modulus links stress and strain', 'equal-pulls'],
    ['Why the width changes', 'poisson-grid'],
    ['Sliding changes the angle', 'shear-grid'],
  ],
  'tensile-test-and-stress-strain-curve': [
    ['What the test does', 'coupon-grips'],
    ['Read the curve', 'tensile-test-and-stress-strain-curve'],
    ['Stiffness, strength, ductility and toughness', 'curve-work'],
  ],
  'yield-hardening-and-necking': [
    ['Elastic recovery and permanent set', 'set-intercept'],
    ['Strain hardening', 'reload-steel'],
    ['True stress, true strain and necking', 'neck-cut'],
  ],
  'shear-torsion-combined-introduction': [
    ['Not all stress pulls', 'blade-plane'],
    ['Many stresses at one point', 'stress-tile'],
  ],
  'shear-stress-and-connections': [
    ['Shear stress acts along the surface', 'bolt-planes'],
    ['Bearing stress', 'bolt-shadow'],
  ],
  'torsion-of-circular-shafts': [
    ['The torsion formula', 'shaft-radius'],
    ['Angle of twist', 'shaft-twist'],
    ['Hollow shafts and limits of the formula', 'hollow-core'],
  ],
  'combined-stress-and-yield-criteria': [
    ['Stress depends on the plane you cut', 'combined-stress-and-yield-criteria'],
    ['Comparing with yield', 'yield-marker'],
    ['Thin-walled pressure vessels', 'pressure-cuts'],
  ],
  'beams-and-columns-introduction': [
    ['Where a beam is stressed most', 'shelf-fibres'],
    ['Shape counts as much as material', 'edge-turn'],
  ],
  'slopes-and-areas-in-beam-diagrams': [
    ['A signed area records a change', 'area-step'],
    ['A jump marks a concentrated load', 'jump-step'],
  ],
  'shear-and-moment-diagrams': [
    ['Cut the beam and read the cut', 'cut-result'],
    ['Build a diagram from the left', 'shear-and-moment-diagrams'],
  ],
  'bending-stress-and-section-shape': [
    ['Strain varies linearly across the depth', 'stress-wedge'],
    ['The second moment of area', 'bending-stress-and-section-shape'],
    ['Efficient shapes and their limits', 'equal-sections'],
  ],
  'beam-deflection': [
    ['Moment makes curvature', 'bend-slope'],
    ['Standard cases', 'beam-deflection'],
  ],
  'column-buckling': [
    ['Failure by instability', 'strut-bow'],
    ['Euler’s critical load', 'column-buckling'],
    ['Which limit governs', 'column-race'],
  ],
  'fracture-fatigue-creep-introduction': [
    ['A small flaw can win', 'flaw-path'],
    ['Repetition and heat', 'cycle-time'],
  ],
  'stress-concentration-and-fracture': [
    ['Notches raise local stress', 'hole-rim'],
    ['A crack concentrates stress', 'stress-concentration-and-fracture'],
    ['Fracture toughness and critical crack length', 'critical-mark'],
  ],
  'fatigue-life-and-sn-curves': [
    ['Cycles, amplitude and the S–N curve', 'cycle-gap'],
    ['Endurance limit', 'fatigue-life-and-sn-curves'],
    ['Mean stress and notches', 'shift-cycle'],
    ['Variable loading and Miner’s rule', 'life-slices'],
  ],
  'crack-growth-and-damage-tolerance': [
    ['Cracks grow a little each cycle', 'growth-rate'],
    ['Cycles to grow from a0 to ac', 'end-crack'],
  ],
  'creep-and-relaxation': [
    ['Three stages of creep', 'creep-traces'],
    ['Stress relaxation', 'relax-trace'],
    ['Time–temperature trade-off', 'hot-life'],
  ],
  'atoms-to-microstructure-introduction': [
    ['Structure sets property', 'grain-count'],
    ['Maps of what forms', 'phase-point'],
  ],
  'bonding-and-crystal-structures': [
    ['Atoms pack in repeating cells', 'bonding-and-crystal-structures'],
    ['Bonds set stiffness and melting point', 'bond-types'],
    ['Density from the lattice', 'iron-cell'],
  ],
  'defects-slip-and-strengthening': [
    ['Dislocations let planes slide one row at a time', 'defects-slip-and-strengthening'],
    ['Four ways to strengthen a metal', 'grain-barrier'],
  ],
  'phase-diagrams-and-microstructure': [
    ['A tie line gives compositions and a lever gives amounts', 'phase-diagrams-and-microstructure'],
    ['Two diagrams to know', ['solder-islands', 'steel-corner']],
  ],
  'steel-heat-treatment': [
    ['Cooling rate chooses the structure', 'pearlite-fields'],
    ['Cooling rate chooses the structure', ['cool-map', 'steel-paths']],
    ['Thick parts do not quench evenly', 'quench-section'],
  ],
  'material-classes-introduction': [
    ['Four families, four personalities', 'handle-cut'],
    ['Compare per kilogram', 'mass-cubes'],
  ],
  'metals-and-alloys': [
    ['Compare per unit mass', 'tie-areas'],
    ['Compare per unit mass', 'tie-masses'],
    ['Typical values are not guaranteed', 'yield-spread'],
  ],
  'polymers-and-viscoelasticity': [
    ['Long chains and three families', 'chain-links'],
    ['The glass transition and temperature', 'glass-step'],
    ['Viscoelastic response', 'clip-force'],
  ],
  'ceramics-and-glasses': [
    ['Flaws set the strength', 'ceramic-flaws'],
    ['Loaded in compression or cooled quickly', 'crack-faces'],
  ],
  'composites': [
    ['Strong fibres in a light matrix', 'fibre-cut'],
    ['Rule of mixtures', 'fibre-axes'],
  ],
  'selection-and-service-introduction': [
    ['A requirement becomes a ranking', 'rail-gate'],
    ['The part must last', 'service-loss'],
  ],
  'thermal-expansion-and-stress': [
    ['Free expansion', 'rail-gap'],
    ['Restraint turns strain into stress', 'rail-clamp'],
    ['Mismatch and gradients', 'growing-joint'],
  ],
  'corrosion-and-degradation': [
    ['The corrosion cell', 'wet-cell'],
    ['Common forms', 'rivet-area'],
    ['Defences and their limits', 'loss-faces'],
  ],
  'material-selection-indices': [
    ['Beam and strength indices', 'shape-index'],
    ['Read the chart and rank', 'rank-line'],
  ],
  'manufacturing-processes': [
    ['Process families', 'stock-cut'],
    ['Cost and volume', 'cost-cross'],
  ],
  'analysis-and-validation-introduction': [
    ['A model is a set of choices', 'support-choice'],
    ['Evidence earns trust', 'dial-check'],
  ],
  'from-springs-to-a-mesh': [
    ['Two segments share a joint', 'joint-motion'],
    ['Pin down the known positions', 'fixed-spring'],
  ],
  'finite-element-fundamentals': [
    ['Cut the structure into elements', 'finite-element-fundamentals'],
    ['Refinement and convergence', 'taper-error'],
  ],
  'verification-and-validation-of-structures': [
    ['Estimate the order of convergence', 'mesh-triplet'],
    ['Verification and validation are different questions', 'model-test'],
    ['Margin of safety', 'margin-span'],
  ],
  'hoist-beam-design-review': [
    ['The case', 'hoist-sections'],
    ['The case', 'hoist-inputs'],
    ['The checks', 'hoist-limits'],
    ['What a pass does not show', 'hoist-detail'],
  ],
};

export function illustrate(lesson) {
  const [[figureAfter, figureId], ...others] = placements[lesson.id];
  return { ...lesson, illustration: true, figureId, figureAfter, conceptFigures: Object.fromEntries(others) };
}
