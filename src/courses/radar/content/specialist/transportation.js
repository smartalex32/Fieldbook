const airport = {
  id: 'airport-weather-and-surface-radar',
  prerequisites: ['air-traffic-surveillance', 'weather-radar'],
  title: 'Airport weather, runway surveillance & bird monitoring',
  summary: 'Compare the different measurements that help a terminal manage weather hazards and runway activity.',
  lab: 'specialist-model',
  labOptions: { model: 'airport' },
  labPrompt: 'Adjust scan age and wind contrast. Compare a change across the approach corridor with how recently it was sampled.',
  concepts: [
    {
      title: 'Terminal Doppler weather radar',
      text: 'Wind shear is a change of wind speed or direction across a short distance or time. A microburst is a localized downdraft that spreads outward near the surface, creating velocity differences across approach or departure areas. Terminal Doppler Weather Radar (TDWR) repeats low-altitude views to observe such patterns. It measures radial motion of scatterers, so look direction, beam height, blockage and time since the last scan affect what the pattern can show.\n\nA terminal surveillance radar such as ASR-11 has a different primary function. Its weather channel displays weather intensity categories in support of traffic handling. Seeing a precipitation region and measuring a low-level velocity gradient are distinct pieces of evidence.',
    },
    {
      title: 'Surface movement is a tracking and fusion problem',
      text: 'Airport Surface Detection Equipment, Model X (ASDE-X), combines sources such as radar, multilateration and ADS-B to show aircraft and vehicle movements on airport surfaces. A primary echo can show a reflector without a cooperative position report. A cooperative report can help establish identity. Registration to a common surface map, timing and source association determine whether both reports describe the same object.\n\nInstrument structures and water can complicate near-surface returns. A data model should preserve sensor provenance and track age, so loss of a source changes confidence rather than creating a false sense of continued observation.',
    },
    {
      title: 'Avian monitoring adds context',
      text: 'A dedicated avian radar can describe distributions and movement patterns that complement field Wildlife Hazard Management observations. A report of a moving cluster does not by itself identify species or the number of animals. Conditions such as insects, precipitation and ground clutter can affect the inference.\n\nDesign a validation plan with dated, independently observed groups. Compare location, time and availability before interpreting missed reports, and preserve photographs or observations from field staff where appropriate.',
    },
  ],
  questions: [
    { prompt: 'A storm has a strong reflectivity region, and an approach corridor crosses one edge. What additional radar evidence supports a wind-shear assessment?', answer: 'Compare recent radial velocity measurements at nearby locations and representative heights, checking view geometry and quality flags. Strength alone cannot establish the spatial change in wind.' },
    { prompt: 'An airport display loses a cooperative position source but still shows a radar return. Which information needs re-evaluation?', answer: 'The primary echo still supports location evidence, but continuity and identity may be weaker. Review track association, uncertainty and age using the remaining measurements.' },
  ],
  sources: [
    { label: 'FAA · Terminal Doppler Weather Radar', url: 'https://www.faa.gov/air_traffic/weather/tdwr' },
    { label: 'FAA · ASR-11', url: 'https://www.faa.gov/air_traffic/technology/asr-11' },
    { label: 'FAA · Airport Surface Detection Equipment, Model X', url: 'https://www.faa.gov/air_traffic/technology/asde-x' },
    { label: 'FAA · Airport Avian Radar Systems advisory circular', url: 'https://www.faa.gov/documentlibrary/media/advisory_circular/150_5220-25.pdf' },
  ],
};

const marine = {
  id: 'marine-arpa-relative-motion',
  prerequisites: ['marine-navigation-radar', 'tracking-models-kalman'],
  title: 'Marine ARPA, closest approach & sea clutter',
  summary: 'Use vessel-relative measurements to calculate closest approach and see how the answer depends on track quality.',
  lab: 'specialist-model',
  labOptions: { model: 'marine' },
  labPrompt: 'Move the across-track offset, then change closing speed. Compare how each control affects closest distance and time to closest approach.',
  concepts: [
    {
      title: 'Plot relative position and motion',
      text: 'An automatic radar plotting aid (ARPA) follows a series of radar plots and estimates their motion. Relative position \\(\\mathbf r\\) points from own ship to the other vessel. Relative velocity \\(\\mathbf v\\) is the other vessel’s velocity minus own ship’s velocity, expressed in the same frame. Put both at the same time before projecting a track.\n\nA heading bias rotates reported bearings. A stale speed input shifts predicted motion. Sea clutter can add intermittent false peaks, so a track needs enough consistent looks and documented quality. A smooth displayed vector can lag a recent turn.',
    },
    {
      title: 'Closest point is a model prediction',
      text: 'Under constant relative velocity, future position is \\(\\mathbf r+t\\mathbf v\\). Minimize its squared length for \\(t\\ge0\\). For nonzero relative velocity, the unconstrained time is \\(-\\mathbf r\\cdot\\mathbf v/\\|\\mathbf v\\|^2\\), where the dot product identifies the component of separation along motion. For the future segment only, clamp a negative time to zero. The closest point of approach (CPA) is the minimum distance, and time to closest point of approach (TCPA) is the corresponding time.\n\nUsing nautical miles and knots gives a time in hours because a knot is one nautical mile per hour. When relative speed is nearly zero or motion is changing, the constant-velocity estimate can be unstable. The classroom calculation describes geometry and does not provide a navigation decision.',
    },
    {
      title: 'Assess how clutter controls change available evidence',
      text: 'The sea surface produces real distributed echoes, often concentrated near the vessel. Wind, sea state, rain and polarization affect their distributions. A near-range control can suppress many clutter returns, while also removing weak boats. Compare repeatability of known observations as the setting changes.\n\nAssess detection, acquisition time and tracking uncertainty separately. Independent heading and speed inputs, along with radar, visual observations or other appropriate sources, inform how much confidence a user can place in a projected track.',
    },
  ],
  questions: [
    { prompt: 'Two vessels have relative position (3, 1) nautical miles and relative velocity (−6, 0) knots in the constant-motion model. What is the distance at closest point of approach?', answer: 'The first coordinate reaches zero while the second stays at 1 nautical mile, so the closest distance is 1 nautical mile.' },
    { prompt: 'Two vessels have relative position (3, 1) nautical miles and relative velocity (−6, 0) knots in the constant-motion model. When will the vessels reach closest point of approach?', answer: 'The closest point is when the first coordinate reaches zero because the second stays at 1 nautical mile. The first coordinate changes at 6 nautical miles per hour, so it takes \\(3/6=0.5\\,\\mathrm{h}\\), or 30 minutes.' },
    { prompt: 'A vessel turns after a stable track was formed. Why can the CPA display change even with no new geometric obstruction?', answer: 'The prediction uses estimated relative velocity. A turn changes that velocity and the estimate can lag while new observations accumulate. Interpret the previous estimate with its timestamp and motion-model assumption.' },
  ],
  sources: [
    { label: 'IMO · Resolution MSC.192(79), radar performance and tracking', url: 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.192%2879%29.pdf' },
  ],
};

const automotive = {
  id: 'automotive-mimo-and-perception',
  prerequisites: ['automotive-industrial', 'mimo-virtual-apertures'],
  title: 'Automotive FMCW MIMO, angle & sensor fusion',
  summary: 'See how extra antenna channels can help tell directions apart. Trace false returns and decide what to test when a car combines radar and camera readings.',
  lab: 'specialist-model',
  labOptions: { model: 'automotive' },
  labPrompt: 'Increase radial speed and the time between transmit slots. Watch the extra phase that can masquerade as angle.',
  concepts: [
    {
      title: 'Bandwidth, chirp timing, and virtual positions',
      text: 'Automotive sensors often use frequencies around 77–79 GHz, giving a wavelength near 3.85 mm at 78 GHz. The usable sweep bandwidth drives range resolution. For a 1 GHz sweep, the nominal \\(c/(2B)\\) resolution is about 0.15 m, where \\(B\\) denotes sweep bandwidth. Determine the unambiguous velocity from the sample interval of the same channel, which can be longer than the time between adjacent chirps.\n\nMultiple-input multiple-output (MIMO) separates contributions from different transmitter and receiver pairs to create a virtual aperture. Time-division multiplexing (TDM) assigns alternating chirps to transmitters. Doppler-division multiplexing (DDM) uses transmitter-dependent phase progressions to separate components in slow-time Doppler. Time offsets in TDM introduce motion phase. DDM has its own trade in available Doppler span and false association between shifted components.',
    },
    {
      title: 'Angle estimates and false associations',
      text: 'An angle FFT scans for phase progressions across virtual positions. MUSIC compares candidate steering vectors with an estimated noise subspace. ESPRIT estimates phase rotation between matched, displaced subarrays. These methods can distinguish closer sources under suitable data and model conditions. Reliable calibration, enough independent snapshots, an appropriate source-count estimate and good signal quality matter. Coherent multipath can violate the assumed separation of sources.\n\nA ghost may result when multiple delay and Doppler peaks are paired incorrectly, when a wave reflects off a second surface, or when another radar corrupts part of the recording. Check if the observation follows a consistent hypothesis across frames and whether an independent sensor agrees.',
    },
    {
      title: 'Compare measurements at a shared time and place',
      text: 'An advanced driver-assistance system (ADAS) may use radar for range and radial velocity and a camera for appearances and bearings. Transform their measurements into a common frame and compensate for timestamp differences before comparing. Association then needs each sensor’s uncertainty and the motion model.\n\nValidate with independent scenes containing crossing road users, multipath, interference and missing sensors. Track false or duplicate objects as well as missed objects. A persistent radar ghost and a temporarily absent camera observation are different failure cases and should appear distinctly in logs and coverage metrics.',
    },
  ],
  questions: [
    { prompt: 'At 78 GHz, a 10 m/s radial reflector is sampled by two TX slots separated by 50 μs. How much motion phase accrues between the slots?', answer: 'The Doppler is about 5.2 kHz because the wavelength is about 3.85 mm. Multiplying 5.2 kHz by 50 μs gives 0.26 cycles, or about 94°. That is substantial compared with angle-dependent phase and needs to be accounted for.' },
    { prompt: 'A high-resolution estimator splits one bright return into two near a metal wall. What controls would you ask for?', answer: 'Repeat with the wall absent or a different viewpoint, compare calibrated beamforming under the same data, and test with known separate reflectors. Multipath and mismatch may produce apparent extra sources.' },
  ],
  sources: [
    { label: 'Texas Instruments · MIMO Radar, SWRA554A', url: 'https://www.ti.com/lit/an/swra554a/swra554a.pdf' },
    { label: 'Texas Instruments · MIMO angle resolution application brief', url: 'https://www.ti.com/document-viewer/lit/html/swra841' },
    { label: 'R. Roy and T. Kailath · ESPRIT', url: 'https://doi.org/10.1109/29.32276' },
    { label: 'MIT Lincoln Laboratory · Graduate Radar Systems Engineering', url: 'https://www.ll.mit.edu/outreach/web-based-course-radar-graduate-level' },
  ],
};

const presence = {
  id: 'mmwave-presence-and-privacy',
  prerequisites: ['automotive-industrial', 'iq-phasors-spectra'],
  title: 'Millimeter-wave presence, respiration & privacy',
  summary: 'See how tiny repeated movement affects phase, then specify signal quality and privacy limits for a sensing product.',
  lab: 'specialist-model',
  labOptions: { model: 'presence' },
  labPrompt: 'Increase radial displacement and change wavelength. Notice when the measured phase wraps and how much motion corresponds to one phase cycle.',
  concepts: [
    {
      title: 'Small motion can be measured inside one range bin',
      text: 'A reflector moving slightly toward a monostatic radar shortens both path legs. The magnitude of phase change is \\(4\\pi\\Delta R/\\lambda\\), for line-of-sight displacement \\(\\Delta R\\) and wavelength \\(\\lambda\\). At a wavelength of 5 mm, a 0.5 mm displacement changes the phase by about 72° without necessarily shifting to another range bin.\n\nA periodic phase trace may indicate breathing-related motion, but it is a displacement measurement in the line of sight. Clothing, motion of the seat, orientation, clutter and weak returns influence the trace. Warm-up or a stable reference can help distinguish slow sensor phase drift from scene motion.',
    },
    {
      title: 'Evaluate presence and rate as distinct claims',
      text: 'Presence detection may use a range gate, motion patterns and persistence over time. A respiration-rate research demo looks for a repeatable frequency in the phase-derived displacement. Periodic fan motion or movement from another person can make a convincing spectral line. If the target shifts range gates, a phase jump may reflect that change rather than chest motion.\n\nTest an unoccupied room, ordinary large motion, different positions, multiple people and known periodic reference motion. Plot uncertainty and unavailable intervals. A classroom demonstration establishes measurement behavior and does not substantiate diagnostic performance.',
    },
    {
      title: 'Privacy depends on what the system can infer',
      text: 'Even without a camera image, a sensor can reveal occupancy patterns, movement, or inferred physiological information. Specify the permitted use, communicate the observation area, and ask what level of detail is necessary for the intended decision. A local occupancy count may be sufficient where storing raw phase traces is unnecessary.\n\nDocument retention limits, access controls, and how affected people can learn what is collected. Evaluate false alerts across representative orientations, assistive equipment and room layouts. Keep research demonstrations and any future validated health claims clearly distinct.',
    },
  ],
  questions: [
    { prompt: 'At wavelength 5 mm, what displacement corresponds to one complete monostatic phase cycle?', answer: 'Half a wavelength, or 2.5 mm. The return path changes by twice the one-way displacement. A wrapped phase value alone cannot distinguish displacements separated by that amount.' },
    { prompt: 'An occupancy system only needs to report whether a meeting room is occupied. What would you review before storing individual phase histories?', answer: 'Review whether the output can be computed locally and whether raw history is necessary for a defined purpose. Consider notice, permission, access, retention, and potential inferences beyond the occupancy claim.' },
  ],
  sources: [
    { label: 'Texas Instruments · mmWave Vital Signs Lab demonstration', url: 'https://www.ti.com/en-us/design-development/educational-resources/video/5428037798001' },
    { label: 'NIST · Privacy Framework', url: 'https://www.nist.gov/privacy-framework' },
  ],
};

export const specialistTransportation = [airport, marine, automotive, presence];
