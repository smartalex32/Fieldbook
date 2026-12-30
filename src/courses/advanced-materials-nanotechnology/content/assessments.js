import { item } from './lesson.js';

function review(id, title, questions) {
  return { id, title, questions: questions.map(item) };
}

export const assessments = {
  'atomic-structure': review('atomic-structure-review', 'Check bonds, defects and surface scale', [
    ['packing', 'bonds-and-repeat-cells', 'What is the contribution of the eight corner sites to a conventional cubic cell?', ['1 atom', '4 atoms', '8 atoms'], 0, 'Each site is shared by eight cells, giving 8 × ⅛ = 1.'],
    ['pore', 'grains-defects-and-interfaces', 'Two coatings have equal pore volume. Which pore arrangement is more likely to admit water through the film?', ['Pores isolated at several depths in the film', 'Pores that form a path through the film', 'Pores connected along the surface only'], 1, 'A connected network gives the water a path across the coating.'],
    ['surface', 'surface-area-at-small-scales', 'At fixed total volume, a large cube is divided into 27 equal separated cubes. By what factor does its total exposed area increase?', ['Nine', 'Twenty-seven', 'Three'], 2, 'Each original edge is split in thirds. Each piece has one ninth of the area, giving 27 ÷ 9 = 3.'],
  ]),
  'nanoscale-physics': review('nanoscale-review', 'Check confinement and transport', [
    ['waves', 'waves-and-energy-levels', 'Which feature is shared by the fixed string and the ideal infinite well?', ['All wave patterns have the same energy', 'The wave has a node at each boundary', 'Their waves represent the same physical quantity'], 1, 'Both impose a zero value at the edges.'],
    ['width', 'quantum-confinement', 'At constant mass, what happens to the level 1 to level 2 energy separation when an infinite well is made three times as wide?', ['It becomes one third', 'It becomes three times larger', 'It becomes one ninth'], 2, 'Both energies and their difference scale inversely with the square of the width.'],
    ['series', 'heat-and-charge-paths', 'A strip has 400 K/W resistance and its two contacts have 80 and 20 K/W in series. What is the total?', ['500 K/W', '450 K/W', '400 K/W'], 0, 'Add the three series contributions, 400 + 80 + 20 = 500 K/W.'],
  ]),
  'carbon-materials': review('carbon-materials-review', 'Check carbon and layered material evidence', [
    ['scope', 'graphene-mechanics-evidence', 'What does the 42 ± 4 N/m monolayer result describe?', ['The tensile limit for a commercial composite part', 'The inferred breaking strength per width of the sheet', 'The force on each edge of any one-metre-wide laminate'], 1, 'The number refers to an in-plane quantity inferred with the specimen geometry and indentation model.'],
    ['layers', 'layered-semiconductors', 'Which comparison would directly test whether layer count shifts an optical feature?', ['Vary layer count and compare spectra at fixed support and temperature', 'Compare spectra at fixed layer count while varying support and temperature', 'Compare one thicker sample on a cold support with one thinner sample on a warm support'], 0, 'Holding support and temperature fixed isolates the layer change.'],
    ['film', 'from-flakes-to-film', 'A uniform film is 25 Ω per square. With negligible contacts, its trace is 40 mm long and 10 mm wide. What resistance follows?', ['10 Ω', '25 Ω', '100 Ω'], 2, 'The trace contains four squares in series, giving 4 × 25 Ω.'],
    ['flake-junctions', 'carbon-forms-and-oxide', 'After partial reduction, individual graphene oxide flakes conduct better but the dried film still has high resistance. Which comparison would check the film-scale cause?', ['Compare oxygen content between two batches before either is cast', 'Compare equal-thickness films with measured differences in flake overlap', 'Compare the resistance of one isolated flake before and after reduction'], 1, 'A film needs connected paths across flake junctions. Holding thickness fixed helps separate the influence of overlap from the amount of material.'],
  ]),
  'lightweight-structures': review('lightweight-structures-review', 'Check composite, aerogel and alloy choices', [
    ['load', 'composite-load-sharing', 'Which model follows from two elastic phases filling a common section, with each phase held between the same rigid end plates?', ['Equal strain', 'Equal stress', 'Equal phase modulus'], 0, 'Both phases span the same distance and experience the same displacement.'],
    ['heat', 'porous-aerogels', 'A dry insert conducts 0.01 W/K and a metal frame provides 0.04 W/K in parallel. Across 10 K, what heat goes through the frame alone?', ['0.10 W', '0.40 W', '0.50 W'], 1, 'Multiply the frame conductance by 10 K. The insert carries an additional 0.10 W.'],
    ['phases', 'multi-element-alloys', 'Which observation would justify recording heat treatment for a multi-element alloy?', ['All coupons show the same phases after different cooling schedules', 'Different compositions give different phases after the same heat treatment', 'Changing heat treatment changes phases at fixed composition'], 2, 'Thermal history can alter phase distribution and performance without changing nominal composition.'],
  ]),
  'functional-systems': review('functional-systems-review', 'Check wave, response and coating choices', [
    ['filter', 'photonic-and-metamaterials', 'A filter meets the target at normal incidence but the instrument tilts 30°. What evidence is directly relevant?', ['Transmission across the target bands at normal incidence', 'Transmission across the target bands at 30°', 'Transmission at 30° at a single wavelength outside the target bands'], 1, 'The propagation and interference conditions change with angle.'],
    ['healing', 'materials-that-respond', 'A hairline crack disappears after healing. What shows whether the required crack resistance recovered?', ['Matched fracture tests on healed and undamaged samples', 'Microscopy of the same crack before damage and after healing', 'A stiffness test on the healed material along an uncracked edge'], 0, 'Quantitative recovery is tied to the specified mechanical property.'],
    ['adhesion', 'functional-coatings', 'Which coating test addresses an edge that peels during wet cleaning?', ['Transmission at the centre after representative cleaning', 'Adhesion at a coated edge tested before it has been cleaned', 'Adhesion and performance at edges after wet cleaning'], 2, 'Geometry, wetting and abrasion need to be represented together.'],
  ]),
  manufacturing: review('manufacturing-review', 'Check process and structure links', [
    ['temperature', 'growth-patterning-and-films', 'A support tolerates 110 °C. The proposed direct growth occurs at 150 °C. What process deserves a first trial if the film must be kept?', ['Direct growth at 150 °C on the final support', 'Separate growth and a transfer below 110 °C', 'Adding a thickness measurement after direct growth'], 1, 'Separate growth can keep the final support below its limit. Transfer uniformity still needs checking.'],
    ['build', 'printing-and-part-quality', 'Which evidence most directly compares build direction effects on an elastic property?', ['Matched coupons printed in different orientations and tested alike', 'Coupons printed in different orientations and given different heat treatments', 'Coupons printed in one orientation with different porosity and surface finish'], 0, 'Controlling the other factors permits the direction comparison.'],
    ['dispersion', 'dispersion-and-adhesion', 'One conductive clump lies near one contact, with no connected route to the other. What is missing?', ['A harder particle inside the clump', 'A thicker metal contact at the first electrode alone', 'A spanning conductive network between the contacts'], 2, 'Local connections within the clump cannot carry the current across the gap.'],
  ]),
  service: review('service-review', 'Check energy, ageing and lifecycle evidence', [
    ['basis', 'nanostructured-energy-storage', 'A 2 g coating stores 500 mAh. The whole electrode mass is 2.5 g. What is the charge capacity per gram of electrode?', ['200 mAh/g', '250 mAh/g', '1,250 mAh/g'], 0, 'Use the entire electrode mass, giving 500 ÷ 2.5 = 200 mAh/g.'],
    ['control', 'degradation-in-use', 'Which control helps isolate a humidity effect during repeated thermal cycles?', ['A matched specimen kept at the same humidity without cycling', 'A matched specimen run through the same cycles in dry air', 'A different coating run through the same cycles in dry air'], 1, 'Matching the thermal cycle limits another possible cause of the change.'],
    ['replacement', 'life-cycle-and-release', 'Each insert uses 15 MJ to make and lasts three years. A repairable insert lasts six years with 24 MJ of manufacturing and 4 MJ of repair. Which uses less energy for the listed stages over six years?', ['The three-year insert at 15 MJ', 'Both at 30 MJ', 'The repairable insert at 28 MJ'], 2, 'Two short-lived inserts use 30 MJ over six years. The repairable design uses 24 + 4 = 28 MJ.'],
  ]),
  selection: review('selection-review', 'Check evidence and selection decisions', [
    ['repeat', 'evidence-across-production-lots', 'Which evidence helps assess measurement repeatability on a fixed coupon?', ['Repeated measurements on the coupon in one setup', 'One measurement each on separate coupons from the same lot', 'One measurement by each of several labs using different setups'], 0, 'Repetition with the specimen fixed helps isolate variability from the measurement process.'],
    ['gates', 'screen-material-options', 'A candidate is lighter than all others and fails a hard wet-retention gate. How should it enter the mass ranking?', ['Rank it first and treat the wet result as a tie-breaker', 'Leave it outside the eligible set', 'Average its ranks on mass and wet retention before applying the gate'], 1, 'The hard gate defines which candidates can be ranked as eligible.'],
    ['fallback', 'defend-the-material-package', 'Which review note makes the laminate trial reversible?', ['Keep the laminate if a dry coupon meets the assembly stiffness gate', 'Switch to the metal route only if the laminate costs more than expected', 'Switch to metal if the wet assembly misses its stiffness gate'], 2, 'The note names the triggering measurement and the chosen fallback.'],
  ]),
};

export const capstone = {
  id: 'coastal-instrument-materials-review',
  title: 'Material review for the coastal instrument',
  description: 'Make a trial-build decision for an enclosure, window and energy module. The score covers the four closed questions. Use the criteria to review your decision brief.',
  task: `
The same instrument head will fly on a civilian research aircraft and then spend a season on a coastal mast. Work with the synthetic screening evidence below. It concerns the proposed designs and conditions only.

| Part | Trial evidence | Gate |
| --- | --- | --- |
| Enclosure | Laminate 1.00 kg, 40 GPa conservative dry input, 88% wet retention. Metal 1.10 kg, 60 GPa, 95%. Filled polymer 0.82 kg, 24 GPa, 90%. | At most 1.15 kg, at least 35 GPa dry and 85% wet retention. Select the lightest passing trial route. In the assembly trial push the window sideways with a force of 10 N, parallel to the glass. Allow at most 0.2 mm of movement. |
| Window | Existing coated window retains 88% transmission and drifts 8% electrically. Prototype layered film retains 91% transmission and drifts 24%. Figures come from the same assembled-window conditioning at the detector wavelength. | At least 85% transmission and at most 20% electrical drift after conditioning. |
| Energy | Existing cell delivers 1.92 Wh after cycling at station temperature and the specified discharge. New silicon variant reports a promising laboratory half-cell result per gram of active material. | At least 1.80 Wh under the finished-cell test. |

Write a one-page decision brief. Identify which routes to carry into the trial, which number supports each choice and what evidence you would need for production. Repeat the enclosure screen at a 90% wet gate, and state the effect on the chosen trial route. Include a condition that would overturn each choice and one service or end-of-life trade-off per part.
  `.trim(),
  criteria: [
    'Name the selected enclosure, window and cell and apply all stated gates with the correct direction and units.',
    'Show the changed enclosure decision at 90% wet retention and explain the trade between mass and wet margin.',
    'Label models, specimen measurements and manufactured part evidence. Keep active material capacity separate from cell energy.',
    'Propose a representative next test, a measurable failure trigger and a feasible fallback for each part.',
    'Identify a service or end-of-life trade for each part, with replacement, release or recovery included where relevant.',
  ],
  questions: [
    ['enclosure', 'screen-material-options', 'At the original synthetic gates, which enclosure is the lightest eligible trial route?', ['Aligned laminate', 'Metal enclosure', 'Filled polymer'], 0, 'Laminate and metal pass all gates. Laminate is lighter. Filled polymer fails stiffness.'],
    ['window', 'functional-coatings', 'Which window meets both stated gates after conditioning?', ['Prototype layered film only', 'Existing coated window only', 'Both'], 1, 'The prototype meets transmission but exceeds the 20% drift maximum. The existing window meets both.'],
    ['energy', 'nanostructured-energy-storage', 'Which evidence establishes a pass on the stated energy gate?', ['The half-cell capacity measured per gram of active material', 'The finished-cell result before the specified cycling', 'The existing cell’s 1.92 Wh after the specified test'], 2, 'Only the finished-cell observation covers the required denominator and conditions.'],
    ['wet-gate', 'defend-the-material-package', 'What changes if the wet gate rises to 90% with all other enclosure limits fixed?', ['Metal becomes the only eligible route', 'The laminate stays eligible because it is lighter', 'The filled polymer becomes eligible because it reaches 90%'], 0, 'Metal still passes. Laminate fails the higher wet gate and polymer still fails the stiffness gate.'],
  ].map(item),
};
