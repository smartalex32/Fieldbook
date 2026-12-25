# Technical Leadership course plan

## Audience and scope

Technical Leadership (`technical-leadership`) belongs to the professional domain. It starts at Foundations and progresses to applied and advanced engineering decisions. The default audience is STEM professionals, including engineers beginning to lead work through peers. On entry, learners can describe a team handoff, read a labelled observation record, compare integers and add or subtract whole hours. Equivalent experience from a project team is sufficient. Exercises use a browser and short written artefacts. No coding, hardware, reporting relationship or prerequisite course is required.

The original fictional Alder Museum case follows one proposed humidity-records upgrade from bench evidence to an operating pilot. Gallery teams read preserved measurements. No collections safety thresholds or automatic controls enter the case. The classroom release requirements, role agreements, estimates, dates, identifiers and observations are synthetic. Use international English, time in minutes and working hours, and the Fieldbook app components. The study estimate adds lesson times and a separate allowance for unit reviews and capstone work. This is a full implementation with no plan approval checkpoint.

The course owns technical decision rights, engineering integrity, agreements between teams, work delegation, mentoring, review, standards, debt and disagreement. The adjacent People Management for Engineers scope covers hiring, staffing, work agreements, career development, performance and employment decisions. Alder's engineering manager confirms available capacity, while the technical lead authorises engineering choices within the pilot charter. Formal governance and reporting lines vary by organisation. Engineering Ethics owns professional obligations and formal escalation. Systems Engineering and Software Architecture & System Design own detailed requirements, trade studies and architecture methods. Technical Project Management owns critical paths, cost forecasts and programme commitments. Technical Writing & Communication owns reader-centred writing and revision. Engineering Process & CMMI owns process appraisal and institutional capability.

## Preparation by stage

| Skill | First use | Preparation |
| --- | --- | --- |
| Read a handoff, compare a result with a limit, add whole hours | `who-keeps-the-decision` | Entry assumptions above. Numbers enter after the opening. |
| Identify who decides, challenges, approves and does the work | `map-decision-rights` | `who-keeps-the-decision` introduces the distinction. |
| Separate a requirement, preference and unknown | `frame-a-technical-decision` | `map-decision-rights` fixes authority; framing teaches the categories before the first comparison. |
| Trace a versioned handoff and compare a replay record with its requirement | `read-the-interface-evidence` | `what-changes-at-a-boundary` introduces the exchange and audiences. Optional `systems-engineering/interface-contracts` expands interface semantics. |
| Use entry criteria and separate a finding from a disposition | `lead-the-design-review` | Read the evidence bridge first. Optional `technical-writing-communication/constructive-review` provides review wording and `software-architecture-system-design/architecture-decisions` expands the decision record. |
| Match a versioned handoff to the right receiver and authorisation | `coordinate-the-pilot` | Apply the review disposition to downstream work. Optional `technical-project-management/build-a-release-gate` expands artefact, receipt and approval tracking. |
| Define bounded discretion and give feedback grounded in observed work | `delegate-an-engineering-outcome`, `mentor-through-a-review` | `how-ownership-spreads` introduces outcome, discretion and feedback. Mentoring builds on the delegated checkpoint. |
| Design an observable standard and review its exception | `set-an-engineering-standard` | `when-a-pilot-becomes-a-precedent` introduces defaults and expiry; earlier review and interface evidence supply the test. Optional `engineering-process-cmmi/assign-process-ownership` expands upkeep and authority. |
| Compare effort, evidenced recurring friction and capacity under operational obligations | `prioritise-technical-debt` | Advanced opening introduces debt, and prioritisation teaches effort subtraction, multiplication and limits before interpretation. |
| Diagnose a disagreement and make a bounded request | `work-through-disagreement` | Practice follows authority, review, coordination and capacity. The lesson introduces the conflict method and decision routing. |
| Combine role, evidence, exception and capacity into a revision | Capstone | Direct links in the project prompt lead to the role card, pilot evidence, change packet, delegation and mentoring examples, evidence standard and debt ledger. |

## Sources

All sources were opened and verified on 2026-12-09. MIT's published curricular framework and NASA's published body of practice supply independent coverage inventories. The course applies the ideas to a small software and operations collaboration. NASA's governance and MIT's programme expectations describe their own settings.

- Bernard M. Gordon-MIT Engineering Leadership Program and Daniel J. Riccio-MIT Graduate Engineering Leadership Program. *Capabilities of Effective Engineering Leaders*, v5.1, February 2025, pp. 2–7. The six capability categories support evidence under uncertainty, relationships, influence, delegation, feedback, architecture and project judgment. [MIT capability framework](https://gel.mit.edu/wp-content/uploads/2025/03/Capabilities_v5.1.pdf)
- National Aeronautics and Space Administration. *NASA Systems Engineering Handbook*, NASA/SP-2016-6105 Rev. 2, chapter 6, §§6.1–6.8. The eight crosscutting practices support role and technical planning, controlled interfaces, evidence, technical assessment and decision analysis. [NASA handbook chapter 6](https://www.nasa.gov/reference/6-0-crosscutting-technical-management/)
- Davidz, Heidi, lead author. *Technical Leadership in Systems Engineering*. Guide to the Systems Engineering Body of Knowledge, Part 5. Distributed expertise, clarity of technical roles, and shared work with managers. [SEBoK chapter](https://sebokwiki.org/wiki/Technical_Leadership_in_Systems_Engineering)
- Daniel J. Riccio Graduate Engineering Leadership Program. *6.9230 Critical Conversations for Technical Leaders*, Massachusetts Institute of Technology. Course purpose and outcomes on evidence, feedback, dissent, influence and repairing relationships. [MIT 6.9230](https://gradel.mit.edu/class/6-9230/)
- Carnegie Mellon University Software Engineering Institute. *Managing Technical Debt: Identify Technical Debt Items*, 22 September 2022. Identify concrete compromises, inventory consequences and evaluate effects over time. [SEI fact sheet](https://www.sei.cmu.edu/library/managing-technical-debt-identify-technical-debt-items/)

## Coverage map

| Coverage topic | Reference | Destination |
| --- | --- | --- |
| Initiative, decision under uncertainty, responsibility and follow-through, adaptation, trust and inclusion | MIT §1 | `map-decision-rights`, `frame-a-technical-decision`, `mentor-through-a-review` |
| Integrity and professional duties; broad self-development and career vision | MIT §1 | Integrity in evidence is exercised in `lead-the-design-review`; professional duties are scoped to Engineering Ethics and personal career development is deferred. |
| Inquiry, structured communication, negotiation, influence, diverse connections, constructive feedback, working with one's manager, empowering others | MIT §2; MIT 6.9230; SEBoK | `coordinate-the-pilot`, `delegate-an-engineering-outcome`, `mentor-through-a-review`, `work-through-disagreement`; formal reporting relationships are scoped to People Management. |
| Culture and context, customer needs, systems thinking | MIT §3 | `what-changes-at-a-boundary`, `coordinate-the-pilot`, `work-through-disagreement`; societal and environmental systems analysis is deferred. |
| Business and financial literacy, technology scanning | MIT §3 | Budget forecasting and financial analysis are scoped to Technical Project Management; systematic technology scanning is deferred. |
| Shared direction, problem framing, alternatives, solution goals and architecting | MIT §4 | `frame-a-technical-decision`, `read-the-interface-evidence`, `lead-the-design-review`, `coordinate-the-pilot` |
| Motivating environments and organisation design | MIT §§4–5 | Task autonomy appears in `delegate-an-engineering-outcome`; team formation, recruitment and individual performance are scoped to People Management. |
| Organisational alignment, power and influence, project execution, critical judgment, deployment and operation | MIT §5; SEBoK | `lead-the-design-review`, `coordinate-the-pilot`, `work-through-disagreement`; detailed schedule and resource controls are scoped to Technical Project Management. |
| Invention and innovation | MIT §5 | Feasible engineering alternatives in `frame-a-technical-decision`; commercialisation and intellectual property are deferred. |
| Knowledge, problem decomposition, inquiry and experiment | MIT §6 | `read-the-interface-evidence`, `lead-the-design-review`; domain-specific sensor and data knowledge is outside the teaching scope. |
| Technical planning and requirements management | NASA §§6.1–6.2 | `map-decision-rights`, `frame-a-technical-decision`, `coordinate-the-pilot`; detailed requirements development remains in Systems Engineering. |
| Interface management | NASA §6.3 | `what-changes-at-a-boundary`, `read-the-interface-evidence`, `coordinate-the-pilot` |
| Technical risk management | NASA §6.4 | `frame-a-technical-decision`, `coordinate-the-pilot`, `work-through-disagreement`; probabilistic analysis is deferred. |
| Configuration and technical data management | NASA §§6.5–6.6 | `read-the-interface-evidence`, `set-an-engineering-standard`; repository, data-rights and configuration programmes are outside scope. |
| Technical assessment and decision analysis | NASA §§6.7–6.8 | `lead-the-design-review`, `prioritise-technical-debt`, capstone; formal lifecycle gate schedules and multivariate scoring are outside scope. |
| Identify and manage debts with recordable consequences | SEI fact sheet | `when-a-pilot-becomes-a-precedent`, `prioritise-technical-debt` |

## Outline

### Foundations · Own a technical decision

Unit `technical-ownership` opens with the difference between a technical call and staffing, then reviews a new ownership and evidence scenario.

| Lesson | Teaching order and outcome | Preparation | Visual |
| --- | --- | --- | --- |
| `who-keeps-the-decision` · Who keeps the decision? · 5 min | Museum problem → technical ownership → decision rights → accountable follow-through. Explanation only. | Entry | None |
| `map-decision-rights` · Map decision rights and ownership · 11 min | Case charter → decision, challenge, approval and implementation roles → explicit escalation and transfer. Produce a role card. | Opening | Authority diagram |
| `frame-a-technical-decision` · Frame a decision under uncertainty · 13 min | Desired outcome → mandatory conditions and preferences → comparable alternatives and missing evidence → reversible decision with trigger. Write a decision brief. | Role card | None |

### Applied · Lead work across interfaces

Unit `architecture-and-coordination` carries a decision across Architecture, Collections Data and Operations. The cumulative check connects contested evidence to a handoff.

| Lesson | Teaching order and outcome | Preparation | Visual |
| --- | --- | --- | --- |
| `what-changes-at-a-boundary` · What changes at a team boundary? · 5 min | Gallery record path → interface promise → coupled rollout → separate receipts. Explanation only. | Decision brief | Record path |
| `read-the-interface-evidence` · Read a versioned evidence packet · 7 min | Local bridge: stable identity, legacy receiver, fixed envelope, distinct observed/missing/failing results. Explanation only. | Opening | None |
| `lead-the-design-review` · Lead a review that can make a decision · 16 min | Review entry and success criteria → independent challenge → disposition and follow-up. Produce a traceable architecture recommendation. | Opening and evidence bridge | Paired records and review lab |
| `coordinate-the-pilot` · Coordinate a pilot across teams · 13 min | Supplier and receiver → acceptance and approvals → staging, monitoring and rollback. Build a handoff with named receipt. | Reviewed choice | None |

Unit `technical-team-development` moves from one lead doing the work to a colleague owning a bounded result. The assessment distinguishes delegated action, retained authority and effective feedback.

| Lesson | Teaching order and outcome | Preparation | Visual |
| --- | --- | --- | --- |
| `how-ownership-spreads` · How ownership spreads across a team · 5 min | Review bottleneck → delegated scope → mentoring as practice and feedback. Explanation only. | Pilot plan | None |
| `delegate-an-engineering-outcome` · Delegate an engineering outcome · 12 min | Definition of done → discretion → checkpoint and escalation → adjust support. Write a delegation agreement. | Opening and pilot | None |
| `mentor-through-a-review` · Mentor through a technical review · 12 min | Concrete observation → ask for reasoning → worked feedback → repeat under reduced support. Prepare a follow-up exercise. | Delegation | Paired comments |

### Advanced · Keep decisions healthy as conditions change

Unit `engineering-direction` distinguishes standards, debt and contested priorities. Its assessment combines exception handling, capacity and influence.

| Lesson | Teaching order and outcome | Preparation | Visual |
| --- | --- | --- | --- |
| `when-a-pilot-becomes-a-precedent` · When a pilot becomes a precedent · 5 min | Temporary choice → standard, exception and debt → new evidence as trigger. Explanation only. | Pilot and mentoring | None |
| `set-an-engineering-standard` · Set an engineering standard people can apply · 13 min | Scope and observable default → named evidence, review and exception → adoption and retirement. Draft an enforceable standard. | Opening and reviewed choice | None |
| `prioritise-technical-debt` · Prioritise technical debt within capacity · 17 min | Inventory design compromise → repayment and evidence of recurring effort → protected capacity, combinations and sensitivity. Recommend a portfolio. | Opening and standard | Capacity lab |
| `work-through-disagreement` · Resolve disagreement and influence across teams · 16 min | Separate fact, preference and authority → fact-finding or bounded proposal → escalation, recorded dissent and repair. Respond to new evidence. | Debt comparison, pilot and role card | None |

Capstone `alder-pilot-decision` uses a new evidence packet and capacity change. Learners produce a versioned technical decision, safe next step, handoff, coaching checkpoint and exception/debt disposition. Direct lesson links make the full case usable from the project page. Lesson study totals 150 minutes. Allow 16 minutes across four unit reviews and 25 minutes for the capstone, for 191 minutes overall.

## Labs

- **Alder design review** (`lead-the-design-review`). Select an option and a recorded evidence packet. Compare the fixed 200-record, 15-minute envelope, integrity across supported receivers and rollback rehearsal. The live result gives the evidence ID, disposition and reason. Cases include an observed failure, unavailable evidence, an exact-limit run and a compliant option. The fictional observations establish eligibility for Mara to record technical entry to a scoped pilot. Nadia still owns activation.
- **Alder debt planning** (`prioritise-technical-debt`). Select a planning window and toggle debt items. Compare combined repayment with capacity after protected duties. Inspect projected hours of recurring work avoided under explicit activity counts, ownership and uncertainty. Activities are fixed, benefits are assumed independent, costs are indivisible and capacity belongs to one compatible skill pool. Mapping savings depend on the adapter remaining in use for the counted onboardings.

Seven further labs use the pure functions in [models.js](../src/courses/technical-leadership/labs/models.js). None gives a person a score.

| Lesson | Lab | What changes | Verification witness |
| --- | --- | --- | --- |
| `map-decision-rights` | Find who must say yes | Five kinds of change | Going live needs Mara and Nadia. A contract change adds Ivo. |
| `frame-a-technical-decision` | Clear the backlog in time | Backlog, sending and arriving rates | 200 readings at 21 out and 1 in take 10 min |
| `coordinate-the-pilot` | Be ready before the gallery opens | Version date, check lengths, booking, shared slot | A version on day 5 is ready on day 9, or day 7 with a shared slot |
| `delegate-an-engineering-outcome` | Place a checkpoint | Checkpoint, wrong turn, first outside use | A checkpoint before the wrong turn finds nothing |
| `mentor-through-a-review` | Try to fool a check | Fault and comparison | A swapped reading passes the count and fails the identifier match |
| `set-an-engineering-standard` | Keep exceptions from piling up | New exceptions, end dates and length | Two a month for three months settle at six |
| `work-through-disagreement` | Test whether a dispute matters | Two upkeep estimates, branches, upgrade cost | Estimates of 2 h and 5 h both favour the adapter at six branches and 40 h |

## Drawings

Every lesson opens with an everyday comparison and has a drawing beside each concept that a picture can explain, 42 in all. The optional follow-up packet stays as text because the review lab draws it. The captions are in [diagrams.js](../src/courses/technical-leadership/content/diagrams.js) and the drawings are in the [figures folder](../src/courses/technical-leadership/figures).

## Deferred depth

Commercialisation, intellectual property, broad career and organisational development, technology scanning, financial and probabilistic decision models, formal lifecycle boards, and enterprise-scale standards adoption require additional study and evidence. These are scope boundaries for this implementation.

## Excluded topics

Formal employment actions, legal obligations and collections-control design, because each requires different authority, preparation and evidence.

## Integration handoff

The new course adds 3 groups, 4 units, 14 lessons, 9 worked examples, 18 revealable practice items, 4 unit assessments and 1 capstone with 16 scored questions in total. Five lessons are explanation-only, including the replay evidence bridge. The course has 42 original diagrams, 9 deterministic labs, 20 glossary entries, 7 reference entries and a Sources page.

The integration registry owns the professional-domain entry and optional overview refreshers. The lessons also link to these existing preparation routes at first use.

| Published course and lesson ID | Use |
| --- | --- |
| `systems-engineering/interface-contracts` | Read a versioned exchange before evaluating results. |
| `software-architecture-system-design/architecture-decisions` | Keep a revisitable architecture decision record. |
| `technical-writing-communication/constructive-review` | Write actionable engineering review feedback. |
| `technical-project-management/build-a-release-gate` | Track receipts and authorisations for the live handoff. |
| `engineering-process-cmmi/assign-process-ownership` | Match upkeep, approval and evidence to a standard owner. |

## Review and validation evidence

### Maintainability review

Codex/Sol author self-review, 2026-12-09. Traced the Node-importable manifest through the curriculum, data, assessments and lazy media. Checked every earlier lesson dependency, bridge use, preparation route, capstone evidence link, answer choice and feedback. Recomputed all eight debt selections in each of the three windows and screened all six replay records, including inclusive timing, a measured failed receipt and missing recovery evidence. The review uses explicit approval roles and keeps the one-gallery workload and gate fixed across release combinations. Source-backed concepts use the five verified publications above. All measurements, estimates and policy details for Alder are fictional.

The recorded study time corrects the initial plan’s arithmetic. Temporary registration also exposed an exact professional-domain membership assertion. Validation used a temporary expectation update alongside registry entry and refresher routing. The integration branch owns the permanent registry, the published-catalog compatibility fixture, the domain expectation and roadmap.

### Desktop acceptance

Chromium and WebKit exercised both themes and reduced motion at 1,280 × 800, including 200% root text. Tested catalog and lesson navigation, deep links, glossary and practice, assessment and progress persistence, capstone evidence, both figures, both labs, Reference and Sources. Pointer activation and native keyboard navigation were checked. WebKit on macOS used Option-Tab for full form-control navigation. Chromium layout was also visually inspected at standard text size.

### Mobile acceptance

Chromium and WebKit at 390 × 800 and 320 × 800 with mobile and touch emulation, both themes and reduced motion. The 320 px checks applied 200% root text. Walked every lesson, operated both labs, tapped the debt option labels and reset controls, expanded and panned the diagrams and opened the source coverage map and capstone evidence links. Used native selects with Playwright option selection and emulated touch for the buttons and checkboxes. Chromium visuals were inspected at narrow widths. Physical devices and a screen reader were outside this pass.

### Adversarial UI testing

Exercised an empty debt selection, the exact allowance, all items over capacity, reduced capacity, the exact replay-time boundary, missing evidence and a failing receipt. Checked reset, keyboard focus, polite result updates, keyboard panning and hit testing of the last coverage-table column when it overflowed. The matrix checks the viewport for page overflow and uncaught errors. Curriculum search was exercised with an unbroken CJK and emoji query and a valid concept title.

### Test results

- `node --test test/technical-leadership.test.js` passed all 5 focused tests. `npm test` passed 731 tests with 3 PostgreSQL-gated skips. `npm run typecheck` and `npm run build` passed with temporary registration.
- `npm run test:browser -- --browser=chromium browser/technical-leadership.spec.js` and the equivalent WebKit command passed all 8 focused tests per engine with the final temporary registry entry and refresher links.
- The full Chromium run exercised 746 tests. It recorded 743 passes, including all 8 Technical Leadership tests. Three existing tests were interrupted around Vite page reloads during that run: the blackbody peak check and the two 320 px Electrical Engineering Fundamentals lesson sweeps. All three passed the full suite’s `--last-failed` rerun on stable files. They also passed targeted reruns from `fd215e2e`. The initial run and reruns are recorded separately.

### Review boundaries

The assessments score discrete decisions under the Alder charter. The capstone criteria guide self-review of work samples and leave competing preferences and interpersonal judgment to reasoned interpretation. The author checked keys, sources and sequencing. Workplace adoption would require local authority and evidence arrangements.

### Independent review dispositions

Codex/Sol addressed the course-local findings on 2026-12-09. Integration owns the shared lab recovery and text sizing in findings 2 and 3. Human subject-matter approval remains pending. [Independent review of the registered course](batch-14/reviews/technical-leadership.md#ranked-findings)

| Finding | Course disposition |
| --- | --- |
| 1 | The activation question starts after Mara records technical entry for the exact build combination. The packet criteria ask who can record it once the evidence qualifies. Ivo’s contract approval and Nadia’s live permission follow in the scored scenario. The changed premise advances the unpublished capstone to revision 2. IDs and keyed answer positions are preserved. A revision-1 capstone score is stale. Existing unit scores and the last-visited lesson still resolve. |
| 4 | The mapping forecast assumes the adapter remains in use for all five onboardings in the reduced window. The lab and capstone require a fresh comparison if the adapter is retired. With the other estimates held fixed, the fixture (6 h cost) and archive links (8 h cost) each project 3 h avoided, and their 14 h combined cost exceeds the 10 h allowance. |
| 5 | The live design-review status includes the reason alongside its evidence ID and disposition. E-19 gives the measured overrun reason and E-20 gives the missing recovery reason. |
| 6 | The delegation practice now moves the checkpoint from the first reconciliation to review of Sol’s completed packet. Direct links from the capstone reach the delegation and mentoring examples. |
| 7 | The replay screen requires a positive finite elapsed duration and accepts the exact 15 min limit. It reports missing timing, invalid timing and measured overrun separately. A recorded failed rehearsal and missing recovery evidence have different findings and follow-up actions. |

#### Course-local validation after the fixes

- **Maintainability review.** Compared the five assessment IDs, all 16 question IDs, choices and keyed positions with `1b2ec3cf`. The catalog contract and score tests verified the published routes and capstone-only revision. The eight focused Node tests, typecheck and production build passed.
- **Desktop acceptance.** On the production build at 1,280 × 800, Chromium 159 and WebKit 27.2 followed all nine links from a fresh capstone, revealed the corrected practice answer, submitted the four scored choices and confirmed persistence after reload. Keyboard activation operated links, choices, reveals and resets. Each engine passed the eight-test course spec.
- **Mobile acceptance.** The same production spec covered 390 and 320 px in both themes. At 320 × 800, dark theme and 200% root text, touch followed all nine links, revealed the answer, submitted the capstone, toggled debt items and reset both labs in both engines. The matrix used Playwright option selection for native selects.
- **Adversarial UI testing.** The production sweep matched all six replay dispositions and all 24 debt comparisons in both engines at 1,280 and 320 px, with 200% root text. It verified the E-19 to E-20 reason change and E-17 reset in accessibility snapshots, focus on the selected control during changes and on the reset control after desktop keyboard activation, and no page overflow or uncaught errors in those flows. Node tests rejected missing or invalid durations and distinguished missing recovery from a failed rehearsal. Screen-reader speech, including reset announcements, and physical-device checks remain pending.
