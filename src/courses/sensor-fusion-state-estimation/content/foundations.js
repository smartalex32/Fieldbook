import { check } from './assessments.js';
import { frames, mobileFrames, textbook } from './sources.js';

export const stateAndMeasurements = {
  id: 'state-and-measurements',
  prerequisites: ['frames-time-and-spread'],
  title: 'Specify a state and its measurements',
  summary: 'Tell a hidden state apart from the readings that constrain it. Specify what a sensor reports, when and in which frame.',
  outcome: 'Write a measurement contract for a survey cart and identify a state component a single reading cannot determine.',
  minutes: 10,
  markdown: true,
  intuition: 'A survey cart passes a wall marker. A camera reports a position and a wheel encoder reports a forward speed. Both tell you something about the cart. To combine them, first ask what each would read at a given cart position and speed.',
  figureAfter: 'Start with a measurement contract',
  conceptFigures: {
    'Choose the quantities you need': 'wheel-offset',
    'Start with a measurement contract': 'bias-and-scatter',
    'Ask which states produce the same reading': ['two-states-one-reading', 'speed-from-positions'],
  },
  concepts: [
    {
      title: 'Choose the quantities you need',
      text: 'A state is a collection of quantities used to describe and predict a system at an instant. For straight travel along a marked rail, position and velocity often suffice. If the wheel speed has an unknown persistent offset, that offset may also matter.\n\nAn estimate is your inferred value of the state, based on a model and available observations. A **coordinate frame** fixes the origin and axes. The **epoch** is the instant to which a state or observation refers.',
    },
    {
      title: 'Start with a measurement contract',
      text: String.raw`A measurement model predicts the reading for a stated state and describes the remaining error. A camera may measure position in metres along the rail, and a calibrated wheel sensor may measure velocity in metres per second along it.

A virtual sensor, such as a speed computed from two camera frames, inherits uncertainty and timing from its inputs.

$$
z_k=h(x_k)+n_k.
$$

Here $k$ is a plain counter for the instants, $x_k$ contains position (m) and velocity (m/s), and $z_k$, the expected reading $h(x_k)$, and the measurement noise $n_k$ added to it all share the observation's unit.

A known offset belongs in $h$. Random spread describes reading-to-reading variability under specified conditions. A persistent unknown offset can produce bias, a systematic error in repeated estimates.`,
    },
    {
      title: 'Ask which states produce the same reading',
      text: 'One position reading cannot tell whether a cart at 3 m is moving east or west. A sequence of position readings can reveal velocity if the time gaps and motion model are known.\n\nObservability is the ability to distinguish states from the measurements over time under the stated model. Two identical copies of the same reading add no new information about velocity. A second kind of measurement can settle what the first leaves open.',
    },
  ],
  examples: [{
    title: 'Compare two possible cart states',
    text: String.raw`At rail time 12 s, compare $(p,v)=(3\,\mathrm{m},1\,\mathrm{m/s})$ and $(3\,\mathrm{m},-1\,\mathrm{m/s})$. A position camera predicts $3\,\mathrm m$ in both cases. A signed velocity sensor predicts $+1\,\mathrm{m/s}$ or $-1\,\mathrm{m/s}$, respectively. Record the origin and positive direction, the clock and acquisition epoch, the units, the observation function and the noise assumptions before comparing these readings.`,
  }],
  questions: [
    { prompt: 'A stationary cart at a surveyed 4 m marker repeatedly reads about 4.2 m with little scatter. Model the 0.2 m difference.', answer: 'The repeated mean is 0.2 m above the reference. Treat the offset as a candidate bias. If verified under the applicable conditions, include +0.2 m in the expected sensor output or subtract it from raw readings. Estimate random spread around the mean separately.' },
    { prompt: 'A virtual speed sensor divides a 2 m position change by 1 s. Can you also treat both position readings as independent of the virtual speed?', answer: 'The speed is 2 m/s and depends on the same two readings. Their errors can feed both the position and the speed data, so the observation contract must identify this dependence.' },
  ],
  knowledgeCheck: check('state-contract-check', 'Specify an observation', 'At one epoch a camera measures signed rail position. Which pair has the same expected observation?', ['3 m at +1 m/s and 3 m at −1 m/s', '3 m at +1 m/s and 4 m at +1 m/s', '3 m at −1 m/s and 4 m at −1 m/s'], 0, 'The position-only model gives 3 m for both, regardless of the velocity.'),
  takeaways: 'Record the state order, units, axes, origin, acquisition epoch, expected reading and error model at each observation boundary.',
  sources: [textbook('§§5.1–5.3, pp. 73–83')],
};

export const framesAndTransforms = {
  id: 'frames-and-transforms',
  title: 'Put measurements in the same frame',
  summary: 'Use the sensor’s position and heading when it took the reading to put that reading on the map.',
  outcome: 'Apply and invert a planar rigid transform using a named source frame, destination frame and epoch.',
  minutes: 12,
  markdown: true,
  prerequisites: ['state-and-measurements'],
  intuition: 'A cart camera sees a marker two metres straight ahead. If the cart faces north, “ahead” is north on the map. If it faces east, the same reported coordinates refer to a different map point.',
  figureAfter: 'Rotate first, then translate',
  lab: 'map-a-reading',
  labPrompt: 'Set the heading to 90°, the values of the worked example, and check that the marker lands at (3, 4) m. Then turn on the result without turning. At which heading do the two answers agree?',
  labModelNote: 'The pose is known exactly and the ground is flat. The cart stands at (4, 2) m throughout.',
  conceptFigures: {
    'Choose axes and an origin': 'named-frames',
    'Use pose at acquisition': 'pose-when-taken',
  },
  concepts: [
    {
      title: 'Choose axes and an origin',
      text: 'Use a fixed local map with east and north axes and a sensor frame with forward and left axes. The sensor pose is its position and orientation relative to the map. A rigid transform changes point coordinates using rotation and translation while preserving distances.\n\nThe same physical point has different coordinates in different frames. Name the direction of every transform in its interface.',
    },
    {
      title: 'Rotate first, then translate',
      text: String.raw`At one epoch, the map position of the sensor origin is $b$ and the sensor forward axis is rotated counterclockwise by $\theta$ from map east. A point in sensor coordinates first follows the new axes, then shifts by the origin.

$$
p_M=C_{M\leftarrow S}p_S+b,\qquad
C_{M\leftarrow S}=\begin{bmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{bmatrix}.
$$

The vectors $p_S$, $p_M$ and $b$ are in metres. The rotation matrix $C_{M\leftarrow S}$ is dimensionless, with $\theta$ in radians. Superscript $\mathsf T$ denotes the transpose, which swaps rows and columns. For a rotation, the transpose turns back by the same angle. The reverse transform is therefore $p_S=C^{\mathsf T}(p_M-b)$.

A movement, such as 2 m forward, uses only the rotation because the two point translations cancel. If the frame itself moves, a velocity needs an extra term for that motion.`,
    },
    {
      title: 'Use pose at acquisition',
      text: 'A moving camera has a different pose at each epoch. A 10.2 s camera record may arrive at 10.4 s. Look up the pose at 10.2 s, or estimate it from the poses just before and after. Preserve the source timestamp and the frame on the transformed record.\n\nA fixed mounting transform, often called an extrinsic calibration, links the sensor to the cart. The cart-to-map transform varies as the cart drives.',
    },
  ],
  examples: [{
    title: 'Use the north-facing pose',
    text: String.raw`At 10 s the camera origin is $(4,2)\,\mathrm m$ in the map and $\theta=\pi/2$ rad. The reported point $(2,1)\,\mathrm m$ rotates to $(-1,2)\,\mathrm m$. Adding $(4,2)\,\mathrm m$ gives $(3,4)\,\mathrm m$. Subtract the origin and rotate clockwise by $\pi/2$ rad to recover $(2,1)\,\mathrm m$. This uses a known rigid pose at 10 s.`,
  }],
  questions: [
    { prompt: 'A sensor at map (2, 3) m faces due west. Where is a point 1 m forward and 2 m left in map coordinates?', answer: 'A rotation of π rad maps (1, 2) m to (−1, −2) m. Adding the sensor origin gives (1, 1) m at that same epoch.' },
    { prompt: 'The pose changes between acquisition and arrival. Which pose belongs in a transformation of the recorded point?', answer: 'Use the pose at acquisition after mapping the sensor timestamp to the pose clock. Arrival time describes data transport. Using it can introduce an apparent position shift even with a perfectly calibrated mount.' },
  ],
  knowledgeCheck: check('frame-transform-check', 'Transform a measurement', 'To recover sensor coordinates from a map point, which operations apply?', ['Rotate into the sensor axes, then add the map origin offset.', 'Subtract the sensor origin in the map, then apply the inverse rotation.', 'Add the sensor origin in the map, then apply the forward rotation.'], 1, 'Undo the forward translation in map coordinates, then undo the rotation.'),
  takeaways: 'A transformed value must still carry an epoch. The rotation changes axes, the translation changes the point origin, and the timestamp selects the pose.',
  sources: [frames, mobileFrames],
};

export const covarianceAndEllipses = {
  id: 'covariance-and-ellipses',
  title: 'Move uncertainty with the estimate',
  summary: 'Read which directions have the most uncertainty and rotate the ellipse so it lines up with the map.',
  outcome: 'Propagate covariance through a known transform and explain what the Gaussian ellipse encloses.',
  minutes: 14,
  markdown: true,
  prerequisites: ['frames-and-transforms'],
  intuition: 'The camera estimates distance along its viewing direction less precisely than it estimates sideways position. As the camera turns, the long direction of this uncertainty turns with it.',
  lab: 'covariance-ellipse',
  labPrompt: 'Set the sensor heading to 0°, 45° and 90°. Watch the covariance table change while the ellipse keeps its size. At 45°, drop the covariance and see what is lost.',
  labModelNote: 'The heading and origin are known exactly. A doubtful heading would add uncertainty of its own.',
  conceptFigures: {
    'Each covariance entry has units': ['four-errors', 'covariance-sign'],
    'Transform mean and covariance together': ['turned-ellipse', 'squared-slope'],
    'An ellipse depicts a joint region': ['two-directions', 'how-much-inside'],
  },
  concepts: [
    {
      title: 'Each covariance entry has units',
      text: String.raw`The **covariance** of the estimation error describes how large the errors usually are and how they vary together. For error $e=x-\hat x$, where $x$ is the state and $\hat x$ is its estimate, the diagonal $P_{ii}$ is the variance of component $e_i$.

An off-diagonal entry $P_{ij}$ measures joint variation of components $e_i$ and $e_j$. Its unit is the product of their units. A position–velocity entry has unit $\mathrm{m^2/s}$ and a velocity variance has unit $\mathrm{m^2/s^2}$. Standard deviation is the square root of variance. This course calls the standard deviation the **spread**. A valid covariance is symmetric and **positive semidefinite**. That means the variance is zero or more in every direction, not only along the axes.

Treat four calibrated camera error vectors in metres as equally likely: $(2,1)$, $(2,-1)$, $(-2,1)$ and $(-2,-1)$. Each component averages to zero, so the centred errors equal the listed errors.

Average the squared first coordinates to get $(4+4+4+4)/4=4$ m². The second-coordinate variance is 1 m². The cross entry averages $(2-2-2+2)/4=0$ m². Errors with the same sign give positive products, and errors with opposite signs give negative ones. Here they cancel.

A fixed bias can shift all errors while leaving their covariance unchanged. Error relative to a reference also includes that bias. A small reported covariance describes modelled precision under the stated assumptions.`,
    },
    {
      title: 'Transform mean and covariance together',
      text: String.raw`Moving the origin shifts both a position and its estimate by the same amount, so the error between them stays the same. Turning the axes changes the direction of each error. For a known rotation and translation, this gives

$$
P_M=C_{M\leftarrow S}P_SC_{M\leftarrow S}^{\mathsf T}.
$$

The map and sensor position covariances $P_M$ and $P_S$ have entries in $\mathrm{m^2}$ and the rotation is dimensionless. With $P_S=\operatorname{diag}(4,1)$ m² and a 45° counterclockwise rotation, the east row of $CP_S$ is $[4,-1]/\sqrt2$ m². The north column of $C^{\mathsf T}$ is $[1,1]^\mathsf T/\sqrt2$. Their dot product gives the new east–north entry $(4-1)/2=1.5$ m². Keeping only the new diagonal would hide that shared variation.

A local slope plays the role of a rotation row for a smooth nonlinear map near the estimate. For example, a sensor reporting a squared offset has $z=h(p)=p^2$. Near $p=2$ m a +0.1 m change gives exactly +0.41 m². The local slope $J=dh/dp=4$ m predicts +0.40 m². The same map sends a small input variance of 0.01 m² to about $J(0.01\,\mathrm{m^2})J^{\mathsf T}=0.16$ m⁴. With multiple inputs, build one row of local slopes per output. See [Linearise a nonlinear measurement](#course/sensor-fusion-state-estimation/extended-kalman-filter) for a measurement update using this slope.`,
      derivation: String.raw`More generally a differentiable transform near the estimate uses the Jacobian $J$, a matrix of local partial derivatives, in $JPJ^{\mathsf T}$. Each entry of $J$ has output units per input units. This is first-order propagation. If the pose is uncertain, include its components and correlations in the transform's input covariance.`,
    },
    {
      title: 'An ellipse depicts a joint region',
      text: String.raw`For a two-dimensional Gaussian with positive definite position covariance (all directional variances positive), a probability contour around mean $\hat p$ satisfies

$$
(p-\hat p)^{\mathsf T}P^{-1}(p-\hat p)=c.
$$



A scalar standard deviation describes spread along one axis. A joint contour also accounts for how the two errors move together. In the rotated case a step northeast follows the long direction, while a step of the same length northwest crosses the contour sooner. Both positions are in metres, the inverse covariance is in $\mathrm{m^{-2}}$, and the contour level $c$ is dimensionless. For a Gaussian, the 95% contour is a model-based joint region.`,
      derivation: String.raw`The squared distance follows a **chi-square distribution** with two degrees of freedom. That is the distribution you get when you square two independent standard normal values and add them. For a desired mass of 0.95, $c=-2\ln(0.05)\approx5.991$. The semiaxes are $\sqrt{c\lambda_i}$ in metres, where each $\lambda_i$ is a covariance eigenvalue in $\mathrm{m^2}$ giving variance along its eigenvector. A two-dimensional contour at $c=1$ encloses about 39% of this Gaussian, from $1-\exp(-1/2)$. The 95% interpretation depends on the joint Gaussian model.`,
    },
  ],
  examples: [{
    title: 'Rotate a camera’s long axis',
    text: String.raw`Suppose the same-epoch sensor covariance is $\operatorname{diag}(4,1)\,\mathrm{m^2}$ and the sensor turns 45° counterclockwise. Then $P_M=\begin{bmatrix}2.5&1.5\\1.5&2.5\end{bmatrix}\mathrm{m^2}$. The variances along east and north are equal, but the 1.5 $\mathrm{m^2}$ covariance tilts the ellipse. The 95% model contour still has semiaxes $\sqrt{5.991(4)}\,\mathrm m\approx4.90\,\mathrm m$ and $\sqrt{5.991(1)}\,\mathrm m\approx2.45\,\mathrm m$.`,
  }],
  questions: [
    { prompt: 'Two equally likely centred cart errors are (−1 m, +2 m/s) and (+1 m, −2 m/s). What are the sign, value and units of their cross-covariance?', answer: 'Both products are −2 m²/s, so the cross-covariance is −2 m²/s. The position and velocity errors vary in opposite directions in this two-case model.' },
    { prompt: 'Rotate the same 4 and 1 m² sensor variances by 90°. What is the result in the east–north frame?', answer: 'East gets 1 m² and north gets 4 m². The off-diagonal entry is zero because both sensor axes align with map axes after the rotation.' },
    { prompt: 'You know the camera’s translation to the map origin only to within a random spread. Does the exact-translation covariance formula include that spread?', answer: 'It includes only sensor position spread. Add the uncertain pose to the input model. For an independent additive map translation, add its covariance in m². If pose and reading errors are dependent, carry their cross terms too.' },
  ],
  knowledgeCheck: check('covariance-transform-check', 'Interpret covariance', 'A positive east–north covariance remains after rotating a shape. What does dropping it preserve?', ['Both principal directions and all directional variances', 'The 95% ellipse area and the direction of its long axis', 'The variances along east and north'], 2, 'The diagonal preserves variance on each map axis. The cross term affects variance in other directions.'),
  takeaways: 'Carry covariance with the state, keep state order and units explicit, and state the probability model before attaching coverage to an ellipse.',
  sources: [frames, textbook('§§7.1, A.1, pp. 108–113, 355–356')],
};

export const bayesianEstimation = {
  id: 'bayesian-estimation',
  title: 'Combine a prior and a likelihood',
  relevance: 'Optional refreshers: [What an alert says about its cause](#course/probability-statistics-data-analysis/conditional-probability) and [Density, tails and the normal model](#course/probability-statistics-data-analysis/continuous-models).',
  summary: 'Update which states seem plausible after a new reading. Choose a single estimate based on which mistakes are most costly.',
  outcome: 'Compute a two-state posterior and distinguish maximum likelihood, posterior mode and posterior mean.',
  minutes: 12,
  markdown: true,
  prerequisites: ['how-readings-change-an-estimate', 'covariance-and-ellipses'],
  intuition: 'A cart is usually parked at bay A, but can also park at bay B. A marker reader sometimes mistakes one bay for the other. A single indication of B is evidence whose impact depends on how the reader behaves in both bays.',
  lab: 'two-bays',
  labPrompt: 'The lab opens on the worked example. Which bay fits the reading best, and which bay is more probable? Raise the visits to bay B to 50% and look again. Then let the reader say A.',
  labModelNote: 'The cart is always in one of the two bays, and the reader’s error rates never change.',
  conceptFigures: {
    'Update the weight of each hypothesis': 'hundred-visits',
    'Choose a summary that suits the cost of a mistake': 'which-summary',
    'Independent Gaussian evidence gives more weight to the tighter estimate': 'precision-weights',
  },
  concepts: [
    {
      title: 'Update the weight of each hypothesis',
      text: String.raw`A prior describes plausible states before a new reading.

A likelihood evaluates how plausible the observed reading is under each candidate state. The posterior is the updated distribution. For discrete alternatives, Bayes' rule multiplies each prior probability by its likelihood and divides by the sum of those products.

$$
\Pr(x_i\mid z)=\frac{\Pr(z\mid x_i)\Pr(x_i)}{\sum_j\Pr(z\mid x_j)\Pr(x_j)}.
$$

States $x_i$ and $x_j$ are bay labels, $i$ and $j$ index the candidates, and $z$ is the reader label. All probabilities are dimensionless.

For a continuous state, use densities with the appropriate inverse units and integrate over the state in the denominator.

For independent sensor errors conditional on the state, product likelihoods are valid. Two reports that reuse the same input may need a joint likelihood.`,
    },
    {
      title: 'Choose a summary that suits the cost of a mistake',
      text: 'Maximum likelihood (ML) chooses the state that best explains the reading under the observation model.\n\nMaximum a posteriori (MAP) chooses the posterior mode, the state with the highest posterior probability in the discrete case or highest density in the continuous case.\n\nThe minimum mean-square error (MMSE) estimate is the posterior mean for squared error in the chosen coordinates. When the distribution has multiple separated peaks, the mean can sit in a region with little posterior mass.\n\nFor a discrete bay label under equal-cost classification errors, choose the most probable bay.',
    },
    {
      title: 'Independent Gaussian evidence gives more weight to the tighter estimate',
      text: 'Two independent scalar Gaussian factors on a position multiply to another Gaussian. Precision is inverse variance, with units of inverse square metres for a position.\n\nAdd the precisions and average the centres with those precision weights. An observation with large variance changes the prior little.\n\nAn exact prior or an exact sensor is a limiting case, and a shared bias violates the independent-error interpretation.',
    },
  ],
  examples: [{
    title: 'A confidently reported label with a strong prior',
    text: 'Assume the cart is always at A or B. Priors are 0.9 for A and 0.1 for B. The reader reports B with probabilities 0.1 if at A and 0.8 if at B. The unnormalised products are 0.09 and 0.08. Dividing by 0.17 gives posterior probabilities 0.529 for A and 0.471 for B. Maximum likelihood chooses B and posterior mode chooses A. The reading makes B much more plausible than before.',
  }, {
    title: 'Combine a cart prediction and a tape-marker reading',
    text: 'At the reading time, a cart position prediction is 9 m with variance 2 m². The independent marker reader observes 12 m with variance 4 m². The precision weights are 1/2 and 1/4 inverse square metres. Their total is 3/4, so the new variance is 4/3 m². The estimate is (9/2 + 12/4)/(3/4) = 10 m. The observation shifts the estimate by 1 m towards the reading. [Update a linear Gaussian estimate](#course/sensor-fusion-state-estimation/kalman-filter) starts one step earlier and shows where the 9 m and 2 m² came from.',
  }],
  questions: [
    { prompt: 'A Gaussian prior has mean 5 m and variance 1 m². An independent unbiased reading of 9 m has variance 3 m². What posterior results?', answer: 'Add precisions of 1 and 1/3 inverse square metres to get posterior variance 0.75 m². The precision-weighted mean is (5 + 9/3)/(1 + 1/3) = 6 m.' },
    { prompt: 'Repeat the example with equal priors. What is the probability of B after the reader reports B?', answer: 'The products are 0.05 and 0.40. Divide 0.40 by their sum 0.45 to get 0.889. This assumes the same likelihoods and two exhaustive bays.' },
    { prompt: 'A cart sits at either −2 m or +2 m with equal posterior probability. What does the squared-error estimate say?', answer: 'The mean is 0 m. It minimises expected squared position error under the two alternatives. Represent both alternatives as well when the operational question is which bay is occupied.' },
  ],
  knowledgeCheck: check('posterior-summary-check', 'Choose an estimator', 'Which estimate minimises expected squared position error under the stated posterior?', ['The most likely measurement', 'The highest likelihood state', 'The posterior mean state'], 2, 'The posterior mean has the smallest expected squared error. The mode answers a different question.'),
  takeaways: 'Write down the prior, the likelihood and how costly each kind of mistake is. Preserve a distribution or explicit alternatives when one point hides a meaningful ambiguity.',
  sources: [textbook('§§2.2–2.4, 3.1, pp. 17–22, 27–30')],
};

export const weightedLeastSquares = {
  id: 'weighted-least-squares',
  title: 'Fit a state with weighted residuals',
  relevance: 'For the geometry behind the fit, review [Least squares as projection](#course/applied-engineering-mathematics/least-squares-fit).',
  summary: 'Combine readings taken at the same time and check which parts of the state they can distinguish.',
  outcome: 'Compute a scalar weighted estimate, then describe how covariance and rank govern a vector fit.',
  minutes: 14,
  markdown: true,
  prerequisites: ['bayesian-estimation'],
  intuition: 'Two surveyed readers estimate the same marker at the same epoch. One typically scatters by 1 m, the other by 2 m. A fit should account for their different measurement quality.',
  lab: 'weighted-fit',
  labPrompt: 'Start from 10 m and 14 m and check the fit of 10.8 m. Make reader 2 as good as reader 1. Then set the shared error spread to 1 m and compare the real variance with the one claimed if the readings were independent.',
  labModelNote: 'Errors are Gaussian with an average of zero. There is no prior, so the fit uses only the two readings.',
  conceptFigures: {
    'Weight the squared differences': 'weighted-cost',
    'Correlations change the weight': 'shared-origin',
    'Check the directions the sensors constrain': 'flat-direction',
  },
  concepts: [
    {
      title: 'Weight the squared differences',
      text: String.raw`The residual is the observation minus its model prediction at a candidate state. Ordinary least squares (LS) minimises the sum of squared residuals. It is the maximum likelihood fit when additive errors are independent Gaussian with a common variance and the residuals have comparable units.

Weighted least squares (WLS) uses the inverse observation covariance to measure residual size.

$$
\hat x=\underset{x}{\arg\min}\;(z-Hx)^{\mathsf T}R^{-1}(z-Hx).
$$

Here $z$ contains measurements and $H$ maps state $x$ to their expected units. The measurement covariance $R$ has entries in products of measurement units. The weighted cost is dimensionless and $\hat x$ has state units. This form requires positive definite $R$.

With fixed Gaussian $R$, it also gives the maximum likelihood fit. Including an independent Gaussian prior adds a second squared term, weighted by inverse prior covariance.`,
    },
    {
      title: 'Correlations change the weight',
      text: String.raw`When the readings are independent, each one gets a weight of one over its own variance. When their errors depend on each other, the off-diagonal entries of $R$ describe how they vary together.

For example, two position readouts sharing a reference origin can both move in the same direction when that origin is miscalibrated. Giving both full independent weight makes their common error appear to average away.`,
      details: String.raw`For a stable computation, whiten the residual by solving $Ly=z-Hx$ with $R=LL^{\mathsf T}$, a Cholesky factorisation of positive definite covariance. The vector $y$ is a dimensionless residual in coordinates with unit error covariance. Solve the whitened least-squares problem with a matrix factorisation such as QR. Avoid forming $R^{-1}$ or explicitly inverting the normal matrix in general code.`,
    },
    {
      title: 'Check the directions the sensors constrain',
      text: String.raw`If two different states predict the same readings, no fit can distinguish them from those readings alone. In this linear model, $H$ has **full column rank** when any two different states give different ideal readings. With the correct $R$ and a linear zero-mean error model, the fit covariance is $(H^{\mathsf T}R^{-1}H)^{-1}$, in products of state units.

If every sensor measures only east position, the column for north is zero and the simultaneous data cannot determine north.

A strong prior can choose a value there. Report which directions the data actually constrain.

Accumulating a fixed state's independent Gaussian readings sequentially adds the same information as a batch fit using those readings and the same prior. When the state changes between observations, introduce a transition before updating with the next reading.`,
    },
  ],
  examples: [{
    title: 'Combine two marker positions',
    text: String.raw`At the same epoch in one rail frame, observe 10 m with variance $1\,\mathrm{m^2}$ and 14 m with variance $4\,\mathrm{m^2}$. Assume zero-mean independent Gaussian errors and no prior. Multiply the positions by $1\,\mathrm{m^{-2}}$ and $0.25\,\mathrm{m^{-2}}$ respectively, sum, then divide by $1.25\,\mathrm{m^{-2}}$. The estimate is $10.8\,\mathrm m$ and its variance is $1/(1.25\,\mathrm{m^{-2}})=0.8\,\mathrm{m^2}$. The ordinary equal-weight mean is 12 m.`,
  }],
  questions: [
    { prompt: 'A third feed repeats the exact 10 m reading and reports the same variance. What happens if you give it another independent weight?', answer: 'The fitted value becomes (10 + 10 + 3.5)/2.25 = 10.44 m and the nominal variance becomes about 0.44 m². Both now reflect duplicated evidence. Using the independent observations once gives 10.8 m and 0.8 m².' },
    { prompt: 'Each of two co-aligned cameras reports only east position at one epoch. Which direction would a third identical camera help, assuming its error is independent?', answer: 'It can reduce east variance. The north column of the model remains zero, so north remains unidentified by these data.' },
  ],
  knowledgeCheck: check('weighted-fit-check', 'Weight independent observations', 'At one epoch, independent 6 m and 10 m readings have variances 4 m² and 1 m² respectively. What is their weighted estimate?', ['8.0 m', '9.2 m', '6.8 m'], 1, 'Use weights 0.25 and 1 in inverse square metres. The weighted sum divided by 1.25 is 9.2 m.'),
  takeaways: 'Define the model and covariance together, report unconstrained directions, and use an independent-observation fit only when the data support that factorisation.',
  sources: [textbook('§§3.1–3.3, 5.4, A.3, pp. 27–34, 83–86, 357–359')],
};
