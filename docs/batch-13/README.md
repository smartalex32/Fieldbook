# Batch 13 integration report

Engineering Execution adds three courses to the closed Batch 12 checkpoint at `1e148d1`. The registration checkpoint at `2e59c18` contains **67 courses, 1,708 lessons and 1,345 scored assessments**. Release validation follows the independent review and disposition for each course. [Batch 12 release evidence](../batch-12/README.md) · [Course roadmap](../course-roadmap.md#engineering-management-and-professional-development)

## Course ownership and preparation

| Course | Lesson boundaries and registered preparation |
| --- | --- |
| `technical-project-management` | Requirements Engineering supplies verifiable scope, and Risk Management & Decision Analysis supplies prospective risk framing. Project Management owns work breakdown, estimates, executable schedules, capacity, earned-value evidence and recovery. Optional preparation links to `requirements-engineering/req-verification-validation-acceptance` and `risk-management-decision-analysis/identify-and-record-risks`. |
| `engineering-process-cmmi` | Systems Engineering supplies change control, Software Testing supplies quality claims, and DevSecOps supplies versioned release evidence. The new course owns organisational process architecture, tailoring, evaluation and improvement. Optional preparation links to `systems-engineering/configuration-change`, `software-testing-quality-engineering/quality-claims` and `devsecops-ci-cd/release-evidence`. |
| `technical-writing-communication` | Architecture supplies design reasoning and ADR context. Technical Writing & Communication owns how to structure, revise and deliver an artifact for a particular audience. Optional preparation links to `requirements-engineering/req-iso29148-gtwr-quality` and `probability-statistics-data-analysis/variation-and-uncertainty`. |

## Provider assignments and release evidence

Three Codex/Sol authors worked in separate worktrees while Claude and Gemini were quota-limited. Three separate Codex/Sol reviewers examine the registered work independently of the authors. The integration owner maintains the registry, prerequisite links and shared fixtures. Course plans record the source inventories, coverage maps, preparation sequence, assumptions and case witnesses. [Batch 13 visual and interaction direction](visual-design.md)

## Registration progress

| Course | Groups | Units | Lessons | Figures | Labs | Scored assessments | Scored items | Glossary terms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Technical Project Management](../technical-project-management-course-plan.md) | 2 | 4 | 18 | 5 | 3 | 5 | 17 | 28 |
| [Engineering Process & CMMI](../engineering-process-cmmi-course-plan.md) | 3 | 4 | 16 | 3 | 2 | 5 | 14 | 32 |
| [Technical Writing & Communication](../technical-writing-communication-course-plan.md) | 2 | 4 | 14 | 3 | 1 | 5 | 13 | 21 |
| **Batch 13** | **7** | **12** | **48** | **11** | **6** | **15** | **44** | **81** |

The batch includes 12 unit assessments, three capstones and 72 worked practice prompts. Its three original cases follow the Birch pilot's schedule and recovery, the Tarn service's process evidence and the Parkline qualification decision.

The first registration checkpoint `c566315f` preserved all 2,560 bookmark routes and 1,330 assessments from Batch 12. Type checking, the production build, 740 database-backed Node tests, four account and learning-path browser checks, and three HTTP runtime checks passed.

All 14 production course browser checks passed in Chromium and WebKit, covering 320 and 1,280 px, both themes, 200% root text, keyboard and emulated touch. The scored and manual progress flows passed on reload. All 12 lab-scoped axe scans fit their viewport and returned zero findings.

The Technical Project Management review located two defects outside those initial automated checks. Natural Tab entry could hide ledger headers under the sticky navigation. The capstone also needed an explicit approval sequence and fallback booking assumption. Integration corrected both and clarified earned-value equation legends, PERT bounds and the reporting boundary for completion credit. [Independent review and disposition](reviews/technical-project-management.md#implementation-disposition)

The frozen `d61b32c7` checkpoint with all three registrations and the Birch fixes passed type checking, the production build, 750 database-backed Node tests, four account and learning-path browser checks and three HTTP runtime checks. The 46 production checks passed across Chromium and WebKit. All 24 lab-scoped axe scans at desktop and mobile widths in both themes fit the viewport and returned zero findings. The rendered inventory confirmed all 11 figures.

The full development Chromium suite passed all 728 cases at the three-course registration checkpoint `2e59c18`. It passed all 729 cases after the shared figure and ledger changes at `f5f7e24a`. The author’s earlier isolated Parkline run recorded one interrupted navigation in Sensor Fusion that passed twice on retry. The independent Tarn reviewer stopped a redundant full run after 323 passes and found a local Firefox profile-folder startup error.

Engineering Process & CMMI now shows the reviewer's candidate decision separately from approval of an alternate recording channel. The ledger distinguishes confirmed rejection from missing acceptance evidence. The capstone links directly to the process and tailoring records. Both tables share the Birch focus correction and expose readable control labels at enlarged text sizes. Pilot feedback correctly reports a 15-point gain and a five-point margin. The course uses public CMMI terminology and original Tarn artifacts. Publisher review of the public-source usage and human subject-matter review remain open. [Independent review and disposition](reviews/engineering-process-cmmi.md#implementation-disposition)

Technical Writing & Communication links the five original Parkline records from the capstone. Its worked method fixes replay conditions and the timing reference, and its proposal assigns a separate freshness check with a limit and coverage agreed before testing. The lab and seven worked examples pair the original and revised passages when space permits. The shared figure viewer supports keyboard panning, and the Parkline ledger keeps its caption visible under sticky navigation. [Independent review and disposition](reviews/technical-writing-communication.md#integration-disposition-for-case-and-comparison-content)

## Final release validation

| Check at `08d5e7ec` | Result |
| --- | --- |
| Type checking and production build | Passed. Vite reported its bundle size and dependency directive warnings. |
| Node with disposable PostgreSQL | 750 passed, with no skips. |
| Production course browser suite | 64 passed, 32 each in Chromium and WebKit. Covered 320 and 1,280 px, both themes, enlarged text, keyboard focus and scrolling, touch emulation, scored results, course progress and capstone entry. The revision lab comparison also covered 390 px. |
| Platform browser and HTTP smoke checks | Four account and path cases and three runtime checks passed. |
| Final accessibility scans | All 24 lab scans fit their viewports and returned zero findings. The earlier zoom correction also passed eight modal scans. |
| Shared dialog regressions | The frozen figure correction passed the full 729-case Chromium development suite and the focused Radar and Human-Computer Interaction zoom cases in both production engines. |

The integrated gate includes all three independent AI reviews and their dispositions. Human sign-off still covers the Birch assumptions and approval roles, Tarn's process and appraisal scope, and Parkline's measurement protocol and decision briefing. Physical-device and screen-reader checks remain open.

## Compatibility and catalog performance

| Replayed checkout | Courses | Lessons | Bookmark routes | Saved assessments |
| --- | ---: | ---: | ---: | ---: |
| Original baseline | 54 | 1,340 | 2,116 | 1,200 |
| Batch 11 release | 59 | 1,536 | 2,380 | 1,282 |
| Batch 12 release | 64 | 1,660 | 2,560 | 1,330 |
| Batch 13 registration | 67 | 1,708 | 2,635 | 1,345 |

The replay at `26fd2905` passed for all four inputs, preserving ordered lesson and lab IDs, bookmarked destinations, original and legacy Radar progress, and stored scores with their assessed questions and revisions. The platform's permanent identity fixture includes the three new courses.

| Cold Chromium loopback metric | Batch 12 release | Batch 13 release candidate |
| --- | ---: | ---: |
| Entry JavaScript, uncompressed | 9,045,549 B | 9,250,129 B |
| Entry JavaScript, Node gzip | 3,024,427 B | 3,087,865 B |
| Initial catalog JavaScript, transferred | 3,105,790 B | 3,169,222 B |
| Additional JavaScript after opening the Radar lab | 44,748 B | 45,132 B |
| Median first catalog card | 197 ms | 199 ms |

The `08d5e7ec` build adds 63,432 B of initial transferred JavaScript, or 2.0%. Median first-card timing comes from five fresh browser contexts per build on loopback. The primary course content contributes to the entry bundle, while figure and lab modules retain lazy loading. [Measurement probe](../batches-11-14/measure-catalog.mjs)

## Independent reference checks for integration

- GAO's *Schedule Assessment Guide* covers completeness, sequence, resource assignments, critical paths, float and schedule risk. NASA's planning and control collection treats work breakdown, baselines and earned value as connected evidence. Use these as checks on the scope and measurement assumptions of the engineering case. [GAO Schedule Assessment Guide](https://www.gao.gov/products/gao-16-89g) · [NASA planning and control guidance](https://www.nasa.gov/ocfo/ppc-corner/ppc-guidance-documents/)
- The public CMMI Institute terminology applies capability to individual practice areas and maturity to defined sets of areas. IEEE SWEBOK v4.0a, with an August 2026 cover date, covers configuration management in chapter 8 and process definition, adaptation, assessment and measurement in chapter 10. A public terminology citation can support an original process lesson with no reproduction of the licensed model. [CMMI Institute level descriptions](https://prod.cmmiinstitute.com/learning/appraisals/levels) · [IEEE SWEBOK v4.0a](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf)
- MIT AeroAstro's Spring 2026 communication course provides figure design, presentation, paper structure and proposal references. Google's course series covers written organization and accessibility. Check their scope alongside the specific architecture and requirements conventions in Fieldbook. [MIT RES.16-9960](https://ocw.mit.edu/courses/res-16-9960-the-engineering-students-guide-to-effective-technical-communication-spring-2026/) · [Google Technical Writing](https://developers.google.com/tech-writing/overview)

For technical review of a simple finish-to-start schedule, use a two-day predecessor followed by parallel tasks of four and three days, then a two-day task that needs both. The project finishes at day eight without a resource limit, and the three-day branch has one day of total float. If both branches need the same single-capacity role, sequential use pushes the finish to day eleven. If both branches last four days with no capacity constraint, both paths are critical. In a separate estimate witness, a status date with planned value 100, earned value 80 and actual cost 90 gives schedule variance −20, cost variance −10, SPI 0.8 and CPI about 0.889. These reference cases give the reviewers different checks for dependency arithmetic, resource feasibility and value measures.

## Retrospective

Direct capstone entry exposed missing links and approvals that were easy to infer after reading every lesson. Reviewers reconstructed each case from an empty session and separated the decision-maker, the evidence and the assumptions that make a forecast or trial usable. The corrected cases preserve all 44 scored answers.

Horizontal panning checks initially missed table headings hidden by sticky navigation. Measuring hit targets after natural focus movement caught those defects. Birch, Tarn and Parkline now reuse the same focus correction. Parkline's zoom review also extended keyboard panning to the shared figure viewer and tested existing Radar and HCI figures.

Requirements Engineering and Risk Management & Decision Analysis can lead into Technical Project Management for scope, risk and delivery evidence. Technical Writing & Communication and Engineering Process & CMMI develop complementary skills for communicating a decision and preserving its records. The course plans identify deferrals such as multi-calendar scheduling, formal appraisal, statistical process control and scholarly writing. [Birch plan](../technical-project-management-course-plan.md) · [Tarn plan](../engineering-process-cmmi-course-plan.md) · [Parkline plan](../technical-writing-communication-course-plan.md)
