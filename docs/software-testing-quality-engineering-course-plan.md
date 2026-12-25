# Software Testing & Quality Engineering course plan

## Audience and scope

The course assumes learners can read a short function, predict its result for one input and identify the expected and observed values in a failing assertion. It starts with observable quality claims and reaches release and model-use decisions. Optional preparation comes from Software Architecture, Systems Engineering, DevSecOps and VV&A. The municipal water-level monitoring station is a fictional civilian system with synthetic observations. Examples use SI units and international English. A learner can read examples in any one language. Runnable examples use JavaScript and TypeScript in Node.js, plus Java and Python, with only standard-library dependencies. Exercises name the required tools at the point of use.

The course uses the brief's default audience of technical professionals, public primary references, common introductory scope followed by engineering applications, the requested course ID and no planning stop. The study estimate is 300 minutes. Lessons total 228 minutes, including in-lesson practice and labs. Six unit assessments allow 6 minutes each, with 36 minutes for a first capstone draft.

## Sources

Public publisher records and specifications consulted on 3 December 2026. Edition claims follow the publisher's status for the listed documents. The ISO and IEEE public catalogue descriptions establish edition and scope. Course activities make no conformance claim.

| Ref | Source | Supports |
| --- | --- | --- |
| A | International Software Testing Qualifications Board, *Certified Tester Foundation Level Syllabus*, v4.0.1, 15 September 2024. [Official PDF](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) | Common terminology, lifecycle, core techniques, test management and tools |
| B | Paul Ammann and Jeff Offutt, *Introduction to Software Testing*, 2nd ed., Cambridge University Press, 2017. [Publisher's contents and preface](https://assets.cambridge.org/97811071/72012/frontmatter/9781107172012_frontmatter.pdf) | Coverage criteria, mutation, regression, process and oracles |
| C | MIT 6.102 course staff, *Software Construction*, spring 2026, Reading 2, “Testing”. [Course notes](https://web.mit.edu/6.102/www/sp26/classes/02-testing/) | Partitioning, black- and white-box design, automation and test-first programming |
| D | ISO/IEC 25010:2023, *Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model*, ed. 2. [ISO record](https://www.iso.org/standard/78176.html) | Nine product quality characteristics, measurable quality claims. The 2011 edition is withdrawn |
| E | ISO/IEC/IEEE 29119, *Software and systems engineering — Software testing*, ed. 2 of Parts [1:2022 General concepts](https://www.iso.org/standard/81291.html), [2:2021 Test processes](https://www.iso.org/standard/79428.html), [3:2021 Test documentation](https://www.iso.org/standard/79429.html) and [4:2021 Test techniques](https://www.iso.org/standard/79430.html) | Concepts, process, documentation and technique scope |
| F | IEEE 1012-2024, *IEEE Standard for System, Software, and Hardware Verification and Validation*. [IEEE SA record](https://standards.ieee.org/ieee/1012/7324/) | Active V&V standard, superseding 1012-2016. Published in August 2025 |
| G | Koen Claessen and John Hughes, “QuickCheck: A Lightweight Tool for Random Testing of Haskell Programs,” ICFP, 2000, pp. 268–279. [Author publication record](https://research.chalmers.se/en/publication/?id=237427) | Properties and case generators |
| H | Pact maintainers, “Introduction,” and Cucumber maintainers, “Behaviour-Driven Development”. [Pact documentation](https://docs.pact.io/) · [Cucumber documentation](https://cucumber.io/docs/bdd/) | Consumer-driven contract workflow, examples and shared discovery |
| I | W3C, *Web Content Accessibility Guidelines (WCAG) 2.2*, Recommendation, 12 December 2024 publication. [W3C standard](https://www.w3.org/TR/WCAG22/) | Testable accessibility criteria, including keyboard and reflow |
| J | Jingyu Zhou et al., “FoundationDB: A Distributed Unbundled Transactional Key Value Store,” SIGMOD, 2021, §4. [Authors' paper](https://www.foundationdb.org/files/fdb-paper.pdf) | Deterministic scheduling, synthetic failures, invariants and recovery |
| K | NASA, *Standard for Models and Simulations*, NASA-STD-7009B, 5 March 2024. [NASA record and public PDF](https://standards.nasa.gov/standard/NASA/NASA-STD-7009) | Model credibility, numerical verification, intended use and acceptance evidence |
| L | Python Software Foundation, *Python Library Reference*, “math.isclose”. [Function specification](https://docs.python.org/3/library/math.html#math.isclose) | Symmetric tolerance rule, special values |
| M | U.S. Department of Defense, DoDI 5000.61, *DoD Modeling and Simulation (M&S) Verification, Validation, and Accreditation (VV&A)*, 17 September 2024. [Issuance](https://www.esd.whs.mil/Portals/54/Documents/DD/issuances/dodi/500061p.pdf#page=3) | Accreditation as a use-specific decision by designated authority. The station uses a fictional decision process |
| N | Betsy Beyer et al. (eds.), *Site Reliability Engineering*, O’Reilly, 2016. [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) · [Effective Troubleshooting](https://sre.google/sre-book/effective-troubleshooting/) | Latency, errors, saturation and tests of competing explanations |
| O | Node.js project, *Modules: TypeScript*. [Runtime documentation](https://nodejs.org/api/typescript.html) | Running an erasable TypeScript example and the limits of type stripping |

## Coverage map

A is an independent industry syllabus and B is a textbook. Destinations below map their instructional chapters, with C as a second check on entry-level depth. Syllabus introduction, index, references and exam administration are front or back matter. This course has its own formative assessment.

| Topic | Reference | Destination |
| --- | --- | --- |
| Objectives, testing and debugging, QA, errors, defects, failures and principles | A §§1.1–1.3, B ch. 1, C validation and difficulty | quality-claims, test-levels-types, flakes-and-root-cause |
| Test activities, testware, context and traceability | A §1.4, B ch. 10 | risk-strategy, traceability |
| Roles, skills, collaboration and independence | A §1.5 | quality-claims, risk-strategy |
| Lifecycle, test-first, DevOps, early feedback and retrospectives | A §2.1, B ch. 4, C test-first | tdd-and-bdd, ci-quality-gates, quality-improvement |
| Levels, types, confirmation, regression and maintenance | A §§2.2–2.3, B ch. 13, C unit, integration and regression | test-levels-types, traceability |
| Static work products, review activities, roles and review types | A §§3.1–3.2 | quality-claims |
| Test models and selecting criteria | A §4.1, B chs. 2, 5 | risk-strategy, partitions-boundaries, coverage-and-mutation |
| Input space partitioning and boundary values | A §§4.2.1–4.2.2, B ch. 6, C partitions | partitions-boundaries |
| Decision rules and state transitions, introductory graph obligations | A §§4.2.3–4.2.4, B ch. 7 | decisions-and-states |
| Statement and branch coverage, limits of structural evidence, introductory logic obligations | A §4.3, B ch. 8, C coverage | coverage-and-mutation |
| Syntax-based testing and mutation | B ch. 9 | properties-and-parser-inputs, coverage-and-mutation |
| Error guessing, exploratory and checklist-based testing | A §4.4 | risk-strategy |
| Collaborative stories, acceptance criteria and acceptance test-driven development | A §4.5 | tdd-and-bdd |
| Planning, entry and exit, estimation, prioritisation, pyramid and testing quadrants | A §5.1, B chs. 10–11 | risk-strategy, test-levels-types, ci-quality-gates |
| Risk identification, assessment and control | A §5.2 | risk-strategy |
| Monitoring, metrics, reporting and completion | A §5.3 | ci-quality-gates, quality-improvement |
| Configuration and defect management | A §§5.4–5.5 | traceability, flakes-and-root-cause |
| Test tools, automation benefits and risks | A §§6.1–6.2, B chs. 3, 12, C automated unit tests | doubles-and-isolation, tdd-and-bdd, ui-and-accessibility, ci-quality-gates |
| Oracles and practical assertions | B ch. 14, C automated unit tests and strategy documentation | partitions-boundaries, coverage-and-mutation, numerical-software |
| Modelling quality and V&V responsibilities | D, F, K, M | quality-claims, model-use-decision |
| Properties, generation and benign parser checks | G, B ch. 9 | properties-and-parser-inputs |
| Executable interface contracts and collaborative examples | H, A §4.5 | contracts-and-integration, tdd-and-bdd |
| UI, accessibility and performance evidence | I, A §2.2, D | ui-and-accessibility, performance-and-load |
| Scheduling, distributed failure and recovery | J §4 | concurrency-and-distribution |
| Tolerances, analytic and empirical comparisons | K, L | numerical-software, model-use-decision |

## Outline

### Foundations — Specify quality and derive test cases

| Unit | Lesson ID | Outcome | Earlier prerequisites | Media |
| --- | --- | --- | --- | --- |
| Quality and strategy | `quality-claims` | Classify evidence as QA, QC, verification or validation in context | Basic programming | 4 drawings |
| Quality and strategy | `risk-strategy` | Allocate test effort by impact, likelihood and evidence cost | `quality-claims` | 4 drawings, planning lab |
| Quality and strategy | `test-levels-types` | Select the test level, objective and information basis | `risk-strategy` | 3 drawings |
| Systematic design | `partitions-boundaries` | Derive boundary inputs and independent expected results | `test-levels-types` | 4 drawings, boundary lab |
| Systematic design | `decisions-and-states` | Cover feasible condition combinations and event sequences | `partitions-boundaries` | 3 drawings, state lab |
| Systematic design | `coverage-and-mutation` | Interpret structural coverage and demonstrate a surviving mutant | `partitions-boundaries`, `decisions-and-states` | 4 drawings, coverage lab |

### Executable tests — Choose feedback appropriate to each boundary

| Unit | Lesson ID | Outcome | Earlier prerequisites | Media |
| --- | --- | --- | --- | --- |
| Tests in code | `properties-and-parser-inputs` | Generate bounded grammar samples and preserve counterexamples | `coverage-and-mutation` | 3 drawings, generator lab |
| Tests in code | `doubles-and-isolation` | Choose a double, state its blind spots and test the real adapter | `test-levels-types`, `partitions-boundaries` | 4 drawings, clock lab |
| Tests in code | `tdd-and-bdd` | Turn a collaborative example into test-first feedback | `doubles-and-isolation` | 4 drawings, test-first lab |
| Interfaces and experiences | `contracts-and-integration` | Verify interface promises in both consumer and provider builds | `doubles-and-isolation` | 3 drawings, contract lab |
| Interfaces and experiences | `ui-and-accessibility` | Combine semantic browser tests with manual accessibility evaluation | `contracts-and-integration` | 3 drawings, waiting lab |
| Interfaces and experiences | `performance-and-load` | Judge a latency objective with an explicit workload and denominator | `test-levels-types` | 4 drawings, load lab |

### Evidence and decisions — Test assumptions and use results in release decisions

| Unit | Lesson ID | Outcome | Earlier prerequisites | Media |
| --- | --- | --- | --- | --- |
| Complex behaviour | `concurrency-and-distribution` | Expose an interleaving defect and verify a retry invariant | `decisions-and-states`, `contracts-and-integration` | 3 drawings, lost update lab |
| Complex behaviour | `numerical-software` | Choose a numerical oracle, tolerance and refinement check | `properties-and-parser-inputs` | 4 drawings, closeness lab |
| Complex behaviour | `flakes-and-root-cause` | Distinguish infrastructure, test and product faults with discriminating evidence | `concurrency-and-distribution` | 4 drawings, test order lab |
| Release evidence | `traceability` | Carry a requirement through to a versioned observation and residual risk | `flakes-and-root-cause` | 3 drawings, retest lab |
| Release evidence | `ci-quality-gates` | Decide whether a candidate can advance using current evidence | `traceability`, `performance-and-load` | 3 drawings, release gate lab |
| Release evidence | `quality-improvement` | Design and evaluate a corrective-action experiment | `ci-quality-gates` | 4 drawings, observation period lab |
| Release evidence | `model-use-decision` | Recommend approval or a restriction for a defined model use | `numerical-software`, `ci-quality-gates` | 3 drawings, evidence lab |

## Labs

Every lesson opens with an everyday situation. `content/diagrams.js` holds the titles and captions of the 67 drawings, `figures/` the drawings and `parts.jsx` the meaning of each colour: blue for requirements and expected results, violet for the software under test, green for passes, red for failures, amber for limits and waiting.

| Lab | Lesson | What the learner does | Limits of the model |
| --- | --- | --- | --- |
| `tester-days` | `risk-strategy` | Fill 16 hours with tests and see which risks stay open | Each test fully covers one risk. Hours and risks are examples |
| `boundary-design` | `partitions-boundaries` | Add depths and compare expected and observed decisions | Whole numbers only. One strict comparison at the upper end |
| `station-states` | `decisions-and-states` | Send events, use every transition and find an extra record | Three states, three events, one possible fault |
| `coverage-detection` | `coverage-and-mutation` | Change inputs and the assertion and see which mutants survive | Two decision outcomes and three selected mutants |
| `parser-inputs` | `properties-and-parser-inputs` | Generate four kinds of label and shrink a failure | Fixed seed, 40 inputs of each kind, at most one fault in each parser |
| `controlled-clock` | `doubles-and-isolation` | Set the time, the comparison and the source of the age | One reading and one clock correction of 30 s |
| `test-first` | `tdd-and-bdd` | Add agreed examples and choose the smallest code that passes | Five versions of one line of code |
| `contract-check` | `contracts-and-integration` | Change the provider and see which check stops a wrong depth | One reply and an unchanged consumer |
| `browser-wait` | `ui-and-accessibility` | Compare a pause, a loading sign and a wait for the reading | One arrival time, an 8 s deadline |
| `load-driver` | `performance-and-load` | Run an open and a closed loop against one worker | Six requests with equal service time |
| `lost-update` | `concurrency-and-distribution` | Step through every order of two workers | No time model and no claim about how often an order occurs |
| `closeness` | `numerical-software` | Move a comparison across the floor and the relative allowance | The symmetric rule from the lesson |
| `test-order` | `flakes-and-root-cause` | Change the order, the storage and the product | Three tests. Isolation empties the storage completely |
| `trace-retest` | `traceability` | Choose a change and the tests to run again | Links are assumed to be complete |
| `release-evidence` | `ci-quality-gates` | Set the evidence for three claims and watch the gate | Reuse arguments are outside the model |
| `defect-window` | `quality-improvement` | Lengthen the observation period and halve the use | Ten later faults at fixed points of use |
| `use-envelope` | `model-use-decision` | Compare the measured conditions with two intended uses | Eight invented measurements. Approval stays with the authority |

## Worked capstone

Use this example to compare your evidence register after trying the project. The rows describe the synthetic reports given in the task. The follow-up tests have yet to produce evidence for B8.

| Claim | B8 evidence | Finding and next action |
| --- | --- | --- |
| R-01 rev 1, inclusive raw depth range | T-01 sampled all three integer partitions | Partial. Expect rejection at −1 and 3001 mm and acceptance at 0 and 3000 mm. Add the missing endpoint checks against B8 and its supported interface types |
| R-02 rev 1, correction above 1000 mm | Both decision outcomes observed by exact checks | Change `>` to `>=` in a local demonstration. The 999 and 1001 mm checks expect 999 and 1011 mm and leave this mutant alive. Add the 1000 mm check expecting 1000 mm. This kills the mutant, which would return 1010 mm |
| R-03 rev 1, one record after retry | A timeout was observed, with no recorded replay | Missing durable evidence. In a controlled integration harness, commit an observation, withhold its acknowledgement, then replay the same ID. Query durable storage and confirm one row plus the required replay response. This covers one chosen order and one failure sequence |
| R-04 rev 1, accessible Stale indication | Keyboard result for B7 only | Stale for B8. Use a reading aged 61 s, assert its Stale status within 2 s of arrival, then inspect focus, status perception and operation of related controls by keyboard and screen reader. Also check a reading aged 60 s against its specified boundary |
| R-05 rev 1, target workload | p95 of successes 180 ms, with 40 explicit failures in 1000 attempts by window close | Latency passes. A 4% error rate fails the 1% limit. Inspect the failures and rerun the stated workload after correction |

Hold B8 for the failed workload gate and incomplete integrity and accessibility evidence. Link the candidate, fixture and environment identities to the follow-up observations. M3 meets the 20 mm slow-change holdout criterion with a maximum error of 16 mm. Retain the analytic check and propose training use under the tested conditions for decision by the designated authority. A fast-rise use needs relevant independent observations and its own acceptance criterion.

## Equation symbols

| Notation | Quantity and units |
| --- | --- |
| `C`, `M` | Structural coverage and mutation score, percentages of stated measurement sets |
| `N` with a subscript | Count of the specified test obligations, mutants or known defects |
| `q`, `n`, `x_q` | Percentile fraction, number of observations and the corresponding ordered value in the observations' units |
| `x`, `y`, `a`, `r` | Compared finite quantities, absolute tolerance in their units and dimensionless relative tolerance |
| `h`, `E_h`, `K`, `m` | Integration step in seconds, error in result units, its scale factor and dimensionless refinement order |
| `D` | Observed pre-release detection fraction for a named cohort and window |

## Future candidates

- Advanced graph and clause criteria, including prime paths and modified condition/decision coverage. These need a dedicated logic and graph practice sequence.
- Statistical reliability demonstration at production scale. Field exposure, sampling and confidence design warrant a separate applied treatment.
- Framework-specific certification and tool administration for large organisations. Course examples focus on portable design decisions.
- Pairwise and higher-strength combinatorial generation, which need exercises in coverage constraints and interaction faults.

## Excluded topics

- Vulnerability reproduction and exploit development. The curriculum uses synthetic quality faults.
- Offensive fuzzing workflows. The parser exercise covers bounded grammar acceptance and rejection.

## Review and validation

- Author review checked the worked calculations, answer keys and stated model limits. The labs are deterministic, and their models are tested without a browser.
- The Node suite checks the standalone catalog and routes, plan alignment, KaTeX equations and lab results. A temporary in-memory production build includes the new course and verifies its four lab chunks and source view.
- The JavaScript, TypeScript, Java and Python snippets ran from the published lesson text. The TypeScript and Java checks also rejected their documented incorrect variants.
- The course is registered on the Batch 4 integration branch. Six focused browser tests passed in Chromium and six in WebKit. They cover all lessons and media at 320 and 1280 px in both themes, preparation and search, scoring and progress, and a coverage comparison in which the threshold mutant survives until the equality case is added. The local Firefox runner could not launch its temporary profile.
- Independent AI technical review by Codex Sol on 3 December 2026 recomputed 22 worked answers, 42 original scored items and exhaustive bounded lab cases, and ran the four original language examples. Integration updated the software domain fixture, expanded the three-value boundary example, corrected the replay test precondition, fixed the workload denominator and repaired two source pointers.
- Independent AI instructional review by Claude Sonnet on 3 December 2026 checked all 19 lessons, course scope, lab prompts, item construction and marking, and the capstone. The revisions add cumulative unit scenarios, stronger distractors, reproducibility criteria, two capstone items, first-use definitions, an executable mutation example and an actual consumer assertion. The worked capstone remains available in this plan for review after attempting the task.
- Human subject-matter approval is pending.
