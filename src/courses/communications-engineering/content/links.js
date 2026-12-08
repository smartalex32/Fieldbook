import { lesson, reading } from './lesson.js';
import { constants, freeSpace, gallager, mit, wireless } from './sources.js';

export const links = [
  reading({
    id: 'from-gauge-to-gateway',
    title: 'From gauge to gateway',
    summary: 'Follow a water-level reading through a sender, a path and a receiver.',
    minutes: 5,
    illustration: true,
    relevance: 'Start here with simple ratios and graphs. The first calculation uses bits and seconds to explain how long the radio is on.',
    concepts: [
      ['A reading needs a representation', 'Imagine a river gauge on a bank with no network cable. It measures water level and records a number. The station represents that number, its time and other readings as bits, the binary digits 0 and 1. Both ends need the same agreement about what each group of digits means.'],
      ['A wave carries the representation', 'The transmitter chooses a physical signal for those bits. The channel is the path and the changes it makes to the signal. A wet site might weaken the signal. A nearby transmitter could add another signal at the same time.'],
      ['The receiver makes a decision', 'The gateway, the station that collects and forwards reports, uses a receiver to decide which bits arrived. Each later unit tests a different part of this journey, from airtime and signal strength to decisions under noise and the evidence for using the link outdoors.'],
    ],
    sources: [gallager('§1.1, pp. 1–6'), mit('Ch. 1, Introduction')],
  }),
  lesson({
    id: 'link-chain',
    title: 'Account for a report',
    summary: 'Count the useful bits, the extra bits that help deliver them and the time the radio spends sending the report.',
    minutes: 11,
    prerequisites: ['from-gauge-to-gateway'],
    intuition: 'Two station designs send the same water-level reading, but the one that wakes the radio longer drains the battery sooner.',
    concepts: [
      ['From measurement to bits', 'Sampling takes a reading at a chosen instant. Quantisation maps the reading to one of the limited values the gauge can store. If a gauge rounds to the nearest centimetre within its range, a reading of 1.234 m becomes 1.23 m and has a rounding difference of 0.004 m. In-range rounding contributes at most 0.005 m in this example. Calibration and clipping are separate effects.'],
      ['Payload and overhead', 'The payload is the content the receiving application needs. A frame is one formatted transmission. A frame can include overhead such as a known starting pattern and integrity check bits. Count these bits at the boundary being studied. A 192-bit payload sent with 64 overhead bits gives 256 transmitted bits before any additional coding.'],
      ['Line rate and airtime', 'The line bit rate is the number of transmitted bits per active second. With a constant 1,000 bit/s line rate, divide 256 bit by 1,000 bit/s to get 0.256 s of airtime. Payload rate over a reporting interval gives a different number because the transmitter is idle most of the time.'],
    ],
    examples: [['Budget a one-minute reporting cycle', '192 bit / 60 s = 3.2 bit/s of offered payload. 0.256 s / 60 s ≈ 0.00427, or 0.427% transmit activity before startup and retries. These calculations assume one complete transmission each minute.']],
    questions: [
      ['What changes if the station reports every 30 s with the same frame and line rate?', 'Airtime stays 0.256 s per frame. Activity becomes 0.256 s / 30 s ≈ 0.853%, and offered payload rate doubles to 6.4 bit/s.'],
      ['A sensor has 16 possible output levels. How many bits can label them with one fixed-width field?', 'Four bits represent 2⁴ = 16 labels. The mapping determines the unit and value for each label.'],
    ],
    sources: [gallager('Ch. 1 and §3.2, scalar quantisation'), mit('Ch. 4, Digital Signaling and Communication Abstractions')],
  }),
  lesson({
    id: 'noise-and-bandwidth',
    title: 'Read the received signal',
    summary: 'Separate attenuation, distortion, noise and interference using a defined measurement band.',
    minutes: 11,
    prerequisites: ['link-chain'],
    intuition: 'A quieter trace and a trace with extra wiggles may have the same total power. They require different receiver fixes.',
    concepts: [
      ['A band is a range of frequencies', 'Frequency counts cycles per second in hertz (Hz). A spectrum describes the signal by frequency. Bandwidth is the width of a specified frequency interval. A receiver that passes 9–11 kHz uses a 2 kHz interval. A spectral mask adds frequency-dependent limits and an occupied-power bandwidth needs a stated power percentage.'],
      ['A channel changes the signal', 'Attenuation reduces power. Distortion changes the shape, for example by delaying some components more than others. Noise is unwanted fluctuation such as thermal noise. Interference is an unwanted contribution from other signals, which can be structured and intermittent. A receiver filter chooses which frequencies contribute to a measurement.'],
      ['Name the reference band', 'Signal-to-noise ratio (SNR) is desired signal power divided by noise power in the relevant band. If interference is included, use signal-to-interference-plus-noise ratio (SINR). An additive white Gaussian noise (AWGN) model adds Gaussian random amplitudes with constant noise power per hertz across the modelled band. It isolates one impairment.'],
    ],
    examples: [['Separate the two ratios', 'A synthetic measurement gives 8 nW signal, 2 nW noise and 6 nW independent interference in the same band. SNR = 8 nW / 2 nW = 4. SINR = 8 nW / (2 nW + 6 nW) = 1. The second ratio describes the disturbed interval.']],
    questions: [
      ['A filter halves noise power and preserves signal power. What happens to linear SNR?', 'SNR doubles because the denominator is halved. Check that the filter also preserves the waveform and that interference is outside the calculation.'],
      ['A trace contains a second distinct peak when the gauge transmits nothing. Which model would you test before assuming white noise?', 'Check for a structured interfering signal or a receiver artefact. A single persistent tone is evidence against a flat noise spectrum.'],
    ],
    sources: [mit('Chs. 9–10, Noise and Physical Communication Channels'), gallager('§7.2.3, p. 203')],
  }),
  reading({
    id: 'decibel-ledger',
    title: 'Read a decibel ledger',
    summary: 'Distinguish relative power changes from power measured against one milliwatt.',
    minutes: 6,
    prerequisites: ['noise-and-bandwidth'],
    concepts: [
      ['A logarithm reads a power of ten', 'In a power budget one gain multiplies the effect of another. The base-ten logarithm asks which exponent would produce a number, so multiplying by ten becomes adding one to the exponent. A decibel (dB) is ten times that exponent for a power ratio.'],
      ['An absolute level needs a reference', 'Power in dBm is a decibel comparison with one milliwatt. Zero dBm is one milliwatt. Antenna gain in dBi compares directional power to an ideal radiator that sends equally in all directions, with the same input power. A gain in dB or dBi can change a dBm level in the ledger.'],
      ['Add powers before taking the logarithm', 'Two independent noise powers add as powers measured in watts. Their dBm labels are logarithms, so convert them back to watts before combining them. A receiver gain applies to a power and is accounted for as an addition in the logarithmic ledger.'],
    ],
    sources: [freeSpace, wireless('§2.1, propagation and power gain')],
  }),
  lesson({
    id: 'thermal-noise-and-budget',
    title: 'Calculate link margin',
    summary: 'Follow power from sender to receiver, then compare it with the level the receiver needs.',
    minutes: 15,
    prerequisites: ['decibel-ledger'],
    intuition: 'The watershed trial needs enough reserve to survive a seasonal change. Start with geometric loss, then add a separate scenario allowance.',
    concepts: [
      ['Follow one power ledger', 'In decibel units, add transmit and receive antenna gains to the transmit power level and subtract path, cable and excess losses. With distance d in metres, carrier frequency $f_c$ in hertz and vacuum wave speed c = 299,792,458 m/s, the free-space loss is 20 log₁₀(4π d $f_c$ / c) dB. The expression describes unobstructed spreading in the antenna far field. Treat additional obstructions as separately measured or assumed losses.'],
      ['Count the thermal noise the receiver admits', 'In a matched reference source the thermal noise power is $N=k_\\mathrm{B}TB$. Here $N$ is noise power in watts, $k_\\mathrm{B}=1.380649\\times10^{-23}$ J/K is Boltzmann’s constant, $T$ is temperature in kelvin and $B$ is noise-equivalent bandwidth in hertz. Receiver noise figure (NF) expresses receiver noise degradation in dB at a 290 K reference. In this reference model, add NF to the dBm value of $k_\\mathrm{B}TB$ for input-referred receiver noise.'],
      ['Sensitivity and reserve', 'Sensitivity is the smallest received power that meets a defined performance criterion under specified conditions. If the requirement is an in-band SNR, add its dB threshold to the input-referred noise level to get sensitivity in dBm. Margin in dB is received power in dBm minus sensitivity in dBm. Positive nominal margin leaves some room for omitted or changing losses.'],
    ],
    examples: [['A 1 km synthetic watershed path', 'At 915 MHz and 1 km, free-space loss is 91.68 dB. With 0 dBm transmit, 0 dBi antennas and 20 dB extra loss, receive power is −111.68 dBm. At 12.5 kHz and 290 K, $k_\\mathrm{B}TB$ ≈ 5.00 × 10⁻¹⁷ W, or −133.01 dBm. Add 6 dB noise figure for −127.01 dBm. A 6 dB SNR threshold gives −121.01 dBm sensitivity and 9.33 dB margin.']],
    questions: [
      ['Another 12 dB of loss appears in the wet-season screen. Does the budget clear sensitivity?', 'Margin becomes 9.33 dB − 12 dB = −2.67 dB, so received power is below the assumed threshold.'],
      ['Why does doubling receive bandwidth reduce the computed margin by about 3 dB here?', 'Under the fixed temperature and noise-figure assumptions noise doubles, giving 10 log₁₀(2) ≈ 3.01 dB. This assumes signal power remains in the receiver passband, excess loss and required SNR remain fixed, and interference is absent.'],
    ],
    lab: 'link-budget',
    labPrompt: 'At 1 km, raise excess loss from 20 to 32 dB and compare the margin with zero. Double the path length and compare the loss increment.',
    labModelNote: 'Frequency, transmit power, antenna gains, noise figure and required signal-to-noise ratio stay fixed. The excess loss control is a scenario input.',
    relevance: 'For measured RF losses and hardware choices, continue with [RF link budgets](#course/rf-electromagnetic-engineering/link-budgets).',
    sources: [constants, freeSpace, gallager('§7.7, additive white Gaussian noise'), wireless('§2.1, propagation')],
  }),
];
