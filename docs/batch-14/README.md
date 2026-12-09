# Batch 14 integration report

Engineering Leadership starts at the closed Batch 13 checkpoint `c0b2d00f`, with **67 courses, 1,708 lessons and 1,345 scored assessments**. The existing reservations `technical-leadership`, `people-management-for-engineers` and `engineering-ethics` target 70 courses. [Batch 13 report](../batch-13/README.md) · [Roadmap](../course-roadmap.md#engineering-management-and-professional-development)

## Scope and preparation

| Course | Curriculum boundary and existing preparation |
| --- | --- |
| Technical Leadership | Own technical decisions, coordinate interfaces, mentor engineers and resolve trade-offs and disagreements. People Management owns employment responsibilities. Available optional references include `software-architecture-system-design/architecture-decisions`, `technical-writing-communication/constructive-review` and `technical-project-management/build-a-release-gate`. |
| People Management for Engineers | Own the transition to managing people and the work agreements, staffing decisions, support, feedback and development that follow. Technical Leadership owns the engineering decision and standards. Available optional references include `technical-writing-communication/constructive-review` and `engineering-process-cmmi/assign-process-ownership`. |
| Engineering Ethics | Own professional obligations, public-interest reasoning, conflict disclosure and the basis for an accountable decision. Risk Management supplies quantitative reasoning and Root Cause Analysis supplies evidence and causal boundaries. Available optional references include `risk-management-decision-analysis/identify-and-record-risks`, `software-testing-quality-engineering/quality-claims` and `root-cause-analysis/write-the-investigation-record`. |

## Provider assignments

Codex/Sol led integration and covered visual direction, curriculum architecture, research and authoring while the preferred providers were quota-limited. Three authors developed the courses in isolated checkouts and three other Codex sessions reviewed them independently. Integration owned the registry, shared styles, prerequisite links, compatibility fixtures and release validation. The visual specification carries forward the existing theme tokens, readable receipts, native controls and versioned evidence tables. [Visual and interaction direction](visual-design.md)

## Course registration

| Course | Groups | Units | Lessons | Figures | Labs | Scored assessments | Scored questions | Glossary entries |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Engineering Ethics](../engineering-ethics-course-plan.md) | 3 | 4 | 15 | 3 | 1 | 5 | 18 | 30 |
| [People Management for Engineers](../people-management-for-engineers-course-plan.md) | 3 | 6 | 21 | 5 | 2 | 7 | 18 | 27 |
| [Technical Leadership](../technical-leadership-course-plan.md) | 3 | 4 | 14 | 2 | 2 | 5 | 16 | 19 |
| **Batch 14** | **9** | **14** | **50** | **10** | **5** | **17** | **52** | **76** |

The batch adds 39 worked examples, 70 revealable exercises, 14 unit assessments and three capstones.

Engineering Ethics registers with three optional prerequisite routes, 11 worked examples and 22 practice exercises. The `d3ad4774` registration checkpoint contains 68 courses, 1,723 lessons and 1,350 assessments. It preserves the Batch 13 checkpoint's 2,635 bookmarked routes and 1,345 saved assessments.

The frozen registration checkpoint passed type checking, the production build, 754 Node tests with PostgreSQL, 20 production course checks across Chromium and WebKit, four account and learning-path browser checks and three HTTP runtime checks. The course checks covered desktop and mobile layouts, both themes, keyboard and touch, and the direct-entry capstone.

People Management for Engineers registers with two optional preparation routes, 19 worked examples and 30 revealable exercises. The `cb2c604a` checkpoint has 69 courses, 1,744 lessons and 1,357 assessments. The compatibility replay preserved 2,659 bookmark routes and 1,350 scored records from the first Batch 14 registration.

The second registration passed type checking, the production build, 759 PostgreSQL-backed Node tests, 36 production Chromium and WebKit checks across both new courses, four platform browser checks and three HTTP runtime checks. The Alder route walk covered every lesson and assessment, the feedback and workload labs, touch, 200% text and published preparation links.

Technical Leadership registers with five optional preparation links. The `796c9b25` checkpoint reaches **70 courses, 1,758 lessons and 1,362 assessments**. The final catalog retains these counts and all ten optional preparation links from the batch.

## Review integration

- People Management for Engineers now keeps controls and result text inside the feedback card at 320 px and 200% text. The interview rubric handles limited, partial and insufficient evidence, and the capstone's worked handoff identifies workload and readiness review triggers. The case charges Devon's protected time to the experienced-staff capacity pool and records Niko's learning time separately. The sensitive handoff specifies the accountable recipient and restricted records. [Independent review and disposition](reviews/people-management-for-engineers.md#implementation-disposition)
- Engineering Ethics now requires a fresh sign-off when a staffed release boundary fails. It maps the curriculum to independent teaching references, distinguishes the cited notification duties and corrects the Coldwater interpretation of pooled and group rates. The corrected unpublished capstone moves to revision 2 with stable IDs and answer slots. [Independent review and disposition](reviews/engineering-ethics.md#implementation-disposition)
- The Technical Leadership review verified six replay dispositions, 24 debt comparisons and all 16 scored answers. The capstone now requires recorded technical entry for the exact build combination. The debt projection accounts for continued adapter use, the replay gives the reason for its disposition, and the capstone links directly to the delegation and mentoring examples. Its unpublished capstone advances to revision 2. Integration added a lab recovery boundary that keeps the lesson and progress available and offers an explicit reload. Both leadership lab readouts now scale with root text. [Independent review](reviews/technical-leadership.md) · [Course disposition](../technical-leadership-course-plan.md#independent-review-dispositions)

## Integrated checkpoints

The frozen 70-course registration passed all 764 development Chromium cases. After the People Management and Engineering Ethics fixes, the `bc0d6817` checkpoint passed type checking, the production build, 765 PostgreSQL-backed Node tests, 52 focused production checks across Chromium and WebKit, four platform browser checks and three HTTP runtime checks. The 20 lab-scoped accessibility scans on the earlier Alder fix reported no findings or page-width overflow. A rendered route inventory counted all 10 figures. The full Chromium rerun at `8286fc29` passed all 766 cases, including both new shared lab-recovery checks.

The final replay retained all 70 course IDs, 1,758 lesson IDs and 2,714 bookmark routes. The saved-record comparisons preserved the 54-, 59-, 64- and 67-course checkpoints, including all 1,345 scored assessments at the last checkpoint. Across the 17 Batch 14 draft score records, 15 remain valid. The two corrected unpublished capstones supersede their own revision 1 scores. Their assessment IDs, question IDs and answer positions remain stable.

The first production run of the shared lab recovery passed 55 of 56 checks. Both injected lab failures recovered in both engines. One Chromium interview-table check found the header covered during keyboard entry. The shared Markdown table now uses the same focus and panning handlers as the course evidence ledgers. All eight repeated production checks of natural Tab entry and panning passed after that change, four in each engine.

One backward production run passed 63 of 64 checks. The Tarn 1,280 px, 200% text section-focus assertion timed out once and passed all six targeted reruns against that same build. It also passed in the final combined course matrix.

The first optional landing run included five cases that require development-only fixtures. The production preview could not load those fixture routes. All five passed against the frozen development checkout. The production run used the real catalog and lesson routes.

| Final check | Result |
| --- | --- |
| Build and types | Frozen `02cb01f` passed type checking and production build. Vite reported its large entry and dependency directive warnings. |
| Node with disposable PostgreSQL | 768 passed and zero skipped at `02cb01f`. |
| Full Chromium regression | All 766 development checks passed at `02cb01f`, including the landing fixtures and shared recovery. |
| Production browsers | The frozen `86659766` course candidate passed 102 checks, 51 per engine in Chromium and WebKit. This includes Batch 14, shared recovery and the three Batch 13 course suites. At `02cb01f`, both engines passed 30 more checks for the real landing catalog and Parkline worked comparisons. |
| Account, learning paths and runtimes | Four account and learning-path browser cases and three HTTP smoke checks passed at `02cb01f`. |
| Accessibility and figures | All 20 lab-scoped Chromium accessibility scans at `86659766` fit their viewports and returned zero findings. A route walk counted 10 rendered figures at 10 placements. The browser matrix covers both themes, 320 and 1,280 px, 200% text, keyboard operation and emulated touch. |

Human subject-matter approval, physical-device checks and screen-reader checks remain open. The course reports identify assumptions to validate, such as decision authority, hiring evidence thresholds and the applicable scope of professional obligations. Eight broader WebKit failures in earlier catalog runs reproduce on the original baseline. Optional Firefox checks stopped at local browser launch. [Preflight browser results](../batches-11-14/preflight.md#validation-setup)

## Catalog performance

| Cold Chromium loopback metric | Original 54 courses | Batch 13 · 67 courses | Batch 14 · 70 courses |
| --- | ---: | ---: | ---: |
| Entry JavaScript, uncompressed | 7,747,511 B | 9,250,129 B | 9,515,452 B |
| Entry JavaScript, Node gzip | 2,588,621 B | 3,087,865 B | 3,168,712 B |
| Initial catalog JavaScript, transferred | 2,669,978 B | 3,169,222 B | 3,250,070 B |
| Additional JavaScript for the existing Radar lab | 44,663 B | 45,132 B | 45,100 B |
| First catalog card, median | 180 ms | 198 ms | 200 ms |
| First catalog card, observed range | 175–183 ms | 195–213 ms | 197–205 ms |

The `02cb01f` build adds 80,848 B of initial transferred JavaScript, up 2.6% from the Batch 13 build. The Radar lab requires 32 B less additional JavaScript in this probe. Timing uses five fresh Chromium contexts per build on loopback. The ranges describe local variation. [Measurement probe](../batches-11-14/measure-catalog.mjs)

## Curriculum sources and deferred depth

| Course | Independent references and coverage | Deferred topics |
| --- | --- | --- |
| Technical Leadership | The MIT engineering leadership capability framework and NASA's technical management chapters, with SEBoK and SEI for technical roles and debt. The Alder case follows ownership and design review through delegation, mentoring, standards, capacity and influence. [Source inventory and coverage map](../technical-leadership-course-plan.md#sources) | Enterprise standards adoption, formal lifecycle boards, commercialisation and deeper financial and probabilistic decision models. |
| People Management for Engineers | OpenStax *Organizational Behavior* and the CIPD Profession Map and evidence reviews, with OPM for selection. The Alder case follows a first-line manager through coaching, feedback, hiring, onboarding and constrained staffing. [Source inventory and coverage map](../people-management-for-engineers-course-plan.md#sources) | Organisation-wide workforce planning, compensation, formal selection validation and specialist mediation. |
| Engineering Ethics | The Engineering Council and Royal Academy of Engineering statement and the NSPE professional code, mapped against TU Delft and Georgia Tech engineering ethics curricula. Public authorities support jurisdiction-specific examples. The scenarios cover public safety, defensive disclosure, research and data integrity, privacy, IP, sustainability and AI governance. [Source inventory and coverage map](../engineering-ethics-course-plan.md#sources) | Comparative legal and reporting obligations, institutional research procedures, product life-cycle standards and specialist AI evaluation. |

## Retrospective

Versioned evidence made the release and oversight roles concrete in each capstone. The independent reviews caught places where a selected answer passed despite an unmet permission or stale evidence. Two unpublished capstones advanced their score revisions after the scenarios were corrected. For shared UI changes, keyboard focus and a visible hit target were both necessary to validate a scrolled table heading. Lab import failure tests exercised the lesson, practice and progress outside the failed card. The shared fallback and table behaviors now have targeted browser coverage.

## Independent integration references

- For a technical leadership decision record, check whether another engineer can reproduce the recommendation from the criteria, alternatives, evaluation method and results, and identify who made the final decision. NASA's public decision analysis guidance names those evidence fields. Fieldbook's local case can assign different decision roles. [NASA Systems Engineering Handbook §6.8](https://www.nasa.gov/reference/6-8-decision-analysis/)
- For a management exercise, check that the feedback is specific to observable work, supports a next step and allows a response. The CIPD evidence review explains why context changes feedback effects. Use OPM's example of common questions and common scoring criteria as an independent witness for a structured hiring case. [CIPD evidence review](https://www.cipd.org/globalassets/media/knowledge/knowledge-hub/evidence-reviews/performance-feedback-evidence-review_tcm18-111378.pdf) · [OPM structured interviews](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/)
- For ethics, check treatment of competence, truthful reporting and safety escalation against the NSPE professional code. The Engineering Council and Royal Academy of Engineering's February 2026 statement covers public interest, evidence, emerging technology and environmental responsibility in its own professional context. A classroom case should identify the professional source and separately identify any applicable legal authority. [NSPE Code of Ethics](https://www.nspe.org/sites/default/files/resources/pdfs/Ethics/CodeofEthics/NSPECodeofEthicsforEngineers.pdf) · [2026 Statement of Ethical Principles](https://www.engc.org.uk/media/4srbpyyu/statement-of-ethical-principles.pdf)
