# Numerical Methods course plan

## Audience and scope

The default audience is STEM professionals and software engineers entering numerical computing. The course assumes algebra, introductory calculus, matrices and basic programming with loops and functions. It starts with representation and error, builds up to solver selection and computational cost, and ends at numerical evidence for a simulation decision. The core follows the overlap of the textbooks and syllabus below. Supplemental PDE, stiffness, optimization and verification topics reflect the requested engineering scope. No intermediate review checkpoint was requested.

A synthetic municipal water and weather monitoring station provides calibration, signal reconstruction and drawdown cases. The heat rod is a separate exact physics benchmark. The examples use SI units and international English. The 310-minute estimate is 255 minutes across 17 lessons with their worked practice, 30 minutes across six unit assessments and 25 minutes for a first capstone pass using the supplied scalar recurrences. Coding and reporting from scratch can take longer.

### Fieldbook preparation and follow-through

| Published lesson | Transfer into Numerical Methods |
| --- | --- |
| [Math · Matrix models](../src/courses/applied-engineering-mathematics/content/linear.js#L49) and [least-squares fit](../src/courses/applied-engineering-mathematics/content/linear.js#L87) | Factorize systems, use norms and distinguish Cholesky, LU and QR. Preparation routes use `applied-engineering-mathematics/matrix-models` and `applied-engineering-mathematics/least-squares-fit`. |
| [Math · Rates and derivatives](../src/courses/applied-engineering-mathematics/content/calculus.js#L8) | Estimate rates from samples and propagate local input perturbations. Route `applied-engineering-mathematics/rates-and-derivatives`. |
| [Statistics · Least squares and regression diagnostics](../src/courses/probability-statistics-data-analysis/content/applications.js) | Carry fitting and holdout skills into polynomial basis conditioning and extrapolation checks. Routes `probability-statistics-data-analysis/least-squares` and `probability-statistics-data-analysis/regression-diagnostics`. |
| [DSP · Sampling and aliasing](../src/courses/digital-signal-processing/content/foundations.js#L46) | Identify what the acquired samples can support before interpolating, differentiating or integrating them. Route `digital-signal-processing/sampling-and-aliasing`. |
| [M&S · Step size](../src/courses/modeling-simulation/content/foundations.js#L193) | Extend the time-step experiment to RK4, implicit steps, local tolerance and stiff modes. Route `modeling-simulation/step-size`. |
| [VV&A · Numerical verification](../src/courses/verification-validation-accreditation/content/foundations.js#L91) | Use observed order, cost and decision margin to substantiate solution verification. Route `verification-validation-accreditation/numerical-verification`. |

The integration lead owns registry preparation links and the shared roadmap. The standalone manifest states the preparation in text and supplies no external course dependencies.

## Sources

Accessed 3 December 2026.

- IEEE, [IEEE Standard for Floating-Point Arithmetic, IEEE Std 754-2019](https://standards.ieee.org/ieee/754/6210/), §§3.3–3.4 and 4.3. Active standard for floating-point formats, precision and rounding attributes. NIST Table 3.1.1 independently supplies the binary precision parameters used in the lesson.
- Nico M. Temme, [NIST Digital Library of Mathematical Functions, Chapter 3, Numerical Methods](https://dlmf.nist.gov/3), National Institute of Standards and Technology. §§3.1–3.5, 3.7–3.8 and 3.11 for arithmetic and error measures, linear algebra, interpolation, calculus, ODEs, nonlinear equations and approximation.
- Toby A. Driscoll and Richard J. Braun, [Fundamentals of Numerical Computation](https://tobydriscoll.net/book/fnc/index.html), SIAM 2017 and the [online edition](https://fncbook.com/). Chapters 1–6 and selected sections of 8–11 for conditioning, stability, costs, polynomial models, roots, time integration and diffusion. FNC below refers to the textbook table of contents.
- Laurent Demanet, MIT OpenCourseWare, [18.330 Introduction to Numerical Analysis syllabus](https://ocw.mit.edu/courses/18-330-introduction-to-numerical-analysis-spring-2012/pages/syllabus/), Spring 2012. Independent introductory coverage of series, numerical calculus, approximation, nonlinear equations, IVPs and sampling.
- Edward Anderson et al., [LAPACK Users’ Guide, 3rd ed.](https://netlib.org/lapack/lug/), SIAM 1999. Chapters on linear systems, least squares and accuracy, including [Error Bounds for Linear Equation Solving](https://netlib.org/lapack/lug/node80.html).
- Richard Barrett et al., [Templates for the Solution of Linear Systems: Building Blocks for Iterative Methods](https://www.netlib.org/templates/templates.html), SIAM 1994, §§2.2–2.3 and 3. Jacobi, Gauss–Seidel, Krylov methods and stopping.
- SciPy developers, [scipy.integrate.solve_ivp](https://docs.scipy.org/doc/scipy/reference/generated/scipy.integrate.solve_ivp.html), SciPy API reference, method, events, t_eval, rtol and atol. Embedded RK45 behaviour and implicit Radau and BDF choices.
- Jaime Peraire, MIT OpenCourseWare, [16.920J Numerical Methods for Partial Differential Equations, lecture notes](https://ocw.mit.edu/courses/16-920j-numerical-methods-for-partial-differential-equations-sma-5212-spring-2003/pages/lecture-notes/), Spring 2003, Lectures 1–14 and 24–26. PDE classification, FD, FV, FEM and solution methods.
- Stephen Boyd and Lieven Vandenberghe, [Convex Optimization](https://web.stanford.edu/~boyd/cvxbook/), Cambridge University Press 2004, §§4.2 and 9.2–9.5. Convexity, descent, step control and Newton directions.
- John W. Slater, NASA Glenn NPARC Alliance, [Verification Assessment](https://www.grc.nasa.gov/www/wind/valid/tutorial/verassess.html) and [Examining Spatial (Grid) Convergence](https://www.grc.nasa.gov/www/wind/valid/tutorial/spatconv.html). Benchmark calculations, numerical error estimation and asymptotic grid refinement.

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Floating-point representation and error measures | FNC 1.1 · DLMF 3.1 · IEEE 754 | `binary-floating-point`, `error-and-convergence`. Interval, rational and level-index arithmetics deferred. |
| Taylor terms and series expansions | MIT 18.330 topic 1 · FNC 5.4–5.5 | `conditioning-and-stability`, `numerical-differentiation`. Local Taylor analysis supports error estimates. General-purpose series evaluation deferred. |
| Conditioning and algorithm stability | FNC 1.2–1.3 | `conditioning-and-stability`, `direct-linear-solvers` |
| Square systems, polynomial basis, LU, pivoting, norms and cost | FNC 2 · DLMF 3.2 · LAPACK | `direct-linear-solvers`, `interpolation-and-splines`. Storage and fill-in introduced. Specialized banded factorization derivations deferred. |
| Overdetermined systems, least squares, normal equations, QR | FNC 3 · MIT 18.330 topic 8 · LAPACK | `least-squares-approximation`. Householder implementation and generalized least squares deferred. |
| Root problems, brackets, fixed points, Newton and secant | FNC 4.1–4.4 · MIT 18.330 topic 5 · DLMF 3.8 | `bracketed-roots`, `open-root-solvers`. Safeguards introduced. |
| Nonlinear systems, quasi-Newton and nonlinear least squares | FNC 4.5–4.7 | Deferred. Need a dedicated treatment of Jacobian approximations, model reduction and nonlinear residual geometry. |
| Piecewise interpolation and cubic splines | FNC 5.1–5.3 · MIT 18.330 topic 3 · DLMF 3.3 | `interpolation-and-splines` |
| Finite difference rates, fixed and adaptive integration | FNC 5.4–5.7 · MIT 18.330 topics 2–3 · DLMF 3.4–3.5 | `numerical-differentiation`, `numerical-quadrature`. Gaussian exactness introduced. Construction of nodes and weights deferred. |
| IVPs, systems, Euler, Runge–Kutta, adaptive RK | FNC 6.1–6.5 · MIT 18.330 topic 4 · DLMF 3.7 · SciPy | `euler-and-runge-kutta`, `adaptive-time-stepping`, `stiffness-and-stability` |
| Multistep implementation, zero-stability and linear recurrences | FNC 6.6–6.8 · DLMF 3.6 | Deferred. BDF appears as a solver choice in `stiffness-and-stability`. Working out multistep coefficients and start-up requires a separate lesson. |
| Matrix analysis, symmetry, definiteness, EVD, SVD, dimension reduction and PCA | FNC 7 · MIT 18.330 topic 9 · LAPACK | `direct-linear-solvers`, `least-squares-approximation`, `iterative-linear-solvers` introduce definiteness, SVD for rank and eigenvalues for iteration. Eigensolvers, SVD algorithms, PCA and low-rank methods deferred. |
| Sparse iterations, Krylov, GMRES, MINRES, CG, preconditioning and matrix-free work | FNC 8 · Barrett et al. | `iterative-linear-solvers` covers Jacobi, Gauss–Seidel and Krylov choice and cost. Power/inverse iteration, algorithmic Krylov derivations, MINRES and matrix-free implementation deferred. |
| Global polynomial interpolation, barycentric form and node choice | FNC 9.1–9.3 | `interpolation-and-splines` |
| Fourier and Shannon sampling, bandlimited interpolation, spectral methods and other global techniques | MIT 18.330 topics 6–7 · FNC 9.4–9.7 · DLMF 3.11 | `interpolation-and-splines` explains the aliasing constraint. Refer to DSP for transforms and reconstruction. Orthogonal, trigonometric and minimax approximation, spectral integration and improper integrals deferred. |
| Boundary-value problems, shooting, differentiation matrices, collocation and Galerkin | FNC 10 · MIT 18.330 topic 5 | `partial-differential-equations` introduces boundary conditions and weak form. Shooting, collocation and Galerkin implementation deferred. |
| Diffusion, method of lines, stability and stiffness | FNC 11 · MIT 16.920J lectures 1–7 | `partial-differential-equations`, `stiffness-and-stability`. Financial Black–Scholes application deferred outside the station cases. |
| Advection, wave equations and multidimensional problems | FNC 12–13 · MIT 16.920J lectures 1–14 | `partial-differential-equations` names types and distinguishes spatial representations. Traffic flow, upwinding, wave discretization, tensor-product grids, Poisson solvers and nonlinear elliptic PDEs deferred. |
| Finite elements, finite volumes, boundary integrals and PDE solution methods | MIT 16.920J lecture 1 course outline | `partial-differential-equations` explains weak and conservative forms. Assembly, limiters, boundary integrals and specialized PDE linear solvers deferred. |
| Optimization fundamentals | Boyd and Vandenberghe 4.2, 9.2–9.5 | `numerical-optimization`. Constraints, descent and stationarity introduced. KKT systems, duality and algorithms for general constraints deferred. |
| Iteration acceleration, continued fractions, constants | DLMF 3.9–3.10, 3.12 | Deferred. These specialized evaluation topics sit beyond introductory engineering solver selection. |
| Numerical verification, error estimation, cost and empirical validation | NASA NPARC · FNC 2.5 and 5.5 · VV&A | `verify-a-numerical-result`, `error-and-convergence`. Basic Richardson estimate and observed order. Formal grid convergence index reporting deferred. |

## Outline

**Foundations** explains representation, sensitivity and one-dimensional roots. **Applied Methods** solves coupled systems and reconstructs or summarizes signals. **Advanced Practice** compares simulation algorithms and verifies an engineering result.

| Unit | Lesson ID | Outcome | Earlier preparation | Media |
| --- | --- | --- | --- | --- |
| Numerical error | `binary-floating-point` | Predict lost increments and choose where to convert a timestamp. | Algebra and powers of two | Binary-spacing figure |
| Numerical error | `error-and-convergence` | Classify errors and estimate an observed order. | `binary-floating-point` | Worked replay |
| Numerical error | `conditioning-and-stability` | Propagate small input perturbations and recognise cancellation. | `error-and-convergence`, introductory derivatives | Worked level subtraction |
| Root solvers | `bracketed-roots` | Preserve a bracket and bound the root position. | `error-and-convergence` | Sign bracket figure and root lab |
| Root solvers | `open-root-solvers` | Select Newton, secant or safeguarded steps and diagnose stagnation. | `conditioning-and-stability`, `bracketed-roots` | Root lab |
| Linear solvers | `direct-linear-solvers` | Factorise a small system and interpret residual, condition and cost. | `conditioning-and-stability`, basic matrices | Linear lab |
| Linear solvers | `iterative-linear-solvers` | Trace a Jacobi sweep and predict error propagation. | `direct-linear-solvers` | Linear lab |
| Approximation and calculus | `interpolation-and-splines` | Compare intersample accuracy and recognize end effects. | `error-and-convergence`, `direct-linear-solvers` | Interpolation lab |
| Approximation and calculus | `least-squares-approximation` | Scale a polynomial basis, select a solve and assess predictions. | `interpolation-and-splines`, `direct-linear-solvers` | Worked station fit |
| Approximation and calculus | `numerical-differentiation` | Choose a finite difference under truncation and reading errors. | `conditioning-and-stability`, `interpolation-and-splines` | Derivative error lab |
| Approximation and calculus | `numerical-quadrature` | Integrate rates and check spacing, regularity and cost. | `error-and-convergence`, `interpolation-and-splines`, introductory integrals | Trapezoid figure |
| Time integration | `euler-and-runge-kutta` | Advance a state and compare error against rate evaluations. | `numerical-differentiation`, `numerical-quadrature` | Decay lab |
| Time integration | `adaptive-time-stepping` | Scale local error and choose a tolerance check. | `euler-and-runge-kutta` | Worked tolerance example |
| Time integration | `stiffness-and-stability` | Predict amplification and compare explicit and implicit steps. | `adaptive-time-stepping` | Decay lab |
| Engineering computation and verification | `partial-differential-equations` | Choose spatial representations and check a heat stability limit. | `iterative-linear-solvers`, `stiffness-and-stability` | FD/FEM/FV figure and diffusion lab |
| Engineering computation and verification | `numerical-optimization` | Explain a gradient step and interpret stationarity and bounds. | `least-squares-approximation`, `open-root-solvers` | Worked calibration |
| Engineering computation and verification | `verify-a-numerical-result` | Quantify numerical error and cost relative to a decision margin. | `partial-differential-equations`, `numerical-optimization` | Diffusion lab |

## Labs

| Lab ID | Interaction and expected observation | Assumptions and limits |
| --- | --- | --- |
| `root-comparison` | Increase Iterations from 2 to 5 to see half-width drop from 0.125 to 0.015625 m. On the open-solver lesson, changing Newton start from 1.50 to 0.10 m moves the first update from about 1.417 to 10.05 m. | Positive depth, normalized quadratic target, a fixed [1, 2] m bracket and secant starts 0.5 m apart. Position errors use the known root. Curves below 10⁻¹⁶ m share a display floor. |
| `linear-convergence` | At eight sweeps, compare coupling 0.60 and 0.95 for fast and slow convergence. At 1 the scaled residual vanishes with 50% benchmark error. At 1.10 error grows. | Symmetric 2×2 family chosen to retain the benchmark (1, 1). Jacobi starts at (0.5, 1.5). At coupling 1 the model has no unique solution. |
| `interpolation-comparison` | From 6 to 12 intervals, global polynomial overshoot grows and spline error falls. The linear maximum changes slightly and need not decrease on every pair. Dots stay on all interpolants. | Equally spaced noiseless Runge samples. Natural endpoint curvature is zero. Reported maximum errors use 401 query points. |
| `difference-error` | For h around 10⁻² s, the central estimate has much less error than the forward estimate. Shrinking the step far below 10⁻⁷ s can flatten the binary32 derivative to zero. | Sample precision switch rounds only stored values. Exponential has no noise and exact derivative 1 V/s at zero. |
| `ode-comparison` | At rate 1 s⁻¹, refine 8, 16, 32 steps and compare endpoint errors with evaluation counts. At eight steps and rate 6 s⁻¹, Euler’s amplification is −2, RK4’s is 1.375, Backward Euler’s is 0.25. | Linear scalar decay over 4 s, with known exact solution and closed-form implicit step. Work metrics count explicit rate calls. |
| `diffusion-refinement` | In stable mode, move 8 → 16 → 32 intervals. Maximum final errors are about 0.002045, 0.0005063 and 0.0001263 K. The corresponding update counts are 56, 480 and 3968. At 32 intervals the large-step mode visibly grows a short wave and produces over 8 K error. | Homogeneous 1 m rod and constant diffusivity. Stable mode couples time and space to keep μ = 0.275. Large-step mode uses μ = 0.55 and includes the high-mode seed in both benchmarks. Reset restores lesson defaults in all six labs. |

## Assessment and verification targets

Each lesson has a scored knowledge check and two revealable practice questions. Six unit assessments revisit all 17 lessons. The capstone scores three decisions and separately supplies four criteria for a reproducible station drawdown report. Euler at 32 steps gives 0.0139398 m³, RK4 gives 0.0183158 m³ and the exact endpoint is 0.0183156 m³. The ideal crossing is 3.91202 s. A 1 s starting bracket needs six halvings to bound midpoint error below 0.01 s. The numerical target and distance from the decision boundary are evaluated separately from field evidence.

## Notation

The lesson names the units and scale when a symbol is introduced. In particular, r is a residual in equation units, whereas the error in x uses solution units. In the ODE lessons h is a time step. In refinement formulas h is the discretization being varied. In diffusion, the space spacing and time step are named separately. Norm and condition estimates in examples use compatible scales.

## Future candidates

See the explicit deferrals in the coverage map. Priorities for a follow-on course are robust least squares and numerical rank, sparse Krylov implementation with preconditioners, higher-order adaptive time integration, method-of-lines verification across independent space and time grids, finite element assembly, flux limiters and constrained optimisation.

## Excluded topics

No additional topical exclusions were requested. Engineering applications are civil or generic scientific examples.

## Review record

3 December 2026, Codex implementation review. Cross-checked the required primary sources and independent curricula. Recomputed the worked values and examined keyed distractors, prerequisites, limits and notation. The automated checks cover the course in a standalone catalog, KaTeX rendering, numerical lab benchmarks and their limits. All 132 Node tests passed. A temporary catalog registration compiled the production build and passed the existing 90-test Chromium suite. Course-specific responsive and interaction checks remain with the integration lead. Author-independent technical and instructional review and human subject-matter approval are pending.

Independent technical AI review by Codex Sol on 3 December 2026 reproduced the rounding, root, linear-solver, quadrature, fitting, ODE, optimisation and diffusion examples. It verified the capstone threshold at 3.912023 s and approximately fourfold error reduction per stable diffusion refinement. Integration names the largest final nodal error in the diffusion prompt and links the fitting lesson to the LAPACK least-squares drivers. Human subject-matter expert approval is pending.

Claude Sonnet independently reviewed all 17 lessons, worked values, assessments and lab models on 3 December 2026. Integration added concrete opening problems, corrected the scaled residual benchmark, quantified epoch-clock precision, added a centred cubic fit with a holdout and included a two-mode stiffness calculation. Exercises now show a safeguarded root step, equal-work integration comparison and treatment of unequal derivative gaps.
