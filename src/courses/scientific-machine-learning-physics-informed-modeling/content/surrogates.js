import { concept, knowledge, lesson, math, practice, reading } from './lesson.js';
import { sources } from './sources.js';

export const surrogates = [
  reading({
    id: 'surrogate-brief',
    title: 'Predict many cooling runs',
    summary: 'A design sweep repeatedly asks how the strip cools under different conditions.',
    outcome: 'Explain when an approximation trained on earlier runs might save repeated work.',
    prerequisites: ['heat-baselines'],
    intuition: 'The station team needs to query hundreds of candidate mount designs. Every ordinary simulation runs the grid from the start, even when only a few outputs matter.',
    concepts: [
      concept('Trade repeated calculation for an approximation', 'A surrogate is a cheaper approximation intended to supply a quantity you would otherwise calculate or measure more expensively. You pay to produce examples and fit the surrogate during training. Inference is using the already fitted model to answer a new query. It might be quick each time, yet take many queries to recover the training cost. In this strip the exact formula is cheap too, so it remains a strong baseline.'),
      concept('Decide what goes in and what comes out', 'You could ask for one centre temperature at one time, or for the whole spatial field. A reduced-order model represents a field using fewer variables, much as a sound mixer adjusts a few channels. A scalar regression can predict only a centre value with a spread around it. Both may be helpful if they supply the output a decision needs.'),
    ],
    sources: [sources.mit, sources.eth],
  }),
  reading({
    id: 'compare-surrogates',
    title: 'Choose training and test cases',
    summary: 'Every position and time sampled from a cooling run shares the same physical setup.',
    outcome: 'Set up a fair error comparison for whole profiles and a new physical regime.',
    minutes: 14,
    prerequisites: ['surrogate-brief'],
    intuition: 'A small test error looks promising until you realise that most test positions come from fields the model saw during training.',
    concepts: [
      concept('Keep whole runs together', 'A training set supplies examples for fitting. A validation set guides settings such as model size. A test set gives a final check after settings are fixed. Put all positions and times from one simulation or experiment in the same split. A point gives one position and time. A time slice collects positions at one time. A run includes the whole evolution from one starting profile with its material and boundary conditions. Withholding some points or slices can test predictions within a run. To test transfer to a different start, reserve the entire run. The [heat operator example](#course/scientific-machine-learning-physics-informed-modeling/heat-operator) fits eight starting profiles and tests two different ones. [Refresh supervised model evaluation](#course/ai-ml/foundations-sup-eval).'),
      concept('Measure the error the decision uses', math`On paired samples, subtract matched reference values. Root mean square error (RMSE) is the square root of the average squared differences. Squaring prevents positive and negative errors from cancelling and weights larger differences more.

$$
\mathrm{RMSE}=\sqrt{\frac{1}{m}\sum_{i=1}^{m}(\hat y_i-y_i)^2}.
$$

Here $m$ counts matched samples, $i$ is the sample index, and $\hat y_i$ and $y_i$ are prediction and reference in K. The result is in K. Report a separate peak or probe error when a local error matters.`),
      concept('Name what changed in the test', 'Interpolation predicts between covered inputs. Extrapolation predicts beyond the fitted range. Distribution shift is a change in what inputs or conditions occur, even if the recorded input still looks familiar. A new starting shape can add a third sine mode while diffusivity and time stay inside their old ranges. Hold out that shape as a separate test and report errors per regime, including conditions under which the model should yield to a conventional solver.'),
      concept('Compare on the same three points', 'The exact values at three positions are 0.40, 0.60 and 0.20 K. A candidate gives 0.50, 0.55 and 0.20 K. The differences are +0.10, −0.05 and 0 K. The square root of (0.0100 + 0.0025 + 0)/3 gives about 0.0645 K, and the maximum absolute error is 0.10 K.'),
    ],
    sources: [sources.mit, sources.eth],
  }),
  lesson({
    id: 'pod-surrogates',
    title: 'Compress a field into a few shapes',
    summary: 'A temperature profile can often be stored as a few shapes and their weights.',
    outcome: 'Explain how a fitted low-rank model reconstructs a new temperature profile.',
    minutes: 22,
    prerequisites: ['surrogate-brief', 'compare-surrogates', 'heat-baselines'],
    intuition: 'A logger stores 21 temperatures per run. Most saved profiles share a broad central bulge and a smaller left-to-right contrast. Can just two numbers represent these shapes?',
    concepts: [
      concept('Compare saved fields with a shape', 'A snapshot is one sampled field at a specified time. Store each snapshot as a column in a matrix. To compare a snapshot with a shape, take a dot product. Multiply the entries at matching sites and add the products. For a two-site snapshot of (3, 1) K and a unit-length shape of (0.6, 0.8), the dot product is 3 × 0.6 + 1 × 0.8 = 2.6 K. On an equally spaced sampling grid we can weight the sites equally. Unequal cells may need volume weights.'),
      concept('Separate projection from prediction', math`Proper orthogonal decomposition (POD) finds perpendicular unit-length spatial vectors called modes, ordered by how much squared snapshot magnitude they capture. The dot product of a snapshot and a unit mode gives the coefficient, which tells you how much of that mode the field contains. Reconstruct by multiplying mode shapes by their coefficients and summing.

$$
\hat{\mathbf u}=\sum_{k=1}^{q}c_k\boldsymbol\phi_k.
$$

Here $\hat{\mathbf u}$ contains predicted temperatures in K, $k$ numbers the modes, $q$ is the retained rank or number of modes, $c_k$ is a coefficient in K and $\boldsymbol\phi_k$ is a dimensionless mode vector. Projection uses the answer field to find coefficients. To predict before seeing the answer, fit a separate rule from physical inputs to those coefficients.`),
      concept('Fit the rule and test what the span misses', 'The lab uses seven exact synthetic profiles at 0.50 s for diffusivities 0.04 to 0.16 m²/s. They contain the first two sine shapes. To find which shapes account for most of the saved fields, multiply each pair of coordinates in the snapshot representation and add the products across runs. The diagonal sums measure how much squared magnitude each coordinate carries. The off-diagonal sums show whether the two coordinates tend to have the same or opposite signs. This is an uncentred covariance calculation because it uses the snapshots as they are, without subtracting their mean. A singular value decomposition (SVD) of the snapshot matrix finds the modes and measures the size of their contributions. For this fixture, solving the smaller covariance problem within the two-sine span gives the same nonzero modes, up to sign. Next project each training snapshot onto those fitted modes to get the target coefficients. Join each coefficient’s training values with straight segments as the diffusivity–time product changes. At a new input, read the coefficients from those segments and use them to combine the saved modes. This product suffices for these exact fixed-end profiles. The modes can compress their training snapshots and still miss a third shape that never appeared.'),
    ],
    examples: [{ title: 'One more mode changes the approximation', text: 'Suppose unit modes point along two perpendicular axes and a snapshot has coefficients 3 K and 1 K. Rank one retains 3 K along the first axis and loses 1 K along the second. It keeps 9 of 10 K² of squared magnitude. A perfect two-mode projection can recover the snapshot. Prediction also needs correct coefficients, so increasing rank alone cannot fix a bad coefficient fit.' }],
    questions: [practice('The first mode accounts for 99% of squared magnitude in the fit. Could a rare narrow hot patch still be missed?', 'Yes. The rank criterion averages squared magnitude over snapshots. A narrow patch may be important at one point while contributing little to that aggregate. Test a held-out patch and compare a local temperature as well as the full profile.')],
    knowledgeCheck: knowledge('pod-surrogates', 'Which prediction step uses no access to the field being predicted?', ['Project the answer field onto known modes', 'Recompute the modes using that field', 'Evaluate a fitted coefficient rule from the inputs'], 2, 'The coefficient rule converts the inputs to weights so reconstruction only needs the saved modes.'),
    lab: 'surrogate-comparison',
    labPrompt: 'At 0.11 m²/s and 0.50 s, compare ranks one and two. Then add the unseen third mode and compare full-profile error with the midpoint estimate.',
    sources: [sources.pod, sources.numpy],
  }),
  lesson({
    id: 'gp-surrogates',
    title: 'Predict a probe reading with uncertainty',
    summary: 'The same probe prediction can come with different spreads for the underlying temperature and a new reading.',
    outcome: 'Interpret the mean and both kinds of spread from a Gaussian process surrogate.',
    minutes: 20,
    prerequisites: ['compare-surrogates', 'pod-surrogates'],
    intuition: 'A probe simulation at a new diffusivity falls between two earlier runs. The station wants a predicted temperature and a sense of how much it could vary.',
    concepts: [
      concept('Let nearby inputs share information', 'A Gaussian process (GP) treats unknown function values at any finite group of inputs as jointly normally distributed. Covariance expresses how two values vary together around their means. We choose a covariance rule, called a kernel, that gives nearby diffusivity–time products similar temperatures before conditioning on the data. A length scale sets how far that similarity reaches. Its unit is m² here because diffusivity is multiplied by time.'),
      concept('Distinguish the unknown mean field from a new reading', 'The posterior is the distribution after including the training data. Solve a covariance system using the seven noisy centre observations to find a posterior mean and variance at a query. The latent standard deviation is the modeled spread of the underlying temperature. The observation standard deviation also includes independent observation noise. Add their variances before taking the square root. The lab uses a Gaussian noise model with the same variance as its seeded uniform perturbation, so even its stated noise distribution is a simplification.'),
      concept('Check uncertainty against independent samples', 'An uncertainty interval is conditional on the assumptions of the kernel, training data and noise. Evaluate coverage, the fraction of independent test observations or reference values inside the appropriate intervals. Compare within-range coverage and coverage under new starts separately. The GP uses only the diffusivity–time product and predicts at the midpoint. An unseen change of initial shape is invisible to that input. [Refresh variation and uncertainty](#course/probability-statistics-data-analysis/variation-and-uncertainty). A familiar input can therefore produce a narrow interval around a poor prediction.'),
    ],
    examples: [
      { title: 'Condition on one temperature', text: 'Before observing one probe site, suppose its temperature has mean 0 K and variance 1 K². The independent reading noise has variance 0.25 K². A 2 K reading moves the conditional mean toward itself by the weight 1/(1 + 0.25) = 0.8, giving 1.6 K. The conditional variance is 1 − 1 × 0.8 = 0.20 K². The variance for a new noisy reading adds 0.25 K², giving 0.45 K².' },
      { title: 'Add variance for a new reading', text: 'At 0.11 m²/s and 0.50 s, the fitted mean is about 0.57493 K and latent standard deviation about 0.00868 K. The assumed independent observation noise has standard deviation 0.010 K. The square root of 0.00868² + 0.010² is 0.01324 K. Under the normal model, a nominal 95% interval for a noisy reading is approximately 0.57493 ± 1.96 × 0.01324 K. This is a modeled interval. It has no demonstrated 95% coverage on a shifted instrument.' },
      { title: 'An in-range input can hide a change in shape', text: 'At 0.05 m²/s and 0.50 s, the two-mode reference midpoint is 0.781344 K. Adding the third mode moves it to 0.694514 K, while the fitted mean stays at 0.769716 K and latent standard deviation stays at 0.010415 K. The nominal 95% latent interval is about 0.7493 to 0.7901 K (mean ± 1.96 standard deviations), so the shifted reference falls outside it. This one synthetic miss illustrates a limit of the input. Estimating coverage requires independent runs.' }],
    questions: [practice('The latent standard deviation at a sample is 0.02 K and a new probe has independent noise standard deviation 0.03 K. What spread do you report for its reading?', 'Use the square root of (0.02² + 0.03²), about 0.036 K. Adding the standard deviations directly would ignore the independent-variance model.')],
    knowledgeCheck: knowledge('gp-surrogates', 'Adding an unseen third sine mode changes the reference probe value at the same diffusivity and time. What does this GP do?', ['It infers a new noise scale for the changed shape', 'It returns the same prediction and uncertainty', 'It shrinks its interval because the field is more complex'], 1, 'The model receives the same scalar input, so neither its mean nor variance changes. Check the error on the shifted case.'),
    lab: 'surrogate-comparison',
    labOptions: { includeUncertainty: true },
    labPrompt: 'Keep the default 0.05 m²/s and 0.50 s. Add the third mode and compare the shifted midpoint with the unchanged nominal 95% latent interval. Then move outside the training range.',
    sources: [sources.gp],
  }),
  lesson({
    id: 'neural-surrogates',
    title: 'Fit a neural prediction to examples',
    summary: 'A network can predict temperatures at requested coordinates or return a whole field at once.',
    outcome: 'Choose a neural surrogate interface and audit its held-out predictions.',
    minutes: 18,
    prerequisites: ['compare-surrogates', 'heat-baselines'],
    intuition: 'A developer fits a neural network to temperatures. The centre looks good, yet one fitted endpoint warms even though the numerical mount stays fixed.',
    concepts: [
      concept('Choose the input and target', 'A neural surrogate uses connected layers of weighted operations fitted to examples. One route feeds an input describing the run, time and position and predicts the temperature there. Another runs once per query to predict an entire grid or a vector of mode coefficients. The first can query new locations but may need repeated evaluations. The second ties the output to its grid or basis.'),
      concept('Describe what training optimises', 'A loss is a number describing how far the current model is from its training objective. For supervised training here it is the mean squared difference from supplied temperatures. Training changes weights to reduce this objective on the training data. Each training pass processes all the supplied examples once. Record which cases supplied labels, how inputs and outputs were scaled, the starting seed, step count and chosen settings. Inference uses fixed weights. A small training loss is evidence about the training inputs.'),
      concept('Use the simplest credible competitor', 'Both runnable networks predict positions and times on a single trajectory with the same diffusivity, starting amplitude and shape. Their labelled probe readings come from 0.10, 0.30, 0.65 and 0.85 s. The physics-informed fit also trains on both endpoints at 0.50 s, so its 21-site reference error at 0.50 s includes two training coordinates. The separate check at 12 fresh interior coordinates measures equation residual. The 1.30 s slice checks time extrapolation on the same trajectory. For a whole-run split, see the different training and test starts in the [heat operator benchmark](#course/scientific-machine-learning-physics-informed-modeling/heat-operator). The exact formula is the fastest measured route in this small comparison. A harder problem would need to justify a learned model with matched output errors and costs.'),
    ],
    examples: [{ title: 'Check a plausible wrong curve', text: 'A candidate gives the centre 0.59 K and gives the two ends 0.04 K and 0.03 K at 0.50 s. The centre error against 0.610498 K is about 0.0205 K. The worst endpoint violation is 0.04 K. Both numbers matter, since the same candidate could pass a 0.05 K centre gate and fail a 0.01 K endpoint gate.' }],
    questions: [practice('Which time information would you keep outside the neural fit to see if a one-mode predictor generalises?', 'Reserve time slices with no probe, interior-equation or endpoint samples in the training data. Use a time beyond the full training window to test extrapolation. Compare all sites with a reference and check both endpoints. This still tests the same run.')],
    knowledgeCheck: knowledge('neural-surrogates', 'A network trained on noisy temperatures predicts a nonzero fixed-end value. Which extra evidence addresses the physical problem directly?', ['Mean training error after more training passes', 'Timing for one warmed-up prediction', 'Worst endpoint mismatch on held-out times'], 2, 'That mismatch measures whether the prescribed endpoints are satisfied on times the model was not fitted to.'),
    applications: 'The [Sources page](#course/scientific-machine-learning-physics-informed-modeling/sources) includes a reproducible Python and PyTorch comparison of the supervised model and its physics-informed extension. The numerical solver finishes on the same time and grid as the models.',
    sources: [sources.eth, sources.torch],
  }),
];
