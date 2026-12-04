import { scoredQuestion } from './lesson.js';

function assessment(id, title, entries) {
  return { id, title, questions: entries.map(([lessonId, questionId, ...item]) => scoredQuestion(lessonId, questionId, item)) };
}

export const checks = {
  bodies: assessment('robot-bodies-assessment', 'Robot bodies and measurements', [
    ['frames-and-transforms', 'mount-transform', 'A rover is at (1, 0) m and yaw +90°. A sensor 0.5 m ahead observes a station another 1 m forward. Where is the station in the map?',
      ['(2.5, 0) m', '(1, 1.5) m', '(0.5, 1) m'], 1, 'In base axes the observation is (1.5, 0) m. Rotate to (0, 1.5) m and add the base origin.'],
    ['actuators-and-sensors', 'gear-speed', 'A motor turns at 20 rad/s before an ideal 10:1 reduction. What output speed should a sensor on the driven shaft observe?',
      ['2 rad/s', '20 rad/s', '200 rad/s'], 0, 'The motor makes ten turns for each turn of the driven shaft, so the output rate is one tenth of the input rate.'],
    ['robot-architecture', 'responsibility', 'Which combination supports correct use of a delayed range observation during motion?',
      ['Increase motor torque and measure the current position', 'Reissue the mission goal using the newest timestamp', 'Keep capture time and transform the measurement using the pose at capture'], 2, 'Time and frame are part of the measurement contract. A newer pose would describe a different physical relation.'],
  ]),
  geometry: assessment('manipulator-geometry-assessment', 'Manipulator geometry', [
    ['forward-kinematics', 'pose-check', 'A two-link arm uses lengths 0.6 m and 0.4 m with relative joint angles +90° and +90°. Where is the tip?',
      ['(0.4, 0.6) m', '(−0.4, 0.6) m', '(0, 1.0) m'], 1, 'The first link points along +y and the second along −x at absolute heading 180°.'],
    ['inverse-kinematics', 'workspace-hole', 'For that arm, a target is 0.15 m from its shoulder with no orientation constraint. What is its status?',
      ['Reachable at full extension', 'Reachable with two unrestricted branches', 'Unreachable because it is inside the folded radius'], 2, 'The closest distance is the link-length difference, 0.20 m.'],
    ['jacobians-and-singularities', 'branch-merge', 'At full extension, an inverse solution reaches the target. What extra condition limits local position tracking?',
      ['The position Jacobian loses rank', 'Each joint angle measures an absolute heading', 'The shoulder axes become camera axes'], 0, 'The collinear links allow only one first-order tip-motion direction for this task.'],
  ]),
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
    ['verification-and-validation', 'trace-scope', 'A virtual test passes three injected fault scenarios. Which subsequent check addresses the staff interaction claim?',
      ['Increase the simulated wheel torque', 'Observe representative staff identifying the hold and following the procedure', 'Rerun the same three scenarios without recording input times'], 1, 'Operational validation must address the real people and conditions named in the claim.'],
  ]),
};

export const capstone = {
  ...assessment('coastal-survey-capstone', 'Coastal survey rover mission review', [
    ['frames-and-transforms', 'capstone-sample-frame', 'The base is at (1, 2) m, yaw 90°, with a sensor 0.5 m forward. A sample lies 2 m ahead of the sensor. Where should the stamped sample appear?',
      ['(3.5, 2) m', '(1, 4.5) m', '(0.5, 4) m'], 1, 'Add the sensor offset before yawing the base-frame point, then translate to the map.'],
    ['inverse-kinematics', 'capstone-probe-range', 'The 0.6 m and 0.4 m links are asked to place the probe 1.05 m from the shoulder. What mission evidence is appropriate?',
      ['An unreachable result for the ideal model and a request to reposition', 'An elbow switch using the same base pose', 'A feasible pose certified by reducing speed'], 0, 'The ideal outer radius is only 1.00 m. Joint limits and obstacles can further reduce reach.'],
    ['obstacle-avoidance', 'capstone-stop-margin', 'The rover travels at 0.60 m/s with 0.25 s delay and 0.60 m/s² braking magnitude. How much nominal stopping room does it need?',
      ['0.15 m', '0.30 m', '0.45 m'], 2, 'The delay contribution is 0.15 m and the constant-braking contribution is 0.30 m. A physical allowance also considers uncertainty and operating conditions.'],
    ['verification-and-validation', 'capstone-evidence-boundary', 'In the test, a stale scan triggers a timely software inhibit. Which claim can be scored directly from the trace?',
      ['The commanded inhibit met the stale-scan response bound', 'Stopping distance was acceptable on all surfaces', 'All safety functions were compliant'], 0, 'The trace can establish command-level response for its specified fixture. Physical stop performance and applicable safety requirements need separate evidence.'],
  ]),
  description: 'Use the synthetic coastal survey case to assemble a mission dossier. The score measures interpretation of fixture results. Review your dossier against the project criteria.',
  task: `Prepare an auditable survey mission that reaches a coastal monitoring station, places a probe and records an observation with its timestamp and frame.

1. Plan the default route, close the direct gate and compare the detour, then increase clearance until the route is blocked. For the nominal route, select a run duration that meets both listed limits. Record how you would handle turns.
2. Map a cell centre at column c and row r to map coordinates (0.5c − 4, 3 − 0.5r) m. The goal (10, 2) becomes (1, 2) m. The rover stops there and turns to +90° map yaw before sampling. Use this goal pose in the Frame lab and declare an observation time in seconds since the mission start, after the selected translation, turning and settling. Record one verified arm pose and one unreachable target in the Arm lab. State how the actual survey geometry could invalidate the reachable solution.
3. Design three additional event traces: a newly blocked segment, an observation stale beyond 0.25 s, and a steward requesting a stop during station approach. Start each trace from a declared state. List the supervisor's and planner's events, timestamps, inhibition, measured-motion evidence needed, and explicit restart checks.
4. State the verified model evidence and the field or bench evidence still needed. Include what you would change if two landmarks led to ambiguous localization.`,
  criteria: [
    'Transform direction, units, time and arm branch or reach status are reproducible from the recorded inputs.',
    'The nominal route, detour and no-route outcomes match the specified grid and margins, and selected timing meets both translational limits.',
    'Each fault case has an observable trigger, expected inhibit response, expected measured state and restart condition.',
    'The evidence record distinguishes model results from physical and human-interaction claims, with stated limits for each.',
  ],
};
