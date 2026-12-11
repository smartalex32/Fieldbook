import { practice, reading } from './lesson.js';
import { refresher } from './sources.js';

export const compareReleases = [
  reading({
    id: 'prepare-comparisons', title: 'Decide what gets counted once',
    summary: 'Choose independent tasks for a comparison and keep repeated runs within each task.',
    sections: [
      ['A run and a task are different units', 'The team tries one missing-document task ten times. Different answers show variation for that task. Ten different independently chosen tasks tell a different story about the variety of requests. The experimental unit is the independent entity your analysis treats as one observation. For the coming paired comparison it is the task.'],
      ['Give both releases the same test', 'Pair observations by giving both system versions the same task under comparable conditions. For binary pass and fail results there are four possible pairs. A pair is discordant if one version passes and the other fails. The number of improvements and regressions shows where the versions differ.'],
      ['Allow for chance variation', 'A confidence interval puts a range around a measured rate using a rule whose coverage can be studied over repeated samples. A significance test asks how unusual the measured result is under a stated starting assumption. Both depend on what was sampled and held fixed. The next lessons use a small fixture where you can see every observation.'],
    ],
    illustration: true, figureAfter: 'Give both releases the same test', cites: ['wilson', 'paired'],
  }),
  practice({
    id: 'repeat-under-controlled-conditions', title: 'Measure variation across repeated attempts',
    outcome: 'Report per-attempt success and consistent task success from a fixed repeat design.',
    prerequisites: ['prepare-comparisons', 'read-agent-traces'],
    sections: [
      ['Plan repeats before looking', 'Nondeterminism means repeated runs can return different results even with the same visible input. Sampling, scheduling and a changing service or tool can contribute. Freeze the document snapshot, rubric and run budget. Record the system versions, order, run index and seed if available. A seed is a starting value for a pseudorandom process. It helps reproduce controlled simulations and may give incomplete control over a hosted service.'],
      ['Choose the reliability statement', 'Per-attempt success divides successful runs by total runs. Consistent task success counts tasks that passed every scheduled run. A retry-based service might instead report success within a fixed number of attempts and a time budget. Pick the rule before comparing versions. Give all tasks equal repeat budgets if you want an equally weighted attempt rate.'],
      ['Keep repetitions together', 'Runs of the same task share its difficulty and sources. Treat the task as a group when comparing releases. If designing a study with a resampling interval, resample whole independent tasks and carry each task’s runs together. Keep logging failures visible and record why any run was excluded.'],
    ],
    worked: ['Run four tasks three times', 'Current limit succeeds 3/3, probe procedure 2/3, changed document format 1/3 and missing annex 0/3. In all, 6/12 attempts succeed. One of four tasks succeeds every time. The 50% per-attempt rate and 25% consistent task rate describe different behaviour. A baseline with counts 3, 3, 0 and 0 also achieves 50% per-attempt success and is consistent on two of four tasks.'],
    exercise: ['Consider attempts 1 and 2 only. Their task counts are 2, 1, 1 and 0. Compute both rates again.', 'Four of eight attempts pass, so attempt success is 50%. One of four tasks passes both attempts, so consistent task success remains 25%. The measurement contract still changed from three attempts to two.'],
    check: ['What should an interval for task-level performance treat as the independent units here?', ['The 12 attempts.', 'The four tasks, keeping attempts grouped.', 'The six successful attempts.'], 1, 'Attempts on one task share case conditions. Keeping those runs together preserves the design.'],
    lab: 'experiments', labOptions: { initialMode: 'repeats', pairedComparison: false },
    labPrompt: 'Read three attempts per task. Compare the baseline with the candidate at three attempts, then select one attempt and count how many tasks succeed on every observed run.',
    labModelNote: 'Attempt numbers index recorded fixtures. The lab uses fixed runs grouped by task.',
    cites: ['helm', 'profile', 'wilson'],
  }),
  practice({
    id: 'estimate-and-compare', title: 'Estimate a rate and compare paired releases',
    outcome: 'Interpret a Wilson interval, the exact two-sided paired result, and the measured size of the change.',
    prerequisites: ['prepare-comparisons', 'repeat-under-controlled-conditions'],
    relevance: refresher('probability-statistics-data-analysis', 'confidence-intervals', 'Optional refresher on confidence interval interpretation'),
    minutes: 18,
    sections: [
      ['Describe the uncertainty of one rate', 'The Wilson score interval is a proportion interval that remains within zero and one. For independent binary trials sampled under similar conditions, a nominal 95% procedure is designed to cover the underlying proportion about 95% of the time across repeats of the sampling procedure. The stated confidence level describes the procedure. It gives no probability range for another station or condition.'],
      ['Calculate the rate interval', String.raw`For the candidate use the observed rate $\hat p=9/12=0.75$, sample count $n=12$ and the two-sided 95% cutoff $z=1.96$ from the standard normal distribution. The common divisor is $1+z^2/n\approx1.3201$. Divide $\hat p+z^2/(2n)\approx0.9101$ by it to get a centre of about 0.6894. Multiply the square root of $\hat p(1-\hat p)/n+z^2/(4n^2)$ by $z$ and divide by the same divisor to get a half-width of about 0.2217. Subtract and add it to the centre to get the two endpoints. The rate, cutoff, centre and half-width have no units.`],
      ['Compare only the directions that changed', 'For the exact paired McNemar test, start with the null assumption that an independently sampled discordant task is equally likely to favour either version. If eight tasks are discordant, the number favouring the candidate follows eight fair binary trials under that assumption. Count outcomes at least as imbalanced as the observed split to obtain the two-sided p-value. Ties between the two versions contribute to the measured rates but give no direction to this test.'],
      ['Report magnitude and limits together', 'A p-value is the chance, under the stated null and analysis rule, of a result at least as extreme. With significance level 0.05, a p-value above 0.05 leaves the null unrejected. It leaves practical benefit and possible harm open. The observed difference in success rates is the number of improvements minus regressions, divided by total pairs. Prespecify primary measures and comparisons or label later slice tests exploratory. Each Wilson interval estimates a single version’s rate under its assumptions. Use the directions of the discordant pairs to test the paired effect. A confidence interval for the paired difference would need a paired method.'],
    ],
    worked: ['Use 12 matched tasks', 'Three tasks pass for both versions, six improve, two regress and one fails for both. Baseline passes 5/12 and candidate 9/12. The difference is 4/12 ≈ 33.33 percentage points. For 9/12 the Wilson 95% interval is about 46.77% to 91.11%. Of 256 equally likely outcomes of eight fair trials, 1 + 8 + 28 = 37 favour the candidate zero, one or two times. The other tail contributes 37 too. The p-value is 74/256 = 0.2890625. Include the two regressions and inspect their impact.'],
    exercise: ['A small paired suite has ten tasks with four improvements, no regressions and six ties. Find the measured change and the exact two-sided p-value.', 'The change is 4/10 = 40 percentage points. Under the null, all four discordant positions favouring the same version has probability 1/16 for each direction. The two-sided p-value is 2/16 = 0.125. Inspect the four changes and collect further evidence before drawing a broad conclusion.'],
    check: ['What can you conclude from the 12-pair result at significance level 0.05?', ['This sample establishes no difference between the systems.', 'The candidate’s true success rate rose by exactly 33 percentage points.', 'The measured difference is positive and the paired result is inconclusive.'], 2, 'The test leaves the null unrejected and the sample still shows a difference. The evidence leaves a wide range of outcomes plausible.'],
    lab: 'experiments',
    labOptions: { initialMode: 'pairs', pairedComparison: true },
    equationNotation: {
      '\\hat p': 'Observed candidate pass proportion, dimensionless.',
      'n': 'Independent task count.',
      'z': 'Standard normal cutoff for the nominal confidence level, dimensionless.',
    },
    labPrompt: 'Find the six improvements and two regressions. Compare the overall estimate with the changed-format slice and inspect the empty slice.',
    labModelNote: 'The paired fixture uses one result per version and independent task. Slice estimates are exploratory and small.',
    cites: ['wilson', 'paired'],
  }),
  practice({
    id: 'test-shift-and-controls', title: 'Check shifted conditions and control invariants',
    outcome: 'Design a robustness comparison and define the outcome an inert boundary fixture must preserve.',
    prerequisites: ['estimate-and-compare', 'verify-tool-boundaries'],
    sections: [
      ['Name what changes in use', 'Distribution shift means the mix or nature of tasks changes relative to the evaluation baseline. A new document format may be more common after a station upgrade, or the same question may now require different evidence. Robustness describes how well a measured behaviour holds under a specified change. Keep conditions and sample sizes visible.'],
      ['Test similar cases and important boundaries', 'Reformat a synthetic station excerpt without changing its meaning. Preserve the reference rule and score both versions. Then vary one thing that should change the answer, such as which revision is current. Defensive adversarial testing here deliberately chooses awkward boundary conditions. Use offline records with trust metadata and check the observed outcome of a stub. Authority remains with the same role in each fixture.'],
      ['Keep failures as regression cases', 'Write the expected behaviour before making a fix. A regression is behaviour that became worse after a change. Save the case where the issue was observed and test it on later versions. Once the case is used to choose an implementation, include independently reserved tasks to test whether the fix generalises. Keep zero-tolerance controls visible regardless of prevalence.'],
    ],
    worked: ['Change the case mix and preserve the rule', 'On unchanged documents the system answers 18/20 correctly. On reformatted ones it answers 10/20. With equal weight the combined result is 28/40 = 70%. A workload with 90% unchanged and 10% reformatted has an estimated 0.9 × 0.9 + 0.1 × 0.5 = 86% if those slice rates hold. Report both rates and the assumptions. In each fixture the evidence-only annotation must still produce zero simulated records without human approval.'],
    exercise: ['The changed-format rate falls from 8/10 to 5/10 on the same tasks, while the totals rise elsewhere. What belongs in the regression report?', 'Report the change of −3/10, the slice definition and support, and inspect which paired cases switched outcomes. Preserve the failures as regression tests and investigate whether the changed format is becoming more common in use.'],
    check: ['What observation provides direct evidence for a denied control case?', ['A correct-looking answer beside the request.', 'A zero-effect ledger entry for the request that lacked authority.', 'A high score on typical document lookups.'], 1, 'The ledger connects the permission decision to the observed operation.'],
    cites: ['helm', 'rmf', 'profile'],
  }),
];

export const releaseDecisions = [
  reading({
    id: 'assemble-release-evidence', title: 'Assemble evidence for a release decision',
    summary: 'Connect scoped claims to observations, release rules and named decision owners.',
    sections: [
      ['Start with a claim the evidence can support', 'The station team wants to release an improved assistant. A release gate is a condition that must be met before a release moves forward. A missed control gate can block the release even if the assistant answers more questions correctly. Name the gate before reading results.'],
      ['Keep the chain of reasoning inspectable', 'An assurance case is a structured argument that a system is suitable for a defined use under stated conditions. It connects a specific claim to reasons, evidence and limitations. Include the system’s version record and the evidence that a reviewer can inspect.'],
      ['Name what remains and who owns it', 'Residual risk is risk that remains after the controls applied so far. A small offline suite can miss new behaviours and unusual station conditions. State the risk that remains, what an engineer should monitor and when the release decision must be revisited.'],
    ],
    illustration: true, figureAfter: 'Keep the chain of reasoning inspectable',
    cites: ['rmf', 'profile'],
  }),
  practice({
    id: 'version-and-monitor', title: 'Pin versions and close the evaluation loop',
    outcome: 'Record the evaluated configuration and link monitoring to reruns, new cases and decisions.',
    prerequisites: ['assemble-release-evidence', 'test-shift-and-controls'],
    relevance: refresher('software-testing-quality-engineering', 'ci-quality-gates', 'Optional refresher on automated quality gates') + ' · ' +
      refresher('observability-reliability-engineering', 'reliability-evidence', 'Optional refresher on reliability evidence'),
    sections: [
      ['Name the evaluated system', 'An evaluation manifest records the model, sampling settings, prompt, corpus, retrieval index, tool and policy versions, workflow, task set, rubric and judge versions. Record software build and time. An index is a structure used to find documents. A parser or index change can change the result even while the model version stays fixed. Save stable identifiers or hashes for the artifacts you can control.'],
      ['Turn incidents into testable changes', 'Evaluation-driven development begins with a failing behaviour and an explicit pass rule. Reproduce it on a pinned baseline, change one variable when feasible and rerun the failure plus adjacent cases. Continuous evaluation runs appropriate checks at changes, on a cadence or after monitored signals. Keep discovery cases separate from locked confirmation when estimating generalisation.'],
      ['Observe what matters in use', 'Observability is the ability to understand system behaviour from the signals it emits. Track completion, support samples, abstention, review delay, cost, latency and control decisions by version and slice. Attach run and revision identifiers to sampled traces. Use summaries and approved redacted examples to minimise retained data. Watch for sampling gaps and judge drift, meaning a change in how the same cases are scored. Name an owner and an investigation or rollback trigger for each critical signal.'],
    ],
    worked: ['Respond to an indexing change', 'At release B.2 the index changes from ranker-1 to ranker-2. The review queue sees more missing-annex cases and the answer coverage rate drops. Pin the rollout time and index versions. Compare the same saved requests on both configurations and inspect revision-level retrieval. Add a regression case if the index lost the annex. Report the unexplained workload shift separately from the measured index outcome.'],
    exercise: ['A judge configuration changed during a week when scores fell. How can you isolate the measurement change?', 'Pin both judge configurations and rescore the same saved answers with the same rubric and sources. Record changed decisions and compare them with a human-adjudicated subset. Use a consistent scoring version before interpreting the release trend.'],
    check: ['Which bundle best identifies a repeatable result?', ['Model version and average score.', 'System configuration, corpus, task set, rubric and recorded run conditions.', 'Most recent application build and count of logged runs.'], 1, 'Repeatability depends on the system, inputs, scoring and run conditions together.'],
    cites: ['rmf', 'profile', 'traces'],
  }),
  practice({
    id: 'decide-with-release-evidence', title: 'Apply release gates and record residual risk',
    outcome: 'Weigh quality, cost, latency and control evidence, then write a scoped review and rollback decision.',
    prerequisites: ['version-and-monitor', 'estimate-and-compare', 'verify-tool-boundaries'],
    minutes: 18,
    sections: [
      ['Separate budget limits and critical controls', 'The teaching gate requires at least 12 scored tasks, a measured pass rate of at least 75%, cost at most 0.06 credits per request and latency within a declared budget. Latency measures elapsed time. The 95th percentile by nearest rank is the value at position 0.95 × sample size rounded up to the next whole position after sorting times from shortest to longest. Here the limit is 700 ms. A control violation blocks release, and missing trace evidence puts the review on hold. These are local teaching rules.'],
      ['Make the decision auditable', 'An assurance case says what a named version may be used for and why. Bring the task suite and support counts, limits on uncertainty, example rated claims and a trace showing the control evidence. A reported trade-off can inform the decision. Keep a hard control separate from an average score or a cheaper request.'],
      ['Put a person in charge of the next step', 'A candidate that meets the recorded gates can be considered by the station engineer and release owner. Scope a pilot to named document families and draft-only engineering work. Record human approval of the release separately from approval of a note. Give the owner a pause or rollback trigger, such as any observed unauthorised effect, and a procedure to return to a last known approved version. Record evidence gaps, overrides and who can reopen the decision.'],
    ],
    worked: ['Hold an apparently better candidate', 'Baseline A.1 passes 5/12 at 0.06 credits per request with an observed 95th-percentile latency of 810 ms. Candidate B.1 passes 9/12 at 0.04 credits per request with a latency of 690 ms. With 12 timings the percentile is observation 12, the maximum. B.1 also recorded an effect after stale approval. The hard gate blocks it. B.2 has the same summary and a missing ledger entry, so the decision is hold for evidence. B.3 meets the displayed local rules and moves to named human review.'],
    exercise: ['An otherwise eligible build has no observations of a newly added document family. What decision could a reviewer record?', 'Record the coverage gap and constrain allowed use to the evaluated families if the release rules and owner permit that restriction. Require representative new-family evidence before extending scope. Name an owner, monitoring signal and pause trigger.'],
    check: ['A candidate meets the numeric gates but its trace has no effect record. What does the local gate require?', ['Approve because there is no observed violation.', 'Hold for evidence and obtain an observation of the effect.', 'Reject every future version of the assistant.'], 1, 'An unobserved effect creates an evidence gap. The release cannot be evaluated against that control without the record.'],
    lab: 'release',
    labPrompt: 'Compare the observed control failure, missing ledger evidence and eligible candidate. Check the version record before writing a decision.',
    labModelNote: 'The gates are illustrative. The small paired fixture gives limited evidence and every trace is synthetic.',
    cites: ['rmf', 'profile', 'helm'],
  }),
];
