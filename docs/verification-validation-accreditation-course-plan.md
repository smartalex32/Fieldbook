# Verification, Validation & Accreditation course plan

## Audience and scope

STEM professionals, including software engineers, applying a simulation to an unfamiliar engineering decision. Learners start with a concrete decision about a bench trial. The quantitative lessons work two numerical updates, a fixed-endpoint error comparison and a paired interval from ten run records. Optional refreshers on time steps, controlled comparisons and confidence intervals appear where each skill is used. The recurring case is a synthetic municipal greenhouse bench rig used to screen ventilation settings for a supervised trial. Values, equipment versions, data, acceptance rules and governance roles in the case are constructed teaching fixtures. Quantities use SI units and the prose uses international English.

The default audience and prerequisite-first format apply. The default scope follows overlapping university simulation topics through real engineering application, with additional coverage of intended-use acceptance and evidence management from original agency documents. No sources were supplied. The supplied course ID is `verification-validation-accreditation`. The default review checkpoint is off. The 255-minute estimate covers 180 minutes across 14 lessons including practice, 15 minutes for unit checks and 60 minutes to prepare the capstone evidence.

Modeling & Simulation owns building and executing continuous and event models. Probability, Statistics & Data Analysis owns inference and design of experiments. Systems Engineering owns system lifecycle, requirements and system-level evidence. This course applies those skills to simulation credibility claims. It covers input variability, input-law and parameter uncertainty, structural discrepancy, numerical error, sampling uncertainty and observation uncertainty without treating their remedies as interchangeable.

## Sources

All public references accessed 2026-12-03.

| ID | Reference and coverage |
| --- | --- |
| NASA | NASA Office of the Chief Engineer. [NASA-STD-7009B, Standard for Models and Simulations](https://standards.nasa.gov/sites/default/files/standards/NASA/B/1/NASA-STD-7009B-Final-3-5-2024.pdf), 5 March 2024. §1.2 applicability, §§4.1–4.3 development and use, Appendix D decision consequence and influence, Appendix E credibility factors, Appendix F life cycle. The [publisher's record](https://standards.nasa.gov/standard/NASA/NASA-STD-7009) lists revision B as active and labels the standard as not NASA-mandatory. §1.2 describes how required application is specified. |
| DoD | U.S. Department of Defense. [DoDI 5000.61, DoD Modeling and Simulation Verification, Validation, and Accreditation](https://www.esd.whs.mil/Portals/54/Documents/DD/issuances/dodi/500061p.pdf), 17 September 2024. §§1.1–1.2 applicability and policy, §2.7 Component responsibilities, §§3.1–3.3 documentation, and glossary G.2 definitions. Checked against the [official issuance index](https://www.esd.whs.mil/Directives/issuances/dodi/t1674573/). It is taught only as an example of scoped policy. |
| NASA convergence | John W. Slater, NASA Glenn Research Center. [Examining Spatial (Grid) Convergence](https://www.grc.nasa.gov/www/wind/valid/tutorial/spatconv.html) and [Verification Assessment](https://www.grc.nasa.gov/www/wind/valid/tutorial/verassess.html), *Tutorial on Computational Fluid Dynamics Verification and Validation*. Use the refinement ratio, leading-error assumptions and distinction between code and calculation verification. The teaching calculation applies the same leading-error reasoning to time steps. |
| Euler | Jeffrey R. Chasnov, Hong Kong University of Science and Technology. *Numerical Methods*, [§7.2, Numerical Methods — Initial Value Problem](https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_%28Chasnov%29/07%3A_Ordinary_Differential_Equations/7.02%3A_Numerical_Methods_-_Initial_Value_Problem). Euler update and first-order global error. The exact exponential solution follows by differentiating it and checking its initial value. |
| NIST design | National Institute of Standards and Technology and SEMATECH. *e-Handbook of Statistical Methods*, [§5.3.3.3, Full Factorial Designs](https://www.itl.nist.gov/div898/handbook/pri/section3/pri333.htm) and [§5.3.3.3.1, Two-Level Full Factorial Designs](https://www.itl.nist.gov/div898/handbook/pri/section3/pri3331.htm). Factor combinations and interactions. |
| NIST comparison | National Institute of Standards and Technology. *e-Handbook of Statistical Methods*, [§7.3.1.1, Analysis of Paired Observations](https://www.itl.nist.gov/div898/handbook/prc/section3/prc311.htm) and [§1.3.6.7.2, Critical Values of the Student's t Distribution](https://www.itl.nist.gov/div898/handbook/eda/section3/eda3672.htm). Paired means and standard errors, and the 0.975 multiplier 2.262 for nine degrees of freedom. |
| NIST interval | James H. Yen, Dennis D. Leber and Leticia S. Pibida. [*Comparing Instruments*, NIST Technical Note 2106](https://nvlpubs.nist.gov/nistpubs/TechnicalNotes/NIST.TN.2106.pdf#page=30), 2020, §3.1.2.3, p. 30. Formula for a paired mean interval. |
| Random streams | Paul Glasserman and David D. Yao. [*Some Guidelines and Guarantees for Common Random Numbers*](https://business.columbia.edu/sites/default/files-efs/pubfiles/4261/glasserman_yao_guidelines.pdf), *Management Science* 38(6), 1992, pp. 884–908, especially pp. 884–885 and 891 on paired comparisons and aligning physical inputs. |
| UTSA | Turgay Korkmaz, University of Texas at San Antonio. [CS 4633 / CS 5623 Simulation Techniques](https://www.cs.utsa.edu/~korkmaz/teaching/cs5623/), Spring 2020, Course Topics 1–14. Curriculum cross-check. |
| Penn State | Penn State Great Valley. [SYSEN 532, Discrete-Time Simulation in Systems Engineering](https://coursecompanion.gv.psu.edu/?page_id=4214), undated course companion, Lessons 1–7. Independent curriculum cross-check. |

## Coverage map

Each row maps a numbered topic in the UTSA syllabus or a numbered lesson in the Penn State course companion. Additional rows account for the accreditation subjects beyond both curricula.

| Topic | Reference | Destination |
| --- | --- | --- |
| Simulation introduction | UTSA 1 | `intended-use` |
| Simulation examples | UTSA 2 | `conceptual-validation`, `numerical-verification` |
| Simulation principles | UTSA 3 | `conceptual-validation`; construction in Modeling & Simulation |
| Simulation software and CSIM | UTSA 4 | Deferred. Tool-specific instruction is outside the credibility scope. |
| Statistical models | UTSA 5 | `uncertainty-quantification`, `statistical-validation`; inference in Probability, Statistics & Data Analysis |
| Queueing models | UTSA 6 | Deferred to Modeling & Simulation. |
| Random-number generation | UTSA 7 | `experimental-design`, `reproducible-baselines` for stream assignment; generator construction belongs to Modeling & Simulation. |
| Random-variate generation | UTSA 8 | Deferred to Modeling & Simulation. |
| Input modelling | UTSA 9 | `data-provenance`, `uncertainty-quantification` |
| Model verification and validation | UTSA 10 | `conceptual-validation`, `software-verification`, `numerical-verification`, `statistical-validation` |
| Single-model output analysis | UTSA 11 | `statistical-validation` |
| Comparison of alternatives | UTSA 12 | `experimental-design`, `sensitivity-analysis` |
| Manufacturing/material handling | UTSA 13 | Deferred. A second application is outside the greenhouse case scope. |
| Network simulation | UTSA 14 | Deferred. Network models require separate domain preparation. |
| Intro, random variables and queueing | Penn State 1 | `intended-use`, `uncertainty-quantification`; queue construction deferred to Modeling & Simulation. |
| Monte Carlo and discrete-event simulation | Penn State 2 | `uncertainty-quantification`, `experimental-design` for propagation, replication and the finite horizon; simulation mechanics in Modeling & Simulation. |
| Output analysis and decision-making | Penn State 3 | `software-verification`, `experimental-design`, `statistical-validation` |
| Input modelling and analysis | Penn State 4 | `data-provenance`, `calibration-and-holdout`, `uncertainty-quantification` |
| Simulation-based optimisation | Penn State 5 | Deferred. Optimiser design is outside the credibility scope. |
| Metamodelling and input uncertainty | Penn State 6 | `sensitivity-analysis`, `uncertainty-quantification` for input sensitivity and propagation; surrogate fitting deferred. |
| Hybrid simulation and integration | Penn State 7 | Deferred. Coupled-model validation warrants a dedicated extension. |
| Criticality, intended use and conceptual validity | NASA §§4.1–4.2, Apps. D, E.3.4 | `intended-use`, `conceptual-validation`, `acceptance-and-traceability` |
| Evidence pedigree, verification and configuration | NASA §§4.2.3–4.2.4, E.3.2–E.3.5, E.4.3, E.4.7 | `data-provenance`, `software-verification`, `numerical-verification`, `reproducible-baselines` |
| Uncertainty, sensitivity and independent evaluation | NASA §§4.2.5–4.2.8, 4.3.3–4.3.5 | `sensitivity-analysis`, `uncertainty-quantification`, `calibration-and-holdout`, `statistical-validation` |
| Assessment, reporting and accreditation | NASA §§4.3.6–4.3.9; DoD §§1.1–1.2, 3.1–3.3, G.2 | `acceptance-and-traceability`, `accreditation-decision` |
| Lifecycle and reuse | NASA App. F; DoD §§1.2, 3.3 | `continuous-validation` |

## Outline

### Foundations

Define a decision and verify the simulation implementation.

| Unit | Lesson and outcome | Relies on | Illustration |
| --- | --- | --- | --- |
| Scope the claim | `intended-use` — write a testable, bounded use statement | Background only | Four drawings |
| Scope the claim | `conceptual-validation` — challenge assumptions with referents and counterexamples | Intended use | Three drawings and the well-mixed lab |
| Verify the calculation | `software-verification` — design an independent check and an invariant | Conceptual model | Three drawings and the fault lab |
| Verify the calculation | `numerical-verification` — assess error under time-step refinement | Software verification, basic algebra and logarithms | Three drawings and the convergence lab |

### Applied

Build trustworthy comparisons and distinguish the sources of uncertainty behind them.

| Unit | Lesson and outcome | Relies on | Illustration |
| --- | --- | --- | --- |
| Design evidence | `data-provenance` — audit a reference dataset for provenance and fitness | Conceptual boundary and referents | Four drawings and the clock lab |
| Design evidence | `experimental-design` — plan matched replications and reveal an interaction | Intended use, data fitness | Three drawings and the factorial lab |
| Design evidence | `sensitivity-analysis` — use sensitivity to prioritise evidence collection | Factorial contrasts | Three drawings and the factorial lab |
| Test credibility | `uncertainty-quantification` — propagate uncertain inputs and account for remaining error | Sensitivity, numerical verification, data provenance | Three drawings and the propagation lab |
| Test credibility | `calibration-and-holdout` — freeze fitted parameters and design independent evaluation | Data roles, uncertainty and paired runs | Four drawings and the holdout lab |
| Test credibility | `statistical-validation` — interpret a paired interval against a predeclared margin | Calibration split, replication and uncertainty | Four drawings and the paired comparison lab |

### Advanced

Assemble a reproducible evidence package and maintain a bounded decision.

| Unit | Lesson and outcome | Relies on | Illustration |
| --- | --- | --- | --- |
| Make evidence reviewable | `acceptance-and-traceability` — trace decision criteria to evidence and classify gaps | Intended use, statistical validation | Three drawings |
| Make evidence reviewable | `reproducible-baselines` — record a replayable evidence baseline and check changes | Verification, lineage, traceability | Two drawings and the change lab |
| Decide and maintain | `accreditation-decision` — issue a scoped, owned recommendation and explain policy applicability | Criteria and reproducible baselines | Two drawings and the evidence decision lab |
| Decide and maintain | `continuous-validation` — define triggers, owners and responses as use changes | Accreditation, baselines and residuals | Three drawings and the weekly check lab |

## Labs

Every lesson opens with an everyday picture. Drawings sit beside the concept each one explains. Titles and captions are in `content/diagrams.js`, drawings in `figures/` and calculations in `labs/models.js`. Drawings that show a result compute it with the same functions as the labs. The colour map is in `figures/parts.jsx`.

| Lab | Opens with | Shows | Assumptions and limits |
| --- | --- | --- | --- |
| Does one temperature fit the rig? | Vent at 0.1 of full, 600 s | Centre and corner probes cooling at different rates, and the gap against 0.5 K | Synthetic two-zone balance with rates chosen to give the 4.0 K and 5.2 K readings of the worked example |
| Hide a fault and see which check finds it | Report one record early | Known answer, rule and saved-run checks on the same program | Two 300 s Euler steps and one fault at a time |
| Refine a 600 s cooling calculation | 4, 8 and 16 steps | Stepped paths against the exact curve, and error against the 0.10 K budget | 600 s, 10 K start, rate 1/600 s⁻¹, forward Euler, no bench comparison |
| Line up the log with the model | Assumed shutoff at 0 s | The residual that a 45 s clock error creates | One synthetic log that reads 3.8 K at 645 s |
| Compare fan effects across vent positions | Full opening, or half in `sensitivity-analysis`, with 2 K interaction | Four endpoints, both fan savings, and excess against opening | Deterministic synthetic surface, linear in opening |
| Send uncertain inputs through the model | 10 K start, rate 0.0015–0.0020 s⁻¹, 200 draws | Runs, where they end and the extremes | Independent, evenly spread inputs. No numerical error or model discrepancy |
| Fit one run, test on another | Rate 0.00125 s⁻¹, kept-back run closed | Fit gap, forecast gap and whether the test is still independent | One synthetic endpoint per run |
| Test a paired mean against a margin | Mean 0.20 K, scatter ×1 | Ten differences, the 95% interval and the ±0.5 K range | Fixed residual pattern. Assumes independent, roughly normal differences |
| Trace what a change affects | New rule for reading log times | Lines from a changed part to the evidence made with it | Three parts and three evidence items |
| Review the screening recommendation | All gates open | Evidence against its limits and three gates | Three simplified gates, no automatic authorisation |
| Watch for a changed rig | 0.8 K shift, two misses in a row | Thirty weekly residuals and when a review opens | One fixed synthetic series, scatter 0.26 K |

## Notation

| Symbols | Meaning |
| --- | --- |
| $t$, $t_f$, $h$, $j$ | Time, final time and step size in seconds; dimensionless step index |
| $T$ | Air temperature above ambient, in kelvins. A temperature difference of 1 °C equals 1 K. |
| $T_0$, $T_j$, $T^*$ | Initial excess, numerical excess at step $j$, exact excess at the agreed endpoint, all in kelvins |
| $k$ | Cooling rate in inverse seconds |
| $e_h$, $p$ | Absolute endpoint error at step size $h$ in kelvins, and dimensionless observed order |
| $y$, $F$, $V$, $I$ | End excess in kelvins; dimensionless high-fan and open-vent indicators between 0 and 1 where interpolated; interaction coefficient in kelvins |
| $y_i$, $z_i$, $d_i$ | Simulated excess, observed excess and their signed difference for matched trial $i$, all in kelvins |
| $n$, $\bar d$, $s_d$, $t_{0.975,n-1}$, $L$, $U$, $\delta$ | Pair count, mean and sample standard deviation of differences in kelvins, dimensionless Student multiplier, interval endpoints and predefined agreement margin in kelvins |

## Future candidates

Advanced surrogate-assisted uncertainty propagation, hybrid and coupled models, and decision optimisation each need more prerequisites and space. Sector applications in manufacturing and network simulation were deferred to preserve one continuous case. Specific simulation software, queueing mechanics and sampling algorithms belong with simulation foundations.

## Excluded topics

Military simulation applications. Civilian synthetic bench simulation supplies all worked use cases.

## Review

Author check, Codex, 2026-12-03. Source versions and statistical method checked against original publishers. Numerical examples and boundary cases checked against analytic or hand-calculated values and focused Node tests. Independent technical review, Codex, 2026-12-03. Reproduced all four lab models, worked calculations and scored answers, including the benchmark and three families of capstone intervals. Confirmed the NASA and DoD scope statements against the original documents. The capstone now names the test setting and probe, states the basis for interpolation and tests a parser correction that crosses the agreement margin. Corrected the NASA life-cycle appendix citation. Integrated registration and browser checks passed in Chromium and WebKit. Independent instructional review, Claude Sonnet, 2026-12-03. Checked all lessons, examples, assessments and lab prompts. Added a worked governance comparison and a transfer assessment, an uncertainty ledger and systematic probe offset exercise, and aligned the figures with holdout and acceptance decisions. Increased capstone study time and specified the paired-lab cross-check and evidence limitations. Human subject-matter expert approval is pending.
