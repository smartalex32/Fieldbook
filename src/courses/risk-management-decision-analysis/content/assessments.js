export const matrixCheck = {
  id: 'matrix-use-check',
  title: 'Check a screening judgement',
  questions: [{
    id: 'decode-rank',
    prompt: 'Which information can support a quantitative comparison between two risks in the same matrix cell?',
    choices: ['The colour assigned to the cell', 'The product of the two bin indices', 'The underlying exposure and consequence estimates'],
    correct: 2,
    explanation: 'A colour and a product of ranks route cases for review. The underlying estimates describe how different the outcomes and probabilities may be.',
    lessonId: 'ordinal-risk-matrices',
  }],
};

export const framingAssessment = {
  id: 'risk-framing-review',
  title: 'Review a risk register',
  questions: [
    { id: 'exposure', prompt: 'Which entry defines an exposure and links the event to the service objective?',
      choices: ['Feed interruption during a test shift invalidates the run', 'Shared feed failure is listed as medium severity', 'The pumps and their power feed require maintenance'],
      correct: 0, explanation: 'The test shift defines the exposure. Feed interruption is the possible event and run invalidation is the consequence.', lessonId: 'identify-and-record-risks' },
    { id: 'calibration', prompt: 'Four out of 50 comparable shifts with 10% issued forecast probabilities have interruptions. What is the observed frequency in that band?',
      choices: ['4%', '8%', '10%'],
      correct: 1, explanation: 'Each interruption counts against the 50 comparable, resolved shifts. Four divided by 50 gives 8%.', lessonId: 'likelihood-consequence-and-calibration' },
    { id: 'rank-reversal', prompt: 'What does a ranking reversal after relabelling ordered severity categories demonstrate?',
      choices: ['The physical consequences have changed', 'The probability estimates are poorly calibrated', 'The arithmetic ranking depends on the chosen ordinal codes'],
      correct: 2, explanation: 'The category order stayed the same. The numerical products changed because the codes have arbitrary spacing.', lessonId: 'ordinal-risk-matrices' },
  ],
};

export const decisionAssessment = {
  id: 'decision-paths-review',
  title: 'Review a choice under uncertainty',
  questions: [
    { id: 'branch-product', prompt: 'High load occurs on 30% of shifts. An option fails on 60% of high-load shifts. What fraction of all shifts has both high load and failure under that option?',
      choices: ['18%', '30%', '60%'],
      correct: 0, explanation: 'The path contribution is 0.30 × 0.60 = 0.18. Failure is conditional on high load along this path.', lessonId: 'conditional-probability-and-dependence' },
    { id: 'tail-rule', prompt: 'Option A loses 10 h with 10% chance and otherwise loses 0 h. B always loses 2 h. Which is eligible under a limit of at most 5% chance of loss above 8 h?',
      choices: ['A only', 'B only', 'Both A and B'],
      correct: 1, explanation: 'A crosses 8 h with 10% chance. B crosses it with zero probability while having a higher mean loss.', lessonId: 'expected-value-and-tail-risk' },
    { id: 'adapt-order', prompt: 'A report arrives before setup selection. How should the expected loss of the inspection policy be evaluated?',
      choices: ['Choose the setup with the lowest single terminal loss', 'Average the setup losses and choose one setup for both reports', 'Choose the lowest-loss setup under each report and average those losses'],
      correct: 2, explanation: 'Each later choice can use the report. Average the resulting conditional losses over both reports and include inspection effort.', lessonId: 'decision-tree-rollback' },
  ],
};

export const samplingAssessment = {
  id: 'sampling-review',
  title: 'Review a simulation result',
  questions: [
    { id: 'map-draw', prompt: 'Losses of 0, 4 and 12 bench h have probabilities 75%, 20% and 5%. What loss corresponds to a uniform draw of 0.80?',
      choices: ['0 bench h', '4 bench h', '12 bench h'],
      correct: 1, explanation: 'The interval from 0.75 up to 0.95 maps to 4 bench h.', lessonId: 'prepare-a-sampling-model' },
    { id: 'model-assumption', prompt: 'A sample from the 75%, 20%, 5% loss model has a mean close to 1.4 h. What additional evidence supports using this model for next month?',
      choices: ['A longer simulation with the same seed', 'A different seed with the same model', 'Representative downtime records for the intended conditions'],
      correct: 2, explanation: 'Enumeration and replay check what the simulation does with its assumed inputs. Comparable records test whether the assumptions represent operation.', lessonId: 'monte-carlo-replay' },
  ],
};

export const mitigationAssessment = {
  id: 'mitigation-review',
  title: 'Review a mitigation choice',
  questions: [
    { id: 'shared-feed', prompt: 'A shared interruption stops both pumps in 2% of shifts. On intact-feed shifts the pumps fail independently with 10% chance each. What is the total loss-of-service probability?',
      choices: ['1.00%', '2.98%', '3.00%'],
      correct: 1, explanation: 'Count the 2% shared path and the intact-feed path, 0.98 × 0.10 × 0.10 = 0.0098. The sum is 2.98%.', lessonId: 'fault-trees-and-common-causes' },
    { id: 'check-control', prompt: 'Which test supports the claim that a new alarm reduces the consequence of pump failure?',
      choices: ['Show that the display identifies the pump correctly', 'Show that the alarm arrives before the trial ends', 'Show that the response restores flow before the invalidation limit'],
      correct: 2, explanation: 'The consequence changes if the full response chain operates before the relevant limit.', lessonId: 'failure-modes-and-effects' },
    { id: 'option-status', prompt: 'A mitigation passes the hard 2.5% risk gate at 2% shared interruption but fails it at a plausible 3%. What evidence could settle its eligibility?',
      choices: ['A representative estimate of shared interruptions with complete records', 'A higher labour swing weight for the group’s preferred choice', 'A different initial seed in the outage sampling demonstration'],
      correct: 0, explanation: 'The uncertainty is in the shared path of the model. A weight changes ranking among eligible options, and a seed changes which simulated cases appear.', lessonId: 'mitigation-comparison-and-sensitivity' },
  ],
};

export const capstone = {
  id: 'alder-decision-record',
  title: 'Recommend an Alder mitigation',
  description: 'Produce a short decision record. The closed questions check model and decision-rule reasoning. Use the criteria to review the project record.',
  task: [
    'Alder starts a new bench campaign. The shared feed is estimated to interrupt service in **4% of shifts**, with a plausible range of **2–8%**. Given an intact feed, each local pump fails with probability **10%** and the local failures are independent. Either pump suffices and there is no repair credit during a shift. Any shared interruption invalidates the trial. The hard gate is **at most 2.5% loss-of-service probability per shift**.',
    'Compare the unchanged baseline (**20 labour h** over the campaign), better pumps (**24 labour h**, local probabilities **5%** each) and split feed (**44 labour h**, shared interruption reduced to a quarter of its baseline value). All labour estimates use the same campaign horizon. Use the lab’s labour and risk anchors of **20–60 h** and **0–5%**, and the team’s starting risk weight of **60%**.',
    'Build a risk register entry and a fault tree or equivalent disjoint-path ledger. Report the raw results and eligibility at the point estimate and across the plausible range. Check at least one estimate by enumerating expected counts in 10,000 shifts. Where two mitigations pass, show sensitivity to the risk weight. Recommend what to do now, who should own the uncertainty, which data would change the choice, and what to do if no option passes.',
  ].join('\n\n'),
  criteria: [
    'The record defines the objective, exposure, top event, mandatory gate, configuration, and who can act.',
    'The calculation identifies the shared path and the local conditional model, gives one independently reproducible probability witness and keeps labour separate from the gate.',
    'The record names the assumptions and weights, compares the baseline and both mitigations, and quantifies a point at which eligibility or rank changes.',
    'The recommendation gives a feasible action at the point estimate, explains how to respond at the adverse end of the range, and assigns an evidence collection and review trigger.',
  ],
  questions: [
    { id: 'capstone-witness', prompt: 'At 4% baseline shared interruption, how many losses across 10,000 shifts does the split-feed model predict in expectation?',
      choices: ['100', '199', '400'],
      correct: 1, explanation: 'Split feed has 100 shared interruption shifts. The local branch contributes 9,900 × 0.10 × 0.10 = 99 expected losses. The total is 199 or 1.99%.', lessonId: 'fault-trees-and-common-causes' },
    { id: 'capstone-gate', prompt: 'Which action is eligible at the 4% point estimate, and what happens at 8%?',
      choices: ['Only split feed at 4%. No option passes at 8%.', 'Better pumps and split feed at 4%. Only split feed at 8%.', 'All options at 4%. Better pumps and split feed at 8%.'],
      correct: 0, explanation: 'At 4%, baseline is 4.96%, better pumps is 4.24%, and split feed is 1.99%. At 8%, split feed rises to 2.98%, above the gate. The other choices also exceed it.', lessonId: 'mitigation-comparison-and-sensitivity' },
  ],
};
