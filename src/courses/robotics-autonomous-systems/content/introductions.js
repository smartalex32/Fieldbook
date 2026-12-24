import { sources } from './sources.js';

export const robotBody = {
  id: 'what-makes-a-robot',
  title: 'What makes a machine a robot?',
  summary: 'Meet the moving body, sensors and commands that connect a robot’s software to the world.',
  outcome: 'Describe how a command can cause a physical change that the robot can sense.',
  minutes: 4, intro: true, prerequisites: [], questions: [],
  intuition: 'A washing machine follows a program, and so does a robot vacuum cleaner. The vacuum cleaner bumps into a chair, notices, and goes another way. This lesson looks at the parts that make that possible.',
  conceptFigures: {
    'A robot acts through a body': 'robot-body',
    'Information travels in both directions': 'command-and-reading',
    'Autonomy concerns who makes a decision': 'who-decides',
  },
  concepts: [
    { title: 'A robot acts through a body', text: 'A robot is a programmable machine that acts in the physical world. Its body might stay bolted to a bench while an arm moves, or the whole machine might roll across a floor. Its shape and joints determine which movements are physically possible. A joint connects parts that can move relative to each other.' },
    { title: 'Information travels in both directions', text: 'An actuator turns a command into physical action. A motor can turn a wheel or raise an arm. A sensor turns something physical into a reading. It might register a wheel’s rotation or the light falling on a camera. A command describes what was requested. A reading gives evidence about what happened.' },
    { title: 'Autonomy concerns who makes a decision', text: 'A person might give each movement command or specify a destination and leave the robot to choose its movements. Autonomy is the ability to carry out some of these decisions without a person issuing each command. A machine may control its own wheel speed while a person still chooses its route and decides when it may start.' },
  ],
  sources: [sources.architecture, sources.hardware],
};

export const armShape = {
  id: 'a-robot-arm-as-a-chain',
  title: 'A robot arm is a chain of moving parts',
  summary: 'Follow a fixed base through its links and joints to the tool at the tip.',
  outcome: 'Explain how joint settings determine the location and orientation of the tool.',
  minutes: 4, intro: true, prerequisites: ['degrees-of-freedom'], questions: [],
  figureAfter: 'A shoulder carries everything beyond it',
  intuition: 'Hold your arm out and turn it at the shoulder. Your elbow and hand travel too. Now bend only your elbow, and your upper arm stays where it is. A robot arm works in the same way.',
  conceptFigures: {
    'Where the joints are and where the tool is': 'joint-to-tool',
    'The arm has a limited reach': 'two-elbows',
  },
  concepts: [
    { title: 'A shoulder carries everything beyond it', text: 'A manipulator is a robot mechanism that positions a tool. In a simple arm each rigid piece is a link. A joint allows one link to turn or slide relative to the next. Turning the shoulder carries both links with it. Turning only the elbow carries the outer link while leaving the inner link in place. These rotations compose along the chain.' },
    { title: 'Where the joints are and where the tool is', text: 'Joint coordinates describe the internal arrangement, such as a shoulder angle and an elbow angle. Tool pose describes a position and orientation relative to a chosen frame. Forward kinematics follows the links from given joint coordinates to the pose. Inverse kinematics starts at a desired pose and asks what joint coordinates can realise it.' },
    { title: 'The arm has a limited reach', text: 'The set of positions the tool can reach is its position workspace. Link lengths and joint limits shape that region. Some positions can be reached with the elbow bent in two different ways. Adding a requirement on the tool’s orientation can narrow the available arrangements further.' },
  ],
  sources: [sources.forward, sources.inverse],
};

export const localMotion = {
  id: 'from-joint-motion-to-tool-motion',
  title: 'How joint motion moves the tool',
  summary: 'Distinguish reaching a position from being able to start moving in a particular direction there.',
  outcome: 'Explain what the columns of an arm Jacobian describe.',
  minutes: 3, intro: true, prerequisites: ['inverse-kinematics'], questions: [],
  intuition: 'Push a door at its handle. The handle follows a curve, but the first small movement is straight, at a right angle to the door. Each joint of a robot arm moves the tool in the same way.',
  conceptFigures: {
    'A very short swing looks straight': 'short-swing',
    'Each moving joint contributes a velocity': 'joint-contributions',
    'Two joints can momentarily offer the same direction': 'straight-arm',
  },
  concepts: [
    { title: 'A very short swing looks straight', text: 'With the shoulder fixed, the tip of a bent arm traces a circle about the elbow as the elbow turns. Over a very short interval the tip moves along the tangent to that circle. Its instantaneous direction therefore depends on the arm’s current shape.' },
    { title: 'Each moving joint contributes a velocity', text: 'At a given shape, turn just one joint at unit angular speed, holding the others still. The resulting tool velocity gives one column of a matrix called the Jacobian. Each column describes a different joint. Scaling the columns by the actual joint speeds and adding them gives the instantaneous tool velocity.' },
    { title: 'Two joints can momentarily offer the same direction', text: 'When a straight two-link planar arm reaches out horizontally, either hinge turning by itself initially moves the tip vertically. Neither supplies horizontal tip velocity at that instant. The arm can later bend and move inward. The loss of an instantaneous direction at a particular shape is called a singularity.' },
  ],
  sources: [sources.forward, sources.singularity],
};

export const movingMass = {
  id: 'what-it-takes-to-move-a-robot',
  title: 'What does it take to move a robot?',
  summary: 'Connect the shape of a possible motion to the effort and feedback needed to produce it.',
  outcome: 'Distinguish a description of geometry from one that accounts for mass, forces and timing.',
  minutes: 3, intro: true, prerequisites: ['actuators-and-sensors', 'jacobians-and-singularities'], questions: [],
  intuition: 'Lift an empty shopping bag, then a full one. Your arm follows the same path, but one lift is much harder. Hold the full bag at arm’s length and your shoulder soon tires, even though nothing moves.',
  conceptFigures: {
    'The same path can take different effort': 'empty-and-full',
    'Holding still can take effort too': 'load-distance',
    'A moving body returns information': 'wheel-slip',
  },
  concepts: [
    { title: 'The same path can take different effort', text: 'Lifting an empty hand and lifting a full cup can involve the same arm movement. The extra load changes what the muscles must supply. Dynamics describes how mass and forces affect changes of motion. A force can be a push or a pull. Its tendency to turn a body about a joint is a torque.' },
    { title: 'Holding still can take effort too', text: 'An outstretched arm can hold a load at rest. Gravity still pulls on it and produces a turning effect about the joints. An actuator may have to supply an opposing torque even when the requested speed is zero. How far the load lies from a joint matters as well as how heavy it is.' },
    { title: 'A moving body returns information', text: 'A controller can predict the effort for a desired movement and adjust it from sensor readings when the movement differs from the prediction. Wheel rotation similarly offers information about travel. If a wheel slips, the rotation and the distance actually travelled can differ.' },
  ],
  sources: [sources.dynamics, sources.control, sources.odometry],
};

export const perception = {
  id: 'what-a-robot-knows-about-place',
  title: 'What does a robot know about a place?',
  summary: 'Separate a sensor reading, an estimate of the robot’s location and a map of its surroundings.',
  outcome: 'Explain how the same observation can carry information about both the robot and its surroundings.',
  minutes: 3, intro: true, prerequisites: ['frames-and-transforms', 'wheel-odometry'], questions: [],
  intuition: 'You wake up in a dark hotel room and touch a wall. If you remember the room, that touch helps you work out where you are. If you know where you are, it tells you where the wall is. A robot uses each reading in the same two ways.',
  conceptFigures: {
    'The reading starts at the sensor': 'range-ray',
    'A familiar wall can locate the observer': 'two-corridors',
    'A known observer can locate a wall': 'place-the-wall',
  },
  concepts: [
    { title: 'The reading starts at the sensor', text: 'A range sensor reports a distance along a viewing direction. A camera records light across an array of pixels. Perception gives such readings an interpretation, such as a patch of wall ahead. The reading describes a view from the sensor’s position and orientation at the time it was taken.' },
    { title: 'A familiar wall can locate the observer', text: 'If the wall already appears on a map, its apparent direction and distance can narrow down where the robot is. This is localization. Similar walls in two corridors might support two possible places. A later observation of a doorway can help distinguish them.' },
    { title: 'A known observer can locate a wall', text: 'When the robot’s pose is known, a range reading can instead place a surface on a map. If that pose is uncertain, the surface location inherits some of the uncertainty. Mapping records where evidence has been gathered and can leave unseen areas unknown.' },
  ],
  sources: [sources.perception, sources.mobile],
};

export const clearRoute = {
  id: 'what-makes-a-route-passable',
  title: 'What makes a route passable?',
  summary: 'Connect a map to the room a whole robot needs along a path and the time it needs to move.',
  outcome: 'Distinguish free space on a map from a route the robot can actually traverse.',
  minutes: 3, intro: true, prerequisites: ['occupancy-mapping'], questions: [],
  intuition: 'You are carrying a sofa through a flat. The floor plan says there is a gap. You still need to know whether the sofa fits, whether it can turn in the corridor, and how slowly you must go.',
  conceptFigures: {
    'A map is an estimate': 'map-inherits',
    'A passage must fit the entire body': 'footprint-doorway',
    'Motion takes time': 'path-and-timing',
  },
  concepts: [
    { title: 'A map is an estimate', text: 'The position assigned to a wall depends on where the robot believed it was when it saw the wall. When a robot recognises a place on a second visit, that connection can revise both its trail of positions and its map. A route drawn on the map inherits those uncertainties.' },
    { title: 'A passage must fit the entire body', text: 'A line through a gap may fit a wheel centre while the chassis hits the wall. The footprint is the area covered by the body when viewed from above. For a long rectangular body, rotating in a doorway sweeps out a different area from passing straight through. Every intermediate pose occupies space.' },
    { title: 'Motion takes time', text: 'A geometric path describes a sequence of positions or arrangements. A trajectory assigns times to the motion along it. Even with room to pass, the robot may need to slow before turning or to stop within the space ahead. The shape of the path and its timing together describe a candidate motion.' },
  ],
  sources: [sources.mobile, sources.configuration, sources.timeScaling],
};

export const supervision = {
  id: 'who-decides-what-happens-next',
  title: 'Who decides what a robot does next?',
  summary: 'Locate mission decisions, supervision and evidence in the operation of an autonomous robot.',
  outcome: 'Explain how a requested task, permission to act and confirmation of completion differ.',
  minutes: 3, intro: true, prerequisites: ['obstacle-avoidance'], questions: [],
  intuition: 'A lift does not close its doors just because you pressed a button. It also checks that nobody is in the way, and it may stop and wait. A robot on a task needs the same kind of rules.',
  conceptFigures: {
    'A mission continues beyond one movement': 'mission-strip',
    'Permission to continue can change': 'permission-changes',
    'The record gives a second view of the task': 'asked-sent-done',
  },
  concepts: [
    { title: 'A mission continues beyond one movement', text: 'An environmental survey might involve reaching a station, waiting and collecting a reading. At any moment the robot is engaged in a particular activity. Its mission logic records that activity and the conditions for changing to the next one. Reaching the station permits sampling only if the other necessary conditions also hold.' },
    { title: 'Permission to continue can change', text: 'A supervisor checks information about the robot and its surroundings. Its decision can inhibit an action when a required condition disappears, such as fresh position information. A hold is a distinct condition in which progress pauses. Restarting involves a further decision about readiness and who has authority.' },
    { title: 'The record gives a second view of the task', text: 'A request, a command sent to hardware and a sensor indication that the task finished are separate events. Recording their order helps establish what happened on a particular run. Evidence from a simulation describes the model under the conditions represented there. A physical trial can reveal effects that the model left out.' },
  ],
  sources: [sources.behaviour, sources.lifecycle, sources.architecture],
};
