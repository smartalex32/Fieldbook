import { convexBook, orLecture, scipyLP } from './sources.js';

const math = String.raw;

export const decisionModels = [
  {
    id: 'formulation',
    title: 'Turn an operational decision into a model',
    summary: 'Write a decision sheet for staffing and state what each row of the model promises.',
    outcome: 'Translate a workload allocation into decision variables, an objective and constraints with units.',
    prerequisites: [],
    intuition: 'Which jobs fit into an eight-hour shift? If several plans fit, how should the supervisor rank them?',
    mainFigure: 'shift-choices',
    figureAfter: 'Variables are the choices you control',
    conceptFigures: {
      'Objective and limits have different roles': 'shift-slack',
    },
    concepts: [
      { title: 'Variables are the choices you control', text: math`A **decision variable** stands for a choice. Let $x$ and $y$ be batches of inspection and repair per shift. The shift has two limits. Each number in the first two columns gives the hours used by one batch.

| Hours | Inspection | Repair | Available |
| --- | --- | --- | --- |
| Operator | 2 | 1 | 8 |
| Instrument | 1 | 2 | 8 |

A planning model might allow fractional batches when hours can be pooled. If jobs are indivisible, use integers. Processing times and available hours are input **parameters**. If tomorrow’s capacity is unknown, write down when you learn it and when the commitment is due.` },
      { title: 'Objective and limits have different roles', text: math`A plan is feasible if it meets every limit. A constraint is one such rule. The objective is the quantity you want to increase or reduce. A score of 3 points per inspection batch and 2 per repair batch gives the objective $3x+2y$ in points per shift. The objective ranks feasible plans. For every row of constraints, write the physical meaning. With 2 operator-hours per inspection and 1 per repair, $2x+y\le8$ has operator-hours on both sides. A hard service requirement such as $x+y\ge 3$ needs its own row. A desire to exceed three batches can be a secondary objective.` },
      { title: 'State your assumptions before you optimise', text: 'This model assumes additive processing times and constant value per batch. Fixed setup, a handoff between jobs or a missing qualification could break those assumptions. Hold a units and signs review with the person who runs the shift. Record an existing plan as a baseline and explain which decisions your model leaves to the dispatcher.' },
    ],
    examples: [{ title: 'Check the hours and the score', text: math`The instrument limit is $x+2y\le8$. With nonnegative variables, the plan $(2,2)$ consumes 6 hours of each resource, meets the total of 3 batches and scores 10. The two hours of unused capacity on each resource are its **slack**. Slack on a lower-bound row is measured in the opposite direction, here $2+2-3=1$ batch.` }],
    questions: [
      { prompt: 'A shift plan represents inspections by x and repairs by y. What row expresses “at least one repair”?', answer: 'Use $y\\ge1$.' },
      { prompt: 'A shift plan represents inspections by x and repairs by y. What row expresses “at most three inspections”?', answer: 'Use $x\\le3$.' },
      { prompt: 'A shift plan represents inspections by x and repairs by y. Does the plan (4, 0) meet those added commitments?', answer: 'No. It exceeds the inspection maximum and misses the repair minimum even though it uses only 8 operator-hours and 4 instrument-hours.' },
    ],
    takeaways: 'Start every model with the time window, a domain for each variable, units for every constraint and a named objective.',
    sources: [orLecture(2, '3–19', 'linear model construction'), convexBook('1.1', '1–3', 'mathematical optimization')],
  },
  {
    id: 'feasibility',
    title: 'Feasible plans and optimality claims',
    summary: 'Distinguish a witness, an infeasibility argument and a certificate of optimality.',
    outcome: 'Classify the evidence supplied by a feasible point or a bound.',
    prerequisites: ['formulation'],
    intuition: 'Finding a rota that keeps the workshop open is an achievement. Claiming that it is the best rota requires evidence about every allowed alternative.',
    mainFigure: 'shift-intersection',
    figureAfter: 'Check the whole feasible region',
    conceptFigures: {
      'Unbounded region and unbounded objective': 'open-ray',
    },
    concepts: [
      { title: 'Check the whole feasible region', text: math`A **feasible witness** is one plan that obeys every rule. One failed plan rules out only itself. The picture raises the minimum from three batches to four. In the lab you can set it yourself, starting from zero. The **feasible region** contains every plan that satisfies all the rules at once. For example, a shift plan must fit the hour limits and use allowed amounts of each activity. With continuous $x$ and $y$, each linear inequality admits the line where equality holds and the half-plane on one side. An **infeasible model** has an empty intersection, which requires ruling out every point.` },
      { title: 'Local and global comparisons', text: 'A local minimum is at least as good as every sufficiently close feasible point. A global minimum is at least as good as every feasible point. A local minimum can sit on a boundary or at the bottom of one of several valleys. Either claim compares objective values only at feasible points. A certificate of global optimality can combine a witness and a matching bound on all feasible objective values.' },
      { title: 'Unbounded region and unbounded objective', text: math`The constraint $x\ge0$ leaves an unbounded region. Minimising $x$ over that region gives the global minimum at 0. Maximising $x$ instead gives no finite upper bound. An **unbounded objective** requires feasible points that improve without limit. A solver time limit tells you how a run ended. It takes extra evidence to classify the model.` },
    ],
    examples: [{ title: 'Prove a workload requirement impossible', text: math`Add the two eight-hour capacity inequalities to get $3(x+y)\le16$. Therefore $x+y\le16/3$. A minimum of 6 batches exceeds that bound. This argument covers the whole feasible region, including points omitted by any finite plot.` }],
    questions: [
      { prompt: 'The plan (3, 2) uses 8 operator-hours, 7 instrument-hours, completes 5 batches, and scores 13. Is it feasible if each resource limit is 8 and the minimum total is 5?', answer: 'Yes. Its nonnegative counts and all three constraints are satisfied.' },
      { prompt: 'The plan (3, 2) uses 8 operator-hours, 7 instrument-hours, completes 5 batches, and scores 13. Does its feasibility prove that 13 is the maximum score?', answer: 'No. A bound or complete search is needed to rule out a higher score.' },
    ],
    lab: 'feasible-region',
    labOptions: { mode: 'fit' },
    labPrompt: 'With instrument capacity at 8, set Minimum total to 5 and then 6. Explain the disappearance of points by adding the two capacity rows. Return the minimum to 0 and set Maximum repairs to 0 to create a feasible line.',
    labModelNote: 'All decisions are continuous. Operator capacity stays at 8 hours, so the region is always bounded when it exists. A zero-area line or point can still be feasible.',
    sources: [orLecture(3, '4–29', 'LP geometry'), convexBook('4.1.1', '127–128', 'feasibility and optimality')],
  },
];

export const linearOptimization = [
  {
    id: 'graphical-lp',
    intuition: 'A workshop can split its hours between two kinds of work. Plot the plans that fit both hour limits. Slide a line of equal scores across that region to see where the best plans sit.',
    title: 'Solve a linear program at the corners',
    summary: 'Compare vertices and detect an entire edge of equally good plans.',
    outcome: 'Find an optimum of a bounded two-variable LP by evaluating its feasible vertices.',
    prerequisites: ['feasibility'],
    mainFigure: 'shift-contours',
    figureAfter: 'Move a contour across the region',
    conceptFigures: {
      'Intersections need checks': 'false-corner',
    },
    concepts: [
      { title: 'LP assumptions', text: math`A **linear programme** (LP) has continuous decisions and linear equalities or inequalities, with a linear objective. A constant term does not alter the ranking. A cap on $xy$ or a charge triggered by $x>0$ takes extra modelling and cannot simply be sent as an LP row. For a bounded nonempty polygon there is at least one optimal vertex, including when an entire edge ties.` },
      { title: 'Move a contour across the region', text: math`For this shift, drop the minimum to zero. A contour joins plans with the same score. Each line $3x+2y=k$ contains allocations with equal score. Increase $k$ until the line last touches the polygon. Any point inside the polygon is a weighted average of vertices, with weights nonnegative and summing to one. Its linear score is the same weighted average of their scores, so it cannot beat the best vertex. When the last contour coincides with a whole edge, all points on that edge tie.` },
      { title: 'Intersections need checks', text: 'Solve pairs of boundary equations, including the axes, then substitute each intersection into every inequality. Parallel rows may produce a strip or an empty intersection. Coincident boundaries can give repeated corner coordinates. In this graphical procedure, boundedness matters. For a general LP ask for a solver status and investigate unboundedness separately.' },
    ],
    examples: [{ title: 'Workload mix with no minimum total', text: math`The lines $2x+y=8$ and $x+2y=8$ intersect at $(8/3,8/3)$. The other feasible vertices are $(0,0),(4,0),(0,4)$, with scores 0, 12 and 8. The intersection scores $40/3$ points, so it wins. The crossing of $x+2y=8$ with $y=0$ produces $(8,0)$, which is outside the operator limit.` }],
    questions: [
      { prompt: 'The worked model changes its objective to 2x + y. What is an upper bound on its optimal value?', answer: 'The operator row is $2x+y\\le8$, bounding every feasible plan\'s objective by 8.' },
      { prompt: 'In the worked model with objective 2x + y, is (4, 0) the unique optimal plan?', answer: 'No. The point $(8/3,8/3)$ is also feasible and reaches 8, the bound from the operator row. Every point of the segment joining the two plans also scores 8.' },
    ],
    lab: 'feasible-region',
    labPrompt: 'Move the Value of one inspection batch from 3 to 4 while the value of repairs stays at 2. Inspect the optimal edge.',
    labModelNote: 'The highlighted contour uses the best vertex score. Tied vertices represent all endpoints of the optimal face in this two-dimensional model.',
    sources: [orLecture(3, '8–29', 'corner points and optimality'), convexBook('4.3', '146–148', 'linear programming')],
  },
  {
    id: 'linear-solvers',
    intuition: 'The workshop’s best plan lies along the edge of its allowed region. One method walks from corner to corner. Another stays inside the region as it approaches the edge.',
    title: 'Simplex, interior-point methods and solver results',
    summary: 'Follow a simplex pivot and a barrier step, then solve a small allocation in SciPy.',
    outcome: 'Explain how simplex and interior-point search differ and check the solution returned by an LP solver.',
    prerequisites: ['graphical-lp'],
    mainFigure: 'first-pivot',
    figureAfter: 'A simplex pivot swaps basic variables',
    conceptFigures: {
      'Make a second pivot along the operator boundary': 'linear-solvers',
      'Interior methods approach the boundary': 'barrier-path',
    },
    concepts: [
      { title: 'A simplex pivot swaps basic variables', text: math`Spend spare hours on inspections until the first resource runs out. The move to this new corner is called a pivot. Write $2x+y+s_1=8$ and $x+2y+s_2=8$ with nonnegative slack variables $s_1,s_2$. Initially $x=y=0$ and the slacks form a **basis**, the columns used to solve for basic variables. Bring $x$ into the basis because increasing it improves the score. Keeping $y=0$, $s_1$ reaches zero first at $x=4$, so $s_1$ leaves. This **pivot** moves to an adjacent vertex. Degenerate pivots can change the basis while the point stays put. When initial slacks fail to supply a feasible basis, a phase I problem can use artificial variables to find one or show infeasibility.` },
      { title: 'Make a second pivot along the operator boundary', text: math`At $(4,0)$ the first slack $s_1=0$. Stay on that edge by substituting $x=4-y/2$ into the score $3x+2y=12+y/2$. Raising $y$ improves the score, so **$y$ enters**. The second slack becomes $s_2=8-x-2y=4-3y/2$. It reaches zero at $y=8/3$ while $x=8/3$ is still positive, so **$s_2$ leaves**. The new vertex scores $40/3$, and both resources are fully used. The diagram marks each enter/leave pair on the same feasible region. The [dual-bound proof](#course/optimization-operations-research/duality) certifies the best value independently.` },
      { title: 'Interior methods approach the boundary', text: math`Add a penalty that grows as a limit gets close, then slowly weaken it. To minimise cost, add a **log barrier** $-\tau\log(s)$ for each positive slack $s$. Measure each slack in units of its own scale so the logarithm takes a number without units. The weight $\tau$ has the same units as cost. For example, minimising $-x-\tau\log(1-x)$ for $0\le x<1$ and $0<\tau<1$ gives $x=1-\tau$. As the weight falls, the answer moves towards 1.

For the workshop, minimise the negative score plus a penalty for each of $x,y,s_1,s_2$. Measure the first two in batches and the last two in hours. The dots below show where the balance changes as we weaken all four penalties.` },
      { title: 'Treat a solver report as evidence', text: 'SciPy calls HiGHS dual simplex with highs-ds and an interior-point method with highs-ipm. Presolve may simplify the model first. Distinguish optimal within tolerances, iteration or time limit, infeasible, unbounded and numerical difficulties. Record the method, limit and returned status. Check the original inequalities, objective and reported tolerances before using the result.' },
    ],
    examples: [{
      title: 'Solve the mix with SciPy 1.15.3',
      text: [
        'Running the Python examples is optional. You can use the displayed results, the hand calculations and the browser labs throughout the course. To run the snippets, install Python 3.12 and create a virtual environment. Use the versioned interpreter command for your platform.',
        '~~~sh',
        'python3.12 -m venv .venv',
        'source .venv/bin/activate',
        'python -m pip install numpy==2.2.6 scipy==1.15.3',
        '~~~',
        'On Windows, create the environment with `py -3.12 -m venv .venv` and activate it in PowerShell with `.\\.venv\\Scripts\\Activate.ps1`, or use `.\\.venv\\Scripts\\python.exe` wherever the example calls `python`. The later lessons give the extra package pins for their own snippets.',
        '',
        'Save the code as `workload_mix.py` and run `python workload_mix.py` in the environment.',
        '',
        'SciPy minimises, so negate both coefficients. The known optimum is about (2.667, 2.667) with value 13.333 points. Both resource residuals are zero within floating-point precision. The last pair, about (1.333, 0.333), gives the extra points for one more operator-hour or one more instrument-hour respectively. The next lesson explains why.',
        '```python',
        'import numpy as np',
        'from scipy.optimize import linprog',
        '',
        'A = np.array([[2, 1], [1, 2]])',
        'b = np.array([8, 8])',
        'result = linprog([-3, -2], A_ub=A, b_ub=b,',
        '                 method="highs-ds", options={"time_limit": 2.0})',
        'print(result.status, result.message)',
        'if result.success:',
        '    assert np.all(A @ result.x <= b + 1e-8)',
        '    assert np.all(result.x >= -1e-8)',
        '    print(result.x, -result.fun, -result.ineqlin.marginals)',
        '```',
      ].join('\n'),
    }],
    questions: [
      { prompt: 'The instrument limit drops to 7 h and the first simplex pivot remains at (4, 0) in the worked model. What variable enters in the second pivot?', answer: 'Along the operator edge $x=4-y/2$, the objective increases by 0.5 point per additional unit of y, so y enters.' },
      { prompt: 'The instrument limit drops to 7 h and the first simplex pivot remains at (4, 0) in the worked model. What variable leaves in the second pivot?', answer: 'The instrument slack $s_2=7-x-2y=3-1.5y$ hits zero at $y=2$ while x remains positive, so $s_2$ leaves.' },
      { prompt: 'The instrument limit drops to 7 h and the first simplex pivot remains at (4, 0) in the worked model. At what plan does the second pivot stop?', answer: 'The instrument constraint binds at $y=2$. Along the operator edge that gives $x=4-2/2=3$, so the plan is (3, 2).' }, { prompt: 'At x = 4 and y = 0, raise y by one while staying on 2x + y = 8. Is this an improving move?', answer: 'Keeping the row tight moves x to 3.5. Resource use on the other row is 5.5, within 8. The score rises from 12 to 12.5. Continue along the edge only as far as the next boundary allows.' },
    ],
    sources: [orLecture(4, '29–40', 'simplex pivots'), orLecture(5, '5–20', 'ratio test and artificial variables'), orLecture(9, '5–7', 'slack and artificial variables'), convexBook('11.2.1', '562–564', 'logarithmic barriers'), scipyLP],
  },
  {
    id: 'duality',
    intuition: 'A manager wants proof that no other shift earns more. Can a price for each hour put a ceiling on every possible score?',
    title: 'Prove optimality with a dual bound',
    relevance: 'This step uses matrices and transposes. Review [Matrices and coupled equations](#course/applied-engineering-mathematics/matrix-models) or bring equivalent skills.',
    summary: 'Build an upper bound by pricing the resources a plan consumes.',
    outcome: 'Construct a dual feasible price vector that certifies the optimum of a maximisation LP.',
    prerequisites: ['graphical-lp'],
    mainFigure: 'price-cover',
    figureAfter: 'Build a bound from nonnegative prices',
    conceptFigures: {
      'Equality of bounds is a certificate': 'matched-bound',
    },
    concepts: [
      { title: 'Build a bound from nonnegative prices', text: math`An inspection uses two operator-hours and one instrument-hour. Price those hours at 3 points or more so the bill covers the reward. With nonnegative hourly prices $p_1$ and $p_2$, this means $2p_1+p_2\ge3$. A repair needs $p_1+2p_2\ge2$. Even if we use every hour, the bill is only $8p_1+8p_2$. That gives a ceiling on the score.

In matrix form the rewards are $c=(3,2)$, the available hours are $b=(8,8)$ and the rows of $A$ are $(2,1)$ and $(1,2)$. Now $x$ stands for the pair of batch quantities. For $\max c^Tx$ subject to $Ax\le b,x\ge0$, choose a nonnegative vector of row prices $p$. If $A^Tp\ge c$, each activity’s priced resource use covers its objective contribution. Then every feasible value obeys $c^Tx\le p^TAx\le p^Tb$. The original linear program (LP), called the **primal**, chooses how much of each activity to do. The **dual** chooses prices to find the smallest valid upper bound, $p^Tb$. For this maximisation formulation the dual supplies an upper bound.` },
      { title: 'Equality of bounds is a certificate', text: '**Weak duality** says that any allowed set of prices bounds the score of any allowed plan. LP strong duality guarantees matching optimal values when an optimum is finite and attained. To check a certificate independently, verify both vectors satisfy their own constraints and compare objectives. A solver’s floating-point record needs residuals and a chosen comparison tolerance.' },
      { title: 'Complementary slackness explains the match', text: math`For the two inequalities bounding the objective to be equalities, every term in $p^T(b-Ax)$ and $(A^Tp-c)^T x$ must vanish. Thus a resource with positive price is tight. An activity with positive output has price coverage exactly equal to its contribution. Tight rows can also have zero prices, for example when another row already enforces the same limit.` },
    ],
    examples: [{ title: 'Price operator-hours and instrument-hours', text: math`At $(8/3,8/3)$ both activities are positive. Price coverage gives $2p_1+p_2=3$ and $p_1+2p_2=2$. The solution $(4/3,1/3)$ is nonnegative, in points per resource-hour. Its bill is $8(4/3)+8(1/3)=40/3$ points, matching the feasible mix’s score. The match proves that every other mix scores at most $40/3$.` }],
    questions: [{ prompt: 'Do prices (2, 0) certify that the mix scoring 40/3 is best?', answer: math`They are dual feasible because coverage is $(4,2)\ge(3,2)$. The bill is 16 points. It provides a valid upper bound with an unresolved gap of $16-40/3=8/3$. A tighter price vector closes the gap.` }],
    takeaways: 'A matching price vector certifies the current mix. In [Read shadow prices within their range](#course/optimization-operations-research/sensitivity), reuse those prices to value two more instrument-hours and check where that prediction stops holding.',
    sources: [convexBook('5.2', '223–227', 'dual bounds and LP duality'), convexBook('5.5.2', '242–243', 'complementary slackness'), orLecture(6, '24–27', 'resource pricing')],
  },
  {
    id: 'sensitivity',
    intuition: 'The workshop can buy two more instrument-hours. Work out what one extra hour is worth now and when another resource starts to limit the gain.',
    title: 'Read shadow prices within their range',
    summary: 'Estimate the value of a small capacity change and identify when the active constraints change.',
    outcome: 'Use an LP shadow price with its unit, direction and valid range.',
    prerequisites: ['duality', 'linear-solvers'],
    mainFigure: 'extra-hours',
    figureAfter: 'A shadow price is a marginal value',
    conceptFigures: {
      'Find basis breakpoints': 'price-knee',
    },
    concepts: [
      { title: 'A shadow price is a marginal value', text: math`The value of an extra hour lasts only until the active limits change. Active means there is no room left in the rule. A **shadow price** measures how the optimum changes per unit change in a right-hand-side limit, with other inputs fixed and within the current local regime. In the [dual bound lesson](#course/optimization-operations-research/duality), the optimal row prices were $(4/3,1/3)$ in points per operator-hour and per instrument-hour, respectively. These prices are the slopes of the optimal value while the same basis remains feasible. Changing the resource limits leaves the dual price constraints unchanged. SciPy reports slopes for its minimisation objective, so negate them when reporting the benefit for this maximisation.` },
      { title: 'Find basis breakpoints', text: math`Set instrument hours to $b_2$ and retain 8 operator-hours. With both limits binding, solve $2x+y=8$ for $y=8-2x$. Substitute into $x+2y=b_2$ to get $16-3x=b_2$. Thus $x=(16-b_2)/3$ and $y=(2b_2-8)/3$ in batches. At the lower endpoint $b_2=4$, $y=0$ and $x=4$. At the upper endpoint $b_2=16$, $x=0$ and $y=8$. Both are nonnegative only on the interval $[4,16]$ hours for this basis. In that range the mix scores $(32+b_2)/3$ points and the dual bill $8(4/3)+b_2(1/3)$ matches it. Above 16 hours, allocating all operator time to repair at $(0,8)$ is feasible and reaches 16 points. Prices $(2,0)$ now certify the value and give zero marginal value to extra instrument hours.` },
      { title: 'Re-solve after structural changes', text: 'At breakpoints the left and right slopes can differ. Changing several rows at once can reach a boundary earlier than separate one-at-a-time predictions suggest. Changing a coefficient can change the best ordering of vertices. For integer decisions the value can move in jumps, so use scenario re-solves and report discrete changes.' },
    ],
    examples: [{ title: 'Buy two extra instrument-hours', text: math`From 8 to 10 instrument-hours, multiply 2 instrument-hours by $1/3$ point per instrument-hour to predict $2/3$ extra points. Independently solve the new binding rows to get $(2,4)$ batches. This mix uses $2(2)+4=8$ operator-hours and $2+2(4)=10$ instrument-hours and earns $3(2)+2(4)=14$ points. The unchanged dual prices give an upper bound of $8(4/3)+10(1/3)=14$ points, confirming the gain from $40/3$. Compare one hour on either side of the upper breakpoint. At 15 hours the best value is $47/3$ points, and at 16 it is 16 points, a gain of $1/3$. From 16 to 17 hours, $(0,8)$ stays optimal and the gain is zero. At the lower breakpoint, 3 to 4 hours earns 3 points because $x=b_2,y=0$ (the instrument limit binds). From 4 to 5 hours, both limits bind and a further hour earns just $1/3$ point.` }],
    questions: [{ prompt: 'The instrument budget rises from 3.5 to 4.5 h. Use the lower breakpoint to price that extra hour.', answer: 'From 3.5 to 4 h, each hour is worth 3 points, so the first half hour earns 1.5 points. From 4 to 4.5 h, each hour is worth 1/3 point, so the second half earns 1/6 point. Total gain is 5/3 points.' }, { prompt: 'Moving from 8 to 9 instrument-hours improves the score by 1/3. Can you multiply this rate by 10 to price a move to 18?', answer: 'The same rate applies up to 16 hours, giving 8/3 extra points over that range. After 16 the operator limit caps the score at 16. Multiplying through the breakpoint would overstate the gain.' }],
    lab: 'feasible-region',
    labOptions: { initialCapacity: 14, mode: 'price' },
    labPrompt: 'Set instrument capacity to 15, 16 and 17. Compare the change in best score on either side of 16.',
    labModelNote: 'Keep Minimum total at 0 and inspection value at 3 to reproduce the worked basis range.',
    sources: [orLecture(6, '24–27', 'shadow prices and right-hand-side ranges'), convexBook('5.6.1–5.6.3', '249–252', 'perturbation and sensitivity'), scipyLP],
  },
];
