import { item } from './lesson.js';
import { compositeRecords, compressionRecords, retentionGate } from './composite-case.js';

const review = (id, title, entries) => ({ id, title, questions: entries.map(item) });

export const assessments = {
  evidence: review('evidence-review', 'Review your measurement plan', [
    ['controls', 'specimens-and-controls', 'A film particle appears after mounting. Which control checks the mounting medium as a source?', ['The same film mounted at another angle.', 'A second image of the same mounted field.', 'Mounting medium prepared without the film.'], 2, 'A medium-only blank can reveal features from the mounting material.'],
    ['scatter', 'sampling-and-uncertainty', 'Which action checks lot variation separately from reading repeatability?', ['Sample several films per lot at matched locations.', 'Repeat readings of one field per lot at the same location.', 'Compare several instruments on the same reference film.'], 0, 'The sampling plan includes the units and locations covered by the claim.'],
    ['quantity', 'start-with-the-decision', 'An intermittent circuit fault might arise at a cracked connector. What pairing links structure to performance?', ['A registered joint image and continuity measured under motion.', 'A registered joint image and another image of the same crop.', 'Continuity under motion and resistance measured on an intact spare.'], 0, 'The image locates a feature and the electrical observation checks what changes in service.'],
  ]),
  images: review('image-review', 'Review image evidence', [
    ['fields', 'optical-microscopy', 'Two equal-area fields contain 6 and 16 annotated points out of 100 each. What is the combined area estimate?', ['22%', '11%', '16%'], 1, 'The numerator is 22 and the denominator is 200.'],
    ['detector', 'scanning-electron-microscopy', 'A patch in a polished joint changes brightness relative to its surroundings when tilted in a backscattered view. What should you check?', ['Whether the first brightness reading alone identifies composition.', 'Whether polishing eliminated all effects of the viewing angle.', 'Whether tilt changed the scattering geometry or crystal alignment.'], 2, 'Detector response can depend on both geometry and channeling in a crystal.'],
    ['film', 'transmission-and-force-microscopy', 'Which record helps test whether an apparent thin-film step came from its support?', ['Compare film profiles from the same support at two magnifications.', 'Compare matched profiles of the film and bare support.', 'Compare transmission images of films on two unmeasured supports.'], 1, 'A local paired view makes the substrate contribution testable.'],
  ]),
  patterns: review('pattern-review', 'Review phases and complementary spectra', [
    ['spacing', 'x-ray-diffraction', 'At fixed wavelength and order, which occurs as the plane spacing grows?', ['Scattering angle moves lower.', 'Scattering angle stays fixed.', 'Scattering angle moves higher.'], 0, 'The sine of the angle decreases as spacing increases in Bragg’s law.'],
    ['blank', 'raman-and-infrared', 'A supported-film band largely vanishes after subtraction of a matched blank. What follows?', ['The film has exactly zero absorbance at that coordinate.', 'The film must have the same structure as the support.', 'The support may account for much of the band.'], 2, 'The matched blank shows background contribution without uniquely describing the film.'],
    ['elements', 'elemental-x-ray-spectroscopy', 'How can you distinguish a crystalline compound from two adjacent elements in one sampled volume?', ['Compare peaks from two elements to estimate one phase fraction.', 'Repeat the elemental map with a longer counting time at the same spot.', 'Measure diffraction from a registered, isolated region.'], 2, 'Local structure adds evidence beyond elemental co-occurrence.'],
  ]),
  heating: review('thermal-review', 'Review heat and mass evidence', [
    ['area', 'differential-scanning-calorimetry', 'An extra 5.0 mW is absorbed for 20 s in a 10 mg specimen. What is the specific energy?', ['+10 J/g', '+20 J/g', '−10 J/g'], 0, '0.100 J divided by 0.010 g gives 10 J/g of absorption.'],
    ['loss', 'thermogravimetric-analysis', 'A specimen changes from 16 mg to 12 mg. What is the initial-mass loss?', ['4%', '25%', '33%'], 1, 'Four milligrams divided by 16 mg gives 0.25.'],
    ['joint', 'what-heating-reveals', 'A heat-flow feature has no resolved mass change. Which interpretation is reasonable?', ['A transition could exchange heat without measurable mass loss.', 'Evaporation could explain the full signal with no evidence from mass.', 'A flat mass trace rules out a change in the specimen during heating.'], 0, 'Some transitions exchange energy while the sample retains mass.'],
  ]),
  mechanical: review('mechanical-review', 'Review mechanical evidence', [
    ['ratio', 'tensile-stress-strain', 'Two traces have equal force at one extension. Specimen B has twice the original area and the same gauge length. How do their engineering stresses compare?', ['B is twice A.', 'B is half A.', 'B equals A.'], 1, 'Stress at equal force is inversely proportional to the original area.'],
    ['match', 'compression-hardness-and-impact', 'Which test addresses a notched bracket’s abrupt loading response at low temperature?', ['A low-temperature hardness test on the same bracket alloy.', 'A warm compression hold on two matching notched coupons.', 'A low-temperature impact test on matching notched coupons.'], 2, 'The impact test matches the selected geometry, loading rate and temperature.'],
    ['tip', 'fracture-toughness', 'Two wide plates have equal small edge cracks. Remote stress is doubled in one. What happens to the crack driving value?', ['It doubles.', 'It rises by √2.', 'It quadruples.'], 0, 'The approximation is linear in remote stress at a fixed crack length.'],
    ['runout', 'fatigue-testing', 'Two of three fatigue specimens survive to the stop point. Which comparison retains the evidence?', ['Keep stopping counts and label them as runouts.', 'Use the two stopping counts as exact failure lives.', 'Drop both surviving specimens from the comparison.'], 0, 'Their survival duration contains information even though the actual failure count is unknown.'],
    ['hold', 'creep-testing', 'During a controlled load hold, strain rises from 0.001 to 0.002 over 50 h. What is the average rate?', ['0.00020 h⁻¹', '0.00002 h⁻¹', '0.00040 h⁻¹'], 1, 'Divide the increase of 0.001 by 50 h.'],
  ]),
  inspection: review('inspection-review', 'Review coverage and indications', [
    ['echo', 'ultrasonic-inspection', 'The distinct return is 8 µs at 3 mm/µs in a 20 mm section. What is the inferred depth?', ['24 mm', '8 mm', '12 mm'], 2, 'The return includes both legs, so 3 × 8 ÷ 2 = 12 mm.'],
    ['view', 'radiographic-inspection', 'A detector shows a low attenuation patch near a wall taper. What adds the most information?', ['A finer detector at the same angle and with the same wall path.', 'A repeat at the same angle using a higher-contrast display.', 'A registered view at a different angle with known wall geometry.'], 2, 'The angle and known geometry help distinguish an internal feature from a material path change.'],
    ['when', 'compare-delamination-evidence', 'A section after a load test shows a layer separation. The earlier scan missed this zone. Which report describes the timing?', ['The split was present before the load.', 'Onset relative to load is unresolved.', 'The load test initiated the split.'], 1, 'Without earlier coverage, the post-test section establishes presence at the cut only.'],
  ]),
  investigation: review('investigation-review', 'Review failure and disposition reasoning', [
    ['corrosion', 'corrosion-and-degradation', 'Which comparison isolates electrical contact as a contributor to pitting?', ['Two coupled specimens under different humidity and temperatures.', 'One dry pair with a steel washer, one wet pair with an aluminium washer.', 'Matched wet specimens, one isolated and one electrically coupled.'], 2, 'A matched exposure and geometry keep electrical contact as the comparison variable.'],
    ['face', 'fractography-and-failure-surfaces', 'A fracture has striation-like marks and final dimples. Which statement is defensible?', ['The marks give an exact cycle count for the early stage.', 'The regions support checks for cyclic growth and ductile separation.', 'The dimples trace both crack initiation and growth to overload.'], 1, 'Different regions may reflect different stages and require corroboration.'],
    ['record', 'trace-the-root-cause', 'The feature follows an insert edge and repeats on a matched sound reference. Which alternative gained support?', ['A return from normal insert geometry.', 'A corrosion pit that initiated fatigue.', 'A contact event unique to the return.'], 0, 'The response on a known comparable reference supplies evidence for the part geometry explanation.'],
    ['gates', 'qualification-decision', 'An inspection procedure passes its reliability study. What remains for material release?', ['Repeat the known-feature check on the same block before authorising all lots.', 'Compare production evidence with material requirements and obtain approval.', 'Compare operator signal amplitudes to establish compliance for the lots.'], 1, 'The method qualification establishes a measurement capability. The release needs material and process evidence.'],
  ]),
};

const capstoneRecords = [
  compositeRecords.intake, compositeRecords.setup, compositeRecords.map, compositeRecords.opposite,
  ...compressionRecords(216), compositeRecords.postMap, compositeRecords.section,
].map(([id, time, kind, observation, revision = 1]) => `| ${id} | ${time} · ${kind} · rev ${revision} | ${observation} |`);

export const capstone = {
  id: 'materials-evidence-capstone',
  revision: 2,
  title: 'Capstone · Defend a laminate disposition',
  description: 'Write a traceable decision for a returned environmental instrument plate.',
  task: `Plate C-17 has a glass-fibre lay-up from lot L-08. A handler reports possible contact near an insert. No load was recorded. The as-made scan excluded that region. You have approval for comparative scans and one post-load section. Use the synthetic dossier below. It can be worked without the lab.

| Record | Time and method | Recorded evidence |
| --- | --- | --- |
${capstoneRecords.join('\n')}

1. Specify which files and pieces you would retain and how a reviewer can trace each observation back to the plate.
2. Calculate depth from face A, check it against the opposite-face return, and calculate load retention against the teaching gate of at least ${retentionGate}% of the matched reference load. State the assumptions behind the depths.
3. Separate observations, proposed mechanism, plausible initiating causes and disposition. Include process damage, handling damage and an inspection artefact as alternatives. State which tests compare them. Withhold only C-17-U1 and explain what C-17-O1 still establishes and which area comparison is now unavailable.
4. Propose a method qualification programme for representative defects and a distinct material qualification plan for the lots and service conditions. Name the next measurement and who would authorise release.`,
  criteria: [
    'A traceable evidence table includes part, location, time, method, revision and the two scan coverage limits.',
    'Depth and retention calculations state units, input provenance, assumptions and the relevant threshold.',
    'At least two plausible histories have predictions and discriminating tests. With U1 withheld, O1 still dates a local response to before load. State why the separation’s onset remains open and why the area change requires U1.',
    'Containment follows the evaluated gate. Separate the known reflector check, matched sound insert, method qualification, production evidence and release authorisation.',
  ],
  questions: [
    ['depth', 'ultrasonic-inspection', 'How far from face A is the U1 indication along the assumed normal path?', ['10 mm', '15 mm', '30 mm'], 1, 'Use half the round-trip distance, 3.0 mm/µs × 10 µs ÷ 2.'],
    ['gain', 'compare-delamination-evidence', 'With U1 present, how much did the mapped indication area increase?', ['36 mm²', '24 mm²', '60 mm²'], 0, '60 − 24 = 36 mm² using the same processing threshold. Without U1 the baseline area and change are unavailable.'],
    ['gate', 'qualification-decision', 'How does C-17 compare with the teaching load gate?', ['67.5%, below the gate.', '90.0%, at the gate.', '148.1%, above the gate.'], 0, 'Return-to-reference ratio is 216 ÷ 320 = 0.675. Hold according to the rule.'],
    ['origin', 'trace-the-root-cause', 'With C-17-U1 withheld and C-17-O1 available, what does the sequence establish?', ['The cut dates the first local response to after compression.', 'The opposite-face scan dates the split to before the reported handling event.', 'O1 dates the response to before load. The cut finds the split at 11:35.'], 2, 'O1 records the response at 09:50, before the 10:20 load. The 11:35 cut establishes local separation. Its onset and cause remain open.'],
    ['comparison', 'trace-the-root-cause', 'Which next record would most directly test whether damage existed before the reported handling event?', ['A higher-resolution image of the cut at the reported contact location.', 'A pre-handling scan with documented coverage at the insert.', 'A repeat compression test of a matched plate with a sound insert.'], 1, 'With suitable sensitivity and coverage, it could show a response before handling. Identifying a separation still requires feature-specific evidence.'],
    ['scope', 'qualification-decision', 'What does finding the known reflector in REF-P1 demonstrate?', ['The setup reliably detects that feature across production lots.', 'The setup can distinguish every insert return from separation.', 'The setup responds to that feature under those conditions.'], 2, 'REF-P1 checks setup response to a known feature. The matched sound insert tests a geometry explanation. Detection reliability and lot release require broader evidence.'],
  ].map(item),
};
