import { movingMass, perception } from './introductions.js';
import { lesson } from './lesson.js';
import { sources } from './sources.js';

export const motion = [
  movingMass,
  lesson({
    id: 'robot-dynamics', title: 'Dynamics, loads and joint torque',
    summary: 'Connect joint acceleration, gravity and tool load to the torque an actuator must supply.',
    outcome: 'Estimate the torque budget for a simple arm configuration and distinguish dynamics from geometry.',
    prerequisites: ['what-it-takes-to-move-a-robot', 'jacobians-and-singularities', 'actuators-and-sensors'],
    intuition: 'Hold a bag of sugar against your chest, then at arm’s length. The bag weighs the same, but your shoulder works much harder. Lifting it quickly is harder still.',
    conceptFigures: {
      'Start with one sampling joint': 'lever-arm',
      'Geometry does not give forces': 'joint-coupling',
      'Use static balance as a model check': ['gravity-versus-angle', 'torque-stack'],
      'Forward and inverse dynamics answer different questions': 'two-questions',
    },
    lab: 'joint-torque',
    labPrompt: 'The lab opens on the worked example, 3.92 + 0.32 = 4.24 N·m. Raise the arm to 60° and see the holding torque halve. Then find a load and distance that the 5 N·m motor cannot lift.',
    labModelNote: 'The load is a single point and the arm itself weighs nothing. Friction and gearbox losses are left out, so a real motor needs more.',
    concepts: [
      ['Start with one sampling joint', String.raw`Picture a park sampling arm holding a 1.0 kg sensor horizontally, 0.40 m from one pivot. The sensor’s weight is $1.0\times9.81=9.81$ N. The weight’s line of action is vertical, so the perpendicular lever arm is 0.40 m. The load turns the arm downward with $9.81\times0.40=3.92$ N·m. To hold it steady the motor supplies the same torque upward. If the arm points straight up, the weight passes through the pivot and the gravity moment is zero.

The payload also resists angular acceleration. Model it as a point mass and ignore the arm’s own mass. Its rotational inertia about the pivot is $I=mr^2=0.16$ kg·m². At the horizontal pose an upward acceleration of 2 rad/s² needs $I\alpha=0.32$ N·m in addition to the gravity compensation. The coupled model below describes how multiple joints share these effects.`],
      ['Geometry does not give forces', String.raw`**Dynamics** relates motion to forces and torques. The equation below adds up everything a motor has to supply: speeding the links up, the effects of moving joints on each other, holding against gravity, friction and pushing on something. A simplified rigid-arm balance is
$$
\tau=M(q)\ddot q+C(q,\dot q)\dot q+g(q)+\tau_f+J(q)^T F.
$$
For revolute joints the terms on the right are all in N·m. $M$ is the configuration-dependent inertia matrix, $C\dot q$ the velocity coupling, $g$ the torque needed to balance gravity, and $\tau_f$ the torque needed to overcome friction. $F$ is a tool force in newtons that the robot must exert under the sign convention here, so $J^T F$ is its equivalent actuator demand. Angles are in rad, rates in rad/s and accelerations in rad/s².`],
      ['Use static balance as a model check', 'At rest, joint rates and accelerations are zero, and inertial and velocity-coupling terms drop out. With ideal bearings and no other external load, a downward payload produces a moment equal to its weight times the horizontal lever arm. This check exposes wrong mass units or a missing lever arm in a larger model.'],
      ['Forward and inverse dynamics answer different questions', 'Forward dynamics predicts acceleration from actuator torques and current state. Inverse dynamics computes the torque required for specified motion.\n\nPayload estimates, friction and actuator limits determine whether the torque can actually be delivered. Links that bend and tools that touch something can make the rigid model wrong, even if it was accurate in free air.'],
    ],
    example: ['Reconcile the single-joint budget', 'At the horizontal pose, holding the 1.0 kg sample requires 3.92 N·m. Starting it upward adds 0.32 N·m at that instant, for about 4.24 N·m total. If a measured requirement is much larger, check unmodelled link weight, bearing friction and tool contact before choosing a motor.'],
    extraPractice: [
      ['A 2.0 kg probe is 0.30 m from the pivot on a horizontal arm. Ignore link mass and friction. How much torque balances gravity?', 'The gravity torque is 2.0 × 9.81 × 0.30 ≈ 5.89 N·m, so the actuator needs that magnitude in the opposing direction.'],
      ['A 2.0 kg probe is 0.30 m from the pivot on a horizontal arm. Ignore link mass and friction. How much extra torque supplies 1 rad/s² of upward angular acceleration?', 'The point mass gives inertia 2.0 × 0.30² = 0.18 kg·m². At 1 rad/s² it requires 0.18 N·m beyond the gravity-balancing torque.'],
    ],
    practice: ['At rest with the same payload directly above the pivot, what is its gravity moment about the pivot?', 'Zero in this ideal model. Gravity acts vertically through the pivot, so its perpendicular lever arm is zero. The actuator can still need torque for acceleration, link weight at a different offset or contact.'],
    check: ['A light and a heavy payload follow the same joint poses. Which model predicts their different actuator torques?', ['Forward kinematics', 'Inverse dynamics', 'Inverse position kinematics'], 1, 'Inverse dynamics uses mass and motion together to predict the actuator torque needed for the trajectory.'],
    sources: [sources.dynamics, sources.control],
  }),
  lesson({
    id: 'manipulator-control', title: 'Manipulator tracking and contact',
    summary: 'Combine model-based torque and joint feedback, then choose a contact strategy appropriate to the task.',
    outcome: 'Compute a basic joint torque command and identify what to change for gentle contact.',
    prerequisites: ['robot-dynamics'],
    intuition: 'A sample probe must follow its path through free space. When it touches a surface, forcing the same position can overload the probe or the environment.',
    conceptFigures: {
      'Feedforward and feedback': 'torque-request',
      'Track within hardware limits': 'windup',
      'Control contact deliberately': 'contact-modes',
      'Holding an object adds a different contact problem': 'grip-friction',
    },
    lab: 'joint-tracking',
    labPrompt: 'The controller opens without gravity help and stops well short of 40°. Add gravity help and see the gap close. Then set the speed gain to 0, and after that lower the motor limit below 4 N·m.',
    labModelNote: 'One joint lifts a 1 kg point load on a weightless 0.40 m arm, with perfect sensors and no delay. Contact forces and the integral term are not included.',
    concepts: [
      ['Feedforward and feedback', String.raw`**Feedforward** supplies the torque you expect to need before anything goes wrong. **Feedback** measures how far off the joint is and corrects it.

For one revolute joint a proportional-derivative controller can request $\tau=\tau_{ff}+K_p(q_d-q)+K_d(\dot q_d-\dot q)$. Torques are in N·m, $q_d,q$ in rad, $\dot q_d,\dot q$ in rad/s, $K_p$ in N·m/rad and $K_d$ in N·m·s/rad. Gravity compensation is a common feedforward term. Coupled robots may use inverse dynamics for feedforward.`],
      ['Track within hardware limits', 'A motor cannot give more than its limit, so limit each command to the available torque, account for the change in tracking performance and monitor persistent error.\n\nIntegral action accumulates error and can reduce steady offsets. If an integral term keeps increasing while torque is saturated, overshoot can follow when the actuator leaves saturation. An anti-windup strategy limits that buildup. Sample delays, rate limits and noise can make higher gains less effective or unstable.'],
      ['Control contact deliberately', 'Position control suits free motion when the geometric path is known.\n\nForce control regulates a measured or estimated load once contact is established. Impedance control makes the arm behave like a spring, so that pushing it further off course gives a chosen increase in force. A hybrid task controls force straight into the surface and position along it, which is how you wipe a window.\n\nIn a warehouse insertion task, check approach speed and contact sensing before engaging compliant behaviour.'],
      ['Holding an object adds a different contact problem', 'A probe presses on a surface, while a gripper must keep its payload from slipping or rotating. For an ideal vertical grasp with two opposing pads, each applying 10 N normal force and with friction coefficient 0.30, the combined upward friction capacity is 2 × 0.30 × 10 = 6 N. A centred 5 N sample can balance its weight in this model.\n\nA shifted load can also impose a moment, and wet pads can reduce friction. A general grasp analysis must consider all the forces and moments the contacts can resist.'],
    ],
    example: ['Torque at one instant', 'A joint needs 1.2 N·m feedforward to counter gravity. With 0.10 rad position error, −0.20 rad/s rate error, Kp = 8 N·m/rad and Kd = 1 N·m·s/rad, the request is 1.2 + 0.8 − 0.2 = 1.8 N·m. A 1.5 N·m actuator limit clamps this to 1.5 N·m, so the modelled command is undersupplied by 0.3 N·m.'],
    practice: ['The probe hits a surface while its position target continues moving beyond the surface. What is a better task strategy?', 'Detect contact using a validated measurement and transition to a bounded contact behaviour, such as regulating normal force while allowing compliance. Check that approach speed, force limit and abort conditions are satisfied.'],
    check: ['What is the role of the gravity-compensation term in the example?', ['Correct inferred camera yaw', 'Predict the static load torque before tracking error grows', 'Integrate unachievable torque after saturation'], 1, 'Gravity compensation is feedforward. It estimates the support torque directly from the model.'],
    sources: [sources.control, sources.dynamics, sources.graspFriction],
  }),
  lesson({
    id: 'locomotion', title: 'Wheels, tracks and legs',
    summary: 'Calculate how two independently driven wheels move a robot. Compare the directions other bases can move.',
    outcome: 'Predict straight, turning and spin-in-place motion from wheel rates.',
    prerequisites: ['degrees-of-freedom', 'frames-and-transforms'],
    intuition: 'A survey rover turns left when the right wheel rolls faster. A warehouse platform with different wheel geometry may be able to shift sideways instead.',
    conceptFigures: {
      'An immediate constraint can allow a reachable pose': 'velocity-heading',
      'Match terrain and motion': 'drive-types',
    },
    lab: 'wheel-drive',
    labPrompt: 'The lab opens with the wheels from the worked example. Make both wheels equal, then make them equal and opposite. Watch where the turning centre goes each time.',
    labModelNote: 'The wheels roll without slipping and reach their speed at once. The track is 0.50 m and the wheel radius is 0.10 m.',
    concepts: [
      ['Equal wheels, unequal rates', String.raw`A **differential drive** uses two independently driven wheels on a shared axle. Let $r$ be wheel radius in metres, $b$ the track (wheel separation) in metres, and $\dot\phi_L,\dot\phi_R$ wheel rates in rad/s, positive when they push the base forward. Assuming rolling without slip,
$$
v=\tfrac r2(\dot\phi_R+\dot\phi_L),\qquad
\omega=\tfrac rb(\dot\phi_R-\dot\phi_L).
$$
The midpoint forward speed $v$ is in m/s and yaw rate $\omega$ in rad/s. The right wheel travels farther on a left turn.`],
      ['An immediate constraint can allow a reachable pose', String.raw`At heading $\theta$, the world-frame velocities are $\dot x=v\cos\theta$, $\dot y=v\sin\theta$ and $\dot\theta=\omega$. A car cannot slide sideways into a parking space, but it can get there by turning and driving. This base is the same. Its sideways speed is zero at every instant, and it can still reach a place beside it.

This is a nonholonomic constraint, a constraint on possible velocities that does not reduce the number of coordinates needed to describe a base pose.`],
      ['Match terrain and motion', 'A car uses Ackermann steering, which angles its front wheels so that every wheel turns around the same centre, and typically needs space to turn.\n\nOmni or Mecanum wheels can enable sideways velocity in a suitable planar design, with traction and surface trade-offs. Tracked and skid-steered vehicles can traverse some loose ground but depend on slip in turning.\n\nLegged locomotion can step over discontinuities and needs control of intermittent contacts and balance. Choose from access geometry, surface, payload and slip evidence.'],
    ],
    figureAfter: 'Equal wheels, unequal rates',
    example: ['Turn between plot markers', 'With r = 0.10 m, b = 0.50 m, right rate 6 rad/s and left rate 4 rad/s, midpoint speed is 0.50 m/s and yaw rate is +0.40 rad/s. Ideal turn radius is v/ω = 1.25 m.'],
    practice: ['For the same wheels, what happens at left rate −3 rad/s and right rate +3 rad/s?', 'Midpoint speed is zero. Yaw rate is 0.10 × (3−(−3))/0.50 = +1.20 rad/s, so the robot spins about the axle midpoint.'],
    check: ['The robot faces +x with conventional wheels. Which instantaneous body motion violates its no-slip model?', ['Moving backwards', 'Turning left', 'Sliding directly left'], 2, 'Conventional aligned wheels permit longitudinal rolling and yaw, but no lateral velocity at the axle midpoint.'],
    sources: [sources.locomotion, sources.mobile],
  }),
  lesson({
    id: 'wheel-odometry', title: 'Wheel odometry and dead reckoning',
    summary: 'Add up measured wheel travel to track motion. Keep the smooth local estimate separate from map corrections that can jump.',
    outcome: 'Compute one odometry update and explain why a map-based pose can jump while odometry stays smooth.',
    prerequisites: ['locomotion'],
    intuition: 'Walk across a dark room counting your steps. For a few steps you know where you are. After fifty, small mistakes in length and direction have added up, and you need to touch a wall to check.',
    conceptFigures: {
      'Track how the errors enter': 'odometry-errors',
      'Keep the local frame continuous': 'map-odom-base',
    },
    lab: 'wheel-drive', labOptions: { compare: true, initialLeft: 5, initialRight: 5 },
    labPrompt: 'With 20% slip, compare the counted distance with where the rover really is. Set slip to 0% and make the right wheel 5% larger. One error shortens the path and the other bends it.',
    labModelNote: 'Slip is the same for both wheels and constant. Real slip changes from moment to moment, which makes it harder to correct.',
    concepts: [
      ['Integrate relative motion', String.raw`**Odometry** estimates relative motion. **Dead reckoning** integrates successive motion increments from a starting pose. For wheel travels $\Delta s_L,\Delta s_R$ in metres, set $\Delta s=(\Delta s_R+\Delta s_L)/2$ and $\Delta\theta=(\Delta s_R-\Delta s_L)/b$ in radians. For a short step an arc approximation uses
$$
\Delta x\approx\Delta s\cos(\theta+\Delta\theta/2),\quad
\Delta y\approx\Delta s\sin(\theta+\Delta\theta/2).
$$
Add the position increments in metres and update heading by $\Delta\theta$. For a constant-curvature exact increment, multiply the two position increments by $\sin(\Delta\theta/2)/(\Delta\theta/2)$, with value 1 at zero turn.`],
      ['Track how the errors enter', 'An encoder counts small steps of rotation called ticks. Ticks convert to wheel angle using encoder resolution and gear ratio, then to travel using radius. A shared radius bias scales distance. If one wheel is really a little larger than the software believes, the robot curves while the estimate says it went straight.\n\nSlip produces travel that rotation alone cannot detect. Calibrate against independent distance and turn references on relevant surfaces. Repeated heading error can dominate position drift over a long run.'],
      ['Keep the local frame continuous', 'Robots that use the Robot Operating System (ROS) usually keep two position estimates. The odom frame moves smoothly but may drift slowly away from the truth. The map frame is corrected from landmarks, so it can jump. The map → odom → base_link tree lets the software that finds the robot on the map, called localization, adjust map → odom while local control uses the smooth odom → base_link pose.\n\nA correction in map coordinates is an estimate change, not evidence of physical motion.'],
    ],
    figureAfter: 'Integrate relative motion',
    example: ['One arc increment', 'Starting at zero heading, with right travel 0.30 m, left travel 0.20 m and track 0.50 m, midpoint travel is 0.25 m and yaw change is 0.20 rad. The midpoint approximation gives (0.249, 0.025) m. The exact multiplier sin(0.10)/0.10 ≈ 0.9983 makes the chord just shorter than the arc.'],
    practice: ['On a damp ramp, the wheels indicate 2 m of travel but a known marker moves only 1.6 m relative to the rover. Which datum demonstrates drift in the wheel-only estimate?', 'If the marker measurement is calibrated and aligned to the direction of travel, it independently estimates travel at 1.6 m. The wheel estimate differs by 0.4 m. Check slip, radius and measurement timing before assigning cause.'],
    extraPractice: [
      ['Start at (1, 2) m facing +y. The left wheel travels 0 m and the right travels 0.50 m with a 0.50 m track. Under constant curvature and no slip, compute the new pose.', 'The midpoint travels 0.25 m and yaw increases by 1.00 rad. The chord length is 0.25 × sin(0.50)/0.50 ≈ 0.2397 m at heading π/2 + 0.50 rad. Its increments are about (−0.115, +0.210) m. The new pose is approximately (0.885, 2.210) m at yaw 2.571 rad.'],
    ],
    check: ['Which transform should change when a landmark corrects global position while the local wheel pose remains continuous?', ['map → odom', 'odom → base_link', 'base_link → sensor mount'], 0, 'Localization updates the global relationship to odom. Odometry and fixed sensor calibration keep their own semantics.'],
    sources: [sources.odometry, sources.rep105],
  }),
];

export const estimation = [
  perception,
  lesson({
    id: 'vision-and-perception', title: 'From images and range to perception',
    summary: 'Use a calibrated camera and a depth reading to place an object in space. Explain when the estimate may be unreliable.',
    outcome: 'Reconstruct a camera-frame point from pixel and depth values and identify when the observation is ambiguous.',
    prerequisites: ['what-a-robot-knows-about-place', 'frames-and-transforms', 'actuators-and-sensors'],
    intuition: 'A photo can make a toy car close to the lens look as large as a real car far away. One picture gives the direction to an object but not its distance. A robot needs another measurement before it can say where the object is.',
    conceptFigures: {
      'Projection and calibration': 'pixel-ray',
      'Depth, features and meaning': ['stereo-rays', 'lining-up-clouds', 'box-or-outline'],
      'Use uncertainty at the interface': 'depth-fails',
    },
    lab: 'pixel-depth',
    labPrompt: 'The marker opens at column 420 and 2.0 m, as in the worked example. Change only the depth and watch the marker slide along one ray. Then turn the depth reading off.',
    labModelNote: 'The lens is already corrected, the focal scale is 500 pixels and depth is measured straight ahead. Only the horizontal direction is drawn.',
    concepts: [
      ['Projection and calibration', String.raw`A pinhole camera model draws a straight line from an object through the lens to one pixel. It projects an optical-frame point $(X,Y,Z)$ in metres with $Z>0$ to pixel coordinates $(u,v)$:
$$
u=f_x X/Z+c_x,\qquad v=f_y Y/Z+c_y.
$$
The focal scale factors $f_x,f_y$ and principal point $c_x,c_y$ are in pixels. These are **intrinsics**, the camera's internal geometry. Correct lens distortion before applying the ideal model. The **extrinsics** locate the camera frame relative to the robot.

A pixel alone identifies a ray, so absolute depth needs another cue.`],
      ['Depth, features and meaning', 'Stereo estimates distance by finding the same feature in two calibrated camera views. Draw a ray from each camera through its image of the feature. Where the rays meet locates the feature in space in the ideal model.\n\nAn aligned depth camera may report optical-axis depth or ray length, depending on its interface. Range and depth point sets are called point clouds. Matching a cloud to a known surface can estimate pose.\n\nIterative closest point pairs up nearby points, moves the cloud to bring the pairs together and repeats. It can settle on a wrong match when the starting guess or scene geometry is poor.\n\nDetection finds objects and usually draws a box around each one. Segmentation labels the pixels that belong to an object, so it follows the outline. Neither label alone guarantees valid metre-scale geometry.'],
      ['Use uncertainty at the interface', 'Plain walls, glare, blocked views and motion blur can leave nothing to match between images. Repeated structures can yield plausible wrong matches.\n\nAttach time and frame, reject invalid depth and state the confidence and coverage needed before planning near an object. Mark unobserved space explicitly. Compare model results separately across lighting and surface conditions.'],
    ],
    example: ['Place a station marker', 'After distortion correction a marker is at pixel (420, 250). With focal scales (500, 500) pixels, principal point (320, 250) pixels and optical depth 2.0 m, X = (420−320)/500 × 2.0 = 0.40 m, Y = 0 and Z = 2.0 m. Use the calibrated extrinsics and the base pose at exposure to place it in the map.'],
    practice: ['Two images show equal-size silhouettes but one has no matching depth pixel. Can that silhouette provide the same positional evidence?', 'Only if other geometry, such as known size with known orientation, supplies enough depth information. By itself, the pixel gives a bearing ray. Log missing depth and carry the ambiguity into later decisions.'],
    check: ['What extra quantity converts a calibrated pixel ray into a 3-D camera-frame point?', ['The image dimensions', 'The principal point', 'A depth or range measurement for that ray'], 2, 'Intrinsics establish the ray. A depth or range locates the point along it with the geometry appropriate to that quantity.'],
    sources: [sources.perception, sources.segmentation, sources.rep103],
  }),
  lesson({
    id: 'localization', title: 'Localization against a known map',
    summary: 'Predict possible poses and use a measurement to update their relative probabilities.',
    outcome: 'Normalise a simple probabilistic pose update and interpret residual ambiguity.',
    prerequisites: ['wheel-odometry', 'vision-and-perception'],
    intuition: 'You step out of a lift and every floor looks the same. The first thing you see fits several floors. A poster you recognise makes one of them much more likely. A robot works out where it is by weighing clues in this way.',
    conceptFigures: {
      'Predict, then condition on the observation': 'predict-update',
      'Preserve competing hypotheses': ['two-gates', 'particles-gather'],
      'Distinguish spread from error': 'spread-versus-error',
    },
    lab: 'map-evidence', labOptions: { mode: 'localization' },
    labPrompt: 'Start with one cue at 80%, then add more and watch the rover become clearer at gate A. Set the reliability to 50%. Do more cues help now?',
    labModelNote: 'The rover can only be at gate A or gate B. Every clue is equally strong, and one clue does not affect another.',
    concepts: [
      ['Predict, then condition on the observation', 'Localization estimates pose against a given reference such as a known map. The motion model spreads the old guesses to where the robot may have moved. The observation model then asks, for each possible pose, how likely the actual reading would be there. That number is called the **likelihood**.\n\nA Bayes filter alternates those two operations. Keep the observation time aligned with the state or explicitly model delayed updates.'],
      ['Preserve competing hypotheses', String.raw`Multiply each guess by how well it explains the reading, then scale the results so they add to one. In symbols, for discrete pose hypotheses $x_i$, with predicted probabilities $p_i$ and likelihoods $L_i=p(z\mid x_i)$ for discrete measurement $z$, the updated probability, or **posterior**, is $p_i^+=L_i p_i/\sum_j L_jp_j$. These probabilities are dimensionless.

A small predictive probability $\sum_j L_jp_j$ means this observation was unlikely under the calibrated model and predicted belief. It can motivate a check for mismatch or faulty data. Equal likelihoods at two poses leave their relative probabilities unchanged even when the measurement itself is very unlikely. If the denominator is zero, the observation cannot be normalised under the model.

A particle filter keeps many guesses of the position, called particles. Guesses that explain the reading are copied and the others are dropped. The guesses can form several groups, so more than one possible place can stay in play.`],
      ['Distinguish spread from error', 'A wide answer, or one with several peaks, tells you that the robot is unsure. A narrow answer can still be wrong if the robot mistook one landmark for another or trusts its sensor too much.\n\nCheck map ambiguities with independent observations and report whether the remaining uncertainty is compatible with the current task. A close-range sampling action can require tighter validity checks than coarse route following.'],
    ],
    example: ['Two possible gates', 'Start with equal probabilities of being at gates A and B. A distinctive return has likelihood 0.8 at A and 0.2 at B. Multiply to obtain weights 0.4 and 0.1, then divide each by 0.5. The result is (0.8, 0.2), leaving the second gate plausible.'],
    practice: ['What happens to that posterior if a fresh independent cue then has equal likelihood at both gates?', 'Both weights receive the same factor. After normalisation the posterior remains (0.8, 0.2). The cue does not distinguish the pose hypotheses.'],
    extraPractice: [
      ['Both gates assign the observed cue a likelihood of 0.01. Starting from (0.8, 0.2), what do the predictive probability and posterior tell you?', 'The predictive probability is 0.8 × 0.01 + 0.2 × 0.01 = 0.01. The cue is surprising under the model, so investigate the observation or model. The posterior is still (0.8, 0.2) because the cue favours neither gate.'],
    ],
    check: ['The estimated pose distribution has two separate peaks in a repeated corridor. How should you interpret the mean between them?', ['It can be an unlikely pose between two plausible locations', 'It must be the most probable pose', 'It proves that either peak is a calibration fault'], 0, 'An arithmetic mean summarises location but can land in an area of low posterior probability.'],
    sources: [sources.mobile, sources.locomotion],
  }),
  lesson({
    id: 'sensor-fusion', title: 'Sensor fusion and inconsistent evidence',
    summary: 'Give more weight to the more precise independent reading. Check a surprising reading against the expected uncertainty before using it.',
    outcome: 'Combine two scalar estimates with a variance-weighted update and state its assumptions.',
    prerequisites: ['localization', 'vision-and-perception'],
    intuition: 'Two friends guess the length of a table. One used a tape measure and the other glanced at it. You would settle on a number close to the tape measure, not halfway between the two.',
    conceptFigures: {
      'Weight by useful precision': ['weighted-fusion', 'grow-and-shrink'],
      'Compare the observation with what was predicted': 'innovation-gate',
      'Check shared errors and time': 'double-count',
    },
    lab: 'estimate-fusion',
    labPrompt: 'The lab opens on the worked example and gives 1.270 m. Make the landmark less certain and watch the result move towards the wheels. Then count the landmark twice and see how the uncertainty shrinks without new evidence.',
    labModelNote: 'Both estimates are single numbers with bell-shaped, independent errors. The drawn check calls a difference surprising above 3 standard deviations.',
    concepts: [
      ['Weight by useful precision', String.raw`**Variance** measures how widely an estimate may be spread. It is the standard deviation squared. Dividing by it gives a precise estimate more say. For two independent unbiased estimates with bell-shaped (Gaussian) errors, $x_1,x_2$ in metres with known variances $P_1,P_2$ in m², the fused mean and variance are
$$
\hat x=\frac{x_1/P_1+x_2/P_2}{1/P_1+1/P_2},\qquad
P=\frac{1}{1/P_1+1/P_2}.
$$
The smaller variance gives larger weight. This is the scalar case of a linear Gaussian update.

In a Kalman filter a motion model first predicts where the robot is, how unsure it is, and how the errors move together (the covariance). A measurement then corrects them. For one-dimensional motion where an independently estimated increment $u$ in metres has variance $Q$ in m², predict $x_1=x_{\rm prev}+u$ and $P_1=P_{\rm prev}+Q$ at the measurement time, where $x_{\rm prev}$ and $P_{\rm prev}$ are the previous fused mean and variance.

The extended Kalman filter handles curved models by treating them as straight near the current estimate. It can mislead when the curve is strong or when two separate answers are possible.`],
      ['Compare the observation with what was predicted', String.raw`The **innovation** is the measurement minus its predicted value. For two independent scalar estimates of the same quantity, the innovation $e=x_2-x_1$ in metres has predicted variance $S=P_1+P_2$ in m². A consistency gate can compare the dimensionless $|e|/\sqrt S$ to a threshold chosen for the scenario. When it is unusually large, check whether the right landmark was matched, and then check the timestamps, calibration and motion.

A passing gate alone does not establish validity.`],
      ['Check shared errors and time', 'Fusing two estimates derived from the same wheel ticks as if independent double-counts evidence. Shared systematic errors can survive both estimates. Delayed measurements compare the wrong physical states unless transported or applied at the right time.\n\nLog sample times, transforms and the source of each estimate. Use a model that includes how their errors are linked, or leave out the repeated input.'],
    ],
    example: ['Predict with wheels, correct with a landmark', 'The preceding position estimate is 0.60 m with variance 0.04 m². Wheel odometry adds +0.40 m with independent increment variance 0.05 m². The prediction is x₁ = 1.00 m with P₁ = 0.09 m². A landmark estimates x₂ = 1.3 m with P₂ = 0.01 m². The second estimate has nine times the weight of the first. The fused result is 1.27 m with variance 0.009 m² and standard deviation about 0.095 m. The innovation 0.30 m is about 0.95 standard deviations of the difference.'],
    practice: ['A second software node forwards the same landmark estimate. Should adding it as a third independent estimate shrink variance?', 'No. It is the same physical observation. Treat a duplicate as redundant, or model the dependence explicitly when estimates share information.'],
    extraPractice: [
      ['At the next tick there is no landmark. From the fused 1.27 m with variance 0.009 m², predict after a +0.20 m increment with independent variance 0.04 m². What happens to uncertainty?', 'Prediction gives 1.47 m and 0.049 m². Variance grows because the motion increment adds uncertainty and no new measurement corrects it.'],
    ],
    check: ['Variance becomes much smaller after repeated updates from the same image. What should you investigate first?', ['Whether the update double-counts shared evidence', 'Whether all future imagery must have lower noise', 'Whether the map axes can be removed'], 0, 'Repeated processing of one image does not provide independent evidence. A filter that assumes independence can report unjustified precision.'],
    sources: [sources.mobile, sources.perception],
  }),
  lesson({
    id: 'occupancy-mapping', title: 'Occupancy grids and ray evidence',
    summary: 'Separate observed free space, obstacle evidence and unobserved cells.',
    outcome: 'Apply inverse sensor evidence to a range ray and interpret unknown cells under explicit assumptions.',
    prerequisites: ['sensor-fusion', 'localization'],
    intuition: 'Shine a torch across a dark room until the light lands on a box. The path of the light must be empty and something is where it lands. You have learned nothing about the space behind the box.',
    conceptFigures: {
      'Turn one beam into three evidence classes': 'beam-evidence',
      'Update the chance that one cell is occupied': 'odds-steps',
      'Accumulate evidence using log odds': 'log-odds-scale',
      'Make map assumptions visible': 'smeared-map',
    },
    lab: 'map-evidence', labOptions: { mode: 'occupancy' },
    labPrompt: 'Add readings with a return in cell 5. Check the cells before and behind it, then choose No return and compare which cells are marked free.',
    labModelNote: 'The rover’s position is known exactly. “No return” means the beam reached its full range without hitting anything. A lost or faulty reading would tell you nothing.',
    concepts: [
      ['Turn one beam into three evidence classes', 'An occupancy grid divides space into cells, each with an estimate of being occupied. The rule that turns one reading into evidence about cells is called an inverse sensor model. In a simple one, cells before a valid range hit receive free evidence, the hit cell receives occupied evidence, and cells behind it are unchanged.\n\nWith a validated maximum-range no-return convention, traversed cells can receive free evidence up to the range limit. A sensor fault or undetermined return warrants an explicit missing reading instead.'],
      ['Update the chance that one cell is occupied', String.raw`Odds compare the chance that something is true with the chance that it is not. Odds of 3 mean three to one. Evidence multiplies odds, and logarithms turn that multiplying into adding. Before the beam arrives the cell has occupancy probability 0.50, so its occupied-to-free odds are $0.50/(1-0.50)=1$ and its log odds are $\ln(1)=0$. With that same prior, the simple inverse sensor model assigns 0.75 to a hit. Its odds are $0.75/0.25=3$ and its log odds are $\ln(3)$. Add that evidence to the cell’s starting 0 and exponentiate to get updated odds $e^{\ln(3)}=3$. Convert the odds back to probability, $3/(1+3)=0.75$.

A second conditionally independent hit with the same evidence would give odds $3\times3=9$, or probability 0.90. Replay the same beam twice and the observations share the same causes and errors. Counting the replay as new evidence would report an unjustified 0.90. If the next independent observation instead supports free space with occupancy probability 0.25, it contributes $\ln(1/3)$ and returns the cell to 0.50 after **two** observations. A cell behind the hit can also stay at 0.50, with **zero** observations. Keep the observation count or coverage flag to tell them apart.`],
      ['Accumulate evidence using log odds', String.raw`For occupancy probability $p\in(0,1)$, log odds are $\ell=\log(p/(1-p))$, and $p=1/(1+e^{-\ell})$.

For a cell and the usual fixed-prior approximation, update $\ell_t=\ell_{t-1}+\ell(z_t)-\ell_0$ using the log odds from the inverse sensor model and prior log odds $\ell_0$. All these terms are dimensionless. With a 0.5 prior its log odds are zero. Limiting how large the total can grow, called clamping, lets the map change its mind when something really moves.`],
      ['Make map assumptions visible', 'Occupancy mapping with known poses holds the observation origin and direction fixed during each update. A bad pose smears obstacles and can invent free space. Cell resolution affects gaps and obstacle extent.\n\nA prior of 0.5 should be distinguished from contradictory but numerous observations near 0.5 using an evidence count or coverage flag. A route planner should declare how it treats unknown cells.'],
    ],
    example: ['Evidence on a short beam', 'The beam crosses cells 1–4 and hits cell 5. Starting at 0.50, apply one free update of −ln(3) to each of cells 1–4 and one occupied update of +ln(3) to cell 5. Their occupancy odds become 1:3 and 3:1, respectively. That gives probabilities 0.25 and 0.75. Far-side cells stay at their prior 0.50 with no observations.'],
    extraPractice: [
      ['A new occupancy grid cell has prior probability 0.50 and receives a beam update giving occupancy evidence 0.20. What are the updated occupancy odds?', 'The prior odds are one. The update gives odds of 0.20/0.80 = 1/4.'],
      ['A new occupancy grid cell has prior probability 0.50 and receives a beam update giving occupancy evidence 0.20. What are the updated occupancy log odds?', 'Take ln(1/4) ≈ −1.386. The negative sign indicates stronger evidence for free space.'],
      ['A new occupancy grid cell has prior probability 0.50 and receives a beam update giving occupancy evidence 0.20. What is the updated occupancy probability?', 'Convert odds of 1/4 back to probability, (1/4)/(1 + 1/4) = 0.20.'],
      ['A new occupancy grid cell has prior probability 0.50 and receives a beam update giving occupancy evidence 0.20. A mapper receives the same beam packet twice. What should the second delivery do to the occupancy estimate?', 'The duplicate supplies no independent evidence. Deduplicate it so the first update remains the only contribution.'],
    ],
    practice: ['A lidar return marks a leaf at 3 m. What should you infer about a cell at 4 m along that ray?', 'This beam provides no direct evidence about the 4 m cell because the leaf occludes it in the simple ray model. Preserve prior or earlier evidence for that cell.'],
    check: ['Which cell should normally receive occupied evidence from one valid hit?', ['Every cell beyond the hit', 'The hit cell', 'Every cell traversed before the hit'], 1, 'The return supports occupancy near its endpoint. Traversed cells can receive free evidence and occluded cells stay unchanged.'],
    sources: [sources.mobile, sources.locomotion],
  }),
];
