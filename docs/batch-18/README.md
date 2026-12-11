# Batch 18 · Specialized Computational Engineering

Batch 18 registers the last five courses in the authorised expansion. Fieldbook grows from 85 to **90 registered courses**, 2,335 to **2,464 lessons**, 1,869 to **1,980 scored assessments**, and 541 to **569 individual labs**. The existing disciplines and published identifiers carry forward. The authorised roadmap has zero remaining reservations. [Roadmap](../course-roadmap.md#batch-18--specialized-computational-engineering) · [Preflight](preflight.md)

| Course | Groups | Units | Lessons | Figures | Labs | Lab placements | Assessments | Scored items | Revealable practice |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Knowledge Graphs & Semantic Engineering | 3 | 6 | 25 | 6 | 3 | 7 | 8 | 22 | 33 |
| Scientific Machine Learning & Physics-Informed Modeling | 3 | 6 | 25 | 5 | 5 | 7 | 23 | 40 | 16 |
| AI Evaluation, Assurance & Reliability | 3 | 6 | 24 | 4 | 7 | 11 | 25 | 43 | 18 |
| Satellite Navigation & Precision Timing | 3 | 6 | 25 | 8 | 4 | 8 | 25 | 42 | 37 |
| Materials Characterization & Failure Analysis | 3 | 7 | 30 | 7 | 9 | 9 | 30 | 52 | 44 |
| **Batch 18** | **15** | **31** | **129** | **30** | **28** | **42** | **111** | **199** | **148** |

There are 75 lesson checks, 31 unit reviews and five capstones. Five Scientific ML figures occupy four lesson routes. Lab placements count lesson uses of the registered media.

## Curriculum and provenance

| Course | Case and methods | Deferred specialist topics |
| --- | --- | --- |
| [Knowledge Graphs](../knowledge-graphs-semantic-engineering-course-plan.md) | Trace a station requirement through an asset, simulation, measured test and its reports. Compare graph representations, vocabularies, queries, entailment, validation, provenance, entity resolution and retrieval quality. | Full reasoner internals, distributed query internals, production-scale identity resolution and deployed generation. |
| [Scientific ML](../scientific-machine-learning-physics-informed-modeling-course-plan.md) | Use a synthetic cooling instrument to compare analytical and numerical baselines, learned surrogates, residual and boundary evidence, inverse estimates and learned operators. | Large-scale training and deployment, multidimensional validation campaigns and general solver optimization. |
| [AI Evaluation](../ai-evaluation-assurance-reliability-course-plan.md) | Freeze the evidence for an engineering assistant and evaluate retrieval, claim support, calibration, trace completion, human and model ratings, repeated trials and release gates. | Live service probing, offensive workflow methods, model training and operational release authority. |
| [Satellite Navigation](../satellite-navigation-precision-timing-course-plan.md) | Compare synthetic civilian pseudoranges and clock offsets, solve a bounded positioning problem, interpret correction, time transfer and holdover evidence, and make a station decision. | Signal synthesis or interference operations, certified integrity processing, full live receiver implementation and survey campaign qualification. |
| [Materials Characterization](../materials-characterization-failure-analysis-course-plan.md) | Choose complementary measurements and compare alternative failure histories. The synthetic lab cases cover inspection, microscopy, diffraction, spectroscopy, mechanical and thermal response, censoring and evidence-based qualification. | Operating hazardous instruments, certification procedures and production material allowables. |

The course plans map every approved topic, the entry skills and two independent curricular anchors per course. Source and experimental records state their edition or version, inspected location and limits. RDFLib, pySHACL, Apache Jena and Neo4j reproduced the recorded graph examples. Scientific ML includes two runnable Python examples. The civilian navigation models use published specifications and synthetic observations. The tensile lesson distinguishes its measured NIST AM Bench T3 comparison from the browser's synthetic test. [Verification register](verification.md)

## Visual and architectural decisions

An independent Codex design session established the shared illustration and lab contract when Claude and Gemini were within their reported quota windows. Codex authors delivered the five courses in separate worktrees. The figures use shape, labels and line style to distinguish a recorded observation, a reference, a fitted implementation and a decision limit. The lab controls have labelled native equivalents and exact values. The navigation and materials figures use the implemented case and its declared geometry. [Visual design](visual-design.md)

The integration registers five modules in existing disciplines and removes their old catalog reservations. Course-local pure models support lazy course media via the existing StaticFigure, LabCard and PlotKit components. The touch acceptance helper now waits for a lazy control to exist before deciding which input type to exercise. A delayed import of the Materials optical lab reproduced the old selection race.

## Independent reviews and resolutions

| Review | Repairs integrated before acceptance |
| --- | --- |
| [Knowledge Graphs](reviews/knowledge-graphs.md) | Both query projections exclude the otherwise matching clogged-filter run. The capstone now supplies versioned evidence for the two audit dates and a fixed retrieval scenario. The revision lab explains the path-depth gate and exports the selected projection. The desktop figure spans the concept grid, and narrow relationship labels wrap. |
| [Scientific ML](reviews/scientific-machine-learning.md) | The neural fit reports the two shared endpoint coordinates and separately checks residuals on fresh coordinates. The operator benchmark uses two test starts absent from training. The lab labels the exact surrogate boundary once and retains identifiable amplitude at time zero. The capstone routes out-of-scope starts to the solver before calculating assigned cost. |
| [AI Evaluation](reviews/ai-evaluation.md) | The lesson, packet and lab share the RQ-01 scope, relevance set and rubric. The capstone names the versions and provenance of its release evidence. Explicit refusal, zero observed effects, and unavailable observations give distinct outcomes. Corrected assessment keys and figure reading order. |
| [Satellite Navigation](reviews/satellite-navigation.md) | The capstone gives the local release rule and keeps the resolved memo in a closed practice disclosure. The repeated survey remains provisional under the stated missing evidence. The course derives the inconsistent fit and dilution values, and reports why a timing update is withheld. |
| [Materials Characterization](reviews/materials-characterization.md) | Withdrawing the original scan removes the mapped area comparison while the second pre-load observation survives. The dossier now reveals load records before post-test evidence. Corrected tensile scoring and clarified what the radiographic and coincident ultrasonic indications establish. |

All five reviews were run by separate Codex sessions during the reported provider quota windows. AI Evaluation uses assessment revision 2. The revised Materials tensile check and capstone also use revision 2. Earlier scores on those revisions remain historical while lesson progress and existing IDs carry forward. References and protocol versions are pinned in the owning course plans. Human subject-matter approval remains pending.

## Integrated checks

The frozen application revision `e74f9de6` passed all 1,002 Node tests with dedicated local PostgreSQL databases, typecheck and the Vite production build. The build reports the existing chunk-size and dependency-directive warnings. Replay against the 85-course build preserved 2,335 earlier lesson IDs, 3,497 bookmark routes and 1,869 assessment definitions and revisions. The original 75-course baseline also passed with 1,964 lesson IDs, 2,993 bookmarks and 1,521 assessments. [Replay script](../batch-06/compare-catalogs.mjs)

Four database-backed platform browser cases and the Node, private Worker and public Worker HTTP smoke tests passed. The browser cases covered guest transfer, curated learning-path progress, account isolation and an unavailable session lookup. The curriculum scan resolved 24 overview preparation links and 57 in-lesson links across 47 distinct routes. It found no Batch 18 peer prerequisite links or unresolved assessed routes.

### Desktop and mobile acceptance

All 1,128 cases in the repository-wide Chromium suite passed. Chromium and WebKit each passed all 92 scoped production cases. The tests covered registered course entry, search, lesson preparation, scoring and reload, Sources and Reference, worked practice and every lab route. At 1,280 and 320 CSS px, both themes exercised keyboard control, 200% root text, figure focus, exact-value tables and reset. Phone profiles exercised touch emulation where relevant. The tests verified that failed media imports leave lesson practice usable and recover after reload with saved completion intact. Local Firefox failed during profile initialization, as it did at the prior checkpoint.

The initial hosted Chromium run timed out during assessment reload in Engineering Ethics and while waiting for the retried Materials diffraction lab. Engineering Ethics now checks each assessment in its own browser case at 320 CSS px. The Materials test waits for a successful module response before checking the restored control. Injecting 5.7 seconds of response latency reproduced both original failures locally. All six follow-up cases passed with the same delay and the original learner assertions. All 32 cases in the two affected Chromium specs passed in a separate run with four workers.

A subsequent hosted run timed out waiting for a landing-page plot to repaint after changing the theme. A 320 by 500 CSS px local probe reproduced the stale pixels when the plot was outside the viewport. The test now scrolls the plot into view before checking its pixels. All 11 landing cases passed, including the 320 by 800 CSS px theme case. The short-viewport probe passed eight repetitions. A separate hosted shard stopped during runner setup when an Ubuntu package mirror returned HTTP 403.

Another run hit the same lab retry race in Satellite Navigation and exhausted one timeout across the Scientific ML course walkthrough and assessment reloads. The five Batch 18 recovery tests share a wait for the retried module and still verify the restored learner controls. Scientific ML now checks course navigation, each unit, sources and each scored result in separate cases. Delaying the lab response by 5.7 seconds and the Scientific ML document requests by 8 seconds reproduced the original failures. All 11 follow-up cases passed with the same delays, and all 101 Batch 18 Chromium cases passed with four workers.

### Adversarial UI and sources

The automated audit found zero scoped WCAG A/AA violations in 168 lab scans and zero visible SVG labels outside their figures in 120 checks. No audited lesson widened the document at either test width. The cleanup check visited all 28 labs and confirmed release of 21 observed plot resize registrations across 15 labs when leaving the lesson route. The other labs created no tracked plot registration.

The automated link probe received successful responses for 99 of 110 distinct lesson-source targets. Four publishers restricted the command-line probe, and seven connections timed out or did not complete. The course plans and reviews record inspected versions and alternate catalogue, indexed or document views. The unavailable direct BeiDou connection and Stanford textbook endpoints are recorded as access limits. [Verification register](verification.md)

## Computational lab performance

The production probe opened each of the 28 labs from a fresh course overview, confirmed a new media request, and sampled the first native control through two browser animation frames after input. Each setup produced 153 input samples. [Lab measurement script](../batch-15/measure-labs.mjs)

| Chromium setup | Route to ready, median (range) | Input to paint, median / p95 / max |
| --- | ---: | ---: |
| 1,280 CSS px | 817 ms (319–847) | 25 / 31 / 37 ms |
| 320 CSS px, 4× CPU throttling | 398 ms (385–426) | 18 / 34 / 39 ms |

The lab routes added 185,760–499,078 decoded bytes, including shared lesson rendering and equations where used. Desktop route readings fell into two bands at 319–350 ms and 816–847 ms. Route readings include asset loading and the automation’s waits for controls. The input samples measure a separate interval and apply to the tested control and fixture states. These are local Chromium observations on an Apple M5 Pro.

## Catalog loading

| Frozen build | Initial JavaScript, gzip | Time to first catalog card, median (range) | Extra Radar lab JavaScript, gzip |
| --- | ---: | ---: | ---: |
| Batch 17, 85 courses with the hosted follow-up | 3,921,673 bytes | 230 ms (229–248) | 45,116 bytes |
| Batch 18, 90 courses | 4,097,025 bytes | 238 ms (238–248) | 45,096 bytes |

Five fresh Chromium contexts per build measured the first catalog card at 1,280 CSS px on a local Apple M5 Pro. Initial JavaScript grew by 175,352 compressed bytes (4.5%). The production asset inventory grew from 757 to 813 files and from 19,639,052 to 20,502,253 decoded bytes. The largest entry is 12,011,283 bytes decoded. Lesson manifests account for most of the entry. Figures, lab modules and Sources load when opened. The observed startup times overlap, and the same existing Radar lab fetched about 45 kB of additional compressed JavaScript at both checkpoints. [Catalog measurement script](../batches-11-14/measure-catalog.mjs)

## Cross-course routes and retrospective

- Requirements Engineering and Digital Engineering & MBSE supply the station requirements and evidence relationships. Knowledge Graphs represents them and traces their provenance. AI Evaluation uses the resulting references and traces to evaluate the engineering assistant.
- Numerical Methods and CFD provide numerical baselines. Instrumentation supplies the measured quantities, uncertainty and calibration. Scientific ML adds model comparisons that can compare accuracy, cost and physical constraints under the same conditions.
- Orbital Mechanics supports satellite geometry, Communications supports observations, Coordinate Systems supports frames and epochs, and Sensor Fusion supports independent checks. Satellite Navigation combines those foundations with the station timing evidence.
- Advanced Materials follows specimen and manufactured properties to a selection. Materials Characterization investigates what the measured response, location, damage or specimen establishes and preserves competing failure hypotheses.

The reviews uncovered evidence problems even where the calculations reproduced. A graph query admitted a run with the right flow but the wrong test condition. A surrogate example reused training coordinates at the endpoints. The materials capstone discarded a surviving observation when an earlier scan was withdrawn. The final checks exercise those cases through the learner-facing routes and runnable examples. A deliberate delay in the lazy import also exposed a timing assumption in the shared touch test.

## Human subject-matter review

Human approval remains pending for semantic inference and knowledge representation, physical numerical methods and learned model evidence, probabilistic evaluation and assurance, civilian positioning and timing, and materials measurement and failure decisions. Browser emulation is the mobile test evidence. Physical device and screen-reader user trials remain separate.
