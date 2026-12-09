# Batches 11–14 preflight

The integration branch `course/batches-11-14` starts at the fetched `origin/main` commit `cb85ead3` (PR 87). Local `main` pointed to Batch 10 at `24a48679`, four commits behind. The workspace already held the unrelated untracked OpenUI evaluation. It remains outside this expansion. There were no tracked local edits.

The target registry contains **54 courses and 1,340 lessons**. These counts match the Batch 10 completion report. The catalog also exposes 1,200 scored assessments. The expansion protects the identifiers in the frozen target and retains every historical entry in the published-ID compatibility fixture. The 16 proposed courses each have a distinct scope. The roadmap already had 11 reservations. This change adds five for Batch 11.

The [Batch 6 retrospective](../batch-06/README.md#retrospective-and-suggested-batch-7-priorities), [Batch 7 lessons learned](../batch-07/README.md#retrospective), [Batch 8 report](../batch-08/README.md), [Batch 9 report](../batch-09/README.md), and [Batch 10 retrospective](../batch-10/README.md#retrospective-and-batch-11-priorities) informed preflight. Each author records source editions, prerequisite skills at first use, a sequenced outline before prose, and testable assumptions. Independent review checks whether the lab controls produce the contrast the learner is asked to observe. All courses use synthetic or appropriately licensed examples.

## Course boundaries

| Batch | Course | Existing preparation and ownership boundary |
| --- | --- | --- |
| 11 | Computer Architecture | Computer Architecture owns instruction execution and hardware behaviour. Linux owns process and virtual-memory policy. Embedded, Concurrency, HPC and Software Performance own system use and measurement. |
| 11 | Programming Languages & Compiler Engineering | Algorithms supplies data structures and graphs. Architecture supplies interface and invariant reasoning. Compiler Engineering owns language implementation and toolchain contracts. |
| 11 | Antenna & Microwave Engineering | RF supplies fields, line and matching fundamentals. Communications supplies the link and receiver context. The new course owns antenna trade-offs, microwave networks and measurement. |
| 11 | Mechanical Engineering & Materials Science | Physics supplies forces and motion. Numerical Methods and VV&A supply solver and evidence concepts. The new course owns load paths, structural behaviour and material selection. |
| 11 | Digital Image & Signal Compression | DSP supplies sampling and spectral intuition. Communications supplies entropy and channel context. Image Processing supplies pixel and acquisition vocabulary. Compression owns representation, reconstruction and format decisions. |
| 12 | Kubernetes & Orchestration | Containerization owns packaging, images and isolation. Cloud Architecture owns infrastructure topology. Kubernetes owns declarative cluster operation and recovery. |
| 12 | Software Modernization | Architecture owns system boundaries. Testing and DevSecOps own their general practices. Modernization owns sequencing evidence and evolving live systems. |
| 12 | Engineering Economics | Mathematics supplies exponentials and Statistics supplies uncertainty. The course owns time-based cost comparisons and economic decision inputs. |
| 12 | Risk Management & Decision Analysis | Statistics owns probability mechanics. Systems Engineering owns broader lifecycle context. The course owns structuring and testing quantitative decisions under uncertainty. |
| 12 | Root Cause Analysis | Observability and Testing supply evidence gathering and instrumentation. Risk Management owns prospective risk. Root Cause Analysis owns retrospective causal claims, corrective actions and effectiveness checks. |
| 13 | Technical Project Management | Systems and Requirements Engineering supply scope constraints. Risk Management and Economics supply uncertainty and cost. Project Management owns execution and project recovery. |
| 13 | Engineering Process & CMMI | Systems Engineering supplies lifecycle context. Project Management owns an individual project's execution. The new course owns organisation-level process improvement and public CMMI terminology. |
| 13 | Technical Writing & Communication | Architecture and Systems Engineering supply example artefacts. The new course owns audience, writing, communication and review decisions. |
| 14 | Technical Leadership | Project Management and Technical Communication supply coordination tools. Technical Leadership owns engineering direction, mentoring and influence. |
| 14 | People Management for Engineers | Technical Leadership supplies engineering-decision context. People Management owns manager duties and employment-related team processes. |
| 14 | Engineering Ethics | Systems Engineering, Security and VV&A supply examples of obligations and evidence. Ethics owns reasoning when duties and interests conflict. Earlier leadership material can link to it in lesson text. |

## Validation setup

`npm test`, `npm run typecheck`, `npm run build` and Playwright follow the [README](../../README.md#develop-and-validate). The baseline uses Node 26.14.0, Playwright 1.65.2 and a disposable local PostgreSQL 17 instance with dedicated test databases. No local app credentials or deployed systems are used. Browser tests include full Chromium and WebKit runs. A frozen production build supplies the catalog bundle comparison. The first concurrent WebKit attempt encountered a Vite process lock. A separate configured WebKit process with Vite’s documented lock bypass started successfully. The initial live-checkout Chromium run overlapped with roadmap edits and exposed a landing test’s dependence on one backlog item and a hard-coded result count. The frozen run supplies the baseline. A 320 px account-header focus failure from the live run did not reproduce in the frozen Chromium run.

| Baseline check | Result |
| --- | --- |
| Node with local PostgreSQL | 615 passed, 0 skipped |
| Type checking | Passed |
| Production build | Passed. Catalog entry 7,747.51 kB minified and 2,611.59 kB gzip. Vite reported its existing large-entry warning. |
| Chromium, frozen source | 541 of 541 passed |
| WebKit, frozen source | 533 of 541 passed. The eight baseline failures cover signed-in feedback, guest-import focus, five curator controls cases, and radio activation in the 320 px equation legend. |

The frozen compatibility replay covers 2,116 bookmarks and 1,200 saved assessments across all 54 original courses. The baseline also passed the four PostgreSQL-backed Chromium platform tests and all three runtime smoke checks. The local Worker smoke requires an explicit PostgreSQL username in its URL.

Run `node docs/batches-11-14/measure-catalog.mjs <baseline-dist> <candidate-dist>` to compare local gzip transfer and cold catalog timings. The probe uses a loopback static server, five fresh Chromium contexts per build, a 1,280 px viewport and guest mode. It times the first visible catalog card, then counts additional JavaScript required to open the Radar pulse lab. Node zlib reports a different compressed size from the Vite reporter. Use within-method comparisons. On one trial set the baseline entry was 2,588,621 bytes with Node gzip, initial catalog JavaScript was 2,669,978 bytes, additional Radar JavaScript was 44,663 bytes, and median time to the first catalog card was 203 ms. Timing on this host is sensitive to background browser runs.

Run the platform checks on fresh test databases at each gate. A preliminary expanded-catalog run reused the identity database after baseline checks and hit leftover account records. The same test on fresh databases passed.
