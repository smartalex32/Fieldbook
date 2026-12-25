import { lesson, nasa } from './lesson.js';

export const credibilityLessons = [
  lesson({
    id: 'uncertainty-quantification',
    title: 'Quantify uncertainty in the claim',
    summary: 'Separate variable inputs, uncertain parameters, discrepancy and numerical error before deciding what a result supports.',
    outcome: 'Build a small uncertainty ledger and report a propagated range with its assumptions.',
    minutes: 15,
    prerequisites: ['sensitivity-analysis', 'numerical-verification', 'data-provenance'],
    intuition: 'You arrive ten minutes late. Traffic varies from day to day, the map app guessed your speed, it did not know about the closed bridge, and it rounded to the nearest five minutes. Four different reasons, and four different fixes. A predicted cooldown can miss for the same four kinds of reason.',
    conceptFigures: { 'Separate sources by their remedies': 'four-sources', 'Propagate dependence and state what is covered': 'rate-range', 'Keep a ledger in decision units': 'ledger-to-scale' },
    lab: 'propagate',
    labPrompt: 'Keep the opening ranges and raise the number of draws from 25 to 800. Compare the width of the band with the standard error of the mean. Then widen the starting excess to 8 to 12 K and look at the band again.',
    labModelNote: 'Start and rate are drawn independently and evenly from their ranges. On a real rig they may be related, which would change the spread. Numerical error and model discrepancy are left out.',
    concepts: [
      ['Separate sources by their remedies', 'A different starting temperature on each day is **input variability**, real variation across use cases. Uncertainty about the starting-temperature distribution is **input uncertainty**. Uncertainty about the fitted cooling rate is **parameter uncertainty**. More representative input or calibration data may reduce those gaps.\n\nThe underlying day-to-day spread can persist even with excellent data.\n\n**Model discrepancy** is a systematic difference between the specified representation and the real process under aligned conditions, such as excess heat from omitted bench structure. **Numerical error** is the gap between the computed result and the specified equations, such as finite time-step error.\n\nA smaller step reduces that last one. A missing heat path calls for evidence about the physics.'],
      ['Propagate dependence and state what is covered', '**Uncertainty quantification (UQ)** describes what you do not know exactly and checks how that uncertainty changes the answer. Start with defensible ranges or distributions. If the output only ever rises or only ever falls as each input grows, running the extreme inputs is enough.\n\nFor more complex models, **Monte Carlo propagation** draws joint input and parameter values from their specified distributions and runs the model for each draw. If two inputs are linked, such as a cooling rate that depends on the vent, draw them together. Report the assumptions behind the resulting spread.\n\nThe spread of the runs describes how single outcomes vary under those assumptions. A **confidence interval** gives a range for a fixed quantity estimated from a sample, such as a mean. With a 95% procedure, if you repeatedly drew fresh samples and calculated one interval from each, about 95% of those intervals would contain the true quantity when the procedure’s assumptions hold. It describes the mean, not single cooldowns, which have their own spread.\n\nAdditional draws can reduce Monte Carlo noise. They cannot repair biased inputs or omitted mechanisms. Check that the number you report has settled as draws are added. Rare extremes need the most draws.'],
      ['Keep a ledger in decision units', 'For each source, record units, evidence, dependencies, treatment and effect on the decision. Include observation uncertainty when comparing with the bench, such as probe calibration or timing error. Keep random scatter apart from a fixed **offset**, an error that pushes every reading the same way.\n\nIndependent random contributions partly cancel, and there are rules for combining them. Limits on offsets do not cancel if they can all act in the same direction. Add their sizes to be safe.\n\nAvoid counting an effect twice. A validation residual is a signed predicted-minus-observed difference. It already contains the mismatch of the tested numerical output against the observation. Use a separate numerical budget to gate resolution and help diagnose the residual. State the definition before combining it with other uncertainty estimates.'],
    ],
    example: ['Propagate a range through the cooling law', 'For a 10 K start and 600 s endpoint, use cooling rates from 0.0015 to 0.0020 s⁻¹. Larger rate gives lower end excess. The exact endpoints are 10 K × exp(−1.2) = 3.01 K and 10 K × exp(−0.9) = 4.07 K. If an approximate solver adds a justified absolute error bound of 0.10 K over this whole range, its possible outputs are enclosed by about 2.91 to 4.17 K. This enclosure concerns input rate and numerical error. An observed bench temperature also depends on model adequacy and probe uncertainty. A ledger keeps assumptions and evidence visible.\n\n| Source | Treatment in kelvins | Evidence or next action |\n| --- | --- | --- |\n| Start temperature variability | 8–12 K input domain | Document operating starts and propagate their joint range with rate |\n| Cooling rate uncertainty | 3.01–4.07 K endpoint before solver error for this example | Estimate the rate range from independent calibration runs |\n| Numerical error | 0.10 K bound where verified | Check a coincident endpoint against a reference solution |\n| Warm corner discrepancy | Unquantified for the centre-to-corner transfer | Gather independent multi-probe data or restrict the claim to the centre |\n| Shared probe offset | ±0.10 K bound in a separate validation example | Compare against a calibrated reference or propagate the bound |\n| Sampling uncertainty | 0.185 K interval half-width in the paired capstone example | Gather independent runs and keep systematic offsets out of the sampling-only calculation |'],
    practice: [
      ['A sampling-only comparison interval is [0.115, 0.485] K. An uncorrected probe has a shared ±0.10 K offset bound. What does this mean for a ±0.50 K agreement margin?', 'Expand the sampling interval by the systematic allowance to about [0.015, 0.585] K if the bound applies. The combined evidence is inconclusive against ±0.50 K. More repeats can narrow sampling uncertainty but need not reduce the shared offset.'],
      ['Two plausible parameter sets give predicted excesses of 3.1 and 4.0 K. Does a repeated run at either fixed set reduce that 0.9 K spread?', 'For a deterministic model, it reproduces that set’s outcome. Inform the parameter range with new evidence or report its contribution. Repeated numerical execution cannot narrow the plausible parameter range.'],
      ['Two absolute allowances of 0.10 and 0.15 K may shift a result in the same direction. What conservative combined allowance follows?', 'Add their magnitudes to get 0.25 K if both bounds apply jointly. Treating them as independent standard deviations would change their meaning and could understate the possible offset.'],
    ],
    takeaways: 'Label the uncertainty source, what the interval covers and the action that could reduce it.',
    check: {
      prompt: 'A stable numerical result misses warm corner readings in a model that assumes well-mixed air. Which follow-up addresses the leading discrepancy hypothesis?',
      choices: ['Increase repeat count for the same deterministic simulation.', 'Use more digits when exporting the simulated endpoint.', 'Investigate spatial mixing with reference measurements.'],
      correct: 2,
      explanation: 'Spatially structured differences point to the assumed representation or the observations. Multi-probe data can help distinguish those explanations.',
    },
    sources: [nasa('§§4.2.7, 4.3.3 · Uncertainty Characterization, pp. 30, 32', 30), nasa('Appendix E.4.4–E.4.5 · Uncertainty and Results Robustness, pp. 76–78', 76)],
  }),
  lesson({
    id: 'calibration-and-holdout',
    title: 'Fit parameters and reserve independent evidence',
    summary: 'Distinguish calibration fit from prediction, and prevent information from validation outcomes entering the tuned model.',
    outcome: 'Choose a split at the run or campaign level and explain when a validation set has been spent.',
    minutes: 13,
    prerequisites: ['uncertainty-quantification', 'data-provenance', 'experimental-design'],
    intuition: 'Practise with last year’s exam paper until you score full marks. That shows you know last year’s paper. Only a new paper shows whether you know the subject. A model tuned to one cooldown will match that cooldown. A run it has never seen is the real test.',
    figureAfter: 'Split independent units',
    conceptFigures: { 'Choose observable parameters': 'same-total', 'Split independent units': 'fit-then-forecast', 'Reopen the evidence deliberately': 'spent-holdout' },
    lab: 'fit-and-holdout',
    labPrompt: 'Move the cooling rate until the fitting run shows a gap of about 0.00 K. Leave the rate alone and open the kept-back run. Then change the rate again and read what happens to the independent test.',
    labModelNote: 'One synthetic reading per run, taken from the worked example. A real check needs several whole runs in each group.',
    concepts: [
      ['Choose observable parameters', '**Model calibration** chooses values for model settings by fitting the model to measurements with an agreed rule, such as minimising the difference at the endpoint. It differs from instrument calibration, which checks a measuring device against a reference.\n\nA single 600 s reading may identify an effective cooling rate in the simple exponential model. If conduction and ventilation both contribute to the rate, that one reading cannot reliably identify both separate contributions.\n\nThis lack of **identifiability** means several parameter choices explain the same observations. Design tests across conditions that change the contributions differently, or use independently measured parameters. An implausible fitted rate can compensate for a missing heat mechanism, so preserve physical constraints and inspect discrepancies by condition.'],
      ['Split independent units', 'A **holdout** is a set of data reserved for predictive evaluation. Split whole cooldown runs, or split campaigns if the goal is prediction in a new campaign. Neighbouring time samples from the same run share its history and usually make a poor independent check. Both groups should cover the conditions that matter. The starting temperature of a kept-back run may be used as an input, because you would know it in real use. Its result may not.\n\nRecord a frozen model version, fitted values, expected quantity, margin and comparison rule before opening validation outcomes. Parameter uncertainty from the fitting process remains even after a particular estimate is frozen.'],
      ['Reopen the evidence deliberately', 'Changing a parameter, filtering rule, mechanism or chosen threshold after inspecting holdout results can feed information back into the model or test. Preserve and report the original result.\n\nTreat the examined outcomes as development evidence for the revised analysis and obtain fresh confirmation. This matters when a change appears small, such as excluding an uncomfortable start condition.\n\nA new condition well beyond the test range is extrapolation, prediction outside that range. Independent testing across the intended envelope is stronger evidence than a fit that succeeds on closely related samples.'],
    ],
    example: ['Fit once and test a new start', 'A calibration run starts at 10 K and ends at 4 K after 600 s. The effective rate is −log(4/10) / 600 s ≈ 0.00153 s⁻¹, where log is natural. In a holdout with 12 K initial excess, that same rate predicts 12 K × 0.4 = 4.8 K. If the observed endpoint is 5.3 K, the signed prediction minus observation difference is −0.5 K. Record it for its condition and check the comparison across the planned runs.'],
    practice: [
      ['Use the first half of each run to fit and its second half to test. Is this independent evidence for a new run?', 'It assesses a within-run forecast conditional on that run’s history. It does not supply independent evidence across starts. Hold out complete runs to address that claim.'],
      ['A reviewer changes the stated comparison margin after the holdout narrowly misses. What should happen?', 'Retain the original evaluation. If a different margin is independently justified for a revised decision, record the change and plan fresh confirmation before presenting it as a prespecified validation result.'],
    ],
    takeaways: 'Lock the model and comparison plan. Split at the dependence boundary. Record when a holdout influences development.',
    check: {
      prompt: 'Which split addresses predicting cooldown on a new independently prepared run?',
      choices: ['Fit on odd samples and evaluate on even samples within each run.', 'Fit on a subset of whole runs and evaluate on reserved whole runs.', 'Fit on all runs and evaluate on a random subset of those same runs.'],
      correct: 1,
      explanation: 'Keeping whole runs separate preserves the intended separation between calibration and evaluation units.',
    },
    sources: [nasa('§3.2 · Definition of Calibration, p. 13', 13), nasa('Appendix E.3.4 · Validation, pp. 67–69', 67)],
  }),
  lesson({
    id: 'statistical-validation',
    title: 'Compare predictions with independent observations',
    summary: 'Use matched differences and a predefined practical margin to judge agreement for a specific response.',
    outcome: 'Calculate and interpret a paired mean interval and identify additional evidence needed for other claims.',
    minutes: 15,
    prerequisites: ['calibration-and-holdout', 'experimental-design', 'uncertainty-quantification'],
    intuition: 'A bus is on average one minute late over ten trips. That sounds good, but ten trips is not many, and one of them was twelve minutes late. You would want to know how sure that average is. A model that is 0.20 K too warm on average over ten bench runs raises the same question.',
    conceptFigures: { 'Compare like with like': 'pooled-bias', 'Read the paired residuals': 'ten-residuals', 'Put sampling uncertainty on the mean': 'mean-interval', 'Decide against a practical margin': 'four-verdicts' },
    lab: 'paired-comparison',
    labPrompt: 'At the default 0.20 K mean, compare scatter scales of 1 and 2. Keep the agreement margin fixed and note when the interval crosses a boundary.',
    labModelNote: 'The lab illustrates a rule for the population mean signed discrepancy at one condition. It imposes a fixed ten-pair residual pattern and uses the rounded 2.262 multiplier.',
    concepts: [
      ['Compare like with like', 'For each independent bench run, pair the simulated and measured excess at the same location and 600 s endpoint. A **residual** here is the signed simulation minus observation difference. Positive values indicate predictions that are too warm. Plot residuals by time, starting excess and vent setting. If one condition is consistently high and another low, pooling both can hide bias.\n\nCheck how uncertain the measurements are. If a prediction is itself an average over random runs, its own uncertainty counts too.\n\nThe method below assumes that the pairs are independent of each other. Several readings from one run are not independent, so do not count them as extra pairs.'],
      ['Read the paired residuals', `These ten synthetic runs use one bench setting, the same measurement location and the same 600 s endpoint. Subtract the observation from its paired prediction, in kelvins.

| Run | Prediction (K) | Observation (K) | Residual (K) |
| ---: | ---: | ---: | ---: |
| 1 | 3.70 | 3.90 | −0.20 |
| 2 | 3.70 | 3.30 | +0.40 |
| 3 | 3.70 | 3.40 | +0.30 |
| 4 | 3.70 | 3.70 | 0.00 |
| 5 | 3.70 | 3.10 | +0.60 |
| 6 | 3.70 | 3.60 | +0.10 |
| 7 | 3.70 | 3.50 | +0.20 |
| 8 | 3.70 | 3.50 | +0.20 |
| 9 | 3.70 | 3.80 | −0.10 |
| 10 | 3.70 | 3.20 | +0.50 |

The values add to +2.00 K. Divide by ten runs to get a mean residual of +0.20 K. Run 1 is 0.40 K below that mean and run 5 is 0.40 K above. Both contribute 0.16 K² to the sum of squared deviations. The ten deviations sum to zero because we used their own sample mean. Once nine are known, the tenth is determined. That leaves nine **degrees of freedom**, the number of deviations free to vary when you estimate spread.`],
      ['Put sampling uncertainty on the mean', String.raw`Each run gives one gap between prediction and measurement. The average gap estimates how far the model is off on average. A confidence interval describes the precision of that estimate across independently repeated runs.

The formula assumes that the differences are independent, come from the same conditions and follow a roughly bell-shaped (normal) distribution. The 95% interval, named after the statistician who wrote as “Student”, is:

$$
d_i=y_i-z_i,\qquad [L,U]=\bar d \ \pm\ t_{0.975,n-1}\frac{s_d}{\sqrt n}
$$

Here $y_i$, $z_i$, $d_i$ are the simulated endpoint, observed endpoint and paired difference for run $i$ in K. The mean $\bar d$ and sample standard deviation $s_d$ of the differences are also in K. The number of pairs $n$, the run index $i$ and the critical multiplier $t_{0.975,n-1}$ are dimensionless.

For 95% coverage, leave 2.5% in each tail. In the [NIST Student critical values table](https://www.itl.nist.gov/div898/handbook/eda/section3/eda3672.htm), the cumulative probability column 0.975 and the row for $n-1=9$ give 2.262. With a small sample, check for severe asymmetry and unusual observations before relying on this interval.

Optional refresher: [Intervals for means and proportions](#course/probability-statistics-data-analysis/confidence-intervals).`],
      ['Decide against a practical margin', String.raw`Before looking at the results, choose an agreement margin $\delta$ in K from the consequence of an error. In this course’s conservative interval rule, agreement for mean bias is supported when the entire 95% interval lies within the inclusive range $[-\delta,+\delta]$. An interval entirely outside on one side is evidence outside the margin. An overlap that extends beyond a boundary is inconclusive. An interval including zero can be too wide to support agreement.

The rule concerns average signed bias under the conditions analysed. It can leave large per-run errors unnoticed. If individual extremes matter, plan a separate prediction criterion, or a limit on how often a large error may occur.

To check the ranking itself, pair settings within an independently prepared scenario and calculate the effect of switching from low fan to high fan as the low-fan endpoint minus the high-fan endpoint. Compare modelled and observed effects to assess how well the model predicts the improvement.

For a claim that the high fan improves the observed mean by at least 0.20 K, compute an interval for the observed effects and require its lower endpoint to meet that minimum under the predeclared rule. A mean-bias check at one setting answers a narrower question.`],
    ],
    example: ['Classify the mean and preserve its limits', 'The squared deviations from the ten residuals add to 0.60 K². Divide by nine for the sample variance and take the square root to get a sample standard deviation of 0.2582 K. Divide again by √10 to estimate the standard error of the mean, 0.0816 K. The half-width is 2.262 × 0.0816 K ≈ 0.185 K. Add and subtract it from +0.20 K to get about [0.015, 0.385] K. Both ends are within ±0.50 K, so the criterion for mean signed prediction bias at this setting and endpoint is met. Run 5 still has a residual above +0.50 K. If scatter doubles, the interval becomes about [−0.169, 0.569] K, which is inconclusive under the same rule. Use unrounded results at decision boundaries.'],
    practice: [
      ['A colleague adds a second sensor to each of ten cooldowns. Do you now have twenty independent residuals for the original endpoint claim?', 'There are still ten independently prepared runs. Sensors within a run share its starting state and thermal history. Use the prespecified sensor for the original comparison or explicitly model how readings within each run are related. Another independently prepared cooldown supplies a new independent run under the stated assumptions.'],
      ['An interval runs from −0.70 to +0.30 K. The margin is ±0.50 K. What do you report?', 'The criterion is inconclusive. The interval includes values below −0.50 K as well as acceptable values. Report the interval and pursue better precision or narrow the claim if justified.'],
      ['An interval of [0.10, 0.30] K is inside ±0.50 K and excludes zero. Is it practically acceptable by this rule?', 'Yes, for the population mean signed discrepancy at this condition. Its positive mean is distinguishable from zero at the corresponding test level, while the whole interval remains within the practical tolerance.'],
      ['The observed interval for the fan improvement is [0.25, 0.61] K. The minimum improvement is 0.20 K. Does this support the ranking?', 'Yes, for the mean improvement in the represented conditions. The lower end of 0.25 K exceeds the 0.20 K minimum. To check how accurately the model predicts the improvement, also compare simulated effects with those observed.'],
    ],
    takeaways: 'Pair by condition and analyse independent units. Compare the entire interval with a practical margin. State exactly which response the test covers.',
    check: {
      prompt: 'Which interval supports the course’s ±0.50 K mean-bias criterion?',
      choices: ['[−0.60, +0.10] K', '[+0.51, +0.90] K', '[+0.10, +0.40] K'],
      correct: 2,
      explanation: 'Every value in the third interval is inside the margin. The first straddles the lower margin and the second is entirely above the upper margin.',
    },
    sources: [
      { label: 'NIST Technical Note 2106 · §3.1.2.3 Paired confidence interval, p. 30', url: 'https://nvlpubs.nist.gov/nistpubs/TechnicalNotes/NIST.TN.2106.pdf#page=30' },
      { label: 'NIST/SEMATECH e-Handbook · §1.3.6.7.2 Student critical values, ν = 9', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3672.htm' },
      nasa('§4.2.5 · Validation, p. 29', 29),
    ],
  }),
];
