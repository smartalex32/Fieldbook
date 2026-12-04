import { convexBook } from './sources.js';

const math = String.raw;

export const continuous = [
  {
    id: 'convexity',
    title: 'Recognise convex structure in a nonlinear model',
    summary: 'Use convex sets and curvature to establish when local reasoning can support a global claim.',
    outcome: 'Classify an engineering model as convex or identify which equation breaks the classification.',
    prerequisites: ['feasibility', 'graphical-lp'],
    concepts: [
      { title: 'Line segments test sets and functions', text: math`A set is **convex** when the whole segment between any two of its points lies in it. A function $f$ is convex on a convex domain when $f(tx+(1-t)y)\le t f(x)+(1-t) f(y)$ for $0\le t\le1$. Its value along the segment stays at or below the chord. For a twice differentiable function on an open convex domain, a positive semidefinite Hessian everywhere is equivalent to convexity. This means second directional curvature is nonnegative in every direction.` },
      { title: 'Use the inequality direction that preserves convexity', text: math`A standard convex minimisation uses a convex objective, convex inequalities written $g_i(x)\le0$, and affine equality constraints $Ax=b$. Intersections of their convex feasible sets stay convex. The equality $x^2=1$ allows two separated values, despite the convex squared function. A nonlinear engineering expression can be convex, for example the quadratic penalty $x^2+2y^2$ under an affine demand balance.` },
      { title: 'Local improvement along the segment', text: 'Suppose a feasible point is locally best and a distant feasible point has strictly lower cost. Their segment lies in the feasible set. Convexity makes nearby points along it strictly better, contradicting the local minimum. Thus a local minimum is global in a convex minimisation. Strict convexity ensures uniqueness if a minimiser exists. Existence still needs a separate argument, such as continuity on a compact feasible set.' },
    ],
    examples: [{ title: 'Split a service load between two machines', text: math`Let $x,y$ be nonnegative normalised loads with $x+y=3$. The cost $x^2+2y^2$ has Hessian with diagonal entries 2 and 4 and zero off-diagonal entries. Substitute $y=3-x$ to get a quadratic whose derivative is $6x-12$. The stationary point on the line is $(2,1)$ and costs 6. Convexity and its feasible location certify it. Two end allocations have costs 18 and 9.` }],
    questions: [{ prompt: 'A planner requires x² + y² ≥ 1. Show that the feasible set can fail to be convex even though the squared norm is convex.', answer: 'The points (−1, 0) and (1, 0) both satisfy it. Their midpoint (0, 0) violates it. The required superlevel set of this convex function has a hole.' }],
    lab: 'objective-search',
    labOptions: { initialSurface: 'bowl' },
    labPrompt: 'Choose the quadratic bowl. Move the starting point and compare the trajectories to the certified optimum.',
    labModelNote: 'The plotted domain is a window on an unconstrained normalised objective. The plotted grid is sampled. The exact optimum follows from the stated equation.',
    sources: [convexBook('2.1, 3.1, 4.2', 'convex sets, functions and optimization', 35)],
  },
  {
    id: 'gradient-search',
    title: 'Explore objective surfaces and gradient search',
    summary: 'Compare starts, steps and budgets against a known nonconvex optimum.',
    outcome: 'Explain what a gradient trajectory establishes when multiple basins are present.',
    prerequisites: ['convexity'],
    concepts: [
      { title: 'Direction and step size play different roles', text: math`For differentiable $f$, $\nabla f$ collects first partial derivatives. An unconstrained gradient step proposes $x_{k+1}=x_k-\alpha\nabla f(x_k)$ for a positive step size $\alpha$ on scaled coordinates. A line search tests candidate step lengths. A trust-region method instead limits steps to where a local model is credible. These procedures help control progress in practice. Numerical Methods explains stability, scaling and Newton updates in more detail.` },
      { title: 'Nonconvex starts can pick different basins', text: math`Consider $F(x,y)=(x^2-1)^2+x^3/3-x+2y^2$. Write $F_x=(x^2-1)(4x+1)$ and $F_y=4y$. Its stationary points have $y=0$ and $x\in\{-1,-1/4,1\}$. The two outer points are local minima. The middle point is a saddle on the surface. The quartic grows without bound away from the wells, and $F(1,0)=-2/3$ beats $F(-1,0)=2/3$, giving the global minimiser. This derivation is an **analytical oracle**, an independent calculation used to check numerical results.` },
      { title: 'Record the work and stopping evidence', text: 'Keep the start, step control, number of evaluations, residual and final cost. A tiny step can make objective changes look small while the gradient is still large. A tiny gradient can also occur at a saddle. Compare starts or use a model-specific global bound if the decision needs a global claim. For constrained updates, test feasible directions or project onto the allowed set.' },
    ],
    examples: [{ title: 'A stationary start stays put', text: math`Starting at $(-1,0)$ gives gradient $(0,0)$, so gradient steps stay there and cost $2/3$. The exact optimum costs $-2/3$, giving an objective difference of $4/3$. Starting exactly at the saddle also gives a zero gradient, yet movement along the $x$ axis can decrease the objective. The stationary test alone does not distinguish these outcomes.` }],
    questions: [{ prompt: 'A search starting at a feasible point takes all 20 steps without leaving the left well. Can this rule out a better point in the right well?', answer: 'No. The finite trajectory samples one search path. Solving the derivative equations and comparing all possible minima gives the independent global check in this model. For a general objective, a valid global bound or an exhaustive finite search can play that role.' }],
    lab: 'objective-search',
    labPrompt: 'Place the start to the left of −0.25, then to the right. Increase the step size and compare stationarity, step-limit and plot-exit results.',
    labModelNote: 'The chart samples objective height and draws fixed-step descent. It stops before drawing an off-window step. The oracle uses the polynomial, independent of plot resolution.',
    sources: [convexBook('9.1–9.5', 'descent and step selection', 471), convexBook('1.4', 'local nonlinear optimisation', 23)],
  },
  {
    id: 'lagrange-kkt',
    title: 'Certify a constrained optimum with KKT',
    summary: 'Use multipliers to explain why a constrained solution can have a nonzero objective gradient.',
    outcome: 'Check primal feasibility, dual feasibility, complementary slackness and stationarity.',
    prerequisites: ['convexity', 'duality', 'gradient-search'],
    concepts: [
      { title: 'Stationarity balances objective and constraint normals', text: math`For minimisation with inequalities $g_i(x)\le0$ and equalities $h_j(x)=0$, define the Lagrangian
$$
L(x,\lambda,\nu)=f(x)+\sum_i\lambda_i g_i(x)+\sum_j\nu_j h_j(x).
$$
The multipliers $\lambda_i\ge0$ price inequalities and the equality multipliers $\nu_j$ are free in sign. At an equality-constrained regular optimum the objective gradient can be offset by combinations of equality normals. The objective then has zero directional derivative in the tangent space.` },
      { title: 'Four conditions at the candidate', text: math`The Karush–Kuhn–Tucker (KKT) conditions combine four checks.

- Primal feasibility requires $g_i(x)\le0$ and $h_j(x)=0$.
- Dual feasibility requires $\lambda_i\ge0$.
- Complementary slackness requires $\lambda_i g_i(x)=0$.
- Stationarity requires $\nabla_x L=0$.

A constraint with slack therefore has zero multiplier. A tight inequality can still have a zero multiplier. Multipliers are expressed in objective units per constraint unit.` },
      { title: 'Separate necessity and sufficiency', text: 'Local optima of differentiable problems satisfy KKT under a suitable constraint qualification, such as linear independence of active constraint gradients. A suitable strictly feasible point gives Slater’s condition for a convex problem. When the objective and inequalities are convex and equalities affine, a stationary Lagrangian is minimised at the KKT point. The complementary terms vanish there, which proves global optimality. In a nonconvex problem, KKT generally gives a candidate, with further analysis needed.' },
    ],
    examples: [{ title: 'Find the minimum-effort point past a threshold', text: math`Minimise $x^2+2y^2$ subject to $3-x-y\le0$ on $\mathbb R^2$. The candidate $(2,1)$ is on the boundary. Stationarity gives $2x-\lambda=0$ and $4y-\lambda=0$, so $\lambda=4$. It is nonnegative and $4(3-2-1)=0$. All conditions hold and convexity certifies a global minimum of 6. The objective gradient is $(4,4)$ and is cancelled by the multiplier times $(-1,-1)$.` }],
    questions: [{ prompt: 'In the same example, why does the zero-gradient point (0, 0) fail to solve the model?', answer: 'Its objective gradient vanishes but its threshold residual is 3, violating the inequality. Feasibility is required before stationarity can support the constrained claim.' }],
    sources: [convexBook('5.1, 5.5', 'Lagrangian and KKT conditions', 255), {
      label: 'Boyd, Vandenberghe and Nobel · Duality slides, KKT and Slater',
      url: 'https://web.stanford.edu/class/ee364a/lectures/duality.pdf',
    }],
  },
];
