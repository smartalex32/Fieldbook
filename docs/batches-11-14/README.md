# Fieldbook course expansion report

The integration branch started with 54 registered courses. Batches 11–14 added 16 courses, reaching **70 registered courses**, 1,758 lessons and 1,362 scored assessments. The 20 future proposals await authorization and bring the conditional catalog projection to 90. [Preflight and original baseline](preflight.md) · [Course roadmap](../course-roadmap.md)

| Batch | Integrated status | Courses added | Catalog count at this stage | Evidence |
| --- | --- | ---: | ---: | --- |
| 11 · Advanced Engineering | Release gate complete. Independent AI review and disposition complete. | 5 | 59 | [Batch 11 report](../batch-11/README.md) |
| 12 · Infrastructure & Engineering Analysis | Release gate complete. Independent AI review and disposition complete. | 5 | 64 | [Batch 12 report](../batch-12/README.md) |
| 13 · Engineering Execution | Release gate complete. Independent AI review and disposition complete. | 3 | 67 | [Batch 13 report](../batch-13/README.md) |
| 14 · Engineering Leadership | Release gate complete. Independent AI review and disposition complete. | 3 | 70 | [Batch 14 report](../batch-14/README.md) |

| Integrated additions | Groups | Units | Lessons | Figures or placements | Labs | Scored assessments | Scored questions | Glossary entries |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Batch 11 | 17 | 43 | 196 | 51 | 38 | 82 | 194 | 364 |
| Batch 12 | 15 | 31 | 124 | 24 | 19 | 48 | 128 | 170 |
| Batch 13 | 7 | 12 | 48 | 11 | 6 | 15 | 44 | 81 |
| Batch 14 | 9 | 14 | 50 | 10 | 5 | 17 | 52 | 76 |
| **Total additions** | **48** | **100** | **418** | **96** | **68** | **162** | **418** | **691** |

The batch reports give per-course counts. Batch 11 counts figure placements. Batch 12 counts 24 rendered figures at 23 lesson placements. Batches 13 and 14 have one figure per placement. The expansion adds 56 optional preparation routes.

## Registry baseline and course evidence

The original checkout contained 1,340 lessons and 1,200 scored assessments. The final comparison verified course and lesson IDs and replayed saved records from four frozen checkpoints. It preserved 2,116 original bookmarks, 2,380 from Batch 11, 2,560 from Batch 12 and 2,635 from Batch 13. The final catalog includes 2,714 bookmarked routes. Where review changes an unpublished assessment substantially, its stable ID and incremented revision record which draft scores are superseded.

The batch reports give course-level counts, prerequisite preparations, curriculum maps, deferred topics and reviewed worked examples. They link independent checks to the implemented corrections and distinguish source sections directly consulted from the scope inferred from public publisher inventories.

The documentation-only backlog commit reserves 20 distinct IDs in provisional Batches 15–18 and records prerequisite recommendations, dependencies, overlap boundaries and ten optional learning paths. All dependencies resolve to a current course or another reservation. The upcoming-course parser returns the same results with and without that section, so these proposals stay outside the app catalog. [Future backlog](../course-roadmap.md#future-technical-course-backlog) · [Provider guidance](../course-agent-brief.md#provider-roles-and-handoff)

## Provider and design continuity

Gemini established the Batch 11 visual direction and validated the first compression review. Claude began architecture and course implementation for four Batch 11 courses. Codex/Sol coordinated the expansion and completed those implementations when Claude reached its limit. Separate Codex sessions finished independent reviews when Gemini reached its limit. Batches 12–14 extended the archived design in Codex-led development and review workstreams. The durable specifications cover responsive plots, non-color labels, keyboard controls, reduced motion and exact values in accessible tables. [Batch 11 visual contract](../batch-11/visual-design.md) · [Batch 12 visual direction](../batch-12/visual-design.md) · [Batch 13 visual direction](../batch-13/visual-design.md) · [Batch 14 visual direction](../batch-14/visual-design.md)

## Validation boundaries

All four release gates passed type checking, production builds and PostgreSQL-backed Node suites. The final gate passed 768 Node checks without skips, all 766 Chromium regression tests, four account and learning-path browser checks and three HTTP runtime smoke checks. The batch reports give the Chromium and WebKit production results, desktop and mobile matrices, and separate the eight legacy WebKit failures from intermittent results and course defects. [Original baseline](preflight.md#validation-setup) · [Final integrated checks](../batch-14/README.md#integrated-checkpoints)

The final loopback measurements show 3,250,070 B of initial compressed JavaScript at 70 courses, up 80,848 B from Batch 13 and 580,092 B from the original catalog. The additional payload for the existing Radar lab measured 45,100 B. The final median first-card time was 200 ms across five fresh Chromium contexts. [Catalog performance results](../batch-14/README.md#catalog-performance) · [Measurement probe](measure-catalog.mjs)

Independent AI review is separate from human subject-matter approval. Human experts still need to assess the courses' disciplinary assumptions, model scope, examples and learner evidence. Physical-device and screen-reader sign-off remains open. The course plans identify where field measurements or production evidence are necessary to carry a model into an operational decision.

## Plain-English publication review

On 9 December 2026, Codex and Claude Opus 5.5 reviewed the 16 courses added in this release against the [plain-English publication check](../course-expectations.md#before-publication). We read the lessons in course order from their stated preparation, from the first unit introductions through the advanced lessons and assessments. We revised 341 of the 418 lessons. Counts include changes to shared explanations that appear in more than one lesson.

| Course | Lessons reviewed | Lessons revised |
| --- | ---: | ---: |
| Antenna & Microwave Engineering | 45 | 40 |
| Computer Architecture | 41 | 36 |
| Digital Image & Signal Compression | 20 | 15 |
| Mechanical Engineering & Materials Science | 47 | 38 |
| Programming Languages & Compiler Engineering | 43 | 35 |
| Engineering Economics | 28 | 26 |
| Kubernetes & Orchestration | 30 | 27 |
| Risk Management & Decision Analysis | 15 | 15 |
| Root Cause Analysis | 26 | 25 |
| Software Modernization | 25 | 25 |
| Engineering Process & CMMI | 16 | 10 |
| Technical Project Management | 18 | 14 |
| Technical Writing & Communication | 14 | 6 |
| Engineering Ethics | 15 | 8 |
| People Management for Engineers | 21 | 14 |
| Technical Leadership | 14 | 7 |
| **Total** | **418** | **341** |

We expanded abbreviations and defined technical terms where learners need them. Worked examples now show intermediate steps where the original text jumped to a result. The risk course shows how the two load groups contribute 18% and 7% to the overall interruption rate. The economics course shows when the station pays for a renewal and when it receives a sale credit. The software modernization course explains why equal replies can still hide a different number of saved records.

Claude Sonnet 5.5 independently reviewed the Kubernetes, Software Modernization, Engineering Economics and Root Cause Analysis changes. It recalculated changed examples and checked assessment keys, prerequisites and figure headings. We applied its wording corrections, including the conditions for creating a storage volume, the labels for the pump replacement amounts and the limits of a simulator refinement check. Human subject-matter approval remains pending as recorded for the original release.

## Optional cross-course paths

- Computer Architecture, Embedded Systems and Software Performance Engineering form a hardware-to-application performance sequence. Add Concurrency and HPC for execution and memory scaling.
- RF Engineering and Digital Signal Processing supply preparation for Communications Engineering, Antenna & Microwave Engineering, Radar and compression. Work through a received-signal example from propagation and matching through reconstruction and measurement quality.
- Physics, Mechanical Engineering & Materials Science, Numerical Methods and VV&A support structural modelling and qualification. Root Cause Analysis extends the sequence to a disputed calculation or test result.
- Containerization leads into Kubernetes and Observability. Software Testing, Software Modernization and Root Cause Analysis support evidence-led change and recovery in that environment.
- Systems Engineering supplies feasibility and interface constraints for Engineering Economics and Risk Management & Decision Analysis. The combined sequence leads from comparable cost ledgers to choices under uncertain consequences.
- Requirements Engineering leads into Technical Writing & Communication and Technical Project Management. Engineering Process & CMMI extends that work to versioned evidence, local process choices and defensible improvement decisions.
- Technical Writing & Communication, Software Architecture and Technical Project Management support Technical Leadership. People Management applies coaching and delegation to a manager's separate duties. Engineering Ethics adds an accountable decision record when a release has public consequences.

## Retrospectives

Batch 11 preserved completed work through provider handoffs by separating course files, shared integration, model witnesses and design specifications. Independent reviews showed where numerical or media outputs need to match the quantity named in an exercise. The course plans and review dispositions make those checks reproducible. [Batch 11 retrospective](../batch-11/README.md#retrospective)

Batch 12 distinguished observed evidence from configured assumptions in simulated rollout and investigation exercises. Freezing the site and test checkout together prevented course-link changes from invalidating long-running browser assertions. Exact route comparisons caught duplicate nonblocking preparation destinations. [Batch 12 retrospective](../batch-12/README.md#retrospective)

Batch 13 used direct capstone entry to check that learners could reach every decision input. Testing the visible heading after natural Tab entry exposed issues that simple scroll-offset assertions missed. The resulting focus correction is shared across all three course ledgers. [Batch 13 retrospective](../batch-13/README.md#retrospective)

Batch 14 made decision authority part of the evidence checked by learners. Blocking a lab import showed that the failure could prevent access to unrelated lesson work. The shared recovery boundary and its browser tests now cover that case. [Batch 14 retrospective](../batch-14/README.md#retrospective)
