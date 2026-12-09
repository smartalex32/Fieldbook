# Batch 14 integration report

Engineering Leadership starts at the closed Batch 13 checkpoint `c0b2d00f`, with **67 courses, 1,708 lessons and 1,345 scored assessments**. The existing reservations `technical-leadership`, `people-management-for-engineers` and `engineering-ethics` target 70 courses. [Batch 13 report](../batch-13/README.md) · [Roadmap](../course-roadmap.md#engineering-management-and-professional-development)

## Scope and preparation

| Course | Curriculum boundary and existing preparation |
| --- | --- |
| Technical Leadership | Own technical decisions, coordinate interfaces, mentor engineers and resolve trade-offs and disagreements. People Management owns employment responsibilities. Available optional references include `software-architecture-system-design/architecture-decisions`, `technical-writing-communication/constructive-review` and `technical-project-management/build-a-release-gate`. |
| People Management for Engineers | Own the transition to managing people and the work agreements, staffing decisions, support, feedback and development that follow. Technical Leadership owns the engineering decision and standards. Available optional references include `technical-writing-communication/constructive-review` and `engineering-process-cmmi/assign-process-ownership`. |
| Engineering Ethics | Own professional obligations, public-interest reasoning, conflict disclosure and the basis for an accountable decision. Risk Management supplies quantitative reasoning and Root Cause Analysis supplies evidence and causal boundaries. Available optional references include `risk-management-decision-analysis/identify-and-record-risks`, `software-testing-quality-engineering/quality-claims` and `root-cause-analysis/write-the-investigation-record`. |

## Provider assignments

Codex/Sol leads integration and uses the universal fallback for visual direction, curriculum architecture, research and authoring while the preferred providers remain quota-limited. Three isolated authors own their respective course files. Integration owns the registry, shared styles, prerequisite links, compatibility fixtures and release validation. Separate reviewers will check the courses independently of authorship. [Visual and interaction direction](visual-design.md)

## Course registration

| Course | Groups | Units | Lessons | Figures | Labs | Scored assessments | Scored questions | Glossary entries |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Engineering Ethics](../engineering-ethics-course-plan.md) | 3 | 4 | 15 | 3 | 1 | 5 | 18 | 30 |
| [People Management for Engineers](../people-management-for-engineers-course-plan.md) | 3 | 6 | 21 | 5 | 2 | 7 | 18 | 27 |
| [Technical Leadership](../technical-leadership-course-plan.md) | 3 | 4 | 14 | 2 | 2 | 5 | 16 | 19 |
| **Batch 14** | **9** | **14** | **50** | **10** | **5** | **17** | **52** | **76** |

The batch adds 39 worked examples, 70 revealable exercises, 14 unit assessments and three capstones.

Engineering Ethics registers with three optional prerequisite routes, 11 worked examples and 22 practice exercises. The `d3ad4774` registration checkpoint contains 68 courses, 1,723 lessons and 1,350 assessments. It preserves the Batch 13 checkpoint's 2,635 bookmarked routes and 1,345 saved assessments. Independent review is underway.

The frozen registration checkpoint passed type checking, the production build, 754 Node tests with PostgreSQL, 20 production course checks across Chromium and WebKit, four account and learning-path browser checks and three HTTP runtime checks. The course checks covered desktop and mobile layouts, both themes, keyboard and touch, and the direct-entry capstone.

People Management for Engineers registers with two optional preparation routes, 19 worked examples and 30 revealable exercises. The `cb2c604a` checkpoint has 69 courses, 1,744 lessons and 1,357 assessments. The compatibility replay preserved 2,659 bookmark routes and 1,350 scored records from the first Batch 14 registration. Independent review is underway.

The second registration passed type checking, the production build, 759 PostgreSQL-backed Node tests, 36 production Chromium and WebKit checks across both new courses, four platform browser checks and three HTTP runtime checks. The Alder route walk covered every lesson and assessment, the feedback and workload labs, touch, 200% text and published preparation links.

Technical Leadership registers with five optional preparation links. The `796c9b25` checkpoint reaches **70 courses, 1,758 lessons and 1,362 assessments**. Independent review and integrated release validation follow.

## Review integration

- People Management for Engineers now keeps controls and result text inside the feedback card at 320 px and 200% text. The interview rubric handles limited, partial and insufficient evidence, and the capstone's worked handoff identifies workload and readiness review triggers. The case charges Devon's protected time to the experienced-staff capacity pool and records Niko's learning time separately. The sensitive handoff specifies the accountable recipient and restricted records. [Independent review and disposition](reviews/people-management-for-engineers.md#implementation-disposition)
- Engineering Ethics now requires a fresh sign-off when a staffed release boundary fails. It maps the curriculum to independent teaching references, distinguishes the cited notification duties and corrects the Coldwater interpretation of pooled and group rates. The corrected unpublished capstone moves to revision 2 with stable IDs and answer slots. [Independent review and disposition](reviews/engineering-ethics.md#implementation-disposition)
- The Technical Leadership review verified six replay dispositions, 24 debt comparisons and all 16 scored answers. Its failure injection identified a shared lazy-lab loading issue. Integration added a local recovery boundary that keeps the lesson open, preserves progress and offers an explicit reload. Both leadership lab readouts now scale with root text. [Independent review](reviews/technical-leadership.md)

## Integrated checkpoints

The frozen 70-course registration passed all 764 development Chromium cases. After the People Management and Engineering Ethics fixes, the `bc0d6817` checkpoint passed type checking, the production build, 765 PostgreSQL-backed Node tests, 52 focused production checks across Chromium and WebKit, four platform browser checks and three HTTP runtime checks. The 20 lab-scoped accessibility scans on the earlier Alder fix reported no findings or page-width overflow. A rendered route inventory counted all 10 figures. The full Chromium rerun at `8286fc29` passed all 766 cases, including both new shared lab-recovery checks.

The registration replay retained all 70 course IDs, 1,758 lesson IDs and 2,714 bookmark routes. All 17 draft score records were checked after the Ethics review, with 16 retained and only the corrected Coldwater score superseded. The final replay will account for any further scoring revision.

The first production run of the shared lab recovery passed 55 of 56 checks. Both injected lab failures recovered in both engines. One Chromium interview-table check found the header covered during keyboard entry. The shared Markdown table now uses the same focus and panning handlers as the course evidence ledgers. All eight repeated production checks of natural Tab entry and panning passed after that change, four in each engine.

## Independent integration references

- For a technical leadership decision record, check whether another engineer can reproduce the recommendation from the criteria, alternatives, evaluation method and results, and identify who made the final decision. NASA's public decision analysis guidance names those evidence fields. Fieldbook's local case can assign different decision roles. [NASA Systems Engineering Handbook §6.8](https://www.nasa.gov/reference/6-8-decision-analysis/)
- For a management exercise, check that the feedback is specific to observable work, supports a next step and allows a response. The CIPD evidence review explains why context changes feedback effects. Use OPM's example of common questions and common scoring criteria as an independent witness for a structured hiring case. [CIPD evidence review](https://www.cipd.org/globalassets/media/knowledge/knowledge-hub/evidence-reviews/performance-feedback-evidence-review_tcm18-111378.pdf) · [OPM structured interviews](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/)
- For ethics, check treatment of competence, truthful reporting and safety escalation against the NSPE professional code. The Engineering Council and Royal Academy of Engineering's February 2026 statement covers public interest, evidence, emerging technology and environmental responsibility in its own professional context. A classroom case should identify the professional source and separately identify any applicable legal authority. [NSPE Code of Ethics](https://www.nspe.org/sites/default/files/resources/pdfs/Ethics/CodeofEthics/NSPECodeofEthicsforEngineers.pdf) · [2026 Statement of Ethical Principles](https://www.engc.org.uk/media/4srbpyyu/statement-of-ethical-principles.pdf)
