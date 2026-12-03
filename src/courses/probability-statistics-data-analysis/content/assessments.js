const question = (id, lessonId, prompt, choices, correct, explanation) => ({
  id, lessonId, prompt, choices, correct, explanation,
});

export const checks = {
  'conditional-probability': {
    id: 'alert-check',
    title: 'Check the conditioning direction',
    questions: [
      question('observed-event', 'conditional-probability', 'A dashboard reports 6 true alerts and 14 false alerts. Which denominator estimates the chance that an alert indicates a fault?', ['6 true alerts', '14 false alerts', '20 total alerts'], 2, 'The question is conditional on observing an alert. Use all 20 alerts, giving an estimated 6/20 = 30%.'),
    ],
  },
  'confidence-intervals': {
    id: 'coverage-check',
    title: 'Check the interval target',
    questions: [
      question('coverage', 'confidence-intervals', 'A 95% t interval for mean service time is [18, 22] seconds. What has nominal 95% coverage under the model?', ['The fixed range from 18 to 22 s for new readings', 'The repeated procedure for the population mean', 'The observed sample’s individual service times'], 1, 'Confidence is a property of the sampling procedure for the population mean. A future reading calls for a prediction interval.'),
    ],
  },
  'regression-diagnostics': {
    id: 'influence-check',
    title: 'Check leverage and influence',
    questions: [
      question('pull', 'regression-diagnostics', 'A point far from the centre of the predictor has a small residual. Removing it changes the slope substantially. What can you conclude?', ['It is influential despite its small residual.', 'Its small residual makes its influence negligible.', 'Its influence establishes a data-entry error.'], 0, 'Influence is change in the fit. An observation can pull the line toward itself and wind up with a small residual. Investigate its validity separately.'),
    ],
  },
};

export const assessments = {
  data: {
    id: 'data-and-sampling-assessment',
    title: 'Audit a service-time sample',
    description: 'Trace the service-time claim from the unit and frame to the summary.',
    questions: [
      question('unit', 'data-collection', 'A log contains one record per door press. The question is the rate of visits taking over 40 s, with some visits containing repeat presses. What is the observation unit?', ['One door press', 'One eligible visit', 'One operating day'], 1, 'The outcome and denominator are defined per visit, so aggregate press records to a visit before calculating the rate.'),
      question('frame', 'sampling-designs', 'Weekends account for 25% of visits. A balanced random sample within day type gives delay rates of 8% on weekdays and 20% on weekends. What is the estimated overall rate?', ['11%', '14%', '17%'], 0, 'Weight by visit shares: 0.75 × 8% + 0.25 × 20% = 11%. Equal sample sizes call for equal weights only if target groups have equal shares.'),
      question('shape', 'describing-data', 'Most visits last 12–18 s, but a few delays exceed 60 s. Which summary best describes a typical visit and the missed 40 s target?', ['The mean and standard deviation', 'The maximum and interquartile range', 'The median and the count above 40 s out of all timed visits'], 2, 'The median summarises the centre despite the long tail. The exceedance count and its denominator address the service requirement directly.'),
    ],
  },
  probability: {
    id: 'probability-rules-assessment',
    title: 'Follow the denominator',
    description: 'Connect event overlap, Bayes’ rule and independent trial models.',
    questions: [
      question('overlap', 'events-and-counting', 'Among 100 plant inspections, 24 flag temperature, 15 flag vibration and 9 flag both. What fraction flag neither?', ['30%', '61%', '70%'], 2, 'The union contains 24 + 15 − 9 = 30 inspections. The complement contains 70.'),
      question('reverse', 'conditional-probability', 'Of 100 faulty units, 80 are flagged. Of 900 healthy units, 40 are flagged. What fraction of flagged units are faulty?', ['8%', 'About 66.7%', '80%'], 1, 'There are 80 true and 40 false flags. The fraction is 80/120 ≈ 66.7%. The 80% sensitivity uses all faulty units as its denominator.'),
      question('lot', 'discrete-models', 'A tray contains two flagged and three clean parts. Select two parts uniformly without replacement. What is the probability of selecting two flagged parts?', ['10%', '16%', '40%'], 0, 'Only one of the ten unordered pairs contains both flagged parts. The 16% choice applies the same 2/5 rate to both draws and ignores depletion.'),
    ],
  },
  models: {
    id: 'probability-models-assessment',
    title: 'Use a model for the right quantity',
    description: 'Work across measurement tails, arrival rates and sampling variability.',
    questions: [
      question('tail', 'continuous-models', 'A normally modelled volume has mean 20 mL and standard deviation 2 mL. What is the standard score of 23 mL?', ['0.67', '1.5', '11.5'], 1, 'The score is the 3 mL difference divided by 2 mL, giving 1.5 without units.'),
      question('normal-tail', 'continuous-models', 'A normal volume model has mean 20 mL and standard deviation 2 mL. The standard normal cumulative probability at z = 1.5 is 0.9332. What fraction exceeds 23 mL?', ['About 6.7%', 'About 50%', 'About 93.3%'], 0, 'Standardise to 1.5. The table gives the lower tail, so the fraction above the threshold is 1 − 0.9332.'),
      question('window', 'rates-and-waiting', 'Independent service requests follow a homogeneous Poisson process at four per hour. What is the chance of a wait longer than 15 min?', ['About 1.8%', 'About 25%', 'About 36.8%'], 2, 'A 15 min window is 0.25 h, so it contains one expected request. A longer wait means zero events, with probability exp(−1).'),
      question('averaging', 'sampling-distributions', 'Under independent sampling, a mean’s standard error is 3 s with 25 observations. What is it with 100 observations at the same population spread?', ['1.5 s', '0.75 s', '3 s'], 0, 'Sample size quadruples. The standard error scales as one over the square root of sample size and therefore halves.'),
    ],
  },
  inference: {
    id: 'inference-assessment',
    title: 'Review a process comparison',
    description: 'Choose the correct uncertainty model and tie results to the size and design of the study.',
    questions: [
      question('budget', 'variation-and-uncertainty', 'The standard error of an average is 0.30 mm, and an independent calibration term contributes 0.40 mm. What is the combined standard uncertainty?', ['0.10 mm', '0.50 mm', '0.70 mm'], 1, 'Independent contributions add in variance. √(0.30² + 0.40²) = 0.50 mm.'),
      question('rate-limit', 'confidence-intervals', 'Zero of 20 independent units fail. What is the one-sided 95% exact upper bound for the failure probability?', ['About 0%', 'About 5.0%', 'About 13.9%'], 2, 'Set the probability of zero failures to 0.05 and solve (1 − p)²⁰ = 0.05. This yields 1 − 0.05^(1/20), approximately 13.9%.'),
      question('test-limit', 'tests-and-decisions', 'A two-sided 95% confidence interval for improvement is [0.1, 2.0] s, while the minimum useful improvement is 3 s. What does the result support?', ['A nonzero improvement below the practical minimum', 'An improvement above the practical minimum', 'A 95% chance that the fixed mean change is zero'], 0, 'The interval excludes zero, and all values in it are below 3 s. The confidence level describes the procedure’s coverage and gives no probability that the fixed mean equals zero.'),
      question('paired', 'comparing-means', 'Two methods are run on each of 12 independently sampled workpieces. Which standard error compares the mean methods while preserving the design?', ['Standard deviation of all 24 readings divided by √24', 'Standard deviation of paired differences divided by √12', 'Standard deviation of paired differences divided by √24'], 1, 'The statistic is the mean of 12 differences. Use the spread across those 12 differences and the number of independent workpieces.'),
      question('expected', 'categorical-inference', 'One shift contributes 50 of 200 independent units and 40 units overall are rejected. What count should that shift expect under independence of shift and rejection?', ['8', '20', '10'], 2, 'The overall rejection fraction is 40/200 = 0.20. Independence predicts 50 × 0.20 = 10 rejections for that shift.'),
    ],
  },
  regression: {
    id: 'regression-assessment',
    title: 'Read a calibration report',
    description: 'Check units, fit assumptions and what a coefficient compares.',
    questions: [
      question('residual', 'least-squares', 'Output is fitted as 1 mV + (4 mV/N) × load. At 5 N the observed output is 23 mV. What is the residual?', ['−2 mV', '+2 mV', '+2 mV/N'], 1, 'The fit is 21 mV. Observed minus fitted is 23 − 21 = +2 mV.'),
      question('new-reading', 'regression-diagnostics', 'The calibration team needs an interval for one future reading at a tested load. Which interval should it use?', ['A confidence interval for the fitted mean at that load', 'A confidence interval for the population slope', 'A prediction interval for an independent reading at that load'], 2, 'Prediction for one new result includes the scatter of a new reading as well as uncertainty in the fitted mean.'),
      question('interaction', 'adjusted-regression', 'The fitted line is 5 + 2x + 3g − xg, where g = 1 on line B and x is the load in newtons. What is B minus A at 2 N, in response units?', ['1', '3', '5'], 0, 'Hold the load at 2 N and retain only the terms that change with g. The contrast is 3 − 2 = 1 response unit.'),
    ],
  },
  experiments: {
    id: 'design-assessment',
    title: 'Design the next experiment',
    description: 'Review assignment, interaction and the plan for making claims.',
    questions: [
      question('nesting', 'randomised-experiments', 'At each factory one controller is assigned to the entire factory for the week. Ten machines report outcomes per factory. What should drive the treatment comparison’s independent sample size?', ['The number of factories assigned', 'The number of machines monitored', 'The number of useful machine reports'], 0, 'Factories receive the assignments. Outcomes from machines within a factory can be correlated and share the treatment.'),
      question('contrast', 'factorial-experiments', 'Switching to high fan changes cooling time by −2 s with cover open and −7 s with cover closed. Define interaction as the fan effect with cover closed minus its effect with cover open. What is it?', ['−9 s', '−5 s', '+5 s'], 1, 'Subtract the two simple effects in the stated order: −7 − (−2) = −5 s.'),
      question('selection', 'planning-and-reporting', 'An engineer tests five outcomes with a familywise 0.05 error budget and plans a Bonferroni rule. What is the threshold for each planned outcome?', ['0.05', '0.025', '0.01'], 2, 'Divide 0.05 by 5. The sum of individual error bounds is at most 0.05, regardless of the dependence among tests.'),
    ],
  },
};

export const capstone = {
  id: 'cooling-controller-study',
  title: 'Decide whether to adopt a cooling controller',
  description: 'Write a reproducible adoption memo using a paired trial and an independent quality audit. The six scored decisions assess interpretation of the supplied evidence. Use the rubric to assess your written analysis.',
  task: `## Brief

A civil test facility is considering a new controller that could shorten the time for a cabinet to cool. The operating team set two adoption criteria before the pilot:

1. The lower endpoint of a **two-sided 95% paired t interval** for the mean saving must exceed **4 s**.
2. The **one-sided 95% exact upper bound** for restart failure must be below **5%**.

## Pilot data

Each of eight independently sampled operating days contributed one timed run with each controller. The order was randomly assigned within day and the cabinet returned to the same temperature before the second run. Assume the days represent the intended operating conditions and the day-to-day paired differences are approximately normal. With eight pairs, report what you can check about this assumption from the pilot. The timer uses a common calibration offset for both readings within each day.

| Day | Current (s) | Candidate (s) |
| --- | ---: | ---: |
| 1 | 54 | 52 |
| 2 | 59 | 55 |
| 3 | 56 | 52 |
| 4 | 62 | 56 |
| 5 | 60 | 54 |
| 6 | 64 | 56 |
| 7 | 63 | 55 |
| 8 | 66 | 56 |

A separate audit recorded **0 restart failures in 40 independent candidate tests**. Assume the audit tests share a common underlying failure probability and represent the intended restart conditions. The t critical value for seven degrees of freedom is **2.365**.

## Deliverable

Write a short decision memo with a reproducible calculation table or spreadsheet. Define the target population, the sign of a saving, and the independent units. Show the observed paired differences and their shape, the mean and standard error with units, the interval, and the exact audit upper bound. Evaluate both prespecified criteria, then propose a follow-up study and name the largest remaining threat to your conclusion.

Use the supplied data as a fictional pilot. You can do the calculations by hand or with a spreadsheet. Include the formulas or cell expressions you used.`,
  criteria: [
    'Names one independent day-pair per duration difference, 40 distinct audit trials, and the operating conditions to which the pilot can speak.',
    'Shows all eight signed differences, their mean, their sample standard deviation, standard error and 95% t interval, with units and a check of shape or outliers.',
    'Derives the one-sided audit limit from the zero-failure binomial tail and reports the observed rate alongside the upper bound.',
    'Applies both pilot criteria exactly as written and distinguishes evidence for a positive saving from evidence that it exceeds 4 s.',
    'Proposes a feasible follow-up covering both criteria, with assignment, calibration and independence assumptions documented.',
  ],
  questions: [
    question('design', 'comparing-means', 'Which data enter the duration analysis?', ['16 individual readings as independent units', '8 independent current-minus-candidate differences', '40 independent audit results as duration replicates'], 1, 'A day is the independent unit for duration. Within each day, subtract candidate from current so a positive difference is a saving. The differences are 2, 4, 4, 6, 6, 8, 8 and 10 s.'),
    question('offset', 'variation-and-uncertainty', 'How does the common additive timer offset within each day enter the duration difference?', ['It cancels in the subtraction within that day.', 'It contributes twice the offset to the difference.', 'It decreases only by averaging over the eight days.'], 0, 'The same additive term enters each reading. Subtracting the two readings cancels it within a day. Independent repeatability and calibration differences between runs could still matter.'),
    question('mean-interval', 'comparing-means', 'Which result is closest for the mean saving and two-sided 95% confidence interval?', ['6.00 s, with [4.36, 7.64] s', '6.00 s, with [1.62, 10.38] s', '6.00 s, with [3.81, 8.19] s'], 2, 'The mean is 6 s. The squared deviations total 48 s², so the standard deviation is √(48/7) ≈ 2.62 s and standard error is √(48/56) ≈ 0.926 s. With t* = 2.365, the margin is about 2.19 s.'),
    question('audit-bound', 'confidence-intervals', 'What does the restart audit imply under the independent binomial model?', ['The upper bound is 0% and meets the criterion.', 'The upper bound is about 7.22% and misses the criterion.', 'The upper bound is about 8.76% and misses the criterion.'], 1, 'Solve (1 − p)⁴⁰ = 0.05. The exact one-sided limit is 1 − 0.05^(1/40) ≈ 0.0722. The 8.76% choice is the upper endpoint of a two-sided Wilson interval.'),
    question('adoption', 'tests-and-decisions', 'What is the adoption decision under the prespecified rule?', ['Adopt because the interval excludes zero and no failures were observed.', 'Adopt because the mean saving is 6 s and the audit rate is zero.', 'Defer adoption because the duration lower bound and the audit upper bound miss their thresholds.'], 2, 'The duration lower limit is about 3.81 s, below 4 s. The failure upper limit is about 7.22%, above 5%. The observed summaries are compatible with good performance but the required bounds have not been demonstrated.'),
    question('follow-up', 'planning-and-reporting', 'What follow-up would directly improve the evidence for both criteria?', ['Collect more independent random-order day-pairs and more independent candidate restart tests.', 'Add more consecutive timer reads on the same runs and report them as additional days.', 'Switch the success criteria to the observed pilot mean and observed failure rate.'], 0, 'More independent day-pairs typically improve precision at similar variability. The upper restart bound falls if the larger audit finds no failures. New failures can raise the bound and inform the decision. Repeated reads on the same run do not add independent assignments.'),
  ],
};
