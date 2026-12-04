import { cpSat, orLecture, scipyMIP } from './sources.js';

const math = String.raw;

export const discreteDecisions = [
  {
    id: 'integer-models',
    title: 'Model indivisible choices and fixed charges',
    summary: 'Use binary and continuous variables together and read an LP relaxation as a bound.',
    outcome: 'Encode site activation and continuous throughput, then explain what the relaxed model can certify.',
    prerequisites: ['graphical-lp'],
    concepts: [
      { title: 'Separate whole choices from divisible quantities', text: math`A binary variable $z_i\in\{0,1\}$ can represent whether depot $i$ opens. A continuous $q_i$ can represent tonnes shipped during a shift. An objective with a fixed opening charge $F_i z_i$ and a per-tonne cost $c_i q_i$ is linear. This **mixed-integer linear program** (MILP or linear MIP) combines domains. With all decisions integer it is a pure integer program. Binary sums encode rules such as exactly one site, $\sum_i z_i=1$, or an implication, $z_A\le z_B$.` },
      { title: 'Link activity to an opening decision', text: math`Use $0\le q_i\le U_i z_i$ where $U_i$ is a justified capacity in tonnes per shift. If $z_i=0$, the row forces zero shipping. If $z_i=1$, capacity applies. Some logical formulations use a constant called **big M** to switch a row off. An unnecessarily large $M$ can weaken the relaxation and harm numerics. A too-small $M$ silently rules out allowed plans. Derive the smallest valid bound from units, capacity and demand, or use the solver’s indicator constraints if available.` },
      { title: 'A relaxation changes the decision set', text: math`Changing $z_i\in\{0,1\}$ to $0\le z_i\le1$ enlarges the feasible set. An LP relaxation gives a lower bound for cost minimisation and an upper bound for value maximisation. Rounding individual decisions can violate capacity, demand or logical rows. A rounded plan needs the same witness check as any other candidate.` },
    ],
    examples: [{ title: 'Open one pipe depot', text: math`Both depots cost 100 credits to open, shipping costs are zero, capacities are 10 and 5 tonnes, and total demand is 5 tonnes. Open the first depot and ship 5 for 100 credits. At least one opening is necessary, so 100 is optimal. The relaxation can set $z_1=0.5$ and ship 5 for 50 credits. Rounding the opening down would leave a shipment with no active depot.` }],
    questions: [{ prompt: 'With demand 5 tonnes and no reason to oversupply, can a 10-tonne depot use M = 5? What modelling change would make you revisit it?', answer: 'Yes, if shipments sum exactly to 5 and each shipment is nonnegative. Then no one depot can ship more than 5. Raising demand, allowing replenishment of stock or allowing discretionary shipments changes the argument and calls for a new upper bound.' }],
    sources: [orLecture('10–11, 14', 'integer models and formulations'), scipyMIP],
  },
  {
    id: 'branch-and-bound',
    title: 'Branch and bound with an incumbent and a gap',
    summary: 'Follow a search tree and report what has been established when the budget runs out.',
    outcome: 'Use LP relaxation bounds to prune branches and quantify an unfinished max problem.',
    prerequisites: ['integer-models', 'duality'],
    figureAfter: 'Keep the incumbent and open-node bounds',
    concepts: [
      { title: 'Branch to cover the integer cases', text: math`Solve the LP relaxation at a node. If an integer-constrained $y$ is fractional at 2.4, branch into $y\le2$ and $y\ge3$. Together the children cover the allowed integer values. An infeasible relaxation closes its branch. A relaxation with an integer solution can close its branch because it attains the bound, and it may supply a new feasible incumbent.` },
      { title: 'Keep the incumbent and open-node bounds', text: 'The **incumbent** is the best feasible solution seen. In maximisation, prune an open branch when its upper bound cannot exceed the incumbent. The maximum of the incumbent value and all surviving upper bounds gives a global upper bound. In minimisation reverse the directions. A **cutting plane** is a valid inequality for all integer points that removes fractional relaxation points. Branch-and-cut adds such cuts during search to tighten bounds.' },
      { title: 'Report useful partial evidence', text: 'An unfinished run can have an incumbent and a rigorous bound, an incumbent only, or no incumbent yet. Report the time or node budget, termination reason, incumbent, best valid bound, absolute difference and the solver’s relative-gap convention if used. Relative gaps behave differently near zero and some solvers use different denominators. An infeasibility claim needs search completion or another proof.' },
    ],
    examples: [{ title: 'Choose two indivisible upgrades', text: math`Maximise $4x+3y$ subject to $2x+2y\le3$ and binary decisions. The relaxation picks $(1,1/2)$ for 5.5. Branch on $y$. The $y=0$ branch solves at $(1,0)$ for 4. In the $y=1$ branch the best LP point has $x=1/2$ and value 5, so the gap after these evaluations is 1. Split this branch on $x$: $x=0$ gives 3 and $x=1$ is infeasible. That closes the tree at 4. Here $x+y\le1$ is a valid cut that could close the gap at the root.` }],
    questions: [{ prompt: 'A solver stops with a feasible plan worth 70 and a certified upper bound of 77. What can you report?', answer: 'The optimum of the maximisation model lies in [70, 77]. The absolute gap is 7 objective units. Include the stopping reason and a feasible witness. The upper bound alone supplies no plan worth 77.' }],
    sources: [orLecture('12–13', 'branch-and-bound and cutting planes'), scipyMIP],
  },
  {
    id: 'constraint-programming',
    title: 'Use constraint programming for finite choices',
    summary: 'Propagate time windows and choose whether to search for any witness or improve an objective.',
    outcome: 'Explain propagation on integer domains and classify CP-SAT termination outcomes.',
    prerequisites: ['integer-models', 'branch-and-bound'],
    concepts: [
      { title: 'Reduce domains using the constraints', text: 'Constraint programming declares domains and relations among variables. A **propagator** removes values that cannot satisfy a particular relation given the current domains. For an all-different constraint on three sessions, assigning the first to slot 1 removes slot 1 from the other two. Propagation repeats across constraints. When domains stay ambiguous, search branches and propagates again. An empty domain closes a branch.' },
      { title: 'Choose a solver for the available structure', text: 'Google OR-Tools CP-SAT combines integer constraint modelling with satisfiability reasoning and optimisation machinery. Interval variables and global constraints such as no-overlap make scheduling structure visible. CP-SAT’s variables and constraint coefficients are integer; choose time units and scale rational data deliberately. Rounding a strict requirement can change its meaning. Continuous flow or cost curves may need a different model.' },
      { title: 'Interpret statuses before reading values', text: 'FEASIBLE supplies an assignment without proving objective optimality. OPTIMAL supplies successful search under the solver’s configured criteria. Check any gap limits before claiming an exact optimum. INFEASIBLE means the model was proved impossible. UNKNOWN can occur when a limit is reached without a solution or proof. MODEL_INVALID points back to model construction. A satisfaction model can stop once it has found a witness for the requested constraints.' },
    ],
    examples: [{ title: 'Assign workshop sessions to distinct periods', text: 'Session A can use period 0 or 1, B can use 0 or 1, and C can use 1 or 2. A must precede B, so A = 0 and B = 1. All-different then forces C = 2. The assignment witnesses feasibility. If period 2 closes, C can only use 1, so propagating the same rules now yields a contradiction.' }],
    questions: [{ prompt: 'A CP-SAT schedule with a minimisation objective stops at FEASIBLE and the deadline is met. What evidence remains to call its objective value optimal?', answer: 'Check every scheduling row to validate the witness, then obtain a matching lower bound, a complete exact search, or equivalent proof. The status alone establishes feasibility. Report the recorded bound if it has not yet reached the witness value.' }],
    sources: [cpSat, orLecture('10–14', 'binary logic and discrete formulations')],
  },
];

export const networks = [
  {
    id: 'network-flow',
    title: 'Conserve flow and certify a bottleneck',
    summary: 'Model movement on directed arcs and use a cut to bound throughput.',
    outcome: 'Verify a feasible max flow and show optimality using a cut of equal capacity.',
    prerequisites: ['graphical-lp', 'duality'],
    figureAfter: 'A cut bounds all source-to-sink flow',
    concepts: [
      { title: 'Represent quantities on directed arcs', text: math`On a network with arcs $i\to j$, choose flow $f_{ij}$ in tonnes per hour, with $0\le f_{ij}\le u_{ij}$ for arc capacity $u_{ij}$. At each transfer node enforce total inflow equal to total outflow. More generally write outflow minus inflow equal to a signed supply $b_i$. At a source choose the total net outflow as a maximisation objective. At a sink the same amount arrives by conservation.` },
      { title: 'A cut bounds all source-to-sink flow', text: 'A cut is a partition with the source on one side and the sink on the other. Net flow leaving the source side equals the total delivered, because the internal terms cancel. The sum of capacities pointing out of that side is an upper bound. The max-flow/min-cut theorem guarantees a matching cut for the optimal value of a standard single-source, single-sink capacitated network.' },
      { title: 'Distinguish throughput from cost', text: 'A min-cost flow sets supplies and demands, then minimises the total of arc cost times flow. If a demand exceeds all inbound cut capacity the requested flow is infeasible. Shared resources across several commodities can couple flows and lose the simple single-commodity structure. Choose the objective and units before choosing a specialised network solver.' },
    ],
    examples: [{ title: 'Transfer supplies between a depot and a terminal', text: 'Capacities on S→A, S→B, A→T and B→T are 4, 2, 3 and 5 tonnes per hour. Route 3 through A and 2 through B. The cut with S and A on the source side crosses S→B and A→T, giving 2 + 3 = 5. The matching witness certifies the flow. The installed 5-tonne limit at B→T does not help while its upstream link holds B at 2.' }],
    questions: [{ prompt: 'Only B→T grows from 5 to 6. Does maximum throughput change? Give evidence.', answer: 'No. The 5-tonne-per-hour cut is unchanged, and the old witness still delivers 5 within the new capacities. No search or approximation is needed to prove this particular conclusion.' }],
    sources: [orLecture('16', 'network-flow formulations and cuts')],
  },
  {
    id: 'transport-assignment',
    title: 'Plan shipments and match resources',
    summary: 'Write the transportation matrix and recover assignment by making each supply and demand one.',
    outcome: 'Formulate balanced transport and one-to-one assignment with all demand and supply rows checked.',
    prerequisites: ['network-flow', 'integer-models'],
    concepts: [
      { title: 'Use one variable per permitted lane', text: math`Let $x_{ij}$ be tonnes from depot $i$ to customer $j$ in a day. Enforce $\sum_j x_{ij}\le s_i$ for available stock and $\sum_i x_{ij}=d_j$ for required deliveries. Minimise $\sum_{ij}c_{ij}x_{ij}$ where $c_{ij}$ is credits per tonne. Omit prohibited lanes. If total demand exceeds supply, explicitly model shortages or transfer from another source. A zero-cost dummy destination is only meaningful when unused stock really carries no cost.` },
      { title: 'Assignment is a special transport model', text: 'Give each worker a supply of one and each position a demand of one. Costs can represent travel or expected workload penalties. With integral supplies and demands, the standard network model has an integral optimal solution when feasible and bounded. This is a property of its constraint structure. Adding a team quota that couples several assignments or an unrelated setup charge may call for a MIP.' },
      { title: 'Check the feasible matching before interpreting cost', text: 'The cheapest worker for each task may be the same person. A greedy choice can block a later assignment even when a full matching exists. If the solver declares infeasibility, check each position’s allowed workers and groups of positions that together have too few qualified workers.' },
    ],
    examples: [{ title: 'Meet demand from two stores', text: 'Store A has 3 tonnes and B has 2. Market X needs 2 and Y needs 3. Costs A→X, A→Y, B→X, B→Y are 1, 4, 3, 2 credits per tonne. Send 2 A→X, 1 A→Y and 2 B→Y for 10 credits. Every tonne diverted from A→X requires an exchange of A→Y and B→X for B→Y, adding 4 credits per tonne. The shown plan is optimal.' }],
    questions: [{ prompt: 'Workers A and B have costs (1, 2) and (1, 8) for positions X and Y. Which matching wins?', answer: 'Assign A to Y and B to X for 3. Assigning A to X first would leave B on Y for 9. Both plans satisfy the same unit supply and demand rows, so comparing the two exhausts the feasible assignments.' }],
    sources: [orLecture('16', 'transport and assignment as networks')],
  },
  {
    id: 'routing',
    title: 'Choose paths, tours and vehicle routes',
    summary: 'Add route continuity, capacity and customer service to move from simple paths to logistics.',
    outcome: 'Choose shortest-path, travelling salesperson or vehicle routing models and identify subtours.',
    prerequisites: ['transport-assignment'],
    concepts: [
      { title: 'A path connects two places', text: 'A shortest-path problem chooses consecutive arcs from an origin to a destination. Dijkstra’s method assumes nonnegative arc weights and repeatedly settles the unsettled node with the smallest tentative distance. For a DAG, a forward update in topological order also works with negative weights. Define arc direction and cost: a one-way street or a travel-time restriction can break symmetry.' },
      { title: 'A tour visits every required place', text: 'The travelling salesperson problem (TSP) visits each required location and returns to the depot. In a directed binary-arc formulation, give each location one inbound and one outbound arc. Those rows allow separate cycles, called **subtours**. For each proper nonempty subset of locations require at least one chosen arc leaving it. Solvers can generate violated subtour constraints rather than writing all of them in advance.' },
      { title: 'A fleet introduces route resources', text: 'Vehicle routing adds a route per vehicle, load capacities, time windows, driver shifts or pickup-before-delivery rules. A route’s load is a state along its stops. It matters whether a vehicle starts loaded, makes collections or revisits the depot. Report the cost of a checked set of routes together with search limits, and compare a simple insertion baseline when no valid bound is available.' },
    ],
    examples: [{ title: 'A cheap assignment can have two loops', text: 'With depot D and stops A, B and C, take D→A, A→D, B→C and C→B. Every location has one inbound and one outbound arc, yet the depot vehicle misses B and C. The subset {B,C} has no selected outgoing arc. Requiring such an arc removes this solution while preserving every depot tour.' }],
    questions: [{ prompt: 'Three delivery stops need 4, 4 and 3 crates. A van holds 10 and can reload at the depot. Can one trip serve all stops?', answer: 'No. A single outbound load needs 11 crates. One van could make two trips, for example carrying 8 and then 3, if time windows and a reload allow it. Model the depot return explicitly.' }],
    sources: [orLecture('15, 17', 'shortest paths and travelling salesperson'), {
      label: 'Google OR-Tools · routing search and limits',
      url: 'https://developers.google.com/optimization/routing/routing_tasks',
    }],
  },
];
