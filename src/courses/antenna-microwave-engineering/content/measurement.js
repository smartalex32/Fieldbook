import { lesson, reading } from './lesson.js';
import { balanis, constants, ieee149, keysightErrors, keysightTimeDomain, keysightVna, pozar } from './sources.js';

export const measurement = [
  reading({
    id: 'how-a-number-earns-trust',
    title: 'How a number earns trust',
    summary: 'Separate what an instrument shows from what the device under test actually does.',
    minutes: 5,
    intuition: 'Weigh yourself in heavy boots and the scale is honest, but the number is not your weight. Weigh the boots alone and you can subtract them. Calibration does this for cables and connectors.',
    figureAfter: 'The screen is not the part',
    conceptFigures: { 'Two kinds of error': 'two-kinds-of-error' },
    relevance: 'Bench habits for RF are in [RF & EM Engineering · RF measurement](#course/rf-electromagnetic-engineering/rf-measurement).',
    concepts: [
      ['The screen is not the part', 'A network analyser shows a trace. The trace is the part plus the cables, the connectors, the adapters and the analyser’s own imperfections. A cable that moves changes the phase. A worn connector adds a reflection. A source with leakage adds a signal that was never in the part.\n\nThe trace becomes evidence about the part once the instrument’s contribution is removed or given a stated bound.'],
      ['Two kinds of error', 'A systematic error repeats the same way each time, for example a constant leakage. It can be measured and removed by calibration.\n\nA random error changes from sweep to sweep, for example noise or connector repeatability. Averaging and a narrower bandwidth reduce it, and some always remains. A good measurement states both kinds as a bound.'],
      ['Where the unit goes', 'The unit first shows how a network analyser forms its numbers. It then shows how calibration solves for its systematic errors with known standards. Last, it applies the same thinking to an antenna range, where the extra error is the room and the geometry.'],
    ],
    sources: [ieee149('Section on measurement uncertainty'), keysightErrors, keysightVna],
  }),
  lesson({
    id: 'network-analyser-measurements',
    title: 'What a network analyser measures',
    summary: 'Explain how a vector network analyser forms S-parameters and estimate its noise floor and time-domain distance scales.',
    minutes: 12,
    figureAfter: 'A ratio of waves',
    conceptFigures: { 'Noise and dynamic range': 'noise-floor-and-bandwidth', 'Time-domain view': 'echoes-in-time' },
    prerequisites: ['how-a-number-earns-trust', 'cascades-and-reference-planes'],
    relevance: 'Refresh [RF & Electromagnetic Engineering · RF measurement](#course/rf-electromagnetic-engineering/rf-measurement) for a bench overview.',
    intuition: 'Choosing the right bandwidth and number of points can be the difference between a clean trace and a trace that hides a 50 dB feature.',
    outcome: 'Choose sweep settings from a dynamic-range and distance-resolution requirement.',
    concepts: [
      ['A ratio of waves', 'A vector network analyser (VNA) applies a swept signal to one port and measures the wave that goes in, the wave reflected and the wave transmitted, using directional couplers and receivers that keep phase. Each S-parameter is a ratio of two of these measurements, such as $b_1/a_1$.\n\nBecause it is a ratio and the phase is kept, the result is complex and stays valid even when the source amplitude drifts. The analyser shows magnitude in decibels, phase, or the reflection on a Smith chart.'],
      ['Noise and dynamic range', 'The noise floor is set by the receiver’s intermediate-frequency (IF) bandwidth. Reducing the IF bandwidth by a factor of ten lowers the noise floor by 10 dB and lengthens the sweep by about ten.\n\nThe dynamic range is the span between the highest level the receiver tolerates and the noise floor. A measurement of a 60 dB filter stopband needs a floor well below the stopband level, and the source power should not overload the receiver.'],
      ["Time-domain view", "The analyser can convert its complex frequency samples into a response against time delay with an inverse Fourier transform. Each reflection along a cable then shows up as a peak at its delay, and the delay gives its distance.\n\nIn a reflection measurement the wave travels to the discontinuity and back, so $v/(2B)$ is a nominal distance scale, with wave speed $v$ in metres per second and span $B$ in hertz. Each peak has a finite width, and two reflections closer than that width merge.\n\nThe width depends on the analyser’s mode and on the window, a smoothing function applied to the samples to reduce ripples around each peak. In the common bandpass mode with the normal window, a peak is about $1.95/B$ seconds wide, or $1.95v/(2B)$ metres.\n\nWith frequency steps of $\\Delta f$ the time response repeats every $1/\\Delta f$ seconds. Reflections farther than $v/(2\\Delta f)$ fold back on top of nearer ones, an effect called aliasing.\n\nTime gating keeps only a chosen stretch of the time response, so you can remove an unwanted reflection and transform the rest back to frequency."],
    ],
    examples: [["Choosing settings", "A VNA has a noise floor of −110 dBm at 1 kHz IF bandwidth. At 100 Hz the floor is −120 dBm and the sweep takes about ten times longer. A 2 GHz span in air gives the nominal reflection scale $v/(2B) = 75$ mm. The peak width with the normal bandpass window is $1.95/B = 0.975$ ns, or about 146 mm of reflection distance. With 201 evenly spaced points, $\\Delta f = 10$ MHz and reflections up to $v/(2\\Delta f) = 15$ m away appear without aliasing."]],
    questions: [
      ['A cable has velocity factor 0.66. What is the nominal reflection-distance scale for a 4 GHz span, and what width does the normal-window bandpass impulse give?', '$v = 0.66 \\times 299.8\\times10^6 = 197.9\\times10^6$ m/s. $\\Delta d = 197.9\\times10^6/(2 \\times 4\\times10^9) = 24.7$ mm. The bandpass impulse response width corresponds to $1.95(24.7) = 48.2$ mm.'],
      ['A sweep covers 0.5 to 4.5 GHz with 801 points through a cable of velocity factor 0.7. How far can you see before the time response repeats?', '$\\Delta f = 4\\times10^9/800 = 5$ MHz. The distance is $0.7 \\times 299.8\\times10^6/(2 \\times 5\\times10^6) = 21.0$ m.'],
    ],
    sources: [keysightVna, keysightTimeDomain, pozar('§4.3, S-parameter measurements'), keysightErrors],
  }),
  lesson({
    id: 'calibration-and-error-correction',
    title: 'Calibration and error correction',
    summary: 'Solve the three error terms of a one-port measurement from a short, an open and a load, and bound what is left.',
    minutes: 14,
    figureAfter: 'Three error terms',
    conceptFigures: { 'Short, open and load': 'three-standards', 'What is left after calibration': 'what-is-left' },
    prerequisites: ['network-analyser-measurements'],
    intuition: 'Calibration moves the measurement plane from the analyser’s front panel to the end of the test cable, and the standards you use decide how far you can trust the result.',
    outcome: 'Compute the error terms from three standards, correct a raw reading and state what limits the corrected result.',
    lab: 'calibration',
    labOptions: { initialDevice: 20, initialDirectivity: -30, initialSourceMatch: -20 },
    labPrompt: 'Set the device return loss to 20 dB with a directivity of −30 dB and an ideal load. Read how much the raw reading varies with the phase of the device, then the corrected reading. Switch the load to 40 dB return loss and read the remaining ripple. Then lower the directivity to −40 dB and compare the raw ripple.',
    labModelNote: 'The short and open are ideal. Source match and directivity have fixed phases. The model has no noise or drift, so only the load imperfection leaves an error.',
    concepts: [
      ['Three error terms', 'For a reflection measurement, the analyser’s test port adds three errors. Directivity $e_{00}$ is the part of the source wave that leaks straight to the receiver.\n\nReflection tracking $e_{10}e_{01}$ is the gain and phase of the path to the device and back. Source match $e_{11}$ is the part of the device’s reflection that bounces off the test port and returns to the device.\n\nFor a device reflection $\\Gamma$ the raw reading is $$\\Gamma_\\mathrm{m} = e_{00} + \\frac{e_{10}e_{01}\\,\\Gamma}{1 - e_{11}\\Gamma}$$ All terms are complex and depend on frequency.'],
      ['Short, open and load', 'Measure a short ($\\Gamma = -1$), an open ($\\Gamma = +1$) and a matched load ($\\Gamma = 0$). The load reading gives the directivity directly, $e_{00} = m_\\mathrm{L}$.\n\nWith $a = m_\\mathrm{O} - e_{00}$ and $b = m_\\mathrm{S} - e_{00}$, the source match is $e_{11} = (a+b)/(a-b)$ and the tracking is $e_{10}e_{01} = -2ab/(a-b)$. A raw reading is then corrected by $\\Gamma = (\\Gamma_\\mathrm{m} - e_{00})/\\left(e_{10}e_{01} + e_{11}(\\Gamma_\\mathrm{m} - e_{00})\\right)$.'],
      ["What is left after calibration", "Imperfect standards, connector repeatability and cable drift leave residual error. An unmodelled load with return loss $R$ dB contributes a leakage term of roughly $10^{-R/20}$ in reflection amplitude. A device reflection of similar size is hard to distinguish from that leakage.\n\nTwo-port short–open–load–through (SOLT) and through–reflect–line (TRL) calibrations also characterise transmission errors. Verify the calibration with a separate known device."],
    ],
    examples: [['The effect of directivity', 'A device with 20 dB return loss has $|\\Gamma| = 0.1$. With a directivity of −30 dB, $|e_{00}| = 0.0316$. With unit tracking and no source mismatch, the directivity-only magnitude lies between $0.1 \\pm 0.0316$, so the return loss in that model lies between $17.6$ and $23.3$ dB depending on the device’s phase. After calibration with an ideal load the error vanishes. With a load of 40 dB return loss ($|\\Gamma_\\mathrm{L}| = 0.01$) the corrected reading varies by about $\\pm 0.01/0.1 = \\pm10$ % in amplitude, which is a ripple of about $1.7$ dB peak to peak.']],
    questions: [
      ['A calibration load has a return loss of 35 dB. In the residual-directivity-only approximation, what is the largest error in the magnitude of a device reflection with 25 dB return loss?', '$|\\Gamma_\\mathrm{L}| = 0.0178$ and $|\\Gamma_\\mathrm{device}| = 0.0562$. In the worst case the error is $0.0178/0.0562 = 31.6$ %, so the reflection magnitude changes by $20\\log_{10}(1.316) = +2.4$ dB to $20\\log_{10}(0.684) = -3.3$ dB around the true value.'],
      ['Why is it risky to calibrate once, then move the test cable to a different position?', 'The tracking and the phase of the path change when the cable flexes, and the connector may not seat the same way, so the solved error terms no longer match the instrument. The electrical path to the calibration plane has changed. Recalibrate after moving the cable, or use phase-stable cables and verify with a known device.'],
    ],
    sources: [keysightErrors, keysightVna, pozar('Ch. 4 microwave network analysis')],
  }),
  lesson({
    id: 'antenna-ranges-and-pattern-tests',
    title: 'Antenna ranges and pattern tests',
    summary: 'Choose a range, estimate multipath ripple and compute gain by comparison and by the three-antenna method.',
    minutes: 14,
    figureAfter: 'Range types',
    conceptFigures: { 'Gain measurements': 'swap-the-antenna', 'Errors': 'reflection-ripple' },
    prerequisites: ['calibration-and-error-correction', 'receiving-area-and-reciprocity'],
    intuition: 'An anechoic chamber is small and quiet, an outdoor range is large and noisy, and a compact range trades one for the other.',
    outcome: 'Select a range type from antenna size and frequency and compute gain from a comparison or a three-antenna set of measurements.',
    concepts: [
      ["Range types", "An anechoic chamber is a shielded room lined with absorbing foam so that walls reflect very little. A direct-illumination range points one antenna straight at the other, outdoors or in such a chamber.\n\nThe wave arriving at the test antenna must be close enough to flat in phase and even in amplitude across its aperture. Evaluate the required separation for each antenna. For an electrically large aperture of dimension $D$, the conventional spherical-wave phase criterion gives $R \\ge 2D^2/\\lambda$ at wavelength $\\lambda$.\n\nChamber absorbers reduce multipath, the extra paths a wave takes by bouncing off walls and floor. Absorbers leave the direct wave’s spherical curvature in place.\n\nA compact range uses a reflector to turn the spherical wave into a nearly flat one over a test region called the quiet zone. The quiet zone is checked by measurement before use.\n\nA near-field scanner samples the field across a surface and transforms the samples to estimate the far field."],
      ["Gain measurements", "In a gain transfer, swap the reference and test antennas at the same location, frequency and calibrated port plane, with the same incident field, alignment and matched polarisation. Add the difference of the received powers in dB to the reference realised gain in dBi. If the reference gain is quoted for accepted power, first add its mismatch term $10\\log_{10}(1-|\\Gamma_\\mathrm{ref}|^2)$.\n\nA three-antenna measurement uses three reciprocal antennas with matched polarisation in each pair and free-space far-field propagation. Add the path loss to each calibrated port-to-port transmission in dB to obtain the sum of the pair’s realised gains.\n\nWith $G_a$, $G_b$ and $G_c$ denoting these gains in dBi, $G_a = [(G_a+G_b)+(G_a+G_c)-(G_b+G_c)]/2$. Subtract each antenna’s mismatch term to recover its accepted-power gain, or use the gains directly if all ports are matched."],
      ["Errors", "A reflected wave of amplitude $\\rho$ relative to the direct wave can move the received level between $20\\log_{10}(1-\\rho)$ and $20\\log_{10}(1+\\rho)$ dB. A reflection 30 dB below the direct wave gives $-0.28$ to $+0.27$ dB.\n\nInclude polarisation, alignment, mismatch, cable flex and positioner repeatability in the measurement uncertainty. Apply known corrections first and report the corrected estimate with its uncertainty and coverage. A difference smaller than the combined uncertainty for that difference is consistent with zero at the reported resolution."],
    ],
    examples: [['Three horns at 10 GHz and 10 m', 'The free-space path loss at 10 GHz and 10 m is $20\\log_{10}(4\\pi \\times 10/0.02998) = 72.45$ dB. The horns are reciprocal, align in polarisation for each pair, and are matched at the calibrated planes. The three pairwise transmissions are −40, −35 and −31 dB, so the gain sums are 32.45, 37.45 and 41.45 dB. Then $G_a = (32.45 + 37.45 - 41.45)/2 = 14.2$ dBi, $G_b = 18.2$ dBi and $G_c = 23.2$ dBi.']],
    questions: [
      ['A 0.3 m horn is measured at 10 GHz on a 5 m range. Is that range long enough?', 'The far-field distance is $2 \\times 0.3^2/0.02998 = 6.0$ m. The range is shorter, so the phase error at the aperture edge is about $22.5° \\times 6.0/5 = 27°$ and a small pattern and gain error is expected. Lengthen the range to at least 6 m.'],
      ["A reference horn has 15.0 dBi accepted-power gain and 10 dB return loss. Under the same illumination, with polarisation matched to each antenna, the test antenna reads 6.2 dB higher and has 14 dB return loss. What are its realised and accepted-power gains?", "The reference accepts $1-10^{-1}=0.90$ of the incident power, so its realised gain is $15.0+10\\log_{10}(0.90)=14.54$ dBi. The test antenna gives $14.54+6.2=20.74$ dBi realised gain. Its accepted fraction is $1-10^{-1.4}=0.9602$, or $-0.18$ dB, giving accepted-power gain of $20.92$ dBi."],
    ],
    sources: [ieee149('range design, pattern, gain and polarisation measurements'), balanis('§§17.2–17.4, pp. 982–1010, antenna ranges, patterns and gain measurements'), keysightErrors],
  }),
  lesson({
    id: 'receive-noise-and-feed-loss',
    title: 'Refer receiver noise to the feed',
    summary: 'Calculate how loss between a receiving antenna and its first amplifier changes the noise at the antenna reference plane.',
    minutes: 11,
    figureAfter: 'Move each contribution to the same plane',
    conceptFigures: { 'Represent noise by an equivalent temperature': 'noise-as-temperature' },
    prerequisites: ['antenna-ranges-and-pattern-tests', 'receiving-area-and-reciprocity'],
    relevance: 'Refresh [RF & Electromagnetic Engineering · Receivers and noise](#course/rf-electromagnetic-engineering/receivers-and-noise) before referring receiver noise to the feed.',
    intuition: 'A cold-sky receiver can collect more noise from its warm cable than from the sky it measures.',
    concepts: [
      ['Represent noise by an equivalent temperature', 'For a matched receiver with a flat noise spectrum across the measurement band, noise power is kBTB. Here kB is the Boltzmann constant, 1.381 × 10⁻²³ joules per kelvin, T is equivalent temperature in kelvin and B is bandwidth in hertz.\n\nThe equivalent temperature is a way of stating noise power. A cold sky gives a low antenna temperature. The cable’s physical temperature is a separate input.'],
      ['Move each contribution to the same plane', String.raw`Let the matched cable have power loss $L\geq 1$ as a linear ratio and physical temperature $T_\mathrm{p}$ in kelvin. It adds $(1-1/L)T_\mathrm{p}$ at its output.

Multiplying by $L$ gives its equivalent contribution at the antenna end. The low-noise amplifier contributes $T_\mathrm{amp}$ at its own input, so refer that noise back through the cable by multiplying by $L$ as well.

The total is $$T_\mathrm{sys}=T_\mathrm{ant}+(L-1)T_\mathrm{p}+LT_\mathrm{amp}.$$ All four temperatures are in kelvin and the equation assumes matched stages.`],
    ],
    examples: [['A teaching receiver with a warm lead', 'A 0.5 dB lead has L = 10^(0.5/10) ≈ 1.122. With the antenna at 30 K, the cable at 290 K and the amplifier equivalent to 50 K, the total is 30 K + 0.122 × 290 K + 1.122 × 50 K ≈ 121 K. With a lossless lead it would be 80 K.']],
    questions: [
      ['What system temperature does a 0 dB feed line give with a 30 K antenna and a 50 K amplifier?', 'A 0 dB line has L = 1. Its term vanishes and the remaining temperatures add to 80 K.'],
      ['Why might you mount the first amplifier at the feed of a teaching radio telescope?', 'Reducing loss ahead of the first amplifier reduces noise from the warm cable and reduces the multiplier on amplifier noise. Compare the proposed changes at the same reference plane.'],
    ],
    sources: [pozar('Ch. 10, thermal noise and cascaded noise'), constants],
  }),
];
