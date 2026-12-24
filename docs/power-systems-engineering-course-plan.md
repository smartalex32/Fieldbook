# Power Systems Engineering course plan

## Audience and scope

Batch 8 reserves `power-systems-engineering` in the Energy discipline. The audience is STEM practitioners who can read a small circuit and work with algebra, complex numbers and basic derivatives. The Foundations group refreshes AC with circuit calculations. Applied develops network and operating-point studies. Advanced studies dynamic response, resilience and coupled simulation. The entry difficulty is Applied.

Electrical Engineering Fundamentals supplies Kirchhoff and Thévenin equivalents, sinusoidal circuits, AC power and ideal transformers. Numerical Methods and Optimization & Operations Research are optional preparation for nonlinear iteration and constrained dispatch. Modeling & Simulation, Distributed Simulation and Scientific & High-Performance Computing are optional preparation for coupling, numerical validation and scaling. The integration lead owns prerequisite links and registration.

Suggested published lesson targets are `electrical-engineering-fundamentals/ac-power`, `electrical-engineering-fundamentals/transformers`, `numerical-methods/open-root-solvers`, `optimization-operations-research/sensitivity`, `modeling-simulation/step-size`, `distributed-simulation/simulation-clocks` and `hpc/hpc-sparse-matrix-formats`.

Use SI and commonly used decimal prefixes, RMS phasors, international English, and synthetic operating scenarios. Use 60 Hz only where specified. The fictional Cedar Research Station hosts a feeder, a shore-side utility connection and an islandable local bus. Renewable Energy Engineering supplies resource behaviour, conversion yields, multi-period energy scheduling and equipment sizing. This course takes resource output, capability and headroom as inputs and studies the electrical behaviour.

Defaults applied from the authoring brief include the STEM audience, primary public sources, prerequisite-first design, a 10–15 minute target for introductory lessons, and continuation after the planning checkpoint. Allow 12–20 minutes per lesson including worked practice, about 5 minutes per unit check and 45 minutes for the capstone. IDs and units below are the initial publication contract.

## Sources

Public material inspected on **2026-12-05**. Standard entries below are public scope or index pages. No private clauses, compliance thresholds or implementation requirements are inferred from them.

| Reference | Evidence inspected and use |
| --- | --- |
| James L. Kirtley Jr., [MIT OCW 6.061 Introduction to Electric Power Systems, readings](https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/pages/readings/), Spring 2011, 2007 course notes chs. 1–12 | Chapter inventory cross-check. Chs. 1–5 ground circuit models, AC, polyphase, symmetrical components and load flow. Chs. 6 and 8–10 ground magnetics, loss mechanisms and machine equivalents. Ch. 7 is identified by title only. |
| A. K. Sinha, [IIT Kharagpur/NPTEL Power System Analysis](https://nptel.ac.in/courses/108105067), public lecture inventory | Independent scope cross-check. The indexed inventory covers one-lines, line and component models, power flow, sequence/fault methods and stability. The generic syllabus attachment resolves to an invalid URL. |
| Debapriya Das, [IIT Kharagpur/NPTEL Power system analysis](https://onlinecourses.nptel.ac.in/e-learning/preview/noc21_ee77), 2021 | Public course-index description independently corroborates the per-unit, transmission, load-flow, short circuit and stability sequence. |
| NPTEL, [Computer Aided Power System Analysis, syllabus](https://archive.nptel.ac.in/content/syllabus_pdf/108107028.pdf) | Sparse methods, contingencies, transient and small-signal studies. |
| U.S. Energy Information Administration, [How electricity is delivered to consumers](https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php) | Generation, transmission, substations, distribution and balancing. |
| U.S. Department of Energy, [Integrated Distribution System Planning](https://www.energy.gov/oe/integrated-distribution-system-planning) and [DOE Distributed Energy Resource Interconnection Roadmap](https://www.energy.gov/cmei/i2x/doe-distributed-energy-resource-interconnection-roadmap) | Scenario forecasting, hosting studies and coordination across the distribution and bulk-system interface. |
| U.S. Department of Energy, [Energy Additions and the Unique Role of Microgrids](https://www.energy.gov/oe/articles/energy-additions-and-unique-role-microgrids) | Microgrid resource and resilience context. |
| IEEE Standards Association, [IEEE 1547-2018](https://standards.ieee.org/ieee/1547/5915/), [IEEE 1547a-2020](https://standards.ieee.org/ieee/1547a/7696/), and [IEEE 2800-2022](https://standards.ieee.org/ieee/2800/10453/) | IEEE 1547-2018 covers DER interconnection and interoperability at typical distribution voltages. The 2020 amendment addresses abnormal operating performance Category III flexibility. IEEE 2800-2022 covers applicable inverter-based resources interconnecting with transmission and sub-transmission systems. |
| North American Electric Reliability Corporation, [Reliability Standards](https://www.nerc.com/standards/reliability-standards), [numbering guide](https://www.nerc.com/globalassets/standards/resources/documents/nerc_standards_numbering_system.pdf) and [BAL-003-2](https://www.nerc.com/standards/reliability-standards/bal/bal-003-2) | BAL, PRC, TPL and VAR families and the stated purpose of frequency response. Illustrates North American bulk-system practice. |
| Nikos Hatziargyriou et al., [Definition and Classification of Power System Stability – Revisited & Extended](https://pure.manchester.ac.uk/ws/files/232486440/Definition_and_Classification_of_Power_System_Stability_Revisited_Extended_.pdf), IEEE Transactions on Power Systems 36(4), 3271–3281, 2021 | Task-force publication, §IV distinguished rotor angle, voltage, frequency, converter-driven and resonance mechanisms. |
| Yashen Lin et al., [Research Roadmap on Grid-Forming Inverters](https://www.nrel.gov/docs/fy21osti/73476.pdf), NREL/TP-5D00-73476, 2020, §§1–3 | Control families, frequency, voltage, protective interactions and modelling limits. |
| Ray D. Zimmerman and Carlos E. Murillo-Sánchez, [MATPOWER User’s Manual](https://matpower.org/docs/MATPOWER-manual-8.1.pdf), version 8.1, §§3–6, and [case9 data](https://matpower.org/docs/ref/matpower5.0/case9.html) | Branch model, AC/DC formulations, continuation, OPF and a 100 MVA public study case. Case table used for the independently checkable load total and DC slack arithmetic. |
| pandapower maintainers, [Power Flow](https://pandapower.readthedocs.io/en/v3.5.6/powerflow.html), [change log](https://pandapower.readthedocs.io/en/latest/about/changelog.html) and [tagged releases](https://github.com/e2nIEE/pandapower/releases) | Balanced and asymmetric interfaces. GitHub lists 3.5.6 and the development docs label themselves 4.0.0 with an upcoming-release section. Pin a tested version in external studies and use matching docs. |
| Electric Power Research Institute, [Introduction to OpenDSS](https://opendss.epri.com/) | Multi-phase distribution analysis and sequential quasi-static time-series modes. |
| IEEE PES Distribution Test Feeder Working Group, [published benchmark inventory](https://github.com/ieee-pes-amps/dtf-dev) | IEEE 13-bus distribution baseline enables phase-aware comparisons. Record which files and control states were used. |
| GMLC, [HELICS Timing Configuration](https://github.com/GMLC-TDC/HELICS/blob/v3.7.1/docs/user-guide/fundamental_topics/timing_configuration.md) and [v3.7.1 release](https://github.com/GMLC-TDC/HELICS/releases/tag/v3.7.1) | Timing periods, minimum deltas and coordination. The release entry confirms the tag. |
| GridOPTICS, [GridPACK releases](https://github.com/GridOPTICS/GridPACK/releases), v3.7.0 entry | Large-system simulation, dynamic models and parallel runs. The release entry confirms the tag. Tool versions are provenance examples. The course runs its own JavaScript models. |

## Coverage map

| Topic | Curriculum cross-check | Lesson destination |
| --- | --- | --- |
| One-lines and generation/transmission/distribution | IIT lectures 1–2, EIA | `grid-architecture` |
| Network laws, equivalents, AC power flow in linear circuits | MIT chs. 1–2 | `ac-waveforms`, `complex-power`, `network-admittance` |
| Polyphase and scaling | MIT ch. 3, Das introduction | `three-phase`, `per-unit` |
| Synchronous and induction machines, machine magnetics and losses | MIT chs. 6, 8–10, IIT synchronous machine lectures | `electric-machines`, `power-transformers`. Winding-level design, force derivation and detailed stray loss computation are deferred. |
| Power electronic motor drives, commutator and permanent magnet motors | MIT chs. 7, 11–12 | Deferred to drives and machine design. Converter terminal behaviour is introduced in `inverter-resources` |
| Transformers and load models | IIT component lectures | `power-transformers`, `network-admittance`, `voltage-stability` |
| Three-phase inductance, capacitance, line models and voltage control | IIT transmission lectures | `transmission-lines`, `voltage-stability`. Conductor geometry integrals and distributed wave derivations are deferred. |
| AC load flow and numerical methods | MIT ch. 5, IIT Power Flow I–VII | `network-admittance`, `ac-power-flow`, `dc-power-flow` |
| Short circuit, sequence construction, asymmetric faults, large network Z-bus | MIT ch. 4, IIT short-circuit and fault lectures | `sequence-components`, `short-circuit-protection`. Large sparse inversion and algorithm implementation are deferred. |
| Operating scenarios, dispatch, optimal power flow and forecast uncertainty | MATPOWER §§4–6, DOE distribution planning | `forecasting-dispatch`, `optimal-power-flow` |
| Large and small disturbances, voltage and frequency response | IIT Stability I–VIII, NPTEL computer-aided syllabus, IEEE task force, NERC BAL | `frequency-control`, `voltage-stability`, `angle-stability` |
| Protective selectivity, contingencies and evidence | IIT short circuit, NERC PRC/TPL | `short-circuit-protection`, `contingency-studies` |
| Inverter resources, grid-edge control, islands, modern grid coordination | NREL roadmap, DOE microgrid and planning sources, IEEE 1547/2800 scope | `inverter-resources`, `microgrid-operation`, `smart-grid-observability` |
| Multi-tool benchmarking and co-simulation | MATPOWER, IEEE PES, pandapower, OpenDSS, HELICS, GridPACK | `grid-cosimulation` |

MIT and IIT agree on equivalent circuits, polyphase/sequence networks, machine models and load flow. IIT provides more depth on transmission parameters, component integration, faults and stability. The standards, national-lab reports and simulator manuals extend the course to balancing, grid-edge operation and computational evidence.

## Outline

| Group and unit | Lesson ID and title | Preparation | Observable outcome | Media |
| --- | --- | --- | --- | --- |
| Foundations · Grid and sinusoidal quantities | `grid-architecture` — From generator to feeder | Algebra and basic circuits | Trace a one-line and close a real-power balance | 4 drawings (`grid-architecture`, `grid-journey`, `supply-balance`, `power-and-energy`) |
| | `ac-waveforms` — Waveforms, RMS and phasors | grid-architecture | Convert peak and RMS and interpret a phase lag | 4 drawings (`one-cycle`, `rms-heating`, `rotating-arrow`, `coil-and-capacitor`); Waveforms and RMS phasors lab |
| | `complex-power` — Active, reactive and apparent power | ac-waveforms | Compute complex power and quantify compensation | 3 drawings (`power-in-time`, `same-work`, `local-capacitor`); Move along the power triangle lab |
| Foundations · Three-phase networks | `three-phase` — Balanced and unbalanced three-phase circuits | complex-power | Choose line/phase relationships or a phase-by-phase solution | 5 drawings (`three-phase`, `three-waves`, `line-from-phases`, `steady-total`, `neutral-return`); Compare three phase currents and their neutral lab |
| | `per-unit` — Per-unit bases across voltage levels | three-phase | Refer impedances to consistent common bases | 3 drawings (`per-unit`, `divide-by-base`, `same-ohms`) |
| Foundations · Grid equipment | `electric-machines` — Synchronous and induction machines | three-phase, per-unit | Relate poles, frequency, speed and torque-transfer mechanisms | 3 drawings (`electric-machines`, `rotating-field`, `slip-race`); Race the rotor against the field lab |
| | `power-transformers` — Transformer ratios, taps and loading | per-unit | Identify usable equivalent circuit elements and loading constraints | 4 drawings (`power-transformers`, `turns-ratio`, `tap-changer`, `apparent-loading`); Feeder loss and transformer loading lab |
| | `transmission-lines` — Line models, losses and regulation | power-transformers | Select a line model and estimate losses and voltage change | 3 drawings (`transmission-lines`, `double-voltage`, `drop-along-line`); Feeder loss and transformer loading lab |
| Applied · Network solution | `network-admittance` — Building the bus admittance matrix | transmission-lines | Stamp a series branch, shunts and bus injections | 4 drawings (`network-admittance`, `current-from-neighbours`, `injection-sign`, `breaker-island`) |
| | `ac-power-flow` — AC load flow with Gauss–Seidel and Newton | network-admittance | Specify bus types and assess iterative solutions | 5 drawings (`bus-types`, `reactive-limit`, `gauss-steps`, `newton-step`, `mismatch-race`); Two-bus power flow and voltage margin lab |
| | `dc-power-flow` — Screening flows with the DC approximation | ac-power-flow | Calculate angle-based flows and name missing AC evidence | 3 drawings (`straight-sine`, `path-split`, `dc-omits`); Two-bus power flow and voltage margin lab |
| Applied · Scheduling and real-time control | `forecasting-dispatch` — Forecast error and economic dispatch | dc-power-flow | Dispatch within limits and evaluate headroom against forecast scenarios | 3 drawings (`forecast-band`, `stack-dispatch`, `ramp-limit`); Schedule two generators lab |
| | `optimal-power-flow` — Network-constrained dispatch | forecasting-dispatch, ac-power-flow | Explain how a binding network limit changes least-cost dispatch | 3 drawings (`transfer-ceiling`, `feasible-segment`, `price-of-limit`); Schedule two generators lab |
| | `frequency-control` — Frequency, droop and synchronisation | forecasting-dispatch, electric-machines | Predict initial frequency change and primary offset, distinguish secondary restoration | 4 drawings (`frequency-control`, `spinning-store`, `droop-line`, `sync-check`); Balance and frequency after a demand step lab |
| Advanced · Stability and resilience | `voltage-stability` — Voltage limits and the loadability curve | ac-power-flow, frequency-control | Interpret an algebraic voltage margin and select follow-up evidence | 3 drawings (`load-types`, `nose-curve`, `two-questions`); Two-bus power flow and voltage margin lab |
| | `angle-stability` — Large excursions and small oscillations | frequency-control, ac-power-flow | Choose between a nonlinear transient trajectory and a local modal calculation | 3 drawings (`angle-stability`, `equal-area`, `ring-down`); Swing a rotor through an event lab |
| | `sequence-components` — Positive, negative and zero sequence | three-phase, network-admittance | Decompose three phasors and interpret a neutral return | 3 drawings (`three-patterns`, `patterns-add`, `zero-return`); Build three currents from three patterns lab |
| | `short-circuit-protection` — Fault models and protective selectivity | sequence-components, electric-machines | Interpret a synthetic fault result and explain selective isolation | 4 drawings (`short-circuit-protection`, `thevenin-fault`, `sequence-series`, `protection-zones`); Find the current in a fault lab |
| | `contingency-studies` — Checking credible single outages | optimal-power-flow, short-circuit-protection, voltage-stability | Compare pre/post-contingency results using a stated limit and corrective criterion | 3 drawings (`two-routes`, `corrected-route`, `time-to-act`); Lose one of two routes lab |
| Advanced · Distributed and coupled systems | `inverter-resources` — Interconnection and inverter controls | frequency-control, voltage-stability, short-circuit-protection | Apply a capability circle and explain grid-following/forming roles and scope boundaries | 3 drawings (`two-controls`, `capability-circle`, `standard-scopes`); Share an inverter between two jobs lab |
| | `microgrid-operation` — Import, island and restore a microgrid | inverter-resources, contingency-studies | Check grid-connected and islanded adequacy, reference and steady frequency constraints | 3 drawings (`microgrid-boundary`, `power-not-energy`, `back-to-grid`); From utility connection to island lab |
| | `smart-grid-observability` — Measurements, state estimates and coordination | microgrid-operation, network-admittance | Reject a stale measurement and distinguish measured, estimated and commanded values | 4 drawings (`smart-grid-observability`, `sampling-speeds`, `meter-fit`, `stale-reading`) |
| | `grid-cosimulation` — Benchmarking and co-simulation | smart-grid-observability, angle-stability | Specify boundary contracts, replay order and step sensitivity evidence | 3 drawings (`grid-cosimulation`, `who-solves-what`, `hold-step`) |

## Labs and assessments

| Lab ID | Controls and interpretation | Model boundary |
| --- | --- | --- |
| `waveforms` | Frequency and current lag, with playback. Two turning arrows draw the voltage and current waves. | Pure sinusoids at 120 V and 10 A RMS. The two arrows use different scales. |
| `three-phase` | Current in phase c. Follow the four wires, the arrows joined tip to tail and the three waves with their sum. | Rigid balanced source, four-wire wye, unity power factor and 10 A in phases a and b. |
| `power-triangle` | Active demand, inductive demand and compensation. See which wires carry the reactive power. | Constant P and Q at nominal voltage, aggregate sinusoidal power. |
| `rotor-slip` | Frequency, poles and slip, with playback. The rotor falls behind the rotating field. | Steady speeds. No torque curve or starting. |
| `loading` | Line voltage and delivered power. Line thickness shows current, and the bar shows the transformer loading. The transformer lesson plots current and heat against power, and the line lesson plots heat against voltage. | Balanced three phase, fixed lagging power factor, series R and X per phase, no charging or tap loop. |
| `two-bus-flow` | Load and line reactance. One view for each lesson: mismatch after each solver step, DC and AC angle, or the voltage curve with its fold. | Two buses, constant PQ at a fixed ratio, purely inductive branch, one fixed reference, no shunts or reactive limits. |
| `dispatch` | Demand with ramp and a demand jump, or demand with a line limit. | Two running units with constant cost per MWh, one moment, no losses. |
| `frequency` | Demand step, inertia and droop response, with playback. Power in and out of the spinning machines beside the frequency trace. | Coherent one-area model, instantaneous unsaturated droop and linear damping, no governor lag or secondary loop. |
| `rotor-swing` | Event length, inertia and turbine power, with playback. Energy gained and given back beside the angle over time. The longest safe event is rounded down. | Classical undamped machine on a stiff bus. The swing can go down to about −73°, so the axis starts at −90°. Transfer drops to one fifth during the event. |
| `sequence-patterns` | Size of the positive, negative and zero patterns. Build each phase current tip to tail. | All three phase a components at angle zero. |
| `fault-current` | Fault type, zero-sequence reactance and fault resistance. The tower beside the sequence circuits. | 1 p.u. source, Z₁ = Z₂ = j0.20 p.u., symmetrical current only. |
| `route-outage` | Demand, local supply and the loss of one of two routes. | Lossless DC flow on two equal routes with a fictional 60 MW limit. |
| `inverter-limit` | Requested P and Q and which one has priority. | Circular 60 kVA limit at nominal voltage. |
| `microgrid` | Utility switch, battery reference, load and solar output. Follow the flows and the reactive room. | Static lossless bus with fixed reactive demand, simplified active headroom and droop. No switching waveform or battery energy. |

One scored check and at least one worked practice item per lesson. Each of seven unit assessments uses new numerical or interpretive questions to connect lessons. The capstone uses a baseline, a higher-load case and a synthetic utility interruption at Cedar. It asks learners to submit a dated one-line, basis, model inputs, residuals, electrical limits, a controller/interface trace and the evidence needed before any decision. The scored portion checks selected interpretations. The project is self-reviewed against explicit evidence criteria.

## Verification register

Independent expected values come from hand identities, a closed-form solution separate from the iterators, or published input tables. Record focused test results after implementation.

| Case | Independent expected result |
| --- | --- |
| 60 Hz with 30° lag, 120 V and 10 A RMS | Period 16.667 ms, lag 1.389 ms, voltage peak 169.706 V and current peak 14.142 A. One-cycle sampled RMS should recover the inputs. |
| Four-wire wye, 120 V phase RMS and unity PF, phases A and B each at 10 A RMS | With phase C at 10 A, neutral current is zero and total power is 3.60 kW. At 0 A the neutral magnitude is 10 A and total power is 2.40 kW. At 15 A the neutral magnitude is 5 A. The line-to-line magnitude stays 207.846 V. |
| 80 kW, 60 kvar with 30 kvar local compensation | 100 kVA and 0.80 initially. Final Q = +30 kvar and apparent power ≈85.44 kVA. At 60 kvar net Q is zero and at 80 kvar leading. |
| 0.9 MW at 0.9 PF and 10 kV line-line | 1 MVA, 57.735 A, 3 kW copper loss at 0.30 Ω per phase. Double voltage and current halves, with 0.75 kW loss and unchanged MVA at a fixed apparent-power rating. |
| Lossless two-bus branch, sending voltage 1 p.u., x = 0.5 p.u., P = 0.6 and Q = 0.2 p.u. demand | For u = Vr², u² − 0.8u + 0.10 = 0. Upper root ≈0.644949 and Vr ≈0.803087 p.u. Both iterations must agree and close residuals. DC angle is −0.30 rad. At P = 0.8 and Q = 0.4 the discriminant is negative. |
| Illustrated MATPOWER case9 | Demand sums to 315 MW from buses 5, 7 and 9, and generators 2 and 3 supply 248 MW in the specified snapshot. Slack is 67 MW for the DC balance neglecting losses. AC slack needs a solve with the selected case version. |
| −10 MW deficit on 100 MVA at 60 Hz, H = 5 s, D = 5 MW/Hz, K = 20 MW/Hz | M = 16.667 MW·s/Hz, initial slope −0.6 Hz/s, settled deviation −0.4 Hz, time constant 2/3 s. Use one time constant to check 1−exp(−1) of the settled change. |
| Island: 80 kW load, 35 kvar, 60 kVA inverter at 36 kW, dispatchable local reference | Inverter Q ceiling is 48 kvar at nominal voltage, 35 kvar is dispatched and 13 kvar remains. Active pickup is 44 kW with 56 kW headroom. Primary equilibrium of 59.56 Hz passes the fictional 59.5–60.5 Hz band. Pickup at its 100 kW limit gives 59.00 Hz and fails the frequency screen. Without a local reference the island has no supported voltage or frequency result. |
| Sequence and fault spot checks | Currents (30,0,0) A give 10 A in each sequence and 30 A neutral return magnitude. For a 1 p.u. source and j(0.2+0.2+0.4) p.u. sequence sum, a bolted phase-to-ground result is 3.75 p.u. |
| Timing interface | A 0.40 MW step occurring immediately after sampling and held stale for 0.25 s yields at most 0.10 MJ interface energy discrepancy for this single held interval. At 0.125 s it is 0.05 MJ. The worked row publishes +0.40 MW and +0.10 Mvar of feeder import, mapped to −0.40 MW and −0.10 Mvar of upstream injection at the same terminal. |

Notation uses lower-case v/i for instantaneous values, upper-case V/I for RMS magnitudes and bold or explicitly named complex phasors, P/Q for active/reactive power, S for complex power with bars indicating magnitude, R/X for resistance/reactance, Y for admittance, H for inertia constant and δ for rotor or specified relative angle. Demand uses positive consumption, bus equations use generation minus demand, and capacitor contribution is subtracted from load Q.

## Limits and misconceptions

Phase voltage bases and total three-phase power must agree. Reactive compensation reduces upstream current under stated assumptions, and can overcompensate. Slack is a power-flow modelling role. Solver convergence establishes an equation residual and needs separate equipment, voltage and dynamic criteria. Modelled low-voltage roots and non-convergence require further study. Primary droop arrests frequency and permits a steady offset. Static capability, transient stability, controller interaction and energy adequacy need different evidence. One-line drawing distance carries no impedance information.

Future candidates include detailed winding and converter design, harmonic and insulation coordination studies, travelling waves and electromagnetic transients, full state-estimation and stability toolchains, production protection settings, commissioning and jurisdictional compliance studies. Scope excludes sabotage, intrusion and intentional disruption. All scenarios support normal operation and resilience on synthetic or public educational networks.

The author verified reproducible examples and pure model tests. An independent AI review and the integration evidence are linked from the [Batch 8 report](batch-08/README.md). Human review remains pending.

## Implementation verification

Author-verified on 2026-12-05. The manifest imports and indexes in Node. Focused tests check the planned lesson order, coverage, scored checks, mathematical rendering and all six lab models. At 100% load and 0.50 p.u. reactance, Gauss–Seidel and Newton reproduce the 0.803087 p.u. analytic upper voltage within tolerance. A near-fold test also distinguishes a Gauss–Seidel iteration limit from disappearance of the analytic solution.

A temporary in-memory course registration for Vite compiled the course and verified all 23 lesson routes, their media and lab reset controls, reference and Sources at 320 and 1280 px in both Chromium themes. Keyboard checks covered glossary and figure focus, lesson completion and the persistence of lesson, unit and capstone scores.

For a production-browser regression, open `complex-power`, focus **Compensation**, and press **Right Arrow**. **Apparent demand** changes from 85.44 to 83.82 kVA and Reset restores 85.44 kVA. In `microgrid-operation`, use **Space** on **Utility connection closed** to move **Steady frequency** from 60.00 to 59.56 Hz. Clearing **Local voltage reference available** then reports **Island screen failed**.

The integration check compares the two-bus outputs and case9 DC balance with pandapower 3.5.6. That evidence covers the stated steady-state cases. Co-simulation interoperability, live grid performance, jurisdictional compliance and human subject-matter approval remain outstanding.
