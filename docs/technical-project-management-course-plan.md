# Technical Project Management course plan

## Audience and scope

Batch 13 Engineering Execution. Manifest discipline is Professional Development (`professional`), difficulty Applied. Entry assumes experience contributing to a team project, reading rows and timeline scales, and adding, subtracting, multiplying and dividing quantities with units. Learners need no scheduling software or prior project management vocabulary. The default audience is STEM professionals, including software engineers new to combined hardware and software delivery. Use international English, hours for effort, working days for duration, kelvin differences for the logger acceptance tolerance, and fictional euro costs. Inputs supplied the course ID and scope, with public sources, no subject exclusions, and no checkpoint. A separate planning commit precedes authoring.

Learners start with engineering scope and finish by making a delivery recommendation with reproducible schedule, capacity, cost and release evidence. Allow 230 minutes for readings, worked examples and lab practice, plus approximately 35 minutes for unit reviews and the capstone.

## Preparation by stage

| Skill or concept | First use | Preparation |
| --- | --- | --- |
| Read acceptance evidence against a bounded claim | `define-engineering-scope` | `why-project-plans-change` introduces a checkable pilot objective. Optional Requirements Engineering refresher `req-verification-validation-acceptance` explains verdict and intended use. |
| Distinguish outputs, ownership and activities | `build-a-work-breakdown` | `define-engineering-scope` supplies the pilot boundary, authority and deliverables. |
| Multiply a quantity by a rate and express uncertainty | `estimate-effort-and-duration` | Entry arithmetic plus the WBS dictionary's outputs and limits. The lesson explicitly separates effort, elapsed working days, availability and waits. |
| Compute a weighted mean and carry a three-point estimate into a deterministic model | `three-point-estimates-and-pert` | `estimate-effort-and-duration` introduces ranges and equivalent units. `three-point-estimates-and-pert` introduces unequal weights before the worked calculation. |
| Read an activity network and compare arrival times at a join | `build-a-dependency-schedule` | `why-dates-move` introduces blocked work, and `read-a-network` covers arrows, a join, milestones, day boundaries and max/min. |
| Calculate early and late dates and explain equal drivers | `critical-path-and-float` | `read-a-network` and `build-a-dependency-schedule` establish the zero-lag network and earliest starts. |
| Compare time-phased demand and available role hours | `level-capacity-and-reforecast` | `estimate-effort-and-duration` distinguishes working time and effort. `critical-path-and-float` supplies early starts and float. |
| Read actuals and remaining durations at one cutoff | `status-a-baseline` | `why-evidence-changes-a-forecast` introduces a common cutoff, evidence, baseline and forecast. |
| Use money-weighted progress and interpret ratios | `measure-earned-value` | `status-a-baseline` fixes the same status cut for progress, forecast and costs. `measure-earned-value` defines PV, EV and AC before using signed differences and ratios. |
| Choose a delivery cadence and verify external dependencies | `choose-a-delivery-approach` and `build-a-release-gate` | `why-releases-need-evidence` introduces release authorisation, interface handoffs and fast feedback. |
| Tie a risk trigger to an owner and remaining schedule | `manage-risk-and-plan-recovery` | `forecast-cost-to-complete` supplies cost trade-offs and `build-a-release-gate` supplies constraints. Optional Risk Management & Decision Analysis refresher `identify-and-record-risks` explains conditions, events and consequences. |

The two external destinations are optional, published lesson routes. Integration owns permanent overview preparation links. All submitted practice starts from in-course material.

## Sources

Accessed 9 December 2026. GAO and NASA are independent core bodies of practice. The coverage map follows their scheduling contents and GAO's cost and EVM chapters. Supplemental sources narrow the treatment of PERT and adaptive work.

- **GAO Schedule.** U.S. Government Accountability Office. *Schedule Assessment Guide: Best Practices for Project Schedules*. GAO-16-89G, December 2015. Contents and Best Practices 1–10, especially Practices 2–4 (pp. 27–68), 6–7 (pp. 75–96), and 8–10 (pp. 99–145). [Full guide](https://www.gao.gov/assets/gao-16-89g.pdf)
- **NASA Schedule.** National Aeronautics and Space Administration. *NASA Schedule Management Handbook*. NASA/SP-2010-3403, March 2011. Contents and chapters 1–10, especially §§4.3–4.4, 5.3–5.8, 6.2–6.3 and 7.3–7.11. Use as a body of practice for schedule planning, analysis, maintenance, control and communication. [NASA Technical Reports Server](https://ntrs.nasa.gov/citations/20110012668) · [Full handbook](https://ntrs.nasa.gov/api/citations/20110012668/downloads/20110012668.pdf)
- **GAO Cost.** U.S. Government Accountability Office. *Cost Estimating and Assessment Guide: Best Practices for Developing and Managing Program Costs*. GAO-20-195G, March 2020. Contents and chapters 1–20, with chapters 6–11 for technical scope, WBS, ground rules, estimating and sensitivity, and chapters 18–19 for progress methods, variance and forecast. [Full guide](https://www.gao.gov/assets/gao-20-195g.pdf)
- **NASA Technical Planning.** National Aeronautics and Space Administration. *NASA Systems Engineering Handbook*, NASA/SP-2016-6105 Rev. 2, §6.1, Technical Planning. Establishes technical effort, inputs, resource constraints, WBS, interfaces and review planning. [Section 6.1](https://www.nasa.gov/reference/6-1-technical-planning/)
- **CMU PERT.** Chris Hendrickson, with Tung Au. *Project Management for Construction: Fundamental Concepts for Owners, Engineers, Architects, and Builders*. Carnegie Mellon University web edition. Chapter 11, §§11.2–11.4. Supports PERT formula and its treatment of merge bias, correlation and compression. [Advanced Scheduling Techniques](https://www.cmu.edu/cee/projects/PMbook/11_Advanced_Scheduling_Techniques.html)
- **Scrum Guide.** Ken Schwaber and Jeff Sutherland. *The Scrum Guide*, November 2020. Scrum Theory, Scrum Events and Scrum Artifacts. Supports inspection, adaptation, increments and the distinction between a review and release authorisation. [Official HTML edition](https://scrumguides.org/scrum-guide.html)

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Purpose, context, responsibilities and technical scope | NASA Schedule chapters 1–2, §§4.1–4.3, 4.5–4.9; NASA Technical Planning §6.1; GAO Cost chapters 1–3, 5–6 | `why-project-plans-change`, `define-engineering-scope`, `build-a-work-breakdown` |
| Tool functional, interface and technical requirements, contractor governance and workforce training | NASA Schedule §§2.3–2.6 and chapter 3, appendices C–D; GAO Cost chapter 1 | Deferred. The pilot uses a portable logic and evidence ledger. Tool selection, contractual submissions and role certification require a separate setting. Owner and external handoff practice goes to `build-a-release-gate`. |
| Capture all activities, dictionary, schedule detail and traceability | GAO Schedule Practices 1, 5; NASA Schedule §§4.4, 5.1–5.3 and 7.3; GAO Cost chapter 7 | `build-a-work-breakdown`, `build-a-dependency-schedule` |
| Sequence activities, milestones, dependencies, calendars, schedule health | GAO Schedule Practices 2, 4–5; NASA Schedule §§5.4–5.5, 7.3 | `read-a-network`, `build-a-dependency-schedule`, `build-a-release-gate` |
| Technical basis, assumptions, data quality, analogy, rates and build-up estimates | GAO Cost chapters 2, 4, 6, 8–10; GAO Schedule Practice 4; NASA Schedule §5.5 | `estimate-effort-and-duration`, `three-point-estimates-and-pert` |
| Sensitivity, three-point duration, correlation and schedule risk | GAO Cost chapters 11–12; GAO Schedule Practice 8; NASA Schedule §§5.7, 7.7, 7.9; CMU PERT §§11.2–11.3 | `three-point-estimates-and-pert`, `critical-path-and-float`, `manage-risk-and-plan-recovery`. Deferred depth includes simulation percentile delivery dates, correlation modelling and probabilistic cost contingency. |
| Resource assignment, loading and levelling | GAO Schedule Practice 3; NASA Schedule §§5.6, 7.8 | `level-capacity-and-reforecast`. Defer general multi-resource optimisation and calendar software integration. |
| Critical path, tied drivers, near-critical paths and float | GAO Schedule Practices 6–7; NASA Schedule §7.4 | `critical-path-and-float`. Deadline comparison shown separately from the unconstrained finish and float ledger. |
| Document, communicate, obtain approval and update with actuals | GAO Cost chapters 13–15; GAO Schedule Practices 9–10; NASA Schedule §§5.8, 7.5–7.6 and chapters 6, 8–10 | `status-a-baseline`, `forecast-cost-to-complete`, `manage-risk-and-plan-recovery`. Formal independent estimates, long-run archives and organisational statistics are deferred. |
| Budget across dates, progress measures, cost/schedule signals, forecast, corrective action | GAO Cost chapters 17–19; NASA Schedule §§5.3, 7.8, 7.10–7.11; CMU PERT §11.4 | `measure-earned-value`, `forecast-cost-to-complete`, `manage-risk-and-plan-recovery` |
| High-quality estimate criteria, formal EVMS validation, surveillance and over-target baselines | GAO Cost chapters 16, 20 | The witness and capstone apply documented and credible estimate checks. Defer formal audit, certification and reprogramming. |
| Compendium, reference cards, reporting templates and maturity checklists | NASA Schedule appendices A–B, E–G; GAO Schedule appendices I–VI; GAO Cost appendices | In-course Reference and `manage-risk-and-plan-recovery` cover working definitions and a decision report. Defer detailed agency templates, full audit practices and agency case histories. |
| Predictive and adaptive control, inspection and adaptation, evidence and release | NASA Schedule §§2.1–2.5 and 5.8; NASA Technical Planning §6.1; Scrum Guide Theory, Events and Artifacts | `choose-a-delivery-approach`, `build-a-release-gate`. Defer full framework accountabilities and portfolio scaling. |

## Outline

Groups and ordered unit IDs are listed below. A figure or lab appears alongside the first concept that needs it. Each unit concludes with a scored review. An id in the Preparation column is always an earlier reading.

| Group and unit | Lesson ID | Preparation | Outcome and media | Minutes |
| --- | --- | --- | --- | ---: |
| Plan the work · `scope-and-estimation` | `why-project-plans-change` | Entry | Explain how a checkable outcome bounds a plan. Orientation and scope-to-evidence figure. | 10 |
| | `define-engineering-scope` | `why-project-plans-change` | Write a boundary with acceptance, exclusions and decision authority. | 14 |
| | `build-a-work-breakdown` | `define-engineering-scope` | Produce a deliverable-oriented WBS and dictionary entry. Figure. | 15 |
| | `estimate-effort-and-duration` | `build-a-work-breakdown` | Compare analogy, parametric and bottom-up estimates and reconcile effort, wait and calendar. | 16 |
| Plan the work · `schedule-and-resources` | `why-dates-move` | `estimate-effort-and-duration` | Explain why a merge waits and why people can also constrain a date. Orientation. | 7 |
| | `read-a-network` | `why-dates-move` | Read a small activity network, arrows and boundaries. Bridge and figure. | 9 |
| | `three-point-estimates-and-pert` | `why-dates-move`, `estimate-effort-and-duration` | Calculate and interpret a weighted duration. Estimate lab. | 14 |
| | `build-a-dependency-schedule` | `read-a-network`, `three-point-estimates-and-pert` | Turn approved activity durations and handoffs into a forward schedule. | 17 |
| | `critical-path-and-float` | `build-a-dependency-schedule` | Compute late dates and classify both paths at a tie. Schedule lab. | 17 |
| | `level-capacity-and-reforecast` | `critical-path-and-float` | Compare role demand and capacity, then calculate feasible dates. Capacity lab. | 17 |
| Control delivery · `status-and-cost` | `why-evidence-changes-a-forecast` | `level-capacity-and-reforecast` | Explain why approved plan, observations and current forecast are separate. Orientation. | 7 |
| | `status-a-baseline` | `why-evidence-changes-a-forecast` | Rebuild the expected finish from evidence and remaining work. Figure. | 12 |
| | `measure-earned-value` | `status-a-baseline` | Compute and interpret PV, EV, AC, variances and indices at one cutoff. Figure. | 16 |
| | `forecast-cost-to-complete` | `measure-earned-value` | Reconcile a bottom-up forecast and an efficiency-based cross-check. | 14 |
| Control delivery · `release-and-recovery` | `why-releases-need-evidence` | `forecast-cost-to-complete` | Explain why readiness evidence and a date forecast answer different decisions. Orientation. | 7 |
| | `choose-a-delivery-approach` | `why-releases-need-evidence` | Choose a predictive or adaptive treatment at the level of a workstream. | 12 |
| | `build-a-release-gate` | `choose-a-delivery-approach` | Create a versioned handoff and hold or release on evidence. | 12 |
| | `manage-risk-and-plan-recovery` | `build-a-release-gate`, `forecast-cost-to-complete` | Compare feasible corrective actions with an owner and review trigger. | 14 |

The 18 lessons total 230 minutes. Allow another 35 minutes for reviews and the capstone, for 265 minutes in the overview. Introductions and the network bridge are explanation-only. The schedule unit's first hands-on problem is the estimate lab. It links to the unit introduction as well as the prior estimate lesson.

## Case and lab assumptions

Birch is a fictional retrofit of a cold-room temperature logger for a single pilot site. It records and exports readings. Operators retain existing alarms and manual procedures. The team must demonstrate a signed 24 h run with every scheduled 60 s record exported, temperature readings within 0.5 K of a reference at elapsed hours 0, 8 and 16, and operator handoff. F allows three working days for setup, a continuous 24 h observation and review. Versioned fixture interface and firmware bench tests are predecessors of the integrated trial. The trial lead clears entry to F from the matching technical records and confirmed station and witness. The test lead signs the F result. The operator signs site acceptance in G. The sponsor owns scope, budget and recovery authorisation and receives the signed handoff. Remote alarms, fleet rollout and redesigning refrigeration controls are outside authorised scope.

| ID | Activity | Immediate predecessor | Working days | Budget (€k) |
| --- | --- | --- | ---: | ---: |
| A | Accept interface and test plan | Start | 2 | 4 |
| B | Build firmware | A | 4 | 12 |
| C | Build fixture | A | 3 | 8 |
| D | Verify firmware | B | 2 | 6 |
| E | Qualify fixture | C | 2 | 6 |
| F | Run integrated trial | D, E | 3 | 10 |
| G | Handoff and sign off | F | 1 | 4 |

Working day 0 is the start boundary. Intervals include their start and exclude their finish. There is one common working calendar, 8 h shifts, no holidays, seven non-preemptive activities, finish-to-start links without lag and no hard date constraints. Day 12 is both the original forecast and the approved baseline finish. The class model reports elapsed working day boundaries. Real releases require calendar dates, exact shift windows and an approver.

- **Estimation.** Default fixture estimate O/M/P = 2/3/4 working days. Increase P to 10 working days to obtain 4 expected working days and the classical PERT spread indicator of 1⅓ working days. Use the result as a separate duration scenario in the schedule lab. PERT output alone supplies no completion probability. Estimates preserve fixed scope and capacity and allow equal endpoints.
- **Scheduling.** Default driver A–B–D–F–G finishes at day 12. C and E share one day of total float, but C has no free float. C at 4 days ties both paths; C at 5 days changes the driver and finishes day 13. A demanded day earlier than model finish is schedule shortfall, separate from the model's unconstrained float.
- **Capacity.** B and C each book 4 h/day of the same bench specialist pool with either 4 or 8 h/day of effective capacity. Other roles and facilities are assumed available. Let learners defer C from the logic start by 0–4 days. At 8 h/day, deferring C by one day uses float without moving finish. At 4 h/day, overlapping work is infeasible; moving C four days to follow B resolves the overlap and finishes at day 15. Scope, demand and activity durations are fixed and there is no automatic search.
- **Execution.** Baseline approved at day 0, €50k authorised performance budget. Recognise PV and EV using all-or-nothing activity acceptance at matching dates and scope in the simplified single-cutoff example. In recurring reports, use that rule for work planned to start and finish in the same reporting period. At day 6, A and B accepted, C missing its acceptance due to alignment rework, with 1 working day remaining. C started day 2. AC is €4k + €13k + €3k = €20k, including accrued work, PV €24k and EV €16k. That gives SV −€8k, CV −€4k, SPI 0.667 and CPI 0.8. Unchanged remaining plan is C €5k, D €6k, E €6k, F €10k and G €4k. Bottom-up EAC is €51k vs €62.5k at persistent CPI.
- **Recovery.** Forecast C completes day 7, D day 8 and E day 9. With a day-9 trial slot and no added cost, F completes day 12 and G day 13 at €51k. Option to qualify two independently testable fixture configurations concurrently adds a prequalified operator and second station during day 7–8, saves one day on E, retains both checks and costs €2k above the €51k forecast. It restores day 12 at €53k, within a €54k decision ceiling, subject to confirmation by day 7 and to all release evidence. If unconfirmed, escalate the conditional day-13 forecast, confirm the fallback station and witness, and recompute dates and EAC for any later window or additional costs. Keep original baseline and record date and cost deltas.

Nine further labs use the pure functions in [models.js](../src/courses/technical-project-management/labs/models.js).

| Lesson | Lab | What changes | Verification witness |
| --- | --- | --- | --- |
| `define-engineering-scope` | Catch a wandering logger | Error, drift, 8 h wave, number of checks | Three or six checks pass a 0.4 K wave that four checks find |
| `estimate-effort-and-duration` | Turn hours into days | Configurations, hours, free hours, material day | 12 h at 4 h a day takes 3 days and at 6 h a day takes 2 |
| `build-a-dependency-schedule` | Move the handoffs | Durations of B, C and D, outside delivery | The planned durations finish on day 12. A delivery on day 9 gives day 13. |
| `status-a-baseline` | Rebuild the day-6 forecast | Remaining C, D and E | One day left on C gives day 13, two give day 14 |
| `measure-earned-value` | Earn the credit | Acceptance, credit rule, money spent | SV −€8k and CV −€4k on day 6. Accepting C gives CV +€4k. |
| `forecast-cost-to-complete` | Finish the budget two ways | Future efficiency, new cost | €62.5k at 0.80 and €51k from the owners |
| `choose-a-delivery-approach` | Choose how often to show work | Interval, showing time, wrong guesses | One showing costs 20.5 extra days, and both extremes cost more than the middle |
| `build-a-release-gate` | Open the trial gate | Versions, booking, witness | Any one mismatch holds the gate |
| `manage-risk-and-plan-recovery` | Win back a day | Overtime, second station and its cost | Day 12 at €53k with the station. Overtime alone stays at day 13. |

## Drawings

Every lesson opens with an everyday comparison and has a drawing beside each concept, 51 in all. The captions are in [diagrams.js](../src/courses/technical-project-management/content/diagrams.js) and the drawings are in the [figures folder](../src/courses/technical-project-management/figures).

## Visual and review plan

Use shared StaticFigure, PlotKit and SourceDocuments. The network figure shows labels, durations, relationships and an equivalent caption. Pair schedule and capacity diagrams with exact ledgers. Display the approved baseline and distinct current scenarios. Test keyboard scrolling and reset, last column, duration endpoints, tied paths, feasibility transitions, both themes, 320 and 1,280 px, touch, 200% root text and reduced motion. Rehearse day-6 and recovery calculations separately from the UI. Course-local focused tests will verify prerequisites, media routes and case witnesses. Integration owns permanent registration, frozen catalog validation and independent review.

The equation legends define `t_e`, `O`, `M`, `P` and `s` in working days. The spread approximation assumes `O` and `P` are model bounds. `PV`, `EV`, `AC`, `SV`, `CV`, `BAC`, `ETC` and `EAC` use the same currency units. `SPI` and `CPI` are dimensionless and require positive denominators. The continuing-efficiency forecast also requires positive `CPI`.

## Deferred and excluded topics

Deferred depth includes procurement and contract administration, financial accounting, programme and portfolio controls, formal EVMS compliance, multi-calendar scheduling and constraint optimisation, Monte Carlo schedule and cost risk, earned schedule, full Scrum training, change-control governance and personnel leadership. No subject exclusions are needed for this benign engineering pilot.

## Implementation and validation evidence

Author check by Codex, 9 December 2026. The implementation contains two groups, four units, 18 lessons (four introductions and one network bridge), five figures, three labs, 26 worked practice answers, four unit assessments and one capstone. The assessments have 17 scored items in total. The reference contains 28 glossary entries. Independent instructional and subject-matter review remain integration gates.

### Maintainability review

The course manifest imports plain content modules and lazy-loads figures, the Sources page and labs. The schedule model supplies the activity timings to the schedule and capacity labs. The status model reuses the timing and budget ledger for the earned-value figure. Model and curriculum tests import the manifest without Vite and check the plan order, earlier prerequisite roles, named lab routes and external preparation lesson IDs. Source page links use the editions in the inventory. NASA, Carnegie Mellon and Scrum Guide URLs returned HTTP 200 from the local shell. The research browser opened both GAO PDFs and their official product pages. Direct shell requests to the GAO host returned HTTP 403.

A disposable copy used the proposed registry entry, the two optional preparation links, and the expected sixth Professional Development course in the fixed catalog assertion in `test/learning.test.js`. The initial registered Node run identified that expected membership discrepancy. With the current catalog expectation in the validation copy, `npm run typecheck` and `npm run build` passed, and `npm test` reported 715 passed, 3 database-dependent skips and no failures. The unregistered worktree also passed the Node suite at 715 passed and 3 skipped. Permanent registry, release compatibility fixtures and the shared assertion belong to integration.

### Desktop acceptance

The course-scoped `npm run test:browser -- browser/technical-project-management.spec.js` passed seven Chromium checks against Vite. Production Playwright passed seven checks per engine in Chromium and WebKit. The 1,280 px light and dark routes exercised all lessons, figures and labs, reference, Sources and capstone at 200% root text with reduced motion. The learner flow exercised the Professional Development catalog, the introduction and preparation progression in every unit, concept search, expanded figure caption and Escape focus return, glossary keyboard interaction, reveal and hide, unit and capstone scored feedback on reload, and manual completion persistence. Visual inspection of the light dependency figure and dark earned-value figure confirmed readable labels, units, and distinct shapes and marks.

### Mobile acceptance

Both engines passed the full production route walk at 320 px in both themes at 200% root text with no horizontal page overflow. The dark-theme keyboard witness exercised the PERT equation definition, the Illustrations section jump, arrow and endpoint keys, focus after reset and all four horizontal ledger navigation keys. End exposed the final float column. Emulated touch verified a 44 px minimum slider target, a tap changing fixture deferral to four working days and a tap resetting it to zero. The narrow pointer check verified a 28 px slider target. Visual inspection of the dark, narrow tied-path exercise confirmed the two labelled drivers, readouts and horizontally scrollable ledger. Physical-device and screen-reader review remain open.

### Adversarial UI testing and numerical witnesses

- PERT input 2/3/4 returned mean 3 and spread 0.333 working days. Input 2/3/10 returned 4 and 1.333 working days. Equal endpoints yielded zero spread. The pure model rejects reversed, negative and nonfinite inputs.
- In the 3-day fixture case, B–D drives day 12. C has one day total and zero free float. E has one day of each. At 4 days both paths drive day 12, and at 5 days C–E drives day 13. The comparison reports a one-day shortfall when required finish stays day 12. Tested the 1- and 9-working-day fixture limits.
- At 4 h/day of bench capacity and no move, intervals starting on days 2, 3 and 4 each overload by 4 h; the UI withholds a feasible finish. Four days of fixture deferral resolves the conflict and yields day 15. Reset restores 8 h/day and day 12. At 8 h/day, a one-day fixture move uses float and keeps day 12.
- Day 6 PV/EV/AC are €24k/€16k/€20k, with SV −€8k, CV −€4k, SPI 0.667 and CPI 0.8. The bottom-up forecast is day 13 at €51k and the persistent-CPI cross-check is €62.5k. Conditional parallel qualification restores day 12 at €53k with the operator and witness gates intact.
