# Modeling & Simulation course plan

## Audience and scope

This course is for STEM professionals, including software engineers, who need to build or evaluate a small simulation in an unfamiliar domain. Learners enter by reading a graph, substituting values in an equation and tracing a short update loop. They read equal time intervals on the tank reference curve before running time steps, then calculate spread from four raw wave pairs before interpreting a simulation experiment. The relevant lessons link optional refreshers in first-order balances and sampling variability. Phase 2 assigns general inference to Probability, elementary differential-equation formulation to Applied Engineering Mathematics and formal accreditation to Verification, Validation & Accreditation. This course owns the application of those ideas to simulation.

Applied defaults from the course brief are the STEM audience, the common introductory body of knowledge followed by practical applications, and a short kebab-case ID (`modeling-simulation`). The Phase 2 source map supplies the starting references. Implementation follows the cleared checkpoint. All infrastructure cases, measurements, settings and decision thresholds are synthetic. Use SI units and international English, retaining the published course title. The 185-minute estimate includes 125 minutes across ten lessons (10, 12, 12, 12, 15, 12, 13, 14, 12 and 13 minutes in sequence), 20 minutes for four unit assessments and 40 minutes for the capstone.

## Sources

Sources accessed 2026-12-03.

- Johns Hopkins University Engineering for Professionals, Michael Jones and John Daly, *645.757.81 Foundations of Modeling and Simulation in Systems Engineering*, Spring 2025 public syllabus, modules 1–14. Supports the development-to-decision sequence, operational models, input and output analysis, experimentation and credibility. <https://apps.ep.jhu.edu/syllabus/spring-2025/645.757.81>
- Allen B. Downey, *Modeling and Simulation in Python*, author’s 2023 online edition, chapters 1–4, 14–16 and 27 and the queue example. Supports model abstraction, state and iteration, parameter sweeps, rate models, numerical integration and discrete-event queues. <https://allendowney.github.io/ModSimPy/>
- NASA Office of the Chief Engineer, *Standard for Models and Simulations*, NASA-STD-7009B, 5 March 2024, §3.2 (pp. 11–17), §§4.2.1 and 4.2.3–4.2.8 (pp. 24–30), §§4.3.1 and 4.3.3–4.3.9 (pp. 30–38). Supports intended use, verification, validation, uncertainty, sensitivity and reporting. <https://standards.nasa.gov/sites/default/files/standards/NASA/B/1/NASA-STD-7009B-Final-3-5-2024.pdf>
- SimPy contributors, *Time and Scheduling*, SimPy 4.1.0 documentation. Supports next-event scheduling and deterministic ordering of equal timestamps. <https://simpy.readthedocs.io/en/4.1.0/topical_guides/time_and_scheduling.html>
- Massachusetts Institute of Technology, *Forward and Backward Euler Methods*, 10.001 differential equations course notes. Supports the explicit Euler update, convergence and scalar decay stability. <https://web.mit.edu/10.001/Web/Course_Notes/Differential_Equations_Notes/node3.html>
- Stephen K. Park and Keith W. Miller, “Random Number Generators: Good Ones Are Hard to Find,” *Communications of the ACM* 31(10), 1988, pp. 1192–1201. Supports the reproducible teaching generator and reference sequence. <https://materias.df.uba.ar/compua2017c1/files/2012/07/Park_miller.pdf>
- Pierre L’Ecuyer, Richard Simard, E. Jack Chen and W. David Kelton, “An Object-Oriented Random-Number Package with Many Long Streams and Substreams,” *Operations Research* 50(6), 2002, pp. 1073–1075. Supports replication stream discipline and shared random inputs for option comparisons. <https://pubsonline.informs.org/doi/10.1287/opre.50.6.1073.358>
- National Institute of Standards and Technology, *Dataplot Reference Manual*, “Standard Deviation of the Mean,” chapter 2, p. 2-52, 3 September 1996. Supports the sample-based estimate of the standard error of a mean. <https://www.itl.nist.gov/div898/software/dataplot/refman2/ch2/sd_mean.pdf>

## Coverage map

The two independent coverage baselines are the full public Johns Hopkins module list and the full Downey chapter list. Adjacent case-study chapters with the same disposition share rows.

| Topic | Reference | Destination |
| --- | --- | --- |
| Overview, systems application, needs and opportunities | JHU 1, 4 | `intended-use` |
| Modelling languages and probability review | JHU 2 | Informal conceptual representations in `conceptual-models`, input probabilities in `stochastic-inputs`. Formal notation and general statistics deferred |
| Development process | JHU 3 | `conceptual-models`, `verification-and-validation` |
| Tool and detailed operations | JHU 5, 6.1 | `discrete-events`. Arena-specific instruction deferred |
| Model input data | JHU 6.2 | `stochastic-inputs` |
| Concept exploration, design and development | JHU 7, 9 | `sensitivity-and-robustness` and capstone |
| Output analysis and midterm | JHU 8 | `replication-and-uncertainty` and unit assessments |
| Selection, ranking and experiments | JHU 10 | `stochastic-inputs`, `replication-and-uncertainty`, `sensitivity-and-robustness`. Formal ranking procedures deferred |
| Integration, testing and evaluation | JHU 11 | `verification-and-validation`. Integration lifecycle deferred |
| Verification, validation and accreditation | JHU 12 | `verification-and-validation` for credibility evidence. Formal accreditation deferred |
| Production and sustainment, project and exams | JHU 13, 14.2 | `reporting-a-decision` and capstone. Detailed lifecycle methods deferred |
| Advanced techniques | JHU 14.1 | Deferred to specialist simulation and numerical methods |
| Purpose and abstraction | Downey 1 | `intended-use`, `conceptual-models` |
| State, random events and iteration | Downey 2–3 | `conceptual-models`, `discrete-events`, `stochastic-inputs` |
| Parameter sweeps | Downey 4, 13, 23 | `sensitivity-and-robustness`. Formal optimisation deferred |
| Growth, limits, projection and analysis | Downey 5–9 | Rate and initial-value ideas in `continuous-time`. Population-law case studies deferred |
| Applications and case collections | Downey 10–12, 17–20, 22, 26 | Deferred to discipline-specific courses. Original civil cases cover modelling practice here |
| Nondimensionalisation | Downey 14 | Dimensionless step ratio in `step-size`. General scaling deferred |
| Rate and piecewise input models | Downey 15–16 | `continuous-time`, `step-size`. Conditioning on a change in inputs is included. Event-detection algorithms deferred |
| Mechanics and dynamics | Downey 21, 24–25 | Deferred to discipline-specific physics and numerical methods |
| Numerical implementation | Downey 27 | `step-size`. Higher-order and adaptive solvers deferred |
| Discrete-event queue comparison | Downey queue example, SimPy scheduling | `discrete-events`, `replication-and-uncertainty` |
| Intended use and conceptual specification | NASA §3.2, §§4.2.1, 4.3.1 | `intended-use`, `conceptual-models` |
| Verification and validation | NASA §§4.2.3–4.2.6 | `verification-and-validation` |
| Uncertainty, sensitivity, assessment and reporting | NASA §§4.2.7–4.2.8, 4.3.3–4.3.9 | `replication-and-uncertainty`, `sensitivity-and-robustness`, `reporting-a-decision` |

## Outline

### Building models

Turn a decision into rules that can be executed and checked.

| Unit | Lesson ID and title | Prerequisite lessons and ideas | Outcome | Visual |
| --- | --- | --- | --- | --- |
| Purpose and representation | `intended-use` — Start with the decision | Entry preparation | State a use, metric, conditions and decision rule | Decision boundary figure and two concept drawings |
| Purpose and representation | `conceptual-models` — From a system to a model | `intended-use` (decision boundary and metric) | Specify state, initial conditions, inputs, parameters and output rules | State and input figure, two concept drawings and a lab on two equal-looking lines |
| Time and numerical behaviour | `discrete-events` — Jump to the next event | `conceptual-models` (state, inputs and rules) | Trace a finite first-come-first-served queue and explain a tie policy | Queue trace lab and three concept drawings |
| Time and numerical behaviour | `continuous-time` — Keep track of a changing quantity | `conceptual-models` (state and boundary), `discrete-events` (event clock) | Construct a storage balance and predict simple drawdown | Exact drawdown figure, two concept drawings and a tank balance lab |
| Time and numerical behaviour | `step-size` — Check the effect of the time step | `continuous-time` (rate and exact decay) | Compare Euler outputs at the same final time against known behaviour | Drawdown lab and three concept drawings |

### Experiments and evidence

Estimate what the model implies and communicate the limits of using it.

| Unit | Lesson ID and title | Prerequisite lessons and ideas | Outcome | Visual |
| --- | --- | --- | --- | --- |
| Simulation experiments | `stochastic-inputs` — Design a simulation experiment | `intended-use` (decision and output), `discrete-events` (queue trace) | Specify the experimental unit, input generator, scenarios and stop rule | Wave-drawing lab and three concept drawings |
| Simulation experiments | `replication-and-uncertainty` — Repeat runs and compare options | `stochastic-inputs` (run inputs, seed and horizon) | Use run-level replication and report paired estimates and sampling uncertainty | Queue experiment lab and three concept drawings |
| Simulation experiments | `sensitivity-and-robustness` — Test assumptions that could change the decision | `step-size` (numerical sensitivity), `replication-and-uncertainty` (pairs and sampling noise) | Test a decision against alternate input assumptions, including a joint change | Queue experiment lab and three concept drawings |
| Credibility and decisions | `verification-and-validation` — Check the implementation and the model | `discrete-events` (trace), `step-size` (benchmark), `sensitivity-and-robustness` (operating range) | Match evidence to a verification or validation claim and state what remains unresolved | Outlet tuning lab and three concept drawings |
| Credibility and decisions | `reporting-a-decision` — Report what the evidence supports | `sensitivity-and-robustness` (decision reversals), `verification-and-validation` (evidence limits) | Produce a bounded recommendation with reproducibility information and next evidence | Three concept drawings |

Unit assessments use a new parameter, changed condition or trace to connect preceding lessons. The capstone asks for a reproducible synthetic depot staffing study with baseline and stress evidence, a separate integration check on a buffer tank, and a recommendation bounded by evidence. Closed decisions have explanatory keys. The evidence memo uses a self-review rubric.

## Drawings and labs

Every lesson opens with an everyday picture. The course has 30 drawings, placed beside the concept each one explains, and seven labs. Titles and captions are in `content/diagrams.js`, drawings in `figures/` and the calculations in `labs/models.js`. Drawings that show a result compute it with the same functions as the labs. The colour map is in `figures/parts.jsx`.

- **Two lines that look the same** in `conceptual-models`. Three trucks wait at each of two depots. The lab opens at 20 s, with bay A free from 5 s and bay B from 50 s.
- **Trace the intake queue** in `discrete-events`. Opens at the 80 s event with one bay, where vehicle 1 leaves, vehicle 3 arrives and vehicle 2 starts. Step through the events and compare one and two bays for a fixed four-vehicle schedule. An initially empty queue assigns the earliest available bay with indexed tie priority. Service is uninterrupted and every arrived vehicle is followed through completion.
- **Fill and drain the tank** in `continuous-time`. Opens at 50 s with no inflow and 100 m³. The curve is the exact solution with a steady inflow. The slope at the chosen moment is inflow minus outflow.
- **Compare step sizes in tank drawdown** in `step-size`. Opens with 4 steps over 200 s, drawn to the end. Compare explicit Euler to exponential decay of 100 m³ with rate coefficient 0.01 s⁻¹. The volume axis stays at −100 to 100 m³ so that impossible volumes are visible. The second view shows the endpoint error for every step length.
- **Turn draws into a wave of trucks** in `stochastic-inputs`. Opens on wave 8 of seed 2026, where the longest one-bay wait is 80 s. The draws stay fixed while the staffing changes.
- **Replicate the intake experiment** in `replication-and-uncertainty` and `sensitivity-and-robustness`. Change base seed, replication count, long-service probability and arrival spacing. The first lesson opens at 32 pairs and shows the running reduction with one standard error each way. The second opens at 256 pairs and shows the risk against spacing with the 40% rule. Eight vehicles, an empty start, deterministic spacing and two independent service classes define each wave. The toy seeded generator consumes contiguous non-reused blocks of eight draws. Treat these as approximately independent for the sampling indicator. Operational deployment requires empirical inputs and a suitable production generator.
- **Tune the model, then test it** in `verification-and-validation`. Opens at k = 0.010 s⁻¹. The fresh run stays closed until the learner opens it. Synthetic readings follow an outflow proportional to the square root of the volume with a small fixed scatter. Only k = 0.014 s⁻¹ passes the 8 m³ limit on the tuning run, and it fails the fresh run.

## Symbols and units

Queue: \(a_i\), \(b_i\), \(d_i\), \(w_i\) are arrival, start, service duration and wait of vehicle \(i\), all in seconds. \(W\) is a shift’s maximum wait in seconds. \(p\) is a dimensionless long-service probability, \(n\) the number of replicated shifts, \(I_{1,j}\) and \(I_{2,j}\) the indicators for shift \(j\), \(D_j\) their difference, \(\bar D\) its sample mean and \(s_D\) its sample standard deviation, all dimensionless. Estimated risk differences and standard errors can be shown in percentage points.

Tank: \(t\) is time in seconds, \(T\) the comparison horizon in seconds, \(V(t)\) stored volume in m³ and \(V_0\) its initial value. \(Q_\mathrm{in}\) and \(Q_\mathrm{out}\) are volumetric flow rates in m³/s, and \(k\) the proportional outflow coefficient in s⁻¹. \(h\) is the time step in seconds, \(N\) the step count, \(m\) a step index, \(V_m\) the numerical volume in m³ and \(E_T\) endpoint absolute error in m³.

## Future candidates

Formal model notation and architecture tools; Arena workflows; general inference and formal ranking; general dimensional analysis; adaptive solvers, event detection and hybrid simulation implementation; steady-state output methods; advanced scenario design and optimisation; discipline-specific physical and biological case collections; detailed lifecycle evidence, integration and accreditation. The introductory evidence thread supports those courses.

## Excluded topics

Military simulation applications. The scope is civil infrastructure.

## Author verification

- The entry lessons follow Radar’s introductory examples with three concepts and two worked practice items. The later lessons teach the assumptions, calculations and interpretation needed to use the example, following the engineering depth of Radar’s pulse-echo and in-phase/quadrature lessons. Lab prompts specify a setting change and a comparison to make.
- A hand trace yields one-bay waits of 0, 50, 45 and 40 s and no waits with two bays. The hand check reused in the capstone yields waits of 40 s and 80 s for vehicles 2 and 3. Equal-time arrival order and the strict 60 s exceedance boundary have separate deterministic checks.
- An independent Python calculation used the geometric Euler solution and exact exponential at 200 s. It gives errors of 7.2835, 3.5222, 1.7268 and 0.8546 m³ for 4, 8, 16 and 32 steps. The model also reproduces the Park–Miller checkpoint of integer state 1043618065 after 10,000 draws from seed 1.
- An independent Python calculation enumerated all 256 duration patterns under the assumed independent service classes. Exact one-bay exceedance probabilities in the four cells (60 s and 25%, 45 s and 25%, 60 s and 50%, 45 s and 50%) are 2441/8192, 4547/8192, 49/64 and 15/16. Two bays have zero model exceedances in all four cells. A separate integer recurrence with seed 2026 gives counts of 84, 144, 201 and 243 in 256 teaching-example waves.
- On 2026-12-03 the course author (Codex) checked the manifest in isolation with `createCatalog`, ran the Node tests and production build, compiled the course entry with its lazy media, and server-rendered all ten lessons and the sources view. The render included four lab placements and three figures. Integrated browser checks and author-independent review are assigned to the integration lead. Human subject-matter approval is pending.


## Independent review and integration

- 2026-12-03, independent Codex technical review. Verified the 27 scored keys, three figures, Euler benchmarks, and 3,328 discrete-event input cases. Clarified the Euler tolerance, the queue snapshot assumptions and the random-streams reference.
- Integrated Chromium checks passed at 320 and 1280 px in both themes. Human subject-matter expert approval is pending.

2026-12-03, independent Claude instructional review. Revised the project to require transfer to different inputs, a case where both options miss the rule, and a tighter numerical tolerance. An independent event-calendar implementation reproduced the four scenario counts and paired standard errors. Clarified time-order decisions and reduced ambiguous glossary highlighting.

2026-12-24, visual rebuild by Claude. Read all ten lessons in order, added an opening to the four lessons without one, split long paragraphs and explained “first-order”, “numerically stable” and “synthetic” where they first appear. The author checked every drawing and lab by eye at phone and desktop widths. Independent review is pending.
