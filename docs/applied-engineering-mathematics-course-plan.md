# Applied Engineering Mathematics course plan

## Audience and scope

The course is for STEM professionals, including software engineers entering an unfamiliar engineering discipline. Entry is at secondary-school algebra and graph reading. Trigonometric conventions, calculus and linear algebra are introduced in the lessons. Depth progresses from checking an input ledger to explaining an engineering choice against explicit constraints. SI units and international English apply throughout. Examples are original, synthetic civil engineering exercises. Where a calculation is illustrative, its coefficients and limits are declared as exercise inputs.

The scope follows the shared core of the UWE and UCL engineering syllabi, extended by MIT's applied matrix examples. The supplied Phase 2 starting references anchor the map below. There are no safety-specific topic exclusions for this course. The plan checkpoint was cleared at base commit `663e44a`. Study time is the sum of the lesson estimates for reading, practice and labs, plus 8 minutes per cumulative assessment and 45 minutes for the capstone, for a total of 307 minutes. The practice route is independent of lesson completion.

## Sources

All sources accessed 2026-12-03.

- **UWE**. University of the West of England, *UFMFJ9-30-1 Engineering Mathematics*, 2022–23 module specification, outline syllabus, pp. 3–4. [Module specification](https://info.uwe.ac.uk/modules/specification.asp?file=UFMFJ9-30-1_Engineering_Mathematics_22-23.pdf&urn=2103498#page=3)
- **UCL**. University College London, *MATH0049 Mathematics for Engineers 1*, 2024–25, detailed syllabus, p. 1. [Detailed syllabus](https://www.ucl.ac.uk/mathematical-physical-sciences/sites/mathematical_physical_sciences/files/math0049.pdf)
- **MIT CSE**. Gilbert Strang, *18.085 Computational Science and Engineering I*, MIT OpenCourseWare, Fall 2008, calendar, lectures 1–11 and 21–22. [Calendar](https://ocw.mit.edu/courses/18-085-computational-science-and-engineering-i-fall-2008/pages/syllabus/#calendar)
- **BIPM**. Bureau International des Poids et Mesures, *The International System of Units*, 9th ed., 2019, updated 2026, §§2.3, 3–5. Dimensions, SI prefixes, accepted non-SI units and quantity notation. [SI Brochure](https://www.bipm.org/en/publications/si-brochure)
- **NIST**. Ambler Thompson and Barry N. Taylor, *Guide for the Use of the International System of Units (SI)*, NIST SP 811, 2008, §8.7. Logarithmic ratios and their references. [Chapter 8](https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-8)
- **Precalculus**. Jay Abramson, *Precalculus 2e*, OpenStax, 2021, §§1.2, 3.1, 3.6–3.7, 4.1–4.7, 5.2, 6.1, 8.5 and 9.4. Functions, logarithms, radians and complex representation. [Textbook](https://openstax.org/books/precalculus-2e/pages/1-introduction-to-functions)
- **Calculus I / II / III**. Gilbert Strang and Edwin Herman, *Calculus*, OpenStax, 2016, vol. 1, chs. 3–6, vol. 2, §3.1, and vol. 3, §§2.1–2.4 and 4.3–4.6. Calculus rules, net change, geometric vectors and gradient. [Volume 1](https://openstax.org/books/calculus-volume-1/pages/3-introduction) · [Volume 2](https://openstax.org/books/calculus-volume-2/pages/3-1-integration-by-parts) · [Volume 3](https://openstax.org/books/calculus-volume-3/pages/2-introduction)
- **MIT LA**. Gilbert Strang, *18.06SC Linear Algebra*, MIT OpenCourseWare, Fall 2011, lectures 3–5, 9, 16, 20–21 and 25. Elimination, rank, projections, determinants, eigenvalues and symmetric matrices. [Course materials](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/pages/syllabus/)
- **MIT DE**. Haynes Miller and Arthur Mattuck, *18.03 Differential Equations*, MIT OpenCourseWare, Spring 2010, lectures 3–7 and 11–16. Complex arithmetic, ordinary differential equations and oscillator response. [Lecture notes](https://ocw.mit.edu/courses/18-03-differential-equations-spring-2010/pages/lecture-notes/)
- **EPA**. Lewis A. Rossman, *Storm Water Management Model Reference Manual Volume II: Hydraulics*, US Environmental Protection Agency, 2017, §6.2, and the 2022 addendum, §3.2, p. 9. These support the square-root orifice law and the depth–area–volume relationship. The linear and capped outlet laws and the storm are synthetic. [Hydraulics manual](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P100S9AS.txt) · [Storage shapes](https://www.epa.gov/system/files/documents/2022-02/swmm5-reference-manual-ii-addendum-20220210mas2wr-1.pdf#page=10)

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Quantity dimensions, prefixes and characteristic scales | UWE p. 3; BIPM §§2.3, 3, 5 | `units-and-scaling` |
| Polynomials, rational and piecewise functions, domains | UWE p. 3; Precalculus §§1.2, 3.6–3.7 | `engineering-functions` |
| Partial fractions | UWE p. 3 | Introduced for simple distinct factors in `accumulation-and-balance`. Method practice is deferred. |
| Trigonometric functions, radians, phase | UWE p. 3; Precalculus §§5.2, 6.1 | `engineering-functions` |
| Exponential and logarithmic functions | UWE p. 3; Precalculus ch. 4; NIST §8.7 | `exponentials-and-logarithms` |
| Complex roots, algebra, rectangular/polar/exponential forms, Argand diagram, principal phase and De Moivre | UWE p. 3; Precalculus §§3.1, 8.5; MIT DE lectures 5–6 | `complex-numbers` |
| Euler representation and single-frequency sums | UWE p. 3; MIT DE lectures 6–7 | `phasors-and-phase` |
| Scalar/vector quantities, forces, positions, components, addition, unit vectors, dot and cross products, 3D geometry | UWE p. 3; UCL detailed syllabus; Calculus III §§2.1–2.4 | `vectors-and-projections` |
| Matrix properties, determinants, inverse, Gaussian elimination and linear systems | UWE p. 3; MIT CSE lectures 1, 3; MIT LA units I–II | `matrix-models` teaches modelling and solution checks. Determinants, inverses and elimination are introduced. |
| Eigenvalues, eigenvectors, positive definiteness | UWE p. 3; MIT CSE lectures 5–7; MIT LA units II–III | `eigenvectors-and-modes`, with positive definiteness for symmetric stiffness |
| Geometric least squares | MIT CSE lectures 10–11; MIT LA lecture 16 | `least-squares-fit` |
| Limits, standard derivatives, linearity, product, quotient, chain, higher derivatives, turning points | UWE p. 3; UCL detailed syllabus; Calculus I chs. 3–4 | `rates-and-derivatives`, `sensitivity-and-optima` |
| Parametric differentiation, sequences/series, binomial theorem, Maclaurin and Taylor expansions | UWE p. 3 | `rates-and-derivatives` for rates along time-parameterised positions; `sensitivity-and-optima` for first-order Taylor. General expansions and convergence deferred |
| Partial derivatives, multivariable chain rule, gradient and divergence | UCL detailed syllabus; MIT CSE lectures 21–22; Calculus III §§4.3–4.6 | `sensitivity-and-optima` for partials, gradients and chain rule; divergence deferred with field calculus |
| Definite/indefinite integrals, standard integrals, by parts, mean, root mean square, centroid and area moments | UWE p. 3; UCL detailed syllabus; Calculus I chs. 5–6 | `accumulation-and-balance` practises signed accumulation. Substitution, integration by parts, centroid and area moments are introduced with further practice deferred. |
| First-order equations, simple modelling, initial and boundary conditions | UWE pp. 3–4; UCL detailed syllabus; MIT CSE lecture 2 and 21; MIT DE lectures 3–4; EPA §6.2 | `first-order-balances` for initial values and balance modelling; boundary-value machinery and splines deferred |
| Second-order constant-coefficient equations, natural/forced response, cooling and mechanical/electrical analogues | UWE pp. 3–4; UCL detailed syllabus; MIT CSE lectures 8–9; MIT DE lectures 11–16 | `first-order-balances` for cooling analogy; `second-order-response` for civil vibration and equivalent equation forms |
| Impulses and Laplace transforms, inverse transforms, standard transforms, transform solutions | UWE p. 4; MIT CSE lecture 4 | Deferred to continuous-time system analysis |
| Time stepping, difference equations, numerical integration, Newton's method, programming and computer-based solution | UWE p. 4; UCL detailed syllabus; MIT CSE lectures 2, 10 | `choosing-a-model` contrasts available analytic forms and time-stepping conceptually; algorithms, convergence, trapezium/Simpson and Newton's method belong to Numerical Methods, simulation execution to Modeling & Simulation, programming fundamentals to its own sequence |
| Mean, standard deviation, correlation, statistical regression | UCL detailed syllabus | Probability, Statistics & Data Analysis; `least-squares-fit` covers deterministic geometry and `accumulation-and-balance` covers time averages |
| Fourier methods and discretised transforms | MIT CSE course outline | Digital Signal Processing owns discrete transforms; continuous expansions deferred |
| Advanced networks, trusses, finite elements and elliptic equations | MIT CSE calendar beyond the assigned lectures | Deferred to structural and computational specialisms |

## Outline

### Quantities and representations

Start with quantities that can be audited, then encode periodic measurements.

| Unit | Lesson ID and title | Earlier lesson prerequisites | Outcome and media |
| --- | --- | --- | --- |
| Quantities and functions | `units-and-scaling` Units, dimensions and scale | Secondary algebra and graphs | Convert a rate and compare physical scales. |
| | `engineering-functions` Functions and operating ranges | `units-and-scaling` | Select a function, domain and units for an operating regime. Figure of a capped outlet law. |
| | `exponentials-and-logarithms` Exponentials and logarithmic ratios | `engineering-functions` | Recover elapsed time or a ratio from an exponential or logarithmic expression. |
| Complex representation | `complex-numbers` Complex numbers in two forms | `engineering-functions`, `exponentials-and-logarithms` | Convert, combine and interpret complex numbers. Complex-plane figure. |
| | `phasors-and-phase` Phasors and phase | `complex-numbers` | Combine two same-frequency measurements. Phasor lab. |

### Geometry and change

Express how measurements interact and predict how changes accumulate.

| Unit | Lesson ID and title | Earlier lesson prerequisites | Outcome and media |
| --- | --- | --- | --- |
| Linear models | `vectors-and-projections` Vectors, projections and moments | `engineering-functions` | Resolve force and displacement in physical directions. Force projection figure. |
| | `matrix-models` Matrices and coupled equations | `vectors-and-projections` | Assemble and solve a coupled model and check its rank and residual. |
| | `least-squares-fit` Least squares as projection | `matrix-models` | Fit a deterministic calibration and inspect residuals. Calibration lab. |
| | `eigenvectors-and-modes` Eigenvectors and coupled modes | `matrix-models` | Interpret stiffness along decoupled directions. Two mode shapes. |
| Calculus | `rates-and-derivatives` Derivatives and local rates | `engineering-functions`, `exponentials-and-logarithms` | Calculate and interpret local rates with units. Secant and tangent figure. |
| | `sensitivity-and-optima` Sensitivity and constrained optima | `rates-and-derivatives`, `vectors-and-projections` | Compare local effects and check a bounded optimum. |
| | `accumulation-and-balance` Integrals and net change | `rates-and-derivatives` | Accumulate signed rates and weighted quantities. Hydrograph area figure. |

### Dynamic models

Write a balance, solve it under stated assumptions, and compare models for a decision.

| Unit | Lesson ID and title | Earlier lesson prerequisites | Outcome and media |
| --- | --- | --- | --- |
| Dynamics and decisions | `first-order-balances` First-order balances | `accumulation-and-balance`, `exponentials-and-logarithms` | Solve a storage balance through a change of input. Basin pulse lab. |
| | `second-order-response` Second-order vibration and damping | `first-order-balances`, `phasors-and-phase`, `eigenvectors-and-modes`, `rates-and-derivatives` | Distinguish decay, oscillation and harmonic forcing in a structural mode. |
| | `choosing-a-model` Model assumptions and trade-offs | `first-order-balances`, `sensitivity-and-optima`, `least-squares-fit` | Compare model choices against two constraints and name the evidence that could change the decision. Basin pulse lab with a capped comparison. |

Every unit closes with a cumulative assessment. The capstone uses a basin with an incoming square pulse and compares two linear outlet settings and a hypothetical controlled cap under nominal and higher inflow. The work product records inputs, trajectories, peak margins, a conservation check and a recommendation conditional on the evidence. Closed decisions are scored. A separate rubric guides review of the work product.

## Labs

- **Add two vibration phasors** (`phasors-and-phase`). Vary relative phase in degrees with two equal fixed amplitudes. Observe waveform cancellation and amplitude recovery. The two measurements share a frequency, location or defined response quantity, and clock.
- **Fit a level sensor** (`least-squares-fit`). Adjust a simulated high-level reading offset in millimetres. Compare the fitted line and signed residuals. The three distinct input depths are treated as exact and the readings have equal weight. The exercise interprets geometric fit only.
- **Route a storage pulse** (`first-order-balances`, `choosing-a-model`). Adjust pulse inflow and outlet coefficient. Observe peak depth, discharge and drawdown over time, comparing a fixed outflow cap where the decision requires it. Storage area is constant, the input is a square pulse, the initial depth is known, and the outflow laws omit downstream feedback, overtopping and losses. The capped case illustrates an assumed control law over the lab's parameter range.

## Symbols and conventions

| Context | Symbols and units |
| --- | --- |
| Basin and flow | Time $t$ and pulse duration $T_p$ (s), depth $h$ (m), area $A_s$ (m²), volume $V$ (m³), flow $Q$ (m³/s), outlet coefficient $k_q$ (m²/s), time constant $\tau$ (s). Subscripts distinguish initial, final, input, output, reference or equilibrium values. |
| Periodic response | Period $T$ (s), cyclic frequency $f$ (Hz), angular frequency $\omega$ (rad/s), angle $\theta$ or phase $\phi$ (rad unless marked degrees), imaginary unit $i$, complex number $z$ and phasor $Z$. Phase is relative to a specified cosine and clock. |
| Linear algebra | Bold uppercase $\mathbf A$ denotes a matrix and bold lowercase letters denote vectors. $\mathbf K$ is stiffness (N/m), $\mathbf F$ is force (N or kN as marked), $\mathbf r$ is a position or lever arm (m), and $\mathbf u$ is displacement (m unless marked). |
| Mechanics | Modal displacement $u$ (m), mass $m$ (kg), stiffness $k_s$ (N/m), viscous damping $c$ (N·s/m), natural frequency $\omega_n$ (rad/s) and damping ratio $\zeta$ (dimensionless). |
| Generic mathematics | $x,y$ denote example-specific coordinates or inputs and outputs with units defined locally. A prime denotes differentiation with respect to the stated independent variable. |

## Future candidates

- General Taylor and binomial series, convergence, and higher-order approximations could extend the local models lesson once the need for error bounds is established.
- Field calculus, boundary-value problems and splines serve later hydraulics, structural and numerical courses.
- Impulses, continuous Fourier series, Laplace transforms and general coupled dynamics serve later system analysis.
- Detailed matrix factorisations, stability and conditioning, quadrature, and solver convergence belong with Numerical Methods. Discrete Fourier methods belong with Digital Signal Processing. Statistical inference and regression interpretation belong with Probability, Statistics & Data Analysis.
- Simulation experiment design and credibility workflows belong with Modeling & Simulation. Network and finite-element assembly can be revisited with domain models.

## Excluded topics

None.

## Review record

On 2026-12-03, the Codex implementation author checked the lesson calculations and assessment keys by substitution, verified course equations with KaTeX and compared the lab models with analytic cases. The basin check covered both cap transitions, continuous depth and discharge, and conservation across the model range. Author review corrected the MIT lecture links and aligned the assumed outlet laws with their stated operating ranges. Independent Codex technical review verified all 37 scored answers, six figures, 73 phase settings, 25 calibration offsets and 416 storage scenarios. The phasor exercise now identifies the measured signal as a delayed copy. Human subject-matter expert approval is pending.

2026-12-03, independent Claude instructional review. Added a computable slope and intercept derivation, plus direct practice on forced amplitude and phase. The coverage map distinguishes introductory exposure to integration methods and matrix properties from practiced outcomes.
