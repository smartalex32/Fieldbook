# Sonar & Underwater Acoustics course plan

Course ID `sonar-underwater-acoustics` · Batch 15 · Discipline `signal-processing-sensing` · Difficulty `Applied` · Plan drafted 9 December 2026 by Claude (curriculum architecture and implementation). Codex completed implementation from the preserved draft under the Batch 15 fallback assignment. The [Batch 15 visual direction](batch-15/visual-design.md) informs the diagrams and labs. The [visual direction reconciliation](#visual-direction) records the modelling choices.

## Audience and scope

**Audience.** STEM professionals who need to understand underwater sound and acoustic survey data: software engineers joining an ocean-robotics or hydrographic team, environmental scientists who receive passive acoustic recordings, civil engineers commissioning a harbour or cable survey, and data scientists handed bathymetry or current-profiler products. The course teaches the physics and measurement reasoning needed to read specifications, question a survey report and talk with hydrographers and acousticians. It does not certify a hydrographic surveyor.

**Entry skills.** Learners should be able to:

- rearrange a formula, use powers of ten and SI prefixes, and evaluate a base-10 logarithm on a calculator;
- use sine, cosine and tangent in a right triangle;
- describe a sine wave by its amplitude, frequency and period;
- read a line graph and a table of measurements.

**Depth reached.** Engineering practice: active and passive sonar equations, ray refraction through a layered sound-speed profile, absorption from a published empirical model, multibeam and side-scan geometry, Doppler current profiling, sounding reduction and IHO S-44 uncertainty checks. Wave-equation solutions, normal modes, parabolic-equation models and full array signal processing are named for further study.

**Civilian scope.** The course covers civilian science, hydrography, environmental monitoring, fisheries, archaeology, infrastructure, communication and robotics. Examples use survey, research and commercial systems. Target classification, tactical detection, countermeasures and weapon-related sonar are excluded by title below.

**Input defaults applied.** Course area and ID from the Batch 15 authorization. Audience from the course agent brief default, narrowed to the survey and ocean-data roles above. Scope from the Batch 15 roadmap row and preflight ownership: "Underwater sound and hydrographic measurement, with environmental limits on reconstruction." SI units, international English, sound travel time with a documented sound speed for every sounding (preflight convention). Review checkpoint: `no`.

**Synthetic case.** Every unit advances one fictional coastal survey, **Kestrel Bay**. The bay has a dredged harbour approach channel 8–25 m deep, a river plume that freshens the surface in spring, a summer thermocline, a reef with fish aggregations, a historic wreck, a power cable route, a current-profiler mooring at the channel entrance and a hydrophone mooring that records vessel noise and baleen-whale calls. Each lesson states the case inputs it uses. The case data are synthetic, deterministic and bounded so that answers can be checked.

**Study time.** 36 lessons. Introductions 4 min each (9 × 4 = 36), 18 practice lessons of 18 min and nine of 20 min (504 min total). Unit assessments 9 × 6 = 54 min and capstone 60 min. Planning estimate **654 min**, included in the manifest with the assessment estimates.

## Preparation by stage

| Skill or concept | First lesson that uses it | Earlier lesson, introductory bridge, or linked refresher |
| --- | --- | --- |
| Describe a sine wave by amplitude, frequency, period and phase | `pressure-and-particle-motion` | Entry skill. Optional refresher: Physics for Engineers [`waves-and-phase`](#course/physics-for-engineers/waves-and-phase). |
| Evaluate base-10 logarithms and convert ratios to decibels | `underwater-decibels` | Taught in the lesson. Optional refresher: Applied Engineering Mathematics `exponentials-and-logarithms`. |
| Apply a right-triangle relation to a slanted path | `refraction-through-layers` | Entry skill, reminded in the lesson. |
| Combine independent uncertainties in quadrature and use a 95% coverage factor | `uncertainty-and-survey-standards` | Taught in the lesson. Optional refresher: Probability, Statistics & Data Analysis `variation-and-uncertainty`. |
| Read a spectrum from a short sampled record | `spectra-spectrograms-and-filters` | Unit introduction `echoes-and-spectra-introduction`. Optional refresher: Digital Signal Processing `a-spectrum-from-a-short-record`. |
| Rotate a vector between a body frame and a local frame | `adcp-current-profiling` | Taught for the two-beam case in the lesson. Optional refresher: Sensor Fusion & State Estimation `frames-and-transforms`. |
| Place a point on a map grid and relate heights to a reference surface | `reducing-soundings-to-a-datum` | Unit introduction `corrections-and-uncertainty-introduction`. Optional refresher: GIS `gis-from-globe-to-coordinate-grid`. |

All refresher links are optional and point to published lessons named in the [Batch 15 preflight](batch-15/preflight.md). No overview link creates a cycle because none of those courses links to Sonar.

## Sources

Access date for every online source: 9 December 2026. "Inspected" means the document was retrieved and the cited passages were read while preparing this plan. "Cited, not retrieved" means the publisher blocked automated retrieval or the item is a book. Those items support only general framing, and every number taught from them is cross-checked against an inspected source or an independent formula witness.

### Inspected primary sources

| Key | Full citation | URL | Supports |
| --- | --- | --- | --- |
| S44 | International Hydrographic Organization. *IHO Standards for Hydrographic Surveys*, S-44 Edition 6.2.0, October 2024. §§2.6–2.7 uncertainty and confidence, §3.2.3 maximum allowable vertical uncertainty, §§3.3–3.5 features and coverage, §4.4 water flow, Table 1 (p. 17). | https://iho.int/uploads/user/pubs/standards/s-44/S-44_Edition_6.2.0_adopted.pdf | TVU formula and order parameters, 1.96σ and 2.45σ coverage, footprint coverage example using 2·tan(8°/2), flow observation threshold of 0.5 knots. |
| S5A | International Hydrographic Organization. *Standards of Competence for Category "A" Hydrographic Surveyors*, S-5A Edition 2.0.0, August 2026. Elements B3.4 Waves, H1.4 Integration of sound path and travel time, H1.5 Subsea positioning, H2.1 Underwater acoustics (a–e), H2.2 Single beam, H2.3 Side scan, H2.4 Swath, H2.5 Backscatter, H4.3 Seabed characterization, H5 Water levels and currents. | https://iho.int/uploads/user/pubs/standards/s-5/S-5A_Ed%202.0.0_FINAL.pdf | Professional body of knowledge for the coverage map. |
| HSSD | NOAA Office of Coast Survey. *Hydrographic Survey Specifications and Deliverables*, Version 2026.0.03. §5.6 Corrections, §5.7 Cleaning, §5.8 Uncertainty (Table 5.8.0), crossline requirements. | https://nauticalcharts.noaa.gov/publications/documents/HSSD_2026-0-03.pdf | Correction list (draft, dynamic draft, sound speed, attitude, datum), non-bathymetric points, point-by-point TPU, crosslines about 4% of mainscheme. |
| FPM | NOAA Office of Coast Survey. *Field Procedures Manual*, 2020. §1 patch test and timing (latency), settlement and squat, sound speed profile comparison, §2.5.2.3 Crosslines. | https://nauticalcharts.noaa.gov/publications/docs/standards-and-requirements/fpm/field_procedures_manual_2020.pdf | Patch test, settlement and squat, sound speed casts, crossline comparison. |
| NPLC | National Physical Laboratory. *Technical Guides – Speed of sound in sea water: Underlying physics*. Mackenzie (1981) nine-term equation with validity 2–30 °C, 25–40 ‰, 0–8000 m. UNESCO (Chen and Millero 1977, Wong and Zhu 1995) coefficient table. | https://resource.npl.co.uk/acoustics/techguides/soundseawater/underlying-phys.html | Course sound-speed model and the independent UNESCO witness used in tests. |
| NPLA | National Physical Laboratory. *Technical Guides – Underlying physics and mechanisms for the absorption of sound in seawater*. | https://resource.npl.co.uk/acoustics/techguides/seaabsorption/physics.html | Boric acid, magnesium sulphate and pure-water terms; Ainslie and McColm simplified form; "1 dB/km reduces energy by 21% per km"; dominance of viscous absorption above 1 MHz. |
| NPL133 | Robinson, S. P., Lepper, P. A. and Hazelwood, R. A. *Good Practice Guide for Underwater Noise Measurement*, NPL Good Practice Guide 133 (2014), §§2.2.2 and 6.2.3. | https://eprintspublications.npl.co.uk/6121/1/mgpg133.pdf | Underwater pressure reference and far-field source level. |
| MIT2011 | Techet, A. *2.011 Introduction to Ocean Science and Engineering*, MIT OpenCourseWare, Spring 2006, Calendar (L4 seawater properties, L6 sound propagation and sound channel, L7–L10 acoustics, L17 measuring currents). | https://ocw.mit.edu/courses/2-011-introduction-to-ocean-science-and-engineering-spring-2006/pages/calendar/ | Independent university curriculum, undergraduate level. |
| MIT2682 | Lynch, J. *2.682 Acoustical Oceanography*, MIT OpenCourseWare, Spring 2012, Syllabus (ocean and seabed acoustics, computational ocean acoustics, acoustical oceanography). | https://ocw.mit.edu/courses/2-682-acoustical-oceanography-spring-2012/pages/syllabus | Independent graduate curriculum; deferred topics (normal modes, computational models, tomography). |
| NOAAOE | NOAA Ocean Exploration. *Sonar*. | https://oceanexplorer.noaa.gov/technology/sonar/ | Active and passive sonar definitions, transducers and arrays, platforms, multibeam and side-scan uses. |
| NOAAPAM | NOAA Fisheries. *Passive Acoustic Technologies Used at the Southeast Fisheries Science Center*. | https://www.fisheries.noaa.gov/southeast/science-data/passive-acoustic-technologies-used-southeast-fisheries-science-center | Passive monitoring instruments, frequency bands and linking visual with acoustic observations. |
| ICES326 | Demer, D. A. et al. *Calibration of Acoustic Instruments*. ICES Cooperative Research Report 326, May 2015, sphere calibration. | https://swfsc-publications.fisheries.noaa.gov/publications/CR/2015/2015Demer2.pdf#page=37 | Known sphere reference, target strength and volume backscattering conventions. |
| TEOS | IOC, SCOR and IAPSO. *Thermodynamic Equation of Seawater 2010 (TEOS-10)* home page and Gibbs SeaWater toolbox. | https://www.teos-10.org/ | Absolute and Practical Salinity distinction and the GSW sound-speed function as the modern reference. |

### Cited, not retrieved

| Key | Full citation | URL | Use |
| --- | --- | --- | --- |
| MACK | Mackenzie, K. V. "Nine-term equation for sound speed in the oceans." *J. Acoust. Soc. Am.* 70(3), 807–812 (1981). | https://doi.org/10.1121/1.386920 | Original source of the equation transcribed by NPL. Check value 1550.744 m/s at 25 °C, 35, 1000 m reproduced by the course model. |
| AM | Ainslie, M. A. and McColm, J. G. "A simplified formula for viscous and chemical absorption in sea water." *J. Acoust. Soc. Am.* 103(3), 1671–1672 (1998). | https://doi.org/10.1121/1.421258 | Course absorption model, cross-checked against Francois–Garrison in tests. |
| FG | Francois, R. E. and Garrison, G. R. "Sound absorption based on ocean measurements. Part II." *J. Acoust. Soc. Am.* 72(6), 1879–1890 (1982). | https://doi.org/10.1121/1.388673 | Independent absorption witness in the focused tests. |
| ISO18405 | ISO 18405:2017 *Underwater acoustics — Terminology*. | https://www.iso.org/standard/62406.html | Reference values 1 µPa and 1 µPa·m, level definitions. The ISO page returned a bot challenge and ANSI offers a limited preview. NPL133 confirms the pressure references and source-level definition taught here. |
| DOSITS | University of Rhode Island Graduate School of Oceanography. *Discovery of Sound in the Sea* (DOSITS), science and tutorial pages on decibels, sound speed and the sonar equation. | https://dosits.org/ | Plain-language framing for underwater decibels and marine-life acoustics. Automated retrieval returned HTTP 403 on 9 December 2026, so no number relies on it alone. |
| LUR | Lurton, X. *An Introduction to Underwater Acoustics: Principles and Applications*, 2nd ed., Springer, 2010. Ch. 1–5, 8. | https://doi.org/10.1007/978-3-642-13835-5 | Textbook table of contents for coverage; transducer, array and sonar-equation conventions. |
| MUNK | Munk, W. H. “Sound channel in an exponentially stratified ocean, with application to SOFAR,” *J. Acoust. Soc. Am.* 55(2), 220–226 (1974). | https://doi.org/10.1121/1.1914492 | Canonical deep sound-channel profile. The publisher’s issue index and C. T. Tindle’s [Ocean Acoustics](https://oalib-acoustics.org/website_resources/books_papers/Tindle_class_notes.pdf#page=11), equation 2.8, corroborate the reference and model. |
| URICK | Urick, R. J. *Principles of Underwater Sound*, 3rd ed., Peninsula, 1983. | — | Textbook table of contents for coverage; sonar-equation terms. |

## Coverage map

Two independent curricula and one professional body of knowledge define the scope: IHO S-5A Category A (professional), MIT 2.011 calendar (undergraduate) and MIT 2.682 syllabus (graduate). Lurton and Urick tables of contents fill textbook topics.

| Topic | Reference | Destination |
| --- | --- | --- |
| Harmonic waves, amplitude, frequency, wavelength, phase | S5A B3.4(i); MIT2011 L6 | `pressure-and-particle-motion`, `frequency-wavelength-and-phase` |
| Longitudinal waves, pressure and particle motion | S5A B3.4(ii); LUR ch. 2 | `pressure-and-particle-motion` |
| Characteristic impedance | S5A H2.1d | `pressure-and-particle-motion`, `reflection-and-transmission` |
| Intensity, power, decibel scale, acoustic units | S5A B3.4(iii), H2.1a(vi); ISO18405 | `underwater-decibels` |
| Seawater properties, temperature, salinity, pressure | MIT2011 L4; TEOS | `temperature-salinity-and-sound-speed` |
| Sound speed equations | NPLC; MACK | `temperature-salinity-and-sound-speed` |
| Sound speed profile and gradient; ray tracing | S5A H2.1a(xiii–xiv), H2.1e | `refraction-through-layers` |
| Sound channel, non-horizontal layers, fronts, internal waves | S5A H2.1a(xv–xvi), H1.4a; MIT2011 L6 | `ducts-channels-and-shadow-zones` |
| Reflection, transmission, seafloor composition, grazing angle | S5A H2.1d; LUR ch. 3 | `reflection-and-transmission` |
| Spherical spreading, absorption, frequency–range relationship | S5A H2.1a(iv–v), H2.1b; NPLA; AM | `spreading-and-absorption` |
| Scattering, reverberation, ambient noise, directivity index | S5A H2.1c–d; URICK | `scattering-reverberation-and-noise`, `passive-and-active-sonar-equations` |
| Piezoelectric transducers, hydrophones, sensitivity, calibration | S5A H2.1a(i); LUR ch. 5 | `transducers-hydrophones-and-calibration` |
| Arrays, beamforming, side lobes, beam shading | S5A H2.1a(ii), H2.4a(xiii) | `beams-and-arrays` |
| Active sonar equation, source level, noise, detection threshold | S5A H2.1a(viii), H2.1c | `passive-and-active-sonar-equations` |
| Passive listening | NOAAOE; URICK | `passive-and-active-sonar-equations`, `listening-to-marine-life` |
| CW and chirp, bandwidth and range resolution, pulse length | S5A H2.1a(ix–xi) | `echo-timing-and-range-resolution` |
| Matched filtering and thresholding for bottom detection | S5A H2.2a(iv) | `echo-timing-and-range-resolution`, `single-beam-echo-sounding` |
| Dynamic range, clipping and saturation | S5A H2.1a(xii) | `transducers-hydrophones-and-calibration` |
| Spectral analysis, spectrogram, filters, signal-to-noise ratio | S5A H2.1a(vii); MIT2682 | `spectra-spectrograms-and-filters` |
| Correlation lag, Doppler effect, multipath | S5A B3.4(v), H2.4a(x–xi) | `correlation-doppler-and-multipath` |
| Single beam, split beam, dual frequency, footprint, full echo envelope | S5A H2.2a–c | `single-beam-echo-sounding` |
| Multibeam geometry, beam steering, amplitude and phase detection, sounding spacing | S5A H2.4a–b | `multibeam-swath-geometry` |
| Side-scan geometry, resolution, shadows; backscatter and seabed classification | S5A H2.3a, H2.5, H4.3 | `side-scan-imaging-and-backscatter` |
| Synthetic aperture sonar | S5A H2.3b | Named in `side-scan-imaging-and-backscatter`; deferred for detail (see Future candidates) |
| Currents, Eulerian measurement, ADCP | S5A H5.5; MIT2011 L17; S44 §4.4 | `adcp-current-profiling` |
| LBL, SBL, USBL, DVL, transponders, acoustic modems | S5A H1.5a–b | `acoustic-positioning`, `acoustic-communication-and-robotics` |
| Vessel and sensor frames, timing and latency, attitude | S5A H1.1–H1.3; FPM patch test | `reducing-soundings-to-a-datum` |
| Water levels, tides, vertical datums | S5A H5.1–H5.4; S44 ch. 4 | `reducing-soundings-to-a-datum` |
| TPU, THU, TVU, survey orders, feature detection, coverage | S44 §2.6–3.4, Table 1; HSSD §5.8 | `uncertainty-and-survey-standards` |
| Cleaning, gridding, crosslines, deliverables | HSSD §5.7; FPM §2.5.2.3 | `from-soundings-to-bathymetry` |
| Marine mammals and passive acoustic monitoring | NOAAPAM; NOAAOE | `listening-to-marine-life` |
| Fisheries acoustics, water column data | S5A H2.4a(viii); ICES326 | `fisheries-and-water-column-acoustics` |
| Archaeology, wrecks, cables, pipelines, scour | NOAAOE; S5A H4.2g | `archaeology-and-infrastructure-surveys` |
| Acoustic thermometry and ocean tomography | MIT2682 | Named in `ducts-channels-and-shadow-zones`; deferred for method detail |
| Wave equation, normal modes, parabolic equation models | MIT2682 | Deferred |
| Airborne and satellite bathymetry, lidar | S5A H3.1–H3.2 | Excluded from this course; covered in LiDAR Engineering & Point Cloud Processing |
| Geodesy, GNSS, map projections, least squares | S5A F1 | Deferred to Coordinate Systems, GIS and Sensor Fusion courses; referenced at point of use |
| Vessel handling, seamanship, safety at sea | S5A B4 | Excluded: outside a measurement course |
| Military sonar topics | URICK | Outside civilian hydrography and ocean science |

## Outline

Every unit opens with an explanation-only introduction (`intro: true`, `questions: []`). Practice lists earlier preparation in `prerequisites`. The first practice lesson in each unit always lists the introductory reading. Openings carry prior preparation in prose.

### Group 1 · Sound in water (`sound-in-water`)

How sound travels, how its speed changes through the water column, and where its energy goes.

**Unit 1 · Sound waves in water (`sound-waves-in-water`)**

1. `sound-waves-in-water-introduction` *Explanation only.* "What does a hydrophone actually feel?" A hydrophone on the Kestrel Bay mooring records a passing workboat. Names pressure, particle motion, frequency and level in everyday words.
2. `pressure-and-particle-motion` "Pressure and particle motion." Opening problem: a 1 Pa pressure swing in water and in air. Concepts: acoustic pressure on top of static pressure; particle velocity; characteristic impedance \(Z=\rho c\); plane-wave intensity \(I=p_{\mathrm{rms}}^2/(\rho c)\). First-use terms: acoustic pressure, particle velocity, characteristic impedance, intensity, plane wave. Prerequisite: introduction. Figure: compressions and rarefactions with pressure and particle-velocity traces.
3. `frequency-wavelength-and-phase` "Frequency, wavelength and phase." Opening: why a 12 kHz and a 200 kHz echo sounder see different detail. Concepts: \(\lambda=c/f\); period and phase; phase difference across two hydrophones. Terms: wavelength, phase, wavenumber. Figure: two hydrophones and a phase lag. **Lab `hydrophone-phase`.** Preparation from `pressure-and-particle-motion`.
4. `underwater-decibels` "Decibels under water." Opening: a news article compares 180 dB in water with a jet engine in air. Concepts: level of a ratio; sound pressure level re 1 µPa; source level re 1 µPa·m; converting re 20 µPa; why equal levels are not equal intensities; adding incoherent levels. Terms: decibel, sound pressure level, reference value, source level, root-mean-square (RMS). Misconception question. Preparation from `pressure-and-particle-motion`.

Unit assessment `sound-waves-review`: impedance, wavelength, decibel conversions.

**Unit 2 · Sound speed and refraction (`sound-speed-and-refraction`)**

1. `sound-speed-and-refraction-introduction` *Explanation only.* "Why does the same echo give different depths in spring and summer?"
2. `temperature-salinity-and-sound-speed` "Temperature, salinity and sound speed." Opening: a CTD cast through the river plume and summer thermocline. Concepts: temperature dominates, salinity and depth add; Mackenzie equation; harmonic mean speed for depth conversion. Terms: CTD, sound speed profile, thermocline, halocline, harmonic mean. **Lab `ts-profile`.** Preparation from `sound-speed-and-refraction-introduction`.
3. `refraction-through-layers` "Refraction through layers." Opening: a slant beam bends in the thermocline. Concepts: Snell's law in grazing-angle form \(\cos\theta/c\) constant; bending toward slower water; turning points; ray tracing layer by layer. Terms: ray, grazing angle, ray parameter, turning point. **Lab `ray-paths`.** Preparation from `temperature-salinity-and-sound-speed`.
4. `ducts-channels-and-shadow-zones` "Ducts, channels and shadow zones." Opening: a surface hydrophone hears a vessel that a deeper one misses. Concepts: surface duct, downward refraction and shadow zone, deep sound channel (SOFAR) and acoustic thermometry, fronts and internal waves. **Lab `ray-paths` (summer and duct options).** Preparation from `refraction-through-layers`.

Unit assessment `sound-speed-review`.

**Unit 3 · Boundaries and losses (`boundaries-and-losses`)**

1. `boundaries-and-losses-introduction` *Explanation only.* "Where does the sound go?"
2. `reflection-and-transmission` "Reflection and transmission at boundaries." Concepts: normal-incidence pressure reflection coefficient; pressure-release sea surface; fluid seabed with a critical angle; bottom loss. **Lab `boundary-reflection`.** Preparation from `boundaries-and-losses-introduction`.
3. `spreading-and-absorption` "Spreading and absorption." Concepts: spherical and cylindrical spreading; absorption coefficient in dB/km; Ainslie–McColm terms; frequency–range trade-off. **Lab `propagation-loss`.** Preparation from `underwater-decibels` and `boundaries-and-losses-introduction`.
4. `scattering-reverberation-and-noise` "Scattering, reverberation and noise." Concepts: scattering strength; volume and boundary reverberation; ambient noise sources by frequency; signal-to-noise ratio. Figure: noise sources by band. Preparation from `reflection-and-transmission` and `spreading-and-absorption`.

Unit assessment `boundaries-review`.

### Group 2 · Instruments and signals (`instruments-and-signals`)

How transducers send and receive sound, how sonar performance is budgeted, and how echoes and recordings are turned into measurements.

**Unit 4 · Transducers and sonar equations (`transducers-and-sonar-equations`)**

1. `transducers-and-sonar-equations-introduction` *Explanation only.* A replacement receiver changes the recorded voltage. Introduces a projector, hydrophone, calibration and directional arrays.
2. `transducers-hydrophones-and-calibration` "Transducers, hydrophones and calibration." Concepts: piezoelectric conversion; receive sensitivity in dB re 1 V/µPa; transmit response; comparison calibration and reciprocity; dynamic range and clipping. Preparation from `transducers-and-sonar-equations-introduction`.
3. `beams-and-arrays` "Beams and arrays." Concepts: aperture in wavelengths sets beamwidth; uniform line array half-power width \(\approx 0.886\lambda/L\); side lobes and shading; directivity index; footprint \(2z\tan(\beta/2)\). Figure: beam pattern and footprint. **Lab `beam-pattern`.** Preparation from `frequency-wavelength-and-phase` and `transducers-hydrophones-and-calibration`.
4. `passive-and-active-sonar-equations` "Passive and active sonar equations." Concepts: passive \(SE = SL - TL - (NL - DI) - DT\); active noise-limited \(SE = SL - 2TL + TS - (NL - DI) - DT\); target strength; reverberation-limited case. **Lab `propagation-loss` (sonar budget option).** Preparation from `scattering-reverberation-and-noise` and `beams-and-arrays`.

Unit assessment `sonar-equation-review`.

**Unit 5 · Echoes and spectra (`echoes-and-spectra`)**

1. `echoes-and-spectra-introduction` *Explanation only.* A fish echo arrives before the seabed return. Introduces echo selection, frequency plots and motion-induced pitch changes.
2. `echo-timing-and-range-resolution` "Echo timing and range resolution." Concepts: \(r=ct/2\); pulse length and \(\Delta r=c\tau/2\); chirp and \(\Delta r=c/(2B)\); threshold and matched-filter detection; resolution versus accuracy. **Lab `echo-reconstruction`.** Preparation from `echoes-and-spectra-introduction`.
3. `spectra-spectrograms-and-filters` "Spectra, spectrograms and filters." Concepts: sampling and Nyquist; bin spacing \(f_s/N\); window length trade-off; band-pass filtering and in-band SNR. **Lab `spectrogram`.** Preparation from `echoes-and-spectra-introduction`.
4. `correlation-doppler-and-multipath` "Correlation lag, Doppler and multipath." Concepts: cross-correlation delay; monostatic Doppler \(f_D=2vf/c\); multipath arrivals and their delays. Figure: direct, surface and bottom paths. Preparation from `echo-timing-and-range-resolution` and `spectra-spectrograms-and-filters`.

Unit assessment `signals-review`.

### Group 3 · Hydrography and ocean applications (`hydrography-and-applications`)

How acoustic systems map the seafloor, measure currents and positions, and support science and engineering at sea.

**Unit 6 · Seafloor mapping systems (`seafloor-mapping-systems`)**

1. `seafloor-mapping-systems-introduction` *Explanation only.* The crew needs a channel cross section and a wreck image. Introduces line sounding, swath and side-scan products.
2. `single-beam-echo-sounding` "Single-beam echo sounding." Concepts: draft and transducer depth; footprint and the shoalest return; dual frequency in soft sediment; bar check and sound speed. **Lab `echo-reconstruction` (sounder option).** Preparation from `seafloor-mapping-systems-introduction`.
3. `multibeam-swath-geometry` "Multibeam swath geometry." Concepts: swath width \(2z\tan\phi_{\max}\); across-track spacing; beam steering and the surface sound speed; refraction artefacts. **Lab `swath-refraction`.** Preparation from `refraction-through-layers` and `single-beam-echo-sounding`.
4. `side-scan-imaging-and-backscatter` "Side-scan imaging and backscatter." Concepts: slant and ground range; shadow height \(h = H L_s / x_e\); resolution; backscatter and seabed classification; synthetic aperture named. Figure: side-scan geometry. **Lab `side-scan-shadow`.** Preparation from `reflection-and-transmission` and `multibeam-swath-geometry`.

Unit assessment `mapping-review`.

**Unit 7 · Currents, positioning and platforms (`currents-positioning-and-platforms`)**

1. `currents-positioning-and-platforms-introduction` *Explanation only.* The mooring measures moving water while the robot needs a fix. Introduces radial velocity, timed replies and reference frames.
2. `adcp-current-profiling` "Measuring currents with an ADCP." Concepts: Doppler from drifting scatterers; Janus beams and the two-beam solution; depth cells and blanking; error velocity. **Lab `current-profile`.** Preparation from `currents-positioning-and-platforms-introduction`.
3. `acoustic-positioning` "Acoustic positioning." Concepts: ranging by travel time; LBL trilateration; USBL range and bearing; uncertainty growth with range; sound speed and timing. Preparation from `echo-timing-and-range-resolution` and `currents-positioning-and-platforms-introduction`.
4. `acoustic-communication-and-robotics` "Acoustic communication and robotics." Concepts: bandwidth limited by absorption; latency at 1500 m/s; multipath and Doppler in modems; AUV navigation with DVL and USBL updates; gliders and passive recorders. Preparation from `adcp-current-profiling` and `acoustic-positioning`.

Unit assessment `platforms-review`.

**Unit 8 · Corrections and uncertainty (`corrections-and-uncertainty`)**

1. `corrections-and-uncertainty-introduction` *Explanation only.* Two passes see different depths as the vessel and tide move. Introduces reduction to chart datum, uncertainty and crosslines.
2. `reducing-soundings-to-a-datum` "Reducing soundings to a datum." Concepts: from travel time to depth below transducer; draft, settlement and squat; heave, roll and pitch; water level and chart datum; timing and patch test. Figure: vertical reduction chain. **Lab `datum-reduction`.** Preparation from `corrections-and-uncertainty-introduction`.
3. `uncertainty-and-survey-standards` "Uncertainty and survey standards." Concepts: 1σ components combined in quadrature; 95% with 1.96 (1D) and 2.45 (2D); S-44 TVU \(\sqrt{a^2+(bd)^2}\) and orders. **Lab `tvu-budget`.** Preparation from `reducing-soundings-to-a-datum`.
4. `from-soundings-to-bathymetry` "From soundings to a bathymetric surface." Concepts: cleaning non-bathymetric points; gridding and resolution; crosslines; metadata, frames and deliverables. Preparation from `uncertainty-and-survey-standards`.

Unit assessment `corrections-review`.

**Unit 9 · Ocean applications (`ocean-applications`)**

1. `ocean-applications-introduction` *Explanation only.* Three teams need seasonal call counts, fish-density estimates and a wreck survey. Introduces calibrated observations and independent checks.
2. `listening-to-marine-life` "Listening to marine life." Concepts: passive acoustic monitoring; call frequency bands; detection range from the passive equation; survey noise and mitigation. **Lab `spectrogram` (marine-life option).** Preparation from `ocean-applications-introduction`.
3. `fisheries-and-water-column-acoustics` "Fisheries and water-column acoustics." Concepts: target strength of fish; volume backscattering and echo integration; multi-frequency discrimination; calibration sphere. Preparation from `passive-and-active-sonar-equations` and `ocean-applications-introduction`.
4. `archaeology-and-infrastructure-surveys` "Archaeology and infrastructure surveys." Concepts: wreck survey line planning with side-scan and multibeam; cable and pipeline burial and scour; feature detection and coverage; non-intrusive practice. Preparation from `side-scan-imaging-and-backscatter` and `from-soundings-to-bathymetry`.

Unit assessment `applications-review`.

**Capstone `kestrel-bay-survey-capstone`.** Learners assemble a survey report for the Kestrel Bay approach channel: build the sound speed profile from a CTD table, check refraction at the outer beams, compute propagation loss and SNR for the chosen frequency, reconstruct one sounding from travel time, reduce it to chart datum, compare its TVU with Order 1a and Special Order, interpret the current profile and the hydrophone spectrogram, and state limits. Closed questions check the key numbers; criteria cover the written report.

## Labs

The nine first-release labs were rebuilt on the shared LabBench kit and four were added. Models live in `labs/models.js`, `labs/array-model.js` and `labs/side-scan-model.js`. They are pure and are tested in Node. Each lab opens on a picture that matches its prompt, hides a control that has no effect, and fits at 320 px.

| Lab ID | Title | What the drawing shows | Controls | Lessons | Opens on | Model and limits |
| --- | --- | --- | --- | --- | --- | --- |
| `ts-profile` | Build a sound-speed cast | A warmer or saltier layer changes the speed curve, and the average speed changes the depth read from one echo | Surface and bottom temperature, thermocline depth, surface salinity | `temperature-salinity-and-sound-speed` | 16 °C over 9 °C, thermocline at 15 m, salinity 31 | Mackenzie (1981) at every metre of a 40 m cast. Depth error drawn eight times too large. |
| `ray-paths` | Trace rays through a profile | Rays bend towards slower water, turn, bounce and leave shaded blocks that the chosen fan misses | Water, source depth, steepest ray, surface temperature | `refraction-through-layers`, `ducts-channels-and-shadow-zones` | Summer thermocline with the source at 5 m, or surface duct with the source at 20 m, rays within ±5° | Fourth-order integration through a continuous profile with mirror bounces. The shadow check uses 61 rays. No diffraction or change along the path. |
| `boundary-reflection` | Reflect sound at an interface | How much pressure turns back, the limiting angle, and an upside-down echo from air | Material beyond the water, angle from level | `reflection-and-transmission` | Fine sand at 50° | Two ideal fluids and a flat wave. No shear or loss in the bed. Sediment values are illustrative. |
| `propagation-loss` | Follow a sound as it grows weaker | Spreading and heat along the path, then the level left after each step of a passive or active sonar budget | Frequency, distance, temperature and room to spread, or source level, target strength, noise and listening gain | `spreading-and-absorption`, `passive-and-active-sonar-equations` | 10 kHz at 1000 m, with a 210 dB source in the budget | Ainslie and McColm (1998) absorption. The trapped layer spreads in every direction to 100 m and sideways after that. The required margin is fixed at 10 dB. No reverberation. |
| `echo-reconstruction` | Choose an echo and reconstruct depth | Which peak in a noisy record is taken for the bed, and what the assumed speed does to the depth | Picking method, depth, noise, fish, pulse length, assumed speed | `echo-timing-and-range-resolution`, `single-beam-echo-sounding` | 20 m deep, noise 8%, fish present, best fit or first threshold crossing | Seeded noise, rectangular pulse, one bed and one school. The first 2 ms are ignored. |
| `spectrogram` | Inspect a spectrogram | A short window shows when, a long window shows which pitch, and motion moves a line | Recording, window, moment, noise, band edges or speed | `spectra-spectrograms-and-filters`, `correlation-doppler-and-multipath`, `listening-to-marine-life` | 128 ms window, noise 30%, band 20 to 850 Hz | Four-second synthetic record, Hann window, half overlap. Each picture row shows the strongest frequency bin it covers. |
| `hydrophone-phase` | Compare two hydrophones | A gap in the water becomes a delay in the record, and whole cycles of the delay cannot be seen | Frequency, moment in the cycle, gap | `frequency-wavelength-and-phase` | 12 kHz and 31.25 mm, a quarter of a wave | One steady tone along the line of the hydrophones at 1500 m/s, no noise. |
| `beam-pattern` | Shape and steer a beam | Delayed element signals add up in one direction and cancel in others | Direction of the wave, steering, elements, shading | `beams-and-arrays` | Eight elements, wave and array both at 0° | Equal elements half a wavelength apart and a far source. |
| `current-profile` | Resolve a current profile | Each tilted beam feels part of the current, and two beams give speed and direction back | Surface and near-bed speed, direction, change from west to east, beam tilt, depth cell | `adcp-current-profiling` | 0.8 m/s falling to 0 towards 60°, tilt 20°, 10 m below the head | Four beams at 600 kHz on a level fixed head. |
| `swath-refraction` | Reconstruct a swath | A wrong speed bends a flat bed into a smile or a frown on the map | What is wrong, real water, speed error, depth, edge beam | `multibeam-swath-geometry` | Speed 14 m/s too high, 20 m deep, edges at 55° | Straight segments in sampled layers. Height errors are enlarged by the factor in the caption. |
| `side-scan-shadow` | Cast an acoustic shadow | The ray over the top of a wreck decides the length of the shadow on the bed and in the image | Towfish height, distance, wreck height | `side-scan-imaging-and-backscatter` | The worked example: 12 m, 18 m and 3 m, shadow 6 m | Flat bed, straight rays and a thin upright wreck. The speckle is invented. |
| `datum-reduction` | Reduce a sounding to chart datum | Each correction moves the charted bed, and leaving one out shows as an error | Correction to forget, water level, heave, draft, squat | `reducing-soundings-to-a-datum` | The worked example: echo 19.50 m, chart depth 19.70 m | Level boat, flat bed and a known sound speed. The upper water is to scale. |
| `tvu-budget` | Compare vertical uncertainty with an allowance | Squared shares of the doubt, and the 95% value against the two limits | Depth and the doubt in sound speed, picking, heave, water level and draft | `uncertainty-and-survey-standards` | 20 m, together 0.085 m | Independent errors at one standard deviation, factor 1.96, compared with S-44 Edition 6.2.0. |

## Static figures

All 107 drawings live in `figures/sound.jsx`, `figures/instruments.jsx`, `figures/mapping.jsx` and `figures/survey.jsx`, with captions in `content/diagrams.js`. Curves, rays, patterns and levels are computed from the lab models or from the numbers in the text.

| Lesson | Drawings |
| --- | --- |
| `sound-waves-in-water-introduction` | A push that travels; Three ways to describe one sound |
| `pressure-and-particle-motion` | Crowded water is high pressure; Sound is a small ripple on a large push; The same pressure moves air much more |
| `frequency-wavelength-and-phase` | The second hydrophone is a quarter cycle behind; A higher frequency makes a shorter wave; A whole extra cycle leaves no trace; Detail costs reach |
| `underwater-decibels` | One sound, two numbers; Ten times the pressure adds 20 dB; Source level is worked back to 1 m; Two equal boats add 3 dB |
| `sound-speed-and-refraction-introduction` | The same time, two depths; A speed change bends the path |
| `temperature-salinity-and-sound-speed` | One cast, three curves; What makes sound faster; Add the times, not the speeds |
| `refraction-through-layers` | Two names for one direction; Why the wave turns; Too flat to enter; One triangle for each layer |
| `ducts-channels-and-shadow-zones` | Rays swing about the slowest depth; A surface duct keeps shallow rays; A shadow is not silence |
| `boundaries-and-losses-introduction` | Where the energy goes; An echo can be buried |
| `reflection-and-transmission` | The contrast sets the echo; A flat ray cannot enter the sand |
| `spreading-and-absorption` | The same power over four squares; Room to spread; High sounds turn to heat sooner; Heat takes a share, not a fixed amount |
| `scattering-reverberation-and-noise` | Your own echoes fade, noise does not; Rough ground scatters; Who makes which noise; The gap is what counts |
| `transducers-and-sonar-equations-introduction` | Voltage to sound and back; A row of elements makes a beam |
| `transducers-hydrophones-and-calibration` | One block, two jobs; From the recorder back to the water; Swap one for the other; Flat tops cannot be repaired |
| `beams-and-arrays` | Line them up, then add; Shading trades width for quiet sides; A beam lights up a patch; A beam shuts out side noise |
| `passive-and-active-sonar-equations` | Follow the levels down; Listening pays once; A louder ping raises its own echoes |
| `echoes-and-spectra-introduction` | The later echo comes from deeper down; Crests bunch ahead of the boat |
| `echo-timing-and-range-resolution` | Half the time is the way down; Close echoes run together; Look for the shape you sent |
| `spectra-spectrograms-and-filters` | Too few samples invent a tone; Sharp in time or sharp in pitch; Keep one band |
| `correlation-doppler-and-multipath` | Three routes, three arrival times; A second peak is a second route; An echo is shifted twice |
| `seafloor-mapping-systems-introduction` | Three ways to look at the bed; Three measurements make one point |
| `single-beam-echo-sounding` | On a slope the nearest edge answers first; Start from the waterline; The pattern names the fault |
| `multibeam-swath-geometry` | Equal angles, unequal gaps; A flat bed that curls at the edges |
| `side-scan-imaging-and-backscatter` | A shadow measures height; The echo time gives the slanted side; What the wreck looks like; Many pings can act as one long array |
| `currents-positioning-and-platforms-introduction` | Two beams, two shifts; A question and an answer |
| `adcp-current-profiling` | Each beam feels only its share; One current for each depth cell; The beams must see the same water |
| `acoustic-positioning` | Three distances meet at one place; Take off the waiting time; One small head finds a direction; A small angle becomes a large miss; Spread the beacons |
| `acoustic-communication-and-robotics` | The answer takes its time; Give the echoes room; Error grows until the next fix |
| `corrections-and-uncertainty-introduction` | The tide changes the raw depth; Measure some places twice |
| `reducing-soundings-to-a-datum` | From an echo to a chart depth; A tilted boat points elsewhere; A late clock shows on a slope |
| `uncertainty-and-survey-standards` | Independent errors partly cancel; Where 95 of 100 errors fall; Compare with the rule |
| `from-soundings-to-bathymetry` | Not every point is seabed; An average hides the danger; Two passes that disagree |
| `ocean-applications-introduction` | The question chooses the tool; Equal echoes, different ground |
| `listening-to-marine-life` | Listen where the animal calls; Noise shrinks the listening area |
| `fisheries-and-water-column-acoustics` | Divide by one fish; Average power, not decibels; Check with a known ball; The pattern across frequencies is a clue |
| `archaeology-and-infrastructure-surveys` | Look from both sides; Three states of one cable; Mark where you could not look |

## Technical verification register

Each witness below is reproduced by `test/sonar-underwater-acoustics.test.js`.

| Claim or model | Witness | Status |
| --- | --- | --- |
| Mackenzie equation transcription | Published check value 1550.744 m/s at 25 °C, salinity 35, 1000 m (MACK) | Test |
| Mackenzie versus UNESCO (Wong and Zhu coefficients from NPLC) | Agreement within 0.5 m/s for coastal cases (0–100 m, 5–25 °C, 30–35) | Test (independent implementation in the test file) |
| Ainslie–McColm absorption | Francois–Garrison implemented independently in the test, agreement within 20% from 1 to 300 kHz at 10 °C, 35, pH 8, 0 m | Test |
| 1 dB/km energy loss | 10^(−0.1) = 0.794, so 21% lost per km (NPLA) | Test |
| Impedance and intensity | ρc = 1025 × 1500 = 1.54 MRayl; 1 µPa plane wave intensity 6.5 × 10⁻¹⁹ W/m² | Test |
| Air–water reference shift | 20 log10(20) = 26.02 dB | Test |
| Source level of an omnidirectional projector | 10 log10(W) + 170.9 dB re 1 µPa·m with ρc = 1.54 MRayl | Test |
| Line-array half-power width | Numerical half-power of sinc² pattern at sinθ = 0.4429 λ/L | Test |
| Footprint | S-44 coverage example 2·tan(4°) = 0.1399 per metre of depth | Test |
| Rayleigh reflection | Normal incidence water–rock equals (Z₂−Z₁)/(Z₂+Z₁); reflection magnitude is 1 below the critical angle; pressure release R = −1 | Test |
| Ray geometry | Snell invariant across layers and independent circular-arc range for a horizontal launch in a linear gradient | Test |
| Echo range and resolution | r = ct/2; Δr = cτ/2 and c/(2B) | Test |
| FFT bin spacing and frame length | f_s/N and N/f_s; tonal peak in the correct bin | Test |
| Monostatic Doppler and ADCP inversion | f_D = 2vf/c; four-beam inversion recovers the prescribed u, v, w; error velocity zero for uniform flow | Test |
| Sphere target strength | 10 log10(a²/4) = −6.0 dB for a = 1 m | Test |
| S-44 TVU | Special Order at 10 m: 0.261 m; Order 1a at 20 m: 0.564 m (Table 1 parameters) | Test |
| Side-scan shadow height | Similar triangles, straight rays, flat seabed | Test |
| Datum reduction | Depth below chart datum = measured depth + transducer depth − water level above datum | Test |

## Misconceptions addressed

| Misconception | Where corrected |
| --- | --- |
| "Sound in water is louder because 180 dB is bigger than 120 dB in air." Levels use different references and impedances. | `underwater-decibels` |
| "Denser water slows sound." Temperature and stiffness dominate; sound speed rises with salinity and depth. | `temperature-salinity-and-sound-speed` |
| "Rays bend toward faster water." They bend toward lower sound speed. | `refraction-through-layers` |
| "The echo time gives the depth directly." Halve the two-way time and use the water column's mean speed. | `echo-timing-and-range-resolution` |
| "Range resolution and range accuracy are the same." | `echo-timing-and-range-resolution` |
| "Higher frequency always means a better sonar." Absorption limits range. | `spreading-and-absorption` |
| "More source level always increases detection range." Not when reverberation limits. | `passive-and-active-sonar-equations` |
| "A side-scan image is a depth map." | `side-scan-imaging-and-backscatter` |
| "An ADCP measures water motion directly." It measures scatterers relative to the instrument. | `adcp-current-profiling` |
| "A 1σ value meets a 95% standard." | `uncertainty-and-survey-standards` |
| "A longer FFT always gives a better spectrogram." | `spectra-spectrograms-and-filters` |
| "A sounding is the depth below the sea surface." It is reduced to a datum. | `reducing-soundings-to-a-datum` |

## Assessment strategy

- **Practice.** Each practice lesson has one worked example tied to Kestrel Bay and at least one transfer question with a fresh case and a worked answer.
- **Knowledge checks.** One scored item per practice lesson, testing the lesson's main calculation or misconception.
- **Unit assessments.** Three items per unit, each linked to the lesson that teaches the skill, mixing calculation, interpretation and misconception.
- **Capstone.** A written survey report with criteria for self-review plus five closed questions whose keyed values come from the course models (tested).

## Symbols

| Symbol | Meaning | Unit |
| --- | --- | --- |
| \(p\) | Acoustic pressure (RMS where stated) | Pa |
| \(u\) | Particle velocity | m/s |
| \(\rho\) | Density | kg/m³ |
| \(c\) | Sound speed | m/s |
| \(Z\) | Characteristic impedance \(\rho c\) | Pa·s/m (rayl) |
| \(I\) | Intensity | W/m² |
| \(f\), \(\lambda\), \(T_p\) | Frequency, wavelength, period | Hz, m, s |
| \(T\), \(S\), \(z\) | Temperature, practical salinity, depth | °C, unitless (about g/kg), m |
| \(\theta\) | Grazing angle above the horizontal | degrees |
| \(\phi\) | Beam angle from vertical | degrees |
| \(r\) | Range | m |
| \(t\), \(\tau\), \(B\) | Two-way time, pulse length, bandwidth | s, s, Hz |
| \(\mathcal{R}\) | Pressure reflection coefficient | unitless |
| \(\alpha\) | Absorption coefficient | dB/km |
| SL, TL, NL, DI, TS, DT, SE | Source level, transmission loss, noise level, directivity index, target strength, detection threshold, signal excess | dB |
| \(f_s\), \(N\), \(\Delta f\) | Sample rate, FFT length, bin spacing | Hz, samples, Hz |
| \(v\), \(f_D\) | Radial speed, Doppler shift | m/s, Hz |
| \(a\), \(b\), \(d\) | S-44 TVU parameters and depth | m, unitless, m |

## Visual direction

The course uses the Batch 15 roles for outgoing paths, returns, limits and errors. Text, dash patterns, markers and labels support the same distinctions. The meaning of each colour is recorded in `figures/parts.jsx`: blue for the water, orange for sound on its way out, green for echoes and records, violet for values that were worked out, red for noise and errors, and amber for limits. The 400-unit diagrams use the shared expandable `StaticFigure`, and the labs use the shared LabBench drawings and the sequential spectrogram palette.

The ray fan follows smooth speed profiles through launch, turning and specular reflections. The swath reconstruction uses straight segments in sampled constant-speed layers so travel time can be mapped back to depth. The spreading panel uses Ainslie–McColm in place of the proposed Thorp baseline. At 10 °C, salinity 35, pH 8 and zero gauge depth, the model gives about 0.061, 0.987 and 15.71 dB/km at 1, 10 and 50 kHz respectively. The swath panel compares isolated depth bias against the S-44 Edition 6.2.0 total vertical uncertainty allowance. It uses true water depth as the reduced-depth proxy, equivalent to setting chart datum at the still surface for this exercise. A separate lab applies the allowance to a combined vertical estimate.

## Future candidates

- Wave-equation solutions, normal modes and parabolic-equation propagation models (MIT2682): need partial differential equations beyond the entry skills.
- Acoustic tomography and thermometry methods: named in `ducts-channels-and-shadow-zones`.
- Synthetic aperture sonar processing: depends on the SAR course for aperture synthesis.
- Full Hare–Godin–Mayer TPU and CUBE surface estimation.
- Seabed geoacoustic inversion and sub-bottom profiling.
- Underwater noise exposure criteria for marine life: regulatory detail varies by jurisdiction.

## Excluded topics

- Military target detection, classification and tracking.
- Acoustic countermeasures, stealth and signature reduction.
- Weapon guidance, mine warfare and torpedo sonar.
- Seamanship and vessel safety (outside a measurement course).
- Airborne lidar bathymetry (owned by the Batch 15 LiDAR course).

## Review record

| Date | Reviewer | Scope | Findings and disposition |
| --- | --- | --- | --- |
| 9 December 2026 | Claude (author) | Plan, coverage map and verification register | Draft. Independent technical and instructional reviews are owned by integration. |
| 9 December 2026 | Codex (implementation) | 36 lessons, nine unit reviews, capstone, 16 diagrams and nine lab panels | Verified lesson order and preparation, worked and keyed answers, coverage destinations, equation parsing and lab witnesses. Applied the Batch 15 review corrections for turning beams, clipped echo windows, zero reflection, USBL range projection and S-44 terminology. |
| 9 December 2026 | Gemini, independent AI review | All 36 lessons, 16 figures, nine labs and scored assessments | [Findings](batch-15/reviews/sonar.md) addressed in integration. Human subject-matter approval pending. |
| 24 December 2026 | Claude (implementation) | Visual rebuild and progression pass, all 36 lessons | 107 drawings and 13 labs. Every lesson opens with an everyday picture and terms are defined at first use. Review pending. |

### Maintainability review

Course content, figure and lab entry points live under the course directory. The Node test checks the course in the catalog, without modifying the shared registry. Lab and source rendering load lazily. The model tests use independent UNESCO and Francois–Garrison formulas, a two-layer Snell witness, seeded signal checks, geometry limits and reduced-depth capstone values. Profile, echo and depth casts document their time, range and coordinate conventions. The integration workstream owns production registration and the batch-level checks.

### Desktop acceptance

Chromium at 1280 px exercised all nine introduction-to-practice transitions and direct preparation links, scored the unit reviews and the capstone, opened the glossary, equation terms and Coverage map, revealed practice answers, and opened and dismissed diagrams. All 15 lesson instances of the nine labs were exercised with keyboard input, native selects and reset. The browser used the normal application with the course added to its registry response in memory.

### Mobile acceptance

Chromium at 390 px with touch emulation exercised the same course routes, diagram interactions, lab controls and reset. At 320 px, both themes with 200% root text sizing were checked using the lab controls and inspectable tables.

### Adversarial UI testing

At 320 and 1280 px the checks exercised control limits and reset, alternate lab presets, table expansion, focus retention and page width. Observed values stayed finite or explicitly unavailable. The clipping case showed that an earlier school echo could remain visible while the bottom sounding was unavailable. The Node witnesses also exercised unequal sound-speed layers, a turning beam without a seabed hit and a reconstructed path deeper than the old model floor.

The targeted shared Chromium rerun passed all 20 navigation, equation and lab recovery checks. The full shared Chromium run recorded 523 passes and was stopped after its Vite test server began refusing connections. The full integrated regression result remains with the batch integration workstream.
