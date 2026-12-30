import { convexBook, cpSat, orLecture, scipyLP, scipyMIP, simulationValidation } from './sources.js';

const math = String.raw;
const pyomo = {
  label: 'Pyomo 6.9.3 · APPSI HiGHS interface and solution loading',
  url: 'https://pyomo.readthedocs.io/en/6.9.3/api/pyomo.contrib.appsi.solvers.highs.Highs.html',
};

export const optimizationPractice = [
  {
    id: 'heuristic-search',
    intuition: 'Why would a driver accept a longer route for one move? It might open up a shortcut that no single change could reach.',
    title: 'Compare heuristics under a fixed search budget',
    summary: 'Evaluate local improvement, simulated annealing and genetic search with the same feasibility checks.',
    outcome: 'Design a fair comparison of three heuristic methods without overstating their guarantees.',
    prerequisites: ['routing', 'gradient-search'],
    mainFigure: 'tour-flip',
    figureAfter: 'Choose a neighbourhood that respects the model',
    conceptFigures: {
      'Simulated annealing can accept a worse move': 'uphill-draw',
    },
    lab: 'annealing',
    labOptions: { mode: 'annealing' },
    labPrompt: 'Cool to 1 km. Would draws of 0.1 and 0.2 give the same decision about the longer route?',
    labModelNote: 'The proposed move adds 2 km. This test decides whether to accept it as the current route. It gives no guarantee about the final route.',
    concepts: [
      { title: 'Choose a neighbourhood that respects the model', text: 'A constructive heuristic builds a feasible candidate, for example by inserting the nearest permitted delivery stop. Local search can reverse a segment of a symmetric tour and keep every stop, but a reversal can break precedence or time windows. Define a repair or rejection rule and re-evaluate the real objective. A local optimum is relative to the moves allowed by the neighbourhood.' },
      { title: 'Simulated annealing can accept a worse move', text: math`Temperature sets the chance of taking a worse route. Here it has the same unit as the extra distance, kilometres. For minimisation, a proposed move of cost increase $\Delta>0$ is accepted with probability $e^{-\Delta/T}$ at temperature $T>0$ in objective units. Lower cost is accepted in the basic rule. A cooling schedule gradually lowers $T$, making large uphill moves less likely. Record the best feasible solution seen separately from the current state. A finite run using a practical cooling schedule supplies no general global guarantee.` },
      { title: 'Genetic search changes a population', text: 'Use a population of candidate encodings, select parents using a fitness score, recombine parts of their encodings, and mutate some offspring. For permutations, use a crossover that preserves each stop exactly once, or repair duplicate and missing stops. Feasibility and diversity checks matter when a single elite family would crowd out alternatives. Compare repeat runs on the same instances at equal evaluation or wall-clock budgets. Separate tuning instances from test instances and disclose seeds, feasibility rate and variation.' },
    ],
    examples: [
      { title: 'Compare uphill acceptance rates', text: math`A feasible route is 100 km and a proposed neighbour is 102 km. At $T=1$ km, accept with probability $e^{-2}\approx0.1353$. At $T=4$ km the probability is $e^{-0.5}\approx0.6065$. Greedy descent rejects the move. If its best route remains 100 km, an independent LP lower bound of 95 km supports a 5 km gap for that incumbent. A second heuristic finding 99 km improves the incumbent while leaving the bound intact.` },
      { title: 'Spend the same four evaluations on a small tour', text: `A van leaves depot 0, visits stops 1–4 once each and returns to 0. The symmetric distances in km are 0–1: 3, 0–2: 4, 0–3: 2, 0–4: 7, 1–2: 4, 1–3: 6, 1–4: 3, 2–3: 5, 2–4: 8 and 3–4: 6. A sequence lists only the four intermediate stops.

All three methods first score [1, 2, 4, 3] at 23 km and [2, 1, 3, 4] at 27 km. Greedy search and annealing start from the cheaper of those two. The genetic method uses both as parents. Each method can evaluate two further candidates.

| Method | Evaluation 3 | Evaluation 4 | Best of all four |
| --- | --- | --- | --- |
| Greedy | Reverse positions 3–4 to get [1, 2, 3, 4], 25 km. Reject. | Reverse positions 1–3 of the unchanged tour to get [4, 2, 1, 3], 27 km. Reject. | 23 km |
| Annealing | Try the same 25 km move. At 4 km temperature, a random draw of 0.4 is below 0.6065, so accept. | Reverse positions 1–3 of the new tour to get [3, 2, 1, 4], 21 km. Accept. | 21 km |
| Genetic | Keep the first two stops of parent 1 and append the unused stops in parent 2’s order. Child [1, 2, 3, 4] costs 25 km. | Swap the parents’ roles. Child [2, 1, 4, 3] costs 19 km. | 19 km |

The child [2, 1, 4, 3] visits each stop once and costs 4 + 4 + 3 + 6 + 2 = 19 km including the return. An independent check of all 24 permutations gives minima of 21, 19, 19 and 21 km grouped by first stop 1, 2, 3 and 4. The corresponding gaps for this trace are 4, 2 and 0 km. To compare on larger held-out instances, for example, run each method with ten seeds and a budget of 1,000 candidate evaluations per seed, including initial candidates and rejected proposals. Report the distribution of best feasible costs, the fraction of runs with a witness and elapsed time. One trace shows how the moves differ. It gives no performance ranking on other instances.` },
    ],
    questions: [{ prompt: 'A crossover produces a route that visits B twice and skips C. Its distance is shorter than the incumbent. How should it be scored?', answer: 'As an infeasible candidate it cannot replace the incumbent. Reject it, or repair it and then recheck coverage, routing constraints and the actual objective before updating the incumbent.' }],
    sources: [
      orLecture(17, '21–30', 'route neighbourhood search'),
      { label: 'Kirkpatrick, Gelatt and Vecchi, Optimization by Simulated Annealing (1983), pp. 671–680', url: 'https://cgi.cse.unsw.edu.au/~cs4601/refs/papers/KirkpatrickGelattVecchi83.pdf' },
      { label: 'Winston, MIT 6.034, L13 (2010) · Genetic Algorithms', url: 'https://ocw.mit.edu/courses/6-034-artificial-intelligence-fall-2010/resources/lecture-13-learning-genetic-algorithms/' },
    ],
  },
  {
    id: 'solver-selection',
    intuition: 'A shipment model may fit a fast network solver until you add a rule that a depot must be fully open or closed. Choose the solver after checking what kind of choices and constraints the model contains.',
    title: 'Choose a solver and read its evidence',
    summary: 'Match model structure to a solver and report a reproducible run with bounds and tolerances.',
    outcome: 'Choose between a structured exact method, a local optimiser and a budgeted heuristic.',
    prerequisites: ['heuristic-search', 'lagrange-kkt', 'branch-and-bound'],
    mainFigure: 'search-growth',
    figureAfter: 'Complexity is about growth with input',
    conceptFigures: {
      'Model with a library, solve with a backend': 'upgrade-witness',
    },
    concepts: [
      { title: 'Exploit structure before adding compute', text: 'Use a network method for single-commodity flow if its structure survives all constraints. Use linear programming (LP) methods for linear continuous models and convex quadratic programming (QP) for continuous models with a convex quadratic objective and linear constraints. A suitable conic solver can also handle some convex constraints such as a bound on a Euclidean norm. For a differentiable nonlinear model requiring local evidence, consider a gradient-based method. Use mixed-integer linear programming (MILP) for linear models with both continuous and integer choices. Consider OR-Tools CP-SAT for integer scheduling with precedences, exclusions and intervals. If a method supports only local evidence, plan separately for global certificates when the decision requires them.' },
      { title: 'Complexity is about growth with input', text: math`Checking the length of a route takes one addition per leg. Finding the cheapest route may require comparing many different orders. Checking all subsets of $n$ binary decisions takes $2^n$ candidates. Exhaustively checking tours grows factorially with the number of stops. **Polynomial time** means the work grows no faster than a fixed power of the input size, such as $n^2$ or $n^3$. No known method solves every large travelling salesperson or mixed-integer linear programming problem quickly, although many real cases are quick.

A problem family is **NP-hard** when every problem in NP can be translated into it in polynomial time. NP is the class of yes-or-no problems whose yes answers have certificates verifiable in polynomial time. Thus a polynomial-time algorithm for an NP-hard problem would solve all of NP in polynomial time. General mixed-integer linear programming (MILP) and the travelling salesperson problem (TSP) are NP-hard. Maximum flow and linear programming (LP) have polynomial-time algorithms on standard finite encodings.

Optional detail. Some simplex pivot rules can take exponential time. Dynamic programming can be exact but expensive when the state count depends on a capacity’s numerical magnitude rather than its bit length.

For comparison, looking up one already stored distance in an indexed array is $O(1)$ under a unit-cost random-access model. Its operation count is bounded independently of the number of stops. The statement covers a single lookup. Evaluating a route still needs one lookup per leg.` },
      { title: 'Model with a library, solve with a backend', text: 'Pyomo expresses variables and named equations. HiGHS provides algorithms for supported LP, linear MIP and continuous QP models. A modelling library may export to several solvers with different supported features. Set a time budget. Read termination and solution availability separately. Retrieve a witness and objective bound when the solver supplies them. Record versions, options, units, residuals and the convention for any gap. Keep incumbent and bound signs consistent when switching between min and max.' },
    ],
    examples: [{
      title: 'Solve the upgrade selection with Pyomo and HiGHS',
      text: [
        'For this optional example, use the [Python 3.12 environment from the first solver example](#course/optimization-operations-research/linear-solvers). Run `python -m pip install pyomo==6.9.3 highspy==1.10.0`, save the code as `choose_upgrades.py`, and run `python choose_upgrades.py`.',
        '',
        'The expected maximum score is 4. Inspect the result before loading any variables, including on a time limit.',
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
    questions: [
      { prompt: 'A routing model changes from unlimited vehicles to at most three vans with hard time windows. Can you reuse a shortest-path algorithm as the complete solver?', answer: 'A shortest-path routine can still give useful travel costs or bounds. The full model also assigns each stop to a van and enforces that van’s sequence of time windows. Those coupled decisions need a compatible routing, integer or constraint solver.' },
      { prompt: 'A distribution model has fixed depots and linear lane costs, with standard network supply, demand and capacity constraints. What solver would you try?', answer: 'Use a min-cost flow solver because it exploits the intact network structure.' },
      { prompt: 'A distribution model has linear lane costs but must choose which depots to open. What solver would you try?', answer: 'Use a mixed-integer linear programming solver because opening a depot is a binary decision.' },
      { prompt: 'A distribution model has fixed depots, continuous shipment amounts, linear constraints and a convex quadratic congestion penalty. What solver would you try?', answer: 'Use a convex quadratic programming solver.' },
    ],
    sources: [pyomo, scipyLP, scipyMIP, cpSat, orLecture(12, '4–14', 'growth of enumeration'), orLecture(17, '7–9', 'TSP hardness'), {
      label: 'Sipser, MIT 18.404J (2020), L14 · NP and polynomial-time reductions',
      url: 'https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/resources/lecture-14-p-and-np-sat-poly-time-reducibility/',
    }, {
      label: 'HiGHS project · Supported solver families',
      url: 'https://highs.dev/',
    }],
  },
  {
    id: 'model-verification',
    intuition: 'A timetable can pass every calculation and still fail the duty roster. Check the finish time again if the second room loses its technician.',
    title: 'Verify the model and validate the decision',
    summary: 'Audit feasibility, mathematical evidence and whether the recommendation fits the operating context.',
    outcome: 'Prepare a reproducible decision record with a witness, an evidence limit and an intended-use check.',
    prerequisites: ['solver-selection', 'queues-monte-carlo'],
    mainFigure: 'witness-check',
    figureAfter: 'Verify against the intended formulation',
    conceptFigures: {
      'Validate the model for a named decision': 'roster-change',
    },
    concepts: [
      { title: 'Verify against the intended formulation', text: 'Recompute the objective from raw data and independently evaluate domain, capacity and balance residuals from the returned variables. Use hand-solvable checks for a tiny instance, a binding limit, a tie, an infeasible case and an unbounded case where the formulation permits one. Verify status handling by testing a run terminated before a witness appears. Check signs and scale in original units. A tolerated violation of 0.001 hours is 3.6 seconds and has a different operational meaning from 0.001 tonnes.' },
      { title: 'Validate the model for a named decision', text: 'Ask operators whether the model includes key bottlenecks, overtime rules, service priorities and disruptions. Compare the recommendation with a baseline on plausible and held-out data. Test where rankings change if costs, arrivals or durations are different. Ask whether the action would remain credible if a resource were unavailable. Document what data supports a claimed service level and what could invalidate it.' },
      { title: 'Pass a witness and proof to the decision owner', text: 'Record input version, formulation, solver and options, time budget and status, a feasible witness, any objective bound, and residuals in operating units. When the gap remains open, use it to judge whether more search would be worth its cost. Maintain an escalation or fallback plan when the model is infeasible or supplies no witness. A robust guarantee covers the defined uncertainty set, and a solver certificate covers the stated mathematical model.' },
    ],
    examples: [{ title: 'Check a maintenance recommendation', text: 'A workshop model gives a verified 5 h witness and a matching 5 h lower bound with two rooms, but the duty roster shows only one technician approved to staff either room. If each job needs that technician, the missing cumulative resource invalidates the operational recommendation. Add capacity one for technicians. The 7 h workload bound then applies. Document the corrected schedule, check its task annotations against operator rules, and compare its latest finish to the baseline.' }],
    questions: [
      { prompt: 'The exact solver reports OPTIMAL for a plan based on yesterday\'s demand. What should you verify before rollout?', answer: 'Verify the plan\'s feasibility, objective, and optimality evidence against the implemented formulation and intended model.' },
      { prompt: 'The exact solver reports OPTIMAL for a plan based on yesterday\'s demand. What should you validate before using the plan today?', answer: 'Check whether today\'s demand, resources, and operating rules support the formulation. Held-out scenarios and operator review can supply that evidence.' },
    ],
    sources: [pyomo, convexBook('11.4', '579–580', 'phase I feasibility'), simulationValidation],
  },
];
