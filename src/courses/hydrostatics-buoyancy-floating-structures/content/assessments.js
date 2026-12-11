import { scored } from './lesson.js';

export const reviews = {
  pressure: [
    scored('pressure-zero', 'density-and-depth', 'At 2 m depth in 1,000 kg/m³ water, what absolute pressure corresponds to local air pressure 100.0 kPa? Use g = 9.81 m/s².',
      ['19.62 kPa', '100.00 kPa', '119.62 kPa'], 2, 'The water adds 19.62 kPa above air pressure. Absolute pressure includes both contributions.'),
    scored('double-height', 'centre-of-pressure', 'Two 1 m wide vertical plates start at the water surface. One is twice as tall. What happens to the force and the depth of its line of action?',
      ['The force and the depth both double.', 'The force quadruples and the depth doubles.', 'The force doubles and the depth quadruples.'], 1, 'Height doubles both the area and the average pressure. The triangular distribution still acts two-thirds of the way down.'),
  ],
  equilibrium: [
    scored('draft', 'archimedes-and-draft', 'A level 4 m × 2 m rectangular box carries 4,800 kg in water at 1,000 kg/m³. What is the draft?',
      ['0.48 m', '0.60 m', '0.80 m'], 1, 'A mass of 4,800 kg requires 4.8 m³. Dividing by the 8 m² waterplane gives a draft of 0.60 m.'),
    scored('balance', 'submerged-equilibrium', 'A freely submerged rigid sensor has equal weight and buoyancy in uniform water. Which condition gives a restoring moment after a small tilt?',
      ['The gravity centre is below the buoyancy centre.', 'The gravity centre is above the buoyancy centre.', 'The gravity and buoyancy centres coincide.'], 0, 'With the gravity centre below the buoyancy centre, the two vertical forces create a couple that restores the upright pose.'),
  ],
  upright: [
    scored('initial-stiffness', 'waterplane-and-metacentre', 'A centred float has KB = 0.30 m, BM = 0.55 m and KG = 0.90 m. What is the upright result?',
      ['GM = +0.05 m, initially restoring.', 'GM = 0.00 m, with zero initial stiffness.', 'GM = −0.05 m, initially destabilising.'], 2, 'Subtract KG from KB + BM. The resulting negative height means the upright attitude is initially unstable.'),
    scored('tank', 'ballast-and-free-surface', 'At the same total mass and gravity centre, change a fixed load to a broad slack tank. Which upright quantity decreases in the model?',
      ['Required displaced volume', 'Effective metacentric height', 'Actual centre-of-gravity height'], 1, 'Shifting liquid reduces initial stiffness. The displacement is fixed by total mass, and the given upright gravity centre stays the same.'),
  ],
  finite: [
    scored('arm', 'righting-arms-and-moments', 'A centred 80 kN hull held at +25° has \\(x_B = 0.43\\,\\mathrm{m}\\) and \\(x_G = 0.28\\,\\mathrm{m}\\) in world coordinates. What is the signed righting moment?',
      ['+12.0 kN·m', '−12.0 kN·m', '+34.4 kN·m'], 0, 'Subtract horizontal gravity position from buoyancy position to get +0.15 m. Multiply by 80 kN to get +12.0 kN·m.'),
    scored('range', 'reading-stability-curves', 'An intact curve peaks at 28° and crosses zero at 63°. An unsealed hatch would admit water at 20°. Which finding limits the direct application of the intact curve to the actual case?',
      ['The initial slope of the intact curve', 'The 28° maximum intact righting arm', 'The 20° immersion of the unsealed hatch'], 2, 'Water entry changes the floating body and its loading before the intact curve reaches either the peak or the later zero.'),
  ],
  modelling: [
    scored('refinement', 'integrate-hull-stations', 'A team compares trapezoid and Simpson sums against an exact integral for a quadratic section-area law. What should it expect?',
      ['Both methods need many stations to match an exact value.', 'Simpson’s rule matches the exact value with evenly spaced pairs.', 'The trapezoid rule is exact whenever the areas are symmetric.'], 1, 'Simpson’s quadratic fit matches the area law exactly. The trapezoid approximation can still have error on a symmetric curve.'),
    scored('layer-order', 'stratified-water', 'A rigid vertical prism is fully in the lower layer. What changes as its top crosses the interface upwards into less dense water?',
      ['Buoyancy begins to decrease.', 'Buoyancy begins to increase.', 'Buoyancy changes only after the whole prism crosses.'], 0, 'Each slice that crosses replaces denser displaced water with less dense water. The total displaced mass begins to fall.'),
  ],
  decisions: [
    scored('flood-accounting', 'flooding-and-compartments', 'What must a lost-buoyancy calculation do with a submerged space open to the surrounding sea?',
      ['Add the seawater as a fixed ballast mass.', 'Subtract the water-accessible volume from the buoyant geometry.', 'Keep the intact geometry and increase the freeboard.'], 1, 'The water-accessible space no longer excludes ambient water. Treat its contribution consistently within the chosen accounting.'),
    scored('evidence', 'offshore-platform-tradeoffs', 'A floating wind platform’s initial static restoring slope meets a project screening target. What would support a separate claim about motion in waves?',
      ['A repeat of the same upright hydrostatic calculation', 'An estimate of static load using one deeper waterplane', 'A dynamic response model with wave-condition evidence'], 2, 'A static slope describes a particular hydrostatic response. Wave motion depends on forcings and dynamic properties that this result leaves outside the model.'),
  ],
};

export const capstone = {
  id: 'hydrostatic-review-capstone',
  title: 'Review a pontoon change and an instrument deployment',
  description: 'Compare model cases, check one result independently and identify validation evidence. The score covers the four closed questions. Review the written handoff using the criteria.',
  task: [
    'Prepare a one-page hydrostatic review for the freshwater research platform team. Use the 6 m × 3 m box at 1.20 m depth. Its fixed mass is 8,400 kg centred at 0.80 m above the keel. The 600 kg package is 1.55 m above the keel. Compare a centred package with the same package 1.50 m to the right. Assume fixed loads and water density 1,000 kg/m³.',
    '1. Reproduce the upright draft, transverse metacentric height and shifted list estimate. For each load case report its righting arm and moment at a held +30°. Write your right-down sign convention, the volume residual and whether the low deck edge is wet.',
    '2. Verify one baseline model output from closed-form geometry at 0°, 15° or 90°. Compare the 1.20 m and 0.75 m hull depths at 40° while holding mass and centre locations fixed. Identify where calculations depend on watertightness.',
    '3. Review deployment of the rigid 1 m instrument with 0.10 m² area and mass 101.25 kg. Find its net upward force when fully in either layer and when centred at the interface. Use 1,000 and 1,025 kg/m³. Say which way a small vertical move from the interface changes the force.',
    '4. Name an independent platform observation and an instrument observation that would test specific predictions. Record the operating conditions, an uncertainty or tolerance you would need, and the cases a qualified reviewer must still examine.',
  ].join('\n\n'),
  criteria: [
    'The loading ledger names all masses, positions, units, datum and water density, with a clear held-angle sign convention.',
    'Draft, metacentric height, list, righting arm and moment use the correct conditions and agree with the model to the displayed precision.',
    'The analytical witness is independent of the numerical algorithm, with a numeric comparison and a volume residual.',
    'The deck-contact and opening limits are identified separately from sign changes of the sealed righting curve.',
    'Both layer limits and interface buoyancy follow from the displaced mass, and the next tests match the stated model outputs and conditions.',
  ],
  questions: [
    scored('offset-load', 'weight-ledger-and-moments', 'What is the pontoon’s new lateral centre-of-gravity offset when the 600 kg load moves 1.50 m right?',
      ['0.01 m right', '0.10 m right', '0.90 m right'], 1, 'The load contributes 900 kg·m about the centreline. Divide by the unchanged total mass of 9,000 kg.'),
    scored('heel-screen', 'reading-stability-curves', 'Under the centred load, the shallow and deep boxes share GM = 0.90 m. At held +40°, which statement follows from the two numerical curves?',
      ['Both arms match because the upright GM matches.', 'The shallow model has the larger righting arm.', 'The deep model has the larger righting arm.'], 2, 'At 40° the 1.20 m model gives about 0.384 m, while the 0.75 m model gives about 0.047 m. The two intact curves diverge as their wet geometries change.'),
    scored('depth-balance', 'stratified-water', 'The 101.25 kg instrument is centred at the 1,000/1,025 kg/m³ interface. What is the displaced mass in the model?',
      ['101.25 kg', '100.00 kg', '102.50 kg'], 0, 'Each layer supplies 0.050 m³ of displaced water. The upper contributes 50.00 kg and the lower 51.25 kg.'),
    scored('witness', 'verify-and-validate', 'Which comparison independently verifies the model’s computed arm at 90°?',
      ['Compare two runs using the same clipping routine.', 'Check the horizontal lever arm from the exact side strip.', 'Change the heel angle until the volume residual vanishes.'], 1, 'At 90° the wet section is a rectangle. Its horizontal centroid and the rotated gravity point give a direct geometry comparison.'),
  ],
};
