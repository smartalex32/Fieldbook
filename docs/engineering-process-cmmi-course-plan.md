# Engineering Process & CMMI course plan

## Audience and scope

`engineering-process-cmmi` belongs to Professional practice. Applied entry, 203 minutes of typical study, with 173 minutes in lessons and an additional 30 minutes for the unit checks and capstone decision note. Assume a STEM professional has participated in an engineering handoff, can read a table and calculate a proportion, and can recognise a revision and a timestamp. The course introduces the necessary GitLab terms in context. It requires no GitLab account, programming, formal statistics, appraisal experience or neighbouring course. Use international English and elapsed hours for invented timing data. The roadmap supplies the scope, public sources replace supplied references, and authoring proceeds without a plan approval checkpoint. The original Tarn laboratory-report service is the running example.

The course owns organisation-level engineering processes for software-supported work. Systems Engineering supplies wider lifecycle context. Project management, technical writing, and test design belong to their respective courses. The generic engineering principles apply beyond software. Tarn's roles, thresholds, process assets, branch settings, and approval routes are local design choices. Teach CMMI using public terminology and original explanations. The model's proprietary practices, mappings, and appraisal instruments stay out of the course. A classroom evaluation supports only a bounded internal decision.

Radar calibration used `what-is-radar` (three concepts, three questions, detection/range and signal flow, follow each echo stage), `how-an-echo-measures-distance` (three concepts, two questions, pulse/echo delay/range, change 30 km to 80 km), `pulse-echo` (four concepts, eleven questions, sample index and distinction among resolution, bins, and accuracy, vary pulse width/separation then look for folding), and `iq-phasors-spectra` (three concepts, four questions, quadrature, aliasing and transform bins, I/Q lab without a lesson-specific prompt). The short orientation readings use the first two for concreteness. Technical lessons use the latter two for explicit conditions, worked reasoning, and corrective practice.

## Preparation by stage

| Skill or concept | First use | Preparation |
| --- | --- | --- |
| Identify a handoff, read a row and compare timestamps | `follow-a-change` | Entry assumptions, then a change request and a released version as a concrete pair |
| Separate policy, workflow, and proof of execution | `map-the-process` | `follow-a-change` introduces the handoff and the records it leaves |
| Assign decision rights and differentiate a process owner from a case actor | `assign-process-ownership` | `map-the-process` introduces scope, trigger, decision, and output |
| Interpret a model statement at a stated scope | `read-cmmi-claims` | `assign-process-ownership` separates repeatable organisation design from local performance |
| Select an allowed variant or an exception and identify a process asset | `tailor-a-project-process` | `fit-the-process-to-the-work` introduces fixed outcomes and flexible methods |
| Trace controlled versions and automated checks through GitLab | `trace-a-release-baseline` | `tailor-a-project-process` introduces branch, merge request, and review. The release lesson teaches commit, pipeline, and artifact |
| Check adherence independently and close a finding | `check-process-quality` | `trace-a-release-baseline` establishes the evidence chain and version binding |
| Use a stable event boundary and eligibility rule | `define-a-useful-measure` | `ask-what-changed` raises the question of what one row represents |
| Combine group fractions and hold the group mix fixed | `compare-process-performance` | `read-counts-before-percentages` builds the arithmetic before the experiment |
| Separate supporting evidence from uncertainty or contrary evidence | `evaluate-an-evidence-sample` | `start-with-an-evidence-claim` introduces scope and corroboration. The lab lesson teaches the decision categories |
| Design an improvement trial and justify the next decision | `run-an-improvement-cycle`, `write-a-bounded-finding` | Earlier lessons supply the comparable measures, versioned assets, and scoped claims |

Optional preparation in the registered overview links to Systems Engineering (`configuration-change`), Software Testing & Quality Engineering (`quality-claims`) and DevSecOps & CI/CD (`release-evidence`). The Tarn lessons teach the preparation needed for their exercises.

## Sources

All sources were accessed 9 December 2026. The numerical datasets, roles, identifiers, and exercises are original teaching examples.

- **IEEE 8, 10, 12** — Hironori Washizaki (ed.), *Guide to the Software Engineering Body of Knowledge (SWEBOK Guide)*, v4.0a, IEEE Computer Society, August 2026. Chapters 8 (software configuration management), 10 (engineering process), and 12 (software quality). This is the independent engineering reference for process/lifecycle distinctions, tailoring, assets, measurement, configuration, quality and improvement. [Configuration management](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf#page=185) · [Engineering process](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf#page=221) · [Process assessment and improvement](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf#page=229) · [Software quality](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf#page=246).
- **NASA 6** — National Aeronautics and Space Administration, *NASA Systems Engineering Handbook*, rev. 2, NASA/SP-2016-6105, §6, “Crosscutting Technical Management.” An independent engineering handbook for tailoring, responsibility, interface handoffs, measurement and controlled configuration changes. [Chapter 6](https://www.nasa.gov/reference/6-0-crosscutting-technical-management/).
- **ISACA Scope** — Ron Lear, ISACA, “Four New CMMI Adoption Pieces Available for Community,” 18 August 2023, public V3.0 domain framing. ISACA, *CMMI Domain Differentiation*, 2024, public domain and selected Practice Area names. ISACA, *CMMI Model Quick Reference Guide* landing page, 25 August 2026, corroborates the public structural terms. The gated guide itself is outside the source inventory. [V3.0 announcement](https://www.isaca.org/resources/news-and-trends/isaca-now-blog/2023/four-new-cmmi-adoption-pieces-available-for-community) · [Public domain chart](https://cmmiinstitute.com/getattachment/4addb5b3-12ee-4f05-8aee-1d61e2b45e50/ISACA-CMMI-Domain-Chart_fnl.pdf) · [Quick reference landing page](https://www.isaca.org/resources/reference-guide/cmmi-model-quick-reference-guide).
- **ISACA Levels** — CMMI Institute (ISACA), “CMMI Levels of Capability and Performance,” live public reference. Supports the scope of capability and maturity, their ranges, and cumulative interpretation. [Levels](https://cmmiinstitute.com/learning/appraisals/levels).
- **ISACA Appraisal** — CMMI Institute (ISACA), “The CMMI Appraisal Method” and “Types of CMMI Appraisals,” live public references. Supports official method, scope, and the distinction between a Benchmark rating and a flexible Evaluation Appraisal without ratings. [Method](https://cmmiinstitute.com/learning/appraisals/method) · [Types](https://cmmiinstitute.com/learning/appraisals/types).
- **NIST/SEMATECH e-Handbook of Statistical Methods**, §6.3.2, control charts for individual measurements. Used for limits at three times the mean moving range divided by 1.128, and for the signal of a single point outside them. Accessed 24 December 2026. [Individuals charts](https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc322.htm)
- **NIST/SEMATECH e-Handbook of Statistical Methods**, §6.3.2, What are Variables Control Charts? Used for the rule about eight points in a row on one side of the centre line. Accessed 25 December 2026. [Variables charts](https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc32.htm)
- **GitLab** — GitLab, *GitLab Docs*, live “Merge request approvals,” “Protected branches,” and “Job artifacts.” Covers optional Free approvals and configurable required approval rules on Premium/Ultimate, distinction between push and merge permissions, and artifact retention settings. Examples assume project-level rules and no overlapping rule that grants direct push. Check the instance version, tier, effective permissions, and retention settings before adoption. [Approvals](https://docs.gitlab.com/user/project/merge_requests/approvals/) · [Protected branches](https://docs.gitlab.com/user/project/repository/branches/protected/) · [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/).

## Coverage map

The reference scope is SWEBOK chapters 8, 10 and 12, the NASA handbook's crosscutting chapter, and the public CMMI and GitLab sections cited above. Other handbook chapters cover adjacent disciplines.

| Topic | Reference | Destination |
| --- | --- | --- |
| Process purpose, outcomes and definitions | IEEE 10 §§1, 2.1–2.3 | `follow-a-change`, `map-the-process` |
| Lifecycle paradigms, their engineering dimensions and management | IEEE 10 §§2.4–2.6 | `map-the-process` distinguishes lifecycle and process. Systems Engineering covers detailed lifecycle selection |
| Process management, roles and practical adoption | IEEE 10 §§2.7, 2.9 | `assign-process-ownership`, `run-an-improvement-cycle` |
| Adaptation and process infrastructure, methods and tools | IEEE 10 §§2.8, 2.10 | `fit-the-process-to-the-work`, `tailor-a-project-process`, `trace-a-release-baseline` |
| Monitoring, product/process relationship and goal–question–metric | IEEE 10 §§2.11, 3.2 | `ask-what-changed`, `define-a-useful-measure` |
| Process assessment, plan–do–check–act and agile retrospectives | IEEE 10 §§3.1, 3.4 | `start-with-an-evidence-claim`, `run-an-improvement-cycle` |
| Framework-based assessment | IEEE 10 §3.3 | `read-cmmi-claims`, `write-a-bounded-finding`. ISO/IEC 33000 scales deferred |
| Managing configuration work and identifying items, versions and baselines | IEEE 8 §§1–2 and NASA 6 §6.5 | `assign-process-ownership`, `trace-a-release-baseline`. Detailed configuration audits and libraries deferred |
| Change requests, authorisation, waivers, and configuration history | IEEE 8 §§3–4 and NASA 6 §6.5 | `tailor-a-project-process`, `trace-a-release-baseline`, `evaluate-an-evidence-sample` |
| Configuration audit, build, release, delivery and tools | IEEE 8 §§5–7 and NASA 6 §6.5 | `trace-a-release-baseline`, `check-process-quality`. Formal audit procedures and implementation internals deferred |
| Quality fundamentals and management, process vs product, quality planning and measurement | IEEE 12 §§1–2 | `check-process-quality`, `define-a-useful-measure`. Detailed cost and product-quality models deferred |
| Quality assurance planning, process and product assurance, and verification | IEEE 12 §3 | `check-process-quality`, `evaluate-an-evidence-sample`. Detailed verification methods deferred to adjacent courses |
| Quality tools, culture and ethics, cost, standards, and dependability | IEEE 12 §§1.1–1.4, 4 | `check-process-quality` covers independence and findings. Detailed tools, economics and specialist assurance deferred |
| Technical planning and interface management | NASA 6 §§6.1, 6.3 | `map-the-process`, `assign-process-ownership`, `tailor-a-project-process` |
| Requirements, technical risk and decision analysis | NASA 6 §§6.2, 6.4, 6.8 | `tailor-a-project-process` uses local risk criteria. Requirements trace and formal risk/decision methods deferred to adjacent courses |
| Technical data management and assessment | NASA 6 §§6.6–6.7 | `trace-a-release-baseline`, `check-process-quality`, `evaluate-an-evidence-sample` |
| CMMI model, domain, Capability Area, Practice Area and practice group | ISACA Scope and Levels | `read-cmmi-claims` uses Development and selected public names. The model catalogue and domain specialisations are deferred |
| Capability 0–3 and maturity 0–5 | ISACA Levels | `read-cmmi-claims` distinguishes targets, scope, and high maturity vocabulary |
| Method, ratings and appraisal types | ISACA Appraisal | `read-cmmi-claims`, `write-a-bounded-finding`. Formal execution and credential preparation deferred |
| Review permissions, branch protection, artifacts and retention | GitLab | `tailor-a-project-process`, `trace-a-release-baseline`, `evaluate-an-evidence-sample` |

## Outline

**Define the way work runs.** Make the organisation's process observable before describing its capability.

| Unit and lesson | Minutes | Preparation, concepts and activity |
| --- | ---: | --- |
| Process architecture · `follow-a-change` — Follow a change from request to release | 4 | Entry. Explanation only. Tarn trigger, handoff, decision, record. |
| `map-the-process` — Map the process | 12 | `follow-a-change`. Lifecycle vs process, control and feedback, entry and exit rules. Worked report formatter change and handoff figure. |
| `assign-process-ownership` — Assign process ownership | 11 | `map-the-process`. Sponsor, process owner, executor, and decision authority. Role table and failed handoff. |
| `read-cmmi-claims` — Read a CMMI capability or maturity claim | 14 | `assign-process-ownership`. Public model structure, ratings scope and levels, local artefacts versus appraisal. Unit check tests handoffs, roles and narrow claims. |

**Apply and examine the process.** Tailor a shared design and leave evidence that can be checked later.

| Unit and lesson | Minutes | Preparation, concepts and activity |
| --- | ---: | --- |
| Tailoring and controls · `fit-the-process-to-the-work` — Fit the process to the work | 4 | Earlier unit. Explanation only. Routine format change and elevated calculation change, invariant outcome and local choice. |
| `tailor-a-project-process` — Tailor a project process | 13 | `fit-the-process-to-the-work`, `assign-process-ownership`. Versioned process assets, approved variants vs exceptions, standard and substitute review. |
| `trace-a-release-baseline` — Trace a release baseline | 15 | `tailor-a-project-process`. Identify approved configuration, follow version and build through GitLab. Release trace figure and stale evidence case. |
| `check-process-quality` — Check process quality | 12 | `trace-a-release-baseline`. Separate product checks, process assurance, and correction. Work an issue through verification. Unit check tests tailoring and controls. |

**Apply and examine the process**, continued.

| Unit and lesson | Minutes | Preparation, concepts and activity |
| --- | ---: | --- |
| Process measurement · `ask-what-changed` — Ask what changed | 4 | Earlier unit. Explanation only. Define a population and a time boundary before trusting a dashboard. |
| `define-a-useful-measure` — Define a useful measure | 12 | `ask-what-changed`, `check-process-quality`. Goal–question–metric, elapsed hours, eligible denominator and balancing measure. |
| `read-counts-before-percentages` — Read counts before percentages | 6 | `define-a-useful-measure`. Explanation-only bridge. Pool counts across groups, compare a fixed weight, and recognise empty group limits. |
| `compare-process-performance` — Compare process performance | 16 | `read-counts-before-percentages`. Group mix and two controlled alternatives in the process measurement lab. Unit check tests denominators and controlled comparisons. |

**Improve with evidence.** Decide what the records support and what to check next.

| Unit and lesson | Minutes | Preparation, concepts and activity |
| --- | ---: | --- |
| Evidence and improvement · `start-with-an-evidence-claim` — Start with an evidence claim | 4 | Earlier units. Explanation only. Scope, sample frame, corroboration and uncertainty. |
| `evaluate-an-evidence-sample` — Evaluate an evidence sample | 17 | `start-with-an-evidence-claim`, `trace-a-release-baseline`, `read-cmmi-claims`. Evidence ledger, alternative scopes, support, unresolved and contradiction. |
| `run-an-improvement-cycle` — Run an improvement cycle | 16 | `compare-process-performance`, `evaluate-an-evidence-sample`. Plan–do–check–act, test rival explanations, retain/adjust/roll back and publish an asset revision. |
| `write-a-bounded-finding` — Write a bounded finding | 13 | `run-an-improvement-cycle`, `read-cmmi-claims`. Original decision memo, bounded scope, counterevidence and follow-up. Unit check and capstone use these decisions. |

## Labs

- **Tarn release match** in `trace-a-release-baseline`. The review and the check start on r43 and the package on r44. Any of the three can be moved between r42, r43 and r44. Only 3 of the 27 settings agree. The lab compares version names and leaves out reviewers, times and digests.
- **Tarn waiting time chart** in `run-an-improvement-cycle`. Twelve invented weeks with a mean of 21 h and a mean step of 3 h give limits of 13.0 and 29.0 h. Twelve later weeks keep a fixed scatter and add nothing, a slow drift or a sudden jump. The default drift reaches 6 h in week 24 and is noticed in week 22. A jump of 6 h is noticed in week 15. A drift of 2 h is not noticed. Signals are a point outside the limits, or eight weeks in a row on one side of the mean.
- **Tarn turnaround experiment** in `compare-process-performance`. Select Work mix only or Pilot and compare to a fixed baseline. Counts are eligible requests completed within 24 elapsed hours and total eligible requests. Baseline routine 9/10 and elevated 10/20 yields 19/30 (63.3%). Work mix only 18/20 and 5/10 yields 23/30 (76.7%) with the same rates and 63.3% at baseline weights. Pilot 19/20 and 7/10 yields 26/30 (86.7%) and 78.3% at baseline weights. Rework counts are respectively 3, 3, and 4 out of 30. Fixed, synthetic cohorts omit incomplete observation windows. Comparing the groups does not establish causation.
- **Tarn release evidence ledger** in `evaluate-an-evidence-sample`. Select a convenience slice, all eight releases, or elevated releases. Switch between a release-index view and corroborating records. The local rule requires a timely acceptance by a qualified independent reviewer for the matching revision, plus a retrievable passing automated check for that revision. An alternate channel separately requires prior approval. A matching rejection contradicts release clearance, and an absent decision leaves it unresolved. Releases 41/43/46/48 support the claim, with 43 using an exception. Releases 42/44/47 remain unresolved, and 45 has a confirmed skipped review. The convenience selection shows 4 of 4 with full records. The full cohort shows 4 of 8 supported, 3 unresolved, and 1 contradicted. Results describe the selected synthetic records under the local rule.
- Symbols for the measurement lessons and reference. `k` is the count within target, `n` the eligible count, `p` the dimensionless on-time fraction, `r/e` as subscripts indicate routine/elevated, `w_r/w_e` are fixed dimensionless weights and `p_{fixed}` the fixed-mix fraction. Percentages use one decimal where needed.

## Future candidates

Statistical process control beyond one individuals chart and performance models, causal evaluation across a larger rollout, formal configuration audits and reproducible build infrastructure, broader domain adoption, and official appraisal or credential preparation belong to specialist follow-on study. Projects requiring detailed risk, system lifecycle or quality techniques can use those neighbouring Fieldbook courses.

## Excluded topics

Proprietary CMMI practice statements, complete practice mappings, appraisal instruments, and credential questions are outside public teaching scope.

## Figures

There are 45 drawings, two to four in each lesson, directly after the concept they explain. Titles and captions are in `content/diagrams.js`, and the drawings are in `figures/`. They follow the Tarn report from the missing zero to the release. Routine work is blue and elevated work is violet, and both are labelled. Rates, findings and limits come from the lab models. All other records are invented, and the captions say so.

## Implementation and validation

### Visual and plain-English rebuild, 2026-12-24

Replaced three box diagrams with 45 drawings, rebuilt both labs on the shared lab kit and added the release match and waiting time labs. Every lesson opens with an everyday example. Rewrote dense passages, defined terms at first use and added a short explanation of a control chart. Questions and answers are unchanged.

### Independent review fixes, 2026-12-25

The worked example uses one stored value, 2.496 megapascals, in every lesson. The waiting-time lab prints its limits to two decimals so a point at 29.0 h is visibly outside 28.98 h. The 10% rework ceiling is stated before it is used, the release lab explains each mismatch, and the evidence and measurement drawings agree with the text. Practice and scored questions are unchanged.

### Maintainability review

The manifest indexes independently and keeps the three figures, two labs, and Sources view lazy. The course owns its content, pure model calculations, and lab styles. The plan, course route IDs, backward preparation links, unit assessments, capstone targets, reference entries, and sources agree in the focused Node checks. All eleven unique external link destinations returned HTTP 200. The numbered release evidence, counts, rates, and trial ceiling were reconciled directly against the lab models and their worked answers.

Node, type, and build validation ran in a disposable registration copy of the prepared base plus the course changes. In that copy the expected Professional membership in `test/learning.test.js` includes the new course. The full Node run passed 715 tests with three database-dependent tests skipped. Type checking and the production build passed. The integration lead owns the live registry and shared Professional membership expectation.

### Desktop acceptance

Eight course cases each passed in production Chromium 159 and WebKit 27.2. At 1,280 px the suite exercised the course through the Professional page and direct lesson routes, followed each unit’s preparation link into practice, opened figures by keyboard, checked caption and focus restoration, and used the glossary and fixed-mix equation legend. It also passed one unit check, completed a lesson and verified it after reload, scored the capstone, and opened its linked references and Sources. Both labs passed in light and dark at 200% root text with reduced motion.

### Mobile acceptance

The production course cases covered 320 px in both themes with reduced motion, including the enlarged lab matrix, lesson navigation, figures, practice and review. Pixel 7 touch emulation in Chromium and iPhone 13 touch emulation in WebKit exercised the illustration jump and reset by tap in both themes. The native selects and reset met the 44 px touch target. The selector styling was adjusted after WebKit initially exposed a 27 px control. The viewport retained its expected width.

### Adversarial UI testing

The lab matrix reached the final ledger column with End and returned with Home, with Left and Right moving the region when it overflowed. The section jump, table and reset preserved keyboard focus. The experiment kept the mix-only fixed-mix result at 63.3% and showed the pilot at 78.3% with 4/30 rework. The ledger kept an expired artifact, stale revision and pending approval unresolved, recorded the skipped review as contradicted, and distinguished the authorised alternate. Every lab scope reset to its documented default with no uncaught page errors or invalid readouts. Node edge cases include zero eligible observations, no observations for a positively weighted group, and evidence at or after release.
