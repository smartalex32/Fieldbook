export function check(id, title, prompt, choices, correct, explanation) {
  return { id, title, questions: [{ id: 'apply', prompt, choices, correct, explanation }] };
}

export const stateAssessment = {
  id: 'states-frames-uncertainty-assessment',
  title: 'Review a survey camera measurement',
  questions: [
    {
      id: 'map-position',
      prompt: 'At 10 s a north-facing camera at map (4, 2) m measures (2, 1) m in forward–left coordinates. What map position belongs on the 10 s report?',
      choices: ['(6, 3) m', '(3, 4) m', '(5, 0) m'],
      correct: 1,
      explanation: 'Rotate (2, 1) m to (−1, 2) m and translate by (4, 2) m at acquisition.',
      lessonId: 'frames-and-transforms',
    },
    {
      id: 'map-uncertainty',
      prompt: 'The same camera has independent forward and left noise variances of 4 m² and 1 m². With an exact pose, what are the map variances in east–north order?',
      choices: ['1 m² and 4 m²', '4 m² and 1 m²', '2.5 m² and 2.5 m²'],
      correct: 0,
      explanation: 'Forward maps north and left maps west. The sign flip has no effect on variance.',
      lessonId: 'covariance-and-ellipses',
    },
  ],
};

export const staticAssessment = {
  id: 'same-epoch-assessment',
  title: 'Combine assumptions and observations at one epoch',
  questions: [
    {
      id: 'prior',
      prompt: 'A Gaussian position prior has mean 5 m and variance 1 m². An independent same-frame reading is 9 m with variance 3 m². What is the posterior mean?',
      choices: ['6 m', '7 m', '8 m'],
      correct: 0,
      explanation: 'The prior precision is 1 and the reading precision is 1/3 in inverse square metres. Their weighted mean is (5 + 3)/(1 + 1/3) = 6 m.',
      lessonId: 'bayesian-estimation',
    },
    {
      id: 'reference',
      prompt: 'The reading and prior estimate actually depend on the same unmodelled calibration offset. What must the fit account for?',
      choices: ['Their use of position rather than velocity', 'Their common error and potentially correlated estimates', 'Their equal acquisition epoch and common units'],
      correct: 1,
      explanation: 'A common offset couples errors and can shift both estimates. Independent precision weighting can overstate joint information.',
      lessonId: 'weighted-least-squares',
    },
  ],
};

export const filteringAssessment = {
  id: 'moving-state-assessment',
  title: 'Predict, observe and handle a gap',
  questions: [
    {
      id: 'predict',
      prompt: 'At 4 s the rail estimate is 8 m at 2 m/s. With deterministic constant velocity and no update through 7 s, what mean position should be compared to a reading acquired at 7 s?',
      choices: ['8 m', '10 m', '14 m'],
      correct: 2,
      explanation: 'Advance by 3 s × 2 m/s = 6 m before comparing the reading.',
      lessonId: 'recursive-estimation',
    },
    {
      id: 'update',
      prompt: 'The reading is 16 m, predicted variance is 3 m², and independent measurement variance is 1 m². What is the corrected position at 7 s?',
      choices: ['14.5 m', '15.5 m', '16.0 m'],
      correct: 1,
      explanation: 'Gain is 3/(3 + 1) = 0.75. Add 0.75 × (16 − 14) m = 1.5 m to the prediction.',
      lessonId: 'kalman-filter',
    },
    {
      id: 'gap',
      prompt: 'No position measurement arrives at the following epoch. Missingness carries no state information. What next?',
      choices: ['Predict using elapsed time and process covariance.', 'Apply the 7 s measurement again at the new epoch.', 'Set the new estimate equal to the 7 s reading.'],
      correct: 0,
      explanation: 'The process model predicts through the gap. Repeating the previous reading would count the same information again.',
      lessonId: 'measurement-timing',
    },
  ],
};

export const streamsAssessment = {
  id: 'measurement-streams-assessment',
  title: 'Assess evidence from two survey stations',
  questions: [
    {
      id: 'boundary',
      prompt: 'Two low-bandwidth stations send local cart estimates with a shared prior. What should the central system retain?',
      choices: ['Only each best position and its reception time', 'Only each variance and its local track label', 'State, frame, epoch, covariance and a record of the shared starting estimate'],
      correct: 2,
      explanation: 'You need the state contract for alignment and provenance for shared-information handling.',
      lessonId: 'fusion-architectures',
    },
    {
      id: 'one-detection',
      prompt: 'Two aligned cart predictions both gate one new detection. Under one-to-one association, how many of those tracks can use that observation in a single joint assignment?',
      choices: ['At most one', 'Exactly two', 'At least two'],
      correct: 0,
      explanation: 'The same detection can be assigned to at most one track in a joint hypothesis. A missed detection is a valid alternative.',
      lessonId: 'measurement-association',
    },
  ],
};

export const nonlinearAssessment = {
  id: 'nonlinear-estimation-assessment',
  title: 'Compare three responses to a squared reading',
  description: 'Use a zero-mean Gaussian rail position prior with variance 4 m² and a squared-offset sensor at the same epoch.',
  questions: [
    {
      id: 'ekf',
      prompt: 'What squared reading does the extended Kalman filter predict before seeing the sensor value?',
      choices: ['4 m²', '0 m²', '2 m²'],
      correct: 1,
      explanation: 'It evaluates the squared observation function at the predicted position mean of zero.',
      lessonId: 'extended-kalman-filter',
    },
    {
      id: 'ukf',
      prompt: 'What squared reading does the three-point unscented rule in the lesson predict?',
      choices: ['4 m²', '0 m²', '12 m²'],
      correct: 0,
      explanation: 'The two flank points square to 12 m² each and carry weight 1/6 each.',
      lessonId: 'unscented-kalman-filter',
    },
    {
      id: 'pf',
      prompt: 'For a precise 4 m² reading and enough particles near every likely place, where should the particle update place most mass?',
      choices: ['Near 0 m alone', 'Near +2 m alone', 'Near −2 m and +2 m'],
      correct: 2,
      explanation: 'Both branches yield the reading and are equally plausible under the symmetric prior.',
      lessonId: 'particle-filter',
    },
  ],
};

export const evidenceAssessment = {
  id: 'estimator-evidence-assessment',
  title: 'Interpret an estimator evidence record',
  questions: [
    {
      id: 'normalise-innovation',
      prompt: 'A scalar position observation is 3 m above its prediction and its innovation variance is 4 m². What is the normalised innovation squared?',
      choices: ['0.75', '1.50', '2.25'],
      correct: 2,
      explanation: 'Divide the squared innovation, 9 m², by the innovation variance, 4 m².',
      lessonId: 'estimator-consistency',
    },
    {
      id: 'reference',
      prompt: 'At the end of an outage, the same-frame simulated position error is (2, 0) m. Posterior position covariance is diagonal with two 1 m² entries. What is the position NEES?',
      choices: ['2', '4', '8'],
      correct: 1,
      explanation: 'The squared east error is 4 m², north contributes zero, and east variance is 1 m². The result is dimensionless.',
      lessonId: 'estimator-consistency',
    },
    {
      id: 'repeat',
      prompt: 'Which sample design supports a reference distribution check at the end of an outage?',
      choices: ['Use the same set of settings and repeat independent noise draws at that epoch.', 'Treat adjacent epochs of a single run as independent draws.', 'Tune the covariance until the same selected run falls inside the ellipse.'],
      correct: 0,
      explanation: 'Independent reruns avoid pretending that consecutive errors are independent. A formal reference check also needs its distribution and model assumptions to hold.',
      lessonId: 'estimator-consistency',
    },
  ],
};

export const capstone = {
  id: 'survey-cart-evidence',
  title: 'Evaluate a survey cart estimator',
  description: 'Build a reproducible estimator comparison for a civil survey cart with position and velocity observations.',
  task: `Use **Follow a survey cart** and **Compare nonlinear updates** to prepare a short technical evidence record.

1. Specify the map axes, simulation epoch, state order and units, observation functions, measured channels, and covariance units. Record the position and velocity update schedules, the outage interval and the independence assumptions. State how a late position report would be handled in a deployed version.
2. At baseline position spread 2 m and acceleration spread 0.20 m/s², compare position-only and velocity-aided results for repeatable noise seeds 11, 12 and 13, with the outage off and then on. Record both position errors and position normalised estimation error squared at 15 s. At 24 s, record trajectory root mean squared errors and ellipse inclusion counts. Record seed, outage setting, spread, estimator, epoch, error, position NEES, whole-path RMSE and inclusion count. With seed 11 and the outage on, the 15 s position-only and velocity-aided errors are approximately 13.31 m and 2.72 m, with position NEES of 12.02 and 3.61. The three seeds are a sensitivity check.
3. On tuning seed 14, compare 0.20 and 0.60 m/s² assumed process acceleration spread. Use 0.60 m/s² as the sensitivity alternative. The outage-off runs isolate the turn from the position gap. Keep the original and changed settings and rerun the comparison seeds for a sensitivity comparison. Discuss evidence at the turn and during the gap. Explain why position NEES and ellipse inclusion remain descriptive in this simulation. Each seed uses the same true initial state, omits random acceleration from the truth and includes a deterministic turn. A nominal chi-square check would need independent runs with initial errors and process disturbances drawn from the filter’s model.
4. For the squared-offset sensor, record the two Gaussian estimated positions and the particle mass on either side of zero, using a zero-centred prior with 2 m spread, a 4 m² reading with 1 m² spread and 600 particles. Set the particle seed to 29. A reference run gives both Gaussian means as 0 m and particle masses of about 44.6% negative and 55.4% positive. The exact posterior assigns equal mass to both sides by symmetry. Explain whether the estimator should report one signed position or preserve both hypotheses. Tie your claim to the specified conditions and state one limitation.`,
  criteria: [
    'A peer can reproduce the tables from the recorded seeds, spreads, stages, schedules, epochs and comparison settings.',
    'State and observation variances and cross-covariances have paired units. Timing and reference alignment are explicit.',
    'The comparison distinguishes accuracy, covariance agreement and ambiguous identity, and explains how the outage changes available evidence.',
    'The conclusion includes a synthetic-scenario limitation and explains where independent measurements or additional validation would be required.',
  ],
  questions: [
    {
      id: 'reused',
      prompt: 'Your velocity-aided estimate already includes the same camera fix as the position-only estimate. Can a downstream consumer combine those estimates assuming independence?',
      choices: ['Yes, because each estimate has a reported covariance.', 'Yes, because only one of the estimates uses velocity.', 'Their shared camera evidence makes independent fusion unjustified.'],
      correct: 2,
      explanation: 'Both estimates inherit information from the camera. Account for correlation or use the common measurements once.',
      lessonId: 'fusion-architectures',
    },
    {
      id: 'coverage',
      prompt: 'The cart manoeuvred during a six-second outage. Which evidence best supports a scoped consistency comparison?',
      choices: ['Errors and covariance diagnostics at fixed epochs on repeated runs, with the manoeuvre and reference model recorded.', 'The smallest reported ellipse at the end of the chosen run, with the sensor frequency recorded.', 'The tightest group of neighbouring output positions, with the output frame recorded.'],
      correct: 0,
      explanation: 'Compare actual errors against reported uncertainty under reproducible conditions. Ellipse size alone measures reported precision.',
      lessonId: 'estimator-consistency',
    },
    {
      id: 'ambiguity',
      prompt: 'The signed-offset posterior has a mean near zero, but credible particle clusters near ±2 m. What should the report show?',
      choices: ['The near-zero mean as the occupied location', 'Both clusters and the mass on each side', 'Only the cluster with the farthest particle'],
      correct: 1,
      explanation: 'Which single number is best depends on how costly each kind of mistake is. The two lobes carry the relevant location alternatives.',
      lessonId: 'particle-filter',
    },
  ],
};
