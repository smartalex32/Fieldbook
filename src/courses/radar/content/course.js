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
    summary: 'Turn an echo delay into a distance. Keep four ideas apart: how far, how finely sampled, how well separated and how far before pulses are confused.',
    outcome: 'Read a clocked echo, remove a known timing offset, and distinguish range, bin spacing and width-limited resolution.',
    minutes: 16,
    prerequisites: ['how-an-echo-measures-distance'],
    intuition: 'Return to the reflector in the 300 m echo example. The display now gives you a sample number instead of a time. Use the clock and the trigger reference to turn that number back into a distance.',
    figureAfter: 'Resolution, bin spacing, and accuracy',
    lab: 'pulse',
    labPrompt: 'Reduce Scatterer separation from 300 m until the lab says the two reflectors are too close to separate. Then shorten Pulse width to separate them again. Next raise Pulse repetition frequency to 1,300 Hz with Target range still at 120 km and see what range is reported.',
    conceptFigures: {
      'Round-trip time of flight': 'slant-triangle',
      'From physical scene to reported marker': 'sample-clock',
      'Pulse repetition and unambiguous range': 'folded-echo',
    },
    concepts: [
      {
        title: 'Round-trip time of flight',
        text: 'A pulsed radar sends a short burst of radio energy and listens for echoes. When one antenna, or two side by side, does both jobs, the radar is called monostatic. The wave travels out to the reflector and back to the same place.' +
          '\n\nRadio waves travel at \\(c = 299{,}792{,}458\\,\\mathrm{m/s}\\) in free space, which is close to 300 metres per microsecond. The range is \\(R = \\frac{c \\tau}{2}\\), where \\(\\tau\\) is the round-trip delay from the start of the pulse to the start of the echo. Leaving out the factor of 2 doubles every distance.' +
          '\n\nThis range is the slant range, the direct line from the antenna to the object. An aircraft 3 km away along the ground and 4 km higher is 5 km away on that line. The delay gives only the 5 km. You need a separate measurement of angle or height to find the 3 km.',
      },
      {
        title: 'From physical scene to reported marker',
        text: 'The receiver turns the returning wave into a changing voltage. An analog-to-digital converter (ADC) records the voltage at evenly spaced instants.' +
          '\n\nEach sample has a number, called its index. Find the echo start on that sequence, subtract the index at which the pulse left, and multiply by the interval between samples to get an elapsed time. Calibration then subtracts any known delay inside the instrument. The corrected delay goes into the range equation before the processor puts a mark on the display.' +
          '\n\nA fixed delay shifts all measured ranges. Random timing variation makes repeated measurements scatter. Compare with a known range to measure the first effect, and compare repeated readings to see the second.',
      },
      {
        title: 'Resolution, bin spacing, and accuracy',
        text: 'Picture a broad bump drawn on squared paper. Finer squares give more places to put a mark along the bump. Whether you can see two bumps separately depends on how wide each one is. On a radar chart the squares are range bins, the steps of distance between one sample and the next.' +
          '\n\nResolution asks how far apart two reflectors must be to give two bumps. A plain pulse that lasts \\(\\tau_p\\) gives a resolution of \\(\\Delta R \\approx \\frac{c \\tau_{p}}{2}\\). Two reflectors closer than \\(\\Delta R\\) merge into one return.' +
          '\n\nBin spacing asks how finely the echo is recorded. With \\(f_s\\) samples each second, it is \\(\\frac{c}{2 f_{s}}\\). Accuracy asks how close the reported distance is to the true one. A delay in a cable can shift every reading, however small the bins are.' +
          '\n\nA clock that takes 10 million samples each second (10 MHz) gives bins 15 m apart. A plain 1 μs pulse still has a resolution of about 150 m, so one return covers about ten bins. The position of one strong, isolated return can be estimated to less than a bin, if it stands well above the noise. The signal-to-noise ratio, or SNR, says how well it does. Two returns that close together would still merge.',
      },
      {
        title: 'Pulse repetition and unambiguous range',
        text: 'A radar sends pulses again and again. The number sent each second is the pulse repetition frequency, or PRF. The time between them is the pulse repetition interval, or PRI, and \\(\\mathrm{PRI} = \\frac{1}{\\mathrm{PRF}}\\).' +
          '\n\nAn echo that returns before the next pulse leaves can only belong to one pulse. The farthest range for which this works is the unambiguous range: \\(R_{u} = \\frac{c \\cdot \\mathrm{PRI}}{2} = \\frac{c}{2 \\cdot \\mathrm{PRF}}\\).' +
          '\n\nAn echo from beyond \\(R_u\\) arrives after the next pulse has left. The radar then measures the delay from the wrong pulse and reports a range that is too short. This is called range folding. Marking the pulses, or changing the PRF, can reveal the true range.' +
          '\n\nImagine labelling the pulses on a timing chart. A return 1.25 intervals after pulse A arrives 0.25 intervals after pulse B. If the pulses are identical, the arrival time alone cannot tell you which one it belongs to. The apparent range is one quarter of the unambiguous range, although the reflector is farther away.',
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
        prompt: 'The radar samples at 10 MHz and has 0.2 µs of calibrated internal delay. A second echo starts at sample 32. What range does the echo imply?',
        answer: 'Index 32 gives 3.2 µs from the trigger. Subtract 0.2 µs to get 3.0 µs of travel, or 900 m round trip. Halve that distance for the range, \\(R=\\frac{900\\,\\mathrm{m}}{2}=450\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'The radar samples at 10 MHz and has 0.2 µs of calibrated internal delay. A second echo starts at sample 32. What sets the range-bin spacing?',
        answer: 'The 0.1 µs sample interval represents \\(\\frac{c(0.1\\,\\mathrm{\\mu s})}{2}\\approx15\\,\\mathrm{m}\\) per bin.',
      },
      {
        prompt: 'A radar sampling at 10 MHz transmits an uncompressed 1 µs rectangular pulse. What sets the width-limited range resolution?',
        answer: 'The pulse width sets the separation scale, \\(\\Delta R\\approx\\frac{c(1\\,\\mathrm{\\mu s})}{2}=150\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'A harbour navigation radar measures a calibrated round-trip echo delay \\(\\tau=60\\,\\mathrm{\\mu s}\\) from an offshore fairway buoy. Estimate the slant range.',
        answer: 'Using \\(c\\approx3.00\\times10^8\\,\\mathrm{m/s}\\), \\(R=\\frac{c\\tau}{2}\\approx9.00\\,\\mathrm{km}\\). The exact vacuum wave speed gives about 8,993.8 m.',
      },
      {
        prompt: 'A harbour navigation radar measures a calibrated round-trip echo delay \\(\\tau=60\\,\\mathrm{\\mu s}\\) from an offshore fairway buoy. What antenna geometry lets you halve the round-trip path length to report range?',
        answer: 'A monostatic radar uses co-located transmit and receive antennas, so the outgoing and returning legs each have the slant-range length.',
      },
      {
        prompt: 'A harbour navigation radar measures a calibrated round-trip echo delay \\(\\tau=60\\,\\mathrm{\\mu s}\\) from an offshore fairway buoy. What timing condition lets you associate the 60 µs measurement with the buoy?',
        answer: 'After internal delay calibration, the echo must be assigned to the correct pulse. The single-interval calculation takes it to be the most recent transmitted pulse.',
      },
      {
        prompt: 'A harbour navigation radar measures a calibrated round-trip echo delay \\(\\tau=60\\,\\mathrm{\\mu s}\\) from an offshore fairway buoy. What wave speed is a reasonable approximation for this estimate?',
        answer: 'Use the near-vacuum propagation speed in the troposphere, about \\(3.00\\times10^8\\,\\mathrm{m/s}\\).',
      },
      {
        prompt: 'A coastal weather radar transmits uncompressed 2.0 µs pulses at 1,250 Hz. What is its conventional unambiguous range?',
        answer: 'The pulse repetition interval is \\(\\mathrm{PRI}=\\frac{1}{1{,}250\\,\\mathrm{Hz}}=800\\,\\mathrm{\\mu s}\\). The unambiguous range is \\(R_u=c\\,\\mathrm{PRI}/2\\approx120\\,\\mathrm{km}\\).',
      },
      {
        prompt: 'A coastal weather radar transmits uncompressed 2.0 µs pulses at 1,250 Hz. What is its width-limited range resolution?',
        answer: 'The uncompressed pulse sets a separation scale \\(\\Delta R\\approx c\\tau_p/2=(3.00\\times10^8)(2.0\\times10^{-6})/2=300\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'A coastal weather radar transmits uncompressed 2.0 µs pulses at 1,250 Hz. What apparent range does a storm cell at 150 km have if the radar assigns each echo to the most recent pulse?',
        answer: 'The cell\'s 1,000 µs round-trip delay is 200 µs later than the next pulse. It appears at \\(150-120=30\\,\\mathrm{km}\\).',
      },
      {
        prompt: 'An equipment brochure advertises 3 m range-bin spacing and concludes the sensor has 3 m range accuracy. Why is this engineering claim invalid?',
        answer: 'Bin spacing only says how finely the echo is recorded. It says nothing about an unmeasured delay in the trigger or a cable, which can easily shift every range by tens of metres. It says nothing about readings that scatter when the SNR is low, or about the resolution of the pulse, \\(\\Delta R \\approx \\frac{c \\tau_p}{2}\\). Accuracy must be shown by comparison with a range that was surveyed independently.',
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
    summary: 'Use watts to add independent noise powers and decibels to track power ratios. Check both what the program calculates and how well the model represents the world.',
    lab: 'decibels-model-ledgers',
    intuition: 'Earthquake scales and sound levels turn enormous ranges into small numbers. One step up means many times more. The decibel does this for radar power.',
    figureAfter: 'Power ratios versus amplitude ratios',
    conceptFigures: {
      'Absolute references and linear noise addition': 'add-noise-powers',
      'Verification versus physical validation': 'verify-or-validate',
      'Bias, RMSE, and random-seed discipline': 'bias-and-spread',
    },
    labPrompt: 'Both sources start at −95 dBm. Check that together they give about −92 dBm. Then lower Second source to −105 dBm and see how little it still adds.',
    concepts: [
      {
        title: 'Power ratios versus amplitude ratios',
        text: 'A radar may send kilowatts and receive less than a million-millionth of a watt. Decibels keep such numbers manageable. For two powers, \\(G_{\\mathrm{dB}} = 10 \\log _{10} (\\frac{P _{2}}{P _{1}})\\).' +
          '\n\nA few values are worth remembering. A gain of +3 dB is about twice the power, +6 dB is about four times and +10 dB is exactly ten times. A minus sign turns them round, so −3 dB is about half. Factors that multiply along a chain become numbers that you add.' +
          '\n\nSome instruments measure voltage or field strength. Power goes with the square of the voltage, so the rule becomes \\(20 \\log _{10} (\\frac{V _{2}}{V _{1}})\\). A voltage ratio of 3.16 is a power ratio of 10, and both rules give +10 dB.' +
          '\n\nThe voltage rule holds only if both voltages act on the same impedance. Impedance is the ratio of voltage to current that a circuit presents. If it differs, work out each power first.',
      },
      {
        title: 'Absolute references and linear noise addition',
        text: 'A plain decibel value is only a ratio. To state an actual power, name the reference. In dBm the reference is one milliwatt: \\(P_{\\mathrm{dBm}} = 10 \\log _{10} (\\frac{P}{1\\,\\mathrm{mW}})\\). In dBW it is one watt, and \\(0\\,\\mathrm{dBW} = + 30\\,\\mathrm{dBm}\\).' +
          '\n\nYou can add a gain in dB to a level in dBm, because that multiplies the power. An amplifier of 20 dB lifts −90 dBm to −70 dBm.' +
          '\n\nTwo separate sources of noise are different. Their powers add, so change both levels to milliwatts, add them and change the sum back. Two sources of −90 dBm give −87 dBm, which is twice the power. Adding the labels to get −180 dBm would mean almost no power at all.' +
          '\n\nOne more term appears in the practice questions. The gain of an antenna is often stated in dBi, compared with an ideal source that sends equally in all directions. Transmit power plus antenna gain, less any losses, is the equivalent isotropically radiated power, or EIRP.',
      },
      {
        title: 'Verification versus physical validation',
        text: 'Keep a written list of what a calculation assumes. It might treat space as empty, the reflector as a point or the range as slant range. The list, or model ledger, shows what the result depends on.' +
          '\n\nVerification asks whether the program solves its equations correctly. Test it with cases whose answer you know, such as an echo without noise.' +
          '\n\nValidation asks whether the equations describe the real world. Compare the result with careful measurements. A program can turn delay into range perfectly and still predict far too little echo from a rough sea.' +
          '\n\nKeep the two records apart. Passing a software test is not evidence from the field.',
      },
      {
        title: 'Bias, RMSE, and random-seed discipline',
        text: 'Repeat a measurement many times and two kinds of error appear. The bias is the average error, \\(E [\\hat{r} - r_{\\mathrm{true}}]\\). Here \\(\\hat{r}\\) is the estimated range, \\(r_{\\mathrm{true}}\\) is the true range and \\(E\\) means the average. The other kind is the scatter around that average, called the standard deviation.' +
          '\n\nThe root-mean-square error combines both: \\(\\mathrm{RMSE} = \\sqrt{E [(\\hat{r} - r_{\\mathrm{true}}) ^{2}]}\\). Its square is the square of the bias plus the square of the standard deviation.' +
          '\n\nIf every reading is 4 m too high, the bias is +4 m and the RMSE is 4 m, although nothing scatters. If the errors switch between +4 m and −4 m, the bias is zero but the RMSE is still 4 m.' +
          '\n\nSimulated noise comes from a list of random numbers that starts from a seed. The same seed gives the same list, which makes a test repeatable and a comparison of two designs fairer. To learn how much results vary, run many trials with different seeds.',
      },
    ],
    questions: [
      {
        prompt: 'A marine transceiver outputs 25 W through a waveguide with 2 dB loss to an antenna with 15 dBi directional gain. What is the transmitter output in dBW?',
        answer: '\\(10\\log_{10}(25\\,\\mathrm{W}/1\\,\\mathrm{W})=13.98\\,\\mathrm{dBW}\\).',
      },
      {
        prompt: 'A marine transceiver outputs 25 W through a waveguide with 2 dB loss to an antenna with 15 dBi directional gain. What is the transmitter output in dBm?',
        answer: 'The 25 W output is 25,000 mW, so \\(10\\log_{10}(25{,}000)=43.98\\,\\mathrm{dBm}\\).',
      },
      {
        prompt: 'A marine transceiver outputs 25 W through a waveguide with 2 dB loss to an antenna with 15 dBi directional gain. What is directional EIRP in dBm?',
        answer: 'Add the net 13 dB gain (15 dBi less 2 dB) to 43.98 dBm transmitter power for 56.98 dBm EIRP.',
      },
      {
        prompt: 'A marine transceiver outputs 25 W through a waveguide with 2 dB loss to an antenna with 15 dBi directional gain. What is directional EIRP in watts?',
        answer: 'The antenna gain less feeder loss is 13 dB, so \\(\\mathrm{EIRP}=25\\,\\mathrm{W}\\times10^{13/10}\\approx498.8\\,\\mathrm{W}\\).',
      },
      {
        prompt: 'Two independent thermal and environmental noise contributions each measure −95 dBm in the same receiver passband. What is the combined noise power in dBm?',
        answer: 'Convert to linear power first: each source is \\(10 ^{- 9.5} \\,\\mathrm{mW} \\approx 3.162 \\times 10 ^{-10} \\,\\mathrm{mW}\\). Summing two equal uncorrelated powers doubles total power to \\(6.325 \\times 10 ^{-10} \\,\\mathrm{mW}\\), which is \\(- 95\\,\\mathrm{dBm} + 3.01\\,\\mathrm{dB} = - 91.99\\,\\mathrm{dBm}\\).',
      },
      {
        prompt: 'A radar measures a surveyed tower at 1,500.0 m 400 times. It reports a mean of 1,503.0 m and a standard deviation of 4.0 m. What is the range bias?',
        answer: 'The mean error is \\(1{,}503.0-1{,}500.0=+3.0\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'A radar measures a surveyed tower at 1,500.0 m 400 times. It reports a mean of 1,503.0 m and a standard deviation of 4.0 m. What is the approximate range RMSE?',
        answer: 'The bias is +3.0 m and the standard deviation is 4.0 m, so \\(\\mathrm{RMSE}\\approx\\sqrt{3.0^2+4.0^2}=5.0\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'A radar measures a surveyed tower at 1,500.0 m 400 times. It reports a mean of 1,503.0 m and a standard deviation of 4.0 m. Can a zero-noise synthetic delay test diagnose the tower\'s observed 3.0 m bias?',
        answer: 'No. The synthetic test can verify how the code converts delay to range through \\(R=c\\tau/2\\). The field bias requires separate evidence about the measurement chain, such as hardware timing or propagation conditions.',
      },
      {
        prompt: 'A receiving antenna is turned by 60° from the electric field, so it receives one quarter of the power. What is this loss in decibels?',
        answer: '\\(10\\log_{10}(0.25)=-6.02\\,\\mathrm{dB}\\), so the loss is 6.02 dB. In the same way, one ninth of the power is −9.54 dB and one eighty-first is −19.08 dB.',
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
    summary: 'Keep two readings of a wave so you can tell which way its phase turns and use the pattern of those turns to infer motion or direction.',
    minutes: 17,
    outcome: 'Read phase and magnitude from a short I/Q sequence and explain what a frequency bin measures.',
    prerequisites: ['waves-polarization-farfield', 'phase-as-a-place-in-a-cycle'],
    intuition: 'Imagine watching a turning dot through two rulers, one horizontal and one vertical. The dot can turn while its distance from the center stays constant. The two readings together let you tell which way it turns.',
    relevance: 'Optional refreshers: [phasors and phase](#course/applied-engineering-mathematics/phasors-and-phase), [sampling and aliasing](#course/digital-signal-processing/sampling-and-aliasing), and [the DFT and its fast algorithm](#course/digital-signal-processing/dft-and-fft).',
    lab: 'iq',
    knowledgeCheck: signalReadiness,
    figureAfter: 'Observation window versus FFT zero-padding',
    conceptFigures: {
      'Why coherent radar retains I + jQ': 'iq-trace',
      'Nyquist bounds and spectral aliasing': 'same-samples',
    },
    labPrompt: 'The point turns at +250 Hz, a quarter turn each millisecond. Step through the four samples. Then set Rotation frequency to −250 Hz and see which way it turns. Last, set it to +700 Hz and read where the peak appears.',
    concepts: [
      {
        title: 'Why coherent radar retains I + jQ',
        text: 'Call the horizontal reading I (in-phase) and the vertical reading Q (quadrature). Quadrature means the two references are one quarter turn apart. For three equal time steps, readings (1, 0), (0, 1), and (−1, 0) show a point turning anticlockwise through 0°, 90°, and 180°. The length of the arrow is 1 each time. Keeping only that length would hide the motion.' +
          '\n\nA receiver obtains I and Q by comparing the echo with two versions of an internal reference wave, a cosine and a sine. This comparison, called mixing, replaces the very fast radio wave with a slower signal that is easier to sample. The pair at sample n is written $z[n] = I[n] + jQ[n]$. The letter $j$ marks the part that is measured on the vertical axis. Mathematicians call such a pair a complex number.' +
          '\n\nIts magnitude, the length of the arrow, gives the strength of the echo and its angle gives phase relative to the reference. The sign of phase rotation depends on the receiver convention.',
      },
      {
        title: 'Nyquist bounds and spectral aliasing',
        text: 'A digitizer looks at the signal only at certain moments. If the point turns too far between two moments, its true rotation is lost. This is called aliasing.' +
          '\n\nTake samples at a rate $f_{s}$. With I and Q together, rotations between $-\\frac{f_{s}}{2}$ and $+\\frac{f_{s}}{2}$ can be told apart. With only one reading, such as I alone, the sign is lost and frequencies above the Nyquist limit $f_{\\mathrm{Nyquist}} = \\frac{f_{s}}{2}$ fold back below it.' +
          '\n\nRotations that differ by a whole number of turns per sample look the same. At 1,000 samples each second, a tone at +700 Hz has the same samples as one at −300 Hz.' +
          '\n\nNo processing can undo this afterwards. An analogue filter must remove unwanted frequencies before the digitizer. Such a filter is called an anti-alias filter.',
      },
      {
        title: 'Observation window versus FFT zero-padding',
        text: 'The sampled trace has time on the horizontal axis. A frequency plot has rotation rates on that axis instead. To build it, compare the samples against candidate rotations and plot how well each candidate matches.' +
          '\n\nThe discrete Fourier transform (DFT) does these comparisons. The FFT is a fast algorithm for computing the same result. A bin is one frequency at which the comparison is evaluated.' +
          '\n\nA short observation gives similar scores to rotations that stay almost aligned for the whole record. Longer observations can tell them apart. If all samples count equally, the smallest difference in frequency that can be resolved is about $1/T$, where $T$ is the observation duration in seconds. ' +
          '\n\nAdding zeros to the end of the record, called zero-padding, gives a denser frequency grid on the plot but leaves the observed trace, and its physical resolving scale, unchanged.',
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
        prompt: 'A real-valued digitizer runs at \\(f_s=16\\,\\mathrm{kHz}\\). What is its Nyquist frequency?',
        answer: 'The real Nyquist limit is $f_s/2=8\\,\\mathrm{kHz}$.',
      },
      {
        prompt: 'A real-valued digitizer runs at \\(f_s=16\\,\\mathrm{kHz}\\). Where does an unfiltered 11 kHz tone appear in its magnitude spectrum?',
        answer: 'The tone folds across 8 kHz to $|16-11|=5\\,\\mathrm{kHz}$. An analog anti-alias filter can suppress it before sampling.',
      },
      {
        prompt: 'Two echoes from rain have Doppler shifts of +120 Hz and −120 Hz. What is lost if the receiver stores only the length |I + jQ| for each pulse, and not I and Q themselves?',
        answer: 'The direction of turning is lost. The arrow of one echo turns clockwise (−120 Hz) and the other anticlockwise (+120 Hz), but its length does not show this. For a single steady reflector the length hardly changes at all. You can no longer tell approaching from receding rain, and you can no longer add the pulses in phase.',
      },
      {
        prompt: 'A wind radar records 0.20 s of I/Q samples at 2 kHz (400 samples). It adds zeros to reach 4,000 points for the FFT. Can it separate two layers of air whose echoes differ by 1.5 Hz?',
        answer: 'No. The added zeros place the points of the spectrum closer together, \\(\\frac{2{,}000}{4{,}000} = 0.5\\,\\mathrm{Hz}\\) apart. They only draw the same peaks more smoothly. What can be separated depends on the time of recording: \\(\\Delta f \\approx \\frac{1}{T_{\\mathrm{obs}}} = \\frac{1}{0.20\\,\\mathrm{s}} = 5.0\\,\\mathrm{Hz}\\). Two frequencies 1.5 Hz apart need about 0.7 s or more of recording in phase.',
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
    summary: 'Follow the jobs inside a radar and describe an echo using distance and direction. See how the measured path changes when the transmitter and receiver are apart.',
    lab: 'geometry',
    prerequisites: ['from-echo-to-display', 'pulse-echo'],
    intuition: 'A return from a point above the radar can have the same echo delay as a return on the ground. A map also needs to know how steeply the antenna was looking. Compare the line of sight with its shadow on the ground.',
    figureAfter: 'Monostatic, bistatic, and passive geometries',
    conceptFigures: {
      'Logical functions versus physical boxes': 'radar-signal-chain',
      'Slant range, ground range, and angular frames': 'slant-to-ground',
    },
    labPrompt: 'The reflector starts at 10 km, 030° and 12° elevation. Raise Elevation to 60° and compare ground distance with slant range. Return it to 12°, switch on Separate receiver and read how much longer the echo path is than the direct path.',
    concepts: [
      {
        title: 'Logical functions versus physical boxes',
        text: 'Follow one return through the instrument. A clock sets the instant of transmission. The transmitter shapes a signal, increases its power and feeds it to the antenna.' +
          '\n\nThe receiver collects a faint return, shifts it to a frequency its electronics can handle, and records a sequence of numbers. A processor estimates a distance or motion from those numbers. A display presents the result. Some systems also link detections over time to follow an object. A receiver and a digital signal processor can share one board and still perform different jobs.' +
          '\n\nThe chain also helps to find a fault. The digitizer is the part that turns the voltage into numbers. Suppose a test signal looks right in those numbers but never reaches the display. The fault is then after the digitizer.' +
          '\n\nIf the signal was too strong for the digitizer, its peaks are cut off, or clipped. No later setting can restore them. Feeding a known signal in at different points of the chain narrows the search.',
      },
      {
        title: 'Monostatic, bistatic, and passive geometries',
        text: 'In a monostatic radar the transmitter and receiver share one site. A delay \\(\\tau\\) gives the range \\(R = c\\tau/2\\), so the reflector lies somewhere on a sphere around the radar.' +
          '\n\nA bistatic radar has its transmitter and receiver at separate sites. The delay then gives the length of the whole path, \\(R_{T} + R_{R} = c\\tau\\). Here \\(R_T\\) is the distance from the transmitter to the reflector and \\(R_R\\) is the distance from the reflector to the receiver. In a flat slice, all the points with the same path length form an ellipse with the two sites at its focus points. In three dimensions the shape is an ellipsoid.' +
          '\n\nA passive radar has no transmitter of its own. Some civil research radars listen for echoes of ordinary radio or television broadcasts. The receiver compares each echo with the broadcast that arrives directly, which acts as the time reference.' +
          '\n\nThe measured extra delay is the echo travel time minus the direct travel time. Adding the direct travel time back gives the full echo travel time. Either way of counting gives the same ellipse.',
      },
      {
        title: 'Slant range, ground range, and angular frames',
        text: 'Delay measures the slant range along the direct path. If the object is higher or lower than the radar, this is longer than the ground range. On flat ground, \\(R_{g} \\approx R \\cos (\\mathrm{el})\\), where \\(R_g\\) is the ground range and \\(\\mathrm{el}\\) is the elevation angle above the horizon.' +
          '\n\nA position also needs a direction. Azimuth, written ψ, is the angle around the horizon. State where its zero is. It can be measured clockwise from true north or from the front of a ship. On a moving platform the tilt of the platform matters too, and at long range so does the curve of the Earth.' +
          '\n\nBefore you convert a measurement, draw the antenna and mark where azimuth starts. A common local frame has three axes: east, north and up. An azimuth of zero then points north. The elevation angle turns part of the slant range into height. If you forget this, a map is wrong most of all where the antenna looks steeply up or down.',
      },
    ],
    questions: [
      {
        prompt: 'An airport approach radar observes a civil airliner at 10.0 km slant range, 12.0° elevation, and azimuth 030° clockwise from true North. What is its local East coordinate relative to the radar?',
        answer: 'The horizontal projection is \\(10.0\\cos(12.0^\\circ)\\approx9.781\\,\\mathrm{km}\\). Its eastward component is \\(9.781\\sin(30.0^\\circ)\\approx4.89\\,\\mathrm{km}\\).',
      },
      {
        prompt: 'An airport approach radar observes a civil airliner at 10.0 km slant range, 12.0° elevation, and azimuth 030° clockwise from true North. What is its local North coordinate relative to the radar?',
        answer: 'The horizontal projection is \\(10.0\\cos(12.0^\\circ)\\approx9.781\\,\\mathrm{km}\\). Its northward component is \\(9.781\\cos(30.0^\\circ)\\approx8.47\\,\\mathrm{km}\\).',
      },
      {
        prompt: 'An airport approach radar observes a civil airliner at 10.0 km slant range, 12.0° elevation, and azimuth 030° clockwise from true North. What is its local Up coordinate relative to the radar?',
        answer: 'In a local flat-Earth model, the vertical component is \\(10.0\\sin(12.0^\\circ)\\approx2.08\\,\\mathrm{km}\\) above the radar\'s phase center.',
      },
      {
        prompt: 'In a bistatic atmospheric scatter experiment, the transmitter and receiver sit 6.0 km apart. An echo travels 10.0 km from transmitter to reflector to receiver. How much longer is the echo path than the direct path?',
        answer: 'The direct path is the 6.0 km baseline, so the echo travels \\(10.0-6.0=4.0\\,\\mathrm{km}\\) farther.',
      },
      {
        prompt: 'In a bistatic atmospheric scatter experiment, the transmitter and receiver sit 6.0 km apart. An echo travels 10.0 km from transmitter to reflector to receiver. Why don\'t the possible reflector positions form a 5.0 km circle centered on the receiver?',
        answer: 'The constant path sum \\(R_T+R_R=10.0\\,\\mathrm{km}\\) defines an ellipse in the plane through the two sites and the reflector. The sites are its foci. Its semi-axes are \\(a=5.0\\,\\mathrm{km}\\) and \\(b=\\sqrt{5.0^2-3.0^2}=4.0\\,\\mathrm{km}\\). The nearest and farthest ends are 2.0 km and 8.0 km from the receiver.',
      },
      {
        prompt: 'During a bench diagnostic, an engineer disconnects the operator workstation from a self-contained marine radar processor. What does the operator lose?',
        answer: 'The workstation can no longer visualize live returns or send manual commands.',
      },
      {
        prompt: 'During a bench diagnostic, an engineer disconnects the operator workstation from a self-contained marine radar processor. What happens to internal radar processing?',
        answer: 'Waveform synthesis, transmission, reception, digitization, detection and internal track updates continue unless a workstation heartbeat controls the processor.',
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
    summary: 'Follow how energy spreads on the way out and on the way back. Use that picture to explain why a large increase in transmit power gives a much smaller increase in range.',
    lab: 'range',
    intuition: 'Shine a torch at a road sign. The light spreads on the way there, and the light from the sign spreads again on the way back. A sign twice as far away therefore looks much more than twice as faint.',
    figureAfter: 'Two-way spreading and the R⁻⁴ law',
    conceptFigures: {
      'Thermal noise and signal-to-noise ratio': 'noise-floor',
      'Fourth-root maximum range scaling': 'fourth-root-range',
      'Fixed gain versus fixed physical aperture': 'gain-or-area',
    },
    labPrompt: 'At 20 km the small buoy is just detected with 10 kW. Move Range to 40 km and note how far the echo falls. Then raise Transmit power to 160 kW and see how far the farthest range moves.',
    concepts: [
      {
        title: 'Two-way spreading and the R⁻⁴ law',
        text: 'The outgoing wave spreads over a larger area as it travels. The reflector sends a little of the power back, and that returning wave spreads again. Antenna gain describes how strongly the antenna favours a direction. Radar cross section, or RCS, describes how strong an echo the reflector sends back. It is written \\(\\sigma\\) and given as an area.' +
          '\n\nFollow the power in steps. A transmitter of power \\(P_{t}\\) and an antenna of gain \\(G_{t}\\) give each square metre at distance \\(R\\) the power \\(S_{i} = \\frac{P_{t} G_{t}}{4 \\pi R ^{2}}\\).' +
          '\n\nThe reflector scatters this power, and at the radar each square metre receives \\(\\frac{S_{i} \\sigma}{4 \\pi R ^{2}}\\). The antenna collects it over an effective area \\(A_{e} = \\frac{G_{r} \\lambda ^{2}}{4 \\pi}\\), where \\(G_r\\) is its gain on receive.' +
          '\n\nPut together, the received power is \\[P_{r} = \\frac{P_{t} G_{t} G_{r} \\lambda ^{2} \\sigma}{(4 \\pi) ^{3} R ^{4} L}\\] The number \\(L\\), which is at least 1, stands for all the losses. The gains here are plain ratios and not decibels. Transmit is often shortened to TX and receive to RX.' +
          '\n\nRange appears to the fourth power. Twice the distance makes each spreading step four times weaker, so the echo falls to 1/16, about −12 dB. This holds for one small reflector. Rain fills the whole beam and follows a different rule.',
      },
      {
        title: 'Thermal noise and signal-to-noise ratio',
        text: 'Every receiver has noise, a small random signal caused partly by the warmth of its own parts. An echo is useful only if it stands out from this noise.' +
          '\n\nThe noise power is \\(P_{n} = k T_{\\mathrm{sys}} B\\). Here \\(k \\approx 1.38 \\times 10 ^{-23} \\,\\mathrm{J/K}\\) is the Boltzmann constant, \\(T_{\\mathrm{sys}}\\) is the noise temperature of the system in kelvins and \\(B\\) is the bandwidth, the range of frequencies the receiver lets through. The same power can be written \\(k T _{0} B F\\), with \\(T _{0} = 290\\,\\mathrm{K}\\) and a noise factor \\(F\\) that says how much noise the receiver adds.' +
          '\n\nThe signal-to-noise ratio, or SNR, compares the two: \\(\\mathrm{SNR} = \\frac{P_{r}}{k T_{\\mathrm{sys}} B}\\). Twice the bandwidth lets in twice the noise.' +
          '\n\nCompare signal and noise at the same point in the receiver. A good filter keeps the echo and removes noise, so the SNR after the filter can be higher than before it.',
      },
      {
        title: 'Fourth-root maximum range scaling',
        text: 'Suppose a detection needs at least \\(\\mathrm{SNR}_{\\min}\\). This limit follows from how often you want to find the echo (the probability of detection, \\(P_D\\)) and how rarely noise may pass for one (the probability of a false alarm, \\(P_{\\mathrm{FA}}\\)). The greatest range for one pulse then follows from the same equation: \\[R_{\\mathrm{max}} = \\left(\\frac{P_t G_t G_r \\lambda^2 \\sigma}{(4\\pi)^3 L k T_{\\mathrm{sys}} B \\cdot \\mathrm{SNR}_{\\mathrm{min}}}\\right)^{1/4}\\]' +
          '\n\nThe power 1/4 matters most. Twice the transmit power multiplies the range by \\(2^{1/4} \\approx 1.19\\), a gain of 19 %. Twice the range needs 16 times the power, or 12 dB.' +
          '\n\nA better antenna site, lower losses or less clutter can therefore do more than a larger transmitter. The equation only covers sensitivity. Check separately that the reflector is in view.',
      },
      {
        title: 'Fixed gain versus fixed physical aperture',
        text: 'The factor \\(\\lambda ^{2}\\) seems to say that a longer wave always gives a stronger echo. That is true only if the gains stay the same, and then a longer wave needs a larger antenna.' +
          '\n\nNow keep the antenna the same size. Its gain is \\(G = \\frac{4 \\pi A_{e}}{\\lambda ^{2}}\\), so a shorter wave gives more gain. The product \\(G_{t} G_{r} \\lambda ^{2}\\) then goes as \\(\\frac{A_{e} ^{2}}{\\lambda ^{2}}\\), and the shorter wave wins. Losses in rain and clutter limit this advantage.' +
          '\n\nBefore comparing two frequencies, write down what you keep the same: the gain or the size of the antenna.',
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
        answer: 'The maximum range depends on many conditions. They include the radar cross section σ of the object and how much it changes, the detection probability \\(P_{D}\\) and false-alarm probability \\(P_{\\mathrm{FA}}\\) that you accept (these set \\(\\mathrm{SNR}_{\\min}\\)), the time spent on the object, the noise bandwidth, the losses on the path and in rain, and the clutter. None of these is a fixed property of the radar.',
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
    summary: 'Relate motion towards or away from a radar to the change in echo frequency. See why changing how often it sends pulses trades certainty about distance for certainty about speed.',
    lab: 'doppler',
    intuition: 'A siren sounds higher as an ambulance comes toward you and lower as it drives away. When it passes straight across in front of you, its pitch is in between. Radar echoes change in the same way.',
    figureAfter: 'Line-of-sight radial velocity projection',
    conceptFigures: {
      'Modulation bandwidth versus pulse timing': 'two-clocks',
      'The coupled range–Doppler PRF dilemma': 'prf-trade',
    },
    labPrompt: 'The boat closes at 20 m/s and the radar reports it correctly. Turn Direction to 90° and watch the Doppler shift disappear. Return it to 0° and raise Speed to 40 m/s. The report folds. Then raise the pulse repetition frequency until it is right again.',
    concepts: [
      {
        title: 'Line-of-sight radial velocity projection',
        text: 'When a reflector comes 1 m closer, the wave travels 2 m less, out and back. The phase of each echo is then a little different from the one before. This steady change of phase is a shift in frequency, called the Doppler shift.' +
          '\n\nThe size of the shift is \\(\\lvert f_D \\rvert = \\frac{2\\lvert v_r \\rvert}{\\lambda}\\). Here \\(\\lambda = \\frac{c}{f_{c}}\\) is the wavelength and \\(v_r\\) is the radial velocity, the part of the motion along the line to the radar.' +
          '\n\nThis course counts motion toward the radar as positive, so a closing reflector gives a positive shift. In vector form \\(v_{r} = \\vec{v} \\cdot \\hat{r}\\), where \\(\\vec v\\) is the velocity and \\(\\hat r\\) is a pointer of length 1 from the reflector toward the radar. Other books point \\(\\hat r\\) the other way, so always check the sign rule.' +
          '\n\nA car crossing in front of the radar can be fast and still give no Doppler shift at the moment it passes. To find its road speed you need an angle or another measurement.',
      },
      {
        title: 'Modulation bandwidth versus pulse timing',
        text: 'A pulsed radar takes samples on two time scales. Samples taken quickly after each pulse tell you about distance. The same range, sampled once per pulse, tells you about motion. These are often called fast time and slow time.' +
          '\n\nHow finely the radar separates distances depends on the bandwidth \\(B\\) of the pulse, the range of frequencies it contains: \\(\\Delta R \\approx \\frac{c}{2 B}\\). A matched filter, which slides a copy of the sent pulse along the echo to find where it fits, reaches this limit.' +
          '\n\nThe pulse repetition frequency, or PRF, sets how often the slow samples are taken. It also sets the unambiguous range \\(R_{u} = \\frac{c}{2 \\cdot \\mathrm{PRF}}\\). Do not confuse this with \\(\\Delta R\\). One is the farthest range without confusion and the other is the smallest separation.',
      },
      {
        title: 'The coupled range–Doppler PRF dilemma',
        text: 'The radar sees the phase once per pulse. It can only follow a change of less than half a turn between pulses, so Doppler shifts must lie within \\([-\\mathrm{PRF}/2,\\,\\mathrm{PRF}/2)\\).' +
          '\n\nIn speed, the limit is \\(v_N = \\frac{\\lambda \\cdot \\mathrm{PRF}}{4}\\). A faster reflector is reported at a wrong speed inside the limits. This is velocity folding, the same effect as aliasing.' +
          '\n\nA higher PRF raises the speed limit but shortens the unambiguous range. The product stays the same: \\(R_{u} \\cdot v_{\\mathrm{max}} = \\frac{c \\lambda}{8}\\), where \\(v_{\\mathrm{max}}\\) is the same limit as \\(v_N\\).' +
          '\n\nWeather radars often use two PRFs in turn. Each one folds differently, and only the true speed fits both. This works only if the scene changes little between the two measurements.',
      },
    ],
    questions: [
      {
        prompt: 'An S-band meteorological radar transmits at \\(3.0\\,\\mathrm{GHz}\\). What is the carrier wavelength?',
        answer: '\\(\\lambda=c/f_c\\approx(3.00\\times10^8)/(3.0\\times10^9)=0.10\\,\\mathrm{m}\\), or 10 cm.',
      },
      {
        prompt: 'An S-band weather radar transmits at 3.0 GHz and measures −700 Hz Doppler shift in a thunderstorm outflow, with recession negative. What radial wind component does it measure?',
        answer: 'The wavelength is 0.10 m. Then \\(v_r=f_D\\lambda/2=(-700\\,\\mathrm{Hz})(0.10\\,\\mathrm{m})/2=-35.0\\,\\mathrm{m/s}\\), or 35.0 m/s away along the beam. The cross-beam component is unobserved.',
      },
      {
        prompt: 'An X-band radar for coastal traffic \\((10\\,\\mathrm{GHz} , \\lambda = 3\\,\\mathrm{cm})\\) is said to give the right range up to 150 km and the right speed up to ±45 m/s, with one fixed pulse repetition frequency (PRF). Is this physically possible?',
        answer: 'No. A right range up to \\(R_{u} \\ge 150\\,\\mathrm{km}\\) needs \\(\\mathrm{PRF} \\le \\frac{c}{2 R_{u}} = \\frac{3.00 \\times 10 ^{8}}{300{,}000} = 1{,}000\\,\\mathrm{Hz}\\). To tell +45 m/s from −45 m/s, the radar needs \\(\\mathrm{PRF} > \\frac{4 \\times 45}{0.03} = 6{,}000\\,\\mathrm{Hz}\\). At exactly 6,000 Hz the two speeds give the same samples. One fixed PRF cannot be below 1,000 Hz and above 6,000 Hz. The radar could change between several PRFs, or use a longer wavelength.',
      },
      {
        prompt: 'A C-band radar operates at 5 cm wavelength with a uniform pulse repetition frequency of 2,400 Hz. What is the unambiguous range?',
        answer: '\\(R_u=c/(2\\,\\mathrm{PRF})=(3.00\\times10^8)/(2\\times2{,}400)=62.5\\,\\mathrm{km}\\).',
      },
      {
        prompt: 'A C-band radar operates at 5 cm wavelength with a uniform pulse repetition frequency of 2,400 Hz. What is the signed Nyquist velocity interval?',
        answer: 'The limiting magnitude is \\(\\lambda\\,\\mathrm{PRF}/4=(0.05)(2{,}400)/4=30.0\\,\\mathrm{m/s}\\), giving \\([-30.0,30.0)\\,\\mathrm{m/s}\\) when the FFT places the Nyquist bin at the negative endpoint.',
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
    summary: 'See how the direction of a wave’s electric field affects what an antenna receives. Decide when it is far enough away to use the usual beam pattern.',
    lab: 'waves-polarization-farfield',
    intuition: 'Hold a comb by its end and slide it into a slot. It fits when it is lined up with the slot and jams when it is turned. A straight antenna also accepts a wave best when the two are lined up.',
    figureAfter: 'Polarization alignment and depolarization',
    conceptFigures: {
      'Plane waves, wavelength, and power density': 'power-spreads',
      'Fraunhofer far-field distance': 'far-field-crests',
    },
    labPrompt: 'The rod starts at 60° and receives a quarter of the power. Turn it to 45°, then 0° and 90°. Compare the length of the arrow along the rod with the point on the chart.',
    concepts: [
      {
        title: 'Plane waves, wavelength, and power density',
        text: 'Far from an antenna, the electric field E and the magnetic field H are at right angles to each other and to the direction of travel. The crests are almost flat there, so the wave is called a plane wave.' +
          '\n\nPower density is the power that crosses each square metre. Its average is \\(S_{\\mathrm{avg}} = \\frac{\\lvert E_{\\mathrm{rms}}\\rvert^2}{\\eta}\\), where \\(E_{\\mathrm{rms}}\\) is the effective field strength and \\(\\eta \\approx 377\\,\\mathrm{\\Omega }\\) is a constant for free space. The square matters: half the field carries a quarter of the power.' +
          '\n\nImagine a source that sends power equally in all directions. At a distance \\(R\\) the power covers a sphere of area \\(4\\pi R^2\\). At twice the distance, each square metre receives a quarter of the power. The field itself falls as \\(\\frac{1}{R}\\) and the power density as \\(\\frac{1}{R^{2}}\\).' +
          '\n\nA real antenna sends more power in some directions than in others. Its gain compares the power in one direction with that equal spread. Use the gain in the direction you are looking, because the peak gain applies only in the middle of the beam.' +
          '\n\nIn a vacuum \\(\\lambda = \\frac{c}{f}\\). Inside other materials, and inside metal waveguides, the crests move at a different speed \\(v_{p}\\), so the wavelength changes.',
      },
      {
        title: 'Polarization alignment and depolarization',
        text: 'Polarization describes how the electric field moves as the wave passes. In linear polarization it stays on one line, such as horizontal (H) or vertical (V). In circular or elliptical polarization its direction turns.' +
          '\n\nTake two ideal antennas with linear polarization and rotate one by an angle \\(\\theta\\). Only the part of the field that lies along the antenna is received. The received power is multiplied by \\(\\cos^2\\theta\\). At 45° this is one half, and at 90° it is zero.' +
          '\n\nRough ground, tilted raindrops, hail and complex shapes can change the polarization of an echo. Some weather radars use H and V on purpose and compare the two echoes to tell rain from hail or snow.' +
          '\n\nA signal in the opposite polarization can have two causes. The reflector may have changed the polarization, or the antenna may leak a little between its two channels.',
      },
      {
        title: 'Fraunhofer far-field distance',
        text: 'Close to an antenna, the crests of the wave are strongly curved. The centre of the antenna and its edge then receive the wave at clearly different points in the cycle, and the beam does not have its usual shape. Far away, the crests are nearly flat.' +
          '\n\nA common limit for the far field, also called the Fraunhofer region, is \\(R_{F} \\approx \\frac{2 D^{2}}{\\lambda}\\), where \\(D\\) is the width of the antenna. Ordinary antenna gain and \\(\\frac{1}{R^{2}}\\) spreading apply beyond it. Closer in is the near field.' +
          '\n\nA 1 m antenna at a wavelength of 3 cm has a limit of about 67 m. A test room with a reflector 5 m away will not show the usual beam directly. The antenna needs a longer test site, or a scan close to it followed by a calculation of the far beam.' +
          '\n\nFar-field formulas for one-way travel between two antennas also differ from the radar case. A radar wave is scattered and spreads a second time on its way back.',
      },
    ],
    questions: [
      {
        prompt: 'A C-band weather radar at 6.0 GHz uses a 2.0 m parabolic dish. What is the free-space wavelength?',
        answer: '\\(\\lambda=c/f\\approx(3.00\\times10^8)/(6.0\\times10^9)=0.05\\,\\mathrm{m}\\), or 5 cm.',
      },
      {
        prompt: 'A C-band weather radar at 6.0 GHz uses a 2.0 m parabolic dish. How far away does the Fraunhofer region begin?',
        answer: 'With \\(D=2.0\\,\\mathrm{m}\\) and \\(\\lambda=0.05\\,\\mathrm{m}\\), \\(R_F\\approx2D^2/\\lambda=160\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'A C-band weather radar at 6.0 GHz uses a 2.0 m parabolic dish. Can you apply far-field beam-pattern formulas directly to a roof-to-roof calibration test at 50 m?',
        answer: 'No. The far-field distance is about 160 m for this dish and wavelength. A reflector at 50 m is in the radiating near field, where the test needs a correction for wavefront phase.',
      },
      {
        prompt: 'An ideal linearly polarized test horn is rotated 60° relative to a linearly polarized receive feed. What share of the power is received?',
        answer: 'The received share is \\(\\cos^2 60^\\circ = (0.5)^2 = 0.25\\), so one quarter of the power is received. The other three quarters are lost because the two directions do not match.',
      },
      {
        prompt: 'A point reflector moves to three times the original free-space distance from a monostatic radar, with other conditions held fixed. By what factor does the one-way electric field magnitude at the reflector change?',
        answer: 'Field magnitude scales as \\(1/R\\), so it falls to \\(1/3\\) of the original magnitude.',
      },
      {
        prompt: 'A point reflector moves to three times the original free-space distance from a monostatic radar, with other conditions held fixed. By what factor does the one-way power density at the reflector change?',
        answer: 'Power density scales as \\(1/R^2\\), so it falls to \\(1/9\\) of the original value.',
      },
      {
        prompt: 'A point reflector moves to three times the original free-space distance from a monostatic radar, with other conditions held fixed. By what factor does the received echo power change?',
        answer: 'Point-target echo power scales as \\(1/R^4\\) because the wave travels out and back. It falls to \\(1/81\\) of the original power.',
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
    summary: 'Explain why an echo can weaken when waves take several paths, terrain blocks the view, or the atmosphere bends or absorbs radio waves.',
    lab: 'multipath-terrain-weather',
    intuition: 'In a bathroom your voice sounds loud in one spot and dull in another. The sound reaches you directly and from the walls, and the parts help or hinder each other. Radio waves do the same over water.',
    figureAfter: 'Coherent multipath reinforcement and cancellation',
    conceptFigures: {
      'Reflection, edge diffraction, and terrain masking': 'terrain-mask',
      'Refractivity bending and two-way weather effects': 'bend-and-rain',
    },
    labPrompt: 'The extra path starts at 5 cm, half of the 10 cm wavelength, and the two waves oppose each other. Move Extra path length to 10 cm. Then return to 5 cm and set the reflected field to 1.',
    concepts: [
      {
        title: 'Coherent multipath reinforcement and cancellation',
        text: 'A wave can reach a target directly and also by bouncing off smooth water or ground. The two waves meet with different phases. Phase says how far a wave is through its cycle, as an angle. A full cycle is 360°, or \\(2\\pi\\) in radians, and one wavelength of extra path adds one full cycle.' +
          '\n\nThe fields add first, and only then is the power found by squaring. If the waves are in step they reinforce each other. If they are half a cycle apart they oppose each other. With a wavelength of 10 cm, 5 cm of extra path is enough to change from one to the other.' +
          '\n\nIn symbols, \\(E_{\\mathrm{total}} = \\sum a_{k} e^{j \\phi_{k}}\\) and \\(P \\propto | E_{\\mathrm{total}} |^{2}\\). Read each term as an arrow of length \\(a_k\\) turned through the angle \\(\\phi_k\\). The symbol \\(e^{j\\phi_k}\\) is a short way to write that turn. The sum places the arrows tip to tail.' +
          '\n\nTwo equal paths give \\(| A + A e^{j \\phi} |^{2} = A^{2} (2 + 2 \\cos \\phi)\\). The power can be four times that of one path, or zero at \\(\\phi = \\pi\\), where the arrows point in opposite directions. This deep loss is called a fade.' +
          '\n\nIf the phase changes quickly and at random, the ups and downs average out and the powers simply add to \\(2A^{2}\\). Adding powers in other cases would hide the fades.',
      },
      {
        title: 'Reflection, edge diffraction, and terrain masking',
        text: 'Smooth surfaces that are large compared with the wavelength \\(\\lambda\\) act like mirrors. Rough surfaces scatter the wave in many directions. At a sharp ridge, a weak part of the wave bends into the shadow behind it. This bending is called diffraction.' +
          '\n\nIf a hill blocks the whole path, almost nothing reaches the reflector. This is terrain masking. Adding more echoes together in the processor does not help, because there is no useful echo to add.' +
          '\n\nTo check a site, draw the terrain and the line of sight with heights measured from the same zero level. An obstacle just below the line can still weaken the signal, as the next lesson shows. A simple map of what is visible is a good first check. An estimate of the loss needs more detail.',
      },
      {
        title: 'Refractivity bending and two-way weather effects',
        text: 'The temperature, pressure and humidity of the air change with height. This changes the speed of a radio wave slightly and bends its path. In ordinary air the path curves gently down toward the Earth. Engineers often allow for this by drawing straight rays over an Earth with \\(\\frac{4}{3}\\) of its real radius.' +
          '\n\nUnusual air can bend the path less, or even upward (subrefraction), or bend it down more strongly (superrefraction). Over a warm sea, a wave can be trapped near the surface in a layer called a duct.' +
          '\n\nRain has two separate effects. It weakens the wave on both legs, and it sends back an echo of its own that can hide other echoes. Unwanted echoes like this are called clutter.' +
          '\n\nThe loss through rain is given in decibels (dB). A decibel is a way to state a ratio, explained in the next unit. A loss of 3 dB halves the power, and 6 dB leaves a quarter. For even rain, \\(L_{\\mathrm{2way}} = 2\\alpha R\\), where \\(\\alpha\\) is the one-way loss in dB per kilometre and \\(R\\) is the length of the path one way.' +
          '\n\nKeep bending and loss apart. Bending changes which height the beam samples. Loss changes how strong the echo is. The range of an echo can be right even if its strength is misjudged.',
      },
      {
        title: 'Choose a model that can answer your question',
        text: 'Begin with the simplest model and add detail when the question needs it. A first estimate can treat space as empty. A second adds the terrain and ordinary bending of the air. A third adds reflections, diffraction and clutter. A fourth adds the weather of each season and is checked against measurements at the site.' +
          '\n\nAn open line of sight needs little more than the first estimate. A claim about coverage along a coast also needs the horizon and the terrain. If likely weather would change your conclusion, show that next to the main result.' +
          '\n\nCount each loss once. If rain or air is already inside a general loss figure, do not add it again.',
      },
    ],
    questions: [
      {
        prompt: 'A harbour radar receives a coherent direct field of amplitude 1.0 and a water-reflected field of amplitude 0.5 from the same channel marker. What is the minimum power relative to the direct path alone?',
        answer: 'At a phase difference of 180°, the amplitudes subtract. The normalized power is \\(|1.0-0.5|^2=0.25\\), or −6.02 dB.',
      },
      {
        prompt: 'A harbour radar receives a coherent direct field of amplitude 1.0 and a water-reflected field of amplitude 0.5 from the same channel marker. What is the maximum power relative to the direct path alone?',
        answer: 'When the two paths are in phase, the amplitudes add. The normalized power is \\(|1.0+0.5|^2=2.25\\), or +3.52 dB. A path-length shift of half a wavelength can switch between constructive and destructive interference.',
      },
      {
        prompt: 'An X-band marine radar observes a cargo ship through 20 km of uniform rain with one-way specific attenuation of 0.15 dB/km. What is the two-way attenuation?',
        answer: 'The one-way loss is 3.0 dB. The echo travels through the same rain on its return, so the two-way loss is 6.0 dB, reducing ship echo power by about a factor of four.',
      },
      {
        prompt: 'An X-band marine radar observes a cargo ship through 20 km of uniform rain with one-way specific attenuation of 0.15 dB/km. How can the rain reduce detection even apart from attenuation?',
        answer: 'Raindrops produce distributed backscatter. That clutter can raise the local background threshold and hide the ship\'s return.',
      },
      {
        prompt: 'Why is a radar equation for empty space not enough to predict how well a coastal radar sees ships near the horizon on a warm summer afternoon?',
        answer: 'Near the horizon, the direct wave and the wave reflected by the sea add or cancel, so the echo is strong at some distances and weak at others. The waves of the sea give echoes of their own. Layers of warm and humid air bend the path and can guide the wave along the surface. The radar horizon and the weak spots then differ greatly from a simple \\(\\frac{1}{R ^{4}}\\) curve.',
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
    summary: 'Follow an echo from an electrical signal to samples. See how comparing the echo with a swept pulse can separate nearby returns while retaining the energy of a longer pulse.',
    lab: 'chirp',
    intuition: 'A long, slow drum roll carries more energy than a single tap, but it is hard to say when it happened. If the roll has a pattern you know by heart, you can place it exactly.',
    figureAfter: 'Chirp compression and sidelobe masking',
    conceptFigures: {
      'Quadrature digitization, range bins, and clipping': 'round-and-clip',
      'Matched filtering maximizes output SNR': 'matched-filter-peak',
    },
    labPrompt: 'The second boat is lost among the side lobes of the first. Switch on Taper the filter to find it. Then raise Pulse length to 20 μs. The echoes get longer, but the peaks keep their width. Last, lower Bandwidth to 5 MHz and see the peaks merge.',
    concepts: [
      {
        title: 'Quadrature digitization, range bins, and clipping',
        text: 'A digital receiver first moves the echo to a low frequency and splits it into the two readings I and Q. It then stores numbers at a steady rate \\(f_{s}\\). Two neighbouring numbers are \\(\\Delta R_{s} = \\frac{c}{2 f_{s}}\\) apart in range. Each such step is a range bin.' +
          '\n\nEvery number is rounded, which adds a small error. If the signal is larger than the largest number, it is clipped, and what was cut off is lost. A faster rate or a later filter cannot bring it back.' +
          '\n\nThe number of bits on the data sheet promises more than the converter delivers. The effective number of bits (ENOB) also counts noise, distortion and an unsteady clock.',
      },
      {
        title: 'Matched filtering maximizes output SNR',
        text: 'The receiver knows the signal it sent, \\(s(t)\\). It slides a copy along the record and adds up how well the two agree. At the right delay all parts of the echo add. Noise has no fixed relation to the copy and mostly cancels.' +
          '\n\nAs a filter this is written \\(h(t) = s^*(T-t)\\), where \\(T\\) is the length of the signal and the star marks the complex conjugate. It is called the matched filter. For steady noise with equal power at all frequencies, no other linear filter gives a better signal-to-noise ratio (SNR).' +
          '\n\nThe result depends on the energy of the pulse, \\(E = \\int \\lvert s(t) \\rvert^2\\,dt\\), compared with the noise density \\(N _{0}\\). A long, weak pulse can therefore do as well as a short, strong one. If the echo differs from the copy, for example through a large Doppler shift, the gain is smaller.',
      },
      {
        title: 'Chirp compression and sidelobe masking',
        text: 'A plain pulse must be short to separate two objects, and a short pulse carries little energy. A sweep, or chirp, avoids this. It is also called linear FM, for frequency modulation, because its frequency changes at a steady rate. Its length \\(T\\) sets the energy. Its bandwidth \\(B\\), the range of frequencies, sets the resolution \\(\\Delta R \\approx \\frac{c}{2 B}\\). The matched filter turns the long echo into a short peak. This is pulse compression. The phase of the peak still changes from pulse to pulse, so a fast Fourier transform (FFT) across many pulses can measure speed afterwards.' +
          '\n\nThe product \\(BT\\) says how much shorter the peak is than the pulse.' +
          '\n\nBeside the peak lie smaller ones, the side lobes. For a long sweep the first is about 13 dB below the peak. A weak echo next to a strong one can vanish under it. A taper, also called a window, lowers the side lobes. In return the peak becomes wider and a little signal is lost.',
      },
    ],
    questions: [
      {
        prompt: 'An airborne Earth-observation radar transmits an 80 µs linear FM chirp spanning 25 MHz and samples complex baseband at 30 MHz. How long is the pulse along its propagation path?',
        answer: 'The leading edge travels for the full pulse duration before the trailing edge leaves. The length is \\(c\\tau_p\\approx24.0\\,\\mathrm{km}\\).',
      },
      {
        prompt: 'An airborne Earth-observation radar transmits an 80 µs linear FM chirp spanning 25 MHz and samples complex baseband at 30 MHz. How wide does the uncompressed pulse appear along the monostatic range axis?',
        answer: 'The range axis halves the propagation distance for a round trip, so the extent is \\(c\\tau_p/2\\approx12.0\\,\\mathrm{km}\\).',
      },
      {
        prompt: 'An airborne Earth-observation radar transmits an 80 µs linear FM chirp spanning 25 MHz and samples complex baseband at 30 MHz. What is the time–bandwidth product?',
        answer: '\\(BT=(25\\times10^6\\,\\mathrm{Hz})(80\\times10^{-6}\\,\\mathrm{s})=2{,}000\\).',
      },
      {
        prompt: 'An airborne Earth-observation radar transmits an 80 µs linear FM chirp spanning 25 MHz and samples complex baseband at 30 MHz. What is the nominal compressed range resolution?',
        answer: 'After matched filtering, \\(\\Delta R\\approx c/(2B)=(3.00\\times10^8)/(50\\times10^6)=6.0\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'An airborne Earth-observation radar transmits an 80 µs linear FM chirp spanning 25 MHz and samples complex baseband at 30 MHz. What is the range spacing between ADC samples?',
        answer: 'Each \\(1/f_s\\) of round-trip delay corresponds to \\(c/(2f_s)=5.0\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'A small wooden boat sits 25 m in range from a steel bridge pier. The chirp has 5 m nominal range resolution. Why might a standard matched filter miss the boat?',
        answer: 'The pier can be 30–50 dB stronger. Unwindowed pulse compression has a first sidelobe about 13.3 dB below peak for large time–bandwidth product. Sidelobes can dominate a much weaker echo in nearby bins. The level at 25 m depends on the exact response.',
      },
      {
        prompt: 'A small wooden boat sits 25 m in range from a steel bridge pier. The chirp has 5 m nominal range resolution. What filter change would help reveal the weak echo?',
        answer: 'Apply a sidelobe-control window to the compression filter. This lowers range sidelobes with a wider mainlobe and about 1–2 dB SNR loss for the stated example.',
      },
      {
        prompt: 'Why must a digitized radar pulse carry precise trigger timing?',
        answer: 'Trigger-to-ADC timing establishes the zero-delay reference for computing range \\(R=c\\tau/2\\).',
      },
      {
        prompt: 'Why must a sequence of digitized radar pulses have a coherent oscillator phase reference?',
        answer: 'Motion shows up as a small change of phase from pulse to pulse. If the oscillator\'s own phase wandered, the radar could not tell that change from motion. Later lessons use this phase to measure speed and to remove echoes that stand still.',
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
    summary: 'Read a sheet of echoes by delay across each row and by changes from pulse to pulse down a column. See what this shows about distance, motion and background.',
    lab: 'range-doppler',
    intuition: 'Photograph a busy square again and again from the same place. What stays the same is a building and what changes is a person. A radar compares its pulses in this way and can also tell how fast each thing moves.',
    figureAfter: 'Two-dimensional fast-time / slow-time processing',
    conceptFigures: {
      'Coherent versus noncoherent integration': 'add-in-step',
      'MTI clutter cancellation and blind speeds': 'blind-speeds',
      'Window sidelobes, ENBW, and FFT scaling contracts': 'taper-doppler',
    },
    labPrompt: 'Lower Speed of the boat from +18 to +5 m/s and watch it sink into the skirt of the ground echo. Switch on Taper the record. Then switch it off, switch on Subtract the previous pulse and set the speed to +55 m/s.',
    concepts: [
      {
        title: 'Two-dimensional fast-time / slow-time processing',
        text: 'The radar stores \\(N\\) pulses, one per row. First it compresses each row, which gives range. Then it looks down each column. The phase in a column turns at a rate that depends on the speed. A fast Fourier transform (FFT) sorts each column by this rate. The result is a map of range against speed.' +
          '\n\nThe time covered by the pulses is the coherent processing interval (CPI), \\(T_{\\mathrm{CPI}} = \\frac{N}{\\mathrm{PRF}}\\). Here PRF is the number of pulses per second. The steps in Doppler frequency are \\(\\Delta f_{D} = \\frac{\\mathrm{PRF}}{N}\\) wide. In speed that is \\(\\Delta v \\approx \\frac{\\lambda \\cdot \\mathrm{PRF}}{2 N} = \\frac{\\lambda}{2 T_{\\mathrm{CPI}}}\\), where \\(\\lambda\\) is the wavelength.' +
          '\n\nA longer record therefore separates closer speeds.',
      },
      {
        title: 'Coherent versus noncoherent integration',
        text: 'Coherent integration adds the echoes together with their phase. If the phases are brought into line, the amplitude grows \\(N\\) times and the noise power also grows \\(N\\) times. The signal-to-noise ratio improves by up to \\(N\\), or \\(10 \\log _{10} N\\) in dB.' +
          '\n\nThis needs a predictable phase. It works less well if the object speeds up, turns or moves into the next range cell during the record.' +
          '\n\nNoncoherent integration adds only the strength of each echo. It gains less, but it works when the phase is unknown. The direction of motion is then lost.',
      },
      {
        title: 'MTI clutter cancellation and blind speeds',
        text: 'Unwanted echoes, for example from ground and buildings, are called clutter. For a radar that stands still, most of them do not change from pulse to pulse.' +
          '\n\nA moving-target indicator (MTI) subtracts each pulse from the next: \\(y [p] = x [p] - x [p - 1]\\), where \\(p\\) counts the pulses. Whatever stays the same disappears. An echo with Doppler shift \\(f_D\\) is multiplied by \\(| H (f_{D}) | = 2 | \\sin (\\frac{\\pi f_{D}}{\\mathrm{PRF}}) |\\).' +
          '\n\nThe phase of some moving objects makes exactly one or more full turns between pulses. They look still and vanish too. These blind speeds are \\(v_{r} = \\frac{m \\lambda \\cdot \\mathrm{PRF}}{2}\\) for \\(m = 1, 2, 3\\) and so on. Changing the PRF moves them.',
      },
      {
        title: 'Window sidelobes, ENBW, and FFT scaling contracts',
        text: 'A record has a sudden beginning and end. This spreads a strong echo over many speeds, as side lobes. The first one is about 13 dB below the peak. A window, or taper, fades the record in and out. A Hann window lowers the highest side lobe to about 31.5 dB below the peak.' +
          '\n\nThe price is a wider peak. The equivalent noise bandwidth (ENBW) says how much noise each step of the FFT collects. It is 1 step without a window and 1.5 steps with a Hann window.' +
          '\n\nPrograms also scale an FFT in different ways. Write down which scale is used. A threshold that was set for one scale is wrong for another.',
      },
    ],
    questions: [
      {
        prompt: 'A C-band airport weather testbed transmits 128 coherent pulses at 2,000 Hz PRF and 5 cm wavelength. How long is the coherent processing interval?',
        answer: '\\(T_{\\mathrm{CPI}}=128/(2{,}000\\,\\mathrm{Hz})=64.0\\,\\mathrm{ms}\\).',
      },
      {
        prompt: 'A C-band airport weather testbed transmits 128 coherent pulses at 2,000 Hz PRF and 5 cm wavelength. What is the Doppler frequency-bin spacing?',
        answer: '\\(\\Delta f_D=2{,}000\\,\\mathrm{Hz}/128=15.625\\,\\mathrm{Hz}\\).',
      },
      {
        prompt: 'A C-band airport weather testbed transmits 128 coherent pulses at 2,000 Hz PRF and 5 cm wavelength. What is the radial velocity-bin spacing?',
        answer: '\\(\\Delta v=\\lambda\\,\\mathrm{PRF}/(2N)=(0.05\\times2{,}000)/256\\approx0.391\\,\\mathrm{m/s}\\), within the unambiguous span of ±25 m/s.',
      },
      {
        prompt: 'A C-band airport weather testbed transmits 128 coherent pulses at 2,000 Hz PRF and 5 cm wavelength. What is the ideal coherent integration SNR gain in additive white Gaussian noise?',
        answer: 'The ideal gain relative to one pulse is \\(10\\log_{10}(128)\\approx21.07\\,\\mathrm{dB}\\).',
      },
      {
        prompt: 'At \\(\\lambda = 0.03\\,\\mathrm{m}\\) and \\(\\mathrm{PRF} = 1{,}000\\,\\mathrm{Hz}\\), a radar uses a two-pulse MTI canceller \\(y [p] = x [p] - x [p - 1]\\). At what nonzero radial speeds will a moving vehicle completely vanish into a filter notch?',
        answer: 'Blind speeds occur whenever inter-pulse phase shift is an integer multiple of \\(2 \\pi (f_{D} = m \\cdot \\mathrm{PRF})\\), giving \\(v_{\\mathrm{blind}} = \\frac{m \\lambda \\cdot \\mathrm{PRF}}{2} = \\frac{m \\times 0.03 \\times 1{,}000}{2} = \\pm 15\\,\\mathrm{m/s}\\), ±30 m/s, ±45 m/s, and so on (plus near-zero radial speeds). Staggered PRFs shift these notches apart.',
      },
      {
        prompt: 'An FFT can be scaled by 1, \\(\\frac{1}{\\sqrt{N}}\\) or \\(\\frac{1}{N}\\), and the window also changes the size of the result. Why must a team write down which scaling its software uses?',
        answer: 'Another scaling changes the power in every cell by a factor of N or \\(N ^{2}\\), although the echoes are the same. Fixed thresholds, reported values in dB or dBsm and comparisons with older results are then wrong, and no error message appears.',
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
    summary: 'Compare the power during a pulse with the average power. See how an amplifier can change a waveform and why the receiver needs protection while the radar transmits.',
    lab: 'transmitters-tr-isolation',
    intuition: 'A camera flash is blinding for an instant, yet its small battery lasts all day. A pulsed radar also has a huge peak and a modest average.',
    figureAfter: 'Duty cycle, average RF power, and thermal load',
    conceptFigures: {
      'Amplifier nonlinearity and spectral regrowth': 'amplifier-bends',
      'Duplexing, leakage, and near-range blind zones': 'blind-start',
    },
    labPrompt: 'Double Pulse length from 15 to 30 μs and watch the average power, the heat and the nearest range. Set it back to 15 μs. Then double Pulse repetition frequency to 2,000 Hz and see which of the three stays the same.',
    concepts: [
      {
        title: 'Duty cycle, average RF power, and thermal load',
        text: 'RF is short for radio frequency, so RF power is power carried by the radio signal. A pulsed radar sends for a short time \\(\\tau_p\\) and then waits. The pulse repetition frequency (PRF) counts the pulses per second.' +
          '\n\nThe share of time spent sending is the duty cycle, \\(d = \\mathrm{PRF} \\cdot \\tau_{p}\\). The average power is \\(P_{\\mathrm{avg}} = P_{\\mathrm{peak}} \\cdot d\\). A transmitter that gives 1 kW during its pulses at a duty cycle of 1% has an average of 10 W.' +
          '\n\nThe two numbers matter for different reasons. The peak sets the voltage that the parts must stand. The average, together with the efficiency, sets the size of the power supply and the cooling. Efficiency is the share of supply power that leaves as RF power. The supply is direct current (DC), so this is often called DC-to-RF efficiency. The rest becomes heat.',
      },
      {
        title: 'Amplifier nonlinearity and spectral regrowth',
        text: 'An amplifier should make every input larger by the same factor. Near its maximum it falls short. The point where the output is 1 dB below the ideal is the 1 dB compression point, \\(P_{\\mathrm{1dB}}\\).' +
          '\n\nThis bend, where the size of the output no longer follows the size of the input, is called AM/AM distortion. AM stands for amplitude modulation. Driven that hard, the amplifier also shifts the phase, which is called AM/PM distortion, with PM for phase modulation.' +
          '\n\nThe amplifier also creates new frequencies. Some are multiples of the wanted ones, called harmonics. Others, called intermodulation, lie next to the wanted band and can disturb other users. This spreading is called spectral regrowth.' +
          '\n\nDistortion also harms range measurement, because it can raise false peaks beside a strong echo. Running the amplifier a little below its maximum, called backoff, reduces the distortion but also the power.',
      },
      {
        title: 'Duplexing, leakage, and near-range blind zones',
        text: 'A pulsed radar often sends and listens through one antenna. A duplexer connects the transmitter or the receiver in turn. Some power still leaks to the receiver: \\(P_{\\mathrm{leak}} (\\,\\mathrm{dBm}) \\approx P_{\\mathrm{tx}} (\\,\\mathrm{dBm}) - I_{\\mathrm{iso}} (\\,\\mathrm{dB})\\). Here \\(P_{\\mathrm{tx}}\\) is the transmitted power and \\(I_{\\mathrm{iso}}\\) is the isolation. A limiter protects the first amplifier from what gets through.' +
          '\n\nThe receiver is switched off during the pulse and needs a further time \\(\\tau_{\\mathrm{rec}}\\) to recover. Echoes from closer than \\(R_{\\mathrm{min}} \\approx \\frac{c (\\tau_{p} + \\tau_{\\mathrm{rec}})}{2}\\) are lost. A total of 2 μs costs about 300 m.' +
          '\n\nSome radars send continuously, such as the frequency-modulated continuous-wave (FMCW) radars you will meet later. They cannot take turns, so they need good isolation all the time.',
      },
    ],
    questions: [
      {
        prompt: 'A solid-state weather radar delivers 4 kW peak RF pulses of duration 15 µs at 1,000 Hz with 40% DC-to-RF power-amplifier efficiency. What is the duty cycle?',
        answer: 'The fraction of time transmitting is \\(1{,}000\\,\\mathrm{Hz}\\times15\\,\\mathrm{\\mu s}=0.015\\), or 1.5%.',
      },
      {
        prompt: 'A solid-state weather radar delivers 4 kW peak RF pulses of duration 15 µs at 1,000 Hz with 40% DC-to-RF power-amplifier efficiency. What is the average RF output power?',
        answer: 'The 1.5% duty cycle gives \\(4{,}000\\,\\mathrm{W}\\times0.015=60\\,\\mathrm{W}\\).',
      },
      {
        prompt: 'A solid-state weather radar delivers 4 kW peak RF pulses of duration 15 µs at 1,000 Hz with 40% DC-to-RF power-amplifier efficiency. What average DC input power does the power amplifier require in this efficiency model?',
        answer: 'The average RF output is 60 W, so supplying it at 40% efficiency requires \\(60\\,\\mathrm{W}/0.40=150\\,\\mathrm{W}\\). The difference is 90 W of heat.',
      },
      {
        prompt: 'A 1 kW (+60 dBm) pulsed transmitter has 75 dB isolation to the low-noise amplifier. What peak power leaks into the low-noise amplifier?',
        answer: 'The peak leakage is \\(+60\\,\\mathrm{dBm}-75\\,\\mathrm{dB}=-15\\,\\mathrm{dBm}\\). Check both the damage and compression limits.',
      },
      {
        prompt: 'A monostatic radar transmits an 8 µs pulse and its receiver takes 2 µs to recover. What is the nearest range with clear listening?',
        answer: 'Full sensitivity resumes 10 µs after pulse start, so \\(R_{\\mathrm{min}}\\approx c(10\\,\\mathrm{\\mu s})/2=1.50\\,\\mathrm{km}\\).',
      },
      {
        prompt: 'Why can running the power amplifier 3 dB below its maximum make a weak echo beside a strong one easier to see, even though less energy is sent?',
        answer: 'Well below its maximum, the amplifier keeps the size and the phase of the pulse as they should be. There is less AM/AM and AM/PM distortion and less spectral regrowth. The false peaks beside a strong echo stay low, so they no longer cover weak echoes nearby.',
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
    summary: 'Work out how noise adds as an echo passes through a receiver. Explain why strong signals and tiny timing errors can matter as much as a faint echo.',
    lab: 'receiver-noise-calibration',
    intuition: 'In a noisy room you cup your ear before you turn up a recording, because later you can only make voice and noise louder together. A receiver, too, must protect the signal at the very start.',
    figureAfter: 'Thermal noise floor and linear Friis cascades',
    conceptFigures: {
      'A receiver has to handle faint and strong signals': 'faint-and-strong',
      'Shared clocks, timing bias, and phase calibration': 'clock-offset',
    },
    labPrompt: 'Raise Cable loss before the amplifier from 2 to 4 dB and watch every bar except the antenna grow. Set it back to 2 dB. Then lower Amplifier gain to 10 dB. The mixer adds more noise, but the receiver can take stronger echoes.',
    concepts: [
      {
        title: 'Thermal noise floor and linear Friis cascades',
        text: 'Any warm object gives off radio noise. At the standard temperature \\(T_0=290\\,\\mathrm{K}\\) this noise is −174 dBm for each hertz of bandwidth. It is written \\(kT_0\\), where \\(k\\) is the Boltzmann constant. A receiver adds noise of its own. The noise factor \\(F\\) says by what factor the total grows, and the noise figure NF is the same number in dB.' +
          '\n\nFor a bandwidth \\(B\\), the noise floor is \\(N_{\\mathrm{dBm}} \\approx - 174 + 10 \\log _{10} (B_{\\mathrm{Hz}}) + \\mathrm{NF}_{\\mathrm{dB}}\\). It is stated as if all the noise entered at the input.' +
          '\n\nA receiver is a chain of stages, each with a noise factor \\(F\\) and a gain \\(G\\). Friis’s formula combines them: \\(F_{\\mathrm{sys}} = F _{1} + \\frac{F _{2} - 1}{G _{1}} + \\frac{F _{3} - 1}{G _{1} G _{2}}\\). Use plain ratios here and convert to dB at the end.' +
          '\n\nThe formula has a clear message. The gain of the first amplifier makes the noise of later stages less important. It is therefore a low-noise amplifier (LNA). A cable in front of it weakens the echo first, and each dB lost there adds a full dB to the noise figure.',
      },
      {
        title: 'A receiver has to handle faint and strong signals',
        text: 'A receiver has a lower limit, set by noise, and an upper limit, set by overload. The distance between them is its dynamic range.' +
          '\n\nMore gain at the start helps the faintest echoes. It also brings strong echoes closer to the point where an amplifier compresses or the converter runs out of numbers, which is called clipping. No later processing can repair a clipped signal. Many radars therefore start each pulse with low gain and raise it as the echoes come from farther away. This is sensitivity time control (STC).' +
          '\n\nStrong signals can also mix with each other and create false ones. Test the receiver with the expected echo and with strong neighbours at the same time.',
      },
      {
        title: 'Shared clocks, timing bias, and phase calibration',
        text: 'The transmitter, the local oscillator and the converter should all follow one master clock. If every echo is recorded late by \\(\\Delta t\\), every range reads too long by \\(\\Delta R = \\frac{c \\cdot \\Delta t}{2}\\). An error of 10 ns gives 1.5 m, and 20 ns gives about 3 m.' +
          '\n\nThe same delay turns the phase of a wave of frequency \\(f_c\\) by \\(\\Delta \\phi = 2 \\pi f_{c} \\Delta t\\). Between the channels of an array this gives a wrong angle. If two oscillators drift apart, speed measurements suffer as well.' +
          '\n\nMeasure such errors with a known reference. Store each correction with the clock and the channel it belongs to, and with the place in the circuit where it was measured.',
      },
    ],
    questions: [
      {
        prompt: 'A 290 K receiver has 2.0 dB passive loss before an LNA with 20 dB gain and 2.5 dB noise figure. A mixer after the LNA has a 9.5 dB noise figure. What is the cascaded noise figure at the antenna port?',
        answer: 'The passive loss has noise factor 1.585 and gain 0.631. The LNA has factor 1.778 and gain 100. The mixer has factor 8.913. Friis\'s formula gives \\(F_{\\mathrm{sys}}=1.585+(1.778-1)/0.631+(8.913-1)/(0.631\\times100)\\approx2.943\\), or 4.69 dB.',
      },
      {
        prompt: 'A 290 K receiver has 4.69 dB cascaded noise figure and 8 MHz noise bandwidth. What is its input-referred noise floor?',
        answer: 'Thermal noise density is approximately −174 dBm/Hz. Add \\(10\\log_{10}(8\\times10^6)=69.03\\,\\mathrm{dB}\\) for bandwidth and 4.69 dB for the noise figure, giving approximately −100.28 dBm.',
      },
      {
        prompt: 'A monostatic radar bench loopback has an uncalibrated +40 ns trigger-to-ADC delay offset. What bias appears in the reported range?',
        answer: 'The same timing offset adds \\(c(40\\,\\mathrm{ns})/2\\approx6.0\\,\\mathrm{m}\\) to every reported range.',
      },
      {
        prompt: 'In a 10 GHz four-channel array, one cable gives 5 ps extra delay relative to its neighbors. What is the inter-channel phase offset magnitude?',
        answer: 'The extra delay equals \\(10^{10}\\,\\mathrm{Hz}\\times5\\times10^{-12}\\,\\mathrm{s}=0.05\\) cycles, or 18.0°. A precision array can squint or raise sidelobes unless corrected.',
      },
      {
        prompt: 'A marine radar detects weak offshore buoys very well, but it distorts or misses large vessels within 500 m. What is the likely cause in the receiver?',
        answer: 'The echoes from close range, or the moments after the change from sending to receiving, are too strong. They pass the 1 dB compression point at the receiver input or the largest number that the converter (ADC) can store. The receiver is limited by overload, not by noise. Sensitivity time control (STC), lower gain at the input for near echoes, or stages that accept stronger signals would help.',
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
    summary: 'See how the size of an antenna affects its beam. Understand why reducing its response to the sides can widen its main beam.',
    lab: 'array',
    intuition: 'A wide paddle pushes the water in one clear direction, while a stick makes ripples all round. A wide antenna also aims better than a small one.',
    figureAfter: 'Beamwidth scale versus angle-estimation precision',
    conceptFigures: {
      'Directivity, efficiency, and effective aperture': 'gain-and-area',
      'How echoes enter from beside the beam': 'ship-in-a-side-lobe',
    },
    labPrompt: 'Move Direction you test from 0° to 7° and watch the row of strokes curl up until the waves cancel. Then change Number of elements to 32. Last, choose Weaker at the ends and compare the side lobes and the beam width.',
    concepts: [
      {
        title: 'Directivity, efficiency, and effective aperture',
        text: 'Directivity, \\(D_{\\mathrm{dir}}\\), says how strongly an antenna concentrates its power, compared with an ideal source that sends equally in every direction. That ideal source is called isotropic.' +
          '\n\nReal antennas lose some power as heat and at the feed. Gain includes these losses: \\(G = \\eta D_{\\mathrm{dir}}\\), where the efficiency \\(\\eta\\) lies between 0 and 1. Gain is often quoted in dBi, which means decibels compared with the isotropic source. A lossy antenna can have a narrow beam and still deliver little power.' +
          '\n\nOn receive, the antenna acts like a net with a certain area. This effective area is \\(A_{e} = \\frac{G \\lambda ^{2}}{4 \\pi}\\). It applies to a wave that arrives from the stated direction with matching polarization.',
      },
      {
        title: 'Beamwidth scale versus angle-estimation precision',
        text: 'The width of a beam is usually measured between the two directions where the power has fallen to a half, which is −3 dB. For an antenna of width \\(D\\) it is about \\(\\theta_{\\mathrm{3dB}} \\approx \\frac{k \\lambda}{D}\\) radians. The factor \\(k\\) is near 1. It depends on the shape of the antenna and on how evenly it is fed.' +
          '\n\nAt a distance \\(R\\), the beam covers a width of about \\(R\\theta_{\\mathrm{3dB}}\\). Two reflectors at the same range must be about this far apart to appear as two.' +
          '\n\nOne strong reflector on its own can be placed much more precisely than the beam width. In the same way, you can find the middle of a blurred spot of light. Two overlapping echoes, or an antenna that points a little wrong, spoil this precision.',
      },
      {
        title: 'How echoes enter from beside the beam',
        text: 'Outside the main beam the response is weak but not zero. The small extra lobes are called side lobes, and a strong reflector there can still be received. The display then shows it at the bearing of the main beam, which is wrong.' +
          '\n\nSuppose a vessel beside the beam would give an echo 35 dB stronger than a buoy if both were in the beam. If the side lobe weakens it by only 25 dB, counting the way out (transmit, or TX) and the way back (receive, or RX), it still beats the buoy by 10 dB.' +
          '\n\nThe pattern of an array has two parts, \\(\\lvert \\mathrm{AF}(\\theta) \\cdot \\mathrm{EF}(\\theta) \\rvert^2\\). The array factor \\(\\mathrm{AF}\\) comes from adding the elements at the angle \\(\\theta\\). The element factor \\(\\mathrm{EF}\\) is the pattern of a single element. Covers, supports and nearby elements change it further.' +
          '\n\nSide lobes can be lowered by feeding the edges of the antenna less strongly than the middle. This is called tapering. The price is a wider main beam and a little less gain.',
      },
    ],
    questions: [
      {
        prompt: 'An X-band harbour radar antenna operates at 3.0 cm wavelength with realized gain 33 dBi (linear 1,995) and horizontal width 1.8 m. What is its effective aperture?',
        answer: '\\(A_e=G\\lambda^2/(4\\pi)=1{,}995(0.03)^2/(4\\pi)\\approx0.143\\,\\mathrm{m^2}\\).',
      },
      {
        prompt: 'An X-band harbour radar antenna operates at 3.0 cm wavelength with realized gain 33 dBi (linear 1,995) and horizontal width 1.8 m. What is the approximate beamwidth scale in degrees?',
        answer: '\\(\\lambda/D=0.03/1.8=0.01667\\,\\mathrm{rad}\\approx0.95^\\circ\\). A practical tapered pattern could have a −3 dB beamwidth around 1.0° to 1.2°.',
      },
      {
        prompt: 'An X-band harbour radar antenna operates at 3.0 cm wavelength with realized gain 33 dBi (linear 1,995) and horizontal width 1.8 m. What cross-range footprint does the nominal beamwidth scale give at 12 km?',
        answer: 'Using the small-angle approximation, \\(12{,}000\\,\\mathrm{m}\\times(0.03/1.8)\\approx200\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'At the same range, a small kayak in the middle of the beam returns −75 dBm. A container ship 18° to the side would return an echo 50 dB stronger than the kayak if it were in the middle of the beam. The radar sees it through a side lobe that is 22 dB weaker each way. One antenna sends and receives. Compare the two received powers.',
        answer: 'The side lobe weakens the ship\'s echo by 22 dB on the way out and by 22 dB on the way back, 44 dB in all. The ship still arrives at \\(- 75 + (50 - 44) = - 69\\,\\mathrm{dBm}\\). That is 6 dB above the kayak, and the display shows it in the direction of the kayak, which is wrong. Tapering the antenna to lower its side lobes would help. So would a second antenna that recognizes echoes from the side.',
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
    summary: 'See how a row of antennas can change its look direction without turning. Compare time spent on each direction with time to revisit a whole scan.',
    lab: 'array',
    labPrompt: 'The row is steered to 30° with elements half a wavelength apart. Raise Element spacing to 0.85 λ and find the extra main beam. Then set Direction you test to −43° and see why the waves line up there.',
    intuition: 'Drop ten pebbles in a row at the same moment and the ripples join into a wave that runs straight ahead. Drop them one after another along the row and the wave leaves at an angle.',
    figureAfter: 'Progressive phase gradient and grating lobes',
    conceptFigures: {
      'Analog, digital, and hybrid array architectures': 'where-it-adds',
      'Coverage solid angle, dwell, and revisit budgets': 'scan-budget',
    },
    labOptions: { steering: true },
    concepts: [
      {
        title: 'Progressive phase gradient and grating lobes',
        text: 'Take a row of antenna elements a distance \\(d\\) apart. A wave from an angle \\(\\theta _{0}\\) reaches each element a little later than its neighbour, because its path is longer by \\(d \\sin \\theta _{0}\\). Angles are measured from straight ahead, called broadside.' +
          '\n\nThe array cancels this difference by shifting the phase of each element by \\(\\Delta \\phi = - (\\frac{2 \\pi d}{\\lambda}) \\sin \\theta _{0}\\) compared with its neighbour. The waves from that direction then add in step. Changing the phase step turns the beam, and nothing moves.' +
          '\n\nIf the elements are far apart, a second direction can also bring the waves into step, one full turn later. This makes an extra beam as strong as the main one, a grating lobe. With elements half a wavelength apart, no full grating lobe can appear. A short row steered far to the side can still respond strongly at the opposite edge.' +
          '\n\nA beam steered to the side is wider, because the row looks shorter from there by the factor \\(\\cos \\theta _{0}\\). Its gain is lower too.',
      },
      {
        title: 'Analog, digital, and hybrid array architectures',
        text: 'An analogue array shifts the phase of each element in hardware and adds all the signals in its wiring. One receiver is enough. The array forms one beam at a time, and the separate signals are lost.' +
          '\n\nA digital array records every element, or small groups of elements, as numbers. A computer can then form many beams from the same recording. This needs more data, more power and very well matched clocks.' +
          '\n\nA hybrid array adds small groups in hardware and records each group. Whatever has been added before the recording cannot be separated afterwards.',
      },
      {
        title: 'Coverage solid angle, dwell, and revisit budgets',
        text: 'The radar looks in one direction at a time. The time it spends there is the dwell. For \\(M\\) directions the time until it returns to the first is \\(T_{\\mathrm{revisit}} = M (T_{\\mathrm{dwell}} + T_{\\mathrm{sw}}) + T_{\\mathrm{frame}}\\). Here \\(T_{\\mathrm{dwell}}\\) is the dwell, \\(T_{\\mathrm{sw}}\\) is the time to change direction and \\(T_{\\mathrm{frame}}\\) is any extra time per scan.' +
          '\n\nA longer dwell collects more echoes from each direction and helps to detect weak ones. It also makes the next visit later. A narrower beam needs more directions. Halving its width both ways gives four times as many.' +
          '\n\nCompare the dwell and the revisit time together. An airport radar cannot improve both without another change.',
      },
      {
        title: 'Monopulse estimation and scan-angle calibration',
        text: 'An array can form a sum beam (Σ) and a difference beam (Δ) from the same pulse. Their ratio gives the angle, and a change in echo strength between pulses does no harm.' +
          '\n\nTo calibrate it, place a known source and measure the ratio at small offsets to both sides. This gives the sign and the slope.' +
          '\n\nRepeat this with the beam steered to the side. The elements affect each other, and they change with temperature, so the slope and the zero point can move. An error that grows steadily along the row turns the beam. Random errors raise the side lobes.',
      },
    ],
    questions: [
      {
        prompt: 'A weather research linear array steers its mainbeam to +30° from broadside. What progressive phase-increment magnitude does it need with half-wavelength element spacing?',
        answer: '\\(|\\Delta\\phi|=2\\pi(0.5)\\sin(30^\\circ)=\\pi/2\\,\\mathrm{rad}\\), or 90° per element.',
      },
      {
        prompt: 'A weather research linear array steers its mainbeam to +30° from broadside. What additional lobe can appear with 0.85-wavelength element spacing?',
        answer: 'The first negative grating solution satisfies \\(\\sin\\theta=\\sin30^\\circ-1/0.85\\approx-0.676\\), so it gives a grating lobe at about −42.6°. Its array-factor peak equals the mainbeam peak. The element pattern can change their relative heights.',
      },
      {
        prompt: 'A terminal weather phased array covers a sector with 120 beam positions using 12 ms dwell and 3 ms settling time per beam. What is the baseline volume revisit time?',
        answer: 'The array uses \\(120\\times(12+3)\\,\\mathrm{ms}=1.80\\,\\mathrm{s}\\).',
      },
      {
        prompt: 'A terminal weather phased array covers a sector with 120 beam positions using 12 ms dwell and 3 ms settling time per beam. What revisit time results if both azimuth and elevation beamwidths are halved with the same per-beam timing?',
        answer: 'Halving both widths gives about four times as many positions, or 480 beams. Sequential coverage takes \\(480\\times15\\,\\mathrm{ms}=7.20\\,\\mathrm{s}\\).',
      },
      {
        prompt: 'A 16-element array is tested in a room whose walls absorb echoes. It is told to point at +10.0°, but the measured main beam peaks at +11.8°. The side lobes are normal. Which calibration error explains this?',
        answer: 'An error in phase or delay that grows steadily along the row. It turns the whole pattern and hardly changes its shape. Random errors from element to element would mainly raise the side lobes and fill in the directions where the response should be zero.',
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
    summary: 'Choose the score that triggers an alert, then compare missed echoes and false alerts. See why a whole scan may show false alerts even if each individual cell rarely does.',
    minutes: 19,
    outcome: 'Count hits and false alarms against separate labelled populations, then interpret a threshold trade-off.',
    prerequisites: ['frequency-diversity'],
    intuition: 'Suppose a weather team compares radar readings against a trustworthy local rain label. Some rain readings are weak and some dry readings are noisy. Changing the alert threshold changes how many of both groups get flagged.',
    relevance: 'Optional preparation: [conditional probability](#course/probability-statistics-data-analysis/conditional-probability) and [event counts and waiting times](#course/probability-statistics-data-analysis/rates-and-waiting).',
    lab: 'detection',
    knowledgeCheck: detectionReadiness,
    figureAfter: 'ROC operating points and scan-level false alarms',
    conceptFigures: {
      'Count alerts separately in each labelled group': 'count-by-group',
      'Binary hypotheses and exponential power thresholds': 'noise-tail',
      'Target RCS fluctuation and fade penalties': 'fading-scans',
    },
    labPrompt: 'Lower Threshold from 9 to 5. More echoes are found, but watch the number of false alarms. Set it back to 9 and switch on Echo fades from scan to scan. The mean strength is the same, yet more echoes are missed.',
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
        text: 'In every cell the detector chooses between two statements. $H_0$ says that there is only noise or clutter. $H_1$ says that there is an echo as well.' +
          '\n\nThe power of receiver noise in one reading follows an exponential distribution. If its mean is $\\mu_0$, the chance that a reading $T$ exceeds a threshold $\\gamma$ is $P(T>\\gamma \\mid H_0)=\\exp(-\\gamma/\\mu_0)$. This chance is the false-alarm probability, $P_{\\mathrm{FA}}$.' +
          '\n\nYou can turn the formula round. Choose the false-alarm probability you accept, and the threshold is $\\gamma=-\\mu_0\\ln(P_{\\mathrm{FA}})$. The formula holds for this kind of noise only.',
      },
      {
        title: 'ROC operating points and scan-level false alarms',
        text: 'The detection probability $P_D$ is the chance of an alert when there is an echo. A higher threshold lowers both $P_{\\mathrm{FA}}$ and $P_D$. The receiver operating characteristic (ROC) shows all these pairs as one curve. A better detector has a curve closer to the upper left corner.' +
          '\n\nA radar tests many cells in each scan. With $N_{\\mathrm{cells}}$ empty cells you expect $N_{\\mathrm{cells}}\\cdot P_{\\mathrm{FA}}$ false alarms. A rate of one in a million still gives about one false alarm in a million cells.' +
          '\n\nThe false-alarm probability is not the share of alerts that are wrong. That share also depends on how many real echoes there are.',
      },
      {
        title: 'Target RCS fluctuation and fade penalties',
        text: 'The echo of a ship or an aircraft is not steady. Its parts add in a different way each time the angle changes. On average it can be strong and still almost vanish in some scans.' +
          '\n\nThe Swerling models describe this. In Swerling I the strength stays the same during one scan and changes from scan to scan. In Swerling II it changes from pulse to pulse. Both use an exponential distribution of strength.' +
          '\n\nTo find 90% of the echoes, a fading object needs several decibels more average strength than a steady one. If the strength changes from pulse to pulse, averaging many pulses helps, because they do not all fade together.',
      },
    ],
    questions: [
      {
        prompt: 'Use the six weather observations from the lesson. Issue an alert only for scores strictly above 6. What is the detection rate?',
        answer: 'Only the rainy observation with score 9 triggers an alert. One of the three rainy observations alerts, so the detection rate is 1/3.',
      },
      {
        prompt: 'Use the six weather observations from the lesson. Issue an alert only for scores strictly above 6. What is the false-alarm rate?',
        answer: 'Only the dry observation with score 7 triggers an alert. One of the three dry observations alerts, so the false-alarm rate is 1/3.',
      },
      {
        prompt: 'The noise power in a cell has a mean of 3.0 units and an exponential distribution. You accept a false-alarm probability of \\(10^{-5}\\) for each cell. What power threshold do you need?',
        answer: 'Use the formula from the lesson: $\\gamma=-\\mu_0\\ln(P_{\\mathrm{FA}})=-3.0\\ln(10^{-5})\\approx34.54$ power units.',
      },
      {
        prompt: 'The noise power in a cell has a mean of 3.0 units and an exponential distribution. You accept a false-alarm probability of \\(10^{-5}\\) for each cell. How many false alarms do you expect in a scan of 500,000 independent cells that hold only noise?',
        answer: 'On average $500{,}000\\times10^{-5}=5$. This is the number before neighbouring alarms are joined or checked by a tracker.',
      },
      {
        prompt: 'A ship with many reflecting parts and a steady sphere have the same average echo, 13 dB above the noise in one reading. The false-alarm probability is \\(P_{\\mathrm{FA}} = 10 ^{-6}\\). Why is the ship found less often?',
        answer: 'The echo of the ship changes from scan to scan. In a good part of the scans its waves nearly cancel, and the echo falls far below the average and below the threshold. In a few scans it is much stronger than the average, but this cannot make up for the misses, because a strong echo is found only once. This holds when $P_{D}$ should be high, about 0.8–0.95.',
      },
      {
        prompt: 'Turbulent air changes the phase of the echo at random from pulse to pulse, over 32 pulses. Compare two detectors. One adds the waves with a fixed phase. The other adds the powers.',
        answer: 'If the waves are added, they partly cancel, and the ideal gain of $10 \\log _{10} (32) = 15.05\\,\\mathrm{dB}$ is lost. Powers $\\sum | z_{n} | ^{2}$ cannot cancel. Their sum still makes the noise more even as more pulses are added. But it gains less than adding waves that are in phase, and it no longer shows whether the object approaches or recedes.',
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
    summary: 'Set a threshold using nearby background readings and see when a change in background makes it unreliable. Use observed counts to report how much a test tells you about rare false alerts.',
    lab: 'cfar',
    intuition: 'In a quiet library a whisper stands out. In a busy street you would not notice it. A fair rule compares each sound with the noise around it, and this is what a CFAR detector does.',
    figureAfter: 'Cell-averaging CFAR and CFAR loss',
    conceptFigures: {
      'Clutter edges, masking, and GO/OS-CFAR variants': 'edge-threshold',
      'Finite-trial uncertainty and the rule of three': 'rule-of-three',
    },
    labOptions: { start: 'pair', test: 34 },
    labPrompt: 'Two boats lie close together. The weaker one, in cell 34, is missed because its strong neighbour raises the average. Change Background estimate to Ranked cell (OS) and compare. Then return to the mean and raise Design false-alarm rate to 10% to see many false alarms.',
    concepts: [
      {
        title: 'Cell-averaging CFAR and CFAR loss',
        text: 'The background changes from place to place, so a fixed threshold is too high in one region and too low in another. A constant false-alarm rate (CFAR) detector sets a threshold for each cell from its neighbours.' +
          '\n\nThe cell being tested is the cell under test. The cells next to it are guard cells and are skipped, because the echo itself may spill into them. The \\(N\\) training cells beyond them give an average \\(\\hat M\\). The threshold is \\(\\gamma = \\alpha \\hat{M}\\).' +
          '\n\nFor exponential noise, cell-averaging CFAR (CA-CFAR) uses \\(\\alpha = N (P_{\\mathrm{FA}} ^{\\frac{- 1}{N}} - 1)\\). This is more than the factor \\(- \\ln (P_{\\mathrm{FA}})\\) that a perfectly known background would need. An average of a few cells is uncertain, and the extra margin pays for that. It is called the CFAR loss.',
      },
      {
        title: 'Clutter edges, masking, and GO/OS-CFAR variants',
        text: 'The method assumes that the neighbours have the same background as the tested cell. This fails at the edge between sea and land. On the quiet side the threshold is too high, and weak boats are missed. On the strong side it is too low, and false alarms appear.' +
          '\n\nA second boat among the training cells also raises the threshold and can hide the first. This is called masking.' +
          '\n\nGreatest-of CFAR (GO-CFAR) takes the larger of the averages of the two sides. It avoids false alarms at edges but can hide more weak echoes. Order-statistic CFAR (OS-CFAR) sorts the training cells by strength and uses one of a chosen rank. One very strong neighbour then hardly matters.',
      },
      {
        title: 'Finite-trial uncertainty and the rule of three',
        text: 'Suppose a test with \\(n\\) independent empty cells gives no false alarm. That does not prove that the rate is zero. It may just be small. At 95% confidence the rate is below about \\(p_{\\mathrm{upper},95} \\approx \\frac{3}{n}\\). This is the rule of three. After 1,000 trials the rate can still be 0.003.' +
          '\n\nNeighbouring cells often resemble each other. A test with a million cells can then contain far fewer independent trials.' +
          '\n\nTest on scenes that were not used to set up the detector, and always give a confidence interval with the result.',
      },
    ],
    questions: [
      {
        prompt: 'A detector averages \\(N = 16\\) independent noise cells (CA-CFAR) for a false-alarm probability of \\(P_{\\mathrm{FA}} = 10 ^{-4}\\). How many decibels higher is its threshold than the threshold for noise that is known exactly?',
        answer: 'The factor for the average is \\(\\alpha = 16 \\times ((10 ^{-4}) ^{\\frac{- 1}{16}} - 1) = 16 \\times (10 ^{\\frac{4}{16}} - 1) = 16 \\times (10 ^{0.25} - 1) = 16 \\times (1.77828 - 1) \\approx 12.45 (10.95\\,\\mathrm{dB})\\). For known noise it is \\(- \\ln (10 ^{-4}) = 9.21 (9.64\\,\\mathrm{dB})\\). The threshold is about 1.31 dB higher, because an average of only 16 cells is itself uncertain.',
      },
      {
        prompt: 'Two harbour ferries travel 60 m apart. Ferry B lies among the 16 cells that set the threshold for Ferry A, outside the 2 guard cells. Compare a detector that uses the average (CA-CFAR) with one that uses the 12th value in order of size (OS-CFAR).',
        answer: 'The strong echo of Ferry B raises the average M̂ of the CA-CFAR and with it the threshold α M̂. Ferry A may then be missed. In the OS-CFAR the 16 values are put in order, and one strong value moves the others by only one place. The 12th value hardly changes, so Ferry A can still be found.',
      },
      {
        prompt: 'A developer tests 50,000 independent cells that hold only noise. There is no false alarm. The report says "verified \\(P_{\\mathrm{FA}} \\le 10 ^{-6}\\)". Is that right?',
        answer: 'No. By the rule of three, no event in \\(n = 50{,}000\\) independent trials shows with 95% confidence only that \\(P_{\\mathrm{FA}} \\le \\frac{3}{50{,}000} = 6.0 \\times 10 ^{-5}\\). This is about 60 times the claimed limit. To show \\(P_{\\mathrm{FA}} \\le 10 ^{-6}\\) by counting alone, at least about 3,000,000 independent trials without a false alarm are needed.',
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
    summary: 'Turn a distance and a direction into a position at a known time. Combine a predicted position with a new reading by accounting for how uncertain each one is.',
    outcome: 'Explain a prediction and correction for a drifting buoy before interpreting the matrix update.',
    minutes: 21,
    prerequisites: ['architecture-viewing-geometry', 'detection-roc-fluctuation', 'what-is-a-radar-track'],
    intuition: 'A drifting buoy was seen at one position and has a recent speed estimate. Predict where it should be now, then compare that prediction with a noisy new radar reading.',
    relevance: 'Optional preparation: [read a covariance and its ellipse](#course/sensor-fusion-state-estimation/covariance-and-ellipses) or [apply a frame change](#course/coordinate-systems-transformations/basis-and-rotation).',
    lab: 'tracking',
    knowledgeCheck: trackingReadiness,
    figureAfter: 'Predict first, then correct with one reading',
    conceptFigures: {
      'Polar measurements to Cartesian ENU state': 'sideways-spread',
      'Dynamical motion models and process noise': 'lag-or-jitter',
      'Use the difference between a prediction and a reading': 'two-hills',
    },
    labPrompt: 'Press Next scan several times and compare the prediction, the reading and the new estimate. The buoy turns back at 36 s. Play on to 72 s. Then lower Allowed change of motion to 0.02 m/s² and see how the estimate ran past the turn. Last, raise it to 1.50 m/s² and see it follow every noisy reading.',
    concepts: [
      {
        title: 'Predict first, then correct with one reading',
        text: 'A buoy was at 100 m and moved away at 2 m/s. Three seconds later the prediction is 106 m. The radar now reads 108 m. The reading is 2 m above the prediction. This difference is called the innovation.' +
          '\n\nIf both numbers are equally uncertain, each gets half the weight. The new estimate is 107 m. If the reading is less certain than the prediction, the estimate moves by less than 1 m.' +
          '\n\nUncertainty is given as a variance, the square of the typical error. For several quantities at once, such as position and velocity, a covariance matrix holds all variances. It also says how the errors of two quantities go together. The equations below follow the same three steps: predict, compare and correct.',
      },
      {
        title: 'Polar measurements to Cartesian ENU state',
        text: 'A radar measures range $R$, azimuth $\\mathrm{az}$, elevation $\\mathrm{el}$ and radial speed $v_r$. Together they form the measurement $z = [R , \\mathrm{az} , \\mathrm{el} , v_{r}] ^{T}$. Objects, however, move in nearly straight lines in map coordinates. A common choice is east, north and up, or ENU. The state then is $x = [E , N , U , v_{E} , v_{N} , v_{U}] ^{T}$.' +
          '\n\nWith azimuth measured clockwise from north, the position is $E = R \\cos (\\mathrm{el}) \\sin (\\mathrm{az})$, $N = R \\cos (\\mathrm{el}) \\cos (\\mathrm{az})$ and $U = R \\sin (\\mathrm{el})$. These formulas place the radar at the origin. If it stands elsewhere, add its position.' +
          '\n\nThe uncertainty has to be converted too. A small angle error becomes a sideways error that grows with distance. The conversion is $P_{\\mathrm{xyz}} \\approx J P_{\\mathrm{polar}} J ^{T}$. Here $P_{\\mathrm{polar}}$ is the covariance in radar coordinates, and $J$ holds the slopes of the three formulas at this position.' +
          '\n\nAlways use the time at which the reading was taken, not the time at which the message arrived.',
      },
      {
        title: 'Dynamical motion models and process noise',
        text: 'A motion model says how the state changes with time: $x ^{-} = F x$. The minus sign marks a predicted value. For one direction, with position $p$ and velocity $v$, the state is $x = [p , v] ^{T}$. A constant-velocity model over a time step $\\Delta t$ uses $F = \\begin{bmatrix}1 & \\Delta t \\\\ 0 & 1\\end{bmatrix}$. Other models keep the position constant or the acceleration constant.' +
          '\n\nReal buoys are pushed by wind and waves. The true motion is $F x + w$, where $w$ is a random change that the model does not know. Its covariance is $Q$, the process noise. The errors of the readings have their own covariance, $R$. In the matrix equations, $R$ no longer means range.' +
          '\n\nIf $Q$ is too small, the filter trusts its model too much. The track looks smooth but lags behind a turn. If $Q$ is too large, the track follows every noisy reading.',
      },
      {
        title: 'Use the difference between a prediction and a reading',
        text: 'The prediction also gets a covariance, $P ^{-} = F P F ^{T} + Q$. The innovation is $\\nu = z - H x ^{-}$. The matrix $H$ picks out what the radar measures, for example only the position. The expected scatter of the innovation is $S = H P ^{-} H ^{T} + R$.' +
          '\n\nThe Kalman gain $K = P ^{-} H ^{T} S ^{-1}$ is the weight of the reading. The new estimate is $x ^{+} = x ^{-} + K \\nu$. Exact readings, with a small $R$, pull the estimate strongly. Noisy ones pull it only a little. Simpler trackers, called α–β trackers, use fixed weights instead.' +
          '\n\nThe covariance after the update can be written as $P^+ = (I-KH)P^-(I-KH)^\\mathsf{T} + KRK^\\mathsf{T}$, where $I$ is the identity matrix. This is the Joseph form. A computer rounds its numbers, and this form helps to keep the covariance symmetric and free of negative variances.',
      },
    ],
    questions: [
      {
        prompt: 'A buoy at 240 m is moving at −3.0 m/s at 10.0 s. Under a constant-velocity model, where is it at 14.0 s?',
        answer: 'Over 4.0 s its position changes by $(-3.0\\,\\mathrm{m/s})(4.0\\,\\mathrm{s})=-12.0\\,\\mathrm{m}$. Its predicted position is 228.0 m.',
      },
      {
        prompt: 'A buoy\'s predicted position is 228.0 m with variance \\(P^-=9\\,\\mathrm{m^2}\\). A radar measurement gives \\(z=220\\,\\mathrm{m}\\) with variance \\(R=18\\,\\mathrm{m^2}\\). What position does the scalar Kalman update produce?',
        answer: 'The innovation is −8.0 m and the gain is $K=9/(9+18)=1/3$. The updated estimate is $228.0+(1/3)(-8.0)=225.33\\,\\mathrm{m}$.',
      },
      {
        prompt: 'A buoy\'s position prediction has variance \\(P^-=9\\,\\mathrm{m^2}\\), and a position measurement has independent variance \\(R=18\\,\\mathrm{m^2}\\). What is the updated variance after the scalar Kalman update?',
        answer: 'The gain is $K=9/(9+18)=1/3$, so $P^+=(1-K)P^-=(1-1/3)\\times9=6.0\\,\\mathrm{m^2}$.',
      },
      {
        prompt: 'A Kalman filter reports an error that becomes very small. Yet it loses real aircraft or ships whenever they turn. What is wrong, and how can you see it?',
        answer: 'The process noise Q is too small for the real changes of motion. The filter believes its prediction too much. Compare the differences $\\nu$ between prediction and reading with the scatter S that the filter expects. In a turn they are far larger than S allows, and $\\nu ^{T} S ^{-1} \\nu$ becomes very large. Good readings are then too far from the prediction to be accepted.',
      },
      {
        prompt: 'One reading from one radar gives \\([R , \\mathrm{az} , \\mathrm{el} , v_{r}] ^{T}\\). Why is it not enough to find the full velocity \\([v_{E} , v_{N} , v_{U}] ^{T}\\)?',
        answer: 'The Doppler shift gives only the radial speed $v_{r}$, along the line from the radar to the object. The two parts of the velocity across this line stay unknown. Several scans, a second radar site or earlier knowledge of the motion can supply them.',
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
    summary: 'Check which readings could belong to an existing track. See why two crossing objects are hard to tell apart and how to show when a track is based only on prediction.',
    lab: 'gating-association-lifecycle',
    intuition: 'Two friends in similar coats walk through a crowd and cross. For a moment you cannot say who is who. You use where each should be by now, and you accept that sometimes nobody fits.',
    figureAfter: 'Mahalanobis gating in measurement space',
    conceptFigures: {
      'Global assignment, crossings, and null hypotheses': 'two-assignments',
      'Track lifecycle, coasting, and evaluation metrics': 'track-life',
    },
    labPrompt: 'Track A chooses first and takes reading 1, so track B gets no reading. Switch to Lowest total and see both tracks get one. Then set Reading 1, north to 16 m. The reading is now 16.5 m from A, but the squared distance is only 3.56, because the gate is long from north to south.',
    concepts: [
      {
        title: 'Mahalanobis gating in measurement space',
        text: 'A gate is a region around the prediction. A reading outside it is not used for this track. A circle with a fixed radius is a poor gate, because radar errors differ with direction. Range is often known well, and the sideways position less well.' +
          '\n\nThe Mahalanobis distance measures the difference in units of the expected scatter: \\(d^2 = (z-Hx^-)^\\mathsf{T} S^{-1}(z-Hx^-) \\le \\gamma_{\\mathrm{gate}}\\). Here \\(z\\) is the reading, \\(Hx^-\\) the predicted reading and \\(\\gamma_{\\mathrm{gate}}\\) the largest allowed value. The gate is an ellipse, longer in the uncertain direction.' +
          '\n\nThe scatter \\(S = HP^-H^\\mathsf{T} + R\\) must include both the prediction \\(P^-\\) and the reading \\(R\\). Take care with bearings near north: 359° and 1° are only 2° apart.',
      },
      {
        title: 'Global assignment, crossings, and null hypotheses',
        text: 'A reading inside the gate fits the prediction. It may still come from the background or from another boat.' +
          '\n\nIf each track simply takes its nearest reading, two tracks can want the same one. The track that chooses second may get a poor reading or none. A global assignment looks at all pairs together and takes the lowest total cost. The Hungarian method, also named after Munkres, finds it quickly.' +
          '\n\nTwo other methods keep more than one possibility open. Joint probabilistic data association (JPDA) gives each reading a weight. Multiple-hypothesis tracking (MHT) follows several explanations until later scans decide.' +
          '\n\nAlways allow "no reading for this track" and "a new object". Otherwise a missed echo forces a wrong pair.',
      },
      {
        title: 'Track lifecycle, coasting, and evaluation metrics',
        text: 'One echo is not enough for a track. A new track is first tentative. It is confirmed when enough scans agree, for example 3 hits in 5 scans.' +
          '\n\nWhen readings are missing, a confirmed track coasts. It continues on predictions only, and its uncertainty grows with \\(P^- = FPF^\\mathsf{T} + Q\\). After several misses in a row it is deleted. A display should show clearly which tracks are coasting.' +
          '\n\nA gate covers many cells, and neighbouring cells are not independent. The probability of a false track is therefore not simply \\(P_{\\mathrm{FA}} ^{M}\\) for \\(M\\) hits, where \\(P_{\\mathrm{FA}}\\) is the false-alarm probability of one cell.' +
          '\n\nTo judge a tracker, count false tracks, broken tracks and swapped identities (track numbers, or IDs, that jump to the wrong object), and measure the delay until confirmation. The position error alone is not enough. It is often given as the root-mean-square error (RMSE).',
      },
    ],
    questions: [
      {
        prompt: 'A tracker predicts a vessel at local coordinates [1,000 m, 2,000 m], with diagonal innovation covariance \\(S=\\operatorname{diag}(16\\,\\mathrm{m^2},100\\,\\mathrm{m^2})\\). The observed coordinates are [1,008 m, 2,015 m]. What is the squared Mahalanobis distance?',
        answer: 'The residual is \\([8\\,\\mathrm{m},15\\,\\mathrm{m}]^T\\). Then \\(d^2=8^2/16+15^2/100=4.00+2.25=6.25\\).',
      },
      {
        prompt: 'A 2D harbour tracker computes squared Mahalanobis distance 6.25 for a detection and uses a 99% gate threshold of 9.21. Does the detection pass the gate?',
        answer: 'Yes. The squared distance of 6.25 is below 9.21. The covariance-aware gate allows a larger residual along the less certain direction.',
      },
      {
        prompt: 'Two tracks, A and B, can each use two readings, \\(d _{1}\\) and \\(d _{2}\\). The squared distances are A\\(\\to d _{1} = 1.2\\), A\\(\\to d _{2} = 2.5\\), \\(B \\to d _{1} = 2.0\\), \\(B \\to d _{2} = 7.5\\). Compare two methods: A chooses first, or the lowest total cost of all pairs is taken.',
        answer: 'If A chooses first, it takes \\(d _{1} (1.2)\\). B is left with \\(d _{2} (7.5)\\), and the total is 8.7. The lowest total pairs A\\(\\to d _{2} (2.5)\\) and \\(B \\to d _{1} (2.0)\\), and the total is 4.5. The first good choice of one track can leave a poor one for the other. Even the lowest total can swap two tracks that cross, if both readings fit both tracks.',
      },
      {
        prompt: 'Why is immediate 1-of-1 track confirmation risky for an airport surface movement display?',
        answer: 'A single-scan clutter spike or rain false alarm can appear as a confirmed aircraft without supporting evidence from later scans.',
      },
      {
        prompt: 'Why is infinite track coasting risky for an airport surface movement display?',
        answer: 'Tracks with no recent observations never disappear. The display accumulates ghost tracks while their estimated position uncertainty keeps growing.',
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
    summary: 'Explain why the same object can send back different amounts of energy from different angles. See how moving parts leave a changing frequency pattern.',
    lab: 'micro-doppler',
    intuition: 'Tilt a mirror ball a little and some spots flash while others go dark. Let it turn and the flashes come in a rhythm. Radar echoes from complex objects behave in a similar way.',
    figureAfter: 'Micro-Doppler signatures and window tradeoffs',
    conceptFigures: {
      'Conditional radar cross section and dBsm': 'equal-sphere',
      'Coherent multi-scatterer addition and deep fades': 'two-parts-add',
    },
    labPrompt: 'Press play and follow the two tips. Then compare pieces of 20 ms with pieces of 250 ms in the lower chart. With 250 ms the line of the still hub becomes thin, but the moving tips smear, because the disc makes almost half a turn in one piece. Last, raise Viewing angle above the disc to 90° and see the Doppler shift disappear.',
    concepts: [
      {
        title: 'Conditional radar cross section and dBsm',
        text: 'Radar cross section, \\(\\sigma\\), says how strongly an object sends the wave back to the radar. It is given as an area in m². It is the area of an imagined object that catches the wave and spreads it evenly in all directions, with the same echo as the real one.' +
          '\n\nThis is not the size of the object. A flat sheet seen face-on can have a far larger value than its own area. The value also depends on the frequency, the direction and the polarization, so state all three.' +
          '\n\nOn the decibel scale, \\(\\sigma_{\\mathrm{dBsm}} = 10 \\log _{10} (\\frac{\\sigma}{1\\,\\mathrm{m^2}})\\), which means decibels compared with one square metre.',
      },
      {
        title: 'Coherent multi-scatterer addition and deep fades',
        text: 'A ship or a bridge has many parts that reflect. Their waves add with their phases: \\(E_{\\mathrm{scat}} = \\sum a_{i} e ^{j \\phi_{i}}\\). Here \\(a_i\\) is the strength and \\(\\phi_i\\) the phase of part \\(i\\).' +
          '\n\nFor two equal parts of 1 m² with a phase difference \\(\\Delta\\phi\\), the total is \\(2 + 2 \\cos \\Delta \\phi\\) in m². It lies between 4 m² and zero. A tiny change of the viewing angle changes the path difference by a fraction of a wavelength, and that is enough to turn a strong echo into a weak one.' +
          '\n\nOne weak reading therefore says little about an object. Measure from several angles or at several frequencies.',
      },
      {
        title: 'Micro-Doppler signatures and window tradeoffs',
        text: 'A wind turbine stands still, but its blades move. Each part has its own speed toward the radar, \\(v_{\\mathrm{rad}}(t)\\), and so its own Doppler shift, \\(f_{\\mathrm{micro}} (t) \\approx \\frac{2 v_{\\mathrm{rad}} (t)}{\\lambda}\\). This pattern around the shift of the whole object is called micro-Doppler.' +
          '\n\nA spectrogram shows it as a map of frequency over time. The record is cut into short pieces, and each piece gets its own spectrum. Short pieces show when something happens but blur the frequency. Long pieces show the frequency finely but blur the time.' +
          '\n\nA rhythm in the map suggests turning parts. It does not prove what the object is.',
      },
    ],
    questions: [
      {
        prompt: 'What is the radar cross section of a 0.02 m² channel marker in dBsm?',
        answer: '\\(10\\log_{10}(0.02\\,\\mathrm{m^2}/1\\,\\mathrm{m^2})=-16.99\\,\\mathrm{dBsm}\\).',
      },
      {
        prompt: 'What is the radar cross section of a small boat with 25 m² in dBsm?',
        answer: '\\(10\\log_{10}(25\\,\\mathrm{m^2}/1\\,\\mathrm{m^2})=+13.98\\,\\mathrm{dBsm}\\).',
      },
      {
        prompt: 'Two equal 1 m² scattering centers combine coherently. What is their total RCS at 120° relative phase?',
        answer: 'The total is \\(|1+e^{j\\Delta\\phi}|^2=2+2\\cos\\Delta\\phi\\) in m². At 120° it equals 1.0 m², or 0 dBsm, half the incoherent power sum.',
      },
      {
        prompt: 'Two equal 1 m² scattering centers combine coherently. What is their total RCS at 180° relative phase?',
        answer: 'Their opposite-phase fields cancel exactly in this ideal case, giving 0 m².',
      },
      {
        prompt: 'A 10 GHz structural monitoring radar sees a wind-turbine blade element moving radially at up to ±0.60 m/s relative to its tower. What is the peak micro-Doppler excursion?',
        answer: 'With 0.03 m wavelength, \\(|f_{\\mathrm{micro}}|=2|v_{\\mathrm{rad}}|/\\lambda=2(0.60)/0.03=40.0\\,\\mathrm{Hz}\\) around the tower\'s zero-Doppler echo.',
      },
      {
        prompt: 'A 10 GHz structural monitoring radar sees a wind-turbine blade element moving radially at up to ±0.60 m/s relative to its tower. What trade-off does a 32 ms spectrogram window make compared with a 250 ms window?',
        answer: 'The 32 ms window localizes fast changes in time but has about 31 Hz frequency spacing. The 250 ms window resolves lines about 4 Hz apart but averages rapid changes over a quarter second.',
      },
      {
        prompt: 'A simulator gives a ship one constant radar cross section, equal to its average, instead of many reflecting parts. Why does it then predict that the ship is followed more steadily than in reality?',
        answer: 'With a constant value, the simulated ship never fades. The echo of a real ship can nearly cancel at some angles, sometimes for several seconds. A whole scan can then stay below the threshold. The track has to continue without a reading or is lost, even if the average signal-to-noise ratio (SNR) looks high enough.',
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
    summary: 'Describe strong background echoes and how nearby readings can vary together. Distinguish noticing an echo from identifying what produced it.',
    lab: 'clutter-statistics-attribution',
    intuition: 'If you only know that the average wave is one metre high, you may still be surprised by the one that soaks you. For false alarms, the rare large values matter most.',
    figureAfter: 'Scene-dependent and heavy-tailed clutter laws',
    conceptFigures: {
      'Spatial and Doppler covariance beyond histograms': 'same-counts-two-scenes',
      'Detection, broad classification, and dataset leakage': 'split-by-day',
    },
    labPrompt: 'Note the number of false alarms. Change Kind of background to Spiky sea at the same threshold. Then set Where the strong cells lie to Along wave crests. The number stays the same, but the false alarms join into fewer groups.',
    concepts: [
      {
        title: 'Scene-dependent and heavy-tailed clutter laws',
        text: 'Clutter is a real echo that you do not want for the task, for example from waves, trees or buildings. The clutter-to-noise ratio (CNR) compares it with the noise of the receiver, \\(\\frac{P_{\\mathrm{clutter}}}{P_{\\mathrm{thermal}}}\\).' +
          '\n\nMany small reflectors together give powers with an exponential distribution. Strong values are then rare in a known way. The sea at a low viewing angle and the corners of buildings behave differently. They give very strong echoes more often. Such a distribution has a heavy tail. The Weibull, lognormal and K distributions are common models.' +
          '\n\nA threshold based only on the average then gives many more false alarms than planned. Check how often the rare strong values occur.',
      },
      {
        title: 'Spatial and Doppler covariance beyond histograms',
        text: 'A histogram counts how often each strength occurs. It does not say where. Two scenes with the same histogram can look quite different. In one, the strong cells are scattered. In the other they form wave crests or the edge of the land.' +
          '\n\nA detector that sets its threshold from the neighbouring cells, called a CFAR detector (constant false-alarm rate), and a tracker that looks for repeated echoes, react differently to the two. Moving leaves and waves also spread their echoes over several speeds.' +
          '\n\nFor this reason, store examples of whole scenes and measure how strongly neighbouring cells resemble each other. Neighbours that resemble each other are not independent evidence.',
      },
      {
        title: 'Detection, broad classification, and dataset leakage',
        text: 'Three questions need more and more evidence. Is there an echo? What kind of thing may it be, such as birds, rain or a small boat? Which one is it exactly?' +
          '\n\nA computer model that sorts echoes must be tested on data it has not met. Pictures from the same morning share the weather, the place and the settings of the radar. If some of them are used for learning and others for testing, the model can recognize the morning instead of the birds. Keep whole days, places or instruments apart for the test.' +
          '\n\nPrecision is the share of alerts that were right, TP / (TP + FP). Recall is the share of real cases that were found, TP / (TP + FN). Here TP means true positives, FP false positives and FN false negatives.',
      },
    ],
    questions: [
      {
        prompt: 'In an estuary, the sea-surface clutter-to-thermal-noise ratio is 26 dB. What is the linear clutter-to-noise ratio?',
        answer: '\\(10^{26/10}\\approx398.1\\), so clutter power is about 398 times the thermal noise power.',
      },
      {
        prompt: 'In an estuary, the sea-surface clutter-to-thermal-noise ratio is 26 dB. Why does a fixed threshold based only on thermal noise fail here?',
        answer: 'Clutter and noise together average about 399 times the noise alone (398 from clutter plus 1 from noise). The sea also gives very strong echoes more often than noise does, and its waves move. Many false alarms can remain even after the threshold is raised to fit the new average.',
      },
      {
        prompt: 'A simulator of sea and coast will be used to test a CFAR detector and a tracker. A histogram of single cells already matches real data. What else must be measured and compared?',
        answer: 'Compare how much neighbouring cells resemble each other in range and in bearing. Compare how the echoes spread over speed, because wind and waves move the surface. Compare the change at the edge between land and sea. Compare how often the rare, very strong echoes occur, at different viewing angles and in different states of the sea.',
      },
      {
        prompt: 'A team that watches birds has 10,000 spectrogram pictures from one Tuesday morning. It splits them at random, 80% for training and 20% for testing, and reports that 95% of birds and rain are told apart correctly. What is wrong with this test?',
        answer: 'Pictures from the same morning share the background, the wind, the distances and the settings of the receiver. The model can recognize the morning instead of the birds. A fair test keeps whole days, places and weather events apart, and includes weaker and stronger echoes. It also checks whether the model is right as often as it claims to be.',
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
    summary: 'Find distance from the frequency difference between a sweep and its delayed echo. Use a series of sweeps to tell motion apart from distance.',
    lab: 'fmcw',
    intuition: 'Two people walk up the same staircase at the same pace, one a little later. The number of steps between them never changes, and it tells you how much later the second one started.',
    figureAfter: 'Linear sweeps and dechirp beat frequency',
    conceptFigures: {
      'Range–Doppler coupling in a single sweep': 'one-beat-many-pairs',
      'Fast-chirp 2D FFTs and continuous-wave constraints': 'sweep-train',
    },
    labPrompt: 'Double Reflector range from 36 to 72 m and watch the beat frequency double. Switch on Second object 4 m behind and set Sweep bandwidth to 25 MHz. The two peaks merge. Then raise Speed toward the radar above +20 m/s.',
    concepts: [
      {
        title: 'Linear sweeps and dechirp beat frequency',
        text: 'A frequency-modulated continuous-wave (FMCW) radar sends sweeps. Each one rises by the bandwidth \\(B\\) in the time \\(T_{\\mathrm{sweep}}\\). Its slope is \\(S = \\frac{B}{T_{\\mathrm{sweep}}}\\).' +
          '\n\nThe echo is a delayed copy of the sweep. While it travelled, the sent frequency has moved on. The receiver mixes the two and keeps the difference, the beat frequency \\(\\lvert f_b\\rvert \\approx S\\tau = \\frac{2 S R}{c}\\). Here \\(\\tau\\) is the delay and \\(R\\) is the range. Solved for the range, this is \\(R = \\frac{c\\lvert f_b \\rvert}{2 S}\\).' +
          '\n\nTwo objects can be separated if they are about \\(\\Delta R \\approx \\frac{c}{2 B}\\) apart. The beat frequency is much lower than the bandwidth, so an ordinary converter can record it.',
      },
      {
        title: 'Range–Doppler coupling in a single sweep',
        text: 'A moving object also shifts the frequency of the echo, by \\(f_{D} = \\frac{2 v_{r}}{\\lambda}\\). Here \\(v_r\\) is the speed toward the radar and \\(\\lambda\\) is the wavelength. On a rising sweep this makes the beat lower for an approaching object, and on a falling sweep it makes it higher.' +
          '\n\nOne beat frequency therefore fits many pairs of range and speed. A rising and a falling sweep together settle the question for a single object. With several objects, the radar must first find out which beats belong together.',
      },
      {
        title: 'Fast-chirp 2D FFTs and continuous-wave constraints',
        text: 'Many modern radars, for example in cars, send a long row of very fast sweeps. The beat within each sweep gives the range. From sweep to sweep, the phase of the beat turns by \\(\\Delta \\phi = 2 \\pi f_{D} T_{\\mathrm{rep}}\\). This gives the speed. The two steps are two FFTs, one along each sweep and one across the sweeps.' +
          '\n\nThe time \\(T_{\\mathrm{rep}} = T_{\\mathrm{sweep}} + T_{\\mathrm{idle}}\\) runs from the start of one sweep to the start of the next, with the pause included. The speed is clear only below \\(| v_{r} | < \\frac{\\lambda}{4 T_{\\mathrm{rep}}}\\).' +
          '\n\nThe receiver listens while the transmitter works. Leakage from the transmitter (TX) and the noise of the oscillator can hide weak echoes. The fastest beat that the converter can record limits the range.',
      },
    ],
    questions: [
      {
        prompt: 'A short-range highway traffic FMCW sensor sweeps 300 MHz over 40 µs. What is its chirp slope?',
        answer: '\\(S=B/T_{\\mathrm{sweep}}=300\\times10^6/(40\\times10^{-6})=7.5\\times10^{12}\\,\\mathrm{Hz/s}\\), or 7.5 MHz/µs.',
      },
      {
        prompt: 'A short-range highway traffic FMCW sensor sweeps 300 MHz over 40 µs. What is its nominal range resolution?',
        answer: '\\(\\Delta R\\approx c/(2B)=(3.00\\times10^8)/(600\\times10^6)=0.50\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'A short-range highway traffic FMCW sensor sweeps 300 MHz over 40 µs. What beat frequency does it receive from a stopped vehicle at 60 m?',
        answer: 'The round trip takes \\(120\\,\\mathrm{m}/c=0.40\\,\\mathrm{\\mu s}\\). Multiply by the 7.5 MHz/µs slope for 3.00 MHz.',
      },
      {
        prompt: 'A 75 GHz sensor with 4.0 mm wavelength takes 40 µs to sweep and 10 µs to reset between chirps. What is the unaliased radial velocity span?',
        answer: 'The starts are 50 µs apart. The Nyquist speed magnitude is \\(\\lambda/(4T_{\\mathrm{rep}})=0.004/(4\\times50\\times10^{-6})=20.0\\,\\mathrm{m/s}\\), so the span runs from −20 to +20 m/s with one endpoint excluded.',
      },
      {
        prompt: 'A 75 GHz sensor with 4.0 mm wavelength takes 40 µs to sweep and 10 µs to reset between chirps. What scale error does code introduce by using 40 µs as the slow-time sample interval?',
        answer: 'Slow time advances once every 50 µs from chirp start to chirp start. Using 40 µs makes the entire velocity axis too large by a factor of \\(50/40=1.25\\), a +25% scale error.',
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
    summary: 'See why distinct transmit–receive pairs can act like antennas at extra positions, and why the number of pairs alone does not tell you what the array can distinguish.',
    intuition: 'Two people with torches and four people with cameras can take eight different pictures of a statue, one for each torch and camera pair. A radar with two transmitters and four receivers also has eight pairs, and each pair measures the scene as if from its own position.',
    figureAfter: 'Colocated MIMO and the virtual sum coarray',
    conceptFigures: {
      'Coarray gaps, coupling, and waveform separability': 'mimo-gap-pattern',
      'Distributed multistatic delay ellipsoids': 'multistatic-crossing',
    },
    labPrompt: 'Start with the transmitters 2λ apart. The eight pairs give eight evenly spaced positions. Set the separation to 3λ and find the gap in the row and the sidelobes it raises. Then set 1λ and count how many positions are left. Compared with 2λ, the sidelobes are a little lower, but the main beam is wider, because the row is shorter.',
    lab: 'mimo-virtual-apertures',
    concepts: [
      {
        title: 'Colocated MIMO and the virtual sum coarray',
        text: 'Multiple-input multiple-output (MIMO) radar uses several transmitters and several receivers together. Each transmitter sends a signal the receivers can tell apart, by taking turns, by a different Doppler offset or by a different code. In a colocated MIMO radar all the antennas sit close together, compared with the distance to the scene.\n\n' +
          'Take a pair with its transmitter at \\(x_{\\mathrm{TX}}\\) and its receiver at \\(x_{\\mathrm{RX}}\\). For a distant reflector, the phase of that pair depends on the sum \\[x_{\\mathrm{virt}} = x_{\\mathrm{TX}} + x_{\\mathrm{RX}}\\] The pair behaves like one element at that virtual position. With \\(N_t\\) transmitters and \\(N_r\\) receivers there are up to \\(N_t N_r\\) virtual positions, using only \\(N_t + N_r\\) antennas.\n\n' +
          'Two pairs with the same sum are both measurements, but they fill one position. Plot the distinct positions before claiming a virtual aperture size.',
      },
      {
        title: 'Coarray gaps, coupling, and waveform separability',
        text: 'The list of virtual positions is called the coarray. The product \\(N_t N_r\\) is only its largest possible length. Repeated positions add no new viewpoint. A missing position leaves a gap, and a gap raises sidelobes or makes two directions look alike.\n\n' +
          'Separability means the receiver can credit each echo to the right transmitter. When transmitters take turns, the scene can move between turns, and that motion adds a phase of its own. Codes sent at the same time depend on how well the codes can be told apart.\n\n' +
          'Neighbouring antennas also influence each other, which is called mutual coupling. That and small phase errors in each channel make the real array differ from the one drawn by adding positions.',
      },
      {
        title: 'Distributed multistatic delay ellipsoids',
        text: 'Multistatic radar spreads its transmitters and receivers over a region. Each pair views the scene from its own side, so each measures a different part of the motion.\n\n' +
          'A pair measures the delay \\[\\tau = \\frac{R_T + R_R}{c}\\] where \\(R_T\\) is the distance from the transmitter to the object and \\(R_R\\) is the distance on to the receiver. All points with the same total distance lie on an ellipsoid, a stretched sphere with the two sites at its foci. In a flat drawing it is an ellipse.\n\n' +
          'A second pair gives a second surface, and the object lies where they cross. The crossing is only as good as the clocks and the surveyed positions. Where two surfaces almost touch along a stretch instead of crossing cleanly, a small timing error slides the answer a long way in one direction.',
      },
    ],
    questions: [
      {
        prompt: 'A colocated MIMO linear radar places four receivers at 0, 0.5λ, 1.0λ, and 1.5λ. What virtual coarray results from transmitters at 0 and 2.0λ?',
        answer: 'Add each transmitter position to each receiver position. The result is [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5]λ, an eight-element half-wavelength uniform array.',
      },
      {
        prompt: 'A colocated MIMO linear radar places four receivers at 0, 0.5λ, 1.0λ, and 1.5λ. What virtual coarray results from transmitters at 0 and 3.0λ?',
        answer: 'The pairwise sums give [0, 0.5, 1.0, 1.5, 3.0, 3.5, 4.0, 4.5]λ. Positions 2.0λ and 2.5λ are missing.',
      },
      {
        prompt: 'A colocated MIMO linear radar places four receivers at 0, 0.5λ, 1.0λ, and 1.5λ. How does the gap at 2.0λ and 2.5λ change the beam pattern compared with a contiguous eight-element half-wavelength coarray?',
        answer: 'The gap introduces stronger sidelobes and can make different angles harder to distinguish even though both coarrays have eight channels.',
      },
      {
        prompt: 'In a coastal meteorology network, a precipitation cell is 7.20 km from the transmitter and 4.80 km from the remote receiver. What is the propagation delay from transmission to reception?',
        answer: 'The 12.00 km path sum gives \\(\\tau=12{,}000\\,\\mathrm{m}/c\\approx40.0\\,\\mathrm{\\mu s}\\).',
      },
      {
        prompt: 'In a coastal meteorology network, a precipitation cell is 7.20 km from the transmitter and 4.80 km from the remote receiver. What shape contains the other scatterer locations with the same propagation delay?',
        answer: 'A constant sum of distances from the two sites defines a three-dimensional ellipsoid with the antennas at its foci. A plane through both sites intersects it in an ellipse.',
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
    summary: 'Follow how a moving radar combines echoes of the same landscape into an image. See why its motion, its viewing direction and the grain in the image affect the result.',
    intuition: 'From one spot, a distant fence is a blur. Walk along the road beside it and compare what you saw from many places, and the posts can be told apart. A synthetic aperture radar compares echoes recorded along its path in the same spirit, with arithmetic in place of memory.',
    figureAfter: 'Along-track synthetic aperture versus bandwidth range',
    conceptFigures: {
      'Along-track synthetic aperture versus bandwidth range': 'sar-two-resolutions',
      'Sub-wavelength motion compensation and ISAR': 'sar-path-error',
      'Ground-plane geometry, layover, shadow, and speckle': ['sar-layover-shadow', 'sar-speckle-looks'],
    },
    labPrompt: 'Two reflectors stand 2 m apart. Lengthen the path from 20 m to 60 m and watch one blur become two spots. Then raise the path error to 6 mm. The spots smear along the track although the bandwidth has not changed.',
    lab: 'imaging',
    concepts: [
      {
        title: 'Along-track synthetic aperture versus bandwidth range',
        text: 'Synthetic aperture radar (SAR) flies a modest antenna along a path of length \\(L_s\\) and records echoes at many places along it. It then adds the records with their phases kept, as if all those places had been elements of one very long array.\n\n' +
          'The two directions of the image have different limits. Along the line of sight, called slant range, resolution comes from the chirp bandwidth \\(B\\), as before: \\[\\Delta R_s \\approx \\frac{c}{2B}\\] Across the line of sight it comes from the change of viewing direction. For a narrow angle at range \\(R\\) and wavelength \\(\\lambda\\) it is \\[\\delta_{\\mathrm{cr}} \\approx \\frac{\\lambda R}{2L_s}\\]\n\n' +
          'In spotlight mode the antenna keeps turning to face one patch, which makes \\(L_s\\) long. In stripmap mode the antenna points sideways at a fixed angle, and each point is seen only while it is inside the beam. A shorter real antenna has a wider beam, so it sees each point for longer. The ideal limit is then \\(\\delta_{\\mathrm{az}} \\approx L_{\\mathrm{ant}}/2\\), half the antenna length \\(L_{\\mathrm{ant}}\\).\n\n' +
          'More bandwidth does not sharpen the along-track direction, and a longer path does not sharpen range.',
      },
      {
        title: 'Sub-wavelength motion compensation and ISAR',
        text: 'Adding the records needs the phase of every one. A range error \\(\\Delta R\\) changes the two-way phase by \\[\\Delta\\phi = \\frac{4\\pi\\,\\Delta R}{\\lambda}\\] An error far smaller than a range cell can still be a large part of a turn. An image with metre-sized detail therefore needs the path known to a fraction of a wavelength, which can mean millimetres. Turbulence or clock drift that is left uncorrected blurs the image along the track, however wide the bandwidth.\n\n' +
          'Measure the path, correct it, and check the focus on a reference point.\n\n' +
          'Inverse SAR (ISAR) turns the idea around. The radar can stay still while a ship or an asteroid rotates. That rotation supplies the changing views.',
      },
      {
        title: 'Ground-plane geometry, layover, shadow, and speckle',
        text: 'SAR sorts echoes by distance, not by camera angle. On flat ground a slant-range cell covers a longer strip of ground, by the factor \\(1/\\sin\\theta_i\\), where the incidence angle \\(\\theta_i\\) is measured from the vertical.\n\n' +
          'Hills change the picture. A slope facing the radar is squeezed, which is called foreshortening. If the slope is steeper still, the top is closer than the bottom and appears first. That is layover. Ground hidden behind a ridge sends no echo and forms a dark radar shadow.\n\n' +
          'SAR images also look grainy. Each cell holds many small scatterers, and their waves add or cancel by chance. This grain is speckle. Averaging several independent looks at the same ground smooths it, and costs resolution.\n\n' +
          'Layover, shadow and speckle have different causes. Mark each one before reading brightness as a property of the surface.',
      },
    ],
    questions: [
      {
        prompt: 'An airborne Earth-science SAR uses a 200 MHz chirp bandwidth and 3.0 cm carrier wavelength at 45° incidence. What is the nominal slant-range resolution?',
        answer: '\\(\\Delta R_s\\approx c/(2B)=(3.00\\times10^8)/(400\\times10^6)=0.75\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'An airborne Earth-science SAR uses a 200 MHz chirp bandwidth and 3.0 cm carrier wavelength at 45° incidence. What is the nominal ground-range resolution on flat ground?',
        answer: 'A 0.75 m slant-range resolution projects to \\(0.75/\\sin45^\\circ\\approx1.06\\,\\mathrm{m}\\) along the ground.',
      },
      {
        prompt: 'An airborne Earth-science SAR uses a 200 MHz chirp bandwidth and 3.0 cm carrier wavelength at 45° incidence. What two-way carrier phase error magnitude does a 3.75 mm uncompensated line-of-sight trajectory error cause?',
        answer: 'The magnitude is \\(4\\pi(0.00375)/0.03=\\pi/2\\,\\mathrm{rad}\\), or 90°. A constant phase offset rotates the complex image. Defocus depends on how the error varies across the aperture.',
      },
      {
        prompt: 'In a SAR flood map, a mountain peak appears ahead of its base because the peak is closer in slant range. What is this distortion called?',
        answer: 'Layover places the closer peak ahead of its base in the image. Foreshortening compresses a slope when the return order is preserved.',
      },
      {
        prompt: 'What causes the grainy texture across calm fields in a coherent SAR image?',
        answer: 'Speckle. Fields from small scatterers inside a cell combine coherently, and constructive and destructive interference modulate the brightness.',
      },
      {
        prompt: 'What sets SAR brightness apart from the brightness in a sunlit photograph?',
        answer: 'SAR measures coherent microwave backscatter. Viewing geometry, wavelength-scale roughness and dielectric properties such as moisture affect the return.',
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
    summary: 'See how keeping separate readings from each antenna lets one observation describe several directions. Compare two ways to schedule observations under the same time limit.',
    intuition: 'A sound engineer who records every microphone on its own track can remix the concert later, bringing up the singer or turning down a rattling fan. If the microphones had been mixed into one track on the night, that choice would be gone. A digital array keeps the separate tracks.',
    conceptFigures: {
      'Element-level digital beamforming flexibility': 'dbf-many-beams',
      'Spatial nulling and degree-of-freedom tradeoffs': 'dbf-null-cost',
      'Adaptive dwell scheduling and fixed-policy baselines': 'dbf-dwell-budget',
    },
    labPrompt: 'Start with the beacon 6° from the buoy and Blind to the beacon switched on. The arrows for the beacon return to where they started, so it adds up to nothing. Choose Buoy to see what that cost. Then move the beacon out to 30° and compare the buoy again.',
    lab: 'digital-beamforming-adaptive',
    concepts: [
      {
        title: 'Element-level digital beamforming flexibility',
        text: 'A digital array turns the signal of every element, or of small groups of elements called subarrays, into numbers. Each number pair is an I and Q reading, which keeps both the strength and the phase of the wave. The set of readings taken at one instant is a snapshot of the wave across the array.\n\n' +
          'A beam is a weighted sum of one snapshot. Each reading is turned by a chosen phase, scaled by a chosen weight and added to the others. Different weights applied to the same recording give different beams, so one observation can look in several directions at once. Each beam can have its own taper, and the health of every channel can be watched.\n\n' +
          'The price is hardware. Every channel needs its own analogue-to-digital converter (ADC), a fast data link and processing power. The freedom also ends where signals were combined before they were digitised. Nothing can separate them afterwards.',
      },
      {
        title: 'Spatial nulling and degree-of-freedom tradeoffs',
        text: 'Weights can also be chosen so that a wave from one direction adds up to nothing. That blind direction is called a null. An adaptive array picks its weights from the data, for example to put a null on a strong radio source outside the scene.\n\n' +
          'An array of \\(M\\) elements has only \\(M-1\\) such choices to spend, called degrees of freedom. Each null uses one. A null close to the main beam does more harm. Two nearly equal directions produce nearly equal snapshots, so making the array blind to one weakens its response to the other. The main beam shifts, its gain falls and sidelobes can rise elsewhere.\n\n' +
          'Real channels have small gain and phase errors, which move the null away from its intended direction. Before claiming that suppression helps, check the main beam and the null over realistic calibration errors.',
      },
      {
        title: 'Adaptive dwell scheduling and fixed-policy baselines',
        text: 'Dwell is the time spent looking in one direction. Revisit is the time until the radar looks there again. An adaptive or cognitive radar changes these, or its bandwidth, in response to what it has just seen. It might stay longer on a developing storm.\n\n' +
          'The scan has a fixed length, so extra time for one sector is taken from the others. A policy that looks good on the storm may leave the rest of the sky unwatched.\n\n' +
          'A fair comparison gives the adaptive policy and a fixed, documented scan the same total time, power, heat and spectrum limits. Report missed events and coverage gaps as well as the improvement in the favoured region.',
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
        prompt: 'What regulatory constraint must an automated waveform controller respect on a civil radar?',
        answer: 'It must keep the signal within the allocated spectrum mask, including frequency limits and any applicable EIRP ceiling.',
      },
      {
        prompt: 'What hardware constraint can limit an automated dwell or waveform controller on a civil radar?',
        answer: 'A thermal or duty-cycle ceiling protects the transmitter from exceeding its rated sustained operation.',
      },
      {
        prompt: 'What service constraint can limit an automated dwell controller on a civil radar?',
        answer: 'If the service specifies a minimum sector refresh rate, the scheduler must revisit the entire required sector within the maximum interval.',
      },
      {
        prompt: 'What calibration constraint can limit an automated waveform controller on a civil radar?',
        answer: 'It should use only operating modes within their verified calibration bounds.',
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
    summary: 'Trace how a nearby radio can affect an echo and the displayed track. Explain how to share the band and tell the user when measurements are less reliable.',
    intuition: 'You are listening for a quiet voice on the phone when someone starts a vacuum cleaner. The voice has not changed, but you hear less of it. If you then report “nobody spoke”, you have mistaken a noisy room for silence. A radar that shares its band can make the same mistake.',
    conceptFigures: {
      'Unintentional interference and receiver SINR': 'coexist-power-budget',
      'How interference propagates through CFAR and tracking': 'coexist-raised-threshold',
      'Coexistence controls and graceful degradation': 'coexist-valid-time',
      'End-to-end provenance and degraded-mode honesty': 'coexist-honest-display',
    },
    labPrompt: 'Start with interference of 4 across the echo’s own cells. The ratio of echo to background falls from 11.8 to 4.8 dB and the echo is missed. Now choose Beside the echo. The ratio is 11.8 dB again, yet the echo is still missed, because the threshold is raised by its neighbours. Raise the interference to 60 and look for detections where there is no echo.',
    lab: 'rf-coexistence-assurance',
    concepts: [
      {
        title: 'Unintentional interference and receiver SINR',
        text: 'Civilian radars share crowded bands. Their neighbours include the radars of other cars, 5 GHz wireless links close to the band of some weather radars, ships in a harbour and electronics on the same mast. Radio energy that arrives by accident from such sources is interference.\n\n' +
          'Three powers meet in the receiver: the echo \\(P_s\\), the thermal noise \\(P_n\\) and the interference \\(P_i\\). If the interference is unrelated to the noise, the two simply add. The signal-to-interference-plus-noise ratio is \\(\\mathrm{SINR} = P_s/(P_n + P_i)\\). Use linear units such as watts for the sum, and convert to decibels only at the end. All three powers must be stated for the same point in the receiver.\n\n' +
          'This sum describes interference inside the final passband. A strong signal outside it can still do harm earlier, by pushing an amplifier beyond the range where its output follows its input. That effect is called blocking or compression, and it needs its own check.',
      },
      {
        title: 'How interference propagates through CFAR and tracking',
        text: 'Many detectors set their threshold from the cells around the one under test. This is constant false alarm rate (CFAR) detection. Interference in those neighbouring cells raises the threshold, and a real echo from rain or traffic can drop out. A short, strong burst can also cross the threshold itself and create a false plot.\n\n' +
          'The tracker inherits both faults. Missing plots leave a track running on prediction alone, which is called coasting. False plots can break a track up or start a new one.\n\n' +
          'A streak on the display does not say which fault caused it. Multipath, a clock fault or an overloaded converter can look much the same. To find the cause, follow the time stamps back to the raw I/Q samples, the counters that record overload and the measured spectrum.',
      },
      {
        title: 'Coexistence controls and graceful degradation',
        text: 'Every remedy costs something. A tighter filter at the input also weakens the echo a little. Turning down the gain avoids overload but loses weak echoes. Cutting a notch in the spectrum of a wide pulse raises its range sidelobes. Tests that inject interference belong in a shielded or licensed setup.\n\n' +
          'When a stretch of data is spoiled, mark it or leave it out, and say what coverage remains. Availability is the share of the required time that gave valid data, \\(A = T_{\\mathrm{valid}}/T_{\\mathrm{required}}\\). Count only time that met the agreed rules for valid data.\n\n' +
          'Also test the way back. Include the samples lost while the radar changes mode and returns to trustworthy data.',
      },
      {
        title: 'End-to-end provenance and degraded-mode honesty',
        text: 'Provenance is the record of where a result came from: which mode, which timing, which calibration and which quality checks. If the receiver was overloaded during a dwell, the time it spent looking in that direction, that fact should travel with the product.\n\n' +
          'The display needs the same honesty. When data is spoiled, a trustworthy system shows the track as predicted, gives the time of the last valid measurement and lets the stated uncertainty grow. It does not quietly fill the gap with a smooth line that looks live.\n\n' +
          'Above all, a user must be able to tell “we could not look” from “we looked and nothing was there”.',
      },
    ],
    questions: [
      {
        prompt: 'A 77 GHz road safety radar measures pedestrian echo power 15, thermal noise power 1, and uncorrelated interference power 4 in matched linear units. What is clean SNR in dB?',
        answer: '\\(10\\log_{10}(15/1)=11.76\\,\\mathrm{dB}\\).',
      },
      {
        prompt: 'A 77 GHz road safety radar measures pedestrian echo power 15, thermal noise power 1, and uncorrelated interference power 4 in matched linear units. What is the SINR in dB with interference present?',
        answer: 'Sum the independent background powers. Then \\(10\\log_{10}(15/(1+4))=4.77\\,\\mathrm{dB}\\), about 7 dB below clean SNR.',
      },
      {
        prompt: 'During nearby wireless emissions, a weather radar\'s raw detection count stays high in some sectors while rain cells vanish in adjacent range gates. How can a CA-CFAR detector produce this pattern?',
        answer: 'Interference contaminates training cells and raises the local threshold above moderate rain echoes. Individual interference peaks can exceed the threshold in other test cells.',
      },
      {
        prompt: 'During nearby wireless emissions, a weather radar\'s raw detection count stays high in some sectors while rain cells vanish in adjacent range gates. Which front-end counter could flag receiver overload?',
        answer: 'LNA or ADC clipping counters can show saturation coincident with the event.',
      },
      {
        prompt: 'During nearby wireless emissions, a weather radar\'s raw detection count stays high in some sectors while rain cells vanish in adjacent range gates. Which raw measurement can show interference before the FFT stage?',
        answer: 'Inspect the pre-FFT I/Q spectra from a quiet listening interval for interfering energy.',
      },
      {
        prompt: 'During nearby wireless emissions, a weather radar\'s raw detection count stays high in some sectors while rain cells vanish in adjacent range gates. Which configuration evidence helps rule out a coincident processing change?',
        answer: 'Compare processing and calibration configuration hashes for the affected run and a known-good baseline.',
      },
      {
        prompt: 'Co-channel interference invalidates 30 s of dwells during a 600 s harbour watch. What fraction of the watch has valid output?',
        answer: '\\(A=(600-30)/600=0.95\\), or 95.0%.',
      },
      {
        prompt: 'Co-channel interference invalidates 30 s of dwells during a 600 s harbour watch. How should the display identify tracks during the invalid 30 s window?',
        answer: 'Show existing tracks as coasting or degraded, with time since the last valid measurement and growing uncertainty. Invalid dwells supply no new hits.',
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
    summary: 'Keep radio samples, possible echoes, tracks and the test reference in separate data formats. Work out how much data the software must move and how long a slow update can take.',
    intuition: 'A weather report that says “rain” is useless without a place and a time, and tomorrow’s forecast delivered next week is useless as well. Radar software has to pass on what each number means and get it there while it still matters.',
    conceptFigures: {
      'Semantic pipeline boundaries and typed schemas': 'software-four-records',
      'Sustained I/Q throughput and bounded backpressure': 'software-filling-buffer',
      'CPI windows, timestamp age, and p99 tail deadlines': 'software-delay-and-age',
    },
    labPrompt: 'With 64 pulses the usual update takes 60 ms and every update meets the 80 ms deadline. Set Slow updates to 4%. The usual time does not change, but the slowest one in a hundred now takes 100 ms and misses the deadline. Then try 128 pulses and see what collecting the echoes costs by itself.',
    lab: 'pipeline',
    concepts: [
      {
        title: 'Semantic pipeline boundaries and typed schemas',
        text: 'Radar software passes several kinds of record along a chain. They must not be mixed up, so each has its own fixed format, called a schema.\n\n' +
          'A block of samples holds the I/Q readings with their start time and sample rate \\(f_s\\). A detection holds a measured range and direction, the time of that measurement and its uncertainty. A track holds an estimated position and speed, the time the estimate is for, and the time of the last real observation. A truth record holds the known answer from a simulator or a survey. Keep it where the processing cannot read it.\n\n' +
          'A schema also states the units, the coordinate frame and the order of the axes. The next stage should refuse data that lacks them. A range–Doppler map with its axes swapped can look perfectly reasonable, so checking the shape of the array is not enough.',
      },
      {
        title: 'Sustained I/Q throughput and bounded backpressure',
        text: 'Throughput is the amount of data handled each second. The raw rate from a receiver is \\(f_s \\times N_{\\mathrm{ch}} \\times B_{\\mathrm{sample}}\\): samples per second, times channels, times bytes per sample. Several channels easily produce hundreds of megabytes each second.\n\n' +
          'If the next stage is slower, data piles up in a buffer. A larger buffer only delays the moment when it is full. Pushing back on the producer is called backpressure, but a radar cannot pause the echoes. So decide in advance what gives: drop the oldest samples, or send a reduced summary.\n\n' +
          'Count everything that is dropped and mark the gap in the record. A slow screen or disk must never stall the receiver.',
      },
      {
        title: 'CPI windows, timestamp age, and p99 tail deadlines',
        text: 'Latency is the time from the start of an observation to a result that somebody can use. It begins with collecting the pulses, the coherent processing interval (CPI). That takes \\(N/\\mathrm{PRF}\\) for \\(N\\) pulses sent at the pulse repetition frequency (PRF). Processing, waiting in queues, the network and drawing the screen all add to it.\n\n' +
          'The age of a measurement is counted from its own time stamp, often the middle of the CPI, so it differs from the latency. Both differ from the revisit time, the wait until the radar looks at that place again. Keep the original time stamp. Do not replace it with the time of publication.\n\n' +
          'A deadline must hold on bad days too. The median, the middle value, can look healthy while a few updates are very late. Real-time systems therefore check the 99th percentile (p99), the time that 99 of 100 updates stay within. Decide beforehand what happens when a pulse is missing.',
      },
    ],
    questions: [
      {
        prompt: 'An eight-channel polarimetric array samples complex baseband at 25 MS/s per channel with four bytes per complex sample. What raw data rate does it produce?',
        answer: '\\(8\\times25\\times10^6\\times4=800\\,\\mathrm{MB/s}\\) in decimal units, before framing overhead.',
      },
      {
        prompt: 'An eight-channel polarimetric array samples complex baseband at 25 MS/s per channel with four bytes per complex sample. How long does an empty 1.6 GB buffer last if processing removes data at 600 MB/s?',
        answer: 'The 800 MB/s producer exceeds the 600 MB/s consumer by 200 MB/s. A 1,600 MB buffer fills in \\(1{,}600/200=8.0\\,\\mathrm{s}\\) unless the design sheds or reduces data.',
      },
      {
        prompt: 'A Doppler stage collects 64 coherent pulses at 2,000 Hz and waits for the full 64-PRI dwell. DSP, network queueing, and display rendering then take 10 ms, 7 ms, and 11 ms respectively. What is the elapsed time from dwell start to display?',
        answer: 'The dwell is 32 ms and processing adds 28 ms. The elapsed time is 60 ms.',
      },
      {
        prompt: 'A Doppler stage collects 64 coherent pulses at 2,000 Hz and waits for the full 64-PRI dwell. DSP, network queueing, and display rendering then take 10 ms, 7 ms, and 11 ms respectively. How old is the measurement when it appears if its timestamp is the dwell midpoint?',
        answer: 'The midpoint is 16 ms before dwell end, and the later stages take 28 ms. The displayed data age is 44 ms.',
      },
      {
        prompt: 'Why can a queue with only one radar packet still be unhealthy?',
        answer: 'A packet can be seconds old after an upstream stall or timing fault. Queue depth gives no age, so track time since measurement directly.',
      },
      {
        prompt: 'How should a coherent processor handle two missing pulses inside a 64-pulse dwell?',
        answer: 'Explicitly mark the gaps, because the missing pulses break the uniform timing that the standard FFT assumes. Inhibit standard coherent output or use a validated gap-aware estimate with reduced quality.',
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
    summary: 'Test with known answers and repeat recorded runs. Show operators when a reading was made and how much uncertainty it carries.',
    intuition: 'A good map app draws your position as a solid dot while it has a signal. In a tunnel the dot turns pale and a wide circle appears around it. The app is still guessing, but it tells you so. A radar display owes its operator the same.',
    conceptFigures: {
      'The radar software verification pyramid': 'testing-known-answer',
      'Visualizing uncertainty, track age, and bearing frames': ['testing-track-styles', 'testing-two-bearings'],
      'Command-acknowledgment lifecycles and fault quarantine': 'testing-command-states',
    },
    labPrompt: 'A ferry has missed three scans, so its last measurement is 6 s old and the display shows a prediction. Raise Missed scans to 6 and watch the ring grow. Then set the ferry’s turn to 90°. The ferry is now outside the ring. Turn off Mark predictions and ask what an operator would believe.',
    lab: 'pipeline-testing-hmi',
    concepts: [
      {
        title: 'The radar software verification pyramid',
        text: 'Different tests answer different questions, and a dependable system uses several kinds.\n\n' +
          'A unit test checks one step against an answer known beforehand. If the delay doubles, the range must double. An integration test checks that units, scaling and time stamps survive the passage from one stage to the next. A replay feeds an old recording through the software and must give exactly the same result each time, so an old fault can be studied again.\n\n' +
          'Tests with damaged input matter just as much: missing values, a clock that jumps back, packets in the wrong order, an unknown coordinate frame. A second, separately written version can expose a formula that is wrong in both the code and its test. Only a field test adds real propagation and real hardware.',
      },
      {
        title: 'Visualizing uncertainty, track age, and bearing frames',
        text: 'A plot is one detection. A track joins several and predicts between them. An operator must see at once which one a mark is, and how fresh it is. Raw plots, new tracks, confirmed tracks and predicted tracks should differ in shape and line style as well as in colour.\n\n' +
          'Show the time of the last measurement beside the track. An ellipse can show where the object probably is, for example with 95% confidence. Print only as many digits as the uncertainty supports.\n\n' +
          'A bearing also needs its zero. It may be counted from true north, from magnetic north or from the heading of the ship that carries the radar. The label must say which.',
      },
      {
        title: 'Command-acknowledgment lifecycles and fault quarantine',
        text: 'Clicking a button expresses a wish. The radar has not changed yet. A command passes through three states: requested, acknowledged and observed in the data. An acknowledgment may mean only that the message arrived.\n\n' +
          'Trust the change when the samples themselves carry the number of the new configuration. Samples taken during the switch belong to neither setting, so keep them out of both.\n\n' +
          'The same rule covers damaged messages. If a packet has an unknown format or an unknown coordinate frame, set it aside, raise a visible alarm and keep it for study. This is called quarantine. One bad source must not disturb the tracks that are still sound.',
      },
    ],
    questions: [
      {
        prompt: 'Design a golden-data unit test that immediately catches a developer confusing Hz with rad/s (a \\(2\\pi\\) error) or m/s with knots in a monostatic Doppler velocity estimator.',
        answer: 'Inject a deterministic complex tone advancing by \\(\\Delta \\phi = +\\frac{\\pi}{2}\\,\\mathrm{rad}\\) per pulse at \\(\\mathrm{PRF} = 1{,}200\\,\\mathrm{Hz} (f_{D} = + 300\\,\\mathrm{Hz})\\) and \\(\\lambda = 0.05\\,\\mathrm{m}\\), asserting \\(v_{r} = + 7.50\\,\\mathrm{m/s} \\pm 10 ^{-6} \\,\\mathrm{m/s}\\) with explicit unit metadata "m/s" at the module boundary via an independent formula check.',
      },
      {
        prompt: 'A ferry enters a narrow bridge shadow and misses three consecutive 2 s radar scans. How must the harbour operator display present that track at t + 6 s?',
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
    summary: 'Write a requirement with a clear pass test. Identify the echoes and backgrounds it covers, then compare designs within fixed limits on size, weight and power.',
    intuition: '“A comfortable car” cannot be tested. “Four adults, 500 km, no more than one stop” can. Once the needs are written like that, you can see which of them pull against each other, and cross off the cars that fail before you argue about colour.',
    conceptFigures: {
      'Falsifiable requirements and traceability matrices': 'requirement-with-a-test',
      'Logarithmic fourth-root trades across domains': 'requirement-fourth-root',
      'Check hard limits before scoring the remaining designs': 'requirement-screen-first',
    },
    labPrompt: 'The design must reach 45 km and scan within 4 s. Start with 6.5 dB of improvement. The echo is now strong enough for 43.6 km, but the horizon stops the radar at 40 km. Raise the horizon to 60 km, then double the dwell to 16 ms. The range limit is met and the scan limit is broken. Find a design that meets both.',
    lab: 'requirements-trade-budgets',
    concepts: [
      {
        title: 'Falsifiable requirements and traceability matrices',
        text: '“Detect small boats at long range” can neither pass nor fail a test. A requirement that can be tested names the situation, the measurement and the pass mark.\n\n' +
          'For detection, that means the operating mode, the size of the echo and how it varies, the range and directions covered, and the sea or weather behind it. It also means the smallest acceptable probability of detection \\(P_D\\), the largest acceptable probability of false alarm \\(P_{\\mathrm{FA}}\\) in each cell, the rate of false tracks and the longest delay. Say how certain the test result has to be.\n\n' +
          'A traceability matrix is a table that links each requirement to the part of the design that must deliver it, and to the test that will show it. Agree on that evidence at the start, so that nobody has to interpret a result kindly at the end.',
      },
      {
        title: 'Logarithmic fourth-root trades across domains',
        text: 'An echo from a small reflector weakens with the fourth power of range. Better equipment therefore buys range slowly. If thermal noise is the only limit, an improvement of \\(\\Delta_{\\mathrm{dB}}\\) decibels multiplies the greatest range by \\(10^{\\Delta_{\\mathrm{dB}}/40}\\). Three decibels, which is twice the power, add only about 19%. Four add 26%, and ten add 78%.\n\n' +
          'Most changes also cost something elsewhere. More bandwidth gives finer range detail but more data to digitise. A narrower beam gives more gain but takes longer to scan the same sky. A longer coherent processing interval (CPI), the group of pulses handled together, gives finer Doppler but adds delay.\n\n' +
          'The horizon, or rain and sea clutter, may stop the radar before noise does. So compare designs in complete scenarios. A list of separate gains can mislead.',
      },
      {
        title: 'Check hard limits before scoring the remaining designs',
        text: 'Compare each design with each requirement in that requirement’s own units: decibels for the signal margin, milliseconds for delay, watts for power, kilograms for mass. Size, weight and power are often grouped as SWaP. Track heat and cost separately, and count each improvement only once.\n\n' +
          'Some limits are not open to trade. Safety, the licensed band, the power supply, the load a mast can carry and a firm deadline are examples. Remove every design that breaks one of them.\n\n' +
          'Only then score the rest on preferences such as cost or convenience. A weighted average can hide a failed essential. Show the weights to the whole team, so that anyone can see whether a different choice would change the winner.',
      },
    ],
    questions: [
      {
        prompt: 'Upgrading an offshore meteorological buoy radar trims feed losses by 1.5 dB and increases antenna gain by 2.5 dB on transmit and 2.5 dB on receive (+6.5 dB total loop improvement). By what factor does ideal thermal-limited \\(R_{\\mathrm{max}}\\) increase?',
        answer: 'Using \\(\\frac{R_{\\mathrm{max2}}}{R_{\\mathrm{max1}}} = 10 ^{\\frac{\\Delta \\,\\mathrm{dB}}{40}} = 10 ^{\\frac{6.5}{40}} = 10 ^{0.1625} \\approx 1.454\\)× (+45.4% ideal range), valid only while propagation remains free-space thermal-limited rather than horizon- or clutter-limited.',
      },
      {
        prompt: 'An airport surface radar scans 350 beam cells sequentially with 2 ms switching overhead per cell. What revisit time results from an 8 ms dwell?',
        answer: 'The scan takes \\(350(8+2)\\,\\mathrm{ms}=3.50\\,\\mathrm{s}\\).',
      },
      {
        prompt: 'An airport surface radar scans 350 beam cells sequentially with 2 ms switching overhead per cell. What is the revisit penalty of doubling dwell from 8 ms to 16 ms for 3 dB more integration gain?',
        answer: 'Revisit grows from 3.50 s to \\(350(16+2)\\,\\mathrm{ms}=6.30\\,\\mathrm{s}\\), which exceeds a 4.0 s runway update limit. A narrower priority sector or parallel receive beams could reduce the revisit time.',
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
    summary: 'Name where each power measurement is taken and which parts control the instrument. Explain how bench and field checks support calibration, safe operation and hardware replacements.',
    intuition: 'If you weigh yourself with your boots on and a friend does so without, your numbers cannot be compared until you say which. A radar’s readings need the same care: where was this measured, and what was included? The question comes back each time a part is replaced.',
    conceptFigures: {
      'RF reference planes and separated control/timing buses': 'interface-reference-plane',
      'The progressive system verification ladder': 'interface-test-ladder',
      'Configuration baselines, part substitutions, and RF safety': 'interface-swapped-part',
    },
    labPrompt: 'The reflector stands 300 m away, but the radar reports 309 m, because 60 ns of the measured time was spent inside the instrument. Set Delay removed to 60 ns and the report is right. Then fit a new amplifier by raising the delay inside to 80 ns. The old calibration now leaves an error of 3 m.',
    lab: 'interfaces-lifecycle-safety',
    concepts: [
      {
        title: 'RF reference planes and separated control/timing buses',
        text: 'The power of a signal changes at every step through a radio-frequency (RF) chain. A cable takes some away and an amplifier adds gain. A power figure means little until you say where it holds. That chosen place, such as the antenna connector, is the reference plane. Write it down, together with where cable loss and gain are taken out, so that two teams do not correct for the same loss twice.\n\n' +
          'Three kinds of traffic also need separate agreements. One carries the fast stream of samples. One carries commands, such as a change of mode. One carries the shared clock, the calibration and the health readings. A command with a valid time stamp does not prove when the samples were actually taken.\n\n' +
          'Every packet of samples should carry the number of the configuration that produced it. Then a change of waveform in the middle of a scan cannot be mixed unnoticed into one group of pulses.',
      },
      {
        title: 'The progressive system verification ladder',
        text: 'Verification asks whether the instrument meets its requirements. It is built up in steps, because each step can reveal faults that the one before could not.\n\n' +
          'A simulation checks the logic, but it cannot show a reflection from the antenna cover, an unwanted tone in an amplifier or a drift with temperature that nobody modelled. So test single parts first. Then feed known signals into connected parts on the bench. Then test the assembled instrument through its range of temperatures. Finish outdoors, in the conditions that the requirement names.\n\n' +
          'Keep the known inputs. When a later test shows something odd, you can go back a step and check it again. A critical design review (CDR) looks at the design before it is built. Each doubt that it raises becomes an action item, which stays open until test results settle it.',
      },
      {
        title: 'Configuration baselines, part substitutions, and RF safety',
        text: 'Weather, marine and aviation radars stay in service for decades. A configuration baseline is the exact, versioned record of what is installed: the drawings, the antenna pattern, the calibration tables (often called look-up tables, LUT), the software and the safety controls.\n\n' +
          'A replacement amplifier can have the same gain on paper and still differ in noise, in phase, in how it recovers from a strong signal or in how much of the transmitted pulse leaks through. Work out which results the change could affect, repeat those tests and update the record.\n\n' +
          'Safety depends on the installed configuration too. Limits on radio exposure, the switches that stop transmission near people and the stops on a rotating antenna need review by someone qualified for that work.',
      },
    ],
    questions: [
      {
        prompt: 'An airport radar\'s single timing module drives waveform triggers, mixers and ADCs. What architectural risk does this create?',
        answer: 'The clock is a single point of failure. Drift or loss of lock can undermine Doppler coherence, bias range timing and skew measurement timestamps across the system.',
      },
      {
        prompt: 'An airport radar\'s single timing module drives waveform triggers, mixers and ADCs. What telemetry could help detect a timing failure?',
        answer: 'Record phase-lock and holdover status continuously so that a timing unlock can be recognized and localized.',
      },
      {
        prompt: 'An airport radar\'s single timing module drives waveform triggers, mixers and ADCs. How could the radar cross-check its main clock?',
        answer: 'Compare it to an independent disciplined reference to reveal abnormal drift or loss of lock.',
      },
      {
        prompt: 'An airport radar\'s single timing module drives waveform triggers, mixers and ADCs. How should processing handle measurements collected while the clock is unlocked?',
        answer: 'Quarantine those measurement epochs so downstream consumers can exclude invalid timing data.',
      },
      {
        prompt: 'Why cannot a single clear-weather test pass against a towed metal calibration sphere verify a requirement of "\\(P_{D} \\ge 0.90\\) on small wooden boats in Sea State 3"?',
        answer: 'One cooperative sphere pass in calm air verifies boresight pointing and free-space link arithmetic, but provides zero statistical sample size for fluctuating wooden-hull RCS, sea-clutter tails, multipath lobing, or rain attenuation.',
      },
      {
        prompt: 'What concrete evidence is required to close an open critical design review (CDR) action item on phased-array beam-pointing drift across −20 °C to +50 °C outdoor operation?',
        answer: 'Before-and-after calibrated chamber or far-field beacon measurements across the full specified temperature range, frequency band, and scan angles—reporting pointing bias, sidelobe growth, drift intervals, and updated calibration look-up table (LUT) uncertainty—rather than a slide-deck assertion.',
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
    summary: 'Simulate echoes from several reflectors and keep the simulated answer separate from the detector. Decide what repeated trials can establish about rare false alerts.',
    intuition: 'Roll a die 10 times and see no six. Is the die broken, or were you unlucky? Seeing nothing is weak evidence until you have looked often enough. For an event that should happen once in a million, “often enough” is a very large number.',
    conceptFigures: {
      'Coherent baseband echo synthesis': 'synthesis-two-echoes',
      'Keep the simulator’s answer separate from the detector': 'synthesis-answer-key',
      'Rare-event sample sizes and conditional reporting': ['synthesis-rule-of-three', 'synthesis-pooled-rate'],
    },
    labPrompt: 'The requirement allows one false alert in a million cells. After 2 million cells none has been seen, but the upper limit is still 1.5 in a million, so the requirement is not yet shown. Continue to 4 million. Then choose 1 in 10 million and run to the end. Decide whether more trials would help.',
    lab: 'evidence',
    concepts: [
      {
        title: 'Coherent baseband echo synthesis',
        text: 'A simulated echo starts from the transmitted pulse \\(s_{\\mathrm{tx}}(t)\\). For each reflector \\(i\\) at range \\(R_i\\), the program makes a copy that is delayed by \\(2R_i/c\\), scaled by a strength \\(a_i\\) and turned by the phase \\(-4\\pi R_i/\\lambda\\). It adds all the copies and then the receiver noise \\(n(t)\\):\n\n' +
          '\\[s_{\\mathrm{rx}}(t) = \\sum_i a_i\\, s_{\\mathrm{tx}}\\!\\left(t - \\frac{2R_i}{c}\\right) e^{-j4\\pi R_i/\\lambda} + n(t)\\]\n\n' +
          'The factor \\(e^{-j\\ldots}\\) is the standard way to write a turn in phase. Keeping the phase through the whole calculation is what makes the simulation coherent.\n\n' +
          'It matters because two echoes that arrive together may add or cancel, depending on their phases. Adding only their powers would hide that. The change of phase from pulse to pulse is also what carries the Doppler information.',
      },
      {
        title: 'Keep the simulator’s answer separate from the detector',
        text: 'The simulator knows where everything is. That knowledge is called the truth, and it is the answer key. Give the detector and tracker only the readings that a real instrument would have delivered. Send the truth directly to the program that does the scoring, and use it only after the run.\n\n' +
          'Small leaks can flatter the result. A detector that is told the exact noise level, or a tracker that is told which echo belongs to which ship, has been given part of the answer.\n\n' +
          'Check each part against cases with a known result. With no reflectors, only noise should remain. A longer delay \\(\\Delta\\tau\\) must move the range by \\(c\\,\\Delta\\tau/2\\). Doubling the range of a small reflector must weaken its echo by 12 dB.',
      },
      {
        title: 'Rare-event sample sizes and conditional reporting',
        text: 'A Monte Carlo study repeats a simulation with fresh random numbers and counts what happens. A seed is the starting number of the random generator. A fixed seed repeats exactly the same run, which is good for finding faults. To estimate how often something happens, use many independent runs.\n\n' +
          'Rare events need very many. If nothing went wrong in \\(n\\) independent trials, the true rate could still be as high as about \\(3/n\\). This is the rule of three, and it holds with 95% confidence. To show directly that false alarms happen in at most one cell in a million, you need about three million noise-only cells without a single one.\n\n' +
          'An average can hide the case that matters. If most trials are easy, the overall rate looks good even when small boats near rough water are missed. Report the hard conditions separately.',
      },
    ],
    questions: [
      {
        prompt: 'An X-band coherent simulator uses 3.0 cm wavelength and places a buoy at nominal range 15.00000 km. What is the nominal round-trip delay?',
        answer: '\\(\\tau=2(15{,}000\\,\\mathrm{m})/(3.00\\times10^8\\,\\mathrm{m/s})=100.0\\,\\mathrm{\\mu s}\\).',
      },
      {
        prompt: 'An X-band coherent simulator uses 3.0 cm wavelength and places a buoy at nominal range 15.00000 km. What two-way carrier-phase change results when the buoy\'s range grows by 7.5 mm between pulses?',
        answer: 'The delay changes by just 50 ps, but the carrier phase changes by \\(-4\\pi(0.0075)/0.03=-\\pi\\,\\mathrm{rad}\\) (−180°) in the lesson\'s convention.',
      },
      {
        prompt: 'A noise-only simulation observes zero false alarms in 2,000,000 independent cells. What approximate one-sided 95% upper bound does this give for the per-cell probability?',
        answer: 'The rule of three gives \\(p_{95}\\approx3/(2\\times10^6)=1.5\\times10^{-6}\\).',
      },
      {
        prompt: 'A noise-only simulation observes zero false alarms in 2,000,000 independent cells. Can the run certify a per-cell false-alarm limit of \\(10^{-7}\\) at 95% confidence?',
        answer: 'No. The upper bound is about \\(1.5\\times10^{-6}\\), 15 times the limit. The same zero-event method would need about 30 million independent trials, or a separately validated rare-event estimator could be used.',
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
    summary: 'Distinguish variation between runs, uncertain inputs, and limits of the model itself. Use that distinction to decide what to measure and test.',
    intuition: 'You weigh a parcel ten times and the readings differ a little. Ten more readings steady the average. But if the scale starts at 200 g instead of zero, a thousand readings will not tell you. Only a known weight will.',
    conceptFigures: {
      'Separate three sources of uncertainty': 'uncertainty-three-kinds',
      'Sensitivity elasticities and measurement investment': 'uncertainty-what-matters',
      'Layered credibility: replay, bench cables, and HIL': 'uncertainty-test-layers',
    },
    labPrompt: 'With 5 runs the averages of the model and the bench are 7.5 m apart. Raise Runs to 200. The gap settles near 9 m and does not close. Then switch on Add the delay to the model. What closed the gap, more runs or better knowledge?',
    lab: 'uncertainty-discrepancy-hil',
    concepts: [
      {
        title: 'Separate three sources of uncertainty',
        text: 'Three things can make a prediction miss, and each needs a different remedy.\n\n' +
          'Some results vary from run to run, as thermal noise does. This is called aleatory uncertainty. More trials describe it better.\n\n' +
          'Some inputs are fixed but poorly known, such as the actual rain rate or the offset of a calibration. This is epistemic uncertainty. A better measurement of the input reduces it.\n\n' +
          'And some processes are missing from the model altogether, such as an amplifier that overloads. This is structural discrepancy. More random trials cannot repair a missing process. Somebody has to notice it by comparing the model with the world.',
      },
      {
        title: 'Sensitivity elasticities and measurement investment',
        text: 'Which input deserves a careful measurement? Change each input a little and watch how much the result moves. The ratio of the two percentage changes is called the elasticity.\n\n' +
          'For a radar limited only by thermal noise, the greatest range \\(R_{\\max}\\) depends on the fourth root of the radar cross section \\(\\sigma\\), so its elasticity is one quarter. A cross section 40% larger gives only about 8.8% more range. An 81-fold increase gives three times the range.\n\n' +
          'The best candidate for measurement is an input that is both uncertain and influential. Test a wide spread too, because a small change can matter greatly near a limit such as the horizon.',
      },
      {
        title: 'Layered credibility: replay, bench cables, and HIL',
        text: 'Different test setups contain different pieces of reality.\n\n' +
          'A replay runs recorded I/Q samples through the software. The clutter is real, but the recording cannot react to new hardware. A bench test sends a known signal through a cable or delay line into the real receiver. It isolates errors of timing and level. It can also overload the first stage of the receiver, the low-noise amplifier (LNA), on purpose.\n\n' +
          'In a hardware-in-the-loop (HIL) test, a simulator feeds the real equipment and changes the scene as time goes on. That exercises real clocks, real overload and real deadlines, inside a shielded setup.\n\n' +
          'Only outdoor tests add the real site, the real antenna position and the weather. Name the conditions in which each result was obtained. The result holds for those.',
      },
    ],
    questions: [
      {
        prompt: 'An upgrade raises a navigation buoy\'s radar cross section from 0.5 m² to 40.5 m². By what factor would ideal free-space detection range grow if thermal noise sets the threshold?',
        answer: 'RCS increases by a factor of 81. The radar equation gives a range factor of \\(81^{1/4}=3\\).',
      },
      {
        prompt: 'An upgrade raises a navigation buoy\'s radar cross section from 0.5 m² to 40.5 m². What environmental condition could prevent that ideal increase in range?',
        answer: 'The radar horizon or terrain can block the buoy even with a stronger return. Heavy sea clutter can also set the useful range regardless of thermal noise.',
      },
      {
        prompt: 'A digital twin passes noiseless numerical tests, but a calibrated bench delay loop measures a repeatable +9.0 m range offset. What likely measurement-chain defect explains the offset?',
        answer: 'A +9.0 m offset means about 60 ns of additional round-trip delay. Check for an uncalibrated hardware or filter delay between the chosen reference plane and the ADC timing origin.',
      },
      {
        prompt: 'A digital twin passes noiseless numerical tests, but a calibrated bench delay loop measures a repeatable +9.0 m range offset. How should the bench timing offset be corrected?',
        answer: 'Measure and document the hardware delay across operating modes, then correct it as a calibration parameter. Keep the independent reference values intact.',
      },
      {
        prompt: 'Why can neither pure software Monte Carlo nor recorded I/Q software replay alone validate how a newly selected low-noise amplifier (LNA) behaves when a tugboat passes 150 m from the antenna?',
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
    summary: 'Turn a paper’s claim into a test you can run. Identify which parts come from equations, simulations or real measurements, and reproduce a known comparison first.',
    intuition: '“Now 15% better!” says the label. Better than what, measured how, and 15% of what? The same three questions work for a washing powder and for a scientific paper.',
    conceptFigures: {
      'Auditing a research claim ledger': 'claims-two-readings',
      'Theoretical, simulated, and experimental tiers': 'claims-three-kinds',
      'Baseline-first numerical reproduction': 'claims-baseline-first',
    },
    labPrompt: 'A paper claims 15% better detection with false alarms at one in 100,000. With a baseline of 70%, that could mean 85% or 80.5%. Set the baseline to 30% and see the two readings move apart. Then look at the test: 25,000 noise cells should give only 0.25 false alarms. Raise the number until the claim could be checked.',
    lab: 'research-claims-reproduction',
    concepts: [
      {
        title: 'Auditing a research claim ledger',
        text: 'Before you rely on a headline result, write down what it rests on. Which quantity was measured, and in which units? Compared with which baseline? On which scenes, with how many trials, and at which false alarm probability \\(P_{\\mathrm{FA}}\\)? How large is the uncertainty?\n\n' +
          'Percentages need special care. If the probability of detection \\(P_D\\) rises from 0.50 to 0.58, it has gained 8 percentage points, which is a relative gain of 16%. Both figures are correct, and they sound very different.\n\n' +
          'Then ask what result would show that the authors’ explanation is wrong. If nothing could, the claim has not really been tested.',
      },
      {
        title: 'Theoretical, simulated, and experimental tiers',
        text: 'Three kinds of work support three kinds of statement.\n\n' +
          'A derivation shows what follows if its assumptions hold, for example that the noise is additive white Gaussian noise (AWGN), which is independent from sample to sample. A simulation shows how a model behaves with the clutter and noise that somebody programmed. An experiment shows what one real instrument did, at one site, on certain days.\n\n' +
          'Each is valuable, and none can stand in for another. A curve from a simulation is not a guarantee for service at sea. Write the kind of evidence beside the result, so that a reader can see which questions are still open.',
      },
      {
        title: 'Baseline-first numerical reproduction',
        text: 'To check a new method, first reproduce the old one. Program a simple, well-known baseline, such as a matched filter followed by a detector with a cell-averaging constant false-alarm rate (CA-CFAR). Compare its receiver operating characteristic (ROC), a curve of echoes found against false alarms, with the textbook one.\n\n' +
          'Small choices cause real differences. One author smooths the pulses with a window before the Fourier transform and another does not. They may count noise differently, for example by leaving out the equivalent noise bandwidth (ENBW) of the window, or use different numbers of cells around the one under test.\n\n' +
          'If the baseline disagrees and you cannot say why, that error may be larger than the improvement you want to judge. Save the settings, the seed and the figures, so that a colleague can repeat the comparison.',
      },
    ],
    questions: [
      {
        prompt: 'A paper reports “15% higher detection probability” at a false-alarm probability of \\(10^{-5}\\), using 25,000 simulated noise-only cells. What ambiguity remains in the reported detection gain?',
        answer: 'A 15 percentage-point gain takes detection probability 0.70 to 0.85, while 15% relative improvement takes 0.70 to 0.805. The paper should also state whether SNR and coherent dwell were comparable.',
      },
      {
        prompt: 'A paper reports “15% higher detection probability” at a false-alarm probability of \\(10^{-5}\\), using 25,000 simulated noise-only cells. Why are the 25,000 noise-only cells inadequate to establish the false-alarm probability directly?',
        answer: 'The expected false-alarm count is 0.25. Even with zero observed, the approximate 95% upper bound is \\(3/25{,}000=1.2\\times10^{-4}\\), too high to validate the claimed operating point.',
      },
      {
        prompt: 'Why can two authors implement "16-cell CA-CFAR after a 64-pulse FFT" on the same I/Q dataset and obtain noticeably different receiver operating characteristic (ROC) curves?',
        answer: 'Differences in slow-time windowing (rectangular vs. Hann equivalent noise bandwidth, ENBW), magnitude-versus-square-law power input to CFAR, number of guard cells around oversampled range peaks, edge-cell wrapping rules, or SNR reference definition shift both target sidelobes and threshold calibration.',
      },
      {
        prompt: 'When your independent code matches a paper’s closed-form equation for additive white Gaussian noise (AWGN) to 0.003 in \\(P_{D}\\) but falls 6 dB short on its sea-clutter figure because sea-clutter parameters were omitted, how do you summarize reproduction?',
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
    summary: 'Change one part of a method and compare both versions on the same scenes. Check whether the test set gives away answers and report what the comparison can support.',
    intuition: 'If you change the flour, the oven and the baking time at once and the bread improves, you do not know what helped. Change one thing, bake two loaves from the same dough, and you will. Comparing radar methods calls for the same patience.',
    conceptFigures: {
      'Paired scenes and single-component ablations': ['ablation-paired-scenes', 'ablation-one-change'],
      'Spotting publication failure modes': 'ablation-empty-guess',
      'Traceable figure captions and professional ethics': 'ablation-honest-caption',
    },
    labPrompt: 'With 20% hard scenes the new method wins on average, 87.4% to 86.6%. Look at the bars: on hard scenes it finds far less than the old one. Raise the share of hard scenes to 40%. The winner changes, although neither method did.',
    lab: 'ablations-scientific-reporting',
    concepts: [
      {
        title: 'Paired scenes and single-component ablations',
        text: 'Some scenes are easier than others. If two methods run on different scenes, their difference mixes the method with the luck of the draw. So run both on the same scenes with the same random numbers, and look at the difference scene by scene. These are paired scenes.\n\n' +
          'An ablation study changes one part at a time: only the filter, only the detector or its constant false-alarm rate (CFAR) threshold, only the tracker. Everything else stays fixed. If parts are likely to affect each other, plan a comparison that also tests them together.\n\n' +
          'Report the spread of the differences and not only their average. One large gain can hide several small losses.',
      },
      {
        title: 'Spotting publication failure modes',
        text: 'Some mistakes appear again and again in published comparisons.\n\n' +
          'Data can leak: recordings from the same day or the same route appear both in the set used for tuning and in the set used for testing. A test can be too kind, with smooth noise in place of the spiky echoes of a real city or sea. Scenes can be picked after the results are known, failed runs can be left out, and a baseline can be tuned with less care than the new method.\n\n' +
          'Accuracy can mislead by itself. If 99.8% of the cells in a scene are empty, a program that always answers “empty” is right 99.8% of the time and finds nothing. Ask how many real objects there were, and how many were found.',
      },
      {
        title: 'Traceable figure captions and professional ethics',
        text: 'A reader should be able to judge a figure from its caption. State the quantity and its units, the scenes, whether the data was simulated or measured, the number of independent trials, the baseline and how the uncertainty was worked out. A receiver operating characteristic (ROC) curve plots echoes found against false alarms, so its caption must also say what counts as one trial for each.\n\n' +
          'A figure can mislead even when every plotted value is correct. A cut axis, a missing baseline or a single chosen scene can make a result look more general than it is.\n\n' +
          'Keep what was measured apart from what you conclude. Remove personal details from recordings of real traffic. If the evidence is not enough, say so.',
      },
    ],
    questions: [
      {
        prompt: 'A new radar pipeline changes the clutter filter, CFAR scheme, and tracker at once, then improves track continuity by nine percentage points over the original. Why doesn\'t this comparison identify the neural clutter filter\'s contribution?',
        answer: 'The three changes are confounded. The observed gain could come from any changed stage or their interaction.',
      },
      {
        prompt: 'A new radar pipeline changes the clutter filter, CFAR scheme, and tracker at once, then improves track continuity by nine percentage points over the original. What experiment would isolate the neural clutter filter\'s contribution?',
        answer: 'Swap only the neural filter into the baseline, then compare the full system with and without that filter. Use identical held-out scenes at a matched false-alarm rate and report processing latency.',
      },
      {
        prompt: 'In a harbour drone/bird monitor where 99,800 of every 100,000 range–Doppler cells contain only background clutter, an uncalibrated classifier scores 99.80% cell accuracy. What single check exposes whether it works?',
        answer: 'Inspect positive-class recall \\((P_{D})\\) and false-alarm rate per scan via the full confusion matrix: a dummy classifier that predicts "background" 100% of the time achieves 99.80% cell accuracy while missing every single target \\((P_{D} = 0 \\%)\\).',
      },
      {
        prompt: 'An engineering design review uses a detector receiver operating characteristic (ROC) figure to compare two pipelines. What rate definitions belong in the ROC caption?',
        answer: 'Define probability of detection and probability of false alarm at the reported operating point and say whether each is measured per cell or per scan.',
      },
      {
        prompt: 'An engineering design review uses a detector ROC figure to compare two pipelines. What processing information belongs in the ROC caption?',
        answer: 'State the SNR reference plane, waveform and coherent dwell settings. Report the matched configuration used to compare the pipelines and document differences.',
      },
      {
        prompt: 'An engineering design review uses a detector ROC figure to compare two pipelines. What count information belongs with the ROC estimates?',
        answer: 'Report target-present and noise-only trial counts and the populations each represents, so the false-alarm and detection rates have interpretable denominators.',
      },
      {
        prompt: 'An engineering design review uses a detector ROC figure to compare two pipelines. How should uncertainty in the ROC estimates be shown?',
        answer: 'Include the interval method and uncertainty at the reported operating points, especially for sparse false-alarm counts.',
      },
      {
        prompt: 'An engineering design review uses a detector ROC figure to compare two pipelines. What provenance should accompany the ROC figure?',
        answer: 'Identify the target cross section and fluctuation model, clutter model or field dataset. Record the baseline code version, reproducible configuration, and seed or run reference.',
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
    summary: 'Set pass conditions for a synthetic civil scene before running it. Check distance and motion estimates in a noise-free case before trying difficult cases.',
    intuition: 'Before trusting a new kitchen scale, you put a one-kilogram weight on it. You know the answer beforehand, so any difference belongs to the scale. In this lesson the echo of a launch at a known range and speed is that weight.',
    conceptFigures: {
      'Pre-declared scenario contracts prevent overfitting': 'capstone-frozen-plan',
      'Deterministic verification of the range–Doppler chain': 'capstone-late-samples',
      'Deliberate stress cases and replay archiving': 'capstone-speed-wrap',
    },
    lab: 'capstone-echo-chain',
    labPrompt: 'A launch stands at 12 km and approaches at 20 m/s. The radar can only tell speeds between −15 and +15 m/s, so it reports about −10. Set the speed to 10 m/s and the report is right to within one cell. Halve the number of pulses and watch the speed cells double in size. Then set Samples late to 4 and find the 30 m range error.',
    concepts: [
      {
        title: 'Pre-declared scenario contracts prevent overfitting',
        text: 'This capstone builds a complete radar in software for a made-up stretch of coast. The first step is to write down what counts as success, before anything is tuned.\n\n' +
          'This scenario contract lists the area covered, the boats and how they move, the weather and the shoreline behind them, the time allowed for processing and the pass mark for each test. It also says which parts are simulated and have never met real hardware.\n\n' +
          'Keep two sets of scenes. Use one to build and tune. Lock the other away until the final test. A method that has been adjusted to the test scenes themselves may work on nothing else, which is called overfitting.',
      },
      {
        title: 'Deterministic verification of the range–Doppler chain',
        text: 'Start without noise, with one reflector whose range and speed you chose. Work out by hand where its peak must appear, and then look.\n\n' +
          'Range comes first. A pulse of bandwidth \\(B\\) separates ranges that differ by \\(\\Delta R = c/(2B)\\). Pulses sent at the repetition frequency \\(\\mathrm{PRF}\\) allow ranges up to \\(R_u = c/(2\\,\\mathrm{PRF})\\) before an echo overlaps the next pulse.\n\n' +
          'Speed comes from a group of \\(N\\) pulses, which takes \\(T_{\\mathrm{CPI}} = N/\\mathrm{PRF}\\) to collect. With wavelength \\(\\lambda\\), speeds are clear up to \\(v_N = \\lambda\\,\\mathrm{PRF}/4\\) in either direction. The speed cells are \\(\\Delta v = \\lambda\\,\\mathrm{PRF}/(2N)\\) wide.\n\n' +
          'A peak in the wrong cell points to a specific fault. One cell off suggests counting from one instead of zero. Several cells off suggest a filter delay that nobody took away. A speed with the wrong sign suggests a swapped convention.',
      },
      {
        title: 'Deliberate stress cases and replay archiving',
        text: 'Then test the cases that ought to be difficult. Include a boat faster than the largest unambiguous speed \\(v_N\\), a weak echo beside a bright harbour wall, a very slow boat near the notch that removes still clutter, a missing pulse and an overloaded receiver.\n\n' +
          'Some of these will give wrong values, and that is acceptable if the error is predictable and marked. A speed that wraps to a known wrong value can be recognised. One that is silently altered cannot.\n\n' +
          'Keep the settings, the seed, the raw samples and the reason for each failure. A failed case is worth a great deal when a colleague can run it again and see whether a repair worked.',
      },
    ],
    questions: [
      {
        prompt: 'A 10 GHz civil coastal radar with 3.0 cm wavelength transmits 20 MHz chirps, a 2,000 Hz pulse repetition frequency, and a 64-pulse coherent dwell. What is the nominal compressed range resolution?',
        answer: '\\(\\Delta R\\approx c/(2B)=(3.00\\times10^8)/(40\\times10^6)=7.50\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'A 10 GHz civil coastal radar with 3.0 cm wavelength transmits 20 MHz chirps, a 2,000 Hz pulse repetition frequency, and a 64-pulse coherent dwell. What is the conventional unambiguous range?',
        answer: '\\(R_u=c/(2\\,\\mathrm{PRF})=(3.00\\times10^8)/4{,}000=75.0\\,\\mathrm{km}\\).',
      },
      {
        prompt: 'A 10 GHz civil coastal radar with 3.0 cm wavelength transmits 20 MHz chirps, a 2,000 Hz pulse repetition frequency, and a 64-pulse coherent dwell. How long is the coherent processing interval?',
        answer: '\\(T_{\\mathrm{CPI}}=N/\\mathrm{PRF}=64/(2{,}000\\,\\mathrm{Hz})=32.0\\,\\mathrm{ms}\\).',
      },
      {
        prompt: 'A 10 GHz civil coastal radar with 3.0 cm wavelength transmits 20 MHz chirps, a 2,000 Hz pulse repetition frequency, and a 64-pulse coherent dwell. What is the unambiguous signed radial velocity span?',
        answer: 'The limiting magnitude is \\(\\lambda\\,\\mathrm{PRF}/4=(0.03)(2{,}000)/4=15.0\\,\\mathrm{m/s}\\), giving a span from −15 to +15 m/s with one endpoint excluded.',
      },
      {
        prompt: 'A 10 GHz civil coastal radar with 3.0 cm wavelength transmits 20 MHz chirps, a 2,000 Hz pulse repetition frequency, and a 64-pulse coherent dwell. What is the Doppler velocity-bin spacing?',
        answer: '\\(\\Delta v=\\lambda\\,\\mathrm{PRF}/(2N)=(0.03)(2{,}000)/(2\\times64)=0.46875\\,\\mathrm{m/s}\\), about 0.47 m/s per bin.',
      },
      {
        prompt: 'In a 10 GHz coastal radar with 3.0 cm wavelength and a 2,000 Hz pulse repetition frequency, a pilot launch approaches radially at +20.0 m/s. What is the true Doppler frequency?',
        answer: '\\(f_D=2v_r/\\lambda=2(+20.0)/0.03\\approx+1{,}333.3\\,\\mathrm{Hz}\\).',
      },
      {
        prompt: 'In a 10 GHz coastal radar with 3.0 cm wavelength and a 2,000 Hz pulse repetition frequency, a pilot launch approaches radially at +20.0 m/s. What apparent radial velocity results in a single-PRF slow-time FFT?',
        answer: 'The true +1,333.3 Hz exceeds the +1,000 Hz Nyquist boundary and wraps to −666.7 Hz. The apparent velocity is \\((-666.7)(0.03)/2=-10.0\\,\\mathrm{m/s}\\), meaning outbound in this convention.',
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
    summary: 'Check the detector, tracker and display together. Explain which tests passed, which findings need more evidence and which risks still apply.',
    intuition: 'A car with perfect brakes, lights and steering but one bald tyre does not pass its inspection on average. Every essential item has to pass. And if the inspector could not check the brakes, the answer is not “probably fine”.',
    conceptFigures: {
      'End-to-end detector, tracker, and HMI integration': 'acceptance-time-stamp',
      'Pass only when each required check passes': 'acceptance-six-gates',
      'Critical design review and explicit validity limits': 'acceptance-known-limits',
    },
    labPrompt: 'Five checks pass, but coverage is 92% where 95% is needed, so the decision is Hold. Raise the coverage to 95% and the review can accept. Now cut the detection trials to 100. The measured rate is still 93%, but its lower limit falls below 90%. That check is open, which is different from failed.',
    lab: 'capstone-acceptance-review',
    concepts: [
      {
        title: 'End-to-end detector, tracker, and HMI integration',
        text: 'First show that the detector, the tracker and the display each work alone. Compare the detector with a simple fixed threshold, above all along the coastline. Test the tracker with boats that cross and with scans that go missing.\n\n' +
          'Then run the whole chain and compare it with the known scene. Good marks for each part do not prove that the meaning survives between them. If the display puts the current time on an old position, every part before it may be correct and the operator is still misled.\n\n' +
          'Follow one measurement from end to end. Its time stamp and its uncertainty must arrive unchanged.',
      },
      {
        title: 'Pass only when each required check passes',
        text: 'Each requirement has its own pass mark, written down in advance: the probability of detection \\(P_D\\), the probability of false alarm \\(P_{\\mathrm{FA}}\\), the errors in position and speed, the age of the display and the coverage.\n\n' +
          'These marks are not averaged. Every essential check must pass. If one fails, the decision is Hold.\n\n' +
          'For rates, compare the pass mark with the limit of the confidence interval as well as with the measured value. A rate of 93% from a hundred trials could easily come from a radar that manages only 88%. Such a check has not failed. It is open, and it needs more trials. A review says which of the two applies, so that the team knows whether to repair or to measure.',
      },
      {
        title: 'Critical design review and explicit validity limits',
        text: 'A design review invites colleagues to find what is wrong. It is not a presentation of successes. Show the failed tests too, and give each remaining risk an owner.\n\n' +
          'State where the results hold: which coverage, which weather, which kinds of motion, how many trials. Then state what lies outside. This prototype exists only in software. Overload in a real amplifier, reflections at a real site and the approval of a safety authority all remain open.\n\n' +
          'A recommendation should follow from what was observed. If it reaches beyond that, say so and name the test that would close the gap.',
      },
    ],
    questions: [
      {
        prompt: 'A capstone run meets its \\(P_{D}\\) (93.0%, lower 95% CI \\(91.2 \\% \\ge 90 \\%\\)), \\(P_{\\mathrm{FA}}\\) (\\(\\frac{2}{100{,}000}\\), upper 95% CI \\(7.2 \\times 10 ^{-5} \\le 10 ^{-4}\\)), position \\(\\mathrm{RMSE} (11.8\\,\\mathrm{m} \\le 15\\,\\mathrm{m})\\), velocity \\(\\mathrm{RMSE} (1.2\\,\\mathrm{m/s} \\le 2\\,\\mathrm{m/s})\\), and p99 UI age \\((92\\,\\mathrm{ms} \\le 100\\,\\mathrm{ms})\\) gates, but valid coastline coverage reaches 92% against a gate of \\(\\ge 95\\%\\). What review decision follows from the gate results?',
        answer: 'Decision: HOLD. Hard acceptance requirements are conjunctive rather than averaged; failing the \\(\\ge 95 \\%\\) coverage gate requires documenting the coastline clutter-edge loss, assigning an owner to fix the detector/clutter handling, and re-running the full seeded verification suite.',
      },
      {
        prompt: 'Why must a capstone fail system acceptance if its internal Kalman tracker meets every RMSE target while the web UI re-stamps cached track coordinates with the current wall clock during a 5 s packet outage?',
        answer: 'System correctness spans sensor-to-human interpretation: presenting 5-second-old predictions as fresh live observations conceals growing position uncertainty and violates data-provenance integrity.',
      },
      {
        prompt: 'The team is preparing evidence for the final review of a civil coastal radar prototype. What artifact makes every requirement auditable against a verification result?',
        answer: 'A requirements-to-verification traceability matrix links each criterion to its procedure, run result and evidence.',
      },
      {
        prompt: 'The team is preparing evidence for the final review of a civil coastal radar prototype. What evidence makes the numerical derivation independently reproducible?',
        answer: 'Include the derivation and versioned configuration and seed manifests for the reviewed runs.',
      },
      {
        prompt: 'The team is preparing evidence for the final review of a civil coastal radar prototype. What deterministic test can separate an echo-chain calculation error from a random simulation effect?',
        answer: 'Use a noiseless fixture with analytically known round-trip delay and Doppler, then compare each result against its expected value.',
      },
      {
        prompt: 'The team is preparing evidence for the final review of a civil coastal radar prototype. What statistical evidence supports a detection claim at clutter edges?',
        answer: 'Use seeded Monte Carlo trials to estimate detection and false-alarm probabilities with uncertainty bounds across the affected scenes.',
      },
      {
        prompt: 'The team is preparing evidence for the final review of a civil coastal radar prototype. What results help assess the tracker when civil traffic paths cross?',
        answer: 'Include position and velocity RMSE, estimation consistency and ID-switch measurements for the defined crossing scenarios.',
      },
      {
        prompt: 'The team is preparing evidence for the final review of a civil coastal radar prototype. What evidence tests whether an operator can rely on the display during delays?',
        answer: 'Include measured p99 throughput and latency, plus a fault test showing how the interface displays ageing or stale tracks.',
      },
      {
        prompt: 'The team is preparing evidence for the final review of a civil coastal radar prototype. What record makes the review\'s assurance limits visible?',
        answer: 'Maintain a residual-risk and simulation-boundary register that connects each unresolved limitation to the decision it affects.',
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
