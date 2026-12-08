import { checkpoints } from './assessments.js';
import { lesson, reading } from './lesson.js';
import { gallager, mit, shannon, wireless } from './sources.js';

export const information = [
  reading({
    id: 'uncertainty-before-encoding',
    title: 'Which reports carry news?',
    summary: 'Connect the predictability of a station reading with the space needed to send it.',
    minutes: 5,
    prerequisites: ['link-chain'],
    relevance: 'Bring the distinction between a field in the report and the signal that carries it. A later calculation asks how much uncertainty that field represents.',
    concepts: [
      ['An expected reading carries little surprise', 'A river station typically reports that the water level stayed nearly the same. The rare jump tells the gateway more about what happened. An encoding can use a short description for a familiar reading and reserve longer descriptions for uncommon ones.'],
      ['The path sets another limit', 'Even a well-chosen description must travel as a physical signal. The link has finite space in frequency and noise makes nearby signal choices hard to distinguish. The unit will put separate bounds on description length and reliable transmission rate.'],
    ],
    sources: [gallager('§§2.1–2.3, discrete sources'), mit('Ch. 2, Information and Entropy')],
  }),
  reading({
    id: 'probability-and-bits',
    title: 'Read a two-way probability table',
    summary: 'Use selected rows and totals to read chances and interpret a base-two logarithm.',
    minutes: 6,
    prerequisites: ['uncertainty-before-encoding'],
    concepts: [
      ['Separate the whole table from one row', 'A probability is a fraction of all comparable outcomes. A joint probability describes two outcomes together, such as a rise sent and a rise received. A conditional probability uses a smaller reference set. To find the chance of a rise received given a rise sent, divide the matching cell by the total of the rise-sent row.'],
      ['Use weights and binary scales', 'A weighted average multiplies each possible value by its probability and adds the products. Base-two logarithms tell how many doublings make a ratio. Halving a probability adds one to the negative base-two logarithm, which is a way to measure surprise in bits.'],
    ],
    sources: [gallager('§§2.5.2, 2.6 and 2.8.2, entropy'), mit('Ch. 2, Information and Entropy')],
  }),
  lesson({
    id: 'entropy-and-information',
    knowledgeCheck: checkpoints.information,
    title: 'Measure uncertainty and information',
    summary: 'Measure how unpredictable the reports are and how much uncertainty a received reading removes.',
    minutes: 14,
    prerequisites: ['uncertainty-before-encoding', 'probability-and-bits'],
    intuition: 'A station can make an unusually large change short to flag, but usually spends its bits reporting repeat conditions.',
    illustration: true,
    figureAfter: 'Read uncertainty before and after an observation',
    concepts: [
      ['Average how surprising each reading is', 'The self-information of an outcome of probability p is −log₂(p) bit. A probability of 1/8 gives 3 bit of surprise, even if the outcome is stored in an 8-bit field. Entropy H(X) is the expected self-information of source outcome X, found by summing −p log₂(p) for its possible outcomes. Each p is unitless, and zero-probability outcomes contribute zero by continuity.'],
      ['Read uncertainty before and after an observation', 'Conditional entropy H(X|Y) asks how uncertain the sent label X still is after you see the received label Y. If a received label is sometimes wrong, it can narrow the possibilities without settling which label was sent. Compute the entropy within each observed-Y group, then weight by the probability of that group. Mutual information I(X;Y) = H(X) − H(X|Y), in bits per joint observation, measures the uncertainty removed on average. Independent X and Y give zero mutual information. A perfectly recoverable X gives mutual information H(X).'],
      ['Compress common descriptions', 'A prefix code uses bit strings with no complete codeword at the start of any other codeword, so the recipient knows where each one ends. For four outcomes with probabilities 1/2, 1/4, 1/8 and 1/8, the Huffman approach can use 0, 10, 110 and 111. The expected length is 1.75 bit per outcome, equal to the entropy for these probabilities. A fixed-width field uses 2 bit. Encoding needs the same probability model or codebook at both ends.'],
    ],
    examples: [['A binary channel with a known crossover', 'Send each of two labels equally often. The channel flips either label with probability 0.125, independently between uses. Each received label remains equally likely. Within either received-label group the original was equal with probability 0.875 and opposite with probability 0.125. Thus H(X|Y) = −0.875 log₂(0.875) − 0.125 log₂(0.125) ≈ 0.544 bit. H(X) = 1 bit, so I(X;Y) ≈ 0.456 bit per use.']],
    questions: [
      ['What is H(X) for a binary gauge label that is always 0?', 'Only the outcome with probability 1 contributes. Its surprise is −log₂(1) = 0 bit, so H(X) = 0 bit.'],
      ['A fair binary channel flips every transmitted bit by design. If the receiver knows the rule, how much information does each output carry?', 'The receiver can invert every output, so H(X|Y) = 0 bit and I(X;Y) = 1 bit per use for equiprobable inputs. A raw decision label can be wrong while the observation still contains the full information.'],
    ],
    applications: 'Python check using only the standard library:\n\n~~~python\nfrom math import log2\np = (0.875, 0.125)\nremaining = -sum(w * log2(w) for w in p if w > 0)\nprint(remaining, 1 - remaining)\n~~~',
    sources: [gallager('§§2.5–2.6 and 2.8.2, entropy and Huffman codes'), mit('Chs. 2–3, Information, Entropy and Compression'), wireless('App. B, mutual information and binary symmetric channel')],
  }),
  lesson({
    id: 'bandwidth-and-capacity',
    title: 'Screen rate against bandwidth',
    summary: 'Compare how often you can send distinguishable symbols in an ideal noiseless channel with how many information bits a noisy channel can carry reliably. Compare the energy available for each bit.',
    minutes: 15,
    prerequisites: ['entropy-and-information', 'thermal-noise-and-budget'],
    intuition: 'A higher-order waveform can assign more bits to each signal choice. Check separately whether the waveform fits and whether noise still leaves enough information.',
    concepts: [
      ['Count symbol slots in the ideal noiseless model', 'For an ideal real low-pass channel of positive-frequency bandwidth B in hertz and ideal zero-overlap sampling, the Nyquist signalling limit is 2B real symbols per second. Grouping bits into M equally sized choices gives the bound 2B log₂(M) bit/s when M is a power of two. This uses a noiseless model with ideal pulses. The sampling theorem concerns reconstructing a waveform from samples and answers a separate question.'],
      ['Bound reliable information in white noise', 'Shannon’s additive white Gaussian noise (AWGN) capacity is $C=B\\log_2(1+\\gamma)$. Here capacity C is in bit/s, B is the channel bandwidth in hertz, and γ is the linear in-band signal-to-noise power ratio. The result assumes an average power constraint and ideal coding over long blocks. Finite alphabets, delays and receiver imperfections can lower the achievable rate.'],
      ['Compare energy at a named bit boundary', 'With received average signal power $P_r$ in watts and rate $R_b$ in bit/s, energy per bit $E_b$ = $P_r$/$R_b$ is in joules. For white noise density N₀ in W/Hz and noise power N = N₀B, the unitless ratio $E_b/N_0$ = γB/$R_b$. At fixed received power and density, doubling $R_b$ halves $E_b/N_0$. State whether $R_b$ counts information or transmitted coded bits.'],
    ],
    examples: [['Two rate screens for one 12.5 kHz band', 'At 6 dB signal-to-noise ratio, γ = 10⁰·⁶ ≈ 3.981. Capacity is 12,500 Hz × log₂(1 + 3.981) ≈ 28.96 kbit/s. Four real levels in an ideal noiseless low-pass model give 2 × 12,500 Hz × 2 bit/symbol = 50 kbit/s. The four-level result does not predict 50 kbit/s of reliable information at the stated noise level.']],
    questions: [
      ['What does capacity become at 0 dB signal-to-noise ratio and 12.5 kHz?', 'At 0 dB the linear power ratio is 1. Then log₂(1 + 1) = 1 bit/s per hertz and capacity is 12.5 kbit/s.'],
      ['At 6 dB in-band SNR, B = 12.5 kHz and \\(R_b\\) = 25 kbit/s, find \\(E_b/N_0\\).', 'The ratio B/$R_b$ is 0.5 with the bit count treated as a count. Multiply 3.981 by 0.5 to get 1.99, or about 3.0 dB after taking 10 log₁₀(1.99).'],
    ],
    lab: 'bandwidth',
    labPrompt: 'At 12.5 kHz and 6 dB, increase the number of levels from two to four. Compare which curve moves and the two rates at the selected bandwidth.',
    labModelNote: 'Each plotted bandwidth uses the selected in-band signal-to-noise ratio. Holding power and noise density fixed while changing bandwidth would define another experiment.',
    sources: [gallager('§6.3, pp. 175–179; §8.7, channel capacity'), shannon, wireless('Ch. 5, AWGN capacity and wideband regime')],
  }),
];
