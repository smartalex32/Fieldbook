import { lesson, reading } from './lesson.js';
import { source } from './sources.js';

export const guidedTransport = [
  reading({
    id: 'transport-overview',
    title: 'Connect a bench to a receiver',
    summary: 'Trace a reading through a transmitter, a glass fibre and a receiver.',
    prerequisites: ['refraction-and-rays', 'laser-families-and-pulses'],
    figure: true,
    concepts: [
      ['Send a measurement to another room', 'A bench makes a measurement where the sample is. The computer that records it is farther away. A transmitter changes some property of light in step with the data. A waveguide is a structure that keeps a field near a chosen route. A receiver detects what arrives and recovers the changing signal.'],
      ['The glass can change the signal', 'A fibre is a long waveguide made of glass or another transparent material. Its core and surrounding cladding help confine light. Some light is lost as it travels. Different pieces of a short burst can also arrive at different times. A link has to preserve enough power and enough separation in time for the receiver to recognise the data.'],
    ],
    sources: [source.communications, source.waves],
  }),
  reading({
    id: 'power-and-delay-bridge',
    title: 'Read power ratios and delayed pulses',
    summary: 'Read a decibel as a power ratio and compare a pulse’s delay with its width.',
    prerequisites: ['transport-overview'],
    concepts: [
      ['Relative and absolute readings', 'A connector meter reads a smaller value on the far side. A decibel (dB) measures a ratio. For optical powers, ten times the base-ten logarithm of output divided by input gives the gain in decibels. A power ratio of one gives 0 dB. A ratio of one tenth gives −10 dB. A positive loss of 10 dB therefore subtracts 10 dB from a power reading. A decibel relative to one milliwatt (dBm) instead describes a power level. It uses the same logarithm with 1 mW as the reference.'],
      ['A trace can arrive later or wider', 'Imagine marking the middle and both edges of a pulse. The time taken by the pulse envelope to travel is its group delay. The group speed of the envelope can differ from the phase speed of the optical crests. If all parts arrive later by the same amount, the width stays the same. Differences in delay between parts of the signal can make the envelope wider.'],
      ['Read two different limits', 'A receiver sensitivity gives the input level needed under stated conditions. A timing allowance says how much broadening the receiver can tolerate. Compare power and timing separately. Two pulses that overlap too much can be hard to tell apart even if both are bright.'],
    ],
    sources: [source.waves, source.communications],
  }),
  lesson({
    id: 'guided-modes',
    title: 'Count which mode families can travel',
    summary: 'Use a fibre’s V-number to predict the first higher-order mode cutoff.',
    prerequisites: ['transport-overview', 'refraction-and-rays'],
    concepts: [
      ['A guide supports some field shapes', 'A metre of patch fibre guides light differently at two wavelengths. The core is the higher-index region. The cladding is the lower-index layer around it. Total internal reflection gives a useful ray picture. The wave picture shows that a guided mode is a cross-section field pattern that keeps its shape while advancing in phase along the guide. Part of the pattern extends as an evanescent tail into the cladding. A planar guide confines light across a layer, while a channel guide also confines it sideways.'],
      ['Use the normalized frequency', 'For a circular step-index fibre the index changes abruptly at the core edge. If the index contrast is small and the input is from air, numerical aperture describes angular acceptance and has value $\\mathrm{NA}=\\sqrt{n_\\mathrm{core}^2-n_\\mathrm{clad}^2}$. The indices and numerical aperture are dimensionless. The guide scale relative to wavelength is $$V=2\\pi a\\,\\mathrm{NA}/\\lambda_0.$$ The core radius $a$ and vacuum wavelength $\\lambda_0$ are in metres, and $V$ is dimensionless. In weak guidance the first higher-order family has cutoff at about 2.405. Below it the fundamental spatial family alone is guided. That family can support two polarization states.'],
      ['Availability and excitation are separate', 'Above cutoff, a higher-order family can be guided. Launching light with a field shape close to the fundamental may still put most power in that mode. Delays among excited modes cause modal dispersion. A graded-index design varies index gradually to reduce some differences in delay. Bends and splices can couple or attenuate modes, and fluctuations in their interference can cause modal noise. The simple V-number check tells you what the model supports. Measured launch and output data tell you what was excited. The International Telecommunication Union’s G.652 recommendation specifies a maximum measured cable cutoff of 1260 nm for the listed cable categories. That specification comes from a defined cable measurement and is distinct from the ideal dimensionless threshold of 2.405.'],
    ],
    example: ['Compare two operating wavelengths', 'Take a weakly guiding model fibre of core radius 4.1 µm and numerical aperture 0.12. At 1550 nm = 1.550 µm, $V=2\\pi(4.1\\,\\mathrm{\\mu m})(0.12)/(1.550\\,\\mathrm{\\mu m})=1.99$, so only the fundamental spatial family is guided. At 850 nm the same computation gives 3.64, above the first higher-mode cutoff. The shorter wavelength supports more spatial structure.'],
    practice: [
      ['At 1550 nm and numerical aperture 0.12, does increasing the core radius from 4.1 to 6.0 µm cross the first cutoff?', 'Yes. $V\\approx2\\pi(6.0)(0.12)/1.550=2.92$, which exceeds 2.405.'],
      ['A fibre supports two spatial mode families, but the launch excites only the fundamental. Is a two-family arrival delay guaranteed?', 'No. Modal delay differences matter when the receiver sees power from more than one mode.'],
    ],
    lab: 'fibre-modes',
    labPrompt: 'Keep the core radius at 4.1 µm and lower the wavelength from 1550 to 850 nm. Find where the higher-order family becomes available.',
    check: ['What does V = 1.99 mean in the circular weak-guidance model?', ['The fibre has exactly 1.99 modes.', 'Only the fundamental spatial family is guided.', 'There is a single polarization for all conditions.', 'No light is guided.'], 1, '1.99 is below the first higher-order cutoff. The fundamental family remains guided.'],
    equationNotation: { '\\mathrm{NA}': 'Numerical aperture for incidence from air, dimensionless.', 'n_\\mathrm{core}': 'Phase refractive index of the core, dimensionless.', 'n_\\mathrm{clad}': 'Phase refractive index of the cladding, dimensionless.', V: 'Normalized fibre frequency, dimensionless.', a: 'Core radius in metres.', 'λ_0': 'Vacuum wavelength in metres.' },
    sources: [source.waves, source.communications, source.fibre],
  }),
  lesson({
    id: 'fibre-loss-and-dispersion',
    title: 'Separate optical loss from pulse spreading',
    summary: 'Estimate fibre loss and chromatic pulse spreading using separate budgets.',
    prerequisites: ['power-and-delay-bridge', 'guided-modes'],
    concepts: [
      ['A pulse arrives dimmer and wider', 'A receiver measures good average power but sees pulses spread across adjacent time slots. Attenuation is the loss of optical power through effects such as absorption, scattering, bending and connector mismatch. Scattering is generally stronger at shorter wavelengths in silica, and absorption contributes differently across the spectrum. Telecom windows are wavelength regions where a link can make useful trade-offs in attenuation and dispersion. In a uniform fibre with attenuation coefficient $\\alpha$ in dB/km and length $L$ in km, the distributed loss is $\\alpha L$ in dB. Measure or budget connector and splice losses separately.'],
      ['Delay can depend on wavelength in a single mode', 'Chromatic dispersion means the group delay changes with wavelength. It comes from both material response and confinement by the guide. For a narrow spectrum and a roughly constant dispersion coefficient, use $$\\Delta t\\simeq |D|L\\Delta\\lambda_0.$$ The estimated spread $\\Delta t$ is in picoseconds (ps), $D$ in ps/(nm·km), $L$ in km and the source spectral width $\\Delta\\lambda_0$ in nm. The cases use the full wavelength width at half peak power for comparison. Use the same width convention for both sources. This is the spread contribution, not a prediction of total pulse width. A coefficient near zero reduces the first-order term. Recommendation G.652 identifies a zero-dispersion wavelength near 1310 nm for this fibre family, and the standard also covers use near 1550 nm.'],
      ['Find which spread applies', 'Different excited spatial modes can arrive at different times in multimode fibre. Polarization-mode dispersion is a difference in group delay between polarization states caused by asymmetry or stress. A measured pulse width can include source timing and receiver response. To reduce chromatic spread one can use a narrower source or a dispersive element with a delay trend that partly offsets the fibre’s trend. A fibre Bragg grating is a repeated index pattern that can give different wavelengths different delays. Any compensation depends on bandwidth and link conditions.'],
    ],
    example: ['A model 20 km span', 'Use 0.25 dB/km and 20 km for a fibre loss of 5.0 dB. A −4.0 dBm launch gives −9.0 dBm after the fibre alone. For a synthetic 1550 nm case with $D=17$ ps/(nm·km) and source width 0.40 nm, the spread contribution is $(17)(20)(0.40)=136$ ps. A 100 ps spread allowance is exceeded despite any power reserve the receiver may have.'],
    practice: [
      ['The −4 dBm transmitter feeds 20 km with 0.25 dB/km loss. Add 3 dB of connector and coupling loss. What arrives?', 'The distributed loss is 5 dB and the total is 8 dB. The receiver power is −4 − 8 = −12 dBm.'],
      ['At the same length and dispersion coefficient, what width meets a 100 ps chromatic-spread allowance?', '$\\Delta\\lambda_0\\le100/(17\\times20)\\approx0.294$ nm. This allocates the entire listed spread allowance to chromatic dispersion.'],
    ],
    check: ['At fixed settings, a 20 km fibre span becomes 40 km. Under constant coefficients, what happens to chromatic spread?', ['It doubles.', 'It halves.', 'It stays the same because the fibre is single mode.', 'It falls to zero.'], 0, 'First-order spread is proportional to length even with one spatial mode.'],
    equationNotation: { '\\alpha': 'Distributed optical power loss in decibels per kilometre.', L: 'Fibre length in kilometres in this budget.', D: 'Chromatic dispersion coefficient in picoseconds per nanometre per kilometre.', '\\Delta t': 'Chromatic spread estimate in picoseconds.', 'Δλ_0': 'Source width in vacuum wavelength, in nanometres.' },
    sources: [source.communications, source.fibre, source.waves],
  }),
  lesson({
    id: 'modulating-light',
    title: 'Put a signal on light',
    summary: 'Choose a way to encode data and identify what the receiver has to preserve.',
    prerequisites: ['power-and-delay-bridge', 'laser-families-and-pulses', 'coherence-and-interference'],
    concepts: [
      ['Make the changing quantity carry the message', 'A bench wants to send bits over the fibre. Modulation changes an optical property in step with a signal. On–off keying uses two intensity levels. The extinction ratio is the high power divided by the low power. A finite ratio leaves some light in the low interval, reducing the difference available to the receiver. Other systems encode states in amplitude, phase or frequency. Phase keying requires a reference that lets the receiver distinguish the states.'],
      ['Drive the source or use an external device', 'Direct modulation changes a semiconductor source’s drive, which changes emitted power. A simultaneous frequency change is called chirp. In dispersive fibre that shift can change the width of the received waveform. An external modulator sits after the source. An electro-absorption device changes how much light a material absorbs. An electro-optic phase modulator changes phase by changing index. An acousto-optic device uses a sound-driven index pattern to redirect light and can shift the optical frequency.'],
      ['Turn phase into amplitude when needed', 'A Mach–Zehnder device sends light down two arms and recombines them. Changing their relative phase moves the selected output along an interference fringe. A direct detector measures arriving optical power. A coherent receiver mixes the field with light from a local reference oscillator to retain phase information. A same-frequency reference gives homodyne detection. With an offset reference, heterodyne detection gives a beat at the frequency difference.'],
    ],
    example: ['Check two levels from a model modulator', 'Use a virtual high level of 10 µW and a low level of 1 µW at the receiver. The extinction ratio is 10:1, or $10\\log_{10}(10)=10$ dB. The power swing is 9 µW. With the same 10 µW high level and a 5 µW low level, the ratio is 2:1 and the swing is 5 µW, which leaves less separation for an intensity decision.'],
    practice: [
      ['Two symbols have equal received power and differ in optical phase by 180°. Can an ideal direct-power detector tell them apart on their own?', 'No. Squaring field magnitude gives the same result for both. Interference with a suitable reference can turn the phase difference into a detectable quantity.'],
      ['A transmitter’s emission wavelength shifts across each rising edge. Why can that matter to pulse width at the receiver?', 'Wavelengths can have different group delays. The chirped edge can spread or compress depending on the dispersion and sign of chirp.'],
    ],
    check: ['Which modulator changes output power by deliberately recombining two phase-shifted paths?', ['A direct current-driven source', 'A Mach–Zehnder modulator', 'A plain attenuating splice', 'A linear detector'], 1, 'The arm phase difference changes whether the fields add or cancel at an output port.'],
    sources: [source.lasers, source.communications, source.waves],
  }),
  lesson({
    id: 'optical-links-and-amplifiers',
    lab: 'link-budget',
    labPrompt: 'At the 20 km default, compare the power and timing decisions. Reduce the source width to 0.25 nm, then extend the span and compare the two limits again.',
    title: 'Check power and timing before adding gain',
    summary: 'Assess a link power budget, timing allowance and amplifier trade-off.',
    prerequisites: ['fibre-loss-and-dispersion', 'modulating-light'],
    concepts: [
      ['Keep a ledger of power and timing', 'A remote receiver has enough average power and still makes errors. A link budget starts with launch power in dBm, subtracts losses in dB, and adds gains in dB. Receiver sensitivity is the minimum optical power for a specified data rate, modulation and bit error ratio, the fraction of received bits decoded incorrectly. Subtract sensitivity and any explicit allowance from predicted received power to get a reserve. A separate timing check compares pulse spread and receiver response with the symbol interval, the time allotted to one data symbol.'],
      ['An amplifier changes signal and noise together', 'An optical amplifier increases power as light passes through. An erbium-doped fibre amplifier uses stimulated emission from erbium ions in a section of fibre. A semiconductor optical amplifier uses gain in a semiconductor guide. Gain varies with wavelength and falls as the input depletes the available inversion. Amplified spontaneous emission is background light generated spontaneously and amplified inside the device. An amplifier can lift both signal and background, and it cannot undo timing errors from dispersion. An electronic repeater can make new bit decisions and retime a signal if it can still recover the data.'],
      ['Share the guide and verify the delivered signal', 'Wavelength-division multiplexing uses different wavelength bands to carry separate channels. Optical filters combine and separate them. Closely spaced channels need adequate filter separation, and their powers can experience different gain and loss. Test received power, pulse shape and bit errors under expected conditions. A measured power mismatch alone does not establish which part of the path caused it.'],
    ],
    example: ['Power passes, timing fails', 'A −4 dBm launch loses 5 dB in fibre and 3 dB at other interfaces, giving −12 dBm. Against −18 dBm sensitivity the raw margin is 6 dB. Reserving 3 dB leaves 3 dB spare. The link’s predicted 136 ps chromatic spread exceeds its separate 100 ps allowance by 36 ps. A source with 0.25 nm spectral width would give $17\\times20\\times0.25=85$ ps in the same fibre model. Compare that model with a waveform and bit-error test.'],
    practice: [
      ['The receiver budget predicts −12 dBm. Production logs −14 dBm with the same −18 dBm sensitivity and a 3 dB allowance. What measured reserve remains?', 'Subtract sensitivity to get 4 dB and subtract the allowance to get 1 dB. Check the timing requirement separately.'],
      ['An amplifier adds 5 dB to the optical power in this 136 ps span. What does that tell you about the chromatic spreading?', 'The gain alone does not alter the first-order chromatic spread. An amplifier can add noise and a timing failure still requires a timing or dispersion remedy.'],
    ],
    check: ['Which evidence directly tests whether the received data survive the full link?', ['A shape of the fibre index profile', 'A published wavelength band', 'A measured bit error ratio at the specified rate and conditions', 'A computed connector loss only'], 2, 'A bit-error test drives the complete transmitter, optical path and receiver under the specified conditions.'],
    sources: [source.communications, source.fibre, source.lasers],
  }),
];
