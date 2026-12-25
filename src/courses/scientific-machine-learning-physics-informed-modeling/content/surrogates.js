import { concept, knowledge, lesson, math, practice, reading } from './lesson.js';
import { sources } from './sources.js';

export const surrogates = [
  reading({
    id: 'surrogate-brief',
    title: 'Predict many cooling runs',
    summary: 'A design sweep repeatedly asks how the strip cools under different conditions.',
    outcome: 'Explain when an approximation trained on earlier runs might save repeated work.',
    prerequisites: ['heat-baselines'],
    intuition: 'A shop that sells carpet by the metre could work out every price with a calculator. Instead it prints a price table once and then simply looks prices up. The table takes effort to make, and it only covers the sizes on it. A fitted model of a cooling strip offers the same exchange.',
    concepts: [
      concept('Trade repeated calculation for an approximation', 'The team wants to try hundreds of mount designs. The solver must start from the beginning for each one, even when only one number is needed.\n\nA surrogate is a cheaper stand-in for a calculation or measurement that costs more. You first pay for some solver runs and then fit the surrogate to them. This stage is called training. Using the fitted model to answer a new question is called inference.\n\nEach answer may be quick, but it can take many answers to win back the cost of training. In our strip the exact formula is cheap as well, so it remains a strong competitor.'),
      concept('Decide what goes in and what comes out', 'You could ask only for the middle temperature at one time. A model for one number like this is called a scalar regression.\n\nYou could also ask for the whole profile. A reduced-order model describes the profile with a few numbers, much as a sound mixer controls a whole song with a few sliders.\n\nChoose the smallest output that still lets the team make its decision.'),
    ],
    figureAfter: 'Trade repeated calculation for an approximation',
    conceptFigures: { 'Decide what goes in and what comes out': 'field-or-number' },
    sources: [sources.mit, sources.eth],
  }),
  lesson({
    id: 'compare-surrogates',
    title: 'Choose training and test cases',
    summary: 'Every position and time sampled from a cooling run shares the same physical setup.',
    outcome: 'Set up a fair error comparison for whole profiles and a new physical regime.',
    minutes: 14,
    prerequisites: ['surrogate-brief'],
    intuition: 'A pupil who practises on last year’s exam and is then given the same exam will get a high mark. The mark says little about what they understand. A fitted model can be flattered in the same way, if its test comes from runs that it has already seen.',
    concepts: [
      concept('Keep whole runs together', 'A training set holds the examples used for fitting. A validation set helps you choose settings, such as the size of the model. A test set is kept back for one final check.\n\nA run is the whole cooling of one strip from one start. Values close together in one run are nearly equal. If you hold back single points, each test point has training neighbours from the same run, and the test is easy.\n\nTo find out how the model copes with a new start, hold back the whole run, with all its places and times. The [heat operator example](#course/scientific-machine-learning-physics-informed-modeling/heat-operator) does this. It learns from eight starts and is tested on two others. [Refresh supervised model evaluation](#course/ai-ml/foundations-sup-eval).'),
      concept('Measure the error the decision uses', math`Subtract each reference value from its prediction. Some differences are positive and some are negative, so a plain average could hide them. Square them first, take the average, and then take the square root. The result is the root mean square error (RMSE).

$$
\mathrm{RMSE}=\sqrt{\frac{1}{m}\sum_{i=1}^{m}(\hat y_i-y_i)^2}.
$$

Here $m$ is the number of samples and $i$ counts them. The prediction is $\hat y_i$ and the reference is $y_i$, both in K. The result is in K as well.

Squaring gives large differences more weight. Even so, an average can hide one bad place. If the largest error or the error at the probe matters, report it separately.`),
      concept('Name what changed in the test', 'A question between the training inputs is called interpolation. A question beyond them is called extrapolation, and it is riskier.\n\nThere is a third case that is easy to miss. The recorded inputs may look familiar while something else has changed. This is a distribution shift. For example, a new start can contain an extra ripple, although the diffusivity and the time stay in their old ranges.\n\nTest such a case separately, and report its error separately. Also state when the model should hand over to the ordinary solver.'),
      concept('Compare on the same three points', 'The exact values at three places are 0.40, 0.60 and 0.20 K. A model gives 0.50, 0.55 and 0.20 K. The differences are +0.10, −0.05 and 0 K.\n\nThe squares are 0.0100, 0.0025 and 0 K². Their average is about 0.00417 K², and its square root is 0.0645 K. The largest single error is 0.10 K.'),
    ],
    examples: [{ title: 'Many samples, few runs', text: 'A team has ten runs. Each has 19 places and 8 times, which gives 152 samples. They use eight runs for training, one for validation and one for the test.\n\nThe test set has 152 samples, but they all come from one run. That is one test of a new start, and not 152. To learn how much the error varies from start to start, repeat the test with another run held back.' }],
    questions: [practice('A team mixes all the samples of five runs and holds back 50 of them at random. The test error is small. What does this test not show?', 'It does not show how the model does on a new run. Every run also has samples in the training set, so each test sample has close neighbours there. Hold back whole runs to test a new start.')],
    knowledgeCheck: knowledge('compare-surrogates', 'Which split tests how a model handles a new starting shape?', ['Hold back every tenth position in each run', 'Hold back the last time of each run', 'Hold back all the samples of some runs'], 2, 'Only the last choice keeps the starting shape itself out of the training set. The other two leave samples from every start in it.'),
    figureAfter: 'Keep whole runs together',
    conceptFigures: { 'Name what changed in the test': 'three-queries', 'Compare on the same three points': 'three-misses' },
    lab: 'split-runs',
    labPrompt: 'The lab opens with single points held back. The test error is 0.051 K, and every test point has its nearest training sample in its own run. Switch to One whole run. For run 9 the error doubles to 0.102 K. Then try run 4. Its error is small, because other runs look much like it. One held-out run is not enough evidence.',
    labModelNote: 'The predictor takes a weighted average of the four most similar training samples. The ten starts are synthetic and differ in how lopsided they are.',
    sources: [sources.mit, sources.eth],
  }),
  lesson({
    id: 'pod-surrogates',
    title: 'Compress a field into a few shapes',
    summary: 'A temperature profile can often be stored as a few shapes and their weights.',
    outcome: 'Explain how a fitted low-rank model reconstructs a new temperature profile.',
    minutes: 22,
    prerequisites: ['surrogate-brief', 'compare-surrogates', 'heat-baselines'],
    intuition: 'A paint shop does not store thousands of tins. It stores a few base colours and a recipe for each shade. Temperature profiles can often be stored in the same way, as a few basic shapes and the amount of each.',
    concepts: [
      concept('Compare saved fields with a shape', 'A snapshot is one profile at one moment. Our logger stores 21 temperatures for each one. We keep the snapshots side by side as the columns of a table, called a matrix.\n\nTo find how much of a shape is in a snapshot, use the dot product. Multiply the numbers at matching places and add the results. Take a small case with two places. The snapshot is (3, 1) K and the shape is (0.6, 0.8). The dot product is 3 × 0.6 + 1 × 0.8 = 2.6 K.\n\nThis works directly because the shape has length 1. The places must also be evenly spaced. Otherwise some places need more weight than others.'),
      concept('Separate projection from prediction', math`Proper orthogonal decomposition (POD) finds the best basic shapes for a set of snapshots. The shapes are called modes. The first mode captures as much of the snapshots as one shape can, and the second captures the most of what is left. The modes are perpendicular, which means that the dot product of any two is zero.

The amount of a mode in a profile is its coefficient. Multiply each mode by its coefficient and add the results to rebuild the profile.

$$
\hat{\mathbf u}=\sum_{k=1}^{q}c_k\boldsymbol\phi_k.
$$

Here $\hat{\mathbf u}$ is the list of rebuilt temperatures in K and $k$ counts the modes. The number of modes that you keep is $q$, called the rank. Each $c_k$ is a coefficient in K and each $\boldsymbol\phi_k$ is a mode, which has no unit.

Finding coefficients with dot products is called projection. Projection needs the profile that you want to describe. A prediction must work before you have that profile. For that, you need a second rule that goes from the inputs to the coefficients.`),
      concept('Fit the rule and test what the span misses', 'The lab starts from seven exact profiles, all at 0.50 s, for diffusivities from 0.04 to 0.16 m²/s. Each contains only two sine shapes.\n\nThe program finds the modes from sums of products between the snapshots, called a covariance calculation. It does not subtract the average first. A singular value decomposition (SVD) is another standard way to find the same modes and the size of each.\n\nNext, it projects every snapshot to get its coefficients. It joins them with straight lines, plotted against diffusivity times time. For a new case, it reads the coefficients from these lines and mixes the modes.\n\nThe fitted model can only make mixtures of the modes it has. The span is the set of all such mixtures. A third shape that was never in the snapshots lies outside the span, so the model cannot show it.'),
    ],
    examples: [{ title: 'One more mode changes the approximation', text: 'Suppose unit modes point along two perpendicular axes and a snapshot has coefficients 3 K and 1 K. Rank one retains 3 K along the first axis and loses 1 K along the second. It keeps 9 of 10 K² of squared magnitude. A perfect two-mode projection can recover the snapshot. Prediction also needs correct coefficients, so increasing rank alone cannot fix a bad coefficient fit.' }],
    questions: [practice('The first mode accounts for 99% of squared magnitude in the fit. Could a rare narrow hot patch still be missed?', 'Yes. The rank criterion averages squared magnitude over snapshots. A narrow patch may be important at one point while contributing little to that aggregate. Test a held-out patch and compare a local temperature as well as the full profile.')],
    knowledgeCheck: knowledge('pod-surrogates', 'Which prediction step uses no access to the field being predicted?', ['Project the answer field onto known modes', 'Recompute the modes using that field', 'Evaluate a fitted coefficient rule from the inputs'], 2, 'The coefficient rule converts the inputs to weights so reconstruction only needs the saved modes.'),
    figureAfter: 'Separate projection from prediction',
    conceptFigures: { 'Compare saved fields with a shape': 'dot-product', 'Fit the rule and test what the span misses': 'coefficient-rule' },
    lab: 'surrogate-comparison',
    labPrompt: 'At 0.11 m²/s and 0.5 s, one stored shape gives an error of 0.0347 K. Store two shapes and the error falls to 0.0011 K. Then add the third shape to the start. The fitted curve does not move at all, and the error rises to 0.0043 K. Shorten the time to 0.2 s and the missing shape is easy to see.',
    labModelNote: 'The seven training profiles are exact and synthetic. The rule uses only diffusivity times time. Outside the training range it continues the last straight line.',
    sources: [sources.pod, sources.numpy],
  }),
  lesson({
    id: 'gp-surrogates',
    title: 'Predict a probe reading with uncertainty',
    summary: 'The same probe prediction can come with different spreads for the underlying temperature and a new reading.',
    outcome: 'Interpret the mean and both kinds of spread from a Gaussian process surrogate.',
    minutes: 20,
    prerequisites: ['compare-surrogates', 'pod-surrogates'],
    intuition: 'A forecast of “18 degrees, give or take 1” is more useful than “18 degrees”. It tells you how far to trust the number. A fitted model can also give a range with its prediction. The range is honest only as long as the assumptions behind it are true.',
    concepts: [
      concept('Let nearby inputs share information', 'We want the middle temperature for a new diffusivity that lies between earlier runs. Runs with nearly the same input should have nearly the same temperature.\n\nA Gaussian process (GP) turns this idea into a calculation. It treats the unknown temperatures at different inputs as uncertain values that vary together. How strongly two of them vary together is called their covariance.\n\nWe choose a rule for this, called a kernel. Its length scale says how far the influence of a reading reaches. Our input is diffusivity times time, so the length scale is in m².'),
      concept('Distinguish the unknown mean field from a new reading', 'The model learns from seven noisy readings in the middle of the strip. After that it gives a prediction, called the mean, and a spread, called the standard deviation. This result is known as the posterior.\n\nThere are two different spreads. The latent standard deviation is the uncertainty about the temperature itself. The observation standard deviation is for the next reading of the probe, so it also contains the error of the probe.\n\nTo combine them, add the squares and take the square root. The square of a standard deviation is called the variance.\n\nThe lab assumes that the errors follow a bell curve, the normal distribution. Its made-up readings have errors spread evenly between two limits instead. So even this assumption is a simplification.'),
      concept('Check uncertainty against independent samples', 'A 95% band should contain the true value in about 95 of 100 new cases. The share that it really contains is called the coverage. You can only find it with independent tests.\n\nReport the coverage for familiar cases and for new kinds of start separately. [Refresh variation and uncertainty](#course/probability-statistics-data-analysis/variation-and-uncertainty).\n\nOur model sees just one number, diffusivity times time. If the shape of the start changes, that number stays the same. The model then returns the same narrow band, although the answer has moved.\n\nFar from all the readings, the prediction returns to a value chosen in advance, which is 0.6 K here. The middle of the band means little there. Only its great width is a warning.'),
    ],
    examples: [
      { title: 'Condition on one temperature', text: 'Before observing one probe site, suppose its temperature has mean 0 K and variance 1 K². The independent reading noise has variance 0.25 K². A 2 K reading moves the conditional mean toward itself by the weight 1/(1 + 0.25) = 0.8, giving 1.6 K. The conditional variance is 1 − 1 × 0.8 = 0.20 K². The variance for a new noisy reading adds 0.25 K², giving 0.45 K².' },
      { title: 'Add variance for a new reading', text: 'At 0.11 m²/s and 0.50 s, the fitted mean is about 0.57493 K and latent standard deviation about 0.00868 K. The assumed independent observation noise has standard deviation 0.010 K. The square root of 0.00868² + 0.010² is 0.01324 K. Under the normal model, a nominal 95% interval for a noisy reading is approximately 0.57493 ± 1.96 × 0.01324 K. This is a modeled interval. It has no demonstrated 95% coverage on a shifted instrument.' },
      { title: 'An in-range input can hide a change in shape', text: 'At 0.05 m²/s and 0.50 s, the two-mode reference midpoint is 0.781344 K. Adding the third mode moves it to 0.694514 K, while the fitted mean stays at 0.769716 K and latent standard deviation stays at 0.010415 K. The nominal 95% latent interval is about 0.7493 to 0.7901 K (mean ± 1.96 standard deviations), so the shifted reference falls outside it. This one synthetic miss illustrates a limit of the input. Estimating coverage requires independent runs.' }],
    questions: [practice('The latent standard deviation at a sample is 0.02 K and a new probe has independent noise standard deviation 0.03 K. What spread do you report for its reading?', 'Use the square root of (0.02² + 0.03²), about 0.036 K. Adding the standard deviations directly would ignore the independent-variance model.')],
    knowledgeCheck: knowledge('gp-surrogates', 'Adding an unseen third sine mode changes the reference probe value at the same diffusivity and time. What does this GP do?', ['It infers a new noise scale for the changed shape', 'It returns the same prediction and uncertainty', 'It shrinks its interval because the field is more complex'], 1, 'The model receives the same scalar input, so neither its mean nor variance changes. Check the error on the shifted case.'),
    figureAfter: 'Let nearby inputs share information',
    conceptFigures: { 'Distinguish the unknown mean field from a new reading': 'two-spreads', 'Check uncertainty against independent samples': 'hidden-shape' },
    lab: 'probe-uncertainty',
    labPrompt: 'Keep 0.05 m²/s and 0.5 s. The true value, 0.781 K, lies inside the band from 0.749 to 0.790 K. Add the third shape. The truth drops to 0.695 K, outside the band, and the band has not changed. Go back to two shapes and raise the diffusivity to 0.20 m²/s. This is outside the training range, and the band becomes very wide. Between 0.16 and 0.20 m²/s the prediction rises from 0.452 to 0.538 K, although more cooling must give a lower value. It is returning to 0.6 K, the value chosen in advance.',
    labModelNote: 'The seven training readings are synthetic, with errors of up to 0.017 K. The kernel and its settings are fixed in advance.',
    sources: [sources.gp],
  }),
  lesson({
    id: 'neural-surrogates',
    title: 'Fit a neural prediction to examples',
    summary: 'A network can predict temperatures at requested coordinates or return a whole field at once.',
    outcome: 'Choose a neural surrogate interface and audit its held-out predictions.',
    minutes: 18,
    prerequisites: ['compare-surrogates', 'heat-baselines'],
    intuition: 'A child learns to catch a ball by trying, missing and adjusting. A neural network learns in a similar way. It makes a prediction, measures the miss and changes its numbers a little. Do this thousands of times and the misses become small, at least for the examples it practised on.',
    concepts: [
      concept('Choose the input and target', 'A neural network is a chain of simple calculations. In each layer, the numbers are multiplied by weights, added up and bent by a curved function. The weights are the numbers that training changes.\n\nOne kind of network takes a place and a time and returns one temperature. You can ask it about any place, but you must run it once for each.\n\nAnother kind takes a description of the run and returns the whole profile at once, or the amounts of a few modes. It is quicker for a full profile, but it is tied to one grid or one set of modes.'),
      concept('Describe what training optimises', 'The loss is one number that says how badly the model misses its training targets. Here it is the average of the squared differences from the given temperatures.\n\nTraining changes the weights step by step so that the loss falls. One pass uses all the training examples once.\n\nTo let others repeat your work, record the training cases, how you scaled the numbers, the number of steps and the settings. Also record the seed. This is the number that fixes the random starting weights.\n\nA small loss tells you about the training examples. It does not tell you how the model behaves anywhere else.'),
      concept('Use the simplest credible competitor', 'The course includes a Python program that you can run. It trains two networks on one cooling run, with probe readings at five places and at 0.10, 0.30, 0.65 and 0.85 s.\n\nThe second network is guided by the heat law. It also learns the starting profile, and both ends at 11 times from 0 to 1 s. The test at 0.50 s compares 21 places, so for this network two of those places are not new. A separate check uses 12 fresh places and times to see how well the network obeys the heat equation. The test at 1.30 s lies beyond all the training times.\n\nBoth tests still belong to the same run. For a test with new starts, see the [heat operator benchmark](#course/scientific-machine-learning-physics-informed-modeling/heat-operator).\n\nIn this small case the exact formula is both the fastest and the most accurate. A learned model has to earn its place on a harder problem, with errors and costs compared fairly.'),
    ],
    examples: [{ title: 'Check a plausible wrong curve', text: 'A candidate gives the centre 0.59 K and gives the two ends 0.04 K and 0.03 K at 0.50 s. The centre error against 0.610498 K is about 0.0205 K. The worst endpoint violation is 0.04 K. Both numbers matter, since the same candidate could pass a 0.05 K centre gate and fail a 0.01 K endpoint gate.' }],
    questions: [practice('Which time information would you keep outside the neural fit to see if a one-mode predictor generalises?', 'Reserve time slices with no probe, interior-equation or endpoint samples in the training data. Use a time beyond the full training window to test extrapolation. Compare all sites with a reference and check both endpoints. This still tests the same run.')],
    knowledgeCheck: knowledge('neural-surrogates', 'A network trained on noisy temperatures predicts a nonzero fixed-end value. Which extra evidence addresses the physical problem directly?', ['Mean training error after more training passes', 'Timing for one warmed-up prediction', 'Worst endpoint mismatch on held-out times'], 2, 'That mismatch measures whether the prescribed endpoints are satisfied on times the model was not fitted to.'),
    applications: 'The [Sources page](#course/scientific-machine-learning-physics-informed-modeling/sources) includes a reproducible Python and PyTorch comparison of the supervised model and its physics-informed extension. The numerical solver finishes on the same time and grid as the models.',
    figureAfter: 'Choose the input and target',
    conceptFigures: { 'Describe what training optimises': 'training-stages', 'Use the simplest credible competitor': 'where-labels-are' },
    lab: 'train-network',
    labPrompt: 'Press Play and watch a real, tiny network learn from three readings. By the end, the curve passes through all three dots and the loss is nearly zero. But the network predicts 0.771 K at 2 s, and the exact value is 0.139 K. Then raise the error in the readings to 0.10 K. The loss is still nearly zero, and the prediction at 2 s gets worse.',
    labModelNote: 'The network has one input, eight units and 25 weights. It runs 1,500 passes in your browser from fixed random weights. It learns the middle temperature only.',
    sources: [sources.eth, sources.torch],
  }),
];
