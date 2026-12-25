import { check, concept, math, practice } from './lesson.js';
import { calibration, diffractionSource, freeSpace, mit, multipath, network, noise, receiver, si, spectrum, vt } from './sources.js';

export const propagation = {
  id: 'propagation-paths',
  title: 'Propagation, multipath and fading',
  summary: 'Explain how two arrivals can make a received signal weaker, and decide when a clear-path model is enough.',
  outcome: 'Predict the effect of a path phase change and choose a measurement that can distinguish propagation mechanisms.',
  minutes: 15,
  prerequisites: ['the-parts-of-a-radio-link', 'diffraction', 'reflection-and-refraction', 'antenna-radiation'],
  figureAfter: 'Add paths as complex amplitudes',
  conceptFigures: { 'Start with an unobstructed path': 'ways-to-arrive', 'Separate a narrowband fade from a delayed copy': 'narrow-and-wide-signals' },
  lab: 'two-path-fade',
  labPrompt: 'The echo has 0.7 of the direct amplitude at 2.4 GHz. Raise Extra path length from 0 to 6.25 cm and watch the two arrows turn against each other. Then tick Reflection flips the echo and see where the deepest fade moves.',
  labModelNote: 'Both copies are the same steady tone with a fixed phase relation, and the receiver takes both equally well. A wideband signal would not fade as a whole.',
  intuition: 'Move a small receiver along a corridor. The reported power may fall sharply and recover a few centimetres later even though its distance from the transmitter barely changes.',
  concepts: [
    concept('Start with an unobstructed path', 'Propagation is the travel of an electromagnetic wave through its environment. Free space models a clear path without absorption or reflections. With fixed antenna pointing, received far-field power from a direct path falls by a factor of four when distance doubles.\n\nNear buildings or the ground, the receiver can also see reflected, refracted, scattered or diffracted paths. Scattering sends a wave off a rough or small object in many directions. A lossy dielectric or conductor can absorb power. In a good conductor, skin effect concentrates alternating current near the surface, one source of frequency-dependent cable loss.'),
    concept('Add paths as complex amplitudes', math`Multipath is reception of copies of a signal over different paths. For a steady tone with a stable phase relationship, each path contributes a complex amplitude. Add those amplitudes as arrows with size and phase before calculating power. Two equal arrows pointing opposite ways sum to zero, even though each path alone delivers power. A path difference \(\Delta d\) in metres gives a relative propagation phase \(-2\pi\Delta d/\lambda\) radians for wavelength \(\lambda\) in metres. Include the reflection phase separately and use the wavelength of the path medium.

For two paths with voltage amplitudes \(A_1,A_2\) in volts and total relative phase \(\Delta\phi\) in radians, power into the same real receiver impedance is proportional to \(A_1^2+A_2^2+2A_1A_2\cos\Delta\phi\). The last term is what makes the sum swing between strong and weak. Equal-amplitude copies with half-cycle separation cancel in this ideal single-tone model.`),
    concept('Separate a narrowband fade from a delayed copy', 'Fading is a change in received signal strength due to the propagation conditions. With several delayed copies, net phase can change substantially across a wide signal’s bandwidth, the span of frequencies it occupies.\n\nA narrowband model treats the composite path gain as approximately constant across the signal. A wider signal may show frequency-selective fading, with some frequencies weakened more than others.\n\nRecord position, frequency and antenna orientation when comparing measurements. A reproducible spatial pattern supports a multipath hypothesis; a similar loss at all positions calls for checking antenna alignment, cable loss and calibration too.'),
  ],
  examples: [{ title: 'Quantify a two-path fade', text: 'At 2.4 GHz in air, λ ≈ 0.125 m. A path difference of 0.0625 m supplies a half turn. With no extra reflection phase and a secondary amplitude 0.7 times the direct amplitude, the total amplitude is 0.30 times direct. Received power is 0.30² = 0.09 times direct power in the same impedance.' }],
  questions: [
    practice('Use the same total phase difference of 180°, but secondary amplitude 0.4 times the direct amplitude. How much power remains relative to the direct path alone?', 'The residual amplitude is 1 − 0.4 = 0.6 times direct, so the power ratio is 0.6² = 0.36.'),
    practice('An extra half cycle of reflection phase is added to a half-cycle path difference. Do the two paths now add or cancel?', 'The total relative phase is a full turn modulo phase, so the two voltages add constructively.'),
  ],
  takeaways: 'Estimate a direct-path baseline and account for other paths in phase before calculating power.',
  knowledgeCheck: check('propagation-paths', 'Diagnose a fade', 'Which change directly shifts the phase of a steady reflected copy relative to the direct wave?', ['Changing the excess path length', 'Renaming the receiver level units', 'Averaging the same stable power samples'], 0, 'Phase depends on excess travel distance in wavelengths and any interface phase.'),
  sources: [vt('II', 'chs. 3–5, Lossy media, imperfect conductors and boundaries'), freeSpace, multipath, diffractionSource],
};

export const budget = {
  id: 'link-budgets',
  title: 'Free-space link budgets and margin',
  summary: 'Track power gains and losses from one named point to another and calculate how much power the receiver has to spare.',
  outcome: 'Calculate received power and identify assumptions behind a civil line-of-sight link budget.',
  minutes: 15,
  prerequisites: [propagation.id, 'antenna-gain'],
  figureAfter: 'Spreading and capture combine',
  conceptFigures: { 'Use dBm for a power level and dB for a ratio': 'power-scale', 'Margin is specific to a receiver requirement': 'level-diagram' },
  lab: 'link-budget',
  labPrompt: 'At 2.4 GHz, move Distance from 1 km to 2 km. Compare received power and noise. Then halve Noise bandwidth from 1 MHz to 0.5 MHz and see which readouts change and which stay fixed.',
  labModelNote: 'The receiver model uses 290 K source noise and fixed noise figure. The receiver unit explains how bandwidth and noise figure set the displayed sensitivity.',
  intuition: 'A water utility needs to know whether a hillside sensor can reach a rooftop gateway. The baseline ledger follows power from transmitter output to receiver input.',
  concepts: [
    concept('Spreading and capture combine', math`As a radio wave spreads, less of its power crosses a given area. The Friis transmission equation uses that spreading and the gains of both antennas to predict received power for a clear far-field path in free space with aligned polarisation.\[P_r=P_tG_tG_r\left(\frac{\lambda}{4\pi d}\right)^2.\]\(P_t\) is accepted transmitter-antenna power in watts, \(P_r\) is available receiver-antenna power in watts for a conjugately matched load, \(G_t,G_r\) are directional gains as linear ratios, and \(d,\lambda\) are distance and wavelength in metres. The bracket squared combines the spreading with the wavelength part of the receive antenna’s catching area.

Free-space path loss is \(L_{\rm fs}=20\log_{10}(4\pi d/\lambda)\) in decibels. Holding both gains fixed, doubling either distance or frequency adds about 6.02 dB. A frequency comparison with fixed physical antennas also needs their gain changes.`),
    concept('Use dBm for a power level and dB for a ratio', math`Power in dBm is \(10\log_{10}(P/(1\,\mathrm{mW}))\) for power \(P\) in watts. For example 0 dBm is 1 mW and 20 dBm is 100 mW. A power gain or loss in decibels (dB) uses ten times the log of the unitless power ratio. A voltage ratio across equal real impedances uses twenty times the log of its amplitude magnitude, because power then scales as voltage squared.

At a real equipment reference, start from transmit power in dBm. Add directional gains in dBi and subtract feed, path, polarisation and other losses as positive dB terms. When using realised gains, account only for additional losses beyond their reference planes.

Effective isotropic radiated power (EIRP) is the transmit antenna’s accepted power times directional gain in the specified direction, expressed as a level if converted to dBm.`),
    concept('Margin is specific to a receiver requirement', 'Receiver sensitivity is a minimum input power for a specified bandwidth, operating mode and performance criterion. Link margin in dB is predicted receiver input level minus sensitivity at the same plane.\n\nPositive margin in a nominal model can absorb additional losses up to that amount before reaching the receiver criterion. Availability over time also depends on fading, obstruction and interference. State whether extra terms are measured losses, conservative allowances or scenario assumptions.'),
  ],
  examples: [{ title: 'Budget a civil line-of-sight link', text: 'At 2.4 GHz in air, λ ≈ 0.125 m. Over 1.00 km, free-space loss is 20 log₁₀(4π × 1,000 m / 0.125 m) ≈ 100.05 dB. Start from 20 dBm, add 6 dBi at each end and subtract 3 dB combined additional losses. Receiver input is about −71.05 dBm. Against a specified −96 dBm threshold the margin is 24.95 dB.' }],
  questions: [
    practice('The same antennas and losses apply at twice the distance. What changes in the ledger?', 'Path loss grows by 20 log₁₀ 2 ≈ 6.02 dB. The predicted input becomes −77.07 dBm and margin against −96 dBm falls to 18.93 dB.'),
    practice('A site survey identifies an additional 8 dB obstruction loss at the new distance. What is the revised input?', 'Subtract 8 dB once from −77.07 dBm. The new input prediction is −85.07 dBm, with the obstruction loss reported separately from free-space spreading.'),
  ],
  takeaways: 'Keep powers and ratios distinct, identify the reference planes and include each loss once.',
  knowledgeCheck: check('link-budgets', 'Read the link margin', 'Predicted receiver input is −83 dBm and sensitivity is −92 dBm. What is the margin?', ['−9 dB', '9 dB', '9 dBm'], 1, 'Subtract the threshold from the predicted power. A difference between power levels is a ratio in dB.'),
  sources: [mit('L17 and L19, Antenna gain and wireless links'), vt('II', 'ch. 10, Friis Transmission Equation'), freeSpace],
};

export const receivers = {
  id: 'receivers-and-noise',
  title: 'Receivers, noise and sensitivity',
  summary: 'Estimate a thermal noise floor and explain why early losses and strong signals matter.',
  outcome: 'Predict noise-limited sensitivity from bandwidth, noise figure and required signal-to-noise ratio.',
  minutes: 16,
  prerequisites: ['what-a-radio-receiver-measures', budget.id],
  figureAfter: 'Follow the receiver chain',
  conceptFigures: {
    'Noise power is a bandwidth statement': 'noise-by-bandwidth',
    'Convert a decibel ratio before adding linear factors': 'decibels-to-ratios',
    'Early gain makes later noise less important': 'cascade-share',
  },
  lab: 'receiver-sensitivity',
  labPrompt: 'Start with the amplifier at the antenna and a 3 dB cable after it. Tick Cable comes first and compare the noise figure and the weakest usable signal. Then halve Noise bandwidth from 1 MHz to 0.5 MHz.',
  labModelNote: 'The cable is at 290 K, so its noise figure equals its loss. The amplifier has a noise figure of 1 dB and the later electronics 8 dB, and the signal must be 13 dB above the noise.',
  intuition: 'A telemetry receiver needs to hear a weak signal in a narrow channel. A wider filter passes more noise, while a filter ahead of the first amplifier can also protect against overload.',
  concepts: [
    concept('Follow the receiver chain', 'An input filter admits the desired radio band and rejects energy outside it. A low-noise amplifier (LNA) raises weak signals while adding as little noise as practical. A mixer combines the incoming waveform with a local oscillator (LO), an internal reference tone, to translate the desired band to a lower intermediate frequency (IF) or to baseband around zero frequency.\n\nA filter limits the band before an analogue-to-digital converter (ADC) samples it. Sampling can fold signals from outside the band into it, which is called aliasing. The Digital Signal Processing course covers it.\n\nA sufficiently strong unwanted signal can cause gain compression, where output stops increasing proportionally with input. Nonlinearity can also create new spectral components. An amplifier that improves sensitivity for a weak signal can reduce headroom for strong ones.'),
    concept('Noise power is a bandwidth statement', math`At ordinary radio frequencies a matched thermal source delivers available noise power \(P_n=k_BT_0B_n\). Here \(P_n\) is in watts, \(k_B=1.380649\times10^{-23}\) J/K, \(T_0\) is source temperature in kelvin and \(B_n\) is equivalent noise bandwidth in hertz.

Equivalent noise bandwidth is the width of a rectangular filter with the same peak gain and integrated response to white noise. At the standard noise-figure reference temperature of 290 K, this noise is about −173.98 dBm per hertz.

Signal-to-noise ratio (SNR) is signal power divided by noise power. Noise factor \(F_n\) is the ratio of input SNR to output SNR for the reference source. Noise figure is \(\mathrm{NF}=10\log_{10}F_n\) in dB. An ideal receiver that adds no noise has a factor of 1 and a figure of 0 dB.

With a 290 K source, the equivalent input noise floor is the source noise level plus noise figure. In this model sensitivity equals that floor plus the required SNR in dB for the chosen criterion. Other source temperatures, external interference and hardware limits require separate accounting.`),
    concept('Convert a decibel ratio before adding linear factors', math`A power ratio displayed as \(x\) dB means \(10\log_{10}(\text{ratio})=x\). Divide the display by ten and raise ten to that power. A bench amplifier with 20 dB power gain has linear gain \(10^{20/10}=100\). Noise figures of 3.01 dB and 6.02 dB give noise factors about \(10^{0.301}=2\) and \(10^{0.602}=4\). These are unitless ratios. A reading in dBm instead compares an absolute power with 1 mW.`),
    concept('Early gain makes later noise less important', math`For two matched stages in cascade, with compatible noise bandwidths, the Friis noise relation is \(F_{\rm total}=F_1+(F_2-1)/G_1\), where \(F_1,F_2\) are linear stage noise factors and \(G_1\) is first-stage power gain as a linear ratio. Factors and gain in this formula are unitless, so convert dB values first.

Using the bench amplifier and noise factors above, the total is 2 + (4 − 1)/100 = 2.03, or 10 log₁₀(2.03) ≈ 3.08 dB. The second-stage contribution is small because it is referred through the first stage’s gain.

A passive loss at 290 K ahead of the LNA lowers signal and contributes a noise figure equal to its insertion loss. The same loss after substantial gain has a smaller input-referred noise contribution.`),
  ],
  examples: [{ title: 'Compute a thermal-limited threshold', text: 'Use 290 K, 1.0 MHz noise bandwidth, 5 dB noise figure and 13 dB required SNR. The thermal floor is 10 log₁₀[(1.380649 × 10⁻²³ J/K)(290 K)(10⁶ Hz)/(1 mW)] ≈ −113.98 dBm. Add 5 dB to get −108.98 dBm input-referred noise, then 13 dB for −95.98 dBm sensitivity.' }],
  questions: [
    practice('Halve the noise bandwidth and hold the signal power, required SNR and noise figure fixed. How does sensitivity change?', 'Noise power halves, a change of −3.01 dB. Sensitivity improves from −95.98 to about −98.99 dBm if the narrower filter still passes the required signal.'),
    practice('Stage one has 10× power gain and noise factor 2. Stage two has noise factor 5. Find the cascade noise figure.', 'The total factor is 2 + (5 − 1)/10 = 2.4. The noise figure is 10 log₁₀(2.4) ≈ 3.80 dB. Adding the individual dB figures would miss the weighting by first-stage gain.'),
  ],
  takeaways: 'Specify bandwidth, source temperature, noise figure and performance criterion with a sensitivity. Early gain trades noise performance against strong-signal headroom.',
  knowledgeCheck: check('receivers-and-noise', 'Scale noise with bandwidth', 'At fixed noise temperature, by how much does four times the noise bandwidth raise the thermal floor?', ['3.01 dB', '6.02 dB', '12.04 dB'], 1, 'Thermal noise power scales linearly with bandwidth, so the change is 10 log₁₀ 4.'),
  sources: [receiver, noise, si],
};

export const measurement = {
  id: 'rf-measurement',
  title: 'RF instruments and measurement evidence',
  summary: 'Choose a suitable instrument, put the measurement plane at the device, and document a repeatable bench check.',
  outcome: 'Distinguish scattering, spectrum and power measurements and describe a calibration and verification workflow.',
  minutes: 15,
  prerequisites: [receivers.id, 'smith-chart', 'antenna-radiation'],
  figureAfter: 'Choose the instrument for the quantity you need',
  conceptFigures: { 'Move the plane by calibration': 'calibration-plane', 'Bandwidth and controls affect displayed evidence': 'two-filter-widths' },
  intuition: 'A cable and an antenna return a different reflection after a technician replaces the test lead. The rerun needs evidence that places the change at the device or at the measurement setup.',
  concepts: [
    concept('Choose the instrument for the quantity you need', 'A vector network analyser (VNA) sends a known stimulus and measures magnitude and phase versus frequency. Scattering parameters, or S-parameters, describe outgoing waves divided by incident waves with specified port references. A port is a connector where waves can enter or leave the device.\n\nWith port 2 terminated at the reference impedance, S₁₁ is reflection at port 1 and S₂₁ is forward transmission from port 1 to port 2. For equal real reference impedances, squared magnitudes give the corresponding power ratios.\n\nA spectrum analyser measures input signal level versus frequency over a chosen span. A calibrated power meter and suitable sensor measure power at the sensor and can provide an independent absolute level check.'),
    concept('Move the plane by calibration', 'Calibration compares measurements with known standards and estimates systematic instrument errors. For a one-port VNA measurement, attach known open, short and matched-load standards at the plane where the device will connect.\n\nA two-port procedure additionally characterises transmission through a known connection. Recheck with a known verification device and keep cable position and connections stable.\n\nA port extension can compensate delay in a simple run. A full error correction also accounts for other systematic effects such as reflection tracking and directivity, the instrument’s ability to separate incident and reflected waves. Repeat connections to estimate a component of measurement uncertainty.'),
    concept('Bandwidth and controls affect displayed evidence', 'A spectrum analyser’s resolution bandwidth (RBW) is the bandwidth of its measurement filter, which sets how closely spaced tones can be separated along with filter shape. A narrower RBW reduces the noise admitted to each reading and can require a longer sweep.\n\nTo compare integrated signal power, document span, RBW, detector, attenuation and calibration. In a pattern sweep, also log frequency, distance, angle, reference polarisation and the measured quantity.\n\nA calibrated S₁₁ tells how much power returns at the feed. An over-the-air comparison measures the radiated response relative to a specified power reference. State whether that reference is incident or accepted power at the feed.'),
  ],
  examples: [{ title: 'Explain an antenna bench reading', text: 'At the calibrated 50 Ω feed plane the VNA displays 20 log₁₀|S₁₁| = −14 dB at 2.4 GHz. The amplitude ratio is 10^(−14/20) ≈ 0.200, and the reflected fraction is about 0.0398. A far-field substitution against a reference with known realised gain, under the same geometry and polarisation and with feed-incident power as the reference, reports realised gain. To report gain relative to accepted power, add −10 log₁₀(1 − 0.0398) ≈ 0.176 dB to the measured realised gain. When the link budget uses realised gain, that figure already includes feed mismatch. The port reading alone cannot supply gain.' }],
  questions: [
    practice('A measured cable has S₂₁ magnitude −3 dB in a matched 50 Ω test. What is the output-to-input power ratio?', 'The power ratio is 10^(−3/10) ≈ 0.50. The corresponding amplitude ratio is 10^(−3/20) ≈ 0.71.'),
    practice('The VNA measured an antenna through a test lead, and a colleague changes that lead after calibration. What repeatable check should you request?', 'Re-establish the calibration plane at the antenna connector with known standards, verify it with a known load, then repeat the sweep without moving the lead. Save both traces with the calibration and setup details.'),
  ],
  takeaways: 'Choose the tool by the observable. Attach power references, calibration plane and repeatability evidence to the results.',
  knowledgeCheck: check('rf-measurement', 'Choose a bench instrument', 'Which instrument measures the phase of a filter’s forward transmission against its own swept stimulus?', ['A power meter', 'A spectrum analyser', 'A vector network analyser'], 2, 'A calibrated VNA measures complex S₂₁ with a known stimulus and matched output reference.'),
  sources: [network, calibration, spectrum, mit('L17–L20, Receiving antennas and radiation')],
};
