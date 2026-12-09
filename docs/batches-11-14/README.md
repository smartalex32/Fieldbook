# Fieldbook course expansion report

The integration branch started with 54 registered courses. Batch 11 closed its release gate at 59 courses, and Batch 12 closed its gate at 64 courses. All three Batch 13 courses are registered, bringing the current count to **67**. The three remaining authorized courses in Batch 14 bring the target to **70**. The 20 future proposals await authorization. [Preflight and original baseline](preflight.md) · [Course roadmap](../course-roadmap.md)

| Batch | Integrated status | Courses added | Catalog count at this stage | Evidence |
| --- | --- | ---: | ---: | --- |
| 11 · Advanced Engineering | Release gate complete. Independent AI review and disposition complete. | 5 | 59 | [Batch 11 report](../batch-11/README.md) |
| 12 · Infrastructure & Engineering Analysis | Release gate complete. Independent AI review and disposition complete. | 5 | 64 | [Batch 12 report](../batch-12/README.md) |
| 13 · Engineering Execution | Registered. Independent review and release checks underway. | 3 | 67 | [Batch 13 report](../batch-13/README.md) |
| 14 · Engineering Leadership | Authorized, awaiting the Batch 13 gate. | 3 planned | 70 projected | [Roadmap](../course-roadmap.md#engineering-management-and-professional-development) |

## Registry baseline and course evidence

The original checkout contained 1,340 lessons and 1,200 scored assessments. Published course and lesson identifiers remain the compatibility baseline. The expansion verifies that original bookmarks resolve to the same lesson, overview, reference, sources or assessment. Saved assessment and progress records are replayed against the frozen source. Batch 11 carried forward 2,116 original bookmarks and 1,200 original assessments. Batch 12 additionally checks the 59-course checkpoint with 2,380 bookmarks and 1,282 assessments. Where a new unpublished assessment changes substantially during review, its ID remains stable and the revision records why its earlier draft score no longer counts.

The batch reports give course-level counts, prerequisite preparations, curriculum maps, deferred topics and reviewed worked examples. They link independent checks to the implemented corrections and distinguish source sections directly consulted from the scope inferred from public publisher inventories.

## Provider and design continuity

Gemini established the Batch 11 visual direction and validated the first compression review. Claude began architecture and course implementation for four Batch 11 courses. Codex/Sol coordinated the expansion and completed those implementations when Claude reached its limit. Separate Codex sessions finished independent reviews when Gemini reached its limit. Batch 12 extended the archived design in Codex-led development and review workstreams. The durable specifications cover responsive plots, non-color labels, keyboard controls, reduced motion and exact values in accessible tables. [Batch 11 visual contract](../batch-11/visual-design.md) · [Batch 12 visual direction](../batch-12/visual-design.md)

## Validation boundaries

The build, Node checks, production Chromium and WebKit course runs, catalog and account flows, and Node and Worker runtime smoke checks provide the integrated evidence. The reports identify legacy WebKit failures separately from transient results and course defects. Local performance measurements compare compressed initial catalog JavaScript and the additional payload for an existing Radar lab with the frozen prior builds. Timing samples use fresh browser contexts and record when other activity shared the host. [Measurement probe](measure-catalog.mjs)

Independent AI review is separate from human subject-matter approval. Human experts still need to assess the courses' disciplinary assumptions, model scope, examples and learner evidence. Physical-device and screen-reader sign-off remains open. The course plans identify where field measurements or production evidence are necessary to carry a model into an operational decision.

## Optional cross-course paths

- Computer Architecture, Embedded Systems and Software Performance Engineering form a hardware-to-application performance sequence. Add Concurrency and HPC for execution and memory scaling.
- RF Engineering and Digital Signal Processing supply preparation for Communications Engineering, Antenna & Microwave Engineering, Radar and compression. Work through a received-signal example from propagation and matching through reconstruction and measurement quality.
- Physics, Mechanical Engineering & Materials Science, Numerical Methods and VV&A support structural modelling and qualification. Root Cause Analysis extends the sequence to a disputed calculation or test result.
- Containerization leads into Kubernetes and Observability. Software Testing, Software Modernization and Root Cause Analysis support evidence-led change and recovery in that environment.
- Systems Engineering supplies feasibility and interface constraints for Engineering Economics and Risk Management & Decision Analysis. The combined sequence leads from comparable cost ledgers to choices under uncertain consequences.

## Retrospectives

Batch 11 preserved completed work through provider handoffs by separating course files, shared integration, model witnesses and design specifications. Independent reviews showed where numerical or media outputs need to match the quantity named in an exercise. The course plans and review dispositions make those checks reproducible. [Batch 11 retrospective](../batch-11/README.md#retrospective)

Batch 12 distinguished observed evidence from configured assumptions in simulated rollout and investigation exercises. Freezing the site and test checkout together prevented course-link changes from invalidating long-running browser assertions. Exact route comparisons caught duplicate nonblocking preparation destinations. [Batch 12 retrospective](../batch-12/README.md#retrospective)
