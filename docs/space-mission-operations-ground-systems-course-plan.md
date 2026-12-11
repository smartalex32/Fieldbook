# Space Mission Operations & Ground Systems course plan

## Audience and scope

Space Mission Operations & Ground Systems is an applied course for STEM professionals and software engineers who want to understand how a civilian or scientific spacecraft is planned, monitored and operated from the ground. Learners should be able to use sine and cosine of an angle, rearrange an algebraic equation, read a time-series plot, and add and subtract numbers in decibels. The course refreshes binary and hexadecimal fields, least-squares lines and link-budget arithmetic where they first matter.

The course owns the **ground segment, operational planning and mission execution**. It treats the vehicle's resources and the space environment as stated inputs from other teams. It reaches engineering practice: learners finish able to predict contacts, allocate station time, keep onboard storage and energy inside limits, read telemetry and command records, decode standard packet headers, correlate onboard time, detect and investigate an anomaly, and plan a recovery with evidence.

### The case

One synthetic case runs through the course. **Larkspur Operations** is a synthetic civilian Earth observation satellite, called Larkspur in its daily logs. Its multispectral imager maps flood extent and wetland water along river floodplains for a public hydrology agency. **Larkspur Concept**, the smaller lake-monitoring design in Spacecraft Systems Engineering, has its own science objectives, orbit and budgets. Every number below is a teaching value. None describes a real spacecraft, station or agency.

| Item | Teaching value |
| --- | --- |
| Orbit | Circular, altitude 600 km, inclination 97.8° (approximately sun-synchronous at this altitude), fixed node drift 0.98565°/day |
| Earth model | Sphere using the World Geodetic System 1984 equatorial radius of 6,378.137 km, nominal rotation 7.2921150 × 10⁻⁵ rad/s and μ = 398,600.4418 km³/s² |
| Stations | Highmoor (68.0° N, 20.0° E), Calder (45.0° N, 75.0° W), Southreach (35.0° S, 140.0° E). All synthetic. Default elevation mask 5° |
| Links | S-band telemetry, tracking and command. X-band payload downlink at 8.2 GHz, spacecraft EIRP 10 dBW, station G/T 25 dB/K, other losses 3 dB, required Eb/N0 4.4 dB, policy margin 3 dB |
| Recorder | 256 Gbit. Imaging writes 100 Mbit/s |
| Energy inputs (from the spacecraft team) | Array output 420 W in sunlight, base load 180 W, imaging +120 W, X-band downlink +90 W, battery capacity 600 Wh, charge and discharge efficiencies 0.90, 70% state-of-charge floor (30% maximum depth of discharge) |
| Operations | Larkspur Mission Operations Centre (MOC), Larkspur Science Operations Centre (SOC), partner mission **Wren** sharing the stations |

The case keeps three kinds of statement visibly separate in text, figures and labs: an **observation** (a telemetry value, a received frame, a measured range), a **model estimate** (a predicted pass, a projected recorder fill, a fitted trend) and an **engineering decision** (schedule this pass, raise this limit, command this recovery step). Every lab readout names which kind it shows.

The labs are **operational teaching simulations**. They are not flight software, flight dynamics products or validated mission tools. Each lab states that in its assumptions note.

Boundaries with other courses follow the [roadmap](course-roadmap.md#preliminary-curriculum-boundaries) and the [Batch 16 preflight](batch-16/preflight.md):

- Orbital Mechanics owns trajectories, reference frames, ground-track geometry and orbit determination. This course uses a circular-orbit model to produce contact windows and links to Orbital Mechanics for the derivations.
- Communications Engineering owns link budgets, modulation and coding. This course applies the link margin to pass data volume and links the refresher.
- Systems Engineering owns lifecycle processes and requirements. This course applies them to operations documents and readiness.
- Messaging Protocols owns delivery semantics. This course applies the outbox and inbox idea to product distribution.
- Spacecraft Systems Engineering (Batch 16, unpublished during authoring) owns vehicle architecture and subsystem budgets. This course takes power, storage and mode data as inputs and names Spacecraft Systems as further study.
- Space Environment & Space Weather (Batch 16) owns environmental exposure. This course treats eclipse geometry as a stated input and names space weather alerts as an operational input only.
- Satellite Navigation & Precision Timing (Batch 18) owns GNSS observables and precision timing. This course teaches operational time correlation only.

### Input defaults applied

| Field | Value used |
| --- | --- |
| Course area | Space mission operations and ground systems, from the Batch 16 roadmap entry and Course 1 of the expansion brief |
| Audience | Default STEM professional audience, including software engineers |
| Scope | Shared core of ECSS-E-ST-70C and NASA's Ground Data Systems and Mission Operations chapter, extended by CCSDS and ECSS packet standards and the 25 topics listed in the expansion brief |
| Provided sources | None. Public standards, agency reports and handbooks |
| Exclusions | Topics that would give uplift toward interfering with or taking control of a spacecraft. Listed by title only below |
| Course ID | `space-mission-operations-ground-systems` (reserved in the roadmap) |
| Discipline | `space-systems` |
| Review checkpoint | `no`. The plan is committed before authoring as the task requires |

Use SI units and international English. Data volumes use bits with decimal prefixes (1 Gbit = 10⁹ bit). Link rates use bit/s. Angles are in degrees unless a formula states radians.

### Study time basis

The editorial estimate is **925 minutes**. It counts 11 introductions at 7 minutes (77), 23 practice lessons without a lab at 18 minutes (414), 11 lab lessons at 22 minutes (242), 11 five-minute unit reviews (55), a 90-minute capstone, and 47 minutes of reading in the four Advanced practice lessons that carry extra worked material (recorded per lesson in the manifest). The focused test recomputes the total from the manifest.

## Preparation by stage

| Skill or concept | First lesson that uses it | Earlier lesson, introductory bridge, or linked refresher |
| --- | --- | --- |
| Sine and cosine of an angle, rearranging an equation | `ground-tracks-for-operations` | Entry skill named in the overview. |
| Read a time-series plot with units | `what-mission-operations-do` | Entry skill. |
| Lifecycle phases and reviews | `mission-lifecycle` | Taught in the lesson. Optional refresher: Systems Engineering `system-lifecycle`. |
| Write a measurable requirement | `operations-concept` | Taught briefly. Optional refresher: Systems Engineering `measurable-requirements`. |
| Ground track, elevation and station visibility | `ground-tracks-for-operations` | Taught operationally in `contact-orientation`. Optional refresher: Orbital Mechanics `ground-tracks-and-visibility`. |
| Orbital period from radius | `ground-tracks-for-operations` | Short refresher in the lesson. Optional refresher: Orbital Mechanics `describing-an-orbit`. |
| Decibel arithmetic, free-space loss and link margin | `link-during-a-pass` | Refresher in the lesson with a worked ledger. Optional refresher: Communications Engineering `thermal-noise-and-budget`. |
| Interval conflicts and greedy allocation | `station-scheduling` | Taught in `planning-orientation` and the lesson. Optional: Optimization `resource-scheduling`. |
| Energy, power and the watt-hour | `operational-resource-budgets` | Short refresher in the lesson. Vehicle detail is further study in Spacecraft Systems Engineering. |
| Binary and hexadecimal fields, bit numbering | `space-packets` | Taught in the lesson with a worked byte table. |
| Time scales TAI, UTC and leap seconds | `time-systems-and-correlation` | Taught in `time-orientation`. Optional refresher: Orbital Mechanics `time-and-earth-orientation`. |
| Fit a straight line by least squares | `time-systems-and-correlation` | Short refresher in the lesson. Optional: Probability & Statistics `least-squares`. |
| Orbit determination from tracking data | `tracking-data` | Named and linked. Optional: Orbital Mechanics `orbit-determination`. |
| Reliable delivery with an outbox and inbox | `archive-and-distribution` | Short refresher. Optional: Messaging Protocols `outbox-and-inbox`. |
| Alert thresholds and noisy signals | `limit-checking` | Taught in the lesson. Optional: Observability `burn-and-alerting`. |
| Spacecraft subsystems and modes | `operational-modes` | Short refresher. Optional: Orbital Mechanics `spacecraft-subsystems`. |
| Discriminating between hypotheses | `anomaly-investigation` | Taught in `anomaly-orientation`. Optional: Root Cause Analysis `design-a-discriminator`. |
| Verification and validation of a model | `simulation-and-rehearsal` | Short refresher. Optional: Modeling & Simulation `verification-and-validation`. |
| Operations, sustainment and retirement | `end-of-life-operations` | Optional: Systems Engineering `operations-retirement`. |

All cross-course links are optional and point to published lessons. Spacecraft Systems Engineering and Space Environment & Space Weather appear as further study only, because they are developed concurrently in Batch 16. No overview prerequisite creates a cycle, because no linked course depends on this one.

## Curriculum maps

The scope is the overlap of two independent bodies of knowledge, one European standard and one NASA technical report, extended by the CCSDS and ECSS data standards and the topic list in the expansion brief.

### Map A. ECSS-E-ST-70C Ground systems and operations (31 July 2008)

| ECSS-E-ST-70C clause | Destination |
| --- | --- |
| §4.1 Ground segment and operations domain; entity | `what-mission-operations-do`, `ground-segment-orientation` |
| §4.2 Operations organization (operations managers, spacecraft operators, payload operators, mission planners, flight dynamics, ground systems operators) | `operations-teams-and-authority` |
| §4.3.2 Mission operations system (planning, monitoring and control, flight dynamics, simulation, archiving, on-board software maintenance) | `mission-control-centre` |
| §4.3.3 Payload operations and data system | `payload-and-science-operations`, `data-processing-levels` |
| §4.3.4 Ground station system | `ground-stations-and-networks` |
| §4.3.5 Ground communications system | `ground-communications-and-security` |
| §5.2 Requirements analysis and concept development (mission operations concept) | `operations-concept` |
| §5.3–5.4 Mission operations data production and validation (procedures, databases) | `operations-concept`, `telemetry-parameters` |
| §5.5 Operations teams build-up and training | `operations-teams-and-authority`, `simulation-and-rehearsal` |
| §5.6 Operational validation | `simulation-and-rehearsal` |
| §5.7 Operational configuration management | `ground-software-architecture` |
| §5.8 Operations execution: critical phases (LEOP, commissioning), routine planning, schedule execution, health monitoring, archiving, anomaly review board, reporting | `mission-lifecycle`, `activity-planning`, `health-orientation`, `anomaly-investigation`, `recovery-planning` |
| §5.9 Space segment disposal operations | `end-of-life-operations` |
| §6.2–6.5 Ground segment definition, production, AIT and verification, maintenance | `ground-software-architecture`, `simulation-and-rehearsal` |
| §6.6 Ground segment disposal | `end-of-life-operations` |
| §7 Lifecycle phases A–F with sub-phases E1 and E2 | `mission-lifecycle` |
| Annex C Mission operations concept document; Annex E Space segment user manual; Annex G Mission operations plan; Annex H Operations anomaly report; Annex I Operations procedures | `operations-concept`, `anomaly-investigation` |
| Annex K Commonality (software, spacelink interfaces, mission operations data) | `ground-software-architecture`, `ccsds-orientation` |

### Map B. NASA Small Spacecraft Technology State of the Art 2022, Chapter 11 Ground Data Systems & Mission Operations

| NASA chapter section | Destination |
| --- | --- |
| §11.1 Introduction: ground segment role in end-to-end data return | `what-mission-operations-do` |
| §11.2 Ground systems architecture; §11.2.1 communication infrastructures | `ground-segment-orientation` |
| §11.3 Frequency considerations; §11.3.1 link budget; §11.3.2 licensing | `ground-stations-and-networks`, `link-during-a-pass` |
| §11.4 Ground segment services: agency networks, ground segment as a service, relay networks | `ground-stations-and-networks`, `multi-spacecraft-operations` |
| §11.5 Ground station components: operation, hardware, ground software | `ground-stations-and-networks`, `ground-software-architecture` |
| §11.6 Mission and science operations centres; §11.6.1 software for mission operations | `mission-control-centre`, `payload-and-science-operations` |
| §11.7 End-to-end communications and compatibility testing | `simulation-and-rehearsal` |
| §11.8 Cyber security | `ground-communications-and-security` |
| §11.9.3 Scheduling and mission operations software | `station-scheduling`, `mission-automation` |
| §11.10 Free-space optical communications | Deferred (future candidate) |

### Practice references

- CCSDS 130.0-G-4 overview, 133.0-B-2 Space Packet Protocol, 132.0-B-3 TM Space Data Link Protocol and 301.0-B-4 Time Code Formats supply data representations: `ccsds-orientation`, `space-packets`, `transfer-frames-and-virtual-channels`, `packet-services-and-files`, `time-systems-and-correlation`.
- ECSS-E-ST-70-41C (Packet Utilization Standard) supplies the standard service types: `commanding-safely`, `telemetry-parameters`, `packet-services-and-files`, `limit-checking`.
- NASA SP-2016-6105 Rev 2 supplies the NASA lifecycle phase names and the operations concept: `mission-lifecycle`, `operations-concept`.

## Sources

Each source below was opened and the cited passages read on **11 December 2026**, unless marked *identified, not inspected*.

### Standards and bodies of knowledge

- European Cooperation for Space Standardization. *ECSS-E-ST-70C Space engineering — Ground systems and operations*. 31 July 2008. https://ecss.nl/standard/ecss-e-st-70c-ground-systems-and-operations/ — §§4–7 and Annexes A–L. Ground segment systems, operations processes, lifecycle phases, anomaly review board, disposal.
- European Cooperation for Space Standardization. *ECSS-E-ST-70-41C Space engineering — Telemetry and telecommand packet utilization*. 15 April 2016. https://ecss.nl/standard/ecss-e-st-70-41c-space-engineering-telemetry-and-telecommand-packet-utilization-15-april-2016/ — §6 service types ST[01] request verification, ST[03] housekeeping, ST[05] event reporting, ST[11] time-based scheduling, ST[12] on-board monitoring, ST[15] on-board storage and retrieval, ST[17] test, ST[23] file management.
- CCSDS. *Overview of Space Communications Protocols*. CCSDS 130.0-G-4, Green Book, April 2023. https://ccsds.org/Pubs/130x0g4e1.pdf — layered protocol overview, CFDP, Space Link Extension, USLP, SDLS.
- CCSDS. *Space Packet Protocol*. CCSDS 133.0-B-2, Blue Book, June 2020. https://ccsds.org/Pubs/133x0b2e2.pdf — §4.1.3 primary header fields and widths, idle packet APID, sequence count modulo 16384, packet data length.
- CCSDS. *TM Space Data Link Protocol*. CCSDS 132.0-B-3, Blue Book, October 2021. https://ccsds.org/Pubs/132x0b3.pdf — §4.1.2 transfer frame primary header, spacecraft identifier, virtual channel identifier, frame counts modulo 256.
- CCSDS. *Time Code Formats*. CCSDS 301.0-B-4, Blue Book, November 2010. https://ccsds.org/Pubs/301x0b4e1.pdf — §3.2 CUC and §3.3 CDS, the 1958 January 1 TAI epoch, leap seconds.
- Inter-Agency Space Debris Coordination Committee. *IADC Space Debris Mitigation Guidelines*, IADC-02-01 Rev. 4, January 2025, reproduced in UN document A/AC.105/C.1/2025/CRP.9. https://www.unoosa.org/res/oosadoc/data/documents/2025/aac_105c_12025crp/aac_105c_12025crp_9_0_html/AC105_C1_2025_CRP09E.pdf#page=16 — §3.3 protected regions, §3.4.1 passivation, §5.3.2 LEO disposal.
- International Earth Rotation and Reference Systems Service. *Bulletin C 72*. 6 July 2026. https://datacenter.iers.org/data/html/bulletinc-072.html — UTC − TAI = −37 s from 2017 January 1 until further notice; no leap second at the end of December 2026.

### Agency reports and handbooks

- NASA Small Spacecraft Systems Virtual Institute. *State-of-the-Art of Small Spacecraft Technology*, Chapter 11 Ground Data Systems & Mission Operations. 2022 edition. https://www.nasa.gov/wp-content/uploads/2023/05/11.-soa-ground-data-systems-2022.pdf — §§11.1–11.10.
- NASA. *NASA Systems Engineering Handbook*, NASA/SP-2016-6105 Rev 2. 2016. https://www.nasa.gov/wp-content/uploads/2018/09/nasa_systems_engineering_handbook_0.pdf — §3 project lifecycle Pre-Phase A to Phase F; concept of operations.
- NASA Earthdata. *Earth Observing System Data and Information System (EOSDIS) Processing Levels*. ESDS-RFC-050, January 2024, §3, Table 1. https://www.earthdata.nasa.gov/s3fs-public/2024-02/ESDS-RFC-050-EOSDIS-Processing%20Levels-v1.pdf?VersionId=y0N.3aEJ81fB0pPJe6dnfXEgta0xuqQk#page=2 — Level 0 to Level 4 definitions.
- NASA. *Basics of Space Flight*, Chapter 13 Navigation, Navigation Data Acquisition. https://science.nasa.gov/learn/basics-of-space-flight/chapter13-1/ — ranging, Doppler and orbit estimation.
- National Geospatial-Intelligence Agency. *World Geodetic System 1984*, Defining Parameters. https://earth-info.nga.mil/?action=wgs84&dir=wgs84 — equatorial radius used as the teaching sphere radius, nominal rotation rate and gravitational parameter.
- NASA. *Open MCT — Open Source Mission Control Software*. https://nasa.github.io/openmct/ — web-based mission operations data visualization framework.

### Identified, not inspected

- Sellmaier, F., Uhlig, T. and Schmidhuber, M. (eds.). *Spacecraft Operations*, 2nd edition. Springer, 2022. https://doi.org/10.1007/978-3-030-88593-9 — publisher page requires sign-in. Library catalogue records show parts on mission operations, ground data systems, flight dynamics, mission planning and subsystem operations, consistent with Maps A and B. Not used for any specific claim.

## Coverage map

The 25 topics in the expansion brief, with their reference and destination.

| Topic | Reference | Destination |
| --- | --- | --- |
| Space mission lifecycles and operational concepts | ECSS-E-ST-70C §7, Annex C; NASA SP-2016-6105 §3 | `mission-lifecycle`, `operations-concept` |
| Ground segment architecture | ECSS-E-ST-70C §4.3; NASA SOA §11.2 | `ground-segment-orientation` |
| Mission operations centres | ECSS-E-ST-70C §4.3.2; NASA SOA §11.6 | `mission-control-centre`, `operations-teams-and-authority` |
| Ground stations and antenna networks | ECSS-E-ST-70C §4.3.4; NASA SOA §§11.4–11.5 | `ground-stations-and-networks` |
| Telemetry, tracking and command fundamentals | ECSS-E-ST-70C §4.3.4; NASA SOA §11.5 | `ttc-orientation`, `commanding-safely`, `telemetry-parameters`, `tracking-data` |
| Spacecraft-to-ground communication | NASA SOA §11.3; CCSDS 130.0-G-4 | `link-during-a-pass`, `ground-communications-and-security` |
| Contact windows and orbital visibility | Orbital Mechanics prerequisite; NASA SOA §11.5.1 | `contact-orientation`, `ground-tracks-for-operations`, `contact-windows` |
| Ground station scheduling | NASA SOA §11.9.3; ECSS-E-ST-70C §5.8.2 | `station-scheduling` |
| Mission planning and resource allocation | ECSS-E-ST-70C §§4.3.2, 5.8.2 | `planning-orientation`, `activity-planning`, `onboard-storage-and-downlink` |
| Spacecraft operational modes | ECSS-E-ST-70C Annex E (SSUM) | `operational-modes` |
| Command and telemetry data representations | ECSS-E-ST-70-41C §6; CCSDS 133.0-B-2 | `telemetry-parameters`, `space-packets` |
| CCSDS standards and communication concepts | CCSDS 130.0-G-4, 132.0-B-3, 133.0-B-2 | `ccsds-orientation`, `space-packets`, `transfer-frames-and-virtual-channels`, `packet-services-and-files` |
| Time systems and synchronization | CCSDS 301.0-B-4; IERS Bulletin C | `time-orientation`, `time-systems-and-correlation` |
| Data acquisition, processing and distribution | NASA Earthdata levels; ECSS-E-ST-70C §4.3.3 | `data-processing-levels`, `archive-and-distribution` |
| Spacecraft health monitoring | ECSS-E-ST-70C §5.8.2 | `health-orientation` |
| Telemetry trending and limit checking | ECSS-E-ST-70-41C ST[12]; ECSS-E-ST-70C §5.8.2 performance reports | `limit-checking`, `telemetry-trending` |
| Fault detection and anomaly investigation | ECSS-E-ST-70C §5.8.2, Annex H | `anomaly-orientation`, `anomaly-investigation` |
| Safe modes and recovery concepts | ECSS-E-ST-70C §5.8.2 (FDIR in the SSUM) | `fault-management-and-safe-mode`, `recovery-planning` |
| Operational constraints and resource budgets | ECSS-E-ST-70C Annex E | `operational-resource-budgets`, `onboard-storage-and-downlink` |
| Mission simulation and rehearsal | ECSS-E-ST-70C §§5.5–5.6; NASA SOA §11.7 | `simulation-and-rehearsal` |
| Ground system software architecture | ECSS-E-ST-70C §6, Annex K; NASA SOA §11.6.1 | `ground-software-architecture` |
| Mission automation | NASA SOA §11.9.3 | `mission-automation` |
| Multi-spacecraft operations | NASA SOA §11.4 | `multi-spacecraft-operations` |
| Scientific payload operations | ECSS-E-ST-70C §4.3.3 | `payload-and-science-operations` |
| Mission completion and end-of-life planning | ECSS-E-ST-70C §§5.9, 6.6; IADC-02-01 Rev. 4 §5.3.2 | `end-of-life-operations` |
| Free-space optical ground stations | NASA SOA §11.10 | Deferred: future candidate |
| Crewed flight operations | Identified textbook | Deferred: different safety regime |
| Planetary and deep-space navigation operations | CCSDS 130.0-G-4 | Deferred: future candidate |
| Command link attack and interference techniques | — | Excluded (title only) |

## Outline

Every unit opens with an explanation-only introduction (marked *intro*). The first practice lesson in each unit names that introduction in its prerequisites. Each later practice lesson names the lesson before it. Prerequisites point only to earlier lessons.

### Group 1. Missions and the ground segment

Describe what operators do, who does it and which ground systems they use. Difficulty: Foundations.

#### Unit `operations-foundations` · How a mission is operated

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `what-mission-operations-do` — What do mission operators do? (*intro*) | A flood image requested at 09:00 must reach hydrologists by evening. Space segment, ground segment, mission operations, observation versus estimate versus decision, case tour. Figure: Larkspur mission context. |
| `mission-lifecycle` — Mission phases from concept to disposal | The team must staff for launch, commissioning and years of routine work. NASA Pre-Phase A–F, ECSS A–F with E1 and E2, LEOP, commissioning, routine operations, critical phase, reviews (ORR). Prereq `what-mission-operations-do`. Figure: lifecycle timeline. |
| `operations-concept` — Operations concepts, manuals and procedures | Two engineers disagree about how often Larkspur must be contacted. Concept of operations, mission operations concept document, space segment user manual, flight procedure, flight rule, measurable operations requirement. Prereq `mission-lifecycle`. |
| `operations-teams-and-authority` — Teams, positions and authority | A command is ready but nobody is sure who may approve it. Flight director, spacecraft controller, flight dynamics, mission planning, ground station operator, payload operator, shift handover, go/no-go poll. Prereq `operations-concept`. |
| Review | Lifecycle, documents and authority |

#### Unit `ground-segment-architecture` · Ground segment architecture

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `ground-segment-orientation` — Follow a command and an image through the ground (*intro*) | Trace one command up and one image down. Mission operations system, payload operations and data system, ground station system, ground communications system. Figure: ground segment systems. |
| `mission-control-centre` — Inside a mission operations centre | Telemetry arrives; who turns it into a decision? Monitoring and control, flight dynamics, mission planning, archive, operational database, simulator, MOC and SOC split. Prereq `ground-segment-orientation`. |
| `ground-stations-and-networks` — Ground stations and antenna networks | Larkspur needs more contact time than one antenna gives. Antenna, feed, low-noise amplifier, G/T, program track and autotrack, S and X band, agency networks, ground segment as a service, relays, frequency licensing. Prereq `mission-control-centre`. Figure: station signal chain. |
| `ground-communications-and-security` — Connecting stations to the centre securely | A station-to-centre line fails during a pass. Terrestrial network, Space Link Extension, redundancy, store-and-forward, segmentation, authenticated commanding, least privilege, security logging. Prereq `ground-stations-and-networks`. |
| Review | Ground systems and their interfaces |

### Group 2. Contacts and planning

Predict when the spacecraft can be reached and plan contacts, storage and energy around those windows. Difficulty: Applied.

#### Unit `contacts-and-visibility` · Contacts and visibility

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `contact-orientation` — Why a satellite is reachable for minutes (*intro*) | Calder sees Larkspur four times a day for about ten minutes each. Line of sight, horizon, elevation, elevation mask, footprint, acquisition of signal, loss of signal. Figure: visibility geometry. |
| `ground-tracks-for-operations` — Ground tracks for operators | Why tomorrow's passes fall at different times. Period from radius, westward shift per orbit, footprint radius, track repeat. Prereq `contact-orientation`. Lab: ground-track. |
| `contact-windows` — Predicting contact windows | Highmoor sees eleven passes and Calder four. Pass prediction by sampling and root finding, rise, set and maximum elevation, mask choice, prediction age. Prereq `ground-tracks-for-operations`. Lab: contact-windows. |
| `link-during-a-pass` — What a pass can carry | A low pass delivers less data than its duration suggests. Slant range, free-space loss, carrier-to-noise density, required Eb/N0, margin, fixed and adaptive rates, Doppler. Prereq `contact-windows`. Lab: pass-link. |
| Review | Visibility, windows and pass volume |

#### Unit `scheduling-and-resources` · Scheduling and resource planning

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `planning-orientation` — From requests to a timeline (*intro*) | Hydrologists, engineers and a partner mission all want the same hours. Request, constraint, conflict, planning horizon, timeline, command load. Figure: planning funnel. |
| `station-scheduling` — Allocating station time | Two missions share three stations. Interval conflict, turnaround time, priority, greedy policy, optimal selection, unmet request. Prereq `planning-orientation`. Lab: schedule. |
| `onboard-storage-and-downlink` — Keeping the recorder from overflowing | Flood season doubles imaging. Recorder fill, generation and drain rates, overwrite, downlink priority, latency. Prereq `station-scheduling`. Lab: recorder. |
| `activity-planning` — Building and checking an activity plan | A plan that passes every individual check can still collide. Activity, time-tagged command, resource profile, constraint check, plan validation, uplink window. Prereq `onboard-storage-and-downlink`. |
| `operational-resource-budgets` — Operating within energy and other budgets | An extra eclipse-time image drains the battery below its floor. Orbit-average power, eclipse duration, beta angle as input, charge floor and maximum depth of discharge, margin policy, flight rule. Prereq `activity-planning`. Lab: energy. |
| Review | Schedules, storage and budgets |

### Group 3. Commands, telemetry and data

Command the spacecraft, read what it reports, decode the standard data units and keep time and products consistent. Difficulty: Applied.

#### Unit `telemetry-tracking-command` · Telemetry, tracking and command

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `ttc-orientation` — Telemetry, tracking and command (*intro*) | One pass, three jobs: hear the spacecraft, measure where it is, tell it what to do. Telemetry, tracking, telecommand, housekeeping, closed loop. Figure: TT&C loop. |
| `commanding-safely` — Sending commands safely | A command reaches the spacecraft but does not execute. Command lifecycle, validation, authorisation, immediate and time-tagged commands, acceptance and execution verification, hazardous commands, two-step commanding, retransmission. Prereq `ttc-orientation`. |
| `telemetry-parameters` — From raw counts to engineering values | A temperature reads 2,731. Raw value, calibration curve, engineering unit, parameter database, sampling rate, validity flag, housekeeping report. Prereq `commanding-safely`. |
| `tracking-data` — Tracking data and orbit updates | Predicted passes drift by seconds each day. Two-way range, range rate, Doppler, angles, observation versus orbit estimate, orbit product delivery. Prereq `telemetry-parameters`. |
| Review | TT&C decisions |

#### Unit `space-data-standards` · Space data standards

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `ccsds-orientation` — Why agencies share data formats (*intro*) | A partner station must deliver Larkspur data without custom software. CCSDS, layering, packet, transfer frame, cross support. Figure: packets inside frames. |
| `space-packets` — Decoding a space packet header | Six bytes identify an image segment. Bits and hexadecimal, version, type, secondary header flag, APID, sequence flags, sequence count, length field, gap detection. Prereq `ccsds-orientation`. Lab: packet-decoder. |
| `transfer-frames-and-virtual-channels` — Transfer frames and virtual channels | Real-time and recorded telemetry share one link. TM transfer frame, spacecraft identifier, virtual channel, frame counts, idle data, frame error control, telecommand frames, USLP, SDLS. Prereq `space-packets`. |
| `packet-services-and-files` — Standard services, files and cross support | The team wants to reuse ground software across missions. PUS service types, request verification, housekeeping, event reporting, time-based scheduling, file delivery with CFDP, Space Link Extension services. Prereq `transfer-frames-and-virtual-channels`. |
| Review | Data units and services |

#### Unit `time-and-data-flow` · Time and data flow

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `time-orientation` — Whose clock is right? (*intro*) | An image is geolocated 50 m off because its time tag is 7 ms off. Time scale, TAI, UTC, leap second, onboard time, epoch, correlation. |
| `time-systems-and-correlation` — Correlating onboard time with civil time | The reference clock gains 3 microseconds for each second counted onboard. Onboard counter, CUC and CDS codes, propagation and station delay, linear correlation, drift, residual, extrapolation error. Prereq `time-orientation`. Lab: time-correlation. |
| `data-processing-levels` — From raw frames to science products | Hydrologists need water extent, not frames. Level 0 to Level 4, ancillary data, latency, completeness, reprocessing. Prereq `time-systems-and-correlation`. Figure: processing levels. |
| `archive-and-distribution` — Archiving and distributing products | A product is delivered twice and once not at all. Archive, catalogue, provenance, outbox, inbox, delivery report, retention. Prereq `data-processing-levels`. |
| Review | Time and product flow |

### Group 4. Health, anomalies and recovery

Monitor the spacecraft's health, detect and investigate anomalies and recover safely. Difficulty: Advanced.

#### Unit `health-monitoring` · Health monitoring

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `health-orientation` — Is the spacecraft healthy? (*intro*) | Every pass begins with a health check. Health status, limit, trend, event, out-of-limit, operator workload. |
| `operational-modes` — Operational modes and transitions | A temperature normal in imaging mode is alarming in safe mode. Mode, mode transition, autonomous and commanded transitions, mode-dependent limits, mode table. Prereq `health-orientation`. Figure: Larkspur modes. |
| `limit-checking` — Limit checking without alarm floods | Two glitches page the on-call engineer at 03:00. Soft and hard limits, persistence, validity, context, onboard monitoring, alarm flood. Prereq `operational-modes`. Lab: telemetry-limits. |
| `telemetry-trending` — Trending telemetry to see trouble early | A slow temperature climb will cross a limit in weeks. Orbit average, least-squares trend, projection, uncertainty, seasonal cycles. Prereq `limit-checking`. Lab: telemetry-trend. |
| Review | Health decisions |

#### Unit `anomalies-and-recovery` · Anomalies and recovery

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `anomaly-orientation` — When something is wrong (*intro*) | Pass 7 delivered half its data and the battery is lower than predicted. Anomaly, symptom, safing, evidence preservation, hypothesis. |
| `fault-management-and-safe-mode` — Fault management and safe mode | Larkspur entered safe mode overnight. Fault detection, isolation and recovery (FDIR), hierarchy, autonomy, safe mode goals and cost. Prereq `anomaly-orientation`. Figure: FDIR levels. |
| `anomaly-investigation` — Investigating an anomaly with evidence | Five plausible causes, one pass to test. Timeline, hypotheses, expected signatures, discriminating evidence, operations anomaly report, anomaly review board. Prereq `fault-management-and-safe-mode`. Lab: anomaly-diagnosis. |
| `recovery-planning` — Planning a recovery | Leave safe mode by tomorrow or wait a day? Recovery steps, hold points, go/no-go criteria, contingency procedure, new procedure validation, lessons learned. Prereq `anomaly-investigation`. |
| Review | Anomaly decisions |

### Group 5. Operations at scale and end of mission

Prepare teams and software, automate safely, operate several spacecraft and close the mission. Difficulty: Advanced.

#### Unit `readiness-and-automation` · Readiness and automation

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `readiness-orientation` — How a team becomes ready (*intro*) | The launch is in three months. Rehearsal, simulator, readiness review, validation, fidelity. |
| `simulation-and-rehearsal` — Simulators and rehearsals | A procedure worked in the simulator and failed in flight. Spacecraft simulator, system validation test, end-to-end compatibility test, rehearsal, fidelity limits, operational simulation versus flight-qualified system. Prereq `readiness-orientation`. |
| `ground-software-architecture` — Ground software architecture | Five tools each keep their own parameter list. Components, operational database, interfaces, configuration management, reuse frameworks, testing. Prereq `simulation-and-rehearsal`. Figure: component map. |
| `mission-automation` — Automating routine operations | Night passes run unattended. Lights-out operations, scripted pass, rule, guard, escalation, human authority. Prereq `ground-software-architecture`. |
| Review | Readiness and automation |

#### Unit `fleet-science-and-end-of-life` · Fleets, science and end of mission

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `fleet-orientation` — Beyond one spacecraft (*intro*) | Larkspur-B joins next year. Fleet, constellation, shared resources, science return, end of mission. |
| `multi-spacecraft-operations` — Operating several spacecraft | Two satellites, one antenna, overlapping passes. Spacecraft identity, shared scheduling, fleet-level monitoring, staffing by exception. Prereq `fleet-orientation`. |
| `payload-and-science-operations` — Payload and science operations | Hydrologists ask for a cloudy region every day. Science request, acquisition plan, calibration campaign, payload mode, quality flag, science priority versus health. Prereq `multi-spacecraft-operations`. |
| `end-of-life-operations` — Ending a mission responsibly | The battery will not survive another winter season. Mission extension, decommissioning, disposal manoeuvre, passivation, 25-year guideline, data close-out, ground segment disposal. Prereq `payload-and-science-operations`. |
| Review | Fleet, science and end-of-life decisions |

### Capstone · Larkspur flood-season operations day

Plan one operating day for Larkspur in flood season. Use the course labs to produce: a contact table at the chosen mask, a station schedule shared with Wren, a recorder and energy check for the imaging plan, a health summary with limit and trend evidence, and an anomaly and recovery decision for a supplied overnight event. The capstone has four scored questions and a project task with six review criteria.

## Labs

The manifest lazy-loads three groups of lab components (orbit, planning, evidence). The labs use pure models in `labs/models.js`. Every lab is keyboard operable, has no animation loop, labels every control with a unit, guards limiting values, and ends with a model note that names its observations, estimates and decisions.

| Lab | Relationship shown | Controls | Lesson | Assumptions and limits |
| --- | --- | --- | --- | --- |
| `ground-track` | Track spacing and footprint grow with altitude; a station sees only tracks inside its footprint | Altitude, inclination, orbits shown, elevation mask, station | `ground-tracks-for-operations` | Circular orbit, spherical rotating Earth, node drift as a constant rate, equirectangular map |
| `contact-windows` | Mask and latitude set the number and length of passes | Mask, station set, hours shown | `contact-windows` | As above; 10 s sampling refined by bisection, endpoints clipped to the horizon. No terrain or refraction. |
| `pass-link` | Slant range changes the margin through a pass; fixed and adaptive rates deliver different volumes | Pass, mask, data-rate policy, fixed rate, G/T | `link-during-a-pass` | Free-space loss plus a fixed 3 dB loss. The ±1.5 dB band is illustrative. The adaptive estimate holds required energy per bit relative to noise density constant across rates, caps at 150 Mbit/s and counts no transfer below 1 Mbit/s. Acquisition, handover and payload overhead are omitted. |
| `schedule` | Ordering policy and turnaround change which requests are served | Policy, turnaround | `station-scheduling` | Ten fixed requests; one spacecraft per antenna and one antenna per spacecraft; value weights 3, 2, 1 for priorities 1–3 |
| `recorder` | Generation minus drain sets recorder fill; overflow loses data | Imaging minutes per orbit, downlink rate, stations, capacity, initial fill, skip longest pass | `onboard-storage-and-downlink` | 10 s steps over 24 h. The model images once per orbit at a fixed phase and downlinks whenever any selected station is in contact. It applies both flows before counting any fill above capacity as loss. |
| `energy` | Eclipse load and imaging placement set the battery minimum | Beta angle, imaging minutes, imaging phase, array output, orbits | `operational-resource-budgets` | Inputs from the spacecraft team. Constant loads integrated between events, cylindrical shadow, activity wrap at orbit boundaries, separate unmet demand after depletion and 90% efficiency on charge and discharge. |
| `packet-decoder` | Header bits identify source, order and length; counts reveal gaps | Header preset or hexadecimal entry, sequence preset | `space-packets` | Primary header only; secondary headers and data fields are not decoded |
| `time-correlation` | Correcting delay and fitting drift reduce time-tag error | Delay correction, number of pairs, extrapolation hours | `time-systems-and-correlation` | Linear clock model; deterministic synthetic pairs; fixed station delay |
| `telemetry-limits` | Persistence suppresses glitches but delays real alarms | Persistence samples, yellow and red limits | `limit-checking` | Synthetic battery temperature with seeded noise, two glitches and one real excursion |
| `telemetry-trend` | A least-squares trend projects a limit crossing with uncertainty | Days fitted, limit | `telemetry-trending` | Synthetic orbit-averaged temperatures. Slope sensitivity pivots around the mean day and temperature. Report present threshold exceedance separately from forward projection. |
| `anomaly-diagnosis` | Each observation removes inconsistent hypotheses; the next best test splits the remainder | Observation states for seven evidence items, scenario | `anomaly-investigation` | Five hypotheses with stated expected signatures; deterministic consistency rule |

### Reference cases computed before implementation

The original witnesses were computed independently in Python before implementation. The energy and trend witnesses below incorporate the 11 December 2026 independent model review and the revised analytical cases. Focused Node tests compare the taught configurations to these results.

| Case | Witness |
| --- | --- |
| Period at 600 km | 5,801.23 s (96.687 min); 14.893 orbits per day |
| Sun-synchronous inclination at 600 km | 97.79° |
| Westward track shift per orbit | 24.17°, 2,691 km at the equator |
| Footprint central angle λ and slant range ρ at mask 0°, 5°, 10° | 23.93°, 2,830.9 km; 19.42°, 2,329.0 km; 15.82°, 1,932.3 km |
| Free-space loss at 8.2 GHz | 166.29 dB at 600 km; 178.07 dB at 2,329.0 km |
| C/N0 | 94.31 dBHz at zenith; 82.53 dBHz at 2,329 km |
| Passes in 24 h, mask 5° (count, total minutes) | Highmoor 11, 89.68; Calder 4, 37.32; Southreach 4, 34.34 |
| Highmoor passes at masks 0° and 10° | 11 passes 123.22 min; 9 passes 59.74 min |
| Highmoor X-band volume in 24 h, masks 0/5/10° | Fixed 50 Mbit/s: 169.90 / 169.85 / 169.80 Gbit. Adaptive: 457.70 / 403.34 / 333.06 Gbit |
| Schedule, turnaround 5 min | Priority-first R2 R3 R6 R8 R10 (43 Gbit, weighted 100); earliest-start R1 R3 R5 R6 R8 R9 (63, 140); largest-volume R1 R4 R5 R7 R8 R9 (66, 124); optimum R1 R3 R5 R6 R8 R10 (60, 142) |
| Recorder, 6 min imaging, 100 Mbit/s downlink, start 40 Gbit | All stations: 540 Gbit generated, peak 127.0, end 15.0, no loss. Highmoor only: peak 240.0, end 40.0, no loss |
| Recorder, 10 min imaging, 150 Mbit/s, Highmoor only | Peak 256.0 Gbit, 900 Gbit generated, 796.5 Gbit downlinked, 104.5 Gbit lost, 39 Gbit remaining. Generation and downlink may both occur within a 10 s step. |
| Eclipse at 600 km | β = 0°: 35.49 min; β = 30°: 33.34 min; β = 60°: 19.21 min; none above β = 66.07° |
| Energy, default (β = 30°, 6 min imaging at phase 0.20) | 180 W × (33.3395/60) h = 100.0186 Wh at the bus. Divide by 0.90 to withdraw 111.1318 Wh. Minimum charge is 81.478% of 600 Wh. At unit discharge efficiency it is 83.330%. |
| Energy, β = 0°, 20 min imaging at phase 0.45 | Both base load during 35.4877 min eclipse and 120 W imaging for 20 min draw from the battery. (180 × 35.4877/60 + 120 × 20/60)/0.90 = 162.737 Wh drawn. Minimum charge is 72.877%. |
| Energy, no array power, one orbit, 20 min imaging and 40 min downlink | With 90% discharge efficiency, charge ends at 27.766% for imaging beginning at either phase 0.1 or 0.9. The total bus demand is 180 × 5,801.2318/3,600 + 120 × 20/60 + 90 × 40/60 Wh. Both schedules include the full durations across orbit boundaries. |
| Energy, 5 orbits at β = 0°, 100 W array, 50 min imaging | Bus demand net of solar input totals 1,515.312 Wh. The full battery supplies 540 Wh at 90% discharge efficiency. Charge stops at zero and unmet bus demand is 975.312 Wh. |
| Trend, fit days 50–59, 26 °C limit | The mean is (day 54.5, 23.25883 °C). The slope is 0.074446 °C/day with standard error 0.016183 °C/day. Nominal crossing is day 91.32. Varying slope by twice its standard error about that mean gives days 80.16–119.64. At a 25 °C threshold the lower date is day 70.80. At 22 °C the fitted value already exceeds the limit on day 59. Fewer than three observations do not support this sensitivity estimate. |
| Packet header `08 64 C0 2A 00 1F` | Version 0, telemetry, secondary header present, APID 100, unsegmented, count 42, data field 32 octets, packet 38 octets |
| Sequence 16382, 16383, 0, 2 | One missing packet (count 1); the wrap is not a gap |

## Assessments

- Each practice lesson has one scored knowledge check and two to four revealable practice questions with worked answers.
- Each unit has a review with one question per practice lesson, linked back to that lesson.
- The capstone has four scored questions and a project task with six criteria.
- Scored items assess named skills: classify a document or role, compute a quantity, choose a policy, interpret a readout, or select a discriminating next step. Distractors encode predictable mistakes, such as treating geometric pass time as usable time or a broker acknowledgement as a delivered product.

## Symbol list

| Symbol | Meaning | Unit |
| --- | --- | --- |
| \(R_E\) | Earth radius (spherical model) | km |
| \(h\) | Orbit altitude | km |
| \(r\) | Orbit radius, \(R_E + h\) | km |
| \(\mu\) | Earth's gravitational parameter | km³/s² |
| \(T\) | Orbital period | s |
| \(\omega_E\) | Earth rotation rate | rad/s |
| \(\Delta L\) | Westward track shift per orbit | degrees |
| \(\varepsilon\), \(\varepsilon_m\) | Elevation, elevation mask | degrees |
| \(\lambda\) | Earth central angle from station to footprint edge | degrees |
| \(\rho\) | Slant range | km |
| \(f\) | Carrier frequency | Hz |
| \(c\) | Speed of light | m/s |
| \(L_{fs}\) | Free-space loss | dB |
| \(C/N_0\) | Carrier-to-noise density ratio | dBHz |
| \(E_b/N_0\) | Energy per bit to noise density | dB |
| \(R_b\) | Bit rate | bit/s |
| \(M\) | Link margin | dB |
| \(V\) | Data volume | Gbit |
| \(D\) | Recorder fill | Gbit |
| \(P\) | Power | W |
| \(E\) | Battery energy | Wh |
| \(\beta\) | Beta angle (input) | degrees |
| \(t_e\) | Eclipse duration | min |
| \(N\) | Onboard clock count | s |
| \(d\) | Clock slope departure in reference time per onboard second | parts per million |
| \(t, a\) in clock fit | Reference elapsed time and fitted offset | s |
| \(x, y, a, b, y_{lim}\) in temperature fit | Day, projected mean, fitted day-zero temperature, slope and threshold | day, °C, °C, °C/day, °C |

## Verification register

| Claim taught | Source and location | Status |
| --- | --- | --- |
| Ground segment comprises mission operations, payload operations and data, ground station and ground communications systems | ECSS-E-ST-70C §4.3.1 | Verified |
| Mission operations system functions include planning and scheduling, monitoring and control, flight dynamics, simulation, archiving and on-board software maintenance | ECSS-E-ST-70C §4.3.2 | Verified |
| Critical phases include LEOP and commissioning; routine phases include exploitation | ECSS-E-ST-70C §5.8.2 | Verified |
| Routine operations: schedules produced from planning, executed and verified; health monitoring; archiving; anomaly review board | ECSS-E-ST-70C §5.8.2 | Verified |
| Status reporting is typically daily during LEOP and weekly in routine operations | ECSS-E-ST-70C §5.8.2 reporting | Verified |
| A contingency not covered by the plan needs a new validated and approved procedure | ECSS-E-ST-70C §5.8.2 | Verified |
| ECSS lifecycle phases A–F; E1 test and commissioning, E2 exploitation | ECSS-E-ST-70C §7 | Verified |
| NASA lifecycle Pre-Phase A to Phase F; Phase E operations and sustainment; Phase F closeout | NASA SP-2016-6105 Rev 2 §3 | Verified |
| Space packet primary header 6 octets; data field 1–65,536 octets; APID 11 bits; idle APID all ones; sequence count 14 bits modulo 16,384; length field = octets − 1 | CCSDS 133.0-B-2 §4.1.3 | Verified |
| TM transfer frame primary header 6 octets; spacecraft identifier 10 bits; virtual channel identifier 3 bits; master and virtual channel frame counts modulo 256 | CCSDS 132.0-B-3 §4.1.2 | Verified |
| CUC recommended level 1 epoch 1958 January 1 TAI, not UTC-based; CDS day count from 1958 January 1 is UTC-based with leap-second correction | CCSDS 301.0-B-4 §§3.2–3.3 | Verified |
| UTC − TAI = −37 s since 2017 January 1; no leap second at end of December 2026 | IERS Bulletin C 72 | Verified |
| PUS service types ST[01], ST[03], ST[05], ST[11], ST[12], ST[15], ST[17], ST[23] | ECSS-E-ST-70-41C §6 contents | Verified |
| CFDP, Space Link Extension, USLP and optional SDLS security exist as CCSDS standards | CCSDS 130.0-G-4 | Verified |
| Earth observation data levels L0–L4 | NASA Earthdata ESDS-RFC-050 §3 Table 1 | Verified |
| LEO protected region up to 2,000 km; disposal by re-entry or decay orbit with residual lifetime no more than 25 years; disposal success probability at least 90 % | IADC-02-01 Rev. 4 §§3.3.2, 5.3.2 | Verified |
| Small-spacecraft ground segments use agency networks, ground segment as a service and relay networks; MOC and SOC; cyber security | NASA SOA 2022 §§11.4, 11.6, 11.8 | Verified |
| Open MCT is a NASA-developed web-based mission operations visualization framework | Open MCT site | Verified |
| Geometry formulas \(\lambda = \arccos(R_E\cos\varepsilon/r) - \varepsilon\) and \(\rho = \sqrt{r^2 - R_E^2\cos^2\varepsilon} - R_E\sin\varepsilon\) | Derived from the spherical triangle; checked numerically against the propagated model | Verified by independent calculation |
| World Geodetic System 1984 constants used in the spherical approximation | National Geospatial-Intelligence Agency, Defining Parameters | Verified |
| Eclipse fraction \(\frac{1}{180^\circ}\arccos\!\big(\sqrt{h^2+2R_Eh}/(r\cos\beta)\big)\) for a cylindrical shadow | Derived; matches the analytic battery check | Verified by independent calculation |

## Common misconceptions addressed

| Misconception | Corrected in |
| --- | --- |
| Operations start at launch | `mission-lifecycle` |
| The operations team flies the spacecraft continuously | `what-mission-operations-do` |
| A procedure that exists has been validated | `operations-concept`, `simulation-and-rehearsal` |
| A satellite overhead is in contact | `contact-orientation` |
| Passes repeat at the same time each day | `ground-tracks-for-operations` |
| All passes carry the same data volume | `link-during-a-pass` |
| Serving the highest priority first maximises value | `station-scheduling` |
| A recorder only matters when it is full | `onboard-storage-and-downlink` |
| Orbit-average power is enough to prove an energy plan | `operational-resource-budgets` |
| A command that reached the spacecraft executed | `commanding-safely` |
| A telemetry value is the physical quantity | `telemetry-parameters` |
| A gap in packet counts always means lost data | `space-packets` |
| UTC is a continuous time scale | `time-orientation` |
| A product delivered once was delivered exactly once | `archive-and-distribution` |
| More alarms means safer operations | `limit-checking` |
| A trend line predicts the exact crossing day | `telemetry-trending` |
| Safe mode means the spacecraft is fine | `fault-management-and-safe-mode` |
| The first plausible cause is the cause | `anomaly-investigation` |
| A simulator that matches nominal behaviour is valid for anomalies | `simulation-and-rehearsal` |
| Automation removes the need for human authority | `mission-automation` |
| End of science means end of operations | `end-of-life-operations` |

## Visual direction

The course uses the [Batch 16 visual specification](batch-16/visual-design.md#2-course-1--space-mission-operations--ground-systems-space-mission-operations-ground-systems) and keeps the original 11-lesson lab sequence. The proposed combined displays become three focused orbit labs, three planning labs and five evidence labs. This lets learners compare contacts, rate and resource effects before handling the telemetry and anomaly evidence.

Fifteen static figures cover the mission and ground paths, phases, contacts, planning, packet layers, timing, science processing and fault protection. The state diagram labels planned, autonomous and authorised transitions. Lab legends label solid observations, dashed model estimates, sensitivity bands and decision limits in addition to colour. The non-map charts use responsive axes. Native controls and an expandable, keyboard-scrollable data ledger accompany each lab.

## Future candidates

- Free-space optical ground stations and optical relay operations (NASA SOA §11.10). Needs its own link and weather availability treatment.
- Crewed flight operations and flight director protocols for human spaceflight. A different safety regime.
- Deep-space operations with long light times and Delay-Tolerant Networking.
- Formal mission planning languages and constraint solvers beyond greedy and exhaustive selection.
- Collision avoidance screening and conjunction assessment. Shared with Orbital Mechanics and Space Environment.

## Excluded topics

- Command link attack and interference techniques.
- Methods for bypassing command authentication or ground security controls.

## Review record

| Date | Reviewer | Scope | Findings and disposition |
| --- | --- | --- | --- |
| 11 December 2026 | Claude Opus 5.5 (author) | Plan, source register, verification register and baseline reference cases | Committed before authoring. |
| 11 December 2026 | Gemini 4 Neon (independent technical review) | Pure models and planning witnesses | MO-1 corrected the mean-pivoted slope sensitivity and short/above-limit cases. MO-2 corrected charge, discharge efficiency, wrap and horizon bounds. MO-3 corrected truncated passes, zenith footprint and recorder net flow, phase wrap and orbit input. MO-4 corrected packet validation and count interpretation, persistence, link closure and model guards across the handoff and follow-up changes. |
| 11 December 2026 | Gemini 4 Neon (independent full-course review, `7c9cc08`) | All 45 lessons, 72 scored items, worked practice, models, figures, labs and plan | Completed technical, mathematical, instructional, visual and editorial review. Findings SMO-1 through SMO-9 are tracked below. Human subject-matter expert approval remains open. |
| 11 December 2026 | Codex (implementation and author verification) | Full-course review fixes on the registered course | Verified the corrected learner flow and model boundaries. Human subject-matter expert approval remains open. |

| Finding | Disposition |
| --- | --- |
| SMO-1 | The schedule draws all ten requests in their station lanes. Overlapping unserved requests have separate rows. Browser regression tests verify booked and unserved bars, turnaround bands and reset. |
| SMO-2 | The recorder explanation follows the net-flow model from `c1d8d095`. It names the 10-second step, explains the equal-rate case and leaves overwrite or acquisition-stop policy to the mission. |
| SMO-3 | All 34 practice lessons have a distinct, observable learning outcome. |
| SMO-4 | Figure labels fit within their boxes. The contact-window legend describes the plotted windows and the control shows the active mask. |
| SMO-5 | Reworked choices and redistributed keys across all 72 items. The key is the unique longest choice in 20 items and shares the maximum length in another seven. Key positions are 11, 11 and 12 for knowledge checks and 24 each across the full set. Revision 2 prevents old choice indexes or scores from being used with the new items. Existing completion and resume records still load. |
| SMO-6 | Retained the 1 Mbit/s adaptive closure floor from `a219b1bf` and disclosed the fixed energy-per-bit requirement. Tightened altitude, turnaround and trend guards, checked inherited link and policy guards, documented the sides of the energy balance and exercised the existing reorder caption with a new packet preset. |
| SMO-7 | Added orbital period, resource scheduling, alerting and least-squares links where each method first matters. The later trend lesson retains its least-squares refresher. |
| SMO-8 | Expanded the cited abbreviations in the relevant lessons, named time correlation in context, and clarified the distinction between the two Larkspur cases. |
| SMO-9 | Reconciled this record and the lab assumptions with the recorder, link and course follow-ups already implemented. |

## Workstream acceptance evidence

### Maintainability review

- Imported the manifest using Node and indexed it alongside the published courses. Checked the 5 groups, 11 units, 45 lessons, 46 scored assessments, 925 study minutes, coverage map, prerequisite routes, lesson sources, and lazy media registration.
- Reviewed the authored sequence for concrete openings, defined terms, worked examples, fresh practice questions and assessment feedback. Checked units and assumptions against the model witnesses and kept the independent model review separate from the author review.
- Ran the 14 focused Node tests, production build, typecheck and `git diff --check`. The build reported the existing large-chunk and dependency directive warnings. The full Node run with isolated PostgreSQL databases passed 871 tests and failed the planned-reservations comparison in `test/learning.test.js` (15 actual versus zero parsed reservations). The same assertion failed in an exported copy of the untouched handoff commit `ac253bf6`.
- For the full-course review fixes, checked ownership, the public route and IDs, refreshed preparation links, lazy media integration and score revision behavior. All 16 focused Node tests passed. The registered checkout passed typecheck, production build and `npm test` (882 passed, three PostgreSQL suites skipped without test database URLs). The build retained its existing bundler warnings.

### Desktop acceptance

- Used Chromium in Playwright 1.65.2 at 1,280 px in Field Paper and Blueprint Dark. A temporary production build supplied this course through an in-memory registration. Walked all 45 lesson routes, including recommended earlier readings, and verified diagrams, glossary dismissal and focus, the reference and source views, capstone scoring and persisted completion.
- Exercised Start, Next lesson, concept search, worked-answer reveal, and the first unit review with a saved score after reload. Confirmed the lab media chunks were lazy-loaded after navigation to a lab.
- For the review fixes, used Chromium in Playwright 1.65.2 at 1,280 × 800 on the registered route in both themes. Checked all ten schedule bars, policy changes from five to six bookings, keyboard turnaround changes and hatched intervals. The production build also rendered all 15 static figures within their label bounds and opened the time correlation glossary tooltip.

### Mobile acceptance

- Used Chromium at 320 px in both themes and tested all 45 lesson routes for document overflow. At 390 px with touch emulation, exercised the 11 labs, including the missed-contact toggle and touch reset. Inspected the narrow lifecycle figure and battery lab directly.
- For the review fixes, reran the registered course routes at 320 px in both themes. At 320 and 390 px with touch emulation, moved the schedule turnaround to both endpoints, opened the ten-request ledger and reset the lab. The page stayed within the viewport. The production build passed the same 15 figure label bounds at 320 px.

### Adversarial UI testing

- At 320 px and 1,280 px in both themes with enlarged root text and reduced motion, exercised every slider at Home and End, reset defaults, checked finite readouts and opened the data ledgers. The ledgers scrolled horizontally by keyboard within the page.
- Exercised malformed packet input, contradictory anomaly evidence, a depleted battery, and a reached trend threshold. Checked the corrected battery minimum and trend crossing bounds in the browser. Deliberately failed the lazy orbit-lab request and confirmed that Reload lesson recovered it.
- The registered course passed 14 focused Chromium tests. At 320 and 1,280 px in both themes, checked 200% root text, slider extrema, control focus, resets and finite lab readouts. At 15 minutes of turnaround the overlapping Highmoor requests are in separate unserved rows. Production checks also exercised the contact plot with no visible windows and the reordered packet counter. Human subject-matter expert approval remains open.
