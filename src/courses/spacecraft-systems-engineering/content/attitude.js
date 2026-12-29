import { introduction, lesson, math } from './lesson.js';
import { sources as s } from './sources.js';

const opening = introduction({
  id: 'attitude-control-introduction', title: 'How does a spacecraft know and change where it points?',
  summary: 'Follow pointing from a target direction to a measurement and a correction.',
  preparation: 'You will use angles and compare a measured direction with a desired one.',
  figureAfter: 'Find the lake and hold it in view',
  conceptFigures: { 'Measure, compare and act': 'aim-loop' },
  concepts: [
    ['Find the lake and hold it in view', 'A camera can pass directly over a lake and still miss it if it points the wrong way. The spacecraft’s **attitude** means which way it faces. Before imaging, Larkspur Concept needs to know where the camera points, turn toward the target and hold that direction long enough for a sharp image.'],
    ['Measure, compare and act', 'A **sensor** measures something about the spacecraft, such as which stars it sees. The computer uses those readings to estimate orientation. A controller compares the estimate with the desired direction. An **actuator**, such as a motor-driven wheel, then applies a turning effect. The next sensor reading shows whether the correction helped.'],
    ['Keep pointing modes distinct', 'Imaging needs tight pointing. During recovery, pointing the solar array toward the Sun may be enough. A useful plan states what direction to hold, how well to know it and how still to keep it for each mode.'],
  ],
  sources: [s.soaGnc('Introduction'), s.markley('Attitude control')],
});

const describing = lesson({
  id: 'describing-attitude', title: 'Describing attitude with frames, angles and quaternions',
  summary: 'Name what a pointing direction is relative to and distinguish pointing error, knowledge and stability.',
  outcome: 'Specify an attitude and translate a small angular motion into a rough ground displacement.',
  prerequisites: [opening.id],
  relevance: 'Optional refresher [Quaternions and SLERP](#course/coordinate-systems-transformations/quaternions-and-slerp).',
  intuition: 'A phone aimed downwards can still rotate a picture.',
  figureAfter: 'Two frames make a direction meaningful',
  figureId: 'camera-roll',
  conceptFigures: { 'Specify three kinds of pointing requirement': 'jitter-track' },
  concepts: [
    ['Two frames make a direction meaningful', '“Point down” gives a rough aim but not a complete orientation. A frame is a set of labelled directions. A **body frame** attaches three axes to the spacecraft. A **reference frame** supplies the axes against which that orientation is specified. For Earth imaging, one axis can point toward Earth and another along the direction of travel. For star observations, the reference can be fixed relative to distant stars. Larkspur Concept’s camera has its own measured alignment to the spacecraft body.'],
    ['Represent the rotation', '**Euler angles** are three rotations in a chosen order. The order matters. At certain orientations two of the rotation axes align, so different angle triples can describe the same orientation. A **unit quaternion** uses four numbers of unit length to represent a rotation without that singularity. The two opposite signs of the same quaternion represent the same physical orientation.'],
    ['Specify three kinds of pointing requirement', '**Pointing error** is the angle between actual and desired direction. **Pointing knowledge** describes how well the estimated direction matches the actual one. **Pointing stability** describes change over a specified interval, such as the exposure. Knowledge supports geolocation and stability limits image smear.'],
  ],
  examples: [['Estimate smear', 'A near-nadir line of sight moves 0.001° during an exposure at 550 km. The small angle is 0.001 × π/180 ≈ 1.75 × 10⁻⁵ rad. Multiply by 550,000 m to estimate 9.6 m of ground motion, about one sixth of a 60 m pixel.']],
  practice: [['The exposure is steady but pointing reconstruction is wrong by 0.02°. Which science product is most directly affected?', 'The image can remain sharp, but its reconstructed location is wrong. Near nadir at 550 km, the placement error is about 550,000 m × 0.02 × π/180 ≈ 192 m.']],
  check: ['Which requirement limits image blur from motion during an exposure?', ['Pointing stability over the exposure', 'Post-processed pointing knowledge alone', 'The number of quaternion components'], 0, 'Stability controls how far the scene moves during the interval of measurement.'],
  sources: [s.markley('Attitude representations and performance'), s.soaGnc('§5.2 State of the Art')],
});

const controlBridge = introduction({
  id: 'attitude-feedback-bridge', title: 'What a pointing correction does next',
  summary: 'Read the error, rate and settling of a simple pointing response before modelling a slew.',
  preparation: 'Watch for the difference between being far from a target and moving fast toward it.',
  figureAfter: 'Turn and then stop',
  figureId: 'turn-stop',
  conceptFigures: { 'Read the response on a graph': 'response-mark' },
  concepts: [
    ['Turn and then stop', 'Imagine turning a camera on a freely rotating platform. A turning push, or **torque**, speeds it up. A reverse push slows it down. To stop at a given angle you need to account for how far you still have to turn and how fast you are already moving.'],
    ['Read the response on a graph', 'After a new target is requested, the angle may pass the target briefly. That extra travel is **overshoot**. **Settling time** is the time until the angle enters and then stays within a specified tolerance. For example, a 30° target with a tolerance of 1° means staying between 29° and 31°. A rate-dependent correction helps stop motion near the target.'],
  ],
  sources: [s.markley('Single-axis attitude control'), s.soaGnc('Actuators and pointing')],
});

const dynamics = lesson({
  id: 'rigid-body-attitude-dynamics', title: 'Torque, momentum and the rigid body',
  summary: 'Relate wheel torque to angular acceleration and read a single-axis control response.',
  outcome: 'Estimate a slew time and explain changes in the response when torque, inertia or damping changes.',
  prerequisites: [describing.id, controlBridge.id, 'volume-and-mass-properties'],
  relevance: 'Optional refreshers [Rigid-body rotation](#course/physics-for-engineers/rigid-body-rotation) and [Inside a feedback loop](#course/guidance-navigation-control/inside-a-feedback-loop).',
  lab: 'attitude-slew',
  labPrompt: 'Compare the default angle trace with a lower damping ratio. Reverse +30° to −30° at the same settings and compare overshoot. Then reduce the wheel torque limit to see the change in response.',
  labModelNote: 'One rigid axis, ideal angle and rate measurement, and no structural motion. A full vehicle needs three-axis analysis.',
  intuition: 'How quickly can a camera turn and stop without wobbling?',
  figureAfter: 'Accelerate and brake a slew',
  figureId: 'slew-triangle',
  conceptFigures: { 'Use angle error and angular rate': 'brake-gain' },
  concepts: [
    ['Accelerate and brake a slew', math`A **slew** is a commanded turn. Inertia measures how hard it is to change the turning speed. For a rigid body rotating about one principal axis, $\tau=J\ddot\theta$. Here $\tau$ is net torque in N·m, $J$ is moment of inertia in kg·m² and $\ddot\theta$ is angular acceleration in rad/s². Angular momentum is $J\omega$, where angular rate $\omega$ is in rad/s. In three dimensions the angular momentum need not point along the rotation rate. Euler’s rigid-body equations account for the resulting coupling between axes.`],
    ['Use angle error and angular rate', 'A **proportional–derivative controller** applies a torque that grows with angle error and brakes in proportion to angular rate. At a 30° error the example angle term requests about 0.20 N·m. The braking term subtracts 3.36 times the turning rate in radians per second. The motor can supply at most 0.05 N·m in either direction. Its natural frequency sets a response timescale. Its **damping ratio** describes how strongly the response is braked compared with the level that just stops linear oscillation. An ideal damping ratio of about 0.7 gives only a few per cent overshoot for a step.'],
    ['Interpret actuator limits', 'The wheel can only apply torque within a finite range. An ideal minimum-time estimate accelerates at that limit for half the turn and brakes for half. If wheel momentum saturates first, the spacecraft must also coast or change the manoeuvre. The plotted controller’s settling time includes its feedback response and usually exceeds the ideal lower bound.'],
  ],
  examples: [['Rest-to-rest lower bound', 'For a 30° turn (0.524 rad), inertia 15 kg·m² and torque limit 0.05 N·m, the angular acceleration magnitude is 0.00333 rad/s². The ideal time is twice √(0.524 rad ÷ 0.00333 rad/s²) ≈ 25.1 s, assuming enough wheel momentum and no disturbance.']],
  practice: [['For the same angle and wheel torque, inertia increases from 10 to 40 kg·m². What happens to the ideal rest-to-rest time without a momentum limit?', 'The time is proportional to the square root of inertia. The mass-property change quadruples inertia and doubles the lower-bound time.']],
  check: ['Which controller term supplies braking as the body moves toward its target?', ['The term driven by attitude error', 'The term driven by angular rate', 'The estimate of moment of inertia'], 1, 'The rate-dependent term opposes motion. The position-dependent term drives the error toward zero.'],
  sources: [s.markley('Attitude dynamics and single-axis control'), s.soaGnc('Actuators')],
});

const disturbance = lesson({
  id: 'disturbance-torques', title: 'Disturbance torques and momentum build-up',
  summary: 'Estimate four environmental torque contributions and distinguish cyclic and persistent momentum changes.',
  outcome: 'Compare disturbance scales and estimate momentum accumulation from a supplied mean torque.',
  prerequisites: [dynamics.id],
  lab: 'disturbance-torques',
  labPrompt: 'Double the air density setting from 0.42 to 0.84. Which torque doubles? Does it overtake the gravity-gradient torque? Compare the worst-case sum with the separate constant-mean torque used in the momentum view.',
  labModelNote: 'Peak magnitudes assume simplifying orientations. Their sum is an upper screening bound and does not predict secular torque.',
  intuition: 'Why does a spinning wheel speed up while the picture stays still?',
  figureAfter: 'Compare four sources',
  figureId: 'offset-force',
  conceptFigures: { 'Integrate signed torque for momentum': 'momentum-ramp' },
  concepts: [
    ['Why a wheel speeds up while the camera holds still', 'A **disturbance torque** is an external turning effect that the controller must counter. A flow or light pressure pushing away from the centre of mass creates a torque. A magnetic field can also turn the spacecraft if its equipment has a net **residual dipole**, a small magnetic moment.'],
    ['Compare four sources', 'A lever arm is the shortest distance from the pivot to the line of the force. The **gravity-gradient torque** arises because gravity pulls more strongly on parts nearer Earth. Its scale depends on the difference between moments of inertia and falls with the cube of distance from Earth’s centre. Magnetic torque has an upper scale of dipole times field magnitude. Solar and aerodynamic torque are force times perpendicular offset, with drag especially sensitive to the supplied air density. At 550 km the lab starts at about 0.42 × 10⁻¹² kg/m³ for moderate solar and geomagnetic activity, estimated from the ECSS table. For comparison, the NRLMSIS 2.1 model in the Space Environment course gives a global average of about 0.38 × 10⁻¹² kg/m³ under similar conditions. Gravity-gradient torque is the largest in this example.'],
    ['Integrate signed torque for momentum', 'A cyclic torque can add momentum during part of an orbit and remove it during another. A **secular** change is the part that accumulates from orbit to orbit. When holding attitude, the wheel must store the integral of the signed disturbance torque. Use an orbit and pointing history to estimate that integral.'],
  ],
  examples: [['Persistent torque', 'A mean torque of 2 × 10⁻⁵ N·m for 95.65 min adds 2 × 10⁻⁵ N·m × 5,739 s ≈ 0.115 N·m·s of wheel momentum. This is a conditional estimate based on the mean, independent of the separately calculated worst-case magnitudes.']],
  practice: [['Two equal intervals each last 300 s, the first with +4 × 10⁻⁵ N·m and the second with −4 × 10⁻⁵ N·m. What is the net momentum change?', 'The first adds 0.012 N·m·s and the second removes 0.012 N·m·s. Net change is zero even though the wheel needs room for the intermediate peak.']],
  check: ['Which result helps choose the interval between momentum dumps?', ['The sum of four unsigned peak torques alone', 'A single field strength without direction or history', 'Available wheel momentum and integrated signed torque'], 2, 'Saturation depends on how much net momentum accumulates and how much room remains.'],
  sources: [s.atmosphere, s.msis, s.markley('Environmental torques and momentum management'), s.soaGnc('Actuators')],
});

const sensors = lesson({
  id: 'attitude-sensors', title: 'Attitude sensors',
  summary: 'Compare what star, Sun, Earth, magnetic and rate sensors can observe.',
  outcome: 'Choose complementary sensors for pointing and recovery in different mission modes.',
  prerequisites: [disturbance.id],
  intuition: 'A phone loses sight of landmarks. How long can it keep its bearings?',
  figureAfter: 'Absolute directions and short-term motion',
  conceptFigures: { 'Bridge gaps in absolute readings': 'gyro-ramp' },
  lab: 'gyro-bias',
  labPrompt: 'Stretch the gap from three seconds to ten. When does the accumulated error exceed 0.006°? Then try a gyro with zero bias.',
  labModelNote: 'Bias means the same error in every rate reading. The model leaves out random noise.',
  concepts: [
    ['Absolute directions and short-term motion', 'A **star tracker** compares a camera image of stars with a catalogue to estimate attitude. A **Sun sensor** measures a direction to the Sun when lit. An **Earth sensor** observes the limb or surface to estimate Earth direction. A **magnetometer** measures a local field vector that can be compared with a field model. A single direction leaves rotation about itself unknown.'],
    ['Bridge gaps in absolute readings', 'A **gyroscope**, or gyro, measures turning rate. A fixed reading error builds up as the computer adds the turns. Integrating its rate carries an earlier attitude estimate through short gaps, but a rate offset becomes a growing angle error. Combining measurements lets an estimator exploit directions that are available and use the gyro between direction fixes.'],
    ['Choose for the mode and conditions', 'Sun or Earth glare may blind a star tracker. Magnetorquers and nearby currents can contaminate a magnetometer. Sun sensors need illumination. Verify availability for realistic pointing and keep a recovery sensor path with different dependencies from the primary imaging path.'],
  ],
  examples: [['A missed tracker fix', 'An uncompensated gyro offset of 0.002°/s can accumulate 0.02° in 10 s. This already exceeds the 0.006° Larkspur Concept pointing knowledge example. An uninterrupted image sequence needs a fresh direction measurement, better bias calibration or another source of evidence.']],
  practice: [['Why might a recovery mode use a coarse Sun sensor after leaving eclipse even if a star tracker is more precise?', 'Sun acquisition needs a direct, coarse Sun direction. Sensor availability and lighting may favour the Sun sensor during tumble. Fine star-based pointing can follow once the spacecraft is stable.']],
  check: ['Which sensor directly measures turning rate during a brief eclipse?', ['Sun sensor', 'Gyroscope', 'Magnetometer'], 1, 'A gyro measures angular rate without needing a view of the Sun.'],
  sources: [s.soaGnc('Attitude sensors'), s.markley('Attitude sensors and estimation')],
});

const wheels = lesson({
  id: 'reaction-wheels-and-magnetorquers', title: 'Reaction wheels, magnetorquers and momentum dumping',
  summary: 'Distinguish internal momentum exchange from removing momentum with an external torque.',
  outcome: 'Estimate saturation time and explain what makes magnetic momentum removal possible.',
  prerequisites: [disturbance.id, sensors.id],
  lab: 'attitude-slew', labOptions: { view: 'momentum' },
  labPrompt: 'At a wheel momentum limit of 0.4 N·m·s, step forward twice to 10 s. Read the body angle. Return to the start and set the limit to 0.2 N·m·s. Step to 10 s again. Which turn has gone farther?',
  labModelNote: 'The slew model exchanges angular momentum within one axis. It does not model magnetic unloading or wheel-array steering.',
  intuition: 'A swivel chair turns when you spin a heavy wheel. What stops the turn?',
  figureAfter: 'Move momentum between body and wheel',
  figureId: 'wheel-body',
  conceptFigures: { 'Check speed as well as torque': 'wheel-limit', 'Exchange momentum with the environment': 'magnetic-torque' },
  concepts: [
    ['Move momentum between body and wheel', 'A **reaction wheel** is a flywheel driven by a motor. Turning the wheel one way pushes the spacecraft the other way. With no external torque the total angular momentum stays constant. Three independent wheel axes can control three axes. A fourth skewed wheel can provide options after a failure, depending on its orientation and bounds.'],
    ['Check speed as well as torque', 'Wheel motor torque limits how quickly momentum can change. Momentum capacity is the most turning motion the wheel can store. Its speed limit sets that capacity. At **saturation**, the wheel cannot take more momentum in that direction. A slew can touch the limit briefly, while persistent disturbance can push the wheel there during otherwise steady pointing.'],
    ['Exchange momentum with the environment', 'A **magnetorquer** sends a current through a coil to produce a magnetic dipole. Call its magnetic moment m and the local magnetic field B. The turning effect is the vector product m × B. Point the fingers of your right hand along m and curl them towards B. Your thumb points along the torque. Parallel directions give zero torque. Earth’s local field acts on it to apply an external torque perpendicular to the field and the dipole. **Momentum dumping** uses that torque while the wheel spins down and the rest of the spacecraft stays pointed. The authority depends on field direction and magnitude through the orbit. A perpendicular-field estimate is an upper bound on instantaneous torque.'],
  ],
  examples: [['Headroom time', 'At 0.15 N·m·s of available wheel momentum and constant mean torque 2 × 10⁻⁵ N·m, headroom lasts 0.15 N·m·s ÷ (2 × 10⁻⁵ N·m) = 7,500 s, or 2.08 h. A planned unload leaves margin before this time.']],
  practice: [['Can a magnetic actuator apply torque about an axis parallel to the local field at this instant?', 'No. The torque direction is perpendicular to the field. Use field-direction changes over the orbit or a different external torque source if that component must be removed.']],
  check: ['Which action changes total spacecraft angular momentum?', ['Accelerating a reaction wheel in isolation', 'Applying an external magnetic torque', 'Computing a new target quaternion'], 1, 'Only an external torque changes total angular momentum. The reaction wheel exchanges momentum with the spacecraft body.'],
  sources: [s.soaGnc('Reaction wheels and magnetic torquers'), s.markley('Momentum management')],
});

export const attitudeControl = [opening, describing, controlBridge, dynamics, disturbance, sensors, wheels];
