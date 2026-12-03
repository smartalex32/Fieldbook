import { item } from './lesson.js';

export const fieldCheck = {
  id: 'fields-and-waves-review',
  title: 'From flux to a wave measurement',
  questions: [
    item('coil', 'A uniform magnetic flux rises through a loop and then holds steady. When is electric circulation nonzero?',
      ['While the flux rises', 'Only while the flux holds', 'During the rise and the steady segment'],
      0, 'Faraday’s law responds to the time rate of change of magnetic flux.', 'maxwell-laws'),
    item('downstream', 'A 300 MHz plane wave travels in air. A second probe is 0.50 m downstream. Using the positive-time phase convention, what is the spatial phase change before wrapping?',
      ['−90°', '−180°', '+180°'],
      1, 'The wavelength is about 1.00 m and downstream distance subtracts phase. The shift is approximately −180° before wrapping.', 'waves-and-phase'),
  ],
};

export const boundaryCheck = {
  id: 'boundary-review',
  title: 'Plan a path around materials and edges',
  questions: [
    item('interface', 'A linear 300 MHz plane wave enters a stationary dielectric at normal incidence. In the second medium the phase speed is half that in air. Which wavelength and frequency should a path model use inside the dielectric?',
      ['About 0.50 m and 300 MHz', 'About 1.00 m and 150 MHz', 'About 0.50 m and 150 MHz'],
      0, 'Frequency is preserved at the interface. The wavelength is halved to about 0.50 m.', 'reflection-and-refraction'),
    item('clearance', 'A 1 km path has a midpoint obstruction. With frequency changing from 2.4 to 4.8 GHz in air, how does the first-zone radius change?',
      ['It falls to half', 'It stays the same', 'It falls to about 71%'],
      2, 'At fixed geometry the radius is proportional to the square root of wavelength. Doubling frequency multiplies it by 1/√2.', 'diffraction'),
  ],
};

export const lineCheck = {
  id: 'guided-signals-review',
  title: 'Trace the load through the feed',
  questions: [
    item('rotation', 'A 100 Ω load terminates a lossless 50 Ω line. The input plane is a quarter guided wavelength away. Which input impedance and reflection magnitude apply?',
      ['100 Ω and 1/3', '25 Ω and 1/3', '50 Ω and 0'],
      1, 'The line inverts impedance to 50²/100 = 25 Ω. The reflection rotates by 180° but keeps its magnitude.', 'smith-chart'),
    item('transformer', 'Which change would match a resistive 100 Ω load to a 50 Ω feed at one design frequency?',
      ['Insert a lossless 50 Ω quarter-wave section', 'Insert a lossless 100 Ω half-wave section', 'Insert a lossless 70.7 Ω quarter-wave section'],
      2, 'The geometric-mean section gives (70.7 Ω)²/(100 Ω) ≈ 50 Ω.', 'impedance-matching'),
  ],
};

export const antennaCheck = {
  id: 'antenna-review',
  title: 'Interpret the antenna specification',
  questions: [
    item('pattern', 'An ideal short vertical dipole is measured at equal distance and matched polarisation. Which direction has more power?',
      ['More power 45° from the dipole axis.', 'More power perpendicular to the dipole axis.', 'Equal power in both directions.'],
      1, 'The short dipole has sin²θ power. At these angles the response is 0.5 and 1 of peak, respectively.', 'antenna-radiation'),
    item('realised-gain', 'Antenna directivity is 10 in the link direction, radiation efficiency is 0.80 and |Γ| is 0.50. What is the realised linear gain?',
      ['4.0', '6.0', '8.0'],
      1, 'Ordinary gain is 10 × 0.8 = 8. Mismatch multiplies it by 1 − 0.5² = 0.75, giving 6.', 'antenna-gain'),
  ],
};

export const linkCheck = {
  id: 'civil-links-review',
  title: 'Distinguish path power and receiver margin',
  questions: [
    item('link-shift', 'At fixed gain and frequency, a baseline has 8 dB of margin. Distance doubles with all other terms fixed. What is the new free-space margin?',
      ['About 2 dB', 'About 5 dB', 'About 14 dB'],
      0, 'Doubling distance adds about 6 dB path loss and removes the same amount of margin.', 'link-budgets'),
    item('reflection-shift', 'At one frequency a secondary path adds in phase. Geometry changes its excess path length by half a wavelength without changing reflection phase. How do the paths now combine?',
      ['They remain in phase', 'They add as unrelated powers', 'They are now in opposition'],
      2, 'A half wavelength changes relative phase by π radians. The resulting cancellation depends on the two amplitudes.', 'propagation-paths'),
  ],
};

export const instrumentCheck = {
  id: 'receiver-instruments-review',
  title: 'Test a receiver prediction',
  questions: [
    item('band-change', 'Bandwidth increases from 0.5 MHz to 2 MHz. With noise figure and required signal-to-noise ratio held fixed, how does noise-limited sensitivity change?',
      ['It requires about 3 dB more input', 'It requires about 6 dB more input', 'It requires about 12 dB more input'],
      1, 'Four times the noise power adds 6.02 dB to the minimum input level.', 'receivers-and-noise'),
    item('test-chain', 'A new filter is suspected of adding 3 dB loss before the first amplifier. Which bench measurement directly estimates its matched forward loss?',
      ['Measure S₁₁ using a calibrated VNA', 'Read a spectrum analyser with its input terminated', 'Measure S₂₁ using a calibrated VNA'],
      2, 'A two-port transmission sweep measures forward magnitude at the filter planes. S₁₁ measures reflection.', 'rf-measurement'),
  ],
};

export const capstone = {
  id: 'rooftop-telemetry-capstone',
  title: 'Qualify a rooftop telemetry link',
  description: 'The scored items check three baseline calculations. Use the project criteria to review the full link argument and measurement plan.',
  task: [
    'A rooftop gateway collects weather observations over a **2.4 GHz, 2.0 km** line-of-sight path. Use 20 dBm transmitter output, 6 dBi directional gain per antenna, 3 dB combined additional loss, 1 MHz equivalent noise bandwidth, 290 K source temperature, 5 dB receiver noise figure and 13 dB required signal-to-noise ratio. The antennas are matched and aligned in the baseline.',
    'Produce a reproducible worksheet with the input values, vacuum-speed approximation for air, wavelength, midpoint first Fresnel radius, free-space path loss, receiver power, sensitivity and margin. A roof lies 4.0 m below the centre ray at the midpoint. Record what that geometry supports and what further evidence would quantify the loss.',
    'Repeat the budget for 12 dB more path loss and a 45° relative linear polarisation rotation. Then try halving the noise bandwidth and state the condition under which that change is usable. Compare the predictions with the link lab. The lab has no polarisation control. Combine the baseline 3 dB, additional path loss of 12 dB and polarisation loss of about 3.01 dB. Enter 18 dB in the lab and retain the unrounded sum in the worksheet.',
    'Write a verification plan for measuring the antenna input reflection and for repeating a receive-level survey. Include the calibration plane, instrument, settings, repeat runs and how you would interpret a discrepancy between the ledger and the survey.',
  ].join('\n\n'),
  criteria: [
    'All quantities carry units and reference planes. One row shows the wavelength, midpoint radius and why intrusion alone gives no measured loss.',
    'The baseline and scenario ledgers reproduce from the written equations. The scenario counts 12 dB extra loss and 3.01 dB polarisation loss once each.',
    'The bandwidth comparison keeps the assumed signal and receiver criterion explicit and reports the change in the noise floor separately from received power.',
    'The plan distinguishes reflection at the antenna connector from receive level over the path. It documents a calibration check, antenna orientation, instrument settings and repeated observations.',
  ],
  questions: [
    item('baseline', 'What baseline received level should the worksheet show to the nearest decibel?',
      ['−71 dBm', '−77 dBm', '−89 dBm'],
      1, 'Free-space loss is about 106 dB. The ledger gives 20 + 6 + 6 − 3 − 106 ≈ −77 dBm.', 'link-budgets'),
    item('midpoint', 'Which midpoint radius and clearance conclusion follow from the given geometry?',
      ['About 5.6 m, with the roof inside the zone', 'About 7.9 m, with the roof outside the zone', 'About 7.9 m, with the roof inside the zone'],
      2, 'The radius is √[(0.125 m)(1,000 m)(1,000 m)/(2,000 m)] ≈ 7.9 m. The 4.0 m clearance is smaller than that radius.', 'diffraction'),
    item('scenario', 'With the additional path loss and polarisation rotation, what margin remains at the original 1 MHz bandwidth, to the nearest decibel?',
      ['4 dB', '7 dB', '19 dB'],
      0, 'Receive level falls to about −92 dBm after 12 dB extra path loss and 3.01 dB polarisation loss. Sensitivity is about −96 dBm.', 'receivers-and-noise'),
  ],
};
