# Requirements Engineering course plan

The course follows OpenSky, a synthetic civilian atmospheric observations workspace with simulated station feeds. Learners trace the duty operator's need to tell whether an observation is current through a requirement, boundary checks, an operator task, and a release decision. The workspace displays observations for review and has no live dependencies. The analyst, station maintainer, and release owner contribute distinct needs and acceptance evidence. The shared operator need is OS-NEED-01. For the UX handoff, OS-UX-01 maps to SYS-01: show the station ID, acquisition time in Coordinated Universal Time (UTC) and freshness state. North 07 at age 120 seconds is Current, greater ages are Stale, and missing or unusable time yields Unknown. OS-UX-02 maps to V-01: locate North 07, identify the stale observation and submit a correct handoff in 45 seconds without assistance in the scripted task.

STEM professionals enter by following a project scenario and comparing an observed result with a criterion. The main path includes a sorted replay sample, a candidate evidence row and an annotated SysML excerpt that can be read without tools. The CI lesson gives the Node.js and GitLab setup for its optional execution example. The model lesson links to the SysML version refresher and identifies the tool needed to check a textual model. Systems Engineering's measurable-requirements lesson is an optional refresher.

## Outline

The 505-minute estimate includes 315 minutes across 16 lessons, 15 minutes for each of six unit reviews and 100 minutes for the capstone. Each lesson includes a worked example, practice and an immediate check.

| Unit | Lesson ID | Prior lessons | Source IDs | Media |
| --- | --- | --- | --- | --- |
| Lifecycle and elicitation | `req-needs-vs-requirements` | — | REQ-01, REQ-03, REQ-07, REQ-08 | 3 figures |
| Lifecycle and elicitation | `req-stakeholder-analysis-elicitation` | Needs vs. requirements | REQ-03, REQ-07, REQ-08 | 3 figures |
| Lifecycle and elicitation | `req-conops-operational-scenarios` | Stakeholder elicitation | REQ-03, REQ-08 | 4 figures, LAB-REQ-06 |
| Authoring | `req-iso29148-gtwr-quality` | Needs vs. requirements | REQ-01, REQ-02, REQ-03 | 3 figures, LAB-REQ-01 |
| Authoring | `req-ears-syntax-patterns` | Statement quality, operational scenarios | REQ-02, REQ-05 | 3 figures, LAB-REQ-01 |
| Authoring | `req-nonfunctional-quality-attributes` | Statement quality | REQ-08, REQ-09 | 3 figures, LAB-REQ-05 |
| Architecture and trace | `req-decomposition-allocation-icds` | Quality scenarios | REQ-03, REQ-07 | 3 figures |
| Architecture and trace | `req-specification-structures` | Decomposition and interfaces | REQ-01, REQ-03, REQ-08 | 3 figures |
| Architecture and trace | `req-bidirectional-traceability-rtm` | Decomposition, specifications | REQ-03, REQ-07, REQ-08 | 3 figures, LAB-REQ-02 |
| Decision and change | `req-prioritization-tradeoffs` | Elicitation, decomposition | REQ-04, REQ-08, REQ-10, REQ-11 | 3 figures, LAB-REQ-04 |
| Decision and change | `req-verification-validation-acceptance` | Trace, quality scenarios | REQ-03, REQ-08, REQ-12 | 3 figures |
| Decision and change | `req-baselines-change-control` | Trace, prioritization, V&V | REQ-03, REQ-07 | 3 figures, LAB-REQ-02 |
| Governance and delivery | `req-quality-metrics-reviews` | Statement quality, change control | REQ-02, REQ-03, REQ-07 | 3 figures |
| Governance and delivery | `req-agile-regulated-workflows` | V&V, change control | REQ-01, REQ-04, REQ-08, REQ-13 | 3 figures |
| Governance and delivery | `req-testing-ci-cd-evidence` | V&V, change control, iterative workflows | REQ-03, REQ-08, REQ-14, REQ-15 | 4 figures, executable Node boundary example |
| Model-based requirements | `req-mbse-sysmlv2-integration` | Trace, change control, release evidence | REQ-06, REQ-07, REQ-16 | 3 figures, LAB-REQ-02 |

## Sources and coverage

References checked 2026-12-03. The publisher table of contents for REQ-04 and the IREB syllabus in REQ-08 are independent scope checks. Live documentation is dated by access. OpenSky IDs, amounts, schedules and thresholds are synthetic teaching data.

| ID | Source and precise locator | Evidence boundary |
| --- | --- | --- |
| REQ-01 | [ISO/IEC/IEEE 29148:2018, edition 2](https://www.iso.org/standard/72089.html), official abstract, edition status and public preview contents §§5.2.5–5.2.6 | Requirements engineering processes and information items across the lifecycle. Full normative clauses are outside the evidence inspected. |
| REQ-02 | [INCOSE Requirements Working Group, Guide to Writing Requirements v4 Summary Sheet](https://www.incose.org/docs/default-source/working-groups/requirements-wg/guidetowritingrequirements/incose_rwg_gtwr_v4_summary_sheet.pdf?sfvrsn=73644bc7_2), June 2023, pp. 1–4 and 7 | Public definitions, individual and set characteristics, sample editorial checks and attributes. Full guide remains a separate publication. |
| REQ-03 | NASA, *Systems Engineering Handbook*, rev. 2, NASA/SP-2016-6105, [§§4.1–4.3](https://www.nasa.gov/reference/4-0-system-design-processes/), [§§5.3–5.4](https://www.nasa.gov/reference/5-0-product-realization/), [§§6.2, 6.3, 6.5, 6.7](https://www.nasa.gov/reference/6-0-crosscutting-technical-management/), [appendices C–F and S](https://www.nasa.gov/reference/system-engineering-handbook-appendix/) | Open guidance for elicitation, quality, allocation, interfaces, V&V, matrices, metrics and change control. |
| REQ-04 | Wiegers and Beatty, [*Software Requirements*, 3rd ed., Microsoft Press](https://www.microsoftpressstore.com/store/software-requirements-9780735679627), 2013, publisher contents, especially chs. 5–17, 20, 27–32 | Scope inventory. Instruction uses open evidence from IREB, NASA and the methods' publishers. |
| REQ-05 | Mavin et al., [“Easy Approach to Requirements Syntax,” IEEE RE 2009](https://ieeexplore.ieee.org/document/5328509). See [Mavin's public guide, The EARS Patterns](https://alistairmavin.com/ears/) | Clause roles and pattern selection. Original paper identified via bibliographic record. |
| REQ-06 | OMG, [*SysML 2.0 Part 1 Language Specification*, formal/2026-03-02](https://www.omg.org/spec/SysML/2.0/Language/PDF), §§7.21, 7.24, 9.6. [*Systems Modeling API and Services* 1.0](https://www.omg.org/spec/SystemsModelingAPI/1.0/About-SystemsModelingAPI), About and Normative Documents | Exact language document and domain library. API/services published as a separate versioned specification. |
| REQ-07 | SEBoK, Part 3, [Stakeholder Needs Definition](https://sebokwiki.org/wiki/Stakeholder_Needs_Definition), [System Requirements Definition](https://sebokwiki.org/wiki/System_Requirements_Definition), [Requirements Management](https://sebokwiki.org/wiki/Requirements_Management) | Needs transformation, allocation, living trace and impact. |
| REQ-08 | IREB, [*CPRE Foundation Level Syllabus*, v3.3.0](https://hub.ireb.org/media/pages/resources/cpre-foundation-level-syllabus/9c084b1cfd-1787039954/cpre_foundationlevel_syllabus_en_v.3.3.0.pdf), educational units EU 1–7. [*Foundation Level Handbook*, v1.2](https://cockpit.ireb.org/media/pages/downloads/cpre-foundation-level-handbook/943ee4272d-1730296596/cpre_foundationlevel_handbook_en_v1.2.pdf), §§4.2–4.4, 6.3–6.8 | Open professional syllabus and guidance for work products, elicitation, conflicts, validation, methods and prioritization. |
| REQ-09 | Bachmann, Bass and Klein, [*Deriving Architectural Tactics*, CMU/SEI-2003-TR-004](https://insights.sei.cmu.edu/documents/704/2003_005_001_14213.pdf), §2.1, p. 5 | Six-part quality scenario. OpenSky acceptance arithmetic and datasets are local. |
| REQ-10 | Agile Business Consortium, [*What is MoSCoW Prioritization?*](https://www.agilebusiness.org/resource/what-is-moscow-prioritization/), definitions and timeboxing | Timebox categories and minimum usable outcome. |
| REQ-11 | Scaled Agile, [*Weighted Shortest Job First*](https://framework.scaledagile.com/wsjf/), definition | Relative cost of delay divided by relative duration. Lab uses a local days estimate for duration and a fixed greedy selection policy. |
| REQ-12 | Cucumber, [*Gherkin Reference*](https://cucumber.io/docs/gherkin/reference/), Example, Given, When, Then | Structure and observable outcomes. Feature snippet illustrates a criterion and would need step definitions to execute. |
| REQ-13 | Schwaber and Sutherland, [*The Scrum Guide*](https://scrumguides.org/scrum-guide.html), November 2020, Scrum Artifacts and Definition of Done | Product Backlog, Increment, inspection and adaptation. The baseline mapping is OpenSky policy. |
| REQ-14 | GitLab Docs, [*Requirements management*](https://docs.gitlab.com/user/project/requirements/), tier, test reports and individual status. [*Unit test reports*](https://docs.gitlab.com/ci/testing/unit_test_reports/), JUnit XML and script exit status. [*CI/CD artifacts reports types*](https://docs.gitlab.com/ci/yaml/artifacts_reports/), requirements and JUnit | Product behavior and plan scope. The specimen uses ordinary JUnit reporting. |
| REQ-15 | Node.js, [v24 test runner](https://nodejs.org/docs/latest-v24.x/api/test.html#test-reporters), Test reporters | Local evidence runner and JUnit reporter. |
| REQ-16 | OMG, [*SysML 1.7*, June 2024](https://www.omg.org/spec/SysML/1.7/About-SysML), normative language specification, ch. 16; [SysML v1 overview](https://www.omg.org/sysml/sysmlv1/), Requirements | v1 requirement types and relationships. |

### Coverage map

| Scope in REQ-04 (chapters) and REQ-08 (educational units) | Course destination |
| --- | --- |
| Chs. 1–5 and EU 1–2, requirements purpose, sources, roles, types, principles, boundary and shared understanding | `req-needs-vs-requirements`, `req-stakeholder-analysis-elicitation`, `req-conops-operational-scenarios` |
| Chs. 6–9 and EU 4, user needs, elicitation, tasks, domain rules, conflict and validation | `req-stakeholder-analysis-elicitation`, `req-conops-operational-scenarios`, `req-prioritization-tradeoffs`, `req-verification-validation-acceptance` |
| Chs. 10–15 and EU 3, text, templates, diagrams, data, quality, prototypes and work-product quality | `req-iso29148-gtwr-quality`, `req-ears-syntax-patterns`, `req-nonfunctional-quality-attributes`, `req-decomposition-allocation-icds`, `req-specification-structures` |
| Chs. 16–19, prioritization, requirements checks, reuse and delivery | `req-prioritization-tradeoffs`, `req-verification-validation-acceptance`, `req-specification-structures`, `req-testing-ci-cd-evidence` |
| Ch. 20 and EU 5, iterative, agile and predictive process tailoring | `req-agile-regulated-workflows` |
| Chs. 21–26, specialist playbooks for enhancement/replacement, packaged acquisition, outsourcing, business-process automation, analytics and embedded systems | Deferred as project-class playbooks. Interface contracts, performance envelopes, staged changes and acceptance evidence are practiced in the common case. |
| IREB EU 6.8, requirements prioritization | `req-prioritization-tradeoffs` |
| Chs. 27–30 and remaining IREB EU 6–7, lifecycle, change, attributes, trace and tooling | `req-bidirectional-traceability-rtm`, `req-baselines-change-control`, `req-testing-ci-cd-evidence`, `req-mbse-sysmlv2-integration` |
| Chs. 31–32, process improvement and risk | `req-quality-metrics-reviews`, `req-baselines-change-control` |
| Foreword, introductory matter, epilogue, practice self-assessment, bibliographies and exam logistics | Reference apparatus. The six reviews and capstone supply local practice. |

## Handoff decisions

All 15 proposed lesson IDs are retained. A dedicated software evidence lesson keeps the governance lesson focused on tailoring. The OpenSky case uses simulated fixed-station observations rather than a flight-control scenario. Exact statement-quality claims come from the public INCOSE summary and NASA checklist. The course names ISO/IEC/IEEE 29148:2018 as an edition and avoids unchecked clause counts, annex mappings and claims about permission to use user stories. Stated roles, thresholds, approval steps and document placement are examples of project tailoring.

LAB-REQ-01 checks visible prompts rather than a conformance score or normative rule IDs. LAB-REQ-02 follows a typed static graph for link repair and change review. LAB-REQ-03 is represented through a validated SysML v2 exemplar and the same trace lab. It does not introduce a second parser or imply standards conformance. LAB-REQ-04 is an added prioritization exercise. The learner repairs two links in the validated SysML specimen. Native derivation authoring through the library, tool certification, transformation, API integration, temporal logic and domain assurance cases are deferred. The editorial duration reflects the authored lessons, six short reviews and capstone rather than the projected handoff hours.

## Figures

Drawings sit directly after the concept they explain. Titles and captions are in `content/diagrams.js`, and the drawings are in `figures/`. They follow station North 07 and its 120 second freshness limit through every lesson and use the domain colour map in [ProjectFigure](../src/components/lab/ProjectFigure.jsx). Freshness labels always carry the word as well as a colour. The Kano curves, the stakeholder positions and the counts in the metrics lesson are invented examples and their captions say so.

## Lab evidence

| Handoff and manifest IDs | Model and limits | Checked contrast |
| --- | --- | --- |
| LAB-REQ-01, `lab-req-01` | Selected lexical patterns and timing/state prompts. These prompts do not grade domain correctness or conformance. | Initial timing and state drafts each raise four prompts. The two worked rewrites raise none. An empty draft and a joined action get distinct feedback. |
| LAB-REQ-05, `lab-req-05` | Eight fixed times, an inclusive limit and the nearest-rank percentile. An unfinished update counts as a miss and sorts last. | Opens at 2.0 s and the 75th percentile: 6 of 8 pass and rank 6 reads 2.0 s. A 1.4 s limit passes 4. The 95th percentile reads 3.4 s, or has no value once the slowest update never finishes. |
| LAB-REQ-06, `lab-req-06` | One simulated clock from 100 s to 240 s, readings taken at 100 s and 224 s, the second arriving at 225 s, and a limit of 120 s or 90 s. | Opens at 221 s, one second past the limit. 220 s is Current, 221 s is Stale, 225 s is Current at age 1 s, and a missing time is Unknown. |
| LAB-REQ-02, `lab-req-02` | Breadth-first traversal of a 17-node fixed graph. Orphans lack a transitive path to an approved need over rationale edges. Verification coverage requires a direct planned check. | SYS-01 has one upstream and eleven downstream records. Removing the operator link leaves five transitive orphans without changing planned coverage. Removing the SW-01 to T-01 link leaves just SW-01 without a planned check. |
| LAB-REQ-04, `lab-req-04` | Greedy feasible bundles ranked by delay points per person-day, with binding items reserved before scoring. The fixture has only direct dependencies. | Four days cannot cover five binding days. At eight days the third item is diagnostics. At 11 days and 20 export delay points, the optional bundle selects the history filter before export. All 240 feasible slider combinations preserve effort and dependency invariants. |

Symbols used in the reference sheet are age `t_a`, evaluation time `t_e` and acquisition time `t_o` (seconds); volatility `V` as a percentage and counts `N_a`, `N_m`, `N_d` and `N_0`; delay score `C` (points), duration `D` (person-days) and local ranking score `S` (points per person-day).

## Worked capstone slice

Consider illustrative baseline B-01, approved for replay only. The operator explains whether North 07's observation is current. The analyst needs the old samples preserved. The maintainer owns the timestamp contract and must confirm the single-clock premise with the simulation fixture. The release owner decides after inspection of software and operator evidence. In the normal path a selected station receives a current sample. During interruption the unchanged sample ages to Stale. Recovery starts with a newer valid acquisition. An unusable timestamp yields Unknown for its observation.

| Record | Obligation or allocation | Source and rationale | Owner and planned evidence |
| --- | --- | --- | --- |
| SYS-01a | The workspace shall show the selected observation's station identifier. | OS-NEED-01, prevent attribution to the wrong station. | Workspace owner, T-03 test checks North 07 remains selected. |
| SYS-01b | The workspace shall display the selected observation's acquisition time in UTC when the timestamp is usable. | OS-NEED-01, expose the time used to judge age. | Workspace owner, T-03 test checks reference observation and time basis. |
| SYS-01c | The workspace shall show the selected observation's freshness state. | OS-NEED-01, expose whether the reading is suitable as current. | Workspace owner, T-03 test checks the visible transition through expiry. |
| SW-01a | For usable age, the classifier shall report Current for ages from 0 through 120 seconds inclusive and Stale for greater ages. | SYS-01c, implement both branches of the valid-age classification decision. | Classifier owner, D-01, T-01 deterministic boundary test. |
| SW-01b | The classifier shall report Unknown when age cannot be established. | SYS-01c, prevent unsupported freshness labels. | Classifier owner, D-01, T-01 missing, invalid and future-clock fixtures. |
| SW-02 | In the pinned one-second evaluation replay, the station row shall display Stale at the first evaluation after a retained observation's age exceeds the cutoff. | SYS-01c, cover a transition without a new message. | Workspace owner, D-02, T-02 test advances the simulated clock while the feed is silent. |
| SW-03 | The workspace shall retain the greatest usable acquisition time for the selected station. A late arrival or an unusable timestamp may be inspected in history but shall not replace the selected usable observation. Mark unusable acquisition times Unknown. | SYS-01b and SYS-01c, preserve the freshness context. | Workspace owner, T-06 uses a retained acquisition at 100 s, a late arrival at 90 s and an arrival with unusable time. After each, the 100 s observation remains selected. This slice starts with a usable record. |
| IF-01 | The feed producer shall supply a valid acquisition time in the replay's shared time basis for each valid observation fixture. | SW-01a, establish comparable timing inputs. | Maintainer, T-04 inspection checks the contract and fixture clock definition. |
| Q-01 | Under the 100-station reference workload, the workspace shall render the named accepted update within 2 seconds of acceptance. | OS-NEED-01, keep the selected station view usable during handoff. | Workspace owner, measured replay test and analysis of stage maximums. |
| C-01 | The workspace shall retain the registry's existing station identifiers when displaying historical records. | Analyst migration constraint, preserve the join to earlier observations. | Data owner, historical replay and registry comparison. |

Walk D-01 backward to SW-01a, SYS-01c and OS-NEED-01. Walk SW-01a forward to D-01, T-01, and IF-01 with its T-04 inspection. If the SW-01a check link is missing, restore the relationship after confirming coverage of the inclusive bound. The trace lab aggregates the illustrative SYS-01 and SW-01 sub-records to keep its graph small.

For T-01, start with acquisition at 100,000 ms. The Node fixture produces Current at 219,999 and 220,000 ms and Stale at 220,001 ms. It also checks unusable inputs and zero age. Record the repository revision and Node version with its JUnit result. T-02, T-03 and T-06 remain planned for a candidate workspace. V-01 remains planned until representative duty operators attempt the 45-second unassisted task on that candidate. Start at task presentation and end at the first correct save. Record correctness, time, assistance and any interruption. Late, wrong-station and assisted attempts fail the criterion. Keep interruptions in the trial ledger with their exclusion or failure disposition.

For proposal C-07, compare keeping the original cutoff to using 90 seconds during an explicitly identified review mode. The release owner asks the operator to confirm the need and both software and interface owners to assess effects. If approved, add mode selection and transition criteria, record the new model and rule revisions, verify 89, 90 and 91 seconds in the new mode and preserve tests for the still-applicable 120-second mode. Attach renewed display and operator evidence for the changed workflow. Preserve B-01 evidence with its original version and criteria.

## Verification and reviews

- 2026-12-24, visual and plain-English rebuild. Replaced two box diagrams with 50 drawings, rebuilt the three labs on the shared lab kit and added LAB-REQ-05 and LAB-REQ-06. Every lesson now opens with an everyday example. Split dense paragraphs and defined premise, migration, degraded mode, triangulate, precondition, postcondition, fixture, estimator, schema and cost of delay at first use. Questions and answers are unchanged.
- 2026-12-25, independent review fixes. SW-01 has one revision history: revision 3 says 120 s and revision 4 says 90 s. Change impact, old evidence and shared-cause drawings agree with the trace lab and the text. The rewrite lab says which limit its sentence sets, the ageing lab shows a reading on its way, and the trace lab outlines records with a gap. The rewrite lab now reads limits such as “no longer than 2 seconds” and does not take the age of a reading for a limit. Questions and answers are unchanged.

- Author verification, Codex, 2026-12-03. Verified lesson and source ID mapping, standalone routes, math rendering, all interactive model boundaries, and numerical examples and scored keys against the stated policies. T-01 runs on Node v26.14.0. The documented job command produces JUnit XML and returns nonzero for a deliberate equality defect. The YAML was parsed locally. GitLab server execution and promotion are outside this example.
- The SysML v2 exemplar passed syntax and model validation with sysmlv2-tool v1.2.0 using the SysML v2 Release `2026-01` standard library on OpenJDK 21.0.13.1. Checked the interpretation against OMG formal/2026-03-02. The check covers this small textual model, not a verification-case execution, other tools, API interchange or language conformance. [Validator release](https://github.com/Fabi303/sysmlv2tool/releases/tag/v1.2.0) [Model library](https://github.com/Systems-Modeling/SysML-v2-Release/tree/2026-01/sysml.library)
- Repository Node suite and Vite build passed. A separate Vite production entry at the course manifest compiled the course's lazy media and sources before registry integration. The registry, prerequisite links and integrated desktop and narrow browser checks belong to the batch integration.
- An independent Codex Sol session reviewed technical and instructional content on 3 December 2026. It reran the focused tests, the inclusive boundary regression, JUnit output and SysML validation. Integration strengthened T-03 and V-01, traced observation selection and interface rationale, clarified the denominator in coverage examples, added a worked SysML link repair and recorded GitLab runtime and commit provenance. Integrated display trials, hosted GitLab ingestion and human subject-matter expert approval remain pending.
