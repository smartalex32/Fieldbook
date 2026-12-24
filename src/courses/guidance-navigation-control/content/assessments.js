function question(lessonId, id, prompt, choices, correct, explanation) {
  return { lessonId, id, prompt, choices, correct, explanation };
}

export const knowledgeChecks = Object.fromEntries([
  question('gnc-roles', 'interfaces', 'Which signal is a navigation output for an inspection cart?', [
    'A timestamped estimate of current position', 'A time-indexed position request', 'A motor command computed from position error',
  ], 0, 'Navigation estimates current state from observations and a model. The request comes from guidance. The motor command comes from control.'),
  question('rigid-body-kinematics', 'body-to-world', 'A cart faces world +y and moves forward at 0.6 m/s. What is its world velocity?', [
    '[0.6, 0]ᵀ m/s', '[0, 0.6]ᵀ m/s', '[0, −0.6]ᵀ m/s',
  ], 1, 'Body +x aligns with world +y at heading π/2 rad, so only the world y component is positive.'),
  question('dynamic-plant-models', 'moving-equilibrium', 'A cart maintains a constant positive speed. Which state could be at equilibrium?', [
    'Position alone', 'Speed alone', 'Position and speed together',
  ], 1, 'The speed derivative is zero. Position still evolves because its derivative is the nonzero speed.'),
  question('feedback-and-feedforward', 'disturbance-path', 'In a stable unity-feedback loop with steady loop gain 3, an additive output disturbance is 0.4 m/s. How much reaches the steady output?', [
    '0.30 m/s', '1.60 m/s', '0.10 m/s',
  ], 2, 'Multiply by sensitivity 1/(1+3) to obtain 0.10 m/s. The reference path instead has gain 3/(1+3).'),
  question('laplace-and-transfer-functions', 'force-gain', 'An industrial cart has linear drag 5 N·s/m. What steady speed follows a 10 N step from rest with no disturbance?', [
    '0.5 m/s', '2 m/s', '50 m/s',
  ], 1, 'The steady force balances drag, so the zero-frequency gain is 1/b. Divide 10 N by 5 N·s/m.'),
  question('state-space', 'measured-output', 'A two-state cart stores position then speed. Which output row selects speed?', [
    '[1, 0]', '[0, 1]', '[1, 1]',
  ], 1, 'Multiplication by [0, 1] keeps the second state component. The plant state still contains position.'),
  question('first-and-second-order', 'step-fraction', 'A single-pole speed lag with no direct feedthrough will change by 2 m/s. How large is its change one time constant after the step?', [
    '1.26 m/s', '0.74 m/s', '2.00 m/s',
  ], 0, 'The achieved fraction is 1−exp(−1) ≈ 0.632. The remaining fraction is exp(−1).'),
  question('poles-zeros-and-stability', 'hidden-mode', 'The reduced speed transfer function has a single stable pole. The full state matrix has an additional hidden eigenvalue at +1 s⁻¹. Which conclusion follows?', [
    'The speed channel is stable and the full state is internally unstable.', 'In both the speed channel and the full state, every motion fades away.', 'The speed channel and full state are both unstable.',
  ], 0, 'The reduced channel has only stable poles. A nonzero initial hidden state grows because its eigenvalue has positive real part.'),
  question('bode-and-margins', 'phase-margin', 'An open-loop return ratio has one gain crossover and phase −135° there. What is the conventional phase margin?', [
    '45°', '135°', '315°',
  ], 0, 'At the 0 dB crossing compute 180°−135° = 45°.'),
  question('pid-control', 'steady-integrator', 'A motor requires a steady nonzero drive at zero speed error and zero error rate. Which PID term can supply it?', [
    'Derivative', 'Integral', 'Proportional',
  ], 1, 'Integral action retains the previous error accumulation. The other two terms vanish under the stated conditions.'),
  question('tuning-and-saturation', 'unwind', 'An actuator clips at +0.5 m/s while the requested command is +0.8 m/s. Which integral update can conditional integration keep?', [
    'An increment of −0.1 m/s', 'An increment of +0.1 m/s', 'An increment of +0.3 m/s',
  ], 0, 'A negative increment reduces the positive saturated command. Conditional integration allows the integrator to unwind.'),
  question('sampled-control', 'unit-circle', 'Which sampled pole produces alternating, decaying error?', [
    '−0.7', '+0.7', '−1.2',
  ], 0, 'A negative pole reverses sign at each tick. Its magnitude must be below one to decay.'),
  question('reachability-and-observability', 'velocity-only', 'A cart reports only velocity. The dynamic model integrates it to position. Which state remains ambiguous without an initial position or position fix?', [
    'The reported speed', 'The change in position', 'The absolute position offset',
  ], 2, 'Two starting positions can give the same velocity history and displacement. Absolute position is unobservable from that history alone.'),
  question('state-feedback', 'characteristic', 'With acceleration command −kₚp−kᵥv, which gain pair places a double-integrator cart at −2 and −4 s⁻¹?', [
    'kₚ = 8 s⁻², kᵥ = 6 s⁻¹', 'kₚ = 6 s⁻², kᵥ = 8 s⁻¹', 'kₚ = −8 s⁻², kᵥ = −6 s⁻¹',
  ], 0, 'The constant coefficient is the product 2×4 = 8 and the linear coefficient is the sum 2+4 = 6.'),
  question('linear-quadratic-regulation', 'effort-weight', 'For the scalar unit-rate integrator, what happens to gain when only the effort weight is multiplied by four?', [
    'Gain is doubled.', 'Gain is halved.', 'Gain is quartered.',
  ], 1, 'The gain scales as the square root of state weight divided by effort weight.'),
  question('model-predictive-control', 'replan', 'A predictive controller computes a five-command sequence at a tick. What is applied before the next ordinary solve?', [
    'All five commands in order', 'The average of the five commands', 'The first command only',
  ], 2, 'A receding horizon applies the first action and re-solves from the new state estimate at the next tick.'),
  question('motion-sensors-and-errors', 'age', 'A cart moves straight at 1.2 m/s. A position sample is 0.2 s old. How far behind is its reading if treated as current?', [
    '0.17 m', '0.60 m', '0.24 m',
  ], 2, 'Distance is speed times age, 1.2 m/s × 0.2 s = 0.24 m.'),
  question('dead-reckoning-and-gnss', 'accel-bias', 'A constant acceleration bias of 0.04 m/s² acts for 5 s. What position error follows if attitude and initial conditions are exact?', [
    '0.20 m', '1.00 m', '0.50 m',
  ], 2, 'Integrate the bias twice. The error is 0.5 × 0.04 × 5² m = 0.50 m.'),
  question('navigation-fusion', 'equal-variance', 'A 3 m prediction and 5 m fix have equal independent variances. What is the corrected estimate?', [
    '3 m', '4 m', '5 m',
  ], 1, 'Equal variances give K = 0.5. The two-metre innovation contributes one metre to the predicted position.'),
  question('path-following', 'turn-sign', 'A valid lookahead point lies ahead and to the right of a forward-moving cart. What sign should its yaw-rate request have?', [
    'Positive', 'Negative', 'Zero',
  ], 1, 'Body +y points left. The negative lateral coordinate gives negative curvature and therefore negative yaw rate at positive forward speed.'),
  question('trajectory-tracking', 'wheel-scaling', 'Differential-drive wheel commands are 0.3 and 0.9 m/s. Both are scaled by 2/3. What is preserved?', [
    'The nominal turn curvature', 'The nominal forward speed', 'The original time schedule',
  ], 0, 'The wheel average and difference scale by the same factor. The ratio of yaw rate to forward speed stays fixed while progress slows.'),
  question('simulation-and-validation', 'refine', 'Which change checks convergence of numerical plant integration while preserving the controller being analysed?', [
    'Halve the controller period and keep the solver step fixed.', 'Halve both the solver step and the controller period.', 'Halve the solver step and keep the controller period fixed.',
  ], 2, 'Refining only the solver step controls for changes in the sampled controller.'),
].map(item => [item.lessonId, { id: item.lessonId + '-check', title: 'Check your understanding', questions: [item] }]));

export const motionAssessment = {
  id: 'motion-models-assessment',
  title: 'Model an inspection cart',
  description: 'Connect the three roles, the orientation convention and the force balance.',
  questions: [
    question('gnc-roles', 'timed-request', 'A cart route specifies a 3 m waypoint; a local module converts it to 3 m at 6 s. Which function produces that time-tagged request?', [
      'Control', 'Guidance', 'Navigation',
    ], 1, 'The time-tagged request describes desired motion. It is a guidance output.'),
    question('rigid-body-kinematics', 'project-speed', 'The same cart heads π/3 rad from world +x at 0.8 m/s. What speed component contributes to progress along world +x?', [
      '0.80 m/s', '0.69 m/s', '0.40 m/s',
    ], 2, 'Project onto world +x using the cosine of heading: 0.8 × cos(π/3) = 0.4 m/s.'),
    question('dynamic-plant-models', 'steady-hill-load', 'Along its direction of travel, the cart has drag 8 N·s/m and a steady opposing load of 2 N. What force holds 0.8 m/s?', [
      '8.4 N', '6.4 N', '4.4 N',
    ], 0, 'At constant speed balance 6.4 N of drag and the 2 N opposing load.'),
    question('rigid-body-kinematics', 'frame-and-reference', 'The reference is 0.4 m/s along world +x. The estimated forward speed is 0.8 m/s at heading π/3 rad and both signals are current. What is the world x speed error?', [
      '−0.4 m/s', '0 m/s', '+0.4 m/s',
    ], 1, 'Project the estimate onto world +x first. The resulting 0.8 × cos(π/3) = 0.4 m/s matches the reference.'),
  ],
};

export const representationAssessment = {
  id: 'feedback-representations-assessment',
  title: 'Represent a conveyor feedback loop',
  description: 'Use a 12 kg plant with drag 6 N·s/m, force input and a speed output.',
  questions: [
    question('laplace-and-transfer-functions', 'time-constant', 'What time constant appears in the force-to-speed transfer function?', [
      '2 s', '0.5 s', '6 s',
    ], 0, 'Normalise the denominator 12s+6 by drag. The time constant is mass divided by drag, 2 s.'),
    question('feedback-and-feedforward', 'steady-tracking', 'If the steady loop gain is 5, what fraction of a speed reference is tracked at steady state in the ideal stable loop?', [
      '1/5', '1/6', '5/6',
    ], 2, 'The reference path is L/(1+L) = 5/6. The additive output-disturbance path is 1/(1+L).'),
    question('state-space', 'add-position', 'The operator also needs stop position. How should the speed-state model change?', [
      'Replace speed with position and keep its derivative equation.', 'Add a position state whose derivative is speed.', 'Set position to the instantaneous force divided by drag.',
    ], 1, 'Position is the starting position plus integrated speed. A separate state stores that information without changing the speed dynamics.'),
    question('feedback-and-feedforward', 'choose-nominal-force', 'The same conveyor needs 2 m/s at steady state. Which constant feedforward force should accompany the existing speed feedback before load disturbance?', [
      '12 N', '3 N', '6 N',
    ], 0, 'Invert the plant’s steady gain of 1/(6 N·s/m). Its nominal force is 2 m/s × 6 N·s/m = 12 N. Feedback can then respond to residual deviations.'),
  ],
};

export const responseAssessment = {
  id: 'response-stability-assessment',
  title: 'Read the loop response evidence',
  description: 'Use step tests and Bode plots to make distinct performance and stability decisions.',
  questions: [
    question('first-and-second-order', 'step-time', 'A single-pole lag with no direct feedthrough has time constant 0.5 s. When does it first reach 90% of its final step change?', [
      '0.50 s', '1.15 s', '1.96 s',
    ], 1, 'Solve exp(−t/0.5 s)=0.1. Time is 0.5 s × ln(10) ≈ 1.15 s.'),
    question('poles-zeros-and-stability', 'slow-mode', 'The controller adds a real mode at −0.2 s⁻¹. If that mode is excited, what transient should the test window cover?', [
      'An oscillation at 0.2 rad/s', 'A motion that fades with a 5 s time constant', 'A motion that grows with a 5 s time constant',
    ], 1, 'A real negative pole decays and its time constant is the inverse of the magnitude, 5 s.'),
    question('bode-and-margins', 'delay-phase', 'The loop has a 60° phase margin at 5 rad/s. What is the approximate margin after adding 0.1 s of ideal delay at the same crossover?', [
      '60°', '89°', '31°',
    ], 2, 'Delay subtracts 0.5 rad, about 29°, without changing gain crossover. The remaining conventional margin is about 31°.'),
    question('first-and-second-order', 'pole-to-step', 'A single-pole lag has pole −0.4 s⁻¹. You need to observe its step response until it enters and stays within 2% of the final change. Which recording window is long enough?', [
      '2.5 s', '6 s', '10 s',
    ], 2, 'The pole gives a 2.5 s time constant. The 2% settling time is about 3.91 × 2.5 s = 9.78 s, so 10 s covers the transient.'),
  ],
};

export const tuningAssessment = {
  id: 'practical-feedback-assessment',
  title: 'Tune a sampled drive',
  description: 'Trace reference changes, windup and sampled stability for an industrial drive.',
  questions: [
    question('pid-control', 'rate-kick', 'At constant reference, derivative action should reduce the drive command when measured speed rises. It should also avoid differentiating reference steps directly. Which term does both?', [
      'A filtered negative derivative of measured speed', 'A filtered positive derivative of reference', 'A filtered positive derivative of measured speed',
    ], 0, 'Negative derivative on measured speed gives the same derivative contribution as error derivative during constant reference and avoids direct differentiation of reference steps.'),
    question('tuning-and-saturation', 'slow-recovery', 'The drive stays at its positive limit after the reference falls. The proportional term is already negative. What state should you examine?', [
      'A negative accumulated integral contribution', 'A positive accumulated integral contribution', 'A positive accumulated derivative contribution',
    ], 1, 'A stored positive integral term can outweigh the negative proportional term after a prolonged saturated command.'),
    question('sampled-control', 'sampled-gain', 'A held-input speed model has aₕ = 0.5 and gain Kₚ = 4. What is its nominal sampled pole?', [
      '−0.5', '−1.5', '+2.5',
    ], 1, 'Subtract (1−aₕ)Kₚ from aₕ: 0.5−2 = −1.5. The nominal error alternates and grows.'),
    question('tuning-and-saturation', 'diagnose-clipped-oscillation', 'The drive with nominal pole −1.5 alternates between bounded values as the actuator clips. Which finding follows?', [
      'Clipping limits the applied command while the nominal model remains unstable.', 'The linear pole moved inside the unit circle.', 'The bounded swings prove that every motion fades away.',
    ], 0, 'The nominal pole describes the unsaturated recurrence. Actuator limits change the actual recurrence, so a bounded clipped trace needs its own performance assessment.'),
  ],
};

export const stateDesignAssessment = {
  id: 'state-design-assessment',
  title: 'Choose a state-based controller',
  description: 'Check the model, actuator and sensor roles before choosing an optimisation strategy.',
  questions: [
    question('reachability-and-observability', 'infer-speed', 'A double-integrator carriage measures position at successive times and the input is known. What can its ideal model reveal?', [
      'Only the initial position', 'Only the initial speed', 'Both initial position and initial speed',
    ], 2, 'Position history carries initial speed through the position derivative. The observability matrix has rank two.'),
    question('state-feedback', 'use-telemetry', 'The carriage observer uses the applied acceleration and a measured position. Which correction drives its state estimate?', [
      'The measured position minus predicted position', 'The requested position minus measured position', 'The requested acceleration minus applied acceleration',
    ], 0, 'An observer compares actual and predicted measurements, while guidance and control compare the state against a reference.'),
    question('linear-quadratic-regulation', 'soft-effort', 'An unconstrained regulator requests a command beyond the motor limit. What does increasing its effort weight directly change?', [
      'The penalty for large commands', 'The hard bound on commands', 'The motor’s physical maximum',
    ], 0, 'An effort weight changes the objective. A hard bound needs an explicit constrained policy or input constraint.'),
    question('model-predictive-control', 'feasible-travel', 'A feeder can travel at most 0.4 m per tick. A two-tick optimiser enforces travel of at least 1 m. What should the part that decides when to stop be ready for?', [
      'A feasible plan at 0.4 m per tick', 'A feasible plan with a higher effort penalty', 'An infeasible terminal constraint',
    ], 2, 'At most 0.8 m is achievable in two ticks, so the optimisation is infeasible and needs a declared fallback.'),
    question('linear-quadratic-regulation', 'controller-selection', 'The same feeder has a feasible target and a hard travel limit along its route. Which controller formulation can enforce that limit in its predictions?', [
      'A finite-horizon controller with an explicit state constraint', 'An unconstrained regulator with a larger state cost', 'A pole-placement law with a slower observer',
    ], 0, 'A constrained receding-horizon formulation evaluates the limit explicitly in predicted states. Weight changes and pole choices leave it outside the formulation.'),
  ],
};

export const navigationAssessment = {
  id: 'navigation-assessment',
  title: 'Reason through a positioning outage',
  description: 'Separate sensor error, drift and the evidence a returning fix supplies.',
  questions: [
    question('motion-sensors-and-errors', 'constant-offset', 'A stationary gyro reports a mean of 0.01 rad/s above its expected reading. What error term should the bench calibration estimate?', [
      'Time delay', 'Scale factor only', 'Rate bias',
    ], 2, 'The nonzero offset at a known near-zero input identifies a bias term. Scale factor requires a range of known inputs.'),
    question('dead-reckoning-and-gnss', 'distance-drift', 'Wheel odometry overstates distance by 2% while a cart travels straight at 0.5 m/s for 20 s without fixes. What is the position error from this source alone?', [
      '0.02 m', '0.10 m', '0.20 m',
    ], 2, 'The true distance is 10 m. A 2% positive scale error adds 0.20 m.'),
    question('navigation-fusion', 'fix-weight', 'After the outage a predicted variance is 0.09 m² and the independent fix variance is 0.01 m². What fraction of the innovation corrects the estimate?', [
      '0.1', '0.9', '0.5',
    ], 1, 'The gain is 0.09/(0.09+0.01)=0.9, so the update trusts the fix strongly in this model.'),
    question('navigation-fusion', 'biased-innovation', 'An encoder repeatedly overestimates distance during outages. Fresh fixes then produce predominantly negative innovations. What model change addresses the recurring pattern?', [
      'Calibrate the scale error or estimate it when measurements make it observable.', 'Reuse the previous fix at every prediction tick.', 'Reduce the assumed process variance so the estimates stay closer to odometry.',
    ], 0, 'The innovation is fix minus prediction. A recurring negative sign is consistent with predictions running ahead. Calibration or a supported scale state addresses systematic error.'),
  ],
};

export const integrationAssessment = {
  id: 'civil-robotics-assessment',
  title: 'Check a civil cart on a timed route',
  description: 'Connect path geometry, scheduling and evidence from a test replay.',
  questions: [
    question('path-following', 'same-curve', 'Two inspection carts follow the same curve and pass a marked point at different times. Which fact holds?', [
      'They share a trajectory because they pass through the same point.', 'They share a path and can have different trajectories.', 'They follow different paths because they reach the point at different times.',
    ], 1, 'A path gives geometry. A trajectory specifies how that geometry is traversed in time.'),
    question('trajectory-tracking', 'wheel-limit', 'At 0.5 m/s and 1 rad/s with track width 0.4 m, a cart commands a right wheel speed of 0.7 m/s. Both rims are capped at 0.6 m/s. Which speed preserves curvature after uniform scaling?', [
      '0.50 m/s', '0.40 m/s', '0.43 m/s',
    ], 2, 'Scale both wheel speeds by 0.6/0.7. The average speed becomes 0.5 × 0.6/0.7 ≈ 0.43 m/s.'),
    question('simulation-and-validation', 'physical-test', 'All synthetic cases meet the position criterion. Which new evidence directly tests physical model adequacy?', [
      'A second solver applied to the same synthetic plant', 'A longer synthetic run of the same verified plant', 'A time-aligned test with independently surveyed cart positions',
    ], 2, 'Independent physical truth and timing let you compare actual performance against model predictions for the declared application.'),
    question('trajectory-tracking', 'late-on-path', 'After the wheel limits reduce speed, a cart stays centred on its path but reaches the station late. What does the replay show?', [
      'Large cross-track error and accurate timing', 'Small cross-track error and accurate timing', 'Small cross-track error and a schedule miss',
    ], 2, 'Cross-track error is geometric. A slower speed can preserve the path and miss the timed reference.'),
  ],
};

export const capstone = {
  id: 'inspection-cart-capstone',
  title: 'Capstone: replay an inspection cart',
  description: 'Three scored decisions check your reasoning. Use the self-review criteria for the separate engineering report.',
  task: [
    'An indoor inspection cart must finish within 0.10 m of the 4.00 m station at 14 s. Its applied command magnitude must stay at or below 0.75 m/s. Use a straight aisle, a 0.1 s controller period, and the same reference in every comparison.',
    'Use [the Fieldbook repository](https://github.com/smartalex32/Fieldbook) checkout that includes this course and Node.js 22 or later. Run `node src/courses/guidance-navigation-control/implementation/replay.js` from the checkout root. Compare its default fused estimate with `--odometry-only` and collect CSV with `--trace`. Each row gives the position prediction before any fix, the corrected estimate, and the command for the following interval. The final row has no new command.',
    'For numerical verification, compare the exact held-input baseline with `--euler 4` and `--euler 8`. Keep the controller period fixed. Calculate absolute differences in the final position error and compare them with the distance to the acceptance threshold. Replay `--bias 0.10` as a separate sensor sensitivity case.',
    'Submit the commands and a short table of final true error, maximum absolute applied command, fix count and acceptance decision. Treat the maximum applied command as a check of the largest command in the record. These cases do not exercise the clamp. At 8 s the reference ramp ends and the first fix returns. Show the prediction and correction in the same row to isolate the fix update. Propose a physical validation test with independent position truth.',
  ].join('\n\n'),
  criteria: [
    'Identifies the position reference, estimate and actuator command. Records the aisle frame, units, update order, controller period and assumptions about the synthetic sensors.',
    'Reports both acceptance thresholds for all runs and states whether the clamp was reached. Shows the same-tick prediction and correction at 8 s and compares the final estimate with simulator truth.',
    'Compares both Euler refinements with the exact held-input benchmark, quantifies the decision margin and discusses sensitivity to the changed bias.',
    'Proposes an independent surveyed position measurement, timestamp alignment and representative test conditions, and states what the simulation supports about the declared use.',
  ],
  questions: [
    question('trajectory-tracking', 'scheduled', 'Which error belongs to the timed task at the 14 s sample?', [
      'Nearest distance to any point along the route', 'Distance travelled since the previous sample', 'Distance between cart and scheduled 4 m reference',
    ], 2, 'A timed reference specifies the position at that instant. Distance to the route geometry alone does not test whether the station was reached.'),
    question('navigation-fusion', 'outage', 'How should the estimator behave at a sample during a fix outage?', [
      'Correct with the most recent fix as if newly observed.', 'Predict from odometry and propagate variance without a fix update.', 'Hold the previous estimate and variance until a new fix.',
    ], 1, 'A valid independent observation is required for correction. Prediction still advances state and uncertainty.'),
    question('simulation-and-validation', 'verification', 'What comparison isolates numerical integration error from changes to the control loop?', [
      'Compare Euler substeps to the exact update at the same controller period.', 'Compare two controller periods with the same number of substeps.', 'Compare fused and odometry-only runs with the same solver.',
    ], 0, 'Keeping the controller and measurement clocks fixed leaves the plant solver as the intended independent variable.'),
  ],
};
