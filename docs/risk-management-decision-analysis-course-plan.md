# Risk Management & Decision Analysis course plan

## Audience and scope

Reserved ID `risk-management-decision-analysis`. Applied entry for STEM professionals, including software engineers, who can read a table, compare proportions and means, convert percentages to fractions, and solve a one-variable linear equation with guidance. Familiarity with an engineering handover is useful. Cases define the equipment and decisions in place. The course progresses from framing and evidence to quantitative decisions and mitigation. It uses international English, SI-compatible hours, and dimensionless probabilities and values. All case data are original synthetic inputs. No sources were supplied as curriculum inputs. Public engineering bodies of knowledge and teaching materials establish core coverage. The review checkpoint is off.

The standalone case is the Alder test loop, a non-safety-critical circulating-water test bench with a team deciding how to maintain service. Its exercises use separate, explicitly labelled exposure windows and model inputs. Engineering Economics owns the calculation of discounted cost, common horizons, annualisation and replacement. This course can consume consistently based cost estimates as a criterion and sends branch outcomes and probabilities back for economic evaluation. Root Cause Analysis owns retrospective evidence, causal discrimination and corrective-action effectiveness. This course sends candidate pathways and observables to investigate and can update its prospective estimates from verified findings. Both interfaces are explained in the course and require no unpublished route. Statistics owns probability mechanics and inference. Systems Engineering supplies the lifecycle and broad trade-study context.

## Preparation by stage

| Skill or concept | First lesson that uses it | Earlier instruction or refresher |
| --- | --- | --- |
| Read a table, compare percentages and simple means | `frame-a-risk-decision` | Entry assumption, optional published Statistics lesson `describing-data`. |
| Define objective, exposure, event, consequence and owner | `identify-and-record-risks` | Explanation-only `frame-a-risk-decision`. |
| Identify comparable exposures and an observed fraction | `likelihood-consequence-and-calibration` | `identify-and-record-risks` records the denominator and observation rule. |
| Interpret a chance, consequence and evidence quality separately | `ordinal-risk-matrices` | `likelihood-consequence-and-calibration`. |
| Distinguish control, chance and information timing | `conditional-probability-and-dependence` | Explanation-only `structure-a-decision`. |
| Read conditional, joint and marginal probabilities | `expected-value-and-tail-risk`, then `decision-tree-rollback` | Explanation-only `conditional-probability-and-dependence`. Optional published Statistics lesson `conditional-probability`. |
| Weight comparable losses, apply a tail constraint | `decision-tree-rollback` | `expected-value-and-tail-risk`. |
| Read outcome probabilities, percentile and seeded trial | `monte-carlo-replay` | Explanation-only `prepare-a-sampling-model`. Optional published Statistics lesson `discrete-models`. |
| Define a top event, AND, OR and a failure mode | `fault-trees-and-common-causes` | Explanation-only `prepare-mitigation-analysis` and the conditional probability bridge. |
| Link a shared contributor and a candidate control to test evidence | `failure-modes-and-effects` | `fault-trees-and-common-causes`, `identify-and-record-risks`. |
| Separate eligibility, measured performance and preference | `weighted-trade-studies` | `prepare-mitigation-analysis`. Optional published Systems Engineering lesson `trade-studies`. |
| Combine residual probabilities and trade scores, distinguish parameter and preference changes | `mitigation-comparison-and-sensitivity` | `fault-trees-and-common-causes`, `failure-modes-and-effects`, `weighted-trade-studies`, `monte-carlo-replay`. |

## Sources

Public pages and relevant sections verified 2026-12-09. MIT IDS.333 and NASA's independent engineering handbook set the decision curriculum. MIT 22.38 supplies a second academic cross-check for probability and system failures. The NASA sources are used for public method guidance, with original Fieldbook examples and local decision criteria.

- **MIT-D.** Richard de Neufville, *IDS.333 Risk and Decision Analysis*, Fall 2021, MIT OpenCourseWare. [Lecture notes by unit](https://ocw.mit.edu/courses/ids-333-risk-and-decision-analysis-fall-2021/pages/lecture-notes/). Sessions 1–2 framing, 5 simulation, 7 flexibility, 8 rollback, 9 information, 10 evaluation.
- **NASA-D.** Homayoon Dezfuli et al., *NASA Risk-Informed Decision Making Handbook*, NASA/SP-2010-576 v1.0, April 2010. [Public handbook](https://ntrs.nasa.gov/api/citations/20100021361/downloads/20100021361.pdf). §§2–3 (printed pp. 9–93) for framing, credible uncertainty, constraints, comparison, sensitivity and monitoring handoff. Appendix F (pp. 111–127) for decision and event trees.
- **MIT-P.** Michael Golay, *22.38 Probability and Its Applications to Reliability, Quality Control, and Risk Assessment*, Fall 2005, MIT OpenCourseWare. [Calendar, Parts I–XII](https://ocw.mit.edu/courses/22-38-probability-and-its-applications-to-reliability-quality-control-and-risk-assessment-fall-2005/pages/calendar/). Conditional probabilities and total probability, discrete distributions, failure logic, Monte Carlo and common-cause failures.
- **Cox.** Louis Anthony Cox Jr., “What's Wrong with Risk Matrices?”, *Risk Analysis* 28(2), 2008, pp. 497–512, DOI 10.1111/j.1539-6924.2008.01030.x. [Publisher abstract](https://onlinelibrary.wiley.com/doi/10.1111/j.1539-6924.2008.01030.x). Compression of risk ranges, misleading ordering and allocation limits. The course supplies its own counterexamples.
- **ECMWF.** European Centre for Medium-Range Weather Forecasts, *Forecast User Guide*, §12.B “Statistical Concepts – Probabilistic Data”, version of 30 January 2022. [Reliability diagram and verification](https://confluence.ecmwf.int/pages/viewpage.action?navigatingVersions=true&pageId=255088621). Predicted frequencies, observed outcomes, calibration and sharpness. The engineering example transposes the verification idea to shift forecasts.
- **NASA-F.** William Vesely et al., *Fault Tree Handbook with Aerospace Applications*, v1.1, NASA Office of Safety and Mission Assurance, August 2002. [Public handbook in NASA S3VI](https://s3vi.ndc.nasa.gov/ssri-kb/static/resources/Fault%20Tree%20Handbook_NASA.pdf). Chs. 3–4 for tree logic and Appendix A for minimal cut sets. Ch. 5, especially §5.2, for the distinction between modelled supply dependencies and implicit common-cause failures.
- **GSFC.** NASA Goddard Space Flight Center, *Guideline for Failure Modes and Effects Analysis and Risk Assessment*, GSFC-HDBK-8004, baseline, 20 August 2024. [Public handbook and record](https://standards.nasa.gov/standard/GSFC/GSFC-HDBK-8004). §§3.2, 4.3.2 (including the worksheet, pp. 23–24) for failure modes, effects, controls and evidence.
- **UK-M.** UK Department for Communities and Local Government, *Multi-Criteria Analysis: A Manual*, January 2009 revision, ISBN 9781409810230. [Public manual](https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/7612/1132618.pdf). §§6.2.7–6.2.10 for consequences, anchored values, swing weighting and additive scores. §6.2.14 for sensitivity to weights and preferences.

## Coverage map

Grouped curriculum topics give the destination or handoff. NASA-D adds engineering practice where the university sequences use investment projects.

| Topic | Reference | Destination |
| --- | --- | --- |
| Decision context, imperfect forecasts, objectives and alternatives | MIT-D 1–2, NASA-D §§2–3.1 | `frame-a-risk-decision`, `identify-and-record-risks`, `structure-a-decision` |
| Discounted cash flow and investment comparison | MIT-D 3, 10 part 2, 11, NASA-D Appendix F | Deferred to Engineering Economics. Carry forward the horizon and consistent cost basis in `mitigation-comparison-and-sensitivity`. |
| Garage case, flexibility and information strategy | MIT-D 4, 7, 9 | `structure-a-decision`, `decision-tree-rollback` use an original bounded case. Formal real options and imperfect information valuation deferred. |
| Single-variable Monte Carlo and spreadsheet recitation | MIT-D 5–6, MIT-P XI.1–XI.2 and XI.5 | `prepare-a-sampling-model`, `monte-carlo-replay` use univariate replay. Software-specific exercises deferred. |
| Joint simulation, conditional draws and variance reduction | MIT-P XI.3–XI.4 | `prepare-a-sampling-model` previews a conditional draw. Worked joint simulation and Latin hypercube sampling deferred. |
| Decision analysis, utility and multidimensional evaluation | MIT-D 8, 10, NASA-D Appendix F, UK-M ch. 6 | `expected-value-and-tail-risk`, `decision-tree-rollback`, `weighted-trade-studies`. Utility elicitation and non-additive models deferred. |
| Boolean events, sequence identification, coherent systems, cut sets | MIT-P I, NASA-F chs. 3–5 and Appendix A, GSFC §4 | `fault-trees-and-common-causes`, `failure-modes-and-effects`. Formal event trees, hazard and operability studies, structure functions and automatic cut-set generation deferred. |
| Probability interpretations, rules, total probability and Bayes | MIT-P II, X | `likelihood-consequence-and-calibration`, `conditional-probability-and-dependence`. Full Bayesian inference, priors and formal elicitation deferred. |
| Random variables, distributions, moments, conditional distributions and transformed variables | MIT-P III–VI | Discrete outcomes, conditional branches, weighted mean, empirical quantiles in `conditional-probability-and-dependence`, `expected-value-and-tail-risk`, `prepare-a-sampling-model`, `monte-carlo-replay`. Continuous families, correlation metrics, analytical moments and distribution/hazard models deferred. |
| Statistical tests, parameter fitting, samples and plots | MIT-P VII–VIII, ECMWF §12.B, NASA-D §3.2 | `likelihood-consequence-and-calibration`, `monte-carlo-replay`. Estimator fitting, hypothesis tests and formal uncertainty intervals deferred to Statistics. |
| Reliability, redundancy, common causes, scenario identification and risk curves | MIT-P IX, XII, NASA-F ch. 5 | `identify-and-record-risks`, `expected-value-and-tail-risk`, `fault-trees-and-common-causes`. Time-dependent availability, component importance, human reliability, Markov models and specialist industry cases deferred. |
| Ordinal screening, risk tolerances and mitigation records | Cox abstract, NASA-D §§3.2–3.3, GSFC §4 | `ordinal-risk-matrices`, `failure-modes-and-effects`, `mitigation-comparison-and-sensitivity`. |
| Model credibility, sensitivity, deliberation and monitoring handoff | NASA-D §§3.2.2.3–3.3, UK-M §6.2.14 | `monte-carlo-replay`, `weighted-trade-studies`, `mitigation-comparison-and-sensitivity`, capstone. Formal compliance and agency-specific approval processes deferred. |

## Outline

Three groups and four units. Reading and practice total 185 minutes, with 35 minutes for four unit assessments and the capstone, for a 220-minute overview estimate. The IDs below are planned in order. Radar depth calibration used 3 concepts/3 questions in `what-is-radar` (trace the echo), 3/2 in `how-an-echo-measures-distance` (compare 30 km and 80 km), 4/11 in `pulse-echo` (change width, separation and repetition), and 3/4 in `iq-phasors-spectra` (complex axes, aliasing and record length, no explicit lab prompt). Openings here use the concrete-first pattern, and technical lessons carry the assumptions through worked answers.

### Risk foundations · Frame and screen risks

| Lesson | Ideas in teaching order | Preparation | Visual |
| --- | --- | --- | --- |
| `frame-a-risk-decision` · What might change the decision? (7 min, introduction) | Required service, boundary, event and consequence, variability and lack of knowledge, decision ownership | Entry arithmetic and graphs | 3 figures |
| `identify-and-record-risks` · Identify and record risks (12 min) | Map interfaces, walk operating states, write condition–event–consequence, assign evidence and a trigger | `frame-a-risk-decision` | 3 figures |
| `likelihood-consequence-and-calibration` · Estimate likelihood and consequence (14 min) | Comparable shifts, rates versus probabilities, consequence measures, verify past forecasts with counts | `identify-and-record-risks` | 3 figures |
| `ordinal-risk-matrices` · What a risk matrix can tell you (12 min) | Ordered bins, boundary effects, reversal under recoding, screening and escalation | `likelihood-consequence-and-calibration` | 3 figures, Alder risk matrix check |

The unit assessment covers decision scope, evidence quality and ordinal classification.

### Decisions under uncertainty · Compare possible actions

| Lesson | Ideas in teaching order | Preparation | Visual |
| --- | --- | --- | --- |
| `structure-a-decision` · What can the team choose? (7 min, introduction) | Decisions, chance, terminal consequences, fixed versus contingent actions | `frame-a-risk-decision` | 3 figures |
| `conditional-probability-and-dependence` · Which probability applies here? (10 min, bridge) | Conditional reference sets, joint path, marginal total, independence, shared condition | `structure-a-decision`, `likelihood-consequence-and-calibration` | 3 figures |
| `expected-value-and-tail-risk` · Compare average loss and tail risk (14 min) | Expected loss, comparable units, downside threshold, risk tolerance | `structure-a-decision`, `conditional-probability-and-dependence` | 3 figures |
| `decision-tree-rollback` · Roll back a decision tree (19 min) | Leaf values and probabilities, expectation at chance nodes, minima at decisions, value of information | `conditional-probability-and-dependence`, `expected-value-and-tail-risk` | 3 figures, Alder pre-shift inspection |

The unit assessment covers conditional paths, loss criteria and adaptive policies. A fresh rollback case requires choosing from conditional expectations and including inspection effort.

### Decisions under uncertainty · Propagate uncertainty

| Lesson | Ideas in teaching order | Preparation | Visual |
| --- | --- | --- | --- |
| `prepare-a-sampling-model` · From assumptions to simulated outcomes (8 min, introduction) | Outcome distributions, uniform draws, quantiles, repeats versus model changes | `expected-value-and-tail-risk` | 3 figures |
| `monte-carlo-replay` · Simulate and check the loss distribution (17 min) | Seed and trial count, empirical counts and quantiles, exact witness, sampling variability versus missing evidence | `prepare-a-sampling-model` | 3 figures, Alder outage rehearsal |

The unit assessment covers inverse lookup, tail interpretation and independent checks.

### Design and mitigation · Choose and test a mitigation

| Lesson | Ideas in teaching order | Preparation | Visual |
| --- | --- | --- | --- |
| `prepare-mitigation-analysis` · Where can a mitigation act? (8 min, introduction) | Failure mode, continuous service, AND and OR, local loss lasting through the shift, hard gate and score | `identify-and-record-risks`, `conditional-probability-and-dependence` | 3 figures |
| `fault-trees-and-common-causes` · Model shared and local failures (14 min) | Same-shift top event, minimal cut sets, separate shared supply loss and unrecoverable local paths | `prepare-mitigation-analysis`, `conditional-probability-and-dependence` | 3 figures, Alder fault tree |
| `failure-modes-and-effects` · Trace a failure mode to its effects (12 min) | Function, mode, possible cause, local and system effects, detection and verification | `prepare-mitigation-analysis`, `fault-trees-and-common-causes` | 4 figures |
| `weighted-trade-studies` · Compare options on common value scales (15 min) | Screen, raw measures and fixed anchors, swing weights, additive assumptions and double counting | `prepare-mitigation-analysis`, `expected-value-and-tail-risk` | 3 figures |
| `mitigation-comparison-and-sensitivity` · Find what changes the mitigation choice (16 min) | Residual risk, point-estimate eligibility and acceptance across the range, weight sensitivity, owner and reopening trigger | `fault-trees-and-common-causes`, `failure-modes-and-effects`, `weighted-trade-studies`, `monte-carlo-replay` | 3 figures, Alder pump mitigation review |

The unit assessment covers the shared contributor, verification, eligibility and a weight switch. The capstone asks for a reproducible decision record for an altered test-loop configuration with point-estimate eligibility, a rollout decision under the range policy, an independent probability witness and a quantitative evidence trigger.

## Labs

- **Alder risk matrix check** in `ordinal-risk-matrices`. Opens with scores of 3 for A and 4 for B while the estimates average 0.12 h and 0.04 h. Raising the code for high severity to 5 puts A first and leaves the estimates alone. Moving B to 9% and 9 h gives 0.81 h with the same score. Both risks are invented and have one possible loss.
- **Alder pre-shift inspection** in `decision-tree-rollback`. Step from leaf losses through failure expectations, post-signal choices, integration over the signal and root choice. Vary high-load fraction and toggle the independence counterfactual while preserving marginal failure probabilities by design. Default witness at 30% high load is 25.0 labour h standard, 24.5 labour h reinforced, 23.4 labour h with inspection, and 32.5 labour h for inspection under the independence baseline. Inspection reveals load perfectly. The leaf ledger separates decisions from probabilities, includes rejected branches, and identifies paths reached by each policy.
- **Alder outage rehearsal** in `monte-carlo-replay`. Deterministic bounded seed, nested trial count, adjustable severe-event probability, distribution chart and exact probability ledger. Independent default model has 0, 4 and 12 h losses with probabilities 75%, 20% and 5%, mean 1.4 h, P10–P90 of 0–4 h, and 5% above 8 h. Trials represent independent same-length operating windows with a fixed assumed input distribution.
- **Alder fault tree** in `fault-trees-and-common-causes`. Opens at 2% shared, 10% and 10% local: 2.98% in all. Halving both pump chances gives 2.245%, and halving the feed instead gives 1.99%. At 0% shared the unrelated product equals the total. Repairs and other shared causes are left out.
- **Alder pump mitigation review** in `mitigation-comparison-and-sensitivity`. Compare a baseline, better pumps and a split feed. Move residual-risk weight and the baseline shared probability. Show the score switch and separate hard 2.5% risk gate. At 2% shared interruption, better pumps yield 2.245% residual risk and split feed 1.495%. Fixed anchors and labour burdens of 24 and 44 h give a switch at about 76.92% risk weight among those two options. A local loss lasts through the shift. Either pump suffices with immediate switchover, and any loss of required circulation invalidates the run. Local failures are independent given no shared supply loss. The split-feed case retains each 10% local probability and assumes the residual supply loss that stops both pumps has one quarter of the baseline probability. The baseline and ineligible options retain their raw risk and gate status at the selected estimate.

The labs use the shared lab kit. The rollback tree is drawn, and values appear on it from right to left as the learner steps back. The same tree is available as nested text and as a table of every path. Sampling shows the first eight draws landing on the probability line above the frequency chart. The mitigation lab puts the limit beside the scores, because the limit comes first. Tables scroll with Left, Right, Home and End.

## Figures

Drawings sit directly after the concept they explain. Titles and captions are in `content/diagrams.js`, and the drawings are in `figures/`. They follow the Alder loop with its two pumps and one feed, and use the domain colour map in [ProjectFigure](../src/components/lab/ProjectFigure.jsx). Squares are choices and circles are chance in every tree. Curves and shares come from the lab models where a model exists. All other records are invented, and the captions say so.

## Notation

| Symbol | Meaning |
| --- | --- |
| `P(·)` | Probability under the stated model, per named exposure. |
| `A, B` | Events defined in the surrounding example. |
| `H, L` | High or ordinary load events, mutually exclusive and exhaustive in the decision case. |
| `X`, `x_i`, `p_i` | Loss variable, the loss in outcome i, and the chance of that outcome. Report the loss unit and exposure. |
| `q`, `r_A`, `r_B` | Probability that shared supply loss stops both pumps, and probabilities of unrecoverable local failures given no shared supply loss, per shift. |
| `V`, `v_j`, `w_j` | Dimensionless additive value, criterion value and criterion swing weight. |
| `ΔV` | Signed split-feed minus better-pumps score. |

## Future candidates

Formal Bayesian and expert elicitation, noisy information and utility models, real options and deep uncertainty, continuous distribution fitting and variance reduction, dependence estimation, time-dependent reliability and repair, advanced cut-set quantification and human reliability, sector-specific safety assurance. The present course concentrates on small, inspectable decisions with measurable consequences.

## Excluded topics

None beyond the deferred specialist scope above. Cases concern benign, non-safety-critical test equipment.

## Implementation and validation

### Maintainability review

The manifest indexes independently against the published prerequisites and uses backward-only in-course preparation links. The course contains 3 groups, 4 units, 15 lessons, 5 explanation-only readings, 22 revealable questions, 1 lesson check, 4 unit assessments, 1 capstone, 4 figures and 3 labs. All lab calculations run in course-local JavaScript, with lazy React renderers. Static figures use shared figure expansion and theme tokens. The sources view reads the same inventory and coverage map used for the plan. The source comparison and author calculation check are complete. Independent editorial and subject review belong to integration.

The working branch contains only the course, this plan and its Node and Playwright tests. Validation used a disposable copy with the course added to the production registry entry point and an isolated PostgreSQL 17 process. The registration-only copy showed 702 passes and one failure in `test/learning.test.js`. The existing professional-domain expectation lists only Requirements Engineering and Systems Engineering. Adding the new ID to that expectation in the validation copy yielded 703/703 passes with zero skips. The scoped branch also passed all 703 Node tests before registration. Integration owns the shared assertion, registry and roadmap changes.

### Desktop acceptance

At 1,280 px, Chromium and WebKit exercised domain entry, direct lesson links, prerequisite links, concept search, practice reveal, completion and assessment persistence, reference and source views, and capstone submission. Keyboard checks covered each displayed equation legend, figure expansion, rollback steps, slider changes, disclosures and reset. The Chromium screenshot and focus check confirmed that the score chart, margin and focused decision table fit below the sticky navigation. Both light and dark coverage were exercised.

### Mobile acceptance

At 320 px, Chromium and WebKit rendered all lesson routes, figures, equations, labs, reference and Sources in both themes. Direct-entry practice links returned to each unit opening and continued in sequence, including the conditional-probability bridge. A 390 px mobile touch context exercised rollback, terminal paths and reset. At 320 px the sampling metrics and chart stayed readable, and keyboard focus reached the opened ledger below the sticky lesson navigation.

### Adversarial UI testing

Chromium and WebKit exercised 320 px and 1,280 px in both themes at 200% root text size with reduced motion. Range controls were taken to both limits using Home and End, readouts stayed defined, and reset restored defaults. Expanded ledgers scrolled within keyboard-focusable regions and the page stayed within the viewport. The targeted model and browser checks covered unreachable decision paths, a 5% assumed severe loss with zero severe samples in 20 draws, an exact 0% severe model, an unchanged replay prefix across sample sizes, a score tie, failure of all mitigation options, and the inclusive eligibility boundary. A separately enumerated seed-37 witness gives 17/3/0 loss counts at 20 draws and 1,510/397/93 at 2,000 draws. The first browser pass found a duplicate key in the decision orientation diagram. The corrected figure passed the console-checked acceptance routes.

### Commands and results

- The standalone manifest import printed `risk-management-decision-analysis`. The four focused Node tests passed.
- `npm test` passed 703/703 with dedicated PostgreSQL databases, both in the scoped checkout and in the temporary registration copy with the professional-domain expectation updated there.
- `npm run typecheck` and `npm run build` passed in the temporary registration copy. Vite reported the chunk-size warning also present in the unregistered checkout.
- The dedicated Playwright suite passed 15/15 in Chromium and 15/15 in WebKit on the development server, and repeated those results against the production build.
- The full development-server Chromium regression suite passed 652/652 in the temporary registration copy. The final course copy also passed the dedicated suites on both browser engines.

## Visual and plain-English rebuild, 2026-12-24

Replaced four box diagrams with 46 drawings, rebuilt the three labs on the shared lab kit and added the risk matrix and fault tree labs. Every lesson now opens with an everyday example. Split dense paragraphs and defined escalation at first use. Questions and answers are unchanged.

## Independent review fixes, 2026-12-25

The mitigation lab draws the current pumps whenever they are within the limit and names them when they score highest, as they do at a 1% shared interruption and 20% risk weight. The risk sentence now shows its four parts, and the sampling and fault-tree drawings match their captions. The lab charts keep counts and dots clear of the axis text, and `fault-trees-and-common-causes` explains the word witness that the capstone uses. Questions and answers are unchanged.

## Review revision validation

### Maintainability review

Reviewed the course-local diff against `738025ea` from manifest through lesson, lab, assessment and Sources routes. The synthetic model retains the published probabilities and anchors. The shared probability at the split-feed gate is inclusive and verified by an independent count witness at 4% and a boundary test at 6.0606% baseline shared probability. The closed rollback and mitigation forms now include four questions each under revision 2. The compatibility test keeps all old item IDs, retires the two prior scores, and retains the other scores, resume destination and lesson completion. The Alder capstone’s project policy and self-review criteria changed with its two scored keys still under revision 1. The registered preparation links use the integration fix at `9127c897`. [Independent review and disposition](batch-12/reviews/risk-management-decision-analysis.md#disposition)

### Desktop acceptance

At 1,280 px, Chromium and WebKit checked lesson and reference navigation, the fault figure and expansion, the decision-table values and the revised rollback form. Keyboard input submitted all four answers, moved focus to the result and persisted the new score after reload. The shared course checks exercised the capstone route, answer submission and Sources.

### Mobile acceptance

At 320 px, both engines covered the lesson routes, capstone and lab disclosures in light and dark. The conditional bridge displayed all three frequency rows at 200% root text within the page width. The revised mitigation form was completed with keyboard input and reloaded with its new score at 320 px. At 390 px in iPhone 13 touch emulation, taps advanced the rollback, opened its ledger and reset the lab.

### Adversarial UI testing

At 320 px in dark mode with 200% root text, Tab focused the expanded mitigation table. Right scrolled the table, End made the entire final score header visible and Home moved back while focus stayed on the region. Both engines passed this reproduction. In WebKit the offsets for Right, End, Left and Home were 133, 1,347, 1,214 and 0 px. At 320 and 1,280 px in light and dark with 200% root text, all three labs stayed within the page width and slider extremes retained defined readouts. Numeric tests covered the inclusive gate, failure of every alternative at the upper bound, rank ties, zero-probability paths and sample-tail misses. Actual Safari and VoiceOver remain pending.

### Commands and results

- `npm ci` and `npx playwright install chromium --only-shell` succeeded.
- `node --test test/risk-management-decision-analysis.test.js` passed 6/6, and `npm test` passed 730/730 with three dedicated PostgreSQL 17 databases.
- `npm run typecheck` and `npm run build` passed. The build emitted the existing Lucide directive and chunk-size warnings.
- The first production WebKit run found that the new keyboard tests could focus their first radio before guest session initialization completed. The tests now wait for an existing guest score to appear before answering and verify that the new score replaces it after reload. The final focused production suites passed 19/19 in Chromium and 19/19 in WebKit.
- `npm run test:browser -- --workers=5 --reporter=dot` passed all 702 tests in Chromium on the development server.
