const tutorial = (label, page) => ({ label, url: 'https://www.radartutorial.eu/' + page });

export const technology = [
  {
    id: 'radar-history-and-bands',
    title: 'Radar history & frequency bands',
    summary: 'Follow the shift from detecting a reflected radio wave to measuring phase, motion, and the shape of Earth’s surface.',
    lab: 'radar-history-and-bands',
    intuition: 'A guitar string and a bass string move differently, and each suits a different part. Radar engineers choose between short and long waves in the same way. Each choice brings its own strengths.',
    figureAfter: 'Band names and wavelength',
    conceptFigures: {
      'From reflection to ranging': 'early-radio-reflection',
      'Coherence and imaging': 'phase-lines-up',
    },
    labPrompt: 'Start at 3 GHz, which is in S-band. Move Carrier frequency to 10 GHz in X-band and compare the wavelength and the beam. Then change Dish diameter to 1 m.',
    concepts: [
      { title: 'From reflection to ranging', text: 'Early experiments showed that objects reflect radio waves and can be detected from a distance. Christian Hülsmeyer demonstrated an early ship-detection device in 1904. Timed pulses later made round-trip delay a direct range measurement.' +
          '\n\nAn early detector could signal that an object crossed a radio link without estimating a distance. A repeatable time marker on a transmitted pulse made distance measurable. Directional antennas and recorders later made it possible to inspect where echoes appeared across a full scan.' },
      { title: 'Coherence and imaging', text: 'Phase is the place a wave has reached within its cycle. If a radar keeps the phase of its transmitted wave steady and repeatable, it is called coherent. It can then compare the phase of one echo with the next. A steady change in phase shows motion, which is called the Doppler effect. Later lessons explain it.' +
          '\n\nCoherence also makes detailed images possible. A synthetic aperture radar, or SAR, records echoes from many positions along its path. Seasat carried a civilian SAR into orbit in 1978.' +
          '\n\nTo bring one point on the ground into focus, the processor works out the path length from each position to that point and corrects the phase for it. The echoes from that point then line up and add. Echoes from other points do not. Steady timing is needed for range, and steady phase is needed for motion and imaging.' },
      { title: 'Band names and wavelength', text: 'Letters such as L, S, C, X and K name parts of the radio spectrum. Frequency sets the wavelength through \\(\\lambda = \\frac{c}{f}\\), where \\(\\lambda\\) is the wavelength, \\(c\\) is the wave speed and \\(f\\) is the frequency. At 3 GHz the wavelength in free space is about 10 cm. At 10 GHz it is 3 cm.' +
          '\n\nA dish of a given size makes a narrower beam when the wavelength is shorter. Two equal dishes at 3 GHz and 10 GHz therefore see different amounts of detail across the beam.' +
          '\n\nA short wavelength has costs too. Rain weakens it more, and small drops scatter it differently. A letter only names a range of frequencies. National rules decide which frequencies a radar may use and how.' },
    ],
    questions: [{ prompt: 'What changes when the same aperture is used at twice the carrier frequency?', answer: 'Wavelength halves and the idealized beamwidth scales down by about a factor of two. Range resolution stays the same if occupied bandwidth stays the same.' }],
    sources: [tutorial('Radartutorial · Historical overview', '04.history/en/hi04.en.html'), tutorial('Radartutorial · Radar basics and band terminology', '01.basics/en/rb02.en.html')],
  },
  {
    id: 'civilian-antenna-families',
    prerequisites: ['antenna-aperture-patterns'],
    title: 'Antenna families & angle estimation',
    summary: 'Compare physical aperture designs and see how an antenna pattern shapes measurements.',
    lab: 'civilian-antenna-families',
    intuition: 'A garden hose, a sprinkler and a watering can all use the same water. Each spreads it differently. Antennas share out radio power in just as many ways.',
    figureAfter: 'Coverage patterns',
    conceptFigures: {
      'Reference, wire, and broadband antennas': 'wire-antennas',
      'Reflector, slot, and active apertures': 'aperture-antennas',
      'Angle estimates within a beam': 'sum-and-difference',
    },
    labPrompt: 'The pencil beam misses the aircraft at 40 km. Raise Beam elevation until it is detected. Then set Beam elevation to 4° again and compare how much of the flight path the fan beam and the shaped beam cover.',
    concepts: [
      { title: 'Reference, wire, and broadband antennas', text: 'An isotropic antenna, which sends equally in all directions, does not exist. It is used as a reference for gain.' +
          '\n\nA half-wave dipole is a straight rod, half a wavelength long and fed in the middle. It sends most power out to its sides and almost none along its ends. A Yagi adds rods that are not connected but that steer the wave one way. A log-periodic antenna has rods of many lengths, so a different part of it works at each frequency.' +
          '\n\nWhen you choose an antenna, state both the direction and the polarization you need. For a test, a well-known pattern can matter more than high gain.' },
      { title: 'Reflector, slot, and active apertures', text: 'A dish reflects the wave from a small feed, often a horn, and sends it out from a wide opening. A Cassegrain antenna adds a second, smaller reflector so that the feed can sit at the centre of the dish.' +
          '\n\nA slotted waveguide is a metal tube with openings that each let out part of the wave. An active array spreads many small transmitters and receivers across a panel. It can change the beam electronically.' +
          '\n\nIn every case the parts of the opening must work in step. An uneven feed, a dented dish or modules that heat up differently disturb the phase and weaken the beam.' },
      { title: 'Coverage patterns', text: 'A pencil beam is narrow both sideways and up and down. It concentrates the power but covers little at a time. A fan beam is narrow one way and wide the other, so it sees many heights at once and cannot tell them apart.' +
          '\n\nAn aircraft at a fixed height is close to the radar when it is seen at a steep angle. Less gain is enough there. A beam whose power falls as \\(1/\\sin^2\\) of the elevation angle keeps the echo equally strong along such a flight path. This is the cosecant-squared pattern.' +
          '\n\nSome civil radars use a low and a high beam together. Start from the coverage that is needed, and only then compare gain.' },
      { title: 'Angle estimates within a beam', text: 'One echo in one beam only tells you that something is within the beam. Monopulse compares the same echo in two or more beams at the same moment. The difference between them, divided by their sum, gives the angle from the centre. Dividing by the sum removes most of the effect of a strong or weak echo.' +
          '\n\nOlder radars moved a single beam in a small circle and compared echoes over time, which is called conical scanning. If the echo changes strength during the circle, the angle is wrong.' +
          '\n\nNear the centre the ratio changes evenly with angle, so its slope can be calibrated. State the range of angles for which that holds. When the sum is very small, the ratio is unreliable.' },
    ],
    questions: [{ prompt: 'Why would a weather sensor trade a narrow elevation beam for a broader one?', answer: 'A broad beam illuminates more of the storm per elevation pointing. It also averages a larger vertical volume, which can hide thin layers or blend returns from different heights.' }],
    sources: [tutorial('Radartutorial · Antenna engineering', '06.antennas/en/an01.en.html'), tutorial('Radartutorial · Radar devices index', '06.antennas/en/an02.en.html')],
  },
  {
    id: 'rf-transmitter-families',
    prerequisites: ['transmitters-tr-isolation'],
    title: 'Transmitters, coherence & RF routing',
    summary: 'Connect familiar transmitter and antenna components to the pulse timing and phase you see in a radar trace.',
    lab: 'rf-transmitter-families',
    concepts: [
      { title: 'A waveform starts with a timing reference', text: 'A synthesizer or waveform generator sets the phase, modulation, and timing. A power amplifier raises the RF output. A legacy pulsed modulator supplies a timed high-voltage pulse, and a thyratron was historically used as its controlled switch.' +
          "\n\nDraw the reference clock, pulse trigger, and modulation on one time axis. A frequency sweep can be accurate yet misregistered with receive samples if its trigger has an offset. Both the frequency reference and the event timing matter to repeatable range measurement." },
      { title: 'Coherence architectures', text: 'A fully coherent chain amplifies a waveform tied to a stable reference. A pseudo-coherent pulsed oscillator may start with a different phase each pulse. Sampling each transmitted pulse gives the receiver a corresponding phase reference for some coherent comparisons.' +
          "\n\nThe test of coherence is whether receive samples preserve a repeatable phase relationship across the planned observation. A stable shared oscillator can establish that relationship directly. Measuring the outgoing reference is another route when individual transmit pulses begin at different phases." },
      { title: 'Power device families', text: 'A magnetron is usually a microwave oscillator. Klystrons amplify through electron bunching between resonant structures. Traveling-wave tubes use a distributed interaction with the electron beam. Crossed-field amplifiers form another vacuum-device family. Solid-state amplifiers can be combined centrally or distributed in active-array modules.' +
          "\n\nCompare output power, bandwidth, efficiency, and how a design can be serviced. Distributed solid-state modules may continue operating after a few fail, with a changed pattern. A central high-power device has a different failure mode. Compare through observed aperture performance, including cooling and calibration." },
      { title: 'Duplexer and diplexer', text: 'A duplexer routes transmit and receive intervals at a shared antenna and helps isolate the receiver during transmission. Branch and balanced duplexers are historical microwave implementations. PIN-diode switches give electrical control. A diplexer separates paths primarily by frequency.' +
          "\n\nLabel actual ports with both time and frequency. Duplexing routes the transmit and receive paths around a shared antenna. Diplexing routes different frequency regions. An equipment label alone does not establish that the routes achieve sufficient isolation during a high-power transmit interval." },
    ],
    questions: [{ prompt: 'A coastal sensor has stable pulse timing but its transmit phase changes from pulse to pulse. What measurement is most directly affected?', answer: 'Pulse-to-pulse Doppler requires a meaningful phase reference. A stable pulse clock still supports delay measurements, but coherent phase comparison requires tracking or controlling the transmit phase.' }],
    sources: [tutorial('Radartutorial · Transmitters', '08.transmitters/en/tx01.en.html'), tutorial('Radartutorial · Radar devices index', '06.antennas/en/an02.en.html')],
  },
  {
    id: 'receiver-architectures',
    prerequisites: ['receiver-noise-calibration', 'iq-phasors-spectra'],
    title: 'Mixing, dynamic range & gain control',
    summary: 'Trace a weak received signal through frequency translation, gain, filtering, and digitization.',
    lab: 'receiver-architectures',
    concepts: [
      { title: 'Superheterodyne and image frequency', text: 'A mixer combines an incoming radio-frequency (RF) signal with a known oscillator signal. One result has the difference between their frequencies. The receiver can use this as its intermediate frequency (IF). Two RF frequencies on opposite sides of the local oscillator can produce the same IF. Front-end filtering rejects the unwanted image. Double conversion uses two intermediate frequencies so the stages can trade image rejection against channel selectivity.' +
          "\n\nA 100 MHz local oscillator translates inputs at 90 and 110 MHz to the same magnitude 10 MHz IF. An RF preselector or image-reject architecture separates them before their outputs become indistinguishable. Mark which side of the oscillator the wanted signal occupies before identifying the image." },
      { title: 'Gain controls have different jobs', text: 'Sensitivity time control varies gain with time after transmit to handle large near-range echoes. Automatic gain control responds to received level. A logarithmic amplifier compresses dynamic range. Swept gain varies over a measurement interval, while automatic frequency control corrects frequency offsets.' +
          "\n\nAutomatic gain control responds to a measured level. Sensitivity time control deliberately reduces sensitivity early in a pulse cycle so strong nearby returns are less likely to overload the chain. Log the gain profile alongside calibrated echo strength so that a gain change cannot look like new scene physics." },
      { title: 'Receiver noise and sensitivity', text: 'Noise temperature describes equivalent input noise. Noise figure measures degradation of SNR relative to a reference input noise temperature. A low-noise first gain stage can reduce the contribution of later stages. Filtering limits noise bandwidth, while headroom determines whether large signals remain linear.' +
          "\n\nRefer both signal and noise to the same plane, then add the detection margin appropriate to the waveform and integration. A good noise figure improves sensitivity in weak-signal conditions. It cannot rescue a front end overloaded by a nearby signal, where clipping and spurious products become limiting." },
    ],
    questions: [{ prompt: 'A 100 MHz local oscillator feeds a 10 MHz IF. Which two possible RF tones give this IF?', answer: '90 MHz and 110 MHz produce a 10 MHz difference. A preselector can reject the side that falls outside the intended receive band.' }],
    sources: [tutorial('Radartutorial · Receiver technology', '09.receivers/en/rx01.en.html')],
  },
  {
    id: 'radar-plot-processing',
    prerequisites: ['range-doppler-mti'],
    title: 'Coherent processing & plot extraction',
    summary: 'Distinguish radio samples, detections, consolidated plots, and tracks.',
    lab: 'radar-plot-processing',
    concepts: [
      { title: 'Phase, frequency, and pulse-pair estimates', text: 'I/Q demodulation preserves signed phase rotation. Pulse-pair processing estimates mean Doppler from the phase of successive-sample correlation. An FFT shows energy across Doppler bins. Magnitude-only detection discards the phase reference. Blind speeds arise when a sampled periodic phase increment wraps to the same value as a stationary echo.' +
          "\n\nPulse-pair processing averages products of successive samples and takes their argument to estimate the average phase increment. Convert the phase to a frequency with the known pulse interval. If the correlation is weak or the phase wrapped, report the confidence and ambiguity limits before interpreting it as wind speed." },
      { title: 'Clutter handling', text: 'A clutter map records recurring background returns by position. Moving-return filters use slow-time variation. A wind estimate can help distinguish atmospheric drift from other phenomena in weather processing. Legacy approaches include Dicke Fix for short interference spikes and fast time constant filtering for removing slowly varying components.' +
          "\n\nStationary terrain and precipitation can overlap in measured Doppler, especially near zero radial wind. Removing a narrow band around zero can reduce clutter while also suppressing valid weather. Compare processed and unprocessed data and mark where the filter has materially reduced sensitivity." },
      { title: 'Plot extraction', text: 'A detector flags cells, a plot extractor merges neighboring returns or consecutive hits, and a plot combiner reconciles observations from channels or sweeps. A sliding window can test local persistence. A weighted center gives a candidate position, while measurement timestamps let later software compare or fuse reports at the correct time.' +
          "\n\nA threshold crossing is one candidate range–angle or range–Doppler cell. Nearby candidates often belong to the same physical response, so plot extraction clusters them and estimates location and uncertainty. A tracker needs the plot timestamp and formation choices to distinguish a real trajectory change from processing jitter." },
    ],
    questions: [{ prompt: 'Why retain a precise measurement timestamp when forwarding a consolidated plot?', answer: 'Beam dwell, processing, and transport all introduce delays. A tracker predicts to the measurement time before comparing a plot to its prediction. Treating arrival time as measurement time systematically shifts a moving estimate.' }],
    sources: [tutorial('Radartutorial · Signal processing', '10.processing/en/sp01.en.html'), tutorial('Radartutorial · Radar devices index', '06.antennas/en/an02.en.html')],
  },
  {
    id: 'radar-display-formats',
    prerequisites: ['from-echo-to-display', 'tracking-models-kalman'],
    title: 'Radar scopes & display geometry',
    summary: 'Inspect the same three-dimensional returns as a range trace, plan view, or vertical slice.',
    lab: 'scopes',
    labPrompt: 'Switch between A-scope, plan view and RHI. Compare which coordinates describe a reflector in each display.',
    concepts: [
      { title: 'A- and B-scopes', text: 'An A-scope plots amplitude against delay or range along the current look direction. A B-scope uses a rectangular frame with bearing and range as its coordinates. Both need an explicit axis definition and scale.' +
          "\n\nAn A-scope represents strength along a range axis for a single look. A B-scope uses a second axis for direction, often azimuth. A strong stationary echo can be inspected on the A-scope while its spread across looks is clearer on the B-scope. Check the axes before comparing widths." },
      { title: 'Plan and height views', text: 'A plan position indicator (PPI) places echoes in azimuth and range around the sensor. The map in this lab projects horizontal range onto a plane. A range-height indicator (RHI) shows a vertical slice at a chosen bearing. A narrow slice can omit a strong return in a neighboring sector.' +
          "\n\nA plan position indicator lays out range and bearing as a horizontal map. A range–height indicator shows the vertical distribution along a selected direction. A storm that looks compact in plan can cover several kilometres vertically. The displays do not imply every altitude was measured simultaneously." },
      { title: 'Raster and angular displays', text: 'Raster describes how a display fills pixels and can be used with many coordinate mappings. A beta-scan display presents angular coordinates. Operators need units, orientation, age, and quality flags to interpret symbols or colors correctly.' +
          "\n\nWhen interpolation turns angular cells into rectangular pixels, the pixel grid can look more regular than the underlying coverage. At long range the same angular interval spans more metres. Record sample spacing, effective resolution, and display projection separately." },
    ],
    questions: [
      { prompt: 'Two radar echoes have the same horizontal distance and bearing but different heights. Can a plan-view display separate them by position?', answer: 'No. Their horizontal coordinates coincide, so the returns can occupy the same point on the display.' },
      { prompt: 'Two radar echoes have the same horizontal distance and bearing but different heights. Can a height-view display separate them?', answer: 'Yes, if their height difference exceeds the vertical resolution.' },
      { prompt: 'Two radar echoes have the same horizontal distance and bearing but different heights. Can a range trace separate them?', answer: 'Their different heights give different slant ranges, so a sufficiently resolved range trace can distinguish the returns.' },
    ],
    sources: [tutorial('Radartutorial · Radar indicators', '12.scopes/en/sc01.en.html')],
  },
  {
    id: 'frequency-diversity',
    prerequisites: ['multipath-terrain-weather', 'phase-as-a-place-in-a-cycle'],
    title: 'Frequency diversity & fading',
    summary: 'Use independent looks to understand why an echo can fade even when the observed surface has changed very little.',
    lab: 'frequency-diversity',
    concepts: [
      { title: 'Coherent cancellation', text: 'Two scattering paths add as fields. A change in frequency changes their phase difference, so an echo can be strong at one frequency and weak at another. This sensitivity is one reason a single amplitude reading is hard to interpret.' +
          "\n\nSuppose a direct reflection and a ground-bounce reflection arrive with similar strength and opposite phases. Changing frequency changes the phase corresponding to their path difference and may move the null. This can complement repeated looks at one frequency when the scene remains essentially fixed." },
      { title: 'Independent looks', text: 'Frequency diversity combines results from sufficiently separated frequency channels. The benefit depends on how quickly echoes decorrelate across frequency and how the channels are weighted. Power, bandwidth, receiver noise, and processing losses still have to be accounted for.' +
          "\n\nTwo nearby bands may fade together if the path differences are small. Treat frequency looks as independent only after estimating their dependence across representative scenes. Effective diversity is a property of both the chosen spacing and the scattering environment." },
      { title: 'Calibration and combining', text: 'Estimate response and background noise in each channel before comparing or combining measurements. Phase alignment is required for coherent sums. Power-based sums or decision fusion avoid that phase requirement but have different probability statistics.' +
          "\n\nCorrect per-band gain and delay before comparing or combining returns. Coherent combining requires a trustworthy relative phase model. Power combining relaxes that requirement but has different detection statistics and cannot reconstruct a phase history." },
    ],
    questions: [{ prompt: 'Do two tightly spaced frequencies guarantee independent fades?', answer: 'No. If the scene’s response changes slowly over that spacing, the two amplitudes remain correlated and can fade together. Independence is an assumption to test with data.' }],
    sources: [tutorial('Radartutorial · Frequency diversity index', '05.bistatic/en/bs02.en.html')],
  },
  {
    id: 'transmission-lines-waveguides',
    prerequisites: ['what-travels-in-a-radio-wave', 'inside-a-radar-radio'],
    title: 'Transmission lines, waveguides & matching',
    summary: 'Change the termination on a model RF line and see reflected power and standing waves emerge.',
    lab: 'matching',
    concepts: [
      { title: 'Impedance and standing waves', text: 'Just as a dielectric boundary can reflect an airborne wave, a load can reflect a guided wave if its impedance differs from the line impedance. A standing-wave envelope forms from forward and backward voltages. The voltage standing-wave ratio is (1 + |Γ|)/(1 − |Γ|), where Γ is the voltage reflection coefficient.' +
          "\n\nA reflected voltage wave supplies the additional voltage and current needed to satisfy a mismatched load. Moving down the line changes its phase relative to the incident wave. That creates repeated voltage peaks and troughs even though the source amplitude is constant." },
      { title: 'Coax and waveguide', text: 'Coax supports a fundamental TEM mode. A hollow metallic waveguide supports TE and TM modes, each with a cutoff frequency that depends on guide shape and size. Skin effect concentrates RF current near conductor surfaces, contributing to loss.' +
          "\n\nAn ideal coaxial line supports a fundamental mode without a geometric cutoff. A hollow rectangular guide supports distinct field patterns only above their cutoff frequencies. When more than one mode propagates, bends or transitions can redistribute energy between modes and alter the phase response." },
      { title: 'Bends, transitions, and matching', text: 'Bends, joints, stubs, and connectors change the boundary conditions. Good transitions preserve the intended mode and reduce reflections. Rotary joints carry RF across a moving interface. A feed horn transforms a guided field into a beam, while a dummy load absorbs power for a controlled test.' +
          "\n\nA match that looks excellent at one frequency may vary strongly across a chirp. Inspect both return loss and insertion loss over the full occupied bandwidth. A reflection affects delivered energy, while unequal phase delay across the band can also broaden the compressed pulse." },
    ],
    questions: [{ prompt: 'A lossless 50 Ω line is terminated in a 100 Ω load. How much incident power reflects?', answer: 'The voltage reflection coefficient at the load is \\(\\frac{100 - 50}{100 + 50} = \\frac{1}{3}\\). Its squared magnitude is \\(\\frac{1}{9}\\), so about 11.1% of incident power reflects.' }],
    sources: [tutorial('Radartutorial · Transmission lines and waveguides', '03.linetheory/en/tl03.en.html')],
  },
  {
    id: 'rf-subassemblies',
    prerequisites: ['transmission-lines-waveguides'],
    title: 'RF subassemblies & semiconductor devices',
    summary: 'Read a radar hardware block diagram and identify which parts route, sample, filter, or convert a signal.',
    lab: 'rf-subassemblies',
    concepts: [
      { title: 'Routing and signal sampling', text: 'A circulator routes energy successively among ports. An isolator absorbs reflected power through a terminated port. A directional coupler samples a fraction of forward or reverse power. Hybrid couplers split or recombine signals with specified phase relationships.' +
          "\n\nA directional coupler samples a known fraction of a wave traveling in one direction, which supports separate estimates of forward and reflected power. A circulator instead routes energy between ports. Both introduce loss and have limited isolation. Read the specifications at the intended frequency and temperature." },
      { title: 'Frequency selection and phase reference', text: 'Resonators, dielectric or surface-acoustic-wave filters, and low-, high-, or band-pass networks shape the spectrum. A phase-locked loop keeps a signal lined up with a reference. It compares an oscillator to a stable reference. A mixer translates frequency and an ADC measures voltage at sample times. A radome protects an aperture while introducing frequency- and angle-dependent effects.' +
          "\n\nThe local oscillator gives mixing a phase and frequency reference. Filters then decide which products reach the next stage. A spurious mixing product can land inside the final passband and look like a real signal, so trace any unexplained line by examining its response to a controlled input." },
      { title: 'Semiconductor building blocks', text: 'Doping supplies mobile carriers in a semiconductor. A PN junction conducts asymmetrically. PIN diodes switch or attenuate RF, varactors supply voltage-dependent capacitance, and Gunn or IMPATT devices can support microwave oscillation. Bipolar and field-effect transistors provide amplification or switching. Tunnel and Zener diodes illustrate other junction behaviors.' +
          "\n\nA PIN diode can act as a controlled RF switch or attenuator. Check its on-loss, off-isolation, and switching time separately. The first reduces usable signal, the second determines how much remains in a disabled path, and the third can make the earliest receive interval unusable." },
      { title: 'Position and reference signals', text: 'An angular encoder or resolver reports antenna orientation. A rotary joint or slip ring transfers signals through a rotating assembly. Calibration reflectors and synthetic echo generators provide reference responses for the measurement chain.' +
          "\n\nA shared time source and an antenna encoder solve different problems. The former aligns clocks while the latter reports physical pointing. A time mismatch between the encoder and sample stream can bias the bearing even when each device meets its own resolution specification." },
    ],
    questions: [{ prompt: 'Which component would help distinguish forward transmitter power from power reflected by a load?', answer: 'An appropriately oriented and calibrated directional coupler can sample the forward and reverse traveling waves separately.' }],
    sources: [tutorial('Radartutorial · Radar subassemblies', '17.bauteile/en/bt03.en.html'), tutorial('Radartutorial · Semiconductor basics', '21.semiconductors/en/hl03.en.html')],
  },
  {
    id: 'radar-bench-measurement',
    prerequisites: ['receiver-architectures'],
    title: 'Radar measurement & calibration',
    summary: 'Choose a test instrument based on the physical quantity and uncertainty you need to report.',
    lab: 'radar-bench-measurement',
    concepts: [
      { title: 'Oscilloscope, spectrum analyzer, and network analyzer', text: 'An oscilloscope records voltage versus time. A spectrum analyzer measures level versus frequency within a stated resolution bandwidth. A network analyzer applies a known stimulus and measures complex reflection or transmission. A calibrated power sensor measures RF power at its reference plane.' +
          "\n\nUse the scope for timing, the spectrum analyzer for power versus frequency, and the vector network analyzer for complex transmission and reflection at defined ports. A reading in dB can describe a ratio or have a named absolute reference. Record the measurement quantity with the number." },
      { title: 'Pulse and receiver measurements', text: 'Pulse width and delay use defined crossing points. Sensitivity depends on measurement bandwidth and the criterion for identifying an echo. Dynamic range compares small measurable signals against compression or saturation limits. Synthetic echoes help verify receiver response without changes in weather or geometry.' +
          "\n\nA narrower analyzer bandwidth reduces integrated noise reported at each spectral point. A limited scope bandwidth can make an edge look slower. Repeat the measurement with a reference signal to establish how much of the observed feature belongs to the measurement instrument." },
      { title: 'Calibration plane and uncertainty', text: 'Cable losses and connector reflections between a reference plane and the device can bias the reported result. Report calibration, uncertainty, waveform assumptions, repeatability, and instrument settings with pulse sidelobes, reflected power, phase noise, and gain-versus-range measurements.' +
          "\n\nMoving calibration to the device connector removes measured effects of the cables up to that plane. Cable flex, connector repeatability, and imperfect reference standards still contribute uncertainty. Reconnect and repeat, then report scatter separately from the common systematic terms." },
    ],
    questions: [{ prompt: 'Which instrument can report both amplitude and phase of an antenna-feed reflection?', answer: 'A calibrated vector network analyzer measures a complex reflection coefficient at a specified reference plane.' }],
    sources: [tutorial('Radartutorial · Measuring practice', '22.messpraxis/en/mp03.en.html')],
  },
  {
    id: 'radar-principle-families',
    title: 'Radar modes, geometries & waveform families',
    summary: 'Compare what a radar can learn from different outgoing waveforms and from different placements of its transmitter and receiver.',
    lab: 'radar-principle-families',
    concepts: [
      { title: 'CW, pulsed, FMCW, and impulse radar', text: 'Unmodulated CW measures radial motion by Doppler but has no timing marker for absolute distance. Pulsed radar measures echo delay directly. FMCW encodes delay in the beat frequency. Ultra-wideband impulse systems use short time structure to separate closely spaced delays.' +
          "\n\nAn unmodulated continuous tone reveals radial motion through phase evolution but has no unique transmit-time feature to measure range. A pulse provides an obvious time origin. A linear frequency sweep encodes delay as the frequency difference between the current waveform and its delayed copy." },
      { title: 'Coded and noise-like waveforms', text: 'Phase or frequency codes let a receiver correlate returns with a known waveform. Barker and Frank codes are examples of distinct families. Noise radar adds a recorded or reproducible noise-like reference to make that correlation possible. The ambiguity function summarizes how the response changes with delay and Doppler.' +
          "\n\nAfter receiving a coded waveform, compare the captured samples with shifted copies of the known code. At the matching delay the contributions add. Wrong alignments leave residual sidelobes. The receiver needs a trustworthy reference even when the waveform looks random in an ordinary time plot." },
      { title: 'Baseline and passive sensing', text: 'With separate transmit and receive sites, a measured travel time describes the sum of two path lengths. Constant path sum traces an ellipse in a plane. A passive receiver can use an independent illumination source and a reference channel. Interpretation then depends on that source’s waveform and geometry, which the instrument does not control.' +
          "\n\nA passive receiver often uses the direct broadcast as a reference and a separate surveillance channel for scattered copies. The two channels lead to excess-path delay and a bistatic Doppler estimate. A cooperative aircraft transponder, by contrast, generates an intentional reply." },
    ],
    questions: [{ prompt: 'Can an uninterrupted, single-frequency CW signal distinguish two stationary reflectors at different ranges?', answer: 'A single tone has no unambiguous time reference. A composite phase can result from many ranges. Add frequency or time structure to make delay observable.' }],
    sources: [tutorial('Radartutorial · Radar principles', '02.basics/en/rp03.en.html'), tutorial('Radartutorial · Bistatic radar', '05.bistatic/en/bs03.en.html')],
  },
  {
    id: 'pulsed-coverage-and-revisit',
    prerequisites: ['pulse-echo', 'doppler-prf-tradeoff'],
    title: 'Pulsed coverage, blanking & revisit',
    summary: 'Relate the time available for a scan to usable range, velocity, and coverage.',
    lab: 'pulsed-coverage-and-revisit',
    concepts: [
      { title: 'Blanking and second-trip echoes', text: 'A shared-antenna pulsed receiver often cannot hear during transmit and recovery. A first approximation to minimum measurable range is \\(\\frac{c(\\tau+t_r)}{2}\\), using the speed of light \\(c\\), pulse duration \\(\\tau\\), and recovery time \\(t_r\\). A late echo from an earlier pulse can be reported at an apparently short range if the processor assigns it to the next pulse.' +
          "\n\nBlanking creates an interval during which receive data are invalid. A first pulse may have finished transmitting but still be too recent for a stable echo measurement. A second-trip echo has the opposite problem: it arrives very late and can be assigned to the wrong pulse, so the reported range appears too short." },
      { title: 'Dwell per solid angle', text: 'If a scan must come back every minute, looking in more directions leaves less time for each. Dwell is the time spent on one look. Revisit time is the time between successive looks in the same direction. In an idealized uniform search, received energy per direction scales with average transmit power, receive effective aperture, and scan time, divided by the scanned solid angle. Pattern overlap, scan loss, propagation, and clutter change real performance.' +
          "\n\nRevisit time measures how long until observations return to the same region. Dwell measures exposure during a single look. Spending additional dwell on one sector improves its data but lengthens or reallocates the scan. A coverage map with revisit statistics shows this trade better than looking at average rotation alone." },
      { title: 'The range–velocity tradeoff', text: 'For uniform PRF, unambiguous range scales inversely with PRF while the two-sided Doppler span grows with PRF. Weather processors can compare observations made with more than one repetition interval to test range or velocity alias hypotheses.' +
          "\n\nPlot the maximum conventional unambiguous range and speed against pulse repetition frequency. They move in opposite directions when wavelength is fixed. Choosing a repetition pattern starts with the required region and motion, then checks whether multiple measurements can support the necessary ambiguity resolution." },
    ],
    questions: [{ prompt: 'A pulse lasts 1 μs and receiver recovery needs another 0.5 μs. What is the nominal blanked range?', answer: 'About 225 m, using 150 m per microsecond of round-trip delay. Actual availability also depends on protection, receiver settling, and the minimum usable fraction of an echo.' }],
    sources: [tutorial('Radartutorial · Radar timing', '01.basics/en/rb02.en.html'),
      { label: 'NOAA · How Doppler radar works', url: 'https://www.noaa.gov/jetstream/doppler/how-radar-works' },
      { label: 'MIT OpenCourseWare · Introduction to Radar Systems', url: 'https://ocw.mit.edu/courses/res-ll-001-introduction-to-radar-systems-spring-2007/' }],
  },
  {
    id: 'detection-models-and-clutter-edges',
    prerequisites: ['cfar-detector-evaluation'],
    title: 'Detection statistics & clutter boundaries',
    summary: 'See where a threshold model breaks when its training cells come from different environments.',
    lab: 'cfar',
    labPrompt: 'Compare the threshold behavior on the two sides of the clutter boundary. Change the size of the training window and inspect where estimates mix the two backgrounds.',
    concepts: [
      { title: 'Decision criterion and ROC curves', text: 'The Neyman–Pearson criterion maximizes detection probability subject to a false alarm constraint, under specified signal and noise models. A curve of detection probability against false alarm probability describes the tradeoff across thresholds. Coherent integration, magnitude detection, and amplitude fluctuation change the curves.' +
          "\n\nA decision threshold is chosen under a specific constraint or cost model. For a fixed false-alarm budget, compare how many true returns different statistics detect on held-out scenes. Report both rates and the conditions because a stronger detection curve in one clutter regime may reverse in another." },
      { title: 'CA, GO, SO, and OS', text: 'Cell averaging uses all training powers. Greatest-of and smallest-of choose the larger or smaller local mean from the two sides. Ordered-statistic detection selects a ranked training sample. Variant choice affects clutter edges and contamination from neighboring echoes. Each estimator requires its own calibration under its assumed background statistics.' +
          "\n\nCell averaging uses the mean of all training samples. Greatest-of and smallest-of compare the means on either side. Ordered-statistic CFAR sorts training samples and picks a rank. Compare thresholds at a boundary and around nearby echoes to see what each method treats as representative background." },
      { title: 'Heavy tails and changing scenes', text: 'Weather, land, and sea clutter can have different intensity distributions and correlation lengths. Log-normal or compound models sometimes fit heavy tails better than exponential noise. A clutter map uses repeated background observations to represent persistent structure.' +
          "\n\nHeavy tails imply more very large samples than a light-tailed noise model predicts. A clutter map can track repeatable echoes in a coordinate frame aligned to the sensor and scene. Revisit after rain, changing seas, or instrument adjustments because an old map can bias thresholds in a changed environment." },
    ],
    questions: [{ prompt: 'Why can a noise-only cell just before a sudden clutter increase have an unexpectedly low false-alarm rate?', answer: 'Training cells on the high-background side lift its estimated threshold above the level appropriate for the lower-power test cell. A cell immediately on the high side can experience the reverse bias.' }],
    sources: [{ label: 'MIT Lincoln Laboratory · Graduate radar', url: 'https://www.ll.mit.edu/outreach/web-based-course-radar-graduate-level' },
      tutorial('Radartutorial · Signal and data processing', '10.processing/en/sp03.en.html')],
  },
  {
    id: 'estimation-accuracy-and-models',
    prerequisites: ['tracking-models-kalman', 'antenna-aperture-patterns'],
    title: 'Estimation bounds & nonlinear tracking',
    summary: 'Separate the ability to resolve two echoes from the uncertainty of estimating one return.',
    lab: 'estimation-accuracy-and-models',
    concepts: [
      { title: 'Resolution versus accuracy', text: 'Resolution describes how close two returns can be before they blend. Accuracy compares an estimate to a reference. Under an identifiable signal model, the Cramér–Rao bound gives a lower variance bound for unbiased estimators from Fisher information. A wider effective bandwidth or higher SNR can improve delay information.' +
          "\n\nA broad response can be centered precisely at high signal-to-noise ratio even when two nearby objects would merge. A Cramér–Rao bound limits variance under a specified model and estimator assumptions. It is a useful reference for expected scaling, while calibration, multipath and model error may set larger practical limits." },
      { title: 'Nonlinear coordinates', text: 'Range and bearing are nonlinear functions of Cartesian state. An extended Kalman filter uses derivatives to approximate their effects locally, while an unscented filter propagates selected points through the nonlinear mapping. Their estimates depend on initialization, geometry, and covariance assumptions.' +
          "\n\nA radar measures angle and range while the state may be east and north position. An extended Kalman filter linearizes this transformation around the current estimate. An unscented filter sends representative sigma points through it. Compare both for wide uncertainty near the sensor, where angular geometry changes rapidly." },
      { title: 'Multiple possible histories', text: 'An interacting multiple-model filter combines motion hypotheses. Global nearest-neighbor methods make a set of compatible assignments, while probabilistic associations distribute weight across measurements and hypothesis trackers can defer decisions. Compare these results with known truth before interpreting reported uncertainty.' +
          "\n\nA maneuvering vessel can be consistent with several motion models at once. An interacting multiple-model filter blends predictions across motion hypotheses. An association method addresses a separate uncertainty about which observation belongs to the vessel. Distinguish motion-model choice from observation-to-track association when diagnosing errors." },
    ],
    questions: [{ prompt: 'A range resolution of 150 m is quoted. Does that imply a single isolated echo’s range standard deviation is 150 m?', answer: 'No. Resolution is about separating nearby returns. A high-SNR isolated return can yield much finer delay precision. Noise, calibration, waveform, and estimator assumptions determine the actual accuracy.' }],
    sources: [{ label: 'MIT Lincoln Laboratory · Graduate radar', url: 'https://www.ll.mit.edu/outreach/web-based-course-radar-graduate-level' }],
  },
  {
    id: 'horizons-and-medium-effects',
    prerequisites: ['multipath-terrain-weather', 'architecture-viewing-geometry'],
    title: 'Radar horizons & propagation regimes',
    summary: 'Connect beam height, terrain blockage, and atmospheric refraction to gaps in a radar view.',
    lab: 'propagation',
    intuition: 'Stand on a beach and a distant ship shows only its masts. Climb a cliff and you see the whole ship. The Earth curves away in front of a radar in the same way.',
    figureAfter: 'Effective Earth radius and horizon',
    conceptFigures: {
      'Fresnel zones and partial terrain blockage': 'fresnel-zone',
      'HF propagation and a coverage cone': 'surface-and-sky-wave',
    },
    labPrompt: 'The beam starts at 0.5° with a storm 150 km away. Raise Beam elevation to 1.5° and check whether the beam still meets the low rain. Return to 0.5°, then set Ridge height to 0.5 km.',
    concepts: [
      { title: 'Effective Earth radius and horizon', text: 'The air usually bends radar waves gently downward. A useful trick is to draw the rays straight and make the Earth larger. With a radius of about \\(\\frac{4}{3}\\) times the real one, a straight ray clears the ground by the right amount in ordinary air.' +
          '\n\nFor an antenna at a small height \\(h\\), the horizon is about \\(\\sqrt{2 k R_{e} h}\\) away. Here \\(R_e\\) is the real radius of the Earth and \\(k\\) is the factor that enlarges it. Use the same unit for \\(h\\) and \\(R_e\\). If the reflector is also raised, it has its own horizon distance. Add the two.' +
          '\n\nEven a beam sent along the horizontal climbs away from the curved ground. Far from the radar it passes above low rain. The factor \\(k\\) changes with the weather, so compare ordinary air with a likely bad case.' },
      { title: 'Fresnel zones and partial terrain blockage', text: 'Waves that take slightly different paths meet at the far end and affect each other. The first Fresnel zone is the space around the straight line where the path would be less than half a wavelength longer. It has the shape of a long, thin egg and is widest near the middle.' +
          '\n\nA hill that enters this zone can weaken the signal or shift its phase, even if the straight line is clear. Hills near the middle of the path therefore need extra clearance.' +
          '\n\nMeasure all heights from the same zero level. Include tides and trees where they matter.' },
      { title: 'HF propagation and a coverage cone', text: 'High frequency (HF) radio covers 3 to 30 MHz, with wavelengths from 100 m down to 10 m. These long waves can travel beyond the horizon in two ways.' +
          '\n\nA surface wave follows the conducting sea. Coastal HF radars use it to map ocean currents. The echo is strongest from sea waves half a radar wavelength long, because their separate echoes add in step. This is Bragg scattering.' +
          '\n\nA sky wave is turned back toward the ground by the ionosphere, a layer of charged air high above the Earth. The height and strength of this layer change with the time of day and the season, so the delay changes too.' +
          '\n\nA different gap appears close to the radar. If the antenna cannot point straight up, the sky above it is not measured. This gap is the cone of silence.' },
    ],
    questions: [{ prompt: 'Why can a radar map show weak low-level rain far away even when an elevated return is strong?', answer: 'Earth curvature and antenna tilt raise the sampled beam at long range. Low-level rain can sit below the beam, while the elevated part of the storm remains visible. Terrain and attenuation can make the observation gap larger.' }],
    sources: [tutorial('Radartutorial · Wave propagation', '07.waves/en/wa03.en.html'), { label: 'NOAA JetStream · Radar beams', url: 'https://www.noaa.gov/jetstream/radar-beams' }],
  },
  {
    id: 'ambiguity-and-stretch',
    prerequisites: ['sampling-pulse-compression', 'doppler-prf-tradeoff'],
    title: 'Ambiguity functions & stretch processing',
    summary: 'See how Doppler changes the matched-filter estimate of delay for a swept pulse.',
    lab: 'ambiguity',
    concepts: [
      { title: 'Delay and Doppler jointly', text: 'An ambiguity function compares a waveform with copies shifted in time and frequency. Its main lobe shows how delay and Doppler deviations affect the response. The zero-Doppler slice is the magnitude of the waveform autocorrelation.' +
          "\n\nCompare a waveform with a copy that has both shifted in time and rotated in phase at a constant rate. Sweep those shifts to obtain the ambiguity surface. Cuts at zero Doppler or zero delay answer different resolution questions, and an isolated bright origin is desirable when both quantities must be estimated independently." },
      { title: 'Coupling in a linear sweep', text: 'At a fixed Doppler mismatch, a delay shift can partially compensate the chirp’s frequency shift. This tilts the ambiguity ridge. Opposite sweep directions tilt the ridge in opposite directions. Real waveforms and receiver windows change sidelobes and peak width.' +
          "\n\nMixing a delayed chirp with a reference creates a beat frequency proportional to delay in the stationary case. A Doppler shift changes the same beat frequency, so one measurement admits several pairs of delay and Doppler. Distinct sweep slopes or repeated chirps provide additional constraints." },
      { title: 'Stretch processing and phase codes', text: 'Stretch processing mixes a wideband received chirp with a reference chirp to map relative delays to a narrower beat-frequency band around a chosen range interval. Phase-coded pulses have a different correlation shape because their time structure comes from phase transitions.' +
          "\n\nStretch processing samples the lower-frequency result after mixing a wide chirp with a reference chirp. The sampled beat band corresponds to a chosen range neighborhood. A phase-coded pulse instead changes phase according to a known sequence and uses correlation to focus delay. Compare the ambiguity and sidelobes under realistic Doppler." },
    ],
    questions: [{ prompt: 'Why can the largest matched-filter response occur at the wrong delay when a chirped echo has unmodeled Doppler?', answer: 'Within the overlap of two chirps, changing the delay of the reference also changes its frequency. A delay offset can partly compensate the missing Doppler adjustment, shifting the peak along the tilted ambiguity ridge.' }],
    sources: [
      { label: 'Vol. I · Phase 03 §3.2 and figure F03.08 (pp. 40–42)' },
      { label: 'MIT Lincoln Laboratory · Graduate radar', url: 'https://www.ll.mit.edu/outreach/web-based-course-radar-graduate-level' },
      tutorial('Radartutorial · Signal processing', '10.processing/en/sp03.en.html'),
    ],
  },
];
