# Probability, Statistics & Data Analysis course plan

## Audience and scope

STEM professionals, including software engineers, start with secondary algebra, percentages, data tables and Cartesian graphs. Calculus, programming and prior statistics are optional. The course follows the overlap of two introductory references, then applies it to civil measurement, process improvement and comparative experiments. It uses SI units, international English and original fictional data. The checkpoint was cleared at the Phase 2 base. There are no safety exclusions for this curriculum.

The course owns sampling, probability models, uncertainty, inference, regression interpretation and real-world experiment design. Applied Engineering Mathematics owns the deeper derivations, Modeling & Simulation owns execution and reproducibility of simulation replications, and AI/ML owns deployed predictive model evaluation. Design and inferential reasoning transfer to those courses.

Budget 266 minutes for 20 lesson readings and practice, 36 minutes for six cumulative checks and 48 minutes for the capstone, or 350 minutes total.

## Sources

Accessed 2026-12-03.

- David M. Diez, Mine Çetinkaya-Rundel and Christopher D. Barr. *OpenIntro Statistics*, 4th ed., OpenIntro, 2019. Chapters 1–9 and distribution tables support the algebra-first statistical sequence. [Publisher PDF](https://www.openintro.org/go/?id=os4_tablet)
- Joseph K. Blitzstein. *Statistics 110: Probability*, Harvard University, Fall 2011. Lectures 1–34 support the independent probability coverage check and the conditioning, counting, distribution and sampling arguments. [Syllabus](https://projects.iq.harvard.edu/sites/projects.iq.harvard.edu/files/stat110/files/stat110harvarditunesusyllabus.pdf#page=1) · [Harvard course and textbook resources](https://stat110.hsites.harvard.edu/)
- NIST and SEMATECH. *e-Handbook of Statistical Methods*, 2003, updated 2012. Chapters 1, 2, 4, 5 and 7 support graphics, calibration, process models, experiments and comparisons. The lab models use the binomial mass in §1.3.6.6, §4.4.3.1 ordinary least squares, and the conditioning rules in Stat 110 and OpenIntro. [Handbook contents](https://www.itl.nist.gov/div898/handbook/toolaids/pff/index.htm)
- Barry N. Taylor and Chris E. Kuyatt. *Guidelines for Evaluating and Expressing the Uncertainty of NIST Measurement Results*, 1994 ed., NIST Technical Note 1297. Sections 3–6 and Appendix A support the treatment of standard uncertainties and the propagation of correlated errors. [Technical note](https://doi.org/10.6028/NIST.TN.1297)
- Ronald L. Wasserstein and Nicole A. Lazar. “The ASA Statement on p-Values: Context, Process, and Purpose.” *The American Statistician* 70(2), 129–133, 2016. The six principles support test interpretation and reporting. [Statement](https://doi.org/10.1080/00031305.2016.1154108)

## Coverage map

The first two references supply complete chapter-section and lecture-level maps respectively. The handbook supplies selected engineering sections.

| Topic | Reference | Destination |
| --- | --- | --- |
| Comparative study, data basics, sampling, experiments | OpenIntro §§1.1–1.4 | `data-collection`, `sampling-designs`, `randomised-experiments` |
| Numerical and categorical summaries, case-study comparison | OpenIntro §§2.1–2.3 | `describing-data`, `tests-and-decisions`, `categorical-inference` (original examples) |
| Probability, conditioning, finite sampling, random variables, continuous models | OpenIntro §§3.1–3.5 | `events-and-counting`, `conditional-probability`, `discrete-models`, `continuous-models` |
| Normal, geometric, binomial, negative binomial, Poisson | OpenIntro §§4.1–4.5 | `continuous-models`, `discrete-models`, `rates-and-waiting` |
| Sampling variation, proportion interval, proportion test | OpenIntro §§5.1–5.3 | `sampling-distributions`, `confidence-intervals`, `tests-and-decisions` |
| One/two proportions, goodness of fit, independence | OpenIntro §§6.1–6.4 | `confidence-intervals`, `tests-and-decisions`, `categorical-inference` |
| One mean, paired and independent means, power, analysis of variance | OpenIntro §§7.1–7.5 | `confidence-intervals`, `comparing-means`, `planning-and-reporting`, `factorial-experiments` |
| Fit, correlation, least squares, outliers, slope inference | OpenIntro §§8.1–8.4 | `least-squares`, `regression-diagnostics` |
| Multiple predictors, selection, graph checks, case study, logistic introduction | OpenIntro §§9.1–9.5 | `adjusted-regression`, `regression-diagnostics`. Automated selection deferred to avoid making data-driven selection the basis for confirmatory claims |
| Worked solutions, datasets and distribution tables | OpenIntro Appendices A–C | Original in-lesson solutions and datasets, quantiles in `continuous-models`, `confidence-intervals`, `categorical-inference` |
| Counting, inclusion–exclusion, classic probability exercises | Stat 110 L1–3 | `events-and-counting` (original exercises) |
| Conditioning, independence, total probability, Bayes and Simpson's paradox | Stat 110 L4–6 | `conditional-probability`, `adjusted-regression`. Further puzzle cases deferred for practice depth |
| Bernoulli, binomial, hypergeometric, geometric, negative binomial, expectation | Stat 110 L7–10 | `discrete-models`. Recursive ruin problems and expectation paradoxes deferred for a stochastic processes unit |
| Poisson, uniform, normal, standardisation, expected values from model | Stat 110 L11–14 | `rates-and-waiting`, `continuous-models`, `discrete-models`. Normalising-constant proof deferred |
| Midterm and examples | Stat 110 L15 | Foundations unit assessments use original items |
| Exponential waiting, memorylessness, generating functions, mixed Bayes, sums and joint models | Stat 110 L16–19 | `rates-and-waiting`, `conditional-probability`. Generating functions, continuous posterior integrals and general joint densities deferred |
| Multinomial, Cauchy, covariance, variance of sums, transformations, lognormal, convolution | Stat 110 L20–22 | `categorical-inference` uses multinomial counts implicitly. `variation-and-uncertainty` covers covariance and sums. `continuous-models` introduces heavy tails and lognormal. Distribution transformations and convolution proofs deferred |
| Beta, gamma, Poisson process, order statistics and conditional expectation | Stat 110 L23–27 | `rates-and-waiting` teaches the homogeneous process. Continuous conjugacy, gamma waits, order-statistic laws and iterated expectation deferred |
| Random sums, inequalities, law of large numbers and central limit theorem | Stat 110 L28–29 | `sampling-distributions`. Random sums and general inequalities deferred |
| Chi-square, Student's t, multivariate normal | Stat 110 L30 | `categorical-inference`, `confidence-intervals`. Joint normal theory deferred |
| Markov chains, random walks, stationarity, PageRank | Stat 110 L31–33 | Deferred to stochastic processes and simulation |
| Regression and finite population sampling, final review | Stat 110 L34 | `least-squares`, `sampling-designs`, capstone |
| Graphics, location and spread, distribution functions and quantiles | NIST Ch. 1 selected §§1.3.3, 1.3.5, 1.3.6 | `describing-data`, `discrete-models`, `continuous-models`, `confidence-intervals` |
| Calibration, bias, variability and propagation | NIST Ch. 2 selected §§2.2–2.5, TN 1297 | `variation-and-uncertainty`, `least-squares` |
| Least squares, residual checks, fitted mean and prediction | NIST Ch. 4 selected §§4.1, 4.4–4.5 | `least-squares`, `regression-diagnostics`, `adjusted-regression` |
| Design choice, randomisation, blocking, factorials, interpretation | NIST Ch. 5 selected §§5.3–5.5 | `randomised-experiments`, `factorial-experiments`, `planning-and-reporting`. Specialised fractional designs and response surfaces deferred |
| One/two process comparisons, counts and multiplicity | NIST Ch. 7 selected §§7.2–7.4 | `confidence-intervals`, `tests-and-decisions`, `comparing-means`, `categorical-inference`, `planning-and-reporting` |

## Outline

Each group ends its units with cumulative scored practice. Prerequisites name the immediate branches to revisit.

| Group and unit | Lesson ID | Observable outcome | Prerequisites | Visual |
| --- | --- | --- | --- | --- |
| Foundations · Data and sampling | `data-collection` | Define a defensible unit, target and measurement protocol | Entry algebra and tables | — |
| | `sampling-designs` | Choose a selection plan and identify coverage bias | `data-collection` | Strata versus clusters |
| | `describing-data` | Summarise shape, location, spread and categorical rates | `data-collection` | Two dot plots |
| Foundations · Probability rules | `events-and-counting` | Combine overlapping events and count equally likely selections | `describing-data` | — |
| | `conditional-probability` | Compute a posterior probability with the right denominator | `events-and-counting` | Alert lab |
| | `discrete-models` | Choose a count model and calculate a mass or expectation | `conditional-probability` | — |
| Foundations · Models and sampling variation | `continuous-models` | Read probability from a density and standardise a measurement | `discrete-models` | Normal tail |
| | `rates-and-waiting` | Choose count or wait for events over time | `continuous-models` | — |
| | `sampling-distributions` | Predict how precision changes with sample size | `continuous-models`, `sampling-designs` | Exact sample proportion lab |
| Evidence · Inference and uncertainty | `variation-and-uncertainty` | Build an uncertainty budget with shared and independent terms | `sampling-distributions` | — |
| | `confidence-intervals` | Compute and interpret intervals for one mean or proportion | `variation-and-uncertainty` | Coverage schematic |
| | `tests-and-decisions` | Compute a tail probability and explain its bearing on a decision | `confidence-intervals` | — |
| | `comparing-means` | Choose paired or independent analysis and estimate the difference | `tests-and-decisions` | — |
| | `categorical-inference` | Compare proportions and assess categorical count patterns | `tests-and-decisions` | — |
| Evidence · Regression | `least-squares` | Fit and interpret a straight calibration line | `describing-data`, `variation-and-uncertainty` | — |
| | `regression-diagnostics` | Diagnose leverage and report the appropriate regression interval | `least-squares`, `confidence-intervals` | Influence lab |
| | `adjusted-regression` | Interpret a coefficient conditional on a second predictor | `regression-diagnostics`, `conditional-probability` | — |
| Evidence · Experimental design | `randomised-experiments` | Define the assignment unit and design a blocked comparison | `sampling-designs`, `comparing-means` | — |
| | `factorial-experiments` | Compute factorial contrasts and distinguish interaction from a main effect | `randomised-experiments`, `adjusted-regression` | Interaction plot |
| | `planning-and-reporting` | Specify practical thresholds, power and analysis before data collection | `factorial-experiments`, `categorical-inference` | — |

The capstone combines a paired cooling comparison with a separate binary quality audit. Learners produce reproducible arithmetic, an evidence-based adoption decision and a follow-up design. Six closed decisions score the interpretation. The open submission uses a self-review rubric.

## Labs

| Lab | Controls and observation | Assumptions and limits |
| --- | --- | --- |
| Read an alert | Change prevalence while sensitivity and false-positive rate stay fixed. Compare expected true and false alerts per 10,000 and the posterior probability. `conditional-probability` | Two mutually exclusive underlying states, fixed conditional rates, model expected counts rather than observed totals. |
| Precision of a sample proportion | Change independent sample size and event probability. Compare the exact binomial distribution and standard error. `sampling-distributions` | Fixed probability, independent trials, exact finite model. Increasing size cannot repair systematic selection. |
| Move a calibration point | Change the horizontal position and reading of one observation. Compare original and augmented lines and the added observation's residual. `regression-diagnostics` | Unweighted ordinary least squares with an intercept and fixed baseline data. Point movement illustrates influence descriptively. |

## Symbols

Counts and probabilities are dimensionless. The response scale supplies units for a mean, standard deviation, standard error or residual. Squared spread has squared response units.

- $n$ sample size, $k$ event count, $X$ random variable, $x$ realised value or regression predictor, $y$ observed response, $p$ event probability, $\hat p$ estimated proportion, $p_0$ null probability.
- $\mu$ population mean, $\bar x$ sample mean, $\sigma$ population standard deviation, $s$ sample standard deviation, $SE$ standard error, $\lambda$ arrival rate per time unit, $t$ elapsed time in waiting models or test statistic in inference, $z$ standard normal score, $z^*$ and $t^*$ critical values, $\alpha$ maintained test error target, $\nu$ degrees of freedom.
- $\hat y$ fitted response, $b_0$ fitted intercept, $b_1$ fitted slope, $\beta_1$ population slope, $e$ residual, $r$ sample correlation, $S_{xx}$ centred predictor sum of squares, $s_e$ residual standard deviation, $\rho$ error correlation, $u$ standard uncertainty, $\Delta$ target effect or defined contrast.

## Future candidates

The coverage map identifies the deferred material. Natural extensions are law-based probability derivations and stochastic processes, mathematical Bayesian inference, survey weighting and variance estimation beyond simple designs, robust and nonparametric inference, advanced model selection, and specialist experimental designs. Simulation replication execution and predictive deployment evaluation are covered by the corresponding Fieldbook workstreams.

## Excluded topics

None.

## Verification and review

The implementation author (Codex, 2026-12-03) compared the lesson equations and model assumptions with the cited sources. Key checks included the NIST binomial mass and Student’s t quantiles, the Wilson score and exact zero-event bounds, Welch degrees of freedom, NIST measurement uncertainty propagation, and ordinary least squares and factorial effects. Original worked examples and capstone results were recalculated separately using Python arithmetic, the standard-library normal and linear regression formulas, and the NIST t table. All capstone answers agree with the supplied dataset and decision thresholds.

The focused Node tests instantiate the manifest with `createCatalog`, verify the outline and routes, parse the equations with KaTeX, exercise model reference cases and recalculate the capstone bounds. The full test suite and production build passed. An isolated in-memory Vite build also compiled the course manifest and its lazy assets before integration.

Author-independent technical and instructional review is pending with the integration lead. Human subject-matter approval is pending. The integration lead owns registry and browser checks.


## Independent technical review

On 2026-12-03, an independent Codex reviewer checked 29 scored answers and five figures, and recalculated the three lab models across their control values. The paired interval was [3.81, 8.19] s and the exact audit upper bound was 7.22%. The capstone now states the small-sample normality approximation and explains how additional audit outcomes can affect the bound. The Harvard syllabus link was updated. Human subject-matter expert approval is pending.

2026-12-03, independent Claude instructional review. Separated leverage from discrepancy in the influence lab, added scenarios and normal-tail and logistic practice, and clarified the exponential prerequisites and normal-approximation heuristic.
