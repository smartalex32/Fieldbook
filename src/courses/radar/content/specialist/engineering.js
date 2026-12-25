const waveguide = {
  id: 'waveguide-modes-and-rf-devices',
  prerequisites: ['transmission-lines-waveguides'],
  title: 'Waveguide modes & microwave device limits',
  summary: 'Use cutoff to identify the fields a guide supports, then connect the device and its interconnect to a measured waveform.',
  lab: 'specialist-model',
  labOptions: { model: 'waveguide' },
  labPrompt: 'Move frequency through the first and second cutoffs. Compare the first mode’s group speed with the speed of a free-space signal.',
  concepts: [
    {
      title: 'From a metal cross-section to mode cutoff',
      text: 'A waveguide mode is a field pattern that satisfies the conducting walls. In a rectangular guide with inside dimensions \\(a>b\\), transverse electric (TE) modes have no electric field along the guide. The indices \\(m,n\\) count transverse field variations. In an air-filled ideal guide, \\[f_{c,mn}=\\frac{c}{2}\\sqrt{(m/a)^2+(n/b)^2}.\\] Here \\(c\\) is the vacuum wave speed and \\(f_c\\) is the cutoff frequency of a mode that satisfies the boundary conditions. The lowest rectangular-guide mode is TE₁₀, so its cutoff is \\(c/(2a)\\). Above that cutoff it carries energy. Below it, the field of that mode decays with distance. \n\nA useful single-mode band also stays below the next allowed cutoff, which can be TE₂₀ or TE₀₁ depending on guide proportions. Circular waveguide has different boundary conditions. Its lowest TE₁₁ mode can have two orthogonal polarizations at the same cutoff, so an installer must characterize transitions and polarization as well as total transmission.',
    },
    {
      title: 'Group delay and bench markers',
      text: 'The group speed describes the travel of a narrowband envelope. For an ideal propagating mode in air it is \\(v_g=c\\sqrt{1-(f_c/f)^2}\\), where \\(f\\) is frequency. Near cutoff the envelope moves slowly and different frequency components acquire different delay. A bend or transition can reflect energy and excite other modes.\n\nMeasure input reflection and through transmission with a vector network analyzer. \\(S_{11}\\) compares the reflected wave to the incident wave at the input. \\(S_{21}\\) compares the transmitted wave at port 2 with the incident wave at port 1. Its amplitude gives insertion loss and the slope of its unwrapped phase gives group delay. Use the full occupied bandwidth and declared calibration planes.',
    },
    {
      title: 'Three ways to generate or amplify RF',
      text: 'In a klystron, a field in an input cavity modulates electron velocities. Faster electrons overtake slower ones, forming bunches that exchange energy with a later cavity. A traveling-wave tube couples electrons to a wave slowed by a distributed structure, permitting interaction over a wider band. A magnetron typically oscillates, using crossed electric and magnetic fields and coupled cavities. Solid-state transistor stages exchange energy with a biased semiconductor channel and can be combined into distributed modules.\n\nChoose using bandwidth, waveform fidelity, output level, thermal behavior, and supportability. For a coherent sweep, measure phase and amplitude repeatability and the response after the device, coupler, and transition as installed. An excellent standalone stage can still leave the full chain distorted.',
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
  lab: 'specialist-model',
  labOptions: { model: 'reflector' },
  labPrompt: 'Increase surface error or shorten the wavelength. Compare the predicted gain loss to the same physical surface at a longer wavelength.',
  concepts: [
    {
      title: 'From a focus to a wavefront',
      text: 'A paraboloid has the property that paths from its focus to any point on the reflector, then onward to a plane perpendicular to the axis, have the same total length. A feed at the focus therefore produces a nearly planar wavefront at the aperture. Moving the feed axially introduces defocus. Moving it sideways can steer and distort the pattern. A Cassegrain uses a secondary reflector to fold the feed path back near the main reflector vertex, which can simplify access to the feed at the expense of blockage and secondary alignment.\n\nFeed taper describes how the feed illuminates the center compared with the edge. Gentle edge illumination usually reduces spillover and sidelobes but can widen the beam. A useful specification records beamwidth, peak gain, sidelobes and polarization across frequency.',
    },
    {
      title: 'Synthesis and surface accuracy',
      text: 'Shaped-beam synthesis starts with desired coverage versus angle and adjusts the aperture field, reflector shape, or array weights to approximate it. A cosecant-squared gain profile is one way to redistribute power across elevation for a constrained coverage region. A finite aperture has finite angular control. Evaluate the realized pattern across frequency and off-axis pointing.\n\nFor small random reflector surface errors, the Ruze model gives a gain factor \\(e^{-(4\\pi\\sigma/\\lambda)^2}\\) relative to the ideal figure, where \\(\\sigma\\) is root-mean-square surface error and \\(\\lambda\\) is wavelength. Treat systematic defocus and large panel misalignment separately.',
    },
    {
      title: 'A radome becomes part of the antenna',
      text: 'A radome protects the aperture while allowing radio energy through. Its layers change amplitude and phase, and incidence angle differs across a scan. Unequal phase shifts across the aperture can move the apparent boresight. Water films and seams can add loss or change polarization.\n\nMeasure a reference pattern without the cover, then repeat with it across pointing angles, frequency and polarization. With equal alignment, compare insertion loss, angle of peak response, and sidelobe levels. Record dry and representative wet conditions when the acceptance claim includes weather.',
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
  lab: 'specialist-model',
  labOptions: { model: 'calibration' },
  labPrompt: 'Set the cable delay to zero, then add 10 ns. Compare an uncorrected range reading with the corrected result from the same echo.',
  concepts: [
    {
      title: 'Organize the bench around reference planes',
      text: 'A low-power teaching setup uses a source or supplied radar module, a receive path, a shared timing reference, and known loads or reference reflectors. A continuous tone checks Doppler, a modulated sweep measures range, and repeated calibrated positions can form a synthetic aperture. The virtual lab treats the receive-chain delay as a measured parameter.\n\nStart with a known electrical loopback or simulator at a named connector. Measure delay, gain, and phase across the occupied band. Then change to a known reflector and record exactly what the electrical reference removed. For physical work, use an approved training bench and follow its enclosure, termination, exposure, and equipment procedures.',
    },
    {
      title: 'Measure sensitivity, dynamic range, and frequency stability',
      text: 'Sensitivity is the smallest specified input that meets a declared criterion, such as a detection rate with a known false-alarm rate. Inject a known weak signal and noise. Increase input level to find compression or clipping and repeat with a strong adjacent signal. State the bandwidth and how input power was calibrated.\n\nMeasure the compressed response of a known isolated return to characterize time sidelobes. Check phase noise as oscillator noise relative to the carrier at stated offset frequencies and measurement bandwidth. A strong return can spread a phase-noise skirt that masks a nearby weak Doppler component.',
    },
    {
      title: 'Separate speed and scattering uncertainty',
      text: 'For monostatic radial speed, \\(v=\\lambda f_D/2\\), with wavelength \\(\\lambda\\) and Doppler frequency \\(f_D\\) under the selected sign convention. At 2.4 GHz, \\(\\lambda\\) is about 0.125 m, so 16 Hz corresponds to 1.0 m/s radial speed. Compare with a calibrated motion reference and include alignment.\n\nFor radar cross section, a known reference reflector at the same range and geometry lets a power ratio estimate relative scattering strength if the receiver is linear. Use separate uncertainty terms for reference value, gain drift, placement, background and repeatability. Coherent background can bias a power ratio, so characterize it in a separate empty-scene measurement.',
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
