import { checkpoints } from './assessments.js';
import { lesson, reading } from './lesson.js';
import { gallager, mit, nrPhysical, wireless } from './sources.js';

export const sharing = [
  reading({
    id: 'sharing-time-frequency-space',
    title: 'How can links share the same path?',
    summary: 'Describe how several conversations can use a common medium without making every signal look alike.',
    minutes: 5,
    prerequisites: ['channel-estimation-and-equalisation'],
    relevance: 'Bring the difference between a main path and a delayed path. The parallel-tone lesson uses that distinction when sizing a guard interval.',
    concepts: [
      ['Take turns or use separate tones', 'Several gauges can take turns using a gateway. Nearby links could also use different ranges of frequencies. Multiplexing means placing several streams on shared equipment or a shared medium in a way that lets a receiver separate them.'],
      ['Distinguish patterns and paths', 'Some schemes give signals distinctive patterns or use several antenna views. A planned separation works only as well as the receiver can distinguish the arrivals. This unit examines which resource is shared, how delayed paths affect it, and what to do when one separation method is unreliable.'],
    ],
    sources: [mit('Ch. 15, Sharing a Channel'), wireless('Chs. 4 and 7, multiple access and spatial multiplexing')],
  }),
  lesson({
    id: 'multiplexing-and-spreading',
    title: 'Compare sharing methods',
    summary: 'Choose time, frequency, wavelength or code resources and explain the cost of spreading.',
    minutes: 13,
    prerequisites: ['sharing-time-frequency-space', 'delay-and-correlation'],
    intuition: 'Two watershed stations must share one receiver, while the gateway also needs to carry their reports over fibre.',
    illustration: true,
    concepts: [
      ['Separate slots, bands or wavelengths', 'Time-division multiplexing maps streams to different time slots. Frequency-division multiplexing uses separate frequency bands with enough separation for the filters. In optical fibre, wavelength-division multiplexing separates light carriers by wavelength. When multiple users are assigned resources, the shared-access design also needs rules for who uses which resource and when.'],
      ['Use a known chip pattern', 'Direct-sequence spread spectrum multiplies a data symbol by a faster sequence of signed chips, the individual components of the spreading pattern. At the receiver, correlation with the known sequence reinforces the desired pattern. Code-division multiple access (CDMA) separates users by patterns. Relative timing, channel distortion and a strong near user can prevent clean separation.'],
      ['Check what the wider signal costs', 'A chip rate eight times the data-symbol rate spreads a simple direct-sequence waveform into a wider band. Under ideal alignment, eight matching signed products sum to eight before normalisation. The corresponding nominal processing gain is 10 log₁₀(8) ≈ 9 dB for the chip-to-symbol ratio in the binary case. This is a description of spreading and despreading under a stated interference model, without new energy from the operation.'],
    ],
    examples: [['Assign resources to two stations', 'In a 10 ms frame, two 4 ms slots and 2 ms total guard fit. At 2 kbit/s each slot offers 8 bits before overhead. Each station averages 8 bit / 0.010 s = 800 bit/s. In a four-chip demonstration, patterns [1,1,−1,−1] and [1,−1,1,−1] have dot product zero when aligned, so one pattern projects to zero on the other.']],
    questions: [
      ['Four stations each send 60 bit once per second in separate time slots. What is the total offered load?', 'Four × 60 bit / 1 s = 240 bit/s before overhead. Their active slot rates must be higher to fit the slot durations.'],
      ['Why can an aligned zero-correlation demonstration fail if one station arrives early?', 'The dot product is for one alignment. A shifted pattern uses different corresponding chips and need not give zero.'],
    ],
    sources: [wireless('Ch. 4, orthogonal access and CDMA'), mit('Ch. 15, Sharing a Channel')],
  }),
  reading({
    id: 'tones-and-orthogonality',
    title: 'Read tones over a finite window',
    summary: 'Explain how separate tone weights can describe one finite sample block.',
    minutes: 6,
    prerequisites: ['multiplexing-and-spreading'],
    concepts: [
      ['Count turns across the same window', 'Two tones are orthogonal over a window when comparing one with the other gives a zero sum or integral. Complex tones separated by a whole turn over that window give this cancellation. Shifting frequency by a fraction of a turn disrupts it.'],
      ['Change coordinates on a block', 'The discrete Fourier transform (DFT) compares a block with evenly spaced complex tones. Its inverse adds those tones back with their weights to reconstruct the samples. The fast Fourier transform (FFT) computes the same DFT using fewer operations when implementations exploit its structure. In this unit the transform is a way to put symbols onto tones and recover the individual weights.'],
    ],
    sources: [gallager('§6.6.1, p. 188'), wireless('§3.4.4, OFDM')],
  }),
  lesson({
    id: 'ofdm-guard-and-overhead',
    knowledgeCheck: checkpoints.guard,
    title: 'Protect parallel tones against echoes',
    summary: 'Space tones so a receiver can read them separately, and work out what a guard against echoes costs in useful data rate.',
    minutes: 16,
    prerequisites: ['tones-and-orthogonality', 'channel-estimation-and-equalisation'],
    intuition: 'The gateway wants to read many slow tones separately even though a delayed copy mixes one block into another.',
    illustration: true,
    figureAfter: 'Use the tail as a guard',
    concepts: [
      ['Parallelise using a common window', 'Orthogonal frequency-division multiplexing (OFDM) places distinct modulation symbols on overlapping orthogonal subcarriers in one block. With useful duration $T_u$ in seconds, subcarrier spacing Δf = 1/$T_u$ in hertz. The receiver projects across that window. Carrier offset or rapid variation within the block can leak energy between subcarriers.'],
      ['Use the tail as a guard', 'A cyclic prefix (CP) adds a copy of the last samples before the useful block. If those samples are A, B, C, and D, a two-sample prefix makes C, D, A, B, C, D. With correct timing and a fixed discrete channel whose last tap delay is no more than the prefix length, the retained window sees circular convolution, where shifts wrap inside the block. Each tone then keeps its identity and gets a single complex gain. Tone division compensates known nonzero gains. A shorter prefix can admit an earlier block. A long enough silent guard can keep that block out but still omit the circular copy of the current block’s tail.'],
      ['Count what remains for data', 'Time spent on a prefix cannot carry additional independent symbols. Some tones are guards or pilots. For $N_d$ data tones, M choices each, code rate $R_c$ and total duration $T_u$ + $T_\\mathrm{CP}$ in seconds, $N_d$ log₂(M) $R_c$ / ($T_u$ + $T_\\mathrm{CP}$) gives information bit/s before higher-layer framing. The timing budget and occupied spectrum still need separate checks.'],
    ],
    examples: [['Size a toy parallel waveform', 'Take $T_u$ = 80 µs, so Δf = 12.5 kHz. Use $T_\\mathrm{CP}$ = 20 µs and 6 data tones with quadrature phase-shift keying (QPSK) and code rate 1/2. The block carries 6 × 2 × 1/2 = 6 information bits in 100 µs, or 60 kbit/s. The prefix uses 20% of total time.']],
    questions: [
      ['A perfect clock sees a latest path delay of three samples. Compare a two-sample and a three-sample prefix.', 'Two samples fall short of the three-sample channel delay. Three samples meet the ideal discrete boundary. Practical timing error and time variation call for additional checks.'],
      ['What does shortening the useful duration while keeping the number of tones fixed do to tone spacing?', 'Since Δf = 1/$T_u$, shorter duration increases spacing. Check whether the wider span still fits the available channel.'],
    ],
    lab: 'multipath',
    labOptions: { initialPrefix: 1 },
    labPrompt: 'Leave echo delay at two samples. Increase the cyclic prefix from one sample to two. Compare residual error and useful time. At length two switch to Zero padding and check whether the error returns.',
    relevance: 'For the transform algorithms, see [The DFT and its fast algorithm](#course/digital-signal-processing/dft-and-fft).',
    sources: [wireless('§§3.4.4 and 4.4, OFDM transform and cyclic prefix'), nrPhysical],
  }),
  lesson({
    id: 'mimo-and-adaptation',
    title: 'Choose spatial reuse or reliability',
    summary: 'Decide whether extra antennas can separate different data streams or give a single report more chances to arrive.',
    minutes: 16,
    prerequisites: ['ofdm-guard-and-overhead', 'modern-code-families'],
    intuition: 'A second antenna sometimes increases reliable throughput and sometimes helps the same report arrive. Check which evidence the channel provides.',
    concepts: [
      ['Multiple views can separate streams', 'Multiple-input multiple-output (MIMO) uses multiple transmit and receive antennas. In a narrow band let each receive coordinate equal a weighted sum of transmitted coordinates. Stack the weights as rows of a channel matrix. Rank counts independent combinations. Spatial multiplexing sends different symbols on separable paths. Near-dependent rows make a two-stream decision sensitive to noise.'],
      ['Redundant views can increase reliability', 'Diversity sends or receives evidence of the same information through distinct paths, times or frequencies. If two branch outages each have probability p and are independent, losing both has probability p². Common shadowing can correlate the faults and reduce this benefit. A diversity decision also needs a rule for selecting or combining branches.'],
      ['Adjust the link while the measurements are still useful', 'A modulation and coding scheme (MCS) pairs a symbol alphabet with an error-correcting configuration. Link adaptation changes MCS, stream count or allocation using measured conditions and error targets. Channel estimates and feedback have delay. A fast-changing channel can invalidate the decision before it is used. Track observed reliability and goodput across relevant conditions.'],
    ],
    examples: [['Solve two observations, then lose a view', 'Let y₁ = x₁ + x₂ and y₂ = x₁ − x₂ for dimensionless complex symbols. If y₁ = 2 and y₂ = 0, then x₁ = (2 + 0)/2 = 1 and x₂ = (2 − 0)/2 = 1. If instead y₂ also equals x₁ + x₂, the channel has rank one. The pair (2,0) and (1,1) now give the same observations.']],
    questions: [
      ['Two independent diversity paths each fail 10% of the time. If either one suffices, what failure rate follows?', 'Both paths must fail. With independent 0.1 probabilities, the failure rate is 0.01, or 1%. With fully shared failures it remains 10%.'],
      ['Should a receiver move to a higher rate using only a days-old signal report after a site change?', 'The measurement may no longer represent the channel. Repeat measurement and check delivered error and goodput under the new conditions before raising the rate.'],
    ],
    sources: [wireless('Chs. 3, 6–9, diversity, scheduling and MIMO')],
  }),
];
