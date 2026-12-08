import { lesson, reading } from './lesson.js';
import { gallager, mit, wireless } from './sources.js';

export const receivers = [
  reading({
    id: 'finding-the-symbols',
    title: 'What must a receiver find again?',
    summary: 'Separate how a receiver recognises the report, the right sampling instant and the carrier reference.',
    minutes: 5,
    prerequisites: ['pulse-shaping-and-eyes'],
    relevance: 'Bring the timing marker from the eye experiment. The first receiver calculation uses a known pattern to find where that marker belongs.',
    concepts: [
      ['Look for an agreed pattern', 'A receiver might start listening in the middle of a transmission. A preamble is a known pattern near the start, placed so the receiver can search for it. The pattern can give a starting time for interpreting later symbol choices.'],
      ['Different offsets leave different clues', 'The receiver’s clock and carrier may drift. Timing determines where to take a reading within a symbol. Carrier alignment determines how to read the two wave coordinates. A delayed copy from a second path can alter the samples even after finding both. The next lessons use known comparisons to separate these effects.'],
    ],
    sources: [gallager('§§6.7 and 9.6, carrier and wireless detection'), wireless('§3.5, channel uncertainty')],
  }),
  reading({
    id: 'delay-and-correlation',
    title: 'Compare a trace with a delayed copy',
    summary: 'Describe a path as weighted delayed copies and recognise a match by an aligned sum.',
    minutes: 6,
    prerequisites: ['finding-the-symbols', 'reading-a-sampled-pulse'],
    illustration: true,
    concepts: [
      ['A lag is a shift on the sample grid', 'A lag of one sample compares positions one clock step apart. A channel tap is a weight attached to one delay. A direct tap and a later tap describe a received trace made by adding a copy of the original and a delayed, scaled copy.'],
      ['Use agreement as a score', 'For real sample patterns, a dot product multiplies corresponding entries and adds the products. Correlation tries this comparison at different lags. When matching signs line up, products contribute positively. Some patterns also align well at another lag, so a peak needs context. Complex samples use a conjugate, which reverses the sign of the quadrature coordinate before forming the product.'],
    ],
    sources: [mit('Chs. 10–11, Channels, LTI models and convolution'), wireless('§§2.1–2.2, wireless impulse response')],
  }),
  lesson({
    id: 'timing-and-carrier',
    title: 'Locate known symbols and track rotation',
    summary: 'Use a known pattern to find when the report starts. Watch its phase over time to check whether the sender and receiver are using the same carrier frequency.',
    minutes: 14,
    prerequisites: ['finding-the-symbols', 'delay-and-correlation', 'carrier-and-iq'],
    intuition: 'A preamble match has moved by one sample, while the constellation turns between repeated pilots. Treat them as two measurements.',
    concepts: [
      ['Search, then refine timing', 'Slide the known opening pattern, or preamble, across the received samples. At each start position, multiply the paired values and add them. A strong match gives a first estimate of the report’s start. Symbol timing recovery then keeps decisions near the useful opening when the sample clock drifts. Early and late readings around an expected feature can tell which direction to adjust. A periodic pattern or strong echo can produce a plausible peak at another lag.'],
      ['Read carrier offset as phase drift', 'A fixed carrier phase offset rotates each complex symbol by the same angle. A residual carrier frequency offset makes that angle change steadily. For known equal reference symbols separated by Δt seconds, an unwrapped phase change Δφ in radians implies frequency offset Δf = Δφ/(2πΔt) in hertz. With only a principal phase measurement, offsets separated by 1/Δt agree.'],
      ['Allocate known references', 'A pilot is a known time or frequency symbol that can be compared to what arrives. A preamble supports acquisition. Pilots or a decision-directed loop can track motion afterwards. Decision-directed tracking uses recent decoded symbols as references and can suffer when those decisions are wrong.'],
    ],
    examples: [['Find a short match and interpret a rotation', 'For reference [1, −1, 1] and received samples [0, 1, −1, 1, 0], dot products at starts 0, 1 and 2 are −2, 3 and −2. Start 1 is the best positive match. In a separate phase comparison, 90° over 2 ms gives (π/2 rad) / (2π × 0.002 s) = 125 Hz if the offset is within the unambiguous interval.']],
    questions: [
      ['Equal pilots 1 ms apart rotate −90°. What offset does this imply near zero?', 'A negative quarter-turn in 0.001 s gives −250 Hz. The sign follows the chosen complex receiver convention.'],
      ['Why check timing if the constellation has the expected angle?', 'The angle confirms only phase-related behaviour. A sample taken too early or late can mix neighbouring symbols and cause wrong decisions at that same nominal angle.'],
    ],
    sources: [gallager('§6.7, pp. 190–192'), wireless('§3.5, channel uncertainty')],
  }),
  lesson({
    id: 'channel-estimation-and-equalisation',
    title: 'Model and undo channel distortion',
    summary: 'Tell a late copy, a shift in frequency and a change in strength apart. Use a known symbol to estimate how the path changes the signal.',
    minutes: 16,
    prerequisites: ['timing-and-carrier'],
    intuition: 'The gateway sees a main path and a reflected copy. The trace changes as the water surface and path geometry change.',
    illustration: true,
    figureAfter: 'A delayed copy can strengthen or cancel a tone',
    concepts: [
      ['A delayed copy can strengthen or cancel a tone', 'Multipath means that copies of the same waveform reach the receiver by different paths. Relative delays change how copies add across frequency. Fading is variation of received gain, for example as path phases change. A channel is frequency-selective when different frequencies in the signal band see materially different gains.'],
      ['Motion changes phase through time', 'Doppler shift is a frequency change due to changing path length. For a single path with small approach speed v in m/s and wavelength λ in metres, the shift is approximately v/λ hertz. Different paths can have different Doppler shifts, producing Doppler spread. Measurements separated by enough time or frequency can then see substantially different channel gains.'],
      ['Use a known reference to estimate the channel', 'A pilot sent as nonzero complex value X and received as Y gives a gain estimate Y/X for a single flat channel. An equaliser compensates channel distortion before deciding the symbol. Zero-forcing inverts the estimated gain. In a deep fade it amplifies noise and can become unusable. A regularised equaliser trades residual distortion for less noise amplification. A frequency-selective single-carrier channel needs a model with memory.'],
    ],
    examples: [['Test a flat estimate and a tone-dependent response', 'With pilot X = 1 and observation Y = 0.5j, the flat gain estimate is 0.5j. A later observation −0.5j maps to −1 after division. In the lab the direct tap is 1 and a 0.5 echo is delayed two samples. Tone 0 adds them in phase for gain 1.5. Tone 2 of eight rotates half a turn across the delay, giving gain 0.5.']],
    questions: [
      ['At wavelength 0.33 m and approach speed 3.3 m/s, estimate a single-path Doppler shift.', '3.3 m/s divided by 0.33 m gives about +10 Hz for approach under the stated convention.'],
      ['A tone gain drops from 1 to 0.1. What happens when it is inverted?', 'Its inverse multiplies both received amplitude and receiver noise amplitude by ten. The noise power is multiplied by one hundred and the equalised symbol is much less reliable.'],
    ],
    lab: 'multipath',
    labOptions: { responseOnly: true },
    labPrompt: 'With two samples of echo delay, raise echo gain from zero to 0.5. Compare the gain on tones 0 and 2, then move the echo delay by one sample.',
    sources: [gallager('Ch. 9, Wireless Digital Communication'), mit('Chs. 10–12, physical channels and LTI response'), wireless('Ch. 2 and §§3.4–3.5, multipath and channel uncertainty')],
  }),
];
