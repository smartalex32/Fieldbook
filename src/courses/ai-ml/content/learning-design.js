const entryCheck = {
  id: 'prediction-framing-check',
  title: 'Check the prediction plan',
  questions: [
    {
      id: 'prediction-time',
      prompt: 'A model flags sensor faults an hour in advance. Which field would leak the outcome?',
      choices: ['Vibration measured at prediction time', 'The sensor type recorded at installation', 'A repair code entered after the fault'],
      correct: 2, explanation: 'The repair code exists after the forecast is issued. Build the training inputs from information available at prediction time.',
    },
    {
      id: 'baseline',
      prompt: 'What comparison helps establish whether a new model is worth operating?',
      choices: ['A simple rule evaluated on the same held-out observations', 'The training loss of the new model alone', 'A rule evaluated on a different test period with a different scoring criterion'],
      correct: 0, explanation: 'A shared test set and decision criterion expose the additional value of the model over a simpler option.',
    },
  ],
};

export const foundationsAssessment = {
  id: 'supervised-learning-assessment',
  title: 'Evaluate a sensor forecast',
  description: 'Connect model fitting, holdout design and operational decisions.',
  questions: [
    {
      id: 'time-split', lessonId: 'foundations-sup-gen',
      prompt: 'Deployment predicts one month ahead. Which evaluation most directly tests that use?',
      choices: ['Train on earlier months and score on a later held-out month', 'Train and score on the same month', 'Tune on the held-out month and report that same result'],
      correct: 0, explanation: 'A held-out future period matches deployment. Respect the feature cutoff and label window so training does not consume observations from the held-out period.',
    },
    {
      id: 'decision-threshold', lessonId: 'foundations-sup-class',
      prompt: 'An inspection team can review ten alerts per shift. What additional evidence is most useful?',
      choices: ['The total number of model parameters', 'The number of true faults caught among the ten highest-risk alerts', 'The mean of the training features'],
      correct: 1, explanation: 'A review budget makes top-of-list performance directly relevant. Estimate it on representative holdout data.',
    },
    {
      id: 'penalty', lessonId: 'foundations-sup-erm',
      prompt: 'Two predictors are highly correlated. Which change can stabilize a linear fit while retaining both?',
      choices: ['Repeat the data rows', 'Choose the model by training error alone', 'Fit ridge regression and select its penalty using validation data'],
      correct: 2, explanation: 'A positive ridge penalty improves the conditioning of the fit and shrinks coefficients. Validation helps choose how much shrinkage to apply.',
    },
  ],
};

export const mlCapstone = {
  id: 'sensor-monitoring-review',
  title: 'Review a sensor monitoring release',
  description: 'Bring framing, validation and operational monitoring together in a synthetic release decision.',
  task: 'A facility can inspect ten machines per shift. Design a release plan for a model that predicts which machines will develop a fault in the following hour. Compare it with a vibration threshold and define what evidence would support, postpone or reverse the release.',
  criteria: [
    'Specify the prediction unit and time, outcome window and features available when predicting.',
    'Describe a holdout, baseline, inspection-budget metric and latency guardrail.',
    'Name a monitoring signal and describe how you would verify the proposed response when that signal changes.',
  ],
  questions: [
    {
      id: 'fresh-device', lessonId: 'foundations-sup-eval',
      prompt: 'The model will be used on machines excluded from training. Which split tests that transfer?',
      choices: ['Split repeated rows at random', 'Hold out whole machines for evaluation', 'Evaluate on the most predictive training rows'],
      correct: 1, explanation: 'Keeping all observations from a machine together prevents its repeated measurements from appearing on both sides of the split.',
    },
    {
      id: 'drift', lessonId: 'rlprod-ops-risk',
      prompt: 'The distribution of vibration readings shifts after sensor maintenance. What should the team check before retraining?',
      choices: ['Whether the input measurement procedure changed and whether forecast quality actually fell', 'How to retrain as soon as a drift alert fires', 'Which additional feature to drop without testing'],
      correct: 0, explanation: 'Input drift is evidence that the data changed. Inspect measurement provenance and labeled performance before choosing a remedy.',
    },
  ],
};

const foundationExplanations = {
  'foundations-sup-framing': [
    'Choose what will be scored and when. In the inspection example, each machine gets one score at the beginning of the shift, using readings available then. The label records whether that machine develops a fault during the next hour. Post-outcome leakage occurs when training accidentally uses data that arrives after the prediction.',
    'Write down how readings become model inputs. A preprocessing pipeline applies the same rules to training, evaluation and live data. Learn any replacement values for missing readings on the training set, then reuse them on later data.',
    'Begin with a baseline such as ranking machines by current vibration. Evaluate the baseline and the candidate model on the same held-out shifts, using the same inspection capacity. A useful model earns its complexity by improving the evidence relevant to the inspection decision.',
  ],
  'foundations-math-vectors': [
    'Represent one observation by a list of measured features such as temperature, vibration and pressure. A linear model assigns a weight to each feature. The dot product $\\mathbf{w}^\\top\\mathbf{x}$ multiplies each feature by its weight and adds the contributions.',
    'A data matrix can contain partly redundant information. Its rank counts independent directions. A low-rank approximation keeps the largest patterns and discards some detail. Compare a few ranks in the lab to see which patterns return first.',
    'Training needs to know which parameter changes will change the loss. A gradient collects those rates of change. Automatic differentiation follows the operations used to compute the loss and applies the chain rule.',
  ],
  'foundations-math-prob': [
    'A probability distribution describes which outcomes are plausible and how often they occur in the model. Outcomes can be categories, such as three sensor states, or values on a continuum, such as a measurement error.',
    'Entropy describes uncertainty in a distribution. Cross-entropy measures the average penalty for probabilities assigned by a second distribution. Compare two fits in the lab to see how the two directions of KL divergence put different weight on missed and extra regions of probability mass.',
    'Likelihood asks how plausible the observed data would be for a candidate model. Maximum likelihood chooses the candidate that makes the observed data most plausible under that model. A prior adds information about plausible parameter values and leads to a maximum a posteriori (MAP) estimate.',
  ],
};

export function designEntryLesson(lesson) {
  const summaries = foundationExplanations[lesson.id];
  if (!summaries) return lesson;
  if (lesson.id === 'foundations-sup-framing') return {
    ...lesson,
    summary: 'Choose a prediction target, define which measurements are available, and compare the proposed model with a simple baseline.',
    outcome: 'Specify the prediction time and outcome window, identify leakage, and compare a baseline with a candidate at the same inspection capacity.',
    minutes: 15,
    intuition: 'A technician can inspect ten machines before the end of a shift. Which machines should go on the list? Writing down the decision first tells you what to predict, when the prediction is useful, and how many alerts matter.',
    concepts: lesson.concepts.map((concept, index) => summaries[index]
      ? { ...concept, text: summaries[index], details: concept.text }
      : concept),
    examples: [{
      title: 'Compare two lists at the same capacity',
      text: 'On one synthetic evaluation shift, a vibration rule puts two machines that eventually fail in its ten inspection slots. The new model puts three in its ten slots. Precision among the ten flagged machines is 2/10 versus 3/10. Repeat across held-out shifts before deciding whether the difference is reliable.',
    }],
    knowledgeCheck: entryCheck,
  };
  return {
    ...lesson,
    minutes: 20,
    intuition: lesson.id === 'foundations-math-vectors'
      ? 'Imagine turning readings from many machines into a table. Each row is an observation, and each column measures a feature. The key questions are how the readings combine and which combinations carry distinct information.'
      : 'Two machine types fail at different rates. If you assign both the same failure probability, what penalty do you pay when the data consistently disagree?',
    concepts: lesson.concepts.map((concept, index) => summaries[index]
      ? { ...concept, text: summaries[index], derivation: concept.text }
      : concept),
  };
}
