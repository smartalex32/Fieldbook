import { boyd, fnc, nasaGrid, nasaVerification, pde } from './sources.js';

const math = String.raw;

export const advancedLessons = [
  {
    id: 'partial-differential-equations',
    title: 'Discretise space in a PDE',
    summary: 'Compare finite differences, finite elements and finite volumes using a heat diffusion example.',
    outcome: 'Specify initial and boundary data, choose a spatial representation and predict the explicit heat-step limit.',
    minutes: 17,
    prerequisites: ['iterative-linear-solvers', 'stiffness-and-stability'],
    intuition: 'A hot spot spreads along a metal strip.',
    lab: 'diffusion-refinement',
    labPrompt: 'Increase Spatial intervals from 8 to 32 in the stable refinement mode. Compare maximum final error across the grid and grid updates. Switch to Large time step at 32 intervals to see a short-wave perturbation grow.',
    labModelNote: 'The lab uses constant diffusivity, fixed zero endpoint anomalies and a sine initial condition. The large-step case seeds a tiny high-frequency mode to make the instability visible. The plotted position profile is at the same final time in every run.',
    mainFigure: 'hot-neighbours',
    figureAfter: 'Diffuse one step on a three-cell line',
    conceptFigures: {
      'Three ways to represent space': 'partial-differential-equations',
    },
    concepts: [
      { title: 'Supply a domain and the data that close the problem', text: math`A partial differential equation (PDE) relates derivatives with more than one independent variable. For heat diffusion along a rod, $u_t=\alpha u_{xx}$. Here $u$ is temperature anomaly in K, $x$ is position in m, $t$ is time in s and $\alpha>0$ has units m²/s. Specify the initial temperature and two boundary conditions, such as fixed temperatures (Dirichlet) or specified heat fluxes (Neumann). Diffusion is parabolic, steady Poisson problems are elliptic and ideal wave propagation is hyperbolic. The equation type affects the data needed and the propagation of information.` },
      { title: 'Diffuse one step on a three-cell line', text: math`Here the lower index marks a position and the upper index counts time steps. A temperature anomaly is the difference from a reference temperature. Use three equally spaced interior grid values between fixed endpoint boundaries. In order from left to right, the starting temperatures are **left boundary 0 K | 2 K | 8 K | 2 K | right boundary 0 K** of anomaly. For this step each new interior value keeps half its old value and gets one quarter of each old neighbour. This is the forward heat step with $\mu=0.25$.

| Interior value | Old left, centre, right (K) | New value (K) |
| --- | --- | ---: |
| Left | 0, 2, 8 | $0/4+2/2+8/4=3$ |
| Middle | 2, 8, 2 | $2/4+8/2+2/4=5$ |
| Right | 8, 2, 0 | $8/4+2/2+0/4=3$ |

The new profile is 0, 3, 5, 3, 0 K. Each calculation reads the old row of temperatures, so no cell uses a value that has already been updated. The two labelled boundary values are held fixed.` },
      { title: 'Three ways to represent space', text: 'Finite differences (FD) approximate derivatives at grid points by stencils, often convenient on regular grids. Finite elements (FEM) approximate the solution using basis functions supported on elements. Test and integrate the equations in weak form to assemble coupled equations, which makes irregular geometry and some boundary conditions easier to handle. Finite volumes (FV) integrate a balance over each cell. The same numerical face flux leaves one cell and enters its neighbour, so internal contributions cancel in the domain balance. Choice depends on geometry, conservation needs and the forms of the equation and boundary conditions.' },
      { title: 'Combine space and time carefully', text: math`Centred finite differences (FD) in space turn the rod into a line of points. Each interior point gets its own ordinary differential equation (ODE) for how its temperature changes over time. This is the **method of lines**. Combine it with forward Euler to give

$$
u_i^{n+1}=u_i^n+\mu(u_{i-1}^n-2u_i^n+u_{i+1}^n),\qquad \mu=\alpha\Delta t/\Delta x^2.
$$

For the standard one-dimensional uniform-grid heat scheme, $0\le\mu\le 1/2$ is the usual stability restriction. Then the update weights are nonnegative and sum to one. Halving the distance between grid points reduces the maximum stable time step to a quarter of its previous value. You can keep your current step if it already fits the new limit. This bound is specific to this discretisation and equation. Implicit time stepping can relax the stability restriction at the cost of solving coupled equations and still needs an accuracy study.` },
    ],
    examples: [
      { title: 'Choose a stable step along a short rod', text: math`For an ideal 1 m rod with $\alpha=0.01\,\mathrm{m^2/s}$ and $\Delta x=0.125$ m, the standard limit is $\Delta x^2/(2\alpha)=0.78125$ s. Taking 0.5 s gives $\mu=0.32$. Keeping that 0.5 s step after halving spacing raises $\mu$ to 1.28, outside the stable range.` },
    ],
    questions: [
      { prompt: 'Run the same stencil with fixed left and right boundaries at 2 and 0 K and interior values 0, 4 and 0 K. What is the new interior profile?', answer: 'Using only old values, the left cell rises to 2/4 + 4/4 = 1.5 K, the centre drops to 4/2 = 2 K, and the right rises to 4/4 = 1 K. The left cell receives an extra contribution from its 2 K boundary.' },
      { prompt: 'A diffusion grid point is at 8 K anomaly and its neighbours are both at 2 K. Compute its next anomaly for μ = 0.25.', answer: 'The stencil gives 8 + 0.25(2 − 16 + 2) = 5 K. The centre cools as heat diffuses to its neighbours.' },
      { prompt: 'A simulation must track pollutant mass crossing control-cell interfaces. Which representation makes the local balance explicit?', answer: 'Finite volume integrates each cell’s balance and makes flux through each face explicit. For a conservative face flux, its contributions to the two adjacent cells cancel in their combined mass.' },
    ],
    takeaways: 'Record the equation, geometry, initial data and boundary conditions before choosing a discretisation.',
    sources: [pde, fnc('11.2', 'The method of lines', 'methodlines'), fnc('11.3', 'Absolute stability', 'absstab-diffusion')],
  },
  {
    id: 'numerical-optimization',
    title: 'Minimise an objective with numerical optimisation',
    summary: 'Choose an objective, respect feasibility and diagnose step-size and stopping behaviour.',
    outcome: 'Select a stable gradient step on a quadratic and explain when stationarity supports a minimum claim.',
    minutes: 15,
    prerequisites: ['least-squares-approximation', 'open-root-solvers'],
    intuition: 'How far should each calibration adjustment move?',
    mainFigure: 'offset-bowl',
    figureAfter: 'Choose a step as well as a direction',
    conceptFigures: {
      'Check feasibility, stationarity and work': 'feasible-wall',
    },
    lab: 'offset-steps',
    labOptions: { mode: 'offset-steps' },
    labPrompt: 'Try 0.25 and then 0.60. Predict the step factor between them that keeps the distance fixed while changing sides. Test it.',
    labModelNote: 'This is one unconstrained quadratic in a scaled offset. A zero step holds the starting point. Other objectives can require different steps.',
    concepts: [
      { title: 'Specify what counts as better', text: math`In an **optimisation** problem, choose the allowed input that gives the lowest score. The score is the **objective** $J(x)$, and the collection of allowed inputs is the **feasible set**. A root solver instead seeks $f(x)=0$. A smooth unconstrained interior minimum satisfies $\nabla J=0$, where the gradient is the vector of partial derivatives. A stationary point may also be a maximum or saddle. For a differentiable convex objective on an unconstrained domain, a zero gradient identifies a global minimiser. A constrained minimum can occur at a boundary with nonzero gradient.` },
      { title: 'Choose a step as well as a direction', text: math`A downhill direction can still overshoot. For a scaled offset starting at zero, a slope of −12 and a step factor of 0.25 give a move of +3. On dimensionless variables, gradient descent proposes $x_{k+1}=x_k-\eta\nabla J(x_k)$ with positive step parameter $\eta$. Backtracking reduces a trial step until it gives adequate decrease. Newton optimisation solves $H d=-\nabla J$ for direction $d$, where the Hessian $H$ holds second partial derivatives. Positive definite curvature gives a descent direction away from stationarity. Indefinite or poorly scaled curvature may require a modified direction or a trust region that limits steps to where the local model is credible.` },
      { title: 'Check feasibility, stationarity and work', text: 'Scale variables so one component does not dictate all steps. Log objective, gradient norm, feasibility, function evaluations and exit reasons. At an active bound, use a feasible-direction or projected-gradient check. Very small changes can also signal poor scaling or line-search stagnation. Compare starts for a nonconvex problem and avoid claiming global optimality from one run.' },
    ],
    examples: [
      { title: 'Tune a normalised calibration offset', text: math`For $J(x)=2(x-3)^2$, the derivative is $4(x-3)$ and the minimiser is 3. Gradient descent gives $x_{k+1}-3=(1-4\eta)(x_k-3)$. From $x_0=0$, $\eta=0.25$ lands on 3 in one update. At $\eta=0.6$, the multiplier is $-1.4$, causing alternating divergence. If a physical constraint requires $x\le2$, the minimum over that domain is at 2 and the gradient there is $-4$.` },
    ],
    questions: [
      { prompt: 'For the quadratic calibration and η = 0.4, does the iteration converge? Describe its path.', answer: 'The error multiplier is 1 − 4(0.4) = −0.6. The estimates alternate sides of the optimum and the error magnitude is multiplied by 0.6 on each step.' },
      { prompt: 'A solver reports a tiny gradient at x = 0 for J(x) = −x². Has it minimised the objective?', answer: 'At zero the derivative vanishes, but the second derivative is −2. Moving in either direction decreases the objective, so zero is a strict local maximum.' },
    ],
    takeaways: 'A minimisation claim depends on the objective, feasible set and evidence about curvature or global structure.',
    sources: [boyd],
  },
  {
    id: 'verify-a-numerical-result',
    title: 'Verify convergence, cost and decision margin',
    summary: 'Build a reproducible numerical evidence record and separate verification from validation.',
    outcome: 'Design a refinement study, estimate remaining numerical error and state what evidence supports an engineering decision.',
    minutes: 17,
    prerequisites: ['partial-differential-equations', 'numerical-optimization'],
    intuition: 'Is the last digit worth another night of computing?',
    lab: 'diffusion-refinement',
    labOptions: { verify: true },
    labPrompt: 'In stable refinement mode, record Maximum final error and Interior updates at 8, 16 and 32 intervals. If you could afford only 1,000 interior updates, which grid would give the smallest error? Use the observed orders to predict the error at 64 intervals.',
    labModelNote: 'Time step also scales with space squared, so the lab measures a coupled space–time refinement rate. To isolate spatial order, separately make time error negligible or estimate it independently.',
    mainFigure: 'volume-trend',
    figureAfter: 'Start with the decision quantity',
    conceptFigures: {
      'Refine systematically': 'limit-gap',
    },
    concepts: [
      { title: 'Start with the decision quantity', text: 'Write the quantity of interest, accuracy target, units and margin to a decision boundary. Code verification checks that the numerical implementation solves the specified equations as expected, using exact, manufactured or independently benchmarked cases. In a manufactured solution test, choose a smooth solution and derive the forcing and boundary data it satisfies. Solution verification estimates numerical error for a particular calculation. Validation compares model predictions with relevant physical observations and their uncertainties for the intended use.' },
      { title: 'Refine systematically', text: math`Read an order from successive differences only while one error term dominates. Keep the model and observation point fixed. First tighten the stopping tolerance, then shrink the time step or grid spacing. Change one at a time so you can see which one caused the result to move, unless you intend to study how they work together. If $Q_h=Q+C h^p+\cdots$ and the leading term dominates, the fine-grid error magnitude is approximately $|Q_{h/2}-Q_h|/(2^p-1)$. For three grids with spacings $h,h/2,h/4$, the ratio of consecutive differences can estimate $2^p$. Check signs, repeat with another refinement and investigate plateaus, roundoff, cancellation or changing solution features.` },
      { title: 'Make the evidence reproducible', text: 'Record initial and boundary conditions, method and version, precision, grid, tolerances, input files, the output quantity, error measure, wall time and a portable work count. Distinguish assembly, setup and repeated work. In one dimension, doubling grid resolution roughly doubles interior work per explicit diffusion step and quadruples the number of steps, so work grows about eightfold. Compare methods at similar reported accuracy.' },
    ],
    examples: [
      { title: 'Estimate uncertainty in a simulated total', text: math`Three runs at 4, 2 and 1 s give $8.40,8.10,8.025$ m³. The differences are $-0.30$ and $-0.075$ m³, consistent with $p=2$. Estimated error at 1 s is $0.075/(4-1)=0.025$ m³ and extrapolated total is about 8.000 m³. A boundary at 8.02 m³ is closer to the fine result than the estimated error, so the numerical study alone leaves the decision unresolved. Repeat at a finer step and assess model and input uncertainty before use.` },
    ],
    questions: [
      { prompt: 'An internal solver residual drops 10,000-fold at one mesh. What evidence still addresses the continuum solution?', answer: 'Perform systematic grid and time refinement for the same quantity, with sufficiently small iteration error, or use an independent reference. The residual measures agreement with the discrete algebraic equations.' },
      { prompt: 'A numerical rod temperature matches its analytic solution on four meshes. What evidence would support a claim about the actual station enclosure?', answer: 'Obtain relevant physical temperature measurements, document their uncertainty and conditions, and compare predictions with them for the intended use. The analytic benchmark supports numerical verification.' },
    ],
    takeaways: 'Report convergence, remaining error, and cost against the decision margin. Use observations to assess physical adequacy.',
    sources: [nasaVerification, nasaGrid],
  },
];
