# Fieldbook course roadmap

This is the development tracker for the published catalog and proposed courses. Published IDs are permanent. Proposed IDs are reserved here until registration.

[Phase 1 issue](https://github.com/smartalex32/Fieldbook/issues/1) · [Phase 2 issue](https://github.com/smartalex32/Fieldbook/issues/2) · [Implementation and checkpoint](course-expansion-checkpoint.md)

- **P0** covers the four published courses and the shared course standard.
- **P1** covers the five authorized workstreams after the Phase 1 checkpoint.
- **P2** identifies the subsequent batch. **P3** covers the rest of the backlog.
- Prerequisites describe suggested entry knowledge. Dependencies name courses whose content sets a scope boundary or supplies a reusable reference. All recommendations are nonblocking.
- Course reviews track technical and instructional findings independently. Record AI review and human subject-matter expert approval as distinct statuses.

## Engineering mathematics and science

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| applied-engineering-mathematics | [Applied Engineering Mathematics](applied-engineering-mathematics-course-plan.md) | P1 | Integrated on the course-standard branch | Secondary algebra | Units, functions, vectors, matrices, calculus and differential equations for engineering models | Phase 1 | Codex math worker | AI review complete, human SME pending |
| probability-statistics-data-analysis | [Probability, Statistics & Data Analysis](probability-statistics-data-analysis-course-plan.md) | P1 | Integrated on the course-standard branch | Secondary algebra | Random variables, inference, regression, design of experiments and uncertainty | Math for calculus refreshers, Phase 1 | Codex statistics worker | AI review complete, human SME pending |
| numerical-methods | Numerical Methods | P3 | Backlog | Calculus, matrices, programming | Error, conditioning, approximation, integration and solver convergence | Math, scientific-computing | Unassigned | Pending |
| optimization-operations-research | Optimization & Operations Research | P3 | Backlog | Linear algebra, calculus, probability | Constrained optimization, integer programming, queues and decisions | Math, probability | Unassigned | Pending |
| coordinate-systems-transformations | Coordinate Systems & Transformations | P3 | Backlog | Vectors and trigonometry | Frames, rotations, homogeneous transformations and geodesy | Math, GIS | Unassigned | Pending |
| physics-for-engineers | Physics for Engineers | P3 | Backlog | Algebra and introductory calculus | Mechanics, energy, thermal systems, waves and fields | Math | Unassigned | Pending |

## Sensors, aerospace and physical systems

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| radar | Radar Engineering | P0 | Published, Phase 1 migrated | Secondary algebra | Civil radar from echo timing through measurement, interpretation and validation | Math and DSP refreshers | Codex integration lead | AI review complete, human SME pending |
| electro-optical-infrared-engineering | Electro-Optical & Infrared Engineering | P2 | Subsequent batch | Waves, logarithms and basic probability | Radiometry, optics, detectors, image formation and calibration | Physics, DSP | Unassigned | Pending |
| digital-signal-processing | [Digital Signal Processing](digital-signal-processing-course-plan.md) | P1 | Integrated on the course-standard branch | Algebra, complex numbers and basic programming | Sampling, convolution, spectra, filtering and measurement | Math, Phase 1 | Codex DSP worker | AI review complete, human SME pending |
| rf-electromagnetic-engineering | RF & Electromagnetic Engineering | P2 | Subsequent batch | Waves and complex numbers | Fields, guided waves, matching, antennas and measurement | Math, physics, electrical fundamentals | Unassigned | Pending |
| sensor-fusion-state-estimation | Sensor Fusion & State Estimation | P2 | Subsequent batch | Matrices and probability | State models, filtering, uncertainty, association and validation | Math, probability, DSP | Unassigned | Pending |
| orbital-mechanics-space-systems | Orbital Mechanics & Space Systems | P3 | Backlog | Mechanics, vectors and calculus | Two-body motion, orbits, reference frames and civil mission trades | Physics, coordinate systems, systems engineering | Unassigned | Pending |
| guidance-navigation-control | Guidance, Navigation & Control | P3 | Backlog | Differential equations, signals and mechanics | Civil navigation, estimation and feedback for safe systems | Math, DSP, sensor fusion | Unassigned | Pending |
| gis-remote-sensing-geospatial-engineering | GIS, Remote Sensing & Geospatial Engineering | P3 | Backlog | Coordinates and data literacy | Spatial data, projections, earth observation and spatial analysis | Coordinate systems, EO/IR, Radar | Unassigned | Pending |
| electrical-engineering-fundamentals | Electrical Engineering Fundamentals | P3 | Backlog | Algebra and basic physics | Circuits, signals, electronics, power and measurement | Physics, math | Unassigned | Pending |
| robotics-autonomous-systems | Robotics & Autonomous Systems | P3 | Backlog | Programming, mechanics and matrices | Kinematics, sensing, feedback and safe civil autonomy | Coordinate systems, estimation, embedded systems | Unassigned | Pending |

## Modeling, simulation and data science

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ai-ml | AI and Machine Learning | P0 | Published, Phase 1 migrated | Programming and introductory calculus, matrices and probability | Model development, evaluation, deep learning, generative models and deployment | Math, probability | Codex integration lead | AI review complete, human SME pending |
| modeling-simulation | [Modeling & Simulation](modeling-simulation-course-plan.md) | P1 | Integrated on the course-standard branch | Algebra and basic programming | Conceptual models, time advancement, continuous and event models, experiments and credibility | Math, probability, Phase 1 | Codex simulation worker | AI review complete, human SME pending |
| distributed-simulation | Distributed Simulation | P3 | Backlog | Simulation and networking | Event ordering, time management, federation and interoperability | Modeling & Simulation, distributed systems | Unassigned | Pending |
| digital-engineering-mbse | Digital Engineering & Model-Based Systems Engineering | P3 | Backlog | Systems lifecycle and requirements | Model relationships, views, traceability and digital threads | Systems engineering, requirements engineering | Unassigned | Pending |
| verification-validation-accreditation | Verification, Validation & Accreditation | P2 | Subsequent batch | Simulation and basic inference | Evidence planning, uncertainty, intended use and accreditation decisions | Modeling & Simulation, probability, systems engineering | Unassigned | Pending |
| scientific-computing | Scientific Computing | P3 | Backlog | Programming and numerical methods | Reproducible performance, scientific data and computation workflows | Numerical methods, concurrency | Unassigned | Pending |
| data-engineering | Data Engineering | P3 | Backlog | Programming and SQL | Data contracts, pipelines, quality and batch/stream processing | Database engineering, distributed systems | Unassigned | Pending |
| data-visualization-analysis | Data Visualization & Analysis | P3 | Backlog | Statistics and data literacy | Visual encoding, exploration, uncertainty and analytical communication | Probability, technical writing | Unassigned | Pending |
| generative-ai-agentic-systems | Generative AI & Agentic Systems | P3 | Backlog | ML basics and programming | Applications, orchestration, evaluation, reliability and oversight | AI/ML, software architecture | Unassigned | Pending |

## Software engineering and architecture

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| software-architecture-system-design | Software Architecture & System Design | P2 | Subsequent batch | Software development experience | Quality attributes, decomposition, interfaces and trade studies | Systems engineering, software design patterns | Unassigned | Pending |
| software-design-patterns | Software Design Patterns | P3 | Backlog | Programming and composition | Recurring design problems, patterns and trade-offs | Architecture | Unassigned | Pending |
| distributed-systems | Distributed Systems | P3 | Backlog | Networking, programming and concurrency | Replication, consistency, failure models and coordination | Networking, concurrency, database engineering | Unassigned | Pending |
| concurrency-parallel-programming | Concurrency & Parallel Programming | P3 | Backlog | Programming and operating systems | Coordination, synchronization, scheduling and parallel speedup | Linux and OS, software performance | Unassigned | Pending |
| software-testing-quality-engineering | Software Testing & Quality Engineering | P3 | Backlog | Software development experience | Test design, evidence, automation and quality feedback | Requirements engineering, DevSecOps | Unassigned | Pending |
| database-engineering | Database Engineering | P3 | Backlog | Programming and introductory SQL | Data models, queries, indexes, transactions and durability | Distributed systems for distributed storage | Unassigned | Pending |
| software-performance-engineering | Software Performance Engineering | P3 | Backlog | Programming and basic statistics | Measurement, profiling, capacity and bottleneck analysis | Statistics, concurrency | Unassigned | Pending |
| human-computer-interaction | Human-Computer Interaction | P3 | Backlog | Basic product or software development | User research, interaction, accessibility and evaluation | Probability and data analysis | Unassigned | Pending |
| computer-graphics-visualization | Computer Graphics & Visualization | P3 | Backlog | Vectors and programming | Rendering, transformations, lighting and spatial visualization | Coordinate systems, math | Unassigned | Pending |
| embedded-real-time-systems | Embedded & Real-Time Systems | P3 | Backlog | Programming, OS and electronics | Timing, hardware interfaces, concurrency and verification | Electrical fundamentals, Linux and OS | Unassigned | Pending |
| software-modernization | Software Modernization | P3 | Backlog | Software design and delivery | Dependency mapping, incremental migration and change verification | Architecture, testing, DevSecOps | Unassigned | Pending |
| game-engineering | Game Engineering | P3 | Backlog | Programming and vectors | Game loops, simulation, rendering and performance | Graphics, modeling and simulation | Unassigned | Pending |

## Infrastructure and cybersecurity

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| security-plus | Security+ | P0 | Published, Phase 1 migrated | Basic IT and networking, with primer | Objective-traced defensive security and practice exam | Networking, Linux and OS | Codex integration lead | AI review complete, human SME pending |
| containerization | Containerization | P0 | Published, Phase 1 migrated | Shell basics and basic HTTP | Image lifecycle, local applications, orchestration and production trade-offs | Linux and OS, networking, Security+ for defensive controls | Codex integration lead | AI review complete, human SME pending |
| linux-operating-systems | Linux & Operating Systems | P3 | Backlog | Basic programming | Processes, memory, storage, permissions and shell practice | Containerization as an application | Unassigned | Pending |
| computer-networking | Computer Networking | P3 | Backlog | General computing literacy | Layers, addressing, routing and protocol diagnosis | Linux and OS for hands-on work | Unassigned | Pending |
| kubernetes-orchestration | Kubernetes & Orchestration | P3 | Backlog | Containers and networking | Cluster configuration, operations, workload reliability and diagnostics | Containerization, networking | Unassigned | Pending |
| devsecops-ci-cd | DevSecOps & CI/CD | P3 | Backlog | Source control and basic delivery | Repeatable builds, testing, provenance and delivery controls | Containerization, testing, Security+ | Unassigned | Pending |
| applied-cryptography | Applied Cryptography | P3 | Backlog | Algebra and programming | Cryptographic concepts, key management and safe library usage | Security+, probability | Unassigned | Pending |
| secure-software-engineering | Secure Software Engineering | P3 | Backlog | Software development | Defensive design, threat modeling, review and secure lifecycle | Security+, testing | Unassigned | Pending |
| infrastructure-cloud-architecture | Infrastructure & Cloud Architecture | P3 | Backlog | Networking, OS and software design | Resource models, deployment patterns and operational trade-offs | Architecture, networking, Containerization | Unassigned | Pending |
| observability-reliability-engineering | Observability & Reliability Engineering | P3 | Backlog | Service operations and basic statistics | Telemetry, service levels, incident response and capacity | Containerization, statistics, testing | Unassigned | Pending |

## Engineering management and professional development

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| systems-engineering | [Systems Engineering](systems-engineering-course-plan.md) | P1 | Integrated on the course-standard branch | General engineering or software experience | Stakeholder needs, architecture, interfaces, trade studies, lifecycle and evidence | Phase 1, Modeling & Simulation as optional application | Codex systems worker | AI review complete, human SME pending |
| requirements-engineering | Requirements Engineering | P3 | Backlog | Systems lifecycle | Elicitation, modeling, quality, traceability and change | Systems engineering | Unassigned | Pending |
| technical-project-management | Technical Project Management | P3 | Backlog | Team project experience | Scope, schedules, cost, execution and communication | Risk management, leadership | Unassigned | Pending |
| engineering-economics | Engineering Economics | P3 | Backlog | Algebra and basic probability | Discounting, lifecycle cost, sensitivity and investment comparisons | Probability, risk management | Unassigned | Pending |
| engineering-process-cmmi | Engineering Process & CMMI | P3 | Backlog | Engineering project experience | Process definition, maturity, measurement and improvement | Systems engineering, project management | Unassigned | Pending |
| risk-management-decision-analysis | Risk Management & Decision Analysis | P3 | Backlog | Basic statistics | Risk framing, uncertainty, decision criteria and sensitivity | Probability, systems engineering | Unassigned | Pending |
| root-cause-analysis | Root Cause Analysis | P3 | Backlog | Basic engineering practice | Evidence, causal reasoning, corrective action and follow-up | Risk management, testing | Unassigned | Pending |
| technical-leadership | Technical Leadership | P3 | Backlog | Engineering team experience | Decision ownership, mentoring, coordination and influence | Technical communication, ethics | Unassigned | Pending |
| people-management-for-engineers | People Management for Engineers | P3 | Backlog | Team experience | Coaching, feedback, hiring and team effectiveness | Technical leadership, ethics | Unassigned | Pending |
| technical-writing-communication | Technical Writing & Communication | P3 | Backlog | General writing and technical literacy | Explanations, design docs, decisions, reports and presentations | Systems engineering examples | Unassigned | Pending |
| engineering-ethics | Engineering Ethics | P3 | Backlog | General technical literacy | Professional duties, safety, accountability and case reasoning | Systems engineering examples | Unassigned | Pending |

## Energy and environmental engineering

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| power-systems-engineering | Power Systems Engineering | P3 | Backlog | Circuits and complex numbers | AC systems, network models, reliability and protection concepts | Electrical fundamentals, math | Unassigned | Pending |
| renewable-energy-engineering | Renewable Energy Engineering | P3 | Backlog | Energy, circuits and basic economics | Resource behavior, conversion, storage and integration | Power systems, engineering economics | Unassigned | Pending |
| environmental-modeling | Environmental Modeling | P3 | Backlog | Calculus, statistics and programming | Mass balances, transport, environmental data and uncertainty | Modeling & Simulation, GIS, probability | Unassigned | Pending |

## Phase 2 prerequisite contracts

See the [starting references](phase-2-source-map.md) for source coverage by workstream.

| Workstream | Entry contract | Transferable competencies it owns | Borrowed application |
| --- | --- | --- | --- |
| Math | Secondary algebra and graphs | Units and scaling, vectors and matrices, complex representation, derivatives, integrals and elementary ODEs | Sampling, inference and simulation serve as short motivation |
| Probability | Algebra, data tables and graphs | Probability models, sampling, uncertainty, inference and regression | Math provides calculus for optional derivations |
| DSP | Algebra, basic coding and a complex-number refresher | Discrete signals, sampling, convolution, transforms, spectral interpretation and filters | Math owns general complex numbers; probability owns noise models and inference; Radar owns radar interpretation |
| Modeling & Simulation | Algebra and basic coding | Model purpose and assumptions, continuous and event time, experimental design and simulation credibility | Math owns ODE formulation; probability owns inference and intervals; VV&A owns accreditation |
| Systems Engineering | Technical work experience | Lifecycle, stakeholder needs, interfaces, trades, traceability and evidence planning | Modeling provides optional evidence examples; requirements engineering and MBSE own their deeper methods |

Each workstream teaches the minimum just-in-time refresher it needs while same-batch links are being prepared. Use one integration lead for the registry, shared components, roadmap status, and learning paths. Workers own their course directory, plan and course tests in separate worktrees.
