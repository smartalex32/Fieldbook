import { timedMotion } from './introductions.js';
import { cite } from './sources.js';

export const integrationLessons = [
  timedMotion,
  {
    id: 'path-following',
    title: 'Civil path following and lookahead',
    summary: 'Use the cart’s distance from the aisle centreline to choose a forward speed and turn rate its wheels can deliver.',
    outcome: 'Compute a lookahead curvature and explain how speed and localisation bound the command.',
    minutes: 13,
    prerequisites: ['a-path-and-a-schedule', 'rigid-body-kinematics', 'navigation-fusion'],
    figureAfter: 'Choose a lookahead point on the path',
    intuition: 'On a bicycle you look at a point some way down the road and steer towards it. Look too close to the wheel and you wobble. Look too far ahead and you cut the corner.',
    lab: 'pure-pursuit',
    labPrompt: 'Play one run, then set the lookahead to 0.4 m. The cart now runs wide. Fix it in two different ways: slow the cart down, or allow it a faster turn. Then try a lookahead of 2 m.',
    labModelNote: 'The cart knows its position exactly, and the wheels do not slip. Noise in the position would make a very short lookahead worse than it looks here.',
    conceptFigures: {
      'A path specifies where to go': 'cross-track',
      'Make sure the cart can follow the turn': 'cut-or-swing',
    },
    concepts: [
      {
        title: 'A path specifies where to go',
        text: 'A **geometric path** is a curve. It does not specify where the cart must be at each clock time. A **trajectory** adds a time schedule.\n\n**Cross-track error** is the sideways distance from the path, with a sign for the side. **Heading error** is the angle between the cart and the direction of the path. Near self-intersections use route progress or segment identity to choose the intended branch, because closest-point projection can be ambiguous.',
      },
      {
        title: 'Choose a lookahead point on the path',
        text: String.raw`**Pure pursuit** steers along the circle that leads from the cart to a point ahead on the path. Write a lookahead point in cart body coordinates $(p_{Bx},p_{By})$ in metres, measured from the midpoint of the wheel axle. **Curvature** says how tightly a circle bends: it is one divided by the radius. The circle that starts straight ahead and passes through that point has signed curvature

$$
\kappa=\frac{2p_{By}}{\ell^2},\qquad
\ell^2=p_{Bx}^2+p_{By}^2,\qquad \Omega_r=v_r\kappa.
$$

The lookahead distance $\ell>0$ is in m, curvature $\kappa$ is in m⁻¹, commanded forward speed $v_r$ is in m/s and reference yaw rate $\Omega_r$ is in rad/s. Positive body lateral offset turns left in the right-handed convention. Choose an eligible point ahead on the intended path segment.`,
      },
      {
        title: 'Make sure the cart can follow the turn',
        text: 'Short lookahead can respond quickly and amplify position noise. Long lookahead can cut corners.\n\nSlow down where the cart cannot turn fast enough for the bend at its cruising speed. Monitor estimate quality and use a declared hold or stop when pose is unavailable. The geometric construction assumes a level surface, no side slip and a valid reference path.',
      },
    ],
    examples: [{ title: 'Look ahead along a warehouse aisle', text: 'A point 2.0 m forward and 0.5 m left has squared lookahead 4.25 m². Curvature is 1.0 m / 4.25 m² ≈ 0.235 m⁻¹. At 0.6 m/s the yaw-rate reference is approximately +0.141 rad/s, a left turn.' }],
    questions: [
      { prompt: 'The lookahead point is [1.0, −0.5]ᵀ m in the body frame. What curvature does it request?', answer: 'Use squared distance 1.25 m² and lateral offset −0.5 m. Curvature equals −1.0 m / 1.25 m² = −0.8 m⁻¹, a right turn.' },
      { prompt: 'A curve needs curvature 0.8 m⁻¹. The allowed yaw-rate magnitude is 0.4 rad/s. What forward speed can preserve that curvature?', answer: 'Limit speed to 0.4 rad/s / 0.8 m⁻¹ = 0.5 m/s or less. Clipping yaw at a higher speed would lower achieved curvature.' },
    ],
    sources: [cite('robotics', '§9.1, pp. 325–326 and §13.3.1, pp. 521–527'), cite('pursuit', '§§2 and 4.1, Theoretical Derivation and Effects of Changing the Lookahead Distance, lateral axis renamed to match this course')],
  },
  {
    id: 'trajectory-tracking',
    title: 'Trajectory tracking and wheel commands',
    summary: 'Compare where the cart should be now with where it is, then adjust both wheel speeds within their limits.',
    outcome: 'Compute wheel speeds for a timed trajectory and preserve turn geometry when scaling a command.',
    minutes: 14,
    prerequisites: ['path-following', 'sampled-control'],
    intuition: 'When two people carry a table round a bend, the one on the outside has to walk faster. If that person cannot keep up, both must slow down together, or the table takes a different curve.',
    lab: 'wheel-limits',
    labPrompt: 'The command is the worked example: 0.6 m/s with a turn of 1 rad/s. Compare the turning radius asked for with the one delivered. Then choose to slow both wheels and compare them again.',
    labModelNote: 'The track width is 0.4 m. The wheels change speed at once and do not slip.',
    conceptFigures: {
      'Compare the reference and estimate at one instant': ['timed-error', 'heading-wrap'],
      'Add correction around feasible reference motion': 'speed-correction',
      'Convert body commands into wheel speeds': 'scaled-wheels',
    },
    concepts: [
      {
        title: 'Compare the reference and estimate at one instant',
        text: 'Trajectory tracking asks the chassis to be at a specified pose at a specified time. The same point on the path can be early or late. Match timestamps before calculating position and heading errors.\n\nRotate position error into the body frame to express forward and lateral error. Angles that differ by a full turn mean the same heading. So always reduce a heading difference to the range from −180° to 180°, or a cart facing 179° will be told to turn almost all the way round to reach −179°.',
      },
      {
        title: 'Add correction around feasible reference motion',
        text: String.raw`For a straight segment and small errors, a speed command can use $v_r=k_\parallel e_\parallel+v_\mathrm{ref}$, where forward error $e_\parallel$ is in m, gain $k_\parallel$ in s⁻¹ and both speeds in m/s. If the estimate lies ahead along the tangent, the error is negative and the correction slows the cart. Curved tracking also needs lateral and heading correction through yaw. Design the feedback for a stated motion regime and check recovery when the trajectory pauses.`,
      },
      {
        title: 'Convert body commands into wheel speeds',
        text: String.raw`For non-slipping differential drive with track width $w$ in m, left and right wheel rim speeds are

$$
v_L=v_r-\frac{w}{2}\Omega_r,\qquad v_R=v_r+\frac{w}{2}\Omega_r.
$$

Speeds $v_L,v_R,v_r$ are in m/s and $\Omega_r$ is in rad/s. Divide each rim speed by wheel radius in m to obtain wheel angular speed in rad/s.

If either wheel exceeds its speed limit, uniformly scaling both wheel speeds preserves the nominal curvature when forward speed is nonzero, but changes progress against the time schedule.`,
      },
    ],
    examples: [{ title: 'Scale a turn within both wheel limits', text: 'With track width 0.4 m, forward speed 0.6 m/s and yaw rate +1 rad/s, left and right rim speeds are 0.4 and 0.8 m/s. A wheel limit of 0.6 m/s gives scale 0.6/0.8 = 0.75. Apply 0.3 and 0.6 m/s, yielding forward speed 0.45 m/s and yaw rate +0.75 rad/s. The nominal curvature stays 1/0.6 m⁻¹.' }],
    questions: [
      { prompt: 'A timed inspection cart is 0.15 m ahead of its reference. Feedforward speed is 0.5 m/s and forward feedback gain is 2 s⁻¹. What speed does the straight-line law request?', answer: 'With forward error −0.15 m, correction is −0.30 m/s. The sum is 0.20 m/s before limits.' },
      { prompt: 'Both wheel rim speeds are +0.4 m/s and the track width is 0.5 m. Assume no slip. What is the chassis forward speed?', answer: 'It equals the average rim speed, +0.4 m/s.' },
      { prompt: 'Both wheel rim speeds are +0.4 m/s and the track width is 0.5 m. Assume no slip. What is the chassis yaw rate?', answer: 'The speed difference is zero, so dividing by the track width gives 0 rad/s.' },
    ],
    sources: [cite('robotics', '§9.1, pp. 325–326, and §§13.3.1 and 13.3.4, pp. 521–527 and 542–546')],
  },
  {
    id: 'simulation-and-validation',
    title: 'Simulation, verification and validation',
    summary: 'Replay a sampled civil inspection cart and decide what evidence supports an engineering claim.',
    outcome: 'Compare two estimator modes and distinguish software verification from evidence about a physical cart.',
    minutes: 15,
    prerequisites: ['trajectory-tracking', 'navigation-fusion'],
    intuition: 'A single nominal trace can look convincing even when the model hides a clock error or fails on the next floor surface.',
    lab: 'inspection-replay',
    labPrompt: 'Turn the floor markers off and check whether the claim still holds. Then turn them on again and change only the solver steps. Is the change larger or smaller than the 0.10 m the claim allows?',
    labModelNote: 'This is the same model as the replay script in this lesson. The marker errors are a fixed test sequence, so every run gives the same result.',
    conceptFigures: {
      'Write a claim before running the model': 'claim-band',
      'Verify calculations with an independent benchmark': 'solver-steps',
      'Validate for a specified use': 'verify-validate',
    },
    concepts: [
      {
        title: 'Write a claim before running the model',
        text: 'The synthetic aisle replay requests 4 m at 0.5 m/s, then holds that reference. It accepts a final true error of at most 0.10 m at 14 s and an applied command magnitude of at most 0.75 m/s throughout.\n\nIt uses only the estimate for control. Truth is available to the simulator for scoring. The controller updates every 0.1 s and holds its command. Model the velocity as a 0.5 s lag. At each tick use the current estimate, apply the clipped command, propagate the plant and estimator, then handle any fix at the new timestamp.',
      },
      {
        title: 'Verify calculations with an independent benchmark',
        text: 'For a constant command, the speed lag has an analytic exponential response and position is its integral. Use this to check a numerical plant update with successively smaller time steps while holding the controller period fixed. Log the reference, truth, estimate, variance, requested command, applied command and fix times. A useful replay varies a single parameter per comparison and preserves the original baseline.',
      },
      {
        title: 'Validate for a specified use',
        text: '**Verification** checks whether the program computes the declared model. **Validation** compares the model with independent observations of the real cart for the intended use. A converged synthetic replay supports a claim about its scenario.\n\nA physical comparison would need a surveyed position trace, clock alignment, independently measured speed and representative variations in floor, load and sensor coverage. State which result is sensitive to those assumptions.',
      },
    ],
    examples: [{ title: 'Separate two tests with different targets', text: 'A constant 0.6 m/s command on the 0.5 s actuator model takes it from zero to 0.6 × (1 − exp(−1)) ≈ 0.379 m/s in 0.5 s. Compare the numerical integration against that calculation. Compare a bench speed trace against both the model and its physical tolerance before using the model to justify a hardware timing decision.' }],
    applications: 'From the Fieldbook checkout, run \`node src/courses/guidance-navigation-control/implementation/replay.js\`. Add \`--odometry-only\` to disable fixes, or \`--euler 4\` to replace the exact plant update with four Euler substeps per controller tick. Add \`--trace\` for CSV samples. Compare \`prediction\` with \`estimate\` on a row with a returning fix to measure that update. Repeat at eight substeps and compare against the exact run. The capstone defines the acceptance metrics and report.',
    questions: [
      { prompt: 'A finer simulation matches the exact plant speed to within 0.001 m/s. A calibrated physical test still shows a 0.08 m/s discrepancy. What can you conclude?', answer: 'The integration agrees with the declared model for that case. The observed discrepancy remains a model or measurement validation issue. Investigate timing, friction, load and sensor calibration before using the model to support that physical claim.' },
      { prompt: 'A replay records only the unclipped requested command. Which threshold in the inspection-cart exercise cannot be checked directly from that log?', answer: 'The exercise bounds applied command magnitude at 0.75 m/s. Log the command delivered after clipping so the requirement can be checked across all ticks.' },
    ],
    sources: [cite('verification', '§§4.2.3–4.2.8, pp. 28–30 and §§4.3.3–4.3.9, pp. 32–38'), cite('feedback', '§13.1, pp. 13-1–13-5')],
  },
];
