# Batch 15 · Advanced Sensing & Networks

Batch 15 registers five courses, bringing Fieldbook from 70 to **75 registered courses**, 1,758 to **1,964 lessons**, and 1,362 to **1,521 scored assessments**. The five reserved IDs sit in four existing domains. [Preflight](preflight.md) · [Roadmap](../course-roadmap.md#batch-15--advanced-sensing--networks)

| Course | Status | Groups | Units | Lessons | Figures | Labs | Lab placements | Assessments |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| LiDAR Engineering & Point Cloud Processing | Implemented and registered | 3 | 10 | 43 | 13 | 12 | 27 | 14 |
| Synthetic Aperture Radar (SAR) & Radar Imaging | Implemented and registered | 4 | 9 | 36 | 13 | 9 | 16 | 15 |
| Sonar & Underwater Acoustics | Implemented and registered | 3 | 9 | 36 | 16 | 9 | 15 | 37 |
| Graph Theory & Network Science | Implemented and registered | 3 | 9 | 44 | 12 | 8 | 25 | 45 |
| Messaging Protocols & Event-Driven Architecture | Implemented and registered | 4 | 11 | 47 | 9 | 7 | 7 | 48 |
| **Batch 15** | | **17** | **48** | **206** | **63** | **45** | **90** | **159** |

Figures include the two separately captioned archive observations on one SAR lesson. Labs are unique registered components and placements count the lessons that use them, including different presets. Assessments include 106 lesson checks, 48 unit reviews and five capstones with 277 scored items in total. Unscored transfer practice is part of the lessons.

## Curriculum, coverage and provenance

| Course | Curriculum ownership | Where the evidence lives |
| --- | --- | --- |
| LiDAR Engineering & Point Cloud Processing | Laser measurements, scanner geometry, point processing and validated terrain products. | [Course plan](../lidar-engineering-point-cloud-processing-course-plan.md) |
| Synthetic Aperture Radar (SAR) & Radar Imaging | Civilian coherent satellite imaging, detected and complex products, terrain effects and scientific interpretation. | [Course plan](../synthetic-aperture-radar-imaging-course-plan.md) |
| Sonar & Underwater Acoustics | Sound propagation, acoustic instruments and measurement uncertainty in hydrography and ocean science. | [Course plan](../sonar-underwater-acoustics-course-plan.md) |
| Graph Theory & Network Science | Mathematical graph properties, spectral analysis, generative models, dynamics and inference from empirical networks. | [Course plan](../graph-theory-network-science-course-plan.md) |
| Messaging Protocols & Event-Driven Architecture | Application messaging contracts, protocols, middleware, event processing and recovery. | [Course plan](../messaging-protocols-event-driven-architecture-course-plan.md) |

The plans identify inspected sources, unverified references, excluded or deferred topics, and the exact lesson destinations for their curriculum maps. They explain which facts the case studies take from observations and which values are synthetic or model assumptions. Integration evaluated independent timing, geometry, uncertainty, graph and messaging witnesses. [Technical verification](verification.md)

Wren Hollow is a synthetic forested terrain survey and Kestrel Bay a synthetic coastal hydrography survey. Graph Theory uses synthetic dependencies, grid, and habitat examples. Saltmarsh Bay provides the Messaging sensor, simulation, processing and visualization scenario. The SAR case uses the public Sentinel-1 archive and Copernicus emergency mapping chronology. Its interactive flood image has separately generated, labeled ground truth. [Dataset provenance and hashes](verification.md#public-sar-browse-provenance)

The course plans record the depth boundary for future work. LiDAR treats point-cloud classification, local registration and terrain products, with learned classification and full pose-graph optimization reserved for deeper study. SAR teaches the interpretation of polarimetry and interferometry, with full polarimetric inversion, tomography and detailed focusing implementations left to specialist study. Sonar uses layered rays and civilian hydrographic instruments, with full-wave propagation, seabed inversion and operational uncertainty models left for advanced hydrography. Graph Theory develops mathematical foundations through dynamic network behavior, with signed and overlapping networks, fast spectral solvers and graph transformers left for later study. Messaging compares standard mechanisms and failure contracts, with broker benchmark certification, dedicated event-processing languages and fleet operations left to system-specific work.

## Provider and design ownership

Codex/Sol coordinated course boundaries, owned the registry and shared components, and tested the release. Claude Opus 5.5 prepared the source inventories and curriculum plans in five isolated worktrees. Its usage limit stopped all five runs after planning and model work began. Integration preserved seven planning commits and 20 draft files. Codex/Sol resumed the five course builds in fresh isolated worktrees. The Sonar author handed off a finished course. The LiDAR, SAR, Graph Theory and Messaging runs reached the Codex usage limit, and the integration lead recovered their on-disk implementations and finished integration directly. Gemini led the visual design, delivered the shared specification and independently reviewed the early plans and models. [Visual specification](visual-design.md) · [Early review](reviews/plans-and-models.md)

The figures use Field Paper and Blueprint Dark tokens. Diagrams identify units and reference frames, and use labels, dash patterns or symbols where color encodes distinctions. Labs put native controls before the plots and provide metrics or inspectable tables for numeric values. Raster scenes use bounded two-dimensional canvases and the LiDAR explorer projects its three-dimensional point cloud without a WebGL dependency. The two archive SAR images carry their individual observation dates and sources.

## Technical verification

All seven priority findings from the early review were addressed in the implementations. Graph Theory lists the connected components of a disconnected barbell and withholds an arbitrary spectral bisection. Directed harmonic centrality uses incoming paths. SAR uses relative amplitude in both aperture views and marks foreground terrain in the folded slant interval. Sonar omits a sounding when the ray turns above the bottom and captures the full supported depth range. Messaging applies the physical buffer limit during a post-outage overload and counts subsequent losses. [Early review and reproductions](reviews/plans-and-models.md)

Validated examples include a timed laser pulse and a fixed-correspondence pose, signed SAR phase and a moved phase reference, an independently evaluated UNESCO sound-speed polynomial and a two-layer Snell case, 1,024 labeled five-vertex graph spectra, and 288 queue conservation cases. The checked code examples include two Graph Theory programs, the Messaging replay program, five Java snippets compiled with OpenJDK 21 and four TypeScript snippets checked under strict mode. The SAR browse files match the original archive SHA-256 values. Full calibrated downloads and third-party geospatial processing are part of the learner's capstone workflow. [Technical verification and sources](verification.md)

## Independent review and resolutions

Gemini reviewed all 206 lessons and the five courses' diagrams, models, assessment keys, coverage and capstones. The review notes describe the inspected snapshots, sources, independently reproduced results and runtime limits. Codex applied the findings to the registered courses and reran the affected witnesses.

| Findings | Integrated resolution |
| --- | --- |
| LiDAR LS-1, LS-2, LS-5 | The 1 MHz coarse tone gives a sub-centimetre error at the 51.5 m default. Learners can select 0.1 MHz to see the trade-off and see measured cycle slips. The corridor keeps all 36 pairs and reports a 0.014 m perpendicular residual despite a 2.15 m position error. The terrain opening changes the selected transect as the window grows and rejects out-of-grid points. |
| SAR LS-3, LS-4, LS-6, LS-7 | The Sources view typesets the plan and distinguishes the two archive previews from synthetic rasters. The SAR suite checks lesson order and notation, all model families and browse provenance. A synthetic dry harvested patch supplies false alarms. The capstone brackets both floods and gives an optional 11 May baseline for sensitivity. |
| LiDAR and SAR LS-8 through LS-12 | Invalid-model inputs return unavailable results. The LiDAR plan's lesson refreshers now appear in context. The audit also corrected recovery links, axis labels, figure captions and the written numerical precision. The roof exercise identifies a building return in the bounded teaching scene. |
| Sonar S1 through S5 | A smooth-profile ray integrator bends a horizontal launch through a gradient. A circular-arc reference gives a first bottom contact at 287.3047 m with less than 2 mm error. The Swath lab still uses constant-speed layers for its separate timing and reconstruction problem. Passive motion now has the correct Doppler sign. The diagram's straight grazing ray sets the shadow end, the echo lab supports 200 m, and the temperature control matches the profile. |
| Sonar S6 through S10 | Diagram labels use text contrast and halos. Wide data tables reuse shared focus and keyboard scrolling, and receive sensitivity has a notation entry. The lossless soft-mud reflection null is explained. The lesson checks and unit reviews vary key positions, with clearer prompts and plausible alternatives where reviewed. Learner sources omit contributor paths and use the inspected NOAA Fisheries reference for passive monitoring. |
| Graph Theory and Messaging GM-1 through GM-8 | The Graph capstone now has one valid answer, and a reachability test verifies it. Graph notation renders as mathematics and Markdown keeps MQTT's literal dollar signs. Both courses vary assessment key positions. Graph Theory links to optional lessons at first use and handles empty or small model inputs. Messaging expands first-use terms, rounds the recovery plot endpoint and uses a UTF-8 teaching hash. |

These reviews are AI reviews. Published standards and archival data support the examples, and the simulators illustrate the stated models with controlled inputs. Human subject-matter approval remains open. [LiDAR and SAR review](reviews/lidar-and-sar.md) · [Sonar review](reviews/sonar.md) · [Graph Theory and Messaging review](reviews/graph-and-messaging.md)

## Maintainability review

Course manifests, examples, sources, figures and numerical models live under their five named course directories. Registration is centralized in the existing registry. Models are separate from their React interfaces and lesson-specific media load through the existing lazy routes. The raster scale contrast fix applies inside the shared dark canvas frame, and long glossary buttons can wrap in the shared lesson view.

The compatibility check replayed 70 previously published course IDs, 1,758 lesson IDs, 2,714 bookmark routes and 1,362 scored assessment IDs and grading keys against the frozen baseline. PostgreSQL-backed tests exercised existing progress, account isolation and learning paths. The public and private worker smoke checks and the Node HTTP smoke check passed. [Compatibility tool](../batch-06/compare-catalogs.mjs)

The frozen application candidate at `3c80eafd` passed 831 Node tests against fresh PostgreSQL databases, TypeScript checking, and the production Vite build. All four account and learning-path browser tests passed. The build repeats the baseline warnings for large bundles and bundled module directives.

## Desktop acceptance

The production browser matrix exercises all five courses through their regular routes at 1280 CSS px in both themes. It checks overview and prerequisite navigation, concept search, scored answers, completion and reload, each lesson and its media, glossary and diagram focus, reference and source pages, and both decoded archive images.

The full 831-test Chromium regression passed on the frozen candidate. All 48 Batch 15 checks passed on the production build in both Chromium 159.0.8154.6 and WebKit 27.2. A preview check also operated the LiDAR range lab by keyboard and switched the Sonar refraction lesson to Blueprint Dark without horizontal overflow at 320 px.

## Mobile acceptance

The same reading and media routes are exercised at 320 CSS px in both themes. Touch cases use Chromium's Pixel 7 and WebKit's iPhone 13 profiles. Each case opens a lab from each course, changes a representative control, resets it and checks the document width. The existing Sensors & Aerospace flow also enters the new LiDAR and Sonar courses at 320 and 390 px.

## Adversarial UI testing

At 320 and 1280 CSS px, both themes and 200% root text, the test opens all 90 lab placements, checks control and graphic names, operates sliders with Home and End, changes native selects and toggles, restores defaults, opens tables and checks finite readings, focus and document width. The suite exercises a deliberately failed lazy import and its recovery. Existing account tests cover interrupted sessions and retries without corrupting saved progress.

An axe-core 4.10.3 run on the production build found zero automated WCAG 2.2 A/AA violations in 360 lab placements across the four viewport and theme combinations. Those checks complement the manual and browser interactions. Screen-reader review remains open.

## Computational lab performance

The production probe opens each of the 45 unique labs from a fresh course overview. Route time includes lazy assets, reading and the lab controls becoming available. Control time is measured from a native input change through the next two animation-frame callbacks. It samples up to six changes on the first eligible control per lab. Values are local measurements on an Apple M5 Pro. The mobile column uses a 320 CSS px viewport and Chromium's 4× CPU slowdown. [Repeatable probe](measure-labs.mjs)

| Course | 1280 px route median / max (ms) | 1280 px control median / max (ms) | 320 px 4× route median / max (ms) | 320 px 4× control median / max (ms) |
| --- | ---: | ---: | ---: | ---: |
| LiDAR | 338 / 356 | 18 / 53 | 472 / 522 | 18 / 43 |
| SAR | 343 / 845 | 19 / 34 | 476 / 626 | 16 / 42 |
| Sonar | 351 / 846 | 18 / 39 | 522 / 586 | 20 / 118 |
| Graph Theory | 346 / 365 | 21 / 35 | 448 / 499 | 18 / 34 |
| Messaging | 339 / 359 | 17 / 32 | 444 / 476 | 21 / 34 |

The Sonar ray fan had the highest throttled control time. It uses 61 rays for coverage on a 20 × 10 grid and a fixed upper bound on steps per ray. Only seven paths are rendered. Other bounds include the 20-iteration ICP fit, 64 × 48 SAR flood grid, fixed spectrogram buffers and finite graph and message traces. Labs manage local state, and responsive axes disconnect their resize observers on unmount.

## Catalog scalability

The five-observation cold-load probe measured 3,233,347 bytes of initial compressed JavaScript on the 70-course baseline and 3,477,355 on the 75-course candidate, an increase of 244,008 bytes (7.5%). Median time to the first course card rose from 266 to 322 ms in that local run. The additional Radar lab JavaScript remained about 45 KB. The current catalog includes lesson copy in its entry module, so more courses chiefly increase the initial payload. The batch keeps the current loader and domain design. The SAR browse JPEGs are loaded only where displayed and total about 1.2 MiB. [Catalog probe](../batches-11-14/measure-catalog.mjs)

## Cross-course paths

- Follow [Coordinate Systems](../../src/courses/coordinate-systems-transformations/course.js) and [GIS](../../src/courses/gis/course.js) into LiDAR and SAR. Compare the location and uncertainty of a laser return, a terrain grid cell and an image pixel.
- Follow [Physics](../../src/courses/physics-for-engineers/course.js) and [DSP](../../src/courses/digital-signal-processing/course.js) into Sonar. Compare underwater two-way travel time and refraction with optical ranging, then use GIS to identify the sounding's horizontal and vertical references.
- Study [Algorithms](../../src/courses/algorithms-data-structures/course.js), mathematics and probability before Graph Theory. Continue to [Power Systems](../../src/courses/power-systems-engineering/course.js) or [Distributed Systems](../../src/courses/distributed-systems/course.js) and define what an actual node, link, or load represents before interpreting a network result.
- Follow [Networking](../../src/courses/computer-networking/course.js) and [Distributed Systems](../../src/courses/distributed-systems/course.js) into Messaging. Use the environmental case to compare a sensor's delivery and ordering contract with the model-time rules in [Distributed Simulation](../../src/courses/distributed-simulation/course.js).

## Human subject-matter review

| Course | Evidence for a human reviewer to examine |
| --- | --- |
| LiDAR | Optical receiver and scanner assumptions, field calibration, terrain filtering near archaeological features, and the independence of survey checkpoints. |
| SAR | Sentinel-1 product selection, terrain corrections, phase and displacement sign conventions, coherence interpretation, and flood validation against independent observations. |
| Sonar | Sound-speed model validity, vessel motion and transducer calibration, vertical reference, uncertainty budget and survey-order evidence. |
| Graph Theory | Proof assumptions, degree and path conventions, spectral and stochastic examples, and how each empirical case supports its claims. |
| Messaging | Protocol version and configuration assumptions, ordering and durability under crash and replay, schema compatibility, and the boundary of atomic effects. |

The course models and numerical checks support instruction. Operational measurements and decisions require domain-specific observations, applicable procedures and expert review. Human subject-matter approval and physical-device and screen-reader sign-off remain open.

## Retrospective

The plans and model drafts survived the provider limit because each workstream had a stable course ID, a committed plan, and an isolated checkout. The visual specification stayed with the integration branch and transferred independently of model providers. Taking strong analytical checks from the planned case before reading its implementation exposed differences between instrument precision and actual measurement uncertainty, between geolocation and terrain correction, and between broker acknowledgment and an application effect. These distinctions belong in figure captions and lab readouts as well as in the prose.

The first browser run used the changing integration checkout. Mid-run edits produced stale preparation assertions and development reloads. The release rerun used a frozen checkout. Checking the array of published IDs, running database fixtures on clean schemas, and retaining a fixed build make the regressions reproducible. The realistic archive-photo fixture, long glossary term and dark raster bezel exposed issues that independent model tests could not see.
