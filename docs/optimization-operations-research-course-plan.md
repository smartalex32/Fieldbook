# Optimization & Operations Research course plan

Course ID `optimization-operations-research`, Mathematics discipline, Foundations entry level. Default audience is STEM practitioners and software engineers. Start with algebra and units. Matrix products, first derivatives and elementary probability are introduced as preparation for the later units that use them. Basic Python is useful for the optional solver and simulation snippets. Setup and package pins appear where each tool is first used. Introduce everything else in sequence. Use international English and explicit units, with hours and kWh where conventional. All case numbers are synthetic and derived in the text. Public sources, ordinary civilian cases and no pre-authoring approval checkpoint are the defaults. Plan for 437 minutes including 339 minutes of lesson work, eight 6-minute unit checks and a 50-minute capstone.

Applied Engineering Mathematics supplies notation and calculus. Numerical Methods supplies scaling, numerical gradients, stopping behaviour and iterative linear algebra. This course uses gradients to investigate a constrained decision and evaluate optimality, with only a brief update-rule refresher. Probability & Statistics supplies expectation and sampling error. Modeling & Simulation supplies replication, verification and intended-use validation. AI & ML supplies training and sequential learning context. Here the learner states the decision policy and checks operational constraints. The integration lead owns all published prerequisite links.

### Authoring calibration

| Radar lesson | Concepts / practice | First-use definitions | Lab action |
| --- | --- | --- | --- |
| what-is-radar | 3 / 2 | detection, range, radio wave, echo, transmit and receive | Select each stage of the echo signal chain |
| how-an-echo-measures-distance | 3 / 2 | pulse, echo delay, round-trip range, microsecond | Compare echo arrival at 30 and 80 km |
| pulse-echo | 4 / 3 | calibrated delay, slant range, range resolution, bin spacing, unambiguous range | Pulse lab, without a lesson-specific prompt |
| iq-phasors-spectra | 3 / 3 | coherent I/Q, Nyquist interval, aliasing, observation window and padding | I/Q visual, without a lesson-specific prompt |

Use the early pattern for witness checks and the engineering pattern for certificates, assumptions and failure modes. Reveal practice calculations before scoring a related decision on fresh data.

### Curriculum and prerequisites

| Group / unit | Lesson ID | Earlier lesson prerequisites | Observable outcome | Media |
| --- | --- | --- | --- | --- |
| Foundations / Decision models | `formulation` | audience preparation | Translate staffing decisions into domains, an objective and named constraints with units | reading |
| | `feasibility` | formulation | Check a witness and distinguish infeasibility, unbounded objective, local and global optimality | LP region lab |
| Foundations / Linear optimization | `graphical-lp` | feasibility | Solve a bounded LP by checking vertices and recognise optimal edges | LP region lab |
| | `linear-solvers` | graphical-lp | Explain a simplex pivot, barrier objective and solver status | Pivot diagram and optional SciPy |
| | `duality` | graphical-lp | Certify an LP solution by constructing a matching upper bound | reading |
| | `sensitivity` | duality, linear-solvers | Price a small capacity change and identify breakpoints | LP region lab |
| Applied / Discrete decisions | `integer-models` | graphical-lp | Encode fixed-charge capacity and compare the integer optimum to a relaxation | reading |
| | `branch-and-bound` | integer-models, duality | Track branches, incumbent, upper bounds and absolute gap | tree |
| | `constraint-programming` | integer-models, branch-and-bound | Propagate a finite-domain constraint and distinguish FEASIBLE from OPTIMAL | reading |
| Applied / Networks and logistics | `network-flow` | graphical-lp, duality | Build a flow with augmenting paths and certify it with an equal cut | network |
| | `transport-assignment` | network-flow, integer-models | Formulate a shipment matrix and derive assignment as unit supply and demand | reading |
| | `routing` | transport-assignment | Trace Dijkstra’s algorithm, distinguish path and fleet problems, and catch subtours | reading |
| Applied / Scheduling over time | `resource-scheduling` | constraint-programming | Check precedence, resource capacity and makespan against a lower bound | schedule lab and OR-Tools |
| | `tournament-scheduling` | resource-scheduling | Construct and check a round robin with venue blackout and rest rules | reading |
| | `dynamic-programming` | formulation, resource-scheduling | Solve storage dispatch by backward induction with a sufficient state | reading |
| Advanced / Continuous decisions | `convexity` | feasibility, graphical-lp | Identify a convex formulation and a reason for a global claim | objective surface lab |
| | `gradient-search` | convexity | Compare starting points and step budgets on a nonconvex surface | objective surface lab |
| | `lagrange-kkt` | convexity, duality, gradient-search | Check four KKT conditions and state when they certify a global optimum | Boundary optimum diagram |
| Advanced / Trade-offs and uncertainty | `pareto-tradeoffs` | formulation, convexity | Check dominance and find an unsupported efficient solution with a cap | Pareto lab |
| | `stochastic-robust` | dynamic-programming, pareto-tradeoffs | Compare expected-cost recourse and worst-case plans with an information boundary | reading |
| | `queues-monte-carlo` | stochastic-robust | Check a mean wait target and compare a paired simulation estimate with the M/M/1 baseline | reading |
| Advanced / Optimization practice | `heuristic-search` | routing, gradient-search | Compare local, annealing and genetic search at equal evaluation budgets | reading |
| | `solver-selection` | heuristic-search, lagrange-kkt, branch-and-bound | Select a solver from model structure and report status, bounds and tolerances | reading and Pyomo/HiGHS |
| | `model-verification` | solver-selection, queues-monte-carlo | Verify a witness and calibrate validation evidence to an operational decision | reading |

### Benchmarks, assessment and misconceptions

- The LP lab uses a bounded nonnegative mix with instrument and operator capacities, a minimum total, a limit on repairs and relative value. Enumerate intersections, including degenerate line and point sets. Positive constraints bound the viewport. Check the empty case, a flat optimal edge, ties and capacity breakpoints. Teach unboundedness outside this deliberately bounded family.
- Search lab: exact ellipse contours of a quadratic bowl and sampled cross-sections of a smooth double well with unequal minima. Provide analytic global values and independent hand-checked trajectories. Show finite budgets, wrong basin and unstable steps, with no global claim from a sampled page.
- Scheduling lab: exhaustive single- and two-room workshop instance with a precedence edge, release times and a deadline. Show the best feasible witness for the selected budget and a resource/precedence lower bound. Full enumeration certifies its finite model and a tight bound can certify earlier. Budget exhaustion alone proves neither infeasibility nor optimality.
- Pareto lab: finite candidate list, exact all-pairs dominance and weight/cap selectors. Check endpoint weights, tied scores, no plan under a stringent cap and an unsupported efficient point.
- Every lesson has a worked calculation, revealable practice, and an explained scored question. Each unit has cumulative transfer questions. The capstone reuses the three jobs from the workshop lab, supplies a concrete technician roster, and asks learners to justify nominal makespans and disruption recourse. Submit a model, witnesses, bounds, a check of infeasibility under regular access, an incremental cost comparison and an intended-use check. Closed questions check interpretation. The project review checks the artefact.
- Repeated misconceptions to diagnose include treating a feasible witness as a proof, reading an unbounded region as an unbounded objective, pricing an integer decision with an LP derivative, rounding an LP, omitting subtour constraints, perfect foresight in recourse, treating capacity utilisation as service level, and reporting a timed-out run as infeasible.

## Sources

Accessed 2026-12-04. The inventory distinguishes curriculum anchors (contents, calendar or index), passages inspected for particular claims, and resources identified for further study. Coverage rows map topics to instruction or follow-up and do not imply full-text inspection.

| ID | Citation and inspected locator | Use |
| --- | --- | --- |
| MIT | James Orlin and Ebrahim Nasrabadi. *Optimization Methods in Management Science*, MIT 15.053, Spring 2013. [Lecture index](https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/pages/lecture-notes/) inspected for scope. Passages inspected in L2 (3–19), L3 (4–29), L4 (29–40), L5 (5–20), L6 (24–27), L9 (5–7), L10 (14–18), L11 (5–15), L12 (24–38), L13 (5–11), L15 (35–41), L16 (14–18, 30–41), L17 (3–11, 21–30), L18 (18–24) and L19 (29–32). Lesson references point to the relevant slides. Other lectures serve as index-level scope anchors. | Formulation, LP, integer decisions, networks, decisions under uncertainty |
| BV | Stephen Boyd and Lieven Vandenberghe. *Convex Optimization*. Cambridge University Press, 2004, corrected seventh printing 2009. [Textbook](https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf). Contents pp. vii–x for scope. Selected passages in §§1.1, 1.4, 2.1, 3.1, 4.1–4.3, 4.7, 5.2, 5.5–5.6, 9.2–9.3, 11.2 and 11.4 inspected for lesson claims, with printed page numbers in the lesson references. The authors' [duality slides](https://web.stanford.edu/class/ee364a/lectures/duality.pdf) were also inspected. Other sections are mapped at contents level. | Convex geometry, continuous optimization, duality, Pareto, barriers |
| DP | Russ Tedrake, [*Underactuated Robotics*, ch. 7, “Continuous-time systems”](https://underactuated-r1.csail.mit.edu/dp.html), discrete finite-horizon update inspected. The headings for L1–4 of Dimitri Bertsekas, [MIT 6.231, Fall 2015](https://ocw.mit.edu/courses/6-231-dynamic-programming-and-stochastic-control-fall-2015/pages/lecture-notes/), were inspected as a coverage cross-check. | Backward recursion and information state |
| Flow | MIT 6.046J, Spring 2012, [Lecture 13, “Network flow”](https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2012/7c2927794e61bd70c14c07728fa54375_MIT6_046JS12_lec13.pdf#page=3), §§13.1.1 and 13.2 inspected. | Residual paths, augmentation, cut certificate |
| Complexity | Michael Sipser, [MIT 18.404J, Fall 2020, L14](https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/resources/lecture-14-p-and-np-sat-poly-time-reducibility/), resource description for NP and polynomial-time reductions. MIT 15.053 L17 supplies the TSP hardness statement. | Meaning of NP-hardness and limits of enumeration |
| Queue | MIT 2.854 teaching staff. *Introduction to Manufacturing Systems*, Fall 2016, [M/M/1 Queue, pp. 1–2](https://ocw.mit.edu/courses/2-854-introduction-to-manufacturing-systems-fall-2016/927056a1af54772a587fd84ad4951e71_MIT2_854F16_Mm1Queue.pdf), derivation inspected. | Utilisation, steady-state assumptions, system and queue times |
| Simulation | Averill M. Law, [“Statistical Analysis of Simulation Output Data”](https://www.informs-sim.org/wsc20papers/134.pdf#page=6), *Winter Simulation Conference* (2020), §§4–5.1, inspected for warm-up and replication/deletion. Robert G. Sargent, [“Verification and Validation of Simulation Models”](https://www.informs-sim.org/wsc08papers/018.pdf#page=5), *Winter Simulation Conference* (2008), §§6–9, inspection of verification and operational validity. | Steady-state replications and intended-use evidence |
| Robust | Dimitris Bertsimas and Melvyn Sim. “The Price of Robustness.” *Operations Research* 52(1), 35–53, 2004. [Author copy](https://www.mit.edu/~dbertsim/papers/Robust%20Optimization/The%20price%20of%20Robustness.pdf), §§1–2.3, pp. 35–36, inspected for the protection and conservatism trade-off. The budgeted formulation is specialist follow-up. | Uncertainty sets and scope of feasibility guarantees |
| Anneal | Scott Kirkpatrick, C. Daniel Gelatt Jr. and Mario P. Vecchi. “Optimization by Simulated Annealing.” *Science* 220(4598), 671–680, 1983. [Article](https://cgi.cse.unsw.edu.au/~cs4601/refs/papers/KirkpatrickGelattVecchi83.pdf), method and tour application, inspected. | Uphill acceptance and cooling |
| Genetic | Patrick H. Winston. *Artificial Intelligence*, MIT 6.034, Fall 2010, [L13 Genetic Algorithms](https://ocw.mit.edu/courses/6-034-artificial-intelligence-fall-2010/resources/lecture-13-learning-genetic-algorithms/), lecture resource description inspected. The crossover trace is a Fieldbook calculation. | Population, fitness and diversity |
| Software | SciPy developers, Google OR-Tools, Pyomo developers and HiGHS team. Versioned references and claims in the register below. | Reproducible solver workflow |

## Coverage map

Locators identify the two independent curricula. Rows group neighbouring subsections when they share a destination or reason. Bibliographies, notation and exercises are supporting material, with original exercises in Fieldbook.

| Curriculum locator | Topic | Destination or scope |
| --- | --- | --- |
| MIT L1–2 | Introductory, linear and nonlinear model building | formulation, convexity |
| MIT L3 | LP geometry | feasibility, graphical-lp |
| MIT L4–5 | Simplex | linear-solvers |
| MIT L6 | Capacity sensitivity | duality, sensitivity |
| MIT L7–8 | Constant-sum games and game theory | Deferred to a strategic interaction course |
| MIT L9 | Projects, slack and artificial variables | capstone, linear-solvers |
| MIT L10–11 | Integer modelling | integer-models |
| MIT L12–13 | Branch-and-bound and cutting planes | branch-and-bound, conceptual cuts |
| MIT L14 | Additional integer formulations | integer-models, tournament-scheduling |
| MIT L15 | Shortest path | routing |
| MIT L16 and Flow §§13.1.1, 13.2 | Flow, assignment, residual paths and cut certificates | network-flow, transport-assignment |
| MIT L17 | Travelling salesperson | routing, heuristic-search |
| MIT L18 | Decision trees | stochastic-robust, two-stage scenario tree |
| MIT L19 | Value of information | stochastic-robust, perfect-information comparison |
| MIT L20–21 | Behavioural economics | Deferred to decision science |
| BV §§1.1–1.4 | Mathematical, least-squares, linear, convex and nonlinear optimisation | formulation, graphical-lp, convexity |
| BV §§1.5–1.6 | Outline and notation | Overview and reference sheet |
| BV §§2.1–2.3 | Affine and convex sets, examples, operations | feasibility, convexity |
| BV §§2.4–2.6 | Generalised order, supporting and separating hyperplanes, dual cones | graphical-lp for supporting lines. Deferred cone theory and general separation |
| BV §§3.1–3.2 | Convex functions and preserving operations | convexity |
| BV §§3.3–3.6 | Conjugacy, quasiconvexity, log-convexity and generalised inequalities | Deferred to further convex analysis |
| BV §§4.1–4.4 | Optimisation, convex models, LP and quadratic models | formulation, feasibility, graphical-lp, convexity |
| BV §§4.5–4.6 | Geometric and conic programming | Solver-family mention in solver-selection. Deferred transformations and cone algorithms |
| BV §4.7 | Vector optimisation | pareto-tradeoffs |
| BV §§5.1–5.5 | Dual function and problem, geometric and saddle viewpoints, optimality | duality, lagrange-kkt. Deferred saddle theory |
| BV §§5.6–5.7 | Perturbation and examples | sensitivity, lagrange-kkt |
| BV §§5.8–5.9 | Alternatives and generalised inequality duality | Deferred formal infeasibility certificates and cone duality |
| BV §§6.1–6.3, 6.5 | Norm and least-norm models, regularisation, fitting and interpolation | convexity for a quadratic form and lagrange-kkt for minimum effort. Detailed fitting belongs to Statistics and Numerical Methods |
| BV §6.4 | Robust approximation | stochastic-robust for shared set-based reasoning |
| BV §§7.1–7.5 | Parametric/nonparametric estimation, detection, tail bounds and experiment design | Deferred to Statistics, AI & ML and Radar for their respective applications |
| BV §§8.1–8.3 | Projection and distance/angle problems | lagrange-kkt for projection onto a half-space. Deferred general distance and angles |
| BV §§8.4–8.6 | Ellipsoids, centring, classification | Deferred to conic methods and AI & ML |
| BV §§8.7–8.8 | Placement, location, floor planning | integer-models for fixed-charge siting. Deferred continuous siting and geometric floor planning |
| BV §§9.1–9.5, 9.7 | Descent, gradient, steepest descent, Newton and implementation | gradient-search and solver-selection. Numerical Methods supplies algorithm mechanics |
| BV §9.6 | Self-concordance | Deferred convergence theory |
| BV §§10.1–10.4 | Equality-constrained Newton, feasible and infeasible starts and implementation | lagrange-kkt for equalities. Deferred Newton system implementation |
| BV §§11.1–11.4 | Inequalities, barriers, central path and phase I | linear-solvers |
| BV §§11.5–11.8 | Complexity, cones, primal-dual methods and implementation | linear-solvers and solver-selection for family and trade-offs. Deferred theory and implementation |
| BV app. A.1–A.5 | Norms, analysis, functions, derivatives and linear algebra | Preparation from Applied Engineering Mathematics |
| BV app. B.1–B.4 | Quadratic subproblem, S-procedure, matrix value field, duality proofs | Deferred specialist methods |
| BV app. C.1–C.5 | Structure, factored solves, LU/Cholesky/LDL, Schur complements and underdetermined systems | Numerical Methods preparation. Deferred solver internals |
| Supplements | Dynamic programming, CP, scheduling, queues, sampling and metaheuristics | dynamic-programming, constraint-programming, resource-scheduling, tournament-scheduling, queues-monte-carlo, heuristic-search |

### Technical and version register

| Item | Conditions to verify | Reference |
| --- | --- | --- |
| LP / duality | Max with upper constraints and nonnegative variables. Bound from a nonnegative resource-price vector. Finite primal-dual match, tightness, finite-difference breakpoints. Finite precision and scaling described separately. | MIT L3–6, BV §§4.3, 5.2, 5.6 |
| NL | Convex local implies global. Differentiable convex inequalities plus affine equalities give KKT sufficiency. Necessity needs regularity, e.g. suitable Slater assumptions in a convex problem. | BV §§4.2, 5.5, 9.3, 11.2 |
| Discrete / queues | Unclosed gap and exact toy enumeration. One stationary exponential server with Poisson arrivals and adequate warm-up for comparisons. | MIT L12, OR-Tools CP-SAT and MIT 2.854 |
| SciPy 1.15.3, Python 3.12 | `linprog` minimises, `highs-ds` and `highs-ipm` are distinct methods, RHS marginals follow the minimisation sign. `milp` documents integrality, status, dual bound and MIP gap. | Inspected [linprog](https://docs.scipy.org/doc/scipy-1.15.3/reference/generated/scipy.optimize.linprog.html) and [milp](https://docs.scipy.org/doc/scipy-1.15.3/reference/generated/scipy.optimize.milp.html) |
| OR-Tools 9.12.4544 | Integer CP-SAT capacity and time units, status before reading solution, best objective bound, explicit time budget. Routing API has separate search and termination semantics. | Inspected [CP-SAT guide](https://developers.google.com/optimization/cp/cp_solver), [Job Shop](https://developers.google.com/optimization/scheduling/job_shop), [Routing Tasks](https://developers.google.com/optimization/routing/routing_tasks) and [release](https://pypi.org/project/ortools/9.12.4544/) |
| Pyomo 6.9.3 and highspy 1.10.0 | Model expressed as named algebraic constraints. APPSI termination and solution loading checked separately. HiGHS scope is sparse LP, MIP and continuous QP, with format and feature support specific to its interface. | Inspected [Pyomo APPSI Highs](https://pyomo.readthedocs.io/en/6.9.3/api/pyomo.contrib.appsi.solvers.highs.Highs.html), [HiGHS project](https://highs.dev/) and [binding release](https://pypi.org/project/highspy/1.10.0/) |

### Preliminary plan reconciliation

The original Batch 7 brief calls for LP through sensitivity, integer and constraint programming, convex and local nonlinear methods, constrained optimality, dynamic programming, networks and logistics, scheduling, trade-offs, stochastic and robust decisions, queues, Monte Carlo, heuristics and solver evidence. The coverage map ties those topics to the published 24-lesson sequence. The preliminary plan proposed 29 lessons, more specialist models and a longer monitoring capstone. The published sequence uses shorter civilian cases and keeps the workshop capstone connected to the scheduling lab. It uses the pinned example versions in the register above.

| Preliminary proposal | Published scope and depth |
| --- | --- |
| Linearisation patterns, knapsack and set cover | Core binary logic, fixed-charge capacity, big-M bounds and relaxation in `integer-models`. Defer product, absolute value, min/max and piecewise formulations and the detailed knapsack and covering families. |
| Reduced costs and allowable ranges | Core dual certificate, row prices and right-hand-side breakpoints in `duality` and `sensitivity`. Defer reduced costs, cost coefficient ranging and general degenerate-basis analysis. |
| Residual graphs and Dijkstra | Core construction and witness checks in `network-flow` and `routing`. Defer algorithm proofs and implementation variants. |
| Dispatch rules, weighted completion and tardiness | Core room and technician capacity, precedence, makespan, blackout and rest in `resource-scheduling` and `tournament-scheduling`. Defer weighted shortest processing time and earliest due date dispatch rules and tardiness objectives. |
| Facility location and inventory | Fixed-charge siting in `integer-models` and a reserve decision under uncertain demand in `stochastic-robust`. Defer economic order quantity (EOQ), newsvendor models and larger supply-chain design. |
| Multi-server queues and loss systems | Core M/M/1 stability, utilisation, mean wait and simulation in `queues-monte-carlo`. Defer birth–death derivations, M/M/c and Erlang B and C formulas. |
| Sample average approximation, chance constraints and value of the stochastic solution | Core finite-scenario recourse, worst-case comparison, perfect-information value and paired simulation. Defer sample average approximation (SAA), chance-constrained models and quantifying the value of the stochastic solution against an expected-input plan. |
| Disciplined convex programming and conic families | Core curvature, a convex quadratic model, multiplier conditions and general solver selection. Defer disciplined convex programming (DCP) rules, deeper quadratic programming (QP), second-order cone programming (SOCP) and semidefinite programming (SDP) formulations, proofs and solver implementation. |
| Multistart | `gradient-search` compares starts and basins in the lab. Defer formal restart policies and comparisons to global methods. |

### Notation

Symbols are scoped to their models. Subscripts distinguish resource rows, jobs, stages and scenarios, as shown below.

| Context | Symbols and units |
| --- | --- |
| Workload mix and LP | `x, y` are batches per shift. In matrix form `x` is the decision vector, `A` is resource use per unit activity, `b` is the resource vector and `c` is objective contribution per unit activity. `b₂` is instrument-hours for the sensitivity example. `pᵢ` is the dual price in objective units per unit of resource and `s` is slack, scaled to be dimensionless inside a logarithm. `τ` is the barrier weight in objective units. |
| Flow | `fᵢⱼ, uᵢⱼ, bᵢ` are arc flow, capacity and signed node supply, all measured in tonnes per hour in the max-flow example. |
| Scheduling | `sᵢ, dᵢ, rᵢ` are start, duration and release in hours. `H` is the deadline, `Cₘₐₓ` is makespan and `m` is the number of rooms. |
| Sequential decisions | `s` is state, `a` is action, `t` is the stage and `Tₜ` is the state transition. `Vₜ` is remaining cost. In the energy example, energy uses kWh and power uses kW. |
| Convexity and constrained optimisation | `H_f` is the Hessian, `v` is a direction, and `λᵢ, νⱼ` multiply inequality and equality residuals in the Lagrangian. Multipliers use objective units per constraint unit. |
| Uncertainty and queueing | In scenarios, `pₛ` is a dimensionless probability and `Qₛ` is optimal recourse cost. For queues, `λ, μ` are arrival and service rates in jobs/hour, `ρ` is dimensionless utilisation, and `W, Wq` are system time and wait before service in hours. |
| Annealing | `T` is temperature and `Δ` is a cost increase, both in objective units, such as km for a distance objective. |

## Future candidates

The preliminary reconciliation lists the specialist models that would extend each unit. A larger Cascade Basin operations capstone could combine scheduling with routing, stock and uncertain reruns. Other candidates include a KKT gradient-normal figure, large-scale decomposition, simulation optimisation, approximate dynamic programming and formal convergence or feasibility certificates. Numerical Methods continues to own algorithm mechanics and numerical stability.

## Excluded topics

Weapon targeting and logistics for harm, adversarial optimisation against third-party systems and models to evade safety controls are outside the course’s civilian decision-support scope.

### Handoff and review record

The author originally proceeded with independent research because Claude’s plan had yet to reach the implementation worktree. The integrated [Claude preliminary plan](batch-07/preliminary/optimization-operations-research-course-plan.md) is now available and reconciled above. The integrated catalog supplies the published prerequisite links. The original author verification and the independent review dispositions below describe distinct passes.

Published registry preparation links.

| Course ID | Lesson IDs | Purpose |
| --- | --- | --- |
| applied-engineering-mathematics | sensitivity-and-optima | Refresh sensitivity and stationary points |
| probability-statistics-data-analysis | variation-and-uncertainty | Review sampling uncertainty |
| numerical-methods | numerical-optimization | Review scaling, step sizes and numerical stopping |
| ai-ml | foundations-sup-opt | Optional connection to optimisation in learning |
| modeling-simulation | sensitivity-and-robustness | Review robustness in simulation experiments |

Author verification by Codex on 2026-12-04 covered curriculum order, worked calculations, all keyed answers, math parsing, model limits and executable examples. The LP model matched the piecewise capacity oracle for all integer slider capacities. The scheduling model matched the resource and precedence proofs across 70 room, release and deadline combinations, with explicit budget cutoffs. The search model matched closed-form descent on the bowl and distinguished a saddle, two wells and an off-window step. The Pareto model recovered the unsupported efficient plan via a cap and returned both tied plans at equal weights.

The four code blocks ran under Python 3.12.15. SciPy returned objective 13.3333333333 and resource prices 1.3333333333 and 0.3333333333 points per hour. CP-SAT returned a 5 h optimum and matching bound. Pyomo with HiGHS returned the binary witness (1, 0) with max score and bound both 4. The paired queue simulation estimated 0.25643 h improvement with estimated standard error 0.00525 h, against the exact 0.25 h.

Seven focused tests passed. Repository Node tests reported 351 passed, three skipped and zero failed. TypeScript and production builds passed. A separate Vite build used the course manifest as its entry and emitted all four lazy labs, both figures through their shared entry, and the Sources entry. This build and the repository build emitted the lucide-react module-level directive warning. The shared catalog and browser checks remain with the integration lead. Human subject-matter approval remains pending.

| Review | Date and scope | Disposition |
| --- | --- | --- |
| Independent technical verification | 2026-12-04. Baseline examples, bounds and 70 workshop model cases. See the [Batch 7 technical record](batch-07/verification.md) and [Batch 7 review summary](batch-07/README.md#technical-review-and-resolutions). | Corrected the battery exercise to compare the stated endpoint policies. Prior executable example evidence is retained above. |
| Independent instructional review, Claude Sonnet 5.5 | 2026-12-04. Full manuscript, plans, assessments, source locators, figures and lab models. | Moved setup to first use, clarified optional Python, taught missing definitions, reconciled scope and sources, and added a rostering and recourse capstone. Worked additions connect dual prices to sensitivity, trace flow and paths, give a binding blackout, compare four-evaluation heuristic runs, and check the queue wait target. KKT now gives a numerical multiplier interpretation, perpendicular gradients in prose and additional practice. A separate KKT figure remains a future candidate. Edited ambiguous scored wording and choice lengths with unchanged keys and objectives. |
| Follow-up implementation checks, Codex | 2026-12-04. Revised content, capstone and references. | A separate enumeration of the new cases confirmed normal makespans of 5 h and 7 h, infeasibility by hour 5 after disruption, and minimum recourse cost of 30 credits by hour 6. It also confirmed the tournament finishes at period 5 with both courts open and period 6 with a period-3 blackout, and the tour trace scores 23, 21 and 19 km against an exact 19 km optimum. All four Python snippets reproduced the baseline results on the documented versions. Eight focused Node tests, seven focused Chromium tests, type checking and the production build passed. |
