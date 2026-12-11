import { item } from './lesson.js';

const review = (id, title, entries) => ({ id, title, questions: entries.map(item) });

export const assessments = {
  evidence: review('evidence-review', 'Review your measurement plan', [
    ['controls', 'specimens-and-controls', 'A film particle appears after mounting. Which control checks the mounting medium as a source?', ['The same film mounted at another angle.', 'Mounting medium prepared without the film.', 'A second image of the same mounted field.'], 1, 'A medium-only blank can reveal features from the mounting material.'],
    ['scatter', 'sampling-and-uncertainty', 'Which action checks lot variation separately from reading repeatability?', ['Calibrate the same instrument four times.', 'Repeat one field in each detector mode.', 'Sample several films from each lot at matched locations.'], 2, 'The sampling plan includes the units and locations covered by the claim.'],
    ['quantity', 'start-with-the-decision', 'An intermittent circuit fault might arise at a cracked connector. What pairing links structure to performance?', ['A registered joint image and continuity measured under motion.', 'A joint image and a higher magnification of its crop.', 'One resistance reading and a picture of the shipping box.'], 0, 'The image locates a feature and the electrical observation checks what changes in service.'],
  ]),
  images: review('image-review', 'Review image evidence', [
    ['fields', 'optical-microscopy', 'Two equal-area fields contain 6 and 16 annotated points out of 100 each. What is the combined area estimate?', ['22%', '11%', '16%'], 1, 'The numerator is 22 and the denominator is 200.'],
    ['detector', 'scanning-electron-microscopy', 'A polished joint changes brightness in a backscattered view when the sample tilts. What could contribute?', ['The detector now measures local infrared absorption.', 'The image now records the same mass per unit area.', 'The geometry or crystal orientation changed relative to the beam.'], 2, 'Detector response can depend on both geometry and channeling in a crystal.'],
    ['film', 'transmission-and-force-microscopy', 'Which record helps test whether an apparent thin-film step came from its support?', ['A height profile across bare support and film under matched preparation.', 'A second image of an unrelated film at higher magnification.', 'A transmission image from a different support with unknown thickness.'], 0, 'A local paired view makes the substrate contribution testable.'],
  ]),
  patterns: review('pattern-review', 'Review phases and complementary spectra', [
    ['spacing', 'x-ray-diffraction', 'At fixed wavelength and order, which occurs as the plane spacing grows?', ['Scattering angle moves lower.', 'Scattering angle stays fixed.', 'Scattering angle moves higher.'], 0, 'The sine of the angle decreases as spacing increases in Bragg’s law.'],
    ['blank', 'raman-and-infrared', 'A supported-film band largely vanishes after subtraction of a matched blank. What follows?', ['The film has exactly zero absorbance at that coordinate.', 'The support may account for much of the band.', 'The film must have the same structure as the support.'], 1, 'The matched blank shows background contribution without uniquely describing the film.'],
    ['elements', 'elemental-x-ray-spectroscopy', 'How can you distinguish a crystalline compound from two adjacent elements in one sampled volume?', ['Increase colour saturation on the element map.', 'Use all element peak heights as phase fractions.', 'Measure local diffraction at a registered, isolated region.'], 2, 'Local structure adds evidence beyond elemental co-occurrence.'],
  ]),
  heating: review('thermal-review', 'Review heat and mass evidence', [
    ['area', 'differential-scanning-calorimetry', 'An extra 5.0 mW is absorbed for 20 s in a 10 mg specimen. What is the specific energy?', ['+20 J/g', '+10 J/g', '−10 J/g'], 1, '0.100 J divided by 0.010 g gives 10 J/g of absorption.'],
    ['loss', 'thermogravimetric-analysis', 'A specimen changes from 16 mg to 12 mg. What is the initial-mass loss?', ['4%', '33%', '25%'], 2, 'Four milligrams divided by 16 mg gives 0.25.'],
    ['joint', 'what-heating-reveals', 'A heat-flow feature has no resolved mass change. Which interpretation is reasonable?', ['A transition without detectable mass loss is plausible.', 'The feature must be caused by evaporation.', 'The mass display is on the wrong temperature axis.'], 0, 'Some transitions exchange energy while the sample retains mass.'],
  ]),
  mechanical: review('mechanical-review', 'Review mechanical evidence', [
    ['ratio', 'tensile-stress-strain', 'Two traces have equal force at one extension. Specimen B has twice the original area and the same gauge length. How do their engineering stresses compare?', ['B is twice A.', 'B is half A.', 'B equals A.'], 1, 'Stress at equal force is inversely proportional to the original area.'],
    ['match', 'compression-hardness-and-impact', 'Which test addresses a notched bracket’s abrupt loading response at low temperature?', ['A room-temperature indentation.', 'A long-term warm compression hold.', 'A matched notched impact test at low temperature.'], 2, 'The latter matches the selected geometry, loading rate and temperature.'],
    ['tip', 'fracture-toughness', 'Two wide plates have equal small edge cracks. Remote stress is doubled in one. What happens to the crack driving value?', ['It doubles.', 'It rises by √2.', 'It quadruples.'], 0, 'The approximation is linear in remote stress at a fixed crack length.'],
    ['runout', 'fatigue-testing', 'Two of three fatigue specimens survive to the stop point. Which comparison retains the evidence?', ['Use the stop count as their exact failure lives.', 'Keep the two right-censored counts with the one failed specimen.', 'Exclude the survivors from both the count and the report.'], 1, 'Their survival duration contains information even though the actual failure count is unknown.'],
    ['hold', 'creep-testing', 'During a controlled load hold, strain rises from 0.001 to 0.002 over 50 h. What is the average rate?', ['0.0020 h⁻¹', '0.00020 h⁻¹', '0.000020 h⁻¹'], 2, 'Divide the increase of 0.001 by 50 h.'],
  ]),
  inspection: review('inspection-review', 'Review coverage and indications', [
    ['echo', 'ultrasonic-inspection', 'The distinct return is 8 µs at 3 mm/µs in a 20 mm section. What is the inferred depth?', ['12 mm', '24 mm', '8 mm'], 0, 'The return includes both legs, so 3 × 8 ÷ 2 = 12 mm.'],
    ['view', 'radiographic-inspection', 'A detector shows a low attenuation patch near a wall taper. What adds the most information?', ['A larger image from the same pixels.', 'A registered view at a different angle and the wall geometry.', 'A second scan with a new display palette.'], 1, 'The angle and known geometry help distinguish an internal feature from a material path change.'],
    ['when', 'compare-delamination-evidence', 'A section after a load test shows a layer separation. The earlier scan missed this zone. Which report describes the timing?', ['The split existed before the load.', 'The load test initiated the split.', 'The timing before the cut is unresolved.'], 2, 'Without earlier coverage, the post-test section establishes presence at the cut only.'],
  ]),
  investigation: review('investigation-review', 'Review failure and disposition reasoning', [
    ['corrosion', 'corrosion-and-degradation', 'Which comparison isolates electrical contact as a contributor to pitting?', ['Matched wet specimens, one isolated and one electrically coupled.', 'Two coupled specimens under different humidity and temperatures.', 'One dry pair with a steel washer, one wet pair with an aluminium washer.'], 0, 'A matched exposure and geometry keep electrical contact as the comparison variable.'],
    ['face', 'fractography-and-failure-surfaces', 'A fracture has striation-like marks and final dimples. Which statement is defensible?', ['The marks establish the exact cycle count.', 'The regions support checking cyclic growth and ductile final separation.', 'The dimples prove all damage began during a single overload.'], 1, 'Different regions may reflect different stages and require corroboration.'],
    ['record', 'trace-the-root-cause', 'The feature follows an insert edge and repeats on a matched sound reference. Which alternative gained support?', ['Cyclic growth from a coating pit.', 'A unique drop at the insert.', 'A geometry-related inspection return.'], 2, 'The response on a known comparable reference supplies evidence for the part geometry explanation.'],
    ['gates', 'qualification-decision', 'An inspection procedure passes its reliability study. What remains for material release?', ['Independent evidence against the scoped material requirements and approval.', 'Only a second measurement of the same reference feature.', 'Only a comparison of raw signal amplitudes across operators.'], 0, 'The method qualification establishes a measurement capability. The release needs material and process evidence.'],
  ]),
};

export const capstone = {
  id: 'materials-evidence-capstone',
  title: 'Capstone · Defend a laminate disposition',
  description: 'Write a traceable decision for a returned environmental instrument plate.',
  task: `Plate C-17 has a glass-fibre lay-up from lot L-08. A handler reports possible contact near an insert. No load was recorded. The as-made scan excluded that region. You have approval for comparative scans and one post-load section. Use the synthetic dossier below. It can be worked without the lab.

| Record | Time and method | Recorded evidence |
| --- | --- | --- |
| C-17-I1 | 08:30 intake, rev 1 | Tag and photograph plate and insert. Maintain the original custody and geometry records. |
| C-17-U1 | 09:15 pre-load ultrasound, rev 2 | 25 mm laminate, corrected delay 10 µs, nominal through-thickness speed 3.0 mm/µs, indication above threshold covers 24 mm². |
| C-17-O1 | 09:50 complementary ultrasound and reference, rev 1 | Opposite-face scan repeats location. Matched reference insert lacks corresponding response. |
| C-17-L1 and C-18-L1 | 10:20 compression, rev 1 | Returned plate reaches 216 kN and undamaged matched plate reaches 320 kN under the same fixture and loading direction. |
| C-17-U2 and C-17-S1 | 11:35 map and registered cut, rev 1 | Same settings and threshold give 60 mm². The cut crosses an interply separation in the mapped region. |

1. Specify which files and pieces you would retain and how a reviewer can trace each observation back to the plate.
2. Calculate depth and load retention. Define a limit for the depth estimate, and use the pre-set requirement of at least 90% of the matched reference load.
3. Separate observations, proposed mechanism, plausible initiating causes and disposition. Include process damage, handling damage and an inspection artefact as alternatives. State which tests compare them. Rewrite the timing claim with C-17-U1 withheld.
4. Propose a method qualification programme for representative defects and a distinct material qualification plan for the lots and service conditions. Name the next measurement and who would authorise release.`,
  criteria: [
    'A traceable evidence table includes part, location, time, method, revision and the two scan coverage limits.',
    'Depth and retention calculations state units, input provenance, assumptions and the relevant threshold.',
    'At least two plausible histories have predictions and discriminating tests. The missing pre-load state preserves uncertainty.',
    'Containment follows the evaluated gate. The report distinguishes setup evidence, method qualification, production evidence and authorisation.',
  ],
  questions: [
    ['depth', 'ultrasonic-inspection', 'Where is the echo along the assumed normal sound path?', ['10 mm', '15 mm', '30 mm'], 1, 'Use half the round-trip distance, 3.0 mm/µs × 10 µs ÷ 2.'],
    ['gain', 'compare-delamination-evidence', 'How much did the mapped indication area increase?', ['24 mm²', '60 mm²', '36 mm²'], 2, '60 − 24 = 36 mm² using the same processing threshold.'],
    ['gate', 'qualification-decision', 'How does C-17 compare with the teaching load gate?', ['67.5%, below the gate.', '90.0%, at the gate.', '148.1%, above the gate.'], 0, 'Return-to-reference ratio is 216 ÷ 320 = 0.675. Hold according to the rule.'],
    ['origin', 'trace-the-root-cause', 'If C-17-U1 is withheld, what can you say using only the after-test section and the custody record?', ['The split formed at the recorded contact.', 'The split preceded the cut; its timing relative to load remains unresolved.', 'The split formed entirely during compression.'], 1, 'The cut records a local condition at its acquisition. Earlier missing evidence limits when it can be placed.'],
    ['comparison', 'trace-the-root-cause', 'Which next record would most directly test whether damage existed before the reported handling event?', ['A closer optical image of the post-load section.', 'An additional load test of the returned plate.', 'A traceable pre-handling scan with coverage at the insert.'], 2, 'That record can constrain earlier timing if its sensitivity and coverage are adequate.'],
    ['scope', 'qualification-decision', 'A known reflector is found on the matched reference. What does that demonstrate?', ['The setup responds to that reference under those test conditions.', 'All parts from the laminate lot satisfy the load gate.', 'All orientations and depths have qualified detection reliability.'], 0, 'A reference check has a narrower scope than method qualification or lot release.'],
  ].map(item),
};
