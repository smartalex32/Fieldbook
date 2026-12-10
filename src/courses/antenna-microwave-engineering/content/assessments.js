function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

function review(id, title, questions, revision = 1) {
  return { id, title, questions, revision };
}

export const assessments = {
  radiation: review('radiation-review', 'Review radiation and received power', [
    item('half-power', 'pattern-cuts-and-beamwidth', 'A cut crosses half of its peak power at −18° and +21°. What is the half-power beamwidth?', ['18°', '39°', '21°'], 1, 'Subtract the lower crossing from the upper crossing. The beam spans 21° − (−18°) = 39°.'),
    item('realised-gain', 'directivity-gain-efficiency', 'A radiator has directivity 4, radiation efficiency 75% and |Γ| = 0.5. What is its realised gain as a linear ratio?', ['3', '1.5', '2.25'], 2, 'Radiation efficiency gives gain 4 × 0.75 = 3. The accepted fraction is 1 − |Γ|² = 0.75, so realised gain is 2.25.'),
    item('polarisation', 'polarisation-and-loss-factor', 'A circularly polarised wave reaches an ideal linearly polarised antenna. What fraction of the power available with matching polarisation is received?', ['One half', 'Zero', 'All of it'], 0, 'One component of the circular wave lies along the linear receiving axis. Its square is half the total wave power, a 3.01 dB loss.'),
  ]),
  'wire-and-patch': review('wire-and-patch-review', 'Review resonant radiators and feeds', [
    item('image-plane', 'dipoles-and-monopoles', 'Which comparison holds for an ideal quarter-wave monopole above an infinite conducting plane and its half-wave image dipole?', ['Same peak directivity', 'Twice the monopole’s radiation resistance for the dipole', 'Both radiate below the plane'], 1, 'At equal feed currents the upper half-fields agree. The dipole also radiates into the lower half-space, doubling radiated power and radiation resistance.'),
    item('patch-feed', 'patch-antennas', 'A patch measures 250 Ω at its radiating edge. Which change moves it toward 50 Ω at resonance?', ['Move the feed toward the centre', 'Increase cable length', 'Move the feed farther outside the patch'], 0, 'An inset toward the centre lowers the feed resistance by sampling a smaller voltage relative to the standing-wave current.'),
    item('cable-current', 'feeds-baluns-and-ground-planes', 'The pattern changes when you move the coax outside a balanced dipole. Which test addresses the likely mechanism?', ['Increase receiver bandwidth', 'Subtract 3 dB from the whole pattern', 'Add a common-mode choke and repeat the cut'], 2, 'Suppress current on the outside of the shield, then repeat the measurement with the same antenna geometry.'),
  ]),
  arrays: review('arrays-review', 'Review array spacing and weighting', [
    item('phase', 'array-factor-and-pattern-multiplication', 'A steered array factor peaks on the axis of collinear half-wave dipoles. What does pattern multiplication predict in that direction?', ['The total field is strongest', 'The total field equals the array factor', 'The total field has a null'], 2, 'The far field is the product of element field and array factor. A dipole has zero field along its wire, so the array-factor peak is nulled there.'),
    item('spacing', 'steering-and-grating-lobes', 'At a 30° scan, which tested spacing first permits a grating lobe?', ['0.5 λ', '0.75 λ', '0.6 λ'], 1, 'The first grating lobe enters visible space at d/λ = 1/(1 + sin 30°) ≈ 0.667. The 0.75 λ spacing exceeds it.'),
    item('taper', 'tapers-sidelobes-and-coupling', 'With array size and spacing fixed, what usually happens when the edge amplitudes are reduced?', ['The main beam widens and sidelobes drop', 'Both the beamwidth and sidelobes rise', 'The main beam narrows and the sidelobes stay fixed'], 0, 'Illuminating the edges less reduces the effective width contributing to the main lobe and can reduce sidelobes.'),
  ], 2),
  apertures: review('apertures-review', 'Review aperture illumination and reflector accuracy', [
    item('width', 'aperture-patterns-and-beamwidth', 'Double the width of a uniformly illuminated rectangular aperture with a visible first null at the starting width. Keep the wavelength fixed. What happens to the sine of the first-null angle in that cut?', ['It halves', 'It doubles', 'It stays fixed'], 0, 'The first null satisfies sin θ = λ/W for the uniform rectangular cut.'),
    item('horn', 'horn-antennas', 'An engineer enlarges a horn opening while keeping the flare short. Which check tests whether wavefront curvature could offset the gain expected from the larger opening?', ['Recalculate gain from area at fixed efficiency', 'Recalculate edge-to-centre phase error in each plane', 'Recheck the feed return loss at the design frequency'], 1, 'A short flare can leave a curved wavefront. A larger physical opening helps only if the fields add coherently in the wanted direction.'),
    item('surface', 'reflector-antennas', 'A dish has fixed root-mean-square (rms) surface error. What happens to its surface efficiency when the wavelength is halved?', ['It is unchanged', 'It improves', 'It falls'], 2, 'The Ruze exponent scales with the squared ratio of surface error to wavelength. Halving the wavelength makes that exponent four times more negative.'),
  ], 2),
  'guided-waves': review('guided-waves-review', 'Review lines, cutoff and dispersion', [
    item('cutoff', 'rectangular-waveguide-modes', 'At 10 GHz, which listed mode propagates in ideal air-filled WR-90?', ['TE20 only', 'TE10 only', 'TE10 and TE01'], 1, 'The TE10 cutoff is 6.557 GHz. TE20 and TE01 start at 13.114 and 14.754 GHz respectively.'),
    item('velocity', 'dispersion-impedance-and-cutoff-attenuation', 'A propagating mode has phase velocity 1.25 c in an ideal air-filled guide. What is its group velocity?', ['0.80 c', '1.25 c', '0.25 c'], 0, 'For the lossless air-filled guide the product vp vg is c². Divide by 1.25 c.'),
    item('single-conductor', 'lines-and-planar-media', 'Which structure can carry a TEM mode with a centre conductor and return conductor?', ['An empty rectangular guide', 'An empty circular guide', 'A coaxial line'], 2, 'The coax has two conductors across which voltage can be defined. A hollow single-conductor guide has no TEM mode.'),
  ]),
  'microwave-networks': review('microwave-networks-review', 'Review matching, power waves and reference planes', [
    item('transformer', 'matching-with-reactances-and-stubs', 'Which quarter-wave line impedance matches a real 100 Ω load to a 50 Ω line at the design frequency?', ['50 Ω', '70.7 Ω', '150 Ω'], 1, 'The line inverts the impedance as Zt²/ZL, so choose Zt = √(50 Ω × 100 Ω) ≈ 70.7 Ω.'),
    item('power-balance', 'scattering-parameters', 'With port 2 matched, |S11|² = 0.04 and |S21|² = 0.90. What fraction of incident power is neither reflected nor delivered to port 2?', ['4%', '10%', '6%'], 2, 'Subtract both fractions from unity. In a closed two-port the remaining 6% is dissipated.'),
    item('plane-shift', 'cascades-and-reference-planes', 'Move port 1 outward by an eighth wavelength on a lossless line matched to the port reference. How does the phase of S11 change?', ['−90°', '−45°', '+90°'], 0, 'The reflected wave traverses the added line twice. Each traversal adds −45°.'),
  ]),
  components: review('components-review', 'Review dividers, filters and resonators', [
    item('split', 'couplers-and-power-dividers', 'A matched divider sends 10 mW in and 5 mW to each matched load. What is the ideal input-to-each-output loss?', ['0 dB', '3.01 dB', '6.02 dB'], 1, 'Each output delivers half the input power, giving a 3.01 dB split even with no dissipative loss.'),
    item('ripple', 'filters-from-prototypes', 'Which prototype accepts passband ripple to obtain a steeper transition near the edge at the same order?', ['A resistive pad', 'Butterworth', 'Chebyshev type I'], 2, 'Chebyshev type I distributes equal ripple in the passband. A Butterworth response is maximally flat at low frequency.'),
    item('loaded-q', 'resonators-and-quality-factor', 'A single lightly damped 2 GHz resonance has 10 MHz full half-power bandwidth. What is the loaded Q?', ['200', '20', '0.005'], 0, 'Divide 2,000 MHz by 10 MHz to get a dimensionless loaded Q of 200.'),
  ]),
  measurement: review('measurement-review', 'Review calibration and antenna range checks', [
    item('cal-plane', 'calibration-and-error-correction', 'Where should open, short and load calibration standards be attached to measure the impedance at a cable’s far end?', ['At the far end of the same cable', 'At the instrument front panel', 'At the analyser’s unused port'], 0, 'The standard connection defines the corrected measurement plane. Attach the standards where the device will be measured.'),
    item('range', 'antenna-ranges-and-pattern-tests', 'A 1.0 m aperture is measured at a wavelength of 0.05 m. What range length follows from 2D²/λ?', ['20 m', '40 m', '2 m'], 1, 'Substituting D = 1.0 m and λ = 0.05 m gives 40 m. Alignment and reflections still need separate checks.'),
    item('reference', 'antenna-ranges-and-pattern-tests', 'Gain transfer with matched polarisation at common calibrated planes gives a reference realised gain of 14.5 dBi and a test antenna reading 6.2 dB higher. The combined expanded uncertainty of the test gain is 0.4 dB. A model at the same plane estimates realised gain of 20.9 dBi with negligible uncertainty. What is supported?', ['Gain is 21.1 dBi and agrees within uncertainty', 'Gain is 20.7 dBi and differs beyond uncertainty', 'Gain is 20.7 dBi and agrees within uncertainty'], 2, 'Add 6.2 dB to 14.5 dBi for 20.7 dBi realised gain. The 0.2 dB difference is smaller than the 0.4 dB expanded uncertainty for the comparison.'),
  ], 2),
  simulation: review('simulation-review', 'Review electromagnetic simulation evidence', [
    item('courant', 'meshes-grids-and-resolution', 'In the same one-dimensional vacuum model, what change keeps the Courant number fixed when you halve the cell size?', ['Double the time step', 'Halve the time step', 'Keep the time step fixed'], 1, 'The Courant number c Δt/Δx stays fixed if the time step and cell size change by the same factor.'),
    item('boundary', 'sources-ports-and-boundaries', 'What check helps identify a secondary pulse reflected by the edge of the simulated region?', ['Move the boundary and look for a timing change', 'Change the plotted colours', 'Double the reported material permittivity'], 0, 'Moving the boundary changes the return travel time of a boundary echo while preserving the first interface arrival.'),
    item('validation', 'is-the-simulation-credible', 'A refined mesh barely changes the predicted resonance but the calibrated measurement differs by 4%. What has the refinement established?', ['The measured value must be wrong', 'The model automatically predicts the real system', 'Numerical convergence evidence, with model and measurement causes still to check'], 2, 'Convergence addresses discretisation. Check geometry, materials, port planes and measurement uncertainty against the real device.'),
  ]),
};

export const capstone = {
  id: 'radio-telescope-front-end-review',
  revision: 2,
  title: 'Review a teaching radio telescope front end',
  description: 'Use a synthetic receiving system to check aperture gain, feed loss and the quality of bench and range evidence.',
  task: 'A university observatory is commissioning a 3.0 m reflector at 1.420 GHz with estimated aperture efficiency 0.60. Its feed has a 15 dB return loss, its linear polarisation is 30° from the polarisation of a linearly polarised test transmitter, and a 1 dB cable at 290 K precedes the low-noise amplifier. Use 40 K for antenna noise and 60 K for amplifier noise. Use matched stages for the noise-temperature estimate and keep the 15 dB feed return loss in the separate power ledger. Estimate gain, test polarisation loss, accepted power, the noise temperature referred to the feed, and the minimum distance for a conventional far-field pattern test. Propose one laboratory measurement and one simulation comparison with a reference plane and an acceptance criterion for each.',
  criteria: [
    'State the aperture efficiency and wavelength used and estimate peak gain near 30.8 dBi. Keep pattern, polarisation and port mismatch as separate terms with explicit reference planes.',
    'Account for 0.75 polarisation power factor in the test, 0.968 accepted fraction at the feed and about 190 K system noise referred to the antenna terminals, under the stated matched noise model.',
    'Use a range beyond about 85 m, or justify a calibrated near-field method. Include alignment, reflections and a repeat at a second distance or a suitable uncertainty check.',
    'Name a calibration plane for S11 and compare it with the same plane in the model. Set a tolerance justified by repeatability and compare at least two grid resolutions before attributing a discrepancy to hardware.',
  ],
  questions: [
    item('range', 'field-regions-and-far-field', 'Which straight test range first clears the 2D²/λ phase-distance rule for the 3 m dish at 1.420 GHz?', ['25 m', '60 m', '100 m'], 2, 'The wavelength is 0.211 m. The distance condition is about 18 m² / 0.211 m ≈ 85 m.'),
    item('noise', 'receive-noise-and-feed-loss', 'Under the matched-stage noise model, what antenna-referred system noise temperature follows from the 1 dB cable before the 60 K amplifier, with a 40 K antenna and a 290 K cable?', ['About 190 K', 'About 100 K', 'About 155 K'], 0, 'With linear loss L = 1.259, Tsys = 40 + (L − 1) × 290 + L × 60 ≈ 191 K. Each contribution is referred to the cable input.'),
    item('port-plane', 'calibration-and-error-correction', 'What makes a feed S11 trace directly comparable to a simulation?', ['The same reference impedance with the test cable included only in the measurement', 'The same reference impedance and feed plane over the same frequencies', 'The same feed plane with the original and transformed reference impedances mixed'], 1, 'Match the reference impedance and electrical plane and compare across the same frequencies.'),
    item('gain', 'reflector-antennas', 'What is the modelled peak gain for the 3.0 m dish at 60% aperture efficiency?', ['18.0 dBi', '33.0 dBi', '30.8 dBi'], 2, 'The aperture model gives 0.60 × (π × 3.0 m / 0.211 m)² ≈ 1,195, or 30.8 dBi.'),
  ],
};
