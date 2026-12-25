# Systems Engineering course plan

## Audience and scope

The audience default is STEM professionals, including software engineers. Entry preparation is basic arithmetic, reading diagrams and reasoning through a concrete project. The scope default is the shared introductory core of two independent references, followed by application to civil public services and transfer to municipal infrastructure. The supplied Phase 2 references were checked against MIT's independently authored syllabus. The course ID is `systems-engineering`. The review checkpoint was cleared at `663e44a`. Use SI units and international English.

Learners follow the fictional Alder municipal library's after-hours returns service, from the first description of a patron's problem to service withdrawal. It spans people, procedures, an intake station and a separately owned central catalogue. All costs, performance figures, run observations and candidate scores are synthetic exercise inputs. No external data are required.

The editorial estimate is 172 minutes. Eleven lessons total 137 minutes, three unit assessments take 10 minutes in aggregate, and a first pass through the capstone takes 25 minutes. The course starts at Foundations and progresses to evidence review and change decisions.

## Sources

Accessed 2026-12-03.

- National Aeronautics and Space Administration, *NASA Systems Engineering Handbook*, NASA/SP-2016-6105 Rev. 2, 2016, Chapters 1–6 and selected appendices. The chapter and page ranges in the coverage map refer to printed pages. [Handbook and chapter index](https://www.nasa.gov/reference/systems-engineering-handbook/).
- Olivier de Weck, *16.842 Fundamentals of Systems Engineering*, MIT OpenCourseWare, Fall 2015, sessions 1–12. The sessions provide an independent instructional sequence from stakeholder analysis through lifecycle management. [Lecture notes](https://ocw.mit.edu/courses/16-842-fundamentals-of-systems-engineering-fall-2015/pages/lecture-notes/).
- David Endler and Mike Yokell, lead authors, *Systems Engineering and Management*, Guide to the Systems Engineering Body of Knowledge (SEBoK), Part 3, v2.15. Used for lifecycle selection, management, architecture, realisation and deployment. [Part 3](https://sebokwiki.org/wiki/Systems_Engineering_and_Management).
- Tami Katz, lead author, with Lou Wheatcraft, Mike Ryan, Garry Roedler and Rick Adcock, *System Concept Definition*, SEBoK, Part 3. Used for problem framing and stakeholder needs. [System Concept Definition](https://sebokwiki.org/wiki/System_Concept_Definition).
- Tami Katz, lead author, with Lou Wheatcraft and Mike Ryan, *System Requirements Definition*, SEBoK, Part 3. Used for measurable requirements, derived requirements, rationale and traceability. [System Requirements Definition](https://sebokwiki.org/wiki/System_Requirements_Definition).
- Jeffrey Carter and Caitlyn Singam, lead authors, *System Architecture Design Definition*, SEBoK, Part 3. Used for complementary functional, logical and physical descriptions. [System Architecture Design Definition](https://sebokwiki.org/wiki/System_Architecture_Design_Definition).
- John Snoderly, Alan Faisandier and Scott Jackson, lead authors, *System Integration*, SEBoK, Part 3. Used for staged integration and identifying interface evidence. [System Integration](https://sebokwiki.org/wiki/System_Integration).
- Scott Jackson and Brian Gallagher, lead authors, with Leopoldo deCardenas, *System Operation*, SEBoK, Part 3. Used for monitoring and sustaining operating service. [System Operation](https://sebokwiki.org/wiki/Operation_of_the_System).
- Brian Wells, lead author, *System Disposal and Retirement*, SEBoK, Part 3. Used for planning service withdrawal and asset disposition. [System Disposal and Retirement](https://sebokwiki.org/wiki/System_Disposal_and_Retirement).

## Coverage map

NASA and MIT are the independent chapter and syllabus baselines. Page ranges in the NASA rows include guidance relevant to the selected topic. SEBoK supplements both.

| Topic | Reference | Destination |
| --- | --- | --- |
| Purpose, fundamentals, common processes and iteration | NASA Chs. 1–2, pp. 1–15, MIT 1, SEBoK Part 3A–B | `system-lifecycle` |
| Product verification and validation distinction | NASA §2.4, p. 11 | `verification-validation` |
| Cost effectiveness and early decisions | NASA §2.5, pp. 11–12 | Deferred to Engineering Economics. The trade lesson covers technical screening and preferences. |
| Human systems integration | NASA §2.6, pp. 12–13 | `stakeholder-needs`, `verification-validation` |
| Individual competency framework | NASA §2.7, pp. 13–15 | Deferred to Technical Leadership |
| Formulation, implementation, design and assembly stages | NASA §§3.1–3.7, pp. 20–31 | `system-lifecycle`, `integration` |
| Operations, sustainment and closeout | NASA §§3.8–3.9, pp. 31–33, App. T, MIT 10–11, SEBoK Part 3 Realization and Deployment | `operations-retirement` |
| Agency funding cycle, compliance matrices and formal approvals | NASA §§3.10–3.11, pp. 33–40 | Tailoring introduced in `system-lifecycle`. NASA-specific governance is deferred as sector-specific. |
| Stakeholder expectations, usage scenarios and concept of operations | NASA §4.1, pp. 45–54 and App. S, MIT 1, SEBoK System Concept Definition | `stakeholder-needs` |
| Technical requirements and their management | NASA §4.2, pp. 54–62, §6.2, pp. 130–135 and App. C, MIT 2, SEBoK System Requirements Definition | `measurable-requirements` |
| Logical decomposition, timing, states and design solution | NASA §§4.3–4.4, pp. 62–76 and App. F, MIT 4 and 6, SEBoK System Architecture Design Definition | `architecture-views`. Multidisciplinary optimisation is deferred to Optimization & Operations Research. |
| System modelling languages, model-based systems engineering and computer-aided design | MIT 3 and 7, SEBoK MBSE | Deferred to Digital Engineering & Model-Based Systems Engineering and discipline-specific design |
| Product implementation and integration | NASA §§5.1–5.2, pp. 78–88 and App. H, MIT 8 | `integration` |
| Product verification and validation | NASA §§5.3–5.4, pp. 88–106 and Apps. D–E, I, MIT 9 | `verification-validation` |
| Product transition and commissioning | NASA §5.5, pp. 106–112, MIT 10 | `operations-retirement` |
| Technical planning and assessment | NASA §§6.1, 6.7, pp. 113–130, 155–160, SEBoK Technical Management Processes | `integration` introduces technical reviews, priority scenarios and progress evidence. Programme planning depth is deferred to Technical Project Management. |
| Interface management | NASA §6.3, pp. 135–138 and App. L, MIT 8 | `interface-contracts` |
| Risk management and system safety decisions | NASA §6.4, pp. 138–143, MIT 8 and 11 syllabus context | `technical-risk`. Formal hazard analysis is deferred to specialist study. |
| Configuration and technical data management | NASA §§6.5–6.6, pp. 143–155 | `configuration-change` |
| Decision analysis and concept selection | NASA §6.8, pp. 160–170, MIT 5, SEBoK System Analysis | `trade-studies` |
| Future directions and standards adoption | MIT 11–12, SEBoK Systems Engineering Standards | Lifecycle tailoring is introduced in `system-lifecycle`. Standards adoption and emerging methods are deferred. |

## Outline

**Define the service** establishes the service boundary, needs and requirements. **Choose a design** allocates behaviour, agrees interfaces and makes a conditional selection. **Deliver and sustain** ties integration and acceptance evidence to the operating service and its eventual retirement.

| Unit | Lesson ID | Title and outcome | Prerequisites | Media |
| --- | --- | --- | --- | --- |
| Purpose and requirements | `system-lifecycle` | A system across its lifecycle. Define a boundary and an evidence gate. | General technical experience | 3 figures |
| Purpose and requirements | `stakeholder-needs` | Stakeholder needs and use. Write an outcome and a scenario with an exception. | `system-lifecycle` | 3 figures |
| Purpose and requirements | `measurable-requirements` | Measurable requirements and traceability. Trace a measurable claim in both directions. | `stakeholder-needs` | 4 figures |
| Architecture and decisions | `architecture-views` | Functional, logical and physical views. Allocate a function and compare deployments. | `measurable-requirements` | 3 figures |
| Architecture and decisions | `interface-contracts` | Interfaces between owners. Specify an exchange and recovery semantics. | `architecture-views` | 3 figures, lab |
| Architecture and decisions | `trade-studies` | Trade studies and sensitivity. Screen candidates and explain a ranking reversal. | `interface-contracts` | 2 figures, lab |
| Architecture and decisions | `technical-risk` | Technical risk and response. Record a trigger, mitigation and residual exposure. | `trade-studies` | 3 figures, lab |
| Evidence and service life | `integration` | Integrating in stages. Build an integration sequence with exit evidence. | `interface-contracts`, `technical-risk` | 3 figures |
| Evidence and service life | `verification-validation` | Verification and validation. Evaluate the scope and outcome of evidence. | `measurable-requirements`, `integration` | 3 figures, lab |
| Evidence and service life | `configuration-change` | Configuration and change control. Trace change impact and identify evidence to repeat. | `verification-validation` | 3 figures |
| Evidence and service life | `operations-retirement` | Operations, sustainment and retirement. Set handover and decommissioning criteria. | `configuration-change` | 3 figures |

## Labs

- **Lose a message and try again** in `interface-contracts`. Opens after the first reply is lost. Choose what goes missing and whether the second try keeps its identifier, then step through the messages. Compares the kiosk record with the posted returns. Only the first try can fail.
- **Reach the bin before it fills** in `technical-risk`. Defaults are 15 returns per hour, an alert at 120 of 150 books and a 1.5 h response. Assumes a steady arrival rate.
- **Screen and rank return-service designs** in `trade-studies`. Opens at 50% recovery weight. An optional survey result cuts branch storage to 119 places and removes it from the ranking. Adjust the recovery weight. First apply the 120-return outage capacity constraint, then compare eligible designs using two fixed 0–5 ratings and complementary weights. Exact ties display as ties. The exercise assumes fixed ratings and comparable scales. The output is a conditional preference ranking.
- **Bound a latency measurement** in `verification-validation`. Opens at 2.7 s with a bound of 0.2 s. The bar on the time axis covers every possible true time. Adjust observed elapsed time and the stated symmetric absolute error bound. Classify the resulting interval against the inclusive 3.0 s limit. The exercise assumes a single defined event with non-negative true duration and a justified error bound. It teaches the decision rule for one observation and leaves coverage and model credibility to separate evidence.

## Figures

Drawings sit directly after the concept they explain. Titles and captions are in `content/diagrams.js`, and the drawings are in `figures/`. They follow Alder's returns station, event E17 and requirements R1 to R3 through all lessons and use the domain colour map in [ProjectFigure](../src/components/lab/ProjectFigure.jsx). The weekly queue ages, evening times and staff names are invented examples.

## Quantitative conventions

The case uses seconds for transaction timing, hours for the outage window and returns for item counts. The trade uses the dimensionless recovery weight `w`, recovery rating `r`, maintainability rating `m` and weighted score `S`. The evidence lab uses observed elapsed time `t`, the absolute bound `u` and interval endpoints `L` and `U`, all in seconds. Whole tenths of a second keep the lab's boundary comparisons exact.

## Future candidates

- Requirements Engineering owns elicitation methods, advanced quality checks and change workflows.
- Digital Engineering & Model-Based Systems Engineering owns formal modelling language, model repositories and digital threads.
- Modeling & Simulation owns model credibility, with formal accreditation in Verification, Validation & Accreditation.
- Optimization & Operations Research, Risk Management & Decision Analysis and Engineering Economics own deeper selection, uncertainty and cost methods.
- Technical Project Management and Technical Leadership own programme governance and competency frameworks.

## Excluded topics

- Military systems applications. The course uses civil public library services.

## Review record

- 2026-12-03, Codex author review. Checked coverage against NASA and MIT, traced R1–R3 through the lessons and capstone, and recomputed weighting, timing, outage cadence, headroom and retirement examples with independent exact arithmetic. Node tests check model boundaries, route and outline integrity and capstone scoring.
- 2026-12-03, independent Codex technical review. Checked all 17 scored keys, the figures and capstone packet, and independently computed outcomes for 18,281 trade-model combinations and 506 latency-model combinations. Clarified the conceptual boundary and made the traceability diagram's outage-test edge bidirectional.
- 2026-12-03, integration validation. The Node suite passed 55 tests, the production build passed and Chromium passed 36 tests. The course browser checks covered every lesson, both labs, the reference and sources pages, and the capstone at 320 and 1280 px in both themes. Four WebKit course checks also passed.
- 2026-12-03, independent Claude instructional review. Expanded system hierarchy, human involvement, implementation and technical review coverage. Clarified the trade crossover, release timing evidence, capstone production tasks and scope. Deferred cost-effectiveness explicitly.
- 2026-12-24, visual and plain-English rebuild. Replaced five box diagrams with 33 drawings, rebuilt both labs and added two. Split dense paragraphs and defined reconcile, durable, queue, synchroniser, acknowledgement, anchor, fidelity, anomaly and schema at first use. Questions and answers are unchanged.
- 2026-12-25, independent review fixes. The lost-message lab judges each outcome by the messages that arrived, so a new identifier after a lost request is reported as one posted return by luck. The bin lab keeps its count inside the bin, and the retirement caption matches its drawing. The trade lab keeps its dots clear of the axis numbers. Questions and answers are unchanged.
- Human subject-matter expert approval is pending.
