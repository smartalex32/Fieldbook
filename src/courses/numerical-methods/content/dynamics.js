import { dlmf, fnc, scipy } from './sources.js';

const math = String.raw;

export const dynamicsLessons = [
  {
    id: 'euler-and-runge-kutta',
    equationNotation: {
      t: 'Time at the start of the step, in seconds.',
      t_n: 'Time at step n, in seconds.',
      t_0: 'Initial time, in seconds.',
      y: 'Current state, such as the stored volume in the tank.',
      y_0: 'State at the initial time.',
      y_n: 'Current numerical estimate of the state at step n.',
      'y_{n+1}': 'Numerical estimate of the state after the step.',
      y_next: 'Numerical estimate of the state after the step.',
      f: 'Rate of change of the state at the given time and state.',
      h: 'Time step in seconds.',
      n: 'Index of the current time step.',
      k_i: 'Slope at Runge–Kutta stage i, in state units per second.',
      O: 'Order of the error as the step size decreases.',
      e: 'Euler’s number, the base of the natural exponential.',
    },
    title: 'Advance an ODE with Euler and Runge–Kutta',
    relevance: 'Read the rate as change per second before taking a step. Review [First-order balances](#course/applied-engineering-mathematics/first-order-balances) if needed.',
    summary: 'Compare a first-order time step with a multistage fourth-order step on the same initial-value problem.',
    outcome: 'Compute a time step and compare accuracy at equal final time and measured work.',
    minutes: 16,
    prerequisites: ['numerical-differentiation', 'numerical-quadrature'],
    intuition: 'How far does a tank drain during one time step?',
    lab: 'ode-comparison',
    labPrompt: 'Set Steps over 4 s to 8, then 16 and 32, with Decay rate 1.00 s⁻¹. Compare endpoint errors and slope evaluations.',
    labModelNote: 'The benchmark is a dimensionless linear decay with a known exact curve. Choose a stable step when estimating accuracy order.',
    mainFigure: 'first-euler',
    figureAfter: 'Specify the state and its rate',
    conceptFigures: {
      'Combine slopes from inside the step': 'four-slopes',
    },
    concepts: [
      { title: 'Specify the state and its rate', text: math`Start with a full tank. Let $y$ be the fraction left and $t$ the time in seconds. In this model the loss per second is proportional to the amount left, so $y'=-ky$ with decay rate $k$ in reciprocal seconds. Starting at 1 with $k=1$, the initial slope is −1 per second. Hold that slope for half a second and the fraction falls to 0.5. The real slope changes as the tank empties, so the exact fraction $e^{-kt}$ falls more slowly.

An **ordinary differential equation** (ODE) gives a rule for change with respect to one independent variable, here time. An **initial-value problem** gives both the rule $y'=f(t,y)$ and the starting value $y(t_0)=y_0$. The state can contain several numbers.

**Forward Euler** uses the current rate for the whole step. Its update is $y_{n+1}=y_n+h f(t_n,y_n)$, where $h$ is the step in seconds and $f$ has units of state per second.

Once the steps are small, halving the step cuts the miss made in one step to about a quarter. But you need twice as many steps to reach the same time, so the total miss typically only halves. That is why Euler is called first order. For smooth solutions and stable steps the one-step error from an exact start is $O(h^2)$ and the error over a fixed time is $O(h)$.` },
      { title: 'Combine slopes from inside the step', text: math`Try the slope at the start, twice at the middle using different trial levels, and once at the end. Classical fourth-order Runge–Kutta (RK4) uses four slopes to estimate how the state changes during a step. It checks the slope at the start, at two estimates of the midpoint, and at an estimate of the end. Here $k_i$ are rates, so multiply by $h$ to get state increments.

$$
\begin{aligned}
k_1 &= f(t,y), & k_2 &= f(t+h/2,y+hk_1/2),\\
k_3 &= f(t+h/2,y+hk_2/2), & k_4 &= f(t+h,y+hk_3),\\
y_{\mathrm{next}} &= y+h(k_1+2k_2+2k_3+k_4)/6.
\end{aligned}
$$

Try a half-second step with the same tank and rate 1 per second. The first slope of −1 gives a trial fraction of 0.75 after a quarter second. Use the slope there, −0.75, to try again from the start. This time the middle fraction is 0.8125. Its slope gives the end trial of 0.59375. The weighted combination of all four slopes gives 0.60677.

For a sufficiently smooth problem the local defect is $O(h^5)$ and global error over a fixed interval is $O(h^4)$. Once the steps are small, doubling their number over the same interval typically cuts the RK4 error to about one sixteenth. The lab spaces each doubling equally. On its logarithmic error axis a fall of one unit means ten times less error.` },
      { title: 'Use the same quantity of interest', text: 'Compare at the same final time and with the same initial conditions. Report absolute error against an exact solution or independently verified reference. Count rate evaluations and factorisation work where relevant. Endpoint accuracy can hide intermediate excursions, so also inspect the time trace when its shape affects the decision.' },
    ],
    examples: [
      { title: 'Step a well-mixed storage decay', text: math`For $y'=-y/(1\,\mathrm{s})$, $y(0)=1$ in normalised storage, take $h=0.5$ s. Euler returns 0.5. RK4 slopes in s⁻¹ are $-1,-0.75,-0.8125,-0.59375$, so the update gives $0.6067708$. The exact $e^{-0.5}=0.6065307$ lies within about $0.0002402$ of RK4. Euler used one rate evaluation and RK4 used four. At equal work, use four Euler steps of 0.125 s to get 0.875⁴ ≈ 0.58618 and an endpoint error about 0.02035, still larger than the one-step RK4 error.` },
    ],
    questions: [
      { prompt: 'In the asymptotic range at fixed final time, how should global Euler error change after doubling the number of steps?', answer: 'The step halves. Global Euler error is first order, so it should approximately halve.' },
      { prompt: 'In the asymptotic range at fixed final time, how should global RK4 error change after doubling the number of steps?', answer: 'The step halves. Global RK4 error is fourth order, so it should fall to about one-sixteenth.' },
      { prompt: 'A three-component state stores volume, mass and temperature. How do RK4 stage units stay consistent?', answer: 'Each right-hand-side component is a rate in that component’s units per second. Multiplying by the step gives increments in m³, kg and K respectively.' },
    ],
    takeaways: 'Check time traces, final-time error and work together when comparing methods.',
    sources: [dlmf(7, 'Ordinary differential equations, Euler and Runge–Kutta'), fnc('6.4', 'Runge–Kutta methods', 'rk')],
  },
  {
    id: 'adaptive-time-stepping',
    title: 'Adapt time steps to a tolerance',
    summary: 'Use a local error estimate to accept and resize steps in a changing simulation.',
    outcome: 'Set absolute and relative tolerances for a state and check their effect on the final quantity.',
    minutes: 14,
    prerequisites: ['euler-and-runge-kutta'],
    intuition: 'Should a nearly empty tank have the same percentage tolerance?',
    mainFigure: 'retry-step',
    figureAfter: 'Estimate error while advancing',
    conceptFigures: {
      'Estimate error while advancing': 'adaptive-drain',
      'Scale the budget by component': 'scale-floor',
    },
    lab: 'local-budget',
    labOptions: { mode: 'local-budget' },
    labPrompt: 'Compare the allowances at 20 m³ and 30 m³. If the miss grew to 3.5 L, which trial would you retry?',
    labModelNote: 'The estimated miss stays at 0.003 m³. Passing this local check cannot guarantee the final answer.',
    concepts: [
      { title: 'Estimate error while advancing', text: math`An **embedded Runge–Kutta pair** uses many of the same rate calculations to make two predictions for the end of a step. The two predictions use formulas whose errors shrink at different rates as the step gets smaller. Their difference estimates local error. Step doubling offers another approach. Compare one step of size $h$ with two of size $h/2$ starting from the same state. For a fixed-step method of order $p$ in its local asymptotic regime, dividing the magnitude of their difference by $2^p-1$ estimates the error of the two half steps.

For the draining tank at a rate of 1 per second, try forward Euler with a 0.5 s step. One step gives 0.5 and two half steps give 0.5625. Their difference, 0.0625, exceeds the allowed miss of 0.01 in the fraction left. Reject the step and retry from the same starting point. Accept the two-half-step value when the difference fits the allowance.

For this first-order method the local miss scales roughly with the square of the step. Multiply the current step by 0.8 times the square root of the allowance divided by the estimated miss. The factor 0.8 leaves room for error. Limit growth to a doubling. The first retry takes 0.16 s. As the tank empties more slowly, longer steps fit the same allowance. The same test works in litres. A 3 L miss exceeds a 2 L allowance, so retry the step.` },
      { title: 'Scale the budget by component', text: math`Add a fixed allowance to the percentage allowance before dividing the estimated one-step miss by the total budget. A typical scale for component $i$ is $\mathrm{atol}_i+\mathrm{rtol}|y_i|$, in its state units. Normalise each estimated local error by a corresponding scale and combine the ratios in a norm. If that measure exceeds one, reject the step and try a smaller one. Otherwise accept the step and propose a new step with a safety factor and bounded growth. Near zero the absolute tolerance dominates. Implementations can differ in where they evaluate the scale or which norm they use.` },
      { title: 'Check the quantity used for the decision', text: 'SciPy solve_ivp defaults to RK45, an embedded 5(4) pair. Its rtol and atol control local error estimates. Output times requested through t_eval can be interpolated values, distinct from the internal steps. These tolerances do not bound the accumulated endpoint error. A tighter tolerance run can expose it in an endpoint or threshold time. Known jumps should be handled by splitting the integration. Event detection by sign changes can miss multiple crossings within one step.',
        details: 'Reproduce the tolerance comparison for the ideal drawdown with initial volume 1 m³ and decay rate 1 s⁻¹. With SciPy, call `solve_ivp(lambda t, v: -v, (0, 4), [1], rtol=1e-3, atol=1e-6)` in seconds and cubic metres. Repeat with `rtol=1e-6, atol=1e-9`. Record `nfev` and absolute endpoint error against 0.01831563889 m³. Compare integration work and endpoint error with no requested output grid.' },
    ],
    examples: [
      { title: 'Set a meaningful local scale', text: math`At 10 m³, an absolute tolerance of 0.001 m³ and relative tolerance of $10^{-4}$ give scale $0.001+10^{-4}(10)=0.002$ m³. An estimated scalar local error of 0.003 m³ exceeds the scale. At near-empty conditions the scale approaches 0.001 m³, which remains a meaningful unit-bearing floor.` },
    ],
    questions: [
      { prompt: 'An order-one step gives 0.50, and two half steps give 0.5625. Estimate the local error magnitude of the two-half-step value using the leading-term model.', answer: math`The difference magnitude is 0.0625 and $2^1-1=1$, giving 0.0625 in state units. This is an estimate whose accuracy requires the local regime.` },
      { prompt: 'A plot shows 100 equally spaced requested times. Did the integrator take exactly 99 internal steps?', answer: 'It may have used a different number of adaptive steps and interpolated at the requested times. Inspect internal work or evaluation statistics to compare cost.' },
    ],
    takeaways: 'Set tolerances in the scale of each state, and verify decision quantities separately from the local step controller.',
    sources: [scipy, fnc('6.5', 'Adaptive Runge–Kutta', 'adaptive-rk')],
  },
  {
    id: 'stiffness-and-stability',
    title: 'Diagnose stiffness and time-step stability',
    summary: 'Recognise when fast stable modes restrict explicit step size and compare implicit and explicit updates.',
    outcome: 'Predict growth or decay for the scalar test equation and justify a stiff solver choice.',
    minutes: 15,
    prerequisites: ['adaptive-time-stepping'],
    intuition: 'A draining tank starts swinging above and below zero on screen.',
    lab: 'ode-comparison',
    labOptions: { stability: true, initialSteps: 8, initialRate: 1 },
    labPrompt: 'Keep eight steps over 4 s. Raise Decay rate from 1.00 to 6.00 s⁻¹. Compare amplification and inspect Forward Euler, RK4 and Backward Euler.',
    labModelNote: 'The fast scalar decay isolates stability. Stiff engineering systems can retain slow modes of interest long after faster modes decay. Stable implicit curves may still have substantial time-discretisation error.',
    mainFigure: 'factor-strip',
    figureAfter: 'Predict perturbation growth from a test equation',
    conceptFigures: {
      'Separate fast stability limits from slow accuracy targets': 'two-rates',
      'Implicit steps trade solves for stability': 'decay-pair',
    },
    concepts: [
      { title: 'Predict perturbation growth from a test equation', text: math`A multiplier below −1 flips the sign of a disturbance and increases its size. For $y'=\lambda y$ with $\lambda=-k<0$, exact magnitudes decay. Write $z=h\lambda=-kh$ for the signed rate times the step. A one-step recurrence $y_{n+1}=R(h\lambda)y_n$ defines an amplification factor $R$. Forward Euler has $R(z)=1+z$, so $0<kh<2$ gives decay, $kh=2$ gives alternating magnitude one, and $kh>2$ gives growing oscillations. For RK4, $R(z)=1+z+z^2/2+z^3/6+z^4/24$. Its stable interval on the negative real axis extends to about $z=-2.785$ with magnitude one at the boundary.

An **explicit step** works out the new value from numbers you already have. An **implicit step** puts the unknown new value in the equation you must solve. **Backward Euler** uses the slope at the end of the step. For the tank, $y_{n+1}=y_n-kh y_{n+1}$. Collect the unknown terms to get $(1+kh)y_{n+1}=y_n$, so $y_{n+1}=y_n/(1+kh)$. With $kh=3$, the multiplier is 0.25. Compare that with −2 for forward Euler and 1.375 for RK4.` },
      { title: 'Separate fast stability limits from slow accuracy targets', text: 'A problem is **stiff** when a fast-decaying part forces an explicit method to take much smaller steps than the slower changes you want to measure would need. Imagine two parts decaying at rates of 1 and 50 per second. The slow part changes over seconds. The fast part nearly disappears in the first tenth of a second, but forward Euler still needs a step below 2/50 = 0.04 s to keep disturbances in that part shrinking. That means more than 100 steps over four seconds. Even after the fast transient seems absent, perturbations in that mode may grow if outside the method’s stability region. Compare work with an implicit method before assuming a small accepted step is required for accuracy.' },
      { title: 'Implicit steps trade solves for stability', text: math`Backward Euler uses $y_{n+1}=y_n+h f(t_{n+1},y_{n+1})$. Its scalar decay factor is $1/(1+kh)$, strictly between zero and one for $kh>0$. General systems require linear or nonlinear solves, often using a Jacobian (matrix of partial derivatives of the rates). SciPy offers Radau and BDF methods for stiff problems. Compare work, residuals of the implicit solves and time-refinement error before accepting a result.` },
    ],
    examples: [
      { title: 'An unresolved fast mode', text: math`For $k=6\,\mathrm{s^{-1}}$ and $h=0.5$ s, $kh=3$. Forward Euler multiplies by $-2$, RK4 by $1.375$ and Backward Euler by $1/4$. The exact multiplier is $e^{-3}\approx0.0498$. Backward Euler decays at this step but underestimates the rate of decay here.` },
    ],
    applications: 'Consider two independent decays at 0.1 s⁻¹ and 1000 s⁻¹ over 40 s. Forward Euler must take steps below 0.002 s to keep the fast mode strictly decaying, which requires more than 20 000 steps. If the slow mode were the only state, steps around 0.5 s already give roughly 1% absolute-scale error or less over this example. A stiff solver can take small steps for the initial transient and larger stable steps later. Check the tolerances and the slow output before accepting the result.',
    questions: [
      { prompt: 'For k = 10 s⁻¹, what constant step range gives strictly decaying Forward Euler magnitudes?', answer: math`Use $0<kh<2$. Thus $0<h<0.2$ s. At $0.2$ s the numerical magnitude is constant and the sign alternates.` },
      { prompt: 'A large implicit step keeps all computed levels bounded. What more should you check before reporting an accurate time-to-threshold?', answer: 'Refine time steps or tolerances and compare threshold times against a benchmark. Also check nonlinear solve errors and the event search resolution. Boundedness diagnoses only one aspect of the method.' },
    ],
    takeaways: 'A stable method controls perturbation growth. Time resolution and solver accuracy still govern the approximation error.',
    sources: [fnc('11.3', 'Absolute stability', 'absstab-diffusion'), fnc('11.4', 'Stiffness', 'stiffness'), scipy],
  },
];
