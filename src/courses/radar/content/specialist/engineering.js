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
        '\n\nThe surface must also be accurate. For small random errors, Ruze’s formula gives the share of gain that remains: \\(e^{-(4\\pi\\sigma/\\lambda)^2}\\). Here \\(\\sigma\\) is the typical height error (its root-mean-square value), \\(\\lambda\\) is the wavelength and \\(e\\) is about 2.718.' +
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
  lab: 'specialist-model',
  labOptions: { model: 'platform' },
  labPrompt: 'Change platform speed and view angle. Watch why the apparent velocity of fixed terrain depends on the look direction.',
  concepts: [
    {
      title: 'Stationary depends on the coordinate frame',
      text: 'Imagine an airborne civil mapping radar looking ahead, sideways, and behind. Fixed terrain can approach the moving antenna along a forward-looking ray and recede along a backward-looking one. For horizontal rays and a constant platform speed \\(V\\), define the positive closing speed as \\(V\\cos\\theta\\), where \\(\\theta\\) is the angle between flight direction and line of sight. Its corresponding monostatic Doppler is \\(2V\\cos\\theta/\\lambda\\).\n\nA patch with no ground motion can therefore have a nonzero sensor-frame Doppler. A wide observation adds such returns across angles, producing an angle-dependent band of clutter rather than one stationary-frequency line.',
    },
    {
      title: 'Compare matched viewpoints before subtracting',
      text: 'Displaced phase center antenna processing (DPCA) compares coherent measurements made as though they were acquired at the same physical observation point. A second phase center revisits the first phase center’s position after platform motion. Under ideal alignment the stationary background is repeated, so the difference emphasizes what changed.\n\nReal trajectories, channel gain and phase mismatch, and different surface illumination can leave residuals even when nothing moved. Compare stable landmarks before interpreting a difference map. A residual can indicate scene change or an incomplete registration correction.',
    },
    {
      title: 'Space–time covariance and representative training',
      text: 'Space–time adaptive processing (STAP) treats phase across array channels and pulses jointly. Covariance describes which channel and time combinations vary together across a training ensemble. The purpose in an airborne environmental survey is to distinguish a correlated background from a desired signature with a different pattern.\n\nThe available channels and pulses limit what is distinguishable, and representative calibration and training are critical. Open water and shoreline cells can have very different statistics. Compare a held-out stable scene as well as a scene with known change, and identify the cases in which the observations cannot separate them.',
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
  lab: 'specialist-model',
  labOptions: { model: 'spectrum' },
  labPrompt: 'Increase unavailable observation slots. Compare the evidence left for the product with the original requirement.',
  concepts: [
    {
      title: 'Sharing depends on location, time, and services',
      text: 'Two systems can use overlapping spectrum while remaining compatible in their installed contexts. Whether one harms the other depends on frequency overlap, received levels, antenna coupling, timing, and how the receiver responds. The relevant rules define which service is protected and how.\n\nDynamic frequency selection (DFS) is a detect-and-avoid mechanism used by certain wireless devices in shared 5 GHz bands. In the weather-radar case, the device has a duty to avoid protected radar use according to the rules applicable to its configuration. In the U.S. 3.5 GHz Citizens Broadband Radio Service (CBRS), a spectrum access system coordinates different priority tiers and grants access subject to incumbent protection. The two cases illustrate different control mechanisms, one device-based and one coordinated through managed access.',
    },
    {
      title: 'Adapt observations within an allowed set',
      text: 'An adaptive or cognitive radar changes an allowed resource choice in response to estimated environment or mission needs. Choices might include approved frequency channels, observation times or processing modes. State the legal and equipment limits first, then compare which choices retain usable data within the revisit budget.\n\nSkipping a corrupted dwell can protect product integrity but leaves less evidence or a longer gap. Openly mark the resulting data unavailable and report the associated quality or coverage change. A mode change should have a traceable reason rather than silently changing the measurement contract.',
    },
    {
      title: 'Test at the receiver and at the product',
      text: 'A compatibility test documents the signals, power reference plane, channel bandwidth, temporal overlap and affected antenna directions. Inspect both integrated interference inside the useful band and overload caused by stronger energy elsewhere in the front end.\n\nMeasure a clean baseline, exercise representative overlap cases, and compare coverage, false plots, and missed observations. Preserve mode and quality flags in a replay so another engineer can attribute a product change to the right part of the chain. Consult the appropriate authority before converting a hypothetical example into an operating decision.',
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
