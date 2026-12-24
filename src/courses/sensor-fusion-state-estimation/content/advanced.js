import { check } from './assessments.js';
import { consistency, textbook } from './sources.js';

export const extendedKalmanFilter = {
  id: 'extended-kalman-filter',
  title: 'Linearise a nonlinear measurement',
  summary: 'Apply an extended Kalman update and diagnose when a local slope misses useful evidence.',
  outcome: 'Compute a measurement Jacobian, use it in a correction, and identify a geometry where the approximation fails.',
  minutes: 15,
  markdown: true,
  prerequisites: ['why-nonlinear-estimates-need-approximations', 'kalman-filter'],
  intuition: 'A laboratory instrument reports the square of a rail cart’s offset from a reference mark. The same reading fits equal distances on either side. A filter built from the slope near one predicted point will interpret that evidence locally.',
  lab: 'nonlinear-comparison',
  labOptions: { initialMean: 1, initialPriorSpread: 1, method: 'extended' },
  labPrompt: 'Check the estimate of 2.2 m from the worked example. Then set the prior mean to 0 m. The reading still says 4 m². Why does the filter not move? Compare its bell with the dotted curve.',
  labModelNote: 'This is one update with one squared-offset reading. The dotted curve is calculated point by point on a fine grid.',
  conceptFigures: {
    'Use the nonlinear function and its local slope for different jobs': 'function-and-slope',
    'Check the slope where the estimate lives': ['zero-slope', 'line-of-sight'],
    'Take the short way round for angles': 'angle-wrap',
    'Check what the Gaussian approximation hides': 'wrong-branch',
  },
  concepts: [
    {
      title: 'Use the nonlinear function and its local slope for different jobs',
      text: String.raw`An **extended Kalman filter** (EKF) follows the curve for the estimate and uses its slope for the uncertainty. A **Jacobian** is that slope for several quantities: a table of how much each output changes when each input changes a little.

For nonlinear motion $f$, predict the state with $f$ itself, and use its Jacobian $F$ at the previous estimate to predict the covariance.

For nonlinear observation $h$, predict the reading with $h(\hat x^-)$ and linearise at the predicted state.

$$
\nu=z-h(\hat x^-),\qquad H=\left.\frac{\partial h}{\partial x}\right|_{\hat x^-},\qquad S=HP^-H^{\mathsf T}+R.
$$

Here $z$, $h(\hat x^-)$ and $\nu$ have observation units. $H$ maps local state variations to observation variations, so each entry has output units per input units. $P^-$ uses paired state units, while $R$ and $S$ use paired observation units.

Use this $H$ in the gain and covariance formulas of the linear filter. The predicted reading must come from $h$ itself. The slope alone does not say how high the curve is.`,
    },
    {
      title: 'Check the slope where the estimate lives',
      text: String.raw`For $h(p)=p^2$, position $p$ is in metres, the reading in $\mathrm{m^2}$ and $H=2p$ in $\mathrm m$. Opposite signed offsets have the same predicted reading and opposite slopes.

When the predicted mean is zero, the slope and the gain vanish, even if a positive reading rules against zero. Away from zero, a wide prior can also make the straight line a poor stand-in, because the slope changes across that width.

For a civil ranging beacon at the origin of a local map, the range prediction is $h(p)=\sqrt{p_E^2+p_N^2}$ in metres, with map position components $p_E,p_N$ in metres. At nonzero range the Jacobian is $[p_E/h(p),\ p_N/h(p)]$, so only movement towards or away from the beacon changes the reading. At the beacon itself there is no single direction, and the derivative is undefined.

Check each derivative that you worked out by hand. Move the input a little both ways and compare the change in the output. Where a derivative does not exist, describe the measurement in another way or skip the update under a written rule.`,
    },
    {
      title: 'Take the short way round for angles',
      text: String.raw`Angles need care because they wrap round. A reading near $-\pi$ and a prediction near $+\pi$ can be close on the circle, although plain subtraction gives almost a whole turn.

Add or subtract $2\pi$ until the innovation lies between $-\pi$ and $\pi$. Do this before you multiply by the gain. Otherwise the filter turns the estimate the long way round.`,
    },
    {
      title: 'Check what the Gaussian approximation hides',
      text: 'One mean and one covariance work well when the plausible states form a single, roughly bell-shaped group.\n\nA poorly initialised estimate may linearise around the wrong branch. Use an informative initial observation or keep multiple hypotheses when the observation geometry remains ambiguous.\n\nA stable numerical covariance update cannot repair a wrong observation model.',
    },
  ],
  examples: [{
    title: 'Take one extended update on the rail',
    text: String.raw`At a fixed epoch, start at $\hat p^-=1\,\mathrm m$, $P^-=1\,\mathrm{m^2}$. Observe $z=4\,\mathrm{m^2}$ with additive Gaussian noise variance $R=1\,\mathrm{m^4}$. The predicted reading is $1\,\mathrm{m^2}$ and $H=2\,\mathrm m$. Then $S=5\,\mathrm{m^4}$ and $K=0.4\,\mathrm{m^{-1}}$. The correction is $(0.4\,\mathrm{m^{-1}})(3\,\mathrm{m^2})=1.2\,\mathrm m$. The approximate posterior is centred at $2.2\,\mathrm m$ with variance $(1-KH)P^-=0.2\,\mathrm{m^2}$. This result depends on the chosen linearisation around the positive branch.`,
  }],
  questions: [
    { prompt: 'A beacon at the map origin measures range. The predicted cart position is (3, 4) m. What range and measurement Jacobian should the extended update use?', answer: 'The range is √(3² + 4²) = 5 m. Divide each position component by that range to get the dimensionless Jacobian [0.60, 0.80].' },
    { prompt: 'At a prior mean of 0 m, a reading of 4 m² arrives. What update does the same filter make?', answer: 'The local derivative is 0 m, so the gain is zero. The position estimate and variance remain unchanged even though the likelihood favours positions near −2 m and +2 m when the noise is small.' },
    { prompt: 'For an angle measurement, the prediction is π − 0.01 rad and the reading is −π + 0.01 rad. What innovation belongs in the update?', answer: 'Wrapping their raw difference of −2π + 0.02 rad into the principal interval gives +0.02 rad. The positions on the circle are close.' },
  ],
  knowledgeCheck: check('linearisation-check', 'Use a measurement Jacobian', 'Which value is the predicted observation in an extended Kalman update?', ['The nonlinear measurement function evaluated at the predicted state.', 'The measurement Jacobian multiplied by the predicted state.', 'The previous reading propagated with the process covariance.'], 0, 'The function predicts the reading. Its Jacobian describes local changes used for covariance and gain.'),
  takeaways: 'Check derivatives, local curvature, initialisation and geometry. Treat the extended update as a local Gaussian approximation.',
  sources: [textbook('§§5.1, 7.1–7.2, 7.6, pp. 73–78, 108–119, 127–128')],
};

export const unscentedKalmanFilter = {
  id: 'unscented-kalman-filter',
  title: 'Pass sigma points through the sensor model',
  summary: 'Send a few carefully chosen positions through a curved sensor model to predict the average reading and how much it can vary.',
  outcome: 'Calculate scalar sigma-point measurement moments and explain what an unscented Kalman update can still miss.',
  minutes: 15,
  markdown: true,
  prerequisites: ['extended-kalman-filter'],
  intuition: 'A position distribution centred at 1 m extends on both sides of 1 m. Squaring the distributed inputs can give a different average reading from squaring 1 m. A few well-chosen samples can preserve that effect.',
  lab: 'nonlinear-comparison',
  labOptions: { initialMean: 1, initialPriorSpread: 1, method: 'unscented' },
  labPrompt: 'Raise the prior spread from 1 m to 2 m and compare the two predicted readings. Then set the prior mean to 0 m. Three points now see the bend. Does that help the estimate?',
  labModelNote: 'The three points have weights 2/3, 1/6 and 1/6, as in the text.',
  conceptFigures: {
    'Represent a Gaussian with deterministic points': 'sigma-points',
    'Fill in the three readings before looking for ambiguity': 'sigma-through-curve',
    'Inspect the joint approximation': 'mirror-cancels',
  },
  concepts: [
    {
      title: 'Represent a Gaussian with deterministic points',
      text: String.raw`**Sigma points** are selected positions with weights that reproduce important properties of the input distribution, such as its mean and variance. They are chosen by a rule, so they do not change from one run to the next.

In one dimension with predicted mean $\hat x^-$ and variance $P^-$, the lab uses $\chi_0=\hat x^-$ and $\chi_{\pm}=\hat x^-\pm\sqrt{3P^-}$, with weights $\omega_0=2/3$ and $\omega_{\pm}=1/6$ each. The $\chi$ values have state units and the weights are dimensionless. Their weighted mean and variance match the input.

In multiple dimensions common unscented rules use columns of a covariance square root to spread paired points along correlated directions. Other rules use other spreads and weights.`,
    },
    {
      title: 'Recombine transformed points',
      text: String.raw`Send each point through the sensor function, then take the weighted average and spread of the results. The **cross-covariance** $C_{xz}$ says whether a larger position goes with a larger predicted reading.

$$
\bar z=\sum_i\omega_i h(\chi_i),\qquad
S=\sum_i\omega_i(h(\chi_i)-\bar z)^2+R,\qquad
C_{xz}=\sum_i\omega_i(\chi_i-\hat x^-)(h(\chi_i)-\bar z).
$$

Index $i$ runs over the three points. In the squared-offset case $\bar z$ is in $\mathrm{m^2}$, $S$ and $R$ in $\mathrm{m^4}$, and $C_{xz}$ in $\mathrm{m^3}$.

The unscented Kalman filter (UKF) uses gain $K=C_{xz}S^{-1}$ and innovation $z-\bar z$. Its Gaussian update reduces covariance by $KSK^{\mathsf T}$, in state covariance units.

If the motion is nonlinear too, send sigma points through the motion model first and add the process covariance. Then do the measurement update.`,
    },
    {
      title: 'Fill in the three readings before looking for ambiguity',
      text: String.raw`For mean 1 m and variance 1 m², apply $h(p)=p^2$ to the three positions.

| Position (m) | Weight | Predicted reading (m²) |
| --- | ---: | --- |
| $1$ | $2/3$ | $1$ |
| $1+\sqrt3$ | $1/6$ | $4+2\sqrt3$ |
| $1-\sqrt3$ | $1/6$ | $4-2\sqrt3$ |

The predicted mean is $2/3+(4+2\sqrt3)/6+(4-2\sqrt3)/6=2$ m². For the position–reading cross-covariance, the centre contributes zero because its position deviation is zero. The other products sum to $[\sqrt3(2+2\sqrt3)-\sqrt3(2-2\sqrt3)]/6=2$ m³. This positive value gives the gain a positive sign for this example.`,
    },
    {
      title: 'Inspect the joint approximation',
      text: 'At a symmetric prior centred at zero, positive and negative rail offsets give identical squared readings. The signed position and squared observation then have zero cross-covariance.\n\nThe Gaussian update makes no correction even if the observation reveals the offset magnitude.\n\nThe unscented transform can improve predicted moments compared with a local derivative. The result is still one Gaussian, so it cannot show two separate places.',
    },
  ],
  examples: [{
    title: 'Compare predicted observations at the same epoch',
    text: String.raw`Use $\hat p^-=1\,\mathrm m$, $P^-=1\,\mathrm{m^2}$, $R=1\,\mathrm{m^4}$, and a reading of $4\,\mathrm{m^2}$. The three points are $(1,1+\sqrt3,1-\sqrt3)\,\mathrm m$. Weighting the squared points gives $\bar z=2\,\mathrm{m^2}$, while evaluating at the mean gives $1\,\mathrm{m^2}$. The weighted reading variance before sensor noise is $6\,\mathrm{m^4}$, so $S=7\,\mathrm{m^4}$. With $C_{xz}=2\,\mathrm{m^3}$, the mean becomes $1\,\mathrm m+(2/7\,\mathrm{m^{-1}})(2\,\mathrm{m^2})\approx1.57\,\mathrm m$ and the variance becomes $(3/7)\,\mathrm{m^2}$.`,
  }],
  questions: [
    { prompt: 'For a zero-mean prior with variance 4 m², what is the sigma-point predicted squared reading before sensor noise?', answer: 'The points are 0 and ±√12 m. The weights on the two nonzero values are 1/6 each, so the mean squared reading is 2 × (1/6) × 12 m² = 4 m².' },
    { prompt: 'What does the same sigma rule predict under a straight-line sensor model, with or without a fixed offset?', answer: 'A straight-line function preserves the exact transformed mean and covariance for this rule. Adding the independent observation covariance yields the ordinary linear Kalman update.' },
  ],
  knowledgeCheck: check('unscented-moments-check', 'Interpret sigma points', 'Why can an unscented predicted reading differ from the reading at the mean?', ['Sigma points use readings from later epochs.', 'Curvature gives the weighted transformed points a different mean.', 'The point construction forces the sensor to have a nonzero bias.'], 1, 'The transform averages h evaluated at several state points. Curvature can change that average even with zero-mean sensor noise.'),
  takeaways: 'Use sigma points to approximate transformed moments. Check whether a Gaussian state and a covariance-based correction represent the ambiguity you care about.',
  sources: [textbook('§§8.1–8.2, 8.7–8.8, pp. 131–136, 149–162')],
};

export const particleFilter = {
  id: 'particle-filter',
  title: 'Follow multiple plausible states with particles',
  summary: 'Use weighted state samples to update a distribution whose shape can include several separated modes.',
  outcome: 'Compute a particle weight update, interpret effective sample size and describe the purpose of resampling.',
  minutes: 15,
  markdown: true,
  prerequisites: ['unscented-kalman-filter'],
  intuition: 'The rail reading supports a cart near −2 m or +2 m. A set of possible positions can keep both alternatives visible while additional evidence arrives.',
  lab: 'nonlinear-comparison',
  labOptions: { initialMean: 0, method: 'particle' },
  labPrompt: 'Lower the reading spread to 0.25 m². What happens to the two groups and to the effective count? Then change the seed a few times with 100 particles, and again with 1,200.',
  labModelNote: 'This shows the weights after one reading, before any resampling.',
  conceptFigures: {
    'Represent probability with weighted samples': 'particles-weighted',
    'Monitor concentration and resample when needed': ['effective-count', 'resampling'],
    'Report the shape when it matters': 'between-peaks',
  },
  concepts: [
    {
      title: 'Represent probability with weighted samples',
      text: String.raw`A **particle filter** (PF) keeps many guesses of the state, called **particles**. Each has a weight, and the weights add up to one.

The simplest version is the **bootstrap particle filter**. Move every particle with the motion model, giving each its own random disturbance. When a reading arrives, multiply each weight by how well that particle explains the reading. Then divide by the total.

$$
\tilde w_k^{(i)}=w_{k-1}^{(i)}p(z_k\mid x_k^{(i)}),\qquad
w_k^{(i)}=\frac{\tilde w_k^{(i)}}{\sum_j\tilde w_k^{(j)}}.
$$

Here $i$ and $j$ index particles, $k$ indexes epochs, normalised weights $w$ are dimensionless and each $\tilde w$ has the units of the likelihood density (inverse observation units). Each $x_k^{(i)}$ has state units.

This simple rule is right because the particles were moved with the motion model itself. If you place them in another way, **importance sampling** corrects the weights for that choice.

The products can become too small for a computer to store. Work with logarithms of the weights and rescale them first.`,
    },
    {
      title: 'Monitor concentration and resample when needed',
      text: String.raw`**Weight degeneracy** means that only a few particles carry most of the probability. Hundreds of samples may be present, but the estimate is based mostly on the few with appreciable weight.

A common diagnostic is

$$
N_{\mathrm{eff}}=\frac{1}{\sum_i(w_k^{(i)})^2}.
$$

This dimensionless effective count lies between 1 and the sample count.

Resampling draws a new equally weighted collection from the current weighted set, copying the heavy particles more often and dropping most of the light ones.

If you resample too often, many particles become copies of each other, especially when the random disturbance is small. Resampling also cannot bring back a possibility that no particle represents. Choose the number of particles by checking how much the answer changes between runs and how much computing time you have.`,
    },
    {
      title: 'Report the shape when it matters',
      text: 'A mean is easy to report, but it can fall in the empty space between two peaks.\n\nFor the signed-offset problem, report the total weight on either side of zero and inspect the weighted distribution. Narrowing measurement noise concentrates the weights near states that explain the reading. If few particles land there, the effective count is small and the answer changes from one random seed to the next. Both are warnings.',
    },
  ],
  examples: [{
    title: 'Update a small predicted sample',
    text: 'At one epoch with rail coordinates in metres, take particles at −2, 0 and +2 m with equal prior weight. Let relative likelihoods for a positive squared reading be 1, 0.1 and 1. The common density factor cancels during normalisation. Weights become 10/21, 1/21 and 10/21. Their mean is 0 m, while 20/21 of the mass belongs at the two offsets. The effective count is 441/201 ≈ 2.19.',
  }],
  questions: [
    { prompt: 'Four particles have normalised weights 0.7, 0.1, 0.1 and 0.1. What effective count do you get?', answer: 'The sum of squared weights is 0.49 + 3 × 0.01 = 0.52. The effective count is 1/0.52 ≈ 1.92, below the actual count of four.' },
    { prompt: 'All particles lie east of the reference and the only new reading is squared offset. Can resampling alone recover a west hypothesis?', answer: 'Resampling selects existing positions and therefore cannot place any west of the reference. The way particles are placed at the start, or the motion that follows, must put some there.' },
  ],
  knowledgeCheck: check('particle-weights-check', 'Interpret weighted samples', 'What does a lower effective particle count indicate for a fixed actual count?', ['More equally weighted particles.', 'A wider spread of particle positions.', 'More concentrated probability weights.'], 2, 'The squared-weight sum grows as fewer particles carry most of the weight.'),
  takeaways: 'Use particles to represent distribution shape. Check whether particles cover every likely place, the effective count, sample diversity and run-to-run sensitivity.',
  sources: [textbook('§§11.1–11.5, pp. 229–244')],
};

export const estimatorConsistency = {
  id: 'estimator-consistency',
  title: 'Check whether reported uncertainty describes error',
  summary: 'Use new readings and separate reference measurements to check whether the errors match the uncertainty the estimator reports.',
  outcome: 'Compute normalised squared diagnostics and assemble a reproducible, scoped evidence record.',
  minutes: 15,
  markdown: true,
  prerequisites: ['what-makes-an-estimate-believable', 'measurement-association', 'particle-filter'],
  intuition: 'Two cart estimators show similar position error on a typical run. One reports ellipses so small that most truth points fall outside; the other expands during gaps. Compare errors to their predicted uncertainty as well as to the application tolerance.',
  lab: 'cart-trajectory',
  labOptions: { initialEpoch: 24, initialOutage: true, diagnostics: true },
  labPrompt: 'Look at 10 s to 15 s, where the cart turns without position fixes. Which filter leaves its ellipse more often? Then change the noise seed a few times. How much does the count change from run to run?',
  labModelNote: 'The simulator knows the exact position, so NEES can be calculated. The cart starts in the same place in every run, and its turn is fixed. The filters assume random pushes instead.',
  conceptFigures: {
    'Start with same-frame, same-epoch errors': 'same-size-errors',
    'Use an observation check and a state check': 'two-questions',
    'Design evidence across scenarios': ['three-signs', 'runs-not-steps'],
  },
  concepts: [
    {
      title: 'Start with same-frame, same-epoch errors',
      text: 'An estimator is **consistent** when its errors are about as large as it says they are. To check, compare the estimate with a reference in the same frame, at the same instant and for the same quantities.\n\n**Root mean squared error** (RMSE) says how large the errors are, in metres for position. It does not say whether the filter knew that they were so large.\n\nWhen a reference has significant uncertainty, the difference contains errors from both. A simulator knows the exact truth. A physical reference has an uncertainty of its own that you must account for.',
    },
    {
      title: 'Use an observation check and a state check',
      text: String.raw`The normalised innovation squared (NIS) uses the pre-update innovation $\nu$ and its covariance $S$. The normalised estimation error squared (NEES) uses the aligned reference error $e=x-\hat x^+$ and the reported posterior covariance $P^+$.

$$
\epsilon_z=\nu^{\mathsf T}S^{-1}\nu,\qquad
\epsilon_x=e^{\mathsf T}(P^+)^{-1}e.
$$

The two results are dimensionless. Both ask the same thing: how large is the squared error, counted in units of the variance that the filter expected? Under correct zero-mean Gaussian models with positive definite covariance and exact truth for NEES, each statistic is chi-square with degrees of freedom equal to the vector's dimension.

A NEES computed for a position subvector uses the matching position covariance block and position dimension. For two position dimensions, the 95% Gaussian ellipse corresponds to a position NEES of at most 5.991.

If the claims are honest, the average over many runs is close to the number of quantities checked: 1 on a rail, 2 on a map. For one quantity, a value above 3.84 should happen only about 5% of the time. A much larger average means that the filter claims too little uncertainty, and a much smaller one that it claims too much.

One result only tells you about that instant. To check the whole distribution, use many independent runs at the same instant. Errors along one trajectory are linked to each other and do not count as separate tests. A gate that throws away large innovations also changes the distribution you should expect.`,
    },
    {
      title: 'Design evidence across scenarios',
      text: 'Look for three signs of trouble: errors that do not average to zero, normalised errors that are too large or too small, and errors that depend on earlier ones. For the last sign, compare each innovation with those one, two or more steps before. In a correct linear Gaussian model they are unrelated.\n\nKeep tuning runs separate from evaluation. Log event schedules, seeds, frame conventions, missingness, association decisions and covariance settings.\n\nReport turns, dropouts and normal motion separately. The record supports a claim about the conditions that you tested. Other conditions need more evidence.',
    },
  ],
  examples: [{
    title: 'Compare two dimensionless diagnostics',
    text: String.raw`At one rail epoch the pre-update innovation is $2\,\mathrm m$ and $S=4\,\mathrm{m^2}$, so NIS is $4\,\mathrm{m^2}/4\,\mathrm{m^2}=1$. The filtered position is 8 m with variance $0.25\,\mathrm{m^2}$ and exact simulated truth is 9 m. Position NEES is $1\,\mathrm{m^2}/0.25\,\mathrm{m^2}=4$. These values describe different questions. Repeat with independent runs and check the reference and model before changing a filter setting.`,
  }],
  questions: [
    { prompt: 'An estimator has no independent state reference, but logs raw observations, predictions and innovation covariance. Which diagnostic can you compute directly?', answer: 'Compute NIS for the pre-update observations and use the corresponding covariance and dimension. NEES requires state truth or a compatible independent reference with uncertainty handled explicitly.' },
    { prompt: 'A simulation shows 20 of 24 epochs inside reported 95% position ellipses. Can these epochs be treated as 24 independent coverage trials?', answer: 'Use 20/24 as a descriptive fraction for the trajectory. The persistent state and covariance couple the epochs. Use independent runs at a specified epoch or a method that represents temporal dependence for a statistical coverage claim.' },
  ],
  knowledgeCheck: check('consistency-check', 'Choose an estimator diagnostic', 'Which check needs an exact aligned state reference for its nominal chi-square interpretation?', ['Comparing each innovation with earlier ones', 'Normalised estimation error squared', 'Normalised innovation squared'], 1, 'NEES divides state error by modelled state covariance and requires the true state for that reference distribution.'),
  takeaways: 'Reported covariance describes error under the estimator model. Use independent reference comparisons to support an operational claim. Verification, Validation & Accreditation covers holdout data and evidence for specific uses.',
  sources: [consistency, textbook('§§6.3, 17.1, pp. 96–102, 349–351')],
};
