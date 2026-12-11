# Batch 16 · Space & Distributed Intelligence

Batch 16 registers five courses in the existing Space Systems & Orbital Mechanics, Computer Systems, Embedded & Networking, and Artificial Intelligence & Data Systems domains. The catalog grows from 75 to **80 registered courses**, 1,964 to **2,191 lessons**, and 1,521 to **1,750 scored assessments**. Ten reservations remain in Batches 17 and 18. [Preflight](preflight.md) · [Roadmap](../course-roadmap.md#batch-16--space--distributed-intelligence)

| Course | Groups | Units | Lessons | Figures | Labs | Lab placements | Assessments |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Space Mission Operations & Ground Systems | 5 | 11 | 45 | 15 | 11 | 11 | 46 |
| Spacecraft Systems Engineering | 6 | 12 | 58 | 17 | 11 | 16 | 57 |
| Space Environment & Space Weather | 4 | 12 | 49 | 24 | 5 | 13 | 50 |
| Edge Computing & IoT Architecture | 4 | 10 | 46 | 12 | 8 | 15 | 47 |
| Agentic Design Patterns & Workflow Engineering | 3 | 6 | 29 | 6 | 4 | 11 | 29 |
| **Batch 16** | **22** | **51** | **227** | **74** | **39** | **66** | **229** |

Labs count unique registered IDs. Placements include lessons that use a different view or initial conditions. The assessments comprise 173 lesson checks, 51 unit reviews and five capstones. The five courses contain 368 scored questions and 247 revealable practice questions.

## Curriculum and provenance

| Course | Main outcomes | Deferred specialist topics |
| --- | --- | --- |
| [Space Mission Operations](../space-mission-operations-ground-systems-course-plan.md) | Plan a Larkspur Operations science day, schedule stations, quantify contacts and resources, interpret telemetry, rehearse anomaly recovery and close down the mission. | Optical ground networks, long-light-time operations and formal planning solvers. |
| [Spacecraft Systems](../spacecraft-systems-engineering-course-plan.md) | Translate the Larkspur Concept science goal into spacecraft requirements. Balance structure, power, thermal, pointing, data and general propulsion budgets, then defend the integrated design. | Launcher-specific load qualification, multi-node thermal correlation and attitude estimation filters. |
| [Space Environment](../space-environment-space-weather-course-plan.md) | Trace solar and geomagnetic drivers, compare particle and radiation exposure, estimate drag and evaluate the Kittiwake orbit trade and environmental evidence. | Planetary and crew environments, full radiation transport and space-weather data assimilation. |
| [Edge Computing](../edge-computing-iot-architecture-course-plan.md) | Allocate sensing and computing across Alder Basin nodes, gateways and cloud services. Quantify latency, power, capacity and data loss, then design reconciliation and defensive fleet recovery. | Telecom-specific edge platforms, on-device training and deterministic Ethernet. |
| [Agentic Workflows](../agentic-design-patterns-workflow-engineering-course-plan.md) | Coordinate research, implementation and review of the synthetic watershed analysis workflow with bounded tools, context, checkpoints, approvals and verification records. | Product-specific framework internals, model training, robotics and statistical release assurance. |

Each plan identifies its two curriculum benchmarks, mapped lesson IDs, sources inspected, verification witnesses and excluded topics. The course materials cite primary standards and research where the lesson relies on them. The separate 600 km Larkspur Operations and 550 km Larkspur Concept cases have their own spacecraft budgets. Kittiwake and the ground and software cases use synthetic observations or inputs with stated model limits. [Verification register](verification.md) · [Independent numerical review](reviews/space-and-edge-models.md)

## Provider and visual ownership

Codex/Sol coordinated the five courses, authored Agentic Workflows, and owned the registry and integrated acceptance. Claude Opus 5.5 developed the initial plans and model work for the two spacecraft courses, Space Environment and Edge Computing. Its usage limit interrupted all four workstreams. Integration retained seven planning and model commits and the working drafts, then resumed each course in an isolated Codex/Sol checkout. Gemini 4 Neon led the visual design, independently recomputed the early model witnesses and reviewed the completed courses. Gemini's provider reported the high thought-level variant. [Visual specification](visual-design.md)

Figures use text, strokes and shapes to distinguish observed or supplied data, model estimates and engineering decision thresholds. Lab interfaces pair native controls with accessible graphics or status readouts and exact-value tables. Examples state the assumptions behind a curve, interval or threshold. The bus figure lets a reader isolate electrical, data or physical paths. The application keeps its shared lesson and media architecture, and the new course modules own their lesson text, pure models and lazy media.

## Independent review and resolutions

| Review | Integrated changes |
| --- | --- |
| [Shared space and Edge model review](reviews/space-and-edge-models.md) | Centred trend bounds, net recorder accounting, bounded battery and slew models, consistent coupled power paths, continuous atmospheric decay, defensible shielding and outage data semantics. |
| [Space Mission Operations](reviews/space-mission-operations.md) | Restored all ten schedule bars, separated unserved requests, aligned recorder prose with the model and improved practice outcomes, figures, preparation and answer choices. |
| [Spacecraft Systems](reviews/spacecraft-systems.md) | Connected the common-cause slider to the model, wired the composite ultimate-strength comparison, explained the link ledger and corrected overloaded labels, source attribution and distractors. |
| [Space Environment](reviews/space-environment.md) | Fixed standoff and belt figure geometry, surfaced three standoff estimates, corrected first use and source references, and aligned equations and figure placement. |
| [Edge Computing](reviews/edge-computing.md) | Corrected state and feedback paths, clarified device energy and outage estimates, and improved terminology, inputs, citations and assessment validity. |
| [Agentic Workflows](reviews/agentic-workflows.md) | Added model witnesses and boundary checks, clarified tool approval and durable recovery, made all four labs interactive with accessible feedback, and aligned lesson outcomes, references and answer choices. |

Mission Operations and Edge Computing use assessment revision 2 for questions revised during candidate review. Course, lesson and assessment IDs remain stable. A test for each course verifies that candidate scores from the earlier revision are refreshed while lesson completion and resume positions are retained.

## Maintainability review

All 227 lesson IDs appear in the five curriculum plans. The route audit checked 1,311 inline course references and verified the prerequisite direction in the generated catalog index for all five courses. Course manifests remain importable in Node and reuse the existing lazy JSX, assessment and progress interfaces. The registry and its publication fixture preserve the earlier entry points. Course-specific styles and models stay in their course directories.

The compatibility replay compared the 75-course baseline against the 80-course candidate and preserved all 1,964 earlier lesson IDs, 2,993 bookmarks and 1,521 assessment revisions and grading keys. It loaded the earlier guest completion, resume and score records. PostgreSQL-backed validation checks account isolation and learning-path persistence. [Compatibility tool](../batch-06/compare-catalogs.mjs)

The frozen application candidate at `08445f53` passed 908 Node tests using fresh local PostgreSQL databases, TypeScript checking and the production Vite build. It passed four account and learning-path browser tests and all three runtime smoke cases for Node, the private Worker and the public Worker. The build retains the baseline warnings about bundle size and dependency directives.

## Desktop acceptance

The new-course production matrix passed 74 checks in Chromium and 74 in WebKit. It opens the five courses through their regular routes at 1280 CSS px in both themes and checks preparation, search, question reveals, scoring and reload, each lesson and its media, glossary and diagram focus, capstones, and the reference and sources pages. Targeted cases also operate the Agentic approval and recovery controls, download its worked examples, and test the spacecraft pointing and resource trade cases.

The full development-server Chromium regression passed all 925 tests on the same frozen checkout. It includes the previously published lesson, catalog and platform browser routes. Node 26.14.0 and Playwright 1.65.2 ran the local validation.

## Mobile acceptance

The same reading and media routes are exercised at 320 CSS px in both themes. Phone-profile touch cases change and reset an input in each course. The shared application navigation checks exercise the 390 px catalog and legacy domain routes.

## Adversarial UI testing

The acceptance matrix uses 200% root text and reduced motion. It opens all 66 lab placements in both themes at 320 and 1280 CSS px, visits control boundaries, checks finite readouts and document width, and exercises focus, table disclosure, keyboard scrolling and reset. A forced lab import failure in each course leaves the lesson navigable, allows completion and restores the lab on reload with the saved completion intact.

An axe-core 4.10.3 audit found zero automated WCAG A/AA violations in 264 lab placements across the two viewport widths and two themes. A separate geometry check found no text extending outside the SVG bounds of the 74 static figures at 320 px. Playwright Firefox on this machine exits while setting up its temporary profile. The eight existing WebKit failures in guest review, curator tools, equation layout and the Technical Project Management ledger reproduced on the baseline and the initial 80-course candidate. [Baseline evidence](preflight.md#baseline-validation)

## Computational lab performance

The production probe visits each lab from a fresh overview. Route time includes loading the lesson and its first controls. Input time runs from the input event through two animation frames, with up to six changes per lab. Desktop uses Chromium at 1280 CSS px. The phone-width probe uses 320 CSS px with 4× CPU throttling. These are local browser timings. [Repeatable probe](../batch-15/measure-labs.mjs)

| Course | Desktop route median / max (ms) | Desktop input median / max (ms) | Phone-width route median / max (ms) | Phone-width input median / max (ms) |
| --- | ---: | ---: | ---: | ---: |
| Mission Operations | 334 / 346 | 23 / 35 | 451 / 570 | 19 / 64 |
| Spacecraft Systems | 328 / 826 | 23 / 36 | 470 / 610 | 19 / 48 |
| Space Environment | 334 / 823 | 21 / 33 | 428 / 448 | 23 / 41 |
| Edge Computing | 335 / 827 | 22 / 38 | 419 / 434 | 10 / 35 |
| Agentic Workflows | 564 / 813 | 23 / 29 | 405 / 438 | 21 / 32 |

The pass-link calculation had the longest observed throttled input-to-paint time at 64 ms. Another browser run shared the machine during the probe, and route timings include asset and browser startup variability.

The models use bundled fixtures and run on input changes with bounded time steps, sample counts or fixture sizes. The environmental uncertainty lab samples 160 synthetic scenarios at a time. Its atmosphere model reads a fixed density table. The shared responsive axes disconnect their observer on unmount.

## Catalog scalability

The landing catalog currently reads the lesson manifests from its entry module. Lesson media, lab calculations and source documents load through separate routes. The most expensive first lesson loads also fetch existing Markdown and equation assets. Edge Computing uses one lazy module for its views. Mission Operations groups the eleven labs into three lazy modules. Spacecraft, Space Environment and Agentic Workflows load their main labs separately. [Catalog probe](../batches-11-14/measure-catalog.mjs)

The paired five-load probe measured 3,489,304 bytes of initial gzip JavaScript at 75 courses and 3,737,637 bytes at 80 courses. The increase was 248,333 bytes (7.1%). Median time to a visible catalog card was 290 ms and 282 ms respectively. The observed timing ranges overlap. Opening the Radar lab added about 45.1 KB of gzip JavaScript in both builds.

## Retrospective

The isolated plans and model commits preserved research and case parameters across the provider handoffs. Checking the early model witnesses before reviewing the rendered lessons found disagreements that arithmetic alone could miss. A pure station schedule can be correct while the chart fails to join display labels to station identifiers. The combined development build also caught duplicate React keys that the separate production fixtures had missed. Keep branch-local browser runs for rapid feedback and retain a frozen integrated build for comparisons.

Review a lesson's first-use definitions, assessment choices and worked assumptions alongside the plots that use them. The next batch should carry each course's quantitative witnesses into the learner route as visible acceptance criteria, and continue tracking the entry bundle as the catalog grows.

## Cross-course paths

- Study orbit geometry in Orbital Mechanics and sizing in Spacecraft Systems before scheduling a pass in Mission Operations. Use Space Environment to decide which environmental assumptions or limits matter for the procedure. Keep the three case vehicles' parameter sets distinct.
- Follow Embedded Systems and Messaging Protocols into Edge Computing. Use Distributed Systems to explain which measurement and configuration changes survive retries, then use Observability to define field recovery evidence.
- Follow Generative AI, Software Architecture and Distributed Systems into Agentic Workflows. Use the scored capstone's execution traces and fixtures as preparation for AI Evaluation, Assurance & Reliability after its registration.

## Human subject-matter review

| Course | Evidence for independent human review |
| --- | --- |
| Mission Operations | Contact and link assumptions, telemetry time and limit conventions, procedure authority, recorder and battery margins, and recovery decision evidence. |
| Spacecraft Systems | Subsystem allocations, design environments, structural and thermal simplifications, success criteria and spacecraft qualification evidence. |
| Space Environment | Particle, atmosphere and shielding approximations, time and orbit dependence, forecast uncertainty, and applicability of environmental requirements. |
| Edge Computing | Site-specific network, energy and storage measurements, data retention and reconciliation semantics, and signed-update recovery on hardware. |
| Agentic Workflows | Decision authority, fixture representativeness, evidence provenance, concurrency, and durable effects under interruption. |

Human subject-matter approval, screen-reader review and physical-device sign-off remain open. The published science sources and synthetic test witnesses support instruction. Mission, fleet and release decisions require their own observed evidence and applicable procedures.
