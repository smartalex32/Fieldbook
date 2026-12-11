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
- Carl Edward Rasmussen and Christopher K. I. Williams, *Gaussian Processes for Machine Learning*, MIT Press (2006), §2.2 and Algorithm 2.1. [Regression chapter](https://gaussianprocess.org/gpml/chapters/RW2.pdf)
- Maziar Raissi, Paris Perdikaris and George Em Karniadakis, *Physics Informed Deep Learning*, Parts I and II (2017), continuous-time residual and inverse parameter examples. [Part I](https://arxiv.org/abs/1711.10561) · [Part II](https://arxiv.org/abs/1711.10566)
- Ricky T. Q. Chen, Yulia Rubanova, Jesse Bettencourt and David Duvenaud, “Neural Ordinary Differential Equations,” NeurIPS (2018), §§1–2. [Paper](https://arxiv.org/abs/1806.07366)
- Lu Lu, Pengzhan Jin, Guofei Pang, Zhongqiang Zhang and George Em Karniadakis, “Learning nonlinear operators via DeepONet based on the universal approximation theorem of operators,” *Nature Machine Intelligence* 3, 218–229 (2021). Architectural description. [Article](https://doi.org/10.1038/s42256-021-00302-5) · [Earlier preprint](https://arxiv.org/abs/1910.03193)
- Zongyi Li, Nikola Kovachki, Kamyar Azizzadenesheli, Burigede Liu, Kaushik Bhattacharya, Andrew Stuart and Anima Anandkumar, “Fourier Neural Operator for Parametric Partial Differential Equations,” ICLR (2021), §§3–4. [Paper](https://arxiv.org/abs/2010.08895)
- NumPy contributors, *NumPy reference*, `numpy.linalg.svd`. PyTorch contributors, *Automatic differentiation package*. JAX contributors, *Transformations: grad and vmap*. DeepXDE contributors, *DeepXDE*, solver families and backends. [NumPy](https://numpy.org/doc/stable/reference/generated/numpy.linalg.svd.html) · [PyTorch](https://docs.pytorch.org/docs/stable/autograd.html) · [JAX](https://docs.jax.dev/en/latest/101/transformations.html) · [DeepXDE](https://deepxde.readthedocs.io/en/latest/)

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
| `heat-model` (14 min, bridge) | The centre cools first in a sketch. Interpret curvature, diffusivity, initial condition, boundary condition and the partial differential equation. | heat-brief |
| `heat-baselines` (22 min) | Check a displayed 0.61 K at the midpoint. Compare the exact sine decay, a centred difference and a stable time step, then refine. | heat-brief, heat-model, Heat reference lab. Review connects assumptions, error and refinement. |

### Applied · Fit approximations and use constraints

| Unit and lesson ID | Opening case, teaching order and outcome | Earlier preparation and media |
| --- | --- | --- |
| Fast approximations · `surrogate-brief` (6 min, reading) | A repeated sweep is costly. Explain surrogate, training and inference before choosing a model. | heat-baselines |
| `compare-surrogates` (14 min, bridge) | Neighbouring pixels from a run appear in both splits. Assign whole profiles and regimes, then compute an error on shared outputs. | surrogate-brief |
| `pod-surrogates` (22 min) | Two repeating warm shapes can replace a grid. Project a snapshot, rank covariance modes, fit a separate coefficient law and check truncation. | surrogate-brief, compare-surrogates, Surrogate comparison lab |
| `gp-surrogates` (20 min) | A query between known cooling runs needs an error bar. Read covariance, length scale and posterior variance, then probe a shifted regime. | compare-surrogates, pod-surrogates, Surrogate comparison lab |
| `neural-surrogates` (18 min) | A coordinate network fits sensors without seeing the equation. Compare point and whole-profile predictors, fit a seeded network and check held-out error. | compare-surrogates. Review distinguishes fit, projection and uncertainty. |
| Physical constraints · `constraints-brief` (6 min, reading) | Two smooth lines fit one probe. Explain three independent checks on the predicted strip. | heat-model |
| `derivative-bridge` (13 min, bridge) | Move the time on a predicted curve and measure how slope changes. Trace forward and reverse automatic differentiation. | constraints-brief, heat-model |
| `residual-fit` (21 min) | A cold field solves the interior equation but misses initial heat. Compare residual and solution error, choose collocation and fit weighted rows. | constraints-brief, derivative-bridge, Constraint lab |
| `enforce-constraints` (20 min) | The end mounts cannot be warm. Compare penalties and exact initial/endpoint construction, recheck holdout error. | residual-fit, Constraint lab. Review traces residual, conditions and reference. |
| Estimate from readings · `inverse-brief` (6 min, reading) | Future cooling is uncertain because the material's diffusivity is unknown. Explain forward and inverse questions. | heat-baselines |
| `estimate-diffusivity` (22 min) | A reading is 0.50 K at 0.70 s. Invert decay, bound an estimate and check why time zero gives no information. | inverse-brief, heat-baselines, Inverse lab |
| `differentiate-the-solver` (18 min) | The fitted parameter changes an earlier numerical step. Carry a slope through the solver and check it with two perturbations. | derivative-bridge, estimate-diffusivity |
| `assimilate-readings` (16 min) | A new noisy reading comes in while the station runs. Forecast, calculate a gain and update state with measurement variance. | estimate-diffusivity. Review separates a gradient, a parameter and a state. |

### Advanced · Reuse and verify learned models

| Unit and lesson ID | Opening case, teaching order and outcome | Earlier preparation and media |
| --- | --- | --- |
| Dynamics and operators · `operator-brief` (6 min, reading) | Each start-up heats a different part of the strip. Preview learned rates and profile-to-profile maps. | heat-model |
| `neural-dynamics` (19 min) | An instrument mount rings after a nudge. Fit or embed a rate, integrate it, and reason about phase and drift. | operator-brief, differentiate-the-solver |
| `heat-operator` (22 min) | A new heat pattern arrives as a full input. Fit mode gains on several profiles, then expose an unseen mode. | operator-brief, pod-surrogates, Operator lab |
| `operator-architectures` (18 min) | One workflow receives irregular output coordinates and another uses full grids. Compare branch/trunk and Fourier mixing, with resolution and transfer limits. | heat-operator, neural-surrogates |
| `conserve-transport` (17 min) | A tracer disappears between cells of a closed channel. Exchange a shared flux and audit the total inventory. | heat-baselines, operator-architectures. Review distinguishes fixed-input, operator and conservation claims. |
| Engineering release · `release-brief` (6 min, reading) | The team must choose a default and fallback. Decide what evidence justifies each. | compare-surrogates |
| `release-evidence` (18 min) | A smaller test error hides a new physical regime. Compare code checks, reference error, held-out conditions, uncertainty and measurements. | release-brief, enforce-constraints, heat-operator |
| `compare-cost` (17 min) | A fast prediction required an expensive fit. Separate generation, fit and prediction, and calculate a break-even workload. | release-evidence, heat-baselines |
| `station-decision` (20 min) | Approve or decline an approximation for synthetic station sweeps. Reproduce a result and write scoped acceptance and fallback. | compare-cost, assimilate-readings, conserve-transport. Unit review precedes capstone. |

## Labs and figures

| Asset | Learner action and comparison | Assumptions and accessibility |
| --- | --- | --- |
| Strip figure | Locate both temperature-controlled mounts, the midpoint probe and the position axis | Schematic with equivalent caption |
| Heat reference | Compare exact and explicit difference profiles while changing grid and elapsed time | One mode, uniform interior, stable steps. Label absolute error and count interior updates. |
| Surrogate comparison | Change diffusivity, elapsed time, retained rank and profile family; inspect POD and Gaussian process estimates alongside exact and numerical profiles | Fixed seeded training snapshots and midpoint samples, matched grid comparison. Show midpoint posterior uncertainty separately. |
| Constraint fit | Change residual weight and conditions; compare fitted and zero-field cases against analytical reference | Transparent linear-in-coefficients heat trial fit. Neither a benchmark nor a neural net. Separate runnable neural example demonstrates automatic differentiation. |
| Inverse estimate | Change observation time and deterministic synthetic measurement noise; inspect the loss over diffusivity and a no-information case | One known initial amplitude, fixed ends; report weak sensitivity separately from measurement noise. |
| Operator comparison | Add a mode left out of training and compare the output to exact and ordinary numerical results | Reduced diagonal fit over a fixed physical interval, diffusivity and time. DeepONet and Fourier neural operators appear as concepts beside the reproducible fitted example. |

Use PlotKit and theme tokens with a labelled, non-colour distinction and exact sample tables for every plot. Use native controls and disclosure. Values and actions must remain reachable at 320 and 1280 px in both themes, with enlarged text, keyboard and touch, and reduced motion. Final figure/lab styling follows the integration design handoff.

## Independent witnesses and data provenance

All temperatures, properties, observations and training traces are synthetic. Use a fixed 1 m strip, unit initial excess in the first sine mode, and 0.1 m²/s for the base case. Cases below were calculated in Python independently of the eventual implementation. The exact formula is the separated solution to the fixed-end heat equation. The equally spaced discrete sine vector's decay per step is `1 - 4 Fo sin²(π/(2N))` with `N` intervals and `Fo` the diffusion number.

| Witness | Expected |
| --- | --- |
| Exact midpoint at 0.50 s | exp(−0.05π²) = 0.6104980253 K |
| Explicit with 10 intervals and 20 steps | 0.6092521671 K, 180 interior updates |
| Refine to 20 intervals with the same diffusion number | 0.6101878642 K, 1,520 interior updates |
| Fit one midpoint observation, 0.50 K at 0.70 s | −log(0.50)/(0.70π²) = 0.1003292754 m²/s |
| Repeat inverse at time zero | all diffusivities give 1 K, the loss is flat |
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
- The preparation bridges are explanation-only, with worked reasoning inside the concepts. Each technical lesson has a worked example and independent revealable practice. The Sources view uses navigable course links and exposes runnable code, with repository-relative planning links kept in this plan.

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
