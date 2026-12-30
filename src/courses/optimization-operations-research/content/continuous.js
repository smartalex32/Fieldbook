import { convexBook } from './sources.js';

const math = String.raw;

export const continuous = [
  {
    id: 'convexity',
    intuition: 'Split a load between two machines. Walk straight between two allowed splits. Is every step allowed? What happens to the total effort?',
    title: 'Recognise convex structure in a nonlinear model',
    minutes: 17,
    relevance: 'Before continuous optimisation, be comfortable reading partial derivatives and matrix products. Start with [Sensitivity and constrained optima](#course/applied-engineering-mathematics/sensitivity-and-optima) or equivalent material.',
    summary: 'Use convex sets and curvature to establish when local reasoning can support a global claim.',
    outcome: 'Classify an engineering model as convex or identify which equation breaks the classification.',
    prerequisites: ['feasibility', 'graphical-lp'],
    mainFigure: 'segment-test',
    figureAfter: 'Line segments test sets and functions',
    conceptFigures: {
      'Line segments test sets and functions': 'disk-test',
      'A curvature test for smooth functions': 'bowl-slice',
    },
    concepts: [
      { title: 'Line segments test sets and functions', text: math`The straight line joining two points on a cost curve is called a chord. A set is **convex** when the whole segment between any two of its points lies in it. A **convex function** on a convex domain stays at or below the chord joining any two points of its graph. For points $x,y$ and a fraction $0\le t\le1$, this means $f(tx+(1-t)y)\le t f(x)+(1-t)f(y)$. For example, $f(x)=x^2$ has value 0 at the midpoint between −1 and 1, where the chord has height 1.` },
      { title: 'A curvature test for smooth functions', text: math`The **Hessian** $H_f(x)$ is a table of how the slopes of $f$ change as each input changes at $x$. Its entries are second partial derivatives. A symmetric matrix $H$ is **positive semidefinite** (PSD) when $v^THv\ge0$ for every direction vector $v$. For a twice continuously differentiable function on an open convex domain, $v^TH_f(x)v$ measures second directional curvature. The function is convex exactly when its Hessian is PSD everywhere on that domain.` },
      { title: 'Use the inequality direction that preserves convexity', text: math`A standard convex minimisation uses a convex objective, convex inequalities written $g_i(x)\le0$, and affine equality constraints $Ax=b$. Intersections of their convex feasible sets stay convex. The equality $x^2=1$ allows two separated values, despite the convex squared function. A nonlinear engineering expression can be convex, for example the quadratic penalty $x^2+2y^2$ under an affine demand balance.` },
      { title: 'Local improvement along the segment', text: 'Suppose a feasible point is locally best and a distant feasible point has strictly lower cost. Their segment lies in the feasible set. Convexity makes nearby points along it strictly better, contradicting the local minimum. Thus a local minimum is global in a convex minimisation. Strict convexity ensures uniqueness if a minimiser exists. Existence still needs a separate argument, such as continuity on a compact feasible set.' },
    ],
    examples: [{ title: 'Split a service load between two machines', text: math`Let $x,y$ be nonnegative normalised loads with $x+y=3$. The cost $x^2+2y^2$ has Hessian with diagonal entries 2 and 4 and zero off-diagonal entries. In direction $v=(v_1,v_2)$ its curvature is $2v_1^2+4v_2^2\ge0$, so the cost is convex. Substitute $y=3-x$ to get a quadratic whose derivative is $6x-12$. The stationary point on the line is $(2,1)$ and costs 6. Convexity and its feasible location certify it. Two end allocations have costs 18 and 9.` }],
    questions: [{ prompt: 'A planner requires x² + y² ≥ 9. The points (0, 3) and (3, 0) both fit. Test their midpoint. Is the allowed set convex?', answer: 'The midpoint (1.5, 1.5) gives 1.5² + 1.5² = 4.5, below 9. The segment leaves the allowed set, so the set fails the convexity test.' }],
    lab: 'objective-search',
    labOptions: { initialSurface: 'bowl' },
    labPrompt: 'Here the load rule has already been removed. Both settings can be negative. Each step moves both settings a short way downhill at the starting step size of 0.1. Step size sets how far. Try one step from (−1.2, 0.5) and from (1.2, 0.8), then try 20 steps from each. Do both starts head for the same lowest point? Why does the bowl have no other valley to stop in?',
    labModelNote: 'The plotted domain is a window on an unconstrained normalised objective. The plotted grid is sampled. The exact optimum follows from the stated equation.',
    sources: [convexBook('2.1.4', '23–24', 'convex sets'), convexBook('3.1', '67–72', 'convex functions and the Hessian'), convexBook('4.2', '136–139', 'convex optimization and global optimality')],
  },
  {
    id: 'gradient-search',
    intuition: 'Two people start on different sides of a ridge and each keeps walking downhill. They may stop in different valleys. Starting points and step sizes can affect where a search stops in the same way.',
    title: 'Explore objective surfaces and gradient search',
    minutes: 21,
    summary: 'Compare starts, steps and budgets against a known nonconvex optimum.',
    outcome: 'Explain what a gradient trajectory establishes when multiple basins are present.',
    prerequisites: ['convexity'],
    mainFigure: 'first-stride',
    figureAfter: 'Direction and step size play different roles',
    conceptFigures: {
      'Nonconvex starts can pick different basins': 'two-valleys',
    },
    concepts: [
      { title: 'Direction and step size play different roles', text: math`On a downhill walk the direction tells you where to go. The stride tells you how far. A slope measures cost change per small move in one direction. The gradient collects these slopes. It points uphill, so subtract a small multiple of it to go down. For differentiable $f$, $\nabla f$ collects first partial derivatives. An unconstrained gradient step proposes $x_{k+1}=x_k-\alpha\nabla f(x_k)$ for a positive step size $\alpha$ on scaled coordinates. A line search tests candidate step lengths. A trust-region method instead limits steps to where a local model is credible. These procedures help control progress in practice. Numerical Methods explains stability, scaling and Newton updates in more detail.` },
      { title: 'Nonconvex starts can pick different basins', text: math`A **basin** is the set of starts that lead down to the same valley for a given search rule. Consider $F(x,y)=(x^2-1)^2+x^3/3-x+2y^2$. Write $F_x=(x^2-1)(4x+1)$ and $F_y=4y$. Its stationary points have $y=0$ and $x\in\{-1,-1/4,1\}$. The two outer points are local minima. The middle point is a **saddle**. It is flat there, but the surface goes downhill one way and uphill another. The quartic grows without bound away from the wells, and $F(1,0)=-2/3$ beats $F(-1,0)=2/3$, giving the global minimiser. Use this exact result to check the numerical search.` },
      { title: 'Record the work and stopping evidence', text: 'Keep the start, step control, number of evaluations, residual and final cost. A tiny step can make objective changes look small while the gradient is still large. A tiny gradient can also occur at a saddle. Compare starts or use a model-specific global bound if the decision needs a global claim. For constrained updates, test feasible directions or project onto the allowed set.' },
    ],
    examples: [{ title: 'A stationary start stays put', text: math`Starting at $(-1,0)$ gives gradient $(0,0)$, so gradient steps stay there and cost $2/3$. The exact optimum costs $-2/3$, giving an objective difference of $4/3$. Starting exactly at the saddle also gives a zero gradient, yet movement along the $x$ axis can decrease the objective. The stationary test alone does not distinguish these outcomes.` }],
    questions: [{ prompt: 'A search starting at a feasible point takes all 20 steps without leaving the left well. Can this rule out a better point in the right well?', answer: 'No. The finite trajectory samples one search path. Solving the derivative equations and comparing all possible minima gives the independent global check in this model. For a general objective, a valid global bound or an exhaustive finite search can play that role.' }],
    lab: 'objective-search',
    labPrompt: 'Start at (−1, 0), then (1, 0). Do both stops give the same cost? Try (1.5, 0) with step size 0.6. Where would the next step land?',
    labModelNote: 'The chart samples objective height and draws fixed-step descent. The dashed arrow shows a rejected step up to the edge of the window. The exact minimum comes from the polynomial, so it stays the same at any plot resolution.',
    sources: [convexBook('9.2–9.3', '463–467', 'descent and step selection'), convexBook('1.4', '9–10', 'local nonlinear optimisation')],
  },
  {
    id: 'lagrange-kkt',
    intuition: 'A compressor would use the least effort at a setting of 1, but the operating limit is 2. The best allowed setting sits at the limit even though effort would fall if you could move lower.',
    title: 'Certify a constrained optimum with KKT',
    minutes: 24,
    summary: 'Use multipliers to explain why a constrained solution can have a nonzero objective gradient.',
    outcome: 'Check primal feasibility, dual feasibility, complementary slackness and stationarity.',
    prerequisites: ['convexity', 'duality', 'gradient-search'],
    mainFigure: 'lagrange-kkt',
    figureAfter: 'Compare an interior point with a constrained boundary',
    conceptFigures: {
      'Four conditions at the candidate': 'balanced-normals',
    },
    concepts: [
      { title: 'Compare an interior point with a constrained boundary', text: math`At a boundary, the slope of the cost can balance the slope of the rule. This balance is called stationarity. Write the rule as a function g whose allowed values are zero or less. A compressor setpoint $x$ must be at least 2. Its convex effort is $f(x)=(x-1)^2$ in normalised units. The curve bottoms at 1, outside the permitted range. The feasible interior point $x=3$ has slope 4. There is room to move left and improve it. The boundary $x=2$ has slope 2, but the improving direction would violate the minimum. All points to the right cost more, because the convex curve keeps rising there. The boundary therefore gives the minimum feasible effort. With $g(x)=2-x$, the boundary slope 2 is balanced by $2g'(2)=-2$. This nonnegative multiplier balances the two slopes while the boundary is tight.` },
      { title: 'Stationarity balances objective and constraint normals', text: math`A **normal direction** points straight across a boundary, at right angles to it. For minimisation with inequalities $g_i(x)\le0$ and equalities $h_j(x)=0$, define the Lagrangian
$$
L(x,\lambda,\nu)=f(x)+\sum_i\lambda_i g_i(x)+\sum_j\nu_j h_j(x).
$$
The multipliers $\lambda_i\ge0$ price inequalities and the equality multipliers $\nu_j$ are free in sign. If all the constraints are equalities and a **constraint qualification** holds at a local optimum, a combination of the equality normals balances the objective gradient. Moving along the boundary then leaves the cost unchanged to first order.` },
      { title: 'Four conditions at the candidate', text: math`The Karush–Kuhn–Tucker (KKT) conditions combine four checks.

- Primal feasibility requires $g_i(x)\le0$ and $h_j(x)=0$.
- Dual feasibility requires $\lambda_i\ge0$.
- Complementary slackness requires $\lambda_i g_i(x)=0$.
- Stationarity requires $\nabla_x L=0$.

A constraint with slack therefore has zero multiplier. A tight inequality can still have a zero multiplier. Multipliers are expressed in objective units per constraint unit.` },
      { title: 'Separate necessity and sufficiency', text: 'For a differentiable problem, KKT is guaranteed at a local optimum only under a **constraint qualification**. This condition checks that the slopes of the active limits describe the boundary well enough to balance the cost slope. When the objective and inequalities are convex and equalities affine, a stationary Lagrangian is minimised at the KKT point. The complementary terms vanish there, which proves global optimality. In a nonconvex problem, KKT generally gives a candidate, with further analysis needed.\n\nOptional detail. One sufficient qualification is linear independence of the active constraint gradients. For convex problems with affine equalities, Slater’s condition uses a point in the relative interior of the domain satisfying the equalities and all inequalities strictly.' },
    ],
    examples: [{ title: 'Find the minimum-effort point past a threshold', text: math`Let $x,y$ be amounts of load and measure $x^2+2y^2$ in effort points, with the coefficients in points per squared load unit. Minimise this cost subject to $3-x-y\le0$ on $\mathbb R^2$. At the boundary point $(2,1)$, the objective gradient $(4,4)$ points toward greater load and the constraint gradient $(-1,-1)$ points toward smaller load. Both are perpendicular to the boundary. Stationarity gives $2x-\lambda=0$ and $4y-\lambda=0$, so $\lambda=4$ points per load unit. It is nonnegative and $4(3-2-1)=0$. All conditions hold and convexity certifies a global minimum of 6 points.

Raising the threshold by $0.3$ load units predicts about $4(0.3)=1.2$ extra points. Reapplying the same conditions at 3.3 gives $(2.2,1.1)$ and cost $2.2^2+2(1.1)^2=7.26$ points, a cost increase of 1.26 points. The local multiplier gives a first-order prediction, and the cost curve adds 0.06 point over this change.` }],
    questions: [
      { prompt: 'Minimise (x − 2)² with x ≥ 4. Check x = 4 and multiplier 4 for g(x) = 4 − x. What makes the check sufficient?', answer: 'The candidate is feasible and g(4) = 0. The multiplier 4 is nonnegative and the slack product is zero. The objective slope is 4, and 4 times the constraint slope is −4, so stationarity holds. The objective is convex and the constraint affine, so the conditions certify a global minimum.' },
      { prompt: 'In the two-load example with x + y ≥ 3, why does (0, 0) fail even though the cost gradient is zero?', answer: 'Its objective gradient vanishes but its threshold residual is 3, violating the inequality. Feasibility is required before stationarity can support the constrained claim.' },
      { prompt: 'Extra practice · Check the multiplier −4 at (2, 1) and the multiplier 4 at (3, 1). Which feasibility and slackness checks pass?', answer: 'At (2, 1) the row is tight and complementary slackness holds, but −4 violates dual feasibility. At (3, 1) the point and multiplier pass primal and dual feasibility, but 4 times the constraint residual −1 gives −4, so complementary slackness fails.' },
    ],
    sources: [convexBook('5.5.3–5.6.3', '243–252', 'KKT conditions and local sensitivity'), {
      label: 'Boyd, Vandenberghe and Nobel · Duality slides, KKT and Slater',
      url: 'https://web.stanford.edu/class/ee364a/lectures/duality.pdf',
    }],
  },
];
