import { check } from './assessments.js';
import { association, intersection, textbook, timing } from './sources.js';

export const recursiveEstimation = {
  id: 'recursive-estimation',
  title: 'Predict a moving state',
  summary: 'Carry an estimate and its uncertainty between observations with a state transition and process noise.',
  outcome: 'Predict position, velocity and their covariance to a new epoch and explain when to apply a measurement correction.',
  minutes: 14,
  markdown: true,
  prerequisites: ['why-a-filter-predicts-and-corrects', 'weighted-least-squares'],
  figureAfter: 'Carry the posterior forward',
  intuition: 'A cart last reported its position at 10 s. The next reading arrives for 12 s. Its 10 s position is useful only after you account for two seconds of motion and the uncertainty in that motion.',
  concepts: [
    {
      title: 'Build the transition for the actual time gap',
      text: String.raw`The transition describes how the state evolves without a new observation. A constant-velocity model for a fixed rail assumes the nominal velocity is unchanged during the step. Integrating velocity over the elapsed time yields

$$
x_k=F x_{k-1}+w_k,\qquad
x=\begin{bmatrix}p\\v\end{bmatrix},\qquad
F=\begin{bmatrix}1&\Delta t\\0&1\end{bmatrix}.
$$

State $x$ holds signed position $p$ (m) and velocity $v$ (m/s). The step duration $\Delta t$ is in seconds. Matrix $F$ has unit conversion by state component, including seconds in the upper-right entry. The process disturbance $w_k$ accounts for motion omitted by the deterministic model, with components in m and m/s. Derive $F$ for each elapsed time. A known control input can enter the mean transition with its own state-unit conversion.`,
    },
    {
      title: 'Carry old uncertainty forward and include new disturbance',
      text: String.raw`Let $P^+$ be the previous posterior covariance. For zero-mean process disturbance independent of the previous error, the next predicted covariance is

$$
P^-=F P^+F^{\mathsf T}+Q.
$$

Both $P$ and the disturbance covariance $Q$ use paired state units (for example $\mathrm{m^2}$ for position and $\mathrm{m^2/s}$ for the cross term). For one independent zero-mean acceleration draw constant over the step, $G=[\Delta t^2/2,\ \Delta t]^{\mathsf T}$ maps acceleration (m/s²) into position and velocity increments. Then $Q=\sigma_a^2 GG^{\mathsf T}$, with $\sigma_a$ in m/s². Continuous white acceleration produces a different duration dependence because it describes disturbance acting throughout the interval. Choose the model before choosing a covariance and re-evaluate it when changing the update interval.`,
    },
    {
      title: 'Carry the posterior forward',
      text: 'A recursive estimator keeps a summary of past evidence, then predicts and corrects. Under a Markov model, the next state depends on the previous state and transition, with older states needed only through that previous state. In a discrete example, sum each previous state probability times the chance of going from it to the candidate next state. This is total probability. In a continuous example use an integral. Then multiply by the next observation likelihood at that epoch and normalise as before. With missing data, carry forward the prediction if absence itself gives no evidence. Filtering estimates the current state with observations available through that epoch. Prediction estimates a future state. Smoothing revises a past state with later evidence.',
    },
  ],
  examples: [{
    title: 'Advance a rail estimate by two seconds',
    text: String.raw`At 10 s the state mean is $(5\,\mathrm m,2\,\mathrm{m/s})$ and $P^+$ is diagonal with entries $1\,\mathrm{m^2}$ and $0.25\,\mathrm{m^2/s^2}$. Assume no new disturbance for this calculation. At 12 s the mean is $(9\,\mathrm m,2\,\mathrm{m/s})$. The position variance is $1\,\mathrm{m^2}+(2\,\mathrm s)^2(0.25\,\mathrm{m^2/s^2})=2\,\mathrm{m^2}$. The cross term becomes $(2\,\mathrm s)(0.25\,\mathrm{m^2/s^2})=0.50\,\mathrm{m^2/s}$. A later position reading can now inform velocity through this term.`,
  }],
  questions: [
    { prompt: 'For that same 2 s step, add a constant-per-step acceleration with standard deviation 0.50 m/s². What does this add to position variance?', answer: String.raw`The position coefficient in $G$ is $(2\,\mathrm s)^2/2=2\,\mathrm{s^2}$. The extra variance is $(0.50\,\mathrm{m/s^2})^2(2\,\mathrm{s^2})^2=1.0\,\mathrm{m^2}$. The predicted position variance is now $3.0\,\mathrm{m^2}$ under the stated independence.` },
    { prompt: 'A cart in A stays there with probability 0.9. A cart in B moves to A with probability 0.2. The previous posterior gives each bay probability 0.5. Predict the next probability of A.', answer: 'Sum 0.9 × 0.5 and 0.2 × 0.5 to obtain 0.55 before the next reading. A new bay label would provide a separate likelihood update.' },
  ],
  knowledgeCheck: check('predict-state-check', 'Predict state and uncertainty', 'What is the next operation when an epoch advances but no position reading arrives and absence carries no information?', ['Apply the last observed position again.', 'Use a zero position with the usual noise.', 'Propagate the state and its covariance only.'], 2, 'Predict to the new epoch using elapsed time and process uncertainty. An absent observation has no likelihood correction in this model.'),
  takeaways: 'Prediction advances the epoch and adds a model for motion uncertainty. Correction conditions on new evidence at the predicted epoch.',
  sources: [textbook('§§4.1–4.2, 6.1–6.5, pp. 45–52, 91–106')],
};

export const kalmanFilter = {
  id: 'kalman-filter',
  title: 'Update a linear Gaussian estimate',
  summary: 'Compare a new reading with its prediction and use the Kalman gain to decide how far to move the estimate.',
  outcome: 'Compute a scalar Kalman update and explain how position evidence can correct velocity.',
  minutes: 15,
  markdown: true,
  prerequisites: ['recursive-estimation'],
  illustration: false,
  lab: 'cart-trajectory',
  labPrompt: 'At 12 s, read the east velocity correction from the position fix in the position-only filter. Change position sensor spread and compare that correction and the position ellipse. The correction uses joint position–velocity covariance.',
  labModelNote: 'Both filters use constant-velocity motion. The second filter has a separate velocity observation with independent errors. The synthetic turn challenges both motion models.',
  intuition: 'Return to the 12 m marker reading from [Combine a prior and a likelihood](#course/sensor-fusion-state-estimation/bayesian-estimation). This time, start at the preceding epoch and calculate the prediction before combining the evidence.',
  concepts: [
    {
      title: 'Predict and correct with one position number',
      text: String.raw`At the preceding epoch the estimate was 7 m with variance 1 m². The new odometry displacement is +2 m with independent error variance 1 m². Predict position $7+2=9$ m and add the independent variances to obtain $P^-=1+1=2$ m². The marker reading at the new epoch is 12 m with independent noise variance $R=4$ m².

The **residual** before correction is measured minus predicted position, $12-9=3$ m. The **gain** is the fraction of that difference you apply: $2/(2+4)=1/3$. Correct position to $9+(1/3)3=10$ m. Here **uncertainty** is tracked as variance. The new position variance is $(1-1/3)2=4/3$ m², the same as the Gaussian precision calculation in the earlier lesson. Keep that smaller variance for the next prediction, when motion may add uncertainty again.`,
    },
    {
      title: 'Predict the reading and its spread',
      text: String.raw`The Kalman filter (KF) recursively computes the Gaussian posterior for linear transitions and observations with a Gaussian initial state and independent zero-mean Gaussian process and observation noises. At one epoch, predict the reading and subtract it from the observation. This pre-update residual is the innovation.

$$
\nu=z-H\hat x^-,\qquad S=HP^-H^{\mathsf T}+R.
$$

The measurement $z$ and innovation $\nu$ share observation units. The linear map $H$ converts state units into those units. Predicted state $\hat x^-$ has state units, predicted covariance $P^-$ has products of state units, and innovation covariance $S$ and observation noise covariance $R$ have products of observation units. The expected innovation is zero under the model. Its covariance includes both uncertainty in the predicted state and new sensor noise.`,
    },
    {
      title: 'Map the innovation into a correction',
      text: String.raw`The **Kalman gain** tells you how much a difference between a prediction and a reading moves each estimated quantity. In the scalar example it is one third, so a 3 m difference moves the position by 1 m. For several quantities and positive definite innovation covariance, compute the gain by solving the corresponding linear system.

$$
K=P^-H^{\mathsf T}S^{-1},\qquad \hat x^+=\hat x^-+K\nu.
$$

The gain $K$ has units of state component per observation component, so the correction is in state units. A position observation can correct velocity if prediction made their errors covary. Under a scalar direct measurement, the gain is predicted variance divided by predicted plus measurement variance. As measurement noise grows, the scalar gain approaches zero. As measurement noise tends to zero with nonzero predicted variance, the gain tends to one.`,
    },
    {
      title: 'Update the covariance and keep the next epoch honest',
      text: String.raw`The Joseph covariance update writes the new uncertainty as the sum of the remaining prior error contribution and the added sensor error contribution.

$$
P^+=(I-KH)P^-(I-KH)^{\mathsf T}+KRK^{\mathsf T}.
$$

Here $I$ is the identity map on state space. Both terms have paired state units. This form helps preserve symmetry and nonnegative directional variances in finite precision. In exact arithmetic for the optimal gain, it agrees with the shorter $P^+=(I-KH)P^-$. A small $P^+$ only reflects the assumptions and data supplied. Tune process and observation terms from physical error hypotheses, then examine diagnostics on independent runs.`,
    },
  ],
  examples: [{
    title: 'Update a predicted position',
    text: String.raw`For the 12 s prediction of 9 m with $P^-=2\,\mathrm{m^2}$, observe 12 m with $R=4\,\mathrm{m^2}$ using $H=1$. Then $\nu=3\,\mathrm m$, $S=6\,\mathrm{m^2}$ and $K=2/6=1/3$. The filtered result is $9\,\mathrm m+(1/3)(3\,\mathrm m)=10\,\mathrm m$, with $P^+=(1-1/3)2\,\mathrm{m^2}=1.33\,\mathrm{m^2}$. With the $0.50\,\mathrm{m^2/s}$ position–velocity covariance from the prediction example, the velocity correction is $(0.50\,\mathrm{m^2/s}/6\,\mathrm{m^2})(3\,\mathrm m)=0.25\,\mathrm{m/s}$.`,
  }],
  questions: [
    { prompt: 'A museum cart starts at 4 m with variance 1 m². Odometry adds 2 m with independent variance 2 m². An independent position reading is 10 m with variance 1 m². Predict and correct the position and variance.', answer: 'Predict 6 m with variance 3 m². The residual is 4 m and its variance is 4 m². The gain is 3/4. Correct to 6 + (3/4) × 4 = 9 m with variance (1 − 3/4) × 3 = 0.75 m².' },
    { prompt: 'Keep the same predicted position and variance but raise reading variance to 16 m². How far does the estimate move?', answer: 'S is 18 m² and the scalar gain is 2/18 = 1/9. A 3 m innovation moves the estimate 0.33 m, to about 9.33 m.' },
    { prompt: 'Under the same direct position observation, what happens to the velocity mean when the position–velocity prior covariance is zero?', answer: 'The velocity row of the gain is zero, so this observation causes no immediate velocity correction. A later prediction can create cross-covariance and make subsequent position measurements informative about velocity.' },
  ],
  knowledgeCheck: check('kalman-update-check', 'Read a Kalman correction', 'A 4 m innovation and scalar gain of 0.25 act on a 7 m prior mean. What is the posterior mean?', ['8 m', '10 m', '11 m'], 0, 'The correction is 0.25 × 4 m = 1 m. Add it to the 7 m prior mean.'),
  takeaways: 'Predict to the observation epoch, compute the innovation before correcting, and propagate the resulting posterior to the next epoch.',
  sources: [textbook('§§6.1–6.4, pp. 91–103'), { label: 'Psiaki and Kircher, Model-Based Estimation Notes, §5.3, Kalman filter algorithm, pp. 25–26', url: 'https://kircher.mae.cornell.edu/mbe.pdf#page=25' }],
};

export const measurementTiming = {
  id: 'measurement-timing',
  title: 'Update on the measurement clock',
  summary: 'Use a reading at the time it was taken. Decide what to do when a reading is missing or arrives after a more recent reading.',
  outcome: 'Lay out a timestamped update sequence and choose a replay or discard policy for a late reading.',
  minutes: 14,
  markdown: true,
  prerequisites: ['kalman-filter'],
  figureAfter: 'Distinguish acquisition and arrival',
  lab: 'cart-trajectory',
  labOptions: { initialEpoch: 13, initialOutage: true },
  labPrompt: 'With Position outage enabled, move Epoch from 9 s to 15 s. Inspect the position-only ellipse and compare it with the velocity-aided ellipse. Disable the outage and repeat.',
  labModelNote: 'The schedule removes position fixes from 10 s through 15 s inclusive. Velocity observations continue every two seconds. There is no simulated packet reordering.',
  intuition: 'The camera exposes at 5.0 s and sends its result at 5.4 s. The estimator already processed a wheel reading at 5.2 s. Correcting the 5.4 s state with that old camera reading would mix physical epochs.',
  concepts: [
    {
      title: 'Distinguish acquisition and arrival',
      text: 'Acquisition time identifies when the measurement describes the world. Arrival time identifies when the processing system received it. A clock offset is a difference between clock readings at the same instant, and clock skew is a difference in clock rates. Convert timestamps to a common time base using a measured clock relationship. Record timestamp meaning, including whether an exposure represents its start, midpoint or end. A constant offset in time can look like a spatial bias during motion. Lag estimated by signal correlation is supporting evidence and can also reflect sensor dynamics or repeated patterns.',
    },
    {
      title: 'Predict at each event and update the available channels',
      text: 'Sort events by acquisition epoch within the available buffering policy. Predict using the elapsed seconds, transform using a pose for that epoch, then update with the present measurement channels and matching covariance rows and columns. With simultaneous independent linear Gaussian measurements, sequential corrections agree with a joint update. Dependence between channels requires a joint covariance or an equivalent conditional model. During a dropout, propagate to the next epoch and use the other valid streams. A prediction-only interval can expand or reshape uncertainty. If absence depends on the hidden state, such as a position-dependent blind region, model that selection when appropriate.',
    },
    {
      title: 'Make late data a deliberate policy',
      text: 'An out-of-sequence measurement arrives after the estimator processed a later acquisition epoch. A bounded buffer can delay publishing within a latency budget. A replay system can restore a checkpoint before the late observation, insert it by epoch and replay retained transitions and observations, including any state-dependent decisions. An application with a tight latency or memory budget can instead discard data beyond a documented horizon and count the losses. Identify duplicate records before updating. Record both the estimate epoch and the output publication time so consumers can assess age.',
    },
  ],
  examples: [{
    title: 'Replay a delayed position fix',
    text: 'A camera fix acquired at 5.0 s arrives after a wheel update at 5.2 s. Restore an estimate preceding the 5.0 s update, predict to 5.0 s, apply the camera fix, then predict 0.2 s to the 5.2 s wheel update and apply it once. At a constant speed of 3 m/s, treating the 5.0 s reading as acquired at 5.4 s would compare it to a position 1.2 m farther along the track.',
  }],
  questions: [
    { prompt: 'A camera clock leads the common clock by a calibrated 0.050 s. At 4 m/s constant speed, how large is the apparent spatial discrepancy if you ignore it?', answer: 'A reading treated as 0.050 s later than its physical epoch is compared to a predicted position 4 m/s × 0.050 s = 0.20 m farther forward. Subtract the calibrated lead from the reported epoch, propagating any residual time uncertainty.' },
    { prompt: 'The camera misses one reading and the wheel sensor still reports speed. Which covariance is used in the next correction?', answer: 'Predict to the wheel acquisition epoch, then use the wheel observation model and its observation covariance. If missingness is uninformative, apply no camera correction. Retain the resulting predicted or corrected state covariance as appropriate.' },
  ],
  knowledgeCheck: check('timed-update-check', 'Handle asynchronous reports', 'A late camera record falls within your replay window. What is the consistent order?', ['Correct the latest state with the old measurement and change its output timestamp.', 'Restore the earlier state, correct at acquisition, and replay later observations.', 'Use the old reading as a new measurement when the next camera report arrives.'], 1, 'Replay applies each likelihood once and predicts between the actual acquisition epochs.'),
  takeaways: 'Log acquisition, arrival, frame, clock conversion, channel validity and reason for buffering, replay or discard.',
  sources: [timing, textbook('§§4.1–4.2, 6.2–6.3, pp. 45–52, 94–102')],
};

export const fusionArchitectures = {
  id: 'fusion-architectures',
  title: 'Choose where fusion takes place',
  summary: 'Compare raw, measurement-level and local-estimate fusion, including the risk of reusing correlated evidence.',
  outcome: 'Choose a fusion boundary for a civil sensor system and document what is shared, time-aligned and correlated.',
  minutes: 13,
  markdown: true,
  prerequisites: ['what-makes-measurements-distinct', 'measurement-timing'],
  figureAfter: 'Compare what crosses the boundary',
  intuition: 'Two survey stations can send raw frames, processed marker locations, or their own local cart estimates. Every choice changes the network load and what the receiver can know about errors.',
  concepts: [
    {
      title: 'Compare what crosses the boundary',
      text: 'Raw fusion combines sensor data before local feature extraction. It retains rich evidence at a cost in bandwidth and calibration effort. Measurement-level fusion sends processed observations with a model, epoch, frame, uncertainty and provenance. In a centralised estimator, one joint model combines those observations. Track-level fusion sends local estimates, sometimes called tracks, with covariance and state definitions. It saves bandwidth and permits local operation across communication gaps. It also hides parts of the local measurement history. A loosely coupled navigation system may fuse a position solution, while a tightly coupled design may consume individual ranging observations.',
    },
    {
      title: 'Trace shared priors and upstream inputs',
      text: 'Local estimates can share the same prior, process history, calibration reference or measurement stream. A delayed copy of a previous fused result can circulate back into the fusion centre. Combining these estimates as independent counts some evidence twice. Align frames and epochs first, then track cross-covariance when it is known, keep common information explicit, or pick a method designed for unknown correlation. If the original measurements and their dependence are available, the centralised formulation can handle them directly.',
    },
    {
      title: 'Combine estimates carefully when their errors may be related',
      text: String.raw`Covariance intersection blends local information using weights that sum to one. For two aligned estimates with positive definite and individually consistent covariances, its construction gives a conservative covariance bound when their cross-correlation is unknown.

$$
P_c^{-1}=\omega P_1^{-1}+(1-\omega)P_2^{-1},\qquad
\hat x_c=P_c[\omega P_1^{-1}\hat x_1+(1-\omega)P_2^{-1}\hat x_2].
$$

The blend weight $\omega$ lies between zero and one and is dimensionless. The subscripts 1 and 2 denote the local estimates, $c$ denotes the combined estimate, and each corresponding row of $\hat x$ uses the same state unit. Covariance entries use paired state units. Precision matrices have inverse paired units. Select the weight with a defined criterion, such as minimising the determinant of the combined covariance. An unresolved sensor bias or incompatible state definition still requires investigation.`,
    },
  ],
  examples: [{
    title: 'Compare identical track reports',
    text: String.raw`Two stations send the same 10 m rail position estimate and the same $4\,\mathrm{m^2}$ variance at 8 s. Assuming independence would give $1/(1/4+1/4)=2\,\mathrm{m^2}$ when the numerical precisions are expressed in $\mathrm{m^{-2}}$. If one report is a copy, it adds no evidence. Covariance intersection uses $(0.5)(0.25)+(0.5)(0.25)=0.25\,\mathrm{m^{-2}}$ and retains 10 m with $4\,\mathrm{m^2}$.`,
  }],
  questions: [
    { prompt: 'One station needs to keep estimating during a network outage. What should its reconnect packet identify?', answer: 'A local state estimate is useful while disconnected. At reconnect identify the state ordering, epoch, frame, covariance, source measurements or provenance, and the last shared prior or estimate. The receiver needs these to align the state and assess overlap before combining it.' },
    { prompt: 'Two aligned scalar estimates have variances 1 m² and 4 m². What variance does covariance intersection give at equal blend weights?', answer: 'It blends 1 and 0.25 in inverse square metres, giving 0.625 m⁻². Inversion gives 1.6 m². Optimising for smallest scalar variance with unknown correlation selects the better standalone variance of 1 m² at the endpoint.' },
  ],
  knowledgeCheck: check('architecture-check', 'Find repeated evidence', 'Two local trackers start with the same fused estimate and then process separate sensors. What should a centre assume about the track errors?', ['Their cross-correlation may be nonzero because they inherited common information.', 'Their errors are independent because the new observations come from different sensors.', 'Their errors have equal covariance because their starting estimate was the same.'], 0, 'A common prior can couple local track errors even if subsequent measurement errors are independent.'),
  takeaways: 'The interface contract needs enough provenance to distinguish independent evidence from repeated evidence.',
  sources: [intersection, textbook('§§3.2–3.3, 6.3, pp. 30–34, 96–102')],
};

export const measurementAssociation = {
  id: 'measurement-association',
  title: 'Decide which observation belongs to which object',
  summary: 'Rule out unlikely matches using the predicted uncertainty, then decide how to match the remaining readings to the objects.',
  outcome: 'Compare normalised innovations and choose a globally feasible assignment or a missed observation.',
  minutes: 14,
  markdown: true,
  prerequisites: ['fusion-architectures'],
  figureAfter: 'Resolve competing assignments together',
  intuition: 'Two luggage carts cross in a terminal. A camera returns two unlabelled detections. The state filter needs to decide which detection belongs to each cart before using it as evidence.',
  concepts: [
    {
      title: 'Gate in the observation space',
      text: String.raw`Measurement association matches observations to predicted objects. A **gate** rules out an observation–object pair when the reading is too far from that object’s prediction for the uncertainty you expect. For instance, a gap of 2 m is more suspicious with centimetre-scale uncertainty than with metre-scale uncertainty. Use predictions at the detection epoch in the observation frame. The squared Mahalanobis distance uses the predicted spread and correlation to measure residual size:

$$
d^2=\nu^{\mathsf T}S^{-1}\nu.
$$

Innovation $\nu$ has measurement units, $S$ has paired measurement units, and $d^2$ is dimensionless. In the correctly associated, linear Gaussian case with positive definite $S$, $d^2$ follows a chi-square distribution with degrees of freedom equal to the number of observed dimensions. A gate threshold trades rejection of true readings against admission of false candidates, called clutter. An in-gate candidate remains a hypothesis.`,
    },
    {
      title: 'Resolve competing assignments together',
      text: 'Nearest-neighbour association chooses the best available candidate for one object. Global nearest neighbour compares joint assignments subject to constraints such as at most one detection per object and one object per detection. Add an explicit no-observation option with a cost justified by missed detections and clutter. Squared distance is a convenient cost in a simple equal-covariance example. With unequal innovation covariances, a Gaussian likelihood also includes a normalisation term that penalises spread. Use comparable likelihoods and association priors when that distinction matters.',
    },
    {
      title: 'Keep ambiguity visible',
      text: 'When objects nearly cross, several assignments can be plausible. Probabilistic data association (PDA) weights alternative observations and the missed-observation hypothesis for a track. Joint probabilistic data association (JPDA) accounts for one-to-one competition when calculating probabilities across tracks. Mixing alternatives may reduce abrupt switches and also bring nearby estimates together. Separately evaluate identity switches or missed assignments. An accurate position estimate can still carry the wrong object identity.',
    },
  ],
  examples: [{
    title: 'Compare two feasible matches',
    text: 'On a shared rail at 6 s, predicted positions for A and B are 0 m and 3 m. Both innovation variances are 1 m². Observations are 2 m and 5 m. Squared distances for A are 4 and 25, and for B are 1 and 4. With the illustrative gate d² ≤ 9, A→5 m is excluded. The feasible two-match assignment A→2 m and B→5 m has cost 8. The independent nearest choice is 2 m for both carts. If a missed observation is allowed with a low enough cost, it must also be compared as a joint hypothesis.',
  }],
  questions: [
    { prompt: 'A candidate is 3 m from cart A with innovation variance 9 m², or 2 m from cart B with variance 1 m². Which normalised distance is smaller?', answer: 'A gives 9 m² / 9 m² = 1. B gives 4 m² / 1 m² = 4. A has the smaller normalised distance even though it is farther away. A full Gaussian comparison also accounts for unequal spreads and prior association probabilities.' },
    { prompt: 'All candidates fall outside a track’s gate. What does the estimator have evidence to do?', answer: 'Carry forward the prediction if the missed reading is uninformative under the policy. Record the missed association and consider whether the timing, covariance, motion and detection models explain the empty gate.' },
  ],
  knowledgeCheck: check('association-check', 'Resolve competing observations', 'Both carts prefer the same detection. What does a one-to-one global assignment enforce?', ['Update both carts with the preferred detection.', 'Reject every detection near either cart.', 'Assign the detection to at most one cart.'], 2, 'The joint assignment uses each detection at most once and can use a missed-observation option.'),
  takeaways: 'A gate controls plausible pairs. An assignment enforces joint constraints. A posterior uncertainty claim depends on how ambiguous associations were handled.',
  sources: [association, { label: 'Stone Soup, Joint probabilistic data association tutorial, Background', url: 'https://stonesoup.readthedocs.io/en/v1.9.1/auto_tutorials/08_JPDATutorial.html' }, textbook('§6.3, pp. 96–102')],
};
