import { item } from './lesson.js';

const review = (id, title, questions) => ({
  id, title, questions: questions.map(question => item(...question)),
});

export const wavesReview = review('sound-waves-review', 'Sound waves review', [
  ['impedance', 'pressure-and-particle-motion', 'At density 1000 kg/m³ and sound speed 1500 m/s, what is the acoustic impedance?', ['1.5 rayls', '1.5 million rayls', '500 rayls'], 1, 'Multiply density by speed.'],
  ['wavelength', 'frequency-wavelength-and-phase', 'What is the wavelength at 30 kHz and 1500 m/s?', ['0.050 m', '45 m', '0.50 m'], 0, 'Divide 1500 by 30,000 to get 0.050 m.'],
  ['reference', 'underwater-decibels', 'What is 100 dB re 1 µPa when the same pressure is expressed relative to 20 µPa?', ['126 dB re 20 µPa', '74 dB re 20 µPa', '100 dB re 20 µPa'], 1, 'The reference rises by a factor of 20, reducing the reported number by 26.02 dB.'],
]);

export const speedReview = review('sound-speed-review', 'Sound speed review', [
  ['cast', 'temperature-salinity-and-sound-speed', 'Which speed gives the equivalent time through two equal-thickness layers?', ['The speed in the warmest layer.', 'The greater speed divided by two.', 'Their harmonic mean.'], 2, 'Add the layer transit times, then divide total distance by total time.'],
  ['invariant', 'refraction-through-layers', 'If a ray crosses a horizontal interface, which ratio stays fixed for the angle from vertical?', ['Sine of angle divided by speed.', 'Angle divided by speed.', 'Cosine of angle divided by speed.'], 0, 'The sine of the angle from vertical is the cosine of the grazing angle.'],
  ['shadow', 'ducts-channels-and-shadow-zones', 'Why might a receiver outside the direct ray fan still hear a source?', ['Scattering, diffraction or a reflected path can bring sound there.', 'The sound speed is always 1500 m/s.', 'The source level is a pressure ratio.'], 0, 'A ray-fan gap describes the traced geometry. Other processes can carry energy into the region.'],
]);

export const boundariesReview = review('boundaries-review', 'Boundaries and losses review', [
  ['reflection', 'reflection-and-transmission', 'A pressure reflection coefficient is +0.5. What fraction of incident power reflects?', ['50%', '75%', '25%'], 2, 'Square the magnitude to obtain the reflected power fraction.'],
  ['loss', 'spreading-and-absorption', 'How much one-way loss do 60 dB of spreading and 4 dB of absorption give?', ['15 dB', '64 dB', '240 dB'], 1, 'The loss factors multiply on a linear scale, so the decibel losses add.'],
  ['interference', 'scattering-reverberation-and-noise', 'Which kind of background should largely vanish if the sounder stops pinging?', ['Reverberation from that sounder.', 'Machinery tones.', 'Wave noise.'], 0, 'The sounder creates the pulse that scatters back as reverberation.'],
]);

export const sonarReview = review('sonar-equation-review', 'Acoustic instruments and budgets review', [
  ['sensitivity', 'transducers-hydrophones-and-calibration', 'An instrument produces 20 µV at 2 nV/µPa before amplification. What pressure does it represent?', ['40 µPa', '0.1 µPa', '10,000 µPa'], 2, 'Divide 20 × 10⁻⁶ V by 2 × 10⁻⁹ V/µPa.'],
  ['beam', 'beams-and-arrays', 'The same downward beam views a flat bed from twice the altitude. How does its half-power footprint diameter change?', ['It halves.', 'It quadruples.', 'It doubles.'], 2, 'The tangent of the fixed half-angle is unchanged. The diameter scales linearly with altitude.'],
  ['echo-level', 'passive-and-active-sonar-equations', 'For a source at 200 dB re 1 µPa·m, a reciprocal 50 dB loss per leg and an echo strength of −15 dB, what is the received level?', ['135 dB re 1 µPa', '85 dB re 1 µPa', '115 dB re 1 µPa'], 1, 'Subtract both losses and add the echo strength: 200 − 100 − 15 = 85.'],
]);

export const signalsReview = review('signals-review', 'Echoes and spectra review', [
  ['timing', 'echo-timing-and-range-resolution', 'What range corresponds to a 40 ms round trip at 1500 m/s?', ['60 m', '30 m', '120 m'], 1, '1500 × 0.040 / 2 = 30 m.'],
  ['bins', 'spectra-spectrograms-and-filters', 'What bin spacing does a 400-sample window give at 4000 samples/s?', ['0.1 Hz', '10 Hz', '2000 Hz'], 1, 'Divide sample rate by window size.'],
  ['shift', 'correlation-doppler-and-multipath', 'What is the active two-way Doppler shift for a stationary reflector and stationary instrument?', ['0 Hz', 'Equal to the carrier frequency.', 'One half of the carrier frequency.'], 0, 'No closing or opening speed means no frequency change.'],
]);

export const mappingReview = review('mapping-review', 'Seafloor mapping review', [
  ['single', 'single-beam-echo-sounding', 'A vertical echo gives 12 m below the head. Draft is 0.7 m at rest. What depth below the still surface follows?', ['12.7 m', '11.3 m', '12.0 m'], 0, 'Add the distance from the surface down to the sensor.'],
  ['swath', 'multibeam-swath-geometry', 'At 20 m depth below the head with 45° outer beams, what is the ideal flat-bottom swath width?', ['20 m', '80 m', '40 m'], 2, 'On each side the offset is 20 tan(45°) = 20 m.'],
  ['shadow', 'side-scan-imaging-and-backscatter', 'What else is needed to estimate shadow height from its length on flat ground?', ['Only pulse repetition rate.', 'Towfish altitude and ground range to the shadow end.', 'Only image brightness.'], 1, 'Use similar triangles and distances referred to the same line.'],
]);

export const platformsReview = review('platforms-review', 'Currents and positioning review', [
  ['current', 'adcp-current-profiling', 'At 30° beam tilt, east and west readings are +0.20 and −0.20 m/s away from the instrument. What eastward current follows?', ['0.20 m/s', '0 m/s', '0.40 m/s'], 2, 'Divide their difference by twice sin(30°), which equals one.'],
  ['turnaround', 'acoustic-positioning', 'Elapsed time is 120 ms, turnaround is 20 ms, and sound speed is 1500 m/s. What is the slant range?', ['75 m', '90 m', '150 m'], 0, 'Subtract the reply delay. The 100 ms acoustic trip covers 150 m out and back.'],
  ['latency', 'acoustic-communication-and-robotics', 'What one-way propagation delay applies to 1500 m of water at 1500 m/s?', ['0.5 s', '2 s', '1 s'], 2, 'One-way delay is distance divided by speed.'],
]);

export const correctionsReview = review('corrections-review', 'Corrections and uncertainty review', [
  ['datum', 'reducing-soundings-to-a-datum', 'A vertical depth is 15 m below the head. Static draft is 1.2 m and water level is 0.8 m above datum. With other corrections zero, what is chart depth?', ['15.4 m', '17.0 m', '14.6 m'], 0, 'Add draft and subtract water level above chart datum.'],
  ['coverage', 'uncertainty-and-survey-standards', 'Does a single sounding below the vertical allowance establish that the survey meets Special Order?', ['Yes, if that sounding is at nadir.', 'It supplies one piece of evidence. Horizontal uncertainty, feature search and coverage still matter.', 'Yes, if reported to three decimals.'], 1, 'Meeting a single vertical limit leaves other positions and criteria to check.'],
  ['repeat', 'from-soundings-to-bathymetry', 'Crossline and main-line soundings agree. Which problem can still be present?', ['They must be from different datums.', 'Both lines could share the same water-level bias.', 'Both lines must have lower noise than specified.'], 1, 'A common correction error can cancel in the comparison.'],
]);

export const applicationsReview = review('applications-review', 'Ocean applications review', [
  ['calls', 'listening-to-marine-life', 'What is useful alongside a seasonal count of detected calls?', ['The maximum level alone as a correction for noise.', 'The number of files regardless of their recording duration.', 'Recording effort, noise and detector performance.'], 2, 'Counts depend on both the animals and how much a recorder could hear.'],
  ['density', 'fisheries-and-water-column-acoustics', 'A volume backscatter coefficient is 3 × 10⁻⁵ m⁻¹ and the assumed individual cross-section is 10⁻⁴ m². What is the inferred density?', ['0.30 fish/m³', '3 fish/m³', '3 × 10⁻⁹ fish/m³'], 0, 'Divide the linear volume coefficient by the individual cross-section.'],
  ['cable', 'archaeology-and-infrastructure-surveys', 'Which observation can help establish burial depth beneath the visible surface?', ['Side-scan brightness alone.', 'A longer recording from the same side-scan pass.', 'Suitable sub-bottom or independent burial measurements.'], 2, 'Surface imagery can support an exposure claim. Burial needs observations sensitive to subsurface position.'],
]);

export const capstone = {
  ...review('kestrel-bay-survey-capstone', 'Kestrel Bay survey report', [
    ['cast', 'temperature-salinity-and-sound-speed', 'What speed reproduces the two-layer vertical travel time in the capstone?', ['1482.66 m/s', '1492.87 m/s', '1503.21 m/s'], 1, 'Divide 18 m by 9/1503.21 + 9/1482.66 seconds.'],
    ['bend', 'refraction-through-layers', 'What angle from vertical does the 60° upper beam reach in the slower lower layer?', ['58.67°', '60.00°', '61.39°'], 0, 'Set sin φ₂ = sin(60°) × 1482.66 / 1503.21.'],
    ['budget', 'passive-and-active-sonar-equations', 'What noise-limited signal excess follows for the 100 kHz compact check reflector?', ['Approximately +47.4 dB', 'Approximately +18.8 dB', 'Approximately +39.4 dB'], 2, 'Loss is about 28.82 dB per leg. Compute 185 − 2(28.82) − 15 − (75 − 10) − 8.'],
    ['chart-depth', 'reducing-soundings-to-a-datum', 'What chart depth follows for the vertical sounding?', ['17.85 m', '18.05 m', '19.05 m'], 1, 'The time and effective speed give 18.00 m. Apply +1.00 + 0.15 − 0.10 − 1.00 m.'],
    ['vertical', 'uncertainty-and-survey-standards', 'Where does the capstone’s 95% vertical estimate fall?', ['Below both limits.', 'Above both limits.', 'Below Order 1a and above Special Order.'], 2, 'The combined 95% estimate is about 0.331 m. At 18.05 m the two limits are about 0.552 and 0.284 m.'],
  ]),
  description: 'Submit the numerical check after drafting the report. The score covers five closed calculations. Use the criteria to review the written interpretation.',
  task: [
    'Draft a short survey report for the Kestrel Bay approach channel. All observations below are synthetic.',
    '',
    '1. **Cast and path.** Below the head, use two 9 m layers with samples taken at 5 m and 15 m below the surface. The upper sample has 15 °C and salinity 32. The lower sample has 8 °C and salinity 35. Use Mackenzie’s equation and treat the sample as constant within each layer. Find the effective vertical speed. Trace a beam entering at 60° from vertical and compare the lower angle with the straight-beam assumption.',
    '2. **Echo budget.** A compact check reflector is at 25 m slant range. Use 100 kHz, 10 °C, salinity 35, pH 8 and nominal surface pressure. Compute spherical spreading and Ainslie–McColm absorption with the loss lab. Source level is 185 dB re 1 µPa·m, reflector strength −15 dB, noise 75 dB re 1 µPa, directivity index 10 dB and required margin 8 dB. Give one-way loss, echo level, signal-to-noise ratio and excess. Compare the same path at 10 kHz with other values held fixed for illustration.',
    '3. **Sounding and vertical screen.** A nadir round trip takes 24.1147 ms. Draft is 1.00 m, squat 0.15 m, upward heave +0.10 m and water level +1.00 m above chart datum. Reduce the sounding to the chart datum. Independent one-standard-deviation depth contributions for speed, heave, water level, draft and detection are 0.03, 0.12, 0.10, 0.04 and 0.04 m. Compare the 95% result with both the Special Order and Order 1a vertical limits from S-44 Edition 6.2.0.',
    '4. **Current and listening.** Use the default four-beam current lab at 10 m depth below the fixed head. It assumes 1500 m/s, 600 kHz, 20° beams, surface speed 0.8 m/s and bearing 60° toward east of north. Report east and north components, and what the paired vertical agreement supports. In the marine-life spectrogram, describe the two rising tracks and the steady track near 150 Hz. Explain what additional data would help attribute the tracks.',
    '5. **Coverage and limits.** Describe how to use overlap and crosslines, check outer-beam residuals, handle the known wreck and document grid resolution and gaps. Name the reference frame, water-level source, sound-speed profile, calibration and uncertainty evidence you would attach.',
  ].join('\n'),
  criteria: [
    'Show the cast inputs, two speeds, time-weighted vertical conversion, beam angle convention and a numerical refraction check.',
    'Report spreading and absorption separately, both active path legs and the noise and threshold assumptions. Explain how reverberation can change the result.',
    'Show the two-way timing conversion and signed datum corrections. Report the 95% estimate, both allowances and the additional evidence needed to assess a survey order.',
    'Report current components and their frame, use the beam-pair check, and connect the spectrogram interpretation to the chosen frequency band and window.',
    'Describe a reproducible cleaning, crossline and feature-review process. Retain least depths and record where the survey leaves gaps.',
  ],
};
