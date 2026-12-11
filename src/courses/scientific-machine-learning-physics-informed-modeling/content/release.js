import { concept, knowledge, lesson, math, practice, reading } from './lesson.js';
import { sources } from './sources.js';

export const release = [
  reading({
    id: 'release-brief',
    title: 'Decide what the instrument can rely on',
    summary: 'Screening familiar designs and running a live instrument place different demands on the evidence.',
    outcome: 'Describe the evidence needed to use a model for a stated station decision.',
    prerequisites: ['compare-surrogates'],
    intuition: 'The station team has several working models. It needs one for reliable screening of known designs and a way to handle conditions outside that evidence.',
    concepts: [
      concept('State the claim as a measurable decision', 'Name the conditions, output, required error and when an answer is due. A model that screens familiar starts for a planned sweep may need different evidence from one controlling a live instrument. Decide what result triggers a direct solver or a request for measurement.'),
      concept('Keep the record reproducible', 'A colleague needs to regenerate the training data and revisit every test result. Keep the assumptions, data version, numerical reference, settings, seed and compute environment alongside the observations. Scientific reproducibility means being able to rerun the stated method and check its results under those conditions.'),
    ],
    sources: [sources.mit, sources.eth],
  }),
  lesson({
    id: 'release-evidence',
    title: 'Verify a learned physical prediction',
    summary: 'A model can match the average temperature and still miss a sharp local feature.',
    outcome: 'Build an evidence table that separates numerical error, model mismatch and physical validation.',
    minutes: 18,
    prerequisites: ['release-brief', 'enforce-constraints', 'heat-operator'],
    intuition: 'The average temperature error of a reduced model falls. The latest held-out profile begins with a sharp feature, and its largest local error rises.',
    concepts: [
      concept('Ask what each kind of reference establishes', 'Code verification checks whether the implementation represents the intended calculation. A known analytic solution and an independently computed update can help. Numerical verification checks how discretization affects the reported result, for example through joint grid and time refinement. Physical validation asks whether predictions match independent measurements well enough for an intended use, after accounting for measurement uncertainty. A synthetic instrument fixture supports an exercise in verification and transfer. It provides no physical measurement evidence. [Review numerical verification](#course/verification-validation-accreditation/numerical-verification).'),
      concept('Separate evidence by physical condition', 'A held-out regime should vary the underlying conditions that could change the answer. Examples include a new starting shape, a different diffusivity range or a different heat exchange at the ends. Compare a learned model with the exact benchmark when one exists and a verified numerical baseline at equal outputs. Use maximum and average errors, condition violations, errors on stress cases, and uncertainty coverage. A narrow uncertainty interval is a modeled claim until checked against independent references.'),
      concept('Define what to do on a failure', 'Set acceptable errors before viewing results. Log a distinct result if a reference is missing or a prediction is outside the tested regime. Use the verified numerical route for an approximation that misses an error or constraint threshold. If the physical boundary really changed, update and validate the physical model before relying on that numerical route. [Compare CFD evidence types](#course/fluid-dynamics-computational-fluid-dynamics/evidence-and-validation) and [model verification and validation](#course/modeling-simulation/verification-and-validation).'),
    ],
    examples: [{ title: 'Read the worst condition separately', text: 'A teaching sweep permits 0.03 K root mean square field error and 0.01 K endpoint error. A fitted candidate gives 0.010 K and 0.004 K on familiar held-out starts. A new start gives 0.055 K and 0.004 K. The endpoints pass in both cases. Use the surrogate only in the familiar tested domain. A pooled field error might hide the failed new start.' }],
    questions: [practice('A solver passes a sine-mode test and predictions match a second solver. What evidence would support using it for a real mount?', 'Collect independent temperature measurements with calibrated sensors and stated uncertainty under representative heat input, materials, geometry and boundary conditions. Compare the quantities needed for the decision against tolerances. Solver agreement alone cannot test those assumptions about the physical mount.')],
    knowledgeCheck: knowledge('release-evidence', 'A sensor interval has about 95% coverage in familiar runs and 60% on new mounting conditions. What result should a report retain?', ['Both rates, with their conditions and sample counts', 'One 95% statement because that is the nominal interval', 'A pooled rate without identifying how many runs changed'], 0, 'The lower shifted coverage is directly relevant to using the interval on the new mount. The sample counts show how many independent runs support each estimate.'),
    sources: [sources.mit, sources.eth, sources.gp],
  }),
  lesson({
    id: 'compare-cost',
    title: 'Measure the cost of reusing a fit',
    summary: 'A quick prediction can take many queries to repay the cost of preparing the model.',
    outcome: 'Separate preparation cost from repeated prediction cost and find a conditional break-even point.',
    minutes: 17,
    prerequisites: ['release-evidence', 'heat-baselines'],
    intuition: 'A slide calls the surrogate fast after it predicts one field quickly. The simulation runs that supplied its labels, the fit and the output-grid conversion took time too.',
    figureAfter: 'Compare cost for an equal workload',
    concepts: [
      concept('Count work and time separately', 'The 10-interval baseline uses 20 steps and 180 interior updates at 0.50 s. These are counts, not elapsed time or equal-cost operations. A matrix product, stencil update and exponential call each do different work. Measure time for a comparable output size, accuracy and workload on stated hardware. Record data generation, fitting, model loading, transfers and prediction separately.'),
      concept('Compare cost for an equal workload', math`Suppose the numerical solver has no extra setup cost. A fitted method takes $T_{\rm setup}$ to generate labels and fit, then $C_{\rm fit}$ time per query. The solver takes $C_{\rm solver}$ per query. Training breaks even in elapsed time at

$$
N_* = \frac{T_{\rm setup}}{C_{\rm solver}-C_{\rm fit}}.
$$

Here $N_*$ is a query count, $T_{\rm setup}$ is in ms and both query costs use ms per matched result. The rule requires a positive denominator and similar workload throughout. If predictions cost as much as an already available reference per query, setup cannot be recovered by repeating queries.`),
      concept('Use measured spans and describe what they include', 'Warm up the methods when testing steady use. Measure repeated calls with the same inputs and outputs, state hardware and software, report medians and ranges, and report any one-time compilation or loading separately. Match batching and transfers to intended use. Count label generation and retraining if the expected workload requires them. See [HPC profiling](#course/hpc/hpc-clusters-slurm-profiling), [CFD computational cost](#course/fluid-dynamics-computational-fluid-dynamics/computational-cost) and [simulation replication](#course/modeling-simulation/replication-and-uncertainty).'),
    ],
    examples: [{ title: 'Assigned costs and a measured comparison', text: 'In an illustrative workload, setup costs 200 ms, solver calls cost 5 ms each and fitted calls cost 1 ms each. Break-even is 200/(5 − 1) = 50 calls, costing 250 ms by either route. The runnable strip comparison times four methods on the same 21 outputs. On one arm64 CPU run, median calls took about 0.67 μs for the analytic formula, 91 μs for the grid and 14 μs for either network. The analytic formula still wins on both error and time in that example. The fitted models also have setup costs and larger errors than the grid.' }],
    questions: [practice('A fitted method takes 800 ms to prepare, then 2 ms per query. The solver needs 6 ms per query. When do their total times first match?', 'The savings per call are 4 ms. Divide 800 by 4 to get 200 calls. Both then take 1,200 ms. The calculation assumes the costs stay constant as calls accumulate.')],
    knowledgeCheck: knowledge('compare-cost', 'The learned method is faster per call at one output point. Where is a fair comparison for a full-field sweep?', ['The solver time for a single interior update', 'The training loss from the same machine', 'Repeated times for whole matched outputs at required accuracy'], 2, 'A per-point result and a complete field answer different requests. Match the returned outputs and compare their quality and time.'),
    sources: [sources.mit, sources.eth],
  }),
  lesson({
    id: 'station-decision',
    title: 'Record a scoped decision for the station',
    summary: 'The station needs a record of when to use its fitted model and when to fall back to a solver.',
    outcome: 'Deliver a reproducible model comparison, a use boundary and a fallback.',
    minutes: 20,
    prerequisites: ['compare-cost', 'assimilate-readings', 'conserve-transport'],
    intuition: 'A colleague will use the model after the original analyst leaves. They need to tell whether a new instrument run is covered by the evidence.',
    concepts: [
      concept('Prepare an evidence packet', 'Describe the one-metre teaching strip, how the endpoints are prescribed, the heat units and the intended screen for a hypothetical station. List the exact and ordinary numerical baselines, held-out profile cases, error tolerances and how you decide if a condition is outside training. Include the seeds and settings that generated fitting inputs, and identify any assumed measurement model.'),
      concept('Record what changed across methods', 'Work from reference to candidate. Put absolute probe error, field root mean square error, endpoint error and any residual on separate lines with units. Include the test sampling and the expected direction of drift where it matters. Record label generation, training and inference costs separately. Where you use counts, give the counted operation and leave runtime as unmeasured.'),
      concept('Tie the fallback to the failure', 'If a case changes the initial shape within the verified physical model, fall back to the ordinary or exact solver for that shape. If a new end condition is suspected, obtain measurements and revisit the physical model. If the inverse reading cannot separate the diffusivity, record it as unavailable and collect an informative measurement. Passing a synthetic case is a scoped result and cannot qualify the physical station by itself.'),
    ],
    examples: [{ title: 'One row from a decision record', text: 'For the 0.50 s, 0.10 m²/s, one-mode teaching check, the 10-interval grid gives 0.609252 K at the midpoint vs 0.610498 K exact. Error 0.001246 K passes an assigned 0.01 K screen. It uses 180 updates. Runtime for this row is unmeasured. If testing a changed boundary condition, the exact reference and the model need to change too.' }],
    questions: [practice('Write a claim the reported half-second evidence can support, then name a nearby claim it cannot support.', 'It supports midpoint agreement within 0.01 K for the stated teaching case. It does not establish the full-field error, speed, agreement with a physical instrument or accuracy for an insulated mount. A reference from the appropriate condition is required for each extension.')],
    knowledgeCheck: knowledge('station-decision', 'A shifted start fails the surrogate but the conventional heat model still applies. What action matches the evidence?', ['Repeat training on the same nominal snapshots', 'Use the verified baseline for the shifted start', 'Keep the surrogate because its training error is small'], 1, 'The failed holdout limits the surrogate’s use. A baseline checked for the changed profile can supply the needed result.'),
    sources: [sources.mit, sources.eth],
  }),
];
