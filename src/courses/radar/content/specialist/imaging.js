const sar = {
  id: 'spaceborne-sar-polarimetry-products',
  prerequisites: ['sar-earth-observation', 'waves-polarization-farfield'],
  title: 'Spaceborne SAR products & polarimetry',
  summary: 'Choose the right satellite product for measurements of terrain, water, or vegetation and trace what processing does to the data.',
  lab: 'spaceborne-sar-polarimetry-products',
  labPrompt: 'Change the phase of the second pixel while holding amplitude fixed. Compare the information in the complex components and the detected intensity.',
  concepts: [
    {
      title: 'Focusing builds a complex image',
      text: 'Start with received samples, a transmitted reference, time tags and accurately known platform positions. A range processor correlates the waveform to concentrate each delay response. Azimuth focusing aligns the phase of repeated views across the synthetic aperture. Backprojection predicts the range and phase history for every candidate image pixel and sums the corresponding corrected samples. A range–Doppler processor organizes a comparable focusing problem into transforms and corrections suited to a particular geometry.\n\nA single-look complex (SLC) product normally preserves amplitude and phase in a slant-range geometry. Raw or level-0 products retain the underlying instrument data and require focusing. Processing representations and level labels vary by mission, so read the product specification.',
    },
    {
      title: 'Detection, projection, and normalization',
      text: 'A detected product retains intensity or amplitude without usable absolute per-pixel complex phase. A ground-range detected (GRD) product supports intensity mapping but cannot by itself supply the phase needed for conventional interferometry. A radiometrically terrain-corrected (RTC) product uses terrain heights and imaging geometry to improve map registration and normalize power by an appropriate illuminated area.\n\nSigma nought (\\(\\sigma^0\\)) and gamma nought (\\(\\gamma^0\\)) use different area normalizations. Check the product metadata, power or amplitude scale, polarization, incidence angle, and terrain-quality masks before comparing. A map grid does not reconstruct terrain hidden in radar shadow or separate multiple surfaces laid over into the same sample.',
    },
    {
      title: 'Polarimetry compares scattering mechanisms',
      text: 'Polarimetric SAR (PolSAR) uses measured amplitude and relative phase from selected transmit and receive polarizations. Channels HH and VV are co-polarized, while HV and VH are cross-polarized. A smooth surface may reflect energy away, vertically structured vegetation may depolarize it, and a vertical surface beside the ground can form a strong double-bounce path. None of these mechanisms is identified by intensity alone.\n\nL-band signals can undergo Faraday rotation of polarization in the ionosphere. Use mission calibration and quality guidance when interpreting polarimetric channels. For flood mapping, account for wind roughening and bright double bounce in inundated vegetation. For forests compare calibrated, matched-angle observations and independent field evidence rather than treating a channel directly as biomass.',
    },
  ],
  questions: [
    { prompt: 'You have an intensity-only GRD and want to estimate deformation by phase difference between repeat passes. Which product is needed?', answer: 'Obtain compatible repeat-pass complex SLC data, or a validated interferometric product derived from them. The GRD discarded the per-pixel phase required for that calculation.' },
    { prompt: 'A lake and an unilluminated slope are both dark in a terrain-corrected image. Which evidence helps distinguish them?', answer: 'Use geometric shadow masks, view direction and terrain data. Darkness from low backscatter is a possible observation of the lake, while a shadow is an absence of illumination.' },
  ],
  sources: [
    { label: 'NASA Earthdata · Synthetic Aperture Radar', url: 'https://www.earthdata.nasa.gov/learn/earth-observation-data-basics/sar' },
    { label: 'Alaska Satellite Facility · Sentinel-1 RTC Product Guide', url: 'https://hyp3-docs.asf.alaska.edu/guides/rtc_product_guide/' },
    { label: 'NASA JPL · NISAR Science Users’ Handbook', url: 'https://nisar.jpl.nasa.gov/system/documents/files/26_NISAR_FINAL_9-6-19.pdf' },
  ],
};

const insar = {
  id: 'insar-phase-and-deformation',
  prerequisites: ['spaceborne-sar-polarimetry-products', 'phase-as-a-place-in-a-cycle'],
  title: 'InSAR coherence, phase unwrapping & deformation',
  summary: 'Compare two radar passes to estimate how far the surface moved along the radar’s viewing direction, and explain what can limit that estimate.',
  lab: 'specialist-model',
  labOptions: { model: 'insar' },
  labPrompt: 'Increase displacement through one full fringe. Compare the wrapped phase with the unwrapped model and the movement seen along the line of sight.',
  concepts: [
    {
      title: 'Register repeat-pass complex pixels',
      text: 'An interferogram multiplies a complex SLC pixel by the complex conjugate of its partner after aligning both acquisitions to the same geometry. Its angle gives their phase difference. The difference can include orbit geometry, topography, atmospheric path delay, surface motion, and noise. Use a terrain model and orbit information to account for the expected geometry and record the reference date and location.\n\nInterferometric coherence estimates normalized similarity of the complex observations in a neighborhood, commonly expressed from zero to one. A low value can arise from vegetation change, different angular views, water or low signal quality. It signals reduced reliability of inferred phase. Coherence is not a direct measure of the size of motion.',
    },
    {
      title: 'A phase fringe has a physical scale',
      text: 'The instrument reports phase modulo a full turn. Use \\(\\Delta\\phi=4\\pi\\Delta d/\\lambda\\) as a magnitude relation, with wavelength \\(\\lambda\\) and line-of-sight distance change \\(\\Delta d\\). Signed displacement depends on the order of the interferogram and the product convention. One complete fringe corresponds to a line-of-sight displacement increment of half a wavelength.\n\nPhase unwrapping attempts to add the appropriate integer number of turns across connected pixels. Noise, true discontinuities, or incoherent gaps can make the correct connection ambiguous. Keep a coherence mask, identify disconnected components, and state the reference. An error of one wrap then has a known physical size.',
    },
    {
      title: 'Time series and independent checks',
      text: 'Persistent scatterer interferometry (often called PS-InSAR) looks for pixels that return stable phase across many acquisitions, such as isolated structures. A time series can help separate a sustained displacement trend from transient atmospheric artifacts, provided the viewing geometry and references remain consistent.\n\nA single view measures the line-of-sight component. Interpreting it as vertical requires an assumption about horizontal motion. Compare independent observations such as ground surveying or GNSS, and use other look directions or constraints where available. A small formal error on coherent pixels does not validate a poorly connected or moving reference.',
    },
  ],
  questions: [
    { prompt: 'A C-band product uses a 56 mm wavelength and has two full fringes across a coherent slope. What is the magnitude of line-of-sight change between the endpoints under a motion-only model?', answer: 'Each full fringe corresponds to 28 mm. Two represent 56 mm of relative line-of-sight change. Check topographic and atmospheric terms before attributing all phase to deformation.' },
    { prompt: 'Two areas have high coherence but an intervening water body does not. What does this mean for comparing unwrapped phase?', answer: 'Each area may support an internally consistent unwrap while their relative integer offset remains unconstrained across the low-coherence gap. Check connected-component flags and independent references before comparing displacement.' },
  ],
  sources: [
    { label: 'Alaska Satellite Facility · InSAR Product Guide', url: 'https://hyp3-docs.asf.alaska.edu/guides/insar_product_guide/' },
    { label: 'NASA JPL · NISAR Science Users’ Handbook', url: 'https://nisar.jpl.nasa.gov/system/documents/files/26_NISAR_FINAL_9-6-19.pdf' },
  ],
};

const gpr = {
  id: 'gpr-infrastructure-survey',
  prerequisites: ['ground-penetrating-radar', 'radar-bench-measurement'],
  title: 'Ground-penetrating radar for infrastructure surveys',
  summary: 'Plan a survey grid, calibrate wave speed, and turn a radargram into evidence with stated uncertainty.',
  lab: 'gpr',
  labPrompt: 'Keep the buried reflector fixed and change relative permittivity. Compare how the observed arc changes even though the physical target did not move.',
  concepts: [
    {
      title: 'Record where and when each trace was taken',
      text: 'A bridge-deck or pavement survey logs traces against measured distance along each line. Calibrate the distance encoder and check the time origin using a surface return or another documented reference. A ground-coupled instrument uses a different air path from an air-coupled one. Keep antenna orientation, lift-off, and survey direction in the metadata.\n\nChoose line and trace spacing against feature size and coverage. Repeat a line crossing a known feature and acquire perpendicular lines when elongated targets may be direction-sensitive. Store unprocessed traces and position records so that later gain changes do not obscure acquisition errors.',
    },
    {
      title: 'From travel time to calibrated depth',
      text: 'For a low-loss, nonmagnetic material with relative permittivity \\(\\epsilon_r\\), approximate speed is \\(v=c/\\sqrt{\\epsilon_r}\\). If transmitter and receiver are close and the path is vertical, depth is \\(d=v\\tau/2\\), where \\(\\tau\\) is the corrected round-trip time. If a reference layer at 12 cm produces a delay of 2.4 ns, the inferred speed is 0.10 m/ns and \\(\\epsilon_r\\) is about 9.\n\nA migrated radargram uses an assumed velocity to focus the curved response of a point back toward its location. The wrong velocity can overfocus or underfocus the image and bias depth. Use independent references or fit multiple well-defined events, then show how the inferred depth varies across plausible material conditions.',
    },
    {
      title: 'Test competing explanations',
      text: 'In reinforced concrete, strong rebar reflections can mask deeper features. Water and dissolved salts can increase attenuation. An amplitude anomaly can arise from depth, material loss, antenna coupling, surface condition or processing gain. Corrections need a defensible physical and measurement reference.\n\nCompare the measured positions and timing with drawings, limited verified samples, or another nondestructive method. Mark weak or obscured areas separately from areas that were well inspected but did not show an anomaly. A utility or structural decision requires the applicable independent checks.',
    },
  ],
  questions: [
    { prompt: 'A ground-penetrating radar reflection arrives 6 ns after calibrated zero. What depth does this imply if relative permittivity is 4?', answer: 'The wave speed is \\(c/\\sqrt{4}=0.15\\,\\mathrm{m/ns}\\). Halve the round-trip distance to get \\((0.15)(6)/2=0.45\\,\\mathrm{m}\\).' },
    { prompt: 'A ground-penetrating radar reflection arrives 6 ns after calibrated zero. What depth does this imply if relative permittivity is 9?', answer: 'The wave speed is \\(c/\\sqrt{9}=0.10\\,\\mathrm{m/ns}\\). Halve the round-trip distance to get \\((0.10)(6)/2=0.30\\,\\mathrm{m}\\). This is 15 cm shallower than the estimate with permittivity 4.' },
    { prompt: 'A series of high-amplitude arcs disappears beneath a reinforcing mesh. Is the absence evidence that the features end there?', answer: 'Not by itself. Metallic screening and loss may remove usable returns. Confirm coverage conditions and compare an independent survey or verified drawing before inferring that the features stop.' },
  ],
  sources: [
    { label: 'FHWA · Ground Penetrating Radar on Bridge Decks', url: 'https://infotechnology.fhwa.dot.gov/ground-penetrating-radar-gpr-2/' },
    { label: 'FHWA · Long-Term Bridge Performance GPR testing protocol', url: 'https://www.fhwa.dot.gov/publications/research/infrastructure/structures/ltbp/16007/034.cfm' },
  ],
};

const passive = {
  id: 'civilian-passive-bistatic-radar',
  prerequisites: ['architecture-viewing-geometry', 'ambiguity-and-stretch'],
  title: 'Passive bistatic sensing with ambient broadcasts',
  summary: 'Read excess path and bistatic Doppler as geometric measurements with a reference supplied by an external transmitter.',
  lab: 'specialist-model',
  labOptions: { model: 'passive' },
  labPrompt: 'Move the reflector perpendicular to the baseline. Compare total reflected path with the direct broadcast path as the excess delay grows.',
  concepts: [
    {
      title: 'The broadcast supplies its own reference',
      text: 'An illuminator of opportunity is a transmitter serving another purpose, such as commercial FM radio, digital television or satellite navigation. A passive system can observe a direct copy as a reference and compare it with signals received from a scene. Civil research examples include comparing observations against known civil traffic or studying reflected navigation signals in environmental monitoring.\n\nThe receiver does not prescribe the broadcast waveform or schedule. Signal format, strength, continuity, bandwidth and ambiguity properties influence the measurement. The directly received signal can be much stronger than reflections, so characterize front-end dynamic range and whether the synchronized reference is trustworthy.',
    },
    {
      title: 'Excess path length is not a one-station range',
      text: 'Let \\(d_T\\) and \\(d_R\\) be distances from the transmitter and receiver to the same reflector, and \\(b\\) be their fixed separation. The reflected path travels \\(d_T+d_R\\). Comparing with the directly received path subtracts \\(b\\), giving \\[\\tau_{ex}=(d_T+d_R-b)/c.\\] Equal excess delays trace ellipses in a horizontal slice through the two sites. Many points can match one value. An independent bearing or another view can constrain the position.\n\nBistatic Doppler follows the rate of change of both legs. Near some geometries, motion changes one leg in the opposite direction to the other, giving little net Doppler despite appreciable speed.',
    },
    {
      title: 'Read a comparison rather than just a bright peak',
      text: 'A delay–Doppler comparison tests shifted reference copies against the received observation. Direct-path leakage, reflections from the surroundings and ambiguity sidelobes can dominate weak scattered signals. Reference quality, calibration offsets and propagation can shift or broaden peaks.\n\nValidate one known geometry at a time before interpreting complex scenes. State whether the display is in measured excess metres, travel time or projected coordinates. A passive observation and an active radar range may both be accurate and differ because they report different quantities.',
    },
  ],
  questions: [
    { prompt: 'The reflected path is 14 km and the direct baseline is 8 km. What is the excess delay?', answer: 'The excess path is 6 km, so its time is approximately 6,000 / (3 × 10⁸) s = 20 μs. This is a delay relative to the direct path, not the reflector’s range from either station.' },
    { prompt: 'The geometry predicts nearly constant summed distance for an object moving between two sites. How can the received Doppler be small despite that motion?', answer: 'One leg can shorten at approximately the same rate as the other lengthens. Their path-length derivatives nearly cancel, so the bistatic Doppler is small.' },
  ],
  sources: [
    { label: 'IEEE · Passive Bistatic Radar using FM radio illuminators of opportunity', url: 'https://ieeexplore.ieee.org/document/4787000' },
    { label: 'NASA · CYGNSS ocean surface reflectometry mission', url: 'https://science.nasa.gov/mission/cygnss/' },
  ],
};

const history = {
  id: 'civil-radar-instrument-case-studies',
  prerequisites: ['military-weather-and-flight-safety', 'research-claims-reproduction'],
  title: 'Civil radar history through instrument case studies',
  summary: 'Trace how new measurements became usable civil products in weather research, ocean observation and airport safety.',
  lab: 'civil-radar-instrument-case-studies',
  labPrompt: 'Change the applied altimeter correction and compare the result with an independent height reference. Identify which instrument product this comparison can verify.',
  concepts: [
    {
      title: 'Union City and operational Doppler weather radar',
      text: 'At Union City, Oklahoma, on May 24, 1973, NOAA researchers recorded a tornado with experimental Doppler radar and field teams documented it visually. A rotation signature in radial velocity had meaning because the measurements could be compared in time with the independent event record. Experience from this research helped inform later weather radar development.\n\nThe architectural shift was from mapping echo strength to also estimating motion using repeated phase measurements. Operational deployment then required repeatable scan schedules, usable displays, training, and broader validation. The prototype observation was valuable evidence within that larger engineering process.',
    },
    {
      title: 'Seasat separated ocean questions into different measurements',
      text: 'NASA launched Seasat in 1978 with a radar altimeter, a scatterometer and a synthetic aperture radar among its instruments. Each radar saw the sea through a different measurement model. The altimeter used travel time for surface height, the scatterometer related calibrated backscatter to surface winds, and SAR focused phase history into an image.\n\nThe mission ended after 105 days, but its recorded observations and instrument experience informed later Earth-observation programs. The case illustrates why calibration, precise navigation data, and archiving belong to the product design from the start.',
    },
    {
      title: 'Terminal Doppler weather radar addressed a local gap',
      text: 'Research on hazardous low-level wind shear drove development of TDWR for airport approach and departure areas. The change was more specific than installing another general weather radar. It linked low-altitude scans, timely detection, and timely delivery to a defined user need.\n\nAn instrument case study should identify the measurement, the decision it supports, and what validation establishes their connection. Transfer that framework to a new application before assuming a historically successful sensor architecture will fit a different environment.',
    },
  ],
  questions: [
    { prompt: 'Which Seasat instrument provides measurements used to infer near-surface ocean winds?', answer: 'The scatterometer measures ocean-surface backscatter used to infer wind.' },
    { prompt: 'Which Seasat instrument measures sea-surface height?', answer: 'The radar altimeter measures sea-surface height. The imaging SAR provides related scene context.' },
    { prompt: 'Why were field observations useful alongside the Union City radar records?', answer: 'They supplied time-matched independent evidence of what happened in the scene, helping researchers test the interpretation of a radar velocity signature.' },
  ],
  sources: [
    { label: 'NOAA NSSL · The Union City observation and early Doppler research', url: 'https://inside.nssl.noaa.gov/nsslnews/2013/05/the-40th-anniversary-of-the-union-city-ok-tornadic-storm/' },
    { label: 'NASA JPL · Seasat mission and instruments', url: 'https://www.jpl.nasa.gov/missions/seasat/' },
    { label: 'FAA · Terminal Doppler Weather Radar', url: 'https://www.faa.gov/air_traffic/weather/tdwr' },
  ],
};

export const specialistImaging = [sar, insar, gpr, passive, history];
