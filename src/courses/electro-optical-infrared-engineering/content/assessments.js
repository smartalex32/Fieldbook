const check = (id, title, questions) => ({ id, title, questions });

const item = (id, lessonId, prompt, choices, correct, explanation) => ({
  id, lessonId, prompt, choices, correct, explanation,
});

const light = item('stationary-boundary', 'light-and-bands',
  'A 750 nm vacuum wave enters glass of index 1.50. What changes?',
  ['Wavelength becomes 500 nm and frequency stays fixed.', 'Wavelength stays at 750 nm and frequency falls by one third.', 'Wavelength becomes 1125 nm and frequency stays fixed.'], 0,
  'At a stationary boundary, frequency is shared across the interface. Divide vacuum wavelength by index to get 500 nm.');
const radiometry = item('narrow-cone', 'radiometric-quantities',
  'A narrow normal cone of 0.030 sr sees uniform radiance of 5.0 W/(m²·sr). What is the irradiance?',
  ['0.0060 W/m²', '0.15 W/m²', '167 W/m²'], 1,
  'Multiply radiance by the solid angle (0.030 sr). The angular unit cancels.');
const planck = item('warm-panel', 'thermal-spectra',
  'An ideal panel warms from 300 K to 330 K. What happens to its Planck spectrum?',
  ['The peak moves longer and radiance rises at each wavelength.', 'The peak stays fixed and radiance rises at each wavelength.', 'The peak moves shorter and radiance rises at each wavelength.'], 2,
  'Wien’s wavelength peak shifts as 1/T. At every fixed wavelength the Planck denominator decreases as temperature rises.');

const lens = item('focus-plane', 'rays-and-focus',
  'For a 30 mm thin lens with a real object at 90 mm, where is the focused image?',
  ['22.5 mm behind the lens', '30 mm behind the lens', '45 mm behind the lens'], 2,
  'Subtract 1/90 from 1/30 in reciprocal millimetres. The inverse is 45 mm.');
const aperture = item('pupil-change', 'apertures-and-field',
  'A distant uniform scene fills the view. Halving pupil diameter at fixed focal length has what nominal effect?',
  ['Irradiance quarters and field of view stays fixed.', 'Irradiance halves and field of view halves.', 'Irradiance stays fixed and field of view halves.'], 0,
  'The pupil diameter sets the on-axis cone area. The sensor width and focal length set nominal angular coverage.');
const airy = item('longer-band', 'optical-diffraction',
  'At fixed f-number, what doubles when wavelength doubles?',
  ['Nominal field of view', 'Airy first-zero radius', 'Detector pixel pitch'], 1,
  'The ideal first-zero radius is 1.22 times wavelength times f-number. Field of view and pitch are independent inputs.');

const detector = item('photon-conversion', 'focal-plane-arrays',
  'A pixel sees 1000 photons per exposure at a wavelength where its quantum efficiency is 0.55. What mean charge is signal?',
  ['0.55 electrons', '550 electrons', '1818 electrons'], 1,
  'Multiply the photon count by the mean conversion efficiency, 0.55 electrons per incident photon.');
const noise = item('combine-variance', 'signal-and-noise',
  'A linear exposure records 100 signal, 25 background and no dark electrons, with 5 electrons read noise. What is the signal-to-noise ratio?',
  ['6.67', '8.94', '8.16'], 2,
  'The independent variances are 100, 25 and 25 in squared electron units. Divide the 100-electron signal by the square root of 150.');

const path = item('opaque-limit', 'atmospheric-paths',
  'What does an isothermal non-scattering path approach in the opaque limit?',
  ['The air blackbody radiance', 'The surface blackbody radiance', 'Zero radiance in every band'], 0,
  'Transmission approaches zero. Path emission approaches the blackbody radiance of the air.');
const interpretation = item('low-emissivity', 'thermal-interpretation',
  'An opaque diffuse patch has lower emissivity than its neighbour at the same temperature. The surroundings are cooler. Which prediction follows for a clear path?',
  ['The low-emissivity patch has greater outgoing radiance.', 'The low-emissivity patch has lower outgoing radiance.', 'Both patches have equal outgoing radiance.'], 1,
  'The low-emissivity patch replaces more of the warmer emitted term with reflected radiance from the cooler surroundings.');

const sampling = item('sampled-grating', 'contrast-and-sampling',
  'A 72 cycles/mm pattern survives the optics and reaches a grid with 100 samples/mm. Which apparent frequency can the samples represent?',
  ['22 cycles/mm', '50 cycles/mm', '28 cycles/mm'], 2,
  'Subtract 72 from the sampling frequency of 100 to get the alias at 28 cycles/mm.');
const processing = item('third-reference', 'calibrated-imagery',
  'What is the purpose of testing a third uniform radiance after fitting gain and offset from two levels?',
  ['Test residual error away from both fit references.', 'Force the gain and offset to match the new reference.', 'Increase the number of raw bits in the data.'], 0,
  'Both fitted points agree by construction. A held-out observation can expose curvature or a drift between observations.');

const validation = item('bias-and-scatter', 'validating-performance',
  'A reference is 300 K. A camera repeatedly reports near 301 K with 0.1 K temporal scatter. Which conclusion follows?',
  ['The temperature error is bounded by 0.1 K.', 'The camera shows approximately +1 K bias in this test.', 'Averaging 100 frames reduces the bias to +0.1 K.'], 1,
  'The mean residual is approximately +1 K. Averaging independent repeats reduces random scatter of the mean, while the bias remains.');
const tradeoffs = item('open-pupil', 'design-tradeoffs',
  'What changes when an ideal pupil opens at fixed focal length, wavelength and pixel pitch?',
  ['Optical cutoff and pixel Nyquist both increase.', 'Pixel Nyquist increases and optical cutoff stays fixed.', 'Optical cutoff increases and pixel Nyquist stays fixed.'], 2,
  'A larger pupil reduces f-number and increases optical cutoff. Pitch, which determines Nyquist, is unchanged.');

export const lessonChecks = Object.fromEntries([
  light, radiometry, planck, lens, aperture, airy, detector, noise, path,
  interpretation, sampling, processing, validation, tradeoffs,
].map(question => [question.lessonId, check(question.lessonId + '-check', 'Check your understanding', [question])]));

export const measurementCheck = check('light-measurement-unit-check', 'Trace a light measurement', [
  item('tilted-cone', 'radiometric-quantities',
    'A narrow 0.040 sr cone at 60° to the receiving surface normal contains 3.0 W/(m²·sr) of uniform radiance. What irradiance does it contribute?',
    ['0.060 W/m²', '0.12 W/m²', '0.24 W/m²'], 0,
    'Multiply 3.0 W/(m²·sr) by 0.040 sr and cos 60°, or 0.5, to account for the projected area.'),
  item('peak-ratio', 'thermal-spectra',
    'A blackbody’s wavelength peak is 9.66 µm at 300 K. Where does the peak move at 450 K?',
    ['14.49 µm', '9.66 µm', '6.44 µm'], 2,
    'The wavelength peak is inversely proportional to temperature. Multiply 9.66 µm by 300/450.'),
  item('band-choice', 'light-and-bands',
    'Which starting point suits a few-kelvin contrast on a painted room-temperature panel in darkness?',
    ['A visible lux meter to estimate directional radiance.', 'An 8–14 µm imager with radiometric calibration.', 'A near-infrared camera with an unknown illumination level.'], 1,
    'Near room temperature there is substantial emission in the thermal band. Radiometric calibration relates the imager output to the band signal.'),
]);

export const imageFormationCheck = check('image-formation-unit-check', 'Match the lens to the scene', [
  item('calibration-card', 'rays-and-focus',
    'A card is 150 mm from a 50 mm positive thin lens. Where does it form a real image?',
    ['37.5 mm behind the lens', '75 mm behind the lens', '150 mm behind the lens'], 1,
    'The reciprocal image distance is 1/50 − 1/150 = 1/75 in inverse millimetres.'),
  item('new-stop', 'apertures-and-field',
    'At fixed focal length, increase a clear pupil from 8 mm to 12 mm. By how much does the nominal on-axis irradiance of a distant uniform scene increase?',
    ['1.50 times', '2.25 times', '3.00 times'], 1,
    'The accepted cone scales with pupil area in the paraxial model, so the ratio is (12/8)² = 2.25.'),
  item('two-blurs', 'optical-diffraction',
    'What happens to geometric defocus diameter and ideal diffraction diameter if you halve the pupil at fixed focal length?',
    ['Defocus diameter halves and diffraction diameter doubles.', 'Defocus diameter doubles and diffraction diameter halves.', 'Both diameters halve.'], 0,
    'A smaller geometric cone narrows defocus at the same sensor position. The diffraction radius scales with f-number, which doubles.'),
]);

export const detectorCheck = check('detector-unit-check', 'Select a usable exposure', [
  item('array-efficiency', 'focal-plane-arrays',
    'A pixel receives 2,000 photons in an exposure at 40% quantum efficiency. What mean signal does it collect?',
    ['400 electrons', '800 electrons', '5,000 electrons'], 1,
    'Multiply the mean incident photon count by 0.40 electrons per photon.'),
  item('short-exposure-noise', 'signal-and-noise',
    'An unsaturated exposure records means of 200 signal and 50 background electrons, negligible dark current and 10 electrons of RMS read noise. What is the SNR?',
    ['10.7', '12.4', '20.0'], 0,
    'Add the 200 and 50 shot-noise variances to the read variance of 100. Divide 200 by the square root of 350.'),
  item('exposure-headroom', 'signal-and-noise',
    'A photon array collects 4000 total electrons at 5 ms on a uniform scene. Full well is 6000 electrons. Is 10 ms in the linear range?',
    ['Yes, the background resets at twice the exposure.', 'Yes, full well applies to signal electrons only.', 'No, the projected mean total is 8000 electrons.'], 2,
    'At fixed rates, doubling the exposure doubles all accumulated charge. The predicted total exceeds full well.'),
]);

export const sceneCheck = check('scene-unit-check', 'Separate the scene and path', [
  item('twice-the-path', 'atmospheric-paths',
    'A homogeneous path transmits 0.80 of scene radiance over 5 m. What transmittance does the same model predict over 10 m?',
    ['0.40', '0.64', '0.80'], 1,
    'The longer path has two equal segments, so its transmission factor is 0.80 × 0.80.'),
  item('hot-surround', 'thermal-interpretation',
    'A polished and a painted patch share the same temperature and have a clear view of warmer surroundings. The polished patch has lower emissivity. What can make it appear warmer?',
    ['It emits more thermal radiance at the same temperature.', 'It changes the detector pitch by reflecting extra light.', 'It reflects a larger share of radiance from the warmer surroundings.'], 2,
    'The opaque patch reflects the complement of its emissivity in the simplified model. A hotter surrounding radiance can outweigh its lower emitted term.'),
  item('path-mix', 'atmospheric-paths',
    'A scene has band radiance 50 W/(m²·sr), and the air blackbody has 30 W/(m²·sr). In the grey isothermal model, half the scene radiance is transmitted. What reaches the camera?',
    ['25 W/(m²·sr)', '40 W/(m²·sr)', '55 W/(m²·sr)'], 1,
    'The band radiance is 0.5 × 50 plus the complementary path contribution, 0.5 × 30.'),
]);

export const imageryCheck = check('imagery-unit-check', 'Qualify the processed image', [
  item('fine-grid-alias', 'contrast-and-sampling',
    'A 130 cycles/mm pattern reaches a detector at 200 samples/mm. Which apparent frequency lies below Nyquist?',
    ['30 cycles/mm', '70 cycles/mm', '100 cycles/mm'], 1,
    'Nyquist is 100 cycles/mm, and the first folded frequency is 200 − 130 = 70 cycles/mm.'),
  item('preserve-clipping-mask', 'calibrated-imagery',
    'Two bright regions were clipped to the same raw value. What can a new display scale recover from that frame?',
    ['Their original relative radiances.', 'Their original temporal noise levels.', 'The clipping flag if recorded, with both original readings unresolved.'], 2,
    'Clipping maps multiple unknown input values to the same stored number. A display transform cannot separate them.'),
  item('data-trace', 'calibrated-imagery',
    'You want to compare a pixel area across visits. What would make the comparison reproducible?',
    ['Raw frames, calibration settings and valid-pixel masks.', 'Screenshots with independently adjusted contrast limits.', 'Sharpened exports with an unlabelled palette.'], 0,
    'Raw data and calibration support rerunning the estimate. Masks carry information about clipped, invalid or interpolated samples.'),
]);

export const performanceCheck = check('performance-unit-check', 'Evaluate an instrument claim', [
  item('reference-discrepancy', 'validating-performance',
    'A camera gives a mean of 304.6 K with repeated scatter of 0.08 K on an independent 305.0 K reference. What result needs an explanation?',
    ['The mean residual is −0.40 K despite the small scatter.', 'The mean residual is +0.40 K and grows with averaging.', 'The residual magnitude is 0.08 K and equals the scatter.'], 0,
    'Subtract the reference from the measured mean. The resulting bias estimate and the temporal scatter describe different effects.'),
  item('replacement-array', 'design-tradeoffs',
    'Replace 5 µm pixels with 10 µm pixels at the same focal plane. Keep the lens and band unchanged. Which bandwidth changes?',
    ['The optical cutoff halves and Nyquist stays at 100 cycles/mm.', 'Nyquist falls from 100 to 50 cycles/mm while the ideal optical cutoff stays fixed.', 'Both the optical cutoff and Nyquist double.'], 1,
    'Nyquist is one over twice the pitch. The ideal optical cutoff depends on wavelength and f-number.'),
  item('spatial-vs-temperature', 'design-tradeoffs',
    'A candidate passes a 20 cycles/mm contrast requirement. Which observation supports its temperature error claim?',
    ['A sharp image of a second stripe pattern.', 'The nominal optical cutoff in its specifications.', 'Residuals against held-out thermal references.'], 2,
    'The contrast test qualifies spatial transfer. Independent thermal references supply evidence for temperature error.'),
]);

export const capstone = {
  ...check('building-survey-capstone', 'Qualify a building thermal survey', [
    item('candidate-resolution', 'design-tradeoffs',
      'At 10 µm wavelength, 12 µm pitch and 20 cycles/mm, which 24 mm lens configuration meets the 0.60 pre-sampling transfer requirement?',
      ['The 12 mm pupil only.', 'The 24 mm pupil only.', 'Both 12 mm and 24 mm pupils.'], 1,
      'At 12 µm pitch the model gives about 0.46 for f/2 and 0.68 for f/1.'),
    item('candidate-uncertainty', 'validating-performance',
      'Which synthetic instrument result establishes compliance with an absolute error limit of 0.5 K across the whole survey envelope?',
      ['A single repeatability result of 0.1 K.', 'A model estimate of 0.12 K NETD.', 'Neither result establishes the absolute error limit.'], 2,
      'Absolute error requires reference comparison over the envelope and treatment of calibration, emissivity and path uncertainties.'),
    item('candidate-confounder', 'thermal-interpretation',
      'At the same 310 K surface temperature, a low-emissivity frame looks cooler than a painted wall. Which follow-up tests a plausible cause?',
      ['Vary the assumed reflected surroundings and check an independent surface reading.', 'Upsample the frame region and count newly displayed pixels.', 'Recompute the clear-path diffraction radius at one wavelength.'], 0,
      'Lower emissivity admits more reflected radiance. The thermal model and a separate surface measurement test this explanation.'),
  ]),
  description: 'The score covers three interpretation questions. Use the project criteria to review your measurement proposal and evidence.',
  task: 'A facilities team will survey a painted wall and metal frame in a synthetic corridor. They need pre-sampling transfer of at least 0.60 at 20 cycles/mm of image space, plus absolute painted-wall temperature error at most 0.5 K over 295–315 K and 4–10 m viewing distance. Compare pupils of 12 and 24 mm on a 24 mm camera with 12 µm pixels. Use 10 µm as a monochromatic spatial approximation and the teaching 8–14 µm thermal band for the radiance model.\n\nIn the imaging lab, record f-number, Airy radius, Nyquist and transfer at 20 cycles/mm for both pupils. Repeat at 45 cycles/mm and discuss any alias that survives. In the thermal lab, set a 310 K wall and frame, 293 K surroundings and 0.010 m⁻¹ extinction. Record 4 m and 10 m cases at frame emissivity 0.35 and 0.95. Hold other inputs fixed. Compare uncorrected wall brightness temperature against 310 K. The reference model gives 308.68 K at 4 m and 307.93 K at 10 m before correction. Explain which emissivity, reflected background and path terms you would correct to estimate surface temperature. Then vary the surroundings independently and explain the direction of the contrast change.\n\nUse the exposure lab’s default signal and background rates. Compare 5 ms and 60 ms and report the signal-to-noise ratio at the shorter exposure and the full-well fraction at both durations. Identify the limit of this separate photon-detector example when discussing the thermal survey.\n\nDraft a one-page decision memo with your input ledger, model results, candidate recommendation, and a physical validation plan. Include one independent reference for contrast and one for temperature. State how reference uncertainty, bias, repeatability and the environmental assumptions affect the decision. Treat the synthetic evidence as design screening and specify the measured evidence needed for acceptance.',
  criteria: [
    'List distances, band conventions, units, optics, pitch, filter response assumption and scene inputs so another learner can rerun all cases.',
    'Report optical and sampled limits for both pupils, show calculations or lab outputs at both frequencies, and explain the risk of aliasing.',
    'Quantify one apparent temperature difference for equal true temperatures and explain the change from reflections or path radiance.',
    'For temperature, plan independent reference checks over both temperatures and distances, including the boundaries of the 295–315 K and 4–10 m envelope. Let e be corrected temperature minus reference, and U be the expanded uncertainty of that residual, both in kelvins. Require |e| + U ≤ 0.5 K to accept a test point. If |e| − U > 0.5 K the point fails. An interval crossing the limit is inconclusive. Explain how your test design covers the claimed envelope and specify the separate reference for spatial contrast.',
    'Include the exposure comparison, one quantified sensitivity or uncertainty contribution and two assumptions to test independently.',
  ],
};
