import { concept, knowledge, lesson, math, practice, reading } from './lesson.js';
import { sources } from './sources.js';

export const release = [
  reading({
    id: 'release-brief',
    title: 'Decide what the instrument can rely on',
    summary: 'Screening familiar designs and running a live instrument place different demands on the evidence.',
    outcome: 'Describe the evidence needed to use a model for a stated station decision.',
    prerequisites: ['compare-surrogates'],
    intuition: 'A new ladder has a label that says how much weight it can carry. Without the label, a strong ladder is still a risk, because nobody knows when to stop. A fitted model needs a label as well. It should say what the model may be used for, and what to do in every other case.',
    concepts: [
      concept('State the claim as a measurable decision', 'Write down the conditions, the output, the largest error that is allowed and when the answer is needed.\n\nUsing a model to compare familiar designs is one job. Letting it control a live instrument is another, and it needs much stronger evidence.\n\nDecide in advance what sends a case to the ordinary solver, and what makes you ask for a new measurement.'),
      concept('Keep the record reproducible', 'A colleague should be able to make the training data again and repeat every test. This is called scientific reproducibility.\n\nKeep the assumptions, the version of the data, the reference solver and the settings. Also keep the seed, the number that fixes all the random choices of the program, and note which computer and software you used.'),
    ],
    figureAfter: 'State the claim as a measurable decision',
    conceptFigures: { 'Keep the record reproducible': 'same-seed' },
    sources: [sources.mit, sources.eth],
  }),
  lesson({
    id: 'release-evidence',
    title: 'Verify a learned physical prediction',
    summary: 'A model can match the average temperature and still miss a sharp local feature.',
    outcome: 'Build an evidence table that separates numerical error, model mismatch and physical validation.',
    minutes: 18,
    prerequisites: ['release-brief', 'enforce-constraints', 'heat-operator'],
    intuition: 'A class has an average mark of 8 out of 10. That sounds good, until you learn that everyone who joined this month failed. One average can hide the group that matters most. The error of a fitted model must therefore be reported for each kind of case.',
    concepts: [
      concept('Ask what each kind of reference establishes', 'Different comparisons answer different questions.\n\nCode verification asks whether the program does the calculation that you intended. You compare it with a known exact answer.\n\nNumerical verification asks how much the grid and the time step change the result. You repeat the run with finer ones.\n\nPhysical validation asks whether the model describes the real object well enough for its use. Only independent measurements can answer that, and they have errors of their own.\n\nOur strip is invented, so it can show the first two and never the third. [Review numerical verification](#course/verification-validation-accreditation/numerical-verification).'),
      concept('Separate evidence by physical condition', 'Test the conditions that could really change the answer. Examples are a new starting shape, a different material or ends that lose heat in another way.\n\nFor each condition, report the average and the largest error, any broken rules and the number of tests. Compare the fitted model with a checked solver on the same outputs.\n\nIf the model gives a range, count how often the true value really lies inside. Until then, the range is only a claim.'),
      concept('Define what to do on a failure', 'Fix the allowed errors before you see the results. This limit is often called a gate.\n\nIf the fitted model misses the gate, use the checked solver. If the reference is missing, say so. Do not count such a case as a pass.\n\nA solver is not a safe fallback for everything. If the ends of the real strip behave differently, the solver solves the wrong problem too. Then you must measure and change the physical model first.\n\n[Compare CFD evidence types](#course/fluid-dynamics-computational-fluid-dynamics/evidence-and-validation) and [model verification and validation](#course/modeling-simulation/verification-and-validation).'),
    ],
    examples: [{ title: 'Read the worst condition separately', text: 'A teaching sweep permits 0.03 K root mean square field error and 0.01 K endpoint error. A fitted candidate gives 0.010 K and 0.004 K on familiar held-out starts. A new start gives 0.055 K and 0.004 K. The endpoints pass in both cases. Use the surrogate only in the familiar tested domain. A pooled field error might hide the failed new start.' }],
    questions: [practice('A solver passes a sine-mode test and predictions match a second solver. What evidence would support using it for a real mount?', 'Collect independent temperature measurements with calibrated sensors and stated uncertainty under representative heat input, materials, geometry and boundary conditions. Compare the quantities needed for the decision against tolerances. Solver agreement alone cannot test those assumptions about the physical mount.')],
    knowledgeCheck: knowledge('release-evidence', 'A sensor interval has about 95% coverage in familiar runs and 60% on new mounting conditions. What result should a report retain?', ['Both rates, with their conditions and sample counts', 'One 95% statement because that is the nominal interval', 'A pooled rate without identifying how many runs changed'], 0, 'The lower shifted coverage is directly relevant to using the interval on the new mount. The sample counts show how many independent runs support each estimate.'),
    figureAfter: 'Separate evidence by physical condition',
    conceptFigures: { 'Ask what each kind of reference establishes': 'two-gaps' },
    lab: 'check-conditions',
    labPrompt: 'The lab opens with 2 changed starts among 20. The error of all of them together is 0.020 K, which passes the gate of 0.03 K. But both changed starts are at 0.060 K and fail. Raise the number to 5, and the pooled error fails as well. The model did not change, and neither did the error of a changed start. Only the mixture of tests is different.',
    labModelNote: 'The errors come from the fitted two-shape map of the heat operator lesson. Familiar starts contain 0.1 K of the third shape, and changed starts contain 0.8 K.',
    sources: [sources.mit, sources.eth, sources.gp],
  }),
  lesson({
    id: 'compare-cost',
    title: 'Measure the cost of reusing a fit',
    summary: 'A quick prediction can take many queries to repay the cost of preparing the model.',
    outcome: 'Separate preparation cost from repeated prediction cost and find a conditional break-even point.',
    minutes: 17,
    prerequisites: ['release-evidence', 'heat-baselines'],
    intuition: 'A bread machine costs more than a loaf, but each loaf after that is cheap. Whether it pays depends on how much bread you eat. A fitted model has the same kind of cost. You pay for its preparation first, and win the time back only if you use it often enough.',
    concepts: [
      concept('Count work and time separately', 'A count of operations is not a time. Our solver with 10 intervals makes 20 steps and 180 updates. Another method may do fewer operations that each take longer.\n\nSo measure the time. Use the same output, a similar accuracy and the same computer. Write down every part: making the training data, fitting, loading, moving data and predicting. If you report only the last part, the fitted model looks much cheaper than it was.'),
      concept('Compare cost for an equal workload', math`Suppose the solver can start at once, but the fitted model needs a one-time setup. After that, each of its answers is quicker. The two total times are equal after this many answers:

$$
N_* = \frac{T_{\rm setup}}{C_{\rm solver}-C_{\rm fit}}.
$$

Here $N_*$ is the number of answers, called the break-even point. The setup time is $T_{\rm setup}$ in ms. The times for one answer are $C_{\rm solver}$ and $C_{\rm fit}$, also in ms.

The formula only makes sense if the fitted model is quicker for each answer. If it is not, it never wins back its setup.`),
      concept('Use measured spans and describe what they include', 'The first call of a program is often slow, because it loads or prepares something. Time it separately, and then repeat the call many times. Report the median, which is the middle value when you sort the times, and also the range.\n\nState the computer, the software and what was included. If the real job sends 100 cases at once, test it with 100 cases at once.\n\nCount the training again if the model will need new training later. See [HPC profiling](#course/hpc/hpc-clusters-slurm-profiling), [CFD computational cost](#course/fluid-dynamics-computational-fluid-dynamics/computational-cost) and [simulation replication](#course/modeling-simulation/replication-and-uncertainty).'),
    ],
    examples: [{ title: 'Assigned costs and a measured comparison', text: 'In an illustrative workload, setup costs 200 ms, solver calls cost 5 ms each and fitted calls cost 1 ms each. Break-even is 200/(5 − 1) = 50 calls, costing 250 ms by either route. The runnable strip comparison times four methods on the same 21 outputs. On one arm64 CPU run, median calls took about 0.67 μs for the analytic formula, 91 μs for the grid and 14 μs for either network. The analytic formula still wins on both error and time in that example. The fitted models also have setup costs and larger errors than the grid.' }],
    questions: [practice('A fitted method takes 800 ms to prepare, then 2 ms per query. The solver needs 6 ms per query. When do their total times first match?', 'The savings per call are 4 ms. Divide 800 by 4 to get 200 calls. Both then take 1,200 ms. The calculation assumes the costs stay constant as calls accumulate.')],
    knowledgeCheck: knowledge('compare-cost', 'The learned method is faster per call at one output point. Where is a fair comparison for a full-field sweep?', ['The solver time for a single interior update', 'The training loss from the same machine', 'Repeated times for whole matched outputs at required accuracy'], 2, 'A per-point result and a complete field answer different requests. Match the returned outputs and compare their quality and time.'),
    figureAfter: 'Compare cost for an equal workload',
    conceptFigures: { 'Count work and time separately': 'hidden-setup', 'Use measured spans and describe what they include': 'repeat-timings' },
    lab: 'break-even',
    labPrompt: 'The lab opens with the numbers of the worked example. For 100 fields the solver needs 500 ms and the fitted route 300 ms. Lower the number of fields to 50, and both need 250 ms. Below that, the solver wins. Then raise the time of the fitted map to 5 ms. It is now no faster than the solver, and the lines never cross.',
    labModelNote: 'All times are chosen for the example and stay the same for every field. Accuracy is not part of this comparison.',
    sources: [sources.mit, sources.eth],
  }),
  lesson({
    id: 'station-decision',
    title: 'Record a scoped decision for the station',
    summary: 'The station needs a record of when to use its fitted model and when to fall back to a solver.',
    outcome: 'Deliver a reproducible model comparison, a use boundary and a fallback.',
    minutes: 20,
    prerequisites: ['compare-cost', 'assimilate-readings', 'conserve-transport'],
    intuition: 'A pharmacist leaves clear notes for the next shift: what to give, to whom, and when to call the doctor. The next person did not see the tests, but can still act safely. The record of a fitted model has the same task.',
    concepts: [
      concept('Prepare an evidence packet', 'Put everything in one place that a colleague needs in order to judge the model.\n\nDescribe the strip, its ends, its units and the decision that the model supports. List the reference solutions, the starts that were held back and the allowed errors. Give the seeds and settings. Say how a new case is recognised as lying outside the training range.\n\nIf you assumed something about the probe, write that down too.'),
      concept('Record what changed across methods', 'Give each check its own line with its own unit: the error at the probe, the error of the whole profile, the error at the ends and the residual. Do not add them together.\n\nRecord the cost of making data, training and predicting on separate lines. If you counted updates but did not measure any time, write that the time is unmeasured.'),
      concept('Tie the fallback to the failure', 'Different failures need different answers.\n\nIf only the starting shape is new, the physical model is still right. Use the checked solver.\n\nIf an end of the strip behaves differently, the solver is wrong too. Measure first, and then change the physical model.\n\nIf a reading cannot separate two materials, write that the diffusivity is unavailable and take a better reading.\n\nPassing the tests on an invented strip allows a limited statement about that strip. It does not approve a real station.'),
    ],
    examples: [{ title: 'One row from a decision record', text: 'For the 0.50 s, 0.10 m²/s, one-mode teaching check, the 10-interval grid gives 0.609252 K at the midpoint vs 0.610498 K exact. Error 0.001246 K passes an assigned 0.01 K screen. It uses 180 updates. Runtime for this row is unmeasured. If testing a changed boundary condition, the exact reference and the model need to change too.' }],
    questions: [practice('Write a claim the reported half-second evidence can support, then name a nearby claim it cannot support.', 'It supports midpoint agreement within 0.01 K for the stated teaching case. It does not establish the full-field error, speed, agreement with a physical instrument or accuracy for an insulated mount. A reference from the appropriate condition is required for each extension.')],
    knowledgeCheck: knowledge('station-decision', 'A shifted start fails the surrogate but the conventional heat model still applies. What action matches the evidence?', ['Repeat training on the same nominal snapshots', 'Use the verified baseline for the shifted start', 'Keep the surrogate because its training error is small'], 1, 'The failed holdout limits the surrogate’s use. A baseline checked for the changed profile can supply the needed result.'),
    figureAfter: 'Tie the fallback to the failure',
    conceptFigures: { 'Record what changed across methods': 'one-row' },
    lab: 'route-runs',
    labPrompt: 'The rule sends a start to the fitted map if its third shape is below a limit. The lab opens with a limit of 0.30 K. No answer is wrong, but 5 starts went to the slower solver without need. Raise the limit to 0.40 K. Now nothing is wasted and nothing is wrong, at a cost of 166 units. At 0.50 K the cost falls further, but 5 wrong answers are accepted.',
    labModelNote: 'The 50 starts are synthetic. The fitted map costs 1 unit for each field and the solver 5. The rule needs the amount of the third shape, which is worked out from the start before either route runs.',
    sources: [sources.mit, sources.eth],
  }),
];
