import { jobs } from '../labs/schedule-model.js';

function question(lessonId, prompt, choices, correct, explanation) {
  return { id: lessonId, lessonId, prompt, choices, correct, explanation };
}

const lessonQuestions = [
  question('formulation', 'A limit is 12 technician-hours. Each inspection takes 3 technician-hours. What is the one-activity capacity row for x inspections?',
    ['x ≤ 12', '3x ≤ 12', '3x ≥ 12'], 1, 'The coefficient converts inspections to technician-hours. The sum of used hours cannot exceed the budget.'),
  question('feasibility', 'A model requires at least 9 units, and its resource rows imply at most 8. What have you established?',
    ['An infeasible model', 'An unbounded objective', 'A poor local optimum'], 0, 'Every candidate would have to satisfy inconsistent bounds on the same quantity. The feasible region is empty.'),
  question('graphical-lp', 'Maximise x + y with x ≥ 0, y ≥ 0 and x + y ≤ 4. What is the optimal set?',
    ['The two points (0, 4) and (4, 0) only', 'The entire triangle bounded by the rows', 'The segment from (0, 4) to (4, 0)'], 2, 'Every point on that segment attains the row upper bound of 4. Points below it score less.'),
  question('linear-solvers', 'Which event identifies the leaving slack during the worked primal simplex move from the origin?',
    ['The first slack reaches zero while increasing x', 'The largest slack reaches its starting value', 'The objective contour passes through the origin'], 0, 'Keeping basic variables nonnegative limits the step. The first slack to reach zero determines which row becomes tight.'),
  question('duality', 'A feasible max LP plan scores 18 and a feasible vector of dual prices costs 18. What follows?',
    ['The primal might be unbounded', 'The plan is globally optimal', 'The dual vector proves uniqueness'], 1, 'Weak duality bounds all feasible plans by the dual value of 18. The witness attains it. Other witnesses can still tie.'),
  question('sensitivity', 'A reported marginal benefit is 2 points per hour for up to 3 added hours. How many extra points does a 2 h addition give in this regime?',
    ['1 point', '3 points', '4 points'], 2, 'Multiply the marginal benefit by the hour change. The 2 h change is inside the stated range.'),
  question('integer-models', 'With q ≥ 0 and binary z, which condition permits throughput q only when a depot opens and caps it at 9?',
    ['q ≤ 9z', 'q ≥ 9z', 'q ≤ 9 + z'], 0, 'When z is zero the upper bound is zero. When z is one the depot can ship any allowed amount up to 9.'),
  question('branch-and-bound', 'A minimisation search has incumbent 42 and lower bound 39. Which interval is certified to contain the minimum?',
    ['[42, 45]', '[39, 42]', '[39, 45]'], 1, 'The incumbent supplies an upper bound for minimisation. The relaxation supplies a valid lower bound.'),
  question('constraint-programming', 'An optimisation run returns UNKNOWN without an assignment. Which conclusion is justified?',
    ['The run proved the objective is unbounded', 'The run ruled out all candidate assignments', 'The run has neither a witness nor a proof'], 2, 'A budget limit can stop the search before either kind of evidence is found.'),
  question('network-flow', 'A verified S–T flow delivers 12 t/h. Which added fact proves it is maximum?',
    ['An S–T cut has total forward capacity 12 t/h', 'The sink has 18 t/h total inbound capacity', 'Every node satisfies its flow balance'], 0, 'Any feasible throughput is bounded by the cut capacity, and the witness matches it.'),
  question('transport-assignment', 'Two stores hold 4 and 5 tonnes. Two markets require 6 and 4 tonnes. There is no shortage variable or extra source. What is the model status?',
    ['Feasible because each market can use two stores', 'Infeasible because total supply is below demand', 'Unbounded because the shipments are continuous'], 1, 'There are 9 tonnes of supply and 10 tonnes of required delivery. Summing the balance rows rules out feasibility.'),
  question('routing', 'Every required node has one inbound and one outbound selected arc. The arcs form two separate loops. Which condition is still missing?',
    ['A per-node degree rule', 'A nonnegative cost rule', 'A rule excluding disconnected subtours'], 2, 'The degree conditions allow a cycle cover. Each nonempty proper subset must have a selected arc leaving it for a single tour.'),
  question('resource-scheduling', 'Two rooms hold three nonpreemptive jobs taking 4, 3 and 2 hours. The 4 h job must precede the 3 h job. What do the precedence and workload bounds jointly establish?',
    ['Makespan is at least 7 h', 'Makespan is at least 5 h', 'Makespan is at most 7 h'], 0, 'The workload bound is 5 h after rounding up, and the precedence chain takes 7 h. Their maximum is a lower bound.'),
  question('tournament-scheduling', 'A league requires one idle slot between matches for each team. Which row enforces this for two consecutive slots?',
    ['At least one appearance by the team across both slots', 'At most one appearance by the team across both slots', 'At most one appearance by the team in each slot separately'], 1, 'The combined cap forbids matches in adjacent slots. Separate caps would still allow one match in each.'),
  question('dynamic-programming', 'A finite-horizon dispatch must finish with 2 kWh stored. What terminal cost represents a hard requirement?',
    ['Charge a small fixed penalty for every terminal state', 'Give zero cost to every terminal state', 'Give zero cost at 2 kWh and infinite cost elsewhere'], 2, 'Infinite cost makes an inadmissible end state impossible to choose for a finite-cost optimum.'),
  question('convexity', 'Which feasible region is convex?',
    ['x² + y² ≤ 4', 'x² + y² ≥ 4', 'x² = 4 with any y'], 0, 'A closed disk is convex. The other regions contain opposite points with a midpoint outside the set.'),
  question('gradient-search', 'A smooth double well has two stationary local minima with different costs. What is the evidence from a run that ends at the higher-cost minimum?',
    ['A proof of global optimality', 'A stationary local candidate', 'A bound excluding the lower-cost basin'], 1, 'The trajectory has settled at a local minimum. Its stationarity alone cannot compete with a distinct feasible point of lower cost.'),
  question('lagrange-kkt', 'For minimisation with g(x) ≤ 0, the candidate has g(x) = −2 and passes KKT. What is its multiplier?',
    ['−2', '2', '0'], 2, 'Complementary slackness requires the product to vanish. Since the row is slack, its multiplier is zero.'),
  question('pareto-tradeoffs', 'Both cost and emissions should be minimised. Which point dominates (5, 6)?',
    ['(5, 5)', '(4, 7)', '(5, 6)'], 0, 'Cost ties and emissions decrease. The second option trades one objective for another, and the third only ties.'),
  question('stochastic-robust', 'Which scenario decision may change after a storm forecast arrives in the two-stage model?',
    ['The reserve bought before the forecast', 'The emergency order made after the forecast', 'The date on which the prior commitment occurred'], 1, 'Recourse uses observed information. An earlier commitment must have the same value across scenarios that were indistinguishable at commitment.'),
  question('queues-monte-carlo', 'An M/M/1 repair desk receives 6 jobs/h and serves at mean rate 8 jobs/h. What is mean time in the system?',
    ['1/8 h', '3/8 h', '1/2 h'], 2, 'The system time is 1/(8 − 6) = 1/2 h and includes average service time of 1/8 h.'),
  question('heuristic-search', 'Which result can a finite annealing run justify on its own after the final feasibility checks?',
    ['A feasible incumbent with recorded cost', 'A global bound from the cooling schedule', 'An optimality proof from repeated seeds'], 0, 'The checked incumbent supplies a witness. Cooling or repeating runs does not bound unexplored feasible alternatives.'),
  question('solver-selection', 'Which tool family directly suits a model with continuous shipments, binary depot decisions and only linear rows?',
    ['Continuous LP with integer restrictions removed', 'Mixed-integer linear programming', 'Unconstrained gradient descent'], 1, 'A linear MIP handles both continuous and binary domains. Dropping the domains gives a bound problem with a different feasible region.'),
  question('model-verification', 'Which test most directly checks operational validity for a new deployment?',
    ['Recompute the linear objective from the witness', 'Check the solver on a known two-variable optimum', 'Compare plans with actual constraints and held-out workload scenarios'], 2, 'Operational validation tests whether the model is credible for its intended decision. The first two checks verify calculations and implementation.'),
];

export const knowledgeChecks = Object.fromEntries(lessonQuestions.map(item => [item.lessonId, {
  id: item.lessonId + '-check',
  title: 'Check your understanding',
  questions: [item],
}]));

const unitQuestions = {
  'decision-models': [
    question('formulation', 'Jobs use 2 h of setup plus 1 h per repair each shift, even for a shift with zero repairs. What does a 6 h capacity mean?',
      ['A repair uses up to 6 h', 'At most 4 repairs fit the shift', 'At most 6 repairs fit the shift'], 1, 'The setup is fixed under the given rule. The remaining 4 h permit four one-hour repairs.'),
    question('feasibility', 'You find four repairs fit, but you also need at least five. What extra evidence settles feasibility?',
      ['A proof that all plans are limited to four', 'A matching objective from another four-repair plan', 'An improvement in the score per repair'], 0, 'The new witness still fails demand. A capacity argument covering all plans rules out a feasible fifth repair.'),
  ],
  'linear-optimization': [
    question('duality', 'Maximise 3x + 2y with 2x + y ≤ 8 and x + 2y ≤ 10. Prices 4/3 and 1/3 give an upper bound of 14. Which plan certifies that score?',
      ['(4, 0)', '(0, 5)', '(2, 4)'], 2, 'The plan (2, 4) makes both rows tight and scores 14. The other choices score 12 and 10.'),
    question('sensitivity', 'At (2, 4), the instrument-hour limit rises from 10 to 11. The same basis stays feasible. What is the objective gain?',
      ['1/3 point', '2/3 point', '4/3 points'], 0, 'The second row price is 1/3 point per instrument-hour. For a single hour within its valid range the gain is 1/3.'),
  ],
  'discrete-decisions': [
    question('integer-models', 'A cost model uses a 6-credit binary activation. Demand is 2 units, and the activated capacity is 4. What bound follows from the relaxed activation alone?',
      ['An upper bound of 3 credits', 'A lower bound of 3 credits', 'A lower bound of 6 credits'], 1, 'The relaxed activation can be 1/2 to supply 2 units, giving 3. Full activation in the original model costs 6.'),
    question('branch-and-bound', 'The only remaining branch of the cost model has lower bound 6, and a checked incumbent costs 6. What does this mean?',
      ['The branch can still improve the incumbent', 'The incumbent proves both uniqueness and robustness', 'The branch cannot improve the incumbent'], 2, 'The best possible cost in the open branch is at least 6. This proves the incumbent’s optimal value when every other branch has closed.'),
  ],
  'networks-logistics': [
    question('network-flow', 'Two stores can jointly ship 9 t/h but the only arcs entering the market together allow 7 t/h. What maximum can you certify without a witness?',
      ['An upper bound of 7 t/h', 'An optimum of 7 t/h', 'A lower bound of 9 t/h'], 0, 'The incoming cut bounds every feasible flow. Reaching it requires a compatible flow assignment.'),
    question('routing', 'Customers have fixed delivery windows, and a single truck can carry their total demand. What remains before dispatch?',
      ['Only the arc capacities are needed', 'A depot-connected route satisfying time windows', 'A second shipment optimum of the same cost'], 1, 'Aggregate tonnage does not produce a visit order or arrival times. A route witness must check both.'),
  ],
  'time-scheduling': [
    question('resource-scheduling', 'Two parallel rooms can finish jobs in 5 h, but every job needs the same technician throughout and durations total 7 h. Which lower bound now applies?',
      ['3.5 h from room utilisation', '5 h from the existing witness', '7 h from technician workload'], 2, 'The technician can cover only one job at any time. Its workload gives the stronger bound.'),
    question('dynamic-programming', 'A scheduling policy caps the number of times a machine can switch idle to active. Which state addition keeps the remaining actions well defined?',
      ['The current mode and remaining allowed switches', 'The names of the already completed tasks only', 'The last objective value and the initial machine price'], 0, 'Whether a switch is needed depends on current mode. Whether it is allowed depends on the remaining budget.'),
  ],
  'continuous-decisions': [
    question('convexity', 'An engineer keeps a strictly convex objective but adds a binary design decision. Which claim about a local minimum still follows from the original convexity argument?',
      ['It must be the unique global optimum', 'The line-segment proof no longer applies', 'A zero gradient would prove it global'], 1, 'The proof uses feasible line segments. Binary variables can break precisely that assumption.'),
    question('lagrange-kkt', 'For min x² with x ≥ 2, written 2 − x ≤ 0, which pair satisfies KKT?',
      ['x = 0 and λ = 0', 'x = 2 and λ = 0', 'x = 2 and λ = 4'], 2, 'At x = 2, feasibility and complementary slackness hold. Stationarity requires 2x − λ = 0, so λ = 4.'),
  ],
  'tradeoffs-uncertainty': [
    question('pareto-tradeoffs', 'Two verified plans have (cost, worst-case shortage) of (7, 2) and (9, 0). The agreement requires zero shortage. Which plan meets the modelled decision rule?',
      ['The 9-credit plan only', 'The 7-credit plan only', 'Both plans if shortages are weighted positively'], 0, 'Treat the zero-shortage requirement as a hard cap. A low weighted score cannot compensate for a violation.'),
    question('queues-monte-carlo', 'Two staffing policies share the same sampled arrivals in a Monte Carlo comparison. What should you use as a sample for uncertainty in their mean difference?',
      ['Every consecutive job regardless of run', 'One difference per independent paired replication', 'A single run with the best result from each policy'], 1, 'Pairing reduces common variation. Independent replications provide defensible observations of the paired difference.'),
  ],
  'optimization-practice': [
    question('solver-selection', 'After a 10 s MIP limit, you have a verified 105-credit plan and a valid 100-credit lower bound. Which report is correct?',
      ['Optimal at 105, with an unused bound of 100', 'Optimal at 100, with a spare witness at 105', 'Feasible at 105, with bound 100 and gap 5'], 2, 'A feasible plan and a lower bound bracket the minimum. The unclosed gap should be reported with the limit.'),
    question('model-verification', 'The 5-credit gap is acceptable but the first trip exceeds axle load because axle load was omitted. What should happen?',
      ['Add and validate the constraint, then rerun and verify the new plan', 'Accept the plan because it fits the objective-gap tolerance', 'Increase the search budget with the same constraints'], 0, 'A mathematically valid loose optimum under an incomplete model does not meet an operational requirement. Model the load before selecting a plan.'),
  ],
};

export function unitAssessment(id, title) {
  return {
    id: id + '-assessment',
    title: 'Apply ' + title.toLowerCase(),
    description: 'Use the same evidence across two related decisions.',
    questions: unitQuestions[id],
  };
}

export const capstone = {
  id: 'workshop-dispatch-capstone',
  title: 'Capstone · Schedule a municipal repair workshop',
  description: 'Prepare an auditable recommendation. The score checks interpretation, and the criteria guide review of your schedule and evidence record.',
  task: [
    'A municipal workshop wants to finish three maintenance jobs as early as possible. Use the same jobs as the [scheduling lab](#course/optimization-operations-research/resource-scheduling). Work starts at hour 0 and normal closing is hour 7. Starts occur on whole hours. Each job is nonpreemptive and occupies one identical room and one qualified technician throughout. A job ending at hour 3 frees its room and technician for another job starting at hour 3.',
    '',
    '| Job | Duration | Release | Requirement |',
    '| --- | --- | --- | --- |',
    ...jobs.map(({ id, name, duration }) =>
      `| ${id} · ${name} | ${duration} h | 0 | ${id === 'C' ? 'A must finish first' : 'None'} |`),
    '',
    '| Technician | Qualified jobs | Normal availability | Disrupted availability |',
    '| --- | --- | --- | --- |',
    '| Imani | A and C | Hours 0–7 | Hours 0–5 |',
    '| Jules | B | Hours 0–7 | Hours 4–5, with optional overtime to hour 6 |',
    '',
    'Both technicians can work in either room. Availability ends at the stated hour and allows a job to finish exactly then.',
    '',
    '1. **Normal plan.** Find the earliest finish with two rooms and with one. You can use the lab for the room-only model, enumerate by hand, or use a solver. Assign a technician to every job and check the lab or solver witness against the roster. Compare the two plans at 20 credits per hour saved and a charge of 50 credits per shift for the second room.',
    '2. **Disruption.** For this exercise assume both rooms were booked before the disruption was known, so the booking charge is already committed. Just before dispatch, learn that the spare for B arrives at hour 4 and regular access to both rooms ends at hour 5. Show whether a schedule exists under regular access. Management needs all three jobs complete by hour 6. It can extend room 2 and Jules’s shift to hour 6 for 15 credits each, or send B to a qualified contractor on release for 45 credits. The contractor uses no workshop room or staff time and commits to completing the same two-hour job offsite by hour 6. Choose the least incremental cost that meets the new deadline. Show which paid actions are needed and why a cheaper permitted option cannot work.',
    '3. **Decision brief.** Record starts, finishes, room and technician assignments (or the offsite handoff), checks for all rows, and a bound or infeasibility proof for each claim. State which decisions were fixed before the disruption and which could change after the announcement. Give one validation check that could reverse your recommendation, such as whether Jules and room 2 can both cover the full final hour. Record the method and, if you used a solver, its version, budget and status. Explain which evidence would remain usable if the run stopped early.',
  ].join('\n'),
  criteria: [
    'State starts, ends, release times, precedence, room capacity, technician qualifications and availability, and the deadline. Recompute makespan in hours from the assignments.',
    'Check the normal two-room and one-room witnesses against the roster and show why neither can finish earlier. Price the difference in makespan and the extra room.',
    'Use the release and duration of B to prove the hour-5 case infeasible. Under the hour-6 requirement, give a feasible recourse witness with total incremental cost. Establish a cost bound by checking regular access, individual extensions, paired extensions and the contractor.',
    'Record the decision timing, method and any search limits. Identify an operational assumption to verify and say what you would do if it failed.',
  ],
  questions: [
    question('resource-scheduling', 'What is the optimal makespan in the two-room base case?',
      ['4 h', '5 h', '7 h'], 1, 'Schedule A and B at hour 0 and C at hour 3. The A→C chain proves that finishing before 5 h is impossible.'),
    question('branch-and-bound', 'A limited one-room search finds a valid schedule finishing in 7 h. The workload lower bound is 7 h. What follows?',
      ['The feasible schedule is globally optimal for the model', 'The gap is unknown until all tuples are tried', 'The search proved an objective below 7 h'], 0, 'The witness and the global lower bound match, so further enumeration is unnecessary for the optimum claim.'),
    question('constraint-programming', 'What proves infeasibility in the disruption case with B released at hour 4 and closure at hour 5?',
      ['The precedence chain uses both rooms', 'A limited search returns no witness', 'B cannot finish sooner than hour 6'], 2, 'B takes two hours after its release, so the hard deadline is violated regardless of other resource assignments.'),
    question('pareto-tradeoffs', 'At 20 credits per hour saved and a charge of 50 credits for the second room, what is the net benefit of opening that room in the base case?',
      ['30 credits', '−10 credits', '10 credits'], 1, 'The two hours saved are worth 40 credits. Subtract the 50 credit charge to get −10. A hard deadline could change the allowed decision, regardless of net benefit.'),
    question('model-verification', 'What roster finding would invalidate the two-room parallel witness even if it passes the room-capacity check?',
      ['Only one technician may supervise any job', 'Both rooms use the same wall clock', 'The closing time is recorded in minutes'], 0, 'A shared technician is a separate resource and the proposed overlaps would exceed its availability. Check the roster and add its capacity to the model.'),
  ],
};
