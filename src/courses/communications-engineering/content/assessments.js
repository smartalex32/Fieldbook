function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export const checkpoints = {
  information: {
    id: 'conditioning-check', title: 'Check conditional information',
    questions: [
      item('independent', 'entropy-and-information', 'A receiver output is statistically independent of an equiprobable input bit. What does conditioning on the output do to input entropy?', ['It reduces entropy to zero', 'It leaves entropy at one bit', 'It doubles entropy to two bits'], 1, 'Independence means the conditional probabilities equal the original probabilities. The output supplies zero mutual information.'),
    ],
  },
  symbols: {
    id: 'symbol-rate-check', title: 'Check symbols and transmitted bits',
    questions: [
      item('qpsk', 'constellations', 'An uncoded QPSK link transmits 1,200 symbols per second with a complete two-bit label per symbol. What is the gross bit rate?', ['600 bit/s', '1,200 bit/s', '2,400 bit/s'], 2, 'Multiply 1,200 symbol/s by 2 bit/symbol. Any framing or coding overhead would reduce the application rate.'),
    ],
  },
  guard: {
    id: 'guard-overhead-check', title: 'Check cyclic-prefix overhead',
    questions: [
      item('fraction', 'ofdm-guard-and-overhead', 'An OFDM block sends eight useful samples and a prefix of two samples. What fraction of the sent samples are useful samples?', ['2/8', '8/10', '10/8'], 1, 'The duration includes eight useful samples and two repeated samples. The useful-time fraction is eight divided by ten.'),
    ],
  },
};

export const reviews = {
  links: {
    id: 'links-check',
    title: 'Review the link and power budget',
    questions: [
      item('airtime', 'link-chain', 'How long does a 256-bit frame take at a 1 kbit/s line rate?', ['0.192 s', '0.256 s', '3.906 s'], 1, 'Divide all 256 transferred bits by 1,000 bit/s.'),
      item('levels', 'decibel-ledger', 'Two independent noise inputs are each −100 dBm in the same band. What is their combined level?', ['About −200 dBm', 'About −100 dBm', 'About −97 dBm'], 2, 'The two sources double the power in watts. This adds 3.01 dB to either level.'),
      item('margin', 'thermal-noise-and-budget', 'The receive power is −118 dBm and threshold is −121 dBm. What is margin?', ['+3 dB', '−3 dB', '−239 dB'], 0, 'Subtract threshold from receive power. A received level 3 dB above threshold gives 3 dB of margin.'),
    ],
  },
  information: {
    id: 'limits-check',
    title: 'Review information and rate limits',
    questions: [
      item('inversion', 'entropy-and-information', 'An equally likely bit is always inverted by a known rule. What is mutual information per use?', ['0 bit', '0.5 bit', '1 bit'], 2, 'The output determines the input perfectly. Conditional entropy is zero and the prior entropy is one bit.'),
      item('capacity', 'bandwidth-and-capacity', 'At 0 dB signal-to-noise ratio, what is white-noise capacity for a 10 kHz channel?', ['0 kbit/s', '10 kbit/s', '20 kbit/s'], 1, 'The linear ratio is 1, so the logarithmic factor is log₂(2) = 1 bit/s per hertz.'),
      item('energy', 'bandwidth-and-capacity', 'What happens to energy per bit when the bit rate doubles at fixed received power?', ['It halves', 'It stays fixed', 'It doubles'], 0, 'The same joules per second are now divided among twice as many bits.'),
    ],
  },
  modulation: {
    id: 'modulation-check',
    title: 'Review waveforms and decisions',
    questions: [
      item('nearest', 'constellations', 'With a square QPSK constellation centred on zero, which reference point is nearest (−0.4, +0.3)?', ['Positive I, positive Q', 'Negative I, positive Q', 'Negative I, negative Q'], 1, 'The two coordinate signs specify the nearest quadrant under the equal-noise model.'),
      item('eye', 'pulse-shaping-and-eyes', 'A delayed echo reduces the vertical eye opening at the correct clock phase. What does this show?', ['Level separation is smaller', 'Carrier frequency is higher', 'The clock period is longer'], 0, 'The effect changes the voltage or normalised level separation at the decision instant.'),
      item('denominator', 'measuring-error', 'Five of 100 four-bit symbols are wrong. Each changes two bits. What is the BER?', ['1.25%', '2.50%', '5.00%'], 1, 'There are 10 bit errors out of 400 bits, giving 2.50%.'),
    ],
  },
  coding: {
    id: 'coding-check',
    title: 'Review error protection',
    questions: [
      item('parity', 'parity-checksum-crc', 'What happens to even parity when two different bits flip?', ['It changes to odd', 'It stays even', 'It identifies both positions'], 1, 'Two toggles cancel under the XOR check.'),
      item('survivor', 'convolutional-and-viterbi', 'Two paths reach the same trellis state with costs 8 and 10. Which survives?', ['The cost-10 history', 'Both histories always', 'The cost-8 history'], 2, 'An identical future suffix costs the same from that state. The cost-8 history remains no worse.'),
      item('burst', 'interleaving-and-retries', 'How can interleaving help a pair of single-error-correcting words with a two-bit burst?', ['Move one error into each word', 'Increase each word’s distance', 'Recover either error without checks'], 0, 'A permutation can direct the two faults to separate words, each of which can correct one error.'),
    ],
  },
  receivers: {
    id: 'receivers-check',
    title: 'Review receiver recovery',
    questions: [
      item('lag', 'delay-and-correlation', 'Which operation scores how closely a known pattern aligns at several lags?', ['Add independent noise powers', 'Compare shifted dot products', 'Count equalisation coefficients'], 1, 'Correlation compares the known reference with each shifted segment.'),
      item('frequency', 'timing-and-carrier', 'Two known pilots 2 ms apart differ by 90°. What carrier offset does this imply near zero?', ['125 Hz', '250 Hz', '500 Hz'], 0, 'A quarter cycle in 0.002 s is 125 cycles per second.'),
      item('null', 'channel-estimation-and-equalisation', 'What happens to noise when the equaliser divides a tone by its small channel gain?', ['Noise power vanishes', 'Noise power stays fixed', 'Noise power increases'], 2, 'Inversion multiplies everything at that tone by the reciprocal gain, including the noise.'),
    ],
  },
  sharing: {
    id: 'sharing-check',
    title: 'Review shared channels',
    questions: [
      item('users', 'multiplexing-and-spreading', 'Two signals use distinct wavelengths on the same fibre. Which resource separates them?', ['Time intervals', 'Optical colours', 'Antenna views'], 1, 'Wavelength-division multiplexing separates optical carriers in wavelength.'),
      item('prefix', 'ofdm-guard-and-overhead', 'With perfect timing and a fixed channel whose latest tap delay is 3 samples, what is the least sufficient ideal prefix?', ['2 samples', '4 samples', '3 samples'], 2, 'A prefix length equal to the last tap delay meets the discrete model’s boundary.'),
      item('rank', 'mimo-and-adaptation', 'Two receive rows measure the same sum of two transmitted symbols in a noiseless channel. What is the rank?', ['Rank one', 'Rank zero', 'Rank two'], 0, 'There is one independent observation, present twice. It cannot identify two arbitrary transmitted values.'),
    ],
  },
  systems: {
    id: 'systems-check',
    title: 'Review system choices and evidence',
    questions: [
      item('relay', 'satellite-and-optical', 'A relay has 3,000 km one-way path length. What is its approximate round-trip propagation only?', ['10 ms', '20 ms', '30 ms'], 1, 'A single traversed path takes 3,000 km / 300,000 km/s ≈ 10 ms. The round trip doubles it.'),
      item('goodput', 'link-evaluation', 'Eight 192-bit reports arrive on time during one minute. What on-time goodput did the tests observe?', ['25.6 bit/s', '192 bit/s', '1,536 bit/s'], 0, 'Count 8 × 192 useful bits and divide by 60 seconds of observation time.'),
      item('confidence', 'link-evaluation', 'What supports performance in a condition absent from a zero-error simulation run?', ['A larger sample in the same model', 'A smaller threshold in the same model', 'Independent representative measurements'], 2, 'A larger run can reduce sampling uncertainty for its own conditions. Evidence for other conditions must represent those conditions.'),
    ],
  },
};

export const capstone = {
  id: 'watershed-link-review',
  title: 'Review a watershed telemetry link',
  description: 'Use the same report and radio budget from the course to compare two approaches under nominal and seasonal-loss conditions.',
  task: [
    'A synthetic gauge sends a 192-bit report every 60 s. Both candidates use a 1,000 bit/s line rate. Candidate A sends a 256-bit block made of 192 payload bits and 64 metadata and integrity bits. Candidate B encodes that full block at rate 1/2. This bench starts with timing already acquired and uses no separate transmitted preamble or code termination bits. Assume a 0.60 s transmit-airtime allocation, a 1.00 s delivery deadline, one attempt and an assumed 6 dB receive signal-to-noise design threshold for both. The target is a one-sided 95% upper bound of at most 1% on the chance that a report is missed or late, in each condition. Positive margin is required before proceeding to field validation.',
    'Use 1 km at the illustrative 915 MHz carrier, 0 dBm transmit power, unity antenna gains, 12.5 kHz receive noise bandwidth, 6 dB receiver noise figure and 290 K. Extra loss is 20 dB nominal and 32 dB in the seasonal case. Each of the following counts comes from 1,000 synthetic, independent report trials per option and condition. A has 12 missed or late reports nominally and 150 in the seasonal case. B has 0 nominally and 65 in the seasonal case. Transmit supply power is 0.12 W for both. The 6 dB sensitivity threshold is a common procurement screen and grants neither candidate margin credit for coding. The prescribed counts represent a separate synthetic system trial with missed or late reports, where fading, interference and receiver timing can matter. They do not come from the coherent AWGN bit-error curve.',
    'Write a one-page link review with a bit, time, energy and received-power ledger for both options. Compute failure fractions, bound the zero-failure case, and state which condition blocks acceptance. Propose a changed assumption to test, such as reducing excess loss, and say what independent field measurement would evaluate it.',
  ].join('\n\n'),
  criteria: [
    'Obtain 0.256 s and 0.512 s airtime, and approximately 30.72 mJ and 61.44 mJ of transmit energy per report. Attribute the remaining deadline to waiting, propagation and processing.',
    'Keep sensitivity fixed at roughly −121.01 dBm and obtain +9.33 dB or −2.67 dB margin according to the scenario. Explain why 2.67 dB of extra reserve only reaches zero margin.',
    'Report 1.2%, 15%, 0 observed failures and 6.5% at the stated denominators. Bound the independent zero-failure case by about 0.299% at 95% confidence. Preserve the conditions and uncertainty of every claim.',
    'Only B clears the nominal reliability and margin screens. Reach a no-go decision for both designs in current seasonal conditions. Name one reversible change, an independent measurement and a fresh test across both conditions.',
  ],
  questions: [
    item('coded-airtime', 'hamming-block-codes', 'How much transmit airtime does the rate-1/2 candidate need per attempt?', ['0.192 s', '0.256 s', '0.512 s'], 2, 'Encoding 256 uncoded frame bits at rate one-half produces 512 transmitted bits. At 1,000 bit/s, airtime is 0.512 s.'),
    item('seasonal-margin', 'thermal-noise-and-budget', 'What is the seasonal margin at 32 dB excess loss?', ['−2.67 dB', '+2.67 dB', '+9.33 dB'], 0, 'The nominal margin is 9.33 dB and seasonal loss consumes another 12 dB.'),
    item('nominal', 'link-evaluation', 'Which option clears both nominal screens?', ['Candidate A only', 'Candidate B only', 'Neither candidate'], 1, 'Both have positive margin, but A has an observed failure fraction of 1.2%. B has zero failures in 1,000 independent attempts and a 95% upper bound of about 0.299%.'),
    item('decision', 'link-evaluation', 'Which decision follows from the two seasonal test runs?', ['Accept both options', 'Accept the rate-1/2 option', 'Hold both pending a change and a retest'], 2, 'Both seasonal observed losses exceed 1% and the margin is negative. The coded candidate still needs a design change and a new test.'),
  ],
};
