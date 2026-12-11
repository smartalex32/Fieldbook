# Spacecraft Systems Engineering course plan

Course ID `spacecraft-systems-engineering` · Domain `space-systems` · Batch 16 · Status: implemented in an isolated worktree, awaiting integration and registration. Independent pure-model review is recorded below.

The course follows the conceptual design of **Larkspur Concept**, a synthetic small scientific satellite. Larkspur Concept carries a visible and thermal-infrared imaging radiometer that measures lake surface temperature and water colour. It flies in a 550 km circular, near-polar Sun-synchronous orbit. Every Larkspur Concept number is a teaching value chosen to be plausible for a 100 kg-class civilian microsatellite. The 550 km lake-monitoring concept has its own orbit, resource, payload and contact assumptions. The concurrent Space Mission Operations course uses a larger synthetic operations configuration.

## Audience and scope

**Audience.** STEM professionals, including software and electrical engineers, who need to reason about how a spacecraft's subsystems share mass, power, heat, pointing and data. Difficulty at entry: **Applied**.

**Entry skills (required preparation).** Rearrange algebraic equations and keep track of SI units and prefixes. Use scientific notation and base-10 and natural logarithms. Read line graphs and tables. Use the ideas of force, energy and power (P = E/t). Use a sine and cosine in a right triangle.

**Depth reached.** Learners size and check the main resource budgets of a small scientific satellite with first-order models. These include mass with growth allowances, orbit-average power and eclipse energy, solar arrays and batteries, single-node radiative thermal balance, single-axis attitude dynamics with wheel limits, disturbance torques, structural frequency and margin of safety, rocket-equation propellant budgets, series and parallel reliability and daily data balance. They interpret coupled trades and justify a conceptual design against stated requirements. The course stops at the conceptual and preliminary design level. Detailed finite-element analysis, multi-node thermal networks, attitude estimation filters, flight software implementation and launch-vehicle coupled loads analysis are left to specialist study.

**Ownership and boundaries.** Following the Batch 16 contract, this course owns vehicle architecture and subsystem integration. Orbit design and impulsive manoeuvre geometry belong to [Orbital Mechanics & Space Systems](#course/orbital-mechanics-space-systems/overview). Learners use the beta angle, contact minutes, magnetic field and atmospheric density as **external inputs**, labelled as such in text and labs. Contact scheduling and anomaly operations belong to Space Mission Operations & Ground Systems. Environmental models and their uncertainty belong to Space Environment & Space Weather. Both are concurrent Batch 16 courses, so they appear only as **Further study** without route links.

**Observation, estimate and decision.** The case keeps three kinds of statement apart in lessons, figures and labs. An *input* is an observation or a value supplied by another team, such as the beta angle from orbit analysis or the contact minutes from the ground schedule. A *model estimate* is what a course model calculates from those inputs, such as an equilibrium temperature. An *engineering decision* is what the team chooses after comparing estimates with requirements and margins, such as enlarging the radiator.

**Propulsion boundary.** Propulsion teaches momentum, thrust, specific impulse, the ideal rocket equation, propellant budgets and a qualitative comparison of civilian technology classes for orbit maintenance, collision avoidance and disposal. It contains no thruster, nozzle, propellant-chemistry or feed-system design detail.

**Input defaults applied.**

| Field | Default applied |
| --- | --- |
| Audience | Brief default (STEM professionals studying an unfamiliar discipline) |
| Scope | Batch 16 Course 2 topic list, reconciled with two independent curricula (MIT 16.851 and the NASA Small Spacecraft Technology State-of-the-Art report) |
| Provided sources | None beyond the Batch 16 brief. Public authoritative sources researched. |
| Exclusions | Brief default plus the Batch 16 propulsion boundary |
| Course ID | Reserved roadmap ID `spacecraft-systems-engineering` |
| Review checkpoint | `no` |

**Study time basis.** Explanation-only introductions are 5 minutes each. Each of the two explanation-only bridges is 5 minutes. Practice lessons are 18 to 22 minutes, depending on the number of concepts, examples and labs. Each unit review is 6 minutes and the capstone is 90 minutes. The overview total is the sum of lesson minutes plus these assessment allowances.

## Preparation by stage

| Skill or concept | First lesson that uses it | Earlier lesson, introductory bridge, or linked refresher |
| --- | --- | --- |
| Write a requirement that can be verified | `requirements-from-science` | Optional refresher: Systems Engineering [`measurable-requirements`](#course/systems-engineering/measurable-requirements) |
| Orbit regimes and what a spacecraft bus provides | `payload-and-bus` | Optional refresher: Orbital Mechanics [`spacecraft-subsystems`](#course/orbital-mechanics-space-systems/spacecraft-subsystems) |
| Power, current, voltage and energy | `power-modes-and-energy` | Optional refresher: Electrical Engineering [`current-resistance-power`](#course/electrical-engineering-fundamentals/current-resistance-power) |
| Natural frequency of a mass on a spring | `stiffness-and-natural-frequency` | Taught in the lesson. Optional refresher: Mechanical Engineering [`impact-and-vibration`](#course/mechanical-engineering-materials-science/impact-and-vibration) |
| Stress, allowable stress and factor of safety | `strength-and-margins-of-safety` | Optional refresher: Mechanical Engineering [`structural-loads-and-safety`](#course/mechanical-engineering-materials-science/structural-loads-and-safety) |
| Circular orbit period and orbit geometry | `sunlight-and-eclipse` | Period refreshed in the lesson. Beta angle supplied as an external input. Optional: Orbital Mechanics [`orbit-regimes`](#course/orbital-mechanics-space-systems/orbit-regimes) |
| Conduction and heat paths | `radiative-heat-transfer` | Optional refresher: Physics [`heat-paths-and-resistance`](#course/physics-for-engineers/heat-paths-and-resistance) |
| First-order transients and time constants | `heaters-and-thermal-transients` | Introduced in `thermal-response-bridge` before calculation. Optional refresher: Applied Engineering Mathematics [`first-order-balances`](#course/applied-engineering-mathematics/first-order-balances) |
| Rotations and quaternions | `describing-attitude` | Optional refresher: Coordinate Systems [`quaternions-and-slerp`](#course/coordinate-systems-transformations/quaternions-and-slerp) |
| Torque, moment of inertia and angular momentum | `rigid-body-attitude-dynamics` | Optional refreshers: Physics [`rigid-body-rotation`](#course/physics-for-engineers/rigid-body-rotation) and [`angular-momentum-and-gravity`](#course/physics-for-engineers/angular-momentum-and-gravity) |
| Feedback loop, error and correction | `rigid-body-attitude-dynamics` | Optional refresher: GNC [`inside-a-feedback-loop`](#course/guidance-navigation-control/inside-a-feedback-loop) |
| Second-order response, damping and overshoot | `rigid-body-attitude-dynamics` | Introduced in `attitude-feedback-bridge` before calculation. Optional refresher: Applied Engineering Mathematics [`second-order-response`](#course/applied-engineering-mathematics/second-order-response) |
| Serial buses and microcontroller memory | `flight-computers-and-buses` | Optional refresher: Embedded [`emb-buses-uart-spi-i2c`](#course/emb/emb-buses-uart-spi-i2c) |
| Watchdogs and safe states | `onboard-software-and-safe-mode` | Optional refresher: Embedded [`emb-watchdogs-fault-safety`](#course/emb/emb-watchdogs-fault-safety) |
| Decibels and a link budget | `communications-subsystem` | Optional refresher: Communications [`thermal-noise-and-budget`](#course/communications-engineering/thermal-noise-and-budget) |
| Natural logarithm and exponential | `delta-v-and-propellant` | Optional refresher: Applied Engineering Mathematics [`exponentials-and-logarithms`](#course/applied-engineering-mathematics/exponentials-and-logarithms) |
| Impulsive manoeuvre Δv | `delta-v-and-propellant` | Values supplied as inputs. Optional: Orbital Mechanics [`impulsive-manoeuvres`](#course/orbital-mechanics-space-systems/impulsive-manoeuvres) |
| Constant failure rates and exponential waiting times | `reliability-and-redundancy` | Optional refresher: Probability [`rates-and-waiting`](#course/probability-statistics-data-analysis/rates-and-waiting) |
| Failure modes and effects | `fault-management` | Optional refresher: Risk Management [`failure-modes-and-effects`](#course/risk-management-decision-analysis/failure-modes-and-effects) |
| Weighted trade study | `coupled-resource-trade` | Optional refresher: Systems Engineering [`trade-studies`](#course/systems-engineering/trade-studies) |

The overview lists the four preparation lessons named in the Batch 16 preflight (Systems `trade-studies`, Electrical `current-resistance-power`, Mechanical `structural-loads-and-safety`, GNC `inside-a-feedback-loop`), and the lessons above link their refreshers through `relevance` where they are first needed. The reference page links to Space Mission Operations and Space Environment for further study.

## Sources

Access date for every online source: 11 December 2026.

### Inspected primary sources

These were opened during planning and the facts used from them were checked.

- **[MIT16851]** MIT OpenCourseWare. *16.851 Satellite Engineering*, Fall 2003, Calendar. https://ocw.mit.edu/courses/16-851-satellite-engineering-fall-2003/pages/calendar/ — Independent curriculum A. Lecture order: launch systems, orbital mechanics, power, propulsion, environment, optics, attitude determination and control, formation flight, structures, cost, software, autonomy, computer systems, telemetry tracking and control, communication, reentry, thermal control, ground systems.
- **[SOA]** NASA Small Spacecraft Systems Virtual Institute. *State-of-the-Art of Small Spacecraft Technology*, 2026 edition. https://www.nasa.gov/smallsat-institute/sst-soa/ — Independent curriculum B. Chapter order: platforms, power, in-space propulsion, guidance navigation and control, structures materials and mechanisms, thermal control, avionics, communications, integration launch and deployment, ground data systems and operations, identification and tracking, deorbit systems.
  - [SOA-2] Ch. 2 Complete Spacecraft Platforms. https://www.nasa.gov/smallsat-institute/sst-soa/platforms — CubeSat and ESPA-class platforms.
  - [SOA-3] Ch. 3 Power. https://www.nasa.gov/smallsat-institute/sst-soa/power/ — Multi-junction cells nominally 30% efficient (high 34%). Li-ion cells 150–265+ Wh/kg (Table 3-6). Depth of discharge, temperature and rate as ageing factors. Power management and distribution.
  - [SOA-4] Ch. 4 In-Space Propulsion. https://www.nasa.gov/smallsat-institute/sst-soa/in-space_propulsion/ — Table 4-1 specific impulse ranges: cold gas 40–110 s, hydrazine monopropellant 180–285 s, alternative monopropellants 150–310 s, gridded ion 500–3,000 s, Hall effect 200–1,920 s, electrospray 225–3,000 s. Values were read from a fetched summary of the table, so the course uses rounded illustrative values inside these ranges.
  - [SOA-5] Ch. 5 Guidance, Navigation, and Control. https://www.nasa.gov/smallsat-institute/sst-soa/guidance-navigation-and-control/ — Reaction wheels, magnetic torquers, star trackers, magnetometers, sun sensors, horizon (Earth) sensors, inertial sensors, GPS receivers.
  - [SOA-6] Ch. 6 Structures, Materials, and Mechanisms. https://www.nasa.gov/smallsat-institute/sst-soa/structures-materials-and-mechanisms/ — Table 6-1 CubeSat dimensions: 1U 100 × 100 × 113.5 mm, 3U 100 × 100 × 340.5 mm, 6U 100 × 226.3 × 366 mm, 12U 226.3 × 226.3 × 366 mm.
  - [SOA-7] Ch. 7 Thermal Control. https://www.nasa.gov/smallsat-institute/sst-soa/thermal-control/ — Passive control works without electrical power. Coatings, tapes, multilayer insulation (MLI), straps, louvers, radiators, heat pipes, heaters. Often no room for MLI on CubeSats.
  - [SOA-8] Ch. 8 Small Spacecraft Avionics (archived). https://www.nasa.gov/smallsat-institute/sst-soa/small-spacecraft-avionics/ — Onboard computing, radiation mitigation, total ionizing dose (TID), displacement damage and single-event effects (SEE), commercial-off-the-shelf parts, bus interfaces, flight software frameworks and operating systems.
  - [SOA-9] Ch. 9 Communications. https://www.nasa.gov/smallsat-institute/sst-soa/soa-communications/ — §9.2.4 covers the trade among data rate, antenna size, power, channel loss and link margin.
- **[GEVS]** NASA Goddard Space Flight Center. *GSFC-STD-7000B, General Environmental Verification Standard (GEVS) for GSFC Flight Programs and Projects*, 28 April 2021. https://standards.nasa.gov/standard/GSFC/GSFC-STD-7000 — Environmental verification and §2.4.7.1 verification of mass properties by analysis or measurement. Environmental test levels are outside the exercises.
- **[STD5001]** NASA. *NASA-STD-5001B with Change 3, Structural Design and Test Factors of Safety for Spaceflight Hardware*, 2014, change 24 October 2022. https://standards.nasa.gov/standard/NASA/NASA-STD-5001 — Tables 1 and 2 distinguish yield and ultimate design factors for metallic and composite structures. The labs use illustrative factors of 1.25 for metal yield and 1.5 for the synthetic composite ultimate comparison. Project factors and material allowables govern actual verification.
- **[ECSS-T]** ECSS. *ECSS-E-ST-10-03C Rev.1, Testing*, 31 May 2022. https://ecss.nl/standard/ecss-e-st-10-03c-rev-1-testing-31-may-2022/ — Qualification, acceptance and protoflight test approaches.
- **[SEH]** NASA. *Systems Engineering Handbook* (web edition). https://www.nasa.gov/reference/systems-engineering-handbook/ — Life cycle phases, technical reviews, requirements, margins and verification. The page title was confirmed. The revision label was not printed on the page.
- **[CDS]** California Polytechnic State University CubeSat Program. *CubeSat Design Specification*, Revision 14.1, February 2022. https://www.cubesat.org/cubesatinfo — Revision and date confirmed on the information page. Dimensions taken from SOA-6 Table 6-1, which cites this specification.
- **[NIST-σ]** NIST. *CODATA Value: Stefan–Boltzmann constant*. https://physics.nist.gov/cgi-bin/cuu/Value?sigma — The defined constant is exact. The teaching model uses its rounded value, 5.670374419 × 10⁻⁸ W m⁻² K⁻⁴.
- **[NIST-k]** NIST. *2022 CODATA Recommended Values of the Fundamental Constants*, SP 959 (May 2024). https://physics.nist.gov/cuu/pdf/wallet_2022.pdf — Boltzmann constant 1.380649 × 10⁻²³ J/K.
- **[LINK]** Robert D. Cass. *Suitability of ANSI Standards for Quantifying Communication Satellite System Performance*, NTIA Report 88-234 (1988), appendix on link budget calculations. https://ntrs.nasa.gov/citations/19890010985 — Received carrier-to-noise density ledger and the Boltzmann term.
- **[INERTIA]** OpenStax, *University Physics Volume 1*, §10.5. https://openstax.org/books/university-physics-volume-1/pages/10-5-calculating-moments-of-inertia — Moment of inertia for mass distributions and sums, and the parallel-axis theorem.
- **[GRC-ISP]** NASA Glenn Research Center. *Specific Impulse* (Beginner's Guide to Aeronautics). https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/specific-impulse/ — Isp = v_eq / g0 = F / (ṁ g0), in seconds.
- **[EARTH]** NASA NSSDCA. *Earth Fact Sheet*. https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html — Solar irradiance 1361.0 W/m². Bond albedo 0.294 (the course rounds to 0.30 for teaching). Equatorial radius 6378.137 km. GM 0.39860 × 10⁶ km³/s².

- **[CCSDS]** Consultative Committee for Space Data Systems. *Space Packet Protocol*, CCSDS 133.0-B-2, June 2020, §4.1.3. https://ccsds.org/Pubs/133x0b2e2.pdf — Primary header length of six octets, packet identification, sequence control and packet data length.
- **[DEBRIS]** NASA. *Process for Limiting Orbital Debris*, NASA-STD-8719.14C, November 2021, requirement 4.4-2. https://standards.nasa.gov/standard/NASA/NASA-STD-871914 — Management of stored energy at end of mission. The course teaches the planning concept and leaves applicable disposal requirements to the project.

### Cited, not retrieved

These are standard references named for further reading and for the formulas below. Their content was not opened in this work, so no specific claim rests on them alone.

- **[FSS]** Fortescue, P., Swinerd, G. and Stark, J. (eds). *Spacecraft Systems Engineering*, 4th ed. Wiley, 2011. ISBN 978-0-470-75012-4. Publisher page inspected: https://www.wiley.com/en-us/Spacecraft+Systems+Engineering%2C+4th+Edition-p-9780470750124 — Chapter titles could not be retrieved, so they are not used in the coverage map.
- **[SMAD]** Wertz, J. R., Everett, D. F. and Puschell, J. J. (eds). *Space Mission Engineering: The New SMAD*. Microcosm Press, 2011. Chapters on power (solar array sizing with path efficiencies), thermal, attitude (disturbance torque approximations), structures and mass budgets.
- **[MC]** Markley, F. L. and Crassidis, J. L. *Fundamentals of Spacecraft Attitude Determination and Control*. Springer, 2014. https://doi.org/10.1007/978-1-4939-0802-8 — Attitude kinematics, rigid-body dynamics, sensors and actuators.
- **[GIL]** Gilmore, D. G. (ed.). *Spacecraft Thermal Control Handbook, Volume I: Fundamental Technologies*, 2nd ed. Aerospace Press and AIAA, 2002. Orbital heating, coatings, MLI, radiators and heaters.

## Coverage map

Two independent curricula define the topic inventory: MIT 16.851 Satellite Engineering (Curriculum A) and the NASA State-of-the-Art of Small Spacecraft Technology chapters (Curriculum B). The Batch 16 brief's topic list is row-mapped as well. Every row has a destination.

| Topic | Reference | Destination |
| --- | --- | --- |
| Spacecraft architecture and mission requirements | Brief; SEH; FSS | `mission-architecture-introduction`, `requirements-from-science`, `functional-architecture-and-modes` |
| Payload versus spacecraft bus | Brief; SOA-2 | `payload-and-bus` |
| Mass, volume, power and data budgets | Brief; SEH; SMAD | `mass-budget-and-margins`, `volume-and-mass-properties`, `power-modes-and-energy`, `data-volume-and-downlink` |
| Launch systems (A1) | MIT16851 lecture 1 | `launch-loads`; launch-vehicle selection deferred |
| Orbital mechanics (A2) | MIT16851 lecture 2 | Owned by Orbital Mechanics; used as inputs in `sunlight-and-eclipse` and `delta-v-and-propellant` |
| Spacecraft power systems (A3); Power (B3) | MIT16851 lecture 3; SOA-3 | `electrical-power-introduction`, `sunlight-and-eclipse`, `solar-array-sizing`, `batteries-and-depth-of-discharge`, `power-regulation-and-distribution`, `orbit-energy-balance` |
| Propulsion (A4); In-space propulsion (B4) | MIT16851 lecture 4; SOA-4 | `propulsion-introduction`, `thrust-and-specific-impulse`, `delta-v-and-propellant`, `propulsion-technology-comparison` |
| Thrust, specific impulse and delta-v concepts | Brief; GRC-ISP | `thrust-and-specific-impulse`, `delta-v-and-propellant` |
| Environment of space (A5) | MIT16851 lecture 5 | Owned by Space Environment. Its effects on design appear in `radiative-heat-transfer`, `disturbance-torques` and `radiation-effects-on-electronics` |
| Optics (A6–A8) | MIT16851 lectures 6–8 | Payload interfaces in `payload-and-bus` and `payload-interfaces`. Optical instrument design deferred |
| Attitude determination and control (A9); GNC (B5) | MIT16851 lecture 9; SOA-5; MC | `attitude-control-introduction`, `describing-attitude`, `rigid-body-attitude-dynamics`, `disturbance-torques`, `attitude-sensors`, `reaction-wheels-and-magnetorquers` |
| Reaction wheels, magnetorquers and attitude sensors | Brief; SOA-5 | `attitude-sensors`, `reaction-wheels-and-magnetorquers` |
| Formation flight (A10–A13) | MIT16851 lectures 10–13; SOA-5 §5.3 | deferred (specialist, beyond single-vehicle integration) |
| Structures in space systems (A14); Structures, materials and mechanisms (B6) | MIT16851 lecture 14; SOA-6; STD5001 | `structures-and-launch-introduction`, `launch-loads`, `stiffness-and-natural-frequency`, `strength-and-margins-of-safety`, `spacecraft-materials` |
| Materials selection | Brief; SOA-6 | `spacecraft-materials` |
| Space systems cost modelling (A15) | MIT16851 lecture 15 | deferred (parametric cost models need proprietary data; Engineering Economics covers cost reasoning) |
| Satellite systems software and software engineering (A16–A17) | MIT16851 lectures 16–17; SOA-8 §8.3 | `onboard-software-and-safe-mode` |
| Spacecraft autonomy (A18) | MIT16851 lecture 18 | `onboard-software-and-safe-mode`, `fault-management` |
| Spacecraft computer systems (A19); Avionics (B8) | MIT16851 lecture 19; SOA-8 | `avionics-introduction`, `flight-computers-and-buses` |
| Telemetry, tracking and control (A20) | MIT16851 lecture 20; CCSDS | `telemetry-telecommand-and-storage` |
| Satellite communication (A21); Communications (B9) | MIT16851 lecture 21; SOA index ch. 9 | `communications-subsystem`, `data-volume-and-downlink` |
| Reentry (A22) | MIT16851 lecture 22 | deferred (reentry heating and capsules are outside a science-satellite bus); disposal decision in `lifecycle-and-end-of-life` |
| Thermal control (A23); Thermal control (B7) | MIT16851 lecture 23; SOA-7; GIL | `thermal-control-introduction`, `radiative-heat-transfer`, `single-node-thermal-balance`, `coatings-insulation-and-radiators`, `heaters-and-thermal-transients` |
| Radiative heat transfer in space | Brief; NIST-σ; GIL | `radiative-heat-transfer`, `single-node-thermal-balance` |
| Ground system design (A24); Ground data systems and operations (B11) | MIT16851 lecture 24; SOA index ch. 11 | Owned by Space Mission Operations; contact minutes used as an input in `data-volume-and-downlink` |
| Complete spacecraft platforms (B2) | SOA-2 | `payload-and-bus`, `small-satellites-introduction` |
| Integration, launch and deployment (B10) | SOA index ch. 10; GEVS; ECSS-T | `integration-introduction`, `payload-interfaces`, `assembly-integration-and-verification`, `environmental-testing` |
| Identification and tracking systems (B12) | SOA index ch. 12 | deferred (operations and space-traffic topic) |
| Deorbit systems (B13) | SOA index ch. 13; DEBRIS | `lifecycle-and-end-of-life`, `propulsion-technology-comparison` |
| Flight computers and onboard software | Brief; SOA-8 | `flight-computers-and-buses`, `onboard-software-and-safe-mode` |
| Data handling and communication subsystems | Brief; CCSDS | `telemetry-telecommand-and-storage`, `communications-subsystem` |
| Payload integration | Brief; GEVS | `payload-interfaces`, `assembly-integration-and-verification` |
| Fault tolerance and redundancy | Brief; SEH | `reliability-and-redundancy`, `fault-management` |
| Radiation effects on electronics | Brief; SOA-8; SOA-6 §6.5 | `radiation-effects-on-electronics` |
| Spacecraft integration and environmental testing | Brief; GEVS; ECSS-T | `assembly-integration-and-verification`, `environmental-testing` |
| Reliability and lifecycle engineering | Brief; SEH | `reliability-and-redundancy`, `lifecycle-and-end-of-life` |
| CubeSat and small-satellite architectures | Brief; CDS; SOA-2; SOA-6 | `small-satellites-introduction`, `cubesat-standards-and-architecture`, `small-satellite-constraints` |
| Coupled subsystem trade studies | Brief; SEH | `coupled-design-introduction`, `tracing-subsystem-coupling`, `coupled-resource-trade`, `larkspur-design-review` |
| Mechanisms and deployables | SOA-6 §6.3 | `spacecraft-materials` (deployment and release as part of structure); detailed mechanism design deferred |
| Electromagnetic compatibility | GEVS | `environmental-testing` |

## Outline

Every unit opens with an explanation-only introduction (`intro: true`, `questions: []`). The first practice lesson in each unit lists that introduction in `prerequisites`. Practice lessons list earlier lessons they rely on. Each practice lesson has a concept sequence, at least one worked example, revealable transfer practice and a scored one-question knowledge check. Each unit closes with a cumulative scored review that links each item to the lesson it assesses.

### Group 1 · Mission, architecture and budgets (`mission-and-budgets`)

Turn a science goal into a spacecraft architecture and keep its resources under control.

**Unit 1 · From science goal to spacecraft (`mission-architecture`)**

1. `mission-architecture-introduction` *Explanation only.* "What does a science satellite need from its spacecraft?" Larkspur Concept's science team wants lake temperatures to 0.5 K. Names payload, bus, subsystem, requirement and operating mode in everyday words. Figure: Larkspur Concept at a glance.
2. `requirements-from-science` "From a science goal to spacecraft requirements." Opening: "measure lake temperature" is not testable. Concepts: science traceability from objective to measurement to instrument to mission requirements; verifiable requirements and verification methods; derived requirements that flow to subsystems. Terms: science traceability matrix, derived requirement, verification method. Prerequisites: introduction. Refresher: Systems `measurable-requirements`.
3. `payload-and-bus` "Payload versus spacecraft bus." Opening: who supplies the instrument's power, pointing and cooling? Concepts: the payload makes the measurement and the bus serves it; the bus subsystems and their resources; interfaces between them. Terms: spacecraft bus, subsystem, interface. Figure: payload and bus block diagram.
4. `functional-architecture-and-modes` "Functional architecture and operating modes." Opening: one spacecraft must image, downlink, recover from faults and survive eclipse. Concepts: functions mapped to subsystems; operating modes and transitions; safe mode. Terms: functional architecture, operating mode, safe mode. Figure: mode transition diagram.

Unit assessment `mission-architecture-review`.

**Unit 2 · Mass, volume, power and data budgets (`resource-budgets`)**

1. `resource-budgets-introduction` *Explanation only.* "Why does every gram and watt have an owner?" Budgets as shared accounts with allowances and margins.
2. `mass-budget-and-margins` "Mass budgets, growth allowance and margin." Opening: Larkspur Concept's estimate is 73.3 kg against a 95 kg allocation. Is that safe? Concepts: basic mass, mass growth allowance by maturity, predicted mass, system margin against an allocation. Terms: basic mass, mass growth allowance, predicted mass, system margin, allocation. **Lab `mass-power-budget` (mass view).** Prerequisites: introduction.
3. `volume-and-mass-properties` "Volume, centre of mass and moments of inertia." Opening: the battery moves 20 cm. What changes? Concepts: envelope and volume; centre of mass by weighted average; moment of inertia and the parallel-axis theorem; why attitude control needs mass properties. Terms: centre of mass, moment of inertia, principal axis, envelope.
4. `power-modes-and-energy` "Power modes and orbit-average energy." Opening: peak power is 90 W but the array cannot be sized for the peak. Concepts: mode power and duration; orbit-average power; energy per orbit; peak versus average. Terms: duty cycle, orbit-average power, power margin. **Lab `mass-power-budget` (power view).** Refresher: Electrical `current-resistance-power`.
5. `data-volume-and-downlink` "Data volume, storage and downlink." Opening: Larkspur Concept generates 108 Gbit a day. Can 32 minutes of contact carry it? Concepts: data generation from rate and duty; downlink capacity from contact minutes (an external input) and net rate; storage backlog. Terms: data volume, downlink capacity, backlog, protocol overhead.

Unit assessment `resource-budgets-review`.

### Group 2 · Structure, launch and materials (`structure-and-launch`)

Carry the spacecraft through launch without resonance, failure or distortion.

**Unit 3 · Structures and the launch environment (`structures-and-launch`)**

1. `structures-and-launch-introduction` *Explanation only.* "What does launch do to a spacecraft?" Steady acceleration, vibration, sound and shock in everyday terms.
2. `launch-loads` "Quasi-static loads, vibration, acoustics and shock." Opening: why a 100 kg satellite is designed for more than 100 kg of weight. Concepts: load factors in g; sinusoidal and random vibration; acoustic and shock environments; the launch provider's user guide as input. Terms: quasi-static load, load factor, random vibration, acoustic load, shock. Figure: launch environment timeline. Prerequisites: introduction. Refresher: Mechanical `impact-and-vibration`.
3. `stiffness-and-natural-frequency` "Stiffness and natural frequency." Opening: a launch provider requires Larkspur Concept's lateral frequency to exceed 25 Hz. Concepts: mass and spring frequency; axial and lateral stiffness of a tube; why frequency requirements avoid coupling with the launcher. Terms: natural frequency, stiffness, fundamental mode, coupling. **Lab `structure-frequency`.**
4. `strength-and-margins-of-safety` "Strength, factors of safety and margin of safety." Opening: the tube passes stiffness. Does it pass strength? Concepts: stress from quasi-static load; factor of safety and margin of safety; yield and ultimate; buckling as a separate check. Terms: factor of safety, margin of safety, yield, buckling. **Lab `structure-frequency` (stress view).** Refresher: Mechanical `structural-loads-and-safety`.
5. `spacecraft-materials` "Choosing spacecraft materials." Opening: aluminium, titanium or carbon fibre for a bracket that holds the radiometer's optics. Concepts: specific stiffness and strength; thermal expansion and distortion; outgassing and contamination; mechanisms and release devices. Terms: specific stiffness, coefficient of thermal expansion, outgassing.

Unit assessment `structures-review`.

### Group 3 · Power and thermal control (`power-and-thermal`)

Collect, store and distribute energy, and keep every part within its temperature limits.

**Unit 4 · Electrical power (`electrical-power`)**

1. `electrical-power-introduction` *Explanation only.* "Where does Larkspur Concept's energy come from in the dark?" Sunlight, eclipse, array, battery and regulator in everyday words. Figure: power chain.
2. `sunlight-and-eclipse` "Sunlight, eclipse and the beta angle." Opening: Larkspur Concept's eclipse changes from 35.6 to 20.5 minutes across a season. Concepts: circular period; cylindrical shadow; beta angle as an orbit-analysis input; critical beta angle. Terms: eclipse, umbra, penumbra, beta angle. **Lab `eclipse-geometry`.** Figure: shadow geometry. Prerequisites: introduction.
3. `solar-array-sizing` "Sizing a solar array." Opening: how many square metres supply a 48 W eclipse load and a 53 W sunlit load? Concepts: required array power with path efficiencies; cell efficiency, inherent degradation, incidence and life degradation; beginning- and end-of-life power. Terms: beginning of life, end of life, inherent degradation, path efficiency.
4. `batteries-and-depth-of-discharge` "Batteries, depth of discharge and cycle life." Opening: 27,500 eclipses in five years. Concepts: eclipse energy; depth of discharge and capacity; cycle count; temperature and ageing. Terms: depth of discharge, state of charge, cycle life, specific energy.
5. `power-regulation-and-distribution` "Power regulation, distribution and protection." Opening: a short circuit in the payload must not take down the flight computer. Concepts: direct energy transfer and peak-power tracking; regulated and unregulated buses; switching, current limits and fuses; grounding. Terms: peak-power tracking, direct energy transfer, regulated bus, latching current limiter.
6. `orbit-energy-balance` "Simulate the energy balance over an orbit." Opening: does the battery return to full before the next eclipse? Concepts: state-of-charge timeline; energy balance and shunted power; negative balance and gradual depletion. Terms: energy balance, shunt. **Lab `energy-balance`.**

Unit assessment `electrical-power-review`.

**Unit 5 · Thermal control (`thermal-control`)**

1. `thermal-control-introduction` *Explanation only.* "Why does a spacecraft get both hot and cold?" No air, so radiation and conduction carry heat. Figure: heat flows on Larkspur Concept.
2. `radiative-heat-transfer` "Radiative exchange: absorptivity, emissivity and view." Opening: two identical plates, one white and one black, in sunlight. Concepts: Stefan–Boltzmann emission; absorptivity and emissivity; the ratio α/ε; the environmental inputs (direct Sun, albedo, Earth infrared) and view factor. Terms: absorptivity, emissivity, albedo, view factor, Earth infrared. Prerequisites: introduction. Refresher: Physics `heat-paths-and-resistance`.
3. `single-node-thermal-balance` "Equilibrium temperature of a single node." Opening: what temperature does the radiometer settle at? Concepts: heat in equals heat out; hot and cold cases; sensitivity to α/ε; model limits. Terms: thermal node, hot case, cold case, equilibrium temperature. **Lab `thermal-balance`.**
4. `coatings-insulation-and-radiators` "Coatings, insulation and radiators." Opening: the instrument runs 15 K too hot. Concepts: surface finishes and degradation; multilayer insulation; radiator sizing; heat pipes and louvers. Terms: multilayer insulation, radiator, optical solar reflector, heat pipe, louver. **Lab `thermal-balance` (radiator option).**
5. `thermal-response-bridge` *Explanation only.* "Why temperature takes time to change." A mug and a pot introduce heat capacity, approach to equilibrium and the meaning of a time constant.
6. `heaters-and-thermal-transients` "Heaters, thermal mass and transients." Opening: the battery must stay above 0 °C through eclipse. Concepts: thermal capacitance and time constant; orbital temperature swing; thermostat heaters and their power. Terms: thermal capacitance, time constant, thermostat, survival heater. **Lab `thermal-transient`.**

Unit assessment `thermal-control-review`.

### Group 4 · Pointing, avionics and data (`pointing-avionics-data`)

Point the instrument, run the spacecraft and move its data.

**Unit 6 · Attitude determination and control (`attitude-control`)**

1. `attitude-control-introduction` *Explanation only.* "How does a spacecraft know and change where it points?" Determination versus control, sensors and actuators in everyday words. Figure: attitude control loop.
2. `describing-attitude` "Describing attitude: frames, angles and quaternions." Opening: "point the radiometer at the lake" in numbers. Concepts: body and reference frames; Euler angles and their singularity; quaternions; pointing accuracy, knowledge and stability. Terms: attitude, body frame, quaternion, pointing knowledge, pointing stability. Prerequisites: introduction. Refresher: Coordinate Systems `quaternions-and-slerp`.
3. `attitude-feedback-bridge` *Explanation only.* "What a pointing correction does next." A free platform illustrates accelerating and braking a turn, overshoot and settling.
4. `rigid-body-attitude-dynamics` "Torque, momentum and the rigid body." Opening: how long does a 30° slew take? Concepts: single-axis Jθ̈ = T; angular momentum and Euler's equations in words; PD control, natural frequency and damping; torque-limited slew time. Terms: angular momentum, moment of inertia, PD control, damping ratio, slew. **Lab `attitude-slew`.** Refreshers: Physics `rigid-body-rotation`, GNC `inside-a-feedback-loop`.
5. `disturbance-torques` "Disturbance torques and momentum build-up." Opening: Larkspur Concept's wheels slowly spin up without any command. Concepts: gravity gradient, magnetic, solar pressure and aerodynamic torques; cyclic versus secular momentum; environment inputs. Terms: disturbance torque, gravity-gradient torque, residual dipole, secular momentum. **Lab `disturbance-torques`.**
6. `attitude-sensors` "Attitude sensors." Opening: which sensor works in eclipse? Concepts: sun sensors, Earth sensors, magnetometers, star trackers, gyroscopes; accuracy and availability; combining sensors. Terms: star tracker, gyroscope, magnetometer, sun sensor, Earth sensor. Figure: sensor accuracy and availability.
7. `reaction-wheels-and-magnetorquers` "Reaction wheels, magnetorquers and momentum dumping." Opening: a wheel saturates halfway through a slew. Concepts: wheel torque and momentum limits; momentum dumping with magnetorquers; wheel arrangements. Terms: reaction wheel, wheel saturation, magnetorquer, momentum dumping. **Lab `attitude-slew` (saturation option).**

Unit assessment `attitude-control-review`.

**Unit 7 · Avionics, software and communications (`avionics-and-data`)**

1. `avionics-introduction` *Explanation only.* "What does the onboard computer have to keep doing?" Command, monitor, store and protect.
2. `flight-computers-and-buses` "Flight computers, memory and data buses." Opening: one computer, twenty devices. Concepts: processor and memory types; error-correcting memory; serial buses (UART, SPI, I²C, CAN, SpaceWire); timing distribution. Terms: error-correcting code memory, data bus, SpaceWire. Figure: avionics architecture. Prerequisites: introduction. Refresher: Embedded `emb-buses-uart-spi-i2c`.
3. `onboard-software-and-safe-mode` "Onboard software, scheduling and safe mode." Opening: a command arrives while the computer is out of contact. Concepts: flight software layers; time-tagged command schedules; watchdogs; safe mode entry and exit. Terms: flight software, time-tagged command, watchdog. Refresher: Embedded `emb-watchdogs-fault-safety`.
4. `telemetry-telecommand-and-storage` "Telemetry, telecommand and onboard storage." Opening: how does the ground know which bytes are battery voltage? Concepts: telemetry and telecommand; packets and the CCSDS Space Packet header; housekeeping and science data; storage and playback. Terms: telemetry, telecommand, housekeeping data, space packet. Figure: packet structure.
5. `communications-subsystem` "The communication subsystem and its link." Opening: S-band for commands, X-band for science. Concepts: transmitter, antenna and receiver; link budget terms; data rate versus margin; slant range from the ground schedule as input. Terms: equivalent isotropic radiated power, free-space path loss, Eb/N0, link margin. Refresher: Communications `thermal-noise-and-budget`.

Unit assessment `avionics-review`.

### Group 5 · Propulsion, integration and dependability (`propulsion-integration-dependability`)

Add the propulsion physics a science satellite needs, then integrate, test and keep the spacecraft working.

**Unit 8 · Propulsion fundamentals (`propulsion-fundamentals`)**

1. `propulsion-introduction` *Explanation only.* "Why would a science satellite carry propulsion?" Orbit maintenance, collision avoidance and disposal.
2. `thrust-and-specific-impulse` "Thrust, exhaust velocity and specific impulse." Opening: two thrusters give the same push. Which uses less propellant? Concepts: momentum and thrust F = ṁ v_e; specific impulse; total impulse. Terms: thrust, mass flow rate, exhaust velocity, specific impulse, total impulse. Prerequisites: introduction.
3. `delta-v-and-propellant` "The rocket equation and a Δv budget." Opening: Larkspur Concept needs 50 m/s over its life. How much propellant? Concepts: ideal rocket equation; Δv budget items as inputs from orbit analysis; propellant mass and burn time. Terms: Δv budget, wet mass, dry mass, mass ratio. **Lab `propellant-budget`.** Refreshers: Applied Mathematics `exponentials-and-logarithms`, Orbital Mechanics `impulsive-manoeuvres`.
4. `propulsion-technology-comparison` "Comparing civilian propulsion technologies." Opening: cold gas, monopropellant or electric for Larkspur Concept? Concepts: qualitative comparison of specific impulse, thrust, power, mass, safety and maturity; system effects on power, thermal and integration; propellant-less disposal aids. Terms: cold gas, monopropellant, electric propulsion. Figure: qualitative comparison.

Unit assessment `propulsion-review`.

**Unit 9 · Payload integration and testing (`integration-and-testing`)**

1. `integration-introduction` *Explanation only.* "How does an instrument become part of a spacecraft?" Assembly, integration and test as evidence.
2. `payload-interfaces` "Payload interfaces and the interface control document." Opening: the instrument team and the bus team disagree on a connector pin. Concepts: mechanical, electrical, data, thermal and pointing interfaces; the interface control document; alignment. Terms: interface control document, mechanical interface, alignment budget. Prerequisites: introduction.
3. `assembly-integration-and-verification` "Assembly, integration and verification flow." Opening: what order do the tests come in? Concepts: verification methods (test, analysis, inspection, demonstration); qualification, acceptance and protoflight; integration sequence. Terms: qualification, acceptance, protoflight, verification matrix. Figure: integration and test flow.
4. `environmental-testing` "Environmental testing: vibration, thermal vacuum and EMC." Opening: a bracket fails a vibration test. Was the test wrong? Concepts: vibration and acoustic tests; thermal vacuum and thermal balance; electromagnetic compatibility; test as you fly. Terms: thermal vacuum, thermal balance test, electromagnetic compatibility, sine sweep.

Unit assessment `integration-review`.

**Unit 10 · Dependability and lifecycle (`dependability`)**

1. `dependability-introduction` *Explanation only.* "What happens when a part fails where no one can fix it?"
2. `reliability-and-redundancy` "Reliability, redundancy and failure rates." Opening: one wheel or four? Concepts: constant failure rate and R = e^(−λt); series and parallel; k-of-n; common-cause failure. Terms: reliability, failure rate, redundancy, common-cause failure. **Lab `redundancy`.** Figure: reliability block diagram. Prerequisites: introduction. Refresher: Probability `rates-and-waiting`.
3. `radiation-effects-on-electronics` "Radiation effects on electronics." Opening: the flight computer resets once a week. Concepts: total ionizing dose and radiation design margin; single-event effects; mitigation by shielding, part selection, error correction and watchdogs. Terms: total ionizing dose, single-event upset, single-event latch-up, radiation design margin.
4. `fault-management` "Fault detection, isolation and recovery." Opening: battery voltage drops in eclipse. Concepts: detection thresholds and persistence; isolation; recovery levels and safe mode; avoiding false trips. Terms: fault detection isolation and recovery (FDIR), persistence, fault containment. Refresher: Risk `failure-modes-and-effects`.
5. `lifecycle-and-end-of-life` "Lifecycle, reviews and end of life." Opening: Larkspur Concept's design is "done" at which review? Concepts: lifecycle phases and reviews; margin depletion over the life; passivation and disposal. Terms: preliminary design review, critical design review, passivation, disposal.

Unit assessment `dependability-review`.

### Group 6 · Small satellites and coupled design (`small-satellites-and-trades`)

Apply the same budgets to small platforms and close a coupled design.

**Unit 11 · Small-satellite architectures (`small-satellites`)**

1. `small-satellites-introduction` *Explanation only.* "What changes when a spacecraft is small?"
2. `cubesat-standards-and-architecture` "CubeSat standards and architectures." Opening: could Larkspur Concept's science fit in a 12U CubeSat? Concepts: the CubeSat unit and dispenser; standard form factors; integrated buses and commercial parts. Terms: CubeSat, U (unit), dispenser, ESPA-class. Figure: CubeSat form factors. Prerequisites: introduction.
3. `small-satellite-constraints` "Power, heat and pointing in a small volume." Opening: halve every dimension. What happens to power and heat? Concepts: area and volume scaling; body-mounted arrays; thermal limits; inertia scaling and pointing. Terms: square–cube scaling, body-mounted array, deployable array.

Unit assessment `small-satellites-review`.

**Unit 12 · Coupled subsystem design (`coupled-design`)**

1. `coupled-design-introduction` *Explanation only.* "Why can't each subsystem be designed alone?"
2. `tracing-subsystem-coupling` "Tracing coupling between subsystems." Opening: the radiometer team asks for more imaging time. Concepts: N² diagram; coupling chains (imaging → power → array → mass; imaging → heat → radiator → heater); feedback loops. Terms: N² diagram, coupling, design driver. Figure: N² coupling matrix. Prerequisites: introduction.
3. `coupled-resource-trade` "A coupled resource trade." Opening: maximise imaging minutes without breaking any constraint. Concepts: normalised margins; binding constraint; sensitivity; input, estimate and decision. Terms: binding constraint, normalised margin, sensitivity. **Lab `coupled-trade`.** Refresher: Systems `trade-studies`.
4. `larkspur-design-review` "Reviewing Larkspur Concept's conceptual design." Opening: present the design at a review. Concepts: evidence for each requirement; what the models cannot show; open risks and next analyses. Terms: design maturity, open item.

Unit assessment `coupled-design-review`. Course capstone `larkspur-capstone`.

## Labs

All labs are lazy React components backed by pure functions in `src/courses/spacecraft-systems-engineering/labs/models.js`. Controls are native inputs with units. Metrics and data tables show the numbers, and each lab states its model assumptions in a caption. Defaults show the Larkspur Concept baseline.

| Lab ID | Title | Relationship shown | Controls | Lessons | Assumptions and limits |
| --- | --- | --- | --- | --- | --- |
| `mass-power-budget` | Balance Larkspur Concept's mass and power budgets | Growth allowance and margin; mode energy and orbit-average power | Allocation, required margin, payload mass and maturity, imaging and downlink minutes | `mass-budget-and-margins`, `power-modes-and-energy` | Illustrative growth allowances of 5, 10 and 20% by maturity. Constant mode power. No harness growth rules or power-conversion losses. |
| `structure-frequency` | Size a launch-load tube | Stiffness sets frequency, and strength sets margin | Material, tube radius, wall thickness, height of centre of mass, load factors | `stiffness-and-natural-frequency`, `strength-and-margins-of-safety` | Rigid mass on a massless thin-walled cantilever tube. Handbook-typical properties, not allowables. No buckling, joints, local modes or dynamic amplification. |
| `eclipse-geometry` | Find the eclipse from altitude and beta angle | Eclipse length against beta angle, critical beta | Altitude, beta angle, eclipse load and permitted depth of discharge | `sunlight-and-eclipse` | Circular orbit, spherical Earth, cylindrical shadow. No penumbra or atmosphere. Beta angle supplied by orbit analysis. |
| `energy-balance` | Follow the battery through three orbits | State of charge, depth of discharge and shunted energy | Array power, sunlit and eclipse loads, battery capacity, eclipse length | `orbit-energy-balance`, `batteries-and-depth-of-discharge` | Constant power in each phase. 90% charge and discharge efficiencies with 85% and 95% comparison traces. No charge-rate limit, temperature effect or ageing. |
| `thermal-balance` | Balance absorbed and emitted heat | Equilibrium temperature from α, ε, areas and dissipation, hot and cold cases | Absorptivity, emissivity, sunlit area, Earth-facing area, radiating area, dissipation, case | `single-node-thermal-balance`, `coatings-insulation-and-radiators` | One isothermal node. Subsolar albedo upper bound. Nadir-plate view factor. Steady state only. |
| `thermal-transient` | Watch a node cool through eclipse | Time constant, orbital swing and heater duty | Heat capacity, radiating area, sunlit and eclipse heat input, heater power and setpoints | `heaters-and-thermal-transients` | One node with RK4 integration. Ideal thermostat with hysteresis. No conduction to other nodes. |
| `attitude-slew` | Slew Larkspur Concept about one axis | Second-order response, torque and momentum saturation | Inertia, slew angle, natural frequency, damping ratio, wheel torque and momentum limits | `rigid-body-attitude-dynamics`, `reaction-wheels-and-magnetorquers` | Single rigid axis, ideal sensor, PD control, one wheel. No flexible modes, estimation noise or cross-axis coupling. |
| `disturbance-torques` | Compare disturbance torques | Relative size of four torques and momentum per orbit | Altitude, inertia difference, off-vertical angle, residual dipole, field, density, areas and offsets | `disturbance-torques` | First-order worst-case magnitudes. Field and density are external environment inputs. |
| `propellant-budget` | Turn a Δv budget into propellant | Rocket equation across illustrative technology classes | Technology class, wet mass, supplied total Δv and allocated propellant | `delta-v-and-propellant` | Ideal rocket equation. Illustrative specific impulse values within published ranges. Δv values supplied by orbit analysis. |
| `redundancy` | Compare redundancy schemes | Series, parallel and k-of-n reliability over the mission | Mission years, failure rates, units and units needed, common-cause rate | `reliability-and-redundancy` | Constant failure rates, independent failures apart from an explicit common-cause term. Perfect switching. |
| `coupled-trade` | Close Larkspur Concept's coupled design | Binding constraint among mass, power, energy, thermal and data | Imaging minutes, array area, battery capacity, radiator area, contact minutes per day | `coupled-resource-trade` | Combines the models above. Worst-case 35.6 min eclipse, single-node instrument with heater, orbit-average transmitter load, daily data balance. Contact minutes supplied by the ground schedule. Direct/charge/discharge efficiencies 85%/85%/90% are consistent in the array and battery checks. |

## Static figures

Each figure sits beside the concept named in `figureAfter`. Figures use theme tokens, labels or dash patterns for every distinction, and a caption that names inputs, estimates and decisions where relevant.

| Lesson | Figure |
| --- | --- |
| `mission-architecture-introduction` | Larkspur Concept at a glance: orbit, payload and bus with key numbers |
| `payload-and-bus` | Payload and bus block diagram with resource arrows |
| `functional-architecture-and-modes` | Operating modes and transitions, with safe mode |
| `resource-budgets-introduction` | Allocation, predicted mass, growth allowance and margin as a stacked bar |
| `launch-loads` | Launch environment sequence: quasi-static, vibration, acoustic, shock |
| `electrical-power-introduction` | Power chain from array through regulator and battery to loads |
| `sunlight-and-eclipse` | Cylindrical shadow and beta angle geometry |
| `thermal-control-introduction` | Heat flows: Sun, albedo, Earth infrared, internal, radiated |
| `attitude-control-introduction` | Attitude determination and control loop |
| `attitude-sensors` | Sensor accuracy and availability table |
| `flight-computers-and-buses` | Avionics architecture |
| `telemetry-telecommand-and-storage` | Space packet structure |
| `propulsion-technology-comparison` | Qualitative technology comparison |
| `assembly-integration-and-verification` | Integration and test flow |
| `reliability-and-redundancy` | Reliability block diagram |
| `cubesat-standards-and-architecture` | CubeSat form factors to scale |
| `tracing-subsystem-coupling` | N² coupling matrix |

## Technical verification register

The quantitative witnesses below are exercised by `test/spacecraft-systems-engineering-models.test.js`. The separate manifest test checks sequence, coverage, links and media. The test computes the expected value independently of the implementation where the note says so.

| Claim or model | Witness | Status |
| --- | --- | --- |
| Circular period at 550 km | 2π√(6928.137³ / 398600.4418) s = 95.65 min | Test |
| Eclipse at β = 0 | Independent: asin(R/r)/π = 0.3723, so 35.61 min | Test (independent formula) |
| Critical beta at 550 km | asin(6378.137/6928.137) = 67.02°, zero eclipse above | Test |
| Eclipse at β = 60° | 20.54 min, shorter than at β = 0 | Test |
| Mass budget | Basic 73.3 kg, allowance 10.055 kg, predicted 83.355 kg, margin 11.645 kg (12.3%) | Test (hand sum) |
| Coupled baseline mass | At 0.45 m², 120 Wh and 0.05 m², the adjustable array, battery and radiator sum to 3.45 kg. The remaining 79.905 kg stays fixed, reproducing the itemised predicted mass. | Test |
| Orbit-average power | 82.68 Wh over 95.6 min = 51.89 W | Test (hand sum) |
| Solar array sizing | (48 × 35.61/0.65 + 53.26 × 60.04/0.85)/60.04 and 1361 × 0.30 × 0.77 × 0.9725⁵ = 273.5 W/m² EOL | Test |
| Battery capacity | 45 W, 32 min, 80% DoD, 90% efficiency gives 33.3 Wh (matches the Orbital Mechanics example) | Test |
| Eclipse cycles in five years | 5 × 365.25 × 1440 / 95.65 = 27,494 | Test |
| Energy timeline | From full, minimum state of charge = 1 − P_e t_e /(η_d C) exactly | Test |
| Energy deficit | Array below load gives decreasing end-of-sun charge and eventual depletion | Test |
| Blackbody sphere at 1 au | (1361/4σ)^¼ = 278.3 K | Test (independent formula) |
| α/ε scaling | T ∝ (α/ε)^¼, so doubling α/ε raises T by 2^¼ | Test |
| Radiator and heater | Heater power is zero above minimum and equals εσAT⁴ − Q below it | Test |
| Radiative time constant | Small perturbation decays by e⁻¹ after mc/(4εσAT³) within 1% | Test |
| Transient converges | Constant input relaxes to the steady equilibrium | Test |
| PD overshoot | ζ = 0.7 simulated overshoot within 0.1 percentage points of e^(−πζ/√(1−ζ²)) = 4.60% | Test |
| Mirrored slew | +10° and −10° give about 4.59% overshoot, equal settling and mirrored angle, rate and wheel momentum | Regression test (SC-2) |
| Momentum conservation | Jω + h = 0 at every sample without disturbance | Test |
| Torque-limited slew | 2√(θJ/T) and the coasting branch are continuous at the rate limit | Test |
| Disturbance torques | Gravity gradient, magnetic, solar and drag by hand at 550 km | Test |
| Tube frequency | E, r, t, L hand calculation: lateral 22.39 Hz, axial 146.3 Hz for the default | Test |
| Margin of safety | 503/(1.25 × 39.54) − 1 = 9.18 | Test |
| Rocket equation | 95 kg, Δv 50 m/s, Isp 220 s gives 2.176 kg | Test |
| Sequential Δv budget | Sum of sequential burns equals one burn of the total Δv | Test |
| Reliability | exp(−λt), series, parallel and 2-of-3 against binomial hand values | Test |
| Free-space loss | 2000 km at 8.2 GHz gives 176.74 dB | Test (independent formula) |
| Data budget | 6 min × 20 Mbit/s × 15.05 orbits = 108.4 Gbit; 32 min × 100 Mbit/s × 0.9 = 172.8 Gbit | Test |
| Coupled default | Feasible, binding constraint is depth of discharge with 12.1% margin | Test |
| Coupled energy-path consistency | At 0.35 m² the 95.72 W available is below 106.44 W required. Successive sunlit peaks are 100%, 93.54% and 87.08%, with startup-only shunting | Regression test (SC-1) |
| Coupled contrasts | 10 min imaging breaks the data budget; 0.04 m² radiator breaks the hot limit; 2 min imaging with 0.07 m² radiator needs a heater | Test |

## Misconceptions addressed

| Misconception | Lesson where it is corrected |
| --- | --- |
| Margin and growth allowance are the same thing | `mass-budget-and-margins` |
| The array is sized for the peak load | `power-modes-and-energy`, `solar-array-sizing` |
| A spacecraft in sunlight is always hot | `radiative-heat-transfer` |
| A white surface emits poorly | `radiative-heat-transfer` |
| A stronger structure is automatically stiffer | `stiffness-and-natural-frequency`, `spacecraft-materials` |
| A positive margin of safety means the structure has spare strength under all conditions | `strength-and-margins-of-safety` |
| A reaction wheel removes momentum from the spacecraft | `reaction-wheels-and-magnetorquers` |
| Higher specific impulse always means a better choice | `propulsion-technology-comparison` |
| Redundancy always multiplies reliability | `reliability-and-redundancy` |
| Passing a total-dose test covers single-event effects | `radiation-effects-on-electronics` |
| A smaller satellite is just a scaled-down large one | `small-satellite-constraints` |
| Improving one subsystem margin improves the design | `coupled-resource-trade` |

## Assessment strategy

Each practice lesson has one scored knowledge check that tests the lesson's main skill, with plausible distractors that expose a predictable error. Each unit has a cumulative review of at least three items that each link to a lesson. Key positions vary. The capstone asks for a reproducible Larkspur Concept conceptual design report. Five scored items check the reasoning, and self-review criteria cover inputs, estimates, decisions, margins and model limits.

## Symbols

| Symbol | Meaning | Unit |
| --- | --- | --- |
| m | Mass | kg |
| P | Power | W |
| E | Energy | Wh or J |
| t_e, t_d | Eclipse and daylight (sunlit) durations | min |
| T_orb | Orbital period | min |
| β | Solar beta angle | ° |
| R_E, h, r | Earth equatorial radius, altitude, orbit radius | km |
| X_e, X_d | Path efficiencies through the battery (eclipse) and direct (daylight) | — |
| η | Cell or conversion efficiency | — |
| S | Solar irradiance | W/m² |
| I_d | Inherent degradation | — |
| C | Battery capacity | Wh |
| DoD | Depth of discharge | — |
| α, ε | Solar absorptivity, infrared emissivity | — |
| σ | Stefan–Boltzmann constant | W m⁻² K⁻⁴ |
| F | View factor | — |
| T | Temperature (thermal lessons) | K |
| τ | Time constant (thermal) or torque (attitude) | s or N·m |
| J | Moment of inertia about an axis | kg·m² |
| ω, θ | Angular rate, angle | rad/s, rad |
| h | Wheel stored momentum (attitude lessons) | N·m·s |
| ω_n, ζ | Natural frequency, damping ratio | rad/s, — |
| k | Stiffness | N/m |
| f_n | Natural frequency (structures) | Hz |
| FS, MS | Factor of safety, margin of safety | — |
| I_sp | Specific impulse | s |
| g_0 | Standard gravity, 9.80665 m/s² | m/s² |
| v_e | Effective exhaust velocity | m/s |
| Δv | Velocity change | m/s |
| λ | Failure rate | per hour |
| R | Reliability (dependability lessons) | — |

`h` and `R` are reused with their unit-specific meaning stated in each lesson's notation.

## Visual direction

The [Batch 16 visual direction](batch-16/visual-design.md#3-course-2--spacecraft-systems-engineering-spacecraft-systems-engineering) informs the bus schematic, budget bars, orbital footprint and battery trace, radiative heat paths, temperature sensitivity, momentum ramp and ideal propellant curves. The developed labs retain Larkspur Concept at 550 km and its microsatellite allocations. The 6U examples appear in a separate platform lesson. The plan splits eclipse geometry and battery dynamics into two labs and separates wheel momentum from the general propulsion comparison.

Controls use native inputs, both themes use chart tokens, and line styles and text name inputs, estimates and limits. The radiation and battery charts give stated sensitivity bands. Other models name the approximation and give exact values in native tables. The bus figure lets the learner emphasise power, digital data or mechanical and thermal paths. Tables scroll within their labelled regions.

## Future candidates

- Launch-vehicle selection and coupled loads analysis (needs launcher-specific models)
- Formation flying and rendezvous (specialist GNC)
- Optical instrument design (payload specialist)
- Parametric cost models (proprietary databases; Engineering Economics covers cost reasoning)
- Reentry and atmospheric entry (outside a science-satellite bus)
- Identification and tracking systems (operations and space traffic)
- Multi-node thermal networks and thermal-model correlation
- Attitude estimation filters (Sensor Fusion & State Estimation covers the estimation methods)
- Mechanism design and tribology
- Deep-space spacecraft (radioisotope power, long light-time autonomy)

## Excluded topics

- Thruster, nozzle, propellant and feed-system design detail — Batch 16 propulsion boundary (general physics and qualitative comparison only)
- Weapons, military payloads and counter-space systems — outside the civilian scope
- Launch vehicle design and performance — outside the vehicle-integration scope and the propulsion boundary

## Review record

| Date | Reviewer | Scope | Findings and disposition |
| --- | --- | --- | --- |
| 2026-12-11 | Claude Opus 5.5 (author) | Plan, models and witnesses | Initial research, first two units and physical models. |
| 2026-12-11 | Gemini 4 Neon (independent) | [Pure model review](batch-16/reviews/space-and-edge-models.md) | SC-1 and SC-2 repaired and regression-tested. Larkspur Concept is the distinct 550 km scientific case. SC-3 and SC-4 have model and interface coverage. |
| 2026-12-11 | Gemini 4 Neon (independent) | [Full course review](batch-16/reviews/spacecraft-systems.md) | Corrected the common-cause slider, strengthened distractors, explained the communication ledger, corrected labels and source references, and wired the ultimate-strength comparison. |
| 2026-12-11 | Codex (author and integration checks) | Lesson sequence, figures, labs, assessments and source follow-up | Revised the numerical and terminology checks after independent review. Human subject-matter approval remains open. |

### Maintainability review

The course manifest owns 6 groups, 12 units, 58 lessons and 57 scored checks, including 12 unit reviews and the capstone. Lesson data imports in Node. The 17 figures, 11 labs and Sources view render through lazy entry points. The model module has no React or DOM imports. The manifest test compares the committed outline and coverage map against actual lesson order and checks the linked preparation, review ownership and media.

The two focused Node suites passed all 20 tests, including mirrored slews, matching energy paths and invalid coupled inputs. Type checking, the repository build and a separate production build including this course passed. The separate build adds the course in memory for validation. All 16 course browser checks passed against it. Integration still owns the committed registry and final Batch 16 run.

The full Node suite with three disposable PostgreSQL 17.12 databases passed 872 of 873 tests. The remaining failure is the existing roadmap reservation mismatch in `test/learning.test.js` (15 planned registry entries versus 0 matches in the current roadmap). That test, its inputs and the registry all match the handoff base.

### Desktop acceptance

Chromium at 1,280 × 760 in Field Paper and Blueprint Dark with reduced motion covered the catalog, preparation routes, all 58 lessons, the reference and sources, and capstone scoring. The public lesson route exercised lazy figures, lab controls and resets, revealable answers, keyboard glossary and equation definitions, and completion and score persistence. All 12 introductions were followed into practice, then the preparation link was checked on direct entry.

### Mobile acceptance

Chromium at 320 × 760 covered the same lesson, media, sources and capstone checks in both themes. A Pixel 7 touch context exercised the mass-budget slider, reset and answer reveal. Expanded figures can be panned inside the shared dialog, and Escape returns focus to the opener.

### Adversarial UI testing

At 320 px and 1,280 px in both themes, Chromium with 200% root text and reduced motion exercised slider endpoints, deterministic reset, model readouts and keyboard reachability of exact values. Full sun, zero delta-v, signed slew, scarce array area and data-limited trade cases were checked on the production learner route. A narrow-screen table issue surfaced during a keyboard scroll check. The course grid now shrinks to the lesson width so the table region itself scrolls, and a focused browser assertion checks the last column is reachable.
