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
  lab: 'motion-prediction',
  labPrompt: 'The lab opens at 2 s, the time gap of the worked example. Check the variance of 2 m². Then set the velocity spread to zero and play again. Does the position still become less certain? Last, add a random push.',
  labModelNote: 'Velocity stays constant apart from the random push, which is one unknown acceleration held for the whole gap.',
  conceptFigures: {
    'Build the transition for the actual time gap': 'speed-times-gap',
    'Carry old uncertainty forward and include new disturbance': ['spread-from-speed', 'joint-shear'],
    'Carry the posterior forward': ['bay-to-bay', 'which-readings'],
  },
  concepts: [
    {
      title: 'Build the transition for the actual time gap',
      text: String.raw`The transition describes how the state evolves without a new observation. A constant-velocity model assumes that the velocity does not change during the step. The new position is the old one plus velocity times the elapsed time:

$$
x_k=F x_{k-1}+w_k,\qquad
x=\begin{bmatrix}p\\v\end{bmatrix},\qquad
F=\begin{bmatrix}1&\Delta t\\0&1\end{bmatrix}.
$$

State $x$ holds signed position $p$ (m) and velocity $v$ (m/s). The step duration $\Delta t$ is in seconds. The upper-right entry of $F$ is in seconds, because it turns a velocity into a distance.

The process disturbance $w_k$ stands for motion that the model leaves out, such as a small push. Its components are in m and m/s.

Work out $F$ again for each time gap. A known command, such as a planned acceleration, can be added to the prediction.`,
    },
    {
      title: 'Carry old uncertainty forward and include new disturbance',
      text: String.raw`Let $P^+$ be the covariance after the previous correction. Assume that the disturbance averages to zero and does not depend on the previous error. The next predicted covariance is

$$
P^-=F P^+F^{\mathsf T}+Q.
$$

Both $P$ and the disturbance covariance $Q$ use paired state units (for example $\mathrm{m^2}$ for position and $\mathrm{m^2/s}$ for the cross term).

For one independent zero-mean acceleration draw constant over the step, $G=[\Delta t^2/2,\ \Delta t]^{\mathsf T}$ turns the acceleration (m/s²) into changes of position and velocity. Then $Q=\sigma_a^2 GG^{\mathsf T}$, with $\sigma_a$ in m/s².

If the pushes instead change all the time during the gap, the variance grows with time in a different way. Choose the model before choosing a covariance and re-evaluate it when changing the update interval.`,
    },
    {
      title: 'Carry the posterior forward',
      text: 'A recursive estimator keeps a summary of past evidence, then predicts and corrects.\n\nThis works under a **Markov model**: once you know the previous state, older states tell you nothing more about the next one. In a discrete example, sum each previous state probability times the chance of going from it to the candidate next state. This is total probability. In a continuous example use an integral.\n\nThen multiply by the likelihood of the next reading and divide by the total, as before. With missing data, carry forward the prediction if absence itself gives no evidence.\n\n**Filtering** estimates the current state from the readings so far. **Prediction** estimates a future state. **Smoothing** goes back and improves a past state with later readings.',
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
  intuition: 'Return to the 12 m marker reading from [Combine a prior and a likelihood](#course/sensor-fusion-state-estimation/bayesian-estimation). This time, start at the preceding epoch and calculate the prediction before combining the evidence.',
  lab: 'kalman-correction',
  labPrompt: 'Check the worked example: a gain of 1/3 moves the estimate to 10 m. Raise the reading spread and watch the solid arrow shrink. Then set the link to velocity to zero. What happens to the velocity correction?',
  labModelNote: 'This is one update at one moment. The predicted velocity is 2 m/s with a variance of 0.25 m²/s². A spread of 2 m is a variance of 4 m².',
  conceptFigures: {
    'Predict and correct with one position number': 'one-number-cycle',
    'Predict the reading and its spread': 'innovation-spread',
    'Map the innovation into a correction': ['gain-curve', 'velocity-learns'],
    'Update the covariance and keep the next epoch honest': 'what-is-left',
  },
  concepts: [
    {
      title: 'Predict and correct with one position number',
      text: String.raw`At the preceding epoch the estimate was 7 m with variance 1 m². The distance measured by the wheels is +2 m with independent error variance 1 m². Predict position $7+2=9$ m and add the independent variances to obtain $P^-=1+1=2$ m². The marker reading at the new epoch is 12 m with independent noise variance $R=4$ m².

The **residual** before correction is measured minus predicted position, $12-9=3$ m. The **gain** is the fraction of that difference you apply: $2/(2+4)=1/3$. Correct position to $9+(1/3)3=10$ m. Here **uncertainty** is tracked as variance. The new position variance is $(1-1/3)2=4/3$ m², the same as the Gaussian precision calculation in the earlier lesson.

Keep that smaller variance for the next prediction, when motion may add uncertainty again.`,
    },
    {
      title: 'Predict the reading and its spread',
      text: String.raw`The **Kalman filter** (KF) repeats this predict-and-correct cycle for several quantities at once. It gives the exact Gaussian posterior when the motion and the sensors are linear, and when the starting error and all noises are independent and Gaussian with an average of zero.

At one epoch, predict the reading and subtract it from the observation. This difference before the correction is the **innovation**.

$$
\nu=z-H\hat x^-,\qquad S=HP^-H^{\mathsf T}+R.
$$

The measurement $z$ and innovation $\nu$ share observation units. The linear map $H$ converts state units into those units. Predicted state $\hat x^-$ has state units, predicted covariance $P^-$ has products of state units, and innovation covariance $S$ and observation noise covariance $R$ have products of observation units.

The expected innovation is zero under the model. Its covariance includes both uncertainty in the predicted state and new sensor noise.`,
    },
    {
      title: 'Map the innovation into a correction',
      text: String.raw`The **Kalman gain** tells you how much a difference between a prediction and a reading moves each estimated quantity. In the scalar example it is one third, so a 3 m difference moves the position by 1 m. For several quantities, the same idea uses matrices:

$$
K=P^-H^{\mathsf T}S^{-1},\qquad \hat x^+=\hat x^-+K\nu.
$$

The gain $K$ has units of state component per observation component, so the correction is in state units.

A position observation can correct velocity if prediction made their errors covary. Under a scalar direct measurement, the gain is predicted variance divided by predicted plus measurement variance. As measurement noise grows, the scalar gain approaches zero. As measurement noise tends to zero with nonzero predicted variance, the gain tends to one.`,
    },
    {
      title: 'Update the covariance and keep the next epoch honest',
      text: String.raw`The new uncertainty has two parts: what is left of the prediction error, and what the sensor error adds. The **Joseph covariance update** writes them as a sum.

$$
P^+=(I-KH)P^-(I-KH)^{\mathsf T}+KRK^{\mathsf T}.
$$

Here $I$ is the identity matrix, which changes nothing. In exact arithmetic with the best gain, this agrees with the shorter $P^+=(I-KH)P^-$. A computer rounds its numbers, and the longer form is less likely to end up with a negative variance.

A small $P^+$ only reflects the assumptions and data supplied. Choose $Q$ and $R$ from the physical causes of error, then check them on runs that you did not use for tuning.`,
    },
  ],
  examples: [{
    title: 'Update a predicted position',
    text: String.raw`The previous lesson started from 5 m at 10 s and predicted 9 m with $P^-=2\,\mathrm{m^2}$ at 12 s. Those are the same two numbers as from the 7 m start above. Observe 12 m with $R=4\,\mathrm{m^2}$ using $H=1$. Then $\nu=3\,\mathrm m$, $S=6\,\mathrm{m^2}$ and $K=2/6=1/3$. The filtered result is $9\,\mathrm m+(1/3)(3\,\mathrm m)=10\,\mathrm m$, with $P^+=(1-1/3)2\,\mathrm{m^2}=1.33\,\mathrm{m^2}$. With the $0.50\,\mathrm{m^2/s}$ position–velocity covariance from the prediction example, the velocity correction is $(0.50\,\mathrm{m^2/s}/6\,\mathrm{m^2})(3\,\mathrm m)=0.25\,\mathrm{m/s}$.`,
  }],
  questions: [
    { prompt: 'A museum cart starts at 4 m with variance 1 m². The wheels add 2 m with independent variance 2 m². An independent position reading is 10 m with variance 1 m². Predict and correct the position and variance.', answer: 'Predict 6 m with variance 3 m². The residual is 4 m and its variance is 4 m². The gain is 3/4. Correct to 6 + (3/4) × 4 = 9 m with variance (1 − 3/4) × 3 = 0.75 m².' },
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
  intuition: 'The camera exposes at 5.0 s and sends its result at 5.4 s. The estimator already processed a wheel reading at 5.2 s. Correcting the 5.4 s state with that old camera reading would mix physical epochs.',
  lab: 'cart-trajectory',
  labOptions: { initialEpoch: 9, initialOutage: true },
  labPrompt: 'Step from 9 s to 15 s with the outage on and compare the two ellipses. Which filter keeps a smaller one, and why? Then step to 16 s, when a position reading, called a fix, returns.',
  labModelNote: 'Fixes are missing from 10 s to 15 s, both included. Velocity readings arrive every 2 s. All readings arrive at once and in order. The filters assume straight motion, but the cart really turns from 9 s to 15 s.',
  conceptFigures: {
    'Distinguish acquisition and arrival': ['stale-as-fresh', 'offset-and-skew'],
    'Predict at each event and update the available channels': 'event-order',
    'Make late data a deliberate policy': 'replay-late-fix',
  },
  concepts: [
    {
      title: 'Distinguish acquisition and arrival',
      text: '**Acquisition time** is when the sensor took the reading. **Arrival time** is when the computer received it.\n\nA **clock offset** is the difference between two clocks at the same instant. **Clock skew** means that one clock runs faster than the other. Convert timestamps to a common time base using a measured clock relationship.\n\nRecord timestamp meaning, including whether an exposure represents its start, midpoint or end. A constant offset in time can look like a spatial bias during motion.\n\nYou can also estimate a delay by sliding one signal along another until they match. Treat that as supporting evidence, because a slow sensor or a repeating pattern can give the same result.',
    },
    {
      title: 'Predict at each event and update the available channels',
      text: 'Sort the readings by the time they were taken. For each one, predict across the elapsed seconds, use the pose for that instant, and correct with the readings that are present. Use only the covariance rows and columns that belong to them.\n\nIndependent readings taken at the same instant can be applied one after another or all together, and the result is the same. If their errors depend on each other, use one joint covariance.\n\nDuring a **dropout**, when a sensor sends nothing, keep predicting and use the other sensors. A prediction-only interval can expand or reshape uncertainty.\n\nSometimes a missing reading is itself a clue. If the camera cannot see one part of the track, silence suggests that the cart is there.',
    },
    {
      title: 'Make late data a deliberate policy',
      text: 'An **out-of-sequence measurement** arrives after the filter has already used a newer one. One answer is a short **buffer**: wait a fixed time before publishing, so that late readings can still take their place.\n\nAnother is **replay**. Go back to a saved estimate from before the late reading, insert the reading at its proper time, and repeat the later steps. Repeat any decisions that depended on the estimate too.\n\nA system that is short of time or memory can discard readings older than a stated limit and count how many it loses.\n\nIdentify duplicate records before updating. Record both the estimate epoch and the output publication time so consumers can assess age.',
    },
  ],
  examples: [{
    title: 'Replay a delayed position fix',
    text: 'A camera position reading, called a fix, is acquired at 5.0 s and arrives after a wheel update at 5.2 s. Restore an estimate preceding the 5.0 s update, predict to 5.0 s, apply the camera fix, then predict 0.2 s to the 5.2 s wheel update and apply it once. At a constant speed of 3 m/s, treating the 5.0 s reading as acquired at 5.4 s would compare it to a position 1.2 m farther along the track.',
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
  lab: 'shared-evidence',
  labPrompt: 'Compare the claimed spread with the real one. Then raise the shared spread to 6 m, so that the shared estimate carries almost no information. Do the two agree now? Set the shared spread back to 1.5 m. Move the blend weight to 0, then to 1. Whose ellipse does covariance intersection copy each time?',
  labModelNote: 'Each station’s own sensor is independent of the other. Only the shared estimate links them. In practice the amount shared is often unknown.',
  conceptFigures: {
    'Trace shared priors and upstream inputs': 'evidence-loop',
    'Combine estimates carefully when their errors may be related': ['covariance-intersection', 'copy-not-new'],
  },
  concepts: [
    {
      title: 'Compare what crosses the boundary',
      text: '**Raw fusion** sends the sensor data itself, before anything is picked out of it. It keeps the most evidence, but it needs a fast link and careful calibration.\n\nMeasurement-level fusion sends processed observations, each with its model, epoch, frame, uncertainty and **provenance**, a record of where it came from. In a centralised estimator, one joint model combines those observations.\n\nTrack-level fusion sends local estimates, sometimes called tracks, with covariance and state definitions. It needs little bandwidth, and each station can continue when the link fails. It also hides which readings went into each estimate.\n\nA loosely coupled navigation system may fuse a position solution, while a tightly coupled design may consume individual ranging observations.',
    },
    {
      title: 'Trace shared priors and upstream inputs',
      text: 'Local estimates can share the same prior, process history, calibration reference or measurement stream. A delayed copy of a previous fused result can circulate back into the fusion centre.\n\nCombining these estimates as independent counts some evidence twice.\n\nAlign frames and epochs first, then track cross-covariance when it is known, keep common information explicit, or pick a method designed for unknown correlation. If the original measurements and their dependence are available, the centralised formulation can handle them directly.',
    },
    {
      title: 'Combine estimates carefully when their errors may be related',
      text: String.raw`Covariance intersection blends local information using weights that sum to one. If each estimate reports its own uncertainty honestly, the blend does not claim too much, even when nobody knows how the two errors are linked.

$$
P_c^{-1}=\omega P_1^{-1}+(1-\omega)P_2^{-1},\qquad
\hat x_c=P_c[\omega P_1^{-1}\hat x_1+(1-\omega)P_2^{-1}\hat x_2].
$$

The blend weight $\omega$ lies between zero and one and is dimensionless. The subscripts 1 and 2 denote the local estimates, $c$ denotes the combined estimate, and each corresponding row of $\hat x$ uses the same state unit. Covariance entries use paired state units. Precision matrices have inverse paired units.

Select the weight with a defined criterion, such as the smallest ellipse area, which means the smallest determinant of $P_c$. An unresolved sensor bias or incompatible state definition still requires investigation.`,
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
  lab: 'match-readings',
  labPrompt: 'Let each cart choose alone and find the conflict. Then let them decide together. Next, move reading 2 to −2 m. Does the best match change? Raise the spread of cart A and see its gate grow.',
  labModelNote: 'Leaving a cart without a reading costs 9, the same as the gate. A real system sets this cost from its rates of missed and false readings.',
  conceptFigures: {
    'Gate in the observation space': ['gate-by-spread', 'empty-gate'],
    'Keep ambiguity visible': ['crossing-carts', 'blended-matches'],
  },
  concepts: [
    {
      title: 'Gate in the observation space',
      text: String.raw`Measurement association matches observations to predicted objects. A **gate** rules out an observation–object pair when the reading is too far from that object’s prediction for the uncertainty you expect.

For instance, a gap of 2 m is more suspicious with centimetre-scale uncertainty than with metre-scale uncertainty. Use predictions at the detection epoch in the observation frame. The **squared Mahalanobis distance** counts how far away the reading is in units of the expected spread:

$$
d^2=\nu^{\mathsf T}S^{-1}\nu.
$$

Innovation $\nu$ has measurement units, $S$ has paired measurement units, and $d^2$ is dimensionless. For a correct match in a linear Gaussian model, $d^2$ follows a chi-square distribution. Its degrees of freedom are the number of quantities the sensor reports.

A narrow gate rejects some true readings. A wide gate lets in false ones, called **clutter**. A reading inside the gate is only a possible match.`,
    },
    {
      title: 'Resolve competing assignments together',
      text: 'Nearest-neighbour association chooses the best available candidate for one object.\n\n**Global nearest neighbour** compares complete sets of matches. In each set, a detection belongs to at most one object, and an object gets at most one detection. Also allow an object to get no reading, with a cost based on how often detections are missed or false.\n\nSquared distance is a convenient cost in a simple equal-covariance example. When the spreads differ, squared distance alone favours the object with the vaguest prediction. A full Gaussian likelihood corrects this with a term that penalises a large spread.',
    },
    {
      title: 'Keep ambiguity visible',
      text: 'When objects nearly cross, several assignments can be plausible. **Probabilistic data association** (PDA) does not pick one. It weights every plausible reading, and the chance that the object was missed.\n\n**Joint probabilistic data association** (JPDA) does this for all objects together, so that one reading cannot fully belong to two of them.\n\nMixing the alternatives can prevent sudden switches, but it can also pull two nearby estimates together. Count identity switches and missed matches separately from position error. An accurate position estimate can still carry the wrong object identity.',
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
