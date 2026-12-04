# Optimization & Operations Research course plan

Status: Batch 7 preliminary plan (research and instructional design only). No course files, registry entries or roadmap rows were changed. Prepared 2026-12-04 by an AI research agent (Claude Sonnet 5.5). No Gemini source or handoff was used. Independent AI review and human subject-matter expert (SME) approval are both pending.

## Audience and scope

Course ID `optimization-operations-research` (roadmap row: P3, prerequisites "Linear algebra, calculus, probability", scope "Constrained optimization, integer programming, queues and decisions", dependencies "Math, probability"). Lesson IDs use the `or-` prefix. Discipline key `mathematics`, beside Applied Engineering Mathematics, Probability and Numerical Methods. Difficulty `Applied`, with some `Advanced` lessons in group 3.

**Audience.** Engineers, analysts and software developers who must turn a decision problem into a model, pick a solver, and judge whether the answer can be trusted. The emphasis is on **model and solver decisions**: what the model says, which solver family fits, what the solver output means (status, gap, dual values) and what can go wrong. They can read matrix notation and a derivative, and recall probability distributions. Refreshers are linked to Applied Engineering Mathematics and Probability at first use. Proofs are optional disclosures. The course teaches enough theory to explain solver behaviour, not to build solvers.

**Defaults applied.** Audience and exclusions follow the brief defaults, narrowed by the user's list: linear programming (LP), mixed-integer programming (MIP), constraint programming (CP), convex optimization, KKT (Karush–Kuhn–Tucker) conditions, dynamic programming (DP), graphs, scheduling, logistics, Pareto analysis, stochastic and robust optimization, queues and heuristics. SI units and monetary examples stated in a generic "currency unit". International English. Short code examples use Python with the libraries named in the verification register, shown as illustrations of a modelling workflow and not as a required toolchain. All labs run in Fieldbook. Review checkpoint is `no`. A synthetic **Cascade Basin monitoring operations** scenario threads the course (sampling routes, instrument inventory, technician shifts, data-link capacity). It extends the shared scenario from earlier batches and has no real-world dependency.

### Boundaries with published and planned courses

| Neighbour | Already owns | This course does |
| --- | --- | --- |
| Numerical Methods (`numerical-methods/numerical-optimization`, `/iterative-linear-solvers`, `/direct-linear-solvers`, `/least-squares-approximation`, `/conditioning-and-stability`) | Unconstrained methods, line search, linear algebra solvers, conditioning | Formulation, constrained and discrete problems, duality, solver selection and interpretation. Refers to Numerical Methods for convergence analysis and does not re-derive gradient descent or Newton convergence. |
| Applied Engineering Mathematics (`applied-engineering-mathematics/sensitivity-and-optima`, `/matrix-models`, `/least-squares-fit`) | Calculus of optima, sensitivity, matrices | Constrained optima and Lagrange multipliers, built on its gradient and Hessian ideas. |
| Probability, Statistics & Data Analysis (`probability-statistics-data-analysis/discrete-models`, `/continuous-models`, `/rates-and-waiting`, `/conditional-probability`) | Distributions, Poisson process, waiting times | Uses them for stochastic programming scenarios and queueing models. |
| Guidance, Navigation & Control (`guidance-navigation-control/linear-quadratic-regulation`, `/model-predictive-control`) | Control design | Convex quadratic programs underlie MPC. This course explains the optimization problem MPC solves each step and links to GNC for control meaning. |
| Modeling & Simulation, VV&A | Experimental design, credibility | Model verification, validation and what a "good" solution means for a decision. Simulation optimization is deferred. |
| Software Performance Engineering (this batch: `spe-little-law-operational-laws`, `spe-queueing-utilization-latency-knee`) | Operational laws and queueing intuition for software | This course owns the formal queueing models (birth–death, M/M/c, Erlang B and C) and staffing decisions. SPE uses them as measurement tools. |
| Distributed Systems, Software Architecture | Capacity and delivery trade-offs | Optimization models for resource allocation and scheduling only. |
| Sensor Fusion & State Estimation | Least squares and filtering | Least squares appears as a convex problem. Estimation theory stays there. |
| Engineering Economics, Risk Management & Decision Analysis (backlog) | Discounting, decision trees, risk | Expected-value and decision-theoretic parts overlap. Link, do not duplicate. |
| AI/ML (`ai-ml`) | Training and generalisation | Convex losses and regularisation appear as examples. Training is not taught. |

**Study time (planning basis).** 29 lessons at 40 min average is 1,160 min, 10 unit assessments at 25 min is 250 min, and a capstone of 600 min gives 2,010 min, about 33.5 h. A staged release is possible without ID changes: Release A is groups 1 and 2 (lessons 1–17), Release B adds group 3.

## Sources and provenance

Retrieval date for web sources is **2026-12-04**. Status vocabulary (Inspected, Inspected (partial), Search snippet, Identified, Blocked) is defined in the [Electrical Engineering Fundamentals plan](electrical-engineering-fundamentals-course-plan.md#sources-and-provenance) and used identically here.

| ID | Source and locator | Status | What was read | Supports |
| --- | --- | --- | --- | --- |
| OR-S01 | Stephen Boyd and Lieven Vandenberghe, *Convex Optimization*, Cambridge University Press, 2004 (author-hosted PDF is the seventh printing with corrections, 2009). [Book page](https://web.stanford.edu/~boyd/cvxbook/) and [PDF](https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf) | Inspected | Full contents (chs. 1–11, part titles Theory, Applications, Algorithms) by local text extraction of the PDF front matter | Independent text 1: convex sets and functions, convex problems, duality (ch. 5 incl. §5.5 optimality conditions, §5.6 sensitivity), approximation, estimation, interior-point methods |
| OR-S02 | MIT OpenCourseWare, [15.053 Optimization Methods in Management Science, Spring 2013](https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/) and its syllabus page, Orlin and Nasrabadi | Inspected | Module list (LP 7 lectures, integer programming 5, network flows and heuristics 3, decision trees 2, behavioral economics 2) and calendar | Independent curriculum 1 (management science level). Duality, integer programming, networks, heuristics, decision trees |
| OR-S03 | MIT OpenCourseWare, [6.251J Introduction to Mathematical Programming, Fall 2009](https://ocw.mit.edu/courses/6-251j-introduction-to-mathematical-programming-fall-2009/), Dimitris Bertsimas | Inspected | Syllabus calendar: formulations, geometry, simplex, duality, sensitivity, robust optimization, large-scale, network flows, ellipsoid, interior point, semidefinite, discrete optimization | Independent curriculum 2 (graduate level) |
| OR-S04 | Stanford University, [EE364A Convex Optimization I](https://web.stanford.edu/class/ee364a/) and [lecture page](https://web.stanford.edu/class/ee364a/lectures.html) (pages generated June 2026) | Inspected (partial) | Catalog description ("Optimality conditions, duality theory, theorems of alternative, and applications. Interior-point methods."), grading, prerequisites; lecture titles not listed on the page (links to slides) | Cross-check for convex scope |
| OR-S05 | INFORMS, [Certified Analytics Professional](https://www.certifiedanalytics.org/) and [exam preparation page](https://www.certifiedanalytics.org/preparing-exam) | Inspected | Seven domains: business problem framing; analytics problem framing; data; methodology (approach) selection; model building; deployment; lifecycle management. Blueprint and body-of-knowledge documents not opened. | Professional body of knowledge for the practice lessons (framing, selection, deployment) |
| OR-S06 | SciPy v1.18.0 Manual, [`scipy.optimize.linprog`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.linprog.html) and [`milp`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.milp.html) | Inspected | Methods `highs`, `highs-ds`, `highs-ipm` (HiGHS wrappers); `milp` options (`time_limit`, `node_limit`, `presolve`, `mip_rel_gap`); status codes (0 optimal, 1 limit, 2 infeasible, 3 unbounded, 4 other) | Open solver interface used in examples and status teaching |
| OR-S07 | HiGHS, [highs.dev](https://highs.dev/) and [GitHub releases](https://github.com/ERGO-Code/HiGHS/releases) | Inspected | Latest release observed: v1.16.1 (assets dated 2026-12-02), then v1.16.0 and v1.15.1; homepage says "freely available under the MIT licence"; v1.15.1 notes say the `highspy-extras` component is Apache 2.0 | Solver version and licence for examples |
| OR-S08 | Google OR-Tools: [CP-SAT solver guide](https://developers.google.com/optimization/cp/cp_solver), [Vehicle routing](https://developers.google.com/optimization/routing), [releases](https://github.com/google/or-tools/releases) | Inspected (partial) | CP-SAT variables are integer only; status values OPTIMAL, FEASIBLE, INFEASIBLE, MODEL_INVALID, UNKNOWN; routing page lists TSP, VRP, CVRP, VRPTW. Releases: v9.15 marked Latest (assets dated 2026-01-12), v10.0-rc.1 pre-release requiring C++20 and bundling HiGHS v1.15.1 | CP-SAT and routing lessons |
| OR-S09 | [The MiniZinc Handbook](https://docs.minizinc.dev/en/stable/) | Inspected (partial) | Contents (tutorial, user manual, reference manual); solver-independent modelling | CP modelling language |
| OR-S10 | CVXPY, [home](https://www.cvxpy.org/) (page reads "Welcome to CVXPY 1.9") and [DCP tutorial](https://www.cvxpy.org/tutorial/dcp/index.html) | Inspected | Default solvers Clarabel, OSQP, SCS, HiGHS; DCP composition and problem rules; example of an expression that is not DCP although convex | Convex modelling lesson |
| OR-S11 | [MIPLIB 2017](https://miplib.zib.de/) | Inspected | Sixth edition. Benchmark set of 240 instances. News dated 2026-09-24 | MIP benchmarking context |
| OR-S12 | Aharon Ben-Tal, Laurent El Ghaoui, Arkadi Nemirovski, *Robust Optimization*, Princeton University Press, 2009, ISBN 9780691143682. [Publisher page](https://press.princeton.edu/books/hardcover/9780691143682/robust-optimization) | Inspected (partial) | Publisher description only (uncertain LP, uncertainty sets versus chance constraints, conic problems, dynamic problems). The author PDF returned 404. | Robust optimization lesson. Authors must inspect contents. |
| OR-S13 | Dimitris Bertsimas and John N. Tsitsiklis, *Introduction to Linear Optimization*, Athena Scientific, 1997; Frederick S. Hillier and Gerald J. Lieberman, *Introduction to Operations Research*, McGraw-Hill; Wayne L. Winston, *Operations Research: Applications and Algorithms*; Laurence A. Wolsey, *Integer Programming*, Wiley, 1998; Jorge Nocedal and Stephen Wright, *Numerical Optimization*, Springer; Dimitri P. Bertsekas, *Dynamic Programming and Optimal Control*; Michael L. Pinedo, *Scheduling: Theory, Algorithms, and Systems*, Springer; Paolo Toth and Daniele Vigo, *Vehicle Routing: Problems, Methods, and Applications*, SIAM; Alexander Shapiro, Darinka Dentcheva and Andrzej Ruszczyński, *Lectures on Stochastic Programming*, SIAM, 2009; John R. Birge and François Louveaux, *Introduction to Stochastic Programming*, Springer; Matthias Ehrgott, *Multicriteria Optimization*, Springer; Donald Gross and Carl M. Harris, *Fundamentals of Queueing Theory*; Mor Harchol-Balter, *Performance Modeling and Design of Computer Systems*, Cambridge, 2013; Francesca Rossi, Peter van Beek and Toby Walsh (eds.), *Handbook of Constraint Programming*, Elsevier, 2006; Michel Gendreau and Jean-Yves Potvin (eds.), *Handbook of Metaheuristics*, Springer | Identified / Blocked | Bibliographic records only. The Athena Scientific page failed on a TLS error, the McGraw-Hill page returned navigation only, and the Shapiro PDF redirected to another host that was not followed. | Specialist cross-checks. **Authors must open the relevant chapters before citing.** |

## Coverage map

The core is anchored on MIT 15.053 (OR-S02), MIT 6.251J (OR-S03) and Boyd and Vandenberghe (OR-S01), with INFORMS CAP (OR-S05) shaping the practice lessons and solver documentation (OR-S06 to S11) shaping the examples.

| Topic | Reference | Destination |
| --- | --- | --- |
| Decision models, problem framing, analytics framework | S05 domains; S02 intro; S03 "Formulations" | `or-decision-problems-and-models` |
| LP formulation | S03 formulations; S02 LP modules | `or-linear-programming-formulation` |
| LP geometry and simplex | S03 geometry, simplex; S02 simplex lectures | `or-lp-geometry-simplex` |
| Duality, shadow prices, complementary slackness | S03 duality theory; S01 ch. 5 | `or-duality-shadow-prices` |
| Sensitivity analysis | S03 sensitivity; S02 sensitivity lecture; S01 §5.6 | `or-sensitivity-analysis-reduced-costs` |
| LP solvers: simplex, interior point, presolve | S03 interior point; S06; S01 ch. 11 | `or-lp-solvers-in-practice` |
| Network flows, transportation and assignment | S03 network flows; S02 network flows | `or-network-flows-transportation` |
| Shortest paths and max-flow min-cut | S02 shortest path; S03 network flows | `or-shortest-path-max-flow-min-cut` |
| Integer programming formulations | S02 IP lectures; S03 discrete optimization | `or-integer-formulations-binary-logic` |
| Branch and bound, cuts, gaps | S02 IP lectures; S06 milp options; S11 | `or-branch-bound-cuts-gaps` |
| Tight formulations and linearization | S02, S03 (identified: Wolsey) | `or-tight-formulations-linearization` |
| Constraint programming | S08; S09; S13 (identified: Handbook of CP) | `or-cp-propagation-search`, `or-cp-sat-modeling-patterns` |
| Convex sets and functions, DCP | S01 chs. 2–4; S10 | `or-convex-sets-functions-dcp` |
| Lagrangian, KKT conditions, optimality | S01 §5.1–5.5 | `or-kkt-lagrange-conditions` |
| QP, SOCP, semidefinite programs, interior-point intuition | S01 chs. 4, 11; S03 semidefinite | `or-convex-programs-qp-socp-sdp` |
| Nonconvex and local versus global | S01 ch. 1 (nonlinear optimization), ch. 9; numerical methods | `or-nonconvex-local-global` |
| Dynamic programming | S02 (decision trees); S13 (identified: Bertsekas) | `or-dynamic-programming` |
| TSP, vehicle routing | S02 TSP; S08 routing | `or-graph-routing-tsp-vrp` |
| Scheduling | S13 (identified: Pinedo); S08 | `or-scheduling-models` |
| Inventory, facility location, network design | S02; S13 (identified: Hillier–Lieberman, Winston) | `or-logistics-inventory-network-design` |
| Pareto, multi-objective, goal programming | S01 §4.7 vector optimization; S13 (identified: Ehrgott) | `or-multi-objective-pareto` |
| Stochastic programming and recourse | S02 decision trees; S04 supplementary lecture titles ("Stochastic programming", "Chance constrained optimization"); S13 (identified: Shapiro et al., Birge–Louveaux) | `or-stochastic-programming-recourse` |
| Robust optimization | S03 robust optimization lecture; S12 | `or-robust-optimization` |
| Queueing models and staffing | S13 (identified: Gross–Harris, Harchol-Balter); SPE links | `or-queueing-birth-death-mm1`, `or-multi-server-erlang-staffing` |
| Heuristics and metaheuristics | S02 heuristics lectures; S13 (identified: Gendreau–Potvin) | `or-heuristics-metaheuristics` |
| Model and solver selection | S05 "methodology selection"; S06–S10 | `or-model-solver-selection` |
| Validation, deployment, lifecycle | S05 deployment and lifecycle domains | `or-validation-deployment-solver-ops` |
| Decision trees and value of information | S02 decision trees | deferred to Risk Management & Decision Analysis (backlog), referenced from `or-stochastic-programming-recourse` |
| Game theory and behavioral economics | S02 game theory and behavioral lectures | deferred as a separate topic |
| Ellipsoid method and large-scale decomposition | S03 | deferred as specialist theory |
| Semidefinite and conic programming in depth | S01, S03 | introduced in `or-convex-programs-qp-socp-sdp`, depth deferred |
| Simulation optimization and reinforcement learning | not core | deferred |
| Optimization used for weapons targeting or to evade safety controls | n/a | excluded |

## Outline

Prerequisites point only backward. "Visual" names a static figure (F), a lab (L, see Labs) or none.

### Group 1. Modelling decisions and linear programs (Foundations)

Turn a decision into variables, an objective and constraints, solve linear models, and interpret dual information.

**Unit 1. Decision models**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `or-decision-problems-and-models` | From decision to model. Identify variables, objective, constraints and parameters and state the model-to-decision loop. | none | Decision variables; objective; constraints; feasible set and optimum; model classes (LP, MIP, CP, convex, nonlinear); problem framing before modelling (INFORMS framework) | F: model-to-decision loop |
| `or-linear-programming-formulation` | Formulating a linear program. Write blending, production and transport models in standard form. | `or-decision-problems-and-models` | Linearity (proportionality, additivity); units and scaling; standard and canonical forms; slack and surplus | L-01 |
| `or-lp-geometry-simplex` | LP geometry and simplex. Explain why an optimum sits at a vertex and what simplex does. | `or-linear-programming-formulation` | Feasible polyhedron; vertices and basic solutions; pivoting idea; degeneracy; infeasible and unbounded outcomes | L-01 |

**Unit 2. Duality and solver practice**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `or-duality-shadow-prices` | Duality and shadow prices. Form a dual and interpret its variables. | `or-lp-geometry-simplex` | Dual construction; weak and strong duality; complementary slackness; shadow price as marginal value of a resource | L-01 |
| `or-sensitivity-analysis-reduced-costs` | Sensitivity analysis. Read ranges, reduced costs and the limits of dual values. | `or-duality-shadow-prices` | Right-hand-side ranging; cost ranging; reduced cost; one-sided derivatives at degenerate vertices; non-unique duals | L-01 |
| `or-lp-solvers-in-practice` | LP solvers in practice. Choose simplex or interior point and read statuses and logs. | `or-sensitivity-analysis-reduced-costs` | Simplex versus interior point; presolve and scaling; numerical tolerances; status meanings; diagnosing infeasibility | F: solver workflow |

**Unit 3. Network models**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `or-network-flows-transportation` | Network flows, transportation and assignment. Model flow problems and explain why LP solutions come out integral. | `or-lp-solvers-in-practice` | Min-cost flow; transportation; assignment; total unimodularity (statement, with conditions); balanced versus unbalanced supply | L-02 |
| `or-shortest-path-max-flow-min-cut` | Shortest paths and max flow. Apply Dijkstra's algorithm and the max-flow min-cut theorem. | `or-network-flows-transportation` | Shortest-path labels; negative edges caution; residual graph; cut capacity; edge cases (ties, disconnected nodes) | F: residual graph |

### Group 2. Integer, constraint and convex optimization (Applied)

Handle yes/no decisions, combinatorial constraints, curved objectives and optimality conditions.

**Unit 4. Integer programming**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `or-integer-formulations-binary-logic` | Integer formulations. Model knapsack, fixed-charge, set cover and logical conditions. | `or-lp-solvers-in-practice` | Binary and integer variables; logical constraints; fixed charge with big-M; indicator constraints; feasibility versus optimality | L-03 |
| `or-branch-bound-cuts-gaps` | Branch and bound. Explain bounding, cuts and reading a MIP log. | `or-integer-formulations-binary-logic` | LP relaxation bound; branching and pruning; cutting planes; incumbent, bound and gap; alternate optima; limits and tolerances | L-03 |
| `or-tight-formulations-linearization` | Tight formulations and linearization. Choose big-M values and linearize products and absolute values. | `or-branch-bound-cuts-gaps` | Big-M tightness; formulation strength; linearising products of binaries, absolute value, min and max; piecewise-linear costs | L-04 |

**Unit 5. Constraint programming**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `or-cp-propagation-search` | Constraint programming basics. Explain propagation and search and when CP beats MIP. | `or-branch-bound-cuts-gaps` | Domains; propagation; search; global constraints such as all-different; CP versus MIP strengths | F: propagation on a small puzzle |
| `or-cp-sat-modeling-patterns` | CP-SAT modelling. Model assignment and scheduling with intervals and read solver statuses. | `or-cp-propagation-search`, `or-tight-formulations-linearization` | Integer-only variables and scaling; interval and cumulative constraints; optional intervals; statuses (optimal, feasible, infeasible, unknown); time limits | L-08 |

**Unit 6. Convex and nonlinear optimization**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `or-convex-sets-functions-dcp` | Convexity. Recognise convex problems and apply disciplined convex programming rules. | `or-lp-solvers-in-practice` | Convex sets and functions; local equals global; DCP composition and sign rules; why a convex expression can fail DCP | F: convex versus nonconvex |
| `or-kkt-lagrange-conditions` | Lagrange multipliers and KKT conditions. Check KKT conditions and interpret multipliers. | `or-convex-sets-functions-dcp`, `or-duality-shadow-prices` | Lagrangian; stationarity, primal and dual feasibility, complementary slackness; constraint qualification and Slater's condition; sufficiency for convex problems | L-05 |
| `or-convex-programs-qp-socp-sdp` | Quadratic and conic programs. Recognise QP, SOCP and SDP problems and map real tasks to them. | `or-kkt-lagrange-conditions` | Least squares, portfolio and regularised fits as QP; second-order cone for norms; interior-point intuition (central path); MPC step as a QP (link GNC) | F: problem hierarchy |
| `or-nonconvex-local-global` | Nonconvex problems. Explain local minima and use multistart and bounds. | `or-kkt-lagrange-conditions` | Local versus global optima; multistart; relaxations; gradient-based nonlinear solvers and their guarantees (link `numerical-methods/numerical-optimization`) | L-06 |

### Group 3. Structure, uncertainty and practice (Advanced)

Exploit problem structure, handle multiple goals and uncertainty, model queues, and deploy solutions responsibly.

**Unit 7. Dynamic and combinatorial problems**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `or-dynamic-programming` | Dynamic programming. Write a Bellman recursion and know when greedy fails. | `or-shortest-path-max-flow-min-cut` | Optimal substructure; Bellman equation; knapsack and coin examples; state-space growth; link to shortest paths | L-07 |
| `or-graph-routing-tsp-vrp` | Routing. Model TSP and vehicle routing and choose exact or heuristic methods. | `or-dynamic-programming`, `or-integer-formulations-binary-logic` | TSP formulations; subtour elimination; capacity and time windows; construction and improvement heuristics; solver-based routing | L-09 |
| `or-scheduling-models` | Scheduling. Classify a scheduling problem and apply dispatch rules and CP or MIP models. | `or-cp-sat-modeling-patterns`, `or-dynamic-programming` | Machine, job and objective notation; WSPT and earliest-due-date rules; makespan and tardiness; precedence and resources | L-08 |
| `or-logistics-inventory-network-design` | Inventory and network design. Compute EOQ and newsvendor decisions and model facility location. | `or-network-flows-transportation`, `or-integer-formulations-binary-logic` | EOQ; newsvendor critical ratio; location–allocation; network design trade-offs | L-10 |

**Unit 8. Multiple objectives and uncertainty**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `or-multi-objective-pareto` | Pareto analysis. Identify nondominated solutions and choose a scalarisation. | `or-lp-solvers-in-practice`, `or-convex-sets-functions-dcp` | Dominance; Pareto frontier; weighted sum and its limit on nonconvex frontiers; epsilon-constraint; goal programming; communicating trade-offs | L-11 |
| `or-stochastic-programming-recourse` | Stochastic programming. Build a two-stage recourse model and quantify the value of stochastic modelling. | `or-logistics-inventory-network-design`, `or-integer-formulations-binary-logic` | Scenarios and probabilities; first-stage versus recourse decisions; sample average approximation; chance constraints; expected value of perfect information and value of the stochastic solution | L-10 |
| `or-robust-optimization` | Robust optimization. Define an uncertainty set and compare robust and stochastic decisions. | `or-stochastic-programming-recourse` | Box, ellipsoidal and budgeted uncertainty; worst-case reformulation; price of robustness; conservatism versus risk | F: uncertainty sets |

**Unit 9. Service systems and queues**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `or-queueing-birth-death-mm1` | Queueing basics. Analyse M/M/1 and use Little's law. | `or-decision-problems-and-models`, `probability-statistics-data-analysis/rates-and-waiting` | Arrival and service processes; birth–death balance; utilization ρ; L, Lq, W, Wq; stability condition ρ < 1 | L-12 |
| `or-multi-server-erlang-staffing` | Multi-server queues and staffing. Compute Erlang C and Erlang B and choose staffing levels. | `or-queueing-birth-death-mm1` | M/M/c; probability of waiting; Erlang loss model; service-level targets; pooling benefit; limits of Poisson and exponential assumptions | L-12 |

**Unit 10. Heuristics and practice**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `or-heuristics-metaheuristics` | Heuristics and metaheuristics. Choose and evaluate local search, simulated annealing and genetic methods. | `or-graph-routing-tsp-vrp`, `or-scheduling-models` | Greedy and local search; simulated annealing; tabu and genetic ideas; no guarantee; gap against bounds; no free lunch | L-09 |
| `or-model-solver-selection` | Choosing a model and solver. Match problem structure to a solver family and justify the choice. | `or-heuristics-metaheuristics`, `or-nonconvex-local-global`, `or-cp-sat-modeling-patterns`, `or-robust-optimization` | Decision guide across LP, QP, conic, MIP, CP, nonlinear, DP and heuristics; model size and data quality; open and commercial solver options; reformulation before switching solvers | F: solver selection map |
| `or-validation-deployment-solver-ops` | Validation and deployment. Verify a model, validate its decisions and run it reliably. | `or-model-solver-selection` | Verification versus validation (link M&S and VV&A); infeasibility diagnosis; time limits, warm starts and reproducibility; version pinning; monitoring; fairness and explainability of decisions | F: lifecycle |

Course `capstone`, id `or-monitoring-operations-capstone`: formulate, solve, interpret and defend an operations plan for Cascade Basin. Task and criteria are in Assessment.

Lesson count: 29. Groups: 3. Units: 10. Unit assessments: 10. Capstone: 1.

### Notation

Decision variables `x`; cost vector `c`; constraint matrix `A` and right-hand side `b` (`Ax ≤ b`, `x ≥ 0` for standard inequality form). Dual variables `y`; Lagrange multipliers `λ` (inequalities, nonnegative) and `ν` (equalities). Objective value `z`. Convex function `f`, constraint functions `gᵢ(x) ≤ 0` and `hⱼ(x) = 0`. Gap `(bound − incumbent) / |incumbent|`. Scenario probabilities `pₛ`. Queues: arrival rate `λ_a`, service rate `μ`, servers `c`, utilization `ρ`, offered load `a = λ_a/μ`. The queueing arrival rate carries the subscript `a` to avoid a clash with Lagrange multipliers. Units in every example (hours, units, currency).

## Labs

All labs are deterministic pure JavaScript models. Randomised labs use a visible seed.

| ID | Title | Relationship shown | Controls | Used by | Assumptions and limits |
| --- | --- | --- | --- | --- | --- |
| L-01 | Two-variable LP | Feasible region, objective contours, optimum vertex, shadow prices, ranging, degeneracy | Constraint coefficients and limits, objective weights | `or-linear-programming-formulation`, `or-lp-geometry-simplex`, `or-duality-shadow-prices`, `or-sensitivity-analysis-reduced-costs` | Two variables only (vertex enumeration). Real LPs have many more. |
| L-02 | Transportation and assignment | Optimal flows and cost; supply and demand changes | Costs, supplies, demands | `or-network-flows-transportation` | Small dense instance, balanced or padded. |
| L-03 | Branch-and-bound tree | LP bounds, branching, pruning, incumbent and gap on a small knapsack | Item values and weights, capacity, branching rule | `or-integer-formulations-binary-logic`, `or-branch-bound-cuts-gaps` | Depth-first or best-bound on at most about eight items. No cuts unless toggled. |
| L-04 | Big-M tightness | Relaxation bound versus M for a fixed-charge problem | M, fixed cost, variable cost, demand | `or-tight-formulations-linearization` | Single facility illustration. |
| L-05 | Lagrange and KKT | Constrained minimum, multiplier and KKT check for a projection problem | Target point, constraint line, active set | `or-kkt-lagrange-conditions` | Two variables, one linear constraint. |
| L-06 | Convex and nonconvex landscapes | Local versus global minima, multistart outcomes | Function choice, starting points | `or-nonconvex-local-global` | One-dimensional or two-dimensional test functions. Fixed step gradient method. |
| L-07 | DP table | Table fill for coin change and knapsack; greedy versus optimal | Coin set, target, capacity | `or-dynamic-programming` | Small integer instances. |
| L-08 | Schedule Gantt | Dispatch-rule schedules, weighted completion, makespan | Jobs (time, weight, due date), rule, machines | `or-cp-sat-modeling-patterns`, `or-scheduling-models` | Deterministic, no preemption. Optimal comparison by enumeration for at most eight jobs. |
| L-09 | TSP local search | Nearest neighbour, 2-opt and annealing on a small map; gap to enumeration | Cities, method, temperature, seed | `or-graph-routing-tsp-vrp`, `or-heuristics-metaheuristics` | Euclidean or matrix distances, at most twelve cities. |
| L-10 | Newsvendor and two-stage scenarios | Order quantity versus critical ratio and scenario outcomes | Price, cost, salvage, demand distribution or scenarios | `or-logistics-inventory-network-design`, `or-stochastic-programming-recourse` | Normal demand or a small scenario set. |
| L-11 | Pareto frontier | Nondominated set, weighted-sum choices, epsilon-constraint | Points or objective weights, epsilon | `or-multi-objective-pareto` | Finite point set or two-objective LP. |
| L-12 | Queue and staffing | M/M/1 and M/M/c measures, Erlang C and B | Arrival rate, service rate, servers, target | `or-queueing-birth-death-mm1`, `or-multi-server-erlang-staffing` | Poisson arrivals, exponential service, infinite queue unless blocking selected. |

## Independently solvable cases and edge checks

All numbers were recomputed by the research agent with SciPy's HiGHS interface and short scripts on 2026-12-04. Independent reviewers should repeat them without the scripts.

| Case | Setup | Result | Edge exercised |
| --- | --- | --- | --- |
| Degenerate LP | Maximise 3x + 2y with x + y ≤ 4, x + 3y ≤ 6, x ≤ 3, x, y ≥ 0 | Optimum (3, 1), objective 11. All three constraints are active at that vertex. | Dual vectors are not unique: (0, 2/3, 7/3), (1, 1/3, 5/3) and (2, 0, 1) are all dual-feasible with objective 11. Raising the first limit from 4 to 5 leaves the optimum at 11 (right-hand shadow price 0). Lowering it gives 2 per unit (left-hand shadow price 2). The reported shadow price depends on which dual solution the solver returns. |
| Unbounded and infeasible | Maximise x + y with x − y ≤ 1; and minimise x with x ≤ 1 and x ≥ 2 | Solver status 3 (unbounded) and status 2 (infeasible) | Reading a status before reading a solution. |
| Knapsack | Values 10, 13, 18, 31, 7, 15; weights 11, 15, 20, 35, 10, 33; capacity 47 | LP relaxation 42.17 (items 1 and 3 whole, 45.7% of item 4). Integer optimum 41, with gap 2.8% | Two different optimal selections: items {1, 2, 3} and items {1, 4}, both weight 46 and value 41. A solver may return either. |
| Big-M | Fixed cost 50, variable cost 2 per unit, demand 4, x ≤ M·y | LP-relaxation bound 8.2 for M = 1000, 28 for M = 10, 58 for M = 4. True optimum 58 | A tighter M gives a stronger bound. |
| KKT | Minimise (x − 3)² + (y − 2)² with x + y ≤ 4 | (2.5, 1.5), multiplier 1, objective 0.5 | The unconstrained minimum (3, 2) violates the constraint. The multiplier is nonnegative and the constraint is active. |
| Transportation | Plants with supply 40 and 50; customers with demand 20, 30, 40; unit costs [[4, 6, 9], [5, 3, 7]] | Minimum cost 490. One optimal plan: plant 1 ships 20 to customer 1 and 20 to customer 3, plant 2 ships 30 to customer 2 and 20 to customer 3 (80 + 180 + 90 + 140) | Balanced problem. Alternate optimal plans may exist. |
| Assignment | Cost matrix [[9, 2, 7], [6, 4, 3], [5, 8, 1]] | Minimum 9, assignment (1→2, 2→1, 3→3) | Unique permutation among six. |
| Shortest path | Directed edges A→B 4, A→C 2, B→D 5, C→B 1, C→D 8, C→E 10, D→F 2, E→F 3 | A to F is 10 via A, C, B, D, F. Label of B is 3. | The direct first edge A→B is not on the optimal path. |
| Coin change | Coins 1, 5, 10, 21, 25; target 63 | Dynamic programming 3 coins (21 × 3). Greedy 6 coins (25, 25, 10, 1, 1, 1) | Greedy fails when the coin system is not canonical. |
| Scheduling | Single machine, jobs (processing time, weight): (3, 2), (1, 1), (4, 3), (2, 1) | Weighted shortest processing time order gives total weighted completion 42 (order (1,1), (4,3), (3,2), (2,1)) | Sort by time divided by weight, not by time alone. |
| M/M/1 | Arrivals 4 per hour, service 5 per hour | ρ = 0.8, L = 4, W = 1 h, Wq = 0.8 h | Stability needs ρ < 1. |
| M/M/2 | Arrivals 4 per hour, service 3 per hour per server | Probability of waiting 0.533, Wq = 0.267 h (16 min) | Pooling compared with two separate queues. |
| Erlang B | 5 servers, offered load 3 Erlang | Blocking probability 0.110 | Loss system without a queue. |
| Newsvendor | Price 10, cost 4, salvage 1, demand normal with mean 100 and standard deviation 20 | Critical ratio 2/3, order 108.6 | Underage cost 6 and overage cost 3. |
| EOQ | Demand 12,000 per year, order cost 50, holding cost 2 per unit-year | Q* = 774.6 units, annual order plus holding cost 1,549.2 | Cost is flat near the optimum. |
| Pareto | Points (cost, time): (10, 9), (12, 6), (14, 7), (16, 3), (20, 4), (25, 2); minimise both | Nondominated: (10, 9), (12, 6), (16, 3), (25, 2) | (14, 7) and (20, 4) are dominated. |
| Weighted-sum limit | Points (1, 9), (5, 6), (9, 1); minimise both | (5, 6) is nondominated, yet no weight selects it (with weight w on the first objective, the weighted sum picks (9, 1) for w below 0.5 and (1, 9) for w above 0.5, and ties at 0.5) | Unsupported Pareto points on a nonconvex frontier. |
| Nonconvex | f(x) = x⁴ − 3x² + x | Local minima near x = −1.30 (f ≈ −3.51) and x = 1.13 (f ≈ −1.07) | Start point decides the answer. |
| TSP | Five cities, distances 0–1: 3, 0–2: 4, 0–3: 2, 0–4: 7, 1–2: 4, 1–3: 6, 1–4: 3, 2–3: 5, 2–4: 8, 3–4: 6 | Optimal tour length 19 (0, 2, 1, 4, 3, 0). Nearest neighbour from city 0 gives 21 (10.5% worse) | Heuristic gap against the exact answer. |
| Robust margin | Constraint a·x ≥ 10 with a in [1.8, 2.2] | Nominal x = 5. Robust (worst case a = 1.8) x = 5.56, 11.1% larger | The price of robustness. |
| Chance constraint | 95% one-sided normal | z = 1.645 | One-sided versus two-sided. |

Further edge checks: a MIP that stops at the default relative gap and is called "optimal"; a model that is infeasible because of units (hours versus minutes); a solver time-limit status of "feasible" mistaken for optimal; equality constraints that make a QP non-DCP; an LP solved with a badly scaled coefficient range; a big-M that is smaller than a feasible value and silently cuts it off; a queue with ρ ≥ 1 where steady-state formulas do not apply.

## Assessment and capstone strategy

- **Lesson checks.** Two scored items per lesson (about 58). Each assesses one skill: formulate, interpret solver output, check KKT, choose a solver, recognise convexity or avoid a stated pitfall.
- **Unit assessments.** Ten cumulative assessments mixing a short modelling task with scored items on fresh numbers.
- **Capstone.** *Cascade Basin monitoring operations.* The learner receives a synthetic specification: a set of sampling stations, travel times, two technician shifts, instrument stocks and uncertain demand for reruns. Required evidence: (1) a written model with variables, objective, constraints, units and assumptions; (2) a solved baseline with a solver status and gap; (3) shadow price or sensitivity interpretation with its limits; (4) a routing or scheduling variant solved or heuristically improved, with a comparison against a bound; (5) an uncertainty treatment (scenarios or an uncertainty set) with the value of that treatment; (6) a Pareto comparison of two objectives; (7) a validation plan listing what would show the model is wrong and a deployment note on versions and time limits. Criteria: a reproducible dataset and seed, correct units, explicit assumptions, independently recomputed key numbers, honest reporting of gap and solver status, and a recommendation stated with its limits.
- **Honesty about scoring.** Scored items measure closed-question performance on supplied models. They do not show the learner can formulate a real operational problem.

## Misconceptions register

- The optimal solution of a model is the best real-world decision (the model abstracts; validity matters).
- "Optimal" from a solver always means a proven global optimum (gaps, time limits and tolerances apply).
- Rounding an LP solution gives the integer optimum (it may be infeasible or poor).
- Dual values are prices that hold for any change (they hold within a range and may differ across solutions at degenerate vertices).
- Simplex is slower than interior point in every case (it depends on structure and size).
- Larger big-M is safer (it weakens the relaxation).
- Convexity can be judged by looking at a plot (use rules and conditions).
- A zero gradient means a minimum (it may be a maximum or saddle).
- KKT conditions are necessary for every problem (they need a constraint qualification) and sufficient only for convex problems.
- Greedy always works (see the coin example).
- The weighted-sum method finds every Pareto point (it misses unsupported ones).
- A stochastic model with expected values equals the expected-value model (the recourse can change decisions).
- Robust optimization is just worst-case thinking with no cost (it can be conservative).
- Faster arrival or faster service by the same factor leaves waiting unchanged (waiting depends on utilization and variability).
- Doubling servers halves waiting (the relationship is nonlinear and pooling matters).
- Metaheuristics find optima (they find good solutions with no guarantee).

## Technical and version verification register

| ID | Claim or number to verify | Status | Evidence so far | Action before authoring |
| --- | --- | --- | --- | --- |
| VER-B7-OR-01 | Convex Optimization contents and chapter structure | Confirmed | OR-S01 front matter read | Open §5.2 (Slater's condition) and §5.5 (KKT) to cite exact statements and section numbers. |
| VER-B7-OR-02 | SciPy `linprog` methods and `milp` HiGHS wrapper (SciPy v1.18.0); `milp` status codes 0–4 | Confirmed | OR-S06 | The `linprog` page still says legacy methods "will be removed in SciPy 1.11.0", which is stale text on a v1.18.0 page. Do not teach the legacy methods. |
| VER-B7-OR-03 | `milp` default `mip_rel_gap` | Unverified | A summary stated 0.0001 | Read the option description. The value matters for the "optimal with a gap" lesson. |
| VER-B7-OR-04 | HiGHS latest release v1.16.1 (2026-12-02), licence MIT with an Apache-licensed extras package | Confirmed (observed) | OR-S07 | Pin a version in examples. Re-check the licence statement and the HiPO component notes. |
| VER-B7-OR-05 | OR-Tools latest stable v9.15 (assets dated 2026-01-12); v10.0-rc.1 pre-release requires C++20 and bundles HiGHS v1.15.1 | Confirmed (observed) | OR-S08. The release-page text was partly summarised. | Pin v9.15 for examples. Note that v10 is a release candidate at the planning date. |
| VER-B7-OR-06 | CVXPY 1.9: default solvers Clarabel, OSQP, SCS, HiGHS; DCP rules | Confirmed (observed) | OR-S10 | Pin the version. Teach DCP from the rules page, not from a solver list. |
| VER-B7-OR-07 | MiniZinc handbook version | Unverified | No version on the page | Record the version from the release notes. |
| VER-B7-OR-08 | CP-SAT integer-only variables and status names | Confirmed | OR-S08 | Check objective and time-limit parameter names on the current page. They were not visible. |
| VER-B7-OR-09 | MIPLIB 2017 is the current edition; benchmark set has 240 instances | Confirmed (observed) | OR-S11 | Re-check before quoting. |
| VER-B7-OR-10 | KKT, Slater and total-unimodularity statements | Author knowledge | Arithmetic cases verified. Statements not read in a source. | Cite Boyd §5.2 and §5.5 and a network-flow text for total unimodularity. |
| VER-B7-OR-11 | Erlang B and C, EOQ, newsvendor and Pollaczek–Khinchine formulas | Author knowledge | Arithmetic cases verified | Cite Gross–Harris or Harchol-Balter and Hillier–Lieberman. Verify conditions. |
| VER-B7-OR-12 | INFORMS CAP domain list; exam question count is inconsistent on the page (100 versus 105–120) | Confirmed (domains), conflicting (counts) | OR-S05 | Quote the domains only. Do not state exam counts. |
| VER-B7-OR-13 | Robust optimization uncertainty-set results (budgeted uncertainty, tractable reformulations) | Identified | Publisher description only | Read the Ben-Tal et al. chapters or Bertsimas and Sim before authoring. |

## Future candidates

Simulation optimization and metamodels; reinforcement learning and approximate dynamic programming; large-scale decomposition (Benders, column generation); semidefinite relaxations and conic programming in depth; stochastic dynamic programming and Markov decision processes; game theory and mechanism design; derivative-free and Bayesian optimization; optimization under fairness constraints; software tooling courses for specific solvers.

## Excluded topics

Optimization of weapons targeting, deployment or logistics for harm; models intended to evade safety, legal or regulatory controls; adversarial optimization against third-party systems. The course is civilian and decision-support oriented.

## Review record

| Review | Reviewer | Date | Scope | Disposition |
| --- | --- | --- | --- | --- |
| Research and plan authoring | AI research agent (Claude Sonnet 5.5) | 2026-12-04 | Source inspection, coverage map, outline, labs, case recomputation | Complete. Findings recorded in the verification register. |
| Technical review | Pending, author-independent | n/a | Whole plan | Pending |
| Instructional review | Pending, author-independent | n/a | Whole plan | Pending |
| Human SME approval | Pending | n/a | Whole course | Pending |
