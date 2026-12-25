# Root Cause Analysis course plan

## Audience and objectives

Engineers and technical operators will turn a discrepancy into a testable account of how it happened. Start with logs, ratios and simple logic. The course introduces one recurring synthetic case, a report that assigns one water station’s reading to another, then transfers the method to simulation, performance and infrastructure. Learners will define what varies from expectation, preserve reproducible evidence, compare causal accounts, and select actions with observable follow-up criteria.

An investigation can support several interacting causes. The course makes uncertainty visible at the collection, comparison and intervention stages. Software Testing owns the wider design of test portfolios, Observability owns instrumentation and service operations, VV&A owns the evidence base for simulation use, and Risk Management owns prospective probability and consequence models. This course builds causal explanations from observed discrepancies. Every example uses fictional systems and records.

## Preparation by stage

| Stage | Entry assumptions and preparation |
| --- | --- |
| Foundations | Read one timestamp, an identifier and a measured value. `preserve-evidence` demonstrates a small provenance ledger. [Structured logs and context](#course/observability-reliability-engineering/structured-logs-and-context) is an optional refresher. |
| Applied | Use AND, OR and a reproducible test input. `build-a-fault-tree` introduces gate semantics before minimal sets. [Test doubles and isolation](#course/software-testing-quality-engineering/doubles-and-isolation) covers additional methods to expose a seam. |
| Advanced | Read a rate denominator, compare runs at fixed conditions and separate units from magnitude. `reuse-the-method` works one unit conversion and one weighted mean. [Numerical verification](#course/verification-validation-accreditation/numerical-verification) and [Variation and uncertainty](#course/probability-statistics-data-analysis/variation-and-uncertainty) provide optional practice. |

## Verified sources

The U.S. Department of Energy and ASQ are independent reference anchors. The supplemental sources check incident practice and logical models. The public documents were consulted on 9 December 2026. The DOE and NASA handbooks are historical teaching references. Classroom examples and illustrations are original.

- U.S. Department of Energy, *Root Cause Analysis Guidance Document*, DOE-NE-STD-1004-92. The report covers evidence collection and assessment, events and causal factors, changes and barriers, corrective action and follow-up. [Public document record](https://www.energy.gov/ehss/articles/doe-ne-std-1004-92)
- ASQ, *Root Cause Analysis Tools*, *Five Whys and Five Hows*, *Fishbone Diagram*, and *Problem Solving*. The tools support problem framing and the systematic generation of hypotheses. The plan adds explicit evidence tests when the tools generate more than one plausible account. [RCA tools](https://asq.org/quality-resources/root-cause-analysis/tools) · [Five Whys](https://asq.org/quality-resources/five-whys) · [Fishbone diagram](https://asq.org/quality-resources/fishbone) · [Problem solving](https://asq.org/quality-resources/problem-solving)
- John Lunney and Sue Lueder, *Postmortem Culture: Learning from Failure*, in Google’s *Site Reliability Engineering*. Used for blameless technical accounts and accountability through trackable actions. [Published chapter](https://sre.google/sre-book/postmortem-culture/)
- NASA, *Fault Tree Handbook with Aerospace Applications*, v1.1, August 2002. Used for AND and OR logic, repeated events and minimal cut sets. [Public handbook](https://s3vi.ndc.nasa.gov/ssri-kb/static/resources/Fault%20Tree%20Handbook_NASA.pdf)

## Coverage map

| Topic | Lesson destination and depth |
| --- | --- |
| DOE §§4 and 5.1, pp. 4–5 and 8. Problem definition, impact, containment and scope | `define-the-discrepancy`, `contain-and-preserve`, `write-the-investigation-record` formulate and revise the observed deviation and affected boundary. |
| DOE §4 and §5.2.1, pp. 4–5 and 9, and Appendix D. Evidence collection and timelines | `preserve-evidence`, `bound-event-order`, `compare-with-a-baseline` capture provenance, clocks, missingness, controls and affected population. The independent-clock interval rule follows from comparing all feasible times. |
| ASQ Five Whys and Fishbone Diagram, DOE §5.2.1. Why chains, branches and causal graphs | `use-five-whys`, `build-a-fishbone`, `draw-a-causal-graph` elicit and label separate branches, mechanisms, confounders and evidence status. |
| ASQ Pareto charts and scatter diagrams | Optional exploration for prioritizing observed categories and finding associations. The charts guide investigation alongside controlled evidence. [Pareto chart](https://asq.org/quality-resources/pareto) · [Scatter diagram](https://asq.org/quality-resources/scatter-diagram). |
| DOE §5.2.3, p. 13 and Appendix F, and NASA Fault Tree Handbook ch. 6 and Appendix A. Fault logic and barriers | `build-a-fault-tree`, `find-minimal-sets`, `identify-failed-barriers` distinguish logic, shared conditions, triggers and protective layers. Quantitative dependencies go to Risk Management & Decision Analysis. |
| DOE §5.2.2, p. 13 and Appendix E, with ASQ Problem Solving. Discriminating evidence and software defects | `design-a-discriminator`, `isolate-a-software-change` use controlled comparisons, negative evidence and a reproducible case. |
| Simulation, performance and infrastructure | `trace-a-simulation-discrepancy`, `compare-performance-cohorts`, `diagnose-a-stalled-service` examine dimensional consistency, cohort composition, queue conditions and a violated baseline. |
| DOE §§6–8, pp. 14–16, ASQ Problem Solving and Google SRE Postmortem Culture. Corrective action and follow-through | `choose-a-corrective-action`, `test-action-effectiveness`, `write-the-investigation-record` and the capstone establish ownership, falsifiable closure criteria and a reopening trigger. |
| DOE §§5.2.4–5.2.6, pp. 13–14 and Appendices G–H. MORT, human performance evaluation and Kepner–Tregoe | Deferred specialist approaches. The scope covers bounded causal graphs, change and simplified barrier analysis before formal management or human-performance methods. |

## Outline

### Foundations

| Unit | Reading sequence and preparation |
| --- | --- |
| Define the problem | `from-symptom-to-question` (intro), `define-the-discrepancy`, `contain-and-preserve`. Use a concrete expectation to bound impact before collecting traces. |
| Collect and order evidence | `what-the-record-can-show` (intro), `preserve-evidence`, `bound-event-order`, `compare-with-a-baseline`. Establish provenance before interpreting times or selecting control cases. |

### Applied

| Unit | Reading sequence and preparation |
| --- | --- |
| Generate and connect hypotheses | `make-room-for-alternatives` (intro), `use-five-whys`, `build-a-fishbone`, `draw-a-causal-graph`. Use the defined discrepancy as the starting event and distinguish candidate arrows from established evidence. |
| Fault logic and barriers | `when-conditions-combine` (intro), `build-a-fault-tree`, `find-minimal-sets`, `identify-failed-barriers`. Introduce AND and OR logic before considering repeated leaves and barriers. |
| Discriminate between accounts | `what-could-change-your-mind` (intro), `design-a-discriminator`, `isolate-a-software-change`. Use the hypotheses’ predictions before changing one input at a time. |

### Advanced

| Unit | Reading sequence and preparation |
| --- | --- |
| Investigate systems and models | `reuse-the-method` (intro), `trace-a-simulation-discrepancy`, `compare-performance-cohorts`, `diagnose-a-stalled-service`. Reuse a baseline and discriminator at different system levels. |
| Corrections and effectiveness | `the-fix-is-a-new-hypothesis` (intro), `choose-a-corrective-action`, `test-action-effectiveness`, `write-the-investigation-record`, capstone. Define a correction and affected mechanism before setting a comparison and closure rule. |

## Models and graphical explanations

| Experiment | Numerical or logical witness |
| --- | --- |
| Clock intervals, with timeline and evidence table | Reported ingress and worker timestamps are 12 s and 16 s. At independent ±4 s bounds the intervals overlap. At ±1 s ingress is strictly earlier. Equal interval endpoints allow simultaneous events. These tests establish order only. |
| Fault tree, with minimal combinations and repeated leaves | `(queue blocked AND standby unavailable) OR invalid configuration` has two minimal sets. For `((A OR C) AND (B OR C))`, `{C}` and `{A, B}` suffice. Repeated C is one condition. |
| Diagnostic stepper, with predictions and evidence for both stations | Fixture C14 has raw text 23 and 31. RUN-3 and RUN-P hold key K2 fixed and change P3 to P4. Both parsers preserve the recorded numeric values. RUN-4 and RUN-K hold P4 fixed and change K1 to K2. The combined run returns 23 twice in A-first order, and only the K2 run returns distinct outputs in both orders. All runs start with an empty cache. |
| Effectiveness check, with workload and denominators | Compare 24/1200 failures with 6/1200 at matched workload. The failure rate falls from 2% to 0.5%, an absolute reduction of 1.5 percentage points. The classroom criterion is ≤1% with at least 1,200 matched runs. Zero failures in 180 runs is insufficient, and a changed workload requires a separate comparison. |
| Workload mix, with two builds side by side | Fast and slow requests take 40 and 80 ms in the old build and 44 and 84 ms in the new one. It opens at 80% and 20% slow requests, so the means are 72 and 52 ms. Equal mixes always differ by 4 ms. The means agree when the new build has ten points fewer slow requests. |
| Stalled queue, with a balance check | Five jobs wait at the start and four arrive each minute for ten minutes. With no worker allowed 45 wait at the end. Each allowed worker finishes two jobs a minute. Arrived plus started always equals finished plus waiting. |

## Figures

There are 71 drawings, two or three in each lesson, directly after the concept they explain. Titles and captions are in `content/diagrams.js`, the drawings are in `figures/`, and `content/placement.js` holds the everyday opening and the drawing positions of each lesson. They follow the Cedar report from samples to reader. Station A is blue and station B is violet, and both are labelled. The cache is drawn as a shelf with a label. Charts take their values from the lab models where a model exists. All other records are invented, and the captions say so.

## Capstone and review

Deliver a reproducible evidence ledger, interval-aware timeline and causal graph for the Cedar report discrepancy. Evaluate alternative explanations with at least one discriminating test, then specify a corrective action and a comparable monitoring sample. Record residual uncertainty and a threshold for reopening. Unit reviews check interpretation and decisions, and revealable practice shows reasoning from evidence.

The [Batch 12 design guidance](batch-12/visual-design.md#root-cause-analysis) informs the chart, evidence tables and deterministic stepping. Full formal causal identification, safety investigation procedures, quantitative fault-tree reliability, chain-of-custody requirements for litigation, and organisational escalation policies are outside this course. The [independent AI review](batch-12/reviews/root-cause-analysis.md) records technical and instructional findings. Human subject-matter approval is pending.

## Visual and plain-English rebuild, 2026-12-24

Replaced four box diagrams with 71 drawings, rebuilt the four labs on the shared lab kit and added the workload mix and stalled queue labs. Every lesson opens with an everyday example. Rewrote dense passages and defined terms such as parser, cache, payload, sink, ledger and percentile at first use. Questions and answers are unchanged.

## Independent review fixes, 2026-12-25

The closing and reopening rule is now the same in every lesson: a traced mix-up or a rate above 1% reopens the case. The six follow-up failures were traced to samples corrected after the report went out. RUN-K is recorded as the same settings as RUN-P, and the timeline names ingress, worker and receipt. The fault-tree lab also appears in `find-minimal-sets`. The words fixture and witness, which the reviews and the capstone use, are explained in `compare-with-a-baseline` and `preserve-evidence` and in the glossary. Three practice answers were reworded, in `compare-with-a-baseline`, `use-five-whys` and `trace-a-simulation-discrepancy`. Scored questions are unchanged.

## Registered integration evidence

The course is registered in Engineering practice with 26 lessons in seven units, four figure placements, four labs, 29 glossary entries and 27 scored items in 13 assessments. Study time is 557 minutes with the seven unit reviews and capstone. The registry supplies four verified nonblocking preparation links.

Type checking, the production build and all 709 PostgreSQL-backed Node tests passed. The focused suite checked exact interval endpoints, repeated fault-tree events, reversed lookup order, and the matched follow-up threshold. The 18 production browser checks passed across Chromium and WebKit, including 320 and 1,280 px, both themes, text enlargement, keyboard controls and phone touch emulation. An early test inadvertently closed a disclosure whose state correctly persisted across replay stages. The revised test exercises that persistence. Chromium axe scans flagged the shared reset button at six partial-scroll positions behind the existing sticky navigation. Track interactive hit-testing with the integrated release checks.

The reviewed revision added an executable versioned parser comparison, exact evidence identifiers and a revealable project self-review. Five focused Node checks and all 18 production browser checks passed. At 200% root text, the normal Illustrations jump and keyboard traversal reached an unobscured Reset in both browsers at 320 and 1,280 px. See the [review disposition](batch-12/reviews/root-cause-analysis.md#implementation-disposition).
