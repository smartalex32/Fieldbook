import { convexBook, cpSat, decisionModels, orLecture, scipyLP, scipyMIP } from './sources.js';

const math = String.raw;
const pyomo = {
  label: 'Pyomo 6.9.3 · APPSI HiGHS interface and solution loading',
  url: 'https://pyomo.readthedocs.io/en/6.9.3/api/pyomo.contrib.appsi.solvers.highs.Highs.html',
};

export const optimizationPractice = [
  {
    id: 'heuristic-search',
    title: 'Compare heuristics under a fixed search budget',
    summary: 'Evaluate local improvement, simulated annealing and genetic search with the same feasibility checks.',
    outcome: 'Design a fair comparison of three heuristic methods without overstating their guarantees.',
    prerequisites: ['routing', 'gradient-search'],
    concepts: [
      { title: 'Choose a neighbourhood that respects the model', text: 'A constructive heuristic builds a feasible candidate, for example by inserting the nearest permitted delivery stop. Local search can reverse a segment of a symmetric tour and keep every stop, but a reversal can break precedence or time windows. Define a repair or rejection rule and re-evaluate the real objective. A local optimum is relative to the moves allowed by the neighbourhood.' },
      { title: 'Simulated annealing can accept a worse move', text: math`For minimisation, a proposed move of cost increase $\Delta>0$ is accepted with probability $e^{-\Delta/T}$ at temperature $T>0$ in objective units. Lower cost is accepted in the basic rule. A cooling schedule gradually lowers $T$, making large uphill moves less likely. Record the best feasible solution seen separately from the current state. A finite run using a practical cooling schedule supplies no general global guarantee.` },
      { title: 'Genetic search changes a population', text: 'Use a population of candidate encodings, select parents using a fitness score, recombine parts of their encodings, and mutate some offspring. For permutations, use a crossover that preserves each stop exactly once, or repair duplicate and missing stops. Feasibility and diversity checks matter when a single elite family would crowd out alternatives. Compare repeat runs on the same instances at equal evaluation or wall-clock budgets. Separate tuning instances from test instances and disclose seeds, feasibility rate and variation.' },
    ],
    examples: [{ title: 'Compare uphill acceptance rates', text: math`A feasible route is 100 km and a proposed neighbour is 102 km. At $T=1$ km, accept with probability $e^{-2}\approx0.1353$. At $T=4$ km the probability is $e^{-0.5}\approx0.6065$. Greedy descent rejects the move. If its best route remains 100 km, an independent LP lower bound of 95 km supports a 5 km gap for that incumbent. A second heuristic finding 99 km improves the incumbent while leaving the bound intact.` }],
    questions: [{ prompt: 'A crossover produces a route that visits B twice and skips C. Its distance is shorter than the incumbent. How should it be scored?', answer: 'As an infeasible candidate it cannot replace the incumbent. Reject it, or repair it and then recheck coverage, routing constraints and the actual objective before updating the incumbent.' }],
    sources: [
      { label: 'Kirkpatrick, Gelatt and Vecchi, Optimization by Simulated Annealing (1983), pp. 671–680', url: 'https://cgi.cse.unsw.edu.au/~cs4601/refs/papers/KirkpatrickGelattVecchi83.pdf' },
      { label: 'Winston, MIT 6.034, L13 (2010) · Genetic Algorithms', url: 'https://ocw.mit.edu/courses/6-034-artificial-intelligence-fall-2010/resources/lecture-13-learning-genetic-algorithms/' },
    ],
  },
  {
    id: 'solver-selection',
    title: 'Choose a solver and read its evidence',
    summary: 'Match model structure to a solver and report a reproducible run with bounds and tolerances.',
    outcome: 'Choose between a structured exact method, a local optimiser and a budgeted heuristic.',
    prerequisites: ['heuristic-search', 'lagrange-kkt', 'branch-and-bound'],
    concepts: [
      { title: 'Exploit structure before adding compute', text: 'Use a network method for single-commodity flow if its structure survives all constraints. Use LP methods for linear continuous models, convex QP or conic methods for supported convex forms, and a gradient-based nonlinear method for a differentiable local problem. Use MILP for linear objectives with mixed domains. Consider CP-SAT for integer scheduling with precedences, exclusions and intervals. If a method supports only local evidence, plan separately for global certificates when the decision requires them.' },
      { title: 'Complexity is about growth with input', text: math`Checking all subsets of $n$ binary decisions takes $2^n$ candidates, and a tour can require comparing factorially many permutations. General MILP and TSP families are NP-hard, although many structured instances solve quickly. Flow and LP have polynomial-time algorithms in the usual finite input model. This does not promise polynomial time for every simplex pivot rule. Dynamic programming can be exact but expensive when it enumerates many state combinations or depends on the numerical magnitude of a capacity rather than its bit length.` },
      { title: 'Model with a library, solve with a backend', text: 'Pyomo expresses variables and named equations. HiGHS provides algorithms for supported LP, linear MIP and continuous QP models. A modelling library may export to several solvers with different supported features. Set a time budget. Read termination and solution availability separately. Retrieve a witness and objective bound when the solver supplies them. Record versions, options, units, residuals and the convention for any gap. Keep incumbent and bound signs consistent when switching between min and max.' },
    ],
    examples: [{
      title: 'Solve the upgrade selection with Pyomo and HiGHS',
      text: [
        'The pinned example uses Pyomo 6.9.3 and highspy 1.10.0. The expected maximum score is 4. Inspect the result before loading any variables, including on a time limit.',
        '```python',
        'import pyomo.environ as pyo',
        'from pyomo.contrib.appsi.solvers.highs import Highs',
        '',
        'model = pyo.ConcreteModel()',
        'model.x = pyo.Var(domain=pyo.Binary)',
        'model.y = pyo.Var(domain=pyo.Binary)',
        'model.capacity = pyo.Constraint(expr=2 * model.x + 2 * model.y <= 3)',
        'model.value = pyo.Objective(expr=4 * model.x + 3 * model.y,',
        '                            sense=pyo.maximize)',
        'solver = Highs()',
        'solver.config.time_limit = 2.0',
        'solver.config.load_solution = False',
        'result = solver.solve(model)',
        'print(result.termination_condition, result.best_objective_bound)',
        'if result.best_feasible_objective is not None:',
        '    result.solution_loader.load_vars()',
        '    print(pyo.value(model.x), pyo.value(model.y),',
        '          result.best_feasible_objective)',
        '```',
      ].join('\n'),
    }],
    applications: [
      'For the solver examples, use a Python 3.12 environment with these package versions.',
      '```sh',
      'python -m pip install scipy==1.15.3 ortools==9.12.4544 \u005c',
      '    pyomo==6.9.3 highspy==1.10.0',
      '```',
      'Compare the solver results with the LP and branch-and-bound certificates already derived in the course. A command-line version change is a reason to confirm statuses and tolerances against the matching documentation.',
    ].join('\n'),
    questions: [{ prompt: 'A routing model changes from unlimited vehicles to at most three vans with hard time windows. Can you reuse a shortest-path algorithm as the complete solver?', answer: 'A shortest-path routine can still give useful travel costs or bounds. It does not allocate mutually exclusive stops across vans or enforce each van’s sequence of time windows. The full model needs these coupled decisions and a compatible routing, integer or constraint solver.' }],
    sources: [pyomo, scipyLP, scipyMIP, cpSat, orLecture('12, 17', 'combinatorial search and routing'), {
      label: 'HiGHS project · Supported solver families',
      url: 'https://highs.dev/',
    }],
  },
  {
    id: 'model-verification',
    title: 'Verify the model and validate the decision',
    summary: 'Audit feasibility, mathematical evidence and whether the recommendation fits the operating context.',
    outcome: 'Prepare a reproducible decision record with a witness, an evidence limit and an intended-use check.',
    prerequisites: ['solver-selection', 'queues-monte-carlo'],
    concepts: [
      { title: 'Verify against the intended formulation', text: 'Recompute the objective from raw data and independently evaluate domain, capacity and balance residuals from the returned variables. Use hand-solvable checks for a tiny instance, a binding limit, a tie, an infeasible case and an unbounded case where the formulation permits one. Verify status handling by testing a run terminated before a witness appears. Check signs and scale in original units. A tolerated violation of 0.001 hours is 3.6 seconds and has a different operational meaning from 0.001 tonnes.' },
      { title: 'Validate the model for a named decision', text: 'Ask operators whether the model includes key bottlenecks, overtime rules, service priorities and disruptions. Compare the recommendation with a baseline on plausible and held-out data. Test where rankings change if costs, arrivals or durations are different. Ask whether the action would remain credible if a resource were unavailable. Document what data supports a claimed service level and what could invalidate it.' },
      { title: 'Pass a witness and proof to the decision owner', text: 'Record input version, formulation, solver and options, time budget and status, a feasible witness, any objective bound, and residuals in operating units. When the gap remains open, use it to judge whether more search would be worth its cost. Maintain an escalation or fallback plan when the model is infeasible or supplies no witness. A robust guarantee covers the defined uncertainty set, and a solver certificate covers the stated mathematical model.' },
    ],
    examples: [{ title: 'Check a maintenance recommendation', text: 'A workshop model gives a verified 5 h witness and a matching 5 h lower bound with two rooms, but the duty roster shows only one technician approved to staff either room. If each job needs that technician, the missing cumulative resource invalidates the operational recommendation. Add capacity one for technicians. The 7 h workload bound then applies. Document the corrected schedule, check its task annotations against operator rules, and compare its latest finish to the baseline.' }],
    questions: [{ prompt: 'The exact solver says OPTIMAL for a plan based on yesterday’s demand. What two types of evidence should accompany the rollout decision?', answer: 'Verify the plan and its objective and optimality evidence against the implemented and intended formulation. Validate whether today’s demand, resource levels and operating rules justify using that formulation, for example with held-out scenarios and operator review.' }],
    sources: [pyomo, convexBook('11.4', 'feasibility checks', 593), decisionModels],
  },
];
