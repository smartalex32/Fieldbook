import { sources } from './sources.js';

const math = String.raw;

export const determination = {
  id: 'orbit-determination',
  title: 'Orbit determination from measurements',
  relevance: 'Before a multi-parameter fit, use [Fit a state with weighted residuals](#course/sensor-fusion-state-estimation/weighted-least-squares) or bring equivalent least-squares skills.',
  summary: 'Connect timed tracking observations to an estimated initial state.',
  outcome: 'Form a weighted orbit fit and diagnose poor observation geometry.',
  minutes: 14,
  markdown: true,
  prerequisites: ['how-we-know-an-orbit', 'ground-tracks-and-visibility', 'propagation-methods'],
  intuition: 'A distance reading is 12 metres longer than predicted. If we know how far east the craft is, how much higher could it be?',
  figureAfter: 'Make a prediction for each measurement',
  conceptFigures: { 'Adjust a trial state using residuals': 'weighted-points', 'Separate observability from fit quality': 'row-lines' },
  concepts: [
    { title: 'Make a prediction for each measurement', text: math`The residual is what we measured minus what we predicted. A positive range residual means the prediction was too short. At 600 km east and 800 km up the predicted range is 1000 km. A reading of 1000.012 km gives +12 m.

Orbit determination estimates the starting state. Follow a trial orbit to each observation time, change to the observer’s frame and calculate what the instrument should read. A station might measure range, its rate of change or a direction. A receiver on the craft might supply position. Allow for signal travel time, clock errors, the atmosphere and station coordinates where they matter.` },
    { title: 'Adjust a trial state using residuals', text: math`Try changing one starting coordinate at a time. Which changes bring the prediction closer? For independent readings give a tighter reading more weight. A standard deviation describes the typical spread. Halve that spread and the weight, one divided by its square, grows fourfold.

For two offsets of +30 m and −10 m with spreads of 10 m and 20 m, the weighted mean is (4 × 30 − 10) ÷ 5 = 22 m.`,
      derivation: math`For a trial state $\mathbf x_0$, observation $\mathbf y_j$ and prediction $h_j(\mathbf x_0)$ at reading $j$, form $\mathbf r_j=\mathbf y_j-h_j(\mathbf x_0)$. Stack the predictions in $h$ and residuals in $\mathbf r$. The covariance matrix $R$ records measurement variances and how errors vary together. Minimise $\mathbf r^T R^{-1}\mathbf r$, where $T$ means transpose.

The sensitivity matrix $H=\partial h/\partial \mathbf x_0$ gives the change in each prediction per small change in the starting state. Find the correction $\delta\mathbf x_0$ that makes the length of $R^{-1/2}(\mathbf r-H\delta\mathbf x_0)$ smallest. The first factor scales the errors by their uncertainty. A matrix method called QR factorisation, which splits the matrix into perpendicular directions and a triangular array, solves this least-squares problem. Repeat when the sensitivities change significantly after the correction.` },
    { title: 'Separate observability from fit quality', text: math`Observability asks which changes the instruments can detect. One distance can fit many positions. Try two viewing directions instead. Let $\delta e$ and $\delta u$ be small corrections east and up, in metres. Each equation describes one reading.

$$0.6\delta e+0.8\delta u=12$$

$$-0.8\delta e+0.6\delta u=4$$

The lines cross at 4 m east and 12 m up. Nearly parallel lines would leave one direction poorly determined. Check for combinations of position, clock and drag errors that barely change the readings. If updating one reading at a time, allow for uncertainty that builds up between readings.` },
  ],
  examples: [
    { title: 'Translate a range residual into one state correction', text: 'At one measurement epoch, a trial orbit places the spacecraft 600 km east and 800 km up from the station in a local plane. Its geometric range is √(600² + 800²) = 1000 km. The observation is 1000.012 km, so the residual is +12 m. Hold the east component fixed for this exercise. A 1 m change in the up component changes range by approximately 800/1000 = 0.8 m. Increase the trial up component by 12/0.8 = 15 m, then predict the range again. Fixing one component makes this update possible. A single range does not identify both components.' },
    { title: 'Compare repeated and independent viewing directions', text: math`Keep only east and up position corrections $(\delta e,\delta u)$ in metres. Near the 600 km east, 800 km up geometry, the sensitivity row is $(0.6,0.8)$ metres of range change per metre of state change. Two passes with essentially this same row and residuals +12 and +10 m constrain the same combination $0.6\delta e+0.8\delta u$. In the identical-row approximation equal weights fit that combination to 11 m. Giving the second reading four times the weight moves the fit to $(12+4\times10)/5=10.4$ m, but still leaves the perpendicular combination free. If the directions were only nearly identical, that perpendicular combination would be weakly constrained.

Now take two different directions, $(0.6,0.8)$ with a +12 m residual and $(-0.8,0.6)$ with a +4 m residual. These rows are perpendicular and each has unit length. Multiply 12 and 4 by the respective row vectors and add to get $(4,12)$ m. Both row products recover their residuals. In this two-row example the weights cannot change a correction that satisfies both exactly. With additional readings, weights can trade off their residuals. Diversity of viewing directions lets those weights inform both position components.` },
    { title: 'Weight two independent along-track checks', text: math`For a scalar correction $x$ observed directly by offsets $+30$ m and $-10$ m with standard deviations 10 m and 20 m, use weights 0.01 and 0.0025 m⁻². Their weighted mean is $(0.30-0.025)/0.0125=22$ m. The formal standard deviation is $1/\sqrt{0.0125}=8.94$ m, assuming independent unbiased noise and a correct scalar model.` },
  ],
  lab: 'range-fit',
  labPrompt: 'Hold east fixed. Change the range residual from +12 to −12 m. Which way does the height correction move? Find the point where no correction is needed.',
  labModelNote: 'Only height can change here. The lab uses a straight-line approximation near 600 km east and 800 km up. It applies only to small corrections.',
  questions: [
    { prompt: 'Two ground observations have sensitivity rows (1, 0) and (0, 1) and residuals +5 m and −3 m. What position correction can they recover?', answer: 'The independent rows constrain separate coordinates. The correction is (+5 m east, −3 m up).' },
    { prompt: 'If both ground observations have sensitivity row (1, 0), what component is unobservable?', answer: 'The up correction is unobservable. Weights can reconcile differing east residuals but add no sensitivity to up.' }, { prompt: 'Doubling every observation weight leaves the estimated state unchanged in a fit that uses only the readings. What happens to formal parameter standard deviations under that noise model?', answer: 'They shrink by 1/√2, because doubling every weight halves each variance. The fit residuals provide an independent check of whether the changed noise assumption is plausible.' },
  ],
  takeaways: 'Trace how measurement type, time, geometry and noise contribute to each estimated degree of freedom.',
  sources: [sources.covariance, sources.estimation],
};

export const validation = {
  id: 'uncertainty-and-validation',
  title: 'Orbit uncertainty and validation evidence',
  summary: 'Estimate how uncertainty in the starting state grows over time. Check how the prediction agrees with both fitted and independent observations.',
  outcome: 'Design a validation comparison for an orbit prediction and its uncertainty.',
  minutes: 14,
  markdown: true,
  prerequisites: ['orbit-determination'],
  relevance: 'For a step-by-step covariance product and local linearisation, see [Move uncertainty with the estimate](#course/sensor-fusion-state-estimation/covariance-and-ellipses).',
  intuition: 'A small speed error can put a bus minutes behind schedule. How does uncertainty in a satellite prediction grow with time?',
  figureAfter: 'Propagate a single along-track error first',
  mainFigure: 'spread-fan',
  conceptFigures: { 'Carry a covariance with its frame and epoch': 'variance-legs', 'Distinguish verification, fit and validation': 'validation-strip' },
  concepts: [
    { title: 'Propagate a single along-track error first', text: math`The symbol $\delta$ marks an error. Start with a speed error of 0.1 m/s. First ignore curvature. The straight-line estimate gives a 60 m lead after 600 seconds.

That estimate works only for the first few minutes. Start on a circle of radius 7000 km. At 200 s the estimate of 20 m is close to the two-body result of 19.4 m. By 600 s it already overstates the lead, 60 m against about 44 m. The extra speed raises the path. The craft slows and eventually falls behind. After one lap of the reference circle it trails by about 1.7 km.

Write $s$ for distance along the orbit, $t$ for elapsed seconds, $\delta s_0$ for the initial position error and $\delta v_0$ for the initial speed error. Over a short interval with constant speed error,

$$\delta s(t)=\delta s_0+t\delta v_0.$$

The symbol $\sigma$ describes typical spread, measured by standard deviation. Independent errors tell us nothing about one another. For independent starting errors, add the variances, the squares of the spreads. In the straight-line estimate, a 20 m position spread and 60 m from speed give 400 + 3600 = 4000 m². Its square root is 63.25 m.` },
    { title: 'Carry a covariance with its frame and epoch', text: math`A covariance matrix records the variance of each quantity and how pairs of errors vary together. A positive speed error might, for instance, tend to occur with a positive position error. Then the independent calculation would miss part of the spread. Give the frame, units and time for the matrix.`,
      derivation: math`The state transition matrix $\Phi=\partial\mathbf x(t)/\partial\mathbf x(t_0)$ tells how a small error in state $\mathbf x$ at starting time $t_0$ affects the state at time $t$. Begin with covariance $P_0$. Add the covariance $Q$ of independent uncertainty accumulated after the start. With $T$ denoting transpose, the new covariance is

$$P(t)\approx\Phi P_0\Phi^T+Q.$$

Each entry has the product of its two component units. For a change of frame, the Jacobian $J$ gives the sensitivity of the new state to the old one. Transform the covariance by $P'=JPJ^T$. Include the effect of rotating axes on velocity. This approximation assumes small errors.` },
    { title: 'Describe prediction errors in meaningful directions', text: 'Give errors in three local directions. Radial (R) points out from Earth. Cross-track (N) points along the orbit normal. Take the cross product of N with R to get the transverse or along-track direction (T). This can differ from the direction of travel when the craft is climbing. An error in semimajor axis changes the orbital rate, so the along-track error can grow over time. Report the axes, reference path and elapsed time.' },
    { title: 'Distinguish verification, fit and validation', text: math`Verification checks the calculation against known answers, round trips and smaller steps. To judge the fit, look for a steady bias, errors that follow one another or unexpected scatter in the residuals.

Validation uses independent evidence. In a separate test of a different forecast, suppose the fit ends at 600 seconds. At 1200 seconds we predict a displacement of 100 m and observe 112 m. That is a +12 m residual on one forecast. Include the reference uncertainty and repeat across many cases to check how often the actual errors fall inside the predicted bounds.` },
  ],
  examples: [{ title: 'A straight-line estimate of spread', text: math`Assume a local constant-velocity error model over 600 s with independent along-track uncertainties $\sigma_s=20$ m and $\sigma_v=0.10$ m/s, and zero process noise. Then $\sigma_{s(t)}=\sqrt{20^2+(600\times0.10)^2}\approx63.25$ m. This is the spread in a straight-line model. A curved path changes how speed errors affect position.` }],
  lab: 'drift-spread',
  labPrompt: 'Move the prediction from now to 600 s. In the straight-line model, at what time does the contribution from speed catch up with that from the initial position?',
  labModelNote: 'The top plot combines independent spreads of 20 m and 0.1 m/s on a straight line. The lower plot compares a single +0.1 m/s error with and without orbital curvature. At 600 s the lead is about 44 m instead of 60 m. The extra speed raises the orbit. After one reference lap the craft is about 1.7 km behind.',
  questions: [{ prompt: 'A fit has small residuals over one ground pass, but a held-out pass shows a growing range error. What does this tell you?', answer: 'Agreement during the fit leaves uncertainty about prediction. Inspect weak states, timing or force-model errors and compare held-out errors across several geometries and forecast spans.' }],
  takeaways: 'Give the frame and time of the covariance. Test the forecast over the time span that matters to the observer.',
  sources: [sources.covariance, sources.estimation],
};

export const orekit = {
  id: 'orekit-workflow',
  title: 'Reproduce an orbit workflow with Orekit',
  summary: 'Run a repeatable two-body prediction with a fixed software version, then gather the dated Earth data needed to predict a civil station pass.',
  outcome: 'Reproduce a numerical benchmark with a named frame, epoch, data and solver configuration.',
  minutes: 20,
  markdown: true,
  prerequisites: ['uncertainty-and-validation', 'tle-and-sgp4', 'space-environment'],
  intuition: 'Two route calculators agree. Can we check both against an answer we already know?',
  figureAfter: 'Start with a reproducible benchmark',
  mainFigure: 'quarter-check',
  conceptFigures: { 'Add Earth data and a station': 'dated-station' },
  concepts: [
    { title: 'Start with a reproducible benchmark', text: math`A benchmark is a case with a known answer. Start a circular orbit 7000 km from Earth’s centre at (7000, 0, 0) km, moving along positive y. One lap takes about 5828.5 s. A quarter lap later, after 1457.1 s, the position should be (0, 7000, 0) km and the velocity should point along negative x.

Orekit is a Java library for calculating orbits. Open the course Sources page and follow **Orekit Java workflow**. To follow without writing code, compare the expected position below the code listing with the worked example. Convert metres to kilometres before comparing. Use the specified versions and the starting time and reference frame in the example. Compare Kepler’s solution and the numerical Dormand–Prince method at the same instant. Read position in metres and velocity in metres per second.` },
    { title: 'Add Earth data and a station', text: math`During that quarter lap Earth turns about 0.1063 radians, or 6.09°. For a dated forecast register a fixed copy of the Orekit data before loading Coordinated Universal Time (UTC) or Earth orientation parameters (EOP). Record the data version, leap seconds, EOP coverage and any tidal corrections.

Add the Earth ellipsoid and a station with local axes. Use an elevation event detector to find when the satellite crosses the mask. Test one extra force at a time with the same starting state and output times.` },
    { title: 'Extend to mean elements or measurements', text: 'For a two-line element set (TLE), use the dedicated prediction model. Interpret its output in the true equator and mean equinox (TEME) frame. For orbit fitting, give a least-squares estimator a propagator builder with the intended force parameters and observations with dates, weights and station definitions. Save the raw observations, model configuration, fitted state, covariance and held-out residuals. The workflow gives concrete Orekit entry points and a test order for each path.' },
  ],
  examples: [{ title: 'Reproduce a quarter-period rotation', text: 'With 7000 km circular radius, the elapsed time is about 1457.1 s. Starting on +x with velocity along +y gives a final position near (0, 7000, 0) km and velocity near (−7.546, 0, 0) km/s. Compare the numerical error magnitude to the 0.10 m tolerance for this first check and repeat with tighter settings.' }],
  questions: [{ prompt: 'The Cartesian benchmark passes but a station event run silently falls back to missing or extrapolated EOP data. Which result is affected?', answer: 'The dated terrestrial prediction lacks its intended orientation inputs. Check leap-second and EOP coverage and the version of the International Terrestrial Reference Frame (ITRF). The two-body benchmark in the Geocentric Celestial Reference Frame (GCRF) has no terrestrial frame conversion.' }],
  takeaways: 'Record the Orekit version, data snapshot, frame and time conventions, force models, solver settings and reference evidence together.',
  sources: [sources.orekit, sources.changes, sources.frames, sources.forces, sources.estimation],
};
