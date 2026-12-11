import { check } from './lesson.js';

export const reviews = {
  'heat-reference': [
    check('insulated-end', 'heat-model', 'A model switches from fixed-temperature ends to insulating ends. What needs to be prescribed?', ['Zero heat flux at each end', 'Zero excess temperature everywhere', 'Zero curvature at each sampled point'], 0, 'An insulated end exchanges no heat. A fixed zero excess is a different condition.'),
    check('finer-update', 'heat-baselines', 'A 0.10 m grid with 0.025 s steps uses a diffusion number of 0.25. Which step preserves it on a 0.08 m grid?', ['0.020 s', '0.025 s', '0.016 s'], 2, 'The step scales as the square of the spacing. Multiply 0.025 s by (0.08/0.10)² = 0.64 to get 0.016 s.'),
    check('reference-evidence', 'heat-baselines', 'A solver matches the exact solution for the synthetic strip. What additional evidence tests the physical mount?', ['Running the same grid again', 'Independent temperatures under representative conditions', 'One more evaluation of the analytic formula'], 1, 'Independent observations address the physical assumptions. Repeating the computation cannot test the actual mount.'),
  ],
  'fast-approximations': [
    check('hold-out-run', 'compare-surrogates', 'Which test separates transfer to an added starting mode from interpolation in time?', ['Alternate training and test points in space', 'Group complete runs by start family', 'Randomly split rows at each time'], 1, 'Hold out the new family as whole runs, so data from the changed condition cannot leak into the fit.'),
    check('projection-error', 'pod-surrogates', 'An exact projection with two modes works, but the two-mode predictor is inaccurate. What might explain this?', ['The coefficient prediction is inaccurate', 'Perpendicular modes cannot be multiplied by coefficients', 'The test profile is always identical to the training mean'], 0, 'The projection gets coefficients using the target field. Inference has to predict those coefficients from available inputs.'),
    check('observe-spread', 'gp-surrogates', 'Latent spread is 0.03 K and independent reading noise spread is 0.04 K. What is the modeled observation standard deviation?', ['0.03 K', '0.07 K', '0.05 K'], 2, 'Adding variances gives 0.0025 K². The square root is 0.05 K.'),
    check('network-choice', 'neural-surrogates', 'A coordinate model looks accurate at the centre. Which extra comparison is needed for a full-field claim?', ['Recompute the training loss at the same probes', 'Check matched held-out profiles including endpoints', 'Report the number of adjustable weights'], 1, 'A centre match can coexist with large errors elsewhere. Compare the result and the physical conditions at the required sites.'),
  ],
  'physical-constraints': [
    check('chain-bridge', 'derivative-bridge', 'At t = 0.25, what is the slope of the scaled calculation (2t)²?', ['1', '2', '4'], 1, 'The intermediate is 0.5. Multiply its slope 2 by the square’s local slope 1 to get 2.'),
    check('zero-field-result', 'residual-fit', 'The cold zero field satisfies the interior equation everywhere. Which stated condition does it violate?', ['Zero excess at each mount', 'Constant diffusivity', 'The warm initial profile'], 2, 'The starting centre is 1 K above the mounts. The zero field never represents that starting profile.'),
    check('scaled-weight', 'enforce-constraints', 'A hard construction fixes both endpoints. What still needs separate verification?', ['Interior residual and profile accuracy', 'Whether endpoint weight overcame observation weight', 'Whether enough endpoint samples were included'], 0, 'The construction forces known endpoint values. The interior prediction and equation compliance still depend on the fitted function.'),
  ],
  'infer-and-update': [
    check('informative-sensor', 'estimate-diffusivity', 'With known initial amplitude, the midpoint can be sampled at time zero or after moderate decay. Which sample can constrain diffusivity?', ['Time zero only', 'Either time equally well', 'After moderate decay'], 2, 'At time zero, all predictions equal the same initial value. At a later time the decay depends on diffusivity.'),
    check('fixed-steps', 'differentiate-the-solver', 'For a discrete gradient check, which should remain fixed while perturbing diffusivity?', ['The predicted temperatures', 'The time-step schedule', 'The perturbed parameter values'], 1, 'Comparing two runs of the same discrete update avoids mixing a program change with a parameter change.'),
    check('equal-variance-update', 'assimilate-readings', 'Forecast 0.70 K and reading 0.50 K have equal independent variances. What is the updated temperature?', ['0.60 K', '0.50 K', '0.70 K'], 0, 'The gain is one half, so the estimate moves halfway from forecast to observation.'),
  ],
  'reusable-dynamics': [
    check('fitted-rate-error', 'neural-dynamics', 'A learned rate matches known accelerations on its training samples. What would test the resulting dynamics?', ['The training-sample error alone', 'Held-out trajectories at several solver step sizes', 'Counting weights in the fitted rate'], 1, 'Trajectory comparisons expose accumulating errors. Refinement helps distinguish the rate fit from time stepping.'),
    check('fixed-regime', 'heat-operator', 'A two-mode heat map fits noiseless training at 0.10 m²/s. Which change tests whether its fitted gains transfer to another material?', ['Evaluate the same start on a finer grid at 0.10 m²/s', 'Try a new mix of the two starting modes at 0.10 m²/s', 'Test the same starting profile at 0.20 m²/s'], 2, 'Changing diffusivity changes the decay gains. The other tests vary the grid or the start while keeping diffusivity fixed.'),
    check('branch-sensor', 'operator-architectures', 'Which part of DeepONet receives sampled values of the input function?', ['The branch network', 'The trunk network', 'The bias term at the output'], 0, 'The branch encodes the sampled input. The trunk encodes the requested output coordinates.'),
    check('accounted-loss', 'conserve-transport', 'The two cells contain 8 g of dye. Between updates 1 g exits through a measured boundary flux. What total should remain?', ['8 g', '7 g', '9 g'], 1, 'The cells’ internal exchange cancels; their combined mass decreases by the accounted outward transfer.'),
  ],
  'engineering-release': [
    check('changed-mount', 'release-evidence', 'An insulated mount replaces the fixed-temperature mount. Which evidence addresses the new condition?', ['More tests within the old start-profile distribution', 'Lower training loss on old runs', 'References and measurements for the insulated boundary'], 2, 'A new physical boundary needs its own model and evidence. Old runs cannot establish how the changed mount behaves.'),
    check('setup-cost', 'compare-cost', 'Setup costs 120 ms. Per field, the solver takes 5 ms and the fitted method 2 ms. At what count do total times match?', ['40 fields', '24 fields', '60 fields'], 0, 'Each field saves 3 ms. Forty fields save 120 ms, which offsets setup.'),
    check('counts-runtime', 'station-decision', 'A report gives 180 numerical updates and a measured 15 μs neural prediction. What is needed before comparing time?', ['A higher update count on the same grid', 'A measured conventional solve for the same required output', 'The signed residual of the neural fit'], 1, 'Updates are a count. Measure a matched solve and report both methods’ accuracy, setup and per-query cost.'),
  ],
};

export const capstone = {
  id: 'thermal-model-decision',
  title: 'Capstone · Choose a model for a synthetic station sweep',
  description: 'Produce a model decision and evidence ledger. The scored questions cover interpretation of the case. Use the criteria to review your full evidence packet.',
  task: `The station wants one 21-position temperature profile at 0.25 s for each of 100 synthetic starts on the 1 m fixed-end strip at 0.10 m²/s. It can accept 0.03 K full-profile root mean square error and 0.01 K maximum endpoint error against the exact model. The first two sine coefficients can vary, and the start contains only the first three modes. The case file supplies all three coefficients before prediction. Study two witness profiles, with coefficients (0.7 K, 0.1 K, 0 K) and (0.7 K, 0.1 K, 0.8 K), before making a recommendation for the sweep.

Use the operator lab or its worked results. For both starting profiles compare the analytic solution, 20-interval finite difference and fitted two-mode map on the same positions. Record a field error and endpoint result for each candidate and a decision for each regime. At fixed elapsed time the two-mode fit is prepared from eight synthetic profiles with seed 42. Include a separate note for a future insulated mount.

For the 100-start sweep, number cases from 0 to 99. The first coefficient in K is 0.60 plus 0.002 times the case number, and the second is 0.10 K throughout. The first 70 cases have third coefficient 0 K, the next 10 have 0.40 K and the final 20 have 0.80 K. Use an input prescreen with the known third coefficient and the fixed physical conditions. For this bounded fixture, send starts with third-mode amplitude magnitude at most 0.40 K to the two-mode map. Route the others to the verified solver, checking its accuracy for the fallback cases. In your evidence ledger, count the cases assigned to each route before prediction.

The team also receives a 0.50 K midpoint reading at 0.70 s from a separate one-mode experiment with known starting amplitude of 1 K. Estimate diffusivity and name a measurement condition that would prevent identification.

For workload planning alone, use assigned setup 200 ms, conventional solve 5 ms per field and learned prediction 1 ms per field. Report the costs of solving all 100 cases and of the screened route, including setup once, learned calls for cases that pass the prescreen, and solver calls for the rest. The separate scored cost question assumes 100 accepted queries, which is the case where all 100 pass an equivalent prescreen. Treat prescreening as unpriced in the assigned arithmetic. A measured timing claim must include prescreening, preparation, prediction and fallback for the same cases and required accuracy.`,
  criteria: [
    'State the physical assumptions, synthetic input provenance, test profiles, evaluation sites and tolerances.',
    'Compare the fitted and numerical fields with an exact reference. Check endpoint and full-field errors separately.',
    'Report the inverse estimate and a no-information case. Distinguish field error, equation residual and identification.',
    'Record the input prescreen, each route’s case count, and the assigned costs of solving all cases or using the screened route. Include preparation and measure an accuracy-matched workload before claiming a speed difference.',
    'Give an action for the familiar start, shifted start and changed boundary, with a reference or measurement plan for each.',
  ],
  questions: [
    check('midpoint-fit', 'estimate-diffusivity', 'Which estimate matches the separate one-mode inverse observation?', ['0.0502 m²/s', '0.1003 m²/s', '0.2007 m²/s'], 1, 'Divide −log(0.50) by 0.70π² and multiply by the squared 1 m interval length.'),
    check('shifted-operator-fit', 'heat-operator', 'The shifted operator result has zero endpoint error and 0.05992 K field error. What is the appropriate decision?', ['Accept it because the endpoints are correct', 'Change the endpoint tolerance before comparing', 'Use the verified baseline for the shifted profile'], 2, 'The field error exceeds 0.03 K. Matching endpoints cannot meet that separate gate.'),
    check('cost-plan', 'compare-cost', 'Under the assigned times, what are the conventional and fitted totals for 100 accepted queries?', ['500 ms and 300 ms', '500 ms and 100 ms', '700 ms and 300 ms'], 0, 'The conventional route costs 100 × 5 ms. The fitted route includes 200 ms setup plus 100 × 1 ms.'),
    check('insulated-regime', 'release-evidence', 'A mount is replaced by insulation. What would support a new operational claim?', ['Repeat the earlier fitted-network benchmark', 'Model and verify the new boundary, then test against representative observations', 'Allow a larger interval around each old reference'], 1, 'Insulation changes the governing conditions. A wider error bar on an old result does not test the new physical case.'),
  ],
};
