import { cpSat, orLecture, scipyMIP } from './sources.js';

const math = String.raw;

export const discreteDecisions = [
  {
    id: 'integer-models',
    intuition: 'A depot can be open or shut. Can paying half its opening fee buy space for five tonnes?',
    title: 'Model indivisible choices and fixed charges',
    summary: 'Use binary and continuous variables together and read an LP relaxation as a bound.',
    outcome: 'Encode site activation and continuous throughput, then explain what the relaxed model can certify.',
    prerequisites: ['graphical-lp'],
    mainFigure: 'depot-gate',
    figureAfter: 'Link activity to an opening decision',
    conceptFigures: {
      'A relaxation changes the decision set': 'fractional-fee',
    },
    concepts: [
      { title: 'Separate whole choices from divisible quantities', text: math`A binary variable $z_i\in\{0,1\}$ can represent whether depot $i$ opens. A continuous $q_i$ can represent tonnes shipped during a shift. An objective with a fixed opening charge $F_i z_i$ and a per-tonne cost $c_i q_i$ is linear. This **mixed-integer linear program** (MILP or linear MIP) combines domains. With all decisions integer it is a pure integer program. Binary sums encode rules such as exactly one site, $\sum_i z_i=1$, or an implication, $z_A\le z_B$.` },
      { title: 'Link activity to an opening decision', text: math`Multiply the capacity by a switch that takes the value zero or one. The shipment must stay at or below this product. Use $0\le q_i\le U_i z_i$ where $U_i$ is a justified capacity in tonnes per shift. If $z_i=0$, the row forces zero shipping. If $z_i=1$, capacity applies. Some logical formulations use a constant called **big M** to switch a row off. An unnecessarily large $M$ can weaken the relaxation and harm numerics. A too-small $M$ silently rules out allowed plans. Derive the smallest valid bound from units, capacity and demand, or use the solver’s indicator constraints if available.` },
      { title: 'A relaxation changes the decision set', text: math`Changing $z_i\in\{0,1\}$ to $0\le z_i\le1$ enlarges the feasible set. An LP relaxation gives a lower bound for cost minimisation and an upper bound for value maximisation. Rounding individual decisions can violate capacity, demand or logical rows. A rounded plan needs the same witness check as any other candidate.` },
    ],
    examples: [{ title: 'Open one pipe depot', text: math`Both depots cost 100 credits to open, shipping costs are zero, capacities are 10 and 5 tonnes, and total demand is 5 tonnes. Open the first depot and ship 5 for 100 credits. At least one opening is necessary, so 100 is optimal. The relaxation can set $z_1=0.5$ and ship 5 for 50 credits. Rounding the opening down would leave a shipment with no active depot.` }],
    questions: [
      { prompt: 'Could a depot with capacity 10 tonnes use M = 5 if nonnegative shipments total exactly 5 tonnes?', answer: 'Yes. No single depot can ship more than the exact 5-tonne total.' },
      { prompt: 'What change would invalidate a depot shipment bound derived from total demand of 5 tonnes?', answer: 'A larger demand, discretionary shipments, or a model allowing additional replenishment could change how much a depot may ship. Recalculate a valid bound for the revised model.' },
    ],
    sources: [orLecture(10, '14–18', 'integer models'), orLecture(11, '5–15', 'binary logic and big M'), scipyMIP],
  },
  {
    id: 'branch-and-bound',
    intuition: 'A quick calculation suggests buying half of an upgrade. That plan cannot be used, but its score can help you decide which whole-upgrade plans are worth checking.',
    title: 'Branch and bound with an incumbent and a gap',
    summary: 'Follow a search tree and report what has been established when the budget runs out.',
    outcome: 'Use LP relaxation bounds to prune branches and quantify an unfinished max problem.',
    prerequisites: ['integer-models', 'duality'],
    mainFigure: 'upgrade-grid',
    figureAfter: 'Branch to cover the integer cases',
    conceptFigures: {
      'Compare the two branches': 'branch-and-bound',
      'Keep the incumbent and open-node bounds': 'prune-fraction',
    },
    lab: 'upgrade-branches',
    labOptions: { mode: 'upgrade-branches' },
    labPrompt: 'Open the last branch. Go back to step zero. How far was the first ceiling above the best whole plan, and which fractional choice explains the difference?',
    labModelNote: 'Two possible upgrades, each using two of three available units. Only the bound may use fractions.',
    concepts: [
      { title: 'Branch to cover the integer cases', text: math`The best whole plan found so far sets a floor. The highest score still possible sets a ceiling. We can estimate that ceiling by allowing fractions in a linear programme (LP). Solve the LP relaxation at a node. If an integer-constrained $y$ is fractional at 2.4, branch into $y\le2$ and $y\ge3$. Together the children cover the allowed integer values. An infeasible relaxation closes its branch. A relaxation with an integer solution can close its branch because it attains the bound, and it may supply a new feasible incumbent.` },
      { title: 'Compare the two branches', text: 'Suppose upgrade x earns 4 points and upgrade y earns 3. Each uses 2 of the 3 available units. The **incumbent** is the best plan the search has found so far that meets every rule. Choosing x alone gives an incumbent worth 4. If we choose y instead, the remaining unit buys half of x in the relaxation. That gives a ceiling of 5, so we still need to check the whole choices for x.' },
      { title: 'Keep the incumbent and open-node bounds', text: 'In maximisation, prune a branch when its upper bound cannot beat the incumbent. This means we can stop exploring that branch. The maximum of the incumbent value and all surviving upper bounds gives a global upper bound. In minimisation reverse the directions. A **cutting plane** is a valid inequality for all integer points that removes fractional relaxation points. Branch-and-cut adds such cuts during search to tighten bounds.\n\nNow suppose y earns only 1 point. Can the branch that takes y still beat the 4 points from x alone?' },
      { title: 'Report useful partial evidence', text: 'An unfinished run can have an incumbent and a rigorous bound, an incumbent only, or no incumbent yet. Report the time or node budget, termination reason, incumbent, best valid bound, absolute difference and the solver’s relative-gap convention if used. Relative gaps behave differently near zero and some solvers use different denominators. An infeasibility claim needs search completion or another proof.' },
    ],
    examples: [{ title: 'Choose two indivisible upgrades', text: math`Maximise $4x+3y$ subject to $2x+2y\le3$ and binary decisions. The relaxation picks $(1,1/2)$ for 5.5. Branch on $y$. The $y=0$ branch solves at $(1,0)$ for 4. In the $y=1$ branch the best LP point has $x=1/2$ and value 5, so the gap after these evaluations is 1. Split this branch on $x$: $x=0$ gives 3 and $x=1$ is infeasible. That closes the tree at 4. Here $x+y\le1$ is a valid cut that could close the gap at the root.` }],
    questions: [{ prompt: 'A solver stops with a feasible plan worth 70 and a certified upper bound of 77. What can you report?', answer: 'The optimum of the maximisation model lies in [70, 77]. The absolute gap is 7 objective units. Include the stopping reason and a feasible witness. The upper bound alone supplies no plan worth 77.' }],
    sources: [orLecture(12, '24–38', 'LP relaxations and branching'), orLecture(13, '5–11', 'valid inequalities and cutting planes'), scipyMIP],
  },
  {
    id: 'constraint-programming',
    intuition: 'Three sessions need three time slots. One session must precede another. Use the rules to cross out impossible times before trying complete schedules.',
    title: 'Use constraint programming for finite choices',
    summary: 'Propagate time windows and choose whether to search for any witness or improve an objective.',
    outcome: 'Explain propagation on integer domains and classify CP-SAT termination outcomes.',
    prerequisites: ['integer-models', 'branch-and-bound'],
    mainFigure: 'slot-elimination',
    figureAfter: 'Reduce domains using the constraints',
    conceptFigures: {
      'Interpret statuses before reading values': 'witness-grid',
    },
    concepts: [
      { title: 'Reduce domains using the constraints', text: 'A domain lists the slots still possible for a session. Cross out any slot that no complete timetable can use. In **constraint programming**, write the values each choice is allowed to take and the rules the choices must satisfy together. A **propagator** removes values that cannot satisfy a particular relation given the current domains. For an all-different constraint on three sessions, assigning the first to slot 1 removes slot 1 from the other two. Propagation repeats across constraints. When domains stay ambiguous, search branches and propagates again. An empty domain closes a branch.' },
      { title: 'Choose a solver for the available structure', text: 'Google OR-Tools CP-SAT combines integer constraint modelling with satisfiability reasoning and optimisation machinery. Interval variables and global constraints such as no-overlap make scheduling structure visible. CP-SAT’s variables and constraint coefficients are integer; choose time units and scale rational data deliberately. Rounding a strict requirement can change its meaning. Continuous flow or cost curves may need a different model.' },
      { title: 'Interpret statuses before reading values', text: 'FEASIBLE supplies an assignment without proving objective optimality. OPTIMAL supplies successful search under the solver’s configured criteria. Check any gap limits before claiming an exact optimum. INFEASIBLE means the model was proved impossible. UNKNOWN can occur when a limit is reached without a solution or proof. MODEL_INVALID points back to model construction. A satisfaction model can stop once it has found a witness for the requested constraints.' },
    ],
    examples: [{ title: 'Assign workshop sessions to distinct periods', text: 'Session A can use period 0 or 1, B can use 0 or 1, and C can use 1 or 2. A must precede B, so A = 0 and B = 1. All-different then forces C = 2. The assignment witnesses feasibility. If period 2 closes, C can only use 1, so propagating the same rules now yields a contradiction.' }],
    questions: [{ prompt: 'A CP-SAT schedule with a minimisation objective stops at FEASIBLE and the deadline is met. What evidence remains to call its objective value optimal?', answer: 'Check every scheduling row to validate the witness, then obtain a matching lower bound, a complete exact search, or equivalent proof. The status alone establishes feasibility. Report the recorded bound if it has not yet reached the witness value.' }],
    sources: [cpSat],
  },
];

export const networks = [
  {
    id: 'network-flow',
    intuition: 'Two routes carry supplies to a terminal. Where could you add capacity and actually deliver more each hour?',
    title: 'Conserve flow and certify a bottleneck',
    summary: 'Model movement on directed arcs and use a cut to bound throughput.',
    outcome: 'Verify a feasible max flow and show optimality using a cut of equal capacity.',
    prerequisites: ['graphical-lp', 'duality'],
    mainFigure: 'supply-arcs',
    figureAfter: 'Represent quantities on directed arcs',
    conceptFigures: {
      'A cut bounds all source-to-sink flow': 'network-flow',
      'Build a flow along augmenting paths': 'reverse-flow',
    },
    lab: 'route-capacity',
    labOptions: { mode: 'route-capacity' },
    labPrompt: 'Raise the capacity from A to T to 4, then 5 tonnes per hour. At the second setting, would enlarging either pipe from the source by 1 tonne per hour deliver another tonne? Check the next pipe on each route.',
    labModelNote: 'These two routes have no cross-links. A node passes on everything it receives.',
    concepts: [
      { title: 'Represent quantities on directed arcs', text: math`On a network with arcs $i\to j$, choose flow $f_{ij}$ in tonnes per hour, with $0\le f_{ij}\le u_{ij}$ for arc capacity $u_{ij}$. At each transfer node enforce total inflow equal to total outflow. More generally write outflow minus inflow equal to a signed supply $b_i$. At a source choose the total net outflow as a maximisation objective. At a sink the same amount arrives by conservation.` },
      { title: 'A cut bounds all source-to-sink flow', text: 'Draw a boundary around the source. Add capacities only where arrows leave the boundary. A **cut** splits the network into two sets of places. Put the source in one set and the destination, or **sink**, in the other. All the flow that reaches the destination must cross the division. Net flow leaving the source side equals the total delivered, because the internal terms cancel. The sum of capacities pointing out of that side is an upper bound. The max-flow/min-cut theorem guarantees a matching cut for the optimal value of a standard single-source, single-sink capacitated network.' },
      { title: 'Build a flow along augmenting paths', text: 'Start with zero flow. The residual network records how much each arc can change. A forward residual arc permits adding up to the unused capacity. A reverse residual arc permits cancelling up to the current flow on the original arc. An augmenting path goes from source to sink through positive residual capacities. Increase flow along the path by its smallest residual capacity, adding on forward arcs and subtracting on reversed arcs. The changes preserve balance at intermediate nodes. In the example below, S→A, S→B, A→T and B→T can carry 4, 2, 3 and 5 tonnes per hour respectively. First send 2 along S→A→B→T and 2 along S→A→T. The reverse step then lets us deliver more.' },
      { title: 'Distinguish throughput from cost', text: 'A min-cost flow sets supplies and demands, then minimises the total of arc cost times flow. If a demand exceeds all inbound cut capacity the requested flow is infeasible. Shared resources across several commodities can couple flows and lose the simple single-commodity structure. Choose the objective and units before choosing a specialised network solver.' },
    ],
    examples: [{ title: 'Augment and certify a depot-to-terminal flow', text: 'Capacities on S→A, S→B, A→T and B→T are 4, 2, 3 and 5 tonnes per hour. From zero, S→A→T can add min(4, 3) = 3 t/h. Now A→T has zero forward capacity. The unused path S→B→T can add min(2, 5) = 2 t/h. At that point only S and A are reachable from S in the residual network. Their cut crosses S→B and A→T in the original network, with total capacity 2 + 3 = 5 t/h. The two path updates give a feasible 5 t/h witness and the cut certifies it.' }],
    questions: [
      { prompt: 'Only B→T grows from 5 to 6. Does maximum throughput change? Give evidence.', answer: 'The maximum stays at 5 t/h. The cut capacity is unchanged and the old witness still delivers 5 within the new capacities.' },
      { prompt: 'After cancelling one tonne per hour on A→B, the flows on S→A, S→B, A→B, A→T and B→T are 4, 1, 1, 3 and 2 t/h. What final augmentation reaches the 6 t/h source capacity?', answer: 'S→B→T has residual capacities of 1 and 3 t/h. Augment by 1 t/h to reach the source cut bound of 6 t/h.' },
    ],
    sources: [orLecture(16, '35–37', 'maximum flow formulation'), {
      label: 'MIT 6.046J (2012), L13 §§13.1.1 and 13.2, pp. 3–5, 7–8 · residual networks and cuts',
      url: 'https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2012/7c2927794e61bd70c14c07728fa54375_MIT6_046JS12_lec13.pdf#page=3',
    }],
  },
  {
    id: 'transport-assignment',
    intuition: 'Two stores must deliver five tonnes to two markets. Which shipments meet both orders at the lowest cost?',
    title: 'Plan shipments and match resources',
    summary: 'Write the transportation matrix and recover assignment by making each supply and demand one.',
    outcome: 'Formulate balanced transport and one-to-one assignment with all demand and supply rows checked.',
    prerequisites: ['network-flow', 'integer-models'],
    mainFigure: 'delivery-cost',
    figureAfter: 'Use one variable per permitted lane',
    conceptFigures: {
      'Assignment is a special transport model': 'unit-matching',
    },
    concepts: [
      { title: 'Use one variable per permitted lane', text: math`Write a shipment in tonnes on each arrow. Keep the price per tonne separate. Let $x_{ij}$ be tonnes from depot $i$ to customer $j$ in a day. Enforce $\sum_j x_{ij}\le s_i$ for available stock and $\sum_i x_{ij}=d_j$ for required deliveries. Minimise $\sum_{ij}c_{ij}x_{ij}$ where $c_{ij}$ is credits per tonne. Omit prohibited lanes. If total demand exceeds supply, explicitly model shortages or transfer from another source. A zero-cost dummy destination is only meaningful when unused stock really carries no cost.` },
      { title: 'Assignment is a special transport model', text: 'Give each worker a supply of one and each position a demand of one. Costs can represent travel or expected workload penalties. With integral supplies and demands, the standard network model has an integral optimal solution when feasible and bounded. This is a property of its constraint structure. Adding a team quota that couples several assignments or an unrelated setup charge may call for a MIP.' },
      { title: 'Check the feasible matching before interpreting cost', text: 'The cheapest worker for each task may be the same person. A greedy choice can block a later assignment even when a full matching exists. If the solver declares infeasibility, check each position’s allowed workers and groups of positions that together have too few qualified workers.' },
    ],
    examples: [{ title: 'Meet demand from two stores', text: 'Store A has 3 tonnes and B has 2. Market X needs 2 and Y needs 3. Costs A→X, A→Y, B→X, B→Y are 1, 4, 3, 2 credits per tonne. Send 2 A→X, 1 A→Y and 2 B→Y for 10 credits. Diverting a tonne from A→X and B→Y to A→Y and B→X preserves the balances and adds (4 + 3) − (1 + 2) = 4 credits. Every alternative makes some of this exchange, so the shown plan is optimal.' }],
    questions: [{ prompt: 'In a new assignment, workers A and B have costs (1, 2) and (1, 8) for positions X and Y. Which matching wins?', answer: 'Assign A to Y and B to X for 3. Assigning A to X first would leave B on Y for 9. Both plans satisfy the same unit supply and demand rows, so comparing the two exhausts the feasible assignments.' }],
    sources: [orLecture(16, '14–18', 'transportation'), orLecture(16, '30–32', 'flow integrality'), orLecture(16, '38–41', 'assignment')],
  },
  {
    id: 'routing',
    intuition: 'A van returns to its depot. Did it visit every stop, or did the route planner accidentally draw two disconnected loops?',
    title: 'Choose paths, tours and vehicle routes',
    summary: 'Add route continuity, capacity and customer service to move from simple paths to logistics.',
    outcome: 'Choose shortest-path, travelling salesperson or vehicle routing models and identify subtours.',
    prerequisites: ['transport-assignment'],
    mainFigure: 'fastest-route',
    figureAfter: 'A path connects two places',
    conceptFigures: {
      'A tour visits every required place': 'broken-tour',
    },
    lab: 'route-time',
    labOptions: { mode: 'route-time' },
    labPrompt: 'Raise the time from C to B to 2, then 3 minutes. At each setting, how many minutes could the direct journey from A to B take before going via C would be quicker?',
    labModelNote: 'Times are fixed and nonnegative. Each step settles one place and updates its neighbours. The arrows show travel times. A circle shows the best time from A found so far. The symbol ∞ means no route has reached that place yet.',
    concepts: [
      { title: 'A path connects two places', text: 'A shortest-path problem chooses consecutive arcs from an origin to a destination. Dijkstra’s method assumes nonnegative arc weights and repeatedly settles the unsettled node with the smallest tentative distance, making its label final. From that node, try its own distance plus the weight of each outgoing arc. Replace a neighbour’s label and predecessor whenever this sum is smaller. In a directed acyclic graph, updating nodes in an order that puts all predecessors first also works with negative weights.' },
      { title: 'A tour visits every required place', text: 'A subtour is a separate loop cut off from the depot. The travelling salesperson problem (TSP) visits each required location and returns to the depot. In a directed binary-arc formulation, give each location one inbound and one outbound arc. Those rows allow separate cycles, called **subtours**. For each proper nonempty subset of locations require at least one chosen arc leaving it. Solvers can generate violated subtour constraints rather than writing all of them in advance.' },
      { title: 'A fleet introduces route resources', text: 'Vehicle routing adds a route per vehicle, load capacities, time windows, driver shifts or pickup-before-delivery rules. A route’s load is a state along its stops. It matters whether a vehicle starts loaded, makes collections or revisits the depot. Report the cost of a checked set of routes together with search limits, and compare a simple insertion baseline when no valid bound is available.' },
    ],
    examples: [
      { title: 'Trace a shortest path in minutes', text: `Find a route from A to F. Directed travel times in minutes are A→B 4, A→C 2, B→D 5, C→B 1, C→D 8, C→E 10, D→F 2 and E→F 3. Start with A at 0 and all other labels at infinity.

| Settle (minutes) | Tentative labels improved (minutes) |
| --- | --- |
| A (0) | B = 4, C = 2 |
| C (2) | B = 2 + 1 = 3, D = 2 + 8 = 10, E = 2 + 10 = 12 |
| B (3) | D = 3 + 5 = 8 |
| D (8) | F = 8 + 2 = 10 |
| F (10) | Destination settled, so stop |

Follow the last improving predecessors back from F to get A→C→B→D→F, totalling 10 min. E still has a tentative label of 12 min when F is settled.` },
      { title: 'A cheap assignment can have two loops', text: 'With depot D and stops A, B and C, take D→A, A→D, B→C and C→B. Every location has one inbound and one outbound arc, yet the depot vehicle misses B and C. The subset {B,C} has no selected outgoing arc. Requiring such an arc removes this solution while preserving every depot tour.' },
    ],
    questions: [{ prompt: 'Three delivery stops need 4, 4 and 3 crates. A van holds 10 and can reload at the depot. Can one trip serve all stops?', answer: 'No. A single outbound load needs 11 crates. One van could make two trips, for example carrying 8 and then 3, if time windows and a reload allow it. Model the depot return explicitly.' }],
    sources: [orLecture(15, '35–41', 'Dijkstra’s algorithm'), orLecture(17, '3–11', 'travelling salesperson problem'), {
      label: 'Google OR-Tools · routing search and limits',
      url: 'https://developers.google.com/optimization/routing/routing_tasks',
    }],
  },
];
