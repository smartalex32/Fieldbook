# Batch 9 course expansion

Integration branch `fieldbook/batch-09` · 7 December 2026

## Integrated courses

All five courses are registered on the integration branch. Each has a source-backed plan, glossary, reference sheet, cumulative unit assessments and a capstone. The count includes 37 opening readings across 37 units, of which 36 were added in the final integration pass. Figures and labs count distinct assets rather than the routes that reuse them.

| Course and plan | Groups | Units | Lessons | Figures | Labs | Scored items |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Physics for Engineers](../physics-for-engineers-course-plan.md) | 3 | 8 | 35 | 15 | 8 | 28 |
| [Computer Vision & Image Processing](../computer-vision-image-processing-course-plan.md) | 3 | 8 | 39 | 6 | 10 | 50 |
| [Secure Software Engineering](../secure-software-engineering-course-plan.md) | 3 | 6 | 24 | 1 | 5 | 34 |
| [Infrastructure & Cloud Architecture](../infrastructure-cloud-architecture-course-plan.md) | 3 | 7 | 28 | 7 | 5 | 38 |
| [Data Visualization & Analysis](../data-visualization-analysis-course-plan.md) | 3 | 8 | 31 | 4 | 7 | 26 |
| **Batch total** | **15** | **37** | **157** | **33** | **35** | **176** |

The 176 questions appear in 123 scored checks, unit reviews and capstones. The resulting catalog has **49 courses and 1,156 lessons**. The [lesson concept maps](lesson-flow.md) use the established Sensors & Aerospace sequence. Each unit connects plain-language intuition and staged preparation to practice. Its first practice lesson links back to that introduction. There are no prerequisite cycles involving the five new courses. Physics links to Numerical Methods from its simulation introduction and offers Electrical Engineering as further study in the waves unit. The prior courses retain their IDs and routes. The compatibility replay preserved 999 pre-existing lesson IDs and checked 1,649 bookmark and 1,019 saved assessment record cases.

| Course | Coverage and depth boundary |
| --- | --- |
| Physics | Mechanics, fluids, heat, waves, introductory modern physics, modelling and measurement. Full numerical fluid solvers, advanced quantum derivations and specialist circuit, optics and orbital calculations are outside this scope. |
| Computer Vision | Pixel fidelity, filtering and segmentation, calibrated geometry, learned predictors and operational validation. Derivations of larger multi-view solvers, full training runs, generative rendering and clinical qualification are deferred. |
| Secure Software | Threat modelling, defensive input and state contracts, tenant-aware identity, supply chain and release evidence, triage and maintenance. Production identity, service integrations and restricted-environment certification use deployment-specific evidence. |
| Infrastructure | Hosts, storage, cloud service and network boundaries, infrastructure deployment, availability, cost and specialised computing. Provider-specific operating procedures, detailed cluster administration and procurement are deferred. |
| Data Visualization | Data quality, interpreted statistics, scientific encodings, linked dashboards, uncertainty and reproducible figures. Statistical inference proofs, rendering internals and processing infrastructure belong to the neighbouring courses. |

## Independent review and orchestration

Codex/Sol handled integration, catalog architecture, the test baseline and final verification. Claude prepared the cross-course research and reviewed the plans independently. Independent implementation reviews used Claude for all five courses. The Physics review moved to Claude after two independent Codex attempts could not start the host command runner or local terminal fallback. Gemini had no confirmed runnable configuration and was omitted from the critical path.

| Isolated Codex workstream | Worker plan and implementation | Independent review and resolution |
| --- | --- | --- |
| Physics | `7971ed9`, `455289e` | Replayed 67 lab cases and checked 15 figures. Added central-force practice and capstone guard-band evidence, clarified synthetic acoustic attenuation and repaired the integration expectation for published prerequisites. [Review](physics-review.md) |
| Computer Vision | `c18d86b`, `3e371bb` through `0cebc3a` | Checked all 50 keys and independently replayed the algorithms. Added lighting-mismatch and cropped-validity cases, corrected the flow readout and inspected the cited paper sections. [Review](computer-vision-review.md) |
| Secure Software | `a90d936`, `3ecfd51` | Checked 1,512 independent access decisions and ten pinned ASVS items. Corrected source mappings, kept the grant model consistent and made the upstream provenance assumption explicit. [Review](secure-software-review.md) |
| Infrastructure | `0169078`, `130dd9d` | Recalculated cost, recovery and capacity and checked 38 keys. Aligned hybrid peak use with the same set of workload and budget constraints as the owned and cloud options. [Review](infrastructure-review.md) |
| Data Visualization | `d041b68`, `9bff9e4` | Checked group composition, aliasing, residuals and intervals. Corrected the contours, separated forecast and observation keys, and gave a cleared brush its own keyboard state. [Review](data-visualization-review.md) |

All five implementation workers wrote plans before authoring and worked in separate checkouts. Course media, sources and models are local files behind the existing manifest and shared components. Shared changes are limited to deferred curriculum search normalisation, manifest validation for optional prose and a small course-authoring helper that inserts readings using the existing `intro` contract.

## Outstanding validation and human review

All five courses have AI technical and instructional reviews. The fixtures are original synthetic inputs. Use human subject-matter review before relying on the materials as approved engineering training. Physics needs field applicability and uncertainty review. Vision needs independent field calibration and held-out performance evidence. Secure Software needs deployed-control evidence and human security review. Infrastructure needs real capacity, failure and cost measurements. Data Visualization needs review of the analysis assumptions and assistive-technology usability. The integrated browser inventory includes desktop and phone emulation, keyboard interaction and automated accessibility checks. Physical devices and screen-reader sessions remain outside the recorded evidence.

## Baseline and research provenance

Batch 9 started from a clean `main` at `bdf1c05`, with 44 courses and 999 lessons. The [preflight](preflight.md) records the frozen PostgreSQL, Chromium and WebKit baseline, the course boundaries, and the lessons reused from earlier batches. The [parallel research brief](research.md) preserves the initial curriculum and candidate sources. Each course has its own source-backed plan, including what the author could inspect, linked preparation, topic-to-lesson mapping, verification cases and deferred specialist content.

A separate reviewer recalculated quantitative cases and identified discrepancies in section references, fixtures and conventions. The [plan review](plan-review.md) records the dispositions. The [verification record](verification.md) gives the integration lead's primary-source and executable checks. Sources that responded to an automated URL check and sources whose contents were inspected are different evidence.

## Integrated validation

| Check | Result |
| --- | --- |
| PostgreSQL-backed Node regression | 546 passed, zero skips. Covers catalog routes and the generated index, local models and reference cases, concept flow and prerequisite cycles. |
| Type checking and production build | Passed. |
| HTTP runtime and authenticated platform browser | Node, private Worker and public Worker smoke checks passed. Four Chromium platform cases passed against a separate PostgreSQL database. |
| Full repository Chromium | 422 of 422 passed. |
| Full repository WebKit | 412 passed on the first run. Seven account and curator cases reproduced on the frozen main branch. The Orbital Mechanics, Containerization and Embedded Systems cases passed on both targeted reruns. |
| Batch 9 production browser | 57 Chromium and 57 WebKit cases, with all 157 lessons at 320 and 1,280 px in both themes. Keyboard progression, content search, links, glossary focus, touch, 200% text, lab boundary behaviour and progress were exercised. |
| Accessibility | 708 Chromium axe-core scans using WCAG A/AA rules with zero remaining violations and 808 tab stops exercised from lab reset. The Secure Software number field initially scrolled under the sticky tabs at 320 px. A focus margin keeps the number field in view, and a plain-language lab note removes the duplicate tooltip that shifted the input behind the tabs. Verified in both engines and themes. |

The repository WebKit baseline failures affect feedback and guest-import focus, curator editor focus and four curator viewports. A timing failure in Orbital Mechanics prompted the test to wait for the completion state before following Next lesson. The two other transient cases occurred while the dev server was rebuilding. The production course checks ran against static builds.

## Catalog startup

Curriculum search now builds and retains normalized text when the learner enters a nonempty search for that course. On the 44-course baseline, the median catalog module import fell from 120 to 85 ms and retained heap after garbage collection fell from 35.25 to 32.67 MB with Node 26.14.0. A first Radar content search took 4.13 ms with the change and returned the same 16 matches. Seven alternating cold loopback Chromium visits per build at 4× CPU throttling and 390 × 844 gave median first contentful paint of 736 ms before and 544 ms after the search change. These are local measurements with the same lesson content and a static guest setup.

The expanded release entry measures 6,633.97 kB uncompressed and 2,252.94 kB gzip, up from 6,097.87 and 2,068.27 kB. The compressed entry grew 8.9% while the lesson count grew 15.7%. A separate seven-run loopback comparison of the expanded catalog measured 524 ms to 396 ms for median catalog first contentful paint and 446 ms to 442 ms for median Radar lesson and lab readiness. In the expanded build the cold move from the catalog to the spatial-filter lesson loaded about 134 kB of additional compressed JavaScript for the lab, controls, Markdown and equations. Source and figure chunks load when opened. These timings are local measurements with an emulated CPU and compressed loopback server. Eager prose remains the main scaling constraint.

## Cross-course learning paths

- **Physical observations.** Review vectors and derivatives in Applied Engineering Mathematics, model a station condition in Physics, then use EO/IR and Computer Vision to separate image formation from calibrated measurements. Learners entering Robotics, GNC or Orbital Mechanics can use the mechanics links directly.
- **Trusted measurement delivery.** Follow Applied Cryptography with Secure Software to specify who can read and change a station record. In Infrastructure, choose where the service and data run. Use Observability to define the evidence that the runtime preserves freshness and recovery objectives.
- **Analytical evidence.** Use Statistics to interpret uncertainty and Data Engineering to understand observation grain and lineage. In Data Visualization, reconcile sensor and simulation records, investigate confounding, and present a defensible report.

The fictional monitoring cases share a scientific setting. Each course supplies its own inputs so learners can open and complete exercises independently.

## Retrospective and recommended Batch 10 priorities

Committing the course plans first made scope and source decisions visible while the implementation worktrees stayed independent. Separating the research brief from primary-source verification caught release notes that had changed since the materials being summarised. Independent calculations exposed undocumented assumptions even when the reported numerical result was correct. A frozen browser baseline distinguished existing WebKit issues from the changes that needed investigation in this batch. The final orientation pass used the earlier ten-course map as an executable structure check. Future plans should place those explanations and point-of-use refreshers in the initial outline. Keep the source inspection status at the same granularity as the lesson citation, and test realistic gates such as a stale reference or a competing use of the same capacity.

Protect catalog startup and navigation as lesson text grows. The course media can load on demand, and the current catalog still sends lesson prose in the initial JavaScript entry. A separate catalog performance study can evaluate moving lesson prose behind course routes while preserving direct links, search, and local and account progress.

1. **Engineering Economics** to extend the infrastructure and renewable-energy trade studies into discounted costs, sensitivity and investment decisions.
2. **Environmental Modeling** to carry physical balances and measurement uncertainty into calibration and validation with environmental data.
3. **Kubernetes & Orchestration** to teach operational cluster deployment, diagnosis and recovery from the architecture decisions introduced here.
4. **Technical Writing & Communication** to build on capstone evidence, reproducible figures and architecture decisions.

Batch 10 remains in the roadmap backlog.
