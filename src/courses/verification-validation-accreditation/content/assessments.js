export const scopeCheck = {
  id: 'scope-check',
  title: 'Check the intended-use argument',
  description: 'Connect the decision boundary to evidence that could challenge the model.',
  questions: [
    {
      id: 'use',
      lessonId: 'intended-use',
      prompt: 'Which extension needs a new intended-use claim for the cooldown model?',
      choices: ['A spelling correction in the evidence inventory.', 'A replay of a recorded bench case under the same conditions.', 'Using the result to choose daytime settings in a planted greenhouse.'],
      correct: 2,
      explanation: 'The new activity introduces a different environment and intended influence on the decision.',
    },
    {
      id: 'assumption',
      lessonId: 'conceptual-validation',
      prompt: 'The new application concerns slow cooling in a corner. Which evidence would challenge the existing single-temperature representation?',
      choices: ['A trace of the correct numerical algorithm.', 'Time-aligned measurements from multiple probe locations.', 'A comparison with another single-temperature implementation.'],
      correct: 1,
      explanation: 'The concern is a spatial effect, so the comparison needs spatial observations.',
    },
  ],
};

export const verificationCheck = {
  id: 'verification-check',
  title: 'Check the implementation and calculation',
  description: 'Choose independent benchmarks and interpret the result at the resolution used.',
  questions: [
    {
      id: 'oracle',
      lessonId: 'software-verification',
      prompt: 'A regression snapshot came from the solver now under review. What addition improves evidence of correctness?',
      choices: ['Replay the same snapshot twice on the same machine.', 'Increase the decimal precision of the snapshot.', 'Compare a small case with an independently calculated result.'],
      correct: 2,
      explanation: 'An independent expected result can expose a bug already captured in the snapshot.',
    },
    {
      id: 'resolution',
      lessonId: 'numerical-verification',
      prompt: 'The numerical allowance is 0.10 K. The 16-step error is 0.1181 K and the 32-step error is 0.0582 K. Which statement follows?',
      choices: ['The benchmark supports the 32-step result within this budget.', 'Both resolutions meet the budget because error decreases.', 'The 32-step result validates the bench model at all starts.'],
      correct: 0,
      explanation: 'The 32-step result is below the benchmark’s numerical allowance. Evidence against the physical bench requires observations.',
    },
  ],
};

export const designCheck = {
  id: 'evidence-design-check',
  title: 'Check the evidence design',
  description: 'Connect data fitness, run structure and robustness to a comparison.',
  questions: [
    {
      id: 'alignment',
      lessonId: 'data-provenance',
      prompt: 'Two batches use different clock origins. Which record best supports comparison?',
      choices: ['A shared plot with labels rounded to whole minutes.', 'Raw logs, a common event marker and the versioned alignment rule.', 'A pooled table sorted by the reported temperature.'],
      correct: 1,
      explanation: 'A common event and traceable transformation put the outputs on the same time basis.',
    },
    {
      id: 'replication',
      lessonId: 'experimental-design',
      prompt: 'Both fan settings run on each of six independently selected input scenarios. What supplies replication for the paired effect?',
      choices: ['The six between-setting differences.', 'The twelve setting-specific endpoints treated as unrelated.', 'All time samples from the two longest trajectories.'],
      correct: 0,
      explanation: 'Within a scenario the responses are deliberately related. Each independent scenario yields one paired contrast.',
    },
    {
      id: 'sensitivity',
      lessonId: 'sensitivity-analysis',
      prompt: 'Fan benefit increases from 2 K at shut vent to 4 K at fully open vent. What should the reviewer request?',
      choices: ['A report that uses only the average 3 K benefit.', 'A report that discards results from the open vent.', 'An account of the interaction and coverage across vent settings.'],
      correct: 2,
      explanation: 'The benefit depends on opening. Use the condition-specific results to test whether the ranking remains credible in the intended envelope.',
    },
  ],
};

export const credibilityCheck = {
  id: 'credibility-check',
  title: 'Check the credibility of a comparison',
  description: 'Identify uncertainty sources and judge independent validation evidence.',
  questions: [
    {
      id: 'source',
      lessonId: 'uncertainty-quantification',
      prompt: 'A smaller time step reduces the numerical gap to the exact solution, but bench agreement stays poor for corner probes. What remains a plausible cause?',
      choices: ['Spatial model discrepancy.', 'Coarse time-step error already shown to be small.', 'An interval becoming wide solely because the printed result has fewer digits.'],
      correct: 0,
      explanation: 'A spatially structured residual can arise from an omitted mixing mechanism. Numerical refinement addresses the specified equations.',
    },
    {
      id: 'reuse',
      lessonId: 'calibration-and-holdout',
      prompt: 'The model is retuned after a holdout condition misses the margin. What now supports an independent predictive claim?',
      choices: ['The same holdout with the new model run twice.', 'A fresh reserved comparison at the relevant conditions.', 'The best residual from the original calibration data.'],
      correct: 1,
      explanation: 'The earlier holdout influenced development. Use fresh evidence to evaluate the revised model.',
    },
    {
      id: 'interval',
      lessonId: 'statistical-validation',
      prompt: 'The paired interval is [−0.65, −0.52] K with margin ±0.50 K. How does the course rule classify it?',
      choices: ['Within margin.', 'Inconclusive.', 'Outside margin.'],
      correct: 2,
      explanation: 'Every value is below −0.50 K, so the interval lies entirely outside the acceptable range.',
    },
  ],
};

export const traceCheck = {
  id: 'trace-check',
  title: 'Check the trace and the baseline',
  description: 'Determine which evidence is relevant and repeatable after a change.',
  questions: [
    {
      id: 'gap',
      lessonId: 'acceptance-and-traceability',
      prompt: 'The trace has a signed approval and a passing plot, but the plot lacks a version and output definition. What is missing?',
      choices: ['The link from the criterion to identifiable evidence.', 'A second copy of the same signed approval.', 'An average score combining every criterion.'],
      correct: 0,
      explanation: 'The reviewer needs to connect the plot to the required quantity and evaluated configuration.',
    },
    {
      id: 'replay',
      lessonId: 'reproducible-baselines',
      prompt: 'A data parser changes how it chooses the sample at 600 s. Which replay deserves priority?',
      choices: ['The independent analytic calculation that never used the parser.', 'The observation alignment and model-to-observation comparisons.', 'The unchanged plan describing the original decision owner.'],
      correct: 1,
      explanation: 'Endpoint extraction affects the reference observations and their paired differences.',
    },
  ],
};

export const decisionCheck = {
  id: 'decision-check',
  title: 'Check the decision and its triggers',
  description: 'Connect scope, findings, authority and change response.',
  questions: [
    {
      id: 'governance-applicability',
      lessonId: 'accreditation-decision',
      prompt: 'A municipal team reads a DoD accreditation instruction. Which decision process governs its independent greenhouse study?',
      choices: ['The DoD process because both cases use simulations.', 'The process applicable to the municipal project and its contract.', 'The NASA process because verification uses an analytic solution.'],
      correct: 1,
      explanation: 'Determine applicability and who holds decision authority for the actual project. A public agency document can supply examples without imposing its process.',
    },
    {
      id: 'authority',
      lessonId: 'accreditation-decision',
      prompt: 'A reviewer finds the evidence meets all screening criteria. What completes accreditation under the teaching governance?',
      choices: ['A recorded decision by the designated authority for that use and baseline.', 'Another test showing the same within-margin result.', 'A new application that uses the model directly for control.'],
      correct: 0,
      explanation: 'Evidence supports the recommendation. The designated authority decides and records the scope and conditions.',
    },
    {
      id: 'change',
      lessonId: 'continuous-validation',
      prompt: 'A new ventilation screen changes the air path. What should a preplanned trigger initiate?',
      choices: ['Continuation until the next software release.', 'Automatic recalibration and immediate resumption.', 'A pause for affected use, impact review and targeted fresh evidence.'],
      correct: 2,
      explanation: 'The changed mechanism can alter the result even with identical software. Apply fallback and reopen the affected claims.',
    },
  ],
};

export const capstone = {
  id: 'greenhouse-credibility-capstone',
  title: 'Review the greenhouse screening package',
  description: 'Prepare a reproducible recommendation for a synthetic bench case, then check your interpretation.',
  task: `You are the independent reviewer of baseline **G1.4**. The bench supervisor wants to rank low and high fan settings at half vent opening before a supervised 600 s trial. The use covers 8–12 K initial excess, heater off and stable ambient. A common sensor offset can cancel in the paired fan contrast, so the absolute mean margin and the minimum improvement answer different questions. A separate physical trial must confirm the ranking before any operating change. A different group also asks to use G1.4 for automated production control.

The package records these three mandatory checks for the screening request.

| Evidence ID | Observation or result | Criterion |
| --- | --- | --- |
| E-07 | Benchmark with 10 K start, constant rate 1/600 s⁻¹, 32 equal forward Euler steps, 600 s endpoint | Absolute benchmark error ≤ 0.10 K |
| E-11 | Ten separate held-out run pairs for the high fan and centre air probe at the 12 K boundary have residuals −0.10, 0.50, 0.40, 0.10, 0.70, 0.20, 0.30, 0.30, 0.00 and 0.60 K, simulated minus observed | Sampling-only 95% paired mean interval contained in ±0.50 K |
| E-13 | The model predicts a high-fan improvement at all three start conditions. Separate bench comparisons at half vent opening and 8, 10 and 12 K starts use ten independent pairs per condition. Mean observed improvements are 0.60, 0.70 and 0.55 K. The respective sample deviations are 0.20, 0.25 and 0.30 K. | At each test condition the lower end of the 95% paired interval for observed low-fan minus high-fan excess must reach 0.20 K and the observed ordering must agree with the model. |

The E-11 residuals are supplied in run order. Treat the paired differences in each comparison as independent and approximately normal. E-07 applies to the specified numerical benchmark and E-11 to its documented fan, probe and starting excess. Neither establishes accuracy throughout the operating range. The package assumes satisfactory version, data provenance, conceptual fit and condition-coverage records for both settings. An engineering interpolation review supports extending the observed E-13 ranking between tested starts within 8–12 K. These scope records and supervised physical confirmation are conditions on the recommendation. It uses a separate numerical budget as a configuration gate.

1. Recompute E-07 using the exact solution and the Euler update, or the convergence lab with eight coarse steps. Recompute E-11 from the supplied residuals, using the NIST multiplier, then use the paired lab at a mean of 0.30 K and scatter scale 1 to check the calculation. Recompute the lower interval bounds from the E-13 summaries.
2. Build a trace from the use to each criterion, evidence item, result, limitation and next action. Outline a replay record with baseline, command or sheet formulas, data units, relevant solver settings and expected outputs.
3. Recommend a disposition for each use request. State who decides, what physical fallback is available, and which change would trigger another review.
4. Suppose a parser correction lowers every E-11 observed endpoint by 0.02 K. Recompute the interval and reconsider the recommendation. Check E-13 separately for setting-dependent corrections that would alter paired differences. Record the decisions to reopen and how to preserve independent confirmation if the model is retuned.`,
  criteria: [
    'Reproduce the benchmark result of about 3.6206 K and the exact value of about 3.6788 K from the documented inputs, and classify the approximately 0.0582 K error against the 0.10 K limit.',
    'Calculate mean residual 0.30 K and sample deviation about 0.2582 K, then classify the 95% interval of roughly [0.115, 0.485] K using unrounded endpoints.',
    'Trace each criterion to its evidence. Reproduce the per-condition E-13 lower bounds of about 0.46, 0.52 and 0.34 K and compare them with the required 0.20 K improvement.',
    'State the municipal governance assumption and identify what checking an invoked agency directive would change. For screening, explain the 12 K high-fan probe limitation and the roughly 0.015 K upper margin slack. Require physical confirmation and designate the bench supervisor as decision owner. Identify production control as a separate use with missing evidence.',
    'Explain why the shifted E-11 interval, about [0.135, 0.505] K, is inconclusive. Check the parser’s effect on E-13 for each fan setting. Describe replay artefacts, a fallback and fresh independent observations for any retuned baseline.',
  ],
  questions: [
    {
      id: 'benchmark',
      lessonId: 'numerical-verification',
      prompt: 'What does E-07 establish for the evaluated release and benchmark?',
      choices: ['The endpoint numerical error is within 0.10 K.', 'Every model-to-bench residual is within 0.10 K.', 'The reference proves the observed temperature is 3.6788 K.'],
      correct: 0,
      explanation: 'The error is about 0.0582 K against the exact result from the same equations, under the benchmark conditions.',
    },
    {
      id: 'boundary-interval',
      lessonId: 'statistical-validation',
      prompt: 'With the capstone residuals, which E-11 result is correct?',
      choices: ['The interval crosses the upper margin at about 0.57 K.', 'The interval of about [0.115, 0.485] K meets the mean criterion.', 'The interval is centred at zero because the sample is matched.'],
      correct: 1,
      explanation: 'The residual mean is 0.30 K and the half-width is about 0.185 K. The upper endpoint stays below +0.50 K.',
    },
    {
      id: 'use-decision',
      lessonId: 'accreditation-decision',
      prompt: 'Assuming the stated evidence package, which recommendation fits the two requests?',
      choices: ['Approve the production controller because the benchmark passed.', 'Hold both requests because the residual mean is positive.', 'Recommend supervised bench screening and return production control for its own evidence.'],
      correct: 2,
      explanation: 'The screening criteria are met in this teaching case. The stronger controller use brings different conditions, influence and evidence needs.',
    },
    {
      id: 'parser-impact',
      lessonId: 'reproducible-baselines',
      prompt: 'Which evidence is directly affected by a parser change that shifts observed endpoints?',
      choices: ['Observed agreement and ordering comparisons using that parser.', 'The exact exponential solution used in the independent benchmark.', 'Only the scope statement in the report.'],
      correct: 0,
      explanation: 'The reported observations feed the paired comparisons. Review the affected trace links while retaining independent benchmark evidence if its inputs and workflow stayed the same.',
    },
  ],
};
