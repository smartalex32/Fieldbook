import { sources } from './sources.js';

const math = String.raw;

export const determination = {
  id: 'orbit-determination',
  title: 'Orbit determination from measurements',
  summary: 'Connect timed tracking observations to an estimated initial state.',
  outcome: 'Form a weighted orbit fit and diagnose poor observation geometry.',
  minutes: 14,
  markdown: true,
  prerequisites: ['ground-tracks-and-visibility', 'propagation-methods'],
  figureAfter: 'Make a prediction for each measurement',
  concepts: [
    { title: 'Make a prediction for each measurement', text: 'Orbit determination (OD) estimates a state from observations. A civil station may supply range, range rate or angles. An onboard navigation receiver can supply timed position observations with its own frame, biases and uncertainty. Propagate a trial initial state to each measurement epoch and transform to the observation frame. The measurement model maps that state into the observed quantity. Include light-time, clock, media and station corrections where the measurement definition and accuracy demand them.' },
    { title: 'Adjust a trial state using residuals', text: 'A residual is an observation minus its prediction. A positive range residual means the trial orbit predicted too short a range at that epoch. Perturb each candidate initial-state component and repeat the prediction to see which changes reduce the residual. With several observations, weight combinations of residuals using their uncertainty. An observation with a smaller independent standard deviation contributes more weight.',
      details: math`For trial epoch state $\mathbf x_0$, the residual is $\mathbf r_j=\mathbf y_j-h_j(\mathbf x_0)$. Stack residuals and minimise $\mathbf r^T R^{-1}\mathbf r$, where $R$ is the measurement-error covariance in squared or cross-product observation units. The sensitivity matrix $H=\partial h/\partial \mathbf x_0$ includes propagation and measurement derivatives. Minimise the norm of $R^{-1/2}(\mathbf r-H\delta\mathbf x_0)$ in the linear approximation. Multiplying by $R^{-1/2}$ expresses residuals in uncertainty-scaled coordinates. A QR factorisation solves the least-squares step, and nonlinear geometry may require repeated steps.` },
    { title: 'Separate observability from fit quality', text: 'A single range constrains distance to the station but leaves a sphere of candidate positions. Multiple epochs and diverse viewing directions help separate state components from each other and from clock and drag parameters. Inspect weak singular directions and correlations. A sequential estimator can predict and update with measurements as they arrive. Its process uncertainty must represent unmodelled evolution at a scale defensible for the application.' },
  ],
  examples: [
    { title: 'Translate a range residual into one state correction', text: 'At one measurement epoch, a trial orbit places the spacecraft 600 km east and 800 km up from the station in a local plane. Its geometric range is √(600² + 800²) = 1000 km. The observation is 1000.012 km, so the residual is +12 m. Hold the east component fixed for this exercise. A 1 m change in the up component changes range by approximately 800/1000 = 0.8 m. Increase the trial up component by 12/0.8 = 15 m, then predict the range again. Fixing one component makes this update possible. A single range does not identify both components.' },
    { title: 'Weight two independent along-track checks', text: math`For a scalar correction $x$ observed directly by offsets $+30$ m and $-10$ m with standard deviations 10 m and 20 m, use weights 0.01 and 0.0025 m⁻². Their weighted mean is $(0.30-0.025)/0.0125=22$ m. The formal standard deviation is $1/\sqrt{0.0125}=8.94$ m, assuming independent unbiased noise and a correct scalar model.` },
  ],
  questions: [{ prompt: 'Doubling every observation weight leaves the estimated state unchanged in an unregularised fit. What happens to formal parameter standard deviations under that noise model?', answer: 'They shrink by 1/√2, because the covariance scales with the inverse information. The fit residuals provide an independent check of whether the changed noise assumption is plausible.' }],
  takeaways: 'Trace how measurement type, time, geometry and noise contribute to each estimated degree of freedom.',
  sources: [sources.covariance, sources.estimation],
};

export const validation = {
  id: 'uncertainty-and-validation',
  title: 'Orbit uncertainty and validation evidence',
  summary: 'Carry covariance to prediction time and test residuals and independent orbit errors.',
  outcome: 'Design a validation comparison for an orbit prediction and its uncertainty.',
  minutes: 14,
  markdown: true,
  prerequisites: ['orbit-determination'],
  concepts: [
    { title: 'Carry a covariance with its frame and epoch', text: math`The state transition matrix $\Phi=\partial\mathbf x(t)/\partial\mathbf x(t_0)$ maps small initial state errors forward. With independent accumulated process uncertainty $Q$, the local covariance is $P(t)\approx\Phi P_0\Phi^T+Q$. Entries have the product of the two component units. For a frame change use the full state Jacobian $J$ so $P'=JPJ^T$, including velocity coupling in rotating frames. This is a local, linearised uncertainty model.` },
    { title: 'Describe prediction errors in meaningful directions', text: 'In the local radial, along-track and cross-track (RTN) basis, radial points along position, cross-track along angular momentum, and along-track along cross-track crossed with radial. The along-track axis is locally transverse and can differ from the velocity direction. A semimajor-axis bias shifts mean motion and can make a growing along-track error. Name the basis, reference trajectory, and elapsed time when reporting errors.' },
    { title: 'Distinguish verification, fit and validation', text: 'Use analytical states, round trips and convergence to verify code. Inspect weighted residuals for bias, serial dependence and unexpected scatter to assess the fit. For validation, hold out a time arc or use an independent ephemeris and compare position, velocity or access times at agreed epochs. Include reference uncertainty. One comparison demonstrates error on that arc. Assess interval coverage across suitable independent cases to check statistical calibration.' },
  ],
  examples: [{ title: 'A simple along-track extrapolation', text: math`Assume a local constant-velocity error model over 600 s with independent along-track uncertainties $\sigma_s=20$ m and $\sigma_v=0.10$ m/s, and zero process noise. Then $\sigma_{s(t)}=\sqrt{20^2+(600\times0.10)^2}\approx63.2$ m. Real orbital coupling and initial cross-covariance change this approximation.` }],
  questions: [{ prompt: 'A fit has small residuals over one ground pass, but a held-out pass shows a growing range error. What does this tell you?', answer: 'Agreement during the fit leaves uncertainty about prediction. Inspect weak states, timing or force-model errors and compare held-out errors across several geometries and forecast spans.' }],
  takeaways: 'Publish a covariance convention and a prediction-use case, with reference errors and test scope.',
  sources: [sources.covariance, sources.estimation],
};

export const orekit = {
  id: 'orekit-workflow',
  title: 'Reproduce an orbit workflow with Orekit',
  summary: 'Run a pinned two-body comparison and prepare a dated extension for civil station prediction.',
  outcome: 'Reproduce a numerical benchmark with a named frame, epoch, data and solver configuration.',
  minutes: 20,
  markdown: true,
  prerequisites: ['uncertainty-and-validation', 'tle-and-sgp4', 'space-environment'],
  concepts: [
    { title: 'Start with a reproducible benchmark', text: 'Open the course Sources page and follow **Orekit Java workflow**. It pins the Java library and dependencies, constructs a synthetic Cartesian state with a named GCRF epoch, and propagates the same initial state using Kepler and a Dormand–Prince numerical integrator. A two-body quarter-period prediction has an analytical position and velocity. Compare both outputs at the same instant in metres and metres per second.' },
    { title: 'Add Earth data and a station', text: 'Register a fixed Orekit data snapshot before loading UTC or Earth orientation. Record the snapshot identifier, leap-second and EOP coverage, and whether you include tidal EOP corrections. Add an ellipsoid and a topocentric site, then use an elevation event detector to predict the beginning and end of geometric access. Increase fidelity one source of acceleration at a time while keeping output cadence and initial state fixed.' },
    { title: 'Extend to mean elements or measurements', text: 'For TLE input, use the TLE-specific propagator and its TEME frame. For orbit fitting, give a least-squares estimator a propagator builder with the intended force parameters and observations with dates, weights and station definitions. Save the raw observations, model configuration, fitted state, covariance and held-out residuals. The workflow gives concrete Orekit entry points and a test order for each path.' },
  ],
  examples: [{ title: 'Reproduce a quarter-period rotation', text: 'With 7000 km circular radius, the elapsed time is about 1457.1 s. Starting on +x with velocity along +y gives a final position near (0, 7000, 0) km and velocity near (−7.546, 0, 0) km/s. Compare the numerical error magnitude to the 0.10 m smoke-test tolerance and repeat with tighter settings.' }],
  questions: [{ prompt: 'The Cartesian benchmark passes but a station event run silently falls back to missing or extrapolated EOP data. Which result is affected?', answer: 'The dated terrestrial prediction lacks its intended orientation inputs. Check leap-second and EOP coverage and the ITRF configuration. The two-body GCRF benchmark has no terrestrial frame conversion.' }],
  takeaways: 'Record the Orekit version, data snapshot, frame and time conventions, force models, solver settings and reference evidence together.',
  sources: [sources.orekit, sources.changes, sources.frames, sources.forces, sources.estimation],
};
