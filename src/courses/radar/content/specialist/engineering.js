const waveguide = {
  id: 'waveguide-modes-and-rf-devices',
  prerequisites: ['transmission-lines-waveguides'],
  title: 'Waveguide modes & microwave device limits',
  summary: 'Use cutoff to identify the fields a guide supports, then connect the device and its interconnect to a measured waveform.',
  lab: 'waveguide-modes',
  labPrompt: 'Lower Frequency from 10 GHz to 6.5 GHz and watch the wave stretch and slow down. Go on to 6 GHz, where it fades. Then raise it to 13 GHz and see that a second mode can travel.',
  intuition: 'A skipping rope can swing in one loop or in two, but not in one and a half. A wave between two metal walls also has to fit a whole number of loops.',
  figureAfter: 'From a metal cross-section to mode cutoff',
  conceptFigures: {
    'Group delay and bench markers': 'slow-near-cutoff',
    'Three ways to generate or amplify RF': 'electron-bunching',
  },
  concepts: [
    {
      title: 'From a metal cross-section to mode cutoff',
      text: 'A mode is a field pattern that fits between the metal walls. In a transverse electric (TE) mode, the electric field has no part along the guide. The two numbers \\(m\\) and \\(n\\) in its name count the half waves across the width and the height.' +
        '\n\nFor an air-filled guide with inside width \\(a\\) and height \\(b\\), the lowest frequency of each mode is \\[f_{c,mn}=\\frac{c}{2}\\sqrt{(m/a)^2+(n/b)^2}.\\] This is its cutoff frequency, and \\(c\\) is the speed of light in a vacuum. With \\(a>b\\), the lowest mode is TE₁₀ with a cutoff of \\(c/(2a)\\). Below its cutoff, a mode fades with distance.' +
        '\n\nA guide is best used where only one mode can travel, so above the first cutoff and below the next. In a round guide the lowest mode is TE₁₁. It can exist with two directions of polarization, and a bend can turn one into the other.',
    },
    {
      title: 'Group delay and bench markers',
      text: 'The group speed is the speed of a short signal along the guide. It is \\(v_g=c\\sqrt{1-(f_c/f)^2}\\), where \\(f\\) is the frequency and \\(f_c\\) is the cutoff. Close to the cutoff the signal is slow. A signal with many frequencies then spreads out, because its parts travel at different speeds.' +
        '\n\nA vector network analyser can show this. \\(S_{11}\\) is the reflected wave at the input compared with the arriving one. \\(S_{21}\\) is the wave at the far end compared with the arriving one. Its size gives the loss, and the slope of its phase over frequency gives the delay.' +
        '\n\nMeasure over the whole bandwidth of the radar and state where the reference planes are.',
    },
    {
      title: 'Three ways to generate or amplify RF',
      text: 'In a klystron, a weak wave in the first cavity speeds up some electrons and slows down others. On the way they gather in bunches. The bunches give their energy to a later cavity.' +
        '\n\nA travelling-wave tube slows the wave down, so that it runs beside the electrons and takes up energy over a longer distance. It works over a wider band. A magnetron uses crossed electric and magnetic fields and a ring of cavities to make an oscillation. Transistor amplifiers use a current through a semiconductor and are often combined in many modules.' +
        '\n\nChoose by bandwidth, power, distortion, cooling and repair. Then test the amplifier together with its coupler and guide. A good amplifier in a poor installation still gives a distorted signal.',
    },
  ],
  questions: [
    { prompt: 'An air-filled guide is 24 mm wide and 10 mm high. Which modes are supported at 10 GHz among TE₁₀, TE₂₀, and TE₀₁?', answer: 'Their cutoffs are approximately 6.25, 12.5, and 15 GHz. Only TE₁₀ is above cutoff at 10 GHz. Its ideal group speed is about 0.78c.' },
    { prompt: 'An amplifier passes a single-frequency power check, but a wide chirp through the installed guide has an asymmetric compressed peak. What would you measure next?', answer: 'Measure complex transmission through the full occupied band at declared reference planes. Check for amplitude ripple and group-delay variation. Compare straight-guide and assembled configurations before attributing the distortion to the amplifier.' },
  ],
  sources: [
    { label: 'MIT OpenCourseWare · Electromagnetics and Applications, ch. 9', url: 'https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/d3be4ea78b036a6362230fb41780cf54_MIT6_013S09_notes.pdf#page=286' },
    { label: 'MIT Lincoln Laboratory · Introduction to Radar Systems', url: 'https://www.ll.mit.edu/outreach/web-based-course-radar-introduction-radar-systems' },
  ],
};

const reflector = {
  id: 'reflector-shaping-and-radomes',
  prerequisites: ['civilian-antenna-families'],
  title: 'Reflector geometry, shaped beams & radomes',
  summary: 'Follow phase across a reflector and see how fabrication and a protective cover change the installed pattern.',
  lab: 'reflector-surface',
  labPrompt: 'The dish has 1 mm of roughness and the wave is 30 mm long. Read the loss of gain. Shorten Wavelength to 10 mm and compare. Then reduce Surface error to 0.5 mm.',
  intuition: 'A shaving mirror gathers light to one point only if its surface is smooth and correctly curved. Dents spoil the image. For a dish, what counts as a dent depends on the wavelength.',
  figureAfter: 'Synthesis and surface accuracy',
  conceptFigures: {
    'From a focus to a wavefront': 'equal-paths',
    'A radome becomes part of the antenna': 'radome-shift',
  },
  concepts: [
    {
      title: 'From a focus to a wavefront',
      text: 'A dish has the shape of a paraboloid. Every path from its focus to the surface, and on to a flat plane in front of the dish, has the same length. A feed at the focus therefore gives a wave with flat crests.' +
        '\n\nIf the feed is moved along the axis, the beam blurs, which is called defocus. If it is moved sideways, the beam turns and becomes uneven. A Cassegrain uses a second reflector to bring the feed close to the dish. That makes it easier to reach, but the second reflector blocks part of the wave and must be aligned as well.' +
        '\n\nThe feed usually lights the edge of the dish less than the middle. Less power then misses the edge and the side lobes are lower, but the beam is a little wider.',
    },
    {
      title: 'Synthesis and surface accuracy',
      text: 'A designer can start from the coverage that is needed and work back to the shape of the reflector or the way an array is fed. A cosecant-squared beam is one example. An antenna of limited size can only follow the wanted shape roughly.' +
        '\n\nThe surface must also be accurate. For small random errors, Ruze’s formula gives the share of gain that remains: \\(e^{-(4\\pi\\sigma/\\lambda)^2}\\). Here \\(\\sigma\\) is the typical height error (its root-mean-square, or RMS, value), \\(\\lambda\\) is the wavelength and \\(e\\) is about 2.718.' +
        '\n\nThe ratio of error to wavelength decides the loss. A surface that is smooth enough for a 30 mm wave can be poor for a 10 mm wave. A dish that is bent as a whole, or a panel that is out of place, needs a separate check.',
    },
    {
      title: 'A radome becomes part of the antenna',
      text: 'A radome is a cover that protects the antenna and lets radio waves through. Its layers still change the wave a little. The effect depends on the angle at which the wave passes.' +
        '\n\nIf one side of the wave is delayed more than the other, the beam points slightly wrong. A film of water or a seam can add loss or change the polarization.' +
        '\n\nMeasure the antenna without the cover and then with it, at several pointing angles, frequencies and polarizations. Compare the loss, the direction of the peak and the side lobes. Record dry and wet conditions if the requirement includes weather.',
    },
  ],
  questions: [
    { prompt: 'A reflector has 1 mm RMS surface error. Compare its idealized Ruze gain factor for wavelengths of 30 mm and 10 mm.', answer: 'At 30 mm the gain factor is about 0.84, or −0.76 dB. At 10 mm it is about 0.21, or −6.86 dB. Shorter wavelength makes the same dimensional error a larger phase error.' },
    { prompt: 'A radome test shows less than 0.5 dB insertion loss, yet a surveyed reference appears 0.3° to the right when the radome is installed. What does the result show?', answer: 'It shows a pointing bias that insertion loss alone did not capture. Compare installed and bare patterns at several look angles, frequencies and polarizations, checking mechanical registration before separating radome effects from alignment.' },
  ],
  sources: [
    { label: 'Arecibo instrument notes · Surface errors and Ruze curves', url: 'https://naic.nrao.edu/arecibo/phil/sysperf/misc/surfaceErrorsRuze.html' },
    { label: 'MIT Lincoln Laboratory · Introduction to Radar Systems', url: 'https://www.ll.mit.edu/outreach/web-based-course-radar-introduction-radar-systems' },
  ],
};

const bench = {
  id: 'low-power-radar-metrology-lab',
  prerequisites: ['radar-bench-measurement', 'receiver-noise-calibration'],
  title: 'Low-power radar bench & uncertainty lab',
  summary: 'Work through a virtual 2.4 GHz training bench and follow speed, delay, and echo strength back to known references.',
  lab: 'bench-delay',
  labPrompt: 'Raise Delay in the equipment from 0 to 10 ns and read the error. Change Distance to the reflector and check that the error stays the same. Then switch on Subtract the measured delay.',
  intuition: 'Before you trust a kitchen scale you check that it shows zero when empty, and then you put on something of known weight. A radar bench is checked in the same two steps.',
  figureAfter: 'Organize the bench around reference planes',
  conceptFigures: {
    'Measure sensitivity, dynamic range, and frequency stability': 'phase-noise-skirt',
    'Separate speed and scattering uncertainty': 'angle-halves-speed',
  },
  concepts: [
    {
      title: 'Organize the bench around reference planes',
      text: 'A small teaching bench has a low-power radar module, a shared clock and references whose values are known. A steady tone can test speed measurement, and a frequency sweep can test range.' +
        '\n\nBegin with a cable in place of the antennas, a loopback. It shows the delay, gain and phase of the equipment alone. Then connect the antennas and use a reflector at a known distance. Write down what the first step has already removed.' +
        '\n\nFor work with real equipment, use an approved training bench and follow its rules for shielding, connections and exposure.',
    },
    {
      title: 'Measure sensitivity, dynamic range, and frequency stability',
      text: 'Sensitivity is the weakest input that meets a stated rule, for example a chosen rate of detection at a known rate of false alarms. Then raise the level until the output stops following. This gives the upper limit. Repeat the test with a strong signal next to the weak one.' +
        '\n\nA real oscillator is never perfectly steady. Its small phase changes, called phase noise, spread each echo over neighbouring frequencies. The spread of a strong echo can hide a weak one with a similar speed.' +
        '\n\nPhase noise is stated relative to the main signal, at a given distance in frequency and for a given bandwidth.',
    },
    {
      title: 'Separate speed and scattering uncertainty',
      text: 'When transmitter and receiver are in one place, the speed along the line of sight is \\(v=\\lambda f_D/2\\). Here \\(\\lambda\\) is the wavelength and \\(f_D\\) is the Doppler shift. At 2.4 GHz the wavelength is about 0.125 m, so 16 Hz means 1.0 m/s. If the object moves at an angle, the radar sees only the part toward it.' +
        '\n\nTo measure how strongly an object reflects, its radar cross-section, compare it with a known reflector at the same place. The ratio of the two powers gives the answer, as long as the receiver is not overloaded.' +
        '\n\nList the sources of error one by one, such as the reference value, drift, position and repeat scatter. The room itself also reflects. Measure it empty, because its echo can add to or weaken the wanted one.',
    },
  ],
  questions: [
    { prompt: 'A loopback reveals 10 ns of unremoved round-trip instrument delay. How much range bias does it cause in air?', answer: 'The apparent range is too long by about 1.50 m, because every nanosecond corresponds to about 0.15 m of two-way range. Subtract the measured delay before converting to distance.' },
    { prompt: 'A known 1.0 m/s source at 2.4 GHz is viewed at 60° from its direction of travel. What Doppler magnitude is expected?', answer: 'The radial component is 0.50 m/s. Dividing twice that value by 0.125 m gives about 8 Hz. A test assuming head-on motion would infer an incorrect speed or calibration error.' },
  ],
  sources: [
    { label: 'MIT OpenCourseWare · Build a Small Radar System, syllabus and experiments', url: 'https://ocw.mit.edu/courses/res-ll-003-build-a-small-radar-system-capable-of-sensing-range-doppler-and-synthetic-aperture-radar-imaging-january-iap-2011/pages/syllabus/' },
    { label: 'NIST · Calibration of Speed-Enforcement Down-the-Road Radars', url: 'https://www.nist.gov/publications/calibration-speed-enforcement-down-road-radars' },
    { label: 'NIST · Uncertainty Analysis for Radar Cross Section Calibration', url: 'https://www.nist.gov/publications/uncertainty-analysis-radar-cross-section-calibration-etcheron-valley-range' },
  ],
};

const movingPlatform = {
  id: 'moving-platform-clutter',
  prerequisites: ['digital-beamforming-adaptive', 'range-doppler-mti'],
  title: 'Clutter from a moving observation platform',
  summary: 'Understand why stationary ground has Doppler in an airborne mapping experiment and how paired observations can isolate change.',
  intuition: 'Look out of the front of a moving train and the track rushes towards you. Look sideways and a distant hill hardly gets closer at all. Nothing outside has moved. Your own motion decides how fast each still thing seems to approach.',
  figureAfter: 'Stationary depends on the coordinate frame',
  conceptFigures: {
    'Compare matched viewpoints before subtracting': 'moving-matched-viewpoints',
    'Space–time covariance and representative training': 'moving-angle-speed-ridge',
  },
  lab: 'moving-platform-clutter',
  labPrompt: 'Set Look direction to 0°, 90° and 180°. The ground never moves, yet its closing speed changes from +60 to 0 to −60 m/s. Return to 60° and widen the beam to see one still scene spread over a band of speeds.',
  concepts: [
    {
      title: 'Stationary depends on the coordinate frame',
      text: 'Clutter means echoes that are real but unwanted. For a radar on the ground, still terrain gives clutter at zero Doppler. An airborne mapping radar is different. Fixed ground ahead of it is getting closer, and fixed ground behind it is getting farther away.\n\n' +
        'For horizontal rays and a constant platform speed \\(V\\), the closing speed of still ground is \\(V\\cos\\theta\\), where \\(\\theta\\) is the angle between the flight direction and the line of sight. Closing counts as positive. The matching Doppler shift is \\(2V\\cos\\theta/\\lambda\\), with \\(\\lambda\\) the wavelength.\n\n' +
        'A patch of ground can therefore have a large Doppler shift without moving. A real beam covers a range of angles, so its ground echoes fill a band of Doppler values rather than one line.',
    },
    {
      title: 'Compare matched viewpoints before subtracting',
      text: 'One way to remove still ground is to look at it twice from exactly the same place and subtract. A moving radar can do this with two receiving points, one behind the other. The point that an array effectively measures from is called its phase centre.\n\n' +
        'In displaced phase centre antenna processing (DPCA), the rear phase centre arrives where the front one was a moment earlier. Under ideal alignment the still background repeats exactly, so the difference shows what changed in between.\n\n' +
        'Real flights fall short of that. Small errors in position, gain or phase, or a change in how the surface is lit, leave a residue even when nothing moved. Check stable landmarks before reading a difference map. A residue can mean a change in the scene or an incomplete correction.',
    },
    {
      title: 'Space–time covariance and representative training',
      text: 'Space–time adaptive processing (STAP) uses direction and Doppler together. For still ground the two are tied, because each look direction has one closing speed. The echoes lie along a ridge. Something that moves on the ground does not follow that rule, so it can sit beside the ridge.\n\n' +
        'The processor learns the shape of the ridge from other cells that should contain only ground. It records how the readings of different channels and pulses vary together. That record is a covariance, the same idea used for tracking errors. It then chooses weights that suppress the shared pattern.\n\n' +
        'The number of channels and pulses limits what can be separated, and the training cells must resemble the cell under test. Open water and shoreline can have very different statistics. Test on a stable scene that was held back as well as on one with a known change, and record the cases that cannot be separated.',
    },
  ],
  questions: [
    { prompt: 'A platform flies at 60 m/s and looks 60° from its heading. What closing speed would stationary ground have in the simplified horizontal model?', answer: 'It is 60 cos 60° = 30 m/s. At a wavelength of 0.10 m the magnitude of Doppler would be 600 Hz. The ground itself can be motionless.' },
    { prompt: 'After a matched-view subtraction, every stationary landmark leaves a bright residual on a shore survey. What does that suggest?', answer: 'Investigate viewpoint registration, time and phase calibration, and changes in illumination before treating the pattern as moving objects. Stable landmarks are useful controls because their scene motion should be negligible.' },
  ],
  sources: [
    { label: 'MIT Lincoln Laboratory · Graduate Radar Systems Engineering', url: 'https://www.ll.mit.edu/outreach/web-based-course-radar-graduate-level' },
  ],
};

const spectrum = {
  id: 'spectrum-coordination-and-scheduling',
  prerequisites: ['rf-coexistence-assurance'],
  title: 'Spectrum coordination & adaptive scheduling',
  summary: 'Translate a civilian sharing agreement into observation constraints and a reproducible coexistence test.',
  intuition: 'Two households share one washing machine. They can agree on days, buy a second machine or move one household out. Whichever they choose, someone still has to check that all the washing got done. Radio services that share a band face the same choices and the same check.',
  conceptFigures: {
    'Sharing depends on location, time, and services': 'spectrum-ways-to-share',
    'Adapt observations within an allowed set': 'spectrum-dwell-count',
    'Test at the receiver and at the product': 'spectrum-two-ways-in',
  },
  lab: 'spectrum-coordination-and-scheduling',
  labPrompt: 'Three of the eight looks are lost, so five are left and the product needs six. Set Spare looks to 1 and the requirement is met. Then set it to 3. All eight looks are recovered, but the scan now takes longer than its 5 s limit.',
  concepts: [
    {
      title: 'Sharing depends on location, time, and services',
      text: 'Two systems can use the same frequencies without harming each other. It depends on how much their frequencies overlap, how strong each one is at the other’s receiver, where their antennas point, when they transmit and how each receiver reacts. The rules for a band say which service is protected, and how.\n\n' +
        'Two real schemes show different ways to share. Dynamic frequency selection (DFS) puts the duty in the device. Certain wireless devices in shared 5 GHz bands must listen for protected radar and keep out of its way.\n\n' +
        'The Citizens Broadband Radio Service (CBRS) in the United States shares a band near 3.5 GHz. There, a central spectrum access system decides who may transmit. It gives access by priority and protects the services that were there first.',
    },
    {
      title: 'Adapt observations within an allowed set',
      text: 'An adaptive radar changes how it observes in response to what it senses. The choices might be an approved channel, a time to look or a way of processing. State the legal limits and the limits of the equipment first. Then compare the choices that remain, and check that each still returns to every direction in time.\n\n' +
        'A dwell is one spell of looking in one direction. Skipping a spoiled dwell protects the product from bad data, but it leaves less evidence or a longer gap. Mark that data as unavailable and report what it does to the quality or the coverage.\n\n' +
        'Every change of mode should have a recorded reason. The meaning of the measurements must not change silently.',
    },
    {
      title: 'Test at the receiver and at the product',
      text: 'A compatibility test writes down the signals used, the point in the receiver where power is measured, the bandwidth, the overlap in time and the antenna directions. It looks for two effects. Interference inside the useful band adds to the noise. A stronger signal outside that band can overload the input stages before any filter removes it.\n\n' +
        'Measure a clean baseline first. Then run representative cases of overlap and compare coverage, false plots and missed observations. Keep the mode and the quality flags with the recording, so that another engineer can replay it and find which part of the chain changed the product.\n\n' +
        'The numbers in this lesson are examples. Ask the responsible authority before turning them into an operating decision.',
    },
  ],
  questions: [
    { prompt: 'A protected observation needs six valid dwells per cycle. Eight are scheduled and three are unavailable. What can the product claim?', answer: 'Five valid dwells remain. The requirement is unmet for that cycle, even if no false plots arise. Carry the resulting coverage or uncertainty change into the product.' },
    { prompt: 'Why is showing that a conflicting transmitter is outside the radar processing bandwidth insufficient?', answer: 'A strong out-of-band signal can still overload an amplifier or converter ahead of narrowband filtering. Compare raw levels and receiver compression behavior as well as the in-band interference estimate.' },
  ],
  sources: [
    { label: 'NIST · CBRS Sharing Ecosystem Assessment data', url: 'https://pages.nist.gov/SEA-DATA/' },
    { label: 'NTIA Institute for Telecommunication Sciences · DFS deployment case study', url: 'https://www.its.ntia.gov/publications/details?pub=3231' },
  ],
};

export const specialistEngineering = [waveguide, reflector, bench, movingPlatform, spectrum];
