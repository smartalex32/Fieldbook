# Batch 13 integration report

Engineering Execution starts from the closed Batch 12 checkpoint at `1e148d1`. The baseline is **64 courses, 1,660 lessons and 1,330 assessments**. The compatibility replay covers 2,560 bookmark routes. The three existing reservations retain their IDs and target 67 registered courses. [Batch 12 release evidence](../batch-12/README.md) · [Course roadmap](../course-roadmap.md#engineering-management-and-professional-development)

## Course ownership and preparation

| Course reservation | Lesson boundaries and available preparation |
| --- | --- |
| `technical-project-management` | Requirements Engineering supplies verifiable scope, and Systems Engineering supplies technical risk and trade context. Engineering Economics supplies dated cash flows, while Risk Management & Decision Analysis supplies prospective risk models. Project Management owns work breakdown, estimates, executable schedules, capacity, earned-value evidence and recovery decisions. Verified optional destinations include `requirements-engineering/req-needs-vs-requirements`, `systems-engineering/technical-risk`, `engineering-economics/cash-flow-ledger` and `risk-management-decision-analysis/identify-and-record-risks`. |
| `engineering-process-cmmi` | Systems Engineering supplies change control. Software Testing supplies quality claims, corrective actions and versioned evidence. DevSecOps supplies pipeline design and release evidence. The new course owns organizational process architecture, tailoring, evaluation and improvement. Verified optional destinations include `systems-engineering/configuration-change`, `software-testing-quality-engineering/quality-claims`, `software-testing-quality-engineering/quality-improvement` and `devsecops-ci-cd/release-evidence`. |
| `technical-writing-communication` | Architecture supplies design reasoning and ADR context. Requirements Engineering supplies measurable requirement quality. Data Visualization supplies quantitative presentation. Root Cause Analysis supplies an evidence-led investigation example. Writing & Communication owns how to structure, revise and deliver these artifacts for a particular audience. Verified optional destinations include `software-architecture-system-design/architecture-decisions`, `requirements-engineering/req-iso29148-gtwr-quality`, `data-visualization-analysis/communicate-evidence` and `root-cause-analysis/write-the-investigation-record`. |

## Provider assignments and release evidence

Three separate Codex/Sol worktrees develop the courses using the provider fallback. The integration owner keeps cross-course links and domain membership in the catalog and resolves shared review findings. The course plans will record the actual preparations used, authoritative sources, curriculum and case evidence before registration. [Batch 13 visual and interaction direction](visual-design.md)

## Registration progress

| Course | Groups | Units | Lessons | Figures | Labs | Scored assessments | Scored items | Glossary terms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Technical Project Management](../technical-project-management-course-plan.md) | 2 | 4 | 18 | 5 | 3 | 5 | 17 | 28 |

Technical Project Management is registered in Professional Development with optional preparation in Requirements Engineering and Risk Management & Decision Analysis. The frozen registration checkpoint `c566315f` has 65 courses, 1,678 lessons and 1,335 assessments. It preserved all 2,560 bookmark routes and 1,330 assessments from the Batch 12 checkpoint. Type checking, the production build, 740 database-backed Node tests, four account and learning-path browser checks, and three HTTP runtime checks passed. Independent review is in progress.

All 14 production course browser checks passed in Chromium and WebKit, covering 320 and 1,280 px, both themes, 200% root text, keyboard and emulated touch. The scored and manual progress flows passed on reload. All 12 lab-scoped axe scans fit their viewport and returned zero findings.

## Independent reference checks for integration

- GAO's *Schedule Assessment Guide* covers completeness, sequence, resource assignments, critical paths, float and schedule risk. NASA's planning and control collection treats work breakdown, baselines and earned value as connected evidence. Use these as checks on the scope and measurement assumptions of the engineering case. [GAO Schedule Assessment Guide](https://www.gao.gov/products/gao-16-89g) · [NASA planning and control guidance](https://www.nasa.gov/ocfo/ppc-corner/ppc-guidance-documents/)
- The public CMMI Institute terminology applies capability to individual practice areas and maturity to defined sets of areas. IEEE SWEBOK v4.0a, with an August 2026 cover date, covers configuration management in chapter 8 and process definition, adaptation, assessment and measurement in chapter 10. A public terminology citation can support an original process lesson with no reproduction of the licensed model. [CMMI Institute level descriptions](https://prod.cmmiinstitute.com/learning/appraisals/levels) · [IEEE SWEBOK v4.0a](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf)
- MIT AeroAstro's Spring 2026 communication course provides figure design, presentation, paper structure and proposal references. Google's course series covers written organization and accessibility. Check their scope alongside the specific architecture and requirements conventions in Fieldbook. [MIT RES.16-9960](https://ocw.mit.edu/courses/res-16-9960-the-engineering-students-guide-to-effective-technical-communication-spring-2026/) · [Google Technical Writing](https://developers.google.com/tech-writing/overview)

For technical review of a simple finish-to-start schedule, use a two-day predecessor followed by parallel tasks of four and three days, then a two-day task that needs both. The project finishes at day eight without a resource limit, and the three-day branch has one day of total float. If both branches need the same single-capacity role, sequential use pushes the finish to day eleven. If both branches last four days with no capacity constraint, both paths are critical. In a separate estimate witness, a status date with planned value 100, earned value 80 and actual cost 90 gives schedule variance −20, cost variance −10, SPI 0.8 and CPI about 0.889. These reference cases give the reviewers different checks for dependency arithmetic, resource feasibility and value measures.
