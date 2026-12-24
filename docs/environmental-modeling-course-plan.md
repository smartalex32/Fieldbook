# Environmental Modeling & Engineering course plan

## Audience and scope

Batch 10, `environmental-modeling`, in Energy and environmental engineering, from the [course roadmap](course-roadmap.md). STEM professionals can rearrange an equation, convert units, interpret slopes and averages, reason about a simple probability, and trace loops and arrays. The course teaches environmental science from first principles and refreshes calculus, numerical methods and geospatial work before use. There are no required Fieldbook courses. Use international English, SI units and practical metric scales such as mm, mg/L and ha. Proceed through authoring without a plan approval checkpoint. The implementation worktree owns course-local files, the plan and focused tests. The integration lead owns registration, release records and integrated browser acceptance.

The fictional Alder Creek watershed drains through the town of Alder Crossing into Willow Bend Conservation Area. Foundations establishes a boundary, measurements and a water ledger. Applied adds weather, habitat and a nutrient ledger at the same outlet and wetland. Advanced adds competing models, evidence, and operating choices. All observations, map layers, trial values and thresholds are original synthetic data. Figures are original schematics. Source references support the physical methods and interpretation, and no external data, figures or software are bundled. Results describe teaching models. Prediction for a particular site requires site data, independent evaluation and decision-specific acceptance criteria.

### Calibration

- Radar `what-is-radar` has three concepts and two questions. It defines detection, range, radio wave and echo, then follows the transmit, return and display chain. Its lab prompt asks the reader to select each stage.
- `how-an-echo-measures-distance` has three concepts and two questions. It defines pulse, delay and the round trip, introduces the microsecond and works the colocated case. Its timing lab compares 30 km with 80 km at otherwise fixed controls.
- `pulse-echo` has four concepts and four questions. It distinguishes slant range, sample index, range bins, width-limited resolution, accuracy, pulse repetition and unambiguous range. Its lab tests merging peaks and folded range.
- `iq-phasors-spectra` has three concepts and three questions. It defines in-phase and quadrature components, mixing, envelope, aliasing and spectral bins. The lesson opens the I/Q lab and uses a worked sequence to distinguish rotation direction from magnitude, plus padding grid from physical resolution.
- The [Batch 9 map](batch-09/lesson-flow.md) and [Physics plan](physics-for-engineers-course-plan.md) establish the separate orientation, bridge and evidence sequence. This course follows the [same manifest approach](authoring.md#implement-the-lesson-sequence) and [review rubric](course-agent-brief.md#editorial-rubric).

## Preparation by stage

| Skill | First demanding use | Preparation |
| --- | --- | --- |
| Convert accumulated depths and rates | `conservation-and-equilibrium` | `rates-for-environmental-balances` introduces average rate, slope, area and Euler update with units |
| Interpret sampling support and uncertainty | `observations-and-scales` | `what-crosses-the-boundary` introduces the observed stock and its boundary |
| Convert water depth over a basin into volume | `basin-water-budget` | `follow-the-water` and the rates bridge |
| Read a head gradient and reverse its sign | `groundwater-flow` | `follow-the-water`, `basin-water-budget` and a same-lesson elevation datum reminder |
| Read absolute pressure and an energy flux | `air-pressure-and-energy` | `why-the-air-moves` and `pressure-and-heat-bridge` |
| Evaluate exponentials, perturbations and pairs of rates | `population-growth`, `species-interactions` | `ecology-rates-bridge` refreshes exponential growth, negative feedback and zero-rate curves |
| Separate cell concentration and mass, and add a signed face transfer | `advection-diffusion-decay` | `where-did-the-load-go` and `concentration-and-load` |
| Trace a loop and compare numerical error | `time-stepping-and-grids` | `rates-for-environmental-balances`, `advection-diffusion-decay`, and the model-choice opening |
| Read cell location, size, mask and common projection | `gis-and-connectivity` | `grids-and-coordinates-bridge` precedes raster analysis |
| Compare bias, variance, quantiles and test splits | `calibration-and-uncertainty` | `what-would-change-your-mind`, `observations-and-scales`, and same-lesson refresh before calculation |
| Compare like services and explain trade-offs | `life-cycle-and-trade-offs` | `which-option-holds-up` and `compare-interventions` define service and thresholds |

## Verified sources

Inspected 7 December 2026. Davis and Cornwell, MIT and KTH supply independent engineering, hydrology and environmental modelling inventories. OpenStax adds the ecology scope check.

| Key | Citation and inspected scope |
| --- | --- |
| DC | Mackenzie L. Davis and David A. Cornwell, *Introduction to Environmental Engineering*, 6th ed., McGraw Hill, ©2023, international edition ISBN 9781260598025. Publisher chapter inventory 1–14. [Table of contents](https://www.mheducation.com.sg/introduction-to-environmental-engineering-ise-9781260598025-asia-group) |
| MIT | Charles Harvey, *1.72 Groundwater Hydrology*, MIT OpenCourseWare, Fall 2005. Calendar sessions 1–15 and the course's Darcy and solute transport teaching scope. [Calendar](https://ocw.mit.edu/courses/1-72-groundwater-hydrology-fall-2005/pages/calendar/) |
| KTH | KTH Royal Institute of Technology, *MJ286V Environmental Modeling: Chemical and Physical Fundamentals*, Autumn 2007 syllabus, pp. 2–3, model selection, balances, transport, evidence and process scope. [Syllabus](https://www.kth.se/student/kurser/kurs/kursplan/MJ286V-20072.pdf?lang=en) |
| BIO | Mary Ann Clark, Matthew Douglas and Jung Choi, *Biology 2e*, OpenStax, 2018. Relevant ecology chapter section inventories and claims. [Ch. 44](https://openstax.org/books/biology-2e/pages/44-chapter-summary), [Ch. 45](https://openstax.org/books/biology-2e/pages/45-chapter-summary), [Ch. 46](https://openstax.org/books/biology-2e/pages/46-chapter-summary), [Ch. 47](https://openstax.org/books/biology-2e/pages/47-chapter-summary) |
| SI | NIST, *Special Publication 330*, 2019 ed., §4, exact values for h, d, ha and L. [Units table](https://www.nist.gov/pml/special-publication-330/sp-330-section-4) |
| WATER | USGS Water Science School, *Water Cycle*, storage and transfers. [Water cycle](https://www.usgs.gov/water-science-school/water-cycle) |
| GAGE | USGS, *Reach-Scale Monitoring and Modeling of Rivers*, Fact Sheet 2019–3073, stage and discharge. [Fact sheet](https://pubs.usgs.gov/fs/2019/3073/fs20193073.pdf) |
| FLOOD | J. F. England Jr. et al., *Guidelines for Determining Flood Flow Frequency*, USGS Bulletin 17C, version 1.1, “Flood Frequency Concepts”. [Technical manual](https://pubs.usgs.gov/tm/04/b05/tm4b5.pdf) |
| GW | C. D. Langevin et al., *Documentation for the MODFLOW 6 Groundwater Flow Model*, USGS TM 6–A55, 2017, governing flow equation and control-volume discretisation. USGS software landing page lists release 6.8.2, 30 October 2026. [Technical manual](https://pubs.usgs.gov/tm/06/a55/tm6a55.pdf), [release](https://www.usgs.gov/software/modflow-6-usgs-modular-hydrologic-model) |
| STORM | US EPA, *Storm Water Management Model* release listing 5.2.4 and Rossman and Simon, *SWMM User's Manual Version 5.2*, 2022, §3.4 and low-impact development. [Software and references](https://www.epa.gov/water-research/storm-water-management-model-swmm), [manual](https://www.epa.gov/system/files/documents/2022-04/swmm-users-manual-version-5.2.pdf) |
| AIR | NOAA JetStream, *Global Atmospheric Circulations* and NOAA Physical Sciences Laboratory, *Air Quality*, surface influence, wind and turbulent exchange. [Circulation](https://www.noaa.gov/jetstream/global/global-atmospheric-circulations), [mixing](https://psl.noaa.gov/psd3/boundary/air_quality/index.html) |
| ENERGY | Rebecca Lindsey, *Climate and Earth's Energy Budget*, NASA Earth Observatory, 2009, forcing, energy balance and greenhouse mechanism. NASA, *What Is Earth’s Atmosphere?*, thermal layers. O. Geoffroy et al., *Transient Climate Response in a Two-Layer Energy-Balance Model*, J. Climate 26, 1841–1857 (2013), §2. The teaching lab uses a single reservoir and omits separate deep-ocean exchange. [Atmospheric layers](https://www.nasa.gov/general/what-is-earths-atmosphere/), [Model paper](https://www.umr-cnrm.fr/old/IMG/pdf/2box_i.pdf), [Energy budget](https://science.nasa.gov/earth/earth-observatory/climate-and-earths-energy-budget/) |
| PRESS | Samuel J. Ling, Jeff Sanny and William Moebs, *University Physics Volume 1*, OpenStax, 2016, §14.1, hydrostatic gradient. [Fluids, Density, and Pressure](https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure) |
| WEATHER | NOAA/NCEP Environmental Modeling Center, *NCEP's Numerical Forecast Systems*, global and regional guidance and initialisation with assimilation. [Model descriptions](https://emc.ncep.noaa.gov/emc/pages/ncep-numerical-forecast-systems.php) |
| CLIMATE | F. J. Doblas-Reyes et al., *Linking Global to Regional Climate Change*, IPCC WGI AR6, 2021, §§10.2–10.3, regional information and downscaling limits. [Report chapter](https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_FGD_Chapter10.pdf) |
| ECO | OpenStax BIO Ch. 45, birth/death and logistic regulation. Vito Volterra, *Fluctuations in the Abundance of a Species considered Mathematically*, Nature 118, 558–560 (1926), observed model structure and undamped cycles. Colby Biology, *Problem Set 7: Lotka–Volterra competition*, multiplicative growth and zero-growth lines. [Original paper scan](https://francesco-ferraro.com/lotka-volterra/volterra1926fluctuations.pdf) [Worked competition reference](https://colbyecology.github.io/Assignments/PSets/PSet07_key.html) |
| CONNECT | B. H. McRae et al., *Using Circuit Theory to Model Connectivity in Ecology, Evolution, and Conservation*, Ecology 89, 2008, pp. 2712–2724, graph and least-cost context. USGS GAP, *Species Habitat Maps CONUS_2001*, 2018, suitability and occupancy distinction. [Author's paper](https://keittlab.org/assets/documents/publications/mcrae-etal-2008-uscit.pdf), [GAP data description](https://www.usgs.gov/data/us-geological-survey-gap-analysis-project-species-habitat-maps-conus2001) |
| QUALITY | US EPA, *Water Quality Analysis Simulation Program*, water-column and bed compartments. *Assessing Exposure*, source-to-receptor pathways. *How Superfund Cleans Up Sediment Sites*, remedy options and source control. [WASP](https://www.epa.gov/hydrowq/water-quality-analysis-simulation-program-wasp), [exposure](https://www.epa.gov/emergency-response-research/assessing-exposure), [remediation](https://www.epa.gov/superfund/how-superfund-cleans-sediment-sites) |
| OBS | USGS, *Landsat Surface Reflectance*, Collection 2 product description. NASA, *Landsat Calibration & Validation*, instrument checks and independent ground observations. [USGS](https://www.usgs.gov/landsat-missions/landsat-collection-2-surface-reflectance), [NASA](https://science.nasa.gov/mission/landsat/calibration-validation/) |
| EVAL | US EPA, *Guidance on the Development, Evaluation, and Application of Environmental Models*, EPA/100/K-09/003, 2009, model evaluation and documenting use. [Guidance](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P1003E4R.TXT) |
| LCA | Scientific Applications International Corporation for US EPA, *Life Cycle Assessment: Principles and Practice*, EPA/600/R-06/060, 2006, goal and scope, functional unit, inventory and interpretation. [Report](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P1000L86.TXT) |

Candidate follow-up sources, outside this release's evidence, are the [EPA AERMOD modelling system](https://www.epa.gov/scram/air-quality-dispersion-modeling-preferred-and-recommended-models) for operational air quality, [NASA HLS](https://hls.gsfc.nasa.gov/) for a real satellite product exercise, and [USACE HEC-RAS](https://www.hec.usace.army.mil/software/hec-ras/) for hydraulic flood mapping. Any follow-up should inspect version documentation and the relevant observational benchmark before assigning software work.

## Coverage map

| Inventory or requirement | Topic | Lesson IDs or disposition |
| --- | --- | --- |
| DC 1–2 | Scope, material and energy balances | `what-crosses-the-boundary`, `conservation-and-equilibrium`, `air-pressure-and-energy` |
| DC 3 | Exposure and risk | `exposure-and-remediation`. Defer dose-response and regulatory risk criteria to specialist study |
| DC 4 | Water resources | `follow-the-water`, `basin-water-budget`, `groundwater-flow`, `hydrographs-and-networks`, `floods-and-water-operations` |
| DC 5–6 | Water chemistry and treatment | `concentration-and-load`, `water-quality-and-sediment`, `exposure-and-remediation`. Defer aqueous speciation and process sizing |
| DC 7–8 | Water pollution and wastewater treatment | `advection-diffusion-decay`, `water-quality-and-sediment`, `exposure-and-remediation`. Defer detailed treatment train design |
| DC 9 | Air pollution | `air-mixing-and-dispersion`, `advection-diffusion-decay` |
| DC 10–11 | Acoustics and municipal waste | Deferred, specialised acoustics and solid waste infrastructure |
| DC 12 | Hazardous wastes | `exposure-and-remediation` for contaminated media. Defer disposal plant design |
| DC 13 | Sustainability and green engineering | `compare-interventions`, `life-cycle-and-trade-offs`, `monitor-and-adapt` |
| DC 14 | Ionising radiation | Deferred, specialist radiation physics and protection |
| MIT 1–3 | Water balance, aquifers, porosity, head and Darcy | `basin-water-budget`, `groundwater-flow` |
| MIT 4–6 | Continuity, flow patterns and stream exchange | `groundwater-flow`, `hydrographs-and-networks`. Defer manual flow nets |
| MIT 7–10 | Storage, pumping tests, numerical flow, superposition | Storage in `groundwater-flow` and discretisation in `time-stepping-and-grids`. Defer pumping-test inversion and superposition |
| MIT 11 | Solute transport | `advection-diffusion-decay` |
| MIT 12–13 | Soil moisture | `basin-water-budget`. Defer unsaturated constitutive equations |
| MIT 14–15 | Natural tracers and permeameter | Tracers and lab conductivity experiments deferred, require field and laboratory context |
| BIO 44.1–5 | Ecology scale, geography, terrestrial/aquatic habitat, climate | `what-lives-at-willow-bend`, `ecosystem-cycles`, `habitat-and-conservation`, `weather-and-climate-models`. Defer a full biome catalogue |
| BIO 45.1–5 | Demography, life history, population limits, regulation and human growth | `ecology-rates-bridge`, `population-growth`, `species-interactions`. Defer age-structured and human demography |
| BIO 45.6–7 | Community interactions and behaviour | `species-interactions`, `ecosystem-cycles`. Defer behavioural ecology |
| BIO 46.1–3 | Ecosystem structure, energy flow and biogeochemical cycles | `ecosystem-cycles`, `water-quality-and-sediment` |
| BIO 47.1–4 | Biodiversity, benefits, threats and preservation | `habitat-and-conservation`, `gis-and-connectivity`, `compare-interventions`, `monitor-and-adapt` |
| KTH pp. 2–3 | Selection, steady and transient balances, difference and differential equations, deterministic and stochastic models | `model-choices`, `conservation-and-equilibrium`, `concentration-and-load`, `time-stepping-and-grids`, `calibration-and-uncertainty` |
| KTH pp. 2–3 | Advection, diffusion, dispersion, dimensionless process screening, breakthrough curves | `advection-diffusion-decay`, `water-quality-and-sediment`. Plug-flow and full reactive breakthrough solutions deferred to specialist transport. |
| KTH pp. 2–3 | Kinetics, equilibrium and stoichiometry, sorption and reactive transport software | First-order conversion in `advection-diffusion-decay`, sorption and media exchange in `water-quality-and-sediment`. Geochemical diagrams, acid/base, redox, speciation, solubility, Henry equilibrium, advanced kinetics and geochemical software deferred. |
| KTH pp. 2–3 | Material cycles, turnover, population equilibria and oscillations | `ecosystem-cycles`, `population-growth`, `species-interactions` |
| KTH pp. 2–3 | Sensitivity, errors, robustness and model evaluation | `calibration-and-uncertainty`, `verification-and-validation`, `life-cycle-and-trade-offs` |
| AIR, PRESS, ENERGY, WEATHER, CLIMATE | Atmospheric structure, pressure, radiation, circulation, boundary layer, dispersion, forecast and projection | `why-the-air-moves` through `weather-and-climate-models` |
| QUALITY | Advection, diffusion, reaction, sediment, exposure and remedies | `concentration-and-load` through `exposure-and-remediation` |
| OBS, EVAL and course methods | GIS, remote sensing, agents, cellular automata, system dynamics, data assimilation, Monte Carlo, calibration, V&V | `model-choices` through `verification-and-validation` |
| LCA and course decisions | Land use, renewables, restoration, water allocation, infrastructure and monitoring | `which-option-holds-up` through `monitor-and-adapt`, plus capstone |

## Outline and media

Times are per lesson and based on 5–7 minutes for an introduction or bridge and 13–18 minutes for reading, worked example and practice. The 39 lessons in eight units total 502 minutes. Allow five minutes for each unit check and 45 for the capstone, for 587 minutes overall. Each row names direct preparation and media beyond prose. Opening and bridge readings use unscored explanation. Practice uses a worked example and a separate revealable question. A cumulative check follows each unit, and a portfolio-style capstone has its own scoring questions and self-review criteria.

| ID and time | Working title and teaching order | Earlier preparation | Media |
| --- | --- | --- | --- |
| **Foundations · Boundaries and evidence** ||||
| `what-crosses-the-boundary` 5 | Introduction. Draw the wetland boundary, distinguish stock and flow, ask what can be observed | Entry algebra |  2 drawings (`what-crosses-the-boundary`, `stock-and-flow`). |
| `rates-for-environmental-balances` 7 | Bridge. Convert rate into amount, interpret slope and accumulate in steps | `what-crosses-the-boundary` |  3 drawings (`area-under-rate`, `slope-and-euler`, `one-millimetre`). |
| `conservation-and-equilibrium` 15 | Close a water ledger, define equilibrium and closure, distinguish stable and unstable feedback | Opening and rates bridge | 4 drawings (`hour-ledger`, `two-pools`, `outlet-rating`, `bowl-and-hill`); A disturbed wetland and its outlet rule lab. |
| `observations-and-scales` 14 | Distinguish temporal and spatial support, separate measurement error from representativeness, align coupled components | `conservation-and-equilibrium` | 5 drawings (`gauge-and-pixel`, `burst-and-mean`, `bias-and-scatter`, `town-and-ridge`, `hand-over-once`). |
| **Foundations · Water in the basin** ||||
| `follow-the-water` 5 | Introduction. Trace rain, soil, aquifer, channel and outlet | `what-crosses-the-boundary` |  2 drawings (`follow-the-water`, `slow-paths`). |
| `basin-water-budget` 17 | Convert basin depth to volume, account for ET, infiltration, recharge and runoff, compare timescales | Opening and rates bridge | 4 drawings (`month-in-millimetres`, `road-and-meadow`, `two-ways-to-run-off`, `same-total-two-storms`); Rainfall partition and basin hydrograph lab. |
| `groundwater-flow` 17 | Use hydraulic head, Darcy flux and pore velocity, interpret stream exchange, pumping and storage | `basin-water-budget` | 4 drawings (`head-not-depth`, `flux-and-pores`, `gaining-losing`, `pumping-cone`); Hydraulic head and signed groundwater flow lab. |
| `hydrographs-and-networks` 16 | Read stage and discharge, route runoff and separate peak from volume | `basin-water-budget`, `groundwater-flow` |  4 drawings (`read-a-hydrograph`, `rating-curve`, `two-tributaries`, `same-area-two-peaks`); Rainfall partition and basin hydrograph lab. |
| `floods-and-water-operations` 16 | Use annual exceedance, reservoir and stormwater storage, and water-allocation constraints | `hydrographs-and-networks` |  3 drawings (`thirty-years`, `reservoir-hour`, `reservoir-shares`); Reservoir rule through a storm lab. |
| **Applied · Atmosphere and climate** ||||
| `why-the-air-moves` 5 | Introduction. Explain wind, surface heating and why a forecast has a clock | `what-crosses-the-boundary` |  2 drawings (`slope-breeze`, `two-clocks`). |
| `pressure-and-heat-bridge` 7 | Bridge. Connect pressure to force and column weight, flux to energy, kelvin to ratios | `why-the-air-moves`, rates bridge |  2 drawings (`air-column`, `flux-on-a-square`). |
| `air-pressure-and-energy` 16 | Explain layers and hydrostatics, build shortwave/longwave budget, explain greenhouse feedback and imbalance | Opening and pressure bridge | 4 drawings (`air-pressure-and-energy`, `pressure-with-height`, `temperature-layers`, `emission-height`); Atmospheric energy balance and adjustment lab. |
| `air-mixing-and-dispersion` 16 | Trace circulation, surface wind and stability, estimate mean box concentration | `air-pressure-and-energy` |  4 drawings (`turning-wind`, `day-and-night-mixing`, `carry-and-spread`, `ventilated-box`); Wind, mixing and concentration enhancement lab. |
| `weather-and-climate-models` 15 | Distinguish weather forecasts, NWP initialisation, global and regional climate models, scenario uncertainty | `air-mixing-and-dispersion`, `observations-and-scales` |  3 drawings (`forecast-spread`, `grid-in-grid`, `scenario-fan`); Forecast runs that drift apart lab. |
| **Applied · Ecology and habitat** ||||
| `what-lives-at-willow-bend` 5 | Introduction. Explain population, community and habitat across patches | `follow-the-water` |  2 drawings (`count-by-place`, `near-but-cut-off`). |
| `ecology-rates-bridge` 7 | Bridge. Read paired rates, exponential change and zero growth | `what-lives-at-willow-bend`, rates bridge |  2 drawings (`add-or-multiply`, `zero-lines`). |
| `population-growth` 16 | Balance demography, compare exponential and logistic growth, test stability after perturbation | Opening and ecology bridge | 4 drawings (`four-flows`, `crowded-pond`, `s-curve`, `number-line-signs`); Logistic growth and carrying capacity lab. |
| `species-interactions` 17 | Compute predator-prey and competition rates, check coexistence and perturb both populations | `population-growth` |  4 drawings (`encounters`, `shared-space`, `invade-when-rare`, `cycle-loop`); Predator–prey feedback and equilibrium lab. |
| `ecosystem-cycles` 15 | Follow food-web energy, nutrient retention and carbon stocks and exchanges | `species-interactions`, `conservation-and-equilibrium` |  3 drawings (`ecosystem-cycles`, `diluted-not-removed`, `carbon-month`). |
| `habitat-and-conservation` 15 | Separate biodiversity, invasives, suitability, realised connectivity and conservation outcomes | `ecosystem-cycles`, `observations-and-scales` |  3 drawings (`same-richness`, `suitable-not-reached`, `before-after-reference`). |
| **Applied · Environmental transport** ||||
| `where-did-the-load-go` 5 | Introduction. Follow a nutrient through air, soil, water and bed sediment | `basin-water-budget`, `ecosystem-cycles` |  2 drawings (`where-did-the-load-go`, `thin-and-strong`). |
| `concentration-and-load` 15 | Convert mass, concentration and discharge into load, close a mixed control-volume ledger | Opening and `conservation-and-equilibrium` |  3 drawings (`load-product`, `mixed-chamber`, `air-water-soil`); Sampling a storm load lab. |
| `advection-diffusion-decay` 18 | Compare directed motion, spreading and reaction, track face transfers and a first-order loss | `concentration-and-load`, rates bridge | 4 drawings (`drift-and-spread`, `breakthrough`, `one-face`, `half-life`); Conservative transport and decay lab. |
| `water-quality-and-sediment` 15 | Separate dissolved and particulate loads, deposition, resuspension, oxygen response and sampling bias | `advection-diffusion-decay`, `ecosystem-cycles` |  3 drawings (`filtered-bottle`, `water-and-bed`, `oxygen-day`); Oxygen below a waste-water pipe lab. |
| `exposure-and-remediation` 15 | Assess routes to receptors, contrast source control, isolation and removal, state evaluation evidence | `water-quality-and-sediment`, `air-mixing-and-dispersion` |  3 drawings (`source-path-contact`, `three-remedies`, `cap-in-flood`). |
| **Advanced · Numerical and spatial models** ||||
| `model-choices` 5 | Introduction. Choose a model according to the question and observation | `advection-diffusion-decay`, `habitat-and-conservation` |  2 drawings (`levels-of-detail`, `question-backwards`). |
| `grids-and-coordinates-bridge` 7 | Bridge. Establish cell geometry, coordinate reference and missing data | `model-choices`, `observations-and-scales` |  2 drawings (`grids-and-coordinates-bridge`, `degrees-not-metres`). |
| `time-stepping-and-grids` 18 | Use Euler and finite-volume updates in Python, show time-step error and conservative faces | Opening, grid bridge and `advection-diffusion-decay` | 3 drawings (`euler-steps`, `two-arrays`, `false-spread`); Time step and numerical error lab. |
| `feedback-agents-and-cell-rules` 15 | Compare system dynamics, agent rules and cellular automata for habitat and runoff | `time-stepping-and-grids`, `species-interactions` |  3 drawings (`two-loops`, `two-walkers`, `neighbour-spread`); Spread from cell to cell lab. |
| `gis-and-connectivity` 18 | Mask and align a raster, turn a route into costs, then test barrier scenarios | Grid bridge and `habitat-and-conservation` | 3 drawings (`averaged-codes`, `cost-of-a-path`, `tracks-and-route`); Least-cost habitat routes lab. |
| **Advanced · Observations and uncertainty** ||||
| `what-would-change-your-mind` 5 | Introduction. Ask which observations can make the decision change | `observations-and-scales`, `model-choices` |  2 drawings (`claim-and-tests`, `three-jobs`). |
| `sensors-and-remote-sensing` 15 | Compare gauges, point and satellite observations, mask a reflectance product | Opening and grid bridge |  3 drawings (`reading-chain`, `satellite-view`, `cloud-gap`). |
| `calibration-and-uncertainty` 18 | Fit a parameter with a calibration split, propagate input uncertainty, distinguish interval and scenario | `sensors-and-remote-sensing`, `hydrographs-and-networks` | 4 drawings (`fit-then-test`, `same-curve-two-ways`, `many-runs`, `paired-weather`); Paired storm trials and runoff uncertainty lab. |
| `assimilation-and-state` 15 | Update a storage state from an observation and track correction mass | `calibration-and-uncertainty`, `weather-and-climate-models` |  3 drawings (`level-to-storage`, `two-bells`, `increment-ledger`); Combine a forecast and a reading lab. |
| `verification-and-validation` 17 | Test against a limit and independent observations, specify the supported use | `assimilation-and-state`, `time-stepping-and-grids` |  3 drawings (`known-answers`, `peak-and-timing`, `where-it-failed`); Fit one storm and test another lab. |
| **Advanced · Engineering decisions** ||||
| `which-option-holds-up` 5 | Introduction. Compare Willow Bend designs for the same services | `verification-and-validation`, `exposure-and-remediation` |  2 drawings (`one-site-many-needs`, `decide-then-check`). |
| `compare-interventions` 16 | Screen stormwater infrastructure, restoration, land use, water supply and renewables | Opening, `floods-and-water-operations`, `gis-and-connectivity` |  3 drawings (`compare-interventions`, `soak-or-slow`, `pump-hours`); Soak up or hold back a storm lab. |
| `life-cycle-and-trade-offs` 17 | Define the functional unit and inventory boundary, screen objectives and constraints | `compare-interventions`, `calibration-and-uncertainty` | 3 drawings (`same-service`, `twenty-years`, `dominated-options`); Building against running emissions lab. |
| `monitor-and-adapt` 17 | Design monitoring with baseline, reference, triggers and an accountable response | `life-cycle-and-trade-offs`, `verification-and-validation` |  3 drawings (`signal-and-reference`, `trigger-rule`, `learning-loop`); Trigger rules and false alarms lab. |

Reviews respectively check a signed stock ledger, water timing and exceedance, pressure and scenarios, growth and habitat, load and fate, numerics and GIS, model evidence, and reconciling objectives. The Willow Bend capstone reuses these outputs. Its decision memo compares two interventions and the baseline under two storms, reconciles budgets and constraints, checks a corridor and a trade-off, then sets a monitoring trigger. The 40 and 60 mm synthetic storms use the same four-hour duration, 2 km² area and 30% impervious cover. Baseline and detention use 12 mm pervious loss, and restoration uses 20 mm. Their respective routing times are 2, 2 and 5 h for baseline, restoration and detention. Assess peak ≤ 4.0 m³/s, event runoff ≤ 105,000 m³ and path cost ≤ 7. A direct crossing costs 8, detour edges cost 3, 2 and 2, and restoration provides a two-edge connector at 2 per edge. Report six closed budgets and review detention after two monitored exceedances with usable rain and discharge records.

Formative scored checks in `conservation-and-equilibrium`, `air-pressure-and-energy` and `advection-diffusion-decay` exercise boundary accounting, restoring feedback and conservative exchange.

## Labs and quantitative register

All input ranges below are teaching bounds and all uncredited numbers are synthetic or derived. Plots include units, model notes, labelled native controls, reset through the shared lab shell and text metrics for key results. Schematic maps use scale labels or explicitly omit distance. The source inventory identifies the USGS and EPA software versions independently of the labs.

| Lab | Controls and model | Reference and limits |
| --- | --- | --- |
| Basin | Event rain 0–80 mm, impervious share 0–100%, lumped pervious event loss 0–40 mm, routing time 1–12 h. A 2 km² basin receives a uniform four-hour storm. Subtract area-weighted retention from the event total, then route the remaining volume as constant inflow for four hours into one volume-conserving linear store. The capstone uses this same timing. An earlier pervious loss of equal volume gives a different peak, as the hydrograph lesson demonstrates. | WATER, STORM and continuity. At zero rain all volumes vanish. At 100% impervious every mm produces 2,000 m³. With a uniform 40 mm storm on fully impervious cover, exact quarter-hour updates with 2 h routing give 17,293.29 m³/h peak at hour 4, with 34,586.59 m³ stored and 45,413.41 m³ released at that time. No baseflow, spatial routing, sewer surcharge or calibrated design rainfall. |
| Groundwater | Upstream and stream heads 94–106 m, conductivity 0–8 m/d. Uniform saturated 200 m transect, porosity 0.25, flow cross-section 100 m². | MIT 2–3, GW. Use signed `q = K(h_up − h_stream)/L`, discharge `Q = qA`, pore velocity `q/n_e`. For 104/100 m and 4 m/d, q = 0.08 m/d, Q = 8 m³/d and pore velocity is 0.32 m/d. At equal head or K=0 flow is zero. |
| Energy balance | Forcing 0–6 W/m² and restoring feedback 0.5–3 W/(m² K). One heat store with capacity 20 W·year/(m² K) starts at zero anomaly. | ENERGY and energy conservation. For constant forcing and feedback, the equilibrium is F/λ. At 4 W/m² and 2 W/(m² K), equilibrium is 2 K and warming reaches 1 K after 10 ln(2) years. Zero forcing gives zero anomaly. One-box teaching sensitivity. |
| Atmosphere | Wind 0.5–8 m/s and mixed depth 50–500 m. A fixed 200 m crosswind width carries a 2 g/s equivalent aggregate particulate source with clean inflow. | AIR and conservation. Steady well-mixed enhancement `E/(uWH)`, with zero source yielding background and a doubled depth halving the enhancement. Uniform box screening only, with ventilation positive. |
| Population | Initial count 0–240, carrying capacity 60–240, intrinsic growth 0–0.6 per month. Analytical single-population logistic curve over 24 months. | ECO. Zero stays zero, at capacity stays at capacity, zero growth leaves any count fixed. Model of density dependence with fixed capacity and no immigration. |
| Predator–prey | Initial prey 0–60 and predators 0–35. Fixed encounter, growth and mortality terms over 48 months, with second-order split exponential updates at 0.05 month. | ECO and Volterra. At 20 prey and 15 predators both rates vanish. Adding one prey gives an initial predator growth of 0.075 per month. Prey grow exponentially without predators, and predators decline without prey. A count of zero stays at zero for the whole run. The axes grow with the run, up to 240, and only the run without predators leaves them. The two-species model assumes constant conditions and omits capacity and damping. |
| Transport | Mean velocity 0–0.6 m/s, effective diffusivity 0–25 m²/s, decay 0–1 /h. 12 well-mixed cells of 100 m length, 60 s steps, clean advective inflow upstream, advective export downstream and no diffusive flux at either end. Non-negative conservative upwind/diffusive face exchange followed by exact first-order decay. | MIT 11, QUALITY and conservation. Initial 1 kg of generic dissolved nutrient in cell 2. Keep `uΔt/Δx + 2DΔt/Δx² ≤ 1` throughout supported ranges. At the largest Courant and diffusion numbers, 0.36 and 0.15, the first step puts 0.15, 0.34 and 0.51 kg in the first three cells before reaction. At 1/h loss, total remaining is about 0.983471 kg. Zero dynamics retains the pulse, internal transfers cancel and half-life = ln(2)/k. |
| Connectivity | Road crossing cost 1–12 and native checkbox for a restored connector. Undirected five-patch graph, dimensionless positive costs, direct and alternate paths. | CONNECT. A disconnected or isolated destination yields no route. Costs are assumptions for one fictional guild, with no validated movement probability. |
| Uncertainty | Mean storm 15–60 mm, rain half-range 0–20 mm (clipped at zero, which affects 29 of 256 draws at 15 ± 20 mm), outlet-volume threshold 10,000–90,000 m³. 256 seeded draws for uniformly distributed rain, fixed 30% impervious cover and 12 mm pervious event loss. The same storm is sampled for both stormwater options with 8 mm of added retention on the pervious share for one option. | EVAL and basin ledger. At zero spread trials agree. Rank quantiles and exceedance depend on input ranges and structural assumptions. Count at strict exceedance. Conditional distribution for a specified scenario only. |

Balance notation uses stock `S` (m³ or kg as named), signed stock change `ΔS`, time `t` and step `Δt`, area `A` (m²), discharge `Q` (m³ per stated time), volume `V` (m³), mass `M` (kg), and concentration `C` (kg/m³ unless converted). Rain `P`, evapotranspiration `ET`, and equivalent runoff depth `R` use mm for the interval. Head `h`, length `L` and aquifer conductivity `K` are distinct from population capacity `N_max`. `u` is transport velocity, `D` effective diffusivity, `k` first-order loss, `N` population, and `r` population growth rate. Additional symbols are defined at use. Exact conversions from SI include `1 h = 3,600 s`, `1 ha = 10,000 m²`, `1 L = 0.001 m³` and by SI prefixes `1 mg/L = 0.001 kg/m³`. In the basin calculation, 1 mm over 1 km² is 1,000 m³. For a teaching flood probability of 1% per year and independent stationary annual events, at least one exceedance over 30 years has probability `1 − 0.99³⁰ ≈ 26%` (FLOOD). Numeric lesson answers use synthetic inputs with their derivations next to each example. The atmospheric examples use rounded `g = 9.81 m/s²` in a shallow layer with near-constant density (PRESS).

## Future candidates and exclusions

Specialist follow-up could cover aquifer-test inversion, variably saturated flow, frequency fitting, hydraulic inundation, operational weather and climate workflows, chemical speciation, treatment plant design, waste infrastructure, dose–response calculations, acoustic and radiation engineering, demographic matrices, and improved habitat inference from field data. Keep the present examples at the level of water resources, environmental protection and conservation decisions.

## Review record

The source and sequence plan was committed before course code. Independent plan review at `58776b9` informed the KTH coverage check, the feedback and boundary explanations, the numerical oracles and the fixed capstone inputs.

- **Maintainability review.** Compared all 39 lesson IDs and durations with the outline and resolved all coverage and route targets. The indexed course has eight unit assessments, one capstone, 27 revealable questions, nine labs, seven figures, 59 glossary entries and nine equation cards. Course-local content imports in Node. Sources, figures and JSX labs compile as lazy chunks, and the reset action comes from the shared lab shell. No catalog registration or shared files are in the course commit.
- **Desktop acceptance.** Course-local checks verified route resolution and static rendering of all figures, sources, labs and labelled controls. Integrated desktop pointer, keyboard, routing and progress checks are assigned to the integration lead.
- **Mobile acceptance.** The plots use PlotKit responsive axes and compact ticks. The controls use 23 native sliders and one checkbox. Integrated mobile touch and 320 px layout checks are assigned to the integration lead.
- **Adversarial UI testing.** Model checks exercise zero rain and full retention, the bounds on routing and transport, zero or reversed hydraulic gradient, stationary flood probability, zero forcing, population equilibrium and missing populations, a disconnected route and deterministic uncertainty. Default static lab markup has finite readouts. Both themes, enlarged text, touch, keyboard and reset require the integrated browser pass.
- **Validation.** Focused Node tests pass. The full Node run passed 539 with three database suites skipped because their test databases were unavailable. Typecheck, the repository production build and a course-specific Vite production build passed. Both Python samples executed and reproduced their printed values, and an independent calculation reproduced the six capstone peaks. The repository build includes the registered baseline courses. The course-specific build validates the new lazy entry points ahead of registration.

## Visual rebuild

Every lesson now has at least one drawing: 118 drawings, and 21 labs in 22 lesson places. The nine original labs keep their IDs and titles. The independent review corrected one of their models, predator–prey, so that a run without predators stays finite. The older review record above describes the course before this change. The new labs use [system-models.js](../src/courses/environmental-modeling/labs/system-models.js), whose functions are tested against exact solutions or hand calculations.

| New lab model | Limits to state in the lesson |
| --- | --- |
| Wetland store | Steady inflow of 100 m³/h, a linear outlet rule, storage between 0 and 1,200 m³. An empty store releases only what arrives, and a full one spills. Inflow − outflow − spill equals the change at every step. |
| Reservoir | One 18-hour storm in one-hour steps, 4,000 m³ of capacity, no evaporation or forecast. |
| Forecast ensemble | The Lorenz equations with 21 starting values. One time unit is called a day. It is not a real forecast. |
| Storm load | One synthetic storm in which concentration peaks two hours before flow. Some real storms do the opposite. |
| Oxygen sag | Streeter–Phelps with a breakdown rate of 0.4 per day, 9 mg/L at saturation and a starting deficit of 1 mg/L. Saturation is for fresh water at about 20 °C. The 5 mg/L line is the one-day minimum for early life in warm water in Table 8 of the [US EPA criteria of 1986](https://www.ezview.wa.gov/Portals/_1962/Documents/SSRSAG/EPA%201986%20Freshwater%20DO%20Recommendations.pdf), opened on 23 December 2026. Other species and ages have limits from 3 to 8 mg/L. The breakdown rate still needs a primary source. |
| Time step | Explicit Euler for one decaying store. |
| Cell spread | Four-neighbour rule on 12 by 7 cells, without chance. |
| State update | Two independent, unbiased estimates of one storage. |
| Fit and test | Synthetic gauge records. The second storm falls on wet soil that the model does not know about. |
| Soak or hold | The basin storm model with extra soil loss and a detention basin that releases at most 2 m³/s. |
| Life cycle | Constant yearly burdens and equal retirement. |
| Trigger | 24 independent storm peaks with log-normal scatter of 0.22 and a lasting step after storm 12. |

The transport lab adds false mixing of about 12 m²/s at 0.3 m/s, and its prompt says so.

No subject-matter expert has reviewed these drawings or labs.
