# Space Environment & Space Weather course plan

Course ID `space-environment-space-weather` · Batch 16 · Discipline `space-systems` · Difficulty `Applied` · Plan drafted 11 December 2026 by Claude Opus 5.5 (curriculum architecture and implementation sub-agent) in an isolated worktree. The integration lead owns registration, the roadmap and shared components. Gemini leads the Batch 16 visual specification. The [visual direction](#visual-direction) records how the implemented figures and labs apply the Batch 16 design.

## Audience and scope

**Audience.** STEM professionals who need to reason about the natural environment a spacecraft meets: software and systems engineers joining a small-satellite team, operations engineers who receive space-weather alerts, subsystem engineers who must turn an environment specification into a design margin, and scientists who need to read a radiation or drag analysis critically. The course teaches the physics, the empirical models and the engineering reasoning used to write and question an environment specification. It does not qualify a learner as a radiation-effects or charging specialist.

**Entry skills.** Learners should be able to:

- rearrange a formula, use powers of ten, SI prefixes and scientific notation, and evaluate natural and base-10 logarithms and exponentials on a calculator;
- add vectors, take a cross product of two perpendicular vectors and read a vector field diagram;
- use the circular-orbit speed \(v=\sqrt{\mu/r}\) and describe an orbit by altitude and inclination;
- read a log-scaled line graph and a table of measurements.

**Depth reached.** Engineering practice. Learners compute pressure balance at the magnetopause, gyroradius, mirror latitude and drift period in a dipole field, plasma length and frequency scales, a ring-current storm response from an empirical model, density-driven orbital decay, atomic-oxygen erosion, dose behind shielding with a design margin, single-event rates from a cross-section curve, impact probability from a flux, and the spread of a lifetime or arrival-time prediction. Magnetohydrodynamic simulation, radiation transport, charging simulation codes and the internals of models such as AE9/AP9, NRLMSIS and WSA–Enlil are named for further study.

**Civilian scope.** The course concerns civilian science, Earth observation and commercial spacecraft. It treats radiation and charging as reliability problems for spacecraft electronics and materials. Weapon effects, nuclear-detonation environments and hardening of defence systems are excluded by title below.

**Course boundaries (Batch 16 preflight).** Space Environment owns environmental conditions and spacecraft exposure. Spacecraft Systems Engineering owns vehicle architecture, subsystem design and integration. Space Mission Operations owns ground systems and operational execution. This course therefore supplies environmental inputs, uncertainty and margins to subsystem and operations decisions and states those decisions as consumers of its outputs. Satellite Navigation (Batch 18) owns ionospheric corrections for positioning, so this course treats the ionosphere as a propagation environment and stops at the first-order delay. Orbital Mechanics already teaches the drag and radiation-pressure acceleration and a one-lesson environment overview. This course links to those lessons and goes deeper into the drivers.

**Input defaults applied.** Course area and ID from the Batch 16 authorization (Course 3). Audience from the course agent brief default, narrowed to the roles above. Scope from the authorization topic list, the roadmap row and the preflight ownership statement. SI units with the conventional space-physics units nT, eV, cm⁻³, pfu (particles cm⁻² s⁻¹ sr⁻¹) and krad(Si) where sources and standards use them, always with the SI equivalent at first use. International English. Review checkpoint `no`.

### Synthetic case: the Kittiwake mission

Every unit advances one fictional mission, **Kittiwake**, a 150 kg civilian science small satellite that measures thermospheric density and composition with a ram-facing neutral mass spectrometer and carries an ultraviolet imager. Its team is choosing between two orbits:

| Option | Orbit | Purpose |
| --- | --- | --- |
| A | 450 km circular, 51.6° inclination | Rideshare, low cost, high science return in the dense thermosphere |
| B | 700 km circular, sun-synchronous (98.2°) | Longer life and stable lighting, more radiation and polar exposure |

Fixed case inputs: mass 150 kg, mean projected area 0.90 m², drag coefficient 2.2 (ballistic coefficient \(C_b=m/(C_DA)=75.8\) kg/m²), three-year science mission, aluminium-equivalent spot shielding 2.5 mm around the processor, a commercial processor rated for 30 krad(Si) total dose, a Kapton outer layer on part of the thermal blanket and a requirement to re-enter within five years of mission end. These values are synthetic and chosen to be typical of a small science satellite. They are not taken from any real mission.

### Provenance classes

The preflight asks every course to make the difference between an observation, a model estimate and a decision visible. Each lesson example, figure and lab labels its numbers with one of these classes.

| Class | Meaning | Examples in the course |
| --- | --- | --- |
| **Observation** | A public measurement with a named instrument, date and archive | GOES X-ray class, the February 2022 Starlink loss, the May 2024 G5 storm |
| **Empirical prediction** | Output of a published model fitted to observations, with its inputs | NRLMSIS 2.1 density table, Shue et al. magnetopause, Burton et al. Dst |
| **Physics estimate** | A first-principles calculation under stated simplifications | Pressure balance, gyroradius, dipole mirror latitude, Boris trajectory |
| **Synthetic input** | A value invented for teaching and labelled as such | Kittiwake mass and area, teaching dose–depth curves, LET spectrum |
| **Design decision** | A choice that applies a margin or threshold to the above | Radiation design margin, disposal limit, shielding thickness |

**Study time.** 49 lessons. Twelve introductions at 4 min (48 min). 37 practice lessons: 19 at 18 min and 18 at 20 min (702 min). Twelve unit reviews at 6 min (72 min) and a 60 min capstone. Planning estimate **882 min**, entered as `overview.minutes`.

## Preparation by stage

| Skill or concept | First lesson that uses it | Earlier lesson, introductory bridge, or linked refresher |
| --- | --- | --- |
| Convert between electronvolts and joules, flux and fluence | `drivers-environments-and-effects` | Taught in the lesson. |
| Use the inverse-square law for radiant flux | `solar-structure-and-radiation` | Taught in the lesson. Optional refresher: Physics for Engineers [`fields-light-and-optics`](#course/physics-for-engineers/fields-light-and-optics). |
| Read and use a logarithmic index scale | `flares-and-radio-blackouts` | Taught in the lesson for the X-ray class. Optional refresher: Applied Engineering Mathematics [`exponentials-and-logarithms`](#course/applied-engineering-mathematics/exponentials-and-logarithms). |
| Relate pressure to momentum flux | `solar-wind-and-imf` | Taught in the lesson. Optional refresher: Physics for Engineers [`impulse-and-collisions`](#course/physics-for-engineers/impulse-and-collisions). |
| Use the Lorentz force and the cross product | `gyration-and-pitch-angle` | Introduction `plasma-and-particles-introduction`. Optional refresher: RF & Electromagnetic Engineering [`electric-and-magnetic-fields`](#course/rf-electromagnetic-engineering/electric-and-magnetic-fields). |
| Use conservation of angular momentum and a central force | `magnetic-mirrors-and-loss-cones` | Optional refresher: Physics for Engineers [`angular-momentum-and-gravity`](#course/physics-for-engineers/angular-momentum-and-gravity). |
| Relate kinetic energy and momentum for a relativistic particle | `gyration-and-pitch-angle` | Taught in the lesson (Lorentz factor bridge in the first concept). |
| Use the circular-orbit speed and the drag acceleration | `drag-and-orbital-decay` | Entry skill. Optional refresher: Orbital Mechanics [`drag-and-radiation`](#course/orbital-mechanics-space-systems/drag-and-radiation). |
| Describe LEO, MEO and GEO regimes | `environments-across-orbital-regimes` | Unit introductions. Optional refresher: Orbital Mechanics [`orbit-regimes`](#course/orbital-mechanics-space-systems/orbit-regimes) and the overview lesson [`space-environment`](#course/orbital-mechanics-space-systems/space-environment). |
| Compute thermal stress from expansion mismatch | `thermal-cycling-and-material-degradation` | Optional refresher: Mechanical Engineering & Materials Science [`thermal-expansion-and-stress`](#course/mechanical-engineering-materials-science/thermal-expansion-and-stress). |
| Apply load margins and safety factors | `environment-specification` | Optional refresher: Mechanical Engineering & Materials Science [`structural-loads-and-safety`](#course/mechanical-engineering-materials-science/structural-loads-and-safety). |
| Combine independent uncertainties and read percentiles | `environmental-uncertainty-and-margins` | Taught in the lesson. Optional refresher: Probability, Statistics & Data Analysis [`variation-and-uncertainty`](#course/probability-statistics-data-analysis/variation-and-uncertainty). |

All refresher routes point to published lessons. The integration branch owns the optional overview links to Orbital Mechanics `space-environment`, Physics for Engineers `angular-momentum-and-gravity`, RF & Electromagnetic Engineering `electric-and-magnetic-fields` and Mechanical Engineering & Materials Science `structural-loads-and-safety`. The course manifest states the required entry skills and the lesson text provides refreshers at point of use. Spacecraft Systems Engineering and Space Mission Operations are Batch 16 siblings and appear as further study.

## Sources

Access date for every source: 11 December 2026 unless stated otherwise.

### Inspected primary sources

| Key | Citation | Topics supported |
| --- | --- | --- |
| ECSS | ECSS Secretariat, *ECSS-E-ST-10-04C Rev.1 Space engineering — Space environment*, 15 June 2020. [ecss.nl](https://ecss.nl/standard/ecss-e-st-10-04c-rev-1-space-environment-15-june-2020/). Full text inspected: clauses 4–11 and Annexes A–J, Tables 6-1 to 6-4, 8-1, 8-2, and Eq. E-2 in Annex E (§E.4). | Coverage map curriculum B. TSI 1361 W/m² (Table 6-2); reference F10.7 and Ap levels (Table 6-3); Kp–ap conversion (Table 6-1); NRLMSISE-00 required for density (7.2); worst-case GEO charging plasma (Table 8-1); solar wind mean and range (Table 8-2); L1 lead time 30–90 min (8.2.6); radiation belts 100–65 000 km and South Atlantic Anomaly (9.1.2.1); GCR flux of a few particles cm⁻² s⁻¹ and anticorrelation with activity (9.1.2.3); ion westward and electron eastward drift (5.1); magnetopause expression E-2; debris impact speeds 10 km/s LEO, 5 km/s GEO, 20 km/s meteoroids (10.2); nominal debris models without added margin (10.2.6); contamination interactions (11.2). |
| ASEN | University of Colorado Boulder, *ASEN 5335 Aerospace Environment, Fall 2023 syllabus*. [colorado.edu](https://www.colorado.edu/aerospace/sites/default/files/attached-files/asen_5335_fall_2023-syllabus.pdf). Modules 0–7 and reading list inspected. | Coverage map curriculum A. Reading list names Knipp (2011), Tascione (2010), Tribble (2003) and Pisacane (2016). |
| SWPC-scales | NOAA Space Weather Prediction Center, *NOAA Space Weather Scales*. [spaceweather.gov](https://www.spaceweather.gov/noaa-scales-explanation) | R1–R5 thresholds M1, M5, X1, X10, X20; S1–S5 at 10¹–10⁵ pfu ≥10 MeV; G1–G5 at Kp 5, 6, 7, 8 (including 9−), 9. |
| SWPC-F107 | NOAA SWPC, *F10.7 cm Radio Emissions*. [spaceweather.gov](https://www.spaceweather.gov/phenomena/f107-cm-radio-emissions) | 2800 MHz flux, 1 sfu = 10⁻²² W m⁻² Hz⁻¹, range from below 50 to above 300 sfu. |
| SWPC-xray | NOAA SWPC, *GOES X-ray Flux*. [spaceweather.gov](https://www.spaceweather.gov/products/goes-x-ray-flux) | 0.1–0.8 nm band used for flare class. |
| SWPC-CME | NOAA SWPC, *Coronal Mass Ejections*. [spaceweather.gov](https://www.spaceweather.gov/phenomena/coronal-mass-ejections) | Speeds from below 250 to near 3000 km/s; fastest arrival 15–18 h, slower ones several days. |
| SWPC-wind | NOAA SWPC, *Solar Wind*. [spaceweather.gov](https://www.spaceweather.gov/phenomena/solar-wind) | Slow wind about 400 km/s; coronal-hole streams 500–800 km/s. |
| SWPC-storm | NOAA SWPC, *Geomagnetic Storms*. [spaceweather.gov](https://www.spaceweather.gov/phenomena/geomagnetic-storms) | Southward IMF, CMEs and co-rotating interaction regions; Dst and Kp. |
| SWPC-SEP | NOAA SWPC, *Solar Radiation Storm*. [spaceweather.gov](https://www.spaceweather.gov/phenomena/solar-radiation-storm) | ≥10 MeV protons, 10 pfu threshold, polar access, damage to circuits. |
| SWPC-drag | NOAA Space Weather Prediction Center, *Satellite Drag*. [spaceweather.gov](https://www.spaceweather.gov/impacts/satellite-drag) | Drag in low Earth orbit and how solar and geomagnetic heating change density and orbital decay. |
| SWPC-G5 | NOAA SWPC, *G5 Conditions Observed*, 10 May 2024. [spaceweather.gov](https://www.spaceweather.gov/news/g5-conditions-observed) | Observation: G5 first observed 10 May 2024 18:54 EDT. |
| USGS-G5 | USGS Geomagnetism Program, *Space Weather Events of May 10, 2024*. [usgs.gov](https://www.usgs.gov/programs/geomagnetism/science/may-10-2024-magnetic-disturbance) | Previous G5 storm on 31 October 2003 (search summary of the page; see register). |
| SWPC-glossary | NOAA SWPC, *Space Weather Glossary*, radiation belts entry. [spaceweather.gov](https://www.spaceweather.gov/content/space-weather-glossary) | Belts roughly 1.2–6 Earth radii above the equator; inner-belt 10–50 MeV protons. |
| SWPC-Enlil | NOAA SWPC, *WSA-Enlil Solar Wind Prediction*. [spaceweather.gov](https://www.spaceweather.gov/products/wsa-enlil-solar-wind-prediction) | Physics-based heliosphere model with 1–4 day advance warning. |
| NASA-Sun | NASA Science, *Sun: Facts*. [science.nasa.gov](https://science.nasa.gov/sun/facts/) | Radius about 700 000 km, photosphere about 5500 °C, corona up to about 2 million °C, 150 million km distance, age 4.5 billion years. |
| NASA-max | NASA Science, *NASA, NOAA: Sun Reaches Maximum Phase in 11-Year Solar Cycle*, 15 October 2024. [science.nasa.gov](https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/) | Solar maximum period announced; Cycle 25 began December 2019; peak month identified only in hindsight (search summary). |
| NOAA-SOLAR1 | NOAA NESDIS, *SWFO-L1 press kit*. [nesdis.noaa.gov](https://www.nesdis.noaa.gov/our-satellites/future-programs/swfo/swfo-l1-press-kit) | Launched 24 September 2025 with IMAP; reached L1 on 23 January 2026; renamed SOLAR-1 (search summary). |
| ESA-Vigil | ESA, *Vigil*. [esa.int](https://www.esa.int/missions/about-us/directorates/operations/space-safety/vigil) | Fifth Lagrange point, planned launch 2031, in development. |
| NCEI-IGRF | NOAA NCEI, *International Geomagnetic Reference Field* and IGRF-14 coefficient file. [ncei.noaa.gov](https://www.ncei.noaa.gov/products/international-geomagnetic-reference-field), [igrf14coeffs.txt](https://www.ngdc.noaa.gov/IAGA/vmod/coeffs/igrf14coeffs.txt) | 2025 dipole coefficients g₁⁰ = −29 350.0, g₁¹ = −1410.3, h₁¹ = 4545.5 nT, giving \(B_0=29\,733\) nT and a 9.21° tilt. |
| NCEI-poles | NOAA NCEI, *Wandering of the Geomagnetic Poles*. [ncei.noaa.gov](https://www.ncei.noaa.gov/products/wandering-geomagnetic-poles) | Dipole axis inclined 9.21° (WMM2025). |
| Burton | UC Berkeley Space Sciences Laboratory, *Dst index estimate* (Burton, McPherron and Russell 1975 model). [ssl.berkeley.edu](https://sprg.ssl.berkeley.edu/dst_index/estimate.html) | \(d=-1.5\times10^{-3}\) nT s⁻¹ (mV/m)⁻¹, threshold 0.5 mV/m, \(a=3.6\times10^{-5}\) s⁻¹ (7.7 h), \(b=0.20\) nT (eV cm⁻³)^−½, \(c=20\) nT. |
| deGroh | de Groh, K. K. and Banks, B. A., *Space Environmental Exposure of the MISSE 9–15 Polymers and Composites Experiment 1–4*, NASA/TM-20240000755/REV1, April 2025. [NASA Technical Reports Server](https://ntrs.nasa.gov/citations/20240000755) (linked report PDF inspected) | Kapton H erosion yield 3.0 × 10⁻²⁴ cm³/atom, density 1.4273 g/cm³; AO most abundant species from 180 to 650 km; LEO threats list. |
| Klingenstein | Klingenstein, M. et al., *Annales Geophysicae* 43, 835 (2025). [angeo.copernicus.org](https://angeo.copernicus.org/articles/43/835/2025/) | Reproduces the Shue et al. (1998) standoff \(r_0=(10.22+1.29\tanh(0.184(B_z+8.14)))\,D_p^{-1/6.6}\) and flaring \(\alpha=(0.58-0.007B_z)(1+0.024\ln D_p)\), inspected in §1, Eqs. 2–3. |
| Riley | Riley, P. et al., *Forecasting the Arrival Time of Coronal Mass Ejections: Analysis of the CCMC CME Scoreboard*, Space Weather 16, 1245 (2018). [arXiv:1810.07289](https://arxiv.org/abs/1810.07289) | Best models: mean error −1 h, mean absolute error 13 h, standard deviation 15 h; typical mean errors within 10 h with standard deviations often above 20 h (author abstract inspected). |
| Fang | Fang, T.-W. et al., *Space Weather Environment During the SpaceX Starlink Satellite Loss in February 2022*, Space Weather (2022). [NOAA repository](https://repository.library.noaa.gov/view/noaa/53091) | Observation: 38 of 49 satellites launched 3 February 2022 lost after insertion during a geomagnetic disturbance, with enhanced density identified as the cause by the published study. NOAA repository description inspected. |
| GSFC-outgas | NASA GSFC, *Outgassing Database* and KSC preferred practice 1410. [etd.gsfc.nasa.gov](https://etd.gsfc.nasa.gov/capabilities/outgassing-database/), [extapps.ksc.nasa.gov](https://extapps.ksc.nasa.gov/Reliability/Documents/Preferred_Practices/1410.pdf) | ASTM E595 screening at TML < 1.0 % and CVCM < 0.10 %, 125 °C for 24 h with a 25 °C collector (search summary). |
| NASA-GCR | NASA GSFC Imagine the Universe, *Cosmic Rays*. [imagine.gsfc.nasa.gov](https://imagine.gsfc.nasa.gov/science/toolbox/cosmic_rays1.html) | About 90 % protons, 9 % helium, 1 % heavier nuclei by number (search summary). |
| FCC | US Federal Register 89 (154), *Space Innovation; Mitigation of Orbital Debris in the New Space Age*, 9 August 2024; FCC 22-74. [govinfo.gov](https://www.govinfo.gov/content/pkg/FR-2024-08-09/html/2024-17093.htm) | Five-year post-mission disposal for FCC-authorized spacecraft ending below 2000 km (adopted 29 September 2022). |
| pymsis | Lucas, G. et al., *pymsis 0.13.0* (NRLMSIS 2.1 wrapper) and Emmert, J. T. et al., *NRLMSIS 2.0*, Earth and Space Science 8 (2021). [pymsis docs](https://swxtrec.github.io/pymsis/), [doi:10.1029/2020EA001321](https://doi.org/10.1029/2020EA001321) | The paper documents the preceding 2.0 model. The frozen density and atomic-oxygen table was regenerated locally with pymsis and NRLMSIS 2.1 (script below). |
| NASA-HDBK-4002B | NASA, *Mitigating In-Space Charging Effects*. [NASA Standards](https://standards.nasa.gov/standard/nasa/nasa-hdbk-4002) | Surface and internal charging mechanisms and mitigation, read with ECSS §8.2.5. |
| NASA avionics | NASA Small Spacecraft Technology, *Small Spacecraft Avionics*, §8.2.1. [NASA](https://www.nasa.gov/smallsat-institute/sst-soa/small-spacecraft-avionics/) | Cumulative dose, displacement damage and single-event outcomes in electronics. |
| NASA thermal | NASA Small Spacecraft Technology, *Thermal Control*, §§7.1–7.2. [NASA](https://www.nasa.gov/smallsat-institute/sst-soa/thermal-control/) | Heat balance, optical properties, coatings and small spacecraft thermal response. |
| IRENE | AFRL, *International Radiation Environment Near Earth (IRENE)*. [Model documentation](https://www.vdl.afrl.af.mil/programs/ae9ap9/) | Empirical trapped-particle spectra and statistical uncertainty. Solar particles require separate modelling. |
| Belt slot | Fung, S. F., Shao, X., and Tan, L. C., *Long-Term Variations of the Electron Slot Region and Global Radiation Belt Structure*. [NASA Technical Reports Server](https://ntrs.nasa.gov/api/citations/20060004825/downloads/20060004825.pdf), abstract and introduction. | Observed shifts in the quiet-time slot. The figure uses a representative crossing near \(L=2.5\). |
| ESA TEC | Sanz Subirana et al., *Ionospheric Delay*. [ESA Navipedia](https://gssc.esa.int/navipedia/index.php/Ionospheric_Delay) | First-order group delay, electron content and frequency dependence. |
| ESA debris | European Space Agency, *Space debris by the numbers*. [ESA](https://www.esa.int/articles/space-debris-by-the-numbers) | Counts of catalogued objects and statistical population estimates. |
| Debris models | ESA [Space Debris User Portal](https://sdup.esoc.esa.int/) and NASA [Orbital Debris Program Office, Modeling](https://orbitaldebris.jsc.nasa.gov/modeling/) | Statistical flux sources for micro-particle exposure. |
| GEVS | NASA GSFC, *General Environmental Verification Standard*. [NASA Standards](https://standards.nasa.gov/standard/gsfc/gsfc-std-7000) | Environmental verification framework, used with mission-specific conditions. |

Sources marked "search summary" were confirmed through a search result or abstract rather than a full read of the primary page. The register below records that status.

### Cited, not retrieved

These references are named for context or further study. Their specific numbers are not taught unless they also appear in an inspected source.

- Tribble, A. C., *The Space Environment: Implications for Spacecraft Design*, Princeton University Press (2003), ISBN 9780691102993. [press.princeton.edu](https://press.princeton.edu/books/paperback/9780691102993/the-space-environment) — publisher page inspected; contents not retrieved.
- Knipp, D. J., *Understanding Space Weather and the Physics Behind It*, McGraw-Hill (2011).
- Shue, J.-H. et al., Magnetopause location under extreme solar wind conditions, *J. Geophys. Res.* 103, 17691 (1998). [doi:10.1029/98JA01103](https://doi.org/10.1029/98JA01103)
- Burton, R. K., McPherron, R. L. and Russell, C. T., An empirical relationship between interplanetary conditions and Dst, *J. Geophys. Res.* 80, 4204 (1975). [OSTI record](https://www.osti.gov/biblio/4107184)
- Gonzalez, W. D. et al., What is a geomagnetic storm?, *J. Geophys. Res.* 99, 5771 (1994). Dst thresholds of −50, −100 and −250 nT confirmed only through a secondary summary.
- O'Brien, T. P. and McPherron, R. L., An empirical phase space analysis of ring current dynamics, *J. Geophys. Res.* 105, 7707 (2000). Named as a refinement; its coefficients are not used.
- Dessler, A. J. and Parker, E. N. (1959) and Sckopke, N. (1966): ring-current energy and Dst. The course derives the proportionality itself and labels it a physics estimate.
- ISO 24113:2023, *Space systems — Space debris mitigation requirements*, and the IADC Space Debris Mitigation Guidelines.

## Coverage map

Curriculum A is the CU Boulder ASEN 5335 module list. Curriculum B is the ECSS-E-ST-10-04C Rev.1 clause list. Curriculum C is the Batch 16 authorization topic list for Course 3, which every row also satisfies.

| Topic | Reference | Destination |
| --- | --- | --- |
| Course framing: environment, effects and design | A module 0; B clause 1 | `space-environment-introduction`, `drivers-environments-and-effects` |
| Models, observations and environment specifications | B clauses 4–11 "requirements for model selection" | `observations-models-and-decisions`, `environment-specification` |
| Solar structure and dynamics | A module 1; C "solar structure and activity" | `solar-structure-and-radiation` |
| Total and spectral solar irradiance, solar indices | B clause 6, Tables 6-2, 6-3 | `solar-structure-and-radiation`, `sunspots-and-the-solar-cycle` |
| Solar cycle and variability | A module 1; B Annex A; C | `sunspots-and-the-solar-cycle` |
| Solar flares | A module 1; C | `flares-and-radio-blackouts` |
| Solar wind and IMF | A module 1; B 8.2.6, Table 8-2; C | `solar-wind-and-imf` |
| Coronal mass ejections | A module 1; C | `coronal-mass-ejections` |
| Solar energetic particles | A module 5; B 9.1.2.2, Annex B ESP; C | `energetic-particles-and-cosmic-rays` |
| Galactic cosmic rays | A module 5; B 9.1.2.3; C | `energetic-particles-and-cosmic-rays` |
| Space plasma fundamentals | A modules 3–4; B clause 8; C | `plasma-fundamentals` |
| Charged particle motion | A module 5; C | `gyration-and-pitch-angle`, `magnetic-mirrors-and-loss-cones`, `drift-shells-and-trapping` |
| Geomagnetic field, IGRF, B and L coordinates | A module 4; B clause 5, Annex E.5 | `geomagnetic-dipole-and-l-shells` |
| Magnetosphere structure and magnetopause | A module 4; B Annex E.4; C | `magnetosphere-introduction`, `magnetopause-and-pressure-balance` |
| Solar wind–magnetosphere coupling | A module 4 | `reconnection-and-energy-input` |
| Geomagnetic indices and storms | B 6.1 indices, Table 6-1; C | `geomagnetic-storms-and-indices` |
| Radiation belts and South Atlantic Anomaly | A module 5; B 9.1.2.1, 9.2.1; C | `radiation-belts-and-the-south-atlantic-anomaly` |
| Neutral atmosphere structure | A module 2; B clause 7 | `upper-atmosphere-introduction`, `thermosphere-structure-and-scale-height` |
| Thermospheric variability | A module 2; B 7.2, Table 6-4; C | `thermospheric-variability` |
| Atmospheric density and orbital drag | A module 2; B 7.1; C | `drag-and-orbital-decay` |
| Ionosphere | A module 3; B 8.2.3 (IRI); C | `ionosphere-and-radio-propagation` |
| Radiation dose, fluence and shielding | A module 5; B 9.3 | `fluence-dose-and-shielding` |
| Total ionizing dose and displacement damage | C | `total-ionizing-dose-and-displacement-damage` |
| Single-event effects | C | `single-event-effects` |
| Spacecraft charging (surface and internal) | B 8.2.5, Table 8-1, Annex I.1.6; C | `spacecraft-charging` |
| Vacuum and outgassing, contamination | B clause 11; C | `vacuum-outgassing-and-contamination` |
| Atomic oxygen | B 7.1, 11.2; C | `atomic-oxygen-and-ultraviolet` |
| Ultraviolet exposure | B 11.2; C | `atomic-oxygen-and-ultraviolet` |
| Thermal cycling and material degradation | C | `thermal-cycling-and-material-degradation` |
| Micrometeoroids and orbital debris | A module 6; B clause 10; C | `meteoroid-and-debris-flux`, `impact-protection-and-debris-mitigation` |
| Environmental effects across orbital regimes | C | `environments-across-orbital-regimes` |
| Space weather observations and forecasting | A missions list; C | `space-weather-observing-system`, `forecast-models-and-skill` |
| Environmental modelling and uncertainty | B "tailoring guidelines"; C | `environmental-uncertainty-and-margins` |
| Spacecraft environmental qualification | C | `environment-specification`, `environmental-testing-and-evidence`, `kittiwake-exposure-review` |
| Gravity field models | B clause 4 | deferred: taught in Orbital Mechanics `oblateness-and-node-drift` |
| Comparative planetary environments (Mars, Jupiter) | A module 7 | deferred: see Future candidates |
| Earth albedo and outgoing infrared radiation | B 6.1, Annex F | deferred: thermal balance belongs to Spacecraft Systems Engineering |
| Neutral winds (HWM) | B 7.2.3 | deferred: named in `thermospheric-variability` only |
| Human radiation dosimetry | B 9.1 (humans in space) | deferred: see Future candidates |

## Outline

Every unit opens with an explanation-only introduction (`intro: true`, `questions: []`). The first practice lesson in each unit lists that introduction in `prerequisites`. Each practice lesson has a worked example that differs from its revealable practice, at least one revealable transfer question and one scored check. Each unit closes with a scored review whose items link back to the lessons.

### Group 1 · The Sun and the heliosphere (`sun-and-heliosphere`)

Follow energy and matter from the Sun to near-Earth space.

**Unit 1 · Space environment orientation (`environment-orientation`)** — review `orientation-review`

1. `space-environment-introduction` *Explanation only.* "What does a spacecraft meet after launch?" Kittiwake leaves the rideshare adapter. Names drivers, environments, effects and decisions. Terms: space environment, space weather. Figure: driver-to-decision chain.
2. `drivers-environments-and-effects` "Drivers, environments and effects." Opening: one solar event produces four different problems on Kittiwake. Concepts: the four drivers; particle energy in eV; flux and fluence. Terms: electronvolt, flux, fluence. Prerequisite: introduction. Figure: four parallel paths from the Sun.
3. `observations-models-and-decisions` "Observations, models and decisions." Opening: three different numbers for the same density. Concepts: provenance classes; model inputs and validity ranges; margins as decisions. Terms: empirical model, physics-based model, margin. Figure: provenance triad.

**Unit 2 · Solar structure and activity (`solar-activity`)** — review `solar-activity-review`

4. `solar-activity-introduction` *Explanation only.* "Why does the Sun's output change?" Terms: photosphere, corona, sunspot.
5. `solar-structure-and-radiation` "Solar structure and radiant output." Opening: Kittiwake's solar array and the 1361 W/m² standard value. Concepts: layers; inverse square; spectral variability larger in EUV and X-ray. Terms: total solar irradiance, extreme ultraviolet. Figure: layered Sun.
6. `sunspots-and-the-solar-cycle` "Sunspots, magnetic activity and the solar cycle." Opening: choosing a launch year for a drag-sensitive orbit. Concepts: sunspot number, 11- and 22-year cycles, F10.7 in sfu, Cycle 25. Terms: solar cycle, F10.7, solar flux unit. Figure: schematic activity peaks and polarity reversal.
7. `flares-and-radio-blackouts` "Solar flares and radio blackouts." Opening: an M5 flare during a ground pass. Concepts: GOES class scale, R scale, light-time and D-region absorption. Terms: flare, X-ray class, radio blackout. Figure: logarithmic class ladder.

**Unit 3 · Solar wind, eruptions and energetic particles (`solar-wind-and-eruptions`)** — review `solar-wind-review`

8. `solar-wind-introduction` *Explanation only.* "What fills the space between the Sun and Earth?" Terms: solar wind, interplanetary magnetic field (IMF).
9. `solar-wind-and-imf` "The solar wind and interplanetary magnetic field." Concepts: ECSS mean and range, dynamic pressure, transit time, Parker spiral, high-speed streams. Terms: dynamic pressure, Parker spiral, co-rotating interaction region. Figure: spiral.
10. `coronal-mass-ejections` "Coronal mass ejections and their arrival." Concepts: speeds, structure, Bz orientation, arrival estimate and its uncertainty. Terms: CME, sheath, magnetic cloud. Figure: CME anatomy.
11. `energetic-particles-and-cosmic-rays` "Solar energetic particles and galactic cosmic rays." Concepts: SEP origins and S scale, GCR composition and modulation, geomagnetic shielding. Terms: SEP event, pfu, GCR, solar modulation. Figure: particle source comparison.

### Group 2 · Plasma, particles and geospace (`geospace`)

Explain how charged particles move and how Earth's field organises them.

**Unit 4 · Space plasma and charged-particle motion (`plasma-and-particle-motion`)** — review `particle-motion-review`

12. `plasma-and-particles-introduction` *Explanation only.* "How does a magnetic field steer a particle?" Reminds learners of the Lorentz force with a link to RF `electric-and-magnetic-fields`.
13. `plasma-fundamentals` "Plasma density, temperature and shielding." Concepts: quasi-neutrality, temperature in eV, Debye length, plasma frequency, plasma beta and frozen-in field. Terms: plasma, Debye length, plasma frequency, plasma beta.
14. `gyration-and-pitch-angle` "Gyration, gyroradius and pitch angle." Concepts: Lorentz factor bridge, gyroradius, gyrofrequency, pitch angle. Lab `particle-motion` (uniform field). Prerequisite: introduction.
15. `magnetic-mirrors-and-loss-cones` "Magnetic mirrors and the loss cone." Concepts: first adiabatic invariant, mirror condition, L as the equator-crossing distance in Earth radii, loss cone. Lab `particle-motion` (dipole bounce).
16. `drift-shells-and-trapping` "Bounce, drift and trapped populations." Concepts: time-scale hierarchy, gradient-curvature drift and its direction, drift period, ring current. Lab `particle-motion` (dipole drift). Figure: gyration, bounce and projected drift.

**Unit 5 · Earth's magnetosphere (`magnetosphere`)** — review `magnetosphere-review`

17. `magnetosphere-introduction` *Explanation only.* "Where does Earth's magnetic shield end?" Figure: magnetosphere regions.
18. `geomagnetic-dipole-and-l-shells` "The geomagnetic dipole and L-shells." Concepts: IGRF dipole strength and tilt, field magnitude with radius and latitude, L-shell, offset and South Atlantic Anomaly. Terms: IGRF, L-shell, magnetic latitude. Figure: dipole field lines.
19. `magnetopause-and-pressure-balance` "The magnetopause and pressure balance." Concepts: pressure balance estimate, ECSS expression, Shue empirical model, GEO exposure. Lab `magnetosphere` (standoff).
20. `reconnection-and-energy-input` "Reconnection and energy input." Concepts: southward IMF, Dungey cycle, convection electric field, substorms and aurora. Terms: reconnection, substorm, auroral oval. Figure: Dungey cycle.

**Unit 6 · Geomagnetic storms and radiation belts (`storms-and-radiation-belts`)** — review `storms-review`

21. `storms-introduction` *Explanation only.* "What happens to geospace during a storm?"
22. `geomagnetic-storms-and-indices` "Geomagnetic storms and their indices." Concepts: Kp, ap and the G scale, Dst and storm phases, ring-current energy, Burton model. Lab `magnetosphere` (storm). Prerequisite: introduction.
23. `radiation-belts-and-the-south-atlantic-anomaly` "Radiation belts and the South Atlantic Anomaly." Concepts: belt structure, sources and losses, storm-time variability, AE8/AP8 and AE9/AP9 models, LEO passes through the anomaly. Figure: representative dipole lines through the belts and slot.

### Group 3 · Atmosphere, radiation and materials effects (`exposure-and-effects`)

Turn environments into exposure for the Kittiwake design.

**Unit 7 · Thermosphere, ionosphere and drag (`upper-atmosphere`)** — review `upper-atmosphere-review`

24. `upper-atmosphere-introduction` *Explanation only.* "Why does an orbit decay faster at solar maximum?" Figure: cool and warm neutral-density profiles and a sensitivity band.
25. `thermosphere-structure-and-scale-height` "Thermosphere structure and scale height." Concepts: hydrostatic balance, scale height, composition change with height, exospheric temperature. Lab `drag-decay` (profiles).
26. `thermospheric-variability` "Solar and geomagnetic density variability." Concepts: EUV heating, storm Joule heating, model inputs F10.7, F10.7 81-day mean and Ap, the February 2022 Starlink loss. Terms: Joule heating, NRLMSIS.
27. `drag-and-orbital-decay` "Drag, ballistic coefficient and orbital decay." Concepts: decay rate for a circular orbit, lifetime integration, attitude and area. Lab `drag-decay` (lifetime).
28. `ionosphere-and-radio-propagation` "The ionosphere and radio propagation." Concepts: layers, critical frequency, total electron content and group delay, scintillation. Terms: TEC, TECU, scintillation. Figure: ionosphere layers.

**Unit 8 · Radiation effects on electronics (`radiation-effects`)** — review `radiation-effects-review`

29. `radiation-effects-introduction` *Explanation only.* "How can one particle reset a computer?"
30. `fluence-dose-and-shielding` "Fluence, dose and shielding." Concepts: absorbed dose, stopping and range, areal density, dose–depth curves. Lab `exposure` (dose).
31. `total-ionizing-dose-and-displacement-damage` "Total ionizing dose and displacement damage." Concepts: oxide trapped charge, rate effects, displacement damage in solar cells and detectors, radiation design margin. Terms: TID, RDM, NIEL.
32. `single-event-effects` "Single-event effects." Concepts: LET, critical charge, effect types, Weibull cross-section and rate, mitigation. Lab `exposure` (SEE). Figure: charge track.

**Unit 9 · Charging, vacuum and materials (`surface-and-materials`)** — review `materials-review`

33. `materials-introduction` *Explanation only.* "What wears a spacecraft's surfaces?"
34. `spacecraft-charging` "Surface and internal charging." Concepts: current balance, eclipse charging at GEO, differential charging and discharge, internal charging field and leakage time constant. Figure: surface versus internal charging.
35. `vacuum-outgassing-and-contamination` "Vacuum, outgassing and contamination." Concepts: free-molecular flow, outgassing screening, contamination of optics, cold welding. Figure: contamination path.
36. `atomic-oxygen-and-ultraviolet` "Atomic oxygen and ultraviolet exposure." Concepts: AO flux and fluence from the density table, erosion yield, UV darkening and equilibrium temperature. Lab `exposure` (AO).
37. `thermal-cycling-and-material-degradation` "Thermal cycling and material degradation." Concepts: cycle count, constrained thermal stress, combined effects. Figure: mismatch joint.

**Unit 10 · Meteoroids and orbital debris (`meteoroids-and-debris`)** — review `debris-review`

38. `debris-introduction` *Explanation only.* "What is the chance of being hit?"
39. `meteoroid-and-debris-flux` "Meteoroid and debris flux." Concepts: populations, speeds, flux and Poisson probability, MASTER and ORDEM.
40. `impact-protection-and-debris-mitigation` "Impact protection and debris mitigation." Concepts: impact energy, Whipple shield, disposal rules. Figure: shield.

### Group 4 · Forecasting, uncertainty and qualification (`forecasting-and-qualification`)

Use observations and models with their uncertainty to specify and verify a design.

**Unit 11 · Space weather forecasting and uncertainty (`forecasting-and-uncertainty`)** — review `forecasting-review`

41. `forecasting-introduction` *Explanation only.* "How far ahead can we see a storm?" Figure: observing chain from Sun to L1 to Earth.
42. `space-weather-observing-system` "The space weather observing system." Concepts: solar imagers and coronagraphs, GOES, L1 monitors and lead time, ground magnetometers, L5. Prerequisite: introduction.
43. `forecast-models-and-skill` "Forecast models and their skill." Concepts: model classes, watches and warnings, bias, mean absolute error and spread. Lab `uncertainty` (CME arrival).
44. `environmental-uncertainty-and-margins` "Environmental uncertainty, ensembles and margins." Concepts: input distributions, Monte Carlo propagation, percentiles, confidence-level models, decision thresholds. Lab `uncertainty` (lifetime).

**Unit 12 · Environment specification and qualification (`environmental-qualification`)** — review `qualification-review`

45. `qualification-introduction` *Explanation only.* "How do we show a design will survive?"
46. `environments-across-orbital-regimes` "Environments across orbital regimes." Concepts: LEO, polar LEO, MEO, GEO, HEO and interplanetary hazards. Lab `exposure` (regimes). Prerequisite: introduction. Figure: qualitative hazard screening by orbit.
47. `environment-specification` "Writing an environment specification." Concepts: phases and durations, model choices, margins, handoffs to subsystems and operations. Figure: specification flow.
48. `environmental-testing-and-evidence` "Environmental testing and evidence." Concepts: radiation tests, thermal vacuum and cycling, charging and AO tests, flight evidence, test limits.
49. `kittiwake-exposure-review` "Review Kittiwake's exposure." Integrates the course into an orbit recommendation.

**Capstone** `kittiwake-capstone`: compare orbits A and B with reproducible lab settings, document provenance classes and recommend an orbit with margins.

## Labs

All labs use React views over pure course-specific functions. Native controls precede plots. Metric labels identify physical relationships, synthetic or empirical estimates, sensitivity ranges and decision thresholds. The exact-value tables can be opened and scrolled by keyboard.

| Lab ID | Views | Controls and model limits |
| --- | --- | --- |
| particle-motion | Uniform gyration, dipole mirror and equatorial drift | Species, energy, pitch, field or shell. Centred dipole and 100 km loss boundary. Uniform traces use Boris integration. Bounce uses the adiabatic mirror and field-ratio sensitivity. The proton drift trace is bounded at 60,000 steps, and electron drift uses the analytical estimate. Finite gyro-orbits and launch phase can differ from the guiding-centre estimate. |
| magnetosphere | Standoff and storm | Standoff varies density, speed, north–south field and a separately entered synthetic Kp. The readouts compare the dipole balance, ECSS pressure-only fit and Shue fit, which has a ±0.8 Earth-radius sensitivity band. Storm mode varies speed, cloud field and duration in the Burton model. The NOAA scale gives independent reference thresholds. |
| drag-decay | Density profiles and circular lifetime | Quiet, moderate and active table cases, a lifetime cycle option, altitude, ballistic coefficient and density factor. Log-density interpolation uses synthetic activity nodes and frozen global means for one date. It omits local time and seasonal variation. Lifetime stops at 150 km or the 100-year horizon. |
| exposure | Dose, single-event effects, oxygen erosion and orbital regimes | Compare shielding thickness, exposure time, rating and design factor. The nominal curve, factor-of-two model sensitivity and chosen design allowance have distinct encodings. Other views vary the device threshold, atomic oxygen ram fraction, altitude and solar activity. Highly elliptical exposure uses qualitative guidance for time-resolved analysis. |
| uncertainty | Arrival and lifetime ensembles | Seed, threshold, mean speed and speed spread, or start altitude and ballistic-coefficient spread. Arrival uses constant speed. Lifetime holds sampled activity fixed in the lab and records horizon-censored runs. The pure cycle option uses sampled F10.7 as the cycle centre, with bounded amplitude and a random phase. |

### NRLMSIS table generator

```python
# pymsis 0.13.0, NRLMSIS 2.1. Writes the global-mean table used by labs/msis-table.js.
import json, numpy as np, pymsis
date = np.datetime64('2026-03-20T12:00')
lats = np.arange(-87.5, 90, 5.0); lons = np.arange(0, 360, 15.0)
w = np.cos(np.radians(lats))
alts = list(range(150, 801, 25))
F = [65, 100, 140, 190, 250]; AP = [0, 7, 15, 45, 100, 240]
def avg(a): return (a * w[None, :, None]).sum(axis=(0, 1)) / (w.sum() * len(lons))
rho, ox = [], []
for f in F:
    rr, oo = [], []
    for ap in AP:
        out = np.squeeze(pymsis.calculate(date, lons, lats, alts, f107s=[f], f107as=[f], aps=[[ap] * 7]))
        rr.append([float(f'{v:.4g}') for v in avg(out[..., pymsis.Variable.MASS_DENSITY])])
        oo.append([float(f'{v:.4g}') for v in avg(out[..., pymsis.Variable.O])])
    rho.append(rr); ox.append(oo)
print(json.dumps({'altitudesKm': alts, 'f107': F, 'ap': AP, 'massDensity': rho, 'oxygen': ox}))
```

ECSS-E-ST-10-04C Rev.1 §7.2 names NRLMSISE-00. NRLMSIS 2.x is its successor. The lessons note that a specification must name the model version it uses.

## Static figures

The 24 lesson illustrations use StaticFigure. The core set covers the Sun–magnetosphere geometry with geostationary radius, dipole geometry and the three particle time scales, thermospheric density and material exposure, and a labelled LEO through highly elliptical hazard matrix. Supporting figures show the driver chain, provenance, solar layers, cycle, flare class ladder, Parker spiral, ejection anatomy, particle sources, reconnection, the ionosphere, charge deposition, contamination, thermal cycling, an impact bumper, the observing chain and specification handoff. The scale-height lesson uses the interactive density profiles for its quantitative comparison.

## Technical verification register

Witnesses are computed from stated inputs in `test/space-environment-space-weather.test.js`, independently of the lab code where marked.

| Claim or model | Witness | Status |
| --- | --- | --- |
| IGRF-14 2025 dipole | \(B_0=\sqrt{29350^2+1410.3^2+4545.5^2}=29\,733\) nT, tilt \(\arccos(29350/29733)=9.21°\) | Hand calculation from coefficient file; constant in models |
| Pressure-balance standoff | \(n=5\) cm⁻³, \(v=400\) km/s → 1.34 nPa, 10.08 \(R_E\) with \(f=2\) | Test |
| ECSS Eq. E-2 | 8 cm⁻³, 450 km/s → 9.91 \(R_E\) (ECSS text: about 10) | Test |
| Shue et al. standoff | \(B_z=0\), 1.34 nPa → 10.9 \(R_E\) | Test |
| Burton Dst | Constant driving: analytic \(Dst^*(t)=Q\tau(1-e^{-t/\tau})\) matches the integrator within 0.5 nT | Test |
| Gyroradius | 10 keV proton, 100 nT: 144 km; 1 MeV electron, 100 nT: 47.43 km | Test, independent formula |
| Mirror latitude | \(\alpha_{eq}=30°\): solve \(\cos^6\lambda=\sin^2\alpha\sqrt{1+3\sin^2\lambda}\), 33.15349°. The 100 keV proton trace at L = 4 reaches 32.79°, within 0.5°. At 10 MeV the trace reaches 29.78° because the gyroradius and launch phase affect the orbit. | Analytical and bounded-trace tests |
| Drift period | 10 MeV proton, L = 4, equatorial: formula \(T_d=4\pi qB_0R_E^2/(3Lpv)\) agrees with Boris within 5 % | Test |
| Energy conservation | Boris kinetic energy constant to 10⁻⁹ relative | Test |
| Debye length and plasma frequency | \(n=10^{12}\) m⁻³: 8.98 MHz; 1 eV and 10⁶ m⁻³: 7.43 m | Test |
| Density table | Table nodes reproduce pymsis output; 400 km, F10.7 = 140, Ap = 15: 4.02 × 10⁻¹² kg/m³; active-to-quiet ratio at 400 km about 24.1 | Generated; test checks nodes and monotonicity |
| Decay integrator | Exponential atmosphere with constant scale height: analytic lifetime matches integrator within 1 % | Test |
| AO erosion | At 400 km, F10.7 = 140 and ap = 15, oxygen density is 1.342 × 10¹⁴ atoms/m³ and ram flux at 7.6 km/s is 1.02 × 10¹⁴ atoms/(cm² s). One ram-facing year gives 96.6 µm recession for Kapton H at 3.0 × 10⁻²⁴ cm³/atom. | Test |
| Poisson impact | \(P=1-e^{-FAt}\) small-value limit equals \(FAt\) | Test |
| Weibull SEE rate | Below threshold gives zero; saturates at \(\sigma_{sat}\) | Test |
| Monte Carlo | Fixed seed reproduces samples, zero spread equals deterministic value for constant activity, percentiles are ordered and the cycle ensemble responds to the sampled activity centre. | Test |
| Censoring and endpoints | A 5-year cap at 700 km, 100 kg/m², 65 sfu, ap 0 and 5 km steps advances only 0.422 km at the first midpoint rate. Zero-field free flight, stationary particles and zero pitch also have finite trajectories. | Test |
| CME transit | 1.496 × 10⁸ km at 1000 km/s → 41.6 h | Test |
| L1 lead time | 1.5 × 10⁶ km at 400 and 800 km/s → 62.5 and 31.3 min (ECSS: 30–90 min) | Test |

## Misconceptions addressed

| Misconception | Lesson that corrects it |
| --- | --- |
| Space is empty, so nothing acts on a spacecraft | `space-environment-introduction`, `plasma-fundamentals` |
| A model output is a measurement | `observations-models-and-decisions` |
| The Sun's total output changes a lot over the cycle | `solar-structure-and-radiation` |
| A flare and a CME are the same event | `coronal-mass-ejections` |
| A fast CME always causes a large storm | `coronal-mass-ejections`, `reconnection-and-energy-input` |
| Particles follow field lines exactly | `drift-shells-and-trapping` |
| Electrons and protons drift the same way | `drift-shells-and-trapping` |
| Higher orbits always mean more radiation | `environments-across-orbital-regimes` |
| Passing a TID test also covers single events | `total-ionizing-dose-and-displacement-damage`, `single-event-effects` |
| Thicker shielding always helps | `fluence-dose-and-shielding` |
| A storm raises density by a few per cent | `thermospheric-variability` |
| A single lifetime number is the prediction | `environmental-uncertainty-and-margins` |
| Debris flux models include margin | `meteoroid-and-debris-flux` |

## Assessment strategy

- One scored check per practice lesson tests the lesson's main skill with a plausible distractor drawn from a listed misconception.
- Twelve unit reviews, four items each, connect lessons within the unit and link each item to its lesson.
- The capstone has six scored items and a project task. Learners compare orbits A and B using lab settings they record, label each number with its provenance class, apply margins and recommend an orbit. Criteria check reproducibility, provenance, margins, uncertainty and handoffs.
- Key positions vary across items. Choices are similar in length and structure.

## Symbols

| Symbol | Meaning | Unit |
| --- | --- | --- |
| \(\phi\), \(\Phi\), \(t\) | Particle flux; fluence; elapsed time | particles/(cm² s); particles/cm²; s (years in the impact model) |
| \(S\), \(S_1\), \(d\) | Total irradiance; irradiance at one astronomical unit; distance from the Sun | W/m²; W/m²; astronomical units |
| \(P_{dyn}\), \(n\), \(m_p\), \(v\) | Solar-wind dynamic pressure; proton number density; proton mass; wind speed | Pa (nPa); m⁻³; kg; m/s |
| \(n_e\), \(T_e\), \(m_e\), \(q\) | Electron number density, temperature and mass; particle charge (magnitude in the plasma-frequency formula) | m⁻³; K; kg; C |
| \(\lambda _D\), \(f_p\), \(\epsilon _0\), \(k\) | Debye length; electron plasma frequency; vacuum permittivity; Boltzmann’s constant | m; Hz; F/m; J/K |
| \(r_g\), \(f_g\), \(p\), \(\gamma\), \(\alpha\) | Gyroradius; gyrofrequency; momentum; Lorentz factor; pitch angle | m; Hz; kg m/s; —; ° |
| \(B\), \(B_0\), \(B_m\), \(B_{eq}\) | Magnetic flux density; equatorial surface dipole field; mirror field; field at the shell’s equatorial crossing | T (nT) |
| \(r\), \(R_E\), \(L\), \(\lambda\), \(\alpha _{eq}\) | Radius from Earth’s centre; Earth radius (6,371 km); equator-crossing radius divided by Earth radius; magnetic latitude; equatorial pitch angle | m; m; —; °; ° |
| \(r_{mp}\), \(\mu _0\) | Sunward magnetopause standoff distance; vacuum permeability | m (shown in Earth radii in the lab); N/A² |
| \(H\), \(T\), \(m\), \(g\) | Scale height; neutral gas temperature; particle mass (spacecraft mass in drag); gravitational acceleration | m; K; kg; m/s² |
| \(C_D\), \(A\), \(C_b\) | Drag coefficient; projected area (effective encounter area for impacts); ballistic coefficient \(m/(C_DA)\) | —; m²; kg/m² |
| \(a\), \(\rho\), \(\mu\) | Circular orbital radius; neutral mass density; Earth’s gravitational parameter | m; kg/m³; m³/s² |
| \(\Delta s\), \(N_e\), \(f\) | Excess group path; electron column density; radio frequency | m; electrons/m²; Hz |
| \(E_s\), \(J\), \(\rho _e\), \(\epsilon\), \(\tau\) | Steady electric field; deposition current density; electrical resistivity; material permittivity; leakage time constant | V/m; A/m²; Ω m; F/m; s |
| \(\sigma _{\mathrm{th}}\), \(E\), \(\Delta\alpha _{\mathrm{th}}\), \(\Delta T\) | Uniaxial thermal stress; Young’s modulus; thermal expansion mismatch; temperature change | Pa; Pa; K⁻¹; K |
| \(\bar{N}\), \(F\), \(e\) | Expected number of impacts; impact flux; base of the natural logarithm | —; particles/(m² year); — |

In the model verification above, \(\sigma _{sat}\) is the saturation cross-section for a single-event effect (cm² per device). The Burton storm equation uses \(\tau\) for storm recovery time in hours. The Shue fit uses \(\alpha\) for its dimensionless flaring exponent, and the standoff witness uses \(f\) for the dimensionless magnetic compression factor.

## Visual direction

The course follows the [Batch 16 visual design](batch-16/visual-design.md#4-course-3--space-environment--space-weather-space-environment-space-weather) with shared StaticFigure, LabCard and PlotKit primitives. Solid reference lines, dashed model estimates and dotted bounds carry meaning beyond colour. Thresholds are labelled with their decision rule. The frozen MSIS table replaces the proposed single-exponential drag profile and retains the planned 150 km stop. Sensitivity bands illustrate the effect of bounded inputs. They carry no statistical confidence level unless shown as ensemble percentiles. The course uses an equatorial dipole strength of 29,733 nT from the IGRF-14 2025 coefficients and a mean Earth radius of 6,371 km.

## Future candidates

- Comparative planetary environments (Mars, Jupiter, Moon surface), from ASEN 5335 module 7.
- Human radiation dosimetry and crew protection.
- Radiation transport and charging simulation with SPENVIS, OLTARIS or SPIS.
- Thermospheric neutral winds and satellite drag inversion.
- Ionospheric corrections for satellite navigation (owned by Satellite Navigation & Precision Timing).
- Data assimilation for space weather models.

## Excluded topics

- Nuclear-detonation radiation environments and their effects on spacecraft (weapon effects).
- Radiation hardening of defence systems and hardness assurance for weapon platforms.
- Deliberate interference with spacecraft, including directed-energy and anti-satellite effects.

## Review record

Gemini 4 Neon independently reviewed the recovered pure models on 11 December 2026 (review commit 5af7352c in the integration checkout). The course workstream addressed SE-1 through SE-3 with the focused Node suite, corrected gyro and mirror witnesses, explicit finite-gyroradius caveats, finite degenerate traces, an interpolated lifetime time cap and cycle sampling that retains solar activity variation. The integration lead retained the remaining review findings.

The author checked all 49 lessons against the sequence, plain-English standard and source map. The integration change `cda28155` covered the remaining SE-4 and SE-5 model findings. The independent full-course instructional and technical review at `9a8bb291` identified SER-1 through SER-9. The follow-up corrected figure geometry and meaning, exposed all three standoff distances, improved first-use explanations and choice balance, aligned citations and notation, removed one duplicate figure and put the uncertainty plots before their readouts. Human subject-matter review remains pending.

### Maintainability review

The manifest imports only course data and React’s lazy loader. JSX, pure models and the frozen density table stay under the course. The standalone catalog test verifies the 49 lesson IDs, prerequisite order, 37 checks, 12 reviews, capstone and supporting routes. The frozen table byte content and existing published IDs were preserved. The course collects optional cross-course overview links in the preparation map for registry integration.

### Desktop acceptance

Chromium headless at 1,280 × 820 passed in Field Paper at default text size and Blueprint Dark at 200% text, with pointer and keyboard input. A temporary production fixture exposed the course through the existing learner routing with an in-memory registry extension. Checks covered the domain and overview, all lesson routes, figure expansion and return focus, glossary, revealable practice, scoring, completion persistence, reference and sources. The production fixture compiled and loaded every course media entry point.

### Mobile acceptance

Chromium phone emulation at 390 × 820 and 320 × 820 passed with touch and keyboard. The 320 px cases used both themes and 200% text. The learner could navigate, operate labs and reset state, open and keyboard-scroll the value tables, and submit the unit review and capstone. The full page fit the viewport. No physical device was used.

### Adversarial UI testing

The same fixture used reduced motion, minimum and maximum slider settings, alternate select options and five viewport/theme/text combinations across all lessons. Readouts stayed finite, pages had no horizontal overflow, and figure and table focus checks passed. A simulated HTTP 503 on a lazy lab chunk showed the recovery action. Reloading after restoring the asset loaded the lab. A separate sweep exercised 24 combinations of particle, drag and standoff control limits.

The 15 focused Node tests, type check, production build and whitespace check passed. The PostgreSQL-backed repository suite passed 882 tests and failed the planned-listing reservation check in test/learning.test.js. The same 15-listings-versus-zero-reservations failure reproduced on the unmodified handoff base ac253bf6. Final registered browser checks and pull request evidence remain with integration.

### Registered course follow-up

- **Maintainability.** The focused tests check figure placements, cited source URLs, equation symbols and rendered TeX against the plan. The registry supplies four preparation links. The closing lesson links both Batch 16 sibling space courses under Further study. The course, lesson and assessment IDs and answer keys retain their existing values.
- **Desktop.** The registered public course was checked in Chromium at 1,280 px in both themes. The check measured text bounds on all 24 static figures and exercised the standoff controls with pointer and keyboard input. Changing only the wind’s magnetic direction moved the Shue nose; the two pressure-only readouts stayed fixed.
- **Mobile and adversarial.** The course was checked at 390 px and 320 px, including 200% root text size. The figure expansion dialog returned focus on Escape, the standoff table was keyboard-reachable, and reset restored the quiet preset. The standoff plot kept the full band inside its frame in weak-wind and high-pressure cases. The course-specific Playwright matrix also exercised both themes, reduced motion, native slider endpoints, touch and score persistence.
