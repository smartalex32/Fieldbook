# Numerical Methods · visual and language plan

17 lessons. Drawings 4 → 34. Lessons with a lab 10 → 14.

## Corrections made after the visual review

- **Corrected**. The Jacobi heading and diagonal condition now match the simultaneous update. Original finding at `linear.js:47` “Update one estimate at a time” suggests immediate reuse. From (0.5,1.5), c=0.6, updating in place gives second entry 1.6−0.6×0.7=1.18. Jacobi and the lab give 1.6−0.6×0.5=1.3. Lead with “Keep the old row until the new row is complete.” Require **every** diagonal entry non-zero.
- **Corrected**. The text now distinguishes the stability limit from the chosen step. Original finding at `advanced.js:36` the maximum stable step quarters. An already smaller step need not. At α=0.01 and spacings 0.125 and 0.0625 m, 0.1 s gives μ=0.064 and 0.256, both safe unchanged.
- **Corrected**. The lab reports the first jump and final error separately. Original finding at `labs/Roots.jsx:119` qualifies any first overshoot as leaving error “still” present. Run compareRoots(0.1,10). The first jump to 10.05 is real but the eventual error against stored √2 is around machine precision. Report the two observations separately.

**Scored items**. No incorrect key identified in inspected examples. Leave all scoring intact.

## Sequence and shared experiments

Assume calculus, matrices and loops. Start with counting gaps, then separate problem sensitivity from algorithm error. Carry one residual curve through 4–5, explain old and new rows before 7, bring the centred dot product back in 9. Introduce a space grid before the time-step limit. Keep logarithmic floors labelled and off-scale arrows numerical.

- Roots in 4–5. Iterations 2–10 (2 then 4), start 0.1–2.5 m (1.5), Newton default or secant. On f=x²−2 halve [1,2] retaining opposite signs, use x−f/(2x) or the chord intercept from the last two points starting x,x+0.5. Stop on equal ordinates. Draw first three steps beside error against stored √2, floor 10⁻¹⁶ m. Positive branch, exact benchmark available only here.
- Linear in 6–7. Coupling c 0.6–1.1 (0.9 then 0.6), sweeps 4–32 (8). From (0.5,1.5) each new entry is 1+c−c times the other old entry, meaning (1+c)−c×other. Plot maximum benchmark error E=0.5cⁿ and relative residual E abs(1−c)/(1+c). Symmetric two-row example only.
- Decay in 12 and 14. Steps N 8–64 (8), k 0.25–6 s⁻¹ (1). For z=−4k/N plot powers of 1+z, 1/(1−z), and 1+z+z²/2+z³/6+z⁴/24 against exp(jz) at step j. Mark growth by magnitude above one. Scalar constant decay only.
- Rod in 15 and 17. N=8,16,32 intervals (8), stable default or large. Zero ends, 1 m, α=0.01 m²/s, duration 3.4375 s. Use N²/8 or N²/16 steps, μ=0.275 or 0.55. Add μ times left−2 centre+right to each old interior value. Start sin(πx) K plus 0.0001 sin((N−1)πx) K in large mode. Decay each exact mode j by exp(−αj²π²t). Pair profile with maximum nodal error and update count. Label the changed seed and add a stable reference using the same seed for the large-step comparison. No between-node guarantee.

## Checks

Computed the interpolation samples, root iterates, decay and rod outputs below with the local pure functions. Cross-check rod work as steps×(N−1) and the heat weights as μ,1−2μ,μ. These cases do not establish general solver convergence.

## Drawing and reading contract

Read with the [course plan](numerical-methods-course-plan.md) and [visual guide](visualization-design-language.md). Line anchors refer to [content](../src/courses/numerical-methods/content) at `24f91c45`, starting at the relevant concept unless otherwise marked. Preserve order, routes, IDs including question and choice IDs, choices and keys. Keep a concrete opening where it already works. Use the leads below to shorten or replace it. Read each line note as words to give before the notation, then work the numbers beside the picture before generalising. Expand abbreviations on direct entry. Additional comparisons are illustrative inputs to introduce in the text.

Each bullet is one inline drawing immediately after the named concept. Keep retains the subject, replace retires the old drawing in that lesson. Use the short object names, units and values as direct labels. Put the arithmetic in the accessible description and the final observation in the caption. Follow Photonics and SAR with a local catalogue, reusable FigureKit parts in StaticFigure and pure models shared with LabBench. No sentences in boxes. Use ink labels, primary strokes, dashed comparisons with distinct markers and hatched limits. Start paused with the first case visible. Keep scales fixed, give keyboard step and reset, and expose exact readings in text. Only add controls for the experiments listed.

For implementation, check each pair before rounding, including ties, endpoints and missing values. At 320 and 375 px stack subject, comparison, controls and reading. Retain the deciding tick, move secondary labels into a key. Inspect both themes there and at 1280 px, 200% text, touch, keyboard, zoom and focus return. This is a source and calculation review. Rendering, test suites, external software and exhaustive assessment verification remain unchecked.

## Numerical error

### 1. Binary floating-point and precision · `binary-floating-point`

A clock stops showing every second as its count grows.

`foundations.js:15` Call the significand the stored digits and the exponent the scale.

- Add `binary-tiles` after “A finite binary significand”. Partition a unit strip into eighths. 4/8+1/8=0.625 exactly. Some fractions fit.
- Keep `binary-floating-point` after “Spacing grows with magnitude”. Number line 1,1.25,…,2,2.5,3. Midpoint 1.375 goes to 1.50 by even last bit. Gap doubles at two.

**New lab**. Exponent 22–26 (24). Plot neighbouring binary32 seconds 2ᵉ apart in origin offset, spaced g=2^(e−23). “Add one second and lower the exponent to 23. When does the clock move?” Round 2ᵉ+1 to nearest even. At 24 stays 16777216, at 23 reaches 8388609. Normal range only.

### 2. Error sources and convergence · `error-and-convergence`

Two volume estimates disagree. Which can you compare with a known answer?

`foundations.js:40` Give absolute error in units before dividing by a non-zero reference.

- Add `volume-miss` after “Use a reference and a scale”. Mark 8 and 8.8 m³ on ruler. 0.8/8=10%. At zero leave relative error blank.
- Add `order-line` after “Recognise the range where a rate applies”. Log axes step 2,1,0.5 s and errors 0.8,0.2,0.05 m³. log₂4=2 twice. Check more than one ratio.

### 3. Conditioning, stability and error propagation · `conditioning-and-stability`

Can a gauge resolve a tiny level difference?

`foundations.js:66` Separate a fragile subtraction in the question from one introduced by a formula.

- Add `gauge-bands` after “The problem can amplify input errors”. Mark 2 and 2.002 m each ±0.001. Gap spans 0–0.004 m, uncertainty 0.002/0.002=100%. Opposite shifts add.
- Add `lost-increment` after “Different formulas can compute the same map”. Zoom binary64 near 1. 10⁻¹⁶ below half gap 2⁻⁵³. Direct √(1+x)−1 yields 0, rationalised x/(√(1+x)+1)≈5×10⁻¹⁷. Algebra changes rounding.

## Root solvers

### 4. Bracket a root and bound its error · `bracketed-roots`

What depth gives two cubic metres per second?

`foundations.js:96` Call the residual the calculated flow minus target. Require continuity across the whole bracket.

- Add `depth-zero` after “Turn a target into a zero”. Plot x² against 2 then x²−2 against zero. At 1,2 residuals −1,+2. Same crossing.
- Keep `bracketed-roots` after “Halve the interval”. Mark midpoint 1.5²−2=0.25. Retain [1,1.5], next centre 1.25. Discard only the safe half.

**Reuse `root-comparison`**. “Increase from two to five halvings. Is the bound the miss?” Centres 1.375 and 1.421875 m, errors 0.03921 and 0.00766 versus half-widths 1/8 and 1/64.

### 5. Newton, secant and safeguarded steps · `open-root-solvers`

Can a straightedge find the crossing faster?

`foundations.js:123` Read the tangent intercept as a proposed next depth. A horizontal tangent cannot supply it.

- Add `tangent-jump` after “Newton follows a tangent”. Draw tangent from (1.5,0.25) to 1.5−0.25/3=1.4167. Local slope sets the jump.
- Add `chord-jump` after “A secant estimates the slope”. Join (1.5,0.25),(2,2). Slope 1.75/0.5=3.5, intercept 1.42857. Two points replace a derivative.

**Reuse `root-comparison`**. “Try 0.10 then 1.50 m. Which first jump leaves the bracket?” 0.1+1.99/0.2=10.05 versus 1.4167. Fourth values 1.74136 versus 1.41421 m.

## Linear solvers

### 6. Direct linear solves and residuals · `direct-linear-solvers`

Two nearly identical sensor equations appear to agree. Do they pin down both readings?

`linear.js:20` Show the surviving coefficient before naming the pivot.

- Add `vanishing-pivot` after “Eliminate and substitute”. Draw two lines x+0.99y=1.99 and 0.99x+y=1.99. Eliminate x to leave 1−0.99²=0.0199 multiplying y. Near overlap matters.
- Add `solution-distance` after “Residual and forward error measure different quantities”. Mark (1,1) and (0.5,1.5) on x+y=2. Maximum gap 0.5 with residual 0. A solution need not be unique.

**Reuse `linear-convergence`**. “Move coupling from 0.90 through 0.95 to 1. Compare the starting misses.” Relative residual 0.05/1.9=0.02632, 0.025/1.95=0.01282, 0. Benchmark error 0.5 throughout. State that sweeps illustrate candidate solutions, not elimination.

### 7. Iterative solves for sparse systems · `iterative-linear-solvers`

Two teams revise each other’s estimates overnight.

`linear.js:47` Show arrows from yesterday’s values only. A sweep updates both entries once.

- Add `old-row` after “Use the previous round for every Jacobi update”. Cross arrows from (0.5,1.5) to (1.6−0.9,1.6−0.3)=(0.7,1.3). No within-row arrows.
- Add `shrinking-mode` after “Examine the propagation of errors”. On x+y=2 mark first errors 0.5,0.3,0.18 from (1,1). Each ratio 0.6. The starting error follows one direction.

**Reuse `linear-convergence`**. “After eight rounds try 0.60, 0.95 and 1.10. Which gap grows?” E=0.5c⁸ gives 0.00840,0.33171,1.07179. Other starting directions can alternate.

## Approximation and calculus

### 8. Interpolate samples with polynomials and splines · `interpolation-and-splines`

What happened between two thermometer readings?

`approximation.js:19` A polynomial through every dot still has freedom to be wrong between dots. State degree at most n for n+1 distinct inputs.

- Add `thermal-chord` after “Start with two neighbouring samples”. Join (0,280),(6,286) s,K. At 2 s read 280+6×2/6=282 K. Distance sets the weights.
- Add `runge-edge` after “Join local cubics smoothly”. On 1/(1+25x²) mark x=0.9, true 1/21.25=0.04706. Six-interval cubic spline 0.06089 versus polynomial 0.65464. Edges expose overshoot.

**Reuse `interpolation-comparison`**. Even intervals 2–14 (6). Keep makeInterpolants on uniform [−1,1], linear segments, barycentric polynomial and natural cubic with zero end curvatures. “Double to 12. Watch x=0.9.” Values above become 0.04727 and −2.08340. Mark 401-point maximum as sampled. No noise.

### 9. Fit polynomial models with least squares · `least-squares-approximation`

Three pressure readings refuse to line up.

`approximation.js:48` Explain QR as turning the design columns into perpendicular unit arrows and storing their original weights.

- Add `pressure-misses` after “Fit a basis in an overdetermined system”. Plot 100,101,104 kPa at 0,1,2 h. Fitted centre 305/3=101.667, slope (104−100)/2=2. Middle miss −0.667 kPa.
- Add `centred-basis` after “Use QR and diagnose rank”. Show column bars (1,1,1) and (−1,0,1). Products −1+0+1=0. Centring removes overlap.

### 10. Differentiate sampled signals · `numerical-differentiation`

Estimate the rise at five seconds from readings either side.

`approximation.js:91` A stencil is the list of neighbouring readings and their weights.

- Add `slope-window` after “Replace a local slope by nearby differences”. Join 1.03 and 1.07 m at 4 and 6 s. (1.07−1.03)/2=0.02 m/s belongs at 5 s for the central estimate.
- Add `noise-wedge` after “Small differences magnify input errors”. Mark ±0.001 m at both ends. Slope uncertainty 0.002/2=0.001 versus 0.002/0.2=0.01 m/s. Short windows amplify noise.

**Reuse `difference-error`**. Exponent −16…0 (−2), binary64 default or binary32 samples of exp(±h), h=10^exponent. Plot absolute errors of (right−1)/h and (right−left)/(2h) against 1 V/s. “Shrink to −10 then round samples to binary32.” Central error initially 0.00001667, about 8.27×10⁻⁸ at −10 then 1 from equal samples. Arithmetic stays binary64.

### 11. Integrate rates with numerical quadrature · `numerical-quadrature`

A flow meter gives three readings. How much passed between them?

`approximation.js:117` Quadrature estimates area by fitting simple shapes.

- Replace `flow-panels` after “Integrate an interpolant”. Use q=t² on 0–2 s. Two trapezia 0.5+2.5=3 m³, hatch 3−8/3=1/3 excess. Chords sit high.
- Add `weighted-arc` after “Use higher order when smoothness warrants it”. Mark weights 1,4,1 at 0,1,2. (0+4+4)/3=8/3 m³. Simpson captures this quadratic.

**New lab**. Panels 1,2,4,8 (2). Sum width times mean endpoints, update hatched area. “Double to four. What fraction of the gap remains?” 3 becomes 2.75, excess 1/12, one quarter. Smooth example only.

## Time integration

### 12. Advance an ODE with Euler and Runge–Kutta · `euler-and-runge-kutta`

How far does a tank drain during one time step?

`dynamics.js:36` Show the first slope and where each trial slope is read before naming Runge–Kutta.

- Add `first-euler` after “Specify the state and its rate”. Tangent to exp(−t) at 0 reaches 1−0.5=0.5 versus 0.60653 at 0.5 s. Initial slope drains too fast.
- Add `four-slopes` after “Combine slopes from inside the step”. Mark slopes −1,−0.75,−0.8125,−0.59375 at 0,0.25,0.25,0.5. Weights 1,2,2,1 give 1−0.5×4.71875/6=0.60677. Middle trials differ.

**Reuse `ode-comparison`**. “Double eight steps to 16. How many slopes buy the improvement?” Forward endpoints 0.003906 and 0.010023, fourth order 0.018374 and 0.018319 against exp(−4)=0.018316. Four stages cost 32 then 64 evaluations.

### 13. Adapt time steps to a tolerance · `adaptive-time-stepping`

Should a nearly empty tank have the same percentage tolerance?

`dynamics.js:70` Add a fixed allowance before dividing the estimated one-step miss by the budget.

- Add `retry-step` after “Estimate error while advancing”. Timeline, proposed endpoint 0.003 m³ away against 0.002 allowed. Ratio 1.5. Retry from the same start.
- Add `scale-floor` after “Scale the budget by component”. Plot allowance 0.001+0.0001V. At 0 and 10 m³ read 0.001 and 0.002. Empty still has a budget.

**New lab**. Volume 0–30 m³ (10). Move allowance line against fixed 0.003. “Raise to 20 then 30. When is the trial accepted?” Ratios 1.5,1,0.75, accept ≤1. Local estimate only.

### 14. Diagnose stiffness and time-step stability · `stiffness-and-stability`

A draining tank starts swinging above and below zero on screen.

`dynamics.js:97` A multiplier below −1 flips the sign and enlarges the miss.

- Add `factor-strip` after “Predict perturbation growth from a test equation”. Mark −2,0.25,1.375 against [−1,1] at kh=3. Only 1/(1+3) shrinks.
- Add `decay-pair` after “Implicit steps trade solves for stability”. From 1 plot forward 1,−2,4 and backward 1,0.25,0.0625. Exact exp(−6)=0.00248 at 1 s. Stable can still be inaccurate.

**Reuse `ode-comparison`**. “Hold eight steps and raise k from 1 to 6. Which curves grow?” Factors forward, backward, fourth order change from 0.5,0.6667,0.60677 to −2,0.25,1.375. Mark excursions.

## Engineering computation and verification

### 15. Discretize space in a PDE · `partial-differential-equations`

A hot spot spreads along a metal strip.

`advanced.js:20` Read a subscript as position and a superscript as time step here. Temperature anomaly means difference from a reference.

- Add `hot-neighbours` after “Diffuse one step on a three-cell line”. Connect 0,2,8,2,0 K to 0,3,5,3,0. Centre 2/4+8/2+2/4=5. Read only the old row.
- Keep `partial-differential-equations` after “Three ways to represent space”. Align three points, a tent of heights 0,1,0 and adjacent cells with shared flux 2 W. −2+2=0 internally. Points, functions and balances differ.

**Reuse `diffusion-refinement`**. “Refine 8 to 32 then take the large step. Does the short wave grow?” Stable errors 0.002045 and 0.0001263 K. Large at 32 gives 8.804 K. Magnify stable residuals separately.

### 16. Minimize an objective with numerical optimization · `numerical-optimization`

How far should each calibration adjustment move?

`advanced.js:59` A downhill direction can still overshoot. Show one move before the recurrence.

- Add `offset-bowl` after “Choose a step as well as a direction”. Plot 2(x−3)². From 0 slope −12, step 0.25 lands at 3 and 0.6 at 7.2. Larger can be worse.
- Add `feasible-wall` after “Check feasibility, stationarity and work”. Shade x≤2. J(2)=2 versus excluded J(3)=0. Boundary slope −4 need not vanish.

**New lab**. Step η 0–0.6 (0.2). Draw four x←x−4η(x−3) jumps from 0. “Try 0.25 then 0.6. Does the distance shrink?” First two positions 2.4,2.88 default, 3,3 then 7.2,−2.88. Unconstrained quadratic only.

### 17. Verify convergence, cost and decision margin · `verify-a-numerical-result`

Is the last digit worth another night of computing?

`advanced.js:85` Read order from differences only when the same error term dominates.

- Add `volume-trend` after “Start with the decision quantity”. Plot 8.40,8.10,8.025 m³ at 4,2,1 s. Ratio 0.30/0.075=4 suggests second order.
- Add `limit-gap` after “Refine systematically”. Extend to 8.025−0.075/(4−1)=8.000 m³. Mark 0.025 as estimated error. Extrapolation depends on the trend.

**Reuse `diffusion-refinement`**. “Record all three stable runs. What does each halving cost?” 56,480,3968 updates versus errors 0.00204531,0.00050630,0.00012627 K, orders log₂ ratios 2.014,2.004. Both space and time change.
