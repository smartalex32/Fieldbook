import { hoist, results } from './case.js';

function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

function lessonCheck(lessonId, prompt, choices, correct, explanation) {
  return {
    id: lessonId + '-knowledge-check',
    title: 'Check your understanding',
    questions: [item('reasoning', lessonId, prompt, choices, correct, explanation)],
  };
}

export const lessonChecks = {
  'equilibrium-and-free-bodies': lessonCheck('equilibrium-and-free-bodies',
    'A 4 m beam sits on a pin at A and a roller at B. A 12 kN load acts 1 m from A. What vertical force does the roller at B supply?',
    ['3 kN', '9 kN', '12 kN'], 0,
    'Moments about A give \\(R_B\\)(4 m) = (12 kN)(1 m), so \\(R_B\\) = 3 kN. The 9 kN value is the pin reaction.'),
  'hookes-law-and-elastic-constants': lessonCheck('hookes-law-and-elastic-constants',
    'Two bars of the same size carry the same tensile force. One is steel (200 GPa) and one is aluminium (69 GPa). Which statement is correct?',
    ['Both stretch equally because the stress is the same', 'The aluminium bar stretches about 2.9 times as much', 'The steel bar stretches about 2.9 times as much'], 1,
    'Stress is equal, but strain is stress divided by E. The smaller modulus gives the larger strain, by the ratio 200/69.'),
  'tensile-test-and-stress-strain-curve': lessonCheck('tensile-test-and-stress-strain-curve',
    'A specimen of original area 50 mm² peaks at 22.5 kN and stretches from a 50 mm gauge length to 62 mm at fracture. What are its tensile strength and elongation?',
    ['450 MPa and 12%', '450 MPa and 24%', '225 MPa and 24%'], 1,
    'Tensile strength is 22 500 N / 50 mm² = 450 MPa. Elongation is 12 mm / 50 mm = 24%.'),
  'torsion-of-circular-shafts': lessonCheck('torsion-of-circular-shafts',
    'A solid circular shaft carries a fixed torque. Its diameter is increased by 50%. What happens to the maximum shear stress?',
    ['It falls to about 67% of the original', 'It falls to about 44% of the original', 'It falls to about 30% of the original'], 2,
    'τ = 16T/(πd³) for a solid shaft, so stress scales as 1/d³. The factor is 1/1.5³ = 0.30.'),
  'bending-stress-and-section-shape': lessonCheck('bending-stress-and-section-shape',
    'A 50 mm × 100 mm rectangular beam is turned so that the 100 mm side is horizontal. The moment is unchanged. What happens to the peak bending stress?',
    ['It halves', 'It stays the same because the area is unchanged', 'It doubles'], 2,
    'The section modulus is bh²/6. Turning the beam changes depth from 100 mm to 50 mm, so S falls by 2 and the stress doubles.'),
  'beam-deflection': lessonCheck('beam-deflection',
    'A steel beam is replaced by an aluminium beam of the same section under the same load. What changes?',
    ['Bending stress and deflection both rise by a factor of 2.9', 'Bending stress holds steady and deflection rises by a factor of 2.9', 'Deflection holds steady and bending stress rises by a factor of 2.9'], 1,
    'Stress depends on moment and section. Deflection scales with 1/E, and the modulus ratio is about 200/69.'),
  'column-buckling': lessonCheck('column-buckling',
    'A pinned column has an Euler load of 100 kN. With one end fixed and the other free (K = 2), what is the Euler load?',
    ['200 kN', '25 kN', '50 kN'], 1,
    '\\(P_{cr}\\) scales as 1/K². The effective length doubles, so the load falls to one quarter.'),
  'stress-concentration-and-fracture': lessonCheck('stress-concentration-and-fracture',
    'Which change raises the critical crack length for a given applied stress?',
    ['A higher applied stress', 'A higher elastic modulus', 'A higher fracture toughness'], 2,
    '\\(a_c\\) = (1/π)(\\(K_{Ic}\\)/(Yσ))². It rises with \\(K_{Ic}\\) and falls with the square of stress. Modulus does not appear.'),
  'fatigue-life-and-sn-curves': lessonCheck('fatigue-life-and-sn-curves',
    'A notch with fatigue factor 2 sits where the nominal stress amplitude is 100 MPa. What adjusted amplitude does the fatigue check use?',
    ['100 MPa', '200 MPa', '50 MPa'], 1,
    'The fatigue notch factor gives an adjusted amplitude of 2 × 100 = 200 MPa. Use a separate local stress or strain check for yielding.'),
  'thermal-expansion-and-stress': lessonCheck('thermal-expansion-and-stress',
    'A steel bar (E = 200 GPa, α = 12 × 10⁻⁶ /K) is fully restrained and heated by 50 K. What stress results?',
    ['120 MPa tension', '120 MPa compression', '12 MPa compression'], 1,
    'σ = −EαΔT = −(200 000 MPa)(12 × 10⁻⁶)(50) = −120 MPa. Heating a restrained bar puts it in compression.'),
  'phase-diagrams-and-microstructure': lessonCheck('phase-diagrams-and-microstructure',
    'A 30 wt% Sn lead–tin alloy is just above 183 °C, with alpha at 18.3 wt% Sn and liquid at 61.9 wt% Sn. What fraction is alpha?',
    ['About 27%', 'About 73%', 'About 52%'], 1,
    '\\(W_{\\alpha}\\) = (61.9 − 30)/(61.9 − 18.3) = 0.73. The 27% value is the liquid fraction.'),
  'material-selection-indices': lessonCheck('material-selection-indices',
    'Which index ranks materials for the lightest tie of fixed length and stiffness?',
    ['Yield strength to the two-thirds power divided by density', 'Square root of modulus divided by density', 'Modulus divided by density'], 2,
    'Tie mass is area × length × density and stiffness fixes the area as stiffness × length / E, so mass scales as ρ/E.'),
  'finite-element-fundamentals': lessonCheck('finite-element-fundamentals',
    'In the second-order convergence range, 8 elements give 0.07% tip displacement error. What error should 16 elements give?',
    ['About 0.035%', 'About 0.018%', 'About 0.004%'], 1,
    'Halving the element size cuts the error about four times, so 0.07%/4 ≈ 0.018%.'),
};

export const checks = {
  statics: {
    id: 'statics-check',
    title: 'Check equilibrium, loads and trusses',
    questions: [
      item('wall-moment', 'equilibrium-and-free-bodies', 'A cantilever 1.5 m long carries a 4 kN downward load at its free end. What moment must the wall supply?',
        ['6 kN·m', '4 kN·m', '2.7 kN·m'], 0,
        'The moment is force times arm: 4 kN × 1.5 m = 6 kN·m. The 2.7 value comes from dividing, not multiplying.'),
      item('factored-load', 'structural-loads-and-safety', 'A beam has D = 4 kN/m and L = 5 kN/m. Using the illustrative combination 1.2D + 1.6L, what is the factored load?',
        ['9.0 kN/m', '12.8 kN/m', '10.5 kN/m'], 1,
        '1.2(4) + 1.6(5) = 4.8 + 8.0 = 12.8 kN/m. The 9.0 value is the unfactored sum.'),
      item('truss-members', 'trusses-and-internal-forces', 'A triangular truss carries a central load at its apex, with pin and roller supports at the base ends. Which pattern of member forces results?',
        ['Sloping members in tension and the base in compression', 'All members in tension', 'Sloping members in compression and the base in tension'], 2,
        'The apex load pushes the sloping members into compression, and the base member holds the supports from spreading apart, so it is in tension.'),
    ],
  },
  dynamics: {
    id: 'dynamics-check',
    title: 'Check inertial and impact loading',
    questions: [
      item('hoist-tension', 'inertial-and-rotating-loads', 'An 800 kg load is lifted with an upward acceleration of 0.5 m/s² (g = 9.81 m/s²). What is the cable tension?',
        ['7848 N', '8248 N', '8648 N'], 1,
        'T = m(g + a) = 800(9.81 + 0.5) = 8248 N. The 7848 N value is the static weight.'),
      item('sudden-load', 'impact-and-vibration', 'A 5 kN weight is suddenly applied, with no initial speed, to a linear elastic structure. What is the largest force the structure briefly feels?',
        ['5 kN', '10 kN', '2.5 kN'], 1,
        'A suddenly applied load gives twice the static deflection and so about twice the static force in a linear model.'),
    ],
  },
  'stress-and-strain': {
    id: 'stress-and-strain-check',
    title: 'Check stress, strain and the tensile curve',
    questions: [
      item('rod-stress', 'normal-stress-and-strain', 'A 12 mm diameter rod carries 20 kN in tension. What is the average stress?',
        ['177 MPa', '44 MPa', '354 MPa'], 0,
        'A = π(6 mm)² = 113.1 mm², so σ = 20 000 / 113.1 = 177 MPa. The 44 MPa value uses the diameter as a radius.'),
      item('elastic-recovery', 'yield-hardening-and-necking', 'A steel (E = 200 GPa) is loaded to 383 MPa beyond yield and released. What elastic strain returns?',
        ['0.0192', '0.00192', '0.000192'], 1,
        'The recovery strain is σ/E = 383 / 200 000 = 0.00192. The unloading path is parallel to the original elastic line.'),
      item('cold-work', 'yield-hardening-and-necking', 'A cold-drawn wire is stronger than the same alloy before drawing. What does it give up?',
        ['Some of its elongation to fracture', 'Some of its modulus in tension', 'Some of its mass per unit volume'], 0,
        'Strain hardening raises strength by multiplying dislocations, and uses some ductility. The modulus and density hardly change.'),
    ],
  },
  'shear-torsion-combined': {
    id: 'shear-torsion-combined-check',
    title: 'Check shear, torsion and combined stress',
    questions: [
      item('bolt-shear', 'shear-stress-and-connections', 'A 16 mm bolt in double shear carries 60 kN. What is the average shear stress?',
        ['298 MPa', '149 MPa', '75 MPa'], 1,
        'Each plane has A = π(8 mm)² = 201 mm², and two planes give 402 mm². τ = 60 000 / 402 = 149 MPa.'),
      item('von-mises', 'combined-stress-and-yield-criteria', 'A plane-stress point has principal stresses of 80 MPa and −20 MPa. What is the von Mises stress?',
        ['60 MPa', '100 MPa', '91.7 MPa'], 2,
        'σvm = √(σ1² − σ1σ2 + σ2²) = √(6400 + 1600 + 400) = 91.7 MPa. The 100 MPa value is the Tresca difference.'),
    ],
  },
  'beams-and-columns': {
    id: 'beams-and-columns-check',
    title: 'Check beam moments and buckling',
    questions: [
      item('peak-moment', 'shear-and-moment-diagrams', 'A simply supported 6 m beam carries 3 kN/m over its whole span. What is the maximum bending moment?',
        ['13.5 kN·m', '27 kN·m', '4.5 kN·m'], 0,
        'M = wL²/8 = 3(36)/8 = 13.5 kN·m at mid-span, where the shear is zero.'),
      item('buckling-lever', 'column-buckling', 'Which change most raises the Euler load of a slender steel strut?',
        ['Choosing a steel with a higher yield strength', 'Halving the effective length', 'Painting the strut'], 1,
        '\\(P_{cr}\\) scales as 1/(KL)², so halving the effective length quadruples it. Yield strength does not appear in Euler\'s formula.'),
    ],
  },
  'fracture-fatigue-creep': {
    id: 'fracture-fatigue-creep-check',
    title: 'Check fracture, fatigue and creep reasoning',
    questions: [
      item('critical-crack', 'stress-concentration-and-fracture', 'A plate has a 1 mm edge crack, toughness 30 MPa√m and geometry factor Y = 1.12. It cycles from 0 to 150 MPa. Which combination gives the critical crack length and a method for estimating cycles to grow to that length?',
        ['32 mm and a crack growth integration', '10.2 mm and a stress–life calculation', '10.2 mm and a crack growth integration'], 2,
        'Use the cyclic peak in the fracture calculation. \\(a_c\\) = (1/π)(30/(1.12 × 150))² = 0.0102 m. The 32 mm value omits division by π. Use a crack growth law to integrate from the known 1 mm crack. An S–N curve estimates total life in a specimen that starts without a known crack.'),
      item('creep-case', 'creep-and-relaxation', 'Which part is most likely to creep noticeably at 20 °C under a steady load?',
        ['A lead pipe', 'A steel beam', 'A titanium bolt'], 0,
        'Creep matters above about 0.4 of the melting temperature in kelvin. Lead melts near 600 K, so 20 °C is already above that threshold.'),
    ],
  },
  'atoms-to-microstructure': {
    id: 'atoms-to-microstructure-check',
    title: 'Check structure and phases',
    questions: [
      item('proeutectoid', 'phase-diagrams-and-microstructure', 'A 0.40 wt% C steel is slowly cooled to just below 727 °C. About what fraction is proeutectoid ferrite?',
        ['34%', '51%', '49%'], 2,
        'Ferrite = (0.76 − 0.40)/(0.76 − 0.022) = 0.49. The 51% value is the austenite that becomes pearlite.'),
      item('grain-size', 'defects-slip-and-strengthening', 'In the Hall–Petch relation, what does reducing the grain size do to yield strength?',
        ['It raises it', 'It lowers it', 'It leaves it unchanged'], 0,
        'Smaller grains add boundaries that block dislocations. The yield strength rises with 1/√d.'),
    ],
  },
  'material-classes': {
    id: 'material-classes-check',
    title: 'Check classes and composites',
    questions: [
      item('composite-modulus', 'composites', 'Aligned carbon fibres (230 GPa) fill 50% of an epoxy (3.5 GPa). What is the modulus along the fibres?',
        ['116.8 GPa', '6.9 GPa', '233.5 GPa'], 0,
        'E = 0.5(230) + 0.5(3.5) = 116.75 GPa. The 6.9 GPa value uses the series form that applies across the fibres.'),
      item('ceramic-scatter', 'ceramics-and-glasses', 'Why does the strength of identical ceramic parts scatter?',
        ['The largest flaw in each part differs', 'Ceramics yield at different stresses', 'The elastic modulus varies widely'], 0,
        'Ceramics fracture from the largest flaw, which varies from part to part. They do not yield plastically.'),
    ],
  },
  'selection-and-service': {
    id: 'selection-and-service-check',
    title: 'Check expansion, galvanic effects and selection',
    questions: [
      item('free-expansion', 'thermal-expansion-and-stress', 'A free aluminium tie 2 m long (α = 24 × 10⁻⁶ /K) warms by 50 K. A hard clearance limit allows 2.0 mm of expansion. What is the expansion and how should the tie be treated in a minimum-mass selection?',
        ['1.2 mm, so keep the material in the stiffness ranking', '2.4 mm, so keep the material if it has the best index', '2.4 mm, so remove the material before ranking'], 2,
        'ΔL = αLΔT = 24 × 10⁻⁶ × 2 × 50 = 2.4 × 10⁻³ m = 2.4 mm. Apply the hard clearance constraint first, then use E/ρ to rank eligible materials for the stiffness-limited tie.'),
      item('galvanic-pair', 'corrosion-and-degradation', 'Which pairing is most at risk of rapid galvanic attack in a wet environment?',
        ['A small aluminium rivet in a large steel plate', 'A large aluminium plate with a small steel rivet', 'Two identical steel plates'], 0,
        'Aluminium is the anode against steel, and a small anode against a large cathode concentrates the attack on the rivet.'),
    ],
  },
  'analysis-and-validation': {
    id: 'analysis-and-validation-check',
    title: 'Check mesh and model credibility',
    questions: [
      item('observed-order', 'verification-and-validation-of-structures', 'Three halved meshes give 10.0, 10.8 and 11.0. What is the observed order of convergence?',
        ['1', '4', '2'], 2,
        'p = ln[(10.8 − 10.0)/(11.0 − 10.8)]/ln 2 = ln 4/ln 2 = 2.'),
      item('test-gap', 'verification-and-validation-of-structures', 'A converged model differs from a load test by 30%. What is the best next step?',
        ['Refine the mesh further and repeat the convergence study', 'Accept the mesh-converged result as a validated response', 'Check the support conditions, inputs and test uncertainty'], 2,
        'Convergence supports numerical verification. Investigate supports, model inputs and measurement uncertainty to assess agreement with the test.'),
    ],
  },
};

export const capstone = {
  id: 'hoist-beam-screening-project',
  title: 'Workshop hoist beam design review',
  description: 'Screen three beam options with stress, stiffness, mass and fatigue limits and identify which one passes the synthetic screen.',
  task: `Use the case in [Review a workshop hoist beam](#course/mechanical-engineering-materials-science/hoist-beam-design-review). Use the table under “The case” for the teaching inputs and stress–life points. Work by hand, in a spreadsheet or a notebook. Prepare a table and an evidence summary.

1. For each of the three options compute the design load (${Math.round(hoist.designLoad)} N), the beam weight per metre, the mid-span moment, the peak bending stress, the factor of safety on yield, the mid-span deflection as a span fraction, the beam mass and the fatigue outcome. Use span ${hoist.span} m, a factor of safety of at least ${hoist.minimumFactor}, a deflection of at most span/${hoist.deflectionDivisor}, a mass of at most ${hoist.massLimit} kg and ${hoist.requiredCycles.toLocaleString('en-GB')} lifts. Use a fatigue notch factor of ${hoist.notchFactor} on the stress amplitude at the illustrative mid-span detail with the Goodman correction.
2. Mark each screen pass or fail and give one sentence for each failed screen. Explain why a stronger aluminium alloy does not repair option B.
3. Identify the option that passes the synthetic screen and name four kinds of evidence the model leaves open.

For self-review: ${results.map(result => `option ${result.id} gives ${result.stress.toFixed(1)} MPa, ${result.deflection.toFixed(1)} mm and ${result.mass.toFixed(1)} kg`).join('; ')}. Option A fails mass, option B fails stiffness, and C passes all four screens. Option A is below the synthetic endurance limit, B reaches about ${(results[1].cycles / 1e7).toFixed(1)} × 10⁷ lifts in the model, and C is beyond the modelled upper range of 5 × 10⁸ cycles. All three pass the synthetic fatigue screen. These are screening results with illustrative limits and a simplified beam model.`,
  criteria: [
    'Show each equation, its inputs and its units, so another reader can reproduce every row of the table.',
    'Include the beam\'s own weight in the moment and deflection, and state the load case and hoist factor used.',
    'Apply all four screens to every option and identify the screen that decides each failed option.',
    'Explain that deflection depends on E and I, and that choosing a stronger alloy with the same modulus does not stiffen the beam.',
    'List at least four missing checks, such as local checks at wheels, lateral stability, weld or bolt design, a corrosion plan and a load test.',
  ],
  questions: [
    item('passing-option', 'hoist-beam-design-review', 'Which option passes all four screens at the stated limits?',
      ['Option A', 'Option B', 'Option C'], 2,
      'A is 44.7 kg against a 35 kg limit. B deflects 17.7 mm against 8.3 mm. C passes stress, stiffness, mass and fatigue.'),
    item('stiffness-reason', 'beam-deflection', 'Why does option B deflect so much more than option A when its stress is about the same?',
      ['The aluminium has lower modulus with the same section', 'The aluminium has lower yield strength at the same stress', 'The aluminium sees a larger hoist factor for the same lift'], 0,
      'Deflection scales as 1/(EI). The section is the same and E is about 0.35 times that of steel, so the deflection is nearly three times larger.'),
    item('fatigue-result', 'fatigue-life-and-sn-curves', 'What does the fatigue screen show for these options?',
      ['Options A and B pass, while C fails in fatigue', 'Options A, B and C all pass the fatigue screen', 'Option A passes, while B and C fail in fatigue'], 1,
      'A is below the synthetic steel knee. B has a finite estimate of about 3.7 × 10⁷ lifts. C is beyond the 5 × 10⁸-cycle aluminium fit. Each result clears the 2 × 10⁶-lift screening target.'),
    item('evidence', 'verification-and-validation-of-structures', 'What does a pass in this screen establish?',
      ['Local connection loads are verified by the beam results', 'Option C can advance to local analysis and load testing', 'Service behaviour is validated by the four screen results'], 1,
      'The screen supports shortlisting option C. It still needs local and joint analysis, load tests and the other evidence listed in the project.'),
  ],
};
