# Distributed Simulation course plan

## Audience and scope

The course uses the requested ID, `distributed-simulation`. It assumes the course brief’s STEM audience, particularly software professionals who need to connect, review or operate simulators. Expect basic algebra, SI units and the ability to read a simple program and message trace. Preparation is optional. The course begins with a closed municipal tram rehearsal, progresses to a synthetic grid/charging design and finishes with a synthetic water-transfer experiment and a city study. It uses international English and SI units. The assigned scope and the Georgia Tech and Lawrence Livermore National Laboratory outlines determine the boundaries. The request specifies full delivery, so there is no plan-only checkpoint.

Study time is 366 minutes. The 16 lesson estimates add to 281 minutes and include examples, practice and lab exploration. Eight short unit assessments add roughly 40 minutes and the capstone 45. Every lesson has one scored item and two revealable worked questions. Each unit assessment has two integrative items. The capstone has four closed questions and a separate six-criterion project review.

| Optional Fieldbook preparation | Use and local refresher |
| --- | --- |
| [Modeling & Simulation](../src/courses/modeling-simulation/course.js), `intended-use`, `discrete-events` | Run scope, event queues and model purpose. Foundations reintroduces a run boundary and time-ordered event queue. |
| [Computer Networking](../src/courses/computer-networking/course.js), `latency-and-capacity`, `distributed-delivery`, `diagnosing-a-path` | Network measurements and transport behaviour. Real-time state lessons define one-way delay, packet-delay variation, loss and stale state. |
| [Distributed Systems](distributed-systems-course-plan.md) | Happens-before, logical clocks, partial failure and delivery semantics. The clock and execution lessons define each locally and distinguish execution order from represented time. |
| [Coordinate Systems & Transformations](../src/courses/coordinate-systems-transformations/course.js), `coordinates-and-frames` | Frames and reference conventions. The course introduces origins and axes with a single-track example, then specifies transform direction and vertical datum in model contracts. |
| [Numerical Methods](../src/courses/numerical-methods/course.js) and [Modeling & Simulation](../src/courses/modeling-simulation/course.js) | Solver convergence and step selection. The tank example derives the discrete multiplier and computes a continuous reference from equations in the lesson. |
| [Verification, Validation & Accreditation](../src/courses/verification-validation-accreditation/course.js), `acceptance-and-traceability`, `reproducible-baselines` | Evidence and baseline fitness. The final unit explicitly defines verification, validation and evidence scope. |

The catalog links Distributed Systems as optional preparation. Distributed Systems has no preparation dependency on this course.

## Sources

Public primary sources accessed 3 December 2026. IEEE technical coverage uses public edition records, abstracts and downloadable materials plus working group contributors’ public account. The protocol discussions are architecture and decision guidance. The executable fixtures implement their own coordination.

- Richard M. Fujimoto, *Distributed Simulation Systems*, Proceedings of the 2003 Winter Simulation Conference, pp. 124–134, §§1, 3–5. Distributed and parallel execution, interoperability, synchronisation and historical High Level Architecture (HLA). The 2003 paper supplies concepts, not current HLA edition behaviour. [Author paper](https://www.informs-sim.org/wsc03papers/015.pdf)
- Georgia Tech Professional Education, *Distributed Simulation Fundamentals*, What You Will Learn and Course Content. Independent planning outline for computer and simulation foundations, time and space, interoperability, standards and execution. [Course outline](https://pe.gatech.edu/courses/distributed-simulation-fundamentals)
- Lawrence Livermore National Laboratory, *PDES 2014 Open Course*, lectures 1–2 and 4–10. Independent course outline for partitioning, time, conservative bounds, optimistic synchronisation and performance. [Course outline and lecture materials](https://computing.llnl.gov/projects/pdes-modeling-complex-asynchronous-systems/2014-course)
- NASA, *LVC-DE Simulation Aids UAS in the NAS Integration*. Civil aviation example of live, virtual and constructive elements crossing facility boundaries. [NASA project article](https://www.nasa.gov/aeronautics/lvc-de-simulation-aids-uas-in-the-nas-integration/)
- Leslie Lamport, *Time, Clocks, and the Ordering of Events in a Distributed System*, Communications of the ACM 21(7), July 1978, pp. 558–565. Partial and total ordering, logical clocks and the distinction from physical clocks. [Author copy](https://lamport.azurewebsites.net/pubs/time-clocks.pdf)
- K. Mani Chandy and Jayadev Misra, *Distributed Simulation: A Case Study in Design and Verification of Distributed Programs*, IEEE Transactions on Software Engineering SE-5(5), September 1979, pp. 440–452. Promises about future timestamps, bounds, null messages and waiting cycles. [Paper via LLNL](https://gdo-pdes-course-2014.llnl.gov/attachments/20776356/20906700.pdf)
- David R. Jefferson, *Virtual Time*, ACM Transactions on Programming Languages and Systems 7(3), July 1985, pp. 404–425, §§2–4. Time Warp, cancellations, global virtual time and commitment. [Paper via LLNL](https://gdo-pdes-course-2014.llnl.gov/attachments/20776356/20907222.pdf)
- IEEE 1278.1-2012, *Distributed Interactive Simulation—Application Protocols*, published 19 December 2012, Inactive-Reserved since 30 March 2023. IEEE 1278.2-2015, *Distributed Interactive Simulation (DIS)—Communication Services and Profiles*, published 6 November 2015, Inactive-Reserved since 26 March 2026. The current project records identify P1278.1 and P1278.2 as revision projects. Scope is civilian entity-state exchange and receiver prediction. [Application protocols](https://standards.ieee.org/ieee/400/4949/) · [Services and profiles](https://standards.ieee.org/ieee/1278.2/6202/) · [P1278.1 project](https://standards.ieee.org/ieee/1278.1/10646/) · [P1278.2 project](https://standards.ieee.org/ieee/1278.2/12401/)
- Open-DIS, *Dead Reckoning State Update*, project tutorial. Entity State PDU, owner-selected extrapolation and update policies. [Implementation tutorial](https://github.com/open-dis/dis-tutorial/blob/master/tutorial/V_DIS_Messages/DeadReckoningStateUpdate.md)
- IETF, RFC 768, *User Datagram Protocol*, Introduction, August 1980, and Constantin Demichelis and Philip Chimento, RFC 3393, *IP Packet Delay Variation Metric for IP Performance Metrics*, §§1.2 and 2.7.1, November 2002. Datagram service, packet delay variation and clock uncertainty. [RFC 768](https://datatracker.ietf.org/doc/rfc768/) · [RFC 3393](https://datatracker.ietf.org/doc/html/rfc3393)
- IETF RFC 7679, §3, distinguishes send-to-receive delay from sample age. The U.S. Geological Survey explains stream stage relative to a reference datum and measurement of physical depth. [RFC 7679](https://datatracker.ietf.org/doc/html/rfc7679#section-3) · [USGS stream-gaging guidance](https://pubs.usgs.gov/circ/circ1123/collection.html)
- The active HLA 4 series consists of IEEE 1516-2025, *Framework and Rules*, published 14 May 2025, IEEE 1516.1-2025, *Federate Interface Specification*, published 21 August 2025, and IEEE 1516.2-2025, *Object Model Template Specification*, published 1 August 2025. Public summaries and downloads cover responsibilities, services and model representation. The author checked the published RTI ambassador declarations for create, publish, acquire ownership, regulate, constrain, advance and resign, along with the 2025 XML schemas. [Framework and rules](https://standards.ieee.org/ieee/1516/6687/) · [Federate interface and downloads](https://standards.ieee.org/ieee/1516.1/6688/) · [Object model template and downloads](https://standards.ieee.org/ieee/1018/6689/)
- Björn Möller et al., *A Summary of Technical Updates in HLA 4 (IEEE 1516-2025)*, 2026 Simulation Interoperability Workshop, especially §§2.3–2.5. Working group contributors describe module composition, object and interaction changes and time services. [Contributors’ paper](https://onearc.com/wp-content/uploads/2026/02/SISO_2026_SIW_028.pdf)
- Hierarchical Engine for Large-scale Infrastructure Co-Simulation (HELICS), v3.7.1 release record, and the living HELICS 3.x documentation. The release pins the version context while the guides describe interface registration, broker/core roles, timing and stages. The examples in this course use a standalone coordinator. [Versioned release](https://github.com/GMLC-TDC/HELICS/releases/tag/v3.7.1) · [Timing Configuration](https://docs.helics.org/en/latest/user-guide/fundamental_topics/timing_configuration.html) · [Co-simulation Stages](https://docs.helics.org/en/latest/user-guide/fundamental_topics/stages.html) · [Federate Interface Configuration](https://docs.helics.org/en/latest/user-guide/fundamental_topics/interface_configuration.html)
- Modelica Association Project, *Functional Mock-up Interface Specification*, FMI 3.0.2, §§2.4.3 and 4. Unit metadata and co-simulation component interface. The separate HELICS-FMI project documents FMI 2.0 support for its adapter. [FMI 3.0.2](https://fmi-standard.org/docs/3.0.2/) · [HELICS-FMI project](https://github.com/GMLC-TDC/HELICS-FMI)
- Cláudio Gomes, Casper Thule, Peter Gorm Larsen, Joachim Denil and Hans Vangheluwe, *Co-simulation of Continuous Systems: A Tutorial*, 2018 preprint, §§2–4. Independent solvers, communication points, extrapolation, error, convergence and orchestration. The two-tank fixture and exact solution are original teaching material. [Authors’ preprint](https://arxiv.org/abs/1809.08463)
- OASIS, *MQTT Version 5.0*, 7 March 2019, §§1.2, 4.3 and 4.6. Topic delivery, Quality of Service scope and ordering. [OASIS standard](https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html)
- NASA, *Standard for Models and Simulations*, NASA-STD-7009B, 5 March 2024, §§3, 4.2.3–4.2.7 and 4.3. Credibility, intended use, evidence, verification and validation. Used as technical guidance for engineering judgement. [NASA standard and edition record](https://standards.nasa.gov/standard/NASA/NASA-STD-7009)

## Coverage map

| Topic | Primary reference or curriculum anchor | Lessons and depth |
| --- | --- | --- |
| Distributed computer and simulation paradigms, parallelism, participant roles, live/virtual/constructive and hybrid runs | Georgia Tech fundamentals, Fujimoto §1, NASA LVC | `federation-basics`. Classify run boundaries, operators and model actors. Kernel and device internals are preparation. |
| Federation, publisher/subscriber, middleware, transport versus encoding versus semantics | Georgia Tech interoperability, Fujimoto §3, IEEE 1516.2 | `interoperability-contracts`. Write a state and event contract and trace an update. |
| Time scales, pacing, happens-before and logical counters | Georgia Tech time and space, Lamport, HELICS Timing Configuration | `simulation-clocks`. Compute wall deadlines and distinguish process order from model time. |
| Stepped and event-driven advance, hybrid execution, same-time ordering and partial failure | Georgia Tech time management, LLNL lectures 1–2, Fujimoto §§4–5, FMI §4 | `step-and-event-execution`. Trace updates and choose explicit tie and failure policies. |
| Conservative synchronisation, lookahead, bounds, grants and deadlock | Chandy–Misra, LLNL lectures 4–5 | `conservative-synchronization`. Compute a strict safe horizon and explain why bounds can stop advancing. |
| Optimistic synchronisation, rollback, anti-messages, commitment and in-flight work | Jefferson, LLNL lectures 6–8 | `optimistic-synchronization`. Repair a local trace. Full global virtual time algorithms and proofs are deferred. |
| DIS profile and entities, clock-, network- and model-side effects | IEEE 1278.1 and 1278.2, Open-DIS, IETF RFC 768 and RFC 3393 | `interactive-state-exchange`, `latency-and-dead-reckoning`. Interpret entity-state exchange and compute age and constant-velocity extrapolation. |
| HLA framework, RTI, FOM/SOM, publication/subscription, attribute authority and federation lifecycle | IEEE 1516 series, HLA 4 working group account | `hla-object-models`, `hla-federation-lifecycle`. Sketch shared objects and interactions and specify roles, ownership handover, readiness, order and resign. |
| HELICS values/messages, brokers, requested versus granted times and initial/final exchange | HELICS release and user guide | `helics-time-grants`. Trace one early grant in a feeder/charger run. |
| Model interface, units, origins, axes, vertical datum, solver and exchange step, coupling algorithms and iteration | FMI §§2.4.3, 4, Gomes et al. tutorial | `coupling-and-model-interfaces`, `synthetic-co-simulation`. Define metadata, calculate conversion, compare held exchange and analytic result, and evaluate error, conservation and stability separately. |
| Standards selection and conventional messaging for grid, transport and environment | Georgia Tech standards selection, IEEE, HELICS, OASIS MQTT 5.0 | `architecture-selection`. Develop a four-way choice, an explicit purpose for each exchange and the policies an adapter must preserve. |
| Initialise, replay, shut down and label degraded runs | Georgia Tech execution, HELICS stages, IEEE 1516.1, NASA-STD-7009B | `lifecycle-and-replay`. Record the baseline, nondeterministic inputs, completion policy and oracle. |
| Partitioning, scaling, verification, validation and credibility | LLNL lectures 1–2, 6–7, NASA-STD-7009B | `scaling-and-credibility`. Calculate fan-out, measure equivalent work and explain the limits of synthetic verification. |

## Outline

| Unit | Lesson ID | Observable outcome | Media |
| --- | --- | --- | --- |
| Federation contracts | `federation-basics` | Classify concurrent work and simulation participants | Drawings: one scenario in two programs, three kinds of parallel work, live, virtual and constructive |
| Federation contracts | `interoperability-contracts` | Write a shared state and event contract | Drawings: a stale copy, one number from two origins, state and events. Lab: federation timeline |
| Clock and execution rules | `simulation-clocks` | Read three time coordinates and compute pacing | Drawings: one crossing on two clocks, counters, a pacing line. Lab: pace a run |
| Clock and execution rules | `step-and-event-execution` | Trace stepped, event and hybrid execution | Drawings: poll or event, phase order, three causes of silence. Lab: step or event |
| Time management | `conservative-synchronization` | Calculate safe progress from timestamp bounds | Drawings: one promise, the earliest promise, a null message. Lab: synchronisation window |
| Time management | `optimistic-synchronization` | Restore local state and identify when effects can be released | Drawings: a straggler, a cancelled message, the commit line. Lab: synchronisation window, optimistic start |
| Real-time state exchange | `interactive-state-exchange` | Choose a civilian DIS entity-state profile and document its obligations | Drawings: one report and a guess, reports sent when the guess is wrong. Lab: report threshold |
| Real-time state exchange | `latency-and-dead-reckoning` | Compare age, latency and projected positions | Drawings: age and latency, hold or project, a playout buffer. Lab: latency and loss |
| HLA federation services | `hla-object-models` | Design object and interaction declarations with attribute authority | Drawings: split ownership, object and interaction, a mismatched simulator |
| HLA federation services | `hla-federation-lifecycle` | Plan HLA time roles, ownership and an orderly run | Drawings: a late start, two orders, an ownership handover. Lab: delivery order |
| Co-simulation interfaces | `helics-time-grants` | Respect an early grant and choose an exchange interface | Drawings: broker and cores, an early grant, period and offset. Lab: time grants |
| Co-simulation interfaces | `coupling-and-model-interfaces` | Specify coupling order, units and frame metadata | Drawings: litres or cubic metres, level and datum, old or new values. Lab: coupling loop |
| Experiments and architecture selection | `synthetic-co-simulation` | Interpret reproducible error, stability and conservation results | Drawings: two tanks, first exchange, gap multiplier. Lab: coupling step. Runnable example |
| Experiments and architecture selection | `architecture-selection` | Defend a standards choice for civil or scientific exchange | Drawings: three needs, a repeated reading, a bridge |
| Operations and evidence | `lifecycle-and-replay` | Define initialization, replay and shutdown evidence | Drawings: a default input, one seed in two orders, records still queued. Lab: replay a run |
| Operations and evidence | `scaling-and-credibility` | Measure equivalent work and bound evidence claims | Drawings: message patterns, the critical path, verification and validation. Lab: scale out |

## Labs and example

| Lab | Default and contrast | Scope |
| --- | --- | --- |
| Federation timeline | Paused at the start with no extra delay. Play, or add up to 600 ms of delay, and compare the wall time of receipt with the fixed 5 s stamp. | One writer, no loss, example delays. |
| Pace a run | 2 simulated s per wall s and 0.4 s of work a step, so every step is on time. At 0.7 s of work, second 10 is 2 s late. | Ten equal steps. Lost time is not recovered. |
| Step or event | A 1 s step finds crossings at 2.3, 4.1, 4.8 and 7.5 s at 3, 5, 5 and 8 s. Steps of 0.5 to 4 s. | No transport delay. |
| Synchronisation window | Sender at 9 s with 1 s of lookahead. At 3 s the limit is 12 s, where 10 s is safe and 12 s waits. In optimistic mode, late inputs from 11 to 15 s. | One sender, local work at 10, 12 and 13 s, incoming event first at a tie. No cascaded rollback. |
| Report threshold | A 0.5 m threshold and a 4 s heartbeat. Compare 0.1 to 2 m and 1 to 8 s. | Invented trip of 16.5 m, no delay or loss. |
| Latency and loss | Base delay 120 ms, alternating variation ±20 ms, no loss and render time 450 ms. More variation reorders samples, and a burst loses three. | Shared clocks, 1:1 pacing, 100 ms sampling, steady acceleration. Age above 300 ms is stale. |
| Delivery order | Receive order with the 4 s message 150 ms late gives 3, 5, 4, 6. Time-stamp order holds the later stamps. | The recorder knows which stamps are due. |
| Time grants | Opens before the first message. The charger switches on at 4 s and the feeder is granted 4 s. Refusing early grants makes the feeder 4 s late. | A small coordinator, not HELICS. |
| Coupling loop | 20 kW through 0.2 Ω from 240 V settles in 6 sweeps with old values and 3 with the newest. Above 72 kW no solution exists. | Stops at 0.1 V agreement or 30 sweeps. |
| Coupling step | Compare a 1 s step with 0.5, 4 and 8 s at a 24 s horizon. Check error, conservation and negative depth separately. The chart is fixed at ±4 m. | Equal 1 m² tank areas and linear 0.25 m²/s conductance. One held flow, no dry-tank limit. |
| Replay a run | A default start of 0.8 m, not the recorded 1.2 m, so the alarm at step 11 is never reached. Changing the request order moves it to step 7. | Invented basin with one seeded stream for rain and demand. |
| Scale out | Eight computers writing to all others give a speed-up of 2.2, less than four give. Two neighbours only gives 6.4. | 32 ms of work shared evenly plus 1.5 ms per received message. |

Use Node.js 22 or later. The [model](../src/courses/distributed-simulation/examples/two-tanks.mjs) and [runner](../src/courses/distributed-simulation/examples/run-two-tanks.mjs) are reproduced on the Course sources page. Run from the example directory.

```sh
node run-two-tanks.mjs 1 > baseline.csv
node run-two-tanks.mjs 1 > repeat.csv
diff -u baseline.csv repeat.csv
node run-two-tanks.mjs 0.5 > refined.csv
node run-two-tanks.mjs 4 > marginal.csv
node run-two-tanks.mjs 8 > unstable.csv
```

The error oracle is the largest absolute gap difference over exchange samples. At 1 s it is about 0.236 m; at 0.5 s about 0.103 m. The 4 s trace alternates between +2 and −2 m. The 8 s trace first gives −1 and 5 m depths at 8 s. The 0.5 s case conserves to within 10⁻¹² m³; the 1, 4 and 8 s cases conserve exactly in the fixture. The CSV records the final state at 24 s without a further held-flow interval. This fixture runs in a single process. It checks exchange and numerical behaviour and does not exercise network transports or framework conformance.

## Notation

| Symbol | Meaning | Unit |
| --- | --- | --- |
| t, t₀ | Simulation time and pacing anchor | s |
| w, w₀, wₛ | Monotonic wall render reading, pacing anchor and sample reading | s |
| wₜₐᵣ𝓰ₑₜ, r | Paced wall-clock target and rate | s, simulation s/wall s |
| tᵢ, ℓᵢ, B | Sender’s simulation time, lookahead and lower bound over relevant senders | s |
| xₛ, x̂ | Sample position and projected position | m |
| vₛ, a | Sample velocity and constant actual acceleration | m/s, m/s² |
| h | Coupling communication step | s |
| A, K | Cross-sectional area and flow conductance | m², m²/s |
| zₐ, zᵦ, g | Tank depths and signed depth gap zₐ − zᵦ | m |
| q | Signed flow, positive from A to B | m³/s |
| N | Number of participants in a fan-out comparison | count |

## Deferred and excluded topics

Georgia Tech’s Test and Training Enabling Architecture, detailed simulated-environment design and correlation, tool-specific runtime deployment, certified protocol conformance, wire-format exercises, full global virtual time algorithms, geospatial partitioning algorithms and distributed solver implementation are follow-on material. Weapons and weapon-system applications are excluded.

## Review record

Author review on 3 December 2026 checked the edition records and source boundaries, lesson sequence, worked maths, solved assessment items and fixture assumptions. The 11 focused Node checks passed alongside the complete 178-test Node suite. The standard production build passed, and a production build with temporary in-memory registration compiled the four lazy labs, figures and Sources without changing the registry. Against the same base, temporary registration added 32,427 gzip bytes to the eager entry chunk (928,613 to 961,040 bytes). The course is registered on the Batch 4 integration branch.

Independent AI technical review by Codex Sol on 3 December 2026 checked all 16 lessons, 32 worked answers, 36 scored items, the four models, the CLI and public edition records. Independent checks covered 31 federation delays, 27 synchronisation settings and 81,796 cart settings. The 0.5 s tank run met the 0.15 m sampled gap threshold with a maximum error of 0.102946 m. The 1 s run failed it at 0.235759 m. The lead clarified causal ordering, late-event response, transport latency, stage versus depth, and HLA and HELICS timing. A separate local C smoke test against the published HELICS 3.7.1 binary received a 0.25 s grant and a 12 kW sample in response to a 2 s request. Clause-level and cross-vendor RTI conformance were outside the review. Independent AI instructional review by Claude Sonnet on 3 December 2026 checked all lesson sequences, assessments, examples and labs, and both courses’ time conventions. The revisions distinguish monotonic elapsed time from calendar timestamps, state the capstone and assessment inputs explicitly, and connect time roles and lookahead to practice. Human subject-matter expert approval is pending.
