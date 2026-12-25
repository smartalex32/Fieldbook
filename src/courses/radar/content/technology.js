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
    questions: [{ prompt: 'What changes when the same aperture is used at twice the carrier frequency?', answer: 'Wavelength halves and the idealized beamwidth scales down by about a factor of two. Range resolution stays the same if the pulse length stays the same.' }],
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
      'Coverage patterns': 'row-and-panel',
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
    intuition: 'If a band plays each beat exactly on time, you notice at once when one player drifts. A radar notices small movements in the same way, by comparing echoes with a steady reference.',
    figureAfter: 'Coherence architectures',
    conceptFigures: {
      'A waveform starts with a timing reference': 'one-clock',
      'Power device families': 'central-or-many',
      'Duplexer and diplexer': 'duplexer-and-diplexer',
    },
    labPrompt: 'Raise Drift per pulse from 20° to 45° and watch the eight echoes close into a ring. Then choose Starts at random. Last, switch on Measure each pulse and correct.',
    concepts: [
      { title: 'A waveform starts with a timing reference', text: 'A waveform generator sets the shape, phase and timing of the signal. A power amplifier then raises its level. In older radars a modulator sent short high-voltage pulses to the transmitter tube. Its switch was often a gas-filled tube called a thyratron.' +
          '\n\nIt helps to draw the clock, the trigger and the pulse on one time axis. A frequency sweep can be accurate and still be useless if it starts at an unknown time compared with the receiver.' },
      { title: 'Coherence architectures', text: 'Coherent means that the phase has a known, repeatable relationship from pulse to pulse. A fully coherent radar amplifies a signal from one stable oscillator, so every pulse begins in a known way.' +
          '\n\nA pulsed oscillator is switched on anew for each pulse and can start at any phase. A radar can still compare echoes if it records a sample of each outgoing pulse and uses it as the reference. This is called pseudo-coherent, or coherent on receive.' +
          '\n\nThe test is always the same. Does the phase of the received samples depend only on the scene, after known effects are removed?' },
      { title: 'Power device families', text: 'Many older radars use vacuum tubes, in which an electron beam gives energy to a radio wave. A magnetron makes its own oscillation. Klystrons and travelling-wave tubes amplify a signal that is fed in. A crossed-field amplifier is another tube, related to the magnetron.' +
          '\n\nNewer radars often use transistors, called solid-state amplifiers. Their power can be combined in one place or spread over many modules in the antenna.' +
          '\n\nCompare output power, bandwidth, efficiency, cooling and repair. An array with many modules can continue after a few fail, but its beam changes. A single large tube stops everything when it fails.' },
      { title: 'Duplexer and diplexer', text: 'A duplexer lets the transmitter and the receiver share an antenna. Many pulsed radars switch in time. Older ones used gas-filled switches, and newer ones often use PIN diodes, which are controlled by a current.' +
          '\n\nA diplexer separates signals by frequency. It can pass two bands at the same moment.' +
          '\n\nThe names are easy to confuse, so check what each port carries, at which time and at which frequency. The name does not tell you how much isolation the device gives.' },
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
    intuition: 'Ten minutes before the hour and ten minutes after it are equally far from the hour. If you only know "ten minutes away", you cannot tell which it was. A mixer has the same problem with frequencies.',
    figureAfter: 'Superheterodyne and image frequency',
    conceptFigures: {
      'Gain controls have different jobs': 'gain-over-time',
      'Receiver noise and sensitivity': 'wide-and-narrow-noise',
    },
    labPrompt: 'The wanted signal is at 110 MHz. Move Other signal to 90 MHz and find both signals in the same place after the mixer. Then switch on Filter before the mixer.',
    concepts: [
      { title: 'Superheterodyne and image frequency', text: 'It is easier to filter and amplify a signal at a lower, fixed frequency. A mixer therefore combines the received signal with a local oscillator (LO) and keeps the difference of the two frequencies. This difference is the intermediate frequency (IF). A receiver built this way is called a superheterodyne.' +
          '\n\nTwo inputs give the same difference, one above the oscillator and one below. With an oscillator at 100 MHz, 90 MHz and 110 MHz both become 10 MHz. The unwanted one is called the image. After mixing the two cannot be told apart by frequency.' +
          '\n\nA filter in front of the mixer can remove the image. Some receivers mix twice. The first step makes the image easy to remove, and the second makes neighbouring signals easy to separate.' },
      { title: 'Gain controls have different jobs', text: 'Sensitivity time control (STC) lowers the gain just after each pulse and then raises it. Near echoes are strong and need less gain.' +
          '\n\nAutomatic gain control (AGC) reacts to the level that is received. A logarithmic amplifier squeezes a large range of levels into a small one. Automatic frequency control has another job. It corrects an oscillator that has drifted.' +
          '\n\nRecord the gain together with the echo strength. Otherwise a change of gain looks like a change in the scene.' },
      { title: 'Receiver noise and sensitivity', text: 'Sensitivity is the weakest signal that the receiver can use. It depends on the noise figure, on the bandwidth and on how far the echo must stand above the noise. Some data sheets give a noise temperature instead of a noise figure. It is another way to state the added noise.' +
          '\n\nA narrow filter lets in less noise, but it must still pass the whole echo.' +
          '\n\nA good noise figure helps only when noise is the limit. If a strong signal nearby overloads the receiver, a lower noise figure changes nothing.' },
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
    intuition: 'On a photo of the night sky one bright star covers several pixels. You still count one star and mark its middle. A radar does the same with its cells.',
    figureAfter: 'Plot extraction',
    conceptFigures: {
      'Phase, frequency, and pulse-pair estimates': 'pulse-pair',
      'Clutter handling': 'notch-cuts-rain',
    },
    labPrompt: 'The two boats give two plots. Lower Threshold to 1.5 and see plots that belong to no boat. Then set Threshold to 4 and lower Cells between the boats until only one plot remains.',
    concepts: [
      { title: 'Phase, frequency, and pulse-pair estimates', text: 'The phase of an echo shows small movements. Pulse-pair processing compares each pulse with the next and averages the turn in phase. With the time between pulses, this gives the mean speed. Weather radars often use it.' +
          '\n\nAn FFT shows more. It lists how much echo there is at each speed. If the radar keeps only the strength of the echo, the phase is gone and so is the speed.' +
          '\n\nThe average turn is reliable only if the pulses resemble each other. A turn of more than half a circle is read as a smaller one, so the speed can be wrong.' },
      { title: 'Clutter handling', text: 'Clutter is every echo you do not want for the task at hand. A clutter map stores the usual echo of each place. A filter can also remove whatever hardly moves.' +
          '\n\nSuch a filter is not free of side effects. Rain that moves across the beam has almost no speed toward the radar, so it is weakened as well. Compare the data before and after the filter, and mark where the radar has become less sensitive.' +
          '\n\nOlder sets used special circuits. The Dicke Fix reduced short bursts of interference. A fast time constant filter reduced echoes that change slowly with range.' },
      { title: 'Plot extraction', text: 'A detector marks each cell whose echo is above a threshold. One object usually fills several cells. The plot extractor joins neighbouring cells into one plot and gives its centre, often weighted by strength.' +
          '\n\nA plot is a single report of an object at one time. A track, which comes later, joins plots from several scans.' +
          '\n\nEvery plot needs the time at which it was measured. A moving object has already gone on when the report arrives. Without the right time, its predicted place is wrong.' },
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
    labPrompt: 'Compare the plan view with the RHI, which shows height. Then choose A-scope and B-scope in turn. For each view, find which of bearing, distance, height and strength it shows. Last, move Look bearing to 70° and see which echoes leave the slice.',
    intuition: 'A map shows where a tower stands, and a photo from the side shows how tall it is. Neither is wrong. Each leaves something out.',
    figureAfter: 'Plan and height views',
    conceptFigures: { 'A- and B-scopes': 'trace-and-table', 'Raster and angular displays': 'cells-and-pixels' },
    concepts: [
      { title: 'A- and B-scopes', text: 'An A-scope shows one direction. Distance or delay runs along the axis, and the curve gives the strength of the echo.' +
          '\n\nA B-scope shows many directions at once. Bearing runs across and distance runs upwards, in a rectangular frame. The strength is shown by brightness or colour. A buoy may appear as a wide streak, because the beam is wide.' +
          '\n\nRead the axes and their units before you compare anything.' },
      { title: 'Plan and height views', text: 'A plan position indicator, or PPI, is a map with the radar in the middle. It shows bearing and distance. Two echoes above each other fall on the same spot.' +
          '\n\nA range–height indicator, or RHI, shows a vertical slice in one direction. It separates the two heights. It says nothing about echoes beside the slice.' +
          '\n\nThe parts of a picture may have been measured at different times, because the beam needs time to move. Look for the time of each scan.' },
      { title: 'Raster and angular displays', text: 'A radar measures in cells that are wider far away. A screen has equal square pixels. This is called a raster. The picture can therefore look finer and more regular than the measurement.' +
          '\n\nA C-scope uses angles for both axes: bearing across and height angle upwards. It does not show distance.' +
          '\n\nA beta scan is used for approaches to a runway. It has two charts: height angle against distance, and bearing against distance.' +
          '\n\nA good display gives its units, its orientation and the age of the data. It also marks poor data. Keep three things apart: the spacing of the samples, the true resolution and the size of a pixel.' },
    ],
    questions: [
      { prompt: 'Two radar echoes have the same horizontal distance and bearing but different heights. Can a plan-view display separate them by position?', answer: 'No. Their horizontal coordinates coincide, so the returns can occupy the same point on the display.' },
      { prompt: 'Two radar echoes have the same horizontal distance and bearing but different heights. Can a height-view display separate them?', answer: 'Yes, if their height difference exceeds the vertical resolution.' },
      { prompt: 'Two radar echoes have the same horizontal distance and bearing but different heights. Can a range trace separate them?', answer: 'Their different heights give different slant ranges, so a sufficiently resolved range trace can distinguish the returns.' },
    ],
    sources: [tutorial('Radartutorial · Radar indicators', '12.scopes/en/sc01.en.html'), { label: 'Wikipedia · Radar display', url: 'https://en.wikipedia.org/wiki/Radar_display' }],
  },
  {
    id: 'frequency-diversity',
    prerequisites: ['multipath-terrain-weather', 'phase-as-a-place-in-a-cycle'],
    title: 'Frequency diversity & fading',
    summary: 'Use independent looks to understand why an echo can fade even when the observed surface has changed very little.',
    lab: 'frequency-diversity',
    intuition: 'In a room, one musical note can sound faint at your chair while the next note is loud. Moving the pitch a little moves the quiet spots. A radar can do the same by changing its frequency.',
    figureAfter: 'Coherent cancellation',
    conceptFigures: { 'Independent looks': 'near-and-far-looks', 'Calibration and combining': 'combine-looks' },
    labPrompt: 'Two looks 5 MHz apart are both rather weak. Raise Step between looks to 17 MHz and compare. Then lower Extra length of the second path to 3 m. Now 17 MHz is no longer far enough for a strong second look.',
    concepts: [
      { title: 'Coherent cancellation', text: 'An echo can reach the radar by two paths, for example directly and by way of the ground. The two waves add with their phases. If they arrive in opposite phase, they cancel and the echo fades.' +
          '\n\nThe phase difference depends on the path difference divided by the wavelength. Another frequency has another wavelength, so the same scene can give a strong echo there. A single reading at one frequency is therefore hard to judge.' },
      { title: 'Independent looks', text: 'Frequency diversity uses echoes at two or more frequencies. It helps only if they do not all fade together. With a small path difference, the echo changes slowly with frequency. The looks must then be farther apart.' +
          '\n\nDo not assume that looks are independent. Measure it in scenes like the ones you care about. Remember also that the power is now shared between several channels.' },
      { title: 'Calibration and combining', text: 'Before you combine two channels, correct each for its own gain, delay and noise.' +
          '\n\nYou can add the waves themselves. This gives the best result, but only if the phase between the channels is known. Or you can add the powers. This is safe without the phase, but it gains less against noise. A third way is to let each channel decide and then combine the decisions.' },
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
    intuition: 'Flick a rope that is tied to a wall and the bump comes back. Join it to an equal rope and the bump runs on. A radio wave in a cable does the same where the cable changes.',
    figureAfter: 'Impedance and standing waves',
    conceptFigures: {
      'Coax and waveguide': 'coax-and-waveguide',
      'Bends, transitions, and matching': 'gentle-transition',
    },
    labPrompt: 'Press play and watch the two waves pass through each other. Set Load resistance to 50 Ω and see the reflected wave vanish. Then compare 25 Ω with 100 Ω. The same power returns, but the peaks of the envelope move.',
    concepts: [
      { title: 'Impedance and standing waves', text: 'For a wave on a line, voltage and current have a fixed ratio, the impedance of the line. It is measured in ohms (Ω). If the load at the end needs a different ratio, part of the wave must turn back.' +
          '\n\nThe reflection coefficient Γ is the reflected voltage divided by the arriving voltage. For a line of impedance \\(Z_0\\) and a load \\(Z_L\\), \\(\\Gamma=\\frac{Z_L-Z_0}{Z_L+Z_0}\\). The share of reflected power is \\(|\\Gamma|^2\\).' +
          '\n\nThe two waves pass through each other. At some places they always add and at others they always partly cancel. This fixed pattern is a standing wave. Its largest voltage divided by its smallest is the voltage standing-wave ratio, \\(\\frac{1+|\\Gamma|}{1-|\\Gamma|}\\).' },
      { title: 'Coax and waveguide', text: 'A coaxial cable, or coax, has a wire inside a tube. Its field runs between the two, and it works from the lowest frequencies upward.' +
          '\n\nA waveguide is a hollow metal tube. It has no centre wire, so the field must fit between the walls. Each fitting pattern is called a mode, and each mode travels only above its own cutoff frequency. The bigger the guide, the lower the cutoff.' +
          '\n\nIf several modes can travel, a bend can move energy from one to another and disturb the signal. At radio frequencies the current flows in a thin layer at the surface of the metal, called the skin effect. This is why the surface matters for loss.' },
      { title: 'Bends, transitions, and matching', text: 'Every bend, joint and connector can reflect part of the wave. A good transition changes the shape slowly and keeps the wanted mode. A rotary joint passes the wave to a turning antenna. A horn widens the guide so that the wave leaves as a beam. A dummy load absorbs the power during a test.' +
          '\n\nTwo numbers describe a joint. Return loss compares the reflected power with the arriving power, and a large value is good. Insertion loss tells how much is lost on the way through.' +
          '\n\nCheck both over the whole bandwidth of the radar. A joint that is perfect at one frequency can be poor at another. Unequal delays across the band blur the range measurement.' },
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
    intuition: 'A railway needs points, signals and measuring posts as well as engines. The small parts of a radar route, select and measure the wave between the large ones.',
    figureAfter: 'Routing and signal sampling',
    conceptFigures: {
      'Frequency selection and phase reference': 'filter-passes',
      'Semiconductor building blocks': 'pin-switch',
      'Position and reference signals': 'encoder-delay',
    },
    labPrompt: 'Lower Directivity from 30 dB to 14 dB and watch the possible readings spread out. Then reduce Reflected voltage to 0.1. Can this coupler still show that the reflection is small?',
    concepts: [
      { title: 'Routing and signal sampling', text: 'A circulator has several ports and passes a wave from each port to the next, in one direction only. With the last port closed by an absorber it becomes an isolator, which lets a wave pass one way and absorbs what comes back.' +
          '\n\nA directional coupler takes a small, known part of the wave going one way. Two of them can measure the forward and the reflected power separately. A hybrid coupler splits a signal into two parts with a known phase between them, or joins two parts.' +
          '\n\nNo device is perfect. The directivity of a coupler says how well it ignores the wave going the other way. Read the data for your own frequency and temperature.' },
      { title: 'Frequency selection and phase reference', text: 'Filters pass some frequencies and weaken others. A low-pass filter keeps the low ones, a high-pass filter the high ones, and a band-pass filter a band in between.' +
          '\n\nA mixer combines two signals and moves the received signal to another frequency. The second signal comes from the local oscillator. A phase-locked loop holds an oscillator in step with a stable reference. An analogue-to-digital converter (ADC) then measures the voltage at regular times.' +
          '\n\nA mixer also makes unwanted products, and one of them can fall inside the filter and look like an echo. To test a strange line, change the input in a known way and see whether the line follows.' },
      { title: 'Semiconductor building blocks', text: 'A semiconductor conducts because small amounts of other atoms, called doping, provide mobile charges. A junction between two kinds of doping, a PN junction, lets current pass more easily one way than the other.' +
          '\n\nSpecial diodes do special jobs. A PIN diode can switch or weaken a radio signal. A varactor acts as a capacitor that a voltage can adjust. Gunn and IMPATT diodes can make microwave oscillations. Transistors amplify or switch.' +
          '\n\nFor a switch, check three things. How much signal is lost when it is on, how much leaks when it is off, and how long it takes to change. A slow switch hides the nearest echoes.' },
      { title: 'Position and reference signals', text: 'An encoder or a resolver reports which way the antenna points. A slip ring or rotary joint carries signals to the turning part. A reflector with a known echo, or a device that sends a made-up echo, tests the whole measurement.' +
          '\n\nGood clocks do not replace a good encoder. The clocks say when, and the encoder says where. If the angle is read too late, the bearing is wrong, even when both devices are accurate on their own.' },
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
    intuition: 'If you weigh yourself with a coat on, you can subtract the coat, but only if you know its weight. A measured radio part also wears a coat, made of cables and connectors.',
    figureAfter: 'Oscilloscope, spectrum analyzer, and network analyzer',
    conceptFigures: {
      'Pulse and receiver measurements': 'slow-scope',
      'Calibration plane and uncertainty': 'reference-plane',
    },
    labPrompt: 'Raise Frequency from 1 to 2 GHz and watch the arrow turn, although the device stays the same. Then set Calibrate at to Device and move Frequency again.',
    concepts: [
      { title: 'Oscilloscope, spectrum analyzer, and network analyzer', text: 'An oscilloscope shows voltage over time. Use it for pulse length and delay. A spectrum analyser shows how much power lies at each frequency.' +
          '\n\nA vector network analyser sends a known wave into a device. It measures how much is reflected or passed on, and with what phase. A power sensor measures the total power at its input.' +
          '\n\nWrite down what a number refers to. A value in dB is a ratio, while a value in dBm is a power.' },
      { title: 'Pulse and receiver measurements', text: 'Say how a pulse length is defined, for example between the points where the voltage crosses half its peak. For sensitivity, state the bandwidth and what counts as seeing the echo.' +
          '\n\nThe instrument has limits too. An oscilloscope with too little bandwidth makes edges look slow. On a spectrum analyser, a narrower measuring bandwidth lowers the noise that is shown.' +
          '\n\nMeasure a known signal first. This tells you which features belong to the instrument. An artificial echo is useful because weather and movement cannot change it.' },
      { title: 'Calibration plane and uncertainty', text: 'A cable between instrument and device adds loss, delay and reflections. During calibration you connect known standards at the end of the cable. The instrument then calculates as if it began there. This place is the reference plane.' +
          '\n\nSome error remains. Cables bend, connectors never close in quite the same way, and the standards are not perfect.' +
          '\n\nDisconnect and repeat the measurement to see how much it scatters. Report this scatter separately from errors that are the same every time.' },
    ],
    questions: [{ prompt: 'Which instrument can report both amplitude and phase of an antenna-feed reflection?', answer: 'A calibrated vector network analyzer measures a complex reflection coefficient at a specified reference plane.' }],
    sources: [tutorial('Radartutorial · Measuring practice', '22.messpraxis/en/mp03.en.html')],
  },
  {
    id: 'radar-principle-families',
    title: 'Radar modes, geometries & waveform families',
    summary: 'Compare what a radar can learn from different outgoing waveforms and from different placements of its transmitter and receiver.',
    lab: 'radar-principle-families',
    intuition: 'You can measure how far away someone is by a clap, by a tune or by overhearing a church bell and its echo. Radars use all three ideas.',
    figureAfter: 'CW, pulsed, FMCW, and impulse radar',
    conceptFigures: {
      'Coded and noise-like waveforms': 'code-match',
      'Baseline and passive sensing': 'passive-radar-scene',
    },
    labPrompt: 'With Steady tone selected, move Distance to the object. The echo shifts, but the chart below does not change. Then choose Short pulse and Sweep and find the peak.',
    concepts: [
      { title: 'CW, pulsed, FMCW, and impulse radar', text: 'A continuous-wave (CW) radar sends a steady tone. Motion changes the frequency of the echo, so the radar can measure speed. The tone has no mark in time, so it cannot measure distance.' +
          '\n\nA pulsed radar sends short bursts and measures the delay of each echo. A frequency-modulated continuous-wave (FMCW) radar sends sweeps. While the echo travels, the sweep moves on. The difference in frequency then shows the delay.' +
          '\n\nAn impulse radar sends extremely short bursts with a very wide range of frequencies, called ultra-wideband. It can separate objects that lie close together.' },
      { title: 'Coded and noise-like waveforms', text: 'A long signal can carry a code, for example a known order of phase changes. The receiver compares the echo with shifted copies of the code, which is called correlation. At the right shift all parts agree. At other shifts a small rest remains, the side lobes. Barker and Frank codes are two examples.' +
          '\n\nNoise radar works in the same way. Its signal looks random, but the receiver keeps an exact copy.' +
          '\n\nHow well a signal separates different delays and speeds is described by its ambiguity function. A later lesson draws it.' },
      { title: 'Baseline and passive sensing', text: 'A bistatic radar has its transmitter and receiver in different places. The delay then tells the length of the whole path, out and back. All points with the same total lie on an ellipse around the two places.' +
          '\n\nA passive radar uses a signal that someone else sends, such as a broadcast. One channel receives it directly as the reference. A second channel looks for scattered copies, which arrive a little later. How well this works depends on a transmitter that the radar does not control.' +
          '\n\nThe transponder of an aircraft is something else. It answers on purpose with its own signal.' },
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
    intuition: 'A lighthouse keeper with one lamp must choose. Turn quickly and see each boat often but briefly, or turn slowly and look longer. A scanning radar makes the same choice.',
    figureAfter: 'Blanking and second-trip echoes',
    conceptFigures: {
      'Dwell per solid angle': 'dwell-and-revisit',
      'The range–velocity tradeoff': 'range-speed-trade',
    },
    labPrompt: 'Move Distance to the object from 100 to 200 km and compare the true and the shown distance. Then lower Pulse repetition frequency to 700 Hz. The distance is right again. Read the new speed limit and the time for one full turn.',
    concepts: [
      { title: 'Blanking and second-trip echoes', text: 'A radar with a shared antenna cannot hear while it sends, or while its receiver recovers. The nearest range is about \\(\\frac{c(\\tau+t_r)}{2}\\). Here \\(c\\) is the speed of light, \\(\\tau\\) is the pulse length and \\(t_r\\) is the recovery time.' +
          '\n\nAn echo can also come too late. If the next pulse has already left, a simple radar measures the delay from that pulse. The object then appears much too close. This is a second-trip echo.' },
      { title: 'Dwell per solid angle', text: 'The time a radar spends on one direction is the dwell. The time until it looks there again is the revisit time.' +
          '\n\nIf the time for a full scan is fixed, more directions leave less time for each. For a simple search, three things increase the energy that comes back from each direction. They are more average power, a larger receiving antenna and a longer scan. A larger piece of sky reduces it.' +
          '\n\nA radar can spend more time on one sector, but the rest then waits longer. A map of revisit times shows this better than the speed of rotation.' },
      { title: 'The range–velocity tradeoff', text: 'The pulse repetition frequency (PRF) sets two limits. A high PRF leaves little time before the next pulse, so the largest clear range is short. A low PRF leaves the phase much time to turn, so the largest clear speed is low.' +
          '\n\nAt a fixed wavelength you cannot improve both with a single PRF. Weather radars often measure with two or more and compare the results. A wrong range or speed changes between them, while the right one stays.' },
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
    labPrompt: 'Land begins at cell 50 and gives a false alarm there. Look at the marked neighbours on both sides. Choose Larger of two sides (GO). The false alarm goes, but the boat in cell 46 is now missed. Then try Smaller of two sides (SO). The boat in cell 46 is found again, but now there are two false alarms.',
    intuition: 'To judge whether a house is tall, you compare it with its neighbours. At the edge of a village, half the neighbours are fields, and the comparison goes wrong.',
    figureAfter: 'CA, GO, SO, and OS',
    conceptFigures: {
      'Decision criterion and ROC curves': 'same-budget',
      'Heavy tails and changing scenes': 'heavy-tail',
    },
    labOptions: { start: 'step', test: 50 },
    concepts: [
      { title: 'Decision criterion and ROC curves', text: 'How should two detectors be compared? The Neyman–Pearson rule fixes the false-alarm probability first. The better detector is then the one that finds more echoes.' +
          '\n\nWhich one wins can depend on the scene. A detector that is best in even noise may be worse at the edge of the land. Averaging, fading and the kind of background all change the ROC curve.' +
          '\n\nReport both the false-alarm rate and the detection rate, and describe the conditions of the test.' },
      { title: 'CA, GO, SO, and OS', text: 'Four rules for the background are common. Cell averaging (CA) takes the mean of all training cells. Greatest-of (GO) takes the larger mean of the two sides, and smallest-of (SO) takes the smaller. Order statistic (OS) sorts the cells and takes one of a chosen rank.' +
          '\n\nGO protects against false alarms at an edge. SO finds weak echoes beside a strong neighbour or an edge, but it gives more false alarms there. OS copes with a few strong cells.' +
          '\n\nEach rule needs its own factor to reach the same false-alarm rate in even noise.' },
      { title: 'Heavy tails and changing scenes', text: 'The factors are usually calculated for exponential noise. Sea, land and weather can have a heavy tail, with far more strong values. The real false-alarm rate is then higher than the design says. Lognormal and other models describe such backgrounds better.' +
          '\n\nA clutter map is another aid. It remembers the usual echo of each place from earlier scans. That works for a radar that stands still.' +
          '\n\nThe map grows old. Check it again after rain, a change in the sea or work on the radar.' },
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
    intuition: 'The middle of a wide, smooth hill can be found quite exactly. But two hills close together may look like one. Finding a middle and separating two things are different tasks.',
    figureAfter: 'Resolution versus accuracy',
    conceptFigures: { 'Nonlinear coordinates': 'bent-spread', 'Multiple possible histories': 'two-motions' },
    labPrompt: 'The echo is 150 m wide, yet the results scatter by only about 6 m. Set Fixed error of the instrument to 15 m and raise Looks averaged to 16. The scatter shrinks, but the shift stays. Then switch on Second buoy 75 m farther and raise Bandwidth until two peaks appear.',
    concepts: [
      { title: 'Resolution versus accuracy', text: 'Resolution says how close two echoes can be before they merge. Accuracy says how far a result is from the true value. A wide echo can still have a well-known middle if the noise is low.' +
          '\n\nThe Cramér–Rao bound gives the smallest variance that an estimate without a fixed error can reach. It is calculated from a model of the signal and the noise. More bandwidth or a higher signal-to-noise ratio lowers it.' +
          '\n\nAveraging many looks reduces random scatter. It does not remove a fixed error, or bias, from calibration or from an echo that took a detour. In practice such errors often set the limit.' },
      { title: 'Nonlinear coordinates', text: 'Range and bearing are not proportional to east and north. If the bearing is uncertain, the possible positions lie along an arc. The simple Kalman filter expects them along a straight line.' +
          '\n\nAn extended Kalman filter replaces the curve by a straight line at the present estimate. An unscented Kalman filter sends a few chosen points, called sigma points, through the exact formulas and looks where they land.' +
          '\n\nThe difference matters most when the bearing is very uncertain compared with the size of the range error. Compare both filters with a known truth, and test different starting values.' },
      { title: 'Multiple possible histories', text: 'A boat may go straight on or turn. An interacting multiple-model filter, or IMM, runs several motion models side by side. It gives more weight to the one that fits the recent readings.' +
          '\n\nAnother question is which reading belongs to the boat at all. That is association, treated in the previous lesson. When a track goes wrong, ask first which of the two caused it.' +
          '\n\nTest the whole system on recorded data with known true positions. Check also whether the real errors are as large as the filter says.' },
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
    intuition: 'If a familiar song sounds too high, you may guess it was sped up or that you came in at a different place. When a song only ever rises, the two guesses are easy to mix up. A rising sweep has this problem.',
    figureAfter: 'Delay and Doppler jointly',
    conceptFigures: {
      'Coupling in a linear sweep': 'two-shifts-look-alike',
      'Stretch processing and phase codes': 'stretch-processing',
    },
    labPrompt: 'Raise Doppler shift of the echo to +2.0 turns and see the peak move to the wrong delay. Choose Falling sweep and compare the direction. Then choose Plain pulse. Now the match collapses instead of sliding.',
    concepts: [
      { title: 'Delay and Doppler jointly', text: 'The ambiguity function answers one question. How well does an echo match a copy that is wrong in both delay and Doppler shift? You can draw it as a map, with delay along one axis and Doppler along the other.' +
          '\n\nA single small spot in the middle would be ideal, because then any error would be noticed. Real signals have ridges and side lobes. Along the line of zero Doppler, the map shows the usual output of the matched filter for an object at rest.' },
      { title: 'Coupling in a linear sweep', text: 'An object that comes closer raises the frequency of the echo. On a rising sweep, a higher frequency also belongs to an earlier echo. The matched filter cannot tell the two apart, so it finds its best match at a slightly shorter delay.' +
          '\n\nOn the map this makes a slanted ridge. A falling sweep slants the other way. Using both slopes, or many sweeps in a row, lets the radar separate distance and speed.' },
      { title: 'Stretch processing and phase codes', text: 'A sweep with a wide bandwidth would need a very fast converter. Stretch processing avoids this. It mixes the echo with a reference sweep and keeps only the difference in frequency. Each delay becomes a steady tone, and the tones lie in a narrow band.' +
          '\n\nThe price is a limited range window, because an echo far from the chosen range gives a tone outside the band.' +
          '\n\nA phase-coded pulse works differently. It is found by comparing it with its code. Its peak does not slide along a ridge, but it can drop quickly when the Doppler shift is large.' },
    ],
    questions: [{ prompt: 'Why can the largest matched-filter response occur at the wrong delay when a chirped echo has unmodeled Doppler?', answer: 'Within the overlap of two chirps, changing the delay of the reference also changes its frequency. A delay offset can partly compensate the missing Doppler adjustment, shifting the peak along the tilted ambiguity ridge.' }],
    sources: [
      { label: 'Vol. I · Phase 03 §3.2 and figure F03.08 (pp. 40–42)' },
      { label: 'MIT Lincoln Laboratory · Graduate radar', url: 'https://www.ll.mit.edu/outreach/web-based-course-radar-graduate-level' },
      tutorial('Radartutorial · Signal processing', '10.processing/en/sp03.en.html'),
    ],
  },
];
