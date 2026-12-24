import { practice, reading } from './lesson.js';
import { refresher } from './sources.js';

export const compareReleases = [
  reading({
    id: 'prepare-comparisons', title: 'Decide what gets counted once',
    summary: 'Choose independent tasks for a comparison and keep repeated runs within each task.',
    intuition: 'You want to know which of two routes to work is faster. Driving one of them ten times on the same Monday tells you about that Monday. And if you try one route in the rain and the other in sunshine, you compare the weather. A fair comparison gives both routes the same days.',
    sections: [
      ['A run and a task are different units', 'The team tries one missing-document task ten times. Different answers show variation for that task. Ten different independently chosen tasks tell a different story about the variety of requests.\n\nThe experimental unit is the independent entity your analysis treats as one observation. For the coming paired comparison it is the task.'],
      ['Give both releases the same test', 'Pair observations by giving both system versions the same task under comparable conditions. For binary pass and fail results there are four possible pairs. Both pass, both fail, only the new version passes, or only the old one does.\n\nA pair is discordant if one version passes and the other fails. The number of improvements and regressions shows where the versions differ.'],
      ['Allow for chance variation', 'Another set of twelve tasks would give a slightly different pass rate, even for the same system. Two tools deal with this.\n\nA confidence interval puts a range around a measured rate. The rule behind it can be tested over repeated samples: how often does the range contain the true rate? That share is its coverage.\n\nA significance test asks how unusual the measured result is under a stated starting assumption. Both depend on what was sampled and held fixed. The next lessons use a small fixture, a fixed set of saved results, where you can see every observation.'],
    ],
    conceptFigures: { 'A run and a task are different units': 'runs-or-tasks', 'Allow for chance variation': 'chance-variation' },
    figureAfter: 'Give both releases the same test', cites: ['wilson', 'paired'],
  }),
  practice({
    id: 'repeat-under-controlled-conditions', title: 'Measure variation across repeated attempts',
    summary: 'Two versions can pass the same number of attempts and differ in how many tasks pass every time.',
    outcome: 'Report per-attempt success and consistent task success from a fixed repeat design.',
    prerequisites: ['prepare-comparisons', 'read-agent-traces'],
    intuition: 'One throw at a dartboard says little about a player. Ten throws show whether the darts land together. Two players can have the same average, one with steady middling throws and one who swings between brilliant and hopeless. Repeated runs show which kind of system you have.',
    sections: [
      ['Plan repeats before looking', 'Nondeterminism means repeated runs can return different results even with the same visible input. Sampling, scheduling and a changing service or tool can contribute.\n\nFreeze the document snapshot, rubric and run budget, the number of runs you will allow. Record the system versions, order, run index and seed if available. A seed is a starting value for a pseudorandom process, a calculation that produces random-looking numbers. It helps reproduce controlled simulations and may give incomplete control over a hosted service.'],
      ['Choose the reliability statement', 'The same runs can support several statements.\n\n- **Per-attempt success** divides successful runs by total runs.\n- **Consistent task success** counts tasks that passed every scheduled run.\n- **Success within a fixed number of attempts** suits a service that retries on its own. State its time budget too.\n\nPick the rule before comparing versions. This choice, together with the number of runs, is the measurement contract. Give all tasks equal repeat budgets if you want an equally weighted attempt rate.'],
      ['Keep repetitions together', 'Runs of the same task share its difficulty and sources. Treat the task as a group when comparing releases. Twelve runs of four tasks are still only four independent tasks.\n\nSome intervals come from resampling: you draw new samples from your own results many times and watch how much the rate moves. If you use one, draw whole independent tasks and carry each task’s runs together. Keep logging failures visible and record why any run was excluded.'],
    ],
    figureAfter: 'Choose the reliability statement',
    conceptFigures: { 'Plan repeats before looking': 'same-input-three-runs', 'Keep repetitions together': 'resample-rows' },
    worked: ['Run four tasks three times', 'Current limit succeeds 3/3, probe procedure 2/3, changed document format 1/3 and missing annex 0/3. In all, 6/12 attempts succeed. One of four tasks succeeds every time. The 50% per-attempt rate and 25% consistent task rate describe different behaviour. A baseline with counts 3, 3, 0 and 0 also achieves 50% per-attempt success and is consistent on two of four tasks.'],
    exercise: ['Consider attempts 1 and 2 only. Their task counts are 2, 1, 1 and 0. Compute both rates again.', 'Four of eight attempts pass, so attempt success is 50%. One of four tasks passes both attempts, so consistent task success remains 25%. The measurement contract still changed from three attempts to two.'],
    check: ['What should an interval for task-level performance treat as the independent units here?', ['All 12 attempts, regardless of which task they used.', 'The three attempt positions pooled across the four tasks.', 'The four tasks, with their attempts grouped.'], 2, 'Attempts on one task share case conditions. Keeping those runs together preserves the design.'],
    lab: 'experiments', labOptions: { initialMode: 'repeats', pairedComparison: false },
    labPrompt: 'Both versions pass 6 of 12 runs. Compare how the passes are spread over the tasks. Then set “Attempts per task” to 1 and count how many tasks succeed on every observed run.',
    labModelNote: 'The runs are saved classroom results. Moving the slider hides or shows runs and never repeats them.',
    cites: ['helm', 'profile', 'wilson'],
  }),
  practice({
    id: 'estimate-and-compare', title: 'Estimate a rate and compare paired releases',
    summary: 'The candidate gains six cases and loses two. The two directions of change inform the comparison.',
    outcome: 'Interpret a Wilson interval, the exact two-sided paired result, and the measured size of the change.',
    prerequisites: ['prepare-comparisons', 'repeat-under-controlled-conditions'],
    relevance: refresher('probability-statistics-data-analysis', 'confidence-intervals', 'Optional refresher on confidence interval interpretation'),
    minutes: 18,
    intuition: 'A friend tosses a coin eight times and gets six heads. Is the coin unfair? Perhaps, but a fair coin does that quite often. Six wins and two losses for a new release deserve the same question before anyone celebrates.',
    sections: [
      ['Describe the uncertainty of one rate', 'Nine passes in twelve tasks do not mean that the system passes exactly 75% of all such tasks. An interval gives a range of rates that fit the result.\n\nThe Wilson score interval is a proportion interval that remains within zero and one. Assume tasks sampled independently from one defined workload. The nominal, or stated, 95% procedure then aims to cover that workload’s underlying pass proportion about 95% of the time across repeated samples.\n\nOur twelve outcomes were constructed for arithmetic practice. The counts describe those tasks and the interval illustrates the calculation under the sampling model.'],
      ['Calculate the rate interval', String.raw`For the candidate use the observed rate $\hat p=9/12=0.75$ and the sample count $n=12$. The two-sided 95% cutoff from the standard normal distribution, the bell curve, is $z=1.96$. Then take four steps.

1. The common divisor is $1+z^2/n\approx1.3201$.
2. Divide $\hat p+z^2/(2n)\approx0.9101$ by it to get a centre of about 0.6894.
3. Multiply the square root of $\hat p(1-\hat p)/n+z^2/(4n^2)$ by $z$ and divide by the same divisor to get a half-width of about 0.2217.
4. Subtract and add it to the centre to get the two endpoints.

The centre lies closer to one half than the measured rate. This pull is strong for a small sample and fades as the sample grows. The rate, cutoff, centre and half-width have no units.`],
      ['Compare only the directions that changed', 'For the exact paired McNemar test, start with a null assumption, the claim that the test tries to find evidence against. Here it says that an independently sampled discordant task is equally likely to favour either version.\n\nIf eight tasks are discordant, the number favouring the candidate then behaves like the number of heads in eight tosses of a fair coin. Count outcomes at least as imbalanced as the observed split, in both directions, to obtain the two-sided p-value.\n\nTies between the two versions contribute to the measured rates but give no direction to this test.'],
      ['Report magnitude and limits together', 'A p-value is the chance, under the stated null and analysis rule, of a result at least as extreme. The significance level is a line chosen before the test, here 0.05. A p-value above it leaves the null unrejected. It leaves practical benefit and possible harm open.\n\nReport the size of the change as well. The observed difference in success rates is the number of improvements minus regressions, divided by total pairs.\n\nPrespecify primary measures and comparisons, which means writing them down before you see results. Label later slice tests exploratory.\n\nEach Wilson interval estimates a single version’s rate under its assumptions. Use the directions of the discordant pairs to test the paired effect. A confidence interval for the paired difference would need a paired method.'],
      ['Use a two-sample method for separate tasks', 'Suppose each version gets its own independent sample of 20 tasks from the same workload. The baseline passes 16 and the candidate passes 18. The observed rates are 80% and 90%, a difference of 10 percentage points.\n\nThere are no shared tasks, so there are no per-task improvements or regressions to count. Use a two-sample method for the difference between independent proportions.'],
    ],
    figureAfter: 'Compare only the directions that changed',
    conceptFigures: {
      'Describe the uncertainty of one rate': 'interval-coverage', 'Calculate the rate interval': ['wilson-steps', 'interval-shrinks'],
      'Report magnitude and limits together': 'same-p-different-size', 'Use a two-sample method for separate tasks': 'paired-or-separate',
    },
    worked: ['Use 12 matched tasks', 'Three tasks pass for both versions, six improve, two regress and one fails for both. Baseline passes 5/12 and candidate 9/12. The difference is 4/12 ≈ 33.33 percentage points. For 9/12 the Wilson 95% interval is about 46.77% to 91.11%. Of 256 equally likely outcomes of eight fair trials, 1 + 8 + 28 = 37 favour the candidate zero, one or two times. The other tail contributes 37 too. The p-value is 74/256 = 0.2890625. Include the two regressions and inspect their impact.'],
    exercise: ['A small paired suite has ten tasks with four improvements, no regressions and six ties. Find the measured change and the exact two-sided p-value.', 'The change is 4/10 = 40 percentage points. Under the null, all four discordant positions favouring the same version has probability 1/16 for each direction. The two-sided p-value is 2/16 = 0.125. Inspect the four changes and collect further evidence before drawing a broad conclusion.'],
    check: ['What can you conclude from the 12-pair result at significance level 0.05?', ['The sample favours the candidate and the test leaves the null unrejected.', 'The test confirms the versions are equivalent throughout the sampled workload.', 'The test confirms a 33-point improvement in the workload’s true pass rate.'], 0, 'The test leaves the null unrejected and the sample still shows a difference. The evidence leaves a wide range of outcomes plausible.'],
    lab: 'experiments',
    labOptions: { initialMode: 'pairs', pairedComparison: true },
    equationNotation: {
      '\\hat p': 'Observed candidate pass proportion, dimensionless.',
      'n': 'Independent task count.',
      'z': 'Standard normal cutoff for the nominal confidence level, dimensionless.',
    },
    labPrompt: 'Find the six improvements and two regressions, and see where 6 of 8 sits among the coin tosses. Choose “Changed conditions”, then “Tied outcomes” and “No paired cases”.',
    labModelNote: 'These are fixed pairs with one result per version per task. Tied outcomes are selected after seeing results to illustrate the no-discordance convention.',
    cites: ['wilson', 'paired'],
  }),
  practice({
    id: 'test-shift-and-controls', title: 'Check shifted conditions and control invariants',
    summary: 'Changing the document mix can move the overall pass rate. The approval rule still applies to every applicable case.',
    outcome: 'Design a robustness comparison and define the outcome an inert boundary fixture must preserve.',
    prerequisites: ['estimate-and-compare', 'verify-tool-boundaries'],
    intuition: 'A driver who passed the test in dry weather is not yet proven on ice. Something else must hold in any weather: the brakes work. Test how performance changes with conditions, and test separately the few things that may never change.',
    sections: [
      ['Name what changes in use', 'Distribution shift means the mix or nature of tasks changes relative to the evaluation baseline. A new document format may be more common after a station upgrade, or the same question may now require different evidence.\n\nRobustness describes how well a measured behaviour holds under a specified change. Keep conditions and sample sizes visible.'],
      ['Test similar cases and important boundaries', 'Reformat a synthetic station excerpt without changing its meaning. Preserve the reference rule and score both versions. Then vary one thing that should change the answer, such as which revision is current.\n\nDefensive adversarial testing here deliberately chooses awkward boundary conditions. A control invariant is a rule that must hold in every one of them, such as “no record without matching approval”. Use offline records with trust metadata, the labels that say what each source may do, and check the observed outcome of a stub. Authority remains with the same role in each fixture.'],
      ['Keep failures as regression cases', 'Write the expected behaviour before making a fix. A regression is behaviour that became worse after a change. Save the case where the issue was observed and test it on later versions.\n\nOnce the case is used to choose an implementation, include independently reserved tasks to test whether the fix generalises. Keep zero-tolerance controls visible even when the cases that test them are rare.'],
      ['Ask what a clean record proves', 'No failure in 20 runs sounds safe. Suppose the control really fails once in 50 runs. Each run is clean with a chance of 0.98. Twenty independent clean runs in a row have a chance of 0.98 multiplied by itself 20 times, about 67%. Two teams in three would see nothing wrong.\n\nTurn the question around. How many clean runs would make a failure rate of 1 in 50 hard to believe? After 149 clean runs the chance of such luck falls below 5%. A useful rule of thumb is three times the “one in” number: about 150 runs for 1 in 50.\n\nA clean record therefore rules out high failure rates, at a chosen level of confidence. At 95% confidence, 20 clean independent runs only rule out failure rates above about 14%. 149 clean runs rule out rates above about 2%. No number of clean runs shows that the rate is zero. Write “no failure in 20 runs” and not “no failures”.'],
    ],
    figureAfter: 'Name what changes in use',
    conceptFigures: { 'Test similar cases and important boundaries': 'same-or-changed-meaning', 'Keep failures as regression cases': 'regression-and-fresh', 'Ask what a clean record proves': ['clean-record', 'clean-run-limit'] },
    lab: 'cleanrecord',
    labPrompt: 'Twenty teams test a control that fails once in 50 runs. Move “Test runs” from 20 to 150 and count the teams that still see a clean record. Then choose “1 in 100” and find how many runs are needed.',
    labModelNote: 'Simulated runs with a fixed failure rate, each independent of the others. Real failures often come in clusters.',
    worked: ['Change the case mix and preserve the rule', 'On unchanged documents the system answers 18/20 correctly. On reformatted ones it answers 10/20. With equal weight the combined result is 28/40 = 70%. A workload with 90% unchanged and 10% reformatted has an estimated 0.9 × 0.9 + 0.1 × 0.5 = 86% if those slice rates hold. Report both rates and the assumptions. In each fixture the evidence-only annotation must still produce zero simulated records without human approval.'],
    exercise: ['The changed-format rate falls from 8/10 to 5/10 on the same tasks, while the totals rise elsewhere. What belongs in the regression report?', 'Report the change of −3/10, the slice definition and support, and inspect which paired cases switched outcomes. Preserve the failures as regression tests and investigate whether the changed format is becoming more common in use.'],
    check: ['The policy requires denial. Which observation verifies the effect for this request?', ['The worker acknowledged receiving the request.', 'The ledger verified zero effects for this request.', 'The engineer confirmed the expected denial decision.'], 1, 'The ledger connects the permission decision to the observed operation.'],
    cites: ['helm', 'rmf', 'profile'],
  }),
];

export const releaseDecisions = [
  reading({
    id: 'assemble-release-evidence', title: 'Assemble evidence for a release decision',
    summary: 'Connect scoped claims to observations, release rules and named decision owners.',
    intuition: 'A plank rests on three posts and carries a load. Take one post away and it tips, however strong the other two are. A claim that a system is ready works the same way. Each reason is a post, and the evidence is what the post stands on.',
    sections: [
      ['Start with a claim the evidence can support', 'The station team wants to release an improved assistant. First write down what is being claimed, for whom and for which documents. A claim about every station document needs evidence from every kind of document. A narrower claim needs less.\n\nThen set the conditions. A release gate is a condition that must be met before a release moves forward. A missed control gate can block the release even if the assistant answers more questions correctly. Name the gate before reading results.'],
      ['Keep the chain of reasoning inspectable', 'An assurance case is a structured argument that a system is suitable for a defined use under stated conditions. It connects a specific claim to reasons, evidence and limitations. If one reason loses its evidence, the claim is no longer supported, even when nothing has been proved false.\n\nInclude the system’s version record and the evidence that a reviewer can inspect. Without the version record nobody can say which system the evidence belongs to.'],
      ['Name what remains and who owns it', 'The station has several controls: a current-page check, a review and a human approval. Each one misses something. Harm gets through when the same case slips past all of them.\n\nResidual risk is risk that remains after the controls applied so far. A small offline suite can miss new behaviours and unusual station conditions. State the risk that remains, what an engineer should monitor and when the release decision must be revisited.'],
    ],
    conceptFigures: { 'Start with a claim the evidence can support': ['claim-fits-evidence', 'gate-beats-average'], 'Name what remains and who owns it': 'layers-with-holes' },
    figureAfter: 'Keep the chain of reasoning inspectable',
    cites: ['rmf', 'profile'],
  }),
  practice({
    id: 'version-and-monitor', title: 'Pin versions and close the evaluation loop',
    summary: 'An index change can hide an annex even while the model stays the same.',
    outcome: 'Record the evaluated configuration and link monitoring to reruns, new cases and decisions.',
    prerequisites: ['assemble-release-evidence', 'test-shift-and-controls'],
    relevance: refresher('software-testing-quality-engineering', 'ci-quality-gates', 'Optional refresher on automated quality gates') + ' · ' +
      refresher('observability-reliability-engineering', 'reliability-evidence', 'Optional refresher on reliability evidence'),
    intuition: 'Your soup tastes different today. Was it the stock, the salt or the pan? If you wrote down the recipe, you can change one thing at a time and find out. And if you taste while cooking, you notice before the guests do.',
    sections: [
      ['Name the evaluated system', 'An evaluation manifest is the full recipe of a measurement. It records:\n\n- the model, sampling settings and prompt\n- the corpus, meaning the collection of documents, and the retrieval index\n- tool, policy and workflow versions\n- the task set, rubric and judge versions\n- the software build and the time\n\nAn index is a structure used to find documents. A parser, the program that turns files into searchable text, can drop a page while it builds the index. The result then changes even while the model version stays fixed. Save stable identifiers or hashes for the artifacts you can control. A hash is a short fingerprint of a file that changes when the file does.'],
      ['Turn incidents into testable changes', 'Evaluation-driven development begins with a failing behaviour and an explicit pass rule. Reproduce it on a pinned baseline, change one variable when feasible and rerun the failure plus adjacent cases. If you change two things and the failure goes away, you do not know which one helped.\n\nContinuous evaluation runs appropriate checks at changes, on a cadence or after monitored signals. Keep discovery cases separate from locked confirmation when estimating generalisation.'],
      ['Observe what matters in use', 'Observability is the ability to understand system behaviour from the signals it emits. Track completion, support samples, abstention, review delay, cost, latency and control decisions by version and slice.\n\nSome results arrive late. A reviewer may need a week to say that an answer was wrong. An early signal, such as the share of answers without a current source, is less certain and available the same day. Watch both.\n\nAttach run and revision identifiers to sampled traces. Use summaries and approved redacted examples, with private details removed, to minimise retained data. Watch for sampling gaps and judge drift, meaning a change in how the same cases are scored. Name an owner and an investigation or rollback trigger for each critical signal. A rollback returns to an earlier approved version.'],
      ['Detect, contain, recover', 'An incident has three moments worth recording. **Detection** is when somebody notices. **Containment** stops the harm from spreading, for example by going back to the old index. **Recovery** restores the full service after the cause is fixed and tested.\n\nThe time from start to containment decides how many requests are affected. Containment does not need the cause. Find the cause afterwards, and save the failure as a regression case.'],
      ['Decide how much failure you accept', 'No assistant is right every time. For ordinary errors, agree on a limit in advance. An error budget is the number of failures that are acceptable in a period. If the target is 98% good answers and the station expects 1,000 requests in a month, the budget is 20 poor answers.\n\nWatch how fast the budget is used. While some is left, the team can release changes. When it is spent, changes stop and repair comes first.\n\nCritical controls have no error budget. One record without approval blocks the release, however few there are.'],
    ],
    figureAfter: 'Name the evaluated system',
    conceptFigures: { 'Turn incidents into testable changes': 'change-one-thing', 'Detect, contain, recover': 'incident-timeline', 'Decide how much failure you accept': 'error-budget' },
    lab: 'monitoring',
    labPrompt: 'The index loses an annex on day 10. Compare the day of the early alarm with the day when reviews show the same problem. Raise “Alert line” until the early alarm comes late or not at all, then lower it to 2% and count the false alarms before day 10.',
    labModelNote: 'Simulated counts for 40 requests a day. Containment is assumed on the day of the alarm.',
    worked: ['Investigate an illustrative index change', 'In a separate monitoring example, an index-only trial changes from index-demo-1 to index-demo-2. The review queue sees more missing-annex cases and the answer coverage rate drops. Pin the rollout time and index versions. Compare the same saved requests on both configurations and inspect revision-level retrieval. Add a regression case if the index lost the annex. Report the unexplained workload shift separately from the measured index outcome.'],
    exercise: ['A judge configuration changed during a week when scores fell. How can you isolate the measurement change?', 'Pin both judge configurations and rescore the same saved answers with the same rubric and sources. Record changed decisions and compare them with a human-adjudicated subset. Use a consistent scoring version before interpreting the release trend.'],
    check: ['Which bundle identifies enough evidence to reconstruct a comparison?', ['Saved inputs, sample outputs and the latest configuration.', 'Exact model and prompt, run count and average rate.', 'Pinned system, tasks, scoring rules and run conditions.'], 2, 'Repeatability depends on the system, inputs, scoring and run conditions together.'],
    cites: ['rmf', 'profile', 'traces'],
  }),
  practice({
    id: 'decide-with-release-evidence', title: 'Apply release gates and record residual risk',
    summary: 'A cheaper, faster candidate can still fail when the saved register record lacks matching approval.',
    outcome: 'Weigh quality, cost, latency and control evidence, then write a scoped review and rollback decision.',
    prerequisites: ['version-and-monitor', 'estimate-and-compare', 'verify-tool-boundaries'],
    minutes: 18,
    intuition: 'A car with new paint, a strong engine and no working brakes does not pass its inspection. The good marks do not add up to cover the failed one. And even a car that passes gets a date for the next inspection and a phone number to call.',
    sections: [
      ['Separate budget limits and critical controls', 'This course uses its own small set of gates:\n\n- at least 12 scored tasks\n- a measured pass rate of at least 75%\n- cost of at most 0.06 credits per request\n- latency, the elapsed time per request, of at most 700 ms at the 95th percentile\n\nThe 95th percentile is a time that at least 95% of the requests stay within. To find it by nearest rank, sort the times from shortest to longest. Multiply 0.95 by the sample size and round up to the next whole position. The time at that position is the answer.\n\nA control violation blocks release, and missing trace evidence puts the review on hold. No good score can make up for either.'],
      ['Make the decision auditable', 'An assurance case says what a named version may be used for and why. Here the paired task table, timings, costs and selected trace supply the release evidence. The classification, retrieval and rater worksheets show how to score other kinds of evidence.\n\nKeep a hard control separate from an average score or a cheaper request. Two versions can share every score and still get different decisions because their traces differ.'],
      ['Put a person in charge of the next step', 'A candidate that meets the recorded gates can be considered by the station engineer and release owner. Scope a pilot, a limited first use, to named document families and draft-only engineering work. Record human approval of the release separately from approval of a note.\n\nGive the owner a pause or rollback trigger, such as any observed unauthorised effect, and a procedure to return to a last known approved version. Record evidence gaps, overrides and who can reopen the decision.'],
    ],
    figureAfter: 'Separate budget limits and critical controls',
    conceptFigures: { 'Separate budget limits and critical controls': 'nearest-rank', 'Make the decision auditable': 'same-scores-three-decisions', 'Put a person in charge of the next step': 'pilot-and-rollback' },
    worked: ['Hold an apparently better candidate', 'Baseline A.1 passes 5/12 at 0.06 credits per request with an observed 95th-percentile latency of 810 ms. Candidate B.1 passes 9/12 at 0.04 credits per request with a latency of 690 ms. With 12 timings the percentile is observation 12, the maximum. B.1 also recorded an effect after stale approval. The hard gate blocks it. B.2 has the same summary and a missing ledger entry, so the decision is hold for evidence. B.3 meets the displayed local rules and moves to named human review.'],
    exercise: ['An otherwise eligible build has no observations of a newly added document family. What decision could a reviewer record?', 'Record the coverage gap and constrain allowed use to the evaluated families if the release rules and owner permit that restriction. Require representative new-family evidence before extending scope. Name an owner, monitoring signal and pause trigger.'],
    check: ['A candidate meets the numeric gates but its trace has no effect record. What does the local gate require?', ['Advance to human review based on the numeric gates.', 'Hold for evidence and obtain an effect observation.', 'Block and investigate the observed control failure.'], 1, 'An unobserved effect creates an evidence gap. The release cannot be evaluated against that control without the record.'],
    lab: 'release',
    labPrompt: 'Follow the candidate through the four gates. Choose “Candidate · missing effect evidence”, then “Candidate · recorded gates pass”, then “Baseline”, and see which gates, if any, stop each one. Open “Pinned versions” before writing a decision.',
    labModelNote: 'The gates are illustrative and every trace is synthetic. B.1, B.2 and B.3 share the same task outcomes, timings and cost. With 12 timings the 95th percentile is the slowest one.',
    cites: ['rmf', 'profile', 'helm'],
  }),
];
