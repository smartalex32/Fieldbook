# Renewable Energy & Energy Storage course plan

## Scope and preparation

Course ID `renewable-energy-engineering`, Energy discipline. The default audience is STEM professionals, including software engineers moving into clean energy design. Assume algebra, units, basic trigonometry, DC voltage/current and descriptive statistics. Electrical Engineering Fundamentals, Probability, Statistics & Data Analysis, Modeling & Simulation, and Optimization & Operations Research are useful preparation. Power Systems Engineering is optional and owns load flow, grid stability, protection and interconnection studies. Use SI units, kWh as the practical electrical energy unit, and international English. The analysis is virtual and uses explicitly synthetic plant inputs, costs and cases. The earlier research handoff ended at ENOSPC, so this plan records a fresh source inspection.

Allow 502 minutes for 31 lessons, eight minutes for each of eight unit reviews, and 60 minutes for the capstone. The full course estimate is 626 minutes. Foundations teaches measurement and timing, Applied predicts device output and stored energy, and Advanced uses those models to defend a design.

For dated resource and technology evidence, see the [storage and alternative-generation source notes](./renewable-storage-source-notes.md).

## Sources and retrieval

Inspected on 5 December 2026. The two independent curriculum anchors are the publisher contents and a university course syllabus.

- **J**. Nick Jenkins and Janaka Ekanayake, *Renewable Energy Engineering*, 2nd ed., Cambridge University Press, 2024. Inspected the publisher's front matter, chapters 1–12 and tutorial list for topic scope. [Contents](https://assets.cambridge.org/97810092/95789/frontmatter/9781009295789_frontmatter.pdf)
- **A**. Arizona State University, School of Electrical, Computer and Energy Engineering, *EEE 498 Renewable Energy Technology & Systems*, public syllabus, p. 5, sections 1–7. Inspected the outline, including thermal, marine and storage modules. [Syllabus](https://ecee.engineering.asu.edu/wp-content/uploads/sites/40/2024/03/EEE498-Renewable-Energy-Technology-Systems36.pdf#page=5)
- NOAA Global Monitoring Laboratory, *General Solar Position Calculations*, p. 1, inspected solar time and zenith geometry. National Laboratory of the Rockies, *PVWatts V8 API*, inspected inputs for weather, losses, inverter ratings and hourly output. Sandia PVPMC, *Single Diode Equivalent Circuit Models*, inspected model structure and applicability. [NOAA](https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF) · [PVWatts](https://developer.nlr.gov/docs/solar/pvwatts/v8/) · [PVPMC](https://pvpmc.sandia.gov/modeling-guide/2-dc-module-iv/single-diode-equivalent-circuit-models/)
- U.S. DOE Solar Energy Technologies Office, *Solar Photovoltaic Cell Basics* and *Concentrating Solar-Thermal Power Basics*, inspected conversion and technology descriptions. [PV cell](https://www.energy.gov/cmei/systems/solar-photovoltaic-cell-basics) · [CSP](https://www.energy.gov/cmei/systems/concentrating-solar-thermal-power-basics)
- J. Jonkman, S. Butterfield, W. Musial and G. Scott, *Definition of a 5-MW Reference Wind Turbine for Offshore System Development*, NREL/TP-500-38060, 2009. Inspected report identity and reference operating regimes. Classroom ratings are separate synthetic choices. [Report](https://docs.nlr.gov/docs/fy09osti/38060.pdf)
- U.S. DOE, *Renewable Energy Resource Assessment Information for the United States*, 2021 reporting snapshot, §1.2 resource conversion and technical potential scope inspected. DOE topic pages support head/flow, marine technologies, geothermal cycles and electrolysis. [Resource assessment](https://www.energy.gov/sites/default/files/2022-03/Renewable%20Energy%20Resource%20Assessment%20Information%20for%20the%20United%20States.pdf#page=15) · [Hydro](https://www.energy.gov/cmei/water/how-hydropower-works) · [Marine](https://www.energy.gov/cmei/water/marine-energy-basics) · [Geothermal](https://www.energy.gov/hgeo/geothermal/geothermal-electricity-generation) · [Hydrogen](https://www.energy.gov/cmei/fuels/hydrogen-fuel-basics)
- K. Mongird et al., *Energy Storage Technology and Cost Characterization Report*, PNNL, 2019, technology scope inspected. PNNL, *LCOS Estimates*, public methodology accompanying database v.2024, inspected discharge throughput, replacement and cost boundary. [Technologies](https://www.pnnl.gov/publications/energy-storage-technology-and-cost-characterization-report) · [LCOS](https://www.pnnl.gov/projects/esgc-cost-performance/lcos-estimates)
- National Laboratory of the Rockies, *System Advisor Model Help*, 2025.4.16, pp. 1149–1151, inspected the timing, rate and delivered-electricity definitions. [SAM Help](https://sam.nlr.gov/images/web_page_files/sam-help-2025-4-16.pdf#page=1150)
- NREL, *Life Cycle Greenhouse Gas Emissions from Electricity Generation: Update*, NREL/FS-6A20-80580, 2021, inspected lifecycle stages. IEA PVPS Task 12, *Methodological Guidelines on Net Energy Analysis of Photovoltaic Electricity*, 2nd ed., inspected public description of EROI and boundaries. [LCA](https://docs.nlr.gov/docs/fy21osti/80580.pdf) · [Net energy](https://iea-pvps.org/key-topics/methodological-guidelines-on-net-energy-analysis-of-photovoltaic-electricity-2nd-edition/)
- IEC public catalogue scope and editions inspected. IEC 61724-1:2021 describes PV monitoring. IEC 61400-12-1:2022 includes Corrigendum 1:2025 and specifies turbine power performance measurements with uncertainty. IEC 61427-2:2015+AMD1:2024 covers secondary battery properties, endurance and electrical performance tests for on-grid storage. Only public catalogue abstracts were used. [PV monitoring](https://webstore.iec.ch/en/publication/65561) · [Wind performance](https://webstore.iec.ch/en/publication/68499) · [On-grid batteries](https://webstore.iec.ch/en/publication/93655)

- Texas Instruments, *BQ2057 Family Data Sheet*, §10.1 and Fig. 10-3, inspected the current-regulated stage, voltage-regulated taper and termination profile on 5 December 2026. The lab uses abstract fractions without prescribing device settings. [Charging stages](https://www.ti.com/lit/ds/slus025g/slus025g.pdf#page=13)

Identified for follow-up on 5 December 2026. Full IEC clauses and conformance procedures require separate access. PNNL's *Microgrid Asset Sizing Considering Cost and Resilience* was identified from the project catalogue for a possible stochastic sizing extension. [PNNL tools](https://eset.pnnl.gov/)

Added on 23 December 2026 after the independent visual review. Each source was opened for the numbers named here.

- S. Kalk et al., *Batteries* 10, 267 (2024), pp. 1 and 8: the charge level at which the voltage limit is reached for four charge rates. [Fast charging](https://publikationen.bibliothek.kit.edu/1000172956/153813004#page=8)
- IRENA, *Sodium-ion Batteries: A Technology Brief* (2025), Table 2: energy per kilogram of lead-acid and lithium-ion cells. [Cell weights](https://www.irena.org/-/media/Files/IRENA/Agency/Publication/2025/Nov/IRENA_TEC_Sodium-ion_batteries_2025.pdf)
- DTU Wind, *WAsP wake effect model*: wake growth over land and sea. [Wakes](https://wasp.dtu.dk/software/wasp/wake-effect-model)
- Lewis et al. (2021): the speed at which tidal turbines start. [Tidal turbines](https://tethys-engineering.pnnl.gov/sites/default/files/publications/Lewis-et-al-2021.pdf)
- S. Kalogirou, *Solar Collectors and Applications*, 2012 slides, and IRENA with IEA-ETSAP, *Solar Heat for Industrial Processes* (2015): collector temperatures. [Collectors](https://repository-edulll.ekt.gr/edulll/retrieve/11605/3757_Solar%20collectors%20and%20applications-2012.pdf) · [Industrial heat](https://www.irena.org/-/media/Files/IRENA/Agency/Publication/2015/IRENA_ETSAP_Tech_Brief_E21_Solar_Heat_Industrial_2015.pdf)
- FAO, *Unified Bioenergy Terminology*, §5.1.2: energy content of dry and wet wood. [Wood](https://www.fao.org/4/j4504E/j4504e08.htm)
- ICCT, *Demystifying the carbon neutrality of biomass*: how regrowth time changes the climate effect. [Regrowth](https://theicct.org/demystifying-the-carbon-neutrality-of-biomass/)

The storage and alternative-generation expansion uses July 2023 U.S. DOE technology strategy assessments, PNNL’s August 2022 technology assessment and primary project or programme publications. Inspected sections, date limits, access notes and project maturity are recorded in the storage and alternative-generation source notes. The current lessons use synthetic inputs for calculations. Research targets and advertised project ratings give context for questions about actual performance.

## Coverage map

| Anchor | Topics | Destination |
| --- | --- | --- |
| J 1; A 1 | Energy carriers, power, efficiency and conservation, consumption, climate, capacity factor | `energy-power`, `conversion-limits`, `resource-performance`, `lifecycle-impacts`. Nuclear and transport-fuel systems deferred to broader energy studies. |
| J 2; A 3 | Wind measurement, distributions, blades and rotors, power curve, farm effects | `wind-resource`, `wind-turbines`. Detailed aeroelastic design deferred. |
| J 3; A 4 | Dams, run-of-river, head, turbines, pumped hydro, flows and impacts | `hydropower`, `long-duration-storage`. Civil and hydraulic transient design deferred. |
| J 4; A 2 | Solar radiation components, variation, incidence and orientation | `solar-resource` |
| J 5; A 2 | Cells, module types, circuits, generation and system design | `photovoltaic-curves`, `solar-systems` |
| J 6; A 2 | Passive and active solar heat, heat pumps, CSP, steam turbines and efficiency | `conversion-limits`, `solar-systems`, `long-duration-storage`. Building envelope and heat-transfer design deferred. |
| J 7; A 4 | Tidal stream and range, wave devices, thermal gradients | `marine-geothermal` |
| J 8; A 5 | Biomass and algae, conversion, feedstock and sustainability | `bioenergy`, `lifecycle-impacts`. Detailed algae cultivation and fuel processing deferred. |
| J 9; A 1, 7 | Appraisal, development, discounting, environmental and public constraints | `discounted-cost`, `lifecycle-impacts`, `microgrid-sizing`. Jurisdiction-specific policy and contracting deferred. |
| J 10; A 7; J tutorial I | Electrical components, loads, grid integration, variable supply, EV flexibility | `energy-power`, `solar-systems`, `forecasting-flexibility`. Network analysis, protection and electrical transient behaviour belong in Power Systems Engineering. |
| J 11; A 6 | Batteries, pumped water, thermal, compressed air, mechanical and hydrogen storage | `battery-chemistry`, `battery-performance`, `long-duration-storage` |
| J 12; A 7 | Off-grid systems, microgrids, community use and integration | `microgrid-dispatch`, `microgrid-sizing`, capstone |
| J tutorials II–III; A 1 | Conduction, convection, radiation, head and fluid power | `conversion-limits`, `hydropower`, `wind-turbines`. Detailed heat transfer and fluid mechanics deferred. |
| DOE assessment supplement | Hydrothermal and enhanced geothermal | `marine-geothermal` |
| IEA PVPS and IEC supplements | EROI, boundaries, operational measurements and uncertainty | `resource-performance`, `solar-systems`, `wind-turbines`, `battery-performance` |
| Technology supplements | Direct solar process heat, wind-farm siting, hydro yield, ocean resource screening, engineered geothermal and biomass counterfactuals | `solar-process-heat`, `wind-farm-design`, `hydropower-site-design`, `marine-site-design`, `geothermal-projects`, `bioenergy-feedstock-systems` |
| DOE SI 2030 and PNNL supplements | Stationary cells, flow and metal–air, gravity and fast storage, pressure and cryogenic storage, thermal and hydrogen chains, multi-day sizing | `stationary-battery-choices`, `flow-and-metal-air`, `pumped-gravity-fast-storage`, `compressed-liquid-air`, `thermal-storage-services`, `hydrogen-storage-chain`, `storage-service-design` |

## Lesson outline

| Group and unit | Lesson | Immediate prerequisites | Learner outcome and media |
| --- | --- | --- | --- |
| Foundations · Energy accounting | `energy-power` | Entry preparation | Integrate a load trace and find peak power and energy. 4 drawings (`energy-power`, `two-loads`, `hidden-peak`, `meter-boundary`); Build a day of energy use lab. |
| same | `conversion-limits` | energy-power | Bound useful heat-engine output and audit a multi-stage conversion. 4 drawings (`conversion-limits`, `steady-balance`, `carnot-curve`, `heat-pump-flows`); Heat engine and heat pump lab. |
| same | `resource-performance` | conversion-limits | Separate capacity factor, availability, variability, density and EROI. 5 drawings (`capacity-availability`, `order-matters`, `power-density`, `energy-return`, `shrinking-potential`). |
| Foundations · Solar conversion | `solar-resource` | resource-performance | Project direct irradiance and distinguish plane-of-array irradiance from irradiation. 3 drawings (`three-sunlights`, `noon-heights`, `beam-spread`); Sun angle and incident beam lab. |
| same | `photovoltaic-curves` | solar-resource | Locate maximum power and interpret junction, light and temperature effects. 3 drawings (`power-rectangle`, `cell-junction`, `two-peaks`); Module I–V and P–V curves lab. |
| same | `solar-systems` | photovoltaic-curves, conversion-limits | Estimate string and inverter output and compare PV, direct thermal and CSP. 4 drawings (`solar-systems`, `series-parallel`, `shaded-string`, `heat-routes`); Size an inverter for a solar array lab. |
| Applied · Moving fluids and fuels | `wind-resource` | resource-performance | Weight energy production by frequency and identify wind data limits. 4 drawings (`wind-with-height`, `two-hours`, `wind-shares`, `evening-calm`); Turn a windy site into energy lab. |
| same | `wind-turbines` | wind-resource | Distinguish Betz, shaft and electrical power across operating regimes and assess wake effects. 5 drawings (`air-tube`, `blade-forces`, `betz-tube`, `control-regions`, `wake-behind`); Turbine power and the ideal extraction ceiling lab. |
| same | `hydropower` | conversion-limits | Compute power from head and flow and stored energy from a volume. 3 drawings (`hydropower`, `pumped-cycle`, `reservoir-claims`); Head, flow and stored water lab. |
| Applied · Alternative renewables and batteries | `marine-geothermal` | hydropower, wind-turbines | Screen tidal, wave, ocean thermal and geothermal sites by resource and conversion. 4 drawings (`tide-two-ways`, `wave-machines`, `ocean-layers`, `steam-three-ways`). |
| same | `bioenergy` | conversion-limits | Account for feedstock, useful heat and sustainable supply. 4 drawings (`biomass-routes`, `wet-and-dry`, `useful-heat`, `regrowth`). |
| same | `battery-chemistry` | energy-power | Trace ion and electron paths and compare chemistry choices. 3 drawings (`battery-chemistry`, `pack-of-cells`, `chemistry-choices`); Follow charge through a cell lab. |
| Applied · Alternative generation in practice | `solar-process-heat` | solar-systems | Compare direct solar heat and PV-driven heat pumps on a thermal service boundary. 3 drawings (`temperature-ladder`, `heat-two-ways`, `heat-tank-day`). |
| same | `wind-farm-design` | wind-turbines | Compare land-based, fixed-bottom and floating wind farms and build a net energy ledger. 4 drawings (`three-foundations`, `farm-from-above`, `farm-losses`, `more-but-late`); Turn the wind on a wind farm lab. |
| same | `hydropower-site-design` | hydropower | Apply river flow, environmental releases and turbine limits to estimate yield. 3 drawings (`river-bypass`, `duration-curve`, `river-year`); Share a river with a turbine lab. |
| same | `marine-site-design` | marine-geothermal | Estimate marine device output and match its time profile to island demand. 3 drawings (`spring-neap`, `wave-states`, `ocean-engine`); Run a tidal turbine for two weeks lab. |
| same | `geothermal-projects` | marine-geothermal, conversion-limits | Evaluate geothermal sources, net electric power and direct heat. 3 drawings (`three-wells`, `heat-cascade`, `well-ledger`). |
| same | `bioenergy-feedstock-systems` | bioenergy, resource-performance | Convert wet feedstock to fuel energy and define the comparison baseline. 4 drawings (`air-for-fuel`, `feedstock-chain`, `heat-hours`, `with-and-without`). |
| Advanced · Storage and operations | `battery-performance` | battery-chemistry | Calculate available energy and quantify losses, degradation and power limits. 4 drawings (`usable-window`, `empty-at-rates`, `charge-taper`, `meter-round-trip`); Battery charging and current taper lab. |
| same | `long-duration-storage` | battery-performance, hydropower | Compare thermal, mechanical, flow and hydrogen chains by service. 4 drawings (`heat-without-warming`, `three-mechanical`, `power-and-inventory`, `hydrogen-steps`). |
| same | `forecasting-flexibility` | solar-systems, wind-turbines, battery-performance | Compute residual demand and evaluate a forecast or load shift. 3 drawings (`net-load`, `forecast-misses`, `shift-the-work`); Research station dispatch lab. |
| Advanced · Energy storage technologies and design | `stationary-battery-choices` | battery-performance, long-duration-storage | Compare end-of-life service across lead-acid, lithium and sodium packs. 3 drawings (`cell-weights`, `sodium-two-ways`, `aged-sizing`); Size a battery for its last year lab. |
| same | `flow-and-metal-air` | stationary-battery-choices | Separate stack, inventory, auxiliary loads and deployment evidence. 3 drawings (`flow-plant`, `pump-share`, `breathing-iron`); Tank and stack of a flow battery lab. |
| same | `pumped-gravity-fast-storage` | long-duration-storage, hydropower | Evaluate reservoirs, solid gravity, flywheels and electrical-field storage. 3 drawings (`loop-kinds`, `weight-and-wheel`, `voltage-window`); Serve a one-minute pulse lab. |
| same | `compressed-liquid-air` | pumped-gravity-fast-storage | Trace pressure, heat and cryogenic storage and audit all energy inputs. 3 drawings (`air-cavern`, `liquid-air`, `two-inputs`). |
| same | `thermal-storage-services` | long-duration-storage, solar-process-heat | Size sensible and latent inventories and compare output routes. 3 drawings (`layered-tank`, `ice-at-night`, `pumped-heat`); Heat storage and electricity recovery lab. |
| same | `hydrogen-storage-chain` | compressed-liquid-air, thermal-storage-services | Calculate hydrogen inventory and returned electricity on one heating-value basis. 4 drawings (`split-water`, `three-machines`, `heating-values`, `hydrogen-backwards`); Work back from a load to hydrogen lab. |
| same | `storage-service-design` | flow-and-metal-air, hydrogen-storage-chain, forecasting-flexibility | Test outage and replenishment constraints. 3 drawings (`duty-shapes`, `two-ways-to-fall`, `fast-and-slow`); Storage duration and recharge lab. |
| Advanced · Microgrid design | `microgrid-dispatch` | forecasting-flexibility, long-duration-storage | Reconcile served load, losses, curtailment and stored energy through time. 4 drawings (`station-island`, `two-ledgers`, `state-carry`, `candidate-grid`); Research station dispatch lab. |
| same | `discounted-cost` | microgrid-dispatch | Compute and distinguish discounted LCOE and LCOS. 3 drawings (`shrinking-credits`, `storage-costs`, `cheap-but-absent`); Discount costs and energy lab. |
| same | `lifecycle-impacts` | bioenergy, marine-geothermal, discounted-cost | Compare land, materials, recycling and life-cycle impacts at consistent service. 4 drawings (`life-stages`, `two-footprints`, `spread-thinner`, `dominated`). |
| Capstone | `microgrid-sizing` | eight units | Optimise a discrete candidate set and defend a design against nominal and stress traces. Dispatch lab available in dispatch lesson. |

`microgrid-sizing` is the capstone assessment ID. Sizing method is introduced in `microgrid-dispatch` and applied across the final unit.

## Assessments and capstone

Every lesson has worked and revealable practice and a scored item. Six unit assessments test transfer across lesson boundaries, and the scored capstone checks independent project calculations. Its project rubric reviews the submitted analysis separately.

The isolated research station uses eight successive three-hour blocks with constant mean powers. Load in kW is [2,2,3,4,3,4,3,2], PV fractions are [0,0,.25,.75,.75,.25,0,0], and wind fractions are [.5,.5,.25,.25,.25,.25,.5,.5]. Fractions describe equivalent AC output per kW of DC PV nameplate or per kW of wind electrical nameplate. Cost and inventory factors use those same capacity bases. The stress trace removes wind in the last two blocks. Start each run with zero usable energy above reserve. Use a 4 kW bidirectional converter, separate charge and discharge efficiencies of 0.9, no imports, and greedy surplus-first dispatch. Report end energy for each run and disallow extrapolation to a cyclic or annual calculation without accounting for it. An optional flexible 3 kWh process moves from 18:00 to 12:00. Use the original load for candidate ranking.

Compare PV kW / wind kW / battery usable kWh tuples A (8,4,12), B (8,4,24), C (10,4,24), D (8,6,24). Installed costs in synthetic credits are 1000 per kW PV, 1600 per kW wind and 400 per usable kWh plus a common 2000 for the converter. Include a common present-value operating and recovery scope via 1000 credits maintenance at year 1 and 500 credits recovery at year 2, at 5%. Compare provisional embodied-emissions factors 500, 700 and 90 kg CO₂e per unit of corresponding capacity plus a common 200 kg for the converter. Require zero unserved energy in both traces, then minimise present cost. On those assumptions C is the least-cost tested feasible option (28,000 installed credits) and also has lower inventory emissions than D (10,160 versus 10,560 kg CO₂e). Present costs for C and D are 28,498.87 and 29,698.87 credits. Shifting process demand in A’s stress trace reduces unmet energy from 7.20 to 4.20 kWh without changing total demand. Normalised cost or carbon against delivered energy needs a representative lifetime trace.

## Media, model limits and oracles

| Surface | Independent case and model limits |
| --- | --- |
| Energy and resource accounting | Station load is 69 kWh with a 4 kW peak. A 1 MW plant delivering 2,190 MWh over 8,760 h has 25% capacity factor. Check meter boundary and hours before interpreting downtime. Carnot at 600/300 K is 50%, an upper bound on work from supplied heat. |
| Solar geometry | At 45° N on an ideal equinox at solar noon, elevation is 45°. An equator-facing slope of 45° intercepts all direct normal irradiance then and zero at midnight. Plot geometric elevation and horizontal and projected beam readouts. Ignore atmosphere, terrain and refraction. |
| PV curves | Use a synthetic knee I = Isc × [1 − (V/Voc)^8], Isc = 10 A and Voc = 40 V at reference conditions. Verify zero at both power endpoints and use differentiation to find Vm = Voc × 9^(−1/8) and Im = (8/9)Isc. Draw I–V and P–V separately. Uniform dimming scales current only, temperature moves Voc, and uneven shading is discussed in text without simulating bypass switching. |
| Wind curves | A synthetic 800 kW rotor has cut-in 3, rated 12 and cut-out 25 m/s. At 6 m/s cubic interpolation gives about 88.9 kW, at 12 m/s rated output is 800 kW, and at 25 m/s it is zero. A 50 m rotor at 12 m/s and 1.225 kg/m³ intercepts about 2.08 MW before the 16/27 limit. Model steady-state only. |
| Hydro and storage | 2 m³/s at 30 m net head and 0.85 efficiency gives 500.31 kW using freshwater density 1000 kg/m³ and g = 9.81 m/s². A 10 kWh AC charge followed by full discharge at 0.9 each way gives 8.1 kWh AC output. |
| Battery charging | Start at 20% with effective capacity as the C-rate denominator. The level where the current starts to fall depends on the charge rate: 95% at 0.2C, 79% at 0.5C, 63% at 1C and 29% at 2C, as measured on one cell type by Kalk et al. The levels in between are interpolated. The later exponential fall and the 95% stop are simplified. At 0.50C the taper starts after 1.18 h, the state at 1.5 h is 90.2% and 0.23C, and the stop is reached at 1.18 + 0.42 ln(4.2) ≈ 1.78 h. At 1.00C the stop is reached at 0.43 + 0.37 ln(7.4) ≈ 1.17 h, about two thirds of the time. In this lab, no charging is possible when the rate is zero or the start is already at the stop. |
| Thermal storage | For 1,000 kg of water and a 30 K swing, 125,400 kJ is 34.83 kWh thermal. Retain 80% and deliver 27.87 kWh heat, or convert it at an assumed 8% to 2.23 kWh AC. The limit for a 70 °C store and a 20 °C cold side is 14.6%. The latent case at 150 kJ/kg holds 41.67 kWh heat and delivers 2.67 kWh AC after the same hold and conversion. Zero mass or hold retention yields no delivery. |
| Outage and recharge | A full 150 kWh internal store retains 120 kWh. A flat 4 kW load for 24 h consumes exactly 96 kWh AC and empties it at 80% discharge efficiency. A 3 kW converter leaves 24 kWh of outage shortage. At 10 kW AC for 8 h and 90% charge efficiency, the empty store regains 72 kWh internally, leaving a 78 kWh refill gap. A 48 h outage with the original design leaves 96 kWh unmet. |
| Station dispatch | Independent exact-fraction recurrence before implementation. For A/B/C/D stress unmet energy is 7.2/0.99/0/0 kWh. C stress curtails 6 kWh, discharges 16.5 kWh and ends with 4.6167 kWh stored. Verify bus and storage conservation, zero storage and generation, converter limit, energy saturation, and shifted load conservation. Plot power profiles and stored energy in their respective units. |
| Discounting | With 1000 at year 0, 110 at year 1, 100 kWh at year 1 and a 10% rate, unit cost is 12.10 credits/kWh. Check year-zero convention, discounted output, charge cost and net recovery signs. |

Review misconceptions explicitly: kW and kWh are different quantities, CF is distinct from availability, mean wind speed cannot be cubed to obtain mean electrical power, the Carnot and Betz ceilings are ideal bounds, peak PV current and voltage occur at different points, C-rate is defined against charge capacity, a battery can end a day with unused energy, and low generation cost does not establish reliability. Verify all worked answers and keyed items, deterministic pure-model tests, a Vite compilation of lazy media, and an integrated keyboard path for a changed metric. Registration and shared browser verification belong to the integration lead. Site performance, field measurements and conformance remain outside this teaching verification.

## Original implementation verification

On 5 December 2026, the seven focused tests checked manifest integrity, analytic solar, PV and wind cases, four capacity candidates across both dispatch traces, model invariants across 576 dispatch configurations, and discounted costs. All 90 inline and reference expressions rendered with KaTeX. The repository Node suite and typecheck passed, and Vite compiled the published app plus an isolated course entry that included the course’s lazy media.

A temporary one-course catalogue mounted the actual Fieldbook app in Chromium without editing the registry. All 18 lesson routes, their registered media, and the capstone rendered at 320 px without page overflow. The Sources coverage map and equation reference loaded. On the dispatch lesson, Space on **Evening wind outage** increased **Unserved energy** from 0.00 to 7.20 kWh. Arrow Right on **Usable battery energy** lowered that to 6.30 kWh, and Reset restored 0.00 kWh. A dark desktop wind control check confirmed 0.0 kW electrical output at the upper wind-speed boundary. The integrated registry, preparation links, scoring persistence and shared navigation were later covered by the [Batch 8 validation](batch-08/README.md#final-validation). Independent subject-matter review and field validation remain pending.

## Storage and alternative-generation extension verification

The extension adds 13 lessons across two units, including seven dedicated storage lessons and lessons on solar process heat, offshore and land-based wind, hydroelectric site design, wave and ocean energy, geothermal, and biomass supply. The course has 31 lessons, eight unit reviews, one capstone, five static illustrations and seven labs. The prior course, lesson and assessment IDs are preserved.

The new storage comparisons hold delivery boundaries and input assumptions explicit. Independent reference arithmetic gives 51.9498 GWh for the wind farm, 275.1705 kW mean output for the hydro example, 2.23 kWh AC for the water-store electricity route and a 78 kWh internal refill gap after the 24-hour outage and eight-hour recharge. Human subject-matter and site review remain pending.

## Visual rebuild

Every lesson now has at least one drawing or lab: 110 drawings and 21 labs in 22 lesson places. The seven original labs keep their IDs. The independent review changed two of their models: battery charging and the share of heat that a hot-water store turns into electricity. The new labs use [plant-models.js](../src/courses/renewable-energy-engineering/labs/plant-models.js), whose functions are tested against the worked examples.

| New lab model | Limits to state in the lesson |
| --- | --- |
| Heat engine and heat pump | Quality is a chosen share of the reversible limit. |
| Array and inverter day | A sine-shaped clear day from 06:00 to 18:00 and a fixed 96% inverter. |
| Wind site | A Weibull distribution in 0.5 m/s bins with the 800 kW synthetic turbine. |
| Farm wakes | Jensen wakes in a three-by-three grid, thrust coefficient 0.8, growth 0.05 as is typical of open sea, power as the cube of speed, no ground reflection. |
| River split | Two river states, constant head and efficiency. |
| Tidal stream | One smooth spring–neap cycle, power coefficient 0.4 and a 0.7 m/s cut-in. The strongest current starts at 1.5 m/s. |
| Flywheel and capacitor | Energy as the square of speed or voltage, without losses or a power limit. |
| Hydrogen chain | 33.3 kWh/kg on the lower heating value basis, without compression. Bars show the energy for each kWh delivered. |
| Unit cost | Equal years, year-end upkeep and energy, no ageing or replacement. |

No subject-matter expert has reviewed these drawings or labs.
