import { robotBody, armShape, localMotion } from './introductions.js';
import { lesson } from './lesson.js';
import { sources } from './sources.js';

export const bodies = [
  robotBody,
  lesson({
    id: 'robot-architecture', title: 'Anatomy of an autonomous robot',
    prerequisites: ['what-makes-a-robot'],
    summary: 'Follow a measurement and a motion command through a civil survey robot.',
    outcome: 'Assign sensor, estimate, plan, actuation and supervision responsibilities to the right subsystem.',
    minutes: 10,
    intuition: 'A coastal monitoring robot reaches a boardwalk junction. A range sensor sees something ahead, the sampling arm is still extended, and the route card says to turn. Which component decides whether motion can continue?',
    conceptFigures: {
      'Timescales and authority': 'authority-rates',
      'React now, plan ahead or do both': 'react-or-plan',
    },
    concepts: [
      ['From observation to motion', 'A **sensor** measures a physical quantity. The estimator is the software that turns readings into a best guess of the **state**: the robot’s position and orientation, together called its **pose**, and its speed.\n\nA planner proposes a sequence of motions to achieve a goal. A controller takes the current state and the desired motion and computes commands. An **actuator** converts a command into physical force or motion. Feedback feeds measurements of the consequences back into the loop.'],
      ['Timescales and authority', 'The survey mission might decide what station to visit every few seconds. Wheel control runs more often so the wheels keep correcting themselves between slow mission updates.\n\nA supervisory layer checks whether inputs are fresh, whether the arm is stowed for travel and whether motion remains permitted. A local timeout can revoke a command without waiting for the mission computer to respond.'],
      ['React now, plan ahead or do both', 'A reactive layer responds directly to current observations. A deliberative layer reasons over a goal, a model and possible future actions.\n\nA hybrid architecture combines both and says which request wins when they disagree. A range-based pause can act immediately while a route planner considers a detour. One component should own each final actuator command, with explicit authority for inhibition.'],
    ],
    figureAfter: 'From observation to motion',
    example: ['Pause at the boardwalk', 'The sensor reports an obstruction and its measurement time. The local supervisor inhibits forward travel. The controller commands a stop and reports measured wheel speed. The mission layer waits for permission before requesting a detour, even if its earlier plan still crosses the junction.'],
    practice: ['The mission computer loses its connection while a rover is rolling. Where should a timeout be checked?', 'Check command age at the local controller or independent inhibit path, where the last command can be revoked even while the mission computer is unreachable. The mission layer can separately report the interruption to the operator.'],
    check: ['Which responsibility belongs to the controller?', ['Pick the next survey station', 'Estimate pose from wheel and range data', 'Turn speed error into a motor request'], 2, 'The controller compares measured and desired motion and computes an actuator request.'],
    takeaway: 'Trace two flows. Information moves towards decision-making, and limited commands move back towards the motors and wheels.',
    sources: [sources.architecture, sources.hardware],
  }),
  lesson({
    id: 'degrees-of-freedom', title: 'Degrees of freedom and workspace',
    summary: 'Distinguish the coordinates that describe a robot from the motions its task or wheels allow.',
    outcome: 'Count independent configuration coordinates and name the associated task coordinates.',
    minutes: 11, prerequisites: ['robot-architecture'],
    intuition: 'An arm can swing its sensor to many points. Whether it can also aim the sensor in any direction at each point depends on how many joints can move independently.',
    conceptFigures: {
      'Count independent choices': 'count-freedoms',
      'Task coordinates and workspace': 'workspace-ring',
      'Read the arm before moving it': 'read-the-arm',
      'Count a planar linkage with a closed loop': 'four-bar',
      'Configuration versus immediate motion': 'sideways-parking',
    },
    lab: 'arm-workspace', labOptions: { mode: 'joints', shoulder: 0, elbow: 90 },
    labPrompt: 'Leave the shoulder at 0° and move the elbow from 90° to 0°. Watch the tip move out to the edge of the ring. Then turn only the shoulder and check that the tip distance does not change.',
    labModelNote: 'The shaded ring shows every place the tip can reach if both joints can turn all the way round. On a real arm, a stop, a cable or the arm’s holder can block some of them.',
    concepts: [
      ['Count independent choices', 'A **configuration** specifies the shape and placement of the robot. A degree of freedom is one independent coordinate needed to describe that configuration locally.\n\nA revolute joint rotates about an axis and a prismatic joint slides along one. Two independent revolute joints give a fixed-base planar arm two joint coordinates. Links can also form a closed loop, as the four sides of a folding gate do. Turning one hinge then forces the others to follow, so counting hinges gives too many freedoms.'],
      ['Task coordinates and workspace', 'A task can specify only the tool position or also require an orientation. The **workspace** is every position or pose the mechanism can reach. In a plane, a full tool pose needs three numbers: two for position and one for heading.\n\nA two-joint arm can usually manage two independent task components locally. An arbitrary pose imposes a third requirement, which most joint configurations cannot satisfy.'],
      ['Read the arm before moving it', 'In the lab, zero shoulder angle points the first link along +x. The elbow angle is measured from the first link to the second. Positive rotation turns counterclockwise on this plot. The aligned tool heading is the sum of those angles, measured from base +x.\n\nThe 0.6 m and 0.4 m links reach 1.0 m when aligned and fold back to 0.2 m. With unrestricted joints, the position workspace fills the ring between those radii.'],
      ['Count a planar linkage with a closed loop', String.raw`Grübler’s count for planar rigid links joined by simple revolute or prismatic joints is $3(N-1)-2j$. $N$ counts links including the ground, and $j$ counts joints. Each movable link starts with three freedoms and each joint removes two. A four-bar gives $3(4-1)-2(4)=1$. This count assumes the removed constraints are independent. A redundant brace can impose constraints already satisfied by the geometry, requiring a separate mobility analysis.`],
      ['Configuration versus immediate motion', 'A planar differential-drive base has three pose coordinates. Its conventional wheels can roll forward and turn the base, but they resist sideways motion without slip. This is a velocity constraint, so the base can still reach a point beside it by turning, driving and turning again.'],
    ],
    example: ['One sampling position, different demands', 'A base stays parked. With two arm angles, a tip position in the plane usually uses both freedoms. Adding the condition that a flat sampling head must stay horizontal can rule out that position, even though the plot still marks the position as reachable.'],
    practice: ['A planar arm has one revolute joint and a gripper that opens and closes on a slide. How many independent joint coordinates describe it?', 'Two. One is the arm angle and the other is the jaw opening.'],
    extraPractice: [['A gripper slides symmetrically about a fixed tool centre. Does opening it add a translation coordinate at that point?', 'No. Its joint coordinate changes jaw separation while the defined tool point stays fixed.']],
    check: ['How many pose coordinates describe a free rigid body moving in a plane?', ['Two, because a point has x and y', 'Three, because heading is independent of x and y', 'Four, because each wheel has an angle'], 1, 'Translation has two independent components in a plane, and rotation adds one. Wheel angles can be separate configuration variables for a particular robot.'],
    sources: [sources.mobility, sources.locomotion],
  }),
  lesson({
    id: 'frames-and-transforms', title: 'Frames, poses and transforms',
    summary: 'Place a sensor reading on the map by accounting for where the sensor is mounted and which way the robot faces.',
    outcome: 'Compose two rigid transforms in the correct order and invert a frame relationship.',
    prerequisites: ['degrees-of-freedom'],
    intuition: 'A friend on the phone says the café is on their left. You cannot find it on a map until you know where they are standing and which way they face. A camera report of a marker ahead has the same problem.',
    conceptFigures: {
      'Origins, axes and heading': 'axes-conventions',
      'Compose in the direction of the subscripts': ['compose-transforms', 'pose-at-capture'],
      'Invert the pose or change the representation': 'invert-pose',
    },
    lab: 'frame-transform',
    labPrompt: 'Start at a heading of 90° and read the four steps beside the map. Turn the rover to 0°. The first two steps stay the same because the rover sees the same thing. Which two change?',
    labModelNote: 'The lab works on a flat map, and the sensor points the same way as the rover. A real camera names its axes differently, so it needs one more turn.',
    concepts: [
      ['Origins, axes and heading', 'A **coordinate frame** assigns an origin and axes. In this course a body frame uses x forward, y left and z up. Turning on the spot is called **yaw**. Positive yaw is anticlockwise seen from above, which rotates x towards y about +z.\n\nA camera optical frame uses z forward, x right and y down by the Robot Operating System (ROS) convention. Store the frame name and the time with every observation.'],
      ['Compose in the direction of the subscripts', String.raw`A **transform** converts coordinates from one frame to another. It turns the point to match the new axes and then shifts it by the distance between origins. Write $T_{AB}$ for the transform that takes coordinates in B to A.

For a column-vector point, $p_A=R_{AB}p_B+t_{AB}$, with $R_{AB}$ a unitless rotation matrix, and $p_A$, $p_B$ and $t_{AB}$ in metres. Translation is the origin of B expressed in A.

To turn and shift in one multiplication, we add one more number to the coordinates, 1 for a point and 0 for a direction. In the plane a point becomes $[x,y,1]^T$, and the transforms multiply as $T_{AC}=T_{AB}T_{BC}$. Apply the rightmost transform first. The 0 means that a shift leaves a direction unchanged.

Use the pose that the robot had when the reading was taken. If the rover has driven on by 1 m before the reading arrives, its newer pose would put the marker 1 m too far along.`],
      ['Invert the pose or change the representation', String.raw`To go back from A to B, undo the shift first and then undo the turn. The inverse uses $R_{BA}=R_{AB}^{T}$ and $t_{BA}=-R_{AB}^{T}t_{AB}$. The transpose reverses a rotation without mirroring. Changing only the sign of the shift is usually wrong, because the shift is still written along the old axes.

In three dimensions the same block form uses a $3\times3$ rotation. The angular and linear velocity of a rigid body can be represented together as a **twist**. Specify the reference frame and the point at which the linear velocity is defined.

A unit quaternion is an alternative representation of that rotation, commonly carried in messages. Specify the quaternion component order and validate its unit norm.`],
    ],
    example: ['Locate a tagged station', 'A robot origin is at (1, 2) m in the map. Its heading is +90°. A point at (2, 0) m in the base rotates to (0, 2) m in map axes. Adding the origin gives (1, 4) m. To recover the base coordinates, subtract (1, 2) m and rotate −90°.'],
    practice: ['The sensor is 0.5 m forward of the base, with parallel axes. The observation is 2 m forward of the sensor. The base pose is (1, 2) m, +90°. Where is the observation in the map?', 'The base observation is (2.5, 0) m. After yaw it is (0, 2.5) m relative to the base in map axes. Its map coordinates are (1, 4.5) m.'],
    extraPractice: [
      ['Starting with that +90° base pose and map point (1, 4.5) m, recover the point in the base frame. Where would a unit direction along map +y point in the base?', 'Subtract the base origin to get (0, 2.5) m, then rotate by −90° to obtain (2.5, 0) m in the base. Rotate the unit direction (0, 1) by −90° with no translation. It points along base +x.'],
    ],
    check: ['A vector expressed in C must be expressed in A. Which transform product has the right order?', ['T_AB × T_BC', 'T_BC × T_AB', 'T_BA × T_CB'], 0, 'T_BC first expresses the vector in B, then T_AB expresses it in A.'],
    sources: [sources.frames, sources.forward, sources.rep103],
  }),
  lesson({
    id: 'actuators-and-sensors', title: 'Actuators and sensing chains',
    summary: 'Choose sensors that report different parts of the motion. Explain how gearing changes speed and torque and why a command can exceed the motor’s limits.',
    outcome: 'Specify what two sensors measure, one failure cue for each and an actuator performance limit.',
    prerequisites: ['robot-architecture', 'frames-and-transforms'],
    intuition: 'On gravel, the motor can turn while the rover barely moves. An encoder still counts rotation and the battery can draw high current. Each signal describes a different part of the event.',
    conceptFigures: {
      'Where torque and speed go': 'gear-reduction',
      'Choose sensors that report different things': 'what-sensors-see',
      'Calibration and freshness': 'clipped-and-stale',
    },
    concepts: [
      ['Where torque and speed go', String.raw`Torque is turning effort. A small motor spins fast with little of it, and a wheel needs the opposite. Gears trade speed for torque.

For ideal reduction $N=\omega_m/\omega_o$, output torque is $\tau_o=N\tau_m$. Angular rates $\omega_m,\omega_o$ are in rad/s and torques $\tau_m,\tau_o$ in N·m.

A real transmission loses power and may have backlash, a range of lost motion when the load reverses. Current, temperature and peak/continuous torque limits bound how long an actuator can hold a request.

A servo measures its own motion and corrects it. A stepper motor moves in fixed steps and is often driven without checking, so it can miss steps under load.`],
      ['Choose sensors that report different things', 'A joint encoder measures shaft angle. On a geared axis an output encoder can observe play that a motor-side encoder misses.\n\nAn inertial measurement unit (IMU) senses turning rate and specific force, which is the acceleration it feels including the support that holds it up against gravity. A camera measures image brightness or colour, and lidar measures distance along laser beams that it sends out.\n\nA force or tactile sensor can detect contact or load at the sampling head. List what each sensor observes directly before asking an estimator for position, velocity or environment labels.'],
      ['Calibration and freshness', 'Calibration estimates parameters such as an encoder zero, camera geometry or a mounting transform. Record units, sample time, frame, range, resolution, missing-data behaviour and expected latency.\n\nA saturated reading has hit the end of the sensor’s range, so the real value may be larger. A stale reading may still be within range but describes an earlier situation. A controller can bound a requested torque yet still fail its tracking objective when saturation lasts.'],
    ],
    example: ['Choose a wheel reduction', 'With an ideal 12:1 reduction, 24 rad/s at 0.15 N·m becomes 2 rad/s at 1.8 N·m. The ideal power is 3.6 W on either side. At 80% transmission efficiency under this operating condition, output torque at that speed is 1.44 N·m. Confirm the continuous motor and reducer ratings for the intended duty.'],
    practice: ['An encoder reports expected speed but a camera sees no scene motion. What physical effect can explain this?', 'A driven wheel can spin on loose gravel while the robot body stays nearly still.'],
    extraPractice: [['An encoder reports expected speed but a camera sees no scene motion. What independent observation could help check actual motion?', 'Measure movement against a known stationary landmark or check inertial yaw during a commanded turn. Verify the camera is receiving recent frames with usable features.']],
    check: ['What does a motor-side encoder directly observe?', ['Angular position of the motor shaft', 'Ground distance travelled by the chassis', 'Contact force at the wheels'], 0, 'The shaft angle is a direct observation. Travel additionally depends on the transmission, wheel radius and contact with the ground.'],
    sources: [sources.hardware, sources.locomotion],
  }),
];

export const geometry = [
  armShape,
  lesson({
    id: 'forward-kinematics', title: 'Forward kinematics of a robot arm',
    summary: 'Use joint values and link geometry to calculate the tool position and heading.',
    outcome: 'Calculate the pose of a planar two-link arm and explain why elbow angles are relative.',
    prerequisites: ['a-robot-arm-as-a-chain', 'degrees-of-freedom', 'frames-and-transforms'],
    intuition: 'An arm encoder reports 90° at the shoulder and −90° at the elbow. The second link points right because the elbow measurement is relative to the first link.',
    conceptFigures: {
      'Translate after each relative rotation': 'fk-add-angles',
      'Add the two displacement vectors': 'fk-two-vectors',
      'Scale the description to three dimensions': 'spatial-chain',
    },
    lab: 'arm-workspace', labOptions: { mode: 'forward', shoulder: 90, elbow: -90 },
    labPrompt: 'The arm opens with the first link straight up and the second level. Turn the elbow to 0° and predict where the tip will go before you look at the two sums.',
    labModelNote: 'The links are 0.6 m and 0.4 m long, and the tool sits exactly at the end of the second one.',
    concepts: [
      ['Translate after each relative rotation', String.raw`**Forward kinematics** maps known joint coordinates to a tool pose. Let $q_1$ and $q_2$ be the shoulder angle and the relative elbow angle in radians. The first link points at $q_1$, and the second at $q_1+q_2$. If each joint frame starts on its rotation axis, a rotation followed by an offset along the rotated link gives the next origin. The tool heading in base axes is $q_1+q_2$ for an aligned tool.`],
      ['Add the two displacement vectors', String.raw`For lengths $L_1,L_2$ in metres, the tip position $(x,y)$ in metres is
$$
x=L_1\cos q_1+L_2\cos(q_1+q_2),
\qquad
y=L_1\sin q_1+L_2\sin(q_1+q_2).
$$
Multiplying the transforms along the chain gives the same result. With a sensor mount on the tip, multiply by that extra fixed frame transform before converting observations.`],
      ['Scale the description to three dimensions', 'A spatial arm uses a repeated transform across each link and joint. Revolute joints change a relative rotation and prismatic joints change a relative translation.\n\nA tree stores one parent per child and each end effector follows its own chain. One alternative to frame-by-frame joint tables is the product of exponentials, which composes motions about joint screw axes with a reference tool pose.'],
    ],
    example: ['Right-angle calibration pose', 'For 0.6 m and 0.4 m links at +90° and −90°, the displacement vectors are (0, 0.6) m and (0.4, 0) m. The tip is (0.4, 0.6) m with zero heading. That gives a simple independent reference case for an implementation.'],
    practice: ['Where is the tip when q₁ = 0° and q₂ = 180° with the same lengths?', 'The first displacement is (0.6, 0) m and the second is (−0.4, 0) m. The tip is (0.2, 0) m and the second link points backwards.'],
    check: ['For a shoulder at 30° and a relative elbow at 40°, what is the second link heading?', ['10°', '40°', '70°'], 2, 'Both joints rotate positively, so the absolute link heading is their sum.'],
    sources: [sources.forward, sources.frames],
  }),
  lesson({
    id: 'denavit-hartenberg', title: 'Denavit–Hartenberg link frames',
    summary: 'Follow the rotations and shifts in a standard Denavit–Hartenberg table from one robot joint to the next.',
    outcome: 'Identify the variable in a revolute or prismatic row and reproduce a planar arm transform from its table.',
    prerequisites: ['forward-kinematics'],
    intuition: 'Flat-pack instructions work because each step says which way to turn a piece, how far to slide it and what to fix next. A robot arm can be described in the same way, with four numbers for each link.',
    conceptFigures: {
      'Assign joint axes before filling the table': 'dh-four-numbers',
      'Use the standard order': 'dh-order',
      'Test the zero and one-joint poses': 'dh-planar-rows',
    },
    lab: 'link-frames',
    labPrompt: 'Set θ to 90°, d to 0.20 m, a to 0.60 m and α to 90°. Compare the new origin with the worked example, (0, 0.6, 0.2) m. Then change only α and check that the origin stays where it is.',
    labModelNote: 'This lab shows one row in the standard convention. It draws the frame geometry only, with no joint stops and no link thickness.',
    concepts: [
      ['Assign joint axes before filling the table', 'The **Denavit–Hartenberg (DH)** convention places one frame on each link and describes the step to the next frame with four numbers. In the standard version, use the z axis of frame i−1 for joint i and choose the x axis of frame i along the common normal between consecutive z axes. The common normal is perpendicular to both axes and joins them.\n\nParallel, intersecting or coincident axes can leave frame-choice freedoms. Fix and document a choice with the base and tool transforms.'],
      ['Use the standard order', String.raw`Joint-to-link transform $A_i=R_z(\theta_i)T_z(d_i)T_x(a_i)R_x(\alpha_i)$ maps frame i into frame i−1.

$\theta_i$ is the rotation about the preceding z axis in radians, $d_i$ the offset on that axis in metres, $a_i$ the common-normal length in metres, and $\alpha_i$ the twist around the new x axis in radians. A revolute joint varies $\theta_i$ and a prismatic joint varies $d_i$. For column points, multiply the row matrices as $A_1A_2\cdots A_n$.`],
      ['Test the zero and one-joint poses', 'A single joint moved from a known zero should move about or along the axis you assigned. Check the base and tool offsets independently of the table.\n\nTwo packages can both list four numbers per link and still disagree. Modified DH uses different frame attachment and a different transform sequence, so copy tables only with their original convention.'],
    ],
    example: ['From the planar fixture to a twisted link', `Read the standard DH table for the arm at the right-angle calibration pose.

| Joint row | θ (°) | d (m) | a (m) | α (°) |
| --- | --- | --- | --- | --- |
| 1 | q₁ = +90° | 0 | 0.6 | 0° |
| 2 | q₂ = −90° | 0 | 0.4 | 0° |

The angles are shown in degrees for inspection. Convert to radians for the formulas. The first row places the elbow at (0, 0.6) m in the base. The second row turns the second link back to base +x, so the product gives (0.4, 0.6) m with zero heading.

Now take one row with θ = α = 90°, a = 0.6 m and d = 0.2 m. Acting on the origin, the rightmost rotation leaves it in place, the two translations give (0.6, 0, 0.2) m, and the z rotation gives (0, 0.6, 0.2) m. To check the twist, transform the local +z direction as well. The x rotation takes it to −y and the z rotation takes that to +x. Multiplying the x-axis terms before the z-axis terms instead maps the origin to (0.6, −0.2, 0) m.`],
    practice: ['A vertical slide changes by 0.08 m with the arm held at a fixed joint angle. Which parameter in its standard DH row changes?', 'The slide is prismatic, aligned with the preceding z axis. Its d parameter changes by 0.08 m in the positive-axis direction. The other parameters are fixed.'],
    check: ['Which parameter varies across poses for a standard revolute row?', ['The common-normal length a', 'The twist α', 'The joint angle θ'], 2, 'A revolute joint rotates about its joint axis. Standard DH represents that rotation with θ.'],
    sources: [sources.dh, { label: 'Lynch & Park, Modern Robotics · Appendix C', url: 'https://hades.mech.northwestern.edu/index.php/Modern_Robotics' }],
  }),
  lesson({
    id: 'inverse-kinematics', title: 'Inverse kinematics and reach',
    summary: 'Find joint configurations that reach a requested tool position and handle missing solutions.',
    outcome: 'Classify a planar target as reachable or unreachable, and identify both normal elbow branches.',
    prerequisites: ['forward-kinematics'],
    intuition: 'Rest a fingertip on a table and keep it still. You can still swing your elbow up or down. A robot arm can often reach one point with its elbow in two different places too.',
    conceptFigures: {
      'Test the distance first': 'ik-distance',
      'Find the two ways the elbow can bend': 'ik-triangle',
      'Test constraints on every candidate': 'ik-collision',
    },
    lab: 'arm-workspace', labOptions: { mode: 'target' },
    labPrompt: 'Switch the way the elbow bends and check that the tip stays on the target. Then move the target to x = 1.10 m, y = 0 m, and after that to the shoulder itself. Use the distance picture to say why each one fails.',
    labModelNote: 'The lab only asks where the tip is, not which way the tool points. The joints can turn all the way round, and the arm may pass through the rover.',
    concepts: [
      ['Test the distance first', String.raw`**Inverse kinematics (IK)** finds joint coordinates for a requested task value. With two unrestricted planar links and position-only targets at radial distance $\rho=\sqrt{x^2+y^2}$ in metres, a solution exists when $|L_1-L_2|\le\rho\le L_1+L_2$. The lower and upper limits are the folded and extended radii.

A zero-distance target with equal links is a special case, where the links can cancel at many shoulder angles.`],
      ['Find the two ways the elbow can bend', String.raw`The law of cosines gives $c=(\rho^2-L_1^2-L_2^2)/(2L_1L_2)$, where $c=\cos q_2$ is dimensionless. If $|c|>1$ beyond rounding tolerance, return unreachable. Otherwise choose $q_2=\pm\arccos(c)$.

Then $q_1=\operatorname{atan2}(y,x)-\operatorname{atan2}(L_2\sin q_2,L_1+L_2\cos q_2)$, in radians. The two terms are the bearing to the target and the offset from the first link to that bearing.

On the inner or outer edge of the reachable ring the two answers are the same arm shape.`],
      ['Test constraints on every candidate', 'Joint travel, tool orientation and obstacles can eliminate both nominal branches. Comparing a candidate with the current joints helps avoid discontinuous branch switching.\n\nFor arms without a formula, software starts from a guess, called a seed, and improves it step by step. A failure from one guess does not prove that the target is out of reach. Recompute forward kinematics to verify a returned pose.'],
    ],
    example: ['Choose an elbow for the probe', 'The target (0.4, 0.6) m has squared radius 0.52 m². With links 0.6 m and 0.4 m, the squared link lengths also sum to 0.52 m², so c = 0 and the two elbow angles are ±90°. One verified solution is (90°, −90°). Select a branch after checking the surrounding fixtures.'],
    practice: ['Can these links reach a target 0.10 m from the shoulder?', 'No. The folded radius is |0.6−0.4| m = 0.20 m. The target is within the inner hole of this arm’s ideal workspace.'],
    extraPractice: [
      ['The probe target is (0.6, 0.4) m in base axes. Compare the candidates (0°, +90°) and (+90°, −90°) using forward kinematics. Which one reaches this target?', 'At (0°, +90°), the first link contributes (0.6, 0) m and the second contributes (0, 0.4) m. At (+90°, −90°), the links contribute (0, 0.6) m and (0.4, 0) m. Only the first candidate reaches the requested point. Each elbow branch requires its own shoulder angle.'],
    ],
    check: ['The inverse solver returns a candidate that places the tip correctly but intersects a tray. How should the planner use that candidate?', ['Accept it after reducing speed', 'Treat the pose as geometrically reachable and reject this collision', 'Classify the pose as outside the workspace'], 1, 'Correct tip geometry can coexist with a colliding arm. Test the other branch and the full path if appropriate.'],
    sources: [sources.inverse, { label: 'Lynch & Park, Modern Robotics · Ch. 6', url: 'https://hades.mech.northwestern.edu/index.php/Modern_Robotics' }],
  }),
  localMotion,
  lesson({
    id: 'jacobians-and-singularities', title: 'Jacobians and singularities',
    summary: 'Connect how fast each joint turns with how the tool moves. Find poses that stop the tool from moving in a particular direction at that instant.',
    outcome: 'Use the two Jacobian columns to predict instantaneous motion, identify lost directions and compute the joint torque for a planar tip force.',
    minutes: 16, prerequisites: ['from-joint-motion-to-tool-motion', 'inverse-kinematics'],
    intuition: 'With an elbow bent, one joint movement can pull a probe straight towards its mount. With both links straight, a small joint movement initially moves the probe sideways instead.',
    conceptFigures: {
      'Move only the elbow': 'elbow-nudge',
      'Find where a motion direction disappears': 'lost-direction',
      'Map a tip force back to the joints': 'tip-force',
      'Trade tracking error against joint speed': 'damped-rates',
    },
    lab: 'arm-workspace', labOptions: { mode: 'velocity', shoulder: 0, elbow: 0 },
    labPrompt: 'The arm opens straight. Both arrows point the same way, so the shape of possible speeds is only a line. Bend the elbow to 90° and then fold it to 180°. When does the shape open out?',
    labModelNote: 'Each arrow uses +1 rad/s at one joint and none at the other. The shape shows starting velocities only. It says nothing about how far the tip can go.',
    concepts: [
      ['Move only the elbow', String.raw`Take the sampling arm from the preceding lessons with 0.60 m and 0.40 m links. At shoulder 0° and elbow 90°, the tool is at $(0.60,0.40)$ m. Hold the shoulder still and add 0.010 rad to the elbow. The recomputed tool position is $(0.60-0.40\sin(0.010),\,0.40\cos(0.010))\approx(0.59600,0.39998)$ m. Subtract the original position to get a displacement of about $(−0.00400,−0.00002)$ m.

Dividing by the small angle change gives about $(−0.400,−0.002)$ m/rad. The local rate at exactly 90° is $(−0.40,0)$ m/rad. This is the second column of the Jacobian. Multiplying that column by 0.010 rad predicts $(−0.004,0)$ m to first order. The tiny vertical difference comes from the bend in the tool path. Refresh [Derivatives and local rates](#course/applied-engineering-mathematics/rates-and-derivatives) if needed.`],
      ['Differentiate the tool position', String.raw`The position **Jacobian** $J$ collects partial derivatives of the tip position with respect to the joint angles. Locally $\dot p=J(q)\dot q$, where $\dot p$ is tip velocity in m/s and $\dot q$ is joint rate in rad/s. The first column measures how both links contribute when the shoulder moves. The second comes only from the second link.
$$
J = \begin{bmatrix}
-L_1\sin q_1-L_2\sin(q_1+q_2)&-L_2\sin(q_1+q_2)\\
L_1\cos q_1+L_2\cos(q_1+q_2)&L_2\cos(q_1+q_2)
\end{bmatrix}.
$$
The entries have units of m/rad in this positional task.`],
      ['Find where a motion direction disappears', String.raw`For the planar two-revolute arm, $\det J=L_1L_2\sin q_2$, in square metres per square radian. The **rank** counts how many independent directions the columns can produce together.

At $q_2=0$ or $\pi$ (modulo a full turn), the columns lie on one line, so this arm has rank one. A zero column contributes no direction. For example, if two equal links fold tip-to-shoulder, shoulder rotation gives zero instantaneous tip velocity while the elbow still contributes one direction. This **singularity** applies to the specified task.

Inside the workspace, an arm that is close to such a pose may need very fast joints for a modest tool speed. The determinant test works only for a square matrix like this one. Other arms need singular values, which measure how much motion each direction gives.`],
      ['Map a tip force back to the joints', String.raw`In **statics**, the arm holds a fixed pose. Take both the tip force $F$ in newtons and the position Jacobian in base axes at the same tool point. For a desired force that the tool exerts on its surroundings, the actuator contribution is $\tau=J^TF$. The surroundings exert the opposite force on the tip.

Equivalently, an external force $F_{\rm ext}$ acting on the tool contributes $J^TF_{\rm ext}$ as a joint load, and the motors supply its negative to balance it. Here $\tau$ is the vector of joint torques in N·m and $F_{\rm ext}$ is also in newtons. This calculation isolates the tip load and assumes no applied tip moment. Add gravity and other loads separately.

For any small compatible displacement $\delta p=J\delta q$, joint work $\tau^T\delta q$ equals tip work $F^T\delta p$. Both are in joules, which explains the transpose. The rotation sense of positive torque matches the positive joint angle.`],
      ['Trade tracking error against joint speed', String.raw`Close to a singularity, demanding the exact tool speed can ask for enormous joint speeds. Damping accepts a small tool error to keep the joints slow. A damped least-squares solve minimises $\|J\dot q-v_d\|^2+\lambda^2\|\dot q\|^2$.

Here $v_d$ is a desired Cartesian velocity in m/s and $\lambda$ has compatible units m/rad for this position-only formulation. Penalising joint speed keeps a near-singular solve bounded at the price of tool error. Still enforce physical joint rate limits, and use explicit scaling before mixing angular and linear tool components.`],
    ],
    example: ['Check velocity and torque at the two calibration poses', 'At q₁ = q₂ = 0, the position Jacobian columns are (0, 1.0) and (0, 0.4) m/rad. A shoulder rate of 0.2 rad/s and elbow rate of −0.25 rad/s give y velocity 0.20−0.10 = 0.10 m/s, with zero x velocity.\n\nAt (0°, +90°), the columns are (−0.4, 0.6) and (−0.4, 0) m/rad. Suppose the tool pushes with force (3, 2) N in base axes. The shoulder dot product is −0.4 × 3 + 0.6 × 2 = 0 N·m. The elbow dot product is −0.4 × 3 = −1.2 N·m. For an independent moment check, the shoulder-to-tip vector (0.6, 0.4) m is parallel to the force, and the elbow-to-tip vector (0, 0.4) m gives a clockwise moment of 1.2 N·m. The contact reaction on the tool produces the opposite joint load.'],
    practice: ['At a straight pose along +x, can the tip have an immediate inward velocity along −x?', 'No. The x row of this position Jacobian is zero. The probe can move inward after changing posture, but its instantaneous x velocity is zero at the straight pose for finite joint rates.'],
    extraPractice: [
      ['With the 0.60 m and 0.40 m links straight along +x, hold the shoulder still and add 0.020 rad at the elbow. What tool displacement does the Jacobian predict?', 'The elbow column is (0, 0.4) m/rad, so the first-order displacement is (0, 0.008) m.'],
      ['With the 0.60 m and 0.40 m links straight along +x, hold the shoulder still and add 0.020 rad at the elbow. What horizontal shift does the full geometry predict?', 'The tip’s x coordinate goes from 1.0 m to 0.6 + 0.4 cos 0.020 ≈ 0.99992 m, so it shifts about −0.00008 m. This small inward displacement comes from curvature and vanishes in the first-order prediction.'],
      ['At the straight +x pose, the environment pushes the tool in +y with 5 N. What actuator torques balance just that external load?', 'The joint load from the external force is (+5, +2) N·m from the two +y Jacobian columns. The actuators apply (−5, −2) N·m to balance it.'],
    ],
    check: ['What is a direct consequence of damping a nearly singular velocity inverse?', ['It can reduce joint rates while accepting Cartesian tracking error', 'It restores every Cartesian direction at a singular pose', 'It guarantees that joint positions remain within limits'], 0, 'Damping penalises large rates but leaves the physical rank and independent position limits unchanged.'],
    sources: [sources.forward, sources.singularity, sources.statics],
  }),
];
