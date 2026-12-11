import { lesson, reading } from './lesson.js';
import { source } from './sources.js';

export const lightSources = [
  reading({
    id: 'source-overview',
    title: 'How light starts and builds',
    summary: 'Explain the jobs of an energy supply, a light-emitting material and optical feedback.',
    prerequisites: ['waves-and-photons', 'coherence-and-interference'],
    figure: true,
    concepts: [
      ['Choose what the bench needs', 'A spectrum measurement needs a narrow band of light. A camera may need a wider band. A source supplies optical energy, and its wavelength, spread of frequencies and timing determine which measurements it supports. A light-emitting diode sends light from many independent emission events. A laser uses stimulated emission, in which a light field induces additional emission into the same optical mode. A mode is a field pattern the optical system supports.'],
      ['Follow energy and feedback', 'An energy supply moves material into a state that can give energy to light. Optical gain means that a field receives more power as it passes through the material. A resonator is an optical path that returns some of the field for another pass. Feedback favours the patterns and frequencies that repeat in step. An output port lets part of the returning light leave.'],
      ['Work with a virtual source', 'The bench exercises represent light and material as mathematical inputs. The instrument case asks you to read source characteristics and recognise when an enclosed system needs a safety review.'],
    ],
    sources: [source.syllabus, source.lasers, source.safety],
  }),
  lesson({
    id: 'gain-and-inversion',
    title: 'From excited material to optical gain',
    summary: 'Explain absorption and emission, then decide when feedback gives net growth.',
    prerequisites: ['source-overview', 'waves-and-photons'],
    concepts: [
      ['Three ways to exchange energy', 'In a model optical material, light of a given frequency can drive a transition between two allowed energy levels. Absorption removes energy from the light and raises the material to the upper level. Spontaneous emission occurs when excited material drops a level on its own and emits a photon. Stimulated emission occurs when the incident field induces that drop and adds light to the inducing mode. The new field contributes to the existing field at the transition frequency.'],
      ['Get more stimulated emission than absorption', 'In a simple two-level comparison with equal degeneracy, population inversion means there are more emitters in the upper level than in the lower level. Degeneracy is how many quantum states share an energy. Pumping means supplying energy to establish the required distribution. Real gain media may have other pathways and levels. With inversion, stimulated emission can outweigh absorption at the transition. Small-signal gain is the power multiplication measured with a weak input, before amplification significantly drains the inversion.'],
      ['Account for losses on the way back', 'A laser, or light amplification by stimulated emission of radiation, uses optical feedback to build a mode. In a round trip, net power multiplication is the product of the total small-signal power gain and the fraction retained after all losses including output coupling. At threshold the product is one for a resonant mode. Above threshold the initial field can grow until saturation, the decline in gain as the field draws energy from the excited material, brings gain back towards the loss.'],
    ],
    example: ['Check a virtual round trip', 'A teaching model starts with total small-signal gain 1.25 and retains 0.75 of the power after passive round-trip losses. The product is 0.9375, so about 94% of the initial power is retained and a small resonant field decays. At the same passive retention the threshold gain is $1/0.75=1.33$. This model checks a dimensionless condition and does not predict source output power.'],
    practice: [
      ['A resonant mode in a mathematical cavity gains a factor of 1.50 in a round trip and loses 30% in other processes. Does it initially grow?', 'Yes. The passive retention is 0.70, and 1.50 × 0.70 = 1.05. The small field grows until gain or another condition changes.'],
      ['A seeded amplifier makes an incoming beam brighter without returning it through the gain medium. Which part of the laser picture is absent?', 'Resonant feedback. An amplifier adds energy to the passing light without requiring that mode to reproduce itself on a return trip.'],
    ],
    check: ['What does a round-trip product of 1.00 mean at threshold?', ['The pump is off.', 'All the light is in the output port.', 'A weak resonant field has zero gain and zero loss individually.', 'Gain balances loss on each trip.'], 3, 'The small field keeps its power from one trip to the next when the gain and retention product equals one.'],
    sources: [source.syllabus, source.lasers],
  }),
  lesson({
    id: 'optical-resonators',
    title: 'Which frequencies a cavity passes',
    summary: 'Relate round-trip phase, resonance spacing, linewidth and mirror reflectance.',
    prerequisites: ['gain-and-inversion', 'coherence-and-interference'],
    relevance: 'Optional refresher on [standing waves and reflections](#course/rf-electromagnetic-engineering/standing-waves). The optical model uses frequency spacing between successive longitudinal modes.',
    concepts: [
      ['Repeated copies must return in step', 'A virtual scan through a two-mirror cavity shows narrow peaks. This Fabry–Pérot resonator is a space between two reflecting surfaces. A transmitted field is built from copies that have made different numbers of round trips. When the accumulated phase is an integer number of turns, those copies add. Longitudinal modes differ in how many half-wavelengths fit along the cavity. Transverse modes differ in their pattern across the beam. A practical curved-mirror cavity also has to reproduce the transverse field after each trip. Transverse stability asks whether nearby paraxial rays remain confined over successive trips. The passive transmission model assumes overlap and leaves transverse stability outside the calculation.'],
      ['Spacing is the inverse of the trip time', 'Adjacent longitudinal resonances differ by one phase turn per round trip. For a vacuum cavity of one-way length $L$, $$\\Delta\\nu_{\\mathrm{FSR}}=c/(2L).$$ The free spectral range $\\Delta\\nu_{\\mathrm{FSR}}$ is the peak spacing in hertz, $c$ is vacuum light speed in m/s and $L$ is in metres. The denominator is the round-trip distance. For a uniform dispersive filling, use the round-trip group delay to estimate the local spacing. Group delay is the travel time of the envelope of a narrowband signal.'],
      ['Higher reflectance sharpens the peaks', 'At fixed length, more reflective mirrors let the different copies build over more trips. The linewidth is the width of a peak at half its maximum power. Finesse is spacing divided by linewidth. For identical lossless mirrors with power reflectance $R$, the ideal transmission at detuning $d$ in units of one free spectral range is $$T=\\frac{1}{1+\\frac{4R}{(1-R)^2}\\sin^2(\\pi d)}.$$ The power fractions $T$ and $R$ and detuning ratio $d$ are dimensionless. Scanning a passive resonator shows its transmission, while the emitted spectrum of a laser also depends on gain, loss and which modes compete successfully.'],
      ['Find both half-power crossings', 'At the centre of the synthetic lossless peak, transmission is one. To halve it at 90% reflectance, set the denominator to two. This gives $360\\sin^2(\\pi d)=1$. Take the inverse sine of $1/\\sqrt{360}$ in radians and divide by $\\pi$. The two crossings lie about 0.01678 spacings either side of the peak. At 999.3 MHz per spacing, each crossing lies 16.77 MHz from the centre, so the full linewidth is 33.55 MHz and the finesse is about 29.79.'],
    ],
    example: ['Predict spacing and the valley between peaks', 'The mirrors in a synthetic vacuum cavity are 0.150 m apart. The light travels 0.300 m per trip, so the spacing is $299{,}792{,}458\\,\\mathrm{m/s}/(0.300\\,\\mathrm m)=999.3$ MHz. With $R=0.90$, the Airy coefficient is $4(0.90)/(0.10)^2=360$. At a detuning of half a spacing, the sine squared is one, so $T=1/361\\approx0.00277$. At each resonance the ideal transmission is one.'],
    practice: [
      ['A lossless vacuum model grows from 0.15 m to 0.30 m. What happens to the resonance spacing?', 'The round-trip time doubles, so the spacing falls from about 999 MHz to about 500 MHz.'],
      ['Identical mirror reflectances rise at fixed cavity length. Which changes more directly, the peak spacing or the linewidth?', 'The linewidth narrows. The peak spacing is set by the round-trip delay, which is fixed here.'],
    ],
    lab: 'resonator',
    labPrompt: 'Compare valleys and peak widths at 90% and 60% reflectance. Open the central peak detail and subtract the two half-power detunings to check the linewidth. Then double the length and track the spacing in megahertz.',
    check: ['A 0.30 m vacuum cavity has which approximate longitudinal spacing?', ['250 MHz', '500 MHz', '1,000 MHz', '2,000 MHz'], 1, 'Divide the vacuum light speed by the 0.60 m round trip to get about 500 MHz.'],
    equationNotation: { 'Δν_FSR': 'Free spectral range, the frequency spacing of longitudinal peaks, in hertz.', c: 'Vacuum speed of light in metres per second.', L: 'One-way cavity length in metres.', d: 'Frequency detuning expressed as a dimensionless number of resonance spacings.', T: 'Transmitted power fraction.', R: 'Single-mirror power reflectance.' },
    sources: [source.passiveResonator],
  }),
  lesson({
    id: 'laser-families-and-pulses',
    title: 'Choose a source by its output',
    summary: 'Compare continuous and pulsed light, and explain why the gain medium matters.',
    prerequisites: ['gain-and-inversion', 'optical-resonators'],
    concepts: [
      ['Steady light or discrete bursts', 'An absorption instrument can average a continuous signal. A light detection and ranging system times a pulse return. A continuous-wave source supplies light steadily in time in this model. Pulsed sources emit finite bursts. Repetition frequency gives the number of pulses per second, while pulse duration gives the time occupied by each pulse. With identical pulses, $$P_\\mathrm{avg}=E_p f_\\mathrm{rep}.$$ Average power $P_\\mathrm{avg}$ is in watts, pulse energy $E_p$ in joules and repetition frequency $f_\\mathrm{rep}$ in hertz. For ideal rectangular pulses of duration $\\tau_p$ seconds, peak power is $P_\\mathrm{pk}=E_p/\\tau_p$ in watts. For a shaped pulse the energy is the area under the power versus time curve.'],
      ['What sets the timing and the spectrum', 'Gating means turning a steady beam on and off with a separate device or controlling the source output. Gain switching makes a brief burst by changing the gain. Q-switching stores excitation while cavity loss is high, then releases energy when loss drops. Mode locking holds several longitudinal modes at fixed relative phases so their fields add into a repeated pulse train. A short pulse needs a spread of optical frequencies. A spectrometer can see that spread even when its electrical output is averaged.'],
      ['Families differ in the material supplying gain', 'Gas lasers use excited atoms or molecules. A helium–neon line is used as a wavelength reference in many calibration examples. Solid-state lasers can use ions in crystals, and fibre lasers use ions in a guided glass core. Semiconductor lasers use electron and hole recombination in a chip and are common in communications. A gain band is the range over which a material can amplify light. Identical emitter environments contribute similar broadened lines. A distribution of environments can broaden the combined spectrum even further. Cavity modes lie inside or outside that gain band. Choose a family by wavelength, spectral width, timing and the instrument’s approved enclosure.'],
    ],
    example: ['Distinguish a meter reading from a pulse peak', 'A virtual source produces identical 2 nJ rectangular pulses lasting 20 ns at 5 kHz. The average power is $2\\times10^{-9}\\,\\mathrm J\\times5\\times10^3\\,\\mathrm{s^{-1}}=10\\,\\mathrm{\\mu W}$. The ideal peak is $2\\times10^{-9}\\,\\mathrm J/(20\\times10^{-9}\\,\\mathrm s)=0.10$ W. A slow detector may show the average even when a fast receiver responds to the peak.'],
    practice: [
      ['The repetition frequency of the virtual 2 nJ pulse source doubles while shape and duration stay fixed. What happens to the average power?', 'It doubles from 10 µW to 20 µW. The individual pulses still have 2 nJ.'],
      ['A source specification gives only average power and repetition frequency. Which further property is needed to estimate peak power for a rectangular pulse?', 'Pulse duration. Average power divided by repetition gives pulse energy, and energy divided by duration gives the peak.'],
    ],
    check: ['Which source property directly tells you how much energy arrives in one pulse?', ['Repetition frequency', 'Cavity length', 'Pulse energy', 'Gain bandwidth'], 2, 'Pulse energy is the integral of optical power over the pulse.'],
    equationNotation: { 'P_\\mathrm{avg}': 'Time-averaged optical power in watts.', E_p: 'Energy per pulse in joules.', 'f_\\mathrm{rep}': 'Pulse repetition frequency in hertz.', 'τ_p': 'Pulse duration in seconds.', 'P_\\mathrm{pk}': 'Peak optical power in watts.' },
    sources: [source.lasers, source.communications, source.nistLength],
  }),
  lesson({
    id: 'laser-safety',
    title: 'Read a laser hazard scenario',
    summary: 'Recognise changes in accessible exposure and choose a safe disposition for an enclosed instrument.',
    prerequisites: ['source-overview', 'laser-families-and-pulses'],
    concepts: [
      ['Check what people can actually reach', 'A technician sees an enclosure warning on a microscopy station. Laser product classification describes hazards associated with the light that can be accessed under the stated conditions. An enclosed product can contain a source whose light would be hazardous with a panel removed. An interlock is a protective control that prevents or stops access under specified conditions. An interlock fault changes the evidence available for safe use.'],
      ['Consider invisible light and reflections', 'Wavelength, accessible power or pulse energy, exposure duration, and optical aids all affect the hazard. A mirror-like reflection can deliver a concentrated beam. Some equipment emits infrared light that eyes cannot see. A microscope or other viewing aid can concentrate light collected by its optics. Product labels and the laboratory’s approved documentation tell you which protective controls apply.'],
      ['Read a class label in context', 'The International Electrotechnical Commission (IEC) uses accessible emission limits to classify products in IEC 60825-1. Class 1 controls accessible emission under its classification conditions. Class 2 covers visible light with exposure risks under some viewing conditions. Direct viewing risk rises through Class 3R and 3B. Class 4 can also present reflected-beam, skin and fire hazards. IEC 60825-2 calls for a hazard assessment at accessible points in optical fibre systems. A disconnected port or a break changes which light may be accessible. Automatic shutdown or power reduction can be part of a designed fibre system’s controls.'],
      ['Use the lab’s controls and authorisation', 'Isolation by enclosure, barriers and interlocks takes priority over reliance on someone noticing a beam. Administrative controls include training, access restrictions and the lab’s approved procedure. Any required eye protection must be selected by the laboratory’s safety programme. Optical density describes how strongly its filter attenuates a specified wavelength. Maximum permissible exposure describes a limit on exposure in specified conditions. Nominal ocular hazard distance is where the exposure on the beam axis reaches that limit. In the United States, American National Standards Institute (ANSI) Z136.1 addresses safe use. The venue’s safety programme applies the applicable limits and controls. A fault, unmet procedure, or uncertain equipment state calls for stopping and contacting the responsible person.'],
    ],
    relevance: 'For an installed system, use the product manual and the laboratory’s approved safety procedure.',
    example: ['An interlock reports an unexpected state', 'A virtual microscope has valid calibration data and also reports an interlock fault after an enclosure service. Separate measurement evidence from access evidence. Set the instrument aside and record the warning for the responsible lab lead. Resume only after the approved verification restores evidence that the enclosure and interlock are working.'],
    practice: [
      ['A closed fibre instrument carries an infrared signal and its status light is visible. Does the colour of the status light establish the optical hazard?', 'No. The status indicator and the signal are different light sources. Use the product classification, the approved operating conditions and current state of the controls.'],
      ['A manufacturer labels a contained laser product for normal use. What must you check before relying on that classification following enclosure damage?', 'Stop and have the laboratory verify accessible exposure and the state of its safeguards. The normal-use classification applies under defined conditions.'],
    ],
    check: ['An enclosed scientific instrument reports an interlock fault. What is the appropriate disposition?', ['Continue if the optical signal still looks correct.', 'Use a camera as proof that the beam is absent.', 'Disable the notification so the simulation continues.', 'Stop use and report the fault for approved verification.'], 3, 'A valid-looking measurement does not establish that an enclosure still controls accessible radiation.'],
    sources: [source.safety, source.iecProduct, source.iecFibre, source.ansiSafety, source.hazardTerms],
  }),
];
