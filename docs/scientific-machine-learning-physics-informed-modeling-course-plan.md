# Scientific Machine Learning & Physics-Informed Modeling course plan

## Audience and scope

STEM practitioners entering from software, simulation or measurement. Start with reading axes, converting SI quantities, interpreting a rate and rearranging an equation. Later lessons refresh curvature, exponential decay, projection, covariance and chain rules at first use. Equivalent preparation is welcome. A browser suffices for the required labs. Optional code runs on a CPU. Use international English and SI units. The authorised scope is Course 12 plus the common attachment requirements, using Batch 18's reserved ID and Modeling, Simulation & High-Performance Computing discipline. Run the entire authoring sequence. Integration owns publication; separate review follows authorship.

A synthetic environmental station needs to predict when an instrument's mounting strip has cooled enough for a reading and to estimate diffusivity from a sensor. We choose a one-dimensional teaching strip with a subtracted reference temperature, fixed endpoints, constant diffusivity and no internal heating. Companion cases transfer the reasoning to closed fluid transport and oscillation. The course owns learned physical models, residuals, inverse estimation and hybrid choices. Numerical Methods owns general solvers, CFD owns fluid discretization, Instrumentation owns calibration, and VV&A owns the evidence framework. No concurrent Batch 18 course is required.

## Preparation by stage

| Skill | First use | Preparation |
| --- | --- | --- |
| Read a field profile, interpret a slope and a curvature | heat-model | heat-brief and a local visual refresher |
| Explain initial and endpoint values and update a row of cells without overwriting it | heat-baselines | heat-model and [Numerical Methods](../src/courses/numerical-methods/content/advanced.js) lesson `partial-differential-equations` |
| Split by whole run and compute root mean square error | compare-surrogates | surrogate-brief and [AI & ML](../src/courses/ai-ml/content/additions.js) lesson `foundations-sup-eval` |
| Compute a dot product, distinguish a mode from its coefficient | pod-surrogates | compare-surrogates and local projection bridge |
| Read covariance and an uncertainty interval | gp-surrogates | compare-surrogates and local covariance bridge. [Statistics](../src/courses/probability-statistics-data-analysis/content/inference.js) `confidence-intervals` is an optional comparison of interval meanings. |
| Apply the chain rule to a derivative through several operations | residual-fit | derivative-bridge |
| Identify a parameter from a changed observation | estimate-diffusivity | inverse-brief and heat-baselines |
| Estimate a state from a prior and a measurement | assimilate-readings | estimate-diffusivity and local variance refresher |
| Recognise a time evolution, then a map between functions | heat-operator | neural-dynamics and operator-brief |
| Match reference quantities and distinguish verification from validation | release-evidence | heat-baselines and [CFD](../src/courses/fluid-dynamics-computational-fluid-dynamics/content/evidence.js) `evidence-and-validation`, Modeling & Simulation `verification-and-validation`, VV&A `numerical-verification` |
| Profile equal work and interpret timing spreads | compare-cost | heat-baselines and HPC `hpc-clusters-slurm-profiling` |

Repository calibration used Radar's `what-is-radar` (3 concepts, 3 questions, trace the signal), `how-an-echo-measures-distance` (3, 2, change range and compare delay), `pulse-echo` (4, 11, change width/separation then repetition frequency), and `iq-phasors-spectra` (3, 4, static/worked trace, no lab prompt). Their teaching sequence moves from what a returned signal is, through echo delay and round-trip range, to pulse separation and range folding, then in-phase/quadrature components, complex rotation and frequency bins.

## Sources

The two independent curriculum anchors are the MIT course notes index and ETH's actual course timeline. Inspected 11 December 2026. The table maps their sequences before adding the attachment's specialist topics.

- Chris Rackauckas, *Parallel Computing and Scientific Machine Learning: Methods and Applications*, MIT 18.337J/6.338J, lecture notes index and SciML, differentiating and benchmarking notes. [MIT course notes](https://book.sciml.ai/)
- Siddhartha Mishra and Ben Moseley, *Deep Learning in Scientific Computing*, ETH Zurich 401-4656-21L, Spring 2023. Lecture 13 p. 2 gives the course sequence, pp. 3–5 compare hybrid forms, pp. 38–43 introduce neural dynamics. [Course page](https://camlab.ethz.ch/teaching/deep-learning-in-scientific-computing-2023.html) · [Course timeline and hybrid lectures](https://ethz.ch/content/dam/ethz/special-interest/math/applied-mathematics/camlab-dam/documents/DLSC2023/DLSC23_13_introduction_to_differentiable_physics_part2.pdf#page=2)
- Lawrence Sirovich, “Turbulence and the Dynamics of Coherent Structures. I. Coherent Structures,” *Quarterly of Applied Mathematics* 45(3), 561–571 (1987). Covariance modes and snapshot method. [AMS](https://www.ams.org/qam/1987-45-03/S0033-569X-1987-0910462-6/S0033-569X-1987-0910462-6.pdf)
- Carl Edward Rasmussen and Christopher K. I. Williams, *Gaussian Processes for Machine Learning*, MIT Press (2006), §2.2, printed pp. 15–19 and Algorithm 2.1. [Regression chapter](https://gaussianprocess.org/gpml/chapters/RW2.pdf#page=9)
- Maziar Raissi, Paris Perdikaris and George Em Karniadakis, *Physics Informed Deep Learning*, Parts I and II (2017), continuous-time residual and inverse parameter examples. [Part I](https://arxiv.org/abs/1711.10561) · [Part II](https://arxiv.org/abs/1711.10566)
- Ricky T. Q. Chen, Yulia Rubanova, Jesse Bettencourt and David Duvenaud, “Neural Ordinary Differential Equations,” NeurIPS (2018), §§1–2. [Paper](https://papers.nips.cc/paper_files/paper/2018/hash/69386f6bb1dfed68692a24c8686939b9-Abstract.html)
- Lu Lu, Pengzhan Jin, Guofei Pang, Zhongqiang Zhang and George Em Karniadakis, “Learning nonlinear operators via DeepONet based on the universal approximation theorem of operators,” *Nature Machine Intelligence* 3, 218–229 (2021). Architectural description. [Article](https://doi.org/10.1038/s42256-021-00302-5) · [2020 revision of the 2019 preprint](https://arxiv.org/abs/1910.03193v3)
- Zongyi Li, Nikola Kovachki, Kamyar Azizzadenesheli, Burigede Liu, Kaushik Bhattacharya, Andrew Stuart and Anima Anandkumar, “Fourier Neural Operator for Parametric Partial Differential Equations,” ICLR (2021), §§3–4. [Paper](https://arxiv.org/abs/2010.08895v3)
- NumPy contributors, *NumPy reference*, `numpy.linalg.svd`. PyTorch contributors, *Automatic differentiation package*. JAX contributors, *Transformations: grad and vmap*. DeepXDE contributors, *DeepXDE*, solver families and backends. [NumPy](https://numpy.org/doc/stable/reference/generated/numpy.linalg.svd.html) · [PyTorch](https://docs.pytorch.org/docs/stable/autograd.html) · [JAX](https://docs.jax.dev/en/latest/101/transformations.html) · [DeepXDE](https://deepxde.readthedocs.io/en/latest/)

- The remediation on 11 December 2026 checked the fixed-end heat stencil and stability condition, the direct scalar special case of the discrete Kalman measurement update, the hard boundary factor, the shared-face flux balance, and differentiation through solver operations. [TU Delft MUDE, equation (1.11) and stability](https://mude.citg.tudelft.nl/book/2025/numerical_methods_for_PDEs/diffusion_equation.html#stability) · [Welch and Bishop, Table 1-2](https://w3.impa.br/~pcezar/cursos/tvc/kalman_intro.pdf#page=5) · [DeepXDE, Geometry.boundary_constraint_factor](https://deepxde.readthedocs.io/en/stable/modules/deepxde.geometry.html#deepxde.geometry.geometry.Geometry.boundary_constraint_factor) · [Ketcheson, LeVeque and del Razo, Finite volume methods](https://www.clawpack.org/riemann_book/html/Approximate_solvers.html#finite-volume-methods) · [Rackauckas, MIT note 11](https://book.sciml.ai/notes/11-Differentiable_Programming_and_Neural_Differential_Equations/)

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| SciML foundations; data, physics and hybrid workflow | MIT 03, ETH introduction; attachment | heat-brief, heat-model, neural-dynamics |
| Serial code, loops and profiling | MIT 02, 04, 18 | heat-baselines, compare-cost |
| Parallel basics, flavors, MPI and GPUs | MIT 05, 06, 12, 13 | HPC refresher in compare-cost; detailed implementation deferred to HPC |
| Ordinary differential equations and stiffness | MIT 07, 09; ETH lecture 13 | neural-dynamics; stiff solver implementation deferred to Numerical Methods |
| Forward/reverse automatic differentiation and parameter derivatives | MIT 08, 10, 11, ETH differentiable physics I–II | derivative-bridge, differentiate-the-solver |
| Partial differential equations and reference solvers | MIT 14, attachment | heat-model, heat-baselines, release-evidence |
| Physics-informed learning and loss formulation | MIT 15; ETH PINN introduction, applications, limitations/extensions and tutorials | residual-fit, enforce-constraints; high-dimensional solver algorithms deferred |
| Probabilistic programming, sensitivity, uncertainty programming | MIT 16, 17, 19; ETH uncertainty tutorial | gp-surrogates, estimate-diffusivity, assimilate-readings, release-evidence; full probabilistic programming and global sensitivity algorithms deferred |
| Function approximation, PyTorch, cross-validation | ETH deep learning I–II and regression tutorials | compare-surrogates, neural-surrogates; image classification/convolution tutorial deferred to Computer Vision |
| Surrogates, reduced order and proper orthogonal decomposition | attachment, Sirovich | compare-surrogates, pod-surrogates |
| Gaussian process regression, neural surrogates | attachment, Rasmussen–Williams | gp-surrogates, neural-surrogates |
| Initial/boundary conditions, residual, automatic differentiation, weighting | attachment, Raissi et al., ETH | heat-model, derivative-bridge, residual-fit, enforce-constraints |
| Differentiable simulation, inverse problems, parameter fit and assimilation | MIT 11, ETH inverse work, attachment | estimate-diffusivity, differentiate-the-solver, assimilate-readings |
| Operator introduction, operator networks, DeepONet, neural/Fourier operators and limits | ETH operator sequence and tutorials, attachment | heat-operator, operator-architectures, release-evidence |
| Neural ordinary differential equations | ETH hybrid lecture, Chen et al., attachment | neural-dynamics |
| Conservation-aware learning, fluid transport | attachment, MIT 15, ETH hybrid lecture | conserve-transport |
| Extrapolation, generalization across regimes, verification and limits | attachment, ETH PINN/operator limits | compare-surrogates, gp-surrogates, heat-operator, release-evidence |
| Scientific reproducibility and efficiency | MIT 18 and final project, ETH projects, attachment | compare-cost, release-evidence, station-decision |

## Outline

### Foundations · Find a trustworthy comparison

| Unit and lesson ID | Opening case, teaching order and outcome | Earlier preparation and media |
| --- | --- | --- |
| Heat reference · `heat-brief` (6 min, reading) | A station needs a settling estimate. Tell a first-principles model, a fitted model and a hybrid apart. | Entry, strip figure |
| `heat-model` (14 min) | The centre cools first in a sketch. Interpret curvature, diffusivity, initial condition, boundary condition and the partial differential equation. | heat-brief, Warm or cool lab |
| `heat-baselines` (22 min) | Check a displayed 0.61 K at the midpoint. Compare the exact sine decay, a centred difference and a stable time step, then refine. | heat-brief, heat-model, Heat reference lab. Review connects assumptions, error and refinement. |

### Applied · Fit approximations and use constraints

| Unit and lesson ID | Opening case, teaching order and outcome | Earlier preparation and media |
| --- | --- | --- |
| Fast approximations · `surrogate-brief` (6 min, reading) | A repeated sweep is costly. Explain surrogate, training and inference before choosing a model. | heat-baselines |
| `compare-surrogates` (14 min) | Neighbouring pixels from a run appear in both splits. Assign whole profiles and regimes, then compute an error on shared outputs. | surrogate-brief, Hold back lab |
| `pod-surrogates` (22 min) | Two repeating warm shapes can replace a grid. Project a snapshot, rank covariance modes, fit a separate coefficient law and check truncation. | surrogate-brief, compare-surrogates, Surrogate comparison lab |
| `gp-surrogates` (20 min) | A query between known cooling runs needs an error bar. Read covariance, length scale and posterior variance, then probe a shifted regime. | compare-surrogates, pod-surrogates, Probe with a band lab |
| `neural-surrogates` (18 min) | A coordinate network fits sensors without seeing the equation. Compare point and whole-profile predictors, fit a seeded network and check held-out error. | compare-surrogates, Train a small network lab. Review distinguishes fit, projection and uncertainty. |
| Physical constraints · `constraints-brief` (6 min, reading) | Two smooth lines fit one probe. Explain three independent checks on the predicted strip. | heat-model |
| `derivative-bridge` (13 min) | Move the time on a predicted curve and measure how slope changes. Trace forward and reverse automatic differentiation. | constraints-brief, heat-model, Two slopes lab |
| `residual-fit` (21 min) | A cold field solves the interior equation but misses initial heat. Compare residual and solution error, choose collocation and fit weighted rows. | constraints-brief, derivative-bridge, Constraint lab |
| `enforce-constraints` (20 min) | The end mounts cannot be warm. Compare penalties and exact initial/endpoint construction, recheck holdout error. | residual-fit, Constraint lab. Review traces residual, conditions and reference. |
| Estimate from readings · `inverse-brief` (6 min, reading) | Future cooling is uncertain because the material's diffusivity is unknown. Explain forward and inverse questions. | heat-baselines |
| `estimate-diffusivity` (22 min) | A reading is 0.50 K at 0.70 s. Invert decay, bound an estimate and check why time zero gives no information. | inverse-brief, heat-baselines, Inverse lab |
| `differentiate-the-solver` (18 min) | The fitted parameter changes an earlier numerical step. Carry a slope through the solver and check it with two perturbations. | derivative-bridge, estimate-diffusivity, Sensitivity lab |
| `assimilate-readings` (16 min) | A new noisy reading comes in while the station runs. Forecast, calculate a gain and update state with measurement variance. | estimate-diffusivity, Correct a forecast lab. Review separates a gradient, a parameter and a state. |

### Advanced · Reuse and verify learned models

| Unit and lesson ID | Opening case, teaching order and outcome | Earlier preparation and media |
| --- | --- | --- |
| Dynamics and operators · `operator-brief` (6 min, reading) | Each start-up heats a different part of the strip. Preview learned rates and profile-to-profile maps. | heat-model |
| `neural-dynamics` (19 min) | An instrument mount rings after a nudge. Fit or embed a rate, integrate it, and reason about phase and drift. | operator-brief, differentiate-the-solver, Rate to motion lab |
| `heat-operator` (22 min) | A new heat pattern arrives as a full input. Fit mode gains on several profiles, then expose an unseen mode. | operator-brief, pod-surrogates, Operator lab |
| `operator-architectures` (18 min) | One workflow receives irregular output coordinates and another uses full grids. Compare branch/trunk and Fourier mixing, with resolution and transfer limits. | heat-operator, neural-surrogates, Keep frequencies lab |
| `conserve-transport` (17 min) | A tracer disappears between cells of a closed channel. Exchange a shared flux and audit the total inventory. | heat-baselines, operator-architectures, Move dye lab. Review distinguishes fixed-input, operator and conservation claims. |
| Engineering release · `release-brief` (6 min, reading) | The team must choose a default and fallback. Decide what evidence justifies each. | compare-surrogates |
| `release-evidence` (18 min) | A smaller test error hides a new physical regime. Compare code checks, reference error, held-out conditions, uncertainty and measurements. | release-brief, enforce-constraints, heat-operator, Errors by kind lab |
| `compare-cost` (17 min) | A fast prediction required an expensive fit. Separate generation, fit and prediction, and calculate a break-even workload. | release-evidence, heat-baselines, Break-even lab |
| `station-decision` (20 min) | Approve or decline an approximation for synthetic station sweeps. Reproduce a result and write scoped acceptance and fallback. | compare-cost, assimilate-readings, conserve-transport, Choose a limit lab. Unit review precedes capstone. |

## Labs and figures

Every lesson has two or three drawings beside its concepts, 68 in total. The captions are in `content/diagrams.js` and the drawings in `figures/`. `figures/parts.jsx` records one meaning for each colour: exact answer, solver, learned model, start, reading and error. A line pattern, shape or label repeats it. Captions name every invented value as an example.

Labs open with the case that their prompt starts from. Every result is computed in the browser.

| Lab | Opening case and comparison | Assumptions |
| --- | --- | --- |
| Warm or cool a point | 0.8, 1.0 and 0.8 K give −4.0 K/s. A straight slope gives zero, and a dip gets warmer. | 0.1 m spacing, 0.10 m²/s, one held rate |
| Heat reference | 0.50 s, 0.10 m²/s, 10 intervals. At 20 intervals the midpoint error falls to a quarter and the updates grow from 180 to 1,520. | One sine shape, stable steps |
| Hold back points or runs | Single points give 0.051 K. Holding back run 9 gives 0.102 K. | Ten synthetic starts, average of the four most similar samples |
| Surrogate comparison | 0.11 m²/s, 0.50 s, one stored shape, 0.0347 K. Two shapes give 0.0011 K. A third shape in the start cannot be shown. | Seven exact training profiles |
| Probe with a band | 0.05 m²/s, 0.50 s, truth inside the band. A changed start leaves the band where it was. | Fixed kernel, seven noisy readings |
| Train a small network | Three readings, off by up to 0.03 K. Both or the cooling rule alone reach 2 s correctly. | A real network with 25 weights, 1,500 passes, fixed starting weights |
| Two slopes | (2t)² at t = 0.5 with a step of 0.1. The error is smallest near 10⁻⁴ and grows again below it. | 32-bit numbers |
| Constraint fit | Weight 1, soft penalties. Used twice: `residual-fit` shows the residual, `enforce-constraints` shows the start and the ends. | Least-squares trial fit, not a network. One reading that is 0.09 K too high |
| Inverse estimate | One reading at 0.70 s with a known start. An unknown start leaves 91 equal fits, and time zero gives no diffusivity. | Synthetic reading, seeded error |
| Sensitivity | 0.10 m²/s and 4 steps give −4.10 K per m²/s, checked by two extra runs. | One amplitude, factor 2 s/m² per step |
| Correct a forecast | A forecast that starts 0.3 K too low, with eight readings. A fixed sensor offset misleads it without widening the band. | Scalar Kalman update, invented errors |
| Rate to motion | Exact rate and Euler steps of 0.05 s, where the swings grow to 0.80 m. Then a wrong rate with a good solver. | Undamped mount, 2 rad/s |
| Operator comparison | 0.7, 0.1 and 0.8 K of three shapes. The fitted map is off by 0.060 K and the grid by 0.001 K. | One gain per shape, fixed material and time |
| Keep frequencies | Frequencies 1, 3 and 9 on 32 samples with 0 to 3 kept. On 16 samples the ripple appears at 7. | Kept frequencies pass unchanged |
| Move dye | Half of each cell moves on, total 8.00 g. A loss on one side changes the total. A share above 1 makes a cell negative. | Closed channel, made-up rule |
| Errors by kind | 2 changed starts in 20 pass together at 0.020 K and fail separately at 0.060 K. | Errors of the fitted heat operator |
| Break-even | 200 ms once, then 1 ms against 5 ms, 100 fields. The totals meet at 50. | Assigned times, equal quality not checked |
| Choose a limit | Limit 0.30 K. 0.40 K accepts 21 starts without a failure, and 0.50 K accepts 5 wrong answers. | 50 synthetic starts, 1 and 5 cost units |

`browser/scientific-machine-learning-physics-informed-modeling.spec.js` follows the lab prompts and sweeps the controls. Exact sample tables stay available below the field labs.

## Independent witnesses and data provenance

All temperatures, properties, observations and training traces are synthetic. Use a fixed 1 m strip, unit initial excess in the first sine mode, and 0.1 m²/s for the base case. Cases below were calculated in Python independently of the eventual implementation. The exact formula is the separated solution to the fixed-end heat equation. The equally spaced discrete sine vector's decay per step is `1 - 4 Fo sin²(π/(2N))` with `N` intervals and `Fo` the diffusion number.

| Witness | Expected |
| --- | --- |
| Exact midpoint at 0.50 s | exp(−0.05π²) = 0.6104980253 K |
| Explicit with 10 intervals and 20 steps | 0.6092521671 K, 180 interior updates |
| Refine to 20 intervals with the same diffusion number | 0.6101878642 K, 1,520 interior updates |
| Fit one midpoint observation, 0.50 K at 0.70 s | −log(0.50)/(0.70π²) = 0.1003292754 m²/s |
| Repeat inverse at time zero | diffusivity is unavailable. The midpoint gives the starting amplitude, or the bounded mean when both readings are at time zero. |
| Zero field at 0.50 s | governing residual 0 K/s, midpoint solution error 0.6104980253 K, initial midpoint error 1 K |
| One-mode derivative at 0.70 s and 0.1 m²/s | −0.70π² exp(−0.07π²) = −3.4622287174 K per (m²/s) |
| Exact heat operator multipliers at 0.25 s and 0.1 m²/s, modes 1, 2 and 3 | 0.7813437305, 0.3727078389, 0.1085373430 |
| Assimilation prior 0.60 K, variance 0.04 K²; measured 0.50 K with variance 0.01 K² | gain 0.80, estimate 0.52 K, conditional variance 0.008 K² |
| Closed pair of tracer cells, 6 g and 2 g, transfer 1 g | 5 g and 3 g, total 8 g |

Use absolute tolerances around 1e−8 for exact and discrete numerical witnesses, plus rank, endpoint, no-information and out-of-regime checks. Record seeds, data splits, probe locations, scaled loss terms, optimiser settings, tool versions and execution boundaries beside the runnable examples. Benchmark identical outputs on the same host, separate label generation/fit/inference, report repeated timing and distinguish it from operation counts.

Notation uses `x` in m, `t` in s, `L` in m, `u` in K above reference, `α` in m²/s, `Δx` in m, `Δt` in s, `Fo` dimensionless, `r` in K/s for an equation residual, and `ŷ` and `y` in K for predicted and observed temperatures. Scalar losses use dimensionless scaled terms when combining conditions. Mode number `k` is a dimensionless index. Differentiate with respect to a quantity carrying its own units.

## Future candidates

Distributed training and machine profiling internals belong to HPC. Large stiff, implicit and high-dimensional solvers need separate treatment. Image classifiers already have a Computer Vision course. Full Bayesian sampling, global sensitivity, ensemble/variational assimilation, equation discovery and advanced mesh/operator architectures are follow-up work after this one-case derivation and evidence sequence.

## Excluded topics

No special exclusions apply to the synthetic civilian engineering scope.

## Design handoff and fixture decisions

Compared the parent visual specification at `c0f127d7` with the implementation. Its Figure S appears as the compact strip, evidence-route diagram, distinct neural operator panels and assigned cost figure. The operator lab shows starting and resulting profiles at the same physical settings. One metre, fixed ends and the synthetic station remain the shared case.

- S1 spans the heat reference and surrogate labs. The heat reference uses even interval choices so the exact midpoint comparison is a grid node in every preset. It retains the shared half-second refinement witnesses and uses a separate numerical-error plot. The surrogate extension uses two spatial modes in training, an unseen third mode and an interpolated, data-fitted reduced model. A second lesson reveals Gaussian process latent and new-observation uncertainty as distinct readouts.
- S2 fits a quadratic-in-time heat trial family in a small least-squares solve instead of inspecting stipulated linear decay coefficients. Estimated curves, an independent interior residual, initial and endpoint errors and an exact profile comparison are all visible. The zero field gives zero residual and fails the initial profile. The runnable CPU neural example supplies the separate automatic-differentiation case.
- S3 keeps the independently verified 0.50 K at 0.70 s example in the reading, and a seeded probe around the same setting in the lab. The lab can switch between known and fitted amplitude and use a second sample at twice the first time. It profiles the amplitude for each trial diffusivity and counts equivalent grid fits within `1e-12 K²`. Seed 42 with zero noise, first sample 0.70 s and one unknown-amplitude reading gives 91 equal fits on the grid. Two readings give 1 K and 0.10 m²/s, and time zero gives no diffusivity estimate. Independent sensitivity and assimilation witnesses remain in the reading.
- The two bridges and the evaluation lesson were explanation-only at first. They now have a lab, a worked example, practice and a knowledge check. Each technical lesson has a worked example and independent revealable practice. The Sources view uses navigable course links and exposes runnable code, with repository-relative planning links kept in this plan.

## Author validation and handoff

The candidate contains 3 groups, 6 units and 25 lessons (387 estimated minutes). It has 6 unit openings, 3 explanation-only bridges, 16 worked technical lessons with practice and knowledge checks, 6 unit reviews and 1 capstone. The 23 assessments contain 40 scored items. Four lessons have static figures, including two separate diagrams in the operator architecture lesson, for 5 diagrams total. Five individual labs have 7 lesson placements. Codex implemented this course after inspecting the MIT and ETH materials. The Batch 18 design handoff also came from Codex while the design providers were quota-limited. Independent review and human subject-matter approval are separate from this author check.

### Maintainability review

- Checked the plain-English sequence, first-use terms, worked examples, notation and independent questions across all 25 lessons. Verified actual published refresher IDs, backward prerequisites, the first-practice orientation links and sources for all lessons. The course stays in its own manifest, content and media modules. Its five interactive models use deterministic inputs and are independently importable in Node. Lazy imports isolate the lab JSX and runnable example text from the Node catalog. The only registration was temporary for this workstream's checks.
- The six focused Node tests passed, including order and links, grid refinement and endpoints, a separate NumPy Gaussian process solve, constraints, inverse ambiguity and shifted operator behaviour. The PyTorch and NumPy/JAX scripts ran on macOS arm64 CPU. Setup, repeatable inputs and output samples are in the [example record](../src/courses/scientific-machine-learning-physics-informed-modeling/examples/verification.md). The type check and production build passed. The production build emitted package-level `use client` bundler warnings.
- On this arm64 machine, Node v26.14.0 measured about 0.153 ms median for a 1,280-step explicit heat solve and 0.083 ms for one constraint fit with readouts. Each measurement used seven batches of 200 calls after ten warm-up calls, excluding rendering. These local calculation times do not establish browser interaction latency or general model speed. The offline example separately measures complete 21-point predictions with matched inputs and reports the single-run limitations on fit timing.

### Desktop acceptance

- With temporary registration, production Chromium and WebKit served the real domain and course routes. Checks exercised the start link, curricular order, search by concept text, direct preparation, formula definitions, diagrams, revealable practice, glossary lookup, the Sources and reference views, and persistence of completion and scores. Four static lesson placements and all seven lab placements rendered at 1280 px in both themes with 200% root text and reduced motion. Pointer navigation and select interactions, keyboard changes, table Home/End and diagram Escape exercised the normal controls. Visual inspection of the temperature plots identified collisions between the vertical axis caption and tick labels. The plotted axis units now appear in resizable HTML.

### Mobile acceptance

- The production tests used touch emulation at 320 and 390 CSS px in both browsers and themes, with 200% root text, reduced motion, figure label equivalents and tap-open exact values. Document width stayed within the viewport. Locally scrollable tables retained focus and supported keyboard navigation to both ends. An actual emulated touch on a diffusivity slider changed the result, and reset returned it to the default witness. Select descriptions were shortened and the scoped labels, control values and captions scale with root text. No physical phone was used.

### Adversarial UI testing

- Checked time zero, maximum diffusivity, grid refinement, rank truncation, changed input shape, extrapolation, zero residual with an incorrect initial field, soft and hard endpoints, unknown start amplitude with one or two readings, and a deliberately omitted operator mode. Forced the inverse lab import to fail, exercised practice on the still-usable lesson, and recovered by restoring the import and reloading. The production suite finished 20/20 across Chromium and WebKit. One earlier parallel WebKit run did not activate a practice reveal via a keypress immediately after hash navigation. The current browser test opens the practice section and verifies focus before sending Enter. Three further WebKit repetitions of that route test passed.
- Full catalog, account, learning-path and repository-wide browser gates remain with integration. The examples contain no physical measurements and the lab comparison does not qualify an instrument.

## Independent review remediation

Implemented against registered base `d0c14295`, which includes the accessibility and axis updates from `35eb00fc` as `04042342`. The dispositions below refer to the seven numbered findings in the [independent review](batch-18/reviews/scientific-machine-learning.md).

| Finding | Disposition and witness |
| --- | --- |
| 1 · Whole-run evaluation | The neural lesson and script identify the single trajectory, the zero supervised and two physics-informed training coordinates on the 21-site 0.50 s slice, and separate results at 12 fresh interior residual coordinates and at the 1.30 s extrapolation time. The browser constraint slice includes its own 0.70 K training probe. The NumPy operator verifies that its two full test profiles are absent from the eight full training profiles. The new two-mode mixture gives arithmetic-zero field error. The new three-mode mixture gives 0.059918 K. Both use the same material and elapsed time as training. |
| 2 · Surrogate range boundary | Canonical products use increments of 0.001 m². The lower 0.020 m² and upper 0.080 m² training coordinates classify as within range, including 0.10 × 0.8 and 0.20 × 0.4. A single chart table row carries each corresponding training reading. Checked neighbouring values and the 0.070 m² row that also produced a duplicate key. |
| 3 · Inverse time-zero limit | The inverse reports unavailable diffusivity and a fitted amplitude of 1.000000 K with zero noise. With noise, it uses one reading or the bounded average of two time-zero readings. Practice asks which parameter the reading can estimate. |
| 4 · Objective and uncertainty | The trial displays four dimensionless unweighted losses, their weighted total, the equation contribution and the coefficient penalty separately from evaluation. For the weight-zero soft fit, equation loss is 0.0525283, its contribution is zero, the total is 1.28800 × 10⁻⁸ and the fresh-coordinate residual is 0.277527 K/s. Features use 1 m and 1 s scales and the hard construction fits two free coefficients versus nine. At the Gaussian process default of 0.05 m²/s and 0.50 s the added mode moves the reference from 0.781344 K to 0.694514 K. The unchanged nominal latent interval is 0.749303–0.790129 K. One miss illustrates the omitted input and coverage requires independent runs. |
| 5 · Capstone prescreen and costs | The synthetic manifest supplies the three mode coefficients before prediction. A conservative 0.40 K magnitude limit on the third mode admits 80 starts and routes 20 to the verified solver. The 0.40 K and 0.50 K amplitudes give 0.029959 K and 0.037449 K field error. The assigned total is 380 ms for the screened route and 500 ms for the all-solver route, excluding unpriced prescreening. The scored item retains the 100 accepted query scenario at 300 ms including the setup. |
| 6 · First-use preparation | Added a first-step heat substitution and an explanation of exponential decay, heat flux and insulation, a sampled dot product and uncentred covariance bridge, and spatial frequency and channel definitions. Used training passes or training data in the choices, expanded plot metric and table terms, and stated the scalar gain units. The earlier forward Euler explanation remains in place. |
| 7 · Sources and choices | Replaced the repeated spacing problem with a 0.08 m grid, and used plausible grid and start changes as alternatives in the diffusivity question. Added passage-level method references, pinned the operator papers and Neural ODE proceedings, and linked the separate solver differentiation and heat operator lessons in Sources. The operator lab identifies the separate vertical scales and the Gaussian process table includes both plotted spread lines. |

The 25 lesson headers use distinct context sentences with their original learning objectives. Existing course, lesson, assessment and question IDs and scored option positions stay compatible with saved progress.

### Maintainability review

- Checked the integrated course and focused test diff for scope, stable IDs, learning objectives, import paths, source targets and synthetic assumptions. The existing lazy lab and Sources entry points remain course-owned.
- Both Python examples ran on macOS arm64 CPU with Python 3.15.2, NumPy 2.5.5, PyTorch 2.15.0 and JAX 0.12.1. The PyTorch outputs reproduced the independent field and residual witnesses to six decimal places. Supervised and physics-informed fits gave 0.010870 and 0.017029 K reference field error, 0.255016 and 0.006160 K/s on the fresh residual coordinates, and 0.039403 and 0.015497 K at 1.30 s. At a 0.01 K endpoint tolerance both networks fail. This run’s prediction medians were 0.69 μs analytic, 92.07 μs stencil and 13.72/13.76 μs neural, under the example’s stated setup and caching procedure. The JAX derivative and centred difference agreed at −3.200000 K per (m²/s). [Reproduction record](../src/courses/scientific-machine-learning-physics-informed-modeling/examples/verification.md)
- Eight focused Node tests passed. The full Node suite had 971 passes and three skipped integration suites that require dedicated PostgreSQL databases. Typecheck and the production build passed. The bundler reported existing package directive and chunk-size warnings. `git diff --check` passed.

### Desktop acceptance

- All 24 scoped production tests passed across Chromium and WebKit (Playwright 1.65.2). The registered routes exercised direct arrival at all 25 lessons, one copy of each learning objective, Sources links and runnable code, search, formula definitions, practice, and completion and score persistence. At 1280 CSS px, Chromium and WebKit exercised the five figures and seven lab placements in Field Paper and Blueprint Dark with 200% root text and reduced motion. The checks included pointer selection, keyboard sliders, accessible axis labels, scrollable exact tables, the capstone prescreen and cost assumptions, and no document overflow.

### Mobile acceptance

- Chromium and WebKit exercised the same media placements, Sources and the capstone at 320 and 390 CSS px in both themes with 200% root text, reduced motion and emulated touch. Touch opened tables and changed a heat slider at 390 px. Reset restored the default witness. Tables scrolled locally and retained keyboard focus. The checks found no page overflow. Physical phone testing remains pending.

### Adversarial UI testing

- Swept 960 surrogate, 63 constraint and 828 inverse settings in Node. Checked exact and neighbouring training bounds, both products at the upper limit, finite readouts, exact hard constraints and flat diffusivity loss at time zero. Tested every capstone start against the exact reference. All selected routes and the all-solver comparison met the error gates.
- The browser witnesses exercised the exact training bounds while editing the sliders, including the single row at 0.070 and 0.080 m² and the training readings at both limits. Both development Chromium boundary tests passed with zero console or page errors during those changes. The production tests also exercised a zero-weight residual, time-zero amplitude, near-threshold operator cases and recovery from a forced lazy lab import failure.
- Human subject-matter approval and physical validation remain pending. The experiments and timing claims apply to the stated synthetic fixtures.
