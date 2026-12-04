# Optimization & Operations Research course plan

Course ID `optimization-operations-research`, Mathematics discipline, Foundations entry level. Default audience is STEM practitioners and software engineers. Assume algebra, units, matrix products, first derivatives, elementary probability and basic Python. Introduce everything else in sequence. Use international English and explicit units, with hours and kWh where conventional. All case numbers are synthetic and derived in the text. Public sources, ordinary civilian cases and no pre-authoring approval checkpoint are the defaults. Plan for 386 minutes including 24 lessons at 12 minutes, eight 6-minute unit checks and a 50-minute capstone.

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
| | `linear-solvers` | graphical-lp | Explain a simplex pivot, barrier objective and solver status | reading and SciPy |
| | `duality` | graphical-lp | Certify an LP solution by constructing a matching upper bound | reading |
| | `sensitivity` | duality, linear-solvers | Price a small capacity change and identify breakpoints | LP region lab |
| Applied / Discrete decisions | `integer-models` | graphical-lp | Encode fixed-charge capacity and compare the integer optimum to a relaxation | reading |
| | `branch-and-bound` | integer-models, duality | Track branches, incumbent, upper bounds and absolute gap | tree |
| | `constraint-programming` | integer-models, branch-and-bound | Propagate a finite-domain constraint and distinguish FEASIBLE from OPTIMAL | reading |
| Applied / Networks and logistics | `network-flow` | graphical-lp, duality | Verify conservation and certify maximum flow with an equal cut | network |
| | `transport-assignment` | network-flow, integer-models | Formulate a shipment matrix and derive assignment as unit supply and demand | reading |
| | `routing` | transport-assignment | Distinguish a shortest path from a tour or fleet route and catch subtours | reading |
| Applied / Scheduling over time | `resource-scheduling` | constraint-programming | Check precedence, resource capacity and makespan against a lower bound | schedule lab and OR-Tools |
| | `tournament-scheduling` | resource-scheduling | Construct and check a round robin with venue blackout and rest rules | reading |
| | `dynamic-programming` | formulation, resource-scheduling | Solve storage dispatch by backward induction with a sufficient state | reading |
| Advanced / Continuous decisions | `convexity` | feasibility, graphical-lp | Identify a convex formulation and a reason for a global claim | objective surface lab |
| | `gradient-search` | convexity | Compare starting points and step budgets on a nonconvex surface | objective surface lab |
| | `lagrange-kkt` | convexity, duality, gradient-search | Check four KKT conditions and state when they certify a global optimum | reading |
| Advanced / Trade-offs and uncertainty | `pareto-tradeoffs` | formulation, convexity | Check dominance and find an unsupported efficient solution with a cap | Pareto lab |
| | `stochastic-robust` | dynamic-programming, pareto-tradeoffs | Compare expected-cost recourse and worst-case plans with an information boundary | reading |
| | `queues-monte-carlo` | stochastic-robust | Compare a simulation estimate and an analytic M/M/1 baseline within their assumptions | reading |
| Advanced / Optimization practice | `heuristic-search` | routing, gradient-search | Compare local, annealing and genetic search at equal evaluation budgets | reading |
| | `solver-selection` | heuristic-search, lagrange-kkt, branch-and-bound | Select a solver from model structure and report status, bounds and tolerances | reading and Pyomo/HiGHS |
| | `model-verification` | solver-selection, queues-monte-carlo | Verify a witness and calibrate validation evidence to an operational decision | reading |

### Benchmarks, assessment and misconceptions

- The LP lab uses a bounded nonnegative mix with instrument and operator capacities, a minimum total, a limit on repairs and relative value. Enumerate intersections, including degenerate line and point sets. Positive constraints bound the viewport. Check the empty case, a flat optimal edge, ties and capacity breakpoints. Teach unboundedness outside this deliberately bounded family.
- Search lab: exact ellipse contours of a quadratic bowl and sampled cross-sections of a smooth double well with unequal minima. Provide analytic global values and independent hand-checked trajectories. Show finite budgets, wrong basin and unstable steps, with no global claim from a sampled page.
- Scheduling lab: exhaustive single- and two-room workshop instance with a precedence edge, release times and a deadline. Show the best feasible witness for the selected budget and a resource/precedence lower bound. Full enumeration certifies its finite model and a tight bound can certify earlier. Budget exhaustion alone proves neither infeasibility nor optimality.
- Pareto lab: finite candidate list, exact all-pairs dominance and weight/cap selectors. Check endpoint weights, tied scores, no plan under a stringent cap and an unsupported efficient point.
- Every lesson has a worked calculation, revealable practice, and an explained scored question. Each unit has cumulative transfer questions. The capstone supplies a synthetic municipal workshop workload, a base plan and disruption comparison. Submit input/model, witness, lower bound or complete enumeration, objective comparison, status, and an intended-use check. Closed questions check interpretation. The project review checks the artefact.
- Repeated misconceptions to diagnose include treating a feasible witness as a proof, reading an unbounded region as an unbounded objective, pricing an integer decision with an LP derivative, rounding an LP, omitting subtour constraints, perfect foresight in recourse, treating capacity utilisation as service level, and reporting a timed-out run as infeasible.

## Sources

Inspected on 2026-12-04. “Inspected” identifies material read at the stated locator. “Identified” identifies linked material whose full text or implementation was outside the inspection scope.

| ID | Citation and inspected locator | Use |
| --- | --- | --- |
| MIT | James Orlin and Ebrahim Nasrabadi. *Optimization Methods in Management Science*, MIT 15.053, Spring 2013. [Lecture index](https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/pages/lecture-notes/). Index inspected, selected notes inspected at [L6](https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/8fead641e2eee52dc7de15c68a9effab_MIT15_053S13_lec6.pdf), [L12](https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/1f26dafa0483e3283ff5a3774f7fc194_MIT15_053S13_lec12.pdf), [L16](https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/687225c151d8cc8254dcb8b07e5f9ce2_MIT15_053S13_lec16.pdf). Other individual lecture PDFs identified by index. | Formulation, LP, integer decisions, networks, decisions under uncertainty |
| BV | Stephen Boyd and Lieven Vandenberghe. *Convex Optimization*. Cambridge University Press, 2004, corrected seventh printing 2009. [Textbook](https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf). Contents pp. vii–x inspected. Authors' revised [duality](https://web.stanford.edu/class/ee364a/lectures/duality.pdf) and [barrier](https://web.stanford.edu/class/ee364a/lectures/barrier.pdf) teaching slides inspected alongside the indexed passages. Unmapped exercises and deeper proofs identified. | Convex geometry, continuous optimization, duality, Pareto, barriers |
| DP | Dimitri Bertsekas. *Dynamic Programming and Stochastic Control*, MIT 6.231, Fall 2015, [lecture index](https://ocw.mit.edu/courses/6-231-dynamic-programming-and-stochastic-control-fall-2015/pages/lecture-notes/), L1–4 and Russ Tedrake, [*Underactuated Robotics*, ch. 7](https://underactuated-r1.csail.mit.edu/dp.html), finite-horizon update, inspected. | Backward recursion and information state |
| DMD | Robert Freund, Cynthia Rudin and Juan Pablo Vielma. *Data, Models, and Decisions*, MIT 15.060, Fall 2014, [lecture summaries](https://ocw.mit.edu/courses/15-060-data-models-and-decisions-fall-2014/pages/lecture-summaries/), simulation and linear optimization under uncertainty, inspected. | Scenario decision timing and randomised evaluation |
| Queue | MIT 2.854 teaching staff. *Introduction to Manufacturing Systems*, Fall 2016, [M/M/1 Queue](https://ocw.mit.edu/courses/2-854-introduction-to-manufacturing-systems-fall-2016/resources/mit2_854f16_mm1queue/), derivation and assumptions, inspected. | Stability, mean system and queue times |
| Robust | Dimitris Bertsimas and Melvyn Sim. “The Price of Robustness.” *Operations Research* 52(1), 35–53, 2004. [Author copy](https://www.mit.edu/~dbertsim/papers/Robust%20Optimization/The%20price%20of%20Robustness.pdf), opening uncertainty and conservatism discussion, inspected. | Uncertainty sets and scope of feasibility guarantees |
| Anneal | Scott Kirkpatrick, C. Daniel Gelatt Jr. and Mario P. Vecchi. “Optimization by Simulated Annealing.” *Science* 220(4598), 671–680, 1983. [Article](https://cgi.cse.unsw.edu.au/~cs4601/refs/papers/KirkpatrickGelattVecchi83.pdf), method and tour application, inspected. | Uphill acceptance and cooling |
| Genetic | Patrick H. Winston. *Artificial Intelligence*, MIT 6.034, Fall 2010, [L13 Genetic Algorithms](https://ocw.mit.edu/courses/6-034-artificial-intelligence-fall-2010/resources/lecture-13-learning-genetic-algorithms/), lecture resource inspected, video playback identified. | Population, fitness and diversity |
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
| MIT L16 | Flow, assignment | network-flow, transport-assignment |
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

### Handoff and review record

The preliminary research worktree had no published handoff available at preflight. The author independently inspected MIT and Boyd/Vandenberghe and added targeted sources for applied and uncertainty topics. Registry links, catalog inclusion and integrated browser checks belong to the integration lead. Author-side calculations, software executions and independent review status are recorded below after implementation.

Suggested registry preparation links use published lesson IDs.

| Course ID | Lesson IDs | Purpose |
| --- | --- | --- |
| applied-engineering-mathematics | matrix-models, rates-and-derivatives | Refresh matrix notation and derivatives |
| probability-statistics-data-analysis | discrete-models, rates-and-waiting | Read expected scores and waiting-time models |
| numerical-methods | numerical-optimization | Review scaling, step sizes and numerical stopping |
| ai-ml | foundations-sup-opt | Optional connection to optimisation in learning |
| modeling-simulation | replication-and-uncertainty | Compare policies over independent replications |

Author verification by Codex on 2026-12-04 covered curriculum order, worked calculations, all keyed answers, math parsing, model limits and executable examples. The LP model matched the piecewise capacity oracle for all integer slider capacities. The scheduling model matched the resource and precedence proofs across 70 room, release and deadline combinations, with explicit budget cutoffs. The search model matched closed-form descent on the bowl and distinguished a saddle, two wells and an off-window step. The Pareto model recovered the unsupported efficient plan via a cap and returned both tied plans at equal weights.

The four code blocks ran under Python 3.12.15. SciPy returned objective 13.3333333333 and resource prices 1.3333333333 and 0.3333333333 points per hour. CP-SAT returned a 5 h optimum and matching bound. Pyomo with HiGHS returned the binary witness (1, 0) with max score and bound both 4. The paired queue simulation estimated 0.25643 h improvement with estimated standard error 0.00525 h, against the exact 0.25 h.

Seven focused tests passed. Repository Node tests reported 351 passed, three skipped and zero failed. TypeScript and production builds passed. A separate Vite build used the course manifest as its entry and emitted all four lazy labs, both figures through their shared entry, and the Sources entry. This build and the repository build emitted the lucide-react module-level directive warning. The shared catalog and browser checks remain with the integration lead. Independent technical and instructional review and human subject-matter approval are pending.
