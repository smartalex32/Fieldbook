import { nasa } from './sources.js';

export const verificationAndValidation = {
  id: 'verification-and-validation',
  title: 'Check the implementation and the model',
  summary: 'Use hand traces, numerical benchmarks and observations to answer different credibility questions.',
  outcome: 'Propose verification and validation checks with acceptance criteria and explicit limits for a given use.',
  minutes: 12,
  markdown: true,
  prerequisites: ['discrete-events', 'step-size', 'sensitivity-and-robustness'],
  conceptFigures: { 'Verify the implementation and calculation': 'check-the-trace', 'Validate for the intended use': 'compare-with-readings', 'State the domain your evidence covers': 'evidence-domain' },
  lab: 'outlet-check',
  labPrompt: 'Raise the loss coefficient k until the worst gap in the tuning run is as small as you can make it. Check that it passes the 8 m³ limit. Leave k alone, open the fresh run and decide whether the tuned model is good enough.',
  labModelNote: 'The 8 m³ limit is an example of a tolerance chosen before looking at the results.',
  intuition: 'The tank code can match an exact decay curve and still mispredict the physical tank. The calculation might implement the assumed outlet law faithfully even when that law represents the real outlet poorly.',
  concepts: [
    {
      title: 'Verify the implementation and calculation',
      text: '**Verification** checks that the program follows the model’s rules and that its calculations are accurate enough.\n\nHand-working a queue trace gives you an expected result to check against the program. Use hand traces of known cases, checks on properties that should always hold, and benchmarks for numerical settings.\n\nFor the depot, test that every truck starts at or after arrival, no bay serves overlapping trucks, and equal timestamps follow the stated rule. For the tank, compare the Euler result against exact decay and record the endpoint error and the tested step size.\n\nDifferent tests can catch different failures, so include edge cases such as an empty arrival schedule.',
    },
    {
      title: 'Validate for the intended use',
      text: '**Validation** checks whether the model matches the real system closely enough for the decision. For the tank, compare predicted water volumes with measurements from the physical tank.\n\nChoose operating conditions, comparison outputs and acceptable discrepancies before looking at results. For queue staffing, compare predicted and observed wait distributions and wave exceedances over representative arrival waves. Record how timestamps, staffing and service durations were measured.\n\nFor a tank benchmark tied to a real installation, compare predicted drawdown against independently observed volume over a range of initial volumes. A declared threshold for decision error can matter more than matching an overall mean.',
    },
    {
      title: 'State the domain your evidence covers',
      text: '**Calibration** adjusts model parameters using observations. Testing against the same observations can hide poor performance on new conditions.\n\nReserve independent validation observations that cover the intended conditions and record their measurement uncertainty.\n\nA model checked on dry mornings and one operating bay has limited evidence for wet-day two-bay operation. Document failures and gaps, and revisit the next proposed use if it lies outside the supported domain.',
    },
  ],
  examples: [{
    title: 'Classify two findings',
    text: 'A hand trace predicts vehicle 2 starts at 80 s and the code agrees when given the same inputs. This is evidence that the implemented event logic handles that case. In a hypothetical field comparison, a predicted longest wait of 55 s is compared with an observed 72 s for a comparable wave. The absolute discrepancy is 17 s, which fails a prespecified 10 s tolerance, and the exceedance classifications differ. Check the timestamp definitions and assumptions about service and shared equipment before using the model for staffing.',
  }],
  questions: [
    { prompt: 'The 16-step Euler estimate meets the 2 m³ numerical tolerance against the exact solution. What additional evidence tests whether the simplified outlet law fits the depot tank?', answer: 'Record volume over time with inflow shut off, using independent drawdown measurements across the intended initial volumes and valve settings. Compare the model and observations at common times with a specified error criterion. The exact solution benchmarks the equation that was assumed.' },
    { prompt: 'A team fitted the long-service probability using every morning in its data set. What observations could it hold out in a revised study?', answer: 'Reserve whole morning waves covering the intended volume and load conditions. Use the remaining waves to fit the input probability and compare simulated and observed wait outcomes on the reserved waves. Holding out whole waves preserves the history each vehicle shares with the rest of its queue.' },
  ],
  knowledgeCheck: {
    id: 'credibility-check',
    title: 'Distinguish credibility evidence',
    questions: [{
      id: 'validation-evidence',
      prompt: 'Which result directly tests depot predictions against the real operation for the declared use?',
      choices: ['Agreement with a hand trace on an equal-time event', 'Agreement with measured waits on representative held-out mornings', 'Agreement between two reruns from the same seed'],
      correct: 1,
      explanation: 'Representative observations can test whether model predictions reproduce decision-relevant behaviour under the intended conditions.',
    }],
  },
  takeaways: 'Test code and numerical settings against model rules. Test the model against relevant observations and state the range covered.',
  sources: [nasa('§§4.2.3–4.2.6, verification and validation', 28), nasa('§3.2, definitions and domains', 11)],
};

export const reporting = {
  id: 'reporting-a-decision',
  title: 'Report what the evidence supports',
  summary: 'Turn scenario results, numerical checks and evidence limits into a reproducible recommendation.',
  outcome: 'Write a decision memo that traces a claim to run settings, tolerance checks and relevant evidence.',
  minutes: 13,
  markdown: true,
  prerequisites: ['sensitivity-and-robustness', 'verification-and-validation'],
  conceptFigures: { 'Tie the recommendation to the decision rule': 'rule-applied', 'Make the evidence reproducible': 'what-the-record-fixes', 'Bound the claim and name the next evidence': 'next-evidence' },
  intuition: 'A depot manager receives a slide saying “two bays eliminate excessive waits”. Its model never tested delays from a shared weighbridge. The decision needs the conditions behind the result and a plan to find out whether they hold.',
  concepts: [
    {
      title: 'Tie the recommendation to the decision rule',
      text: 'Say which options you compared, what you measured, what passed and under which conditions. In the depot study, the synthetic rule chooses the smaller staffing option among those whose estimated wave exceedance probability stays at or below 40% in every named scenario.\n\nCompare the conclusion with the uncertainty and sensitivity results. Where estimates sit close to the threshold, report the unresolved margin and identify what would reduce it.',
    },
    {
      title: 'Make the evidence reproducible',
      text: 'Record the model version, scenario parameters with units, initial conditions, run horizon, seed, random draw assignment and replication count. Include the outcome definition and denominator.\n\nFor the tank, keep the model equation, exact benchmark, comparison time, number of steps and tolerance with the numerical result. For the depot, report the two counts and totals for each scenario and the estimated paired difference. A second person should be able to reproduce the table and tell when a changed input would invalidate a comparison.',
    },
    {
      title: 'Bound the claim and name the next evidence',
      text: 'Use the **credibility** of the result, meaning the strength of evidence for using it in this decision, to set the strength of the recommendation.\n\nThe depot exercise can screen staffing options under stated assumptions. A real staffing change needs evidence about actual arrival clusters, service times, shared constraints and the ability to operate both bays together. A memo can recommend a measured pilot and say which missing observation could reverse the recommendation.',
    },
  ],
  examples: [{
    title: 'Write a result someone can reproduce',
    text: '“Under the synthetic baseline (60 s spacing and 25% long jobs), one bay exceeded 60 s of maximum wait in 84/256 waves. With spacing shortened to 45 s, this rose to 144/256. Two bays had 0/256 at both settings. Both comparisons used seed 2026, the same draws per wave for both options, and an initially empty depot. The shorter spacing moves one bay above the 40% rule. Advance two bays to a trial and collect actual waits and bay availability before changing routine staffing.”',
  }],
  questions: [
    { prompt: 'A memo reports 0/256 exceedances for two bays under 60 s spacing. What would establish that result within the model for every possible service sequence?', answer: 'With 60 s spacing, every arrival from vehicle 3 onward comes at least 120 s after the arrival two places before it. Under immediate starts, that earlier vehicle must finish within 100 s of arrival. Starting with two free bays, the same argument applies to each truck in turn, so a bay is available for every truck. The bound establishes zero wait for that synthetic scenario. The field claim still depends on evidence about arrival spacing, service durations and bay availability.' },
    { prompt: 'The next version adds a shared weighbridge. What should the team log before comparing its result with the earlier version?', answer: 'Record the changed boundary, the weighbridge state, service times and availability assumptions, both model versions, and the same decision metric and scenario definitions. Record any differences in how the random draws map to vehicles so the comparison can be reproduced.' },
  ],
  knowledgeCheck: {
    id: 'reporting-check',
    title: 'Read a simulation recommendation',
    questions: [{
      id: 'bounded-claim',
      prompt: 'Verification passes and the synthetic scenarios favour two bays. What action is proportional to that evidence?',
      choices: ['Report the options as equally supported in the synthetic cases', 'Adopt two bays across all depots immediately', 'Use the comparison to prioritise a monitored two-bay trial'],
      correct: 2,
      explanation: 'The scenario comparison supports screening. A monitored trial supplies evidence about how the assumptions and predicted outcomes hold up in use.',
    }],
  },
  takeaways: 'Report the decision rule, results, reproducibility record, evidence limits and next observation together.',
  sources: [nasa('§§4.3.6–4.3.9, results assessment and reporting', 34)],
};
