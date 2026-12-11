import { lesson, reading } from './lesson.js';
import { source } from './sources.js';

export const detection = [
  reading({
    id: 'detection-overview',
    title: 'From light to a reading',
    summary: 'Trace what a light detector converts and what its readout reports.',
    prerequisites: ['waves-and-photons', 'transport-overview'],
    concepts: [
      ['Two instruments, two readings', 'The same optical pulse reaches two instruments. One reports a steady value and the other shows a changing trace. A photodetector turns incident light into a measurable output. A photodiode is a semiconductor detector that uses absorbed photons to create charge carriers that can contribute to a current. A readout circuit converts or stores that current so later electronics can measure it.'],
      ['Ask what would change the measurement', 'A detector lets some wavelengths pass or absorbs them too weakly to give a useful reading. Electronics may follow slow variations and smooth out fast ones. Very weak signals can disappear among random variations, and strong signals can exceed the range of the detector or its electronics. These are separate reasons for losing information.'],
    ],
    sources: [source.photodiodes, source.communications],
  }),
  lesson({
    id: 'photodiode-response',
    title: 'Predict an optical receiver reading',
    summary: 'Convert optical power to current and distinguish linear response, bandwidth and clipping.',
    prerequisites: ['detection-overview', 'waves-and-photons'],
    relevance: 'Optional refresher on [tracing a sensor output through its readout](#course/electrical-engineering-fundamentals/from-sensor-to-reading).',
    concepts: [
      ['Determine the current from the incoming power', 'A photodiode readout follows a calibrated lamp at moderate levels and flattens at the top of its range. The external quantum efficiency is the fraction of incident photons that produce collected electron–hole pairs before internal gain. Responsivity is the photocurrent gained per watt of incident optical power. For monochromatic light and a device with unity internal gain, $$\\mathcal R=\\eta q_e\\lambda_0/(hc),\\qquad I=\\mathcal RP.$$ The responsivity $\\mathcal R$ is in A/W, the external quantum efficiency $\\eta$ is a fraction, and $q_e=1.602176634\\times10^{-19}$ C is the magnitude of electron charge. The vacuum wavelength $\\lambda_0$ is in metres, $h$ in J·s and $c$ in m/s. The photocurrent $I$ is in amperes and $P$ is incident power in watts. Use a responsivity measured at the relevant wavelength.'],
      ['Current passes through a measurement chain', 'A transimpedance amplifier converts current to voltage, with gain specified in volts per ampere. A steady input can produce a linear reading while the same detector smooths a rapidly modulated input. Signal bandwidth is the frequency range over which the receiver retains enough response. Junction capacitance, transit time of charge and readout filtering all can limit it. Spectral response tells you how the detector responds to different optical wavelengths, while electrical bandwidth tells you how fast its output follows changes.'],
      ['Select a useful operating region', 'A p–i–n photodiode has an intrinsic region between p-type and n-type layers and can offer fast linear detection. An avalanche photodiode adds internal multiplication and its associated fluctuations. A detector operated to count separate photon arrivals has its own dark counts and dead time, a recovery interval during which it can miss events. At the other extreme, saturation limits linear response in the detector or readout. The virtual lab clips equivalent photocurrent at a fixed readout ceiling.'],
    ],
    example: ['Use a calibrated responsivity', 'A synthetic receiver has 0.40 A/W responsivity at 632.8 nm. At 1.0 µW its current above the dark baseline is $0.40\\,\\mathrm{A/W}\\times10^{-6}\\,\\mathrm W=0.40\\,\\mathrm{\\mu A}$. At 30 µW the linear prediction is 12 µA, above the 10 µA readout ceiling. The measured-equivalent readout then stays near 10 µA in the lab model. Dividing that clipped value by responsivity would underestimate the input.'],
    practice: [
      ['A synthetic linear receiver has responsivity 0.40 A/W. What photocurrent corresponds to 8 µW?', 'Multiply by responsivity to get 3.2 µA, provided the detector and electronics remain in range.'],
      ['A different detector has fast electrical response but poor responsivity at the chosen wavelength. What does speed alone tell you about signal amplitude?', 'It tells you how well changes in time are followed. Photocurrent depends on wavelength-specific responsivity and received power.'],
    ],
    lab: 'detector',
    labPrompt: 'Raise incident power from 1 to 30 µW and watch the output flatten. Return to 1 µW, increase noise bandwidth, and compare the signal and noise estimates.',
    check: ['The linear calculation gives 12 µA and the readout clips at 10 µA. What does a 10 µA reading establish?', ['The detector received exactly 25 µW.', 'The readout is at its limit and stronger inputs cannot be separated by that reading.', 'The input has fallen to zero.', 'The responsivity has increased.'], 1, 'At the ceiling, different incident powers produce the same reported output.'],
    equationNotation: { '\\mathcal R': 'Responsivity in amperes per watt.', '\\eta': 'External quantum efficiency, dimensionless, before internal gain.', q_e: 'Magnitude of electron charge in coulombs.', 'λ_0': 'Vacuum wavelength in metres.', h: 'Planck’s constant in joule seconds.', c: 'Vacuum light speed in metres per second.', I: 'Photocurrent in amperes.', P: 'Incident optical power in watts.' },
    sources: [source.photodiodes, source.constants, source.communications],
  }),
  lesson({
    id: 'detector-noise',
    title: 'Tell noise from weak signal and clipping',
    summary: 'Estimate detector noise and decide whether to integrate, narrow the bandwidth or change range.',
    prerequisites: ['photodiode-response'],
    concepts: [
      ['The output has a baseline and random variation', 'A sealed detector shows small variations even when the light is blocked. Dark current is current present with no incident signal. Removing its average in software leaves its fluctuation. Shot noise is the variation caused by random discrete charge arrivals. For an ideal unity-gain photodiode with independent arrivals and a flat noise spectrum, $$i_\\mathrm{sh}=\\sqrt{2q_e(I+I_d)B}.$$ Root-mean-square shot noise $i_\\mathrm{sh}$ is in amperes, magnitude of electron charge $q_e$ is in coulombs, photocurrent $I$ and dark current $I_d$ are in amperes, and equivalent noise bandwidth $B$ is in hertz. Equivalent bandwidth is the width of an ideal flat filter that would pass the same amount of white noise.'],
      ['Electronics add their own contribution', 'Thermal noise comes from random motion of charge in a resistor. Readout electronics can introduce additional current and voltage noise. Combine independent root-mean-square noise terms by squaring them, adding those squares and taking the square root. Noise-equivalent power expresses a detector noise floor as input power, usually per square root hertz at a specified wavelength. The signal-to-noise amplitude ratio is signal current divided by root-mean-square noise current in the same bandwidth.'],
      ['Identify the operating regime', 'At low flux, dark noise or electronics can dominate. At moderate signal or high background, photon shot noise can dominate while the receiver is still linear. Relative shot noise falls as the number of independent detections grows. A photon counter needs a count model for short intervals with few events. For independent arrivals at a steady rate the Poisson model gives count variance equal to mean count, so the typical fluctuation is its square root. Real counting also needs checks for missed events and dark counts. At the upper end the response can saturate. More averaging reduces some random variation, while clipping and calibration drift need different remedies.'],
    ],
    example: ['Work a noise budget', 'At 1 µW and 0.40 A/W the model gives $I=0.40$ µA. With 1 nA dark current and 1 kHz noise bandwidth, $\\sqrt{2(1.602\\times10^{-19}\\,\\mathrm C)(4.01\\times10^{-7}\\,\\mathrm A)(1000\\,\\mathrm{Hz})}=11.3$ pA. The synthetic electronics density of 20 pA/√Hz gives 632 pA in 1 kHz. The combined noise is about 633 pA, so electronics dominate. A different linear receiver with 5 pA total electronics noise would be shot-noise dominated at the same signal and bandwidth.'],
    practice: [
      ['White readout noise is 600 pA in 1 kHz. What would the same receiver report in 250 Hz if the filter still passes the signal?', 'The bandwidth drops by a factor of four, so root-mean-square noise halves to 300 pA.'],
      ['A photon-counting frame contains a mean of 25 independent ideal detections. What shot fluctuation scale is expected?', 'Independent arrivals in this model have a Poisson count distribution, with variance equal to the mean. The count standard deviation is √25 = 5 arrivals. The relative fluctuation is 5/25 = 20%.'],
    ],
    check: ['A stable small signal sits in a noisy trace. Reducing the noise bandwidth by a factor of four still passes the signal. What happens to white noise amplitude?', ['It quadruples.', 'It drops to a quarter.', 'It halves.', 'It stays the same.'], 2, 'Independent white noise power is proportional to bandwidth. Its root-mean-square amplitude scales with the square root.'],
    equationNotation: { 'i_\\mathrm{sh}': 'Root-mean-square shot-noise current in amperes.', q_e: 'Magnitude of electron charge in coulombs.', I: 'Photocurrent in amperes.', I_d: 'Dark current in amperes.', B: 'Equivalent noise bandwidth in hertz.', '\\mathcal R': 'Responsivity in amperes per watt.', P: 'Incident optical power in watts.' },
    sources: [source.photodiodes, source.communications, source.constants],
  }),
  lesson({
    id: 'optical-spectroscopy',
    title: 'Read a sample by wavelength',
    summary: 'Compute absorbance from reference and sample readings and identify limits of the comparison.',
    prerequisites: ['detection-overview', 'photodiode-response', 'diffraction-and-divergence'],
    concepts: [
      ['Separate the colours and record a baseline', 'A water sample dims green light more than red light. Spectroscopy measures light as a function of wavelength or frequency. An absorption spectrometer compares the signal through a sample with a reference such as the same holder and solvent without the absorbing substance. A grating or wavelength filter separates bands. A dark reading accounts for detector offset before the comparison.'],
      ['Take a ratio before taking a logarithm', 'The transmittance is sample power divided by reference power. Absorbance is the negative base-ten logarithm of that ratio. For a dilute uniform sample in a sufficiently narrow band, Beer–Lambert law gives $$A=-\\log_{10}(P/P_0)=\\varepsilon bC.$$ Absorbance $A$ is dimensionless, and sample power $P$ and reference power $P_0$ are both in watts. For path length $b$ in metres and amount concentration $C$ in mol/m³, the decadic attenuation coefficient $\\varepsilon$ is in m²/mol. The coefficient varies with wavelength.'],
      ['Check what the instrument blends together', 'Spectral resolution is the ability to distinguish nearby spectral features. A wide measurement band mixes lines of different absorbance. Stray light reaches the detector outside the intended path and lifts the apparent floor at high absorbance. Source drift and nonlinear response can also change the ratio. Emission spectroscopy records light from the sample itself. In fluorescence, the sample absorbs light and later emits some of the energy at other wavelengths. Use a reference and a calibration range matched to the method.'],
    ],
    example: ['Convert two corrected powers', 'After dark subtraction, the reference is 40 µW and the sample is 10 µW near one wavelength. Transmittance is $10/40=0.25$, and absorbance is $-\\log_{10}(0.25)=0.602$. If the dilute-sample model applies and the same sample fills a cell of twice the path length, absorbance doubles to 1.204. Transmittance becomes $10^{-1.204}\\approx0.0625$.'],
    practice: [
      ['The dark-corrected reference is 50 µW and the sample gives 5 µW. What absorbance follows?', 'The power ratio is 0.10, whose negative base-ten logarithm is 1.00.'],
      ['A trace flattens for the strongest absorbers even though the calibrated dilute trend predicts continued growth. Which instrument check would help test a stray-light explanation?', 'Check the readout with the intended transmitted path blocked in the approved measurement configuration. A residual optical signal can lift the floor. Compare it with the separately measured detector baseline.'],
    ],
    check: ['A dilute sample has transmittance 0.50. At the same wavelength, doubling its concentration gives what ideal transmittance?', ['1.00', '0.50', '0.25', 'Zero'], 2, 'Absorbance doubles. That squares transmittance, so the new ratio is 0.50² = 0.25.'],
    equationNotation: { A: 'Decadic absorbance, dimensionless.', P: 'Dark-corrected sample power in watts.', P_0: 'Dark-corrected reference power in watts.', '\\varepsilon': 'Decadic molar attenuation coefficient in square metres per mole.', b: 'Path length through sample in metres.', C: 'Concentration in moles per cubic metre.' },
    sources: [source.absorbance, source.photodiodes, source.optics],
  }),
];
