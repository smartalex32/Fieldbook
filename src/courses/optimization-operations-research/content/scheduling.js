import { cpSat, jobShop, orLecture } from './sources.js';

const math = String.raw;

export const scheduling = [
  {
    id: 'resource-scheduling',
    title: 'Schedule work with precedence and shared resources',
    summary: 'Build a workshop schedule and compare its makespan with the best available lower bound.',
    outcome: 'Check release times, precedence, concurrent room use and makespan for a nonpreemptive schedule.',
    prerequisites: ['constraint-programming'],
    intuition: 'Set up a room before calibrating a machine. Can someone inspect a spare at the same time?',
    mainFigure: 'room-bars',
    figureAfter: 'Jobs occupy intervals',
    conceptFigures: {
      'Lower bounds make a schedule more informative': 'room-bound',
    },
    concepts: [
      { title: 'Jobs occupy intervals', text: math`A job ending at hour three frees its room immediately. The next job can start at three. Choose a start time $s_i$ for job $i$ with duration $d_i$. Its interval is $[s_i,s_i+d_i)$, including the start and excluding the end. Each job is **nonpreemptive**, meaning it runs without interruption. Require $s_i\ge r_i$ for release time $r_i$ and $s_i+d_i\le H$ for a common deadline $H$. A precedence edge $i\to j$ imposes $s_i+d_i\le s_j$. The **makespan** $C_{\max}$ is the latest finish, measured from time zero.` },
      { title: 'A schedule needs independent resource checks', text: 'For one room, constrain intervals to have no overlap. For several interchangeable rooms, count the number active at each time. For people with different credentials, choose an assignment per job and check each person’s availability. Every feasible schedule respects its resource limits, including concurrent jobs that have no precedence relation.' },
      { title: 'Lower bounds make a schedule more informative', text: math`If $m$ identical rooms exist and time is an integer number of hours, then $C_{\max}\ge\lceil\sum_i d_i/m\rceil$. A chain of mandatory tasks adds its durations as another lower bound, and each $r_i+d_i$ is a lower bound. Take the maximum of these. A schedule matching it is optimal. A schedule above it may be optimal, but the lower bound has not settled the question.` },
    ],
    examples: [
      { title: 'Schedule three jobs by hand', text: 'Setup A takes 3 hours, independent job B takes 2 hours, and calibration C takes 2 hours after A. With two rooms and B released at hour 0, run A and B at 0, then C at 3. The makespan is 5 hours. The A→C chain already requires 5 hours, so no two-room schedule finishes earlier. With one room the total of 7 hours gives a larger lower bound, achieved by A, B, C in that order.' },
      {
        title: 'Reproduce the two-room case with OR-Tools 9.12',
        text: [
          'For this optional example, use the [Python 3.12 environment from the first solver example](#course/optimization-operations-research/linear-solvers). Run `python -m pip install ortools==9.12.4544`, save the code as `workshop.py`, and run `python workshop.py`.',
          '',
          'Use cumulative capacity with demand one per job. The expected result is a 5 h makespan and a 5 h bound. This snippet reports the bound with the feasible objective so you can compare them.',
          '```python',
          'from ortools.sat.python import cp_model',
          '',
          'model = cp_model.CpModel()',
          'durations = [3, 2, 2]',
          'starts = [model.new_int_var(0, 7, f"s{i}") for i in range(3)]',
          'ends = [model.new_int_var(0, 7, f"e{i}") for i in range(3)]',
          'jobs = [model.new_interval_var(s, d, e, f"job{i}")',
          '        for i, (s, d, e) in enumerate(zip(starts, durations, ends))]',
          'model.add(starts[2] >= ends[0])',
          'model.add_cumulative(jobs, [1, 1, 1], 2)',
          'finish = model.new_int_var(0, 7, "finish")',
          'model.add_max_equality(finish, ends)',
          'model.minimize(finish)',
          'solver = cp_model.CpSolver()',
          'solver.parameters.max_time_in_seconds = 2.0',
          'status = solver.solve(model)',
          'print(solver.status_name(status))',
          'if status in (cp_model.FEASIBLE, cp_model.OPTIMAL):',
          '    print([solver.value(s) for s in starts],',
          '          solver.value(finish), solver.best_objective_bound)',
          '```',
        ].join('\n'),
      },
    ],
    questions: [{ prompt: 'With two rooms and B released at hour 4, what is the earliest finish for the schedule in the worked example?', answer: 'B cannot finish before 4 + 2 = 6. Schedule A at 0, C at 3 in the first room and B at 4 in the second. The feasible makespan is 6, matching the lower bound.' }],
    lab: 'schedule-search',
    labPrompt: 'Remove one room, then restore it. Delay B until hour 4 and reduce the deadline to 5. Restore the deadline to 7, then set the budget to 10 candidates. What can the search prove?',
    labModelNote: 'One start combination gives a whole start hour for each of A, B and C. The search counts only combinations within release and deadline limits. Each job uses one room and the rooms are interchangeable. Several schedules can share the earliest finish. The search keeps the first one it finds, so B may start later than in the example.',
    sources: [jobShop, cpSat],
  },
  {
    id: 'tournament-scheduling',
    intuition: 'Four teams share two courts. A team that plays now must sit out the next period. What happens when both courts close for one period?',
    title: 'Schedule a tournament with venue and rest constraints',
    summary: 'Assign matches to periods and courts, then check fairness against a written rule.',
    outcome: 'Build and verify a small round robin including a venue blackout and a rest requirement.',
    prerequisites: ['resource-scheduling'],
    mainFigure: 'pair-wheel',
    figureAfter: 'Separate match coverage from resource rules',
    conceptFigures: {
      'Encode rest in the time windows': 'court-rest',
    },
    lab: 'court-rests',
    labOptions: { mode: 'court-rests' },
    labPrompt: 'Reopen both courts for period 3. Why would finishing all three rounds by period 4 still break the rest rule?',
    labModelNote: 'The three rounds keep the same pairings. Both courts run together and everyone rests between rounds.',
    concepts: [
      { title: 'Separate match coverage from resource rules', text: math`A round robin requires one match per unordered team pair. For teams $i,j$, period $t$ and court $r$, let $x_{ijtr}$ equal one when that pair plays in that slot. Sum over $t,r$ to require exactly one match per pair. For each team and period sum its incident matches across courts and require at most one. For each court and period cap all matches at one. Remove variables for blackout times, or set them equal to zero.` },
      { title: 'Encode rest in the time windows', text: 'When matches use equal-duration slots and a team needs at least one full slot off, bound its appearances in every pair of consecutive slots by one. This includes the pairs around a venue blackout. For variable durations, compare end and start times using the actual rest interval. Define whether a cancelled or moved match changes the rule.' },
      { title: 'Optimise a measurable service goal', text: 'Stakeholders might care about the latest finish, unequal waits or total court rental. Model the non-negotiable rules first. Minimising makespan tends to cluster activity, which can conflict with broadcast spacing or venue staffing. A plan should be readable as a calendar and as per-team lists of opponents and gaps.' },
    ],
    examples: [{ title: 'Four teams and a binding venue blackout', text: 'With both courts open, put AB and CD in period 1, AC and BD in period 3, and AD and BC in period 5. Each pair appears once and each team has a full period off between matches. Now close both courts in period 3. To finish by period 5, each team would have to play exactly in periods 1, 3 and 5, the only three nonadjacent slots available within that horizon. The blackout therefore requires a finish at period 6 or later. Move the three rounds to periods 1, 4 and 6 using the same pairs and one court per match. This respects the blackout and rest and achieves the lower bound of period 6.' }],
    questions: [{ prompt: 'Suppose only one court closes in period 3. Can the tournament still finish by period 5?', answer: 'Each team would still have to play in period 3 to finish three matches by period 5. That requires two matches in that period. One court can host only one, so period 5 is impossible. The rounds in periods 1, 4 and 6 remain feasible.' }],
    sources: [cpSat, jobShop, orLecture(11, '5–9', 'binary constraints')],
  },
  {
    id: 'dynamic-programming',
    intuition: 'Energy is cheaper now than it will be later. To decide whether to charge a store now, ask what each possible charge level would let you do in the final hour.',
    title: 'Optimise storage dispatch with dynamic programming',
    summary: 'Carry the right state forward and compute the best continuation backward.',
    outcome: 'Use a terminal condition and the Bellman recursion to select a storage action.',
    prerequisites: ['formulation', 'resource-scheduling'],
    mainFigure: 'battery-states',
    figureAfter: 'A state retains the information needed later',
    conceptFigures: {
      'Work backward from the terminal condition': 'tariff-tree',
    },
    lab: 'store-tariff',
    labOptions: { mode: 'store-tariff' },
    labPrompt: 'Raise the first price to 4, then 5 credits per kilowatt-hour. If the later price rose from 4 to 6, how would that change the cheaper path at each setting?',
    labModelNote: 'The store starts and ends empty. It holds 1 kWh without losses. Demand in the last hour is 1 kWh.',
    concepts: [
      { title: 'A state retains the information needed later', text: 'A **state** keeps just the facts from earlier decisions that affect what you can do next. The hour and energy stored can be enough if the only intertemporal coupling is energy balance. If the rules limit total cycles and also require reserve capacity, keep enough state to decide which future actions are permitted. A too-small state merges cases with different options.' },
      { title: 'Work backward from the terminal condition', text: math`At each hour compare the cost now plus the cheapest way to finish. Write V for the remaining cost. For stage $t$, state $s$ and allowed action $a\in A_t(s)$, let cost be $c_t(s,a)$ and the next state be $T_t(s,a)$. The optimal remaining cost satisfies
$$
V_t(s)=\min_{a\in A_t(s)}\{c_t(s,a)+V_{t+1}(T_t(s,a))\}.
$$
The stage $H$ is the end of the plan, just after the last decision. Set $V_{H}$ from terminal cost or required end state. Impossible terminal states have cost $+\infty$. Store minimising actions as a policy. Each action counts both its immediate cost and the best attainable continuation.` },
      { title: 'Translate power into stored energy', text: math`For a real battery model with time step $\Delta t$ hours, charge and discharge powers $P_c,P_d$ in kW, and efficiencies $\eta_c,\eta_d>0$, the idealised change in kWh is $\Delta t(\eta_c P_c-P_d/\eta_d)$. Power limits and energy limits are separate. If simultaneous charge and discharge is disallowed, encode it in the action set. Continuous idealised dispatch can sometimes be an LP. A discrete state grid creates an approximation and grows quickly with state dimension.` },
    ],
    examples: [{ title: 'Carry 1 kWh into an expensive hour', text: math`An ideal 1 kWh store starts and ends empty. Two 1-hour periods cost 1 and 4 credits/kWh, and the second period has a 1 kWh load. Work backwards.

- At the end, $V_3(\text{empty})=0$.
- In hour 2 we must buy a unit if the store is empty, so $V_2(\text{empty})=4$. With a full store we use that unit instead, so $V_2(\text{full})=0$.
- In hour 1 compare waiting with charging. The cheaper choice costs $V_1(\text{empty})=\min(0+4,1+0)=1$ credit.

The backward calculation values energy by what it can replace later. This toy store has unit efficiency and can exchange up to 1 kW.` }],
    questions: [
      { prompt: 'The store must finish full, and the grid can serve the load and charge the store in one hour. Grid energy costs 1 per kWh in the first period and 4 in the last. What is the cost if a full 1 kWh is charged in the first period and the final 1 kWh load is served from the grid?', answer: 'The early charge costs 1 and the last-period load costs 4, for a total of 5. Using the stored energy for the final load would violate the terminal condition.' },
      { prompt: 'The store must finish full, and the grid can serve the load and charge the store in one hour. Grid energy costs 1 per kWh in the first period and 4 in the last. What is the cost if the full 1 kWh charge waits until the final period with its 1 kWh load?', answer: 'Both kWh cost 4 each, for a total of 8.' },
    ],
    sources: [
      { label: 'Tedrake, Underactuated Robotics, ch. 7 · finite-horizon update', url: 'https://underactuated-r1.csail.mit.edu/dp.html' },
    ],
  },
];
