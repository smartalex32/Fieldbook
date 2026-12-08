# Environmental Modeling & Engineering course plan

## Audience and scope

Batch 10, `environmental-modeling`, from the [course roadmap](course-roadmap.md). STEM professionals can rearrange an equation, convert units, interpret slopes and averages, reason about a simple probability, and trace loops and arrays. The course teaches environmental science from first principles and refreshes calculus, numerical methods and geospatial work before use. There are no required Fieldbook courses. Use international English, SI units and practical metric scales such as mm, mg/L and ha. Proceed through authoring without a plan approval checkpoint. The implementation worktree owns course-local files, the plan and focused tests. The integration lead owns registration, release records and integrated browser acceptance.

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

Inspected 7 December 2026. The first two sources are independent curriculum inventories. The third adds the ecology scope check.

| Key | Citation and inspected scope |
| --- | --- |
| DC | Mackenzie L. Davis and David A. Cornwell, *Introduction to Environmental Engineering*, 6th ed., McGraw Hill, ©2023, international edition ISBN 9781260598025. Publisher chapter inventory 1–14. [Table of contents](https://www.mheducation.com.sg/introduction-to-environmental-engineering-ise-9781260598025-asia-group) |
| MIT | Charles Harvey, *1.72 Groundwater Hydrology*, MIT OpenCourseWare, Fall 2005. Calendar sessions 1–15 and the course's Darcy and solute transport teaching scope. [Calendar](https://ocw.mit.edu/courses/1-72-groundwater-hydrology-fall-2005/pages/calendar/) |
| BIO | Mary Ann Clark, Matthew Douglas and Jung Choi, *Biology 2e*, OpenStax, 2018. Relevant ecology chapter section inventories and claims. [Ch. 44](https://openstax.org/books/biology-2e/pages/44-chapter-summary), [Ch. 45](https://openstax.org/books/biology-2e/pages/45-chapter-summary), [Ch. 46](https://openstax.org/books/biology-2e/pages/46-chapter-summary), [Ch. 47](https://openstax.org/books/biology-2e/pages/47-chapter-summary) |
| SI | NIST, *Special Publication 330*, 2019 ed., §4, exact values for h, d, ha and L. [Units table](https://www.nist.gov/pml/special-publication-330/sp-330-section-4) |
| WATER | USGS Water Science School, *Water Cycle*, storage and transfers. [Water cycle](https://www.usgs.gov/water-science-school/water-cycle) |
| GAGE | USGS, *Reach-Scale Monitoring and Modeling of Rivers*, Fact Sheet 2019–3073, stage and discharge. [Fact sheet](https://pubs.usgs.gov/fs/2019/3073/fs20193073.pdf) |
| FLOOD | J. F. England Jr. et al., *Guidelines for Determining Flood Flow Frequency*, USGS Bulletin 17C, version 1.1, “Flood Frequency Concepts”. [Technical manual](https://pubs.usgs.gov/tm/04/b05/tm4b5.pdf) |
| GW | C. D. Langevin et al., *Documentation for the MODFLOW 6 Groundwater Flow Model*, USGS TM 6–A55, 2017, governing flow equation and control-volume discretisation. USGS software landing page lists release 6.8.2, 30 October 2026. [Technical manual](https://pubs.usgs.gov/tm/06/a55/tm6a55.pdf), [release](https://www.usgs.gov/software/modflow-6-usgs-modular-hydrologic-model) |
| STORM | US EPA, *Storm Water Management Model* release listing 5.2.4 and Rossman and Simon, *SWMM User's Manual Version 5.2*, 2022, §3.4 and low-impact development. [Software and references](https://www.epa.gov/water-research/storm-water-management-model-swmm), [manual](https://www.epa.gov/system/files/documents/2022-04/swmm-users-manual-version-5.2.pdf) |
| AIR | NOAA JetStream, *Global Atmospheric Circulations* and NOAA Physical Sciences Laboratory, *Air Quality*, surface influence, wind and turbulent exchange. [Circulation](https://www.noaa.gov/jetstream/global/global-atmospheric-circulations), [mixing](https://psl.noaa.gov/psd3/boundary/air_quality/index.html) |
| ENERGY | Rebecca Lindsey, *Climate and Earth's Energy Budget*, NASA Earth Observatory, 2009, forcing, energy balance and greenhouse mechanism. [Energy budget](https://science.nasa.gov/earth/earth-observatory/climate-and-earths-energy-budget/) |
| PRESS | Samuel J. Ling, Jeff Sanny and William Moebs, *University Physics Volume 1*, OpenStax, 2016, §14.1, hydrostatic gradient. [Fluids, Density, and Pressure](https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure) |
| WEATHER | NOAA/NCEP Environmental Modeling Center, *NCEP's Numerical Forecast Systems*, global and regional guidance and initialisation with assimilation. [Model descriptions](https://emc.ncep.noaa.gov/emc/pages/ncep-numerical-forecast-systems.php) |
| CLIMATE | F. J. Doblas-Reyes et al., *Linking Global to Regional Climate Change*, IPCC WGI AR6, 2021, §§10.2–10.3, regional information and downscaling limits. [Report chapter](https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_FGD_Chapter10.pdf) |
| ECO | OpenStax BIO Ch. 45, birth/death and logistic regulation. Colby Biology, *Problem Set 7: Lotka–Volterra competition*, multiplicative growth and zero-growth lines. [Worked competition reference](https://colbyecology.github.io/Assignments/PSets/PSet07_key.html) |
| CONNECT | B. H. McRae et al., *Using Circuit Theory to Model Connectivity in Ecology, Evolution, and Conservation*, Ecology 89, 2008, pp. 2712–2724, graph and least-cost context. USGS GAP, *Species Habitat Maps CONUS_2001*, 2018, suitability and occupancy distinction. [Author's paper](https://keittlab.org/assets/documents/publications/mcrae-etal-2008-uscit.pdf), [GAP data description](https://www.usgs.gov/data/us-geological-survey-gap-analysis-project-species-habitat-maps-conus2001) |
| QUALITY | US EPA, *Water Quality Analysis Simulation Program*, water-column and bed compartments; *Assessing Exposure*, source-to-receptor pathways; *How Superfund Cleans Up Sediment Sites*, remedy options and source control. [WASP](https://www.epa.gov/hydrowq/water-quality-analysis-simulation-program-wasp), [exposure](https://www.epa.gov/emergency-response-research/assessing-exposure), [remediation](https://www.epa.gov/superfund/how-superfund-cleans-sediment-sites) |
| OBS | USGS, *Landsat Surface Reflectance*, Collection 2 product description; NASA, *Landsat Calibration & Validation*, instrument checks and independent ground observations. [USGS](https://www.usgs.gov/landsat-missions/landsat-surface-reflectance), [NASA](https://science.nasa.gov/mission/landsat/calibration-validation/) |
| EVAL | US EPA, *Guidance on the Development, Evaluation, and Application of Environmental Models*, EPA/100/K-09/003, 2009, model evaluation and documenting use. [Guidance](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P1003E4R.TXT) |
| LCA | Scientific Applications International Corporation for US EPA, *Life Cycle Assessment: Principles and Practice*, EPA/600/R-06/060, 2006, goal and scope, functional unit, inventory and interpretation. [Report](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P1000L86.TXT) |

Candidate follow-up sources, outside this release's evidence, are the [EPA AERMOD modelling system](https://www.epa.gov/scram/air-quality-dispersion-modeling-preferred-and-recommended-models) for operational air quality, [NASA HLS](https://hls.gsfc.nasa.gov/) for a real satellite product exercise, and [USACE HEC-RAS](https://www.hec.usace.army.mil/software/hec-ras/) for hydraulic flood mapping. Any follow-up should inspect version documentation and the relevant observational benchmark before assigning software work.

## Coverage map

| Inventory or requirement | Topic | Lesson IDs or disposition |
| --- | --- | --- |
| DC 1–2 | Scope, material and energy balances | `what-crosses-the-boundary`, `conservation-and-equilibrium`, `air-pressure-and-energy` |
| DC 3 | Exposure and risk | `exposure-and-remediation`; dose-response and regulatory risk criteria deferred to a specialist course |
| DC 4 | Water resources | `follow-the-water`, `basin-water-budget`, `groundwater-flow`, `hydrographs-and-networks`, `floods-and-water-operations` |
| DC 5–6 | Water chemistry and treatment | `concentration-and-load`, `water-quality-and-sediment`, `exposure-and-remediation`; aqueous speciation and process sizing deferred |
| DC 7–8 | Water pollution and wastewater treatment | `advection-diffusion-decay`, `water-quality-and-sediment`, `exposure-and-remediation`; detailed treatment train design deferred |
| DC 9 | Air pollution | `air-mixing-and-dispersion`, `advection-diffusion-decay` |
| DC 10–11 | Acoustics and municipal waste | Deferred, specialised acoustics and solid waste infrastructure |
| DC 12 | Hazardous wastes | `exposure-and-remediation` for contaminated media; disposal plant design deferred |
| DC 13 | Sustainability and green engineering | `compare-interventions`, `life-cycle-and-trade-offs`, `monitor-and-adapt` |
| DC 14 | Ionising radiation | Deferred, specialist radiation physics and protection |
| MIT 1–3 | Water balance, aquifers, porosity, head and Darcy | `basin-water-budget`, `groundwater-flow` |
| MIT 4–6 | Continuity, flow patterns and stream exchange | `groundwater-flow`, `hydrographs-and-networks`; manual flow nets deferred |
| MIT 7–10 | Storage, pumping tests, numerical flow, superposition | Storage in `groundwater-flow`; discretisation in `time-stepping-and-grids`; pumping-test inversion and superposition deferred |
| MIT 11 | Solute transport | `advection-diffusion-decay` |
| MIT 12–13 | Soil moisture | `basin-water-budget`; unsaturated constitutive equations deferred |
| MIT 14–15 | Natural tracers and permeameter | Tracers and lab conductivity experiments deferred, require field and laboratory context |
| BIO 44.1–5 | Ecology scale, geography, terrestrial/aquatic habitat, climate | `what-lives-at-willow-bend`, `ecosystem-cycles`, `habitat-and-conservation`, `weather-and-climate-models`; biome catalogue deferred |
| BIO 45.1–5 | Demography, life history, population limits, regulation and human growth | `ecology-rates-bridge`, `population-growth`, `species-interactions`; age-structured and human demography deferred |
| BIO 45.6–7 | Community interactions and behaviour | `species-interactions`, `ecosystem-cycles`; behavioural ecology deferred |
| BIO 46.1–3 | Ecosystem structure, energy flow and biogeochemical cycles | `ecosystem-cycles`, `water-quality-and-sediment` |
| BIO 47.1–4 | Biodiversity, benefits, threats and preservation | `habitat-and-conservation`, `gis-and-connectivity`, `compare-interventions`, `monitor-and-adapt` |
| AIR, PRESS, ENERGY, WEATHER, CLIMATE | Atmospheric structure, pressure, radiation, circulation, boundary layer, dispersion, forecast and projection | `why-the-air-moves` through `weather-and-climate-models` |
| QUALITY | Advection, diffusion, reaction, sediment, exposure and remedies | `concentration-and-load` through `exposure-and-remediation` |
| OBS, EVAL and course methods | GIS, remote sensing, agents, cellular automata, system dynamics, data assimilation, Monte Carlo, calibration, V&V | `model-choices` through `verification-and-validation` |
| LCA and course decisions | Land use, renewables, restoration, water allocation, infrastructure and monitoring | `which-option-holds-up` through `monitor-and-adapt`, plus capstone |

## Outline and media

Times are per lesson and based on 5–7 minutes for an introduction or bridge and 13–18 minutes for reading, worked example and practice. Unit quizzes add about 5 minutes each and the capstone 45 minutes. The full route has 39 lessons in eight units. Each row names direct preparation and media beyond prose. Opening and bridge readings use unscored explanation. Practice uses a worked example and a separate revealable question. A cumulative check follows each unit, and a portfolio-style capstone has its own scoring questions and self-review criteria.

| ID and time | Working title and teaching order | Earlier preparation | Media |
| --- | --- | --- | --- |
| **Foundations · Boundaries and evidence** ||||
| `what-crosses-the-boundary` 5 | Introduction. Draw the wetland boundary, distinguish stock and flow, ask what can be observed | Entry algebra | Boundary diagram |
| `rates-for-environmental-balances` 7 | Bridge. Convert rate into amount, interpret slope and accumulate in steps | `what-crosses-the-boundary` | — |
| `conservation-and-equilibrium` 15 | Close a water ledger, define equilibrium and closure, distinguish stable and unstable feedback | Opening and rates bridge | — |
| `observations-and-scales` 14 | Distinguish temporal and spatial support, separate measurement error from representativeness, align coupled components | `conservation-and-equilibrium` | — |
| **Foundations · Water in the basin** ||||
| `follow-the-water` 5 | Introduction. Trace rain, soil, aquifer, channel and outlet | `what-crosses-the-boundary` | Watershed diagram |
| `basin-water-budget` 17 | Convert basin depth to volume, account for ET, infiltration, recharge and runoff, compare timescales | Opening and rates bridge | Basin lab |
| `groundwater-flow` 17 | Use hydraulic head, Darcy flux and pore velocity, interpret stream exchange, pumping and storage | `basin-water-budget` | Groundwater lab |
| `hydrographs-and-networks` 16 | Read stage and discharge, route runoff and separate peak from volume | `basin-water-budget`, `groundwater-flow` | Basin lab |
| `floods-and-water-operations` 16 | Use annual exceedance, reservoir and stormwater storage, and water-allocation constraints | `hydrographs-and-networks` | — |
| **Applied · Atmosphere and climate** ||||
| `why-the-air-moves` 5 | Introduction. Explain wind, surface heating and why a forecast has a clock | `what-crosses-the-boundary` | — |
| `pressure-and-heat-bridge` 7 | Bridge. Connect pressure to force and column weight, flux to energy, kelvin to ratios | `why-the-air-moves`, rates bridge | — |
| `air-pressure-and-energy` 16 | Explain layers and hydrostatics, build shortwave/longwave budget, explain greenhouse feedback and imbalance | Opening and pressure bridge | Radiation diagram |
| `air-mixing-and-dispersion` 16 | Trace circulation, surface wind and stability, estimate mean box concentration | `air-pressure-and-energy` | Atmosphere lab |
| `weather-and-climate-models` 15 | Distinguish weather forecasts, NWP initialisation, global and regional climate models, scenario uncertainty | `air-mixing-and-dispersion`, `observations-and-scales` | — |
| **Applied · Ecology and habitat** ||||
| `what-lives-at-willow-bend` 5 | Introduction. Explain population, community and habitat across patches | `follow-the-water` | — |
| `ecology-rates-bridge` 7 | Bridge. Read paired rates, exponential change and zero growth | `what-lives-at-willow-bend`, rates bridge | — |
| `population-growth` 16 | Balance demography, compare exponential and logistic growth, test stability after perturbation | Opening and ecology bridge | Population lab |
| `species-interactions` 17 | Compute predator-prey and competition rates, classify an equilibrium from perturbations | `population-growth` | — |
| `ecosystem-cycles` 15 | Follow food-web energy, nutrient retention and carbon stocks and exchanges | `species-interactions`, `conservation-and-equilibrium` | Food-web diagram |
| `habitat-and-conservation` 15 | Separate biodiversity, invasives, suitability, realised connectivity and conservation outcomes | `ecosystem-cycles`, `observations-and-scales` | — |
| **Applied · Environmental transport** ||||
| `where-did-the-load-go` 5 | Introduction. Follow a nutrient through air, soil, water and bed sediment | `basin-water-budget`, `ecosystem-cycles` | Compartment diagram |
| `concentration-and-load` 15 | Convert mass, concentration and discharge into load, close a mixed control-volume ledger | Opening and `conservation-and-equilibrium` | — |
| `advection-diffusion-decay` 18 | Compare directed motion, spreading and reaction, track face transfers and a first-order loss | `concentration-and-load`, rates bridge | Transport lab |
| `water-quality-and-sediment` 15 | Separate dissolved and particulate loads, deposition, resuspension, oxygen response and sampling bias | `advection-diffusion-decay`, `ecosystem-cycles` | — |
| `exposure-and-remediation` 15 | Assess routes to receptors, contrast source control, isolation and removal, state evaluation evidence | `water-quality-and-sediment`, `air-mixing-and-dispersion` | — |
| **Advanced · Numerical and spatial models** ||||
| `model-choices` 5 | Introduction. Choose a model according to the question and observation | `advection-diffusion-decay`, `habitat-and-conservation` | — |
| `grids-and-coordinates-bridge` 7 | Bridge. Establish cell geometry, coordinate reference and missing data | `model-choices`, `observations-and-scales` | Grid diagram |
| `time-stepping-and-grids` 18 | Use Euler and finite-volume updates in Python, show time-step error and conservative faces | Opening, grid bridge and `advection-diffusion-decay` | — |
| `feedback-agents-and-cell-rules` 15 | Compare system dynamics, agent rules and cellular automata for habitat and runoff | `time-stepping-and-grids`, `species-interactions` | — |
| `gis-and-connectivity` 18 | Mask and align a raster, turn a route into costs, then test barrier scenarios | Grid bridge and `habitat-and-conservation` | Connectivity lab |
| **Advanced · Observations and uncertainty** ||||
| `what-would-change-your-mind` 5 | Introduction. Ask which observations can make the decision change | `observations-and-scales`, `model-choices` | — |
| `sensors-and-remote-sensing` 15 | Compare gauges, point and satellite observations, mask a reflectance product | Opening and grid bridge | — |
| `calibration-and-uncertainty` 18 | Fit a parameter with a calibration split, propagate input uncertainty, distinguish interval and scenario | `sensors-and-remote-sensing`, `hydrographs-and-networks` | Uncertainty lab |
| `assimilation-and-state` 15 | Update a storage state from an observation and track correction mass | `calibration-and-uncertainty`, `weather-and-climate-models` | — |
| `verification-and-validation` 17 | Test against a limit and independent observations, specify the supported use | `assimilation-and-state`, `time-stepping-and-grids` | — |
| **Advanced · Engineering decisions** ||||
| `which-option-holds-up` 5 | Introduction. Compare Willow Bend designs for the same services | `verification-and-validation`, `exposure-and-remediation` | — |
| `compare-interventions` 16 | Screen stormwater infrastructure, restoration, land use, water supply and renewables | Opening, `floods-and-water-operations`, `gis-and-connectivity` | Option map |
| `life-cycle-and-trade-offs` 17 | Define the functional unit and inventory boundary, screen objectives and constraints | `compare-interventions`, `calibration-and-uncertainty` | — |
| `monitor-and-adapt` 17 | Design monitoring with baseline, reference, triggers and an accountable response | `life-cycle-and-trade-offs`, `verification-and-validation` | — |

Reviews respectively check a signed stock ledger, water timing and exceedance, pressure and scenarios, growth and habitat, load and fate, numerics and GIS, model evidence, and reconciling objectives. The Willow Bend capstone reuses these outputs. Its decision memo compares two interventions and the baseline under two storms, reconciles budgets and constraints, checks a corridor and a trade-off, then sets a monitoring trigger.

## Labs and quantitative register

All input ranges below are teaching bounds and all uncredited numbers are synthetic or derived. Plots include units, model notes, labelled native controls, reset through the shared lab shell and text metrics for key results. Schematic maps use scale labels or explicitly omit distance. A release example identifies the source and version independently of the lab.

| Lab | Controls and model | Reference and limits |
| --- | --- | --- |
| Basin | Event rain 0–80 mm, impervious share 0–100%, pervious initial loss 0–40 mm, routing time 1–12 h. A 2 km² basin receives a uniform four-hour storm. Area-weighted rain excess drives one volume-conserving linear store. | WATER, STORM and continuity. At zero rain all volumes vanish. At 100% impervious every mm produces 2,000 m³. Compare total, cumulative release, peak and remaining storage. No baseflow, spatial routing, sewer surcharge or calibrated design rainfall. |
| Groundwater | Upstream and stream heads 94–106 m, conductivity 0–8 m/d. Uniform saturated 200 m transect, porosity 0.25, flow cross-section 100 m². | MIT 2–3, GW. Use signed `q = K(h_up − h_stream)/L`, discharge `Q = qA`, pore velocity `q/n_e`. For 104/100 m and 4 m/d, q = 0.08 m/d and Q = 8 m³/d. At equal head or K=0 flow is zero. |
| Atmosphere | Wind 0.5–8 m/s and mixed depth 50–500 m. A fixed 200 m crosswind width carries a 2 g/s equivalent aggregate particulate source with clean inflow. | AIR and conservation. Steady well-mixed enhancement `E/(uWH)`, with zero source yielding background and a doubled depth halving the enhancement. Uniform box screening only, with ventilation positive. |
| Population | Initial count 0–240, carrying capacity 60–240, intrinsic growth 0–0.6 per month. Analytical single-population logistic curve over 24 months. | ECO. Zero stays zero, at capacity stays at capacity, zero growth leaves any count fixed. Model of density dependence with fixed capacity and no immigration. |
| Transport | Mean velocity 0–0.6 m/s, effective diffusivity 0–25 m²/s, decay 0–1 /h. 12 well-mixed cells of 100 m length, 60 s steps, zero upstream concentration and no diffusive boundary flux. Non-negative conservative upwind/diffusive face exchange followed by exact first-order decay. | MIT 11, QUALITY and conservation. Initial 1 kg of generic dissolved nutrient in cell 2. Keep `uΔt/Δx + 2DΔt/Δx² ≤ 1` throughout supported ranges. Zero dynamics retains the pulse, equal internal transfers cancel, half-life = ln(2)/k. |
| Connectivity | Road crossing cost 1–12 and restored connector toggle represented by a 0/1 native control. Undirected five-patch graph, dimensionless positive costs, direct and alternate paths. | CONNECT. A disconnected or isolated destination yields no route. Costs are assumptions for one fictional guild, with no validated movement probability. |
| Uncertainty | Mean storm 15–60 mm, rain half-range 0–20 mm (clipped at zero), outlet-volume threshold 10,000–90,000 m³. Seeded draws for uniformly distributed rain, fixed 30% impervious cover and 12 mm pervious event loss. Same storm sampled for both stormwater options; added retention 8 mm on the pervious share. | EVAL and basin ledger. At zero spread trials agree. Rank quantiles and exceedance depend on input ranges and structural assumptions. Count at strict exceedance. Conditional distribution for a specified scenario only. |

Balance notation uses stock `S` (m³ or kg as named), signed stock change `ΔS`, time `t` and step `Δt`, area `A` (m²), discharge `Q` (m³ per stated time), volume `V` (m³), mass `M` (kg), and concentration `C` (kg/m³ unless converted). Rain `P`, evapotranspiration `ET`, and equivalent runoff depth `R` use mm for the interval. Head `h`, length `L` and aquifer conductivity `K` are distinct from population capacity `N_max`. `u` is transport velocity, `D` effective diffusivity, `k` first-order loss, `N` population, and `r` population growth rate. Additional symbols are defined at use. Exact conversions from SI include `1 h = 3,600 s`, `1 ha = 10,000 m²`, `1 L = 0.001 m³` and by SI prefixes `1 mg/L = 0.001 kg/m³`; 1 mm over 1 km² is 1,000 m³. For a teaching flood probability of 1% per year and independent stationary annual events, at least one exceedance over 30 years has probability `1 − 0.99³⁰ ≈ 26%` (FLOOD). Numeric lesson answers use synthetic inputs with their derivations next to each example. The atmospheric examples use rounded `g = 9.81 m/s²` with a constant-density local layer (PRESS), not a global atmospheric profile.

## Future candidates and exclusions

Specialist follow-up could cover aquifer-test inversion, variably saturated flow, frequency fitting, hydraulic inundation, operational weather and climate workflows, chemical speciation, treatment plant design, waste infrastructure, dose–response calculations, acoustic and radiation engineering, demographic matrices, and improved habitat inference from field data. Keep the present examples at the level of water resources, environmental protection and conservation decisions.

## Review record

The source and sequence review precedes code. Course-local implementation and verification evidence will be appended. Registry, desktop and mobile acceptance, and adversarial UI evidence belong to integration.
