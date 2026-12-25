# Software Architecture & System Design course plan

## Audience and scope

The default audience is software developers and STEM professionals learning to make architecture decisions. Learners should be able to follow a small request from a browser to its handler and the record it writes. The first lesson models this path for a library booking. No cloud, distributed systems or vendor setup is assumed. The default scope is the shared architecture core from two university outlines, followed by evidence-led design and evolution of civil software. No sources were supplied. The default checkpoint is no authoring pause. Use international English and SI time units.

The recurring synthetic case is Brookfield's municipal library room-booking service. Readers request slots and librarians manage bookings. Reminders and reporting can lag under specified conditions. A municipal recycling calendar supplies a transfer exercise and a park facilities service supplies the capstone. Every load, latency, duration, rating and target is a teaching assumption or its arithmetic consequence. No number is presented as a production benchmark.

Systems Engineering owns the broader system baseline, stakeholder needs, measurable requirements, architecture views, interface contracts, trade studies and traceability across the lifecycle. Its needs and design lessons provide the full methods. Here each concept is refreshed through a software decision. Follow a need to a quality scenario, a code boundary or runtime policy, and a test result. A software team may revise these decisions within the system baseline or escalate a change to an agreed interface or requirement. Software owns the code dependency graph, state and change authority, runtime communication and deployment choices. The corresponding Systems Engineering lesson IDs are `stakeholder-needs`, `measurable-requirements`, `architecture-views`, `interface-contracts` and `trade-studies`. The course overview links to Systems Engineering’s architecture views, interface contracts and trade studies.

### Depth calibration

Radar's `what-is-radar` uses three concepts and two questions, defining detection, range, radio wave, echo and component jobs while the introductory lab steps through the signal path. `how-an-echo-measures-distance` uses three concepts and two questions, introducing pulse, echo delay and the microsecond before learners vary range from 30 to 80 km and compare onset. `pulse-echo` has four concepts and three questions, building round-trip ranging, slant range, resolution, bin spacing and repetition ambiguity. Its timing lab is registered without a custom prompt on that lesson. `iq-phasors-spectra` has three concepts and three questions, introducing in-phase/quadrature samples, Nyquist folding and Fourier bin spacing versus physical resolution. Its I/Q lab is registered without a custom prompt there. Here the opening lessons use concrete ownership and change examples. Later lessons combine failure traces, calculations, alternative designs and limitations, with an explicit action for each lab.

## Sources

All sources consulted 3 December 2026. The sources below supply methods and definitions. The worked cases and exercises are original.

- **CMU** — Carnegie Mellon University, Electrical and Computer Engineering. [18-653SV, Software Design and Architecture](https://courses.ece.cmu.edu/18653SV), open course description, core topics and objectives, last modified 21 November 2024. Curriculum cross-check for design drivers, styles, analysis and communication.
- **UW** — University of Waterloo, Cheriton School of Computer Science. [CS 746, Software Architecture](https://cs.uwaterloo.ca/grad/courses/calendar/cs746), Objectives and Outline. Independent curriculum cross-check for foundational design, views, recovery of existing architecture and enterprise systems.
- Software Engineering Institute. [Reasoning About Software Quality Attributes](https://sei.cmu.edu/library/reasoning-about-software-quality-attributes/), 2018, abstract and scenario description. Scenario-based requirements and architectural drivers.
- D. L. Parnas. [On the Criteria To Be Used in Decomposing Systems into Modules](https://doi.org/10.1145/361598.361623), *Communications of the ACM* 15(12), 1972, pp. 1053–1058. [Public reproduction](https://www.cs.lafayette.edu/~gexia/cs301/resources/parnas.html), “The Criteria” and comparison of decompositions. Information hiding and evaluating change.
- Alistair Cockburn. [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture), HaT Technical Report 2005.02, 2005, “Intent” and “Motivation”. Application ports and adapters for external systems and tests.
- Robert C. Martin. [The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html), 2012, “The Dependency Rule” and “Crossing the Boundaries”. Dependencies pointing towards policy.
- PostgreSQL Global Development Group. PostgreSQL 18 documentation, [§3.4 Transactions](https://www.postgresql.org/docs/18/tutorial-transactions.html) and [§13.2 Transaction Isolation](https://www.postgresql.org/docs/18/transaction-iso.html). Atomic transactions, isolation and concurrency failures.
- James Lewis and Martin Fowler. [Microservices](https://martinfowler.com/articles/microservices.html), 2014, “Componentization via Services”, “Decentralized Data Management” and “Design for failure”. Independent deployment and its operational consequences.
- R. Fielding, M. Nottingham and J. Reschke, eds. [RFC 9110, HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html), 2022, §§9.2.2, 9.3 and 15.3.3. Retry semantics, method meanings and acceptance.
- Amazon Web Services. [Transactional Outbox Pattern](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html), *AWS Prescriptive Guidance*, “Motivation” and “Issues and considerations”. Publishing committed state changes and duplicate processing.
- Simon Brown. [C4 Model, Diagrams](https://c4model.com/diagrams), static and supporting diagrams. Zoom levels, deployment and dynamic views.
- Chris Jones, John Wilkes and Niall Murphy with Cody Smith. [Service Level Objectives](https://sre.google/sre-book/service-level-objectives/), chapter 4 in Beyer, Jones, Petoff and Murphy (eds.), *Site Reliability Engineering*, O’Reilly, 2016. Indicators, targets and aggregation.
- Mike Ulrich. [Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/), chapter 22 in *Site Reliability Engineering*, 2016, “Preventing Server Overload” and “Retries”. Saturation, load shedding and bounded recovery.
- M. Swanson, P. Bowen, A. Phillips, D. Gallup and D. Lynes. [Contingency Planning Guide for Federal Information Systems](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final), NIST SP 800-34 Rev. 1, 2010, §3.2.1. Recovery time and recovery point objectives.
- Rob Ewaschuk. [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/), chapter 6 in *Site Reliability Engineering*, 2016, “Black-Box Versus White-Box” and “The Four Golden Signals”. User-visible symptoms and diagnostic signals.
- OpenTelemetry Authors. [Signals](https://opentelemetry.io/docs/concepts/signals/), linked Traces, Metrics and Logs definitions. Signal roles and correlation.
- Scott Rose, Oliver Borchert, Stu Mitchell and Sean Connelly. [Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final), NIST SP 800-207, 2020, §2.1. Explicit identity and least-privilege policy.
- Software Engineering Institute. [Architecture Tradeoff Analysis Method Collection](https://www.sei.cmu.edu/library/architecture-tradeoff-analysis-method-collection/), 2018, “Description”. Prioritised scenarios, risks, sensitivity and tradeoff points.
- Michael Nygard. [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions), 2011, record structure and status. Decision rationale and supersession.
- Martin Fowler. [Strangler Fig](https://martinfowler.com/bliki/StranglerFigApplication.html), incremental displacement and interception. Migration in slices.
- Danilo Sato. [Parallel Change](https://martinfowler.com/bliki/ParallelChange.html), 2014, expand–migrate–contract. Compatible evolution across old and new callers.

## Coverage map

The CMU description publishes core topics rather than weekly detail. The Waterloo outline lists both instructional topics and project activities. Each listed item has a destination or a scope disposition.

| Topic | Reference | Destination |
| --- | --- | --- |
| Architecture overview and enterprise drivers | CMU core topics and objective | `architecture-drivers` |
| Micro architectural design patterns | CMU core topics | `modules-and-dependencies`, `application-architectures`. Catalogue breadth deferred. |
| Macro architectural patterns | CMU core topics | `application-architectures`, `deployment-boundaries`, `events-and-delivery` |
| Service-oriented architecture | CMU core topics | `deployment-boundaries`, `api-communication`. Enterprise middleware deferred. |
| Architectural modelling | CMU core topics | `communicating-views`. Formal model notation is deferred. |
| Viewpoints and perspectives | CMU core topics | `communicating-views` |
| Architectural analysis techniques | CMU core topics | `evaluating-tradeoffs`, `architecture-review` |
| Quality-of-service tactics | CMU core topics | `capacity-and-bottlenecks`, `reliability-and-resilience`, `observability`, `defensive-architecture` |
| Agile architectures | CMU core topics | `architecture-decisions`, `incremental-modernisation` |
| Other advanced topics | CMU core topics (unspecified) | deferred; distributed algorithms and product-specific specialisation are separate studies |
| Generate and justify alternatives, construct against a specification | CMU outcomes | `evaluating-tradeoffs`, `architecture-review`; team implementation project deferred |
| Introduction and project overview | UW Introduction | `architecture-drivers`, `architecture-review`; literature presentations deferred |
| Linux, Vim and Apache architecture and design processes | UW Architectures and Open Source | deferred; detailed source-tree studies require separate prerequisites and time |
| Definitions and approaches | UW Foundations of Software Architecture | `architecture-drivers`, `modules-and-dependencies` |
| Extract architecture from existing artefacts | UW Extraction of Software Architecture | `recovering-legacy-architecture`; automated recovery deferred |
| Graphs, elision, linking, views, connectivity constraints | UW Theory Underlying Software Architecture | `modules-and-dependencies`, `communicating-views`; formal graph algebra deferred |
| Three- and N-tier web architecture and heterogeneous technologies | UW Architecture of Web-Based Systems | `application-architectures`, `deployment-boundaries`, `api-communication` |
| Early architecture papers | UW Historical Perspective | `modules-and-dependencies`; wider historical survey deferred |
| Sugiyama and spring graph layout | UW Layouts of Graphs for Visualizing Architecture | deferred; algorithms for diagram tooling |
| Automatic object and subsystem clustering | UW Clustering | deferred; automated recovery and analysis |
| Intra- and inter-enterprise structure, communication and CORBA | UW Architecture of Enterprise Systems | `api-communication`, `deployment-boundaries`, `defensive-architecture`; CORBA implementation deferred |
| Present team architecture project | UW Project Presentations | `architecture-review` and capstone evidence package; team presentations deferred |

## Outline

Most lessons are estimated at 14 minutes each, including practice. Allow 16 minutes each for tracing the concurrent booking and replaying the relay failure. Six unit checks total 18 minutes at about 3 minutes each. Allow 150 minutes to draft the views, run a reproducible comparison and prepare the capstone evidence, for 424 minutes total.

| Group / unit | Lesson ID and outcome | Prior lessons | Illustration |
| --- | --- | --- | --- |
| Foundations / Drivers and boundaries | `architecture-drivers` — derive a measurable scenario from a stakeholder need | software development experience | 3 drawings |
| Foundations / Drivers and boundaries | `modules-and-dependencies` — choose a boundary by tracing the cost of change | architecture-drivers | 3 drawings, lab `change-trace` |
| Foundations / Drivers and boundaries | `software-contracts` — specify successful, repeated and ambiguous outcomes | modules-and-dependencies | 3 drawings, lab `repeat-request` |
| Foundations / Policy, data and deployment | `application-architectures` — trace source dependencies in layered, hexagonal and Clean designs | modules-and-dependencies, software-contracts | 3 drawings |
| Foundations / Policy, data and deployment | `state-and-invariants` — protect a booking invariant under concurrent writes | software-contracts | 3 drawings, lab `booking-race` |
| Foundations / Policy, data and deployment | `deployment-boundaries` — justify process and release boundaries independently of code structure | application-architectures, state-and-invariants | 3 drawings, lab `runtime-dependency` |
| Applied / Communication and views | `api-communication` — choose a communication model and define retry and compatibility semantics | software-contracts, deployment-boundaries | 3 drawings |
| Applied / Communication and views | `events-and-delivery` — preserve facts and consumer state through duplicate or delayed delivery | api-communication, state-and-invariants | 4 drawings, lab `event-sequence` |
| Applied / Communication and views | `communicating-views` — select views that answer different reader questions | deployment-boundaries, events-and-delivery | 3 drawings |
| Applied / Operating under load and failure | `capacity-and-bottlenecks` — locate a throughput constraint and bound backlog growth | deployment-boundaries, events-and-delivery | 3 drawings, lab `capacity` |
| Applied / Operating under load and failure | `reliability-and-resilience` — design bounded failure and recovery for the user operation | api-communication, capacity-and-bottlenecks | 4 drawings, lab `runtime-dependency` |
| Applied / Operating under load and failure | `observability` — specify signals and evidence for diagnosis and user-facing targets | communicating-views, reliability-and-resilience | 3 drawings, lab `timely-rate` |
| Advanced / Evaluating and recording decisions | `defensive-architecture` — place authorisation and data protection at trust boundaries | api-communication, state-and-invariants, observability | 3 drawings, lab `access-check` |
| Advanced / Evaluating and recording decisions | `evaluating-tradeoffs` — screen alternatives and test how assumptions alter preference | capacity-and-bottlenecks, defensive-architecture | 3 drawings, lab `design-decision` |
| Advanced / Evaluating and recording decisions | `architecture-decisions` — write a decision record linked to evidence and a review trigger | evaluating-tradeoffs, communicating-views | 3 drawings |
| Advanced / Evolving and reviewing software | `recovering-legacy-architecture` — triangulate observed boundaries and dependencies | communicating-views, observability | 3 drawings |
| Advanced / Evolving and reviewing software | `incremental-modernisation` — stage replacement around a single write authority | recovering-legacy-architecture, state-and-invariants, architecture-decisions | 3 drawings, lab `writer-cutover` |
| Advanced / Evolving and reviewing software | `architecture-review` — defend a design against counterexamples and qualify the evidence | incremental-modernisation, reliability-and-resilience, evaluating-tradeoffs | 3 drawings |

Foundations defines the decisions and the structures that implement them. Applied follows the structures across processes and measures effects under load and failure. Advanced connects security, comparison and ownership to the evolution of a live system. Each unit closes with a cumulative scored check. The capstone includes a design brief, required reproducible artefacts, scoring questions and self-review criteria.

## Labs

The labs are in `labs/BoundaryLabs.jsx`, `RuntimeLabs.jsx` and `DecisionLabs.jsx`. All results come from pure functions in `labs/models.js`, which the Node tests check over every control setting.

| Lab and lesson | Opens at | Controls and expected evidence | Assumptions and limits |
| --- | --- | --- | --- |
| `change-trace`, `modules-and-dependencies` | Close on 25 December, copied rules | Four changes and three designs. Copied rules need three edits, one owner needs one. A new answer still reaches every screen. | Counts places to edit, not hours of work. |
| `repeat-request`, `software-contracts` | Reply lost, same key, second 3 | What is lost, key and room of the second request. A new key gives a wrong refusal or a second booking. | One reader, one repeat, keys never expire. |
| `booking-race`, `state-and-invariants` | Look, then save, B 20 ms later | Rule and delay of B, 0 to 80 ms. The double booking ends at 40 ms, but only one claim per slot is safe at any delay. | Fixed times: 20 ms travel, 40 ms save. |
| `runtime-dependency`, `deployment-boundaries` and `reliability-and-resilience` | Healthy, blocking | Shared or separate processes, healthy or failed reminder, blocking or deferred handoff. Only separate and deferred confirms during the fault. | One fatal process fault. The booking store is healthy. The order is real, the durations are not. |
| `event-sequence`, `events-and-delivery` | Ordered, one message delivered | Three delivery orders, with or without the check of ID and version. Without it, “latest first” ends with a cancelled room shown as booked. | One booking, complete snapshots, serial processing. |
| `capacity`, `capacity-and-bottlenecks` | 70 requests/s, 1 replica | Arrival rate and replicas. 1,800 requests wait after a minute. From three replicas on, the store is the limit. | Constant average rates, empty initial queue, no retries. No percentiles. |
| `timely-rate`, `observability` | All connections busy, limit 0.40 s | Day, limit and whether bookings without a reply count. 87 of 96 becomes 87 of 100. | 100 invented bookings per day. |
| `access-check`, `defensive-architecture` | Check on the web page | Place of the check, route, real and claimed branch. Only the check against the stored record is right in all eight cases. | Signed-in staff of Branch A. |
| `design-decision`, `evaluating-tradeoffs` | Limit 48, isolation 50% | Connection ceiling and isolation weight. Tie at 60%. Below 40 connections only the joint release is left, and below 32 nothing. | Invented estimates and fixed ratings. |
| `writer-cutover`, `incremental-modernisation` | Four minutes with two writers | End of the old writer, start of the new one, return and copy. A clean handover at minute 10 and a return without a copy lose eight dates. | One change a minute, no repeated change to one date. |

### Visual direction

Figures and labs follow the [Fieldbook design language](visualization-design-language.md). One meaning per colour holds in the whole course and is recorded in `parts.jsx`. The figures show the booking system at work: calls and data that move, and what changes in the code or the load when the design changes. The `figures` folder holds the drawings and `content/diagrams.js` their titles and captions. The course has 56 drawings.

### Notation

$C$ is modelled service capacity, $c_a$ is per-application-replica capacity and $c_d$ is storage capacity, all in requests/s. $n$ is the number of application replicas. $B(T)$ is backlog in requests at elapsed time $T$ in seconds, and $\lambda$ is arrival rate in requests/s. $S$ is the unitless score on the 0–5 scale, with isolation weight $w$ in proportion and isolation and simplicity ratings $i$ and $m$ on the same scale. Observation counts, durations, record IDs and classifications in all other examples are shown directly.

## Future candidates

Full design-pattern catalogues, formal graph algebra and layout, automated architecture recovery and clustering, distributed algorithms and consensus, enterprise middleware including CORBA, open-source case studies, a broader historical survey, platform-specific architecture and a separately mentored build/presentation project all merit separate units or specialist courses.

## Excluded topics

- Exploit development and vulnerability reproduction — outside defensive design scope.
- Offensive intrusion automation — outside defensive design scope.

## Review record

- Author reference and arithmetic check — Codex implementation, 3 December 2026. Synthetic examples are scoped to their stated assumptions. Focused Node tests reproduce model benchmarks and edge cases.
- Independent technical review — Codex, 3 December 2026, on `2e35a55`. Checked all lessons, exercises, scored items, models, diagrams and the coverage map. Exhaustive checks over the lab controls reproduced the capacity, comparison, message projection and failure results. The capstone now specifies a 600-request fixture and a separate timed recovery experiment with passing and failing benchmarks. The contract now defines concurrent same-key behaviour, and the fallback drill reconciles retry and delivery state. Scored answer positions were varied, the holiday closure assessment now tests the rule, and the process and migration diagrams show the fault path and shadow comparison.
- Independent instructional review — Claude Sonnet, 3 December 2026, on `2e35a55`. Reviewed every lesson, worked number, assessment, lab prompt and coverage map. Corrected the unordered-increment answer, taught queue age in the reliability lesson and gave the capstone time for a complete evidence package. Defined connection pools and delivery intent before use, derived the connection estimates, and aligned the compatibility and retry examples with their learning outcomes.
- Browser integration, keyboard and visual review — Chromium and WebKit checked at 320 and 1280 px in light and dark. The catalog exposes a Software Engineering domain and links to Systems Engineering preparation. Integration fixed empty illustration sections on lessons without diagrams.
- Course expectations revision. The booking timeline marks the commit and acknowledgement separately, the relay trace follows durable state through a crash and replay, and the capacity lesson connects its offered-rate model to measured throughput. All seven focused Node checks passed. [Issue #55](https://github.com/smartalex32/Fieldbook/issues/55)
- Drawings, labs and reading order — Claude Opus 5.6 (author), 25 December 2026. Rebuilt the figures and the four labs, added six labs, an everyday opening for each lesson and definitions at first use. Every drawing and lab was inspected at phone and desktop widths.
- Human subject-matter expert approval — pending.
