// Civilian radar applications: original supplementary lessons.
// These fill gaps between the two course volumes and the radartutorial.eu topic index
// (see docs/source-audit.md §5). Scope is civilian remote sensing and safety only.
// Shape: { id, title, summary, concepts:[{title,text}], questions:[{prompt,answer}], lab, sources:[{label,url}] }
// Allowed lab ids: pulse, range, doppler, array, chirp, detection, tracking, propagation, imaging, weather, overview.

export const applications = [
  {
    id: "civil-radar-landscape",
    title: "Where radar works for everyone: a civilian map",
    summary:
      "Weather forecasting, air traffic, ships, cars, satellites and buried utilities all use one idea: send a known wave, time and compare its echo, and turn the result into a measurement with stated uncertainty.",
    concepts: [
      {
        title: "One principle, many measurements",
        text:
          "Every radar measures some combination of delay (range), Doppler shift (radial velocity), echo strength (reflectivity or cross section), direction (antenna pointing or array phase) and polarization. Applications differ mainly in which of these they care about and in what the 'target' is: a raindrop population, an aircraft, a sea surface, a buried pipe." +
          "\n\nBegin with the observable a user needs. Navigation estimates the motion of discrete reflectors, while a weather product estimates properties of a distributed population. Delay and phase remain familiar measurements, but the physical model translating them into a useful product changes.",
      },
      {
        title: "Point targets vs distributed targets",
        text:
          "An aircraft or a car is a point-like target: its echo power falls as \\(\\frac{1}{R ^{4}}\\). Rain, the ocean surface or the ground fill the resolution cell. As range grows the cell grows too, so for a beam-filling volume target such as rain, echo power falls only as about \\(\\frac{1}{R ^{2}}\\). Choosing the right model is the first step in any application." +
          "\n\nA buoy that fits inside one resolution cell can be modeled as a point. Rain occupies a larger volume as the beam widens with distance. Use the appropriate spreading model. A surface return from the ocean has its own illuminated-area geometry and does not automatically obey the volume law.",
      },
      {
        title: "Choosing a frequency",
        text:
          "Lower frequencies (HF to L-band) travel farther through rain, vegetation and soil but need large antennas for fine angular resolution. Higher frequencies (X-band to 80 GHz) give compact antennas and wide bandwidths for fine range resolution, but suffer more atmospheric and rain attenuation. Every civil system sits somewhere on this trade." +
          "\n\nCarrier frequency determines wavelength and therefore influences beamwidth for a fixed aperture. Available waveform bandwidth governs range resolution. Look at both along with absorption and the actual civil allocation. A higher carrier alone does not guarantee finer range resolution.",
      },
      {
        title: "Radar, lidar and sonar",
        text:
          "Lidar uses optical wavelengths. It gives very fine resolution but is blocked by cloud and fog. Sonar uses sound in water, where radio waves are absorbed within metres. Radar's niche is all-weather, day-and-night sensing at ranges from centimetres to thousands of kilometres." +
          "\n\nCompare the available signal paths for the measurement. Cameras and lidar can provide detailed views under clear conditions. Radar can see through some optical obscurants but still suffers from blockage and attenuation. Sonar fits underwater surveys where electromagnetic waves attenuate rapidly.",
      },
      {
        title: "Measurement discipline",
        text:
          "Civil radars feed forecasts, safety decisions and scientific records. Their value depends on calibration, documented assumptions and honest uncertainty, the same habits the course's notebook and gate policy teach." +
          "\n\nList which quantities were directly observed and which were inferred. Echo strength and an estimated rain rate differ in how much interpretation they require. Keep both provenance and independent validation when the inferred product is used to make decisions.",
      },
    ],
    questions: [
      {
        prompt: "Why does echo power from steady rain fall roughly as \\(\\frac{1}{R ^{2}}\\) while echo power from a single aircraft falls as \\(\\frac{1}{R ^{4}}\\)?",
        answer:
          "The beam's cross-sectional area grows as \\(R ^{2}\\), so a volume target that fills the beam puts proportionally more scatterers in each resolution cell. That growth cancels two of the four powers of R.",
      },
      {
        prompt: "Name one reason an Earth-observation satellite might choose L-band instead of X-band.",
        answer:
          "L-band (about 24 cm) penetrates vegetation canopies and dry soil better, and it keeps interferometric coherence over longer times. X-band gives finer resolution with a smaller antenna but sees mostly the canopy top.",
      },
      {
        prompt: "What physical limitation makes radar, not lidar, the standard tool for monitoring precipitation over large areas?",
        answer:
          "Optical wavelengths are strongly scattered and absorbed by cloud and rain, so lidar cannot see into or through storms. Microwave radar penetrates many kilometres of precipitation while still getting a measurable echo from it.",
      },
    ],
    lab: "civil-radar-landscape",
    sources: [
      { label: "radartutorial.eu: Classification of radar systems by use", url: "https://www.radartutorial.eu/02.basics/en/rp30.en.html" },
      { label: "radartutorial.eu: Radar vs sonar vs lidar", url: "https://www.radartutorial.eu/18.explanations/en/ex07.en.html" },
      { label: "MIT Lincoln Laboratory: Introduction to Radar Systems", url: "https://www.ll.mit.edu/outreach/web-based-course-radar-introduction-radar-systems" },
    ],
  },

  {
    id: "weather-radar",
    prerequisites: ["what-is-inside-a-weather-echo", "waves-polarization-farfield"],
    title: "Weather radar: reflectivity, velocity and dual polarization",
    summary:
      "Read what weather echoes tell you about rainfall, the motion of drops and the kinds of particles in the air. Check the part of the sky from which the reading came.",
    concepts: [
      {
        title: "Reflectivity factor Z and dBZ",
        text:
          "Raindrops are small compared with S- or C-band wavelengths, so they scatter in the Rayleigh regime. Each drop's backscatter scales as \\(D ^{6}\\). The reflectivity factor \\(Z = \\sum_i D_i^6\\) per unit volume \\((\\,\\mathrm{mm^6/m^3})\\) summarises the drop population and is reported as \\(\\,\\mathrm{dBZ} = 10 \\cdot \\log _{10} (Z)\\). Drizzle may read 15–20 dBZ, moderate rain around 40 dBZ, and hail cores above 55 dBZ. Rain rate comes from an empirical Z–R relation such as \\(Z = 200 \\cdot R ^{1.6}\\), so it inherits the uncertainty of the assumed drop-size distribution." +
          "\n\nA few large particles can create the same reflectivity as a larger population of smaller drops with a different water flux. Convert dBZ to linear reflectivity before applying a physical relation or taking a linear-power mean. The resulting rain rate still depends on the model.",
      },
      {
        title: "Radial velocity and the Nyquist limit",
        text:
          "Pulse-pair processing compares the phase of successive echoes from the same range gate. This gives the mean radial velocity of the scatterers toward or away from the radar. The unambiguous velocity is \\(v_{\\mathrm{max}} = \\frac{\\lambda \\cdot \\mathrm{PRF}}{4}\\) and the unambiguous range is \\(\\frac{c}{2 \\cdot \\mathrm{PRF}}\\), so raising the PRF to widen one shrinks the other (the 'Doppler dilemma'). Velocities beyond \\(\\pm v_{\\mathrm{max}}\\) fold over and must be 'dealiased'." +
          "\n\nA beam samples one velocity projection, and rain or hail can fall relative to the air. An apparent abrupt sign change near the Nyquist limit may be a wrapped value. Compare nearby gates and scans before treating it as a physical reversal.",
      },
      {
        title: "Dual polarization",
        text:
          "Transmitting and receiving both horizontal and vertical polarization adds shape information. Large raindrops flatten as they fall, so \\(Z_{H} > Z_{V}\\) and the differential reflectivity \\(Z_{\\mathrm{DR}} = 10 \\cdot \\log _{10} (\\frac{Z_{H}}{Z_{V}})\\) is positive. Tumbling hail looks round on average (\\(Z_{\\mathrm{DR}}\\) near 0). The correlation coefficient \\(\\rho_{\\mathrm{HV}}\\) is near 1 for uniform rain and drops for mixtures and non-weather echoes such as birds, insects or airborne debris." +
          "\n\nDifferential reflectivity compares returned horizontal and vertical power. Correlation describes the similarity of the signals. Differential phase measures their phase difference along the signal path. Use these observations together because mixtures, low signal strength and clutter can distort individual estimates.",
      },
      {
        title: "Beam height and scan strategy",
        text:
          "Radar beams curve less than the Earth. With the standard \\(\\frac{4}{3}\\)-Earth model, beam height is \\(h \\approx R \\cdot \\sin \\theta + \\frac{R ^{2}}{2 \\cdot k _{e} \\cdot a}\\), with \\(k _{e} = \\frac{4}{3}\\) and \\(a = 6371\\,\\mathrm{km}\\). At 0.5° elevation and 200 km range the beam centre is about 4 km up, so a distant radar can overshoot shallow snow or drizzle. Operational radars repeat a volume coverage pattern of several elevation tilts every few minutes." +
          "\n\nA low beam crosses a higher altitude far from the site, while higher tilts sample still higher volumes. Each tilt also has a different timestamp. Match the product's height and age to the question, such as near-surface rainfall versus the depth of a storm.",
      },
      {
        title: "Weather-specific clutter",
        text:
          "Ground clutter, anomalous propagation under temperature inversions, partial beam blockage by terrain, the melting-layer 'bright band', and wind-farm echoes all contaminate products. Quality control combines clutter filtering, polarimetric screening and comparison with rain gauges." +
          "\n\nA zero-speed filter can remove real precipitation moving mostly across the viewing direction. Inspect archived reflectivity, velocity and quality data together so a change in processing can be distinguished from a change in the weather.",
      },
    ],
    questions: [
      {
        prompt: 'A weather radar measures reflectivity factor \\(Z=1{,}000\\,\\mathrm{mm^6/m^3}\\). What is its logarithmic reflectivity?',
        answer: '\\(10\\log_{10}(1{,}000)=30\\,\\mathrm{dBZ}\\).',
      },
      {
        prompt: 'Using the illustrative \\(Z=200R^{1.6}\\) relation, what rain rate does \\(Z=1{,}000\\,\\mathrm{mm^6/m^3}\\) imply?',
        answer: '\\(R=(1{,}000/200)^{1/1.6}\\approx2.7\\,\\mathrm{mm/h}\\). The rate estimate depends on how reflective the drop-size distribution is.',
      },
      {
        prompt: 'An S-band radar uses a 10.7 cm wavelength and transmits at 1,000 Hz PRF. What is its Nyquist velocity magnitude?',
        answer: '\\(v_{\\mathrm{max}}=\\lambda\\,\\mathrm{PRF}/4=(0.107)(1{,}000)/4\\approx26.8\\,\\mathrm{m/s}\\). A radial wind of 35 m/s lies outside this interval.',
      },
      {
        prompt: 'An S-band radar uses a 10.7 cm wavelength and transmits at 1,000 Hz PRF. What is the maximum unambiguous range?',
        answer: '\\(R_u=c/(2\\,\\mathrm{PRF})=(3.00\\times10^8)/(2\\times1{,}000)=150\\,\\mathrm{km}\\).',
      },
      {
        prompt: "Inside a tornado's circulation the reflectivity is high but ρ_HV falls to about 0.7. What is the most likely explanation?",
        answer:
          "Low correlation means the scatterers are a diverse mixture of irregular shapes rather than raindrops. This is consistent with lofted debris, the basis of the 'tornado debris signature'.",
      },
      {
        prompt: "Why might a radar 180 km from a town under-report light snow falling there?",
        answer:
          "At low elevation the beam is already several kilometres up at that range, above shallow snow-producing clouds. The beam also broadens, so the shallow echo only partly fills it.",
      },
    ],
    lab: "weather",
    sources: [
      { label: "NOAA JetStream: Doppler radar", url: "https://www.noaa.gov/jetstream/doppler-intro" },
      { label: "NOAA JetStream: How radar works", url: "https://www.noaa.gov/jetstream/doppler/how-radar-works" },
      { label: "NWS Training Center: Radar basics", url: "https://training.weather.gov/nwstc/NEXRAD/RADAR/Section1-2.html" },
      { label: "NOAA JetStream: Radar velocity", url: "https://www.noaa.gov/jetstream/velocity" },
      { label: "NWS Office of Observations: NEXRAD Radar Operations Center", url: "https://www.weather.gov/organization/obs" },
      { label: "radartutorial.eu: Weather radar principle", url: "https://www.radartutorial.eu/15.weather/en/wr04.en.html" },
      { label: "radartutorial.eu: Dual polarization radar", url: "https://www.radartutorial.eu/15.weather/en/wr51.en.html" },
    ],
  },

  {
    id: "wind-profilers-scatterometers",
    prerequisites: ["weather-radar", "doppler-prf-tradeoff"],
    title: "Clear-air and ocean-wind remote sensing",
    summary:
      "Wind profilers hear echoes from turbulence in clear air, and scatterometers read wind from the roughness of the sea. Both rely on Bragg scattering, the resonance between the radar wavelength and a periodic structure in the medium.",
    concepts: [
      {
        title: "Bragg scattering",
        text:
          "When a medium contains structure with spacing equal to half the radar wavelength along the line of sight, the echoes from successive crests add in phase. A 915 MHz profiler \\((\\lambda \\approx 33\\,\\mathrm{cm})\\) is therefore most sensitive to turbulent refractive-index eddies about 16 cm across. These come from small fluctuations in humidity and temperature, so no rain is needed." +
          "\n\nSmall variations in atmospheric refractive index can reflect radio waves even when there are few raindrops. Structures near half the radar wavelength can contribute coherently. Echo strength therefore depends on turbulence and need not correlate with precipitation intensity.",
      },
      {
        title: "Building a wind profile",
        text:
          "A profiler points one beam vertically and two or more beams tilted about 15° off zenith in different directions. Each beam measures a radial velocity \\(v_{r} = u \\cdot \\sin \\theta + w \\cdot \\cos \\theta\\) for its azimuth, where u is the horizontal wind component along that azimuth and w is vertical motion. Combining beams and range gates gives horizontal wind versus height every few minutes." +
          "\n\nTilted looks in several directions measure independent velocity projections. Combining them assumes they represent approximately the same wind field. Check matching altitude, time, and distance between the illuminated volumes, particularly near a strong front.",
      },
      {
        title: "RASS: temperature from sound",
        text:
          "A Radio Acoustic Sounding System adds a loudspeaker. The radar tracks the speed of the sound pulse it sees through Bragg matching, and because sound speed depends on temperature, this gives a virtual-temperature profile." +
          "\n\nAn acoustic wave makes a moving refractive disturbance. The radar measures its speed relative to the ground, which can include air motion along the observation direction. Correct for the relevant wind component to infer the acoustic speed used in the virtual-temperature estimate.",
      },
      {
        title: "Scatterometers",
        text:
          "A spaceborne scatterometer measures the normalised radar cross section \\(\\sigma ^{0}\\) of the ocean. Wind raises centimetre-scale ripples, at the Bragg scale for C- or Ku-band, so \\(\\sigma ^{0}\\) grows with wind speed and depends on wind direction relative to the look. Viewing each patch from several azimuths and inverting an empirical 'geophysical model function' gives vector winds over the global ocean." +
          "\n\nA scatterometer infers wind indirectly through short surface waves. The backscatter changes with look angle and wind direction as well as wind speed. Multiple looks help resolve direction, but heavy rain, coastal contamination and ambiguous solutions can still limit the estimate.",
      },
    ],
    questions: [
      {
        prompt: "What eddy size does a 449 MHz profiler respond to most strongly?",
        answer: "\\(\\lambda = \\frac{c}{f} \\approx 0.668\\,\\mathrm{m}\\), and Bragg scale \\(= \\frac{\\lambda}{2} \\approx 0.33\\,\\mathrm{m}\\).",
      },
      {
        prompt:
          "An oblique beam tilted 15° from vertical measures \\(v_{r} = 2.0\\,\\mathrm{m/s}\\) (away). The vertical beam measures \\(w = 0.2\\,\\mathrm{m/s}\\). Estimate the horizontal wind component along that beam's azimuth.",
        answer: "\\(u = \\frac{v_r - w \\cos 15^\\circ}{\\sin 15^\\circ} = \\frac{2.0 - 0.193}{0.259} \\approx 7.0\\,\\mathrm{m/s}\\).",
      },
      {
        prompt: "Why must a scatterometer look at the same ocean patch from more than one azimuth?",
        answer:
          "\\(\\sigma ^{0}\\) depends on both wind speed and the angle between the wind and the look direction. A single look cannot separate them, and several looks are needed to resolve direction ambiguities.",
      },
    ],
    lab: "wind-profilers-scatterometers",
    sources: [
      { label: "NOAA PSL: Wind profiling instruments", url: "https://psl.noaa.gov/data/obs/instruments/WindProfilerDescription.html" },
      { label: "radartutorial.eu: Wind profiler", url: "https://www.radartutorial.eu/15.weather/en/wr09.en.html" },
      { label: "radartutorial.eu: RASS sounder", url: "https://www.radartutorial.eu/15.weather/en/wr11.en.html" },
      { label: "radartutorial.eu: Scatterometer", url: "https://www.radartutorial.eu/15.weather/en/wr14.en.html" },
      { label: "radartutorial.eu: Bragg reflection", url: "https://www.radartutorial.eu/07.waves/en/wa52.en.html" },
    ],
  },

  {
    id: "sar-earth-observation",
    title: "Synthetic aperture radar for Earth observation",
    summary:
      "See how a satellite builds radar images of floods, ice, vegetation and changing ground through cloud or darkness. Learn how to read the detail, geometry and grain in those images.",
    concepts: [
      {
        title: "Two resolutions from two mechanisms",
        text:
          "Range resolution comes from bandwidth: slant-range resolution is \\(\\Delta R_s = \\frac{c}{2B}\\), where \\(c\\) is the speed of light and \\(B\\) is bandwidth. Ground-range resolution is \\(\\Delta R_g = \\frac{\\Delta R_s}{\\sin\\theta_i}\\), where \\(\\theta_i\\) is the incidence angle. Along-track (azimuth) resolution comes from coherently combining echoes while the satellite moves. For a strip-map SAR it is about \\(L/2\\) for an antenna of length \\(L\\), independent of range, because farther targets stay in the beam longer." +
          "\n\nBandwidth separates objects in slant range, while coherent measurements along the orbit provide along-track resolution. Product sampling may be finer than either resolution value. Check the projected ground spacing and incidence angle before making a feature-size claim.",
      },
      {
        title: "Side-looking geometry",
        text:
          "SAR images are arranged by range, not by height, which produces characteristic distortions. Foreshortening compresses slopes facing the radar. Layover places a mountain top before its base when the slope is steeper than the incidence angle. Shadow leaves back-slopes with no data. Correcting this terrain distortion needs a digital elevation model." +
          "\n\nA steep facing slope can project into fewer range cells, and its summit can appear closer than its base. Its far side can be unilluminated. Use terrain and acquisition geometry to interpret apparent features before comparing scenes from different viewing directions.",
      },
      {
        title: "Speckle and multilooking",
        text:
          "Many small returns add within one pixel. In one pixel their phases may line up and produce a bright value. In a nearby pixel they may cancel and give a darker value even if the terrain is similar. This grain is called speckle. Averaging N independent looks reduces speckle variance roughly by N but coarsens resolution. Never interpret single bright pixels as objects without considering speckle." +
          "\n\nCoherent addition makes unresolved scatterers produce a grainy pattern. Averaging independent-looking samples reduces that variability but can sacrifice detail. Compare products with similar filtering and pixel support before interpreting a smoother scene as a physical change.",
      },
      {
        title: "Wavelength and polarization tell different stories",
        text:
          "X-band (~3 cm) senses surfaces and canopy tops. C-band (~5.6 cm, e.g. Sentinel-1) is a workhorse for sea ice, floods and agriculture. L-band (~24 cm, e.g. NISAR) penetrates vegetation and supports forest biomass studies. Smooth water reflects away from the radar and appears dark, which makes flood mapping possible. Cross-polarized returns highlight volume scattering in vegetation." +
          "\n\nPolarization changes how the signal interacts with oriented structures, and wavelength changes the structures to which it responds. Brightness also depends on incidence angle and calibration. Use several channels or independent information when identifying a surface type.",
      },
      {
        title: "Interferometry (InSAR)",
        text:
          "Comparing the phase of two images from nearly the same orbit at different times shows line-of-sight ground motion. One full \\(2\\pi\\) fringe corresponds to \\(\\lambda/2\\) of motion: 2.8 cm at C-band. Atmospheric delay, orbit error and loss of coherence (vegetation growth, snow) are the main error sources. Calibrated corner reflectors on the ground anchor both radiometry and geolocation." +
          "\n\nAfter aligning complex images, phase can contain motion, topography, atmospheric delay and noise. Low coherence indicates that a stable phase comparison may be impossible. An interferometric estimate represents displacement along the radar line of sight unless other observations resolve the full motion.",
      },
    ],
    questions: [
      {
        prompt: 'A synthetic aperture radar has 100 MHz bandwidth and views flat ground at 35° incidence. What is its nominal slant-range resolution?',
        answer: '\\(\\Delta R_s\\approx c/(2B)=(3.00\\times10^8)/(2\\times10^8)=1.5\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'A synthetic aperture radar has 100 MHz bandwidth and views flat ground at 35° incidence. What is its nominal ground-range resolution?',
        answer: 'Project the 1.5 m slant-range resolution to flat ground, giving \\(1.5/\\sin35^\\circ\\approx2.6\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'What is the nominal best azimuth resolution for a strip-map SAR with a 10 m antenna?',
        answer: 'In the ideal strip-map model it is about half the physical antenna length, \\(L/2=5\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'How does orbit height affect ideal strip-map SAR azimuth resolution to first order?',
        answer: 'A higher orbit increases range but also increases the illuminated along-track distance over which the antenna synthesizes an aperture. In the ideal model these effects cancel, leaving the first-order resolution \\(L/2\\).',
      },
      {
        prompt: "A C-band interferogram \\((\\lambda = 5.6\\,\\mathrm{cm})\\) shows three fringes across a subsiding area. How much line-of-sight motion is that?",
        answer: "\\(\\frac{3 \\times \\lambda}{2} = 3 \\times 2.8\\,\\mathrm{cm} \\approx 8.4\\,\\mathrm{cm}\\) along the radar line of sight (not necessarily vertical).",
      },
      {
        prompt: "Why do flooded fields usually look dark in SAR, while flooded forests can look very bright?",
        answer:
          "Open water reflects specularly away from a side-looking radar, so little energy returns. Under trees, the water surface and trunks form a dihedral 'double-bounce' corner that returns strongly.",
      },
    ],
    lab: "sar-earth-observation",
    sources: [
      { label: "NASA Earthdata: Synthetic Aperture Radar", url: "https://www.earthdata.nasa.gov/learn/earth-observation-data-basics/sar" },
      { label: "NASA SAR Handbook, Chapter 2", url: "https://earthdata.nasa.gov/s3fs-public/2025-04/SARHB_CH2_Content.pdf" },
      { label: "NASA NISAR mission", url: "https://science.nasa.gov/mission/nisar/" },
      { label: "Copernicus SentiWiki: Sentinel-1 mission", url: "https://sentiwiki.copernicus.eu/web/s1-mission" },
      { label: "Sandia: What is SAR?", url: "https://www.sandia.gov/radar/pathfinder-radar-isr-and-synthetic-aperture-radar-sar-systems/what-is-sar/" },
      { label: "radartutorial.eu: SAR", url: "https://www.radartutorial.eu/20.airborne/en/ab07.en.html" },
      { label: "radartutorial.eu: SAR interferometry", url: "https://www.radartutorial.eu/02.basics/en/rp16.en.html" },
    ],
  },

  {
    id: "radar-altimetry",
    prerequisites: ["how-an-echo-measures-distance", "architecture-viewing-geometry"],
    title: "Radar altimetry: measuring sea level and ice from orbit",
    summary:
      "Follow a downward-looking radar’s echo from time to height. See why a precise sea-level estimate also needs the satellite’s position, atmospheric corrections and information about waves.",
    concepts: [
      {
        title: "Height from time",
        text:
          "The altimeter measures two-way travel time t to the surface directly below, giving range \\(R = \\frac{c \\cdot t}{2}\\). Sea-surface height is \\(h = H - R - \\Delta R_{\\mathrm{corr}}\\), where \\(H\\) is the satellite altitude from precise orbit determination and \\(\\Delta R_{\\mathrm{corr}}\\) represents net range corrections. A 1 cm range error corresponds to about 67 ps of two-way time, so the timing must be extremely stable." +
          "\n\nSubtract calibrated slant distance from antenna altitude relative to the chosen datum to derive surface height in near-nadir geometry. Orbit or platform altitude uncertainty enters directly. A precisely timed echo can still give a biased height if the orbital reference is wrong.",
      },
      {
        title: "Correct for changes along the path and at the surface",
        text:
          "The ionosphere slows the signal in a frequency-dependent way, so missions carry two frequencies (e.g. Ku and C) to estimate it. Dry and wet tropospheric delays are removed using weather models and an onboard microwave radiometer. Sea-state bias, tides and the inverse-barometer effect are also modelled." +
          "\n\nThe corrections move the observed range or height to a common basis for comparison. Record their signs, units and time. Real tides and wave conditions can otherwise be mistaken for a long-term height trend when repetitions are compared.",
      },
      {
        title: "Reading the returned waveform",
        text:
          "Over the ocean the echo's leading edge rises as the pulse footprint spreads across the surface. The edge's midpoint gives range, its slope gives significant wave height (rougher sea, slower rise), and its amplitude \\((\\sigma ^{0})\\) relates to wind speed. Newer delay-Doppler (SAR-mode) altimeters process along-track Doppler for a sharper footprint near coasts and sea ice." +
          "\n\nAn altimeter sees a footprint, not one perfectly sharp reflecting point. The leading edge of a rough-surface return can spread over time. The fitted model usually depends on the surface type, and a land–sea transition can make an ocean retracker unreliable.",
      },
      {
        title: "Aircraft radar altimeters",
        text:
          "Civil aircraft use short-range FMCW radar altimeters (4.2–4.4 GHz) to measure height above terrain during approach and landing. Protecting that band from adjacent-band interference is an ongoing spectrum-management topic." +
          "\n\nAircraft radar height is measured relative to the reflecting surface in its footprint. Barometric altitude uses pressure and a different reference. Terrain, aircraft attitude, and reflectivity determine how closely either measurement matches the operational quantity being discussed.",
      },
    ],
    questions: [
      {
        prompt: "Jason-3 orbits at about 1336 km. What is the two-way travel time to the sea surface?",
        answer: "\\(t = \\frac{2 \\times 1.336 \\times 10^6}{3 \\times 10^8} \\approx 8.91\\,\\mathrm{ms}\\).",
      },
      {
        prompt: "Why does an ocean altimeter transmit at two frequencies?",
        answer:
          "Ionospheric delay scales roughly as \\(\\frac{1}{f ^{2}}\\). Measuring range at two frequencies lets the dispersive ionospheric term be estimated and removed.",
      },
      {
        prompt: "Two waveforms have the same leading-edge midpoint, but one rises more slowly. What differs between the two sea surfaces?",
        answer: "The slower rise indicates larger significant wave height (a rougher sea). Range is unchanged.",
      },
    ],
    lab: "radar-altimetry",
    sources: [
      { label: "NASA Sea Level Change: Jason-3", url: "https://sealevel.nasa.gov/missions/jason-3" },
      { label: "radartutorial.eu: Satellite altimetry", url: "https://www.radartutorial.eu/20.airborne/en/ab12.en.html" },
      { label: "radartutorial.eu: Radar altimeter", url: "https://www.radartutorial.eu/02.basics/en/rp42.en.html" },
    ],
  },

  {
    id: "ground-penetrating-radar",
    prerequisites: ["what-a-buried-boundary-returns"],
    title: "Ground-penetrating radar",
    summary:
      "Follow a ground-penetrating radar pulse through soil, concrete or ice. An echo can reveal where electrical properties change, such as at a buried pipe or the bottom of a glacier.",
    concepts: [
      {
        title: "Speed in a material",
        text:
          "In a low-loss material the wave speed is \\(v = \\frac{c}{\\sqrt{\\epsilon _{r}}}\\), where \\(c\\) is the speed of light in a vacuum and \\(\\epsilon_r\\) is relative permittivity. Dry sand \\((\\epsilon _{r} \\approx 4)\\) gives about 0.15 m/ns, concrete (\\(\\epsilon _{r} \\approx 6\\)–9) about 0.10–0.12 m/ns, and water \\((\\epsilon _{r} \\approx 81)\\) only 0.033 m/ns. Depth \\(= \\frac{v \\cdot t}{2}\\), so the material's permittivity sets the whole depth scale and must be calibrated." +
          "\n\nWater content can raise permittivity and increase losses. The same delay can then map to a shallower depth than it would in dry ground. Calibrate speed from a known thickness or a suitable feature before using the displayed depth scale.",
      },
      {
        title: "What reflects",
        text:
          "Reflections occur where permittivity changes: pipes, voids, rebar, soil layers, the water table, bedrock or the bottom of a glacier. The normal-incidence reflection coefficient is \\(r = \\frac{\\sqrt{\\epsilon _{1}} - \\sqrt{\\epsilon _{2}}}{\\sqrt{\\epsilon _{1}} + \\sqrt{\\epsilon _{2}}}\\). Metal reflects almost totally." +
          "\n\nAn echo forms at a contrast in electromagnetic properties. A saturated layer can produce a distinct return even without a void. A metal reinforcement grid can both reflect strongly and hide material below it. Corroborate interpretations with drawings or independent evidence.",
      },
      {
        title: "Depth vs resolution",
        text:
          "Electrical conductivity attenuates the signal, especially in wet clay and saline soils. Low frequencies (25–200 MHz) reach metres to tens of metres with coarse resolution. High frequencies (1–2.6 GHz) resolve centimetre detail in concrete but reach only tens of centimetres." +
          "\n\nChoose antenna frequency and survey spacing against the smallest feature of interest and the required reach. A wider usable bandwidth may sharpen the image, but a material with strong loss can prevent the needed echoes from reaching the receiver.",
      },
      {
        title: "Hyperbolas in B-scans",
        text:
          "Imagine walking a survey line above a buried pipe. The path from the antenna to the pipe is shortest directly over it and gets longer to either side. The repeated echoes trace a curved arc, a hyperbola, on the distance-versus-time display called a radargram (B-scan). Fitting the hyperbola's shape estimates the local velocity, and migration processing collapses it back to a point." +
          "\n\nThe closest pass above a point gives the smallest round-trip time. Adjacent positions follow longer paths and draw a hyperbola. This shape encodes survey geometry and effective wave speed as well as feature depth. Its width alone does not give the pipe diameter.",
      },
      {
        title: "Practice and regulation",
        text:
          "GPR devices are ultra-wideband transmitters operated under national spectrum rules. Interpretations should be checked against records or test excavations. Before digging, use the official utility-locate service." +
          "\n\nRecord antenna spacing, alignment, path position, and the time-zero reference. Align any verification observations to the same coordinates. Clearly label wet, disturbed or metal-obscured zones where the survey cannot reliably separate competing interpretations.",
      },
    ],
    questions: [
      {
        prompt: "A reflection from rebar in concrete \\((\\epsilon _{r} = 9)\\) arrives at \\(t = 20\\,\\mathrm{ns}\\) two-way. How deep is it?",
        answer: "\\(v = \\frac{0.3}{\\sqrt{9}} = 0.10\\,\\mathrm{m/ns}\\), and depth \\(= \\frac{0.10 \\times 20}{2} = 1.0\\,\\mathrm{m}\\). (That is deep for rebar, so check the time zero and calibration.)",
      },
      {
        prompt: "What is the reflection coefficient for a wave passing from air \\((\\epsilon _{r} = 1)\\) into dry sand \\((\\epsilon _{r} = 4)\\)?",
        answer: "\\(r = \\frac{1 - 2}{1 + 2} = \\frac{- 1}{3}\\). About 11% of the power reflects, with a phase inversion.",
      },
      {
        prompt: "A survey in wet clay shows almost no reflections below 0.5 m. What would you try?",
        answer:
          "The losses come from high conductivity. Switch to a lower-frequency antenna, accept coarser resolution, and consider other geophysical methods if that is still insufficient.",
      },
    ],
    lab: "gpr",
    sources: [
      { label: "US EPA: Ground penetrating radar", url: "https://www.epa.gov/environmental-geophysics/ground-penetrating-radar-gpr" },
      { label: "radartutorial.eu: Ground penetrating radar", url: "https://www.radartutorial.eu/02.basics/en/rp41.en.html" },
      { label: "radartutorial.eu: UWB radar", url: "https://www.radartutorial.eu/02.basics/en/rp13.en.html" },
    ],
  },

  {
    id: "air-traffic-surveillance",
    title: "Civil air traffic surveillance: PSR, SSR, Mode S and ADS-B",
    summary:
      "Compare the echo from an aircraft with the messages it sends about itself. See how air traffic controllers use these different sources to build a single view.",
    concepts: [
      {
        title: "Primary surveillance radar (PSR)",
        text:
          "Primary surveillance radar detects an echo scattered by the aircraft itself. It can work even if the aircraft sends no message. In the point-reflector free-space model, received power falls as \\(\\frac{1}{R ^{4}}\\). Terminal radars (ASR) rotate every 4–5 s and cover about 60–100 NM. En-route radars rotate every 10–12 s and reach 200+ NM. MTI and Doppler processing reject ground clutter, and a separate weather channel can show precipitation." +
          "\n\nA primary plot can be available without cooperation from the aircraft. It still has uncertain range and bearing, and may carry no identity. Keep evidence about existence, position, and identification distinct when diagnosing disagreements across systems.",
      },
      {
        title: "Secondary surveillance radar (SSR)",
        text:
          "SSR interrogates on 1030 MHz and aircraft transponders reply on 1090 MHz. Mode A replies carry a 4-digit identity code and Mode C replies carry pressure altitude. Each link is one-way, so power falls only as \\(\\frac{1}{R ^{2}}\\) and modest transmitters reach long ranges. Range is c·(t − transponder delay)/2, using the standard 3 µs reply delay." +
          "\n\nSecondary radar triggers a deliberate transponder reply. Account for the turnaround delay when interpreting the timing. Repeated replies from a device can add useful tracking evidence, but a failed or misconfigured transponder behaves differently from a weak reflected echo.",
      },
      {
        title: "Mode S and its fixes",
        text:
          "When replies from nearby aircraft overlap (garbling), or when unwanted replies triggered by other interrogators arrive (FRUIT), legacy SSR degrades. Mode S gives each aircraft a unique 24-bit address and interrogates selectively, which reduces overlap and adds a data link." +
          "\n\nAn address helps associate reports with an aircraft. It does not independently verify position or altitude. Check the source and integrity of each field separately, particularly when a cooperative message conflicts with a primary observation.",
      },
      {
        title: "ADS-B and multilateration",
        text:
          "With ADS-B Out, aircraft broadcast their own GNSS-derived position, velocity and identity, mostly on 1090 MHz Extended Squitter. Ground or satellite receivers need no interrogator. Because ADS-B depends on the aircraft's navigation, ATC still validates it against independent sources. Multilateration locates the same transmissions from time differences of arrival at several receivers." +
          "\n\nADS-B reports a position estimated onboard. Multilateration estimates position from arrival-time differences across ground stations. Their uncertainties have different sources. Before using their agreement as confirmation, account for shared components and ensure the estimates describe the same time.",
      },
      {
        title: "Fusion and data exchange",
        text:
          "Surveillance data from many sensors is exchanged in standard formats (e.g. EUROCONTROL ASTERIX) and fused by multi-sensor trackers, which apply the gating and filtering ideas from Phase 07. Controllers see one track per aircraft with known update rate and accuracy." +
          "\n\nAlign all reports to common coordinates and time before combining them. Record which sources contributed, whether any share errors, and how the tracker behaves on loss of a source. An apparently smooth track can coast while its actual uncertainty grows.",
      },
    ],
    questions: [
      {
        prompt: "An SSR reply arrives 403 µs after interrogation. Taking a 3 µs transponder delay, what is the aircraft's range?",
        answer: "\\(R = \\frac{3 \\times 10 ^{8} \\times 400 \\times 10 ^{-6}}{2} = 60\\,\\mathrm{km}\\).",
      },
      {
        prompt: 'By what factor does echo power fall when an aircraft doubles its range from a primary surveillance radar, with other conditions held fixed?',
        answer: 'The primary echo travels a two-way path, giving the \\(1/R^4\\) relationship. Doubling range gives \\(1/16\\) of the original power, about −12 dB.',
      },
      {
        prompt: 'By what factor does power in one secondary surveillance radar link fall when the aircraft doubles its range, with other conditions held fixed?',
        answer: 'Each link is one-way, giving the \\(1/R^2\\) relationship. Doubling range gives \\(1/4\\) of the original power, about −6 dB.',
      },
      {
        prompt: "Why keep primary radar when most aircraft broadcast ADS-B?",
        answer:
          "PSR is independent and non-cooperative. It sees aircraft whose transponder has failed or is absent, and it gives an independent check of reported positions.",
      },
    ],
    lab: "air-traffic-surveillance",
    sources: [
      { label: "radartutorial.eu: PSR vs SSR", url: "https://www.radartutorial.eu/02.basics/en/rp05.en.html" },
      { label: "radartutorial.eu: ATC radars", url: "https://www.radartutorial.eu/02.basics/en/rp31.en.html" },
      { label: "radartutorial.eu: Secondary radar site map", url: "https://www.radartutorial.eu/13.ssr/en/sr03.en.html" },
      { label: "radartutorial.eu: ADS-B extended squitter", url: "https://www.radartutorial.eu/13.ssr/en/sr25.en.html" },
      { label: "radartutorial.eu: Multilateration", url: "https://www.radartutorial.eu/02.basics/en/rp52.en.html" },
      { label: "FAA: ADS-B (check in a browser; blocks automated fetch)", url: "https://www.faa.gov/air_traffic/technology/adsb" },
    ],
  },

  {
    id: "marine-navigation-radar",
    prerequisites: ["what-a-traffic-display-knows", "radar-display-formats"],
    title: "Marine navigation radar and collision avoidance",
    summary:
      "Ship radars show coastlines, buoys and other vessels in fog and darkness. Using them well means understanding the radar horizon, sea and rain clutter, and relative-motion plotting.",
    concepts: [
      {
        title: "Two bands, two strengths",
        text:
          "X-band (~9.4 GHz) gives sharp bearing resolution from a compact antenna. S-band (~3 GHz) sees better through heavy rain and sea clutter. Larger ships often carry both. Horizontal beamwidth is roughly \\(\\theta \\approx \\frac{70 \\cdot \\lambda}{L}\\) degrees, so a 2.4 m X-band antenna gives about 0.9°." +
          "\n\nX band often gives a narrower beam for the same antenna size. S band typically experiences less rain attenuation, other conditions being similar. Compare installed apertures, blind sectors, and environmental loss before assuming one band is better for a given observation.",
      },
      {
        title: "Radar horizon",
        text:
          "Standard atmospheric refraction bends radio waves slightly downward. With the \\(\\frac{4}{3}\\)-Earth model, the radar horizon is \\(d \\approx 4.12 \\cdot (\\sqrt{h_{\\mathrm{antenna}}} + \\sqrt{h_{\\mathrm{target}}}) \\,\\mathrm{km}\\) with heights in metres. Low targets such as small boats or ice growlers can be invisible beyond a few miles. Ducting can extend the range unpredictably." +
          "\n\nRaising an antenna can extend visibility along the surface, and a tall vessel's upper structure may be visible before its hull. Refraction, waves, and obstruction by the observing ship can reduce the usable sector relative to an ideal geometric horizon.",
      },
      {
        title: "Clutter controls",
        text:
          "Sea clutter is strongest close in, so a sensitivity-time control reduces gain at short range. Rain smears echoes, and a fast-time-constant (differentiating) filter keeps only leading edges. Overusing either control can erase real small targets, so set them with care." +
          "\n\nSea and rain clutter controls reduce receiver or display response in selected conditions. A stronger setting can suppress a weak small boat as well as clutter. Evaluate it using repeatable reference echoes and distinguish clearer appearance from verified sensitivity.",
      },
      {
        title: "Displays and plotting",
        text:
          "The plan position indicator (PPI) shows range and bearing around own ship. Automatic radar plotting aids track targets and compute closest point of approach (CPA) and time to CPA from relative motion. Overlays on electronic charts (ECDIS) aid interpretation but must not replace a proper lookout." +
          "\n\nRelative motion describes a target from the moving vessel. A nearby ship on the same course and speed can appear nearly stationary on a relative display. Check the presentation mode, reference heading and timestamp before comparing with an electronic chart.",
      },
      {
        title: "Beacons",
        text:
          "Racons on buoys and lighthouses reply with a coded mark when interrogated by ship radar. Search-and-rescue transponders (SARTs) show a line of dots pointing to a survival craft. Both are cooperative civil safety aids." +
          "\n\nA beacon provides a deliberate recognizable response, while an ordinary buoy may only scatter the outgoing pulse. If a marked location disappears, check coverage, display settings and beacon status before inferring that the physical mark has moved.",
      },
    ],
    questions: [
      {
        prompt: "An antenna 15 m above the sea watches for a vessel whose highest reflecting point is 10 m. Estimate the radar horizon range.",
        answer: "\\(d \\approx 4.12 \\times (\\sqrt{15} + \\sqrt{10}) \\approx 4.12 \\times (3.87 + 3.16) \\approx 29\\,\\mathrm{km}\\) (about 15.6 NM).",
      },
      {
        prompt: "Why might an officer switch to the S-band radar in a tropical downpour?",
        answer:
          "Rain backscatter and attenuation rise steeply with frequency. At 3 GHz both are much smaller than at 9.4 GHz, so targets inside or beyond the rain remain visible.",
      },
      {
        prompt: "A target's bearing stays constant while its range decreases. What does that indicate?",
        answer:
          "A risk of collision: the target is on a collision course (CPA near zero). Take early, substantial avoiding action according to the collision regulations.",
      },
    ],
    lab: "marine-navigation-radar",
    sources: [
      { label: "radartutorial.eu: Navigation radar", url: "https://www.radartutorial.eu/02.basics/en/rp62.en.html" },
      { label: "radartutorial.eu: Radar line of sight", url: "https://www.radartutorial.eu/07.waves/en/wa16.en.html" },
      { label: "radartutorial.eu: Anomalous propagation", url: "https://www.radartutorial.eu/07.waves/en/wa17.en.html" },
      { label: "radartutorial.eu: PPI scope", url: "https://www.radartutorial.eu/12.scopes/en/sc11.en.html" },
      { label: "radartutorial.eu: ECDIS", url: "https://www.radartutorial.eu/12.scopes/en/sc51.en.html" },
    ],
  },

  {
    id: "automotive-industrial",
    prerequisites: ["fmcw-chirp-sequence"],
    title: "Automotive and industrial FMCW sensing",
    summary:
      "Follow the same swept radio signal in two settings. A car uses it to estimate distance and speed. A tank sensor uses it to measure the height of a liquid or solid surface.",
    concepts: [
      {
        title: "Chirps and beat frequency",
        text:
          "An FMCW radar sweeps its frequency linearly with slope S (Hz/s) and mixes the echo with the transmitted signal. A target at range R produces a beat frequency \\(f_{b} = \\frac{2 \\cdot R \\cdot S}{c}\\). An FFT over each chirp turns beat frequencies into a range profile, and range resolution is \\(\\frac{c}{2 B}\\) for swept bandwidth B." +
          "\n\nTwo stationary objects give different beat frequencies if their delays are far enough apart. A moving object shifts that beat as well. Treat a single sweep as evidence about the combination until another sweep or the phase history separates those effects.",
      },
      {
        title: "Velocity from chirp to chirp",
        text:
          "Across a train of chirps, a moving target's beat phase advances by \\(\\Delta \\phi = \\frac{4 \\pi \\cdot v \\cdot T_{c}}{\\lambda}\\) per chirp. A second FFT across chirps gives velocity, producing the range-Doppler map from Phase 09. At \\(77\\,\\mathrm{GHz} (\\lambda \\approx 3.9\\,\\mathrm{mm})\\) small motions produce large phase changes." +
          "\n\nCompare complex phase across chirps at the same range cell. The repeat interval determines the speed span that does not alias. A time-division transmitter schedule changes the interval between chirps assigned to each channel, which can reduce that span.",
      },
      {
        title: "Angle with MIMO",
        text:
          "Using \\(N_{\\mathrm{tx}}\\) transmitters and \\(N_{\\mathrm{rx}}\\) receivers with separable waveforms creates \\(N_{\\mathrm{tx}} \\times N_{\\mathrm{rx}}\\) virtual channels. A \\(3 \\times 4\\) chip gives 12 virtual elements, enough for useful azimuth resolution in a small package, subject to the calibration caveats in Vol. II 9.2." +
          "\n\nEach separable transmit–receive pair supplies a virtual phase sample. Some pairs have duplicate positions. Motion during sequential transmissions can add phase that looks like angle. Plot the unique positions and test with stationary and moving objects before quoting angular performance.",
      },
      {
        title: "Level-probing radar",
        text:
          "In industry, an 80 GHz FMCW sensor at the top of a tank measures the distance to liquid or bulk solids, unaffected by dust, vapour or temperature. Its narrow beam avoids echoes from internal structures, and phase tracking refines range to millimetres." +
          "\n\nA level probe measures distance down to a surface and subtracts from a known installation height. Tank fittings can produce fixed reflections and foam can change the surface signal. Compare several independent fill levels to verify the selected echo and the level mapping.",
      },
      {
        title: "Mutual interference and coexistence",
        text:
          "As more cars carry radars, one sensor can receive another's chirps. This raises the noise floor or creates ghost targets. Industry practice includes detecting and excising corrupted samples, randomising chirp timing and parameters, and standardising band use. These are civil coexistence measures, discussed in the course's resilience lessons." +
          "\n\nNearby radars can produce mismatched chirps that corrupt part of a frame. Inspect repeatability over several frames and independent sensors where available. Preserve quality flags so later processing can distinguish missing or corrupted data from an empty road.",
      },
    ],
    questions: [
      {
        prompt: "What sweep bandwidth gives 10 cm range resolution?",
        answer: "\\(B = \\frac{c}{2 \\Delta R} = \\frac{3 \\times 10 ^{8}}{0.2} = 1.5\\,\\mathrm{GHz}\\).",
      },
      {
        prompt: "A chirp has slope 30 MHz/µs. What range beat frequency does a stationary car at 50 m produce?",
        answer: "\\(f_{b} = \\frac{2 \\times 50 \\times 30 \\times 10^{12}}{3 \\times 10^8} = 10\\,\\mathrm{MHz}\\).",
      },
      {
        prompt: "At 77 GHz with chirp period 50 µs, what radial speed makes the phase advance π per chirp (the unambiguous limit)?",
        answer: "\\(v = \\frac{\\lambda}{4 \\cdot T_{c}} = \\frac{3.9 \\times 10 ^{-3}}{4 \\times 50 \\times 10 ^{-6}} \\approx 19.5\\,\\mathrm{m/s}\\). Faster targets alias unless the chirp period is shortened or ambiguity is resolved.",
      },
    ],
    lab: "fmcw",
    labPrompt: 'Treat the reflector as a tank surface. Change its distance from a roof-mounted sensor and compare the beat frequency at a fixed slope.',
    sources: [
      { label: "radartutorial.eu: FMCW radar", url: "https://www.radartutorial.eu/02.basics/en/rp08.en.html" },
      { label: "radartutorial.eu: Automotive radars", url: "https://www.radartutorial.eu/02.basics/en/rp40.en.html" },
      { label: "radartutorial.eu: Level probing radar", url: "https://www.radartutorial.eu/02.basics/en/rp43.en.html" },
      { label: "radartutorial.eu: MIMO radar", url: "https://www.radartutorial.eu/02.basics/en/rp18.en.html" },
      { label: "MIT OCW: Build a Small Radar System", url: "https://ocw.mit.edu/courses/res-ll-003-build-a-small-radar-system-capable-of-sensing-range-doppler-and-synthetic-aperture-radar-imaging-january-iap-2011/" },
    ],
  },

  {
    id: "coexistence-safety",
    prerequisites: ["rf-coexistence-assurance", "automotive-industrial"],
    title: "Spectrum sharing, wind turbines and RF exposure",
    summary:
      "Civil radars share spectrum and landscapes with other users. This lesson covers how sharing rules, wind-farm siting and exposure limits keep radar useful and safe.",
    concepts: [
      {
        title: "Sharing the spectrum",
        text:
          "Radar bands are allocated internationally and nationally. Some are shared with communications. For example, Wi-Fi devices in parts of the 5 GHz band must use dynamic frequency selection (DFS): they listen for radar pulses, such as those of C-band weather radars, and vacate the channel when they detect them. Interference typically appears as radial 'spokes' or a raised noise floor. A CFAR detector then raises its threshold and misses weak targets, which is the coexistence problem studied in Vol. II 10.3." +
          "\n\nShared spectrum does not imply interference at every time or place. Compare occupied bandwidth, received level, timing, and the affected receiver response. Use the coordination requirements applicable to both services when deciding what coexistence tests to run.",
      },
      {
        title: "Wind turbines",
        text:
          "Turbine towers are large static reflectors, and spinning blades produce strong, time-varying Doppler that clutter filters do not remove. Turbines can also shadow the area behind them. Mitigation is mostly planning: siting studies, line-of-sight analysis, clutter maps, adapted processing, and coordination between developers and radar operators." +
          "\n\nTurbines can produce strong returns, blade micro-Doppler, and some blockage. Compare representative terrain and weather with independent observations. A reduction in radar data quality has to be established under those conditions rather than inferred from distance alone.",
      },
      {
        title: "Peak vs average power",
        text:
          "Pulsed radars have high peak power but low duty cycle: \\(P_{\\mathrm{avg}} = P_{\\mathrm{peak}} \\cdot \\tau \\cdot \\mathrm{PRF}\\), where \\(\\tau\\) is pulse width and PRF is pulse repetition frequency. Rotating antennas further reduce the time-averaged exposure at any fixed point." +
          "\n\nA 100 W peak waveform at 5% duty factor gives 5 W average RF power. Components and exposure assessments may respond to peak or average over different intervals. Document which is being evaluated, with the antenna conditions and applicable averaging interval.",
      },
      {
        title: "Exposure limits",
        text:
          "In the far field, power density is \\(S = \\frac{P \\cdot G}{4 \\pi \\cdot r ^{2}}\\). National regulations based on international guidelines (e.g. ICNIRP, FCC) set limits that depend on frequency. Antenna sites are assessed and controlled zones marked, and maintenance follows lock-out procedures on transmitters. Follow the site's RF safety officer, not a hand calculation." +
          "\n\nAssess exposure at accessible positions using the applicable standard and real antenna installation. Close-in fields can vary strongly over short distances. A far-field approximation can serve as an initial model only where it applies.",
      },
    ],
    questions: [
      {
        prompt: 'A radar has 1 MW peak power, 1 µs pulses and a pulse repetition frequency of 1,000 Hz. What is its duty cycle?',
        answer: 'The active fraction is \\(1\\times10^{-6}\\,\\mathrm{s}\\times1{,}000\\,\\mathrm{Hz}=0.001\\), or 0.1%.',
      },
      {
        prompt: 'A radar has 1 MW peak power, 1 µs pulses and a pulse repetition frequency of 1,000 Hz. What is its average transmitted power?',
        answer: 'The 0.001 duty cycle gives \\(1\\,\\mathrm{MW}\\times0.001=1\\,\\mathrm{kW}\\).',
      },
      {
        prompt: "Why can MTI filtering fail to remove echoes from a wind farm?",
        answer:
          "MTI rejects echoes with near-zero Doppler. Rotating blade tips move at tens of m/s, so they produce Doppler spread similar to that of real moving targets.",
      },
      {
        prompt: "What does a DFS-capable Wi-Fi access point do when it detects a weather radar's pulses?",
        answer:
          "It stops using that channel, moves to another, and avoids returning for a defined period. This protects the radar's sensitivity.",
      },
    ],
    lab: "coexistence-safety",
    sources: [
      { label: "radartutorial.eu: Wind turbines and radar", url: "https://www.radartutorial.eu/18.explanations/en/ex56.en.html" },
      { label: "radartutorial.eu: Radiation caused by radar", url: "https://www.radartutorial.eu/07.waves/en/wa50.en.html" },
      { label: "radartutorial.eu: Average power, pulse power, duty cycle", url: "https://www.radartutorial.eu/01.basics/en/rb53.en.html" },
      { label: "radartutorial.eu: Interference", url: "https://www.radartutorial.eu/18.explanations/en/ex31.en.html" },
    ],
  },
];

export default applications;
