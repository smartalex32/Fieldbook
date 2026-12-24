import { scoredQuestion } from './lesson.js';

function assessment(id, title, entries, revision = 1) {
  return { id, title, revision, questions: entries.map(([lessonId, questionId, ...item]) => scoredQuestion(lessonId, questionId, item)) };
}

export const checks = {
  bodies: assessment('robot-bodies-assessment', 'Robot bodies and measurements', [
    ['frames-and-transforms', 'mount-transform', 'A rover is at (1, 0) m and yaw +90°. A sensor 0.5 m ahead observes a station another 1 m forward. Where is the station in the map?',
      ['(2.5, 0) m', '(1, 1.5) m', '(0.5, 1) m'], 1, 'In base axes the observation is (1.5, 0) m. Rotate to (0, 1.5) m and add the base origin.'],
    ['actuators-and-sensors', 'gear-speed', 'A motor turns at 20 rad/s before an ideal 10:1 reduction. What output speed should a sensor on the driven shaft observe?',
      ['2 rad/s', '20 rad/s', '200 rad/s'], 0, 'The motor makes ten turns for each turn of the driven shaft, so the output rate is one tenth of the input rate.'],
    ['frames-and-transforms', 'responsibility', 'Which combination supports correct use of a delayed range observation during motion?',
      ['Increase motor torque and measure the current position', 'Reissue the mission goal using the newest timestamp', 'Keep capture time and transform the measurement using the pose at capture'], 2, 'Time and frame are part of the measurement contract. A newer pose would describe a different physical relation.'],
  ]),
  geometry: assessment('manipulator-geometry-assessment', 'Manipulator geometry', [
    ['forward-kinematics', 'pose-check', 'A two-link arm uses lengths 0.6 m and 0.4 m with relative joint angles +90° and +90°. Where is the tip?',
      ['(0.4, 0.6) m', '(−0.4, 0.6) m', '(0, 1.0) m'], 1, 'The first link points along +y and the second along −x at absolute heading 180°.'],
    ['inverse-kinematics', 'workspace-hole', 'For that arm, a target is 0.15 m from its shoulder with no orientation constraint. What is its status?',
      ['Reachable at full extension', 'Reachable with two unrestricted branches', 'Unreachable because it is inside the folded radius'], 2, 'The closest distance is the link-length difference, 0.20 m.'],
    ['jacobians-and-singularities', 'branch-merge', 'At full extension, an inverse solution reaches the target. What extra condition limits local position tracking?',
      ['The position Jacobian loses rank', 'Only the elbow changes instantaneous tip position', 'Only the shoulder changes instantaneous tip position'], 0, 'Both joints move the tip, but their velocity columns lie on one line. The position Jacobian loses the radial direction.'],
    ['jacobians-and-singularities', 'tip-load', 'With both links pointing along +x, the surroundings apply a −3 N force along y to the tip. What pair of torques balances this load alone?',
      ['(−3.0, −1.2) N·m', '(0.0, 0.0) N·m', '(3.0, 1.2) N·m'], 2, 'The external load acts clockwise with lever arms 1.0 m and 0.4 m. The actuators supply the opposite, positive torques.'],
  ], 2),
  motion: assessment('motion-feedback-assessment', 'Motion and feedback', [
    ['locomotion', 'opposite-turn', 'With r = 0.10 m and b = 0.50 m, left rate is 4 rad/s and right rate is 2 rad/s. What is the body command in the ideal differential-drive model?',
      ['0.30 m/s forward and −0.40 rad/s yaw', '0.60 m/s forward and +0.40 rad/s yaw', '0.30 m/s forward and +0.40 rad/s yaw'], 0, 'The average rate is 3 rad/s and the right-minus-left rate is −2 rad/s.'],
    ['wheel-odometry', 'slip', 'Both wheel encoders integrate 4 m on wet ground. Independent observations show 3.5 m of forward travel. Which description fits the discrepancy?',
      ['The exact arc chord correction adds 0.50 m', 'Wheel odometry overestimates travel by 0.50 m', 'Relative wheel rates guarantee correct travel'], 1, 'Odometry integrates shaft-derived travel, so slip can produce 0.50 m of excess distance in this case.'],
    ['manipulator-control', 'hold-limit', 'Gravity compensation alone needs 1.7 N·m on one joint, and its continuous limit is 1.2 N·m. What follows for static holding in that condition?',
      ['Higher derivative gain guarantees holding', 'Zero speed makes the torque limit irrelevant', 'Continuous holding falls outside the specified actuator capacity'], 2, 'A motionless arm can require sustained torque. An integrator or controller change cannot increase the stated continuous capacity.'],
  ]),
  estimation: assessment('perception-mapping-assessment', 'Perception, estimation and maps', [
    ['localization', 'gate-update', 'Two gates start equally probable. A return has likelihood 0.9 at A and 0.3 at B. What is the posterior for A?',
      ['0.60', '0.75', '0.90'], 1, 'Weights are 0.45 and 0.15. Normalising by their sum gives 0.75 and 0.25.'],
    ['sensor-fusion', 'double-count', 'An image-derived pose and a relayed copy carry distinct message IDs. What should a fusion system do with their evidence?',
      ['Treat both as independent because their IDs differ', 'Discard all image observations until a map exists', 'Deduplicate or model their shared error'], 2, 'Different message IDs still describe one underlying observation. Independence depends on measurements and their errors.'],
    ['occupancy-mapping', 'coverage', 'In the ideal grid ray model, cell 4 has a valid return. Which observation update applies to cell 5 behind it?',
      ['Keep its earlier evidence unchanged', 'Mark it free with reduced weight', 'Mark it occupied with the return weight'], 0, 'The first hit occludes the region behind it. This ray supplies no new evidence there.'],
  ]),
  navigation: assessment('route-feasibility-assessment', 'Collision-aware navigation', [
    ['slam', 'global-correction', 'A loop closure moves the global estimate while wheel poses stay continuous. Which interpretation is consistent with the models?',
      ['Both map and odom must jump', 'The estimated transform to the map can change without physical motion', 'The corrected pose proves the scan association was valid'], 1, 'Loop closure constrains the global estimate. Validate the association separately and preserve continuous odom for local tracking.'],
    ['graph-search', 'search-bound', 'Four-neighbour A* exhausts a finite grid frontier after obstacle inflation. What does that establish?',
      ['The goal cannot be reached on the current graph', 'No physical path can exist at any grid resolution', 'Random sampling must still find a path'], 0, 'Exhaustion proves disconnection in the modelled graph. Other resolutions or geometry models may represent different spaces.'],
    ['trajectory-planning', 'cubic-peak', 'A rest-to-rest cubic moves 2 m in 4 s. What peak speed does it require?',
      ['0.50 m/s', '0.60 m/s', '0.75 m/s'], 2, 'Cubic peak speed is 1.5D/T, or 3/4 m/s. Its average speed is 0.50 m/s.'],
  ]),
  operations: assessment('operation-evidence-assessment', 'Autonomy and operational evidence', [
    ['ros-interfaces', 'action-result', 'A ROS 2 navigation action accepted cancellation. Which evidence supports a requirement that the base actually stopped?',
      ['The cancellation request timestamp', 'The planner lifecycle state alone', 'Measured wheel or base motion after cancellation'], 2, 'An action transition is protocol evidence. Measured motion addresses the physical stop requirement.'],
    ['shared-space-safety', 'hold-resume', 'A range watchdog latched the rover in hold. Fresh data returns. Which rule fits a requirement for deliberate restart?',
      ['Check fresh inputs and wait for the designated acknowledgement', 'Resume the old command on the first scan', 'Clear fault history before requesting a route'], 0, 'A latched hold persists until the specified readiness conditions and acknowledgement have been met.'],
    ['verification-and-validation', 'trace-scope', 'The software tests verify the hold transitions. Which observation directly addresses whether stewards can recognise a stale-scan hold and follow the restart procedure?',
      ['Time from the stale scan to command inhibit in a simulator', 'Stewards identifying the hold cause and performing the procedure in a controlled trial', 'Time from physical braking onset to a measured stop in a bench trial'], 1, 'Each test measures a different claim. The controlled trial observes the people and actions specified in this workflow requirement.'],
    ['shared-space-safety', 'risk-reduction', 'Visitors routinely cut through a narrow gate where the probe lowers into a sampling tray. Space is available at a station outside the visitor route. Which measure removes the shared sampling exposure at the source?',
      ['Move the sampling station out of the visitor route', 'Add a guard around the probe at the existing station', 'Post a steward near the existing station during sampling'], 0, 'Relocating the task separates visitors from sampling by design. Guards and procedures can reduce remaining exposure where the task still occurs.'],
  ], 2),
};

export const capstone = {
  ...assessment('coastal-survey-capstone', 'Coastal survey rover mission review', [
    ['frames-and-transforms', 'capstone-sample-frame', 'The base is at (1, 2) m, yaw 90°, with a sensor 0.5 m forward. A reference marker lies 2 m ahead of the sensor. Where should the stamped observation appear?',
      ['(3.5, 2) m', '(1, 4.5) m', '(0.5, 4) m'], 1, 'Add the sensor offset before yawing the base-frame point, then translate to the map.'],
    ['inverse-kinematics', 'capstone-probe-range', 'The arm shoulder is at map (1, 2) m with base yaw +90°. The station target is (0.6, 2.6) m in the map. Which base-frame target and ideal reach result follow?',
      ['(0.6, 0.4) m, reachable', '(−0.4, 0.6) m, reachable', '(2.6, −0.6) m, unreachable'], 0, 'Subtract the shoulder origin to get (−0.4, 0.6) m in map axes, then rotate by −90° to obtain (0.6, 0.4) m in base axes. Its radius is about 0.72 m, between 0.20 and 1.00 m.'],
    ['obstacle-avoidance', 'capstone-stop-margin', 'The rover travels at 0.60 m/s with 0.25 s delay and 0.60 m/s² braking magnitude. How much nominal stopping room does it need?',
      ['0.15 m', '0.30 m', '0.45 m'], 2, 'The delay contribution is 0.15 m and the constant-braking contribution is 0.30 m. A physical allowance also considers uncertainty and operating conditions.'],
    ['verification-and-validation', 'capstone-evidence-boundary', 'A stale-scan trace has last capture at 5.00 s, the first decision above 0.25 s age at 5.28 s and command inhibit at 5.28 s. The requirement allows up to 0.05 s after the threshold. The trace omits measured motion. What result belongs in the dossier?',
      ['Command response passed, physical halt unverified', 'Command response failed, physical halt unverified', 'Command response passed, physical halt verified'], 0, 'The inhibit occurred on the first eligible decision, 0.03 s after the threshold. Motion evidence would be needed to verify actual halt.'],
    ['verification-and-validation', 'capstone-zero-failures', 'Thirty independent simulated gate runs from a declared distribution have zero separation failures. What one-sided 95% upper failure bound can you report for that distribution?',
      ['0.0%', '3.3%', '9.5%'], 2, 'Solve (1 − p)^30 = 0.05. The resulting bound applies to the sampled distribution and the independent, common-probability model.'],
  ], 2),
  description: 'Use the made-up coastal survey case to assemble a mission dossier. The score measures how you interpret the test results. Review your dossier against the project criteria.',
  task: `Prepare an auditable survey mission that reaches a coastal monitoring station, places a probe and records an observation with its timestamp and frame.

1. Plan the default route, close the direct gate and compare the detour, then increase the footprint margin to one cell and record the no-route result. For the nominal route, select a run duration that meets both listed limits. Record how you would handle turns.
2. Map a cell centre at column c and row r to map coordinates (0.5c − 4, 3 − 0.5r) m. The goal (10, 2) becomes (1, 2) m. The rover stops there and turns to +90° map yaw before sampling. Use this goal pose in the Frame lab. With its 0.50 m forward mount and 2.00 m forward observation, record the mapped reference marker and an observation time in seconds since mission start, after translation, turning and settling. The arm shoulder coincides with the rover origin, with axes aligned to the base. The sampling point is (0.60, 2.60) m in the map. Convert it to base coordinates, use the Arm lab to select a branch and verify the forward pose, then transform the computed tip back into the map. Repeat the reach check for an alternate point at (1.00, 3.05) m and record the supervisor’s response. For the reachable point, state which tool heading, joint limits and collision checks still matter.
3. Design three additional event traces: a newly blocked segment, an observation stale beyond 0.25 s, and a steward requesting a stop during station approach. Start each trace from a declared state. List the supervisor's and planner's events, timestamps, inhibition, measured-motion evidence needed, and explicit restart checks. For the steward stop, model the steward approaching along the path and use the limits from the simulated approach in the shared-space lesson, and compare results at reported separations 0.86 m and 0.82 m. Keep a software inhibit timestamp and halt separation as separate evidence.
4. Give one row linking the visitor-contact hazard to a risk reduction, a pass criterion, a test record and a remaining limitation. Identify field or bench evidence still needed. Report what zero failures in 30 independent simulated runs would support, and explain what you would change if two landmarks led to ambiguous localization.`,
  criteria: [
    'The dossier connects the goal cell and stamped map observation to the station pose, transforms both map targets into the shoulder frame, and checks the chosen branch by transforming its computed tip back to the map.',
    'The nominal route, detour and no-route outcomes match the specified grid and margins, and selected timing meets both translational limits.',
    'Each fault case has an observable trigger, expected inhibit response, expected measured state and restart condition.',
    'The hazard record traces a risk reduction through its criterion, simulated result and remaining exposure. It reports the statistical bound for the simulated trials and identifies which physical and human-interaction claims still need evidence.',
  ],
};
