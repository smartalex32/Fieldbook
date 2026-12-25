# Technical Writing & Communication course plan

## Audience and scope

Course ID `technical-writing-communication`, discipline `professional`, entry level Foundations, progressing to applied engineering handoffs and review. The audience is STEM professionals, including software engineers entering an unfamiliar domain. Learners can read short professional English, follow an ordered process, read a labelled table and compare times in seconds. No formal writing, systems, programming, engineering statistics or metrology course is required. The course uses international English, SI units and public sources. The checkpoint default is no. The scope combines the shared communication skills in Google's Technical Writing One and Two and MIT's Graduate Technical Writing Workshop with engineering artefacts from MIT MechE, NASA and practitioners.

The original Parkline case follows a soil-monitoring station whose dashboard can miss readings after a link outage. It connects an operator explanation, a systems handoff, a design review, a decision record, a bench report, a proposal and a verbal briefing. The course teaches the judgement behind each document through revisions the learner can defend. It does not assume the learner knows network architecture or how to write a professional report. The lesson estimate is 148 minutes, based on 5–7 minutes for short readings and 10–16 minutes for worked practice and the lab. Allow roughly 45 additional minutes to draft and rehearse the capstone deliverables.

## Preparation by stage

| Skill or concept | First use | Preparation |
| --- | --- | --- |
| Read professional English, follow an ordered process and compare labelled values in seconds | writing-for-a-decision | Entry skills stated on the overview. |
| Identify a reader's knowledge, task and decision | audience-and-explanations | writing-for-a-decision introduces these lenses. |
| Recognise a gateway, dashboard acknowledgement and live versus recovered reading | audience-and-explanations | writing-for-a-decision explains the case in plain language. |
| Express agency, consistent terminology and the scope of a document | constructive-review | audience-and-explanations teaches sentence- and document-level revision. |
| Distinguish a requested outcome, a requirement, a proposed design and a recorded decision | requirements-handoff | engineering-handoffs introduces the document roles. |
| Identify timing start, stop, units and coverage in a requirement | design-docs | requirements-handoff teaches the handoff and test boundary. Optional published refresher at [Writing measurable, verifiable requirements](../src/courses/requirements-engineering/content/foundations.js), app route `#course/requirements-engineering/req-iso29148-gtwr-quality`. |
| Measure the freshness of new readings during outage replay | pilot-proposal | design-docs defines the generation-to-acknowledgement interval and introduces the priority trade-off. |
| Trace a labelled event through boxes, arrows and a boundary | evidence-diagrams | design-docs traces the system first. |
| Distinguish log reading, summary, interpretation and recommendation | reports-and-uncertainty | evidence-brief introduces the chain. The ledger in evidence-diagrams preserves the raw rows and missing value. |
| Read an observation interval and distinguish it from variation across runs | reports-and-uncertainty | evidence-brief introduces the distinction. Optional [Separate repeatability from measurement uncertainty](../src/courses/probability-statistics-data-analysis/content/inference.js) refresher at `#course/probability-statistics-data-analysis/variation-and-uncertainty`. |
| Compare a bounded time reading to an inclusive deadline | revision-lab | reports-and-uncertainty teaches interval interpretation just before practice. |
| Translate a bounded comparison into an approval request and a spoken briefing | pilot-proposal | decisions-in-practice introduces future work and asks. The readings reports-and-uncertainty and revision-lab supply the available evidence. |
| Brief a decision, preserve qualification and handle a question | decision-presentation | pilot-proposal develops the specific ask and conditions. |

## Sources

All sources inspected 2026-12-09. The dates below identify the edition or publication where useful. Parkline names, figures, raw results, procedures and artefacts are original instructional examples. Numbers describe a stipulated synthetic case and carry no empirical or population claim.

- **G1** · Google for Developers, [Technical Writing One introduction and learning objectives](https://developers.google.com/tech-writing/one), plus [Audience](https://developers.google.com/tech-writing/one/audience) and [Words](https://developers.google.com/tech-writing/one/words). Primary curriculum for audience, terminology, sentence and paragraph design.
- **G2** · Google for Developers, [Technical Writing Two introduction and learning objectives](https://developers.google.com/tech-writing/two), plus [Self-editing](https://developers.google.com/tech-writing/two/editing) and [Illustrating](https://developers.google.com/tech-writing/two/illustrations). Primary curriculum for drafting, editing, structure and figures.
- **MIT-W** · Caroline Beimford, Andreas Karatsolis, Suzanne T. Lane, Leslie Ann Roldan and Jessie Stickgold-Sarah. MIT OpenCourseWare, 21W.794, [Graduate Technical Writing Workshop, Syllabus and Calendar](https://ocw.mit.edu/courses/21w-794-graduate-technical-writing-workshop-january-iap-2019/pages/syllabus-and-calendar/), January 2019. Independent syllabus for audience and genre, source use, synthesis, revision, review and presentation.
- **MIT-O** · Edward C. Barrett. MIT OpenCourseWare, 21W.780, [Communicating in Technical Organizations, Assignments](https://ocw.mit.edu/courses/21w-780-communicating-in-technical-organizations-fall-2001/courses/21w-780-communicating-in-technical-organizations-fall-2001/sections/assignments/), Fall 2001. Engineering proposal, report, briefing and questions.
- **MIT-M** · MIT Department of Mechanical Engineering, [Communications Requirements and Guidelines](https://meche.mit.edu/node/781). Mechanical engineering reporting, calculations with units, oral reports, drawings and notebooks.
- **MIT-F** · MIT Mechanical Engineering Communication Lab, CommKit, [Figure Design](https://mitcommlab.mit.edu/meche/commkit/figure-design/). Match the claim, evidence, form and audience.
- **MIT-R** · MIT Mechanical Engineering Communication Lab, CommKit, [Journal Article: Results](https://mitcommlab.mit.edu/meche/commkit/journal-article-results/) and [Journal Article: Discussion](https://mitcommlab.mit.edu/meche/commkit/journal-article-discussion/). Present observations and interpret them in context. The course adapts that distinction to an internal bench report.
- **MIT-P** · MIT Mechanical Engineering Communication Lab, CommKit, [Thesis Proposal](https://mitcommlab.mit.edu/meche/commkit/thesis-proposal/) and [Technical Presentation](https://mitcommlab.mit.edu/meche/commkit/technical-presentation/). Motivate work, explain how it will answer a question and guide the audience through a presentation.
- **NASA** · NASA, *Systems Engineering Handbook*, [Appendix C: How to Write a Good Requirement](https://www.nasa.gov/reference/appendix-c-how-to-write-a-good-requirement/). Clarify the actor, action, rationale, conditions, traceability and verifiability.
- **DESIGN** · Malte Ubl, [Design Docs at Google](https://www.industrialempathy.com/posts/design-docs-at-google/). First-person practitioner account of scope, alternatives, trade-offs and design review.
- **ADR** · Michael Nygard, [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions), 2011-11-15. Original small, status-bearing architecture decision records and supersession.
- **REVIEW** · Google Engineering Practices, [How to write code review comments](https://google.github.io/eng-practices/review/reviewer/comments.html). Apply reasoned, respectful and severity-labelled review to engineering prose.
- **NIST** · Barry N. Taylor and Chris E. Kuyatt, *Guidelines for Evaluating and Expressing the Uncertainty of NIST Measurement Results*, 1994 ed., NIST Technical Note 1297, [§7 Reporting Uncertainty](https://www.nist.gov/pml/nist-technical-note-1297/nist-tn-1297-7-reporting-uncertainty). Document the basis for an uncertainty statement and for any probability interpretation. Parkline uses a stipulated timing error bound without probability.

## Coverage map

The Google rows map the complete published objective lists for One and Two. The MIT-W rows map the syllabus description and all calendar topics. The other rows record supporting coverage rather than adopting a second professional genre wholesale.

| Topic | Reference | Destination |
| --- | --- | --- |
| Audience, assumed knowledge, curse of knowledge, idioms, document scope and audience | G1 | writing-for-a-decision, audience-and-explanations |
| Terminology and abbreviations, ambiguous pronouns, active and passive voice | G1 | audience-and-explanations |
| Engaging, clear and shorter sentences, effective paragraph leads and single topics | G1 | audience-and-explanations, constructive-review |
| Bulleted and numbered lists, key points up front, breaking topics into sections | G1 | audience-and-explanations, design-docs |
| Punctuation mechanics for commas, parentheses, colons, dashes and semicolons, beginner Markdown syntax | G1 | Deferred to a dedicated style and authoring guide. |
| First drafts, subsequent drafts, self-editing techniques | G2 | audience-and-explanations, constructive-review, revision-lab |
| Organising large documents, scope and prerequisites, documentation types and systematic explanation of complex topics | G2 | audience-and-explanations, engineering-handoffs, design-docs, reports-and-uncertainty |
| Captions, density, emphasis and overview illustrations | G2 | evidence-diagrams |
| Beginner tutorial writing and sample code from simple to complex | G2 | Deferred to developer documentation. The operator explanation teaches reader preparation and ordered actions. |
| LLM-assisted drafting, editing, formatting and summarisation | G2 | Deferred. The course centres on accountable engineering evidence and revision. |
| Genres, rhetorical situations, abstracts, stasis theory | MIT-W, session 1 | writing-for-a-decision, engineering-handoffs, reports-and-uncertainty, pilot-proposal. Formal stasis theory deferred. |
| Information management, academic integrity and use of sources, paraphrase | MIT-W, session 2 | evidence-brief, reports-and-uncertainty, constructive-review |
| Synthesis, structure and discourse analysis | MIT-W, session 3 | audience-and-explanations, reports-and-uncertainty. Formal discourse analysis deferred. |
| Genre analysis, rhetorical moves, metadiscourse and draft literature review | MIT-W, session 4 | engineering-handoffs, reports-and-uncertainty, pilot-proposal. Full scholarly literature review and formal metadiscourse deferred. |
| Peer review, concision, coherence and presenting | MIT-W, session 5 | constructive-review, audience-and-explanations, decision-presentation |
| Oral genre analysis and final revision | MIT-W, sessions 6–7 | decision-presentation, capstone. Academic genre-analysis presentation deferred. |
| Engineering calculations, reports, presentations, lab records and graphical material | MIT-M | evidence-diagrams, reports-and-uncertainty, decision-presentation. Detailed engineering drawing and notebooks deferred. |
| Project statement, written and oral proposal, progress and final reporting | MIT-O | reports-and-uncertainty, pilot-proposal, decision-presentation. Résumé, cover letter and academic literature review deferred. |
| Takeaway, evidence, labelling and visual hierarchy | MIT-F | evidence-diagrams |
| Observations, interpretation, limitations and reproducibility | MIT-R, NIST | evidence-brief, reports-and-uncertainty, revision-lab |
| Problem, work plan, expected outcomes, an oral through-line and questions | MIT-P | pilot-proposal, decision-presentation |
| Unambiguous and verifiable requirements, rationale and traceability | NASA | requirements-handoff |
| Context, goals, alternatives and consequences | DESIGN | design-docs |
| Context, decision, status and consequences, retaining superseded records | ADR | decision-records |
| Grounded review comments, reasons and severity | REVIEW | constructive-review |

## Outline

### Writing for engineering work

**Audience and revision.** Make a document useful to the person making its next decision.

| Lesson and minutes | Concepts and outcome in reading order | Preparation and media |
| --- | --- | --- |
| `writing-for-a-decision` · Who will use this note? · 5 | Explanation only. Introduce the Parkline station, link outage, gateway, dashboard acknowledgement and primary reader. Name the decision the message supports. | Entry skills. |
| `audience-and-explanations` · Explain the same system to two readers · 12 | Contrast an operator explanation with an engineer explanation. Define terms once, name the actor, put the key point up front, order tasks, preserve technical meaning during a revision. | writing-for-a-decision. Compare original and revision in reading order. |
| `constructive-review` · Write a comment the author can act on · 11 | Locate an issue, explain its consequence, label urgency and ask for a specific repair. Keep the resolved reasoning in the artefact. | audience-and-explanations. Compare comments on the same passage. |

Unit check `writing-review-check` tests audience, accuracy during revision and review severity.

**Engineering handoffs.** Turn an operational need into a design discussion and an inspectable decision.

| Lesson and minutes | Concepts and outcome in reading order | Preparation and media |
| --- | --- | --- |
| `engineering-handoffs` · What must the next team know? · 5 | Explanation only. Follow one need into a requirement, design document and decision record. | audience-and-explanations. |
| `requirements-handoff` · Write a requirement someone can verify · 13 | Separate need, obligation, rationale and test. Define restored-link trigger, four expected IDs, completion at acknowledgement, inclusive deadline and run coverage. | engineering-handoffs. Compare two handoff artefacts. |
| `design-docs` · Make a design reviewable · 14 | State context, goals and scope. Trace immediate upload versus local queue, criteria, downside and open question. Ask for review of a consequential trade-off. | requirements-handoff, constructive-review. Labelled system path figure. |
| `decision-records` · Record why the team chose a design · 11 | Record a scoped queue decision, its motivation, status and consequences. Explain when and how to supersede it. | design-docs. Compare meeting note and ADR. |

Unit check `handoff-check` tests verifying an obligation, reviewing an alternative and preserving a prior decision.

### From test evidence to decisions

**Evidence and uncertainty.** Make a measured claim as precise as the test warrants.

| Lesson and minutes | Concepts and outcome in reading order | Preparation and media |
| --- | --- | --- |
| `evidence-brief` · What did the test actually establish? · 6 | Explanation only. Build from evidence record through result and interpretation to action. Distinguish a timing bound from variation between runs. | requirements-handoff. |
| `evidence-diagrams` · Draw the boundary before showing the result · 12 | Choose a process diagram or comparison view for a question. Label run, endpoints, seconds and missing observation. Supply a caption and a text alternative. | evidence-brief, design-docs. Timing boundary figure and raw observation table. |
| `reports-and-uncertainty` · Report what happened and what it supports · 15 | Question, method, raw results, summary, interpretation, limits and next test. Apply a stipulated ±1 s elapsed-time bound to an inclusive 20 s deadline. | evidence-diagrams. Worked bench report and threshold figure. |
| `revision-lab` · Revise a claim when the evidence changes · 16 | Choose evidence set and audience, interpret run-level evidence, then select and compare a revision and a reasoned example. | reports-and-uncertainty. Interactive revision lab. |

Unit check `evidence-check` tests comparison integrity, the inclusive boundary and uncertainty about generalisation.

**Approval and presentation.** Reshape the same evidence for a reversible next step.

| Lesson and minutes | Concepts and outcome in reading order | Preparation and media |
| --- | --- | --- |
| `decisions-in-practice` · What should we ask the sponsor to approve? · 5 | Explanation only. Distinguish reported findings, a future work proposal and a live briefing. | reports-and-uncertainty. |
| `pilot-proposal` · Propose a bounded next step · 11 | Connect evidence to a resourced ask, accountable work, a success criterion and a stop rule. | decisions-in-practice, revision-lab, decision-records. |
| `decision-presentation` · Brief the decision and answer questions · 12 | Lead with the ask, show the strongest decision-relevant evidence, retain salient uncertainty and answer a predictable challenge. | pilot-proposal, evidence-diagrams. Compare two briefing sequences. |

Unit check `briefing-check` tests the approval request and its preservation under questions. The `parkline-decision-packet` capstone adds an unseen synthetic run and asks for a traceable result, a reviewable revision and a sponsor briefing. Closed questions score interpretation. The learner uses the supplied criteria to review their prose, artefacts and spoken rehearsal.

## Labs

Seven short labs use the pure functions in [models.js](../src/courses/technical-writing-communication/labs/models.js). None scores a person or a text.

| Lesson | Lab | What changes | Verification witness |
| --- | --- | --- | --- |
| `audience-and-explanations` | Reach the action in time | Position of the action, reading time | 114 words at 240 a minute need 28.5 s |
| `requirements-handoff` | Change one word of the rule | Stop event, readings judged, limit | Run B1 passes on its 18 s average and fails on every reading |
| `design-docs` | Share one link | Sending order, backlog, traffic | Four readings of 3 s return after 12 s or 27 s |
| `evidence-diagrams` | Draw a missing time | Four ways to treat ID 44 | Averages of 16.3 s, 12.3 s and 19.8 s, or none |
| `reports-and-uncertainty` | Test a time against the limit | Recorded time, error bound | 19 s ± 1 s is in time and 19.5 s ± 1 s is unresolved |
| `pilot-proposal` | Open the gate to the pilot | Slowest readings, agreed limit, runs done | Any unresolved result keeps the gate shut |
| `decision-presentation` | See what four successes can show | Successes in a row | Four allow a true rate of 47%, and 59 are needed for 95% |

`parkline-revision`, Parkline claim revision, in `revision-lab`. Select the matched normal-load evidence or add the separate busy-load run, select the audience and commit one of the proposed revisions. Reveal the documented timing result, the original claim paired with the learner's revision and a reasoned example for the named reader. The baseline and candidate remain labelled by configuration and load. Show exact required readings and all raw observations with units and conditions.

Synthetic ledger B1 (current design, normal load) is 9, 14, 22 and 27 s. Q1 (queue, normal load) is 8, 11, 13 and 15 s. Q2 (queue, busy load) is 12, 17, 20 s and no acknowledgement by the 30 s end of an operational log. The inclusive deadline is 20 s and the stipulated error bound for an observed elapsed time is ±1 s. B1 gives two confirmed timely and two definitely late. Q1 gives four confirmed timely. Q2 gives two confirmed timely, one unresolved and one absent. A missing acknowledgement has no numeric elapsed time. The busy run adds a limit to a claim and supplies no matched busy-load baseline or evidence of production reliability. It cannot establish the cause of the missing acknowledgement.

Keep case state deterministic. Use native controls, retain focus after evaluation and reset to a reproducible initial state. Use the shared lab and figure cards. Compare the original and revised passages in the same reading order in a paired desktop grid and a single phone column. Put the audience and decision above the comparison. Give figures readable labels, captions and text equivalents. Each result table must fit, or use a named horizontal region with Left, Right, Home and End navigation. Verify 320 and 1,280 px, both themes, keyboard, touch, reduced motion, enlarged text, section jumps and zoomed figures.

The seven original-and-revised worked examples use the same reading order as the lab. They pair short passages at desktop width and stack them on phones or with enlarged text. The shared case context comes first and the longer method, results or rationale follows the pair.

## Drawings

Every lesson opens with an everyday comparison and has a drawing beside each concept that a picture can explain, 38 in all. The revision lab draws the selected runs above their ledger. The captions are in [diagrams.js](../src/courses/technical-writing-communication/content/diagrams.js) and the drawings are in the [figures folder](../src/courses/technical-writing-communication/figures).

## Future candidates

- Full developer tutorials, documentation information architecture, code-example design, Markdown syntax and punctuation conventions.
- Formal argument and discourse analysis, academic genre analysis, citation styles, longer research reports and literature reviews.
- Thesis and grant genres, portfolios, résumés, formal poster presentations and media-specific production.
- Engineering drafting and lab notebook practice, formal metrological uncertainty budgets and population-level reliability claims.
- LLM-assisted technical writing and its verification workflow.

## Excluded topics

None. The fictitious case covers non-safety-critical environmental monitoring.

## Validation and integration

### Independent review dispositions

See the [registered candidate review](batch-13/reviews/technical-writing-communication.md) for the original findings.

- **1. Direct capstone evidence.** The project links REC-01 and V-01, the observation ledger, BR-01, ADR-07 and P-02 with short statements of scope. The project and its evidence criteria remain separate from the scored interpretation questions.
- **2. Live-freshness gate.** DD-04 defines the generation-to-acknowledgement interval. P-02 assigns the operations sponsor and test engineer to agree the per-ID limit and test coverage before running both configurations. The sponsor reviews the BR-01 follow-up with the plan, logs and separate results for replay and freshness. The briefing and capstone carry forward the hold when either check lacks confirmed evidence.
- **5. Matched replay.** V-01 fixes the shared workload and bench controls, specifies the restoration-triggered harness re-send without human response delay, and identifies the candidate's own replay initiation. BR-01, P-02, the capstone and the verifier lab example describe the counts as end-to-end comparisons under those procedures.
- **6. Revision lab comparison.** The checked result names the reader and decision immediately above the original claim and selected revision. The passages share a row when both fit and stack original first at narrow widths or enlarged text. The model revision follows the comparison.

### Maintainability review

- The review follow-up keeps presentation in the existing lab and uses the standard Markdown renderer for direct capstone links. Comparing the assessment exports against `32806f44` confirmed the same five assessment IDs and revisions and all 13 question records. The full Node suite passed with 726 passing and three database-gated skips. Typecheck and the production build passed.
- The Node-importable manifest owns the lesson order, glossary, reference sheet and assessment IDs. Fieldbook's lab and figure cards, source disclosures, assessment forms and navigation retain ownership of their shared behaviour. The lab and diagrams enter through lazy imports. The ledger shared by the reading and lab uses one set of synthetic records.
- The two optional refreshers resolve from the lessons where they are useful. The integration registry can also surface the requirements refresher from the overview through its preparation map. No prerequisite gating or progress migrations are needed. The course and its lesson IDs remain the same throughout the implementation.
- The author checked the matched and unmatched claims against the run ledger, the inclusive 20 s boundary against the timing figure, and the capstone counts against the given intervals. Node exercises both ends of the rule, the unresolved interval, a missing acknowledgement and the capstone runs. The assessment distinguishes scored interpretation from review of learner-authored artefacts. The registered candidate received independent technical and instructional review. Human subject-matter approval remains pending.
- The course registered in a disposable copy of the app. The shared professional-discipline membership assertion required adding the new ID in that copy. The integration lead owns the real registry, its preparation map and that shared assertion. With the disposable registration and expectation in place, `npm test` reported 713 passing and three database-gated skips. `npm run typecheck` and `npm run build` passed. The build emits the existing bundle size and dependency-directive warnings.

### Desktop acceptance

- The review follow-up verified the checked original and selected revision share a row at 1,280 × 800 with default text and stack in reading order at 200% text. Chromium and WebKit passed in both themes with keyboard selection and focus retained on Check revision.
- Chromium and WebKit at 1,280 × 800 rendered the built app in both themes. The course-specific Playwright suite exercised the catalog, direct lesson routes, each unit's preparation flow, both published refreshers, curricular search, glossary, revealable practice, reference sheet, Sources, course completion and score persistence. The lab comparison displayed the two revisions beside each other at default text size.
- Checked diagram names and descriptions both in the lesson and in the expanded dialog. Keyboard expansion, zoom and Escape returned focus to the trigger. The lab section jump focused the intended section. Radio selection, checking revisions, pointer activation on desktop and reset worked through the lab card.

### Mobile acceptance

- The review follow-up tested at 320 and 390 px in both themes and browsers. Touch selection and checking worked, and the original claim, selected revision and model example stayed in order at default and 200% text. From a direct capstone entry at 320 px in dark theme and enlarged text, all five evidence links reached their records and browser Back returned to the task.
- Chromium and WebKit at 320 × 800 wrapped the paired revisions in reading order. With 200% root text in both themes, page width stayed at 320 px. Both touch-emulated browsers selected and checked a revision, reset the result and opened and closed the design figure. Measured touch targets were at least 44 px high for the revision choice and action buttons.

### Adversarial UI testing

- The review follow-up and existing course specs passed all 14 checks in each browser against the built app. The comparison tests checked page width, stale feedback after changing the reader and browser errors, while the existing lab scenarios exercised the missing acknowledgement and reset.
- Both engines passed the same seven course checks on the production build. The evidence ledger retained an absent acknowledgement with no fabricated time. With real keyboard focus, Left and Right scrolled the table and Home and End reached its edges. The last ID column was reachable even at 320 px with enlarged text.
- The lab cleared stale feedback on changing evidence or audience. The overclaim and the bounded choice returned different feedback. Reset restored the normal-load records, initial reader and empty choice and retained keyboard focus. Exercises used reduced motion and checked page-level overflow and browser errors.
- The full Chromium regression run reported 712 passing and one navigation-context interruption in the existing Sensor Fusion & State Estimation 320 px light check while the validation copy was being updated. That check passed twice against the same registered app after the copy stabilised. The final course prose passed the focused production matrix in both engines.
