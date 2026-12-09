# Fieldbook course roadmap

This is the development tracker for the published catalog and proposed courses. Published IDs are permanent. Proposed IDs are reserved here until registration.

[Phase 1 issue](https://github.com/smartalex32/Fieldbook/issues/1) · [First five courses](https://github.com/smartalex32/Fieldbook/issues/2) · [Batch 2 issue](https://github.com/smartalex32/Fieldbook/issues/5) · [Batch 3 issue](https://github.com/smartalex32/Fieldbook/issues/7) · [Batch 4 issue](https://github.com/smartalex32/Fieldbook/issues/9) · [Implementation and checkpoint](course-expansion-checkpoint.md)

- **P0** covers the four published courses and the shared course standard.
- **P1** covers the five authorized workstreams after the Phase 1 checkpoint.
- **P2** covers the five Batch 2 workstreams. **P3** covers Batch 3 and the remaining backlog. **P4** covers Batch 4. **P5** covers Batch 5. **P6** covers Batch 6. **P7** covers Batch 7. **P8** covers Batch 8. **P9** covers Batch 9. **P10** covers the five Batch 10 workstreams. See the [Batch 9 report](batch-09/README.md) for the previous integration evidence.
- Prerequisites describe suggested entry knowledge. Dependencies name courses whose content sets a scope boundary or supplies a reusable reference. All recommendations are nonblocking. Use the [course planning standard](course-agent-brief.md#3-design-the-sequence) to map when learners need each skill and how each unit moves from orientation to practice.
- Course reviews track technical and instructional findings independently. Record AI review and human subject-matter expert approval as distinct statuses.
- **P11–P14** reserve the remaining authorised courses across Advanced Engineering, Infrastructure & Engineering Analysis, Engineering Execution, and Engineering Leadership. See the [expansion preflight](batches-11-14/preflight.md) for scope and the reconciled baseline.

## Engineering mathematics and science

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| applied-engineering-mathematics | [Applied Engineering Mathematics](applied-engineering-mathematics-course-plan.md) | P1 | Integrated in the catalog (previous batch) | Secondary algebra | Units, functions, vectors, matrices, calculus and differential equations for engineering models | Phase 1 | Codex math worker | AI review complete, human SME pending |
| probability-statistics-data-analysis | [Probability, Statistics & Data Analysis](probability-statistics-data-analysis-course-plan.md) | P1 | Integrated in the catalog (previous batch) | Secondary algebra | Random variables, inference, regression, design of experiments and uncertainty | Math for calculus refreshers, Phase 1 | Codex statistics worker | AI review complete, human SME pending |
| numerical-methods | [Numerical Methods](numerical-methods-course-plan.md) | P3 | Registered on the Batch 3 integration branch | Calculus, matrices, programming | Error, conditioning, approximation, integration and solver convergence | Applied Engineering Mathematics, Statistics, DSP, M&S, VV&A | Codex course worker | AI reviews complete, human SME pending |
| optimization-operations-research | [Optimization & Operations Research](optimization-operations-research-course-plan.md) | P7 | Registered on the Batch 7 branch | Linear algebra, calculus and probability | Formulation, solver selection, optimality and decisions under uncertainty | Mathematics, Statistics, Numerical Methods, AI/ML, M&S | Codex course worker | AI technical and instructional reviews complete. Human SME pending. |
| coordinate-systems-transformations | [Coordinate Systems & Transformations](coordinate-systems-transformations-course-plan.md) | P3 | Registered on the Batch 3 integration branch | Vectors and trigonometry | Frames, rotations, homogeneous transformations and geodesy | Applied Engineering Mathematics, Radar, EO/IR, Sensor Fusion, M&S | Codex course worker | AI reviews complete, human SME pending |
| physics-for-engineers | [Physics for Engineers](physics-for-engineers-course-plan.md) | P9 | Registered on the Batch 9 integration branch | School algebra, then vectors and rates of change | Mechanics, fluids, thermodynamics, waves and model validation | Applied Engineering Mathematics, Numerical Methods, Electrical Engineering, M&S | Codex course worker | Independent AI review addressed. Human SME pending. |
| computational-geometry | [Computational Geometry](computational-geometry-course-plan.md) | P10 | Registered on the Batch 10 integration branch | Programming and vectors | Reliable geometric predicates, spatial queries, construction, meshes and engineering applications | Mathematics, Coordinate Systems, Numerical Methods, Graphics, GIS, Robotics, Algorithms | Codex course worker | Independent AI review addressed. Human SME pending. |

## Sensors, aerospace and physical systems

The [lesson concept maps](sensors-aerospace-lesson-flow.md) track the revised order for ten courses in the original sensors and aerospace sequence. Each unit opens with plain-language orientation, with extra bridges at selected maths and physics transitions. The maps include the preparation needed for the technical units and the transition to practice. The mechanics sequence in Physics for Engineers supports Orbital Mechanics, Guidance, Navigation & Control, and Robotics through linked course preparation.

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| radar | Radar Engineering | P0 | Published, Phase 1 migrated | School arithmetic and graphs to start | Civil radar from echo timing through measurement, interpretation and validation | Math, DSP, RF, Probability and Sensor Fusion for later techniques | Codex integration lead | AI review complete, human SME pending |
| electro-optical-infrared-engineering | [Electro-Optical & Infrared Engineering](electro-optical-infrared-engineering-course-plan.md) | P2 | Registered on the integration branch | School algebra, scientific notation and graphs to start | Radiometry, optics, detectors, image formation and calibration | Math for optical calculations, RF and DSP refreshers | Codex EO/IR worker | AI review complete, human SME pending |
| digital-signal-processing | [Digital Signal Processing](digital-signal-processing-course-plan.md) | P1 | Integrated in the catalog (previous batch) | School graphs and algebra to start | Sampling, convolution, spectra, filtering and measurement | Math for complex numbers and phase before transforms | Codex DSP worker | AI review complete, human SME pending |
| rf-electromagnetic-engineering | [RF & Electromagnetic Engineering](rf-electromagnetic-engineering-course-plan.md) | P2 | Registered on the integration branch | School algebra and graphs to start | Fields, guided waves, matching, antennas and measurement | Electrical Engineering before guided signals and Math before field calculations | Codex RF worker | AI review complete, human SME pending |
| communications-engineering | [Communications Engineering](communications-engineering-course-plan.md) | P10 | Registered on the Batch 10 integration branch | Algebra, logarithms and basic probability | Information theory, modulation, channel coding, receivers and civilian physical-layer trade-offs | DSP, RF Engineering, Electrical Engineering, Networking, Applied Cryptography | Codex course worker | Independent AI review addressed. Human SME pending. |
| antenna-microwave-engineering | [Antenna & Microwave Engineering](antenna-microwave-engineering-course-plan.md) | P11 | Registered on the Batch 11 integration branch | Complex phasors, decibels and guided waves | Radiators and apertures, microwave networks, matching, simulation and measurement | RF Engineering, Communications Engineering | Claude, then Codex fallback | Independent AI review addressed. Human SME pending. |
| mechanical-engineering-materials-science | [Mechanical Engineering & Materials Science](mechanical-engineering-materials-science-course-plan.md) | P11 | Registered on the Batch 11 integration branch | Algebra, vectors and basic mechanics | Load paths, structural response, materials selection, manufacture and validation | Physics, Mathematics, Numerical Methods, VV&A | Claude, then Codex fallback | Independent AI review addressed. Human SME pending. |
| sensor-fusion-state-estimation | [Sensor Fusion & State Estimation](sensor-fusion-state-estimation-course-plan.md) | P2 | Registered on the integration branch | Basic measurement story, then matrices, probability and frames | State models, filtering, uncertainty, association and validation | Math, Probability and Coordinate Systems | Codex fusion worker | AI review complete, human SME pending |
| orbital-mechanics-space-systems | [Orbital Mechanics & Space Systems](orbital-mechanics-space-systems-course-plan.md) | P4 | Registered on the Batch 4 integration branch | School algebra for orientation, vectors and mechanics for calculation | Two-body motion, orbits, reference frames and civil mission trades | Physics for Engineers, Math and Coordinate Systems | Codex course worker | AI reviews complete, human SME pending |
| guidance-navigation-control | [Guidance, Navigation & Control](guidance-navigation-control-course-plan.md) | P4 | Registered on the Batch 4 integration branch | Plain-language orientation, then equations, frames and mechanics | Civil navigation, estimation and feedback for safe systems | Physics for Engineers, Math, Coordinate Systems and Sensor Fusion | Codex course worker | AI technical and instructional reviews complete, human SME pending |
| gis | [GIS, Remote Sensing & Geospatial Engineering](geospatial-engineering-course-plan.md) | P6 | Registered on the Batch 6 branch | Familiar maps, graphs and school algebra to start | CRS, projections, terrain, spatial analysis, remote sensing and geospatial services | Coordinate Systems for projections and Probability for classification and quality | Codex gis worker | AI technical and instructional reviews complete, human SME pending |
| electrical-engineering-fundamentals | [Electrical Engineering Fundamentals](electrical-engineering-fundamentals-course-plan.md) | P7 | Registered on the Batch 7 branch | School algebra and units to start | Circuits, signals, electronics, power and measurement | Math for transients and AC circuits | Codex course worker | AI technical and instructional reviews complete. Human SME pending. |
| robotics-autonomous-systems | [Robotics & Autonomous Systems](robotics-autonomous-systems-course-plan.md) | P7 | Registered on the Batch 7 branch | School algebra for orientation, then matrices and basic pseudocode | Kinematics, sensing, planning and safe civil autonomy | Math, Coordinate Systems, GNC and Sensor Fusion, plus Physics for Engineers | Codex course worker | AI technical and instructional reviews complete. Human SME pending. |
| computer-vision-image-processing | [Computer Vision & Image Processing](computer-vision-image-processing-course-plan.md) | P9 | Registered on the Batch 9 integration branch | Programming, vectors and arrays | Image processing, camera geometry, learned vision and measurement validation | AI/ML, DSP, EO/IR, Coordinate Systems, Robotics, Computer Graphics | Codex course worker | Independent AI review addressed. Human SME pending. |
| digital-image-signal-compression | [Digital Image & Signal Compression](digital-image-signal-compression-course-plan.md) | P11 | Registered on the Batch 11 integration branch | Algebra, graphs and basic probability | Lossless coding, transforms, artefacts, rate versus quality and accuracy for measurement | DSP, Communications Engineering, Computer Vision, HPC | Codex course worker | Independent AI review addressed. Human SME pending. |

## Modeling, simulation and data science

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ai-ml | AI and Machine Learning | P0 | Published, Phase 1 migrated | Programming and introductory calculus, matrices and probability | Model development, evaluation, deep learning, generative models and deployment | Math, probability | Codex integration lead | AI review complete, human SME pending |
| modeling-simulation | [Modeling & Simulation](modeling-simulation-course-plan.md) | P1 | Integrated in the catalog (previous batch) | Algebra and basic programming | Conceptual models, time advancement, continuous and event models, experiments and credibility | Math, probability, Phase 1 | Codex simulation worker | AI review complete, human SME pending |
| distributed-simulation | [Distributed Simulation](distributed-simulation-course-plan.md) | P4 | Registered on the Batch 4 integration branch | Simulation and networking | Event ordering, time management, federation and interoperability | M&S, Networking, Distributed Systems, Coordinate Systems, VV&A | Codex course worker | AI reviews complete, human SME pending |
| digital-engineering-mbse | [Digital Engineering & Model-Based Systems Engineering](digital-engineering-mbse-course-plan.md) | P3 | Registered on the Batch 3 integration branch | Systems lifecycle and requirements | Model relationships, views, traceability and digital threads | Systems Engineering, M&S, Software Architecture, VV&A | Codex course worker | AI reviews complete, human SME pending |
| verification-validation-accreditation | [Verification, Validation & Accreditation](verification-validation-accreditation-course-plan.md) | P2 | Registered on the integration branch | Simulation and basic inference | Evidence planning, uncertainty, intended use and accreditation decisions | Modeling & Simulation, probability, systems engineering | Codex VV&A worker | AI review complete, human SME pending |
| hpc | [Scientific & High-Performance Computing](scientific-high-performance-computing-course-plan.md) | P6 | Registered on the Batch 6 branch | Programming and numerical methods | Reproducible numerical kernels, parallel execution, scaling and scientific I/O | Numerical Methods, Mathematics, M&S, Distributed Simulation, Concurrency | Codex hpc worker | AI technical and instructional reviews complete, human SME pending |
| data-engineering | [Data Engineering](data-engineering-course-plan.md) | P7 | Registered on the Batch 7 branch | Programming and SQL | Data contracts, analytics pipelines, quality and batch/stream processing | Database Engineering, Distributed Systems, Networking, DevSecOps, AI/ML, HPC | Codex course worker | AI technical and instructional reviews complete. Human SME pending. |
| data-visualization-analysis | [Data Visualization & Analysis](data-visualization-analysis-course-plan.md) | P9 | Registered on the Batch 9 integration branch | Statistics and data literacy | Visual encoding, scientific exploration, uncertainty and analytical communication | Statistics, Data Engineering, UX/HCI, Computer Graphics, Scientific Computing | Codex course worker | Independent AI review addressed. Human SME pending. |
| generative-ai-agentic-systems | [Generative AI & Agentic Systems](generative-ai-agentic-systems-course-plan.md) | P8 | Registered on Batch 8 integration branch | ML basics and programming | Inference, retrieval, agent architectures, AI evaluation and deployment | AI/ML, Statistics, Data Engineering, Database Engineering, Software Architecture, HPC, Security+ | Codex course worker | Independent AI review addressed. Human SME pending. |

## Software engineering and architecture

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| software-architecture-system-design | [Software Architecture & System Design](software-architecture-system-design-course-plan.md) | P2 | Registered on the integration branch | Software development experience | Quality attributes, decomposition, interfaces and trade studies | Systems Engineering | Codex architecture worker | AI review complete, human SME pending |
| software-design-patterns | [Software Design Patterns](software-design-patterns-course-plan.md) | P5 | Registered on the Batch 5 branch | Programming and composition | Recurring design problems, patterns and trade-offs | Architecture | Codex course worker | AI reviews complete, human SME pending |
| distributed-systems | [Distributed Systems](distributed-systems-course-plan.md) | P4 | Registered on the Batch 4 integration branch | Networking, programming and concurrency | Replication, consistency, failure models and coordination | Networking, Software Architecture, Containerization, DevSecOps | Codex course worker | AI reviews complete, human SME pending |
| concurrency-parallel-programming | [Concurrency & Parallel Programming](concurrency-parallel-programming-course-plan.md) | P5 | Registered on the Batch 5 branch | Programming and operating systems | Coordination, synchronization, scheduling and parallel speedup | Linux and OS, software performance | Codex course worker | AI reviews complete, human SME pending |
| software-testing-quality-engineering | [Software Testing & Quality Engineering](software-testing-quality-engineering-course-plan.md) | P4 | Registered on the Batch 4 integration branch | Software development experience | Test design, evidence, automation and quality feedback | Software Architecture, DevSecOps, Systems Engineering, VV&A | Codex course worker | AI reviews complete, human SME pending |
| database-engineering | [Database Engineering](database-engineering-course-plan.md) | P5 | Registered on the Batch 5 branch | Programming and introductory SQL | Data models, queries, indexes, transactions and durability | Distributed systems for distributed storage | Codex course worker | AI reviews complete, human SME pending |
| software-performance-engineering | [Software Performance Engineering](software-performance-engineering-course-plan.md) | P7 | Registered on the Batch 7 branch | Programming and basic statistics | Measurement, profiling, capacity and bottleneck analysis | Linux, Concurrency, Distributed Systems, Database Engineering, HPC, Software Testing | Codex course worker | AI technical and instructional reviews complete. Human SME pending. |
| computer-architecture | [Computer Architecture](computer-architecture-course-plan.md) | P11 | Registered on the Batch 11 integration branch | Basic programming and binary arithmetic | Instruction execution, memory and parallel hardware trade-offs | Linux, Embedded Systems, HPC, Concurrency, Software Performance | Claude, then Codex fallback | Independent AI review addressed. Human SME pending. |
| programming-languages-compiler-engineering | [Programming Languages & Compiler Engineering](programming-languages-compiler-engineering-course-plan.md) | P11 | Registered on the Batch 11 integration branch | Programming, data structures and simple functions | Language semantics, compilation passes, runtime and a small educational language | Algorithms, Software Architecture, Computer Architecture | Claude, then Codex fallback | Independent AI review addressed. Human SME pending. |
| human-computer-interaction | [UX Design & Human-Computer Interaction](human-computer-interaction-course-plan.md) | P5 | Registered on the Batch 5 branch | Basic product or software development | User research, interaction, accessibility and evaluation | Probability and data analysis | Codex course worker | AI reviews complete, human SME pending |
| gfx | [Computer Graphics & Visualization](computer-graphics-visualization-course-plan.md) | P6 | Registered on the Batch 6 branch | Vectors and programming | Rendering, cameras, shading, materials, GPU graphics and scientific visualization | Mathematics, Coordinate Systems, Numerical Methods, UX/HCI | Codex gfx worker | AI technical and instructional reviews complete, human SME pending |
| emb | [Embedded & Real-Time Systems](embedded-real-time-systems-course-plan.md) | P6 | Registered on the Batch 6 branch | Basic C and electrical quantities | Microcontrollers, peripherals, firmware, deadline analysis and verification | GNC, Concurrency, Networking, Systems Engineering | Codex emb worker | AI technical and instructional reviews complete, human SME pending |
| software-modernization | [Software Modernization](software-modernization-course-plan.md) | P12 | Registered on the Batch 12 integration branch | Software design and delivery | Architecture recovery, characterization, incremental migration, compatibility and retirement | Software Architecture, Software Testing, Database Engineering, DevSecOps | Codex/Sol fallback | Independent AI review addressed. Human SME pending. |
| algorithms-data-structures | [Algorithms & Data Structures](algorithms-data-structures-course-plan.md) | P10 | Registered on the Batch 10 integration branch | Programming, arrays and algebra | Correctness, complexity, core structures, algorithm design, graphs and large-data trade-offs | Mathematics, Statistics, Software Performance Engineering | Codex course worker | Independent AI review addressed. Human SME pending. |
| game-simulation-engine-architecture | [Game & Simulation Engine Architecture](game-simulation-engine-architecture-course-plan.md) | P10 | Registered on the Batch 10 integration branch | Programming and vectors | Real-time engine subsystems, deterministic simulation, interaction, networking and performance | Software Architecture, M&S, Distributed Simulation, Graphics, Geometry, Algorithms, Concurrency, Physics, Software Performance Engineering | Codex course worker | Independent AI review addressed. Human SME pending. |

## Infrastructure and cybersecurity

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| security-plus | Security+ | P0 | Published, Phase 1 migrated | Basic IT and networking, with primer | Objective-traced defensive security and practice exam | Networking, Linux and OS | Codex integration lead | AI review complete, human SME pending |
| containerization | Containerization | P0 | Published, Phase 1 migrated | Shell basics and basic HTTP | Image lifecycle, local applications, orchestration and production trade-offs | Linux and OS, networking, Security+ for defensive controls | Codex integration lead | AI review complete, human SME pending |
| os | [Linux & Operating Systems](linux-operating-systems-course-plan.md) | P6 | Registered on the Batch 6 branch | Basic programming and shell literacy | Process execution, scheduling, memory, storage, isolation and diagnostics | Containerization, Security+, Networking, Concurrency, DevSecOps | Codex os worker | AI technical and instructional reviews complete, human SME pending |
| computer-networking | [Computer Networking](computer-networking-course-plan.md) | P3 | Registered on the Batch 3 integration branch | General computing literacy | Layers, addressing, routing and protocol diagnosis | Security+, Containerization, Software Architecture | Codex course worker | AI reviews complete, human SME pending |
| kubernetes-orchestration | [Kubernetes & Orchestration](kubernetes-orchestration-course-plan.md) | P12 | Registered on the Batch 12 integration branch | Containers and networking | Cluster reconciliation, workloads, configuration, traffic, storage and recovery | Containerization, Networking, Infrastructure Architecture | Codex/Sol fallback | Independent AI review addressed. Human SME pending. |
| devsecops-ci-cd | [DevSecOps & CI/CD](devsecops-ci-cd-course-plan.md) | P3 | Registered on the Batch 3 integration branch | Source control and basic delivery | Repeatable builds, testing, provenance and delivery controls | Security+, Containerization, Networking, Software Architecture | Codex course worker | AI reviews complete, human SME pending |
| applied-cryptography | [Applied Cryptography](applied-cryptography-course-plan.md) | P8 | Registered on Batch 8 integration branch | Algebra and programming | Primitives, protocols, key lifecycle and maintained-library implementation | Security+, Networking, Applied Mathematics, Distributed Systems, DevSecOps | Codex course worker | Independent AI review addressed. Human SME pending. |
| secure-software-engineering | [Secure Software Engineering](secure-software-engineering-course-plan.md) | P9 | Registered on the Batch 9 integration branch | Software development and security fundamentals | Defensive design, application controls, identity, secure delivery and verification | Security+, Applied Cryptography, Networking, Software Architecture, DevSecOps | Codex course worker | Independent AI review addressed. Human SME pending. |
| infrastructure-cloud-architecture | [Infrastructure & Cloud Architecture](infrastructure-cloud-architecture-course-plan.md) | P9 | Registered on the Batch 9 integration branch | Networking, OS and software design | Resource and storage models, deployment, availability, capacity and economics | Linux, Containerization, Networking, Distributed Systems, HPC, DevSecOps, Observability | Codex course worker | Independent AI review addressed. Human SME pending. |
| observability-reliability-engineering | [Observability & Reliability Engineering](observability-reliability-engineering-course-plan.md) | P8 | Registered on Batch 8 integration branch | Service operations and basic statistics | Instrumentation, telemetry, diagnosis, SLOs and practical reliability | Linux, Software Performance, Distributed Systems, Networking, Data Engineering, Containerization | Codex course worker | Independent AI review addressed. Human SME pending. |

## Engineering management and professional development

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| systems-engineering | [Systems Engineering](systems-engineering-course-plan.md) | P1 | Integrated in the catalog (previous batch) | General engineering or software experience | Stakeholder needs, architecture, interfaces, trade studies, lifecycle and evidence | Phase 1, Modeling & Simulation as optional application | Codex systems worker | AI review complete, human SME pending |
| requirements-engineering | [Requirements Engineering](requirements-engineering-course-plan.md) | P5 | Registered on the Batch 5 branch | Systems lifecycle | Elicitation, modeling, quality, traceability and change | Systems engineering | Codex course worker | AI reviews complete, human SME pending |
| technical-project-management | [Technical Project Management](technical-project-management-course-plan.md) | P13 | Registered on the Batch 13 integration branch | Team project experience | Scope, estimates, scheduling, capacity, earned value, releases and recovery | Requirements Engineering, Risk Management & Decision Analysis | Codex/Sol fallback | Independent AI review addressed. Human SME pending. |
| engineering-economics | [Engineering Economics](engineering-economics-course-plan.md) | P12 | Registered on the Batch 12 integration branch | Algebra, graph reading and percentages | Discounting, lifecycle cost, replacement, depreciation, investment comparison and switching analysis | Applied Mathematics, Statistics, Systems Engineering, Infrastructure Architecture | Codex/Sol | Independent AI review addressed. Human SME pending. |
| engineering-process-cmmi | [Engineering Process & CMMI](engineering-process-cmmi-course-plan.md) | P13 | Registered on the Batch 13 integration branch | Engineering handoff experience and basic proportions | Process architecture, tailoring, CMMI terminology, configuration, quality assurance, measurement and improvement | Systems Engineering, Software Testing, DevSecOps | Codex/Sol fallback | Independent AI review addressed. Human SME pending. |
| risk-management-decision-analysis | [Risk Management & Decision Analysis](risk-management-decision-analysis-course-plan.md) | P12 | Registered on the Batch 12 integration branch | Basic statistics and ratios | Risk framing, decision trees, uncertainty sampling, fault logic, FMEA and mitigation | Probability, Systems Engineering, Engineering Economics | Codex/Sol fallback | Independent AI review addressed. Human SME pending. |
| root-cause-analysis | [Root Cause Analysis](root-cause-analysis-course-plan.md) | P12 | Registered on the Batch 12 integration branch | Basic logs, ratios and logic | Evidence, causal models, controlled replay and corrective action verification | Observability, Software Testing, VV&A, Statistics, Risk Management | Codex/Sol | Independent AI review addressed. Human SME pending. |
| technical-leadership | [Technical Leadership](technical-leadership-course-plan.md) | P14 | Registered on the Batch 14 integration branch | Engineering team experience | Technical ownership, reviews, architecture, delegation, mentoring, standards, debt, conflict and influence | Systems Engineering, Technical Writing, Architecture, Project Management, Engineering Process | Codex/Sol fallback | Independent AI and human SME reviews pending. |
| people-management-for-engineers | [People Management for Engineers](people-management-for-engineers-course-plan.md) | P14 | Registered on the Batch 14 integration branch | Team project experience | Role transition, coaching, feedback, development, hiring, onboarding, workload and difficult conversations | Technical Writing & Communication, Engineering Process & CMMI | Codex/Sol fallback | Independent AI and human SME reviews pending. |
| technical-writing-communication | [Technical Writing & Communication](technical-writing-communication-course-plan.md) | P13 | Registered on the Batch 13 integration branch | General writing and technical literacy | Explanations, design documents, decisions, reports, proposals, presentations and uncertainty | Requirements Engineering, Probability & Statistics | Codex/Sol fallback | Independent AI review addressed. Human SME pending. |
| engineering-ethics | [Engineering Ethics](engineering-ethics-course-plan.md) | P14 | Registered on the Batch 14 integration branch | General technical literacy | Professional duties, safety, evidence, disclosure, research, privacy, environmental and AI impacts, and accountability | Risk Management, Software Testing, Root Cause Analysis | Codex/Sol fallback | Independent AI and human SME reviews pending. |

## Energy and environmental engineering

| ID | Course | Priority | Status | Prerequisites | Scope | Dependencies | Assigned agent | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| power-systems-engineering | [Power Systems Engineering](power-systems-engineering-course-plan.md) | P8 | Registered on Batch 8 integration branch | Circuits and complex numbers | AC networks, power flow, grid operations, protection, stability and co-simulation | Electrical Engineering, Numerical Methods, Optimization, M&S, Distributed Simulation, HPC | Codex course worker | Independent AI review addressed. Human SME pending. |
| renewable-energy-engineering | [Renewable Energy & Energy Storage](renewable-energy-engineering-course-plan.md) | P8 | Registered on Batch 8 integration branch | Energy, circuits and basic economics | Alternative generation, electrochemical, thermal, mechanical and hydrogen storage, dispatch and sizing | Electrical Engineering, Power Systems, Statistics, Optimization, M&S | Codex course worker | Original review addressed. Storage and alternative-generation extension added. Human SME pending. |
| environmental-modeling | [Environmental Modeling & Engineering](environmental-modeling-course-plan.md) | P10 | Registered on the Batch 10 integration branch | Algebra, rates, introductory statistics and programming | Quantitative watershed, atmospheric, ecological and transport modelling, calibration and decisions | Physics, GIS, Numerical Methods, Statistics, M&S, Optimization, Renewable Energy, VV&A | Codex course worker | Independent AI review addressed. Human SME pending. |

## Phase 2 prerequisite contracts

See the [starting references](phase-2-source-map.md) for source coverage by workstream.

| Workstream | Entry contract | Transferable competencies it owns | Borrowed application |
| --- | --- | --- | --- |
| Math | Secondary algebra and graphs | Units and scaling, vectors and matrices, complex representation, derivatives, integrals and elementary ODEs | Sampling, inference and simulation serve as short motivation |
| Probability | Algebra, data tables and graphs | Probability models, sampling, uncertainty, inference and regression | Math provides calculus for optional derivations |
| DSP | Algebra, basic coding and a complex-number refresher | Discrete signals, sampling, convolution, transforms, spectral interpretation and filters | Math owns general complex numbers; probability owns noise models and inference; Radar owns radar interpretation |
| Modeling & Simulation | Algebra and basic coding | Model purpose and assumptions, continuous and event time, experimental design and simulation credibility | Math owns ODE formulation; probability owns inference and intervals; VV&A owns accreditation |
| Systems Engineering | Technical work experience | Lifecycle, stakeholder needs, interfaces, trades, traceability and evidence planning | Modeling provides optional evidence examples; requirements engineering and MBSE own their deeper methods |

Each workstream teaches the minimum just-in-time refresher it needs while same-batch links are being prepared. Use one integration lead for the registry, shared components, and roadmap status. Workers own their course directory, plan and course tests in separate worktrees.

## Batch 2 prerequisite and terminology agreements

The starting catalog contains all nine courses, including all five from the previous batch. The preflight at `37060cf` passed 87 Node tests, 58 Chromium tests, 26 focused WebKit tests and the production build. The previous batch's plans, reviews and catalog identifiers carry forward.

The full baseline WebKit run exposed a startup race in hash navigation. Subscribing and then reconciling the current bookmark fixed the AI/ML walkthrough. All 59 WebKit checks then passed, including the focused regression.

All preparation links are optional. Each course gives a short refresher at first use and teaches the domain application. Course workers own their manifests, media, model tests and plans. The integration lead owns registry links and browser checks.

| Workstream | Reuse and local entry knowledge | Course owns |
| --- | --- | --- |
| EO/IR | Math units and scaling, DSP sampling, Radar's measurement chain, and RF's wave terminology | Radiometric and photometric quantities, source spectra, optical image formation, detectors and imaging performance |
| RF/EM | Math phasors, DSP sampled signals and Radar's frequency-domain applications | Electromagnetic fields, waves and interfaces, including the shared conventions for frequency, wavelength, phase and polarization |
| Sensor Fusion | Math matrices and least squares, probability conditioning and covariance, DSP correlation and lag | State estimates, frame and covariance transformations, timestamped updates, associations and consistency diagnostics |
| VV&A | M&S intended use and model credibility, statistics experimental design and intervals, Systems Engineering evidence and configuration control | Credibility evidence, validation experiments and accreditation decisions scoped to a stated intended use |
| Software Architecture | Systems Engineering architecture views, interface contracts and trade studies, Containerization delivery examples and Security+ defensive controls | Software boundaries, state and deployment choices, quality attribute trade-offs and decision records |

Use SI units. Specify the medium with wave speed, keep frequency continuous across a stationary interface, and identify phase and polarization conventions. EO/IR distinguishes radiance from irradiance. RF distinguishes field amplitude from power. Fusion specifies state frame, epoch, covariance units and noise assumptions. VV&A distinguishes input uncertainty, parameter uncertainty, model discrepancy and numerical error. Software Architecture uses stakeholder needs, measurable requirements, views, interfaces and traceability as defined in Systems Engineering.

Reuse the shared lesson renderer, `StaticFigure`, `PlotKit`, `LabCard`, `SourceDocuments` and the shared assessment routes. Existing labs serve as refreshers and benchmarks. DSP's aliasing lab introduces sampling before EO/IR applies it to detector pitch. Math's phasor sum and Radar's line-matching labs introduce calculations RF applies to measurement and link design. Math's sensor fit and Radar's tracking lab provide examples for Fusion. M&S step-size and replication labs support VV&A's verification and evidence exercises. Systems Engineering's return-service trade lab provides a starting method for Software Architecture's quality-attribute decisions.

## Batch 2 integration

The five courses add 76 lessons, 30 static diagrams, 20 interactive labs, 76 lesson checks, 30 unit assessments and five capstones. The catalog now contains 14 courses and 322 lessons. The previous nine courses retain all 246 ordered lesson IDs, assessment and lab IDs, and published default lesson destinations. The new courses reuse the existing domain, search, progress, assessment and reference routes.

Claude Sonnet reviewed curriculum design and independently reviewed instruction. Gemini supplied a pre-authoring brief on public primary references, curriculum scope and quantitative pitfalls for all five courses on 3 December 2026. Separate Codex worktrees authored each course, and independent Codex reviewers checked worked examples, answer keys and lab models. The course plans record findings and corrections. Every review is an AI review. Human subject-matter expert approval is pending for all five courses.

Final validation passed on 3 December 2026. The Node suite passed 124 tests and Chromium and WebKit each passed 90 browser tests. The browser checks cover every new lesson and its media at 320 and 1280 px in light and dark themes, plus catalog navigation, optional preparation, search, practice, scoring, progress and lab interactions. The production build passed.

The entry script is about 780 kB compressed. Course media are loaded on demand. The initial bundle still includes eager lesson content, which is a candidate for investigation before the next expansion.

## Batch 3 prerequisite and terminology agreements

The starting point is the Batch 2 merge on `main` (`497f2d3`) with 14 courses and 322 lessons. Preflight passed 124 Node tests, 90 Chromium tests, 90 WebKit tests and the production build.

All preparation links are optional. The existing courses supply the methods below, and the new courses introduce the terms they need at first use. The shared application is a synthetic municipal environmental monitoring station that measures water level and weather, performs local calculations, and forwards observations to an ingest service. Use SI units, timestamped observations, versioned inputs and stated assumptions. The station is a teaching scenario with no real operational dependencies.

| Workstream | Reuse via preparation or application links | Course owns |
| --- | --- | --- |
| Coordinate Systems & Transformations | Applied Engineering Mathematics vectors and matrices, Radar viewing geometry, EO/IR calibrated imagery, Sensor Fusion frame and covariance examples, M&S physical models | Representations, rigid frame transforms, Earth frames and transformed uncertainty. Use right-handed column vectors, declare rotation order and map direction, and name datum, epoch, angle units and height reference. |
| Numerical Methods | Mathematics derivatives, matrices and least squares, Statistics regression and sampling, DSP sampling, M&S step-size experiments, VV&A numerical verification | Solver selection and behaviour, computational cost, conditioning and convergence. Distinguish residual from solution error and numerical verification from empirical validation. |
| Computer Networking | Security+ network primer and defensive controls, Containerization traffic and discovery, Software Architecture deployment boundaries | Packet delivery, addressing, transports, services and diagnostics. Distinguish link rate, throughput and application goodput. Use documentation addresses, loopback and synthetic traces. |
| DevSecOps & CI/CD | Security+ and Containerization secrets, images and rollouts, Networking service communication, Software Architecture dependencies and boundaries | Reproducible delivery, provenance and promotion. Distinguish caches from release artifacts, delivery from deployment, and signing from verification of trusted origin and policy. |
| Digital Engineering & MBSE | Systems Engineering views and interfaces, M&S intended use, Software Architecture decisions and VV&A evidence traceability | Interconnected system models, configuration, exchange and digital threads. Distinguish MBSE, digital engineering, simulation and digital twins. Label SysML version and the scope of each authority claim. |

Course worktrees own their manifest, lesson data, visuals, labs, focused tests and curriculum plan. The integration branch owns registration, course links and integrated browser coverage.

Claude Sonnet's curriculum review used the life of a station observation to connect the disciplines. A frame convention defines what a reading means, a numerical method computes or aggregates it, the network moves it, CI verifies and releases the processing service, and the system model traces the reading back to requirements and evidence. Use the links to revisit each step. Each course sets its own scope and exercise parameters.

## Batch 3 integration

Five courses are registered on the Batch 3 branch. The catalog contains 19 courses and 408 lessons. The five additions have 86 knowledge checks, 31 unit assessments and five project capstones.

| Course plan and source map | Groups | Units | Lessons | Static figures | Labs |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Coordinate Systems & Transformations](coordinate-systems-transformations-course-plan.md) | 3 | 6 | 14 | 5 | 7 |
| [Numerical Methods](numerical-methods-course-plan.md) | 3 | 6 | 17 | 4 | 6 |
| [Computer Networking](computer-networking-course-plan.md) | 3 | 7 | 21 | 13 | 6 |
| [DevSecOps & CI/CD](devsecops-ci-cd-course-plan.md) | 3 | 6 | 19 | 19 | 4 |
| [Digital Engineering & Model-Based Systems Engineering](digital-engineering-mbse-course-plan.md) | 3 | 6 | 15 | 8 | 4 |
| **Total** | **15** | **31** | **86** | **49** | **27** |

Codex Sol led the integration and five Codex Sol worktrees authored the courses. Claude Sonnet provided curriculum architecture and author-independent instructional reviews. Gemini reached its account quota immediately. A separate Codex Sol session verified primary references, curriculum coverage and standards versions across all five subjects. Author-independent Codex Sol reviewers checked worked examples, scored keys, illustrations and lab models. The course plans record scope, findings and corrections. Human subject-matter expert approval is pending.

Final validation on 3 December 2026 passed 167 Node tests, 124 Chromium tests, 124 WebKit tests, the production build and 34 Batch 3 tests against that build. Browser checks covered every new lesson at 320 and 1280 px in both themes, prerequisite navigation, concept search, glossary, worked answers, scoring and completion persistence, and lab controls. Compatibility checks reproduced all 14 earlier course routes, 322 lesson IDs and 187 assessment records. The loopback socket example and local GitLab fixture scripts ran successfully. Hosted GitLab execution and SysML tool conformance were outside this validation. Playwright Firefox could not start its temporary profile on this machine.

The compressed entry script is about 937 kB and still triggers Vite's existing size warning. Course media are lazy-loaded. The entry script still includes lesson content.


## Batch 4 prerequisite and terminology agreements

Batch 4 begins from the Batch 3 merge (`015a38b`). Preflight passed 167 Node tests, 124 Chromium tests, 124 WebKit tests and the production build. The baseline has 19 courses, 408 lesson IDs, 699 bookmarks and 309 assessment records.

Preparation is optional, and each course defines its terminology for readers arriving directly at a lesson. Use SI units, synthetic inputs and public civilian or scientific applications. Link the original lesson for full refreshers.

| Workstream | Preparation and reuse | Course owns |
| --- | --- | --- |
| Orbital Mechanics & Space Systems | Applied Engineering Mathematics, mechanics and gravity refresher, Coordinate Systems, Numerical Methods, M&S | Inertial orbit state, conic elements, time and Earth orientation, propagation, validation and civilian mission operations |
| Guidance, Navigation & Control | Applied Engineering Mathematics, DSP, Sensor Fusion, Coordinate Systems, Numerical Methods | Plant state, body attitude, navigation estimates, feedback design and sampled control for civilian systems |
| Distributed Simulation | M&S, Computer Networking, Distributed Systems, Coordinate Systems, VV&A | Simulation time and time advance, lookahead, co-simulation coupling, interoperability and federation evidence |
| Software Testing & Quality Engineering | Software Architecture, DevSecOps, Systems Engineering, VV&A | Techniques for selecting tests, evaluating detection, establishing traceability and using evidence in quality gates |
| Distributed Systems | Computer Networking, Software Architecture, Containerization, DevSecOps | Network failure models, happens-before, service communication, replication, coordination and operations |

Orbit and GNC use right-handed column vectors, declare transform direction and time/frame metadata, and name numerical integration assumptions separately from physical model limitations. Orbital state starts with inertial position and velocity. A control or navigation state names the plant or estimator variables and includes attitude or bias where relevant. Shared refreshers live in Coordinate Systems and Numerical Methods. Mechanics refreshers distinguish orbital specific angular momentum in m²/s from rigid-body angular momentum in kg·m²/s. Qualify observation timestamps, orbital epochs, simulation clocks and controller sample periods in exercises.

Distributed Systems introduces happens-before, logical clocks, partial failure and delivery semantics. Distributed Simulation applies those concepts and distinguishes logical ordering from represented simulation time and wall-clock pacing. Distributed Simulation may link to Distributed Systems as preparation. Distributed Systems has no reverse prerequisite. Domain examples distinguish real-time state exchange from causal time-managed co-simulation and from production service messaging.

Reuse `StaticFigure`, `PlotKit`, `LabCard`, `SourceDocuments` and existing assessment routes. Numerical Methods' integration and convergence examples, M&S's step-size and verification lessons, Computer Networking's path diagnosis, Sensor Fusion's estimate consistency examples and VV&A's traceability are starting points. The integration branch owns registration and preparation links. Course workers own course files, source maps and model tests.

Claude Sonnet reviewed the prerequisite and terminology agreements. The review informed the mechanics refreshers, the time vocabulary, and evidence criteria. Assessments use a reproducible scenario and ask learners to justify a claim with a measured, computed or observed result. Scope and depth follow each discipline's coverage map.

Prior batches exposed lazy-rendering failures that Node could not detect, numerical and keyed-answer mistakes, and stale version claims. The integrated checks will exercise the new routes and media in both themes at 320 and 1280 px, run an independent model and assessment review, and pin version-specific claims to primary sources. Measure the entry payload again because the build still loads lesson content eagerly.

## Batch 4 integration

All five courses are registered on the Batch 4 integration branch. The catalog contains 24 courses and 509 lessons. The additions supply 101 lesson checks, 36 unit assessments and five project capstones.

| Course plan and source map | Groups | Units | Lessons | Static figures | Labs |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Orbital Mechanics & Space Systems](orbital-mechanics-space-systems-course-plan.md) | 3 | 7 | 20 | 6 | 4 |
| [Guidance, Navigation & Control](guidance-navigation-control-course-plan.md) | 3 | 7 | 22 | 6 | 3 |
| [Distributed Simulation](distributed-simulation-course-plan.md) | 4 | 8 | 16 | 2 | 4 |
| [Software Testing & Quality Engineering](software-testing-quality-engineering-course-plan.md) | 3 | 6 | 19 | 2 | 4 |
| [Distributed Systems](distributed-systems-course-plan.md) | 3 | 8 | 24 | 5 | 5 |
| **Total** | **16** | **36** | **101** | **21** | **20** |

Codex Sol led integration. Five isolated Codex worktrees authored the courses, and separate Codex reviewers checked their technical content and models. Claude Sonnet reviewed curriculum architecture and independently reviewed instruction for Software Testing and both distributed courses. Claude reached its weekly limit during the aerospace instructional review, so separate Codex reviewers took those two assignments. Gemini hit its account quota during source research. A separate Codex Sol session took over primary-source verification across all five courses. The plans record review scope, corrections and evidence. Human subject-matter expert approval is pending.

Validation on 3 December 2026 passed 216 Node tests, 157 Chromium tests, 157 WebKit tests, the production build, and 33 Batch 4 Chromium tests against the built site. Browser coverage includes each new lesson and its media at 320 and 1280 px in both themes, preparation links, concept search, reference and sources pages, lab controls, assessments and progress. The compatibility comparison reproduced 19 published courses, 408 lesson IDs, 699 bookmarks and 309 assessment records. Playwright Firefox could not open its temporary profile on this machine.

The Orekit quarter-period, dated station and historical SGP4 vector checks, the GNC replay, the two-tank coupling fixture, the distributed-service replay and the JavaScript, TypeScript, Java and Python testing examples ran successfully. The engineering fixtures establish the results under their stated assumptions. Physical validation, clause-level HLA conformance and cross-vendor RTI interoperability remain outside the demonstrated evidence.

The eager entry script is approximately 1.11 MB compressed, up from 937 kB. The Vite chunk-size and Lucide module-directive warnings remain. Media and course source views load on demand.

### Cross-course learning sequences

- **Civil spacecraft analysis.** Coordinate Systems and Numerical Methods prepare learners for timed orbit-state and force-model work in Orbital Mechanics. Guidance, Navigation & Control adds body attitude, nav estimates and closed-loop behaviour. Software Testing and VV&A help define independent benchmarks, numerical tolerances and intended-use evidence.
- **Transportation and grid simulation.** Computer Networking and Distributed Systems introduce delivery, causal order and partial failures. Distributed Simulation applies those ideas to time advance, pacing and interoperability. VV&A supplies experiment and replay evidence.
- **Reliable service delivery.** Software Architecture, Containerization and Distributed Systems lead into Software Testing’s coverage, contract and recovery exercises. DevSecOps then carries versioned evidence into a release decision.

### Recommended Batch 5 priorities

- Physics for Engineers and Concurrency & Parallel Programming fill two recurring preparation gaps.
- Database Engineering and Observability & Reliability Engineering build from the consistency, recovery and test evidence work.
- Robotics & Autonomous Systems gives the frame, estimation, control and validation courses a common civilian application.
- Measure and prototype on-demand lesson loading before the next catalog expansion. Add a browser-level payload budget once the loading design preserves direct bookmarks and local learner records.

## Batch 5 preflight

Five active workstreams continue from the Batch 4 merge. The [preflight and integration notes](batch-05/README.md) preserve the preliminary handoffs and record preparation, terminology and implementation decisions. Technical Project Management remains in the backlog.

## Batch 5 integration

The five additions bring the integration branch to 29 courses and 604 lessons. The batch supplies 95 lesson checks, 32 unit reviews and five project capstones. Scored questions provide feedback on taught decisions, and project criteria guide review of learner-produced work.

| Course plan and source map | Groups | Units | Lessons | Static figures | Labs |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Concurrency & Parallel Programming](concurrency-parallel-programming-course-plan.md) | 3 | 6 | 18 | 12 | 6 |
| [Software Design Patterns](software-design-patterns-course-plan.md) | 3 | 6 | 16 | 7 | 4 |
| [Database Engineering](database-engineering-course-plan.md) | 3 | 7 | 24 | 12 | 5 |
| [Requirements Engineering](requirements-engineering-course-plan.md) | 3 | 6 | 16 | 2 | 3 |
| [UX Design & Human-Computer Interaction](human-computer-interaction-course-plan.md) | 3 | 7 | 21 | 10 | 10 |
| **Total** | **15** | **32** | **95** | **43** | **28** |

Codex Sol led the integration. Five isolated Codex worktrees authored the courses and five separate Codex sessions performed technical and instructional reviews. The supplied Gemini chat handoffs provided preliminary research and curriculum design. Claude reached its weekly limit and Gemini reached its account quota when called through T3. A separate Codex session verified the source register, and the course plans record the findings, corrections and limits. Human subject-matter expert approval is pending. The repository issue tracker had no Batch 5 match, so the roadmap and course plans carry the tracking record.

### Validation

On 3 December 2026, all 268 Node tests, 189 Chromium tests, 189 WebKit tests and the production build passed. All 32 Batch 5 Chromium tests also passed against the production build. The browser suite checks every new lesson and its registered media at 320 and 1280 CSS pixels in both themes, along with search, preparation links, scoring, feedback, scoped progress, and selected lab transitions. The compatibility check reproduced 24 previously registered courses, 509 lesson IDs, 867 bookmarks and 451 assessment records. The combined browser run logged one transient WebKit development module-load error near the Batch 4 tests. All 33 Batch 4 WebKit cases passed again in isolation without that error.

Local evidence includes the Java, JavaScript, TypeScript, C++ and Python examples, PostgreSQL isolation and archive recovery, SQLite typing and WAL, MongoDB document validation and transaction behavior, the SysML model check, the Node JUnit job, the isolated browser worker example and the UX capstone report. See the course plans and the [Batch 5 verification record](batch-05/README.md) for runtime versions and scope.

The compressed initial script is about 1,273 kB, around 15% larger than the 1,106.96 kB baseline. Figures and labs load on demand. Vite still reports the existing bundle-size and Lucide directive warnings.

### Maintainability pass

Reviewed the integrated diff against the Batch 4 merge, from the registry and manifests through the lesson modules, figures, lab models and course plans. Concurrency, Database Engineering and Software Design Patterns now assign lessons or unit reviews by name. The Design Patterns refactoring lab reads runnable TypeScript excerpts with either LF or CRLF line endings, and its browser test checks both stage disclosures. The README points to the five courses by domain, and the plans identify the lab keys used by the manifests. The Concurrency Sources page names its research handoff. The [integration notes](batch-05/README.md) link to the archived reports.

Compared the catalog before and after the pass and confirmed all 29 course definitions match. Checked all 95 new lessons against their plans and repeated the compatibility comparison for the 24 previously published courses, 509 lesson IDs, 867 bookmarks and 451 saved assessment records.

The pass verified 71 local documentation links and 177 relative imports and lazy media paths. All 268 Node tests, 189 Chromium tests, 189 WebKit tests and the production build passed. All 32 Batch 5 Chromium cases also passed against the production build, including the lesson and media checks at 320 and 1280 CSS pixels in both themes.

### Coverage and deferred depth

- **Concurrency** covers process and thread execution, synchronization, task lifetimes, message passing, scaling, memory and heterogeneous computing, with controlled traces and Java, JavaScript, Python and C++ examples. Production GPU execution, Java preview execution and free-threaded Python performance are outside the runtime evidence.
- **Design Patterns** covers the 23 GoF patterns, refactoring, persistence boundaries and functional and frontend alternatives. Dynamic plug-in isolation, broader domain-driven design and framework-specific tooling are follow-up material.
- **Database Engineering** follows OpenSky from relational modeling and queries through plan inspection, isolation, operations and store selection. Local PostgreSQL, SQLite and MongoDB checks cover selected examples. Multi-node failover, indexed PostGIS exercises and measured vector-index performance are deferred.
- **Requirements Engineering** connects elicitation, specification and prioritization to change, traceability and acceptance. The local checks cover the classifier boundary, JUnit output and the SysML exemplar. Server-side GitLab ingestion, formal SysML derivation authoring and executed workspace acceptance remain outside the evidence.
- **UX Design & HCI** follows the operator’s handoff from task research through design, accessibility, scientific displays and evaluation. The labs illustrate contrast, geometry, reflow, state, alarm grouping and evidence. Native screen-reader output and representative operator trials remain open. The timed cumulative diagnostic is deferred in favour of a project and untimed checks.

### Cross-course learning sequences

- **From operator need to evidence.** Requirements Engineering traces North 07 from elicitation to SYS-01, the planned V-01 task and change impact. UX/HCI turns the same criteria into a prototype and assessment of the 45-second handoff. Software Testing and VV&A supply evidence design and acceptance reasoning.
- **From local synchronization to durable state.** Concurrency explains a protected shared invariant. Database Engineering tests whether two transactions preserve the corresponding cross-row rule, then rehearses recovery. Distributed Systems extends the exercise to replication, coordination and partial failures.
- **From injection to a verified release.** Software Design Patterns separates OpenSky decoder selection, validation and state ownership. Software Testing provides characterization and integration tests. DevSecOps carries the fixture, report and candidate identity into a release decision.
- **From numerical kernels to reported results.** Numerical Methods supplies floating-point error and resolution concepts. Concurrency compares decompositions and speedup, and UX/HCI turns uncertainty and timestamp semantics into operator-visible evidence.

## Batch 6 integration

The Batch 6 branch integrates five technical courses with 88 lessons, 59 static figures, 20 interactive labs, 34 unit assessments and five capstones. The catalog now contains 34 courses and 692 lessons. Independent technical and instructional AI reviews are complete. Human subject-matter expert approval remains pending.

All 326 Node tests, 238 Chromium tests, 238 WebKit tests, 49 Batch 6 Chromium production checks and the production build passed. The [Batch 6 completion report](batch-06/README.md) links the preflight, course plans, technical evidence, review resolutions and recommended Batch 7 priorities. Technical Project Management and Engineering Process & CMMI are deferred. The other previous recommendations remain in the backlog.

## Batch 7 expansion

The Batch 7 branch integrates five courses with 109 lessons, 40 figures, 21 labs and five capstones. Fieldbook now has 39 registered courses and 801 lessons. Independent AI technical and instructional reviews are complete, and the findings are addressed. Human subject-matter expert approval remains pending.

All 418 PostgreSQL-backed Node tests and 307 Chromium tests passed. WebKit passed 301 tests and reproduced six pre-existing account and curator failures. The [Batch 7 completion report](batch-07/README.md) records the course plans, prerequisite agreements, review dispositions, browser and runtime validation, and recommended Batch 8 priorities.

## Batch 8 expansion

The Batch 8 integration branch registers five courses with 101 lessons, 33 figures, 32 labs and five capstones. The catalog contains 44 courses and 902 lessons. Independent AI technical and instructional reviews are complete and findings are addressed. Human subject-matter expert approval is pending. The [Batch 8 completion report](batch-08/README.md) records the coverage maps, technical verification, browser and runtime checks, and suggested Batch 9 priorities.

## Batch 9 expansion

The Batch 9 integration branch registers five courses with 157 lessons, 33 figures, 35 labs and five capstones. The catalog contains 49 courses and 1,156 lessons. Each new unit follows the [Sensors and Aerospace lesson flow](batch-09/lesson-flow.md) with a reading before practice and preparation at the point of use. The [Batch 9 completion report](batch-09/README.md) records technical verification, independent AI review, compatibility, browser evidence and recommended Batch 10 priorities. Human subject-matter approval is pending.

## Batch 10 expansion

The Batch 10 integration branch registers five courses with 184 lessons, 43 figures, 41 labs and five capstones. The catalog contains 54 courses and 1,340 lessons. The unpublished Game Engineering reservation became Game & Simulation Engine Architecture. Independent AI technical and instructional reviews are complete and human subject-matter approval is pending. The [Batch 10 completion report](batch-10/README.md) records coverage, review dispositions, release evidence and suggested Batch 11 priorities.

## Batch 11 expansion

The integration branch registers all five Advanced Engineering courses. The catalog contains 59 courses and 1,536 lessons. The five independent AI reviews and integrated release checks are complete. Human subject-matter approval is pending. The 11 outstanding reservations across Batches 12–14 retain the 70-course projection. The [Batch 11 completion report](batch-11/README.md) records curriculum coverage, review dispositions and release validation.

## Batch 12 expansion

The integration branch registers all five Infrastructure & Engineering Analysis courses. The catalog contains 64 courses and 1,660 lessons. Independent AI reviews and integrated release checks are complete, and human subject-matter approval is pending. The six outstanding Batch 13 and 14 reservations retain the 70-course projection. The [Batch 12 completion report](batch-12/README.md) records review dispositions, compatibility checks and catalog measurements.

## Batch 13 expansion

The integration branch registers all three Engineering Execution courses. The catalog contains 67 courses, 1,708 lessons and 1,345 scored assessments. Independent AI review and integrated release validation are complete. Human approval remains pending. Three authorized Batch 14 reservations bring the target to 70. The [Batch 13 completion report](batch-13/README.md) records the review dispositions, course counts, saved-record replays and catalog measurements.
