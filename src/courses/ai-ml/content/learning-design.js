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

export const mathTransition = {
  id: 'math-framing-assessment',
  title: 'Check the mathematics before model fitting',
  questions: [
    {
      id: 'truncated-table', lessonId: 'foundations-math-vectors',
      prompt: 'A two-by-two feature table has rows (4, 0) and (0, 3). Keeping the first direction gives rows (4, 0) and (0, 0). What is the relative reconstruction error?',
      choices: ['3/4', '3/5', '0'],
      correct: 1, explanation: 'The residual length is 3. The full table length is the square root of 4² + 3², or 5.',
    },
    {
      id: 'loss-edge', lessonId: 'foundations-math-vectors',
      prompt: 'A prediction 2w gives 6 at w = 3. The target is 4 and loss is half the squared residual. What is the derivative of loss with respect to w?',
      choices: ['2', '4', '12'],
      correct: 1, explanation: 'The residual is 2 and the prediction changes at rate 2, so the chain gives 2 × 2 = 4.',
    },
    {
      id: 'likelihood', lessonId: 'foundations-math-prob',
      prompt: 'A candidate gives an observed state probability 0.2. How does its log loss compare with a model that assigns 0.4 to that same state?',
      choices: ['The 0.2 model incurs the larger loss', 'The 0.4 model incurs the larger loss', 'The losses match'],
      correct: 0, explanation: 'Negative log probability rises when the probability assigned to the observed outcome falls.',
    },
  ],
};

export const preferenceTransition = {
  id: 'adaptation-alignment-assessment',
  title: 'Check preference evidence before reinforcement learning',
  questions: [{
    id: 'new-preference', lessonId: 'genai-aa-rlhf',
    prompt: 'A reviewer prefers a museum answer with a cited closing time to an unsupported answer. The reward scores match. What preference probability does Bradley–Terry give to the cited answer?',
    choices: ['0', '0.5', '1'],
    correct: 1, explanation: 'Equal scores make the model indifferent. The reviewer’s preference is a training observation for adjusting that comparison.',
  }],
};

export const policyTransition = {
  id: 'reinforcement-learning-assessment',
  title: 'Read a rollout and its policy update',
  questions: [
    {
      id: 'reward-timing', lessonId: 'rlprod-rl-mdp',
      prompt: 'A rollout earns 1 now and 6 next step with discount factor 0.5. What is the return?',
      choices: ['3.5', '4', '7'],
      correct: 1, explanation: 'The first reward counts in full. The next contributes 0.5 × 6 = 3.',
    },
    {
      id: 'clipped-incentive', lessonId: 'rlprod-rl-pg',
      prompt: 'For a sampled action with positive advantage, probability rises from 0.4 to 0.6. With clip width 0.2, which multiplier is used by the clipped PPO objective?',
      choices: ['1.2', '1.5', '0.8'],
      correct: 0, explanation: 'The ratio is 1.5 and exceeds the upper limit 1.2. The smaller clipped product applies to the positive advantage.',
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
    'A **model** is a rule worked out from past examples. Each example has input readings, called **features**, and a known outcome, called the **label**. The trained model turns new readings into a score.\n\nChoose what will be scored and when. In the inspection example, each machine gets one score at the beginning of the shift, using readings available then. The label records whether that machine develops a fault during the next hour.\n\nTraining can accidentally use data that arrives after the prediction. This is called **post-outcome leakage**. The model then looks good on old records and fails in use, because the leaked information does not exist yet.',
    'Write down how readings become model inputs. A preprocessing pipeline applies the same rules to training, evaluation and live data.\n\nSuppose one machine has no temperature reading. You could fill the gap with the middle value, or median, of the training readings. Work out that median once from the training set, then reuse the same number on later data.\n\nA supplier name must also become a number. One choice is the supplier’s past defect rate. With only 2 parts, both defective, the raw rate is 1.00. Adding 20 imaginary parts at the overall rate of 0.05 gives (2 + 1) / (2 + 20) = 0.136, which is easier to believe.',
    'Begin with a baseline such as ranking machines by current vibration. Evaluate the baseline and the candidate model on the same held-out shifts, using the same inspection capacity.\n\nTwo counts help here. **Precision** is the share of inspected machines that really had a fault. **Recall** is the share of all faults that were found. Plain accuracy can mislead. If 50 of 1,000 parts are defective, calling every part good is 95% accurate and finds no defects at all.\n\nAnother common score, the **area under the receiver operating characteristic curve** (AUROC), looks only at the ranking. It is the chance that a random faulty machine is ranked above a random healthy one. Guessing gives 0.5 and a perfect ranking gives 1. A later lesson explains it in full.\n\nA useful model earns its complexity by improving the evidence relevant to the inspection decision.',
  ],
  'foundations-math-vectors': [
    String.raw`A feature table has one row per observation and one column per input. Start with two scaled sensor features measured in two trials. Both features are dimensionless after scaling.

| Trial | Vibration | Temperature |
| --- | --- | --- |
| 1 | 3 | 0 |
| 2 | 0 | 1 |

Say vibration matters twice as much as temperature, so the weights are 2 and 1. For each trial, multiply each reading by its weight and add. Trial 1 gives 3 × 2 + 0 × 1 = 6. Trial 2 gives 0 × 2 + 1 × 1 = 1.

A table of numbers like this is called a **matrix**. The matrix $M$ has shape $2\times2$ (trials by features). A new column of model weights with shape $2\times1$ gives $M w$ of shape $2\times1$, one weighted result per trial. The results here are 6 and 1. [Review small matrix products](#course/applied-engineering-mathematics/matrix-models).`,
    String.raw`**Rank** counts how many independent directions a table has. If one column were always twice another, it would add no new direction. The two columns above point in perpendicular directions, so the rank is 2.

The lengths of the columns, 3 and 1, measure how strong each direction is. Because these columns are perpendicular, their lengths are also the table’s **singular values**.

To store less, keep only the stronger direction. This is a rank-one approximation. It keeps vibration and rebuilds the rows as (3, 0) and (0, 0). One entry is wrong by 1, so the squared error added over all four entries is $1^2=1$.

Relative error is the residual length divided by the original table length, or $1/\sqrt{3^2+1^2}\approx31.6\%$. Keeping both directions restores the original exactly.`,
    String.raw`Training needs to know which way to nudge each weight. A slope answers that. It says how much the loss changes when a number changes a little.

Take a separate one-row prediction with input $x=3$, weight $w=2$, bias $b=1$, and target $y=5$. Follow every edge forward: $z=wx+b=7$, then residual $r=z-y=2$, then loss $L=r^2/2=2$.

Reverse-mode differentiation follows the same edges backward. At each edge, multiply by the local slope:

* The slope of loss with respect to the residual is $dL/dr=r=2$.
* The next local slope is $dr/dz=1$, so $dL/dz=2\times1=2$.
* The branch into the weight has $dz/dw=x=3$, giving $dL/dw=2\times3=6$.
* The bias branch has $dz/db=1$, giving $dL/db=2\times1=2$.

As a check, raise the weight from 2 to 2.01. The prediction becomes 7.03 and the loss about 2.06, a rise of 0.06 for a change of 0.01. That is a slope of 6.

The positive signs mean a small decrease in either parameter lowers the loss locally. [Review derivatives and local rates](#course/applied-engineering-mathematics/rates-and-derivatives).`,
  ],
  'foundations-math-prob': [
    String.raw`A sensor either trips or stays normal. In four trial runs it trips three times. Treat the trials as independent and compare candidate models that assign trip probability 0.75 and 0.50. Each candidate assigns the remaining probability to normal.

A **conditional probability** is a share counted inside one group. If type A sensors tripped in 3 of 6 runs, the chance of a trip given type A is 3/6. Conditional probabilities let you make the distribution depend on conditions, such as which sensor type is installed. [Review conditional probability](#course/probability-statistics-data-analysis/conditional-probability).`,
    String.raw`A good forecast gives a high probability to what really happens. **Log loss** is a penalty for surprise. It is the negative natural logarithm of the probability given to the actual outcome. An outcome that was certain costs 0, and an unlikely one costs a lot. The units are called **nats** when the logarithm is natural.

With probabilities 0.75 for trip and 0.25 for normal, a trip costs $-\ln(0.75)\approx0.288$ nats and a normal run costs $-\ln(0.25)\approx1.386$.

The average of three trips and one normal is $(3\times0.288+1.386)/4\approx0.562$ nats. This average is the **cross-entropy** of the observed proportions under the candidate probabilities. With a 0.50/0.50 model the average is $-\ln(0.5)\approx0.693$.

Some loss is unavoidable, because the runs themselves vary. If the forecast equals the observed proportions, the average loss is as low as it can be. That lowest value is the **entropy**, 0.562 here. The extra loss from using a different forecast is the **Kullback–Leibler (KL) divergence**. In the direction used here, called forward KL, it is about $0.693-0.562=0.131$ nats for the 0.50/0.50 model.`,
    String.raw`**Likelihood** asks how probable the record you saw would be under each candidate. Multiply the probabilities of the individual runs. Choosing the candidate with the highest likelihood is called **maximum likelihood estimation** (MLE).

With three trips and one normal, the 0.75 model gives $0.75^3(0.25)\approx0.1055$ and the 0.50 model gives $0.50^4=0.0625$. The larger likelihood belongs to the same candidate as the smaller average log loss, since taking negative logs turns the product into a sum.

Sometimes you already have a reason to trust one candidate more. A **prior** probability records that belief. To choose by **maximum a posteriori** (MAP), multiply by the candidate prior probabilities before comparing. If earlier tests give prior probabilities 0.25 and 0.75 respectively, the products are about 0.0264 and 0.0469. The 0.50 model now wins. The optional Gaussian derivation uses the same comparison of likelihood and prior with continuous parameters.`,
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
      title: 'Evaluate one complete inspection baseline',
      text: `At 08:00, use the latest vibration to choose two machines for inspection. The label is whether each machine fails by 09:00. Freeze the rule “inspect the two highest readings” before looking at this later shift.

| Machine | Vibration at 08:00 | Failed by 09:00 |
| --- | --- | --- |
| A | 8 mm/s | Yes |
| B | 6 mm/s | No |
| C | 4 mm/s | Yes |
| D | 3 mm/s | No |

The rule chooses A and B. One of two inspections finds a fault and one of the two faults is caught. Precision and recall are both 1/2. A candidate that chooses A and C catches 2/2 at the same capacity. Test more held-out shifts before making a release decision. A repair code logged at 09:15 would have been unavailable at 08:00.`,
    }, {
      title: 'Compare two lists at the same capacity',
      text: 'On one synthetic evaluation shift, a vibration rule puts two machines that eventually fail in its ten inspection slots. The new model puts three in its ten slots. Precision among the ten flagged machines is 2/10 versus 3/10. Repeat across held-out shifts before deciding whether the difference is reliable.',
    }],
    questions: [
      { prompt: 'The inspection baseline fills two slots using readings A = 7, B = 10, C = 5 and D = 2. Which machines does it select?', answer: 'It chooses B and A, the two highest readings. The eventual failure labels are used only to evaluate this decision.' },
      { prompt: 'The baseline selects machines B and A for inspection. Machines B and D later fail. What is the precision of the selected list?', answer: 'Only B is a fault among the two selections, so precision is 1/2.' },
      { prompt: 'The baseline selects machines B and A for inspection. Machines B and D later fail. What is the recall of the selected list?', answer: 'The list catches B, one of the two failures, so recall is 1/2.' },
      ...lesson.questions,
    ],
    knowledgeCheck: entryCheck,
  };
  return {
    ...lesson,
    minutes: 28,
    ...(lesson.id === 'foundations-math-vectors' ? {
      labPrompt: 'Set the noise to zero and keep one pattern. Predict the relative error first, using the strengths 10 and 3 and the same sum as in the small table above. Then keep both patterns. Finally, add noise and see how much of it each extra pattern brings back.',
    } : {
      questions: [
        { prompt: 'Two independent observations are one trip and one normal. Which candidate trip probability, 0.8 or 0.5, gives higher likelihood?', answer: 'The likelihoods are 0.8 × 0.2 = 0.16 and 0.5 × 0.5 = 0.25. The 0.5 candidate gives higher likelihood.' },
        { prompt: 'Two independent observations are one trip and one normal. How does average log loss compare for trip probabilities 0.8 and 0.5?', answer: 'Average log loss is −ln(0.16)/2 ≈ 0.916 for 0.8 and −ln(0.25)/2 ≈ 0.693 for 0.5. The 0.5 candidate gives lower loss.' },
        { prompt: 'Two independent observations are one trip and one normal. The candidate trip probabilities 0.8 and 0.5 have prior weights 0.7 and 0.3 respectively. Which candidate wins by MAP?', answer: 'The prior-weighted likelihoods are 0.7 × 0.16 = 0.112 and 0.3 × 0.25 = 0.075. The 0.8 candidate wins by MAP.' },
        ...lesson.questions,
      ],
    }),
    intuition: lesson.id === 'foundations-math-vectors'
      ? 'Imagine turning readings from many machines into a table. Each row is an observation, and each column measures a feature. The key questions are how the readings combine and which combinations carry distinct information.'
      : 'Two machine types fail at different rates. If you assign both the same failure probability, what penalty do you pay when the data consistently disagree?',
    concepts: [
      ...(lesson.id === 'foundations-math-vectors' ? [{
        title: 'Start with framing or check your maths',
        text: 'New to the course? [Start with Problem Framing, Data Pipelines, and Baselines](#course/ai-ml/foundations-sup-framing). Before continuing here, try multiplying the row (2, 3) by the column (4, 1), differentiating (2w + 1)² at w = 1, and explaining which cases belong in the denominator for P(fault given alert).\n\nThe product is 11. The chain rule gives 2(2w + 1) × 2 = 12 at w = 1. For the conditional probability, the denominator counts all the alerts and the numerator counts alerts with faults. Review [matrices](#course/applied-engineering-mathematics/matrix-models), [derivatives](#course/applied-engineering-mathematics/rates-and-derivatives) or [conditional probability](#course/probability-statistics-data-analysis/conditional-probability) for any step that felt unfamiliar.',
      }] : []),
      ...lesson.concepts.map((concept, index) => summaries[index]
        ? { ...concept, text: summaries[index], derivation: concept.text }
        : concept),
    ],
  };
}
