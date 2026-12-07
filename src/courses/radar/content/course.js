// Radar Fieldbook — Core Curriculum (Volumes I & II)
// Scope: Explicitly civilian observation, meteorology, navigation, traffic safety, Earth remote sensing, and metrology.
//
// AUDIT EXCLUSION NOTE (see docs/source-audit.md §6.2):
// - Volume II "PHASE 10 | Electronic Warfare and Interference Resilience" (Roadmap: "10 Electronic Warfare and Resilience",
//   Vol. II pp. 31–40; Key pp. 14–17) is excluded at title level for all military/EW topics, specifically electronic attack,
//   jamming, deception/spoofing, countermeasures, and burn-through (including F10.01 "Electronic attack, interference, and
//   countermeasures", p. 32, and F10.04 "Masking and burn-through intuition", p. 35). Only civilian RF coexistence,
//   unintentional interference diagnostics (SINR, receiver overload), graceful degradation, and sensor data assurance (§10.1–10.4)
//   are mapped below in civilian context.
// - Low-observable / stealth RCS-reduction design (cf. Vol. II §8.1), military ISR / weapon guidance / targeting / engagement,
//   and tactical C2 framing (cf. F12.03/F12.04 labels, pp. 53, 56) are excluded by title.

import { detectionReadiness, signalReadiness, trackingReadiness } from './assessments.js';

const foundations = [
  {
    id: 'pulse-echo',
    title: 'Pulse radar & ranging',
    summary: 'Measure distance from round-trip radio echo delay while keeping pulse width, bin spacing, accuracy, and unambiguous range distinct.',
    outcome: 'Read a clocked echo, remove a known timing offset, and distinguish range, bin spacing and width-limited resolution.',
    minutes: 16,
    prerequisites: ['how-an-echo-measures-distance'],
    intuition: 'Return to the reflector in the 300 m echo example. The display now gives you a sample number instead of a time. Use the clock and the trigger reference to turn that number back into a distance.',
    figureAfter: 'Resolution, bin spacing, and accuracy',
    lab: 'pulse',
    labPrompt: 'Use pulse width and scatterer separation to test when the two peaks merge. Then increase pulse repetition frequency at a fixed target range and look for range folding.',
    concepts: [
      {
        title: 'Round-trip time of flight',
        text: 'A monostatic pulsed radar radiates a short burst of electromagnetic energy and listens for echoes from objects in its path. Because the wave travels outbound to the reflector and back to the same antenna at the speed of light \\(c = 299{,}792{,}458\\,\\mathrm{m/s}\\) in free space, slant range is \\(R = \\frac{c \\tau}{2}\\), where \\(\\tau\\) is calibrated round-trip delay from transmit start to echo start. Omitting the factor of 2 doubles every distance estimate.' +
          "\n\nSlant range follows the direct line from antenna to object. A target 3 km horizontally away and 4 km higher is 5 km away on that line. The range formula measures 5 km from the delay, and a separate elevation measurement or height assumption is needed to infer the 3 km ground distance.",
      },
      {
        title: 'From physical scene to reported marker',
        text: 'The receiver turns the returning wave into a changing voltage. An analog-to-digital converter (ADC) records the voltage at evenly spaced instants. Each sample has a number, or index. Find the echo start on that sequence, subtract the trigger index, and multiply by the interval between samples to get an elapsed time. Calibration then subtracts any known delay inside the instrument. The corrected delay goes into the range equation before the processor puts a mark on the display.' +
          "\n\nA fixed delay shifts all measured ranges. Random timing variation makes repeated measurements scatter. Compare with a known range to measure the first effect, and compare repeated readings to see the second.",
      },
      {
        title: 'Resolution, bin spacing, and accuracy',
        text: 'Picture a broad bump drawn on squared paper. Finer squares give more places to put a mark along the bump. Whether two bumps can be seen separately also depends on how wide each one is. On a radar chart the squares are range bins, intervals of distance represented by the samples.' +
          '\n\nAn unmodulated pulse of duration \\(\\tau_p\\) spans a physical two-way range cell of \\(\\Delta R \\approx \\frac{c \\tau_{p}}{2}\\): two reflectors closer than \\(\\Delta R\\) merge into a single overlapping return. Range-bin spacing \\(\\frac{c}{2 f_{s}}\\) only sets how finely the ADC discretizes delay, whereas accuracy measures closeness to true distance including clock and cable-delay biases. Narrow bins do not guarantee meter-level accuracy.' +
          "\n\nAs a concrete comparison, a 10 MHz sample clock gives 15 m bin spacing. A 1 μs rectangular pulse still has about 150 m width-limited resolution. Ten plotted bins across one return are plausible. A strong isolated return can be fitted to sub-bin precision even though two returns at that separation could not be distinguished.",
      },
      {
        title: 'Pulse repetition and unambiguous range',
        text: 'Launching pulses at a uniform pulse repetition frequency PRF (interval \\(\\mathrm{PRI} = \\frac{1}{\\mathrm{PRF}}\\)) sets a maximum conventional unambiguous range \\(R_{u} = \\frac{c \\cdot \\mathrm{PRI}}{2} = \\frac{c}{2 \\cdot \\mathrm{PRF}}\\). Echoes from reflectors beyond \\(R_{u}\\) arrive after the next pulse has transmitted, folding into an artificially short second-time-around range unless pulse tagging or multi-PRF logic resolves the ambiguity.' +
          "\n\nImagine labeling every pulse on a timing diagram. A return 1.25 intervals after pulse A arrives 0.25 intervals after pulse B. With identical pulses, arrival time by itself cannot identify the label. The apparent range is one quarter of the unambiguous range, even though the actual reflector is farther away.",
      },
    ],
    examples: [
      {
        title: 'From the timing chart to the 300 m reflector',
        text: 'Read the outgoing and returning pulses as in the introductory timing chart. Count the leading edge of transmission as sample 0. A 10 MHz clock takes ten samples every microsecond, so one sample step is 0.1 µs. The recorded echo begins at sample 22, which is 2.2 µs after the trigger. Calibration measured 0.2 µs of delay inside the receiver. Subtract it to get a round-trip delay of 2.0 µs, or 0.000002 s.' +
          "\n\nAt about 300,000,000 m/s, the wave covers about 600 m in that time. Divide by two for a slant range of about 300 m. One sample step on this grid represents about 15 m of range. With the same 1 µs rectangular pulse used for the resolution comparison, the echo spans about ten sample steps and the width-limited resolution is about 150 m. The 15 m grid and 150 m separation scale describe different properties.",
      },
    ],
    questions: [
      {
        prompt: 'With the same clock and calibration, a second echo starts at index 32. What range does it imply? State what sets the bin spacing and what sets the width-limited resolution.',
        answer: 'Index 32 gives 3.2 µs from the trigger. Subtract 0.2 µs to get 3.0 µs of travel, or 900 m round trip. Divide that distance by two for the range: \\(R=\\frac{900\\,\\mathrm{m}}{2}=450\\,\\mathrm{m}\\). The sample interval still gives 15 m per bin, and the 1 µs pulse still gives about 150 m of width-limited resolution.',
      },
      {
        prompt: 'A harbor navigation radar measures a calibrated round-trip echo delay \\(\\tau = 60\\,\\mathrm{\\mu s}\\) from an offshore fairway buoy. Estimate the slant range and state two physical or timing assumptions.',
        answer: 'Using \\(c \\approx 3.00 \\times 10 ^{8} \\,\\mathrm{m/s}\\), \\(R = \\frac{c \\tau}{2} \\approx \\frac{3.00 \\times 10 ^{8} \\,\\mathrm{m/s} \\times 60 \\times 10 ^{-6} \\,\\mathrm{s}}{2} = 9{,}000\\,\\mathrm{m} = 9.00\\,\\mathrm{km}\\). The exact vacuum wave speed gives about 8,993.8 m. This assumes a monostatic co-located antenna, subtracted internal waveguide/receiver delays, near-vacuum tropospheric propagation speed, and that the echo belongs to the most recent transmit pulse.',
      },
      {
        prompt: 'A coastal weather radar runs at \\(\\mathrm{PRF} = 1{,}250\\,\\mathrm{Hz}\\) with an uncompressed 2.0 μs pulse. Find its conventional unambiguous range \\(R_{u}\\), its width-limited range resolution \\(\\Delta R\\), and the apparent folded range of a storm cell at 150 km.',
        answer: 'Here \\(\\mathrm{PRI} = \\frac{1}{1{,}250\\,\\mathrm{Hz}} = 800\\,\\mathrm{\\mu s}\\), so \\(R_{u} = \\frac{c}{2 \\cdot \\mathrm{PRF}} \\approx \\frac{3.00 \\times 10 ^{8}}{2{,}500} = 120\\,\\mathrm{km}\\), and uncompressed resolution is \\(\\Delta R \\approx \\frac{c \\tau_{p}}{2} = \\frac{3.00 \\times 10 ^{8} \\times 2.0 \\times 10 ^{-6}}{2} = 300\\,\\mathrm{m}\\). A storm at 150 km produces a 1,000 μs round-trip delay, arriving 200 μs after the next transmit pulse and appearing folded at \\(150 - 120 = 30\\,\\mathrm{km}\\) without multi-PRF unfolding.',
      },
      {
        prompt: 'An equipment brochure advertises 3 m range-bin spacing and concludes the sensor has 3 m range accuracy. Why is this engineering claim invalid?',
        answer: 'Bin spacing only describes sample-clock interval along the delay axis. It does not bound uncalibrated trigger or cable-delay bias (which can easily shift all echoes by tens of meters), low-SNR estimation variance, or waveform bandwidth resolution \\(\\Delta R \\approx \\frac{c}{2 B}\\). Accuracy must be demonstrated against independent surveyed truth.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 00 §0.1 Dimensions, Units & Measurement Chain (pp. 11–13, 18)' },
      { label: 'Vol. I · Phase 01 §1.4 Pulse Timing, Range & Resolution (pp. 26–27)' },
      { label: 'Vol. I Answer Key · Phase 00 & Phase 01 Solutions (pp. 6–8, 11–13)' },
    ],
  },
  {
    id: 'decibels-model-ledgers',
    title: 'Decibels, power budgets & model ledgers',
    summary: 'Translate gains and losses cleanly between watts and decibels, sum independent noise in linear units, and separate code verification from physical validation.',
    lab: 'decibels-model-ledgers',
    concepts: [
      {
        title: 'Power ratios versus amplitude ratios',
        text: 'Radar link budgets span more than fifteen orders of magnitude, from kilowatts on transmit to femtowatts on receive. Converting power ratios via \\(G_{\\mathrm{dB}} = 10 \\log _{10} (\\frac{P _{2}}{P _{1}})\\) turns cascaded multiplications into simple additions and subtractions: \\(+ 3\\,\\mathrm{dB} \\approx 2\\)× power, \\(+ 6\\,\\mathrm{dB} \\approx 4\\)× power, and \\(+ 10\\,\\mathrm{dB} = 10\\)× power. The \\(20 \\log _{10} (\\frac{V _{2}}{V _{1}})\\) rule applies to voltage or field magnitudes only across equal impedances.' +
          "\n\nA factor of ten in power is +10 dB. Under equal impedance that same change is a voltage ratio of about 3.16, which also gives +10 dB using the amplitude formula. If the impedances differ, compute each power before comparing. A receiver sees both voltage and load conditions.",
      },
      {
        title: 'Absolute references and linear noise addition',
        text: 'Plain dB is a dimensionless relative ratio, whereas dBm references \\(1\\,\\mathrm{mW} (P_{\\mathrm{dBm}} = 10 \\log _{10} (\\frac{P}{1\\,\\mathrm{mW}}))\\) and dBW references \\(1\\,\\mathrm{W} (0\\,\\mathrm{dBW} = + 30\\,\\mathrm{dBm})\\). Because logarithms turn products into sums—not sums into sums—you can add gain in dB to a power in dBm, but you must convert independent noise or signal sources to linear milliwatts before adding them together.' +
          "\n\nTwo independent sources each at −90 dBm combine to about −87 dBm. You are doubling a power, so the total moves 3 dB above either input. Adding the numerical labels to obtain −180 dBm would imply a result much weaker than either source. The same distinction matters when combining interference and noise.",
      },
      {
        title: 'Verification versus physical validation',
        text: 'An auditable engineering notebook states every assumption (free-space vs. attenuated path, point vs. fluctuating scatterer, slant vs. ground range) before computing numbers. Code verification asks whether software solves the chosen equations correctly—tested with zero-noise fixtures and limiting invariants—whereas validation asks whether those equations match calibrated real-world measurements.' +
          "\n\nA simulation can pass an exact range-delay unit test and still underestimate sea clutter. Verification found no error in the implementation of the chosen equation. Validation asks whether its assumptions and predictions agree with measured data over the declared operating conditions. Keep both records so a clean unit test is never mistaken for field evidence.",
      },
      {
        title: 'Bias, RMSE, and random-seed discipline',
        text: 'Estimator bias is the mean signed error \\(E [\\hat{r} - r_{\\mathrm{true}}]\\), whereas root-mean-square error \\(\\mathrm{RMSE} = \\sqrt{E [(\\hat{r} - r_{\\mathrm{true}}) ^{2}]}\\) combines systematic bias and random spread. Pinning a fixed random seed makes unit regressions deterministic, while characterizing statistical uncertainty requires independent trial ensembles and explicit confidence bounds.' +
          "\n\nIf every measurement is 4 m high, the bias is +4 m and the RMSE is 4 m with zero scatter. If the errors alternate between +4 and −4 m, the bias disappears but RMSE stays 4 m. Paired noise seeds make an option comparison less noisy, while independent seeds are still needed to characterize spread.",
      },
    ],
    questions: [
      {
        prompt: 'A marine transceiver outputs 25 W into a 2 dB waveguide loss followed by an antenna with 15 dBi directional gain. Express transmitter output in dBW and dBm, and find directional EIRP in dBm and watts.',
        answer: '25 W equals \\(10 \\log _{10} (25) = 13.98\\,\\mathrm{dBW} = 43.98\\,\\mathrm{dBm}\\). Applying −2 dB feeder loss and +15 dBi gain adds +13 dB, giving \\(\\mathrm{EIRP} = 56.98\\,\\mathrm{dBm} (26.98\\,\\mathrm{dBW})\\), or \\(25\\,\\mathrm{W} \\times 10 ^{\\frac{13}{10}} \\approx 498.8\\,\\mathrm{W}\\) in linear units.',
      },
      {
        prompt: 'Two independent thermal and environmental noise contributions each measure −95 dBm in the same receiver passband. What is the combined noise power in dBm?',
        answer: 'Convert to linear power first: each source is \\(10 ^{- 9.5} \\,\\mathrm{mW} \\approx 3.162 \\times 10 ^{-10} \\,\\mathrm{mW}\\). Summing two equal uncorrelated powers doubles total power to \\(6.325 \\times 10 ^{-10} \\,\\mathrm{mW}\\), which is \\(- 95\\,\\mathrm{dBm} + 3.01\\,\\mathrm{dB} = - 91.99\\,\\mathrm{dBm}\\).',
      },
      {
        prompt: 'Across 400 independent range measurements of a surveyed calibration tower at 1,500.0 m, a radar reports a mean of 1,503.0 m and a standard deviation of 4.0 m. Compute bias and RMSE, and state what a zero-noise synthetic test could and could not prove.',
        answer: 'Bias \\(= + 3.0\\,\\mathrm{m}\\) and \\(\\mathrm{RMSE} = \\sqrt{3.0 ^{2} + 4.0 ^{2}} = 5.0\\,\\mathrm{m}\\). A zero-noise synthetic test verifies that the delay-to-range code implements \\(R = \\frac{c \\tau}{2}\\) without arithmetic bugs, but it cannot detect the +3.0 m hardware timing or atmospheric refractivity bias present in the field.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 00 §0.2 Linear Power, Logarithms & Decibels (pp. 13–14, 18)' },
      { label: 'Vol. I · Phase 00 §0.4 Models, Tests & Uncertainty Notebooks (pp. 16–19)' },
      { label: 'Vol. I Answer Key · Phase 00 Solutions & Figure Checks (pp. 6–9)' },
    ],
  },
  {
    id: 'iq-phasors-spectra',
    markdown: true,
    title: 'Complex I/Q signals, phase & spectra',
    summary: 'Preserve in-phase and quadrature baseband components so coherent phase rotation reveals signed Doppler, fine spectra, and array direction.',
    minutes: 17,
    outcome: 'Read phase and magnitude from a short I/Q sequence and explain what a frequency bin measures.',
    prerequisites: ['waves-polarization-farfield', 'phase-as-a-place-in-a-cycle'],
    intuition: 'Imagine watching a turning dot through two rulers, one horizontal and one vertical. The dot can turn while its distance from the center stays constant. The two readings together let you tell which way it turns.',
    relevance: 'Optional refreshers: [phasors and phase](#course/applied-engineering-mathematics/phasors-and-phase), [sampling and aliasing](#course/digital-signal-processing/sampling-and-aliasing), and [the DFT and its fast algorithm](#course/digital-signal-processing/dft-and-fft).',
    lab: 'iq',
    knowledgeCheck: signalReadiness,
    concepts: [
      {
        title: 'Why coherent radar retains I + jQ',
        text: 'Call the horizontal reading I (in-phase) and the vertical reading Q (quadrature). Quadrature means the two references are one quarter turn apart. For three equal time steps, readings (1, 0), (0, 1), and (−1, 0) show a point turning counterclockwise through 0°, 90°, and 180°. Each magnitude is 1. Keeping only that magnitude would conceal the motion.' +
          "\n\nA receiver obtains I and Q by comparing the echo with two versions of an internal reference wave, a cosine and a sine. This comparison, called mixing, shifts the rapid carrier to a slower signal that is easier to sample. The pair at sample n is written $z[n] = I[n] + jQ[n]$. Its magnitude gives the envelope and its angle gives phase relative to the reference. The sign of phase rotation depends on the receiver convention.",
      },
      {
        title: 'Nyquist bounds and spectral aliasing',
        text: 'Discrete-time sampling repeats a continuous spectrum at integer multiples of the sample rate $f_{s}$. For a real-valued channel, tones above $f_{\\mathrm{Nyquist}} = \\frac{f_{s}}{2}$ fold back into $[0 , \\frac{f_{s}}{2}]$; for calibrated complex I/Q baseband, signed frequencies span $(\\frac{- f_{s}}{2} , \\frac{+ f_{s}}{2})$. Analog anti-alias filtering must precede digitization because aliased energy cannot be separated once sampled.' +
          "\n\nSampling makes frequencies separated by an integer multiple of the sampling rate indistinguishable. For example, at 1 kHz sampling, a complex tone at +700 Hz has the same samples as one at −300 Hz. An analog anti-alias filter excludes unwanted content before it becomes indistinguishable in the digitizer.",
      },
      {
        title: 'Observation window versus FFT zero-padding',
        text: 'The sampled trace has time on the horizontal axis. A frequency plot has rotation rates on that axis instead. To build it, compare the samples against candidate rotations and plot how well each candidate matches. The discrete Fourier transform (DFT) does these comparisons. The FFT is a fast algorithm for computing the same result. A bin is one frequency at which the comparison is evaluated.' +
          "\n\nA short observation gives similar scores to rotations that stay almost aligned for the whole record. Longer observations can tell them apart. For a rectangular window, the characteristic resolving scale is about $1/T$, where $T$ is the observation duration in seconds. Adding zeros gives a denser frequency grid on the plot but leaves the observed trace, and its physical resolving scale, unchanged.",
      },
    ],
    examples: [
      {
        title: 'Follow one rotation from time samples to a frequency plot',
        text: `A bench test records four equally spaced samples with 1 ms between them. The point makes one full turn every 4 ms. Its sampled trajectory is:

| Time (ms) | I | Q |
| ---: | ---: | ---: |
| 0 | 1 | 0 |
| 1 | 0 | 1 |
| 2 | −1 | 0 |
| 3 | 0 | −1 |

At +250 Hz the candidate turns a quarter turn per sample in the same direction. Rotating each recorded pair back by its candidate angle lines all four up at (1, 0), so they add. At −250 Hz the same comparison gives (1, 0), (−1, 0), (1, 0), and (−1, 0). They cancel. On the frequency plot the +250 Hz bin is high and the −250 Hz bin is zero for this ideal trace. Keeping eight bins by appending four zeros gives 125 Hz grid spacing instead of 250 Hz. The actual samples are still at 0–3 ms. The DFT uses the original four 1 ms intervals as its 4 ms record length for estimating resolution. Padding changes the comparison grid without extending that record.`,
      },
    ],
    questions: [
      {
        prompt: 'A real-valued intermediate-frequency digitizer runs at $f_{s} = 16\\,\\mathrm{kHz}$ during an acoustic-radar bench test. What is its Nyquist frequency, and where does an unfiltered 11 kHz tone appear in the magnitude spectrum?',
        answer: 'The real Nyquist limit is $\\frac{f_{s}}{2} = 8\\,\\mathrm{kHz}$. An unattenuated 11 kHz tone folds across 8 kHz to $| 16 - 11 | = 5\\,\\mathrm{kHz}$, masquerading as a 5 kHz component unless removed by an analog anti-alias filter prior to sampling.',
      },
      {
        prompt: 'Two precipitation echoes have Doppler shifts of +120 Hz and −120 Hz. What happens if a receiver records only envelope magnitude |I + jQ| on each pulse instead of complex I and Q?',
        answer: 'Discarding phase collapses clockwise (−120 Hz) and counterclockwise (+120 Hz) phasor rotations—and for a single steady scatterer leaves a nearly flat magnitude—destroying the approach-versus-recede Doppler sign and preventing coherent pulse-to-pulse integration.',
      },
      {
        prompt: 'A wind profiler collects 0.20 s of complex I/Q data at 2 kHz (400 samples) and zero-pads to a 4,000-point FFT. Can it resolve two atmospheric return layers separated by 1.5 Hz?',
        answer: 'No. Zero-padding refines display bin spacing to $\\frac{2{,}000}{4{,}000} = 0.5\\,\\mathrm{Hz}$, which interpolates smooth peaks, but physical Rayleigh frequency resolution is set by observation duration $\\Delta f \\approx \\frac{1}{T_{\\mathrm{obs}}} = \\frac{1}{0.20\\,\\mathrm{s}} = 5.0\\,\\mathrm{Hz}$. Resolving tones 1.5 Hz apart requires roughly 0.7 s or more of coherent dwell.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 00 §0.3 Complex Signals, Phase & Spectra (pp. 15–16, 18)' },
      { label: 'Vol. I Answer Key · Phase 00 KC 0.3 & F00.04 (pp. 6–7, 9)' },
    ],
  },
  {
    id: 'architecture-viewing-geometry',
    title: 'Radar architecture & viewing geometry',
    summary: 'Separate logical radar functions from hardware enclosures and map slant-range, bearing, elevation, and bistatic path sums into explicit coordinate frames.',
    lab: 'geometry',
    prerequisites: ['from-echo-to-display', 'pulse-echo'],
    intuition: 'A return from a point above the radar can have the same echo delay as a return on the ground. A map also needs to know how steeply the antenna was looking. Compare the line of sight with its shadow on the ground.',
    concepts: [
      {
        title: 'Logical functions versus physical boxes',
        text: 'Follow one return through the instrument. A clock sets the instant of transmission. The transmitter shapes a signal, increases its power and feeds it to the antenna. The receiver collects a faint return, shifts it to a frequency its electronics can handle, and records a sequence of numbers. A processor estimates a distance or motion from those numbers. A display presents the result. Some systems also link detections over time to follow an object. A receiver and a digital signal processor can share one board and still perform different jobs.' +
          "\n\nUse the chain to trace an engineering fault. A known tone observed correctly at the digitizer but missing from the display points you downstream of acquisition. If the digitizer is already clipped, no later display setting can recover the original waveform. A calibration injection at a defined interface narrows the search.",
      },
      {
        title: 'Monostatic, bistatic, and passive geometries',
        text: 'In monostatic geometry a fixed round-trip delay \\(\\tau\\) gives range \\(R = c\\tau/2\\) and traces a sphere around the site. A bistatic system separates transmitter and receiver. If \\(\\tau\\) is measured from transmission, the echo delay fixes the path sum \\(R_{T} + R_{R} = c\\tau\\), tracing an ellipsoid with the two sites as foci. Passive civilian research radars omit a dedicated transmitter and correlate opportunistic broadcast signals against a reference channel.' +
          "\n\nAn equal-delay contour for separated sites is an ellipse in a horizontal slice because the sum of distances to its two foci is constant. A passive receiver often compares an echo against the directly received broadcast, which supplies the timing reference. The measured excess delay is the echo travel time minus the direct-path travel time. Add the baseline travel time to recover the full echo travel time. Either delay convention gives the same ellipse for a given return.",
      },
      {
        title: 'Slant range, ground range, and angular frames',
        text: 'Delay measures slant range along the direct propagation path, which exceeds horizontal ground range \\(R_{g} \\approx R \\cos (\\mathrm{el})\\) whenever sensor and reflector differ in altitude. Converting range, azimuth ψ, and elevation el into 3D position requires declaring the zero-angle reference (e.g., clockwise from true North vs. vessel heading), platform attitude, and Earth curvature.' +
          "\n\nBefore transforming an example, draw the antenna location and specify whether azimuth starts at north or east. In a local east–north–up frame, zero bearing normally projects onto north. An elevation angle above the horizon allocates part of the slant distance to height. Forgetting that projection distorts coverage maps especially near steep look angles.",
      },
    ],
    questions: [
      {
        prompt: 'An airport approach radar observes a civil airliner at slant range \\(R = 10.0\\,\\mathrm{km}\\), elevation \\(\\mathrm{el} = + 12.0 ^{\\circ}\\) above the local horizon, and azimuth \\(\\psi = 030 ^{\\circ}\\) clockwise from true North. Compute local East, North, and Up coordinates.',
        answer: 'In a local flat-Earth model, the horizontal projection is \\(R_{h} = 10.0 \\cos (12.0 ^{\\circ}) \\approx 9.781\\,\\mathrm{km}\\). Then East \\(= R_{h} \\sin (30.0 ^{\\circ}) \\approx 4.89\\,\\mathrm{km}\\), North \\(= R_{h} \\cos (30.0 ^{\\circ}) \\approx 8.47\\,\\mathrm{km}\\), and Up \\(= 10.0 \\sin (12.0 ^{\\circ}) \\approx 2.08\\,\\mathrm{km}\\) relative to the radar phase center. Omitting elevation would overstate horizontal ground distance by ~219 m.',
      },
      {
        prompt: 'In a bistatic atmospheric scatter experiment, the transmitter and receiver sit 6.0 km apart. An echo travels 10.0 km from transmitter to reflector to receiver. What path difference would the receiver measure relative to the direct signal, and why is a 5.0 km circle around the receiver incorrect?',
        answer: 'The echo travels \\(10.0 - 6.0 = 4.0\\,\\mathrm{km}\\) farther than the direct signal. Add the 6.0 km baseline back to the excess path to recover the 10.0 km path sum. In the plane through both sites and the reflector, \\(R_{T} + R_{R} = 10.0\\,\\mathrm{km}\\) defines an ellipse with the sites as foci. Its semi-axes are \\(a = 5.0\\,\\mathrm{km}\\) and \\(b = \\sqrt{5.0^2 - 3.0^2} = 4.0\\,\\mathrm{km}\\). From the receiver, the nearest end of the ellipse is \\(5.0 - 3.0 = 2.0\\,\\mathrm{km}\\) away, looking away from the transmitter. The farthest end is \\(5.0 + 3.0 = 8.0\\,\\mathrm{km}\\) away, looking toward and beyond the transmitter.',
      },
      {
        prompt: 'During a bench diagnostic, an engineer disconnects the operator workstation from a self-contained marine radar processor while recording internal logs. Which radar functions fail and which continue?',
        answer: 'Waveform synthesis, RF transmission, antenna capture, LNA/mixer conditioning, ADC sampling, matched/Doppler filtering, thresholding, and internal track updates continue normally unless control heartbeats are coupled to the UI. Only human visualization and manual command entry are absent.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 01 §1.1 Functional Architecture & Signal Flow (pp. 20–22)' },
      { label: 'Vol. I · Phase 01 §1.2 Time-of-Flight & Angular Geometry (pp. 22–24)' },
      { label: 'Vol. I Answer Key · Phase 01 Solutions & F01.01–F01.02, F01.06 (pp. 10–13)' },
    ],
  },
  {
    id: 'radar-range-equation',
    prerequisites: ['decibels-model-ledgers', 'waves-polarization-farfield'],
    title: 'Monostatic radar equation & sensitivity',
    summary: 'Derive inverse-fourth-power echo scaling from two-way spherical spreading and evaluate why range grows only with the fourth root of transmit power.',
    lab: 'range',
    concepts: [
      {
        title: 'Two-way spreading and the R⁻⁴ law',
        text: 'An outgoing radio wave spreads over a larger area as it travels. At the reflector, only some of the arriving energy scatters back toward the receiver. That returning wave spreads on the way back too. Antenna gain describes how strongly the antenna favours a direction. Radar cross section describes how strong an echo the reflector sends back in the chosen geometry, expressed as an equivalent area.' +
          '\n\nA transmitter of power \\(P_{t}\\) and linear antenna gain \\(G_{t}\\) illuminates a far-field reflector at distance R with incident flux \\(S_{i} = \\frac{P_{t} G_{t}}{4 \\pi R ^{2}}\\). A reflector of radar cross section σ scatters an equivalent isotropic flux \\(\\frac{S_{i} \\sigma}{4 \\pi R ^{2}}\\) back toward the radar, where an effective aperture \\(A_{e} = \\frac{G_{r} \\lambda ^{2}}{4 \\pi}\\) captures \\(P_{r} = \\frac{P_{t} G_{t} G_{r} \\lambda ^{2} \\sigma}{(4 \\pi) ^{3} R ^{4} L}\\), with linear system losses \\(L \\ge 1\\).' +
          "\n\nRead the equation as a chain: radiate power, spread it on the outward leg, scatter a fraction back, spread again, then collect it at the receiver. For an isolated reflector, doubling range makes both spreading factors four times worse, yielding 1/16 of the received power, about −12 dB. A beam-filling distributed scene follows a different model.",
      },
      {
        title: 'Thermal noise and signal-to-noise ratio',
        text: 'Echo detectability depends on signal-to-noise ratio rather than received watts alone. Available receiver noise power is \\(P_{n} = k T_{\\mathrm{sys}} B\\) (or \\(k T _{0} B F\\) using Boltzmann constant \\(k \\approx 1.38 \\times 10 ^{-23} \\,\\mathrm{J/K}\\), reference \\(T _{0} = 290\\,\\mathrm{K}\\), noise bandwidth B, and linear noise factor F), giving single-pulse \\(\\mathrm{SNR} = \\frac{P_{r}}{k T_{\\mathrm{sys}} B}\\) under stated matched assumptions.' +
          "\n\nThermal noise is the input-equivalent noise power over the effective noise bandwidth. Doubling that bandwidth at the same system temperature doubles the integrated thermal noise. Compare signal and noise at the same processing stage. Post-filter SNR can differ from receiver-input SNR because the filter correlates the waveform while limiting accepted noise.",
      },
      {
        title: 'Fourth-root maximum range scaling',
        text: 'Solving the idealized free-space point-target equation for single-pulse maximum range at a required minimum \\(\\mathrm{SNR}_{\\min}\\) yields \\(R_{\\mathrm{max}} = \\left(\\frac{P_t G_t G_r \\lambda^2 \\sigma}{(4\\pi)^3 L k T_{\\mathrm{sys}} B \\cdot \\mathrm{SNR}_{\\mathrm{min}}}\\right)^{1/4}\\). Doubling target distance cuts echo power by \\(2 ^{4} = 16 (- 12.04\\,\\mathrm{dB})\\), so doubling transmit power (+3 dB) extends ideal thermal-limited range by only \\(2 ^{\\frac{1}{4}} - 1 \\approx 18.9 \\%\\); reaching twice the range takes 16× the power.' +
          "\n\nTo double range with all else fixed you need sixteen times the power or an equivalent gain in the numerator. This is why antenna placement, unwanted losses, or clutter control can be better investments than asking for more transmitter power. The relation predicts sensitivity-limited range only, so still check visibility and geometry.",
      },
      {
        title: 'Fixed gain versus fixed physical aperture',
        text: 'Seeing \\(\\lambda ^{2}\\) in the numerator of \\(P_{r}\\) tempts analysts to assume longer wavelengths always boost received power. That holds only when \\(G_{t}\\) and \\(G_{r}\\) are held constant by scaling dish size with \\(\\lambda\\). If effective aperture area \\(A_{e}\\) is fixed instead, \\(G = \\frac{4 \\pi A_{e}}{\\lambda ^{2}}\\) makes \\(G_{t} G_{r} \\lambda ^{2} \\propto \\frac{A_{e} ^{2}}{\\lambda ^{2}}\\), favoring shorter wavelengths until atmospheric loss or clutter intervenes.' +
          "\n\nGain and effective aperture are linked by wavelength. Holding gain fixed while changing wavelength changes effective aperture. Holding physical dish area and efficiency fixed produces a different result because gain rises as wavelength decreases. Write which hardware is held constant before interpreting any frequency trade.",
      },
    ],
    questions: [
      {
        prompt: 'A vessel sails from 10 km to 12.5 km away (+25% range) while maintaining constant aspect, weather, and radar settings. What is the ideal change in received echo power in linear ratio and dB?',
        answer: 'Under monostatic free-space point-target assumptions, \\(\\frac{P_{\\mathrm{r2}}}{P_{\\mathrm{r1}}} = (\\frac{10}{12.5}) ^{4} = 0.8 ^{4} = 0.4096\\). In decibels, \\(10 \\log _{10} (0.4096) = - 3.88\\,\\mathrm{dB}\\)—nearly a 4 dB SNR drop from just a 25% range increase.',
      },
      {
        prompt: 'To double the ideal free-space detection range on a small navigation buoy without changing frequency, bandwidth, or losses, an engineer can increase transmit power alone or double both transmit and receive linear antenna gains. Compare what each option achieves.',
        answer: 'Doubling both \\(G_{t}\\) and \\(G_{r}\\) multiplies \\(P_{r}\\) by \\(2 \\times 2 = 4 (+ 6.02\\,\\mathrm{dB})\\), increasing ideal \\(R_{\\mathrm{max}}\\) by \\(4 ^{\\frac{1}{4}} = \\sqrt{2} \\approx 1.414 \\times (+ 41.4 \\%)\\). Fully doubling \\(R_{\\mathrm{max}} (2.0 \\times)\\) requires a \\(2 ^{4} = 16 \\times (+ 12.04\\,\\mathrm{dB})\\) net improvement—for example 16× transmit power, or 4× gain on both TX and RX.',
      },
      {
        prompt: 'Why is quoting "maximum range \\(= 80\\,\\mathrm{km}\\)" meaningless as an engineering specification unless accompanied by additional conditions?',
        answer: 'Maximum range in the radar equation depends conditionally on target RCS σ (and aspect/fluctuation statistics), required \\(P_{D}\\) and \\(P_{\\mathrm{FA}}\\) threshold (which set \\(\\mathrm{SNR}_{\\min}\\)), dwell/integration length, noise bandwidth, propagation/rain losses, and clutter—none of which are universal sensor constants.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 01 §1.3 Radar Equation & Sensitivity (pp. 24–25, 28)' },
      { label: 'Vol. I · Appendix A Monostatic Radar Power & Thermal Noise (p. 89)' },
      { label: 'Vol. I Answer Key · Phase 01 KC 1.3, Q3 & F01.03 (pp. 10, 12–13)' },
    ],
  },
  {
    id: 'doppler-prf-tradeoff',
    prerequisites: ['iq-phasors-spectra', 'pulse-echo'],
    title: 'Radial Doppler & the PRF ambiguity tradeoff',
    summary: 'Connect carrier wavelength and line-of-sight motion to Doppler shift, then balance unambiguous range against unambiguous radial velocity.',
    lab: 'doppler',
    concepts: [
      {
        title: 'Line-of-sight radial velocity projection',
        text: 'When a reflector moves with 3D velocity \\(\\vec v\\) relative to a monostatic radar at carrier wavelength \\(\\lambda = \\frac{c}{f_{c}}\\), each meter of radial travel shortens or lengthens the two-way path by 2 m, producing a Doppler shift \\(\\lvert f_D \\rvert = \\frac{2\\lvert v_r \\rvert}{\\lambda}\\) where \\(v_{r} = \\vec{v} \\cdot \\hat{r}\\). Motion perpendicular to the beam (such as an aircraft flying a circular arc centered on the radar) yields \\(v_{r} = 0\\) and zero instantaneous Doppler.' +
          "\n\nA car driving across the radar view may have a large road speed and almost no instantaneous Doppler as it passes the perpendicular point. The measured speed is the projection along the line to the radar. Recovering road speed needs an angle, motion model, or another measurement.",
      },
      {
        title: 'Modulation bandwidth versus pulse timing',
        text: 'Fine range separability is governed by effective waveform bandwidth \\(\\Delta R \\approx \\frac{c}{2 B}\\) after matched filtering. A matched filter compares the received data with a copy of the sent waveform to find where it fits. Pulse repetition frequency (PRF) governs how often slow-time phase is sampled. Separating bandwidth from PRF prevents confusing range resolution (meters between adjacent scatterers) with unambiguous range \\(R_{u} = \\frac{c}{2 \\cdot \\mathrm{PRF}}\\).' +
          "\n\nUse the right clock for the right measurement. Samples inside the pulse represent delay and are constrained by waveform bandwidth and receiver sampling. Samples across repeated pulses represent phase evolution and are constrained by the PRF. Making one stream faster does not automatically increase the other stream’s unambiguous span.",
      },
      {
        title: 'The coupled range–Doppler PRF dilemma',
        text: 'Sampling slow-time phase once per pulse restricts unaliased Doppler to \\([-\\mathrm{PRF}/2,\\,\\mathrm{PRF}/2)\\), bounding unambiguous radial speed to \\(v_N = \\frac{\\lambda \\cdot \\mathrm{PRF}}{4}\\) in magnitude. The positive and negative Nyquist endpoints generate the same sampled phase sequence. Multiplying both limits reveals the monostatic product \\(R_{u} \\cdot v_{\\mathrm{max}} = \\frac{c \\lambda}{8}\\): raising PRF widens velocity coverage for fast storm winds but shrinks \\(R_{u}\\), motivating dual-PRF or staggered-PRT schemes in operational weather radars.' +
          "\n\nAt a fixed wavelength, doubling PRF doubles the unambiguous speed magnitude but halves unambiguous range. A second PRF offers another folded observation whose consistent candidate may resolve the ambiguity. The two estimates still need to correspond to the same scene and enough time stability for the comparison.",
      },
    ],
    questions: [
      {
        prompt: 'An S-band meteorological radar at \\(f_{c} = 3.0\\,\\mathrm{GHz}\\) measures a Doppler shift of −700 Hz (receding negative) in a thunderstorm outflow. Find carrier wavelength \\(\\lambda\\) and radial wind component \\(v_{r}\\).',
        answer: 'Wavelength is \\(\\lambda = \\frac{c}{f_{c}} \\approx \\frac{3.00 \\times 10 ^{8}}{3.0 \\times 10 ^{9}} = 0.10\\,\\mathrm{m} (10\\,\\mathrm{cm})\\). Solving \\(f_{D} = \\frac{2 v_{r}}{\\lambda}\\) gives \\(v_{r} = \\frac{- 700\\,\\mathrm{Hz} \\times 0.10\\,\\mathrm{m}}{2} = - 35.0\\,\\mathrm{m/s}\\) (35 m/s receding along the beam; cross-beam wind remains unobserved).',
      },
      {
        prompt: 'A proposed X-band \\((10\\,\\mathrm{GHz} , \\lambda = 3\\,\\mathrm{cm})\\) coastal traffic sensor claims 150 km unambiguous range and ±45 m/s unambiguous radial velocity using one uniform PRF. Audit whether this is physically possible.',
        answer: 'Unambiguous range \\(R_{u} \\ge 150\\,\\mathrm{km}\\) requires \\(\\mathrm{PRF} \\le \\frac{c}{2 R_{u}} = \\frac{3.00 \\times 10 ^{8}}{300{,}000} = 1{,}000\\,\\mathrm{Hz}\\). Distinguishing both signs at 45 m/s requires \\(\\mathrm{PRF} > \\frac{4 \\times 45}{0.03} = 6{,}000\\,\\mathrm{Hz}\\). At exactly 6,000 Hz the two endpoints alias to the same sequence. Because this lower bound conflicts with \\(\\mathrm{PRF} \\le 1{,}000\\,\\mathrm{Hz}\\), a single uniform PRF cannot meet both specs; staggered PRFs or lower carrier frequency must be considered.',
      },
      {
        prompt: 'At \\(\\lambda = 5\\,\\mathrm{cm}\\) (C-band) and uniform \\(\\mathrm{PRF} = 2{,}400\\,\\mathrm{Hz}\\), compute both \\(R_{u}\\) and the signed Nyquist velocity interval.',
        answer: '\\(R_{u} = \\frac{3.00 \\times 10 ^{8}}{2 \\times 2{,}400} = 62{,}500\\,\\mathrm{m} = 62.5\\,\\mathrm{km}\\), and \\(| v_{u} | = \\frac{\\lambda \\cdot \\mathrm{PRF}}{4} = \\frac{0.05 \\times 2{,}400}{4} = 30.0\\,\\mathrm{m/s}\\), giving the signed interval \\([-30.0, 30.0)\\,\\mathrm{m/s}\\) when the FFT places the Nyquist bin at the negative endpoint.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 01 §1.2 & §1.4 Doppler & Ambiguities (pp. 22–23, 26–29)' },
      { label: 'Vol. I Answer Key · Phase 01 Q2, Q5 & F01.02, F01.05 (pp. 10–13)' },
    ],
  },
  {
    id: 'waves-polarization-farfield',
    prerequisites: ['what-travels-in-a-radio-wave'],
    title: 'Waves, polarization & far-field limits',
    summary: 'Connect transverse electromagnetic wave polarization and aperture size to power coupling, depolarization, and the Fraunhofer far-field boundary.',
    lab: 'waves-polarization-farfield',
    concepts: [
      {
        title: 'Plane waves, wavelength, and power density',
        text: 'Far from a radiating source, electric field E and magnetic field H are mutually orthogonal and transverse to propagation, carrying average power density \\(S_{\\mathrm{avg}} = \\frac{\\lvert E_{\\mathrm{rms}}\\rvert^2}{\\eta}\\) (\\(\\eta \\approx 377\\,\\mathrm{\\Omega }\\) in free space). While wavelength obeys \\(\\lambda = \\frac{c}{f}\\) in vacuum, dielectric media and waveguides alter phase velocity \\(v_{p}\\) and guided wavelength; in free space |E| falls as \\(\\frac{1}{R}\\) so one-way power density falls as \\(\\frac{1}{R ^{2}}\\).' +
          "\n\nAn isotropic reference spreads power over a sphere whose area grows as 4π times distance squared. At twice the radius each square metre receives one quarter of the flux. A directional antenna redistributes those watts by angle, so use its gain in the actual look direction rather than its peak for every direction.",
      },
      {
        title: 'Polarization alignment and depolarization',
        text: 'Polarization traces the electric-field vector tip over an RF cycle—linear (horizontal H, vertical V), circular, or elliptical. Two ideal linearly polarized antennas rotated by angle \\(\\theta\\) couple power as \\(\\cos^2\\theta\\) (zero ideal coupling at 90°). Rough terrain, tilted rain/hail, and complex structures depolarize echoes; dual-polarization weather radars transmit/receive H and V intentionally to classify hydrometeors.' +
          "\n\nTwo ideal linear polarizations rotated 45° apart couple half the power because the receiving voltage is proportional to the field projection. A raindrop ensemble or a rough surface can also create a real orthogonal component. A measured cross-polar return can include both scattering physics and leakage between imperfect channels.",
      },
      {
        title: 'Fraunhofer far-field distance',
        text: 'Standard antenna gain patterns and \\(\\frac{1}{R ^{2}}\\) spreading require spherical wavefront curvature across aperture width D to stay small, satisfied beyond the Fraunhofer boundary \\(R_{F} \\approx \\frac{2 D ^{2}}{\\lambda}\\). Inside \\(R_{F}\\), near-field phase variation alters beam shape, and one-way Friis transmission never substitutes for two-way radar scattering.' +
          "\n\nFor a 1 m aperture at a 3 cm wavelength, twice the diameter squared divided by wavelength is about 67 m. A chamber with a reflector 5 m away is therefore unlikely to reproduce the far-field angular pattern directly. A near-field scan with an appropriate transform, or a qualified far-field range, answers a different measurement question.",
      },
    ],
    questions: [
      {
        prompt: 'A C-band weather radar operates at 6.0 GHz with a 2.0 m parabolic dish. Compute free-space wavelength \\(\\lambda\\) and Fraunhofer far-field distance \\(R_{F}\\), and assess a roof-to-roof calibration test placed 50 m away.',
        answer: '\\(\\lambda = \\frac{3.00 \\times 10 ^{8}}{6.0 \\times 10 ^{9}} = 0.05\\,\\mathrm{m} (5\\,\\mathrm{cm})\\), so \\(R_{F} \\approx \\frac{2 D ^{2}}{\\lambda} = \\frac{2 (2.0) ^{2}}{0.05} = 160\\,\\mathrm{m}\\). At 50 m (< 160 m), the test reflector lies deep in the radiating near field, so far-field gain and beam-pattern formulas cannot be applied without near-field phase correction.',
      },
      {
        prompt: 'An ideal linearly polarized test horn is rotated 60° relative to a linearly polarized receive feed. What is the polarization mismatch loss in dB?',
        answer: 'Power coupling is \\(\\cos^2 60^\\circ = (0.5)^2 = 0.25\\), which corresponds to \\(10 \\log _{10} (0.25) = - 6.02\\,\\mathrm{dB}\\) (a 6.02 dB polarization loss).',
      },
      {
        prompt: 'When free-space distance from an antenna triples (R → 3R), compare the change in one-way electric field magnitude, one-way power density, and two-way monostatic point-target echo power.',
        answer: 'One-way field magnitude |E| scales by \\(\\frac{1}{3}\\); one-way power density S scales by \\(\\frac{1}{3 ^{2}} = \\frac{1}{9} (- 9.54\\,\\mathrm{dB})\\); and two-way monostatic point-target echo power \\(P_{r}\\) scales by \\(\\frac{1}{3 ^{4}} = \\frac{1}{81} (- 19.08\\,\\mathrm{dB})\\).',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 02 §2.1–2.2 Waves, Polarization & Far Field (pp. 30–33)' },
      { label: 'Vol. I Answer Key · Phase 02 KC 2.1–2.2, Q1–Q2 & F02.01–F02.02 (pp. 14–16)' },
    ],
  },
  {
    id: 'multipath-terrain-weather',
    prerequisites: ['waves-polarization-farfield'],
    title: 'Multipath, terrain & atmospheric propagation',
    summary: 'Predict fades, shadows, ray bending, and rain loss by combining coherent multipath fields, terrain geometry, refractivity gradients, and two-way attenuation.',
    lab: 'multipath-terrain-weather',
    concepts: [
      {
        title: 'Coherent multipath reinforcement and cancellation',
        text: 'When a direct wave and a smooth water- or ground-reflected wave reach a target coherently, complex electric fields add before squaring: \\(E_{\\mathrm{total}} = \\sum a_{k} e ^{j \\phi_{k}}\\) and \\(P \\propto | E_{\\mathrm{total}} | ^{2}\\). Two equal-amplitude paths give \\(| A + A e ^{j \\phi} | ^{2} = A ^{2} (2 + 2 \\cos \\phi)\\), swinging from \\(4 A ^{2} (+ 6.02\\,\\mathrm{dB})\\) in phase down to 0 (deep fade) at \\(\\phi = \\pi\\); incoherent power addition \\(2 A ^{2}\\) holds only when phase randomizes rapidly.' +
          "\n\nAt a 10 cm wavelength, increasing one path by 5 cm changes its relative phase by half a cycle. Two comparable contributions can go from reinforcement to cancellation over a small geometric change. Averaging received powers before adding the fields would erase that effect, even if both separate powers were correct.",
      },
      {
        title: 'Reflection, edge diffraction, and terrain masking',
        text: 'Smooth surfaces much larger than \\(\\lambda\\) produce directional specular reflections, rough surfaces scatter energy diffusely, and sharp ridges diffract weakened fields slightly into geometric shadow zones. When topography completely blocks line of sight (terrain masking), adding digital integration gain cannot conjure echoes that never reached the reflector.' +
          "\n\nPlot the terrain and the line of sight in the same height datum. A ridge can block the direct path, and an obstacle just below that line can still intrude into the first Fresnel zone. Sharp edges also diffract some energy into the shadow. A simple visible/hidden flag is useful screening, while a loss estimate needs more geometry.",
      },
      {
        title: 'Refractivity bending and two-way weather effects',
        text: 'Vertical gradients in atmospheric temperature, pressure, and humidity bend radio rays—causing standard refraction (often approximated by a \\(\\frac{4}{3}\\)-Earth radius model), subrefraction (upward bend), superrefraction, or coastal surface ducting. Precipitation introduces two distinct frequency-dependent mechanisms: two-way path attenuation \\(L_{\\mathrm{2way}} = 2\\alpha R\\) for a uniform rain path, with \\(\\alpha\\) in dB/km and the one-way path length \\(R\\) in km, plus volumetric backscatter clutter.' +
          "\n\nSeparate bending from loss when describing a wet or layered atmosphere. The refractive profile moves the beam footprint and changes the altitude sampled. Rain can attenuate both legs and reduce the received power from a more distant object. A range gate can still be correctly timed while its visibility estimate is wrong.",
      },
      {
        title: 'Choosing a decision-appropriate propagation model',
        text: 'Credible siting studies layer models progressively: Level 1 free-space bounds, Level 2 terrain visibility and standard refraction, Level 3 two-ray/diffraction/clutter surfaces, and Level 4 seasonal weather and measured field validation—taking care never to double-count atmospheric loss inside a lumped system-loss term.' +
          "\n\nChoose the simplest model that answers the decision within the tolerance. Free-space spreading is a good first budget in open line of sight. A coastal coverage claim needs an additional horizon and terrain check. If the conclusion changes across plausible weather or surface conditions, show that sensitivity alongside the nominal result.",
      },
    ],
    questions: [
      {
        prompt: 'A harbor radar illuminates a channel marker via a direct path of field amplitude \\(A = 1.0\\) and a calm-water bounce of amplitude 0.5A. Find the minimum and maximum normalized power relative to the direct path alone in linear units and dB.',
        answer: 'Adding coherent fields gives destructive minimum \\(| 1.0 - 0.5 | ^{2} = 0.25 (- 6.02\\,\\mathrm{dB})\\) at \\(\\Delta \\phi = 180 ^{\\circ}\\) and constructive maximum \\(| 1.0 + 0.5 | ^{2} = 2.25 (+ 3.52\\,\\mathrm{dB})\\) at \\(\\Delta \\phi = 0 ^{\\circ}\\). A tiny tide or vessel heave that shifts path difference by \\(\\lambda/2\\) flips between those two extremes.',
      },
      {
        prompt: 'An X-band marine radar looks through a 20 km uniform rainband with one-way specific attenuation \\(\\alpha = 0.15\\,\\mathrm{dB/km}\\) to observe a cargo ship at the far edge. Compute two-way rain loss and name a second way the rainstorm degrades detection.',
        answer: 'One-way loss is \\(0.15 \\times 20 = 3.0\\,\\mathrm{dB}\\), so monostatic two-way attenuation is \\(2 \\times 3.0 = 6.0\\,\\mathrm{dB}\\) (reducing ship echo power fourfold). Simultaneously, raindrops inside the resolution volume generate distributed volumetric backscatter clutter that raises local background thresholds.',
      },
      {
        prompt: 'Why is a free-space radar equation insufficient for predicting low-elevation coastal vessel coverage on warm summer afternoons?',
        answer: 'Low-elevation coastal paths experience strong sea-surface multipath lobing, sea-clutter backscatter, and humidity/temperature inversions that create evaporation ducts or anomalous refraction—altering apparent radar horizon and fade locations far from free-space \\(\\frac{1}{R ^{4}}\\) curves.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 02 §2.3–2.4 Multipath, Terrain & Weather (pp. 33–38)' },
      { label: 'Vol. I Answer Key · Phase 02 Solutions & F02.03–F02.06 (pp. 14–17)' },
    ],
  },
  {
    id: 'sampling-pulse-compression',
    prerequisites: ['two-time-scales-in-an-echo-record'],
    title: 'Digital I/Q sampling & pulse compression',
    summary: 'Digitize conditioned baseband echoes cleanly and use matched-filter chirp compression to achieve fine range resolution without sacrificing pulse energy.',
    lab: 'chirp',
    concepts: [
      {
        title: 'Quadrature digitization, range bins, and clipping',
        text: 'A digital receiver filters the selected band, mixes to I/Q baseband against a phase-locked oscillator, and samples at rate \\(f_{s}\\), spacing adjacent fast-time range samples by \\(\\Delta R_{s} = \\frac{c}{2 f_{s}}\\). Effective dynamic range depends on analog linearity, clock jitter, and effective number of bits (ENOB)—not nominal ADC bit count alone—and increasing \\(f_{s}\\) never restores a waveform clipped by analog saturation.' +
          "\n\nA sample carries a timestamp and a digital amplitude. Quantization rounds that amplitude, while clipping discards values beyond full scale. A later filter can reduce quantization noise in some settings, but it cannot recover clipped peaks. Inspect raw I/Q and sample-clock metadata before trusting range bins.",
      },
      {
        title: 'Matched filtering maximizes output SNR',
        text: 'For a known waveform \\(s(t)\\) corrupted by additive white Gaussian noise (AWGN), the linear filter maximizing peak output SNR is the time-reversed complex conjugate \\(h(t) = s^*(T-t)\\). At peak alignment, signal contributions sum coherently to total pulse energy \\(E = \\int \\lvert s(t) \\rvert^2\\,dt\\) so output SNR scales with \\(\\frac{E}{N _{0}}\\) rather than instantaneous peak transmit power.' +
          "\n\nThe matched filter computes how well the received samples agree with a delayed replica of the transmitted waveform. At the correct delay, signal terms line up with the replica while uncorrelated noise mostly does not. If the waveform or Doppler differs significantly from the replica, the resulting processing gain can fall.",
      },
      {
        title: 'Chirp compression and sidelobe masking',
        text: 'Sweeping a long pulse of duration T across modulation bandwidth B (time–bandwidth product BT ≫ 1) decouples transmitted energy from range resolution \\(\\Delta R \\approx \\frac{c}{2 B}\\). However, linear-FM ambiguity surfaces exhibit range–Doppler coupling and sinc-like range sidelobes (the first is about −13.3 dB for an unweighted, large-BT chirp) that can bury a weak echo sitting beside a strong reflector unless mismatched/windowed compression is applied.' +
          "\n\nFor equal peak power, a longer chirp carries more energy. Its useful bandwidth determines how narrowly a matched processor can concentrate a return in delay. The response also has sidelobes, which may conceal a weak neighboring echo. A window can reduce sidelobes while broadening the main peak.",
      },
    ],
    questions: [
      {
        prompt: 'An airborne Earth-observation radar transmits an 80 μs linear FM chirp spanning \\(B = 25\\,\\mathrm{MHz}\\) and samples complex baseband at \\(f_{s} = 30\\,\\mathrm{MHz}\\). Find the physical pulse length and the corresponding uncompressed range extent, time–bandwidth product BT, compressed range resolution \\(\\Delta R\\), and ADC range-sample spacing.',
        answer: 'The pulse occupies \\(c\\tau_{p} \\approx 24.0\\,\\mathrm{km}\\) along its propagation path. At the receiver it spans \\(\\frac{c\\tau_{p}}{2} \\approx 12.0\\,\\mathrm{km}\\) on the monostatic range axis, while BT \\(= 25 \\times 10 ^{6} \\times 80 \\times 10 ^{-6} = 2{,}000\\). After matched filtering, nominal resolution sharpens to \\(\\Delta R \\approx \\frac{c}{2 B} = \\frac{3.00 \\times 10 ^{8}}{50 \\times 10 ^{6}} = 6.0\\,\\mathrm{m}\\), sampled on a \\(\\Delta R_{s} = \\frac{c}{2 f_{s}} = 5.0\\,\\mathrm{m}\\) grid.',
      },
      {
        prompt: 'A small wooden boat sits 25 m in range from a massive steel bridge pier. Even with 5 m chirp resolution, why might a standard matched filter miss the boat, and what filter change helps?',
        answer: 'The steel pier can be 30–50 dB stronger than the wooden boat, so its unwindowed pulse-compression sidelobes can dominate weaker echoes in nearby bins. The strongest sidelobe is about −13.3 dB below the peak for a large time–bandwidth product. The level at 25 m depends on the exact response. Applying a sidelobe-control window (mismatched filter) suppresses range sidelobes at the cost of a slightly wider mainlobe and ~1–2 dB SNR loss.',
      },
      {
        prompt: 'Why must every digitized pulse packet carry both an exact trigger timestamp and a coherent oscillator phase reference?',
        answer: 'Trigger-to-ADC timing establishes the absolute \\(t = 0\\) delay origin for range \\(R = \\frac{c \\tau}{2}\\), while a consistent phase reference across pulses is mandatory for slow-time Doppler FFTs, MTI clutter cancellation, and synthetic-aperture focusing.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 03 §3.1–3.2 Sampling, Matched Filtering & Compression (pp. 39–42, 47–48)' },
      { label: 'Vol. I Answer Key · Phase 03 KC 3.1–3.2, Q2 & F03.01–F03.02, F03.07–F03.08 (pp. 18, 20–21)' },
    ],
  },
  {
    id: 'range-doppler-mti',
    prerequisites: ['two-time-scales-in-an-echo-record', 'doppler-prf-tradeoff'],
    title: 'Range–Doppler maps, MTI & windowing',
    summary: 'Transform pulse trains into two-dimensional range–velocity maps, cancel stationary clutter with delay-line filters, and manage windowing and scaling tradeoffs.',
    lab: 'range-doppler',
    concepts: [
      {
        title: 'Two-dimensional fast-time / slow-time processing',
        text: 'In a pulsed-Doppler coherent processing interval (CPI) of N uniform pulses at rate PRF (duration \\(T_{\\mathrm{CPI}} = \\frac{N}{\\mathrm{PRF}}\\)), each pulse is first compressed in fast time to form a range–pulse matrix y[r, p], then transformed across pulses via an N-point slow-time FFT at every range bin. Doppler bin spacing is \\(\\Delta f_{D} = \\frac{\\mathrm{PRF}}{N}\\), corresponding to radial velocity spacing \\(\\Delta v \\approx \\frac{\\lambda \\cdot \\mathrm{PRF}}{2 N} = \\frac{\\lambda}{2 T_{\\mathrm{CPI}}}\\).' +
          "\n\nLay the samples out with fast time across each row and pulse number down the columns. Range processing runs along rows, then Doppler processing follows each range gate down a column. A swapped axis or clock can move a perfectly recognizable peak to the wrong physical coordinates.",
      },
      {
        title: 'Coherent versus noncoherent integration',
        text: 'Summing N phase-aligned pulses coherently \\((| \\sum z_{n} | ^{2})\\) boosts output SNR by up to \\(N (10 \\log _{10} N \\,\\mathrm{dB})\\) in independent AWGN while preserving Doppler sign. If target phase fluctuates randomly, radial acceleration smears energy across Doppler bins, or range migrates across cells during \\(T_{\\mathrm{CPI}}\\), coherent gain drops; noncoherent power summation \\(\\sum | z_{n} | ^{2}\\) tolerates unknown phase but loses velocity sign.' +
          "\n\nCoherent integration aligns complex samples before summing. With equal aligned signals and independent noise, amplitude grows as the number of pulses while noise power grows linearly, yielding an SNR gain proportional to pulse count. Noncoherent integration combines detected magnitudes or powers when phase alignment is unavailable.",
      },
      {
        title: 'MTI clutter cancellation and blind speeds',
        text: 'Stationary terrain and buildings cluster near \\(f_{D} = 0\\,\\mathrm{Hz}\\) for a fixed sensor. A two-pulse moving-target indicator (MTI) canceller \\(y [p] = x [p] - x [p - 1]\\) applies high-pass response \\(| H (f_{D}) | = | 1 - e ^{\\frac{- j 2 \\pi f_{D}}{\\mathrm{PRF}}} | = 2 | \\sin (\\frac{\\pi f_{D}}{\\mathrm{PRF}}) |\\), nulling static clutter at \\(f_{D} = 0\\) but also erasing real targets near zero radial speed and at recurring blind speeds \\(v_{r} = \\frac{m \\lambda \\cdot \\mathrm{PRF}}{2}\\).' +
          "\n\nA two-pulse canceler subtracts consecutive samples, giving zero for a return unchanged between pulses. A moving echo can also be nulled when its phase advances by a whole cycle per interval. This explains blind speeds even when a true object is strong at the receiver.",
      },
      {
        title: 'Window sidelobes, ENBW, and FFT scaling contracts',
        text: 'Replacing a rectangular slow-time window (−13.3 dB peak sidelobe, \\(\\mathrm{ENBW} = 1.0\\) bin) with a Hann taper drops peak sidelobes to −31.5 dB so weak moving echoes stand clear of wind-blown clutter skirts, at the price of doubling mainlobe null width, halving coherent amplitude gain, and widening equivalent noise bandwidth to 1.5 bins. Downstream detectors require documented FFT scaling.' +
          "\n\nA window depresses the ends of the observation so energy from an off-bin tone leaks less strongly into distant bins. It also widens the mainlobe and changes signal and noise scaling. Equivalent noise bandwidth expresses the noise admitted relative to a reference bin. Record the window and normalization with any reported dB values.",
      },
    ],
    questions: [
      {
        prompt: 'A C-band \\((\\lambda = 0.05\\,\\mathrm{m})\\) airport weather/traffic testbed transmits \\(N = 128\\) coherent pulses at \\(\\mathrm{PRF} = 2{,}000\\,\\mathrm{Hz}\\). Compute CPI duration, Doppler bin spacing \\(\\Delta f_D\\), velocity-bin spacing \\(\\Delta v\\), and ideal coherent SNR gain.',
        answer: '\\(T_{\\mathrm{CPI}} = \\frac{128}{2{,}000} = 0.064\\,\\mathrm{s} (64\\,\\mathrm{ms})\\); \\(\\Delta f_{D} = \\frac{2{,}000}{128} = 15.625\\,\\mathrm{Hz}\\); \\(\\Delta v = \\frac{\\lambda \\cdot \\mathrm{PRF}}{2 N} = \\frac{0.05 \\times 2{,}000}{256} \\approx 0.391\\,\\mathrm{m/s}\\) (within an unambiguous span of ±25 m/s); and ideal coherent gain in AWGN is \\(10 \\log _{10} (128) \\approx 21.07\\,\\mathrm{dB}\\).',
      },
      {
        prompt: 'At \\(\\lambda = 0.03\\,\\mathrm{m}\\) and \\(\\mathrm{PRF} = 1{,}000\\,\\mathrm{Hz}\\), a radar uses a two-pulse MTI canceller \\(y [p] = x [p] - x [p - 1]\\). At what nonzero radial speeds will a moving vehicle completely vanish into a filter notch?',
        answer: 'Blind speeds occur whenever inter-pulse phase shift is an integer multiple of \\(2 \\pi (f_{D} = m \\cdot \\mathrm{PRF})\\), giving \\(v_{\\mathrm{blind}} = \\frac{m \\lambda \\cdot \\mathrm{PRF}}{2} = \\frac{m \\times 0.03 \\times 1{,}000}{2} = \\pm 15\\,\\mathrm{m/s}\\), ±30 m/s, ±45 m/s, and so on (plus near-zero radial speeds). Staggered PRFs shift these notches apart.',
      },
      {
        prompt: 'Why must an engineering team lock down FFT normalization (such as 1, \\(\\frac{1}{\\sqrt{N}}\\), or \\(\\frac{1}{N}\\), plus window coherent-gain compensation) in its software interface spec?',
        answer: 'Changing FFT or window normalization shifts numerical bin powers by factors of N or \\(N ^{2}\\), which silently breaks fixed thresholds, reported SNR/dBsm calibration, and regression comparisons even when underlying signal statistics are unchanged.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 03 §3.3–3.4 Slow-Time Doppler, MTI & Windows (pp. 42–49)' },
      { label: 'Vol. I Answer Key · Phase 03 Solutions & F03.03–F03.06 (pp. 18–21)' },
    ],
  },
  {
    id: 'transmitters-tr-isolation',
    title: 'Transmitters, power amplifiers & T/R isolation',
    summary: 'Budget peak versus average RF power, protect chirp fidelity from amplifier compression, and isolate sensitive receivers during high-power transmission.',
    lab: 'transmitters-tr-isolation',
    concepts: [
      {
        title: 'Duty cycle, average RF power, and thermal load',
        text: 'For rectangular pulses of width \\(\\tau_p\\) at rate PRF, transmit duty cycle is \\(d = \\mathrm{PRF} \\cdot \\tau_{p}\\) and average RF output is \\(P_{\\mathrm{avg}} = P_{\\mathrm{peak}} \\cdot d\\). While peak power stresses waveguide breakdown and receiver protectors, average RF power and power-amplifier wall-plug efficiency govern DC supply sizing and cooling—distinct from directional \\(\\mathrm{EIRP} = P_{t} G_{t}\\).' +
          "\n\nA transmitter delivering 1 kW during pulses at 1% duty cycle supplies 10 W average RF power into its load. Electrical input can be far larger than 10 W because the amplifier is imperfect and other circuits also consume power. Peak power determines voltage stress, while average losses and cooling determine steady temperature.",
      },
      {
        title: 'Amplifier nonlinearity and spectral regrowth',
        text: 'Driving an RF power amplifier near or beyond its 1 dB compression point \\((P_{\\mathrm{1dB}})\\) introduces amplitude compression (AM/AM) and phase distortion (AM/PM). Nonlinearity generates out-of-band harmonics and third-order intermodulation (IM3) spurs that violate spectrum masks, while distorting chirp envelopes and raising pulse-compression range sidelobes.' +
          "\n\nWhen an amplifier approaches saturation, output is no longer proportional to input. A waveform whose amplitude varies can acquire distortion and unwanted neighboring-frequency energy. Compare the observed spectrum before and after amplification at the same stated measurement settings. Backoff often improves linearity while reducing the usable average power.",
      },
      {
        title: 'Duplexing, leakage, and near-range blind zones',
        text: 'Shared-aperture monostatic radars route +50 to +90 dBm transmit pulses away from −100 dBm low-noise amplifiers using circulators, T/R switches, and receiver limiters, leaving residual leakage \\(P_{\\mathrm{leak}} (\\,\\mathrm{dBm}) \\approx P_{\\mathrm{tx}} (\\,\\mathrm{dBm}) - I_{\\mathrm{iso}} (\\,\\mathrm{dB})\\). Because the receiver is blanked during \\(\\tau_p\\) and requires protector recovery \\(\\tau_{\\mathrm{rec}}\\), echoes closer than \\(R_{\\mathrm{min}} \\approx \\frac{c (\\tau_{p} + \\tau_{\\mathrm{rec}})}{2}\\) are eclipsed; simultaneous FMCW radars instead rely on continuous antenna/coupler isolation.' +
          "\n\nDuring transmission leakage may exceed the receiver’s usable input range. Protection and switching reduce risk, but analog stages still take time to settle. A sample recorded before the chain recovers cannot be trusted. A 2 μs total blanked interval corresponds to about 300 m of unavailable monostatic range in air.",
      },
    ],
    questions: [
      {
        prompt: 'A solid-state weather radar transmitter delivers 4 kW peak RF pulses of duration \\(\\tau_{p} = 15\\,\\mathrm{\\mu s}\\) at \\(\\mathrm{PRF} = 1{,}000\\,\\mathrm{Hz}\\) with 40% DC-to-RF power-amplifier efficiency. Compute duty cycle, average RF power, and approximate PA DC input power.',
        answer: 'Duty cycle \\(d = 1{,}000\\,\\mathrm{Hz} \\times 15 \\times 10 ^{-6} s = 0.015 (1.5 \\%)\\). Average RF power is \\(P_{\\mathrm{avg}} = 4{,}000\\,\\mathrm{W} \\times 0.015 = 60\\,\\mathrm{W}\\), requiring roughly \\(\\frac{60\\,\\mathrm{W}}{0.40} = 150\\,\\mathrm{W}\\) of DC PA input power (leaving ~90 W of heat to dissipate).',
      },
      {
        prompt: 'A 1 kW (+60 dBm) pulsed transmitter feeds an antenna through a circulator and T/R limiter providing 75 dB total isolation, with \\(\\tau_{p} = 8\\,\\mathrm{\\mu s}\\) and limiter/LNA recovery \\(\\tau_{\\mathrm{rec}} = 2\\,\\mathrm{\\mu s}\\). Find peak leakage into the LNA and the near-range clear-listening boundary.',
        answer: 'Peak leakage is \\(+ 60\\,\\mathrm{dBm} - 75\\,\\mathrm{dB} = - 15\\,\\mathrm{dBm}\\) (which must sit below the LNA damage limit, though it may still compress gain during transmit). Full sensitivity resumes after \\(8 + 2 = 10\\,\\mathrm{\\mu s}\\), creating an eclipsed/degraded near-range zone inside \\(R_{\\mathrm{min}} \\approx \\frac{3.00 \\times 10 ^{8} \\times 10 \\times 10 ^{-6}}{2} = 1.50\\,\\mathrm{km}\\).',
      },
      {
        prompt: 'Why can backing off power-amplifier drive by 3 dB improve weak-target visibility near strong clutter reflectors even though transmit energy drops?',
        answer: 'Operating linearly below compression preserves chirp amplitude/phase fidelity and suppresses AM/AM, AM/PM, and spectral regrowth—preventing elevated matched-filter sidelobes from strong clutter that would otherwise swamp nearby weak echoes.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 04 §4.1–4.2 Transmitters & T/R Isolation (pp. 50–53, 57–58)' },
      { label: 'Vol. I Answer Key · Phase 04 KC 4.1–4.2, Q1, Q4 & F04.01–F04.03 (pp. 22–25)' },
    ],
  },
  {
    id: 'receiver-noise-calibration',
    prerequisites: ['decibels-model-ledgers', 'rf-subassemblies'],
    title: 'Receiver noise figure, dynamic range & timing',
    summary: 'Cascade receiver noise figures in linear units, balance weak-signal sensitivity against front-end overload, and calibrate nanosecond timing biases.',
    lab: 'receiver-noise-calibration',
    concepts: [
      {
        title: 'Thermal noise floor and linear Friis cascades',
        text: 'At reference temperature \\(T _{0} = 290\\,\\mathrm{K}\\), thermal noise spectral density \\(k T _{0}\\) is −174 dBm/Hz, so receiver input-referred noise floor in bandwidth B is \\(N_{\\mathrm{dBm}} \\approx - 174 + 10 \\log _{10} (B_{\\mathrm{Hz}}) + \\mathrm{NF}_{\\mathrm{dB}}\\). Across cascaded stages, Friis’s formula \\(F_{\\mathrm{sys}} = F _{1} + \\frac{F _{2} - 1}{G _{1}} + \\frac{F _{3} - 1}{G _{1} G _{2}}\\) uses linear ratios—showing why a low-noise, high-gain first LNA suppresses downstream mixer noise while passive cable loss ahead of the LNA directly degrades NF dB-for-dB.' +
          "\n\nThe first amplifier usually matters most to a cascade noise budget because its gain reduces the input-referred contribution of later stages. A lossy passive component in front is particularly costly because it attenuates the echo before amplification. Quote noise factor as a linear ratio in Friis, then convert the final result to dB.",
      },
      {
        title: 'The hardware dynamic-range triangle',
        text: 'Receivers face a three-way tension among sensitivity (low NF for faint distant echoes), strong-signal headroom (high input \\(P_{\\mathrm{1dB}}\\) and ADC full-scale limit against clutter and TX leakage), and instantaneous bandwidth. Adding front-end gain lowers downstream noise impact but hastens analog compression, which no post-ADC algorithm can undo.' +
          "\n\nThe weak end is limited by noise and the strong end by compression or digitizer clipping. Between them, unexpected tones or intermodulation can also look like targets. Check full-scale conditions with both the expected echo and stronger nearby signals rather than assuming the nominal bit count describes usable dynamic range.",
      },
      {
        title: 'Shared clocks, timing bias, and phase calibration',
        text: 'Coherent radars lock waveform triggers, local oscillators, and ADC sample clocks to one master reference. An uncalibrated delay offset \\(\\Delta t\\) biases monostatic range by \\(\\Delta R = \\frac{c \\cdot \\Delta t}{2} (10\\,\\mathrm{ns} \\to 1.5\\,\\mathrm{m})\\) and shifts carrier phase by \\(\\Delta \\phi = 2 \\pi f_{c} \\Delta t\\), while unsynchronized oscillator drift ruins slow-time Doppler coherence. Calibration constants must specify their physical reference plane and travel as versioned metadata with recorded I/Q.' +
          "\n\nA fixed 20 ns timestamp offset implies roughly 3 m of range bias. A relative phase offset between channels has a different consequence, shifting an angle estimate or reducing coherent sum gain. Use a known reference to measure each error and preserve which clock and channel configuration the correction applies to.",
      },
    ],
    questions: [
      {
        prompt: 'A 290 K receiver has a 2.0 dB passive rotary-joint/cable loss ahead of an LNA \\((G_{\\mathrm{LNA}} = 20\\,\\mathrm{dB} , \\mathrm{NF}_{\\mathrm{LNA}} = 2.5\\,\\mathrm{dB})\\), followed by a mixer with \\(\\mathrm{NF}_{\\mathrm{mix}} = 9.5\\,\\mathrm{dB}\\) in an 8 MHz noise bandwidth. Compute cascaded NF at the antenna port and the input-referred noise floor.',
        answer: 'In linear units: passive loss \\(L = 10 ^{0.2} = 1.585 (F _{1} = 1.585 , G _{1} = \\frac{1}{1.585} = 0.631)\\), \\(F _{2} = 10 ^{0.25} = 1.778\\), \\(G _{2} = 100\\), \\(F _{3} = 10 ^{0.95} = 8.913\\). Then \\(F_{\\mathrm{sys}} = 1.585 + \\frac{1.778 - 1}{0.631} + \\frac{8.913 - 1}{0.631 \\times 100} = 1.585 + 1.233 + 0.125 = 2.943\\), or \\(\\mathrm{NF}_{\\mathrm{sys}} = 10 \\log _{10} (2.943) = 4.69\\,\\mathrm{dB}\\) (2.0 dB pre-LNA loss + 2.5 dB LNA + ~0.19 dB mixer). Noise floor is \\(- 174 + 10 \\log _{10} (8 \\times 10 ^{6}) + 4.69 = - 174 + 69.03 + 4.69 = - 100.28\\,\\mathrm{dBm}\\).',
      },
      {
        prompt: 'During a bench loop-back check, an uncalibrated 40 ns trigger-to-ADC delay offset goes unnoticed, and on an X-band (10 GHz) four-channel array one cable is 5 ps longer than its neighbors. Find the monostatic range bias and the inter-channel phase offset.',
        answer: 'A 40 ns round-trip timing bias shifts reported range by \\(\\Delta R = \\frac{c \\cdot \\Delta t}{2} \\approx \\frac{3.00 \\times 10 ^{8} \\times 40 \\times 10 ^{-9}}{2} = 6.0\\,\\mathrm{m}\\) at all distances. At 10 GHz, 5 ps of path delay shifts RF phase by \\(360 ^{\\circ} \\times 10 ^{10} \\,\\mathrm{Hz} \\times 5 \\times 10 ^{-12} s = 18.0 ^{\\circ}\\), enough to measurably squint or raise sidelobes on a precision array unless calibrated out.',
      },
      {
        prompt: 'A marine radar shows excellent noise figure on weak offshore buoys yet distorts and misses large vessels passing within 500 m. Diagnose the likely receiver mechanism.',
        answer: 'Close-range vessel echoes (or T/R recovery transients) exceed the receiver’s input 1 dB compression point or ADC full-scale ceiling—putting the chain in compression-limited overload rather than noise-limited operation. Sensitivity time control (STC), switched front-end attenuation, or higher-headroom stages are needed.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 04 §4.3–4.4 Receiver Noise, Dynamic Range & Calibration (pp. 54–58)' },
      { label: 'Vol. I Answer Key · Phase 04 Solutions & F04.04–F04.06 (pp. 22–25)' },
    ],
  },
  {
    id: 'antenna-aperture-patterns',
    title: 'Antenna gain, aperture & sidelobe patterns',
    summary: 'Link physical aperture dimensions to directional gain, cross-range beamwidth, sidelobe contamination, and amplitude-tapering tradeoffs.',
    lab: 'array',
    concepts: [
      {
        title: 'Directivity, efficiency, and effective aperture',
        text: 'Directivity \\(D_{\\mathrm{dir}}\\) measures how sharply an antenna concentrates radiated power relative to an isotropic sphere; realized gain \\(G = \\eta D_{\\mathrm{dir}}\\) (\\(0 < \\eta \\le 1\\), quoted in dBi) accounts for ohmic and feed losses. Receive capture area and linear gain obey the fundamental wavelength identity \\(A_{e} = \\frac{G \\lambda ^{2}}{4 \\pi}\\).' +
          "\n\nDirectivity measures how strongly an antenna concentrates its radiation compared with an isotropic radiator. Gain includes losses, so an inefficient antenna can still have a narrow pattern but deliver less usable power. Effective receiving area is the flux-to-power conversion for aligned polarization at the specified direction.",
      },
      {
        title: 'Beamwidth scale versus angle-estimation precision',
        text: 'An aperture of width D produces a half-power (−3 dB) mainlobe angular width on the order of \\(\\theta_{\\mathrm{3dB}} \\approx \\frac{k \\lambda}{D}\\) radians (with \\(k \\approx 0.89\\)–1.22 depending on shape and illumination taper), spanning a cross-range spot width \\(R\\theta_{\\mathrm{3\\,dB}}\\) at distance R. While \\(\\theta_{\\mathrm{3\\,dB}}\\) governs two-target angular resolution, a calibrated high-SNR estimator can pinpoint a single isolated reflector to a small fraction of a beamwidth.' +
          "\n\nThe beamwidth is a property of the response to angle. A sufficiently strong single return can be centered much more precisely than that width, just as the center of a broad image spot can be fitted. Two overlapping sources, channel mismatch, or a biased pointing reference change the problem and can dominate the achieved accuracy.",
      },
      {
        title: 'Sidelobe ingress and illumination tapering',
        text: 'Real installed patterns follow \\(\\lvert \\mathrm{AF}(\\theta) \\cdot \\mathrm{EF}(\\theta) \\rvert^2\\), where the array factor AF combines elements and EF is the individual element pattern. Real hardware changes the pattern through radomes, struts, and mutual coupling. Because sidelobes remain nonzero, an off-axis vessel whose boresight-equivalent echo is 35 dB stronger than a buoy can overpower it if the combined transmit and receive pattern imposes only 25 dB of sidelobe attenuation (+10 dB net advantage) and report a false bearing. Tapering edge illumination lowers sidelobes at the cost of a wider mainbeam and lower aperture efficiency.' +
          "\n\nTapering means feeding or illuminating the aperture edges less strongly. This reduces the sharp discontinuity at the edge, and typically lowers angular sidelobes at the price of a wider main beam and some peak gain. Compare the loaded pattern with representative nearby strong returns rather than reading sidelobe level alone.",
      },
    ],
    questions: [
      {
        prompt: 'An X-band harbor surveillance antenna operates at \\(\\lambda = 3.0\\,\\mathrm{cm}\\) with realized gain \\(G = 33\\,\\mathrm{dBi}\\) (linear 1,995) and physical horizontal width \\(D = 1.8\\,\\mathrm{m}\\). Estimate its effective aperture \\(A_{e}\\), approximate beamwidth scale \\(\\lambda/D\\) in degrees, and cross-range beam footprint at 12 km.',
        answer: '\\(A_{e} = \\frac{G \\lambda ^{2}}{4 \\pi} = \\frac{1{,}995 \\times (0.03) ^{2}}{4 \\pi} \\approx 0.143\\,\\mathrm{m^2}\\). Angular scale \\(\\frac{\\lambda}{D} = \\frac{0.03}{1.8} = 0.01667\\,\\mathrm{rad} \\approx 0.95 ^{\\circ}\\) (practical tapered −3 dB beamwidth ~1.0°–1.2°), projecting a cross-range cell width of roughly \\(12{,}000\\,\\mathrm{m} \\times 0.01667 \\approx 200\\,\\mathrm{m}\\) at 12 km.',
      },
      {
        prompt: 'At the same range bin, a small kayak on antenna boresight returns −75 dBm while a container ship 18° off axis produces a mainbeam-equivalent return 50 dB stronger than the kayak through a −22 dB one-way sidelobe on a shared TX/RX antenna. Compare their received powers.',
        answer: 'When TX and RX share the −22 dB one-way sidelobe, two-way sidelobe attenuation is −44 dB; a ship +50 dB stronger still arrives at \\(- 75 + (50 - 44) = - 69\\,\\mathrm{dBm}\\), beating the boresight kayak by +6 dB and creating a false boresight bearing unless sidelobe blanking or lower-sidelobe tapers are used.',
      },
      {
        prompt: 'Why does tripling horizontal antenna width D at fixed wavelength improve angular resolution by ~3× without changing range resolution?',
        answer: 'Horizontal beamwidth \\(\\theta \\propto \\frac{\\lambda}{D}\\) shrinks threefold, tightening cross-range separation \\(R\\theta\\), whereas slant-range resolution \\(\\Delta R \\approx \\frac{c}{2 B}\\) is determined solely by waveform modulation bandwidth B.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 05 §5.1–5.2 Gain, Aperture, Patterns & Sidelobes (pp. 59–62, 67–68)' },
      { label: 'Vol. I Answer Key · Phase 05 KC 5.1–5.2, Q1–Q3 & F05.01, F05.03–F05.04 (pp. 26–29)' },
    ],
  },
  {
    id: 'phased-arrays-scanning',
    prerequisites: ['antenna-aperture-patterns', 'phase-as-a-place-in-a-cycle'],
    title: 'Phased-array steering & scan schedules',
    summary: 'Steer beams electronically with progressive element phase shifts, avoid spatial-aliasing grating lobes, and budget dwell time against volume revisit rate.',
    lab: 'array',
    labPrompt: 'Steer the array away from broadside. Increase element spacing above half a wavelength and look for an additional strong lobe in the pattern.',
    concepts: [
      {
        title: 'Progressive phase gradient and grating lobes',
        text: 'In a uniform linear array with element spacing d, a plane wave from angle \\(\\theta _{0}\\) off broadside experiences path-length step \\(d \\sin \\theta _{0}\\) between neighbors, requiring steering phase step \\(\\Delta \\phi = - (\\frac{2 \\pi d}{\\lambda}) \\sin \\theta _{0}\\) to align coherently. When d exceeds \\(\\lambda/2\\), wide steering angles allow additional directions to match \\(\\Delta\\phi\\) modulo \\(2\\pi\\)—forming ambiguous grating lobes—while projected aperture \\(\\cos \\theta _{0}\\) broadens the beam and reduces off-boresight gain.' +
          "\n\nEach neighboring element sees a slightly different phase for a slanted wavefront. Apply the opposite relative shift and the channels add in the chosen direction. If the spacing is too large, another direction can satisfy the same phase differences modulo a full turn, so a strong grating lobe is indistinguishable by phase alone.",
      },
      {
        title: 'Analog, digital, and hybrid array architectures',
        text: 'Analog phased arrays apply RF/IF phase shifters and sum into one receiver, minimizing ADC cost while forming a single agile beam at a time. Digital beamforming digitizes elements or subarrays to form many simultaneous receive beams at higher data, power, and synchronization cost; hybrid subarrays balance both.' +
          "\n\nAn analog network can combine many elements into one output before digitization. A fully digital array samples individual channels, allowing multiple beams and retrospective beam changes within the captured data. A hybrid system digitizes subarrays. The recoverable spatial information depends on where irreversible combining occurred.",
      },
      {
        title: 'Coverage solid angle, dwell, and revisit budgets',
        text: 'Surveying M beam positions sequentially with dwell \\(T_{\\mathrm{dwell}}\\) and switching overhead \\(T_{\\mathrm{sw}}\\) takes \\(T_{\\mathrm{revisit}} = M (T_{\\mathrm{dwell}} + T_{\\mathrm{sw}}) + T_{\\mathrm{frame}}\\). Halving beamwidth in both azimuth and elevation quadruples M (4×), creating a fundamental search-throughput tension between single-look integration dwell and track update latency.' +
          "\n\nAn airport-style surveillance budget can spend longer on selected angular cells or revisit all cells sooner. Added dwell usually collects more usable measurements, but consumes time in the same scan budget. Compare the revisit interval as well as dwell and account for pointing, switching, and processing overhead.",
      },
      {
        title: 'Monopulse estimation and scan-angle calibration',
        text: 'Amplitude or phase monopulse compares simultaneous sum (Σ) and difference (Δ) beams on a single pulse so target RCS fluctuations do not corrupt angle estimates as they do in sequential lobing. Because mutual coupling and element patterns vary across steering angle and temperature, phase/gain calibration must be verified off boresight—a linear phase ramp shifts pointing, whereas random element errors raise sidelobes.' +
          "\n\nSet a reference direction with a known source and measure the sum and difference for small offsets on each side. This establishes the sign and slope of the ratio. Recheck away from broadside because scan angle and component errors can distort both the slope and where the ratio crosses zero.",
      },
    ],
    questions: [
      {
        prompt: 'A weather research linear array uses element spacing \\(d = \\frac{\\lambda}{2}\\) and steers its mainbeam to \\(\\theta _{0} = + 30 ^{\\circ}\\) from broadside. Compute the required progressive phase increment magnitude between adjacent elements, and state what happens if spacing is widened to \\(d = 0.85 \\lambda\\) at +30°.',
        answer: 'For \\(d = \\frac{\\lambda}{2}\\) and \\(\\theta _{0} = 30 ^{\\circ}\\), \\(| \\Delta \\phi | = 2 \\pi (0.5) \\sin (30 ^{\\circ}) = \\frac{\\pi}{2}\\,\\mathrm{rad} = 90.0 ^{\\circ}\\) per element. At \\(d = 0.85 \\lambda\\), \\(\\sin \\theta - \\sin 30 ^{\\circ} = \\frac{- 1}{0.85} = - 1.176\\) has a real solution \\(\\sin \\theta \\approx - 0.676 (\\theta \\approx - 42.6 ^{\\circ})\\), creating a grating lobe with the same array-factor peak as the main beam. The individual element pattern can change the relative heights of the two peaks.',
      },
      {
        prompt: 'A terminal weather phased array covers a sector with 120 beam positions using 12 ms coherent dwell and 3 ms switching/settling overhead per beam. Find the volume revisit time, then recompute if both azimuth and elevation beamwidths are halved at the same per-beam timing.',
        answer: 'Baseline revisit is \\(120 \\times (12 + 3) \\,\\mathrm{ms} = 1{,}800\\,\\mathrm{ms} = 1.80\\,\\mathrm{s}\\). Halving beamwidth in two orthogonal dimensions quadruples required pointings to ~480 beams, stretching sequential revisit to \\(480 \\times 15\\,\\mathrm{ms} = 7.20\\,\\mathrm{s}\\) unless digital multibeaming or shorter dwells compensate.',
      },
      {
        prompt: 'During anechoic chamber verification of a 16-element array commanded to +10.0°, the measured mainbeam peaks at +11.8° with normal sidelobes. Which calibration error explains this symptom?',
        answer: 'A systematic linear phase slope (or uncompensated true-time-delay gradient) across the element index shifts the entire array factor in angle without severely distorting mainlobe shape, whereas random per-channel phase/gain errors primarily elevate sidelobes and shallow out nulls.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 05 §5.3–5.4 Phased Arrays, Steering & Scan Strategy (pp. 63–68)' },
      { label: 'Vol. I Answer Key · Phase 05 KC 5.3–5.4, Q4–Q5 & F05.02, F05.05–F05.06 (pp. 26–29)' },
    ],
  },
  {
    id: 'detection-roc-fluctuation',
    markdown: true,
    title: 'Hypothesis testing, ROC & fluctuating targets',
    summary: 'Set decision thresholds from noise statistics, translate cell-level false alarm probabilities into scan alert rates, and account for fluctuating target fades.',
    minutes: 19,
    outcome: 'Count hits and false alarms against separate labelled populations, then interpret a threshold trade-off.',
    prerequisites: ['frequency-diversity'],
    intuition: 'Suppose a weather team compares radar readings against a trustworthy local rain label. Some rain readings are weak and some dry readings are noisy. Changing the alert threshold changes how many of both groups get flagged.',
    relevance: 'Optional preparation: [conditional probability](#course/probability-statistics-data-analysis/conditional-probability) and [event counts and waiting times](#course/probability-statistics-data-analysis/rates-and-waiting).',
    lab: 'detection',
    knowledgeCheck: detectionReadiness,
    concepts: [
      {
        title: 'Count alerts separately in each labelled group',
        text: `Use six synthetic observations. Each label comes from the independent reference, and each score comes from the radar. Declare an alert if the score is strictly above the chosen threshold.

| Reference label | Scores | Alerts above 2 | Alerts above 5 |
| --- | --- | ---: | ---: |
| Rain | 9, 6, 3 | 3 | 2 |
| Dry | 7, 4, 1 | 2 | 1 |

At threshold 2 the detection rate is 3/3, since all three rainy observations alert. The false-alarm rate is 2/3, since two of the three dry observations alert. At threshold 5 the rates are 2/3 and 1/3. There were three alerts in total at the second threshold, one of them false. Dividing one by those three alerts answers a different question. Here the fractions happen to agree because there were also three dry observations. If a further dry score of 1 is added, the false-alarm rate drops to 1/4 while the fraction of false alerts remains 1/3.

The receiver operating characteristic (ROC) puts false-alarm rate on the horizontal axis and detection rate on the vertical axis. These two thresholds give points (2/3, 1) and (1/3, 2/3). Raising the threshold trades fewer false alarms for a missed rainy observation. These six records illustrate the counting rule. Real estimates need more representative observations.`,
      },
      {
        title: 'Binary hypotheses and exponential power thresholds',
        text: 'Each resolution cell poses a statistical test between $H _{0}$ (noise/clutter only) and $H _{1}$ (target plus background). For circular complex Gaussian thermal noise $z \\sim \\mathrm{CN} (0 , \\mu _{0})$, a single square-law sample $T = | z | ^{2}$ follows an exponential distribution under $H _{0}$ with survival $P (T > \\gamma | H _{0}) = \\exp (\\frac{- \\gamma}{\\mu _{0}})$, yielding analytical threshold $\\gamma = - \\mu _{0} \\ln (P_{\\mathrm{FA}})$.' +
          "\n\nA threshold turns a continuous statistic into a decision between noise-only and signal-present hypotheses. First derive the probability of crossing it under noise alone, then evaluate signal-present data at that same threshold. The exponential result assumes an ideal power statistic from circular complex Gaussian noise.",
      },
      {
        title: 'ROC operating points and scan-level false alarms',
        text: 'Raising threshold $\\gamma$ lowers false-alarm probability $P_{\\mathrm{FA}} = \\Pr(\\text{decide } H_1 \\mid H_0)$ while simultaneously lowering detection probability $P_D = \\Pr(\\text{decide } H_1 \\mid H_1)$, tracing a receiver operating characteristic (ROC) curve. Testing $N_{\\mathrm{cells}}$ independent range–Doppler–angle cells per scan produces $N_{\\mathrm{cells}} \\cdot P_{\\mathrm{FA}}$ expected raw false alarms per scan, and $P_{\\mathrm{FA}}$ is never equal to $1 - \\Pr(H_1 \\mid \\text{alarm})$, which also depends on target prior prevalence.' +
          "\n\nA ROC plots detection probability against false-alarm probability as the threshold changes. The expected count depends on how many cells are tested and their per-cell false-alarm probabilities. Correlation changes how crossings cluster and how the count varies from scan to scan. For rare independent events, a million tests can turn a seemingly tiny one-in-a-million cell rate into about one expected crossing.",
      },
      {
        title: 'Target RCS fluctuation and fade penalties',
        text: 'Real aircraft, ships, and buoys rarely return constant power; classical Swerling I (exponential RCS constant within one scan, independent scan-to-scan) and Swerling II (independent pulse-to-pulse) capture stylized decorrelation limits. At high target $P_{D}$ (e.g., 0.90), deep RCS fades demand several decibels more mean SNR than a steady reflector of equal average cross section.' +
          "\n\nA fluctuating reflector can be quite strong on average but sometimes nearly disappear. Models such as the Swerling families distinguish how quickly strength changes and how much variation occurs. Whether strength stays fixed across one dwell or refreshes pulse by pulse matters to how integration improves detection.",
      },
    ],
    questions: [
      {
        prompt: 'Use the original six weather observations and set a threshold of 6. An alert requires a score strictly above 6. What are the two rates?',
        answer: 'The rain score of 9 and the dry score of 7 alert. The score of 6 is exactly on the threshold and does not alert. The detection rate is 1/3 and the false-alarm rate is also 1/3, each using its own reference group.',
      },
      {
        prompt: 'A square-law detector operates on single-look complex Gaussian thermal noise with mean power $\\mu _{0} = 3.0$ units and requires $P_{\\mathrm{FA}} = 10 ^{-5}$ per cell. Compute threshold $\\gamma$ and expected raw false alarms per scan across 500,000 independent cells.',
        answer: '$\\gamma = - \\mu _{0} \\ln (P_{\\mathrm{FA}}) = - 3.0 \\times \\ln (10 ^{-5}) = 3.0 \\times 11.5129 = 34.54$ power units (10.61 dB above mean noise). Testing 500,000 independent $H _{0}$ cells yields $500{,}000 \\times 10 ^{-5} = 5.0$ expected false alarms per scan prior to clustering or track confirmation.',
      },
      {
        prompt: 'At 13 dB mean single-look SNR and $P_{\\mathrm{FA}} = 10 ^{-6}$, why does a fluctuating multi-scatterer vessel exhibit lower $P_{D}$ than an idealized nonfluctuating sphere of identical mean RCS?',
        answer: 'An exponential RCS distribution spends a significant fraction of scans in deep destructive-interference fades well below its ensemble mean, causing threshold misses that outweigh occasional bright glints when operating near $P_{D} = 0.8$–0.95.',
      },
      {
        prompt: 'If turbulent propagation randomizes echo phase from pulse to pulse across a 32-pulse dwell, what happens to a fixed coherent summer versus a noncoherent square-law integrator?',
        answer: 'A fixed coherent phasor sum suffers destructive vector cancellation and loses its ideal $10 \\log _{10} (32) = 15.05\\,\\mathrm{dB}$ target gain, whereas noncoherent power summation $\\sum | z_{n} | ^{2}$ avoids phase cancellation and still reduces relative background fluctuations as more independent looks are averaged, at the cost of lower efficiency than true coherent integration and loss of signed Doppler.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 06 §6.1–6.2 Hypothesis Testing, ROC & Fluctuating Targets (pp. 69–74, 78)' },
      { label: 'Vol. I Answer Key · Phase 06 KC 6.1–6.2, Q1–Q2, Q4 & F06.01–F06.03, F06.06, F06.08 (pp. 30–33)' },
    ],
  },
  {
    id: 'cfar-detector-evaluation',
    prerequisites: ['clutter-statistics-attribution', 'detection-roc-fluctuation'],
    title: 'CFAR adaptive thresholds & detector testing',
    summary: 'Adapt thresholds locally with guard and training windows, diagnose clutter-edge and outlier failures, and bound rare false-alarm claims with honest statistics.',
    lab: 'cfar',
    concepts: [
      {
        title: 'Cell-averaging CFAR and CFAR loss',
        text: 'Because real background noise and clutter vary across range and azimuth, constant false alarm rate (CFAR) detectors estimate local mean power M̂ from N reference cells surrounding the cell under test (CUT), skipping adjacent guard cells so target mainlobe/sidelobe energy does not self-null the detector. Under iid exponential noise, CA-CFAR sets \\(\\gamma = \\alpha \\hat{M}\\) with \\(\\alpha = N (P_{\\mathrm{FA}} ^{\\frac{- 1}{N}} - 1)\\), which exceeds \\(- \\ln (P_{\\mathrm{FA}})\\) because the random background estimate requires a higher multiplier to maintain the same false-alarm probability.' +
          "\n\nA constant false-alarm rate detector scales its threshold using neighboring training cells. Guard cells between the test cell and training window keep the target's own energy out of the noise estimate. The name describes a design goal under a statistical model, so measure false alarms when the neighborhood violates it.",
      },
      {
        title: 'Clutter edges, masking, and GO/OS-CFAR variants',
        text: 'CA-CFAR fails when its reference window straddles two populations: approaching a sharp sea-to-land clutter step underestimates background and spikes false alarms, while placing the CUT just inside quiet water beside bright land—or having a second strong target in the training cells—inflates \\(\\gamma\\) and masks real echoes. Greatest-of (GO-CFAR) tames clutter-edge false alarms, whereas order-statistic (OS-CFAR) selects a sorted rank to resist isolated bright interferers.' +
          "\n\nAt a land–sea boundary, the two halves of the training window can see very different echo levels. The larger-of-two approach raises the threshold near such transitions, while an order statistic can be more robust to a few outlying cells. Their response to neighboring targets and missed weak echoes should be compared on the same scenes.",
      },
      {
        title: 'Finite-trial uncertainty and the rule of three',
        text: 'Credible ROC validation reserves held-out scenes, accounts for spatial correlation across oversampled bins, and reports binomial confidence intervals (such as Wilson or Clopper–Pearson). Observing zero false alarms across n independent \\(H _{0}\\) trials never proves \\(P_{\\mathrm{FA}} = 0\\); it bounds \\(P_{\\mathrm{FA}}\\) only to roughly \\(p_{\\mathrm{upper},95} \\approx \\frac{3}{n}\\) at 95% confidence.' +
          "\n\nSeeing zero false detections in 1,000 independent trials still allows a 95% upper rate near 0.003. To substantiate a lower rate, collect more independent trials or use a validated rare-event method. Larger grids increase the raw number of cells, but correlations can reduce the number of independent opportunities.",
      },
    ],
    questions: [
      {
        prompt: 'Compute the CA-CFAR threshold multiplier α for \\(N = 16\\) independent exponential reference cells and target \\(P_{\\mathrm{FA}} = 10 ^{-4}\\), and compare it against the known-noise fixed multiplier \\(- \\ln (10 ^{-4})\\).',
        answer: '\\(\\alpha = 16 \\times ((10 ^{-4}) ^{\\frac{- 1}{16}} - 1) = 16 \\times (10 ^{\\frac{4}{16}} - 1) = 16 \\times (10 ^{0.25} - 1) = 16 \\times (1.77828 - 1) \\approx 12.45 (10.95\\,\\mathrm{dB})\\), compared with \\(- \\ln (10 ^{-4}) = 9.21 (9.64\\,\\mathrm{dB})\\) for perfectly known noise—a threshold about 1.31 dB higher relative to the same reference mean.',
      },
      {
        prompt: 'Two harbor ferries travel 60 m apart so Ferry B falls inside Ferry A’s 16-cell CFAR training window (outside the 2 guard cells). Compare how CA-CFAR and a 12th-rank OS-CFAR respond when testing Ferry A.',
        answer: 'Ferry B’s strong return inflates the sample mean M̂ in CA-CFAR, raising threshold α M̂ and potentially masking Ferry A. In 12th-of-16 OS-CFAR, a single bright outlier shifts the sorted list by only one rank position without dominating the 12th ordered sample, preserving target detectability.',
      },
      {
        prompt: 'A developer runs 50,000 independent noise-only cells, observes zero false alarms, and reports "verified \\(P_{\\mathrm{FA}} \\le 10 ^{-6}\\)." Evaluate this statistical claim.',
        answer: 'By the one-sided 95% rule of three, 0 events in \\(n = 50{,}000\\) independent trials only bounds \\(P_{\\mathrm{FA}} \\le \\frac{3}{50{,}000} = 6.0 \\times 10 ^{-5}\\), about 60 times the claimed limit. Demonstrating \\(P_{\\mathrm{FA}} \\le 10 ^{-6}\\) by brute-force counting requires at least ~3,000,000 independent zero-alarm opportunities.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 06 §6.3–6.4 CFAR & Detector Evaluation (pp. 74–79)' },
      { label: 'Vol. I Answer Key · Phase 06 KC 6.3–6.4, Q3, Q5 & F06.04–F06.05, F06.07 (pp. 30–33)' },
    ],
  },
  {
    id: 'tracking-models-kalman',
    markdown: true,
    title: 'State coordinates, motion models & Kalman filters',
    summary: 'Project noisy polar detections into timestamped Cartesian state vectors and fuse predictions with measurements through covariance-weighted Kalman updates.',
    outcome: 'Explain a prediction and correction for a drifting buoy before interpreting the matrix update.',
    minutes: 21,
    prerequisites: ['architecture-viewing-geometry', 'detection-roc-fluctuation', 'what-is-a-radar-track'],
    intuition: 'A drifting buoy was seen at one position and has a recent speed estimate. Predict where it should be now, then compare that prediction with a noisy new radar reading.',
    relevance: 'Optional preparation: [read a covariance and its ellipse](#course/sensor-fusion-state-estimation/covariance-and-ellipses) or [apply a frame change](#course/coordinate-systems-transformations/basis-and-rotation).',
    lab: 'tracking',
    knowledgeCheck: trackingReadiness,
    concepts: [
      {
        title: 'Predict first, then correct with one reading',
        text: 'A buoy was at 100 m and moving away at 2 m/s. Three seconds later the prediction is 106 m. The receiver reports 108 m in the same direction and at the same time. The measurement is 2 m above the prediction. That difference is the innovation. If their independent errors have equal variance, each gets half the weight in this scalar update, so the corrected estimate is 107 m. A less certain reading would move the estimate by less than 1 m. A covariance records the uncertainty in each component and how errors in different components vary together. The following matrix equations extend this same predict, compare, and correct sequence to several quantities.',
      },
      {
        title: 'Polar measurements to Cartesian ENU state',
        text: 'Radars naturally observe polar quantities $z = [R , \\mathrm{az} , \\mathrm{el} , v_{r}] ^{T}$, whereas physical object motion is nearly linear in local East–North–Up coordinates $x = [E , N , U , v_{E} , v_{N} , v_{U}] ^{T}$. Converting position via $E = R \\cos (\\mathrm{el}) \\sin (\\mathrm{az})$, $N = R \\cos (\\mathrm{el}) \\cos (\\mathrm{az})$, $U = R \\sin (\\mathrm{el})$ requires transforming measurement uncertainty via local Jacobian $P_{\\mathrm{xyz}} \\approx J P_{\\mathrm{polar}} J ^{T}$ and propagating states to exact measurement timestamps rather than packet arrival times.' +
          "\n\nPlace the radar and the local origin explicitly. For bearing clockwise from north, the east displacement is ground range times the sine of bearing and the north displacement uses cosine. Angular uncertainty spreads sideways with distance, so its conversion to metres depends on the measurement location.",
      },
      {
        title: 'Dynamical motion models and process noise',
        text: 'State prediction $x ^{-} = F x + w$ propagates kinematics over $\\Delta t$—for instance 1D constant velocity uses $x = [p , v] ^{T}$ and $F = \\begin{bmatrix}1 & \\Delta t \\\\ 0 & 1\\end{bmatrix}$, sitting between constant-position (CP) and constant-acceleration (CA) models. Process noise covariance Q represents unmodeled target accelerations (wind gusts, turns), wholly distinct from sensor observation noise R; setting Q too small yields deceptively smooth tracks that lag real maneuvers.' +
          "\n\nA constant-velocity model predicts a straight-line displacement over elapsed time. Real buoy motion can change under wind and waves. Process noise represents this unmodeled change. Too little makes the filter slow to adapt, while too much makes tracks jitter when the measurements themselves are noisy.",
      },
      {
        title: 'Kalman innovation, precision gain, and Joseph update',
        text: 'Unlike fixed-gain α–β trackers, a Kalman filter propagates $P ^{-} = F P F ^{T} + Q$, computes measurement innovation $\\nu = z - H x ^{-}$ and innovation covariance $S = H P ^{-} H ^{T} + R$, and weights updates by $K = P ^{-} H ^{T} S ^{-1}$: trusted measurements (small R) pull $x ^{+} = x ^{-} + K \\nu$ strongly toward z, whereas noisy measurements receive small weight. Using Joseph form $P^+ = (I-KH)P^-(I-KH)^\\mathsf{T} + KRK^\\mathsf{T}$ preserves matrix symmetry and positive definiteness in floating-point code.' +
          "\n\nSubtract the predicted measurement from the observed one to form the innovation. Its expected covariance describes what size residual is plausible. The Kalman gain increases the contribution from measurements relative to prediction when they are informative. The Joseph covariance form helps preserve symmetry and nonnegative uncertainty in finite precision.",
      },
    ],
    questions: [
      {
        prompt: 'A drifting oceanographic buoy has 1D state $[p , v] ^{T} = [240\\,\\mathrm{m} , - 3.0\\,\\mathrm{m/s}] ^{T}$ at $t = 10.0\\,\\mathrm{s}$. Predict its position at $t = 14.0\\,\\mathrm{s}$ under a constant-velocity model, then perform a scalar position-only update if $P ^{-} = 9\\,\\mathrm{m^2}$ and a radar range plot arrives at $z = 220\\,\\mathrm{m}$ with variance $R = 18\\,\\mathrm{m^2}$.',
        answer: 'Over $\\Delta t = 4.0\\,\\mathrm{s}$, $x_{\\mathrm{pred}} = 240 + (- 3.0) (4.0) = 228.0\\,\\mathrm{m}$. Innovation is $\\nu = 220 - 228 = - 8.0\\,\\mathrm{m}$ with $S = 9 + 18 = 27\\,\\mathrm{m^2}$, giving scalar Kalman gain $K = \\frac{9}{27} = \\frac{1}{3}$. Updated position is $x ^{+} = 228.0 + (\\frac{1}{3}) (- 8.0) = 225.33\\,\\mathrm{m}$, with posterior variance $P ^{+} = (1 - \\frac{1}{3}) \\times 9 = 6.0\\,\\mathrm{m^2}$.',
      },
      {
        prompt: 'How do you diagnose a Kalman tracker whose reported covariance ellipses shrink to tiny circles while real maneuvering aircraft or vessels repeatedly break track?',
        answer: 'Process noise Q is set too small for actual target accelerations (filter smugness/overconfidence): normalized innovations $\\nu ^{T} S ^{-1} \\nu$ grow far larger than their theoretical chi-square dimension mean, causing legitimate maneuver detections to fall outside validation gates.',
      },
      {
        prompt: 'Why cannot a single monostatic radar plot $[R , \\mathrm{az} , \\mathrm{el} , v_{r}] ^{T}$ initialize the full 3D velocity vector $[v_{E} , v_{N} , v_{U}] ^{T}$ without extra information?',
        answer: 'Radial Doppler $v_{r}$ constrains only one scalar projection along the line of sight, leaving two orthogonal cross-range velocity components unobserved until multiple sequential scans, bistatic angles, or prior motion constraints supply bearing-rate observability.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 07 §7.1–7.2 State Models & Kalman Filtering (pp. 80–83, 87)' },
      { label: 'Vol. I Answer Key · Phase 07 KC 7.1–7.2, Q1–Q2 & F07.01, F07.04–F07.05 (pp. 34–37)' },
    ],
  },
  {
    id: 'gating-association-lifecycle',
    prerequisites: ['tracking-models-kalman'],
    title: 'Validation gating, association & track lifecycle',
    summary: 'Screen candidate detections with Mahalanobis gates, resolve multi-target crossing ambiguities, and manage tentative, confirmed, coasting, and deleted tracks honestly.',
    lab: 'gating-association-lifecycle',
    concepts: [
      {
        title: 'Mahalanobis gating in measurement space',
        text: 'Before associating plots to tracks, each candidate detection \\(z\\) is tested against predicted measurement \\(Hx^-\\) using normalized innovation squared \\(d^2 = (z-Hx^-)^\\mathsf{T} S^{-1}(z-Hx^-) \\le \\gamma_{\\mathrm{gate}}\\). Crucially, the gate uses full innovation covariance \\(S = HP^-H^\\mathsf{T} + R\\) (never state covariance \\(P ^{-}\\) alone or a fixed meter circle), scaling automatically to tight range errors and wider cross-range beam errors.' +
          "\n\nAn elliptical gate rotates and stretches with the measurement uncertainty. A residual of a given size is more plausible along its uncertain direction than along a tightly constrained direction. Compute distance in terms of innovation covariance, with bearing differences wrapped consistently across 0°.",
      },
      {
        title: 'Global assignment, crossings, and null hypotheses',
        text: 'Passing a gate shows statistical plausibility, not identity—clutter or a second vessel can fall inside the same ellipse. Greedy nearest-neighbor matching can assign the wrong plot first or swap track IDs when paths cross; global 1-to-1 minimum-cost assignment (Hungarian/Munkres), JPDA, or multi-hypothesis tracking (MHT) incorporate joint likelihoods alongside explicit null assignments for missed detections and new tracks.' +
          "\n\nWhen two boats pass, assigning each the nearest plot independently can choose the same measurement twice or swap identities. A joint assignment enforces consistency across tracks and observations. Allow an unassigned plot and a missed prediction too, otherwise the algorithm can force a wrong update when detections are missing.",
      },
      {
        title: 'Track lifecycle, coasting, and evaluation metrics',
        text: 'A single threshold crossing initiates only a tentative track; an M-of-N confirmation rule (e.g., 3 hits in 5 scans) filters isolated false alarms before promotion. Missed scans transition a track to coasting—propagating \\(x ^{-}\\) while expanding \\(P^- = FPF^\\mathsf{T} + Q\\)—until consecutive misses trigger deletion. Because spatial gates span many correlated cells, false-track probability never equals \\(P_{\\mathrm{FA}} ^{M}\\); evaluate ID switches, fragmentation, confirmation delay, and consistency alongside RMSE.' +
          "\n\nTentative tracks need repeated evidence, and confirmed tracks can coast across a brief gap using predictions. During coasting, age and uncertainty increase. A coasting symbol and a measured update should look distinguishable. Evaluate false tracks, dropped tracks, and identity swaps in addition to positional error.",
      },
    ],
    questions: [
      {
        prompt: 'A 2D harbor tracker predicts a vessel at \\([E , N] = [1{,}000\\,\\mathrm{m} , 2{,}000\\,\\mathrm{m}]\\) with diagonal innovation covariance \\(S = \\operatorname{diag} (16\\,\\mathrm{m^2} , 100\\,\\mathrm{m^2})\\) and observes a detection at [1,008 m, 2,015 m]. Compute \\(d ^{2}\\) and test against a 99% 2D chi-square gate \\((\\gamma = 9.21)\\).',
        answer: 'Residual \\(\\nu = [8\\,\\mathrm{m} , 15\\,\\mathrm{m}] ^{T}\\), so \\(d ^{2} = \\frac{8 ^{2}}{16} + \\frac{15 ^{2}}{100} = \\frac{64}{16} + \\frac{225}{100} = 4.00 + 2.25 = 6.25\\). Because \\(6.25 \\le 9.21\\), the plot passes the validation gate (whereas a naive 12 m Euclidean circle would have wrongly rejected the 17 m offset despite wide cross-range uncertainty).',
      },
      {
        prompt: 'Two tracks A and B gate two detections \\(d _{1}\\) and \\(d _{2}\\) with squared Mahalanobis costs: A\\(\\to d _{1} = 1.2\\), A\\(\\to d _{2} = 2.5\\), \\(B \\to d _{1} = 2.0\\), \\(B \\to d _{2} = 7.5\\). Compare greedy assignment (matching Track A first) with global 1-to-1 minimum-cost assignment.',
        answer: 'Greedy matching assigns A\\(\\to d _{1} (1.2)\\), forcing \\(B \\to d _{2} (7.5)\\) for a total cost of 8.7. Global 1-to-1 assignment chooses A\\(\\to d _{2} (2.5)\\) and \\(B \\to d _{1} (2.0)\\) for total cost 4.5—demonstrating how local greedy choices amplify errors when gates overlap, though crossing tracks can still swap IDs if kinematic cues match.',
      },
      {
        prompt: 'Why is a tracker configured with 1-of-1 immediate confirmation and infinite coasting unsafe for an airport surface movement display?',
        answer: 'Immediate 1-of-1 confirmation promotes every single-scan clutter spike or rain false alarm into a "confirmed" aircraft symbol, while never deleting missed tracks fills the display with immortal ghost targets whose true covariance has grown unbounded.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 07 §7.3–7.4 Gating, Association & Lifecycle (pp. 83–88)' },
      { label: 'Vol. I Answer Key · Phase 07 KC 7.3–7.4, Q3–Q5 & F07.02–F07.03, F07.06 (pp. 34–37)' },
    ],
  },
];

const advanced = [
  {
    id: 'rcs-micro-doppler',
    title: 'Scattering centers, aspect RCS & micro-Doppler',
    summary: 'Model radar cross section as a conditional coherent scattering response and interpret time-varying micro-Doppler sidebands from rotating or vibrating parts.',
    lab: 'micro-doppler',
    concepts: [
      {
        title: 'Conditional radar cross section and dBsm',
        text: 'Radar cross section σ (in m² or \\(\\sigma_{\\mathrm{dBsm}} = 10 \\log _{10} (\\frac{\\sigma}{1\\,\\mathrm{m^2}})\\)) relates far-field power scattered toward the receiver to incident power density. Rather than representing literal physical surface area, σ is a conditional electromagnetic response that depends strongly on carrier wavelength, transmit/receive polarization, monostatic-versus-bistatic angles, object material, and calibrated background subtraction.' +
          "\n\nRadar cross section is the area of a reference scatterer that would return the same power in the specified geometry. It can exceed the object's geometric area when energy is redirected efficiently back toward the receiver. Quote frequency, viewing aspect, and polarization because those can change the measured value.",
      },
      {
        title: 'Coherent multi-scatterer addition and deep fades',
        text: 'Extended civilian reflectors—ships, aircraft, buoys, bridges—comprise multiple scattering centers whose complex fields superpose as \\(E_{\\mathrm{scat}} = \\sum a_{i} e ^{j \\phi_{i}}\\) before squaring. Tiny aspect shifts of fractions of a degree alter two-way path differences by \\(\\lambda/2\\), swinging two equal scatterers \\(| 1 + e ^{j \\Delta \\phi} | ^{2} = 2 + 2 \\cos \\Delta \\phi\\) from +6.02 dB constructive glints down to deep nulls that constant-RCS lookup tables miss.' +
          "\n\nConsider two reflecting surfaces with similar strengths but a relative path change of half a wavelength. Their fields can nearly cancel, yielding a weak total even when both scatter well independently. Measure a range of aspects or frequencies before interpreting one deep fade as a stable property.",
      },
      {
        title: 'Micro-Doppler signatures and window tradeoffs',
        text: 'Alongside bulk translational radial motion, rotating wind-turbine blades, helicopter/drone rotors, spinning wheels, and pedestrian limbs impart time-varying radial velocities that generate sidebands \\(f_{\\mathrm{micro}} (t) \\approx \\frac{2 v_{\\mathrm{rad}} (t)}{\\lambda}\\) in time–frequency spectrograms. Short STFT windows pinpoint rapid blade flashes in time with wide spectral blur, whereas long windows sharpen harmonic spacing while smearing fast transients—and scan-to-scan fades challenge track continuity.' +
          "\n\nThe bulk motion of a wind turbine or vehicle sets a reference Doppler. Rotating or vibrating components cause sidebands or traces around it. Short windows localize motion in time but smear frequency, while longer ones can blend different rotation phases. The plot supports physical hypotheses that need independent corroboration.",
      },
    ],
    questions: [
      {
        prompt: 'Express \\(\\sigma _{1} = 0.02\\,\\mathrm{m^2}\\) (a small composite channel marker) and \\(\\sigma _{2} = 25\\,\\mathrm{m^2}\\) (a coastal ferry structure) in dBsm, then find the combined coherent RCS of two equal 1 m² scattering centers at relative phase \\(\\Delta \\phi = 120 ^{\\circ}\\) versus 180°.',
        answer: '\\(\\sigma _{1} = 10 \\log _{10} (0.02) = - 16.99\\,\\mathrm{dBsm}\\) and \\(\\sigma _{2} = 10 \\log _{10} (25) = + 13.98\\,\\mathrm{dBsm}\\). Using \\(\\sigma_{\\mathrm{total}} = | 1 + e ^{j \\Delta \\phi} | ^{2} = 2 + 2 \\cos \\Delta \\phi\\), \\(\\Delta \\phi = 120 ^{\\circ}\\) yields \\(2 + 2 (- 0.5) = 1.0\\,\\mathrm{m^2}\\) (0 dBsm, half the 2 m² incoherent sum), while \\(\\Delta \\phi = 180 ^{\\circ}\\) yields 0 m² (ideal cancellation).',
      },
      {
        prompt: 'A \\(10\\,\\mathrm{GHz} (\\lambda = 0.03\\,\\mathrm{m})\\) structural monitoring radar observes a wind-turbine blade element oscillating radially at ±0.60 m/s relative to the tower. Compute its peak micro-Doppler excursion and contrast 32 ms versus 250 ms spectrogram windows.',
        answer: 'Peak excursion is \\(\\lvert f_{\\mathrm{micro}} \\rvert = \\frac{2\\lvert v_{\\mathrm{rad}}\\rvert}{\\lambda} = \\frac{2 (0.60)}{0.03} = 40.0\\,\\mathrm{Hz}\\) around the zero-Doppler tower return. A 32 ms window localizes fast blade-tip transients in time (~31 Hz spectral width), whereas a 250 ms window resolves ~4 Hz harmonic lines at the expense of smearing rapid motion across a quarter second.',
      },
      {
        prompt: 'Why does replacing aspect-varying multi-scatterer echoes with a single constant-mean RCS value in a simulator produce overly optimistic track-continuity predictions?',
        answer: 'A constant-RCS proxy eliminates aspect-induced destructive nulls; in reality, multi-second scan-to-scan fades can drop an entire revisit below the detector threshold and force tracks to coast or break even when average SNR looks comfortable.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 08 §8.1–8.2 RCS, Scattering Centers & Micro-Doppler (pp. 11–15, 18)' },
      { label: 'Vol. II Answer Key · Phase 08 KC 8.1–8.2, Q1–Q3 & F08.01–F08.03, F08.06 (pp. 6–9)' },
    ],
  },
  {
    id: 'clutter-statistics-attribution',
    prerequisites: ['what-counts-as-an-echo', 'rcs-micro-doppler'],
    title: 'Environmental clutter models & signature limits',
    summary: 'Capture heavy-tailed clutter distributions and spatial–Doppler correlations across real landscapes, and separate detection from leakage-free class attribution.',
    lab: 'clutter-statistics-attribution',
    concepts: [
      {
        title: 'Scene-dependent and heavy-tailed clutter laws',
        text: 'Clutter is physically real backscatter from sea waves, terrain, forests, rain, or buildings, quantified relative to thermal noise by CNR \\(= \\frac{P_{\\mathrm{clutter}}}{P_{\\mathrm{thermal}}}\\). While uniform multi-scatterer speckle gives exponential power tails, low-grazing sea spikes and urban corners follow heavy-tailed Weibull, lognormal, K, or compound-Gaussian distributions that produce orders-of-magnitude more false alarms than Gaussian thermal models predict.' +
          "\n\nClutter means echoes that are real but irrelevant to the measurement task. Sea surface spikes can occur more often than a simple exponential model predicts. A threshold based only on the mean can then miss the intended false-alert rate. Check the distribution tails for the operating conditions.",
      },
      {
        title: 'Spatial and Doppler covariance beyond histograms',
        text: 'Matching a marginal amplitude histogram does not validate a clutter simulator. Two random fields with identical power histograms behave completely differently if one consists of independent pixels and the other forms wind-driven wave crests, spatial streaks, and sharp land–water clutter edges that bias adjacent CFAR cells and initiate persistent false tracks.' +
          "\n\nTwo scenes can have the same histogram but different organization. A ridge can create clusters of strong neighboring cells, while moving foliage can spread energy over Doppler. Record correlations and representative scene slices because a bank of neighboring samples does not necessarily supply independent evidence.",
      },
      {
        title: 'Detection, broad classification, and dataset leakage',
        text: 'Threshold detection (something reflected energy), broad classification (e.g., bird flock vs. rain shaft vs. small craft), and unique identification carry vastly different evidential burdens. Credible signature studies hold out entire sites, days, weather conditions, and physical exemplars between train and test splits, reporting precision TP / (TP + FP), recall TP / (TP + FN), and probability calibration curves.' +
          "\n\nA model trained and tested on adjacent frames from the same run can learn background or instrument fingerprints. Hold out sessions, locations, or hardware before evaluating classification. A repeatable Doppler feature can support a broad interpretation, but the score alone cannot show the physical cause.",
      },
    ],
    questions: [
      {
        prompt: 'In an estuary channel, sea-surface backscatter exceeds thermal noise by CNR \\(= 26\\,\\mathrm{dB}\\). Compute the linear clutter-to-noise power ratio and give two reasons a thermal-noise fixed threshold fails there.',
        answer: 'Linear CNR \\(= 10 ^{\\frac{26}{10}} \\approx 398.1\\)× thermal noise power. First, total background power is ~399× higher than thermal noise alone, flooding a thermal threshold; second, spiky sea clutter often has heavy non-exponential tails and nonzero wave Doppler that raise tail exceedance rates far above a simple mean-scaled exponential curve.',
      },
      {
        prompt: 'What measurements beyond a single-cell power histogram are needed to certify a coastal clutter simulator for CFAR and tracker testing?',
        answer: 'Validate range and azimuth spatial autocorrelation, slow-time Doppler power spectrum (wind/wave velocity spread), nonstationary land–sea boundary transitions, and extreme-tail exceedance rates across grazing angle and sea state.',
      },
      {
        prompt: 'An avian-monitoring radar team splits 10,000 spectrogram frames from one Tuesday morning recording \\(\\frac{80}{20}\\) at random into training and test sets, reporting 95% bird-versus-rain accuracy. Critique the evaluation protocol.',
        answer: 'Adjacent frames from the same morning share background clutter, wind profile, range, and receiver calibration—leaking session cues across the split. A defensible evaluation holds out independent days, sites, weather events, and SNR regimes, and checks reliability diagrams for probability calibration.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 08 §8.3–8.4 Clutter Statistics & Signature Limits (pp. 15–20)' },
      { label: 'Vol. II Answer Key · Phase 08 KC 8.3–8.4, Q4–Q5 & F08.04–F08.05 (pp. 6–9)' },
    ],
  },
  {
    id: 'fmcw-chirp-sequence',
    prerequisites: ['radar-principle-families', 'two-time-scales-in-an-echo-record'],
    title: 'FMCW beat ranging & chirp-sequence radar',
    summary: 'Derive range from dechirped beat tones in continuous-wave linear sweeps and decouple radial velocity across fast-chirp sequences.',
    lab: 'fmcw',
    concepts: [
      {
        title: 'Linear sweeps and dechirp beat frequency',
        text: 'Frequency-modulated continuous-wave (FMCW) radar sweeps carrier frequency linearly across bandwidth B in sweep duration \\(T_{\\mathrm{sweep}}\\) (slope \\(S = \\frac{B}{T_{\\mathrm{sweep}}}\\)) while mixing received echoes directly with a replica of the transmit chirp. For a stationary reflector at delay \\(\\tau = \\frac{2 R}{c}\\), mixer output is a low-frequency beat tone \\(\\lvert f_b\\rvert \\approx S\\tau = \\frac{2 S R}{c}\\), yielding \\(R = \\frac{c\\lvert f_b \\rvert}{2 S}\\) and nominal resolution \\(\\Delta R \\approx \\frac{c}{2 B}\\) using modest ADC sample rates.' +
          "\n\nOn a linear ramp the transmitted frequency has advanced while the echo was traveling. For a stationary point, their frequency difference equals the sweep slope times the round-trip delay. A steeper ramp turns the same delay into a larger beat frequency and may require a wider sampling bandwidth.",
      },
      {
        title: 'Range–Doppler coupling in a single sweep',
        text: 'When a reflector moves radially, Doppler shift \\(f_{D} = \\frac{2 v_{r}}{\\lambda}\\) adds to or subtracts from delay beat frequency (\\(f_{\\mathrm{IF}} \\approx S \\tau \\pm f_{D}\\) depending on up/down slope and mixer sign convention). Consequently, one scalar beat frequency from a single chirp cannot uniquely separate target range and velocity without multi-slope waveforms or multi-chirp phase tracking.' +
          "\n\nFor a moving reflector, the beat contains both the delay-related term and a Doppler term whose sign depends on the mixer convention. Treating the entire beat as range can bias the estimate. Up and down ramps can separate the terms in a controlled single-target example after pairing the corresponding echoes.",
      },
      {
        title: 'Fast-chirp 2D FFTs and continuous-wave constraints',
        text: 'Modern automotive and industrial chirp-sequence radars transmit rapid microsecond sweeps spaced by repetition interval \\(T_{\\mathrm{rep}} = T_{\\mathrm{sweep}} + T_{\\mathrm{idle}}\\): a fast-time FFT along each chirp resolves beat range while a slow-time FFT across chirps measures \\(\\Delta \\phi = 2 \\pi f_{D} T_{\\mathrm{rep}}\\) for unambiguous velocity \\(| v_{r} | < \\frac{\\lambda}{4 T_{\\mathrm{rep}}}\\). Performance is bounded by TX-to-RX self-leakage, LO phase noise on close clutter, and IF anti-alias filter cutoff.' +
          "\n\nRange processing follows fast time inside a sweep. Velocity processing follows the phase across sweeps at a matched range gate. The longest beat your receiver can digitize limits visible range, and the chirp interval limits unambiguous speed. Gaps and multiple transmitters change the sampling interval seen by each channel.",
      },
    ],
    questions: [
      {
        prompt: 'A short-range highway traffic FMCW sensor sweeps \\(B = 300\\,\\mathrm{MHz}\\) over \\(T_{\\mathrm{sweep}} = 40\\,\\mathrm{\\mu s}\\). Find chirp slope S, nominal range resolution \\(\\Delta R\\), and stationary beat frequency \\(f_{b}\\) for a stopped vehicle at \\(R = 60\\,\\mathrm{m}\\).',
        answer: 'Slope \\(S = \\frac{300 \\times 10^{6}\\,\\mathrm{Hz}}{40 \\times 10^{-6}\\,\\mathrm{s}} = 7.5 \\times 10^{12}\\,\\mathrm{Hz/s}\\quad (7.5\\,\\mathrm{MHz/\\mu s})\\), and \\(\\Delta R \\approx \\frac{c}{2 B} = \\frac{3.00 \\times 10 ^{8}}{600 \\times 10 ^{6}} = 0.50\\,\\mathrm{m}\\). Stationary round-trip delay \\(\\tau = \\frac{120}{3.00 \\times 10^{8}} = 0.40\\,\\mathrm{\\mu s}\\) produces \\(f_{b} = S \\tau = 7.5 \\times 10 ^{12} \\times 0.40 \\times 10 ^{-6} = 3.00\\,\\mathrm{MHz}\\).',
      },
      {
        prompt: 'That sensor operates near \\(75\\,\\mathrm{GHz} (\\lambda = 4.0\\,\\mathrm{mm})\\) with \\(T_{\\mathrm{sweep}} = 40\\,\\mathrm{\\mu s}\\) followed by 10 μs synthesizer reset \\((T_{\\mathrm{rep}} = 50\\,\\mathrm{\\mu s})\\). Compute the unaliased radial velocity span and explain what goes wrong if code uses \\(T_{\\mathrm{sweep}}\\) instead of \\(T_{\\mathrm{rep}}\\) in the slow-time velocity axis.',
        answer: 'Slow-time phase advances once per chirp start interval \\(T_{\\mathrm{rep}} = 50\\,\\mathrm{\\mu s}\\) (effective chirp rate 20 kHz), giving \\(| v_{\\mathrm{max}} | = \\frac{\\lambda}{4 T_{\\mathrm{rep}}} = \\frac{0.004}{200 \\times 10 ^{-6}} = 20.0\\,\\mathrm{m/s} (\\pm 20.0\\,\\mathrm{m/s})\\). Substituting \\(T_{\\mathrm{sweep}} = 40\\,\\mathrm{\\mu s}\\) mis-scales every velocity estimate by \\(\\frac{50}{40} = 1.25\\)× (+25% systematic speed error).',
      },
      {
        prompt: 'Why is maximum usable range in an FMCW radar often limited by IF receiver filter bandwidth or TX phase noise before thermal-noise link budget runs out?',
        answer: 'Because beat frequency grows proportionally with distance (\\(f_b = \\frac{2 S R}{c}\\)), distant targets map to high IF frequencies cut off by the anti-alias filter and ADC sample rate, while simultaneous TX leakage mixes LO phase-noise skirts across the IF band.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 09 §9.1 FMCW & Chirp-Sequence Radar (pp. 21–22, 29–30)' },
      { label: 'Vol. II Answer Key · Phase 09 KC 9.1, Q1–Q2 & F09.01 (pp. 10–12)' },
    ],
  },
  {
    id: 'mimo-virtual-apertures',
    prerequisites: ['phased-arrays-scanning', 'digital-beamforming-adaptive'],
    title: 'MIMO virtual apertures & multistatic geometry',
    summary: 'Synthesize wider angular apertures from separable transmit–receive pairs while respecting coarray spacing, calibration, and multistatic timing constraints.',
    lab: 'mimo-virtual-apertures',
    concepts: [
      {
        title: 'Colocated MIMO and the virtual sum coarray',
        text: 'Colocated multiple-input multiple-output (MIMO) radar radiates separable waveforms (via time, Doppler, or code division) from \\(N_{t}\\) transmit positions and records them on \\(N_{r}\\) receive positions. Under far-field narrowband conditions, two-way phase progression behaves like up to \\(N_{t} \\cdot N_{r}\\) virtual phase centers at sum coordinates \\(x_{\\mathrm{virt}} = x_{\\mathrm{TX}} + x_{\\mathrm{RX}}\\)—extending angular aperture without building \\(N_{t} \\cdot N_{r}\\) full receive chains.' +
          "\n\nIf positions are expressed relative to an origin, a far-field transmit–receive pair contributes angular phase proportional to the sum of their coordinates. Two pairs with the same sum do not give two distinct virtual positions, although both are measurements. Plot the unique positions before claiming a virtual aperture size.",
      },
      {
        title: 'Coarray gaps, coupling, and waveform separability',
        text: 'Nominal channel product \\(N_{t} \\cdot N_{r}\\) never guarantees \\(N_{t} \\cdot N_{r}\\) ideal spatial degrees of freedom. Overlapping sum positions are redundant, sparse gaps in \\(x_{\\mathrm{virt}}\\) introduce high sidelobes or grating-lobe ambiguities, and imperfect waveform orthogonality, antenna mutual coupling, or uncalibrated TX/RX phase offsets degrade angular accuracy.' +
          "\n\nSeparability means the receiver can attribute the contribution to the correct transmitter. Sequential chirps do this in time but make motion-induced phase matter. Simultaneous codes rely on their separation properties. Coupling and per-channel errors can invalidate the ideal position-based steering model.",
      },
      {
        title: 'Distributed multistatic delay ellipsoids',
        text: 'Widely separated multistatic transmitters and receivers view targets from distinct aspect angles, measuring bistatic path sums \\(\\tau = \\frac{R_{T} + R_{R}}{c}\\) (ellipsoidal constant-delay surfaces) and diverse velocity projections. Fusing multistatic observations improves 3D observability only when station clocks, phase centers, and coordinate transforms are tightly synchronized.' +
          "\n\nSites distributed across a region measure different path sums to the same object. Each calibrated delay defines an ellipsoid in three dimensions. Intersecting independent surfaces narrows possible positions. Nearly tangent intersections or inaccurate synchronization can leave a much larger uncertainty in one direction.",
      },
    ],
    questions: [
      {
        prompt: 'Compare two colocated MIMO linear arrays using 2 transmitters and 4 receivers (RX at 0, 0.5λ, 1.0λ, 1.5λ): Design A places TX at [0, 2.0λ]; Design B places TX at [0, 3.0λ]. Describe each virtual coarray and its beam-pattern consequence.',
        answer: 'Design A yields virtual positions [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5]\\(\\lambda\\)—a contiguous 8-element uniform \\(\\lambda\\)/2 virtual array with clean sidelobes. Design B yields [0, 0.5, 1.0, 1.5, 3.0, 3.5, 4.0, 4.5]\\(\\lambda\\), leaving a missing gap at 2.0λ and 2.5λ that elevates sidelobes and creates angular ambiguity despite having 8 channels.',
      },
      {
        prompt: 'In a multistatic coastal meteorology network, a transmitter and remote receiver sit on opposite sides of a bay, with \\(R_{T} = 7.20\\,\\mathrm{km}\\) and \\(R_{R} = 4.80\\,\\mathrm{km}\\) to a precipitation cell. Find propagation delay \\(\\tau\\) from transmit start and describe the constant-delay locus.',
        answer: 'Path sum \\(R_{T} + R_{R} = 12.00\\,\\mathrm{km}\\) gives \\(\\tau = \\frac{12{,}000}{3.00 \\times 10^{8}} = 40.0\\,\\mathrm{\\mu s}\\). All scatterers sharing \\(\\tau = 40.0\\,\\mathrm{\\mu s}\\) lie on a 3D ellipsoid (2D ellipse on the bay surface) whose foci are the TX and RX antenna phase centers.',
      },
      {
        prompt: 'In time-division MIMO (switching 3 transmitters sequentially across chirps), what happens when observing a fast highway vehicle if slow-time motion phase is not compensated before virtual-array beamforming?',
        answer: 'Between sequential TX time slots, radial target motion adds extra Doppler phase \\(\\Delta \\phi = 2 \\pi f_{D} \\Delta t_{\\mathrm{slot}}\\) onto TX2 and TX3 channels, corrupting the spatial steering vector and squinting or splitting the estimated bearing unless Doppler-phase compensation is applied.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 09 §9.2 MIMO, Multistatic & Virtual Apertures (pp. 23–24, 30)' },
      { label: 'Vol. II Answer Key · Phase 09 KC 9.2, Q3 & F09.02, F09.07 (pp. 10, 12–13)' },
    ],
  },
  {
    id: 'sar-coherent-imaging',
    prerequisites: ['how-several-antennas-listen-together', 'sampling-pulse-compression'],
    title: 'Synthetic aperture radar & coherent imaging',
    summary: 'Focus fine cross-range Earth-observation imagery from coherent phase histories along a moving trajectory, accounting for motion errors, geometry, and speckle.',
    lab: 'imaging',
    concepts: [
      {
        title: 'Along-track synthetic aperture versus bandwidth range',
        text: 'Synthetic aperture radar (SAR) carries a modest antenna along an aircraft or satellite path of length \\(L_{s}\\), coherently combining echoes across hundreds or thousands of pulses to emulate a huge along-track array. Slant-range resolution still comes from chirp bandwidth \\(\\Delta R_{s} \\approx \\frac{c}{2 B}\\), whereas focused cross-range resolution reaches \\(\\delta_{\\mathrm{az}} \\approx \\frac{L_{\\mathrm{ant}}}{2}\\) in ideal broadside stripmap mode and \\(\\delta_{\\mathrm{cr}} \\approx \\frac{\\lambda R}{2 L_{s}}\\) in narrow-angle spotlight mode.' +
          "\n\nBandwidth separates echoes in slant range, while platform motion causes a succession of phase views that gives along-track discrimination. Increasing one resource does not automatically improve the other resolution. A ground-projected product must also account for incidence angle and terrain geometry.",
      },
      {
        title: 'Sub-wavelength motion compensation and ISAR',
        text: 'While SAR relies on known platform translation past a quasi-static landscape, inverse SAR (ISAR) uses rotation of a moving vessel or astronomical body to generate cross-range angle diversity. Because two-way phase scales as \\(\\Delta \\phi = \\frac{4 \\pi \\Delta R}{\\lambda}\\), meter-resolution SAR still demands millimeter-fraction path tracking—uncorrected turbulence or clock drift blurs azimuth focus even when bandwidth is ample.' +
          "\n\nRange errors shift phase by a significant fraction of a turn even when they are smaller than one range cell. Measure and correct the platform path, then compare focus against a reference point. In inverse SAR the object's motion provides changing view angles, so the source of phase history is different.",
      },
      {
        title: 'Ground-plane geometry, layover, shadow, and speckle',
        text: 'SAR maps energy by slant delay and Doppler rather than camera angles: ground-range resolution stretches by \\(\\sin\\theta_i\\) with incidence angle, steep mountain slopes tilt toward the sensor (foreshortening and layover), and occluded valleys cast dark radar shadows. Rough surfaces within each pixel interfere coherently to create granular speckle; incoherent multi-looking smooths speckle at a direct tradeoff in spatial resolution.' +
          "\n\nOn a steep slope the summit can return before the base appears in slant range, producing layover. On the far side a ridge can hide the ground and create shadow. Speckle changes intensity due to coherent addition. These effects have distinct causes and should be flagged before interpreting brightness as a surface map.",
      },
    ],
    questions: [
      {
        prompt: 'An airborne Earth-science SAR operates at X-band \\((\\lambda = 3.0\\,\\mathrm{cm})\\) with \\(B = 200\\,\\mathrm{MHz}\\) bandwidth at incidence angle \\(\\theta_{i} = 45 ^{\\circ}\\). Compute slant-range resolution \\(\\Delta R_s\\), ground-range resolution \\(\\Delta R_g\\), and the two-way phase error magnitude caused by an uncompensated 3.75 mm line-of-sight trajectory offset at one aperture sample.',
        answer: '\\(\\Delta R_{s} \\approx \\frac{c}{2 B} = \\frac{3.00 \\times 10 ^{8}}{400 \\times 10 ^{6}} = 0.75\\,\\mathrm{m}\\), projecting to \\(\\Delta R_{g} = \\frac{0.75}{\\sin 45^\\circ} \\approx 1.06\\,\\mathrm{m}\\) on flat ground. A 3.75 mm line-of-sight path error causes \\(\\Delta \\phi = \\frac{4 \\pi (0.00375)}{0.03} = \\frac{\\pi}{2}\\,\\mathrm{rad} (90 ^{\\circ})\\). If that phase offset is constant across the aperture, it rotates the complex image phase without defocusing the image. Defocus depends on how the phase error varies across the aperture.',
      },
      {
        prompt: 'A satellite SAR flood map shows bright mountain peaks displaced ahead of their bases and textured graininess across calm agricultural fields. Name both effects and explain why SAR imagery is not an optical photograph.',
        answer: 'Peaks closer in slant range than their bases map ahead of them (layover/foreshortening), while coherent constructive/destructive summation of sub-pixel scatterers produces multiplicative speckle—both governed by microwave slant delay, wavelength roughness, and surface dielectric moisture rather than sunlight reflection.',
      },
      {
        prompt: 'What physical distinction separates digital beamforming (DBF) on an array from synthetic aperture radar (SAR) imaging?',
        answer: 'DBF weights simultaneous complex samples captured across multiple physical antenna elements at one instant to steer or shape beams, whereas SAR coherently integrates sequential echoes recorded by a moving antenna across an extended trajectory over time.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 09 §9.3 SAR, ISAR & Coherent Imaging (pp. 24–26, 29–30)' },
      { label: 'Vol. II Answer Key · Phase 09 KC 9.3, Q4 & F09.03–F09.04 (pp. 10, 12–13)' },
    ],
  },
  {
    id: 'digital-beamforming-adaptive',
    title: 'Digital beamforming & adaptive sensing',
    summary: 'Combine per-element digital channels for simultaneous beams and interference nulls, and benchmark resource-constrained adaptive schedules fairly.',
    lab: 'digital-beamforming-adaptive',
    concepts: [
      {
        title: 'Element-level digital beamforming flexibility',
        text: 'Digitizing every array element or subarray preserves spatial I/Q snapshots in memory, allowing one radar dwell to form multiple simultaneous receive beams across a wide sector, apply custom sidelobe tapers per beam, and monitor per-channel calibration health—trading off high ADC, optical-transport, and DSP power budgets.' +
          "\n\nAn array processor preserves a vector of calibrated channel samples for each time or frequency cell. A beam is a weighted sum of that vector. Multiple weights can form several beams from the same recording, provided that earlier analog combining has preserved the necessary information.",
      },
      {
        title: 'Spatial nulling and degree-of-freedom tradeoffs',
        text: 'Adaptive weight vectors can place deep directional nulls toward strong external radio sources, but an M-element array has only M − 1 independent spatial degrees of freedom. Steering a null near boresight distorts the mainlobe, reduces target gain, and can elevate sidelobes elsewhere; uncalibrated element gain/phase errors misplace the null in practice.' +
          "\n\nAn array with a finite number of independent channels can enforce only a finite number of constraints. Suppressing a strong environmental contribution can also distort a nearby wanted response. Examine weight sensitivity and the resulting main beam over representative calibration errors before claiming that the suppression improves measurement quality.",
      },
      {
        title: 'Adaptive dwell scheduling and fixed-policy baselines',
        text: 'Closed-loop (cognitive/adaptive) sensing adjusts revisit, dwell length, or waveform bandwidth based on live scene uncertainty—for example dwelling longer on developing severe-weather vortices. Because an adaptive loop can starve unvisited sectors or game narrow metrics, fair evaluation requires benchmarking against a fixed-policy baseline under identical total time, power, thermal, and spectrum limits.' +
          "\n\nIn a fixed revisit budget, extra dwell over a high-interest weather sector takes time from somewhere else. Compare the adaptive policy with a fixed, documented scan under the same time budget. Report both missed events and coverage gaps so the improvements in one region remain interpretable.",
      },
    ],
    questions: [
      {
        prompt: 'An 8-element digital coastal array steers a receive beam to 0° broadside while placing an adaptive spatial null on a strong co-channel marine beacon at +6°. Why can buoy SNR at 0° drop even though the beacon is suppressed?',
        answer: 'Because +6° lies inside or near the 8-element mainlobe, forcing zero response at +6° constrains the weight vector away from matched broadside phasing—reducing peak 0° gain, squinting the mainbeam peak, and raising distant sidelobes.',
      },
      {
        prompt: 'A research team claims their adaptive storm-tracking scheduler improves tornado-vortex velocity RMSE by 30%, tested only on the single storm cell selected by the scheduler. What is missing from their benchmark?',
        answer: 'Evaluating only the favored cell ignores selection bias and sector starvation: extra dwell spent on one cell steals scan time from the rest of the horizon, potentially delaying detection of newly forming cells. Compare against a fixed-scan baseline across multi-cell scenarios under equal frame-time and power budgets.',
      },
      {
        prompt: 'Give two hard operational constraints that must bound any automated waveform or dwell-adaptation controller on a civil radar.',
        answer: 'Regulatory spectrum/bandwidth masks (allocated frequency edges and EIRP limits) and hardware thermal/duty-cycle ceilings—alongside mandatory minimum full-sector safety revisit intervals and valid calibration bounds.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 09 §9.4 Digital Beamforming & Adaptive Sensing (pp. 26–28, 30)' },
      { label: 'Vol. II Answer Key · Phase 09 KC 9.4, Q5 & F09.05–F09.06 (pp. 11–13)' },
    ],
  },
  // Title-level military/EW exclusion (audit integration, docs/source-audit.md §6.2):
  // Volume II "PHASE 10 | Electronic Warfare and Interference Resilience" (pp. 31–40; Key pp. 14–17), including
  // F10.01 ("Electronic attack, interference, and countermeasures") and F10.04 ("Masking and burn-through intuition"),
  // is excluded for all electronic warfare, jamming, deception, and countermeasure material. Lesson below covers
  // strictly civilian RF spectrum coexistence, unintentional interference physics, and sensor assurance (§10.1–10.4).
  {
    id: 'rf-coexistence-assurance',
    title: 'Civilian RF coexistence, SINR & sensor assurance',
    summary: 'Diagnose unintentional radio interference from antenna to tracker, coordinate shared spectrum cleanly, and report degraded sensor state truthfully.',
    lab: 'rf-coexistence-assurance',
    concepts: [
      {
        title: 'Unintentional interference and receiver SINR',
        text: 'Civilian radars share crowded bands with neighboring automotive chirps, 5 GHz wireless links near C-band weather radars, harbor vessels, and co-site electronics. For uncorrelated interference power \\(P_{i}\\) and thermal noise \\(P_{n}\\) at a defined reference plane, effective signal-to-interference-plus-noise ratio is \\(\\mathrm{SINR} = \\frac{P_{s}}{P_{n} + P_{i}}\\) in linear units—while strong bursts can also compress front-end amplifiers before the ADC.' +
          "\n\nFor a simple budget, add in-band interference and noise in watts, then divide received signal power by that total. An interferer outside the final passband can still compress an upstream amplifier. Separate the additive model from blocking by checking the instrument’s dynamic range and linearity.",
      },
      {
        title: 'How interference propagates through CFAR and tracking',
        text: 'Elevated energy in CFAR reference cells inflates local thresholds and masks real precipitation or traffic echoes, whereas transient cross-chirp spikes trigger false plots that fragment tracks or induce coasting. Because PPI streaks or ghost tracks can equally stem from multipath, clock faults, or ADC clipping, diagnosis requires raw I/Q snapshots, saturation counters, and spectrum telemetry.' +
          "\n\nA burst can raise the local threshold, generate a series of false plots, or invalidate a group of samples altogether. Track symptoms back through timestamps and quality flags from digitizer to detector to tracker. The same missed update can have several causes, so a single scoreboard does not diagnose it.",
      },
      {
        title: 'Coexistence controls and graceful degradation',
        text: 'Every mitigation carries a physical tradeoff: tighter preselection filters add insertion loss, gain back-off costs weak-echo sensitivity, and frequency notches widen range sidelobes. All bench injection tests belong inside shielded/licensed setups, and operational availability \\(A = \\frac{T_{\\mathrm{valid}}}{T_{\\mathrm{required}}}\\) counts only intervals meeting declared data-validity contracts.' +
          "\n\nFlag or exclude corrupted observations and preserve a clear estimate of what coverage remains. When conditions permit, use prequalified modes or scheduling rules to respect shared-spectrum obligations. Evaluate recovery and the return to trustworthy data, including missed samples during transitions.",
      },
      {
        title: 'End-to-end provenance and degraded-mode honesty',
        text: 'Trusted sensing spans RF health, monotonic clock checks, versioned calibration hashes, and operator display rules. When interference or transport faults corrupt a dwell, safe software quarantines bad bins and displays explicit degraded/coasting warnings with last-valid timestamps rather than silently interpolating live-looking tracks.' +
          "\n\nStore which mode, timing, and data-quality checks produced each estimate. If the receiver was overloaded during a dwell, carry the affected interval into the product. A downstream user needs to distinguish an unavailable observation from a confident empty scene.",
      },
    ],
    questions: [
      {
        prompt: 'At a highway intersection, a 77 GHz safety radar measures desired pedestrian echo power \\(P_{s} = 15\\), thermal noise \\(P_{n} = 1\\), and uncorrelated cross-traffic radar interference \\(P_{i} = 4\\) in matched linear units. Compute clean SNR and interfered SINR in dB.',
        answer: 'Clean \\(\\mathrm{SNR} = \\frac{15}{1} = 15 (+ 11.76\\,\\mathrm{dB})\\). With uncorrelated interference, \\(\\mathrm{SINR} = \\frac{15}{1 + 4} = 3.0\\), or \\(10 \\log _{10} (3.0) = + 4.77\\,\\mathrm{dB}\\)—nearly a 7 dB loss in detection margin.',
      },
      {
        prompt: 'During nearby wireless emissions, a weather radar’s raw detection count stays high in some sectors while real rain cells vanish in adjacent range gates. Explain the CFAR mechanism and list three telemetry checks to confirm RF ingress versus a DSP bug.',
        answer: 'Localized interference entering CA-CFAR training cells raises α M̂ above neighboring moderate rain echoes (masking), while sharp interference peaks in the CUT exceed threshold elsewhere. Check front-end LNA/ADC clipping counters, raw pre-FFT I/Q spectra during quiet listen intervals, and processing/calibration configuration hashes.',
      },
      {
        prompt: 'If severe co-channel interference invalidates 30 s of dwells during a 10-minute (600 s) harbor watch, compute valid output availability and state how existing vessel tracks must be displayed during that 30 s.',
        answer: 'Availability \\(A = \\frac{600 - 30}{600} = \\frac{570}{600} = 95.0 \\%\\). During the 30 s invalid window, tracks must not receive fabricated hits; they must display explicit coasting/degraded badges, time elapsed since last valid observation, and growing uncertainty ellipses.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 10 §10.1–10.4 Civilian RF Coexistence & Assurance (pp. 32–39)' },
      { label: 'Vol. II Answer Key · Phase 10 Civilian Diagnostics & Assurance Solutions (pp. 14–17)' },
    ],
  },
  {
    id: 'software-contracts-realtime',
    prerequisites: ['interfaces-lifecycle-safety'],
    title: 'Typed radar contracts & real-time latency',
    summary: 'Separate samples, detections, tracks, and truth with explicit versioned schemas while budgeting multi-hundred-MB/s throughput and p99 latency.',
    lab: 'pipeline',
    concepts: [
      {
        title: 'Semantic pipeline boundaries and typed schemas',
        text: 'Production radar software enforces strict type boundaries: SampleBlock (calibrated complex I/Q samples, start time \\(t_0\\), and sample rate \\(f_s\\)), Detection (polar estimate with measurement time \\(t_{\\mathrm{meas}}\\) and covariance \\(R_{\\mathrm{meas}}\\)), TrackState (Cartesian state with state time \\(t_{\\mathrm{state}}\\), last observation time \\(t_{\\mathrm{last\\,obs}}\\), covariance \\(P_{\\mathrm{state}}\\), and lifecycle status), and TruthRecord (simulator/survey oracle, strictly isolated). Every boundary validates schema version, units, coordinate frame, and positive-semidefinite covariances.' +
          "\n\nGive every array an axis order, units, coordinate frame, time origin, and calibration identifier. A consumer should reject incompatible or missing metadata before processing. A transposed range–Doppler array often looks visually reasonable, which makes semantic checks more valuable than relying on shape alone.",
      },
      {
        title: 'Sustained I/Q throughput and bounded backpressure',
        text: 'Multi-channel digitizers generate raw payload rates \\(R_{\\mathrm{bytes}} = f_{s} \\cdot N_{\\mathrm{ch}} \\cdot B_{\\mathrm{sample}}\\) that easily reach hundreds of megabytes per second before headers. Bounded ring buffers, explicit drop counters, and decimated summary streams ensure a slow browser UI or disk logger never stalls real-time RF acquisition.' +
          "\n\nThroughput is sustained data handled per second. Backpressure occurs when the consumer cannot keep up and queues grow. Declare whether the producer pauses, the oldest samples are dropped, or the mode degrades. A bounded queue helps control age while preserving explicit gaps in the data record.",
      },
      {
        title: 'CPI windows, timestamp age, and p99 tail deadlines',
        text: 'End-to-end latency sums CPI collection window N / PRF, DSP compute, queue wait, network transport, and UI rendering—distinct from revisit interval and timestamp data age. Because garbage-collection pauses, GPU transfers, or dense clutter spikes inflate tail times, real-time budgets are verified at the 99th percentile (p99) rather than median throughput, with explicit policies when a pulse drops mid-CPI.' +
          "\n\nTime from acquisition to usable output includes the observation window and every stage afterward. Median latency can meet the requirement while the 99th percentile exceeds it under heavy load. Report age at publication, not the compute time alone, and preserve the acquisition timestamp instead of replacing it.",
      },
    ],
    questions: [
      {
        prompt: 'An 8-channel polarimetric array digitizes complex baseband at 25 MS/s per channel using 4 bytes per complex sample (16-bit I, 16-bit Q). Compute raw byte rate and find how fast a 1.6 GB buffer overflows if downstream DSP sustains only 600 MB/s.',
        answer: 'Raw rate is \\(8 \\times 25 \\times 10 ^{6} \\times 4 = 800\\,\\mathrm{MB/s}\\) (decimal megabytes/s) before framing overhead. A 600 MB/s consumer falls behind by 200 MB/s, filling a 1,600 MB buffer in 8.0 s unless backpressure shedding or hardware pre-compression is designed in.',
      },
      {
        prompt: 'A Doppler stage collects \\(N = 64\\) pulses at \\(\\mathrm{PRF} = 2{,}000\\,\\mathrm{Hz}\\), and begins processing at the end of a full 64-PRI dwell. The remaining stages take 10 ms DSP, 7 ms network queueing, and 11 ms track/UI rendering. Compute latency from dwell start and the data age if stamped at mid-dwell.',
        answer: 'The full dwell lasts \\(\\frac{64}{2{,}000} = 32.0\\,\\mathrm{ms}\\), giving \\(32.0 + 10 + 7 + 11 = 60.0\\,\\mathrm{ms}\\) from dwell start to pixels (28.0 ms post-dwell latency, or \\(16.0 + 28.0 = 44.0\\,\\mathrm{ms}\\) age relative to a mid-dwell timestamp).',
      },
      {
        prompt: 'Why is queue item count alone a poor real-time health metric compared with packet measurement age, and what must happen if 2 pulses drop inside a 64-pulse coherent CPI?',
        answer: 'Even a 1-item queue can hold a multi-second-old packet if an upstream producer stalled or clocks drifted. Missing pulses inside a CPI break uniform FFT phase spacing and must be explicitly gap-marked (inhibiting standard coherent output or invoking a validated gap-aware estimator with lowered quality), never silently concatenated.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 11 §11.1–11.2 Data Contracts & Real-Time Scheduling (pp. 41–45, 49–50)' },
      { label: 'Vol. II Answer Key · Phase 11 KC 11.1–11.2, Q1–Q3 & F11.01–F11.03 (pp. 18, 20–21)' },
    ],
  },
  {
    id: 'pipeline-testing-hmi',
    prerequisites: ['software-contracts-realtime', 'radar-display-formats'],
    title: 'Deterministic replay, testing & operator displays',
    summary: 'Catch physics and software defects with independent reference vectors and archive replay, and design operator interfaces that communicate age and uncertainty.',
    lab: 'pipeline-testing-hmi',
    concepts: [
      {
        title: 'The radar software verification pyramid',
        text: 'Reliable pipelines combine unit tests of analytic invariants (doubling delay doubles R; two-way rain loss doubles one-way dB), independent reference implementations (catching shared formula bugs), deterministic golden-data archive replays, and non-RF adversarial inputs such as NaNs, clock rollovers, out-of-order packets, ADC clipping, and unknown coordinate frames.' +
          "\n\nUnit tests can check range from a known delay. Integration tests can verify scaling and timestamps across stages. Deterministic replay can reproduce a complete historical symptom. A field test exercises actual propagation and hardware. Use each layer to answer the kind of question it can isolate.",
      },
      {
        title: 'Visualizing uncertainty, track age, and bearing frames',
        text: 'Trustworthy operator displays visually separate raw plots, tentative tracks, confirmed tracks, coasting predictions, and stale/faulted sources using redundant shape, dash, and color cues, 95% covariance ellipses, and numeric precision matched to real uncertainty. Azimuth labels must always state true north, magnetic north, or platform heading.' +
          "\n\nShow the time and coordinate frame of a track near its reported position. An ellipse can communicate uncertain location, while an age indicator distinguishes a fresh update from a prediction. An operator should never have to infer whether bearing is north-up or sensor-relative from the shape of a track.",
      },
      {
        title: 'Command-acknowledgment lifecycles and fault quarantine',
        text: 'Clicking a UI waveform or gain control expresses requested intent—not applied hardware state—until the transceiver acknowledges the command and stamps subsequent sample blocks with the new configuration epoch. Packets arriving with corrupted schemas or missing reference frames must be quarantined before corrupting active tracks.' +
          "\n\nA command has intended, acknowledged, and observed states. An acknowledgment can mean the request was received before the radar actually switched modes. Record the hardware confirmation and quarantine products from inconsistent modes. This makes fault recovery auditable without silently mixing incompatible measurements.",
      },
    ],
    questions: [
      {
        prompt: 'Design a golden-data unit test that immediately catches a developer confusing Hz with rad/s (a \\(2\\pi\\) error) or m/s with knots in a monostatic Doppler velocity estimator.',
        answer: 'Inject a deterministic complex tone advancing by \\(\\Delta \\phi = +\\frac{\\pi}{2}\\,\\mathrm{rad}\\) per pulse at \\(\\mathrm{PRF} = 1{,}200\\,\\mathrm{Hz} (f_{D} = + 300\\,\\mathrm{Hz})\\) and \\(\\lambda = 0.05\\,\\mathrm{m}\\), asserting \\(v_{r} = + 7.50\\,\\mathrm{m/s} \\pm 10 ^{-6} \\,\\mathrm{m/s}\\) with explicit unit metadata "m/s" at the module boundary via an independent formula check.',
      },
      {
        prompt: 'A ferry enters a narrow bridge shadow and misses three consecutive 2 s radar scans. How must the harbor operator display present that track at t + 6 s?',
        answer: 'Switch the track symbol and vector to coasting/predicted styling (e.g., dashed outline), display "last observed: 6.0 s ago," draw the expanded 95% position uncertainty ellipse propagated by \\(FPF^\\mathsf{T} + Q\\), and never log the predicted point as a fresh measurement.',
      },
      {
        prompt: 'What is the safest software policy when a remote gap-filler radar begins streaming Detection messages whose coordinate-frame ID is unrecognized?',
        answer: 'Quarantine the incoming detections immediately, block them from fusing into or initiating multi-sensor tracks, raise a visible schema/configuration alarm for operators, and archive raw frames so they can be replayed once the transform definition is restored.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 11 §11.3–11.4 Verification, Replay & Human Factors (pp. 45–50)' },
      { label: 'Vol. II Answer Key · Phase 11 KC 11.3–11.4, Q4–Q5 & F11.04–F11.06 (pp. 18–21)' },
    ],
  },
  {
    id: 'requirements-trade-budgets',
    prerequisites: ['radar-range-equation', 'what-makes-the-instrument-a-system'],
    title: 'Verifiable requirements & SWaP trade budgets',
    summary: 'Write falsifiable sensing requirements with explicit target and clutter envelopes, apply fourth-root dB scaling, and screen hard SWaP limits before ranking utility.',
    lab: 'requirements-trade-budgets',
    concepts: [
      {
        title: 'Falsifiable requirements and traceability matrices',
        text: 'Phrases like "detect small boats at long range" cannot pass or fail a test. A verifiable requirement states operating mode, target RCS/fluctuation model, range/sector envelope, clutter/weather regime, cell-level \\(P_{\\mathrm{FA}}\\) alongside post-tracker false-track rate, minimum \\(P_{D}\\) with statistical confidence, end-to-end latency, and the verification method linking requirement → subsystem allocation → test evidence.' +
          "\n\nTurn a goal such as finding weak precipitation sooner into a scenario, a measurement, and a pass condition. Name the atmosphere, coverage range, averaging window and acceptable missed rates. Record which analysis or test will supply evidence so acceptance does not depend on a favorable interpretation later.",
      },
      {
        title: 'Logarithmic fourth-root trades across domains',
        text: 'In thermal-noise-limited monostatic operation where \\(R^4\\) scales with the net link-budget factor \\(K\\), decibel improvements scale ideal maximum range by \\(10^{\\Delta_{\\mathrm{dB}}/40}\\): +4 dB yields \\(1.259 \\times (+ 25.9 \\%)\\) range and +10 dB yields \\(1.778 \\times (+ 77.8 \\%)\\). Every knob couples across domains—wider bandwidth sharpens \\(\\frac{c}{2 B}\\) while stressing ADC rate, narrower beams boost gain while lengthening sequential revisit, and longer CPIs aid Doppler resolution while adding latency.' +
          "\n\nAn extra 3 dB increases a point-target free-space range estimate by only about 19% with other factors held fixed. The same power or cooling allocation may improve availability more by reducing losses or increasing useful dwell. Compare designs traced to scenario-level metrics, not a chain of isolated gains.",
      },
      {
        title: 'Hard feasibility gates versus soft weighted scores',
        text: 'Engineering trade studies track RF link margin (dB), deadline latency (ms), electrical power (W), thermal dissipation, mass (kg), and cost in separate unit-pure ledgers without double-counting gains. Non-negotiable hard constraints (safety, spectrum mask, solar power ceiling, latency deadline) screen out infeasible designs before soft weighted utility ranks surviving candidates.' +
          "\n\nCheck legal constraints, structural limits, and hard performance requirements before scoring preferences like cost or convenience. A strong weighted average can hide a failed essential requirement. Make the scoring units and sensitivities public to the design team so alternative weights can be evaluated.",
      },
    ],
    questions: [
      {
        prompt: 'Upgrading an offshore meteorological buoy radar trims feed losses by 1.5 dB and increases antenna gain by 2.5 dB on transmit and 2.5 dB on receive (+6.5 dB total loop improvement). By what factor does ideal thermal-limited \\(R_{\\mathrm{max}}\\) increase?',
        answer: 'Using \\(\\frac{R_{\\mathrm{max2}}}{R_{\\mathrm{max1}}} = 10 ^{\\frac{\\Delta \\,\\mathrm{dB}}{40}} = 10 ^{\\frac{6.5}{40}} = 10 ^{0.1625} \\approx 1.454\\)× (+45.4% ideal range), valid only while propagation remains free-space thermal-limited rather than horizon- or clutter-limited.',
      },
      {
        prompt: 'An aviation surface-radar sector contains 350 beam cells scanned sequentially with 8 ms dwell and 2 ms switching overhead per cell. Compute frame revisit time, and state one trade if engineers double dwell to 16 ms for +3 dB integration gain.',
        answer: 'Baseline scan time is \\(350 \\times (8 + 2) \\,\\mathrm{ms} = 3{,}500\\,\\mathrm{ms} = 3.50\\,\\mathrm{s}\\). Doubling dwell to 16 ms raises scan time to \\(350 \\times 18\\,\\mathrm{ms} = 6.30\\,\\mathrm{s}\\), violating a 4.0 s runway-safety update requirement unless parallel digital receive beams or a narrower high-priority sector are used.',
      },
      {
        prompt: 'Why can a candidate radar design achieve the highest weighted utility score in a spreadsheet yet still be rejected immediately at Preliminary Design Review?',
        answer: 'Weighted linear utility sums cannot compensate for violating a hard constraint—such as exceeding tower wind-load mass, tripping prime-power thermal limits, violating licensed RF bandwidth, or missing a safety-critical track latency ceiling.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 12 §12.1–12.2 Requirements, Trade Studies & Budgets (pp. 51–55, 58–60)' },
      { label: 'Vol. II Answer Key · Phase 12 KC 12.1–12.2, Q1–Q3 & F12.01–F12.03, F12.06 (pp. 22, 24–25)' },
    ],
  },
  {
    id: 'interfaces-lifecycle-safety',
    prerequisites: ['requirements-trade-budgets', 'radar-bench-measurement'],
    title: 'System interfaces, verification & RF safety',
    summary: 'Define clean RF reference planes and hardware/software control boundaries, climb a realistic verification ladder, and govern calibration, substitutions, and RF safety.',
    lab: 'interfaces-lifecycle-safety',
    concepts: [
      {
        title: 'RF reference planes and separated control/timing buses',
        text: 'Pinning link and noise budgets to an explicit physical reference plane (such as the antenna port) prevents double-counted losses across RF and DSP teams. Clean architectures separate high-rate sample data, mode/command authority, and shared clock/calibration/health buses—tagging every packet with configuration epoch so mid-scan waveform switches never corrupt a coherent CPI.' +
          "\n\nWrite which connector or virtual port defines the RF measurement plane and where gain and cable loss are removed. Clock or trigger connections carry timing, while control messages select the mode. Document these interfaces separately because a valid command timestamp does not prove the actual sample timing.",
      },
      {
        title: 'The progressive system verification ladder',
        text: 'High-fidelity simulation verifies mathematical logic but cannot certify unmodeled radome reflections, amplifier spurs, thermal drift, or local clutter. Credible acceptance climbs from unit/Monte Carlo tests to calibrated bench injection, environmental chamber qualification, and multi-condition field trials matched to each requirement’s statistical population.' +
          "\n\nStart with components in isolation, then test subsystem interfaces, integrate on a controlled system, and finish with representative field observations. Each stage resolves a different source of error. Keeping known-input fixtures lets you revisit earlier boundaries when later tests reveal unexpected behavior.",
      },
      {
        title: 'Configuration baselines, part substitutions, and RF safety',
        text: 'Long-lived weather, marine, and aviation radars maintain versioned baselines of schematics, antenna patterns, calibration tables, firmware hashes, and hazard controls (radiation exclusion interlocks, rotary-joint safety stops, spectrum licenses). Even a "drop-in" amplifier replacement demands impact analysis for noise figure, phase stability, compression, and recalibration, and design-review risks close only on measured data.' +
          "\n\nA replacement amplifier can match nominal gain but change noise, recovery, or transmit leakage. Update the configuration baseline and repeat the evidence affected by the substitution. RF exposure and equipment interlocks depend on the installed configuration and require their own qualified review.",
      },
    ],
    questions: [
      {
        prompt: 'A single master rubidium/OCXO timing module drives waveform triggers, mixers, and ADCs across an airport radar. Identify the architectural risk if it drifts or unlocks, and name two mitigations.',
        answer: 'A shared reference clock is a single point of failure: frequency unlock corrupts slow-time Doppler coherence, biases range timing, and skews track timestamps simultaneously. Mitigate with continuous PLL lock/holdover telemetry, redundant GNSS-disciplined cross-checks, and automatic quarantine of unlocked epochs.',
      },
      {
        prompt: 'Why cannot a single clear-weather test pass against a towed metal calibration sphere verify a requirement of "\\(P_{D} \\ge 0.90\\) on small wooden boats in Sea State 3"?',
        answer: 'One cooperative sphere pass in calm air verifies boresight pointing and free-space link arithmetic, but provides zero statistical sample size for fluctuating wooden-hull RCS, sea-clutter tails, multipath lobing, or rain attenuation.',
      },
      {
        prompt: 'What concrete evidence is required to close an open CDR action item on phased-array beam-pointing drift across −20 °C to +50 °C outdoor operation?',
        answer: 'Before-and-after calibrated chamber or far-field beacon measurements across the full specified temperature range, frequency band, and scan angles—reporting pointing bias, sidelobe growth, drift intervals, and updated calibration LUT uncertainty—rather than a slide-deck assertion.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 12 §12.3–12.4 Architecture, Interfaces, Lifecycle & Safety (pp. 55–60)' },
      { label: 'Vol. II Answer Key · Phase 12 KC 12.3–12.4, Q4–Q5 & F12.04–F12.05 (pp. 22–25)' },
    ],
  },
  {
    id: 'echo-synthesis-monte-carlo',
    title: 'Coherent echo synthesis & rare-event Monte Carlo',
    summary: 'Synthesize multi-scatterer complex echoes with strict oracle-truth isolation and size Monte Carlo experiments honestly for rare false-alarm bounds.',
    lab: 'evidence',
    concepts: [
      {
        title: 'Coherent baseband echo synthesis',
        text: 'A physically grounded radar digital twin sums complex delayed and phase-shifted returns before adding receiver noise: \\(s_{\\mathrm{rx}} (t) = \\sum a_{i} s_{\\mathrm{tx}} (t - \\frac{2 R_{i} (t)}{c}) \\exp (\\frac{- j 4 \\pi R_{i} (t)}{\\lambda}) + n (t)\\). Retaining the carrier phase factor \\(-4\\pi R_i/\\lambda\\) captures Doppler evolution, array steering, and coherent multi-scatterer cross-terms that power-only addition destroys.' +
          "\n\nTo construct a simple synthetic echo, start with the transmitted waveform and apply separate delayed, phase-rotated, and amplitude-scaled copies. Sum the complex signals before adding receiver noise. These operations matter independently because an echo can line up in delay and still cancel another due to relative phase.",
      },
      {
        title: 'Strict isolation of simulator oracle truth',
        text: 'Synthetic experiments generate ground-truth trajectories, RCS states, and object IDs alongside noisy simulated sensor measurements. Oracle truth taps directly to the post-run scoring engine—never into CFAR, gating, or Kalman code—and every tier is checked against deterministic invariants (zero targets → noise-only floor; +Δτ → +cΔτ/2 range; 2R → −12.04 dB echo power).' +
          "\n\nSimulation truth is the scripted answer. Export it to an evaluator only after the detector or tracker has produced results. Giving the algorithm ground-truth association or a perfectly known noise floor can artificially improve the result. Define the evaluator boundary before running comparisons.",
      },
      {
        title: 'Rare-event sample sizes and conditional reporting',
        text: 'Fixed seeds lock down deterministic regression tests, whereas performance estimation requires independent seeds across diverse scene geometries. By the one-sided 95% rule of three (\\(p_{\\mathrm{95}} \\approx \\frac{3}{n}\\) for zero observed events), certifying \\(P_{\\mathrm{FA}} \\le 10 ^{-6}\\) by direct counting takes \\(\\ge 3 \\times 10 ^{6}\\) independent \\(H _{0}\\) trials, and target \\(P_{D}\\) must be broken out by low-RCS/high-clutter corners rather than hidden in one easy average.' +
          "\n\nRare-event estimates depend on enough independent opportunities in the conditions where the event can happen. Report how many trials you observed and uncertainty at the measured rate. A single mixture rate may hide poor behavior under sea clutter or intermittent interference, so show conditional results where consequential.",
      },
    ],
    questions: [
      {
        prompt: 'In an X-band \\((\\lambda = 3.0\\,\\mathrm{cm})\\) coherent simulator, a buoy sits at \\(R = 15.00000\\,\\mathrm{km}\\) and heaves radially by +7.5 mm (\\(\\lambda/4\\)) between two pulses. Compute nominal round-trip delay \\(\\tau\\) and the inter-pulse two-way carrier phase shift.',
        answer: 'Nominal delay is \\(\\tau = \\frac{2 (15{,}000\\,\\mathrm{m})}{3.00 \\times 10 ^{8} \\,\\mathrm{m/s}} = 100.0\\,\\mathrm{\\mu s}\\). Moving +7.5 mm changes delay by only +50 ps, yet rotates two-way carrier phase by \\(\\Delta \\phi = \\frac{- 4 \\pi (0.0075\\,\\mathrm{m})}{0.03\\,\\mathrm{m}} = - \\pi \\,\\mathrm{rad} (- 180 ^{\\circ})\\)—driving full Doppler sensitivity and multi-scatterer fading.',
      },
      {
        prompt: 'A noise-only Monte Carlo run evaluates 2,000,000 truly independent cells and records zero false alarms. What approximate one-sided 95% upper bound on \\(P_{\\mathrm{FA}}\\) does this establish, and can it certify a \\(P_{\\mathrm{FA}} \\le 10 ^{-7}\\) spec?',
        answer: 'Using \\(p_{\\mathrm{95}} \\approx \\frac{3}{n} = \\frac{3}{2 \\times 10 ^{6}} = 1.5 \\times 10 ^{-6}\\). While consistent with a \\(\\sim 2 \\times 10 ^{-6}\\) requirement, it is 15× too coarse to certify \\(P_{\\mathrm{FA}} \\le 10 ^{-7}\\) without 30+ million independent trials or a mathematically validated rare-event tail estimator.',
      },
      {
        prompt: 'A simulator blends 950 easy short-range cargo-ship trials \\((P_{D} = 99.8 \\%)\\) with 50 low-RCS kayak trials near a clutter edge \\((P_{D} = 36.0 \\%)\\) and reports "overall \\(P_{D} = 96.6 \\% \\ge 90 \\%\\) pass." Critique this report.',
        answer: 'Pooling easy and safety-critical corner regimes hides a catastrophic 36% detection rate on small craft in clutter; acceptance metrics must be stratified conditionally across target class, range, aspect, and clutter envelope.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 13 §13.1–13.2 Coherent Echo Synthesis & Monte Carlo (pp. 61–65, 68–69)' },
      { label: 'Vol. II Answer Key · Phase 13 KC 13.1–13.2, Q1–Q2 & F13.01–F13.03, F13.06 (pp. 26–29)' },
    ],
  },
  {
    id: 'uncertainty-discrepancy-hil',
    prerequisites: ['echo-synthesis-monte-carlo', 'radar-bench-measurement'],
    title: 'Sensitivity, model discrepancy & HIL validation',
    summary: 'Separate random noise from epistemic parameter uncertainty and structural model discrepancy, prioritize field measurements, and validate with replay and HIL.',
    lab: 'uncertainty-discrepancy-hil',
    concepts: [
      {
        title: 'Aleatory, epistemic, and structural discrepancy budgets',
        text: 'Total prediction uncertainty comprises aleatory randomness (irreducible thermal noise and wave fluctuations across trials), epistemic uncertainty (imprecisely known RCS priors, rain rates, or calibration constants), and structural model discrepancy (omitted physics like ducting or amplifier saturation). Running more Monte Carlo seeds shrinks only aleatory error bars, leaving epistemic and structural biases untouched.' +
          "\n\nSome variability persists even with a perfect description, such as noise on repeated trials. Some comes from poorly known inputs, such as an uncertain receiver noise figure. A model can also omit a mechanism entirely, such as strong multi-path. More random draws cannot repair an omitted mechanism.",
      },
      {
        title: 'Sensitivity elasticities and measurement investment',
        text: 'In free-space thermal-limited models, \\(\\frac{\\partial\\ln R_{\\max}}{\\partial\\ln\\sigma} = \\frac14\\) means an 81-fold RCS change shifts ideal range by 3×, whereas a +40% RCS tweak shifts range by only \\(1.4 ^{\\frac{1}{4}} - 1 \\approx + 8.8 \\%\\). Tornado sensitivity sweeps cross-multiply parameter uncertainty with output leverage to target expensive field calibration where it reduces total risk most.' +
          "\n\nCompare the percentage change in a result with a small percentage change in an input to estimate local elasticity. A high sensitivity combined with an uncertain input points to a useful measurement. Check a wider range if the change crosses a threshold or the model response is nonlinear.",
      },
      {
        title: 'Layered credibility: replay, bench cables, and HIL',
        text: 'Verification confirms code matches equations; validation confirms models match reality within a stated domain. Recorded field I/Q replay exposes real clutter anomalies, calibrated bench delay lines isolate fixed timing/gain offsets, and shielded hardware-in-the-loop (HIL) injection tests real RF saturation, clocks, and bus deadlines before open-air trials.' +
          "\n\nReplay tests software against recordings. A cable bench exercises physical timing and level handling in a controlled path. Hardware-in-the-loop lets conditions evolve while real interfaces operate. Field data are still needed to judge scene fidelity and installation effects that the controlled layers abstract away.",
      },
    ],
    questions: [
      {
        prompt: 'If a navigational reflector upgrade increases buoy RCS from 0.5 m² to \\(40.5\\,\\mathrm{m^2} (81 \\times)\\) under free-space thermal-noise-limited conditions, by what factor does ideal \\(R_{\\mathrm{max}}\\) grow—and what environmental condition could nullify that gain?',
        answer: 'Ideal \\(R_{\\mathrm{max}}\\) scales by \\(81 ^{\\frac{1}{4}} = 3.0\\)×. However, if geometric Earth curvature/terrain masks the buoy beyond the radar horizon—or if heavy local sea clutter dominates thermal noise at the buoy’s range—raising RCS may yield far less range extension.',
      },
      {
        prompt: 'A digital twin passes all noiseless unit tests to \\(10 ^{-12}\\) precision, yet a calibrated bench fiber-optic delay loop consistently measures +9.0 m beyond the injected cable delay. Diagnose the discrepancy and state what NOT to do.',
        answer: 'The +9.0 m offset corresponds to ~60 ns of uncalibrated internal hardware/filter delay between the chosen TX/RX reference plane and ADC time-zero. Measure, document, and calibrate that delay constant across modes—never fudge truth tables or hide the offset inside ad-hoc code tweaks.',
      },
      {
        prompt: 'Why can neither pure software Monte Carlo nor recorded I/Q software replay alone validate how a newly selected LNA behaves when a tugboat passes 150 m from the antenna?',
        answer: 'Software Monte Carlo uses idealized models and recorded archives come from older hardware; verifying analog compression, intermodulation, and limiter recovery on the new LNA requires calibrated bench RF injection or hardware-in-the-loop testing.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 13 §13.3–13.4 Sensitivity, Discrepancy & HIL Validation (pp. 65–70)' },
      { label: 'Vol. II Answer Key · Phase 13 KC 13.3–13.4, Q3–Q5 & F13.02, F13.04–F13.05 (pp. 26–29)' },
    ],
  },
  {
    id: 'research-claims-reproduction',
    prerequisites: ['uncertainty-discrepancy-hil'],
    title: 'Radar research claims & numerical reproduction',
    summary: 'Dissect published radar papers into testable claim ledgers, distinguish theoretical from experimental evidence, and reproduce independent baselines first.',
    lab: 'research-claims-reproduction',
    concepts: [
      {
        title: 'Auditing a research claim ledger',
        text: 'Before trusting a headline ROC or tracking plot, record its claim ledger: exact baseline comparator, \\(P_D,\\ P_{\\mathrm{FA}}\\) operating point, pre- versus post-integration SNR convention, target fluctuation and clutter laws, train/test split isolation, confidence intervals, and compute cost. Always separate absolute percentage-point change (0.50 → 0.58 is +8 pp) from relative percent change (+16%).' +
          "\n\nFor each numerical claim collect the metric, comparator, units, dataset or scene, sample count, and conditions of evaluation. This helps an engineer distinguish a gain in one simulated case from a performance guarantee. Ask what result would falsify the proposed explanation.",
      },
      {
        title: 'Theoretical, simulated, and experimental tiers',
        text: 'Closed-form derivations prove behavior under exact mathematical axioms (such as iid AWGN), Monte Carlo runs test synthetic clutter models, and calibrated field campaigns with independent truth test one real instrument and site. Promoting a synthetic curve into an "operational guarantee" is a category error.' +
          "\n\nA derivation demonstrates what follows under its assumptions. A simulation shows how the implemented model behaves. An experiment adds measurements from a real system and its limitations. Label the evidence type beside the result so a reader understands which questions remain open.",
      },
      {
        title: 'Baseline-first numerical reproduction',
        text: 'Credible replication starts by coding a simple independent baseline (e.g., textbook matched filter + CA-CFAR) and verifying agreement with analytical curves on fixed seeds—exposing hidden differences in FFT scaling, window ENBW, guard-cell width, or under-sampled tail counts before evaluating the novel method.' +
          "\n\nReproduce the reference case before modifying the method. Check baseline waveform, noise convention, axis order, and normalization. An unexplained baseline disagreement can dominate the apparent advantage. Store the reproduction parameters and figures so a colleague can repeat the comparison.",
      },
    ],
    questions: [
      {
        prompt: 'A paper claims "15% higher detection probability at \\(P_{\\mathrm{FA}} = 10 ^{-5}\\)" using 25,000 simulated noise-only cells without importance sampling. Identify both the reporting ambiguity and the statistical sample-size flaw.',
        answer: 'First, "15% higher" fails to distinguish +15 percentage points (e.g., 0.70 → 0.85) from +15% relative (0.70 → 0.805) and omits SNR/CPI parity. Second, at \\(P_{\\mathrm{FA}} = 10 ^{-5}\\), 25,000 independent \\(H _{0}\\) trials expect only 0.25 false alarms (95% zero-alarm upper bound \\(\\sim 1.2 \\times 10 ^{-4}\\)), far too few trials to calibrate a \\(10 ^{-5}\\) threshold empirically.',
      },
      {
        prompt: 'Why can two authors implement "16-cell CA-CFAR after a 64-pulse FFT" on the same I/Q dataset and obtain noticeably different ROC curves?',
        answer: 'Differences in slow-time windowing (rectangular vs. Hann ENBW), magnitude-versus-square-law power input to CFAR, number of guard cells around oversampled range peaks, edge-cell wrapping rules, or SNR reference definition shift both target sidelobes and threshold calibration.',
      },
      {
        prompt: 'When your independent code matches a paper’s closed-form AWGN equation to 0.003 in \\(P_{D}\\) but falls 6 dB short on its sea-clutter figure because sea-clutter parameters were omitted, how do you summarize reproduction?',
        answer: 'Report verified reproduction of the analytical AWGN baseline (with seed, trial count, and max discrepancy), and mark the sea-clutter claim unverified/irreproducible pending missing distribution shape and correlation parameters—never tune clutter knobs until curves visually match.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 14 §14.1–14.2 Research Claims & Numerical Fidelity (pp. 71–74, 78–79)' },
      { label: 'Vol. II Answer Key · Phase 14 KC 14.1–14.2, Q1–Q3 & F14.01–F14.03 (pp. 30–33)' },
    ],
  },
  {
    id: 'ablations-scientific-reporting',
    prerequisites: ['research-claims-reproduction'],
    title: 'Ablation studies, confidence & honest reporting',
    summary: 'Isolate algorithmic gains with paired single-factor ablations, spot leakage and class-imbalance traps, and write reviewer-ready reports with explicit bounds.',
    lab: 'ablations-scientific-reporting',
    concepts: [
      {
        title: 'Paired scenes and single-component ablations',
        text: 'Evaluating baseline and candidate algorithms on identical seeded scenes eliminates scene-to-scene difficulty variance so paired differences isolate algorithmic impact. Ablation studies remove or swap exactly one module at a time—window function, CFAR estimator, or tracker gate—while holding data splits, thresholds, and compute/latency measurements fixed.' +
          "\n\nUse the same scenes and random draws for a baseline and an option when estimating their difference. Change one component or document a planned factorial comparison if effects interact. Report the spread of paired differences so a large improvement in one scene does not conceal weak or negative effects elsewhere.",
      },
      {
        title: 'Spotting publication failure modes',
        text: 'Common radar evaluation pitfalls include train/test leakage (sharing flights, routes, or days across splits), Gaussian thermal stand-ins for spiky urban or sea scenes, cherry-picked scans, and quoting "99% overall accuracy" on 99%-negative range–Doppler grids where predicting empty space everywhere hides zero target detections.' +
          "\n\nWatch for metrics selected after seeing data, omitted failed trials, or a baseline tuned less carefully than the proposed method. Each can exaggerate a claimed gain. Ask for the denominator, scenario list, and independent evaluation conditions before using the result in a design trade.",
      },
      {
        title: 'Traceable figure captions and professional ethics',
        text: 'Every engineering plot caption declares metric, units, dataset/scene provenance, independent sample count n, confidence-interval method, baseline, and model assumptions. Separate direct measurements from inferred hypotheses, anonymize sensitive civil field logs, and state plainly when evidence is insufficient.' +
          "\n\nA figure caption should identify units, axes, conditions, data version, and the relevant sample count or uncertainty. Mark simulated and measured curves clearly. Ethics includes avoiding presentation choices that make results look more general than the underlying evidence, even when the plotted values themselves are correct.",
      },
    ],
    questions: [
      {
        prompt: 'A proposed neural clutter filter + OS-CFAR + multi-hypothesis tracker beats a rectangular-FFT + CA-CFAR + nearest-neighbor pipeline by +9 percentage points in track continuity. Why cannot the authors attribute that +9 pp gain to the neural filter alone, and what experiment fixes it?',
        answer: 'Three components changed simultaneously (clutter filter, CFAR variant, and tracker). Run a controlled ablation matrix on identical held-out scenes—swapping only the neural filter onto the baseline and removing only the neural filter from the full stack—while matching \\(P_{\\mathrm{FA}}\\) and reporting runtime latency.',
      },
      {
        prompt: 'In a harbor drone/bird monitor where 99,800 of every 100,000 range–Doppler cells contain only background clutter, an uncalibrated classifier scores 99.80% cell accuracy. What single check exposes whether it works?',
        answer: 'Inspect positive-class recall \\((P_{D})\\) and false-alarm rate per scan via the full confusion matrix: a dummy classifier that predicts "background" 100% of the time achieves 99.80% cell accuracy while missing every single target \\((P_{D} = 0 \\%)\\).',
      },
      {
        prompt: 'List five essential items that belong in the caption and provenance note of a detector ROC figure submitted for engineering design review.',
        answer: '1) Exact \\(P_{D}\\) and \\(P_{\\mathrm{FA}}\\) definitions (per cell vs. per scan); 2) SNR reference plane and waveform/CPI settings; 3) target RCS/fluctuation and clutter models or field dataset ID; 4) number of independent \\(H _{0}\\) and \\(H _{1}\\) trials with 95% confidence bands; and 5) matched baseline configuration and code/seed version.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 14 §14.3–14.4 Statistical Credibility, Ablations & Ethics (pp. 75–79)' },
      { label: 'Vol. II Answer Key · Phase 14 KC 14.3–14.4, Q4–Q5 & F14.04–F14.05 (pp. 30–33)' },
    ],
  },
  {
    id: 'capstone-echo-chain',
    title: 'Capstone scenario, echo engine & range–Doppler chain',
    summary: 'Lock down falsifiable civilian scenario gates up front, verify end-to-end range and Doppler invariants on noiseless fixtures, and stress-test velocity aliasing.',
    lab: 'range-doppler',
    labPrompt: 'Use the synthetic map to predict the sign of a change in radial velocity and the effect of changing the pulse count. This map is an independent teaching model for the capstone checks.',
    concepts: [
      {
        title: 'Pre-declared scenario contracts prevent overfitting',
        text: 'An end-to-end radar prototype starts by freezing its scenario contract before algorithm tuning: coverage sector, moving target trajectories and RCS fluctuation models, nonhomogeneous coastline/weather clutter regions, compute/latency budgets, and numerical pass/fail gates—clearly marking simulated assumptions versus unvalidated hardware realities.' +
          "\n\nDefine the expected scenario variants and metrics before tuning. Keep one collection for implementation and leave another unvisited until acceptance. A contract should specify range, tracks, environmental disturbances, output units, and the time reference shared across the simulation and processing code.",
      },
      {
        title: 'Deterministic verification of the range–Doppler chain',
        text: 'Before injecting random noise, unit fixtures verify every link from delayed complex I/Q to matched-filter range bins and slow-time Doppler bins: \\(\\Delta R = \\frac{c}{2 B}\\), \\(R_{u} = \\frac{c}{2 \\cdot \\mathrm{PRF}}\\), \\(T_{\\mathrm{CPI}} = \\frac{N}{\\mathrm{PRF}}\\), \\(v_{N} = \\frac{\\lambda \\cdot \\mathrm{PRF}}{4}\\), and \\(\\Delta v = \\frac{\\lambda \\cdot \\mathrm{PRF}}{2 N}\\). Comparing quantized bin slant range against injected truth immediately exposes group-delay or off-by-one indexing bugs.' +
          "\n\nVerify each axis with an isolated reflector of known range and speed. Follow its peak through delay, sample index, filtered response and Doppler bin before adding clutter. Exact cases make off-by-one errors, sign flips, and hidden normalization choices visible.",
      },
      {
        title: 'Deliberate stress cases and replay archiving',
        text: 'Credible capstones test intentionally hard cases: targets exceeding unambiguous radial speed \\(v_{N}\\) (verifying predictable Doppler wrapping rather than silent corruption), weak craft beside bright harbor structures, and slow targets near zero-Doppler MTI notches—archiving config hashes, seeds, raw I/Q, and range–Doppler maps for deterministic replay.' +
          "\n\nDeliberately exercise weak adjacent returns, an ambiguous range, a dropout, and an overloaded receiver model. Store seeds, configuration, and reason codes with replays. A failure case is valuable when a colleague can rerun it and see which behavior changed after a fix.",
      },
    ],
    questions: [
      {
        prompt: 'For the reference \\(10\\,\\mathrm{GHz} (\\lambda = 3.0\\,\\mathrm{cm})\\) civilian coastal capstone baseline using \\(B = 20\\,\\mathrm{MHz}\\) chirps, \\(\\mathrm{PRF} = 2{,}000\\,\\mathrm{Hz}\\), and \\(N = 64\\) coherent pulses, calculate \\(\\Delta R\\), \\(R_{u}\\), \\(T_{\\mathrm{CPI}}\\), unambiguous speed span \\(\\pm v_{N}\\), and Doppler velocity-bin spacing \\(\\Delta v\\).',
        answer: '\\(\\Delta R \\approx \\frac{3.00 \\times 10 ^{8}}{40 \\times 10 ^{6}} = 7.50\\,\\mathrm{m}\\); \\(R_{u} = \\frac{3.00 \\times 10 ^{8}}{4{,}000} = 75.0\\,\\mathrm{km}\\); \\(T_{\\mathrm{CPI}} = \\frac{64}{2{,}000} = 32.0\\,\\mathrm{ms}\\); \\(\\pm v_{N} = \\frac{\\pm (0.03 \\times 2{,}000)}{4} = \\pm 15.0\\,\\mathrm{m/s}\\); and \\(\\Delta v = \\frac{0.03 \\times 2{,}000}{2 \\times 64} = 0.46875\\,\\mathrm{m/s}\\) (\\(\\approx 0.47\\,\\mathrm{m/s}\\) per bin).',
      },
      {
        prompt: 'In that same 10 GHz, \\(\\mathrm{PRF} = 2{,}000\\,\\mathrm{Hz}\\) capstone system (\\(f_{D} = \\frac{+ 2 v_{r}}{\\lambda}\\), approaching positive), a fast pilot launch approaches radially at +20.0 m/s. Find its true Doppler frequency and its wrapped apparent radial velocity in a single-PRF slow-time FFT.',
        answer: 'True Doppler \\(f_{D} = \\frac{2 (+ 20.0)}{0.03} = + 1{,}333.3\\,\\mathrm{Hz}\\) exceeds the +1,000 Hz Nyquist boundary and aliases modulo 2,000 Hz to −666.7 Hz, appearing as an outbound speed of \\(\\frac{- 666.7 \\times 0.03}{2} = - 10.0\\,\\mathrm{m/s}\\) unless multi-PRF unfolding or range-rate consistency flags the wrap.',
      },
      {
        prompt: 'In a noiseless fixture with \\(f_{s} = 20\\,\\mathrm{MHz}\\) (7.50 m sample spacing), a point target placed at exactly 12,000.0 m peaks at bin 1,604 (12,030.0 m). Identify the likely pipeline defect.',
        answer: 'The expected zero-based bin is 1,600, so the observed peak is four samples late (+200 ns or +30.0 m). Check the matched-filter output lag, the simulated front-end group delay and the range-axis origin. A simple zero-based versus one-based indexing error moves the peak by only one bin.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 15 §15.1–15.2 Capstone Mission & Range–Doppler Chain (pp. 80–84, 87–88)' },
      { label: 'Vol. II Answer Key · Phase 15 KC 15.1–15.2, Q1, Q4 & F15.01–F15.03 (pp. 34–37)' },
    ],
  },
  {
    id: 'capstone-acceptance-review',
    prerequisites: ['capstone-echo-chain', 'uncertainty-discrepancy-hil'],
    title: 'Capstone detection, tracking & design review',
    summary: 'Integrate adaptive detection, crossing-target tracking, and honest UI states into an auditable acceptance package with explicit pass/hold gates and residual risks.',
    lab: 'capstone-acceptance-review',
    concepts: [
      {
        title: 'End-to-end detector, tracker, and HMI integration',
        text: 'Capstone evaluation benchmarks fixed known-noise thresholds against local CFAR variants across coastline clutter edges, feeds timestamped detections with realistic covariances into gated multi-target Kalman trackers tested through path crossings and missed scans, and verifies that UI displays preserve measurement timestamps and show coasting/stale uncertainty visibly.' +
          "\n\nFirst demonstrate the detector, track updates, and display separately. Then pass recorded timestamps and uncertainty through the full system and compare with independent scenario truth. A good component score cannot establish that the information survives integration with the same meaning.",
      },
      {
        title: 'Conjunctive acceptance gates and HOLD discipline',
        text: 'Engineering acceptance evaluates every pre-declared requirement—\\(P_{D}\\) lower confidence bound, \\(P_{\\mathrm{FA}}\\) upper confidence bound, position/velocity RMSE, ID-switch rate, p99 display age, and valid sector coverage—on consistent denominators. If five gates pass and one hard gate fails (or lacks sufficient trials), overall acceptance is HOLD pending corrective work and full re-test.' +
          "\n\nUse conjunction for mandatory checks: all essential conditions must pass. Report HOLD if a check has missing evidence or a failed threshold, and say which condition blocks acceptance. This helps the team assign work without conflating uncertain status with measured failure.",
      },
      {
        title: 'Critical design review and explicit validity limits',
        text: 'A professional design review is not a victory slideshow; it invites peers to falsify assumptions, audit negative test cases, and track residual risks with named owners. An unclassified software prototype demonstrates end-to-end quantitative fluency while stating plainly that RF hardware compression, chamber calibration, multipath, and field safety accreditation remain open.' +
          "\n\nA credible review lists where validation applies and what would invalidate the result. Report coverage, interference conditions, motion assumptions, sample count, and residual uncertainty. Separate observed performance from unsupported extrapolation when recommending a next development step.",
      },
    ],
    questions: [
      {
        prompt: 'A capstone run meets its \\(P_{D}\\) (93.0%, lower 95% CI \\(91.2 \\% \\ge 90 \\%\\)), \\(P_{\\mathrm{FA}}\\) (\\(\\frac{2}{100{,}000}\\), upper 95% CI \\(7.2 \\times 10 ^{-5} \\le 10 ^{-4}\\)), position \\(\\mathrm{RMSE} (11.8\\,\\mathrm{m} \\le 15\\,\\mathrm{m})\\), velocity \\(\\mathrm{RMSE} (1.2\\,\\mathrm{m/s} \\le 2\\,\\mathrm{m/s})\\), and p99 UI age \\((92\\,\\mathrm{ms} \\le 100\\,\\mathrm{ms})\\) gates, but valid coastline coverage reaches 92% against a gate of \\(\\ge 95\\%\\). State and defend the review decision.',
        answer: 'Decision: HOLD. Hard acceptance requirements are conjunctive rather than averaged; failing the \\(\\ge 95 \\%\\) coverage gate requires documenting the coastline clutter-edge loss, assigning an owner to fix the detector/clutter handling, and re-running the full seeded verification suite.',
      },
      {
        prompt: 'Why must a capstone fail system acceptance if its internal Kalman tracker meets every RMSE target while the web UI re-stamps cached track coordinates with the current wall clock during a 5 s packet outage?',
        answer: 'System correctness spans sensor-to-human interpretation: presenting 5-second-old predictions as fresh live observations conceals growing position uncertainty and violates data-provenance integrity.',
      },
      {
        prompt: 'Summarize the minimum evidence bundle required to defend an end-to-end civilian radar prototype at a final engineering review.',
        answer: '1) Requirements-to-verification traceability matrix; 2) derivations and versioned config/seed manifests; 3) noiseless delay/Doppler fixture checks; 4) seeded Monte Carlo \\(P_D,\\ P_{\\mathrm{FA}}\\) bounds across clutter edges; 5) crossing-target RMSE, consistency, and ID-switch metrics; 6) p99 throughput/latency and stale-UI fault tests; and 7) an honest residual-risk and simulation-boundary register.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 15 §15.3–15.4 Acceptance Evidence, Design Review & Limits (pp. 84–88)' },
      { label: 'Vol. I & II · Appendices A–C Formula Reference, Glossary & Primary Sources (pp. 89–96)' },
      { label: 'Vol. II Answer Key · Phase 15 KC 15.3–15.4, Q2–Q3, Q5 & F15.04–F15.05 (pp. 34–37)' },
    ],
  },
];

export const course = {
  foundations,
  advanced,
};

export default course;
