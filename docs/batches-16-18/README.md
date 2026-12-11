# Fieldbook technical course expansion · Batches 16–18

The expansion registers all 15 authorised additions and reaches **90 courses, 2,464 lessons, 1,980 scored assessments and 569 individual labs**. Fieldbook retains the existing discipline organization and the published identifiers from the 75-course starting point. The expansion leaves zero authorised reservations. [Roadmap](../course-roadmap.md#future-technical-course-backlog)

| Checkpoint | Registered courses | Lessons | Scored assessments | Individual labs | Remaining authorised reservations |
| --- | ---: | ---: | ---: | ---: | ---: |
| Batch 15 baseline | 75 | 1,964 | 1,521 | 470 | 15 |
| [Batch 16 · Space & Distributed Intelligence](../batch-16/README.md) | 80 | 2,191 | 1,750 | 509 | 10 |
| [Batch 17 · Advanced Physical Engineering](../batch-17/README.md) | 85 | 2,335 | 1,869 | 541 | 5 |
| [Batch 18 · Specialized Computational Engineering](../batch-18/README.md) | 90 | 2,464 | 1,980 | 569 | 0 |

| Additions | Groups | Units | Lessons | Figures | Individual labs | Lab placements | Scored assessments | Scored items | Revealable practice |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Batch 16 | 22 | 51 | 227 | 74 | 39 | 66 | 229 | 368 | 247 |
| Batch 17 | 16 | 32 | 144 | 45 | 32 | 49 | 119 | 198 | 156 |
| Batch 18 | 15 | 31 | 129 | 30 | 28 | 42 | 111 | 199 | 148 |
| **Total** | **53** | **114** | **500** | **149** | **99** | **157** | **459** | **765** | **551** |

## Curriculum, sources and independent review

| Batch | Delivered scope and engineering evidence |
| --- | --- |
| 16 | Civilian mission planning and ground operations, vehicle and environment engineering, disconnected edge operation, and bounded agent workflows. The two Larkspur scenarios use separate vehicle and orbit assumptions. The reviewed fixtures exercise contact scheduling, spacecraft and environmental limits, outage recovery, and durable effects. [Coverage, sources and review dispositions](../batch-16/README.md#curriculum-and-provenance) |
| 17 | Still-water loads and stability, continuum flow and numerical discretization, emerging material performance, optical models, and traceable measurement. Cases distinguish finite-angle hydrostatics, an analytical pipe result and external observations, specimen evidence and part claims, virtual photonics, and paired calibration. [Coverage, sources and review dispositions](../batch-17/README.md#curriculum-and-evidence) |
| 18 | Semantic representation and query, learned physical models, probabilistic evaluation, civilian navigation and timing, and evidence-based materials investigation. The examples distinguish graph entailment from validation, a point holdout from a whole-run split, fixture evidence from release claims, residuals from integrity evidence, and an indication from a dated failure. [Coverage, sources and review dispositions](../batch-18/README.md#curriculum-and-provenance) |

Each batch report links the owning curriculum plan, source map, reproducible witnesses, independent technical and instructional review, resolved findings and deferred topics for all five courses. Human subject-matter approval is pending for all 15 courses. The examples and trials retain their stated synthetic, measured, inferred, or modelled provenance.

## Ownership and engineering changes

Codex/Sol integrated all three checkpoints. Claude produced four early Batch 16 plans and model drafts before hitting its usage limit. Codex recovered those workstreams and completed implementation. Gemini led Batch 16 and 17 visual design and performed independent reviews. Separate Codex reviewers completed two Batch 17 reviews after Gemini reached quota. Batch 18 started inside the reported Claude and Gemini quota windows. Separate Codex sessions handled design, authorship and independent reviews there. The batch reports identify the review and resolution evidence.

The changes reuse the existing catalog, lesson, plot, disclosure, source and progress interfaces. Course-local pure models drive lazy media and reproducible assessment fixtures. The app keeps the established theme and device layouts. Registration moved the 15 reserved IDs into their assigned domains. Shared integration work addressed catalog membership, route tests, and test reliability for lazy media.

## Integrated validation

| Checkpoint | PostgreSQL-backed Node | Full Chromium | Focused production Chromium / WebKit | Automated lab scans with zero violations |
| --- | ---: | ---: | ---: | ---: |
| Batch 16 | 908 | 925 | 74 / 74 | 264 |
| Batch 17 | 958 | 1,030 | 90 / 90 | 196 |
| Batch 18 | 1,002 | 1,128 | 92 / 92 | 168 |

Type checking and the production build passed at each frozen checkpoint. The Node, private Worker and public Worker runtime checks exercise the same lesson catalog. The local account checks cover guest transfer, saved learning paths, access isolation and recovery after a failed session lookup. The final replay compared the expansion with both the 85-course checkpoint and the original 75-course catalog.

## Catalog transfer and computational labs

| Checkpoint | Initial JavaScript, gzip |
| --- | ---: |
| Batch 15 baseline | 3,489,304 bytes |
| Batch 16 | 3,737,637 bytes |
| Batch 17 | 3,921,633 bytes |
| Batch 18 | 4,097,025 bytes |

Lesson manifests contribute to the initial entry. Course figures, labs and Sources load on demand. In the final paired probe, the 85-course build with its hosted follow-up transferred 3,921,673 compressed bytes. The 90-course build added 175,352 bytes (4.5%). Median time to the first catalog card moved from 230 to 238 ms, with overlapping ranges. Across 28 Batch 18 labs, input-to-paint p95 was 31 ms at 1,280 CSS px and 34 ms at 320 CSS px with 4× CPU throttling. The per-batch reports record the matching fixture and browser assumptions. [Catalog probe](../batches-11-14/measure-catalog.mjs) · [Lab probe](../batch-15/measure-labs.mjs)

## Cross-course routes

- Study spacecraft architecture and exposure alongside orbital geometry before planning operations. Satellite Navigation adds receiver observation models and civilian timing evidence. Each case has its own geometry, inputs and limits.
- Follow Embedded Systems and distributed state into Edge Computing, then use Agentic Design Patterns to study bounded workflows. Knowledge Graphs provides semantic representation and evidence retrieval. AI Evaluation studies the evidence, statistics, oversight and decision criteria required to assess the workflow.
- Hydrostatics supplies static equilibrium. CFD adds flow conservation and discretization. Instrumentation supplies calibration and uncertainty for observations. Scientific ML makes a constrained comparison against conventional solvers and matched measurements.
- Advanced Materials connects emerging structure and performance with practical selection. Materials Characterization tests what a measurement can establish and uses complementary evidence to investigate failure. Photonics supplies a foundation for optical measurement.

## Retrospective and remaining limits

The five isolated workstreams per batch protected case assumptions and shared app files across provider handoffs. Running a model witness through the lesson, plot and assessment together found issues invisible to arithmetic alone. A station schedule computed correctly while its rendering dropped all bars. A correct finite-volume solution had a scored sign ambiguity. A graph query kept a run at the correct flow measured under the wrong condition. Source maps, pre-registered numeric cases, visible learner feedback and independent review all helped catch different failure modes.

The production entry is growing as the catalog grows. Continue to measure compressed startup and lazy-route payloads using comparable conditions. The build still emits chunk-size and dependency-directive warnings. Local Firefox failed during profile initialization. Historical WebKit failures outside the new-course suites reproduced before the expansion. The new-course tests use phone emulation. Physical devices, screen-reader user validation, and human approval remain separate assessment needs.
