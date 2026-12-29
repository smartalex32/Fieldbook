// The first pair supplies the primary illustration. Further drawings follow their own headings.
const placements = {
  'statics-introduction': [
    ['A load needs a path', 'shelf-path'],
    ['Drawing a body free', 'shelf-free'],
  ],
  'equilibrium-and-free-bodies': [
    ['Cut the body free', 'equilibrium-and-free-bodies'],
    ['Balance forces and moments', 'plank-turn'],
  ],
  'structural-loads-and-safety': [
    ['Kinds of load and the load path', 'strip-width'],
    ['Combine loads, then keep a margin', 'line-load'],
  ],
  'trusses-and-internal-forces': [
    ['Why truss members carry only axial force', 'trusses-and-internal-forces'],
    ['The method of joints', 'apex-cut'],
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
    ['Poisson’s ratio and the shear modulus', 'poisson-grid'],
  ],
  'tensile-test-and-stress-strain-curve': [
    ['What the test does', 'coupon-grips'],
    ['Read the curve', 'tensile-test-and-stress-strain-curve'],
    ['Stiffness, strength, ductility and toughness', 'curve-work'],
  ],
  'yield-hardening-and-necking': [
    ['Elastic recovery and permanent set', 'set-intercept'],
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
    ['Hollow shafts and limits of the formula', 'hollow-core'],
  ],
  'combined-stress-and-yield-criteria': [
    ['Stress depends on the plane you cut', 'combined-stress-and-yield-criteria'],
    ['Comparing with yield', 'yield-marker'],
  ],
};

export function illustrate(lesson) {
  if (!placements[lesson.id]) return lesson;
  const [[figureAfter, figureId], ...others] = placements[lesson.id];
  return { ...lesson, illustration: true, figureId, figureAfter, conceptFigures: Object.fromEntries(others) };
}
