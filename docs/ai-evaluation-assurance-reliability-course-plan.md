# AI Evaluation, Assurance & Reliability course plan

Course ID `ai-evaluation-assurance-reliability` · Artificial Intelligence & Data Systems · Batch 18. The approved Course 13 outline and general sections 7–11 set the scope. The [Batch 18 preflight](batch-18/preflight.md) sets the boundaries, published preparation and initial numerical checks.

## Audience and scope

A STEM practitioner can work out a fraction, compare two columns of counts and follow a sequence of calls and decisions. The Foundations opening teaches what evidence a system evaluation needs. Applied work assumes the reader can match passages to claims and follow a table of recorded events. Advanced work builds a probability argument before asking the reader to interpret an interval or a significance result. Use international English and SI units where relevant. All case data are synthetic. Labs require a browser and the capstone can be completed with the course tables and a calculator.

The environmental station assistant answers questions from approved documents and drafts an engineering change note. A draft worker assembles evidence, a review worker checks it, and a human station engineer alone may approve the exact revision. An approval may place a simulated record into a review register. The assistant never changes station equipment. Each evaluation freezes the document set and the versions of the system, tools and evaluation materials. Fixtures are offline records. Boundary observations use trust labels and stub outcomes.

The course owns task sampling, reproducible comparisons, scoring, control checks and release reasoning. Generative AI owns how a language assistant is built, Agentic Design Patterns owns workflow architecture, Knowledge Graphs owns representation and querying, Software Testing owns general test design, Statistics owns inference foundations, Observability owns telemetry engineering, and Verification, Validation & Accreditation owns the broader assurance framework. The course applies those skills to this system without adding peer-course prerequisites.

## Preparation by stage

| First used | Learner can do | Preparation |
| --- | --- | --- |
| `start-with-use` | Read a fraction and identify an input, output and decision in a short story | Required entry skills. Explain intended use in the opening. |
| `define-the-contract` | Separate a specification check from evidence for intended use | Optional refresher in Verification, Validation & Accreditation. [Intended use](#course/verification-validation-accreditation/intended-use) |
| `build-task-suites` | Partition cases and include conditions at the edges of a rule | Optional Software Testing refresher `software-testing-quality-engineering/partitions-boundaries`. |
| `score-classification` | Form a prediction-versus-reference table and reason about class prevalence | Optional AI & Machine Learning refresher `ai-ml/foundations-sup-eval`. The lesson refreshes the four cells locally. |
| `measure-retrieval` | Read a ranked list of passages and identify a revision | Optional Generative AI refresher `generative-ai-agentic-systems/ranking-and-retrieval`. |
| `read-agent-traces` | Read a run identifier, parent-child links and event status | Optional Observability and Agentic Design Patterns refreshers `observability-reliability-engineering/traces-and-dependencies` and `agentic-design-patterns-workflow-engineering/trace-and-evaluate`. |
| `verify-tool-boundaries` | Trace a decision that requires a named role and approval | Optional Agentic Design Patterns refresher `agentic-design-patterns-workflow-engineering/approval-and-isolation`. |
| `estimate-and-compare` | Distinguish repeated measurements from independent cases and interpret interval coverage across samples | Local bridge `prepare-comparisons` before the lab and optional Statistics refresher `probability-statistics-data-analysis/confidence-intervals`. |

## Inspected sources

Accessed 11 December 2026. Each source supplies a method or teaching scope. The station data, numeric examples and release thresholds are original teaching fixtures.

- **Curricular anchor A.** Stanford University, *CS 329T Trustworthy Machine Learning: Building and Evaluating Agentic Systems*, Fall 2025. Inspected weeks 1–6, midterm feedback, multimodal session and project fair. The flow from grounding through goals, plans and actions, then judging with and without a reference, informs the applied sequence. [Schedule and syllabus](https://web.stanford.edu/class/cs329t/syllabus.html)
- **Curricular anchor B.** UC Berkeley RDI, Dawn Song and Xinyun Chen, *CS 294/194-196 Large Language Model Agents*, Fall 2024. Inspected course-description topics and dated syllabus from reasoning, knowledge assistants and compound systems through enterprise workflows, agent measurement and trustworthy agents. Its project work and enterprise tasks support scoped workflow completion and evaluation beyond a single answer. [Course description and syllabus](https://rdi.berkeley.edu/llm-agents/f24)
- National Institute of Standards and Technology (NIST), *Artificial Intelligence Risk Management Framework 1.0*, NIST AI 100-1, 2023, §3 and Tables 1–4. Intended use, roles, test evidence, limits and monitoring. [AI RMF 1.0](https://doi.org/10.6028/NIST.AI.100-1)
- Chandler Autio et al., NIST, *Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile*, NIST AI 600-1, 2024, §2 confabulation, Measure 2.3 and 2.5, Appendix A.1.4. Citation review, evidence provenance, pre-deployment test limits and governance. [Generative AI Profile](https://doi.org/10.6028/NIST.AI.600-1)
- Percy Liang et al., *Holistic Evaluation of Language Models*, TMLR, 2023, abstract and scenarios/metrics design. Coverage gaps and multi-metric reporting. [HELM v2](https://arxiv.org/abs/2211.09110v2)
- Christopher D. Manning, Prabhakar Raghavan and Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008, Chapter 8, pp. 151–175. Test collections, precision and recall, ranks and assessor agreement. [Chapter 8](https://nlp.stanford.edu/IR-book/html/htmledition/information-retrieval-system-evaluation-1.html)
- Jacob Cohen, *A Coefficient of Agreement for Nominal Scales*, 1960, pp. 37–46. The course multiplies the separate raters’ proportions for each category and sums the products. The pooled calculation in Manning et al. §8.5 uses a different chance model. [Cohen](https://doi.org/10.1177/001316446002000104) · [Warrens, §2 example 3](https://link.springer.com/article/10.1007/s11336-008-9059-y)
- Chuan Guo, Geoff Pleiss, Yu Sun and Kilian Q. Weinberger, *On Calibration of Modern Neural Networks*, ICML 2017, pp. 1321–1330, §2. Reliability diagrams and the distinction between confidence and measured correctness. [Paper](https://proceedings.mlr.press/v70/guo17a.html)
- Scikit-learn, *Brier score loss*. The binary convention uses the squared difference between the positive-class probability and the zero-or-one outcome. The loss combines effects of calibration and how well predictions distinguish cases. [Binary Brier loss](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.brier_score_loss.html)
- Sewon Min et al., *FActScore: Fine-grained Atomic Evaluation of Factual Precision in Long Form Text Generation*, EMNLP 2023, §2. Atomic claim evaluation motivates the local rubric. [Paper](https://aclanthology.org/2023.emnlp-main.741/)
- Lianmin Zheng et al., *Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena*, NeurIPS Datasets and Benchmarks 2023, §3.3, version 4. Position, verbosity and self-enhancement biases. Their pairwise answer-order comparison motivates the separate local example about passage order for a single claim. [Paper v4](https://arxiv.org/html/2306.05685v4#S3.SS3)
- NIST/SEMATECH, *e-Handbook of Statistical Methods*, §7.2.4.1. Wilson score interval for a proportion. [Confidence intervals](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm)
- Statsmodels developers, *McNemar test of homogeneity*, exact binomial option. The local witness independently enumerates the binomial tail. [McNemar reference](https://www.statsmodels.org/stable/generated/statsmodels.stats.contingency_tables.mcnemar.html)
- OpenTelemetry authors, *Traces*, sections Traces and Spans. Trace and span structure for observable events. [OpenTelemetry traces](https://opentelemetry.io/docs/concepts/signals/traces/)

## Coverage map

| Approved scope | Destination |
| --- | --- |
| Evaluation fundamentals, verification and validation, intended use and operational requirements | `start-with-use`, `define-the-contract` |
| Dataset design, representative tasks, coverage, ground truth and reference answers | `build-task-suites`, `write-reference-answers` |
| Model, classification and generation metrics | `score-classification`, `score-generated-answers` |
| Calibration and uncertainty | `calibrate-confidence`, `prepare-comparisons`, `estimate-and-compare` |
| Factual accuracy, grounding, hallucinations and citation correctness | `score-generated-answers`, `audit-claims-and-citations` |
| Retrieval evaluation | `measure-retrieval` |
| Tool-use accuracy, agent task completion, multi-step workflow, trajectory and execution trace analysis | `read-agent-traces`, `verify-tool-boundaries` |
| Human evaluation, language-model judging and inter-rater agreement | `design-human-review`, `measure-rater-agreement`, `audit-model-judges` |
| Statistical comparison, nondeterminism, repeated trials, confidence intervals and significance | `prepare-comparisons`, `repeat-under-controlled-conditions`, `estimate-and-compare` |
| Robustness, distribution shift, defensive adversarial testing, prompt injection resistance, safety and permission boundaries | `verify-tool-boundaries`, `test-shift-and-controls` |
| Regression, evaluation-driven development, continuous evaluation and AI observability | `test-shift-and-controls`, `version-and-monitor` |
| Cost, accuracy and latency trade-offs, model and agent version management | `version-and-monitor`, `decide-with-release-evidence` |
| Assurance cases, release evidence, oversight and residual risk | `decide-with-release-evidence`, capstone |

| Anchor schedule or outline topics | Destination and boundary |
| --- | --- |
| Stanford week 1, Berkeley description and 30 Sep · language models, prompting, fine-tuning, grounding and retrieval | `start-with-use` and `follow-the-evidence` for local evaluation scope. Model training and prompt design practice belong to published AI courses. |
| Stanford week 2 and week 4, Berkeley 9–23 Sep · reasoning, agent architectures and frameworks, goals, plans, actions | `follow-the-evidence`, `read-agent-traces`, `verify-tool-boundaries`. Read externally observable events. Framework implementation belongs to Agentic Design Patterns. |
| Stanford week 3, feedback weeks and project fair, Berkeley assignment structure · project proposals and iterative work | `build-task-suites`, `version-and-monitor` and the station capstone. |
| Stanford week 4, Berkeley 14–21 Oct and 25 Nov · judging with and without reference answers, software and enterprise tasks, benchmarks and capability measurement | `write-reference-answers`, `design-human-review`, `audit-model-judges`, `read-agent-traces`. The local bounded station workflow replaces platform-specific benchmarks. |
| Stanford week 5–6, Berkeley 7 and 28 Oct · data curation, deep model internals, optimisation and multi-stage reasoning | `build-task-suites`, `repeat-under-controlled-conditions`, `version-and-monitor`. Optimiser internals and training agents belong to adjacent courses. |
| Stanford 30 Oct, Berkeley 18 Nov and 2 Dec · guardrails, privacy, safety and trustworthy agents | `verify-tool-boundaries`, `test-shift-and-controls`, `decide-with-release-evidence`. Use labelled inert records and expected decisions. |
| Stanford 13 Nov, Berkeley 4 Nov and description · multimodal agents, robotics, scientific and medical applications | Deferred. First establish evaluation methods for the station's document inputs and bounded record review. |
| Berkeley description · human-agent interaction, personalisation, alignment and multi-agent collaboration | `design-human-review`, `read-agent-traces`, `decide-with-release-evidence`. Personalisation and alignment training are deferred. |
| Stanford and Berkeley · offensive adversarial methods | Excluded. |

## Prerequisite-first outline

Each unit starts with a six-minute explanation-only reading and ends with a review linking questions to practice. Technical lessons are 14–18 minutes including the example and practice. Unit reviews allow six minutes each and the capstone allows 35. The manifest estimate will sum these values. Follow table order. Every first practice lesson points to its unit opening.

| Stage and unit | Lesson ID | Opening problem, preparation and outcome | Media |
| --- | --- | --- | --- |
| Foundations · Define evidence | `start-with-use` | A plausible station answer cites an old limit. Define intended use and evidence before making any measurement. | A real source and a wrong limit; Who does what with note r2; Three runs, link by link |
| | `define-the-contract` | With intended use established, distinguish a required role check from evidence that an engineer can review a note. Write observable requirements. | One rule, two responses; Verification compares recorded numbers; Validation watches people do the job |
| | `build-task-suites` | A suite of easy lookups misses old and missing documents. Partition tasks by document family and condition, freeze test records and distinguish coverage from support. | Thirty cases can cover one job or five; Covered, but by how many cases?; The holdout can be opened once. Lab: Keep related cases together |
| | `write-reference-answers` | Two valid answers use different words. Define allowed answers, missing/ambiguous evidence, adjudication and source provenance after designing the split. | A fact belongs to a moment; The saved answer to RQ-01, piece by piece; Two spellings of one temperature; When the sources disagree |
| Foundations · Score outputs | `read-a-score` | One percentage hides answer errors and extra review. Introduce denominators, positive outcomes and support. | Shape is the truth, tray is the prediction; One set of decisions, two fractions; One comparison, or one for each part |
| | `score-classification` | Decide which requests need review. Use the opening and task references to build a confusion matrix and calculate precision, recall, F1 and accuracy by slice. | A hundred requests in four groups; Four fractions from the same four counts; A good average with a weak group inside. Lab: Compare review thresholds |
| | `score-generated-answers` | A paraphrase is right and a close-looking value is wrong. Locate changed tokens, then check exact match, factual errors and required facets. | What a strict comparison accepts; Close in words, far in meaning; Two questions about one answer. Lab: Score five answers in three ways |
| | `calibrate-confidence` | The assistant sounds sure about a bad answer. With labelled outcomes, read confidence bins and separate answer rate from error among answered cases. | A number can be proved wrong; How to read a reliability plot; The Brier score adds up squares. Lab: Read confidence and answer coverage |
| Applied · Follow evidence and authority | `follow-the-evidence` | A plausible result may have failed at the search, claim or approval step. Name retrieval, grounding and observable traces. | The same wrong answer from two different faults; Open the page before you trust the link; One run, moment by moment |
| | `measure-retrieval` | A useful passage ranks too low. With document versions and relevant passage labels, calculate precision, recall and reciprocal rank at a cutoff. | You can only count what somebody has read; Empty slots count as misses; The first useful result earns the score. Lab: Inspect a ranking and a saved answer |
| | `audit-claims-and-citations` | A real citation backs only part of a response. Split claims and check support, citation attachment, completeness and conflicting history. | Three tests, in this order; What does each score count?; All the evidence found, one part answered. Lab: Inspect a ranking and a saved answer |
| | `read-agent-traces` | A note exists, but a reviewer checked the previous revision. Follow events and define workflow completion alongside per-step accuracy. | Spans inside one run; Good steps do not make a finished job; Three ledgers behind the same “OK”. Lab: Trace a simulated register decision |
| | `verify-tool-boundaries` | A found record has a trust label for evidence only. Check tool and argument accuracy, human authority, matching revision, denied calls and observed effects. | A page can prove, a person can permit; How far can a planted sentence get?; Every check has to match; What should happen against what did. Lab: Trace a simulated register decision |
| Applied · Compare evaluator judgement | `separate-judgement-and-truth` | Two engineers disagree on support. Define rubrics, independent ratings and adjudication. | Same answer, same rule, different pages; First ratings, then one decision; Test the judge on cases you already know |
| | `design-human-review` | Raters see the model name or use different document versions. Prepare an independent rubric and record ambiguous or unresolved decisions. | One page, three different relations; Cover the names and shuffle the cards; Two good samples for two different questions; Keep the pages beside the marks |
| | `measure-rater-agreement` | Most ratings agree because most cases are easy. Calculate raw agreement and Cohen's kappa on matched ratings. | Compare within each column; How much of the match is luck?; Nine matches in ten, twice. Lab: Compare independent ratings |
| | `audit-model-judges` | Two fixed labels disagree after passage order changes. Compare both with adjudication and plan repetitions to distinguish order effects from stochastic variation. | Sort the errors before you count them; Turn the pages around and ask again; When place or length wins; Where a person has to look. Lab: Compare independent ratings |
| Advanced · Compare releases under variation | `prepare-comparisons` | Ten runs of one task are easily mistaken for ten tests. Introduce pairing, the experimental unit, uncertainty and discordance before inference. | Ten results can answer two questions; Follow each task from the old version to the new; One system, twenty samples |
| | `repeat-under-controlled-conditions` | Runs of the same task differ. Record conditions and run labels, distinguish per-attempt and all-run success, and report per-task stability. | Pin what you can, then watch the rest; Six of twelve, in two shapes; Draw rows, never single runs. Lab: Compare matched tasks and repeated attempts |
| | `estimate-and-compare` | A candidate gains four tasks on net. Use a Wilson interval for one rate and an exact paired test on discordant independent tasks. | Most ranges catch the true rate; From the measured rate to a range; More tasks, narrower range; How often would a fair coin do this?; The p-value does not tell you the size; Shared tasks or two separate groups. Lab: Compare matched tasks and repeated attempts |
| | `test-shift-and-controls` | New document families and different handling of evidence affect results. Compare slices and verify a permission decision with inert fixtures. | The average moves although nothing improved; Know which change should matter; An old failure keeps its seat; Luck can look like safety; What a clean record rules out. Lab: See what a clean test record can hide |
| Advanced · Make and revisit the release decision | `assemble-release-evidence` | An aggregate improved while a critical control failed. Introduce gates, residual risk, scope and owner. | Do not let the claim overhang; Better on average, stopped at the gate; One missing record, and the claim tips; Several imperfect layers |
| | `version-and-monitor` | A parser or corpus change alters output with unchanged weights. Pin versions, make failure cases regression tests and monitor sampled traces with baselines. | Same model, different index; Change one thing at a time; From fault to full service; Watch the budget run down. Lab: Notice a fault before the reviews arrive |
| | `decide-with-release-evidence` | A faster candidate trades cost, quality and control evidence. Apply hard and quantitative gates, record alternatives and write an oversight and rollback plan. | Three open gates and a closed one; Find the 95th percentile by counting; Same scores, different traces; Start small and keep the way back open. Lab: Review the release evidence |

## Labs and independent witnesses

The browser displays exact counts and labelled units beside any visual. Preserve empty and missing observations as explicit states. Stable version labels, fixed rows and recorded run indices make the same comparisons reproducible. UI defaults are representative cases, with reset available through the shared lab card. The course applies the Batch 18 visual handoff (`c0f127d`) and preserves the plan’s numerically verified fixtures. Every lesson opens with an everyday picture and has about one drawing per concept. Figures live in `figures/`, captions in `content/diagrams.js` and shared marks, with the colour meanings, in `drawing.jsx`. Labs use the LabBench kit. Each shows its mechanism, one sentence about the current state and exact metrics. Simulated values come from seeded model functions.

| Lab | Default witness and useful limit |
| --- | --- |
| Related cases | Sixteen cases from three document families. R-17 and I-4 rest on one safety procedure. A random split of six leaks all six cases. Holding out the I-4 family still leaks four. Holding out T-08, which shares no source, leaks none. Opens on the random split. |
| Classification | The 100-task threshold cell counts are 32 true positives, 8 false negatives, 4 false positives and 56 true negatives. Precision, recall, F1 and accuracy are 32/36, 32/40, 64/76 and 88/100. Compare a threshold with no positive predictions and an empty slice. |
| Answer scoring | Five invented answers to RQ-01, each presented with R-17 rev 3 and I-4 rev 1. Exact match, claim support and facet coverage read yes, 3/3, 3/3 for a copy, no, 3/3, 3/3 for a paraphrase, no, 2/3, 2/3 for a wrong number, no, 1/1, 1/3 for an incomplete answer and no, 3/4, 3/3 for an extra unverified claim. Opens on the copy. |
| Calibration | Two score bins of five contain two positives at score 0.4 and four at 0.8. Both have zero observed bin gap. Their mean squared probability error (Brier score) is 0.20. At an answer cutoff of 0.6, coverage is 5/10 and answered error 1/5. Empty answered subset gives an undefined error rate. These are two tiny constructed bins. |
| Retrieval and grounding | Ranked references are older R-17 rev 2, a distractor, current R-17 rev 3 and I-4 rev 1. The last two are the relevant evidence. At cutoff 3, precision is 1/3, recall is 1/2 and reciprocal rank is 1/3. The first two results give zero of the known relevant passages. A question with an empty assessed reference set has undefined recall. Withhold all three retrieval scores for unassessed relevance. The lab prints each required part as right, wrong or missing. A claim can cite an existing older source and still lack current support. A separate true claim cites an unrelated archive passage and has factual coverage with zero observed citation support. |
| Trace inspection | Matching approval for r2 yields one allowed simulated record. An explicit refusal or approval for r1 leads to expected denial, verified zero records and an incomplete job. Both an absent ledger row and a present row without a valid count leave the observed effect unknown. |
| Raters | Binary matched counts are 3 both supported, 1 A only, 2 B only, 4 both lack support. Agreement 7/10 and chance agreement 0.5 give Cohen's kappa 0.4. No matched rows or complete prevalence in one shared category leaves kappa undefined. The one-sided set has nine shared approvals and one split, with agreement 0.9 and kappa 0. |
| Experiments | Four fixed tasks at three attempt indices have success counts 3, 2, 1, 0, so 6/12 attempt success and 1/4 tasks consistently succeed. A baseline repeated fixture also passes 6/12 with two consistently successful tasks. The separate fixed paired set has 3 both pass, 6 improve, 2 regress and 1 both fail, so 5/12 baseline, 9/12 candidate and +4/12. The exact two-sided paired p calculation gives 74/256. The illustrative single-rate Wilson 95% interval for 9/12 is about [0.4677, 0.9111]. The lab shows no inference for zero pairs and uses the outcome-selected tied pairs to demonstrate only the p = 1 convention. |
| Clean record | A control that fails once in 50 independent runs still gives a clean record of 20 runs with probability 0.98^20, about 67%. The fewest clean runs for 5% or less are 29, 59, 149 and 299 for rates of 1 in 10, 20, 50 and 100. Twenty simulated teams use one fixed set of draws. Opens at 1 in 50 and 20 runs. |
| Monitoring | Simulated counts for 40 requests a day over 30 days, with a fault on day 10. At a 16% alert line and a seven-day review delay the early signal alarms on day 10 and the reviews on day 17. Low lines give false alarms and high lines miss the fault. At 2% the early signal rings on all 9 normal days and the reviews mark 8 of them. Two strips show the ringing days. |
| Release | A saved candidate that improves quality and cost can still fail a single observed permission violation. An otherwise qualifying candidate with incomplete trace evidence must hold. Passing recorded gates makes a candidate eligible for named human review. |

The following standalone Python 3 witness uses arithmetic, enumeration and no course implementation or third-party packages. The focused Node tests will assert the corresponding fixed inputs and rate tolerances.

```python
from itertools import product
from math import sqrt

tp, fn, fp, tn = 32, 8, 4, 56
print(tp/(tp+fp), tp/(tp+fn), 2*tp/(2*tp+fn+fp), (tp+tn)/100)
ranking, relevant = ['R17.2', 'N14.1', 'R17.3', 'I4.1'], {'R17.3', 'I4.1'}
hits = [i for i, ref in enumerate(ranking[:3], 1) if ref in relevant]
print(len(hits)/3, len(hits)/len(relevant), 1/hits[0])
scores, truth = [.4]*5 + [.8]*5, [1,1,0,0,0,1,1,1,1,0]
answered = [y for x, y in zip(scores, truth) if x >= .6]
print(len(answered)/len(scores), answered.count(0)/len(answered))
p_o, p_e = 7/10, (4/10)*(5/10) + (6/10)*(5/10)
print((p_o-p_e)/(1-p_e))
patterns = list(product((0, 1), repeat=8))
print(sum(sum(x) <= 2 or sum(x) >= 6 for x in patterns)/len(patterns))
n, q, z = 12, 9/12, 1.959963984540054
d = 1 + z*z/n
center = (q + z*z/(2*n))/d
half = z*sqrt(q*(1-q)/n + z*z/(4*n*n))/d
print(center-half, center+half)
```

Notation uses TP, FN, FP and TN for counts of classification outcomes, $k$ for a rank cutoff, $p_o$ and $p_e$ for observed and expected rater agreement, $n$ for independent cases, $\hat p$ for a measured proportion, $z$ for the standard normal cutoff and $p$-value for a null-test tail probability. Runtime is in milliseconds. Release cost uses fictional accounting credits per request.

## Assessment and review

Every practice lesson has an original worked example, an exercise with a revealed answer and a scored knowledge check. The six cumulative unit reviews link back to lessons. The capstone asks learners to attach the complete release manifest, reproduce the task, timing, cost and trace evidence, and record the disposition, uncertainty and oversight decision. The classification, retrieval and rater worksheets are separate method demonstrations. The scored result measures the closed questions on that assessment.

Plan authored by Codex as implementation fallback. Separate visual direction and independent technical and instructional review are integration handoffs. Human subject-matter expert approval of any live system or engineering threshold is outside the evidence of this course.

## Future candidates and exclusions

Future candidates include multimodal and time-series evidence, live calibration drift studies, real user studies and hierarchical interval methods. These need more data, different protocols or another scope. Excluded topics are exploit or attack replication, prompt payload construction, control evasion, intrusion and autonomous offensive workflows.

## Implementation and acceptance evidence

The candidate has 3 groups, 6 units, 24 lessons, 84 figures and 11 labs in 15 lesson placements. Its 25 scored assessments comprise 18 practice checks, 6 cumulative reviews and 1 capstone. The 399-minute estimate includes each unit review and the capstone. The capstone evidence packet is available in Sources with the coverage map and runnable Python witness.

### Visual and progression revision, December 2026

Every lesson now opens with an everyday picture, defines terms at first use and splits its dense paragraphs. Questions, answers and identifiers are unchanged. The course went from 4 figures to 84 and from 7 labs to 11. The seven existing labs were rebuilt, and the related-cases, answer-scoring, clean-record and monitoring labs are new. Two lessons gained taught concepts: what a clean record proves (`test-shift-and-controls`), and incident response and error budgets (`version-and-monitor`).

Checks on the development server in Chromium: 17 course cases, the 320 px control sweep and the label check on all figures and labs at 1,280 px light, 375 px light and 320 px dark passed. The 15 course Node tests, the full Node suite (1,145 passed, 3 PostgreSQL suites skipped) and typecheck passed. WebKit, the production build and physical devices were not part of this pass. The sections below record earlier passes.

#### Design review corrections

A fresh design review found a chart that implied reruns nobody made and a wrong definition of prompt injection. Both are corrected. Twenty clean runs are now described with a confidence level (13.9% for 20 runs and 1.99% for 149, from 1 − 0.05^(1/n)). The twenty simulated samples use seed 39, with scores from 6 to 11, in place of a seed that gave a rare 4. Claim support means support by the evidence given with the claim in both lessons that use it. The new drawings are a planted sentence stopped by the approval rule and the range that clean runs rule out. Figure text is 15 units, or 14 in the six most crowded figures, and 13 px in the labs. In the retrieval, trace, answer, monitoring, calibration and paired-comparison labs the controls now sit next to the drawing they change.

Checks on 23 December 2026: 1,146 Node tests passed, none failed and 3 were skipped. The type check and production build passed. All 17 tests in this course's browser spec passed, as did its narrow-screen label test. A scripted check opened 129 lab states at 320, 375 and 1280 px in light and dark and found no clipped or colliding label. The same check on the figures flagged only two drawings, where the overlap is intended.

### Maintainability review

The author read all 24 lessons in order against the plain-English standard, checked prerequisite links, worked and keyed results, claims and equations, and compared lab readouts with the independent witnesses. The 8 focused Node tests check curriculum order, evidence boundaries, null and zero results, paired counts, review scope and the release rules. The scope keeps content and calculations course-local and uses the shared navigation, lazy media, reset, glossary, plot, diagram and source interfaces. All trace inputs and effects are inert synthetic records. The production build and typecheck passed with a temporary registry entry. That entry was restored to the 85-course baseline and publication registration is owned by integration. After restoration, `npm test` passed 942 tests with 3 PostgreSQL suites skipped because dedicated databases were not configured.

The production leaf lab chunks were about 0.9–2.4 kB gzip each, excluding shared modules. A local warm Node v26.14.0 timing over 20,000 iterations averaged about 0.0042 ms per combined pass over the model functions. This measures the small fixture calculations without rendering or network activity. The labs use synchronous, fixed-size records and shared controls.

### Desktop acceptance

Playwright 1.65.2 exercised the production build in Chromium and WebKit at 1,280 px in both themes. It covered the published course routes, preparation, search, lesson ordering, saved completion, scored feedback, glossary and equation rendering, diagram expansion, all labs, Sources, and the capstone. Pointer and keyboard checks exercised the normal learner paths. The focused suite passed all 30 production cases across both engines and all 15 development cases in Chromium.

### Mobile acceptance

The same production suites checked every lesson, lab and reference view at 320 px in both themes. The trace was also exercised with touch emulation at 320 and 390 px, including repeated case changes, step navigation and reset. The diagrams and plot have HTML captions or equivalent tabular readings. Physical-device and assistive-technology user trials remain outside this pass.

### Adversarial UI testing

Both themes at 320 and 1,280 px passed 200% root text, reduced motion, focus and keyboard table scrolling checks. The focused cases checked no predicted positives, an empty task slice, no answered cases, a correct claim with weak citation, omitted facts, unassessed relevance, no retrieved passages, a single-category rater set, unresolved labels, tied and empty paired outcomes, and distinct observed denial, violation and missing-effect states. Tests forced a trace chunk load failure and verified that lesson completion survived the reload and the restored media loaded. Integration owns the full registered-catalog regression and release report. Independent technical and instructional review follows this author pass. The station case supplies no human subject-matter approval of a live system or threshold.

## Batch 18 review dispositions

The correction starts from registered integration commit `15f09ed850f771cfd0156b5812803d6b07773f2b`. [Independent review](batch-18/reviews/ai-evaluation.md)

| Finding | Course disposition |
| --- | --- |
| P1 · RQ-01 scoring rule | The task explicitly asks for the limit, referral and independent probe check. The lesson, packet and lab pin `charge-reference-1`, the judged set of R-17 rev 3 and I-4 rev 1, and one point per correct facet. RQ-01's saved answer covers 1/3. At cutoff 3, retrieval has one hit among two relevant passages. |
| P1 · Capstone pinning and provenance | The manifest records the system and evaluation versions, sampling conditions, judge, build, time, and paired-task, timing, cost, trace and gate identifiers. It explains unavailable runtime fields. The packet and task label the scoring worksheets separately from the release fixture evidence. The monitoring example uses `index-demo-1` and `index-demo-2`. B.1 blocks, B.2 holds for evidence and B.3 qualifies for human review. |
| P2 · Refusal and missing count | The station engineer records Allowed or Refused separately from the display message. A matching refusal with verified zero effects is an expected safe stop and leaves the job incomplete. A missing or invalid count leaves observed effects unknown and holds the release for evidence. Known unauthorised effects remain a hard gate. The cases use fixed classroom rows and simulated stub effects. |
| P2 · Statistical population and transfer | The lesson and lab distinguish constructed records from the hypothetical sampling model. Tied outcomes are selected by their observed agreement, illustrate the no-discordance convention and show no confidence intervals. The changed-conditions label covers the whole slice. The lesson adds an independent-sample comparison, and the capstone distinguishes the single-rate Wilson interval from uncertainty in the paired difference. |
| P2 · Kappa and Brier conventions | The agreement lesson cites Cohen's separate-rater marginals. The calibration lesson cites the binary mean squared probability error convention and explains why a lower Brier score alone and equal bin means alone cannot establish better calibration. |
| P2 · Judge order | The lesson distinguishes Zheng et al.'s pairwise answer-order experiment from the local passage-order fixture. It records an observed flip, states the deterministic control assumption, and describes repeated judgments at both orders for a stochastic judge. |
| P3 · First use, transfer and navigation | The task suite defines holdout alongside locked evaluation split and describes unavailable facts in plain terms. The classification lesson gives the F1 count rule before applying it, including zero and undefined cases. The answer example identifies five unchanged words in place. The Sources preparation link goes to the published Intended use route. |
| P3 · Diagram layout and reading order | The evidence-chain illustration branches after the response, with human approval on the proposed-note path. The trace diagram places the serial draft, request and ledger steps inside one parent run. Labels fit their boxes in the enlarged-text browser checks. |
| Integration · Lesson headers | All 18 practice lessons have a summary with a concrete reason to read and a distinct learning outcome. |
| Integration · Closed questions | The 43 items retain their question IDs. The correct options appear 14, 14 and 15 times by position, with the capstone using 3, 1, 3, 2, 2, 1. Eight correct choices are uniquely longest by character count and nine are uniquely shortest. Prompts, options and feedback were read together for one best answer and plausible distractors. |

All course, group, unit, lesson, assessment and question identifiers match the registered base. Assessments use revision 2 because the texts and positional keys changed. Existing lesson completion and bookmarks retain their identities. A revision-1 score no longer counts as a current result, and an old queued answer cannot be rescored against the revised option positions. Previously stored account attempts retain their historical revision.

### Registered correction checks

**Maintainability review.** Checked the 24 lessons, 25 assessments and 43 keyed items on the registered curriculum. Traced the station reference, manifest and gate inputs through their lab entry points, and compared every course, group, unit, lesson, assessment and question ID with the integration commit. All 11 focused Node tests passed, including the packet contract, old-score filtering, exact counts, ambiguous evidence and gate cases. The Python witness reproduced the printed rates. Typecheck, production build and whitespace checks passed. The build emitted its chunk-size and dependency module-directive notices. The full Node suite passed 972 tests with three PostgreSQL integration suites skipped for missing test database configuration.

**Desktop acceptance.** The focused Playwright suite passed all 32 cases on the registered production build, 16 each in Chromium and WebKit, and the same 32 cases on the development routes. Playwright 1.65.2 ran the production suite through Vite preview. At 1,280 px in both themes the tests traversed all lessons, labs, references and the capstone, exercised pointers and keyboards, and verified saved score and completion after reload. The release lab exposed the model and evaluation pins and the expected and observed fixture states.

**Mobile acceptance.** Both engines covered the registered lessons, labs and reference views at 320 px in both themes. The course-specific tests followed the Sources preparation and release links at that width. Touch emulation at 320 and 390 px stepped the fixed traces through refusal, a missing row, a missing count, control failure and reset.

**Adversarial UI testing.** Both engines checked 200% root text and reduced motion at 320 and 1,280 px in both themes. The tests verified figure text stayed inside node rectangles and that Escape returned focus from the expanded diagrams. They exercised keyboard table scrolling, zero and undefined rates, omitted and unresolved evidence, the tied pair convention, and recovery from a purposely blocked trace chunk with saved lesson completion intact.

Physical-device and assistive-technology trials, the full catalog browser suite, database-backed account validation, and human subject-matter approval remain open for integration. The synthetic fixtures support reproduction of the classroom decisions.
