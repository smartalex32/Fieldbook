function decision(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export const representationAssessment = {
  id: 'purpose-and-representation-review',
  title: 'Scope and represent an intake study',
  description: 'Connect a staffing decision to state and output choices for a public works depot.',
  questions: [
    decision('choose-metric', 'intended-use',
      'A manager acts if any vehicle waits over 90 s in more than 20% of waves. What should a report estimate?',
      ['The fraction of waves whose maximum exceeds 90 s', 'The fraction of all vehicles whose wait exceeds 90 s', 'The overall mean wait as a percentage of 90 s'], 0,
      'The decision is made on waves. Calculate a maximum for each wave, then count waves with a maximum over the threshold.'),
    decision('start-state', 'conceptual-models',
      'One bay starts busy with a job scheduled to finish at 40 s. What should the model specification add?',
      ['Set every service duration to 40 s', 'Set the bay release time to 40 s in initial state', 'Set all truck arrival times 40 s later'], 1,
      'The remaining work belongs to initial state. Later arrivals and service durations keep their specified meanings.'),
    decision('expand-boundary', 'conceptual-models',
      'A second bay shares a single scale with the first. What change enables a model of delays caused by sharing?',
      ['Record the bay count with more precision', 'Use the average service duration as the output', 'Add the scale and specify how trucks acquire and release it'], 2,
      'The single scale is a resource with its own availability and rules. Both bays can be staffed while still competing for it.'),
  ],
};

export const timeAssessment = {
  id: 'time-and-numerics-review',
  title: 'Trace events and check a rate model',
  description: 'Choose and evaluate a time representation for intake and tank processes at the same depot.',
  questions: [
    decision('time-choice', 'continuous-time',
      'Which representation fits instantaneous ticket scans and a smoothly draining storage tank?',
      ['Continuous rate rules for both processes', 'Ticket events and a continuous volume balance', 'Tank observations and ticket counts at fixed intervals'], 1,
      'A ticket arrives at a particular timestamp. A balance describes the tank’s continuously changing volume between observations.'),
    decision('queue-tie', 'discrete-events',
      'Truck 1 finishes at 40 s. Truck 2 and truck 3 arrive together at 40 s in that listed order. Truck 2 needs 45 s. With one bay and input order breaking arrival ties, how long does truck 3 wait?',
      ['20 s', '40 s', '45 s'], 2,
      'Process the release, then both arrivals in input order. Truck 2 takes the free bay until 85 s. Reversing the equal-time arrival order would give truck 3 the bay first.'),
    decision('choose-refinement', 'step-size',
      'For the ideal tank at 200 s, which is the coarsest tested step that meets a 2 m³ endpoint tolerance?',
      ['25 s per step', '12.5 s per step', '6.25 s per step'], 1,
      'Errors are about 3.52, 1.73 and 0.85 m³ respectively. The largest step among those that pass is 12.5 s.'),
  ],
};

export const experimentsAssessment = {
  id: 'simulation-experiments-review',
  title: 'Compare policies across waves',
  description: 'Connect input assumptions, site scenarios and replication precision.',
  questions: [
    decision('controlled-run', 'stochastic-inputs',
      'To compare staffing options during waves with 45 s spacing, what should vary within each paired run?',
      ['Bay count with the arrival and duration inputs held fixed', 'Arrival spacing with staffing and service draws held fixed', 'Arrival spacing and service classes with staffing held fixed'], 0,
      'Within a wave pair, the staffing option changes and both options receive the same inputs.'),
    decision('paired-size', 'replication-and-uncertainty',
      'A paired comparison uses 64 waves and has a 6-point standard error. What should you expect at 256 independent wave pairs with comparable variation?',
      ['About 1.5 percentage points', 'About 3 percentage points', 'About 6 percentage points'], 1,
      'With similar spread among the paired differences, the standard error scales with the inverse square root of the number of pairs. Quadrupling that count halves it.'),
    decision('range', 'sensitivity-and-robustness',
      'At fixed service assumptions, shortening arrival spacing raises the one-bay estimate from 33% to 56%. What does this imply for a 40% ceiling?',
      ['One bay meets the rule across the tested spacing range', 'Spacing changes the estimate without changing its eligibility', 'One bay passes at the longer spacing and fails at the shorter spacing'], 2,
      'The estimate moves across the ceiling, so one-bay eligibility depends on the spacing scenario.'),
  ],
};

export const evidenceAssessment = {
  id: 'credibility-and-decisions-review',
  title: 'Read a credibility record',
  description: 'Decide how independent observations and measured discrepancies affect a recommendation.',
  questions: [
    decision('evidence-difference', 'verification-and-validation',
      'A queue trace matches by hand. A held-out site wave shows a much longer wait than predicted. What does that combination support?',
      ['The trace provides verification evidence and the observed gap limits validation', 'The site wave verifies the implementation and the trace validates the operation', 'Both checks support the same accuracy claim for actual operation'], 0,
      'The hand trace checks agreement with rules. The observed discrepancy challenges the adequacy of those rules or the supplied inputs for this use.'),
    decision('new-data', 'verification-and-validation',
      'After fitting the service-time model to one month of data, what should the team use to test how well it predicts a comparable month?',
      ['Reruns of the original month starting at the same seed', 'Only the fitted mean service time from the original month', 'Held-out observations of waits and conditions from a comparable period'], 2,
      'Hold-out observations can test the decision output independently of the fit.'),
    decision('report-record', 'reporting-a-decision',
      'Which record would let another analyst reproduce the queue risk estimate?',
      ['The preferred option, final chart and software supplier', 'The model version, complete scenario, seed, replicate count and scoring rule', 'The number of bays and the largest wait shown on the chart'], 1,
      'The model, conditions, generator setup and scoring rule determine how to recreate the scenario and compute the result.'),
  ],
};

export const capstone = {
  id: 'depot-screening-study',
  title: 'Screen a depot staffing decision',
  revision: 2,
  description: 'Submit the closed decisions for a score. Use the rubric to self-review a reproducible engineering memo.',
  task: `Prepare a short memo for a municipal recycling depot manager. Use the synthetic models in **Repeat runs and compare options** and **Check the effect of the time step**.

1. **Define the intended use.** Screen one and two intake bays for a wave of eight trucks at an initially empty depot. Prefer the smaller staffing option whose estimated fraction of waves with a maximum intake wait strictly over 60 s is at most 40% in every tested scenario. Service takes 40 s for regular loads or 100 s for long loads. Begin with 60 s between arrivals and 25% probability of a long load. Test 35 s with the same probability, 75% long loads with the original spacing, and both changes together.
2. **Run the queue experiment.** Use seed 2031 and 128 replicated waves per scenario. Record the exceedance count and estimated fraction for each option, the paired reduction and its standard error in percentage points. Explain how service durations are matched within each pair and why observing zero exceedances has limited meaning on its own. Include one deterministic check, for example the waits of the second and third trucks for an empty one-bay system with arrivals at 0, 60 and 120 s and 100 s service for all three trucks.
3. **Check the separate tank calculation.** A buffer tank starts at 100 m³ and drains with no inflow and a proportional loss coefficient of 0.01 s⁻¹. Compare forward Euler at 16 and 32 equal steps over 200 s with the exact solution. Record the endpoint errors and the coarsest tested step that meets a 1 m³ tolerance.
4. **Recommend an action and state the limits.** Apply the staffing rule to the scenario results. Describe what the deterministic trace and exact tank result verify. Specify the relevant field observations and one validation criterion for a monitored staffing trial.`,
  criteria: [
    'Intended use is reproducible. It defines both staffing options, the initial and stopping conditions, the threshold, the strict exceedance metric, and the 40% rule.',
    'The run table covers all four input combinations, records seed 2031 and 128 wave pairs, and shows counts of 47/0, 107/3, 124/0 and 128/70 for one/two bays. Paired standard errors should be about 4.28, 3.46, 1.54 and 4.42 percentage points.',
    'The trace gives waits of 40 s and 80 s for vehicles 2 and 3. The numerical comparison gives errors of about 1.73 m³ and 0.85 m³ and explains the choice of 32 steps.',
    'The recommendation records that neither option meets the joint stress scenario and and distinguishes sampling variation, uncertainty in inputs and the limits of the model. It explains why a synthetic zero count gives limited field evidence.',
    'The proposed field check uses independently observed arrival, start, completion and staffing data under comparable conditions, with a predeclared tolerance tied to wait outcomes or wave exceedance.',
  ],
  questions: [
    decision('use-metric', 'intended-use',
      'Which result belongs in the numerator of the staffing metric?',
      ['All trucks with a service duration of 100 s', 'All waves containing at least one wait strictly over 60 s', 'All waves containing a wait of exactly 60 s or more'], 1,
      'The numerator counts waves meeting the strict exceedance definition. A truck waiting exactly 60 s does not by itself classify the wave as an exceedance.'),
    decision('paired-result', 'replication-and-uncertainty',
      'Under joint stress, 128/128 one-bay waves and 70/128 two-bay waves exceed the limit. What is the paired reduction?',
      ['About 45.3 percentage points', 'About 54.7 percentage points', 'About 100 percentage points'], 0,
      'Seventy pairs exceed with both options. The remaining 58 improve, giving (128 − 70)/128 ≈ 0.453.'),
    decision('stress-decision', 'sensitivity-and-robustness',
      'In the joint stress case, 100% of one-bay waves and about 54.7% of two-bay waves exceed the limit. Which option meets the 40% rule across all scenarios?',
      ['One bay, because its baseline passes', 'Two bays, because it improves on one bay', 'Neither option, because both fail joint stress'], 2,
      'Both estimates exceed the ceiling in one required scenario. Review operational alternatives or gather evidence about how often joint stress occurs.'),
    decision('numerical-evidence', 'step-size',
      'Which numerical setting meets the 1 m³ endpoint tolerance for the stated tank model?',
      ['16 steps of 12.5 s', '32 steps of 6.25 s', 'Both 16 and 32 steps'], 1,
      'The 16-step error exceeds the limit at about 1.73 m³. The 32-step error is about 0.85 m³ and passes.'),
    decision('field-evidence', 'verification-and-validation',
      'What additional evidence best supports use of the finding during actual shifts?',
      ['Representative observed waits with staffing and arrival conditions recorded', 'Perfect agreement between two reruns using seed 2026', 'A finer step size in the separate tank calculation'], 0,
      'Field observations under comparable conditions test the actual decision metric and the assumptions that affect it.'),
  ],
};
