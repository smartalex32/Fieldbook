import { concept, exercise, practice, reading } from './lesson.js';
import { box, controller, godotTime, gregory, integration, memorial } from './sources.js';

export const motion = [
  reading({
    id: 'why-things-bump', title: 'Why things bump', minutes: 6,
    summary: 'Follow the difference between a drawn crate, its movement and the space it blocks.',
    outcome: 'Describe the three decisions that make moving objects interact.',
    prerequisites: ['ticks-and-frames'],
    intuition: 'Take two photographs of a rolling ball, one second apart. On the first it is before a fence, on the second behind it. Did it jump over, roll through a gap or break the fence? The photographs cannot tell. A game that checks contact only at each tick has the same problem.',
    figureAfter: 'Predict where a thing goes',
    conceptFigures: {
      'Find a possible meeting, then choose a response': ['shape-and-picture', 'bump-responses'],
    },
    concepts: [
      concept('Predict where a thing goes', 'A small cart rolls towards a gate. Each update moves the cart a little, according to its velocity. If the gate is thin, the cart can be before it in one update and behind it in the next.\n\nThe cart did pass the gate, but no update saw it there. So the time between updates matters.'),
      concept('Find a possible meeting, then choose a response', 'For contact tests, each thing gets a simple outline, such as a circle or a box. This is its **collision shape**. The picture of a gate may show far more detail.\n\nThree decisions follow. First, which shapes are near enough to meet? Second, do they touch, and from which direction? Third, what happens now? The bodies may bounce, slide or stop, or the game may only send a message.'),
    ],
    sources: [box, gregory('§§13.1–13.5')],
  }),
  reading({
    id: 'vectors-for-motion', title: 'Describe motion with arrows', minutes: 8,
    summary: 'Read components of an arrow and decide whether a body is moving into a surface.',
    outcome: 'Interpret signed velocity and its projection along a surface normal.',
    prerequisites: ['why-things-bump'],
    intuition: '“Three steps to the right and two steps down” is a complete instruction, wherever you start. Two numbers with an agreed direction are enough. Motion in a game is described in the same way, and a minus sign means the opposite direction.',
    figureAfter: 'Name a coordinate frame',
    conceptFigures: {
      'Measure motion along a direction': ['along-the-normal', 'normal-signs'],
      'Keep the signs when forces change motion': ['axis-choice'],
    },
    concepts: [
      concept('Name a coordinate frame', 'A **coordinate frame** has an origin and agreed directions. In the side view used here, $x$ grows to the right and $y$ grows upwards. A position tells how many metres something is from the origin.\n\nA **vector** describes a change or a direction. The velocity $(3,-2)$ m/s means 3 m to the right and 2 m down in one second, as long as it does not change. The negative $y$ tells you that it points down.'),
      concept('Measure motion along a direction', 'The **normal** of a surface is an arrow of length 1 that stands straight on it and points into the free space. To find how much of a motion goes along the normal, multiply the matching numbers and add. This is the **dot product**.\n\nFor the velocity $(3,-2)$ m/s and the normal $(0,1)$ the result is $3(0)-2(1)=-2$ m/s. Below zero means that the body comes closer. The other 3 m/s run along the surface.'),
      concept('Keep the signs when forces change motion', '**Acceleration** is the change of velocity in each second. Its unit is m/s². A force can change how fast something moves or where it is heading.\n\nChoose which direction is positive before you add anything, and keep it. The lab in the next lesson lets a point fall and counts downwards as positive. A larger position there means farther down.'),
    ],
    sources: [gregory('§§5.1–5.3, 13.4'), memorial('vector maths and kinematics')],
  }),
  practice({
    id: 'motion-in-ticks', title: 'Integrate motion one tick at a time', minutes: 22,
    summary: 'Calculate a rigid body’s next position and compare two Euler updates.',
    outcome: 'Explain how update order and step size change the integrated position.',
    prerequisites: ['why-things-bump', 'vectors-for-motion'],
    intuition: 'Suppose a car speeds up steadily and you look at the speedometer only once a minute. If you count each minute with the speed at its start, you get too little distance. With the speed at its end you get too much. A game that moves things in ticks has to make this choice at every step.',
    figureAfter: 'Integrate from acceleration to position',
    conceptFigures: {
      'Separate motion and shape': ['mass-and-push'],
      'Check error and stability separately': ['spring-stability'],
    },
    lab: 'collision', labOptions: { initialExperiment: 'fall' },
    labPrompt: 'Start with two steps and the new velocity. Switch to the old velocity and compare the errors. Then use ten steps with both rules. Does either of them reach exactly 1 m?',
    concepts: [
      concept('Separate motion and shape', 'A **rigid body** is a body whose shape never changes. Its position and angle together are its **pose**. One velocity moves its centre and another turns it.\n\n**Mass** says how hard it is to change the motion of the centre. The **moment of inertia** says how hard it is to change the turning. Programs often store one divided by the mass. For a wall that nothing can move, this number is zero.'),
      concept('Integrate from acceleration to position', 'Along one direction, acceleration is force divided by mass, $a=F/m$. The force $F$ is in newtons and the mass $m$ in kilograms. One step lasts $h$ seconds.\n\n**Explicit Euler** moves first, with the old velocity: $x_{1}=x_{0}+hv_{0}$. Then it updates the velocity: $v_{1}=v_{0}+ha$. **Semi-implicit Euler** updates the velocity first and moves with the new one, $v_1$. Positions $x_0,x_1$ are in metres and velocities $v_0,v_1$ in m/s. Swapping two lines changes the result.'),
      concept('Check error and stability separately', 'The **error** is the distance between the computed result and one you trust. **Stability** asks whether small errors stay small when you take many steps. A method can be stable and still not exact.\n\nFor simple swinging motion, the semi-implicit rule usually behaves much better. Both can be wrong when the steps are long. Shorter steps cost more work. Test a case with a known answer. For long contacts, also measure how far bodies sink into each other and whether energy appears from nowhere.'),
    ],
    examples: [{ title: 'Fall for one second with two updates', text: 'Start from rest at 0 m, choose down as positive, and impose constant acceleration 2 m/s². With $h=0.5$ s, velocities are 1 then 2 m/s. Semi-implicit distances are 0.5 and 1 m, totalling 1.5 m. Explicit Euler adds 0 and 0.5 m, totalling 0.5 m. The exact distance for constant acceleration is half the acceleration times duration squared, or 1 m.' }],
    questions: [
      exercise('At 2 m/s² with four semi-implicit 0.25 s steps from rest, how far has the point moved?', 'Velocities are 0.5, 1, 1.5 and 2 m/s. Their sum times 0.25 s gives 1.25 m. The reference is 1 m, so the error is +0.25 m.'),
      exercise('Two crates have the same total force and one has twice the mass. Compare their velocity changes per tick.', 'The heavier crate gets half the acceleration, so its velocity changes by half as much in each tick. Where the crates are and how they turn cannot be told from the mass alone.'),
    ],
    sources: [gregory('§13.4, rigid-body dynamics'), memorial('kinematics'), integration, box],
  }),
  practice({
    id: 'collision-pipeline', title: 'Find candidates, then test contact', minutes: 21,
    summary: 'Reduce the pairs worth checking and detect a crossing between sampled positions.',
    outcome: 'Separate broad-phase filtering from precise and continuous collision detection.',
    prerequisites: ['motion-in-ticks'],
    intuition: 'If you want to know which people in a stadium are shaking hands, you do not test every pair of people. You look only at neighbours, and then closely. Contact tests in a game also begin with a rough look and end with an exact one.',
    figureAfter: 'Test across the interval',
    conceptFigures: {
      'Reject far-away objects cheaply': ['broad-grid'],
      'Find the actual contact geometry': ['circle-gap', 'boxes-not-shapes'],
    },
    lab: 'collision', labOptions: { initialExperiment: 'slab' },
    labPrompt: 'At 6 m/s the point starts before the slab and ends behind it. Compare the test at the end with the test along the path. Then lower the speed to 4 m/s. Why do both tests find the slab now?',
    concepts: [
      concept('Reject far-away objects cheaply', 'The **broad phase** quickly finds the pairs that might touch. A cart on one side of the map and a gate on the other can be dropped at once. Each shape gets a simple box whose sides follow the axes, called an axis-aligned bounding box (**AABB**). Two boxes are quick to compare.\n\nA grid of squares, or a tree of boxes inside boxes, keeps near things together. The broad phase may let too many pairs through but must never lose a real contact. If two bodies meet in more than one square, count the pair once.'),
      concept('Find the actual contact geometry', 'The **narrow phase** tests the exact shapes of the pairs that are left. Two circles overlap if the distance between their centres is less than the sum of their radii. If it is equal, they just touch.\n\nA contact can also report its place, its normal and how deep the bodies overlap. For shapes with corners, the test looks along several directions for a gap between them. Some shapes only report an overlap and push nobody. They are called **triggers**.'),
      concept('Test across the interval', 'A discrete test looks only at the places at the end of each step. If a body passes through a thin wall between two looks, this is called **tunnelling**.\n\n**Continuous collision detection** (CCD) finds the first moment of contact along the way. It often tests the shape that the body sweeps over. The broad phase must then use boxes around the whole path. A long body that also turns needs more care than one that only moves straight. The lab shows a single point that moves along one line.'),
    ],
    examples: [{ title: 'Cross a slab completely', text: 'A point starts at 0 m and moves at 6 m/s for 0.5 s. Its final position is 3 m. A slab covers 2 to 2.5 m inclusive, so both endpoint samples are outside. The swept impact is at the near face after 2 m divided by 6 m/s, or about 0.333 s. The step time still has about 0.167 s left after impact.' }],
    questions: [
      exercise('A grid yields one candidate pair of 0.4 m-radius circles 1 m apart. Do the circles touch?', 'No. Both radii together are 0.8 m, and the centres are 1 m apart. The grid only said that this pair might touch. The exact test drops it.'),
      exercise('A fast point starts outside and ends inside the slab. Is the discrete time of detection the impact time?', 'No. The test at the end only shows that the point is inside by then. The contact came earlier. A test along the path finds that moment, and the rest of the step can be used for the bounce or the stop.'),
    ],
    sources: [box, gregory('§§13.3, 13.6'), memorial('collisions, line segments and ray casting')],
  }),
  practice({
    id: 'contact-and-control', title: 'Resolve contacts and control bodies', minutes: 21,
    summary: 'Stop closing motion and decide which subsystem owns the resulting transform.',
    outcome: 'Choose a contact response and an explicit synchronisation policy.',
    prerequisites: ['collision-pipeline'],
    intuition: 'Throw a tennis ball and a lump of clay at a wall. The ball comes back and the clay stays. The wall pushes both, but the ball gets a stronger push. A game has to work out this push, and it has to know whether the push or the player decides where a body ends up.',
    figureAfter: 'Change velocity at impact',
    conceptFigures: {
      'Enforce contact over several iterations': ['stack-passes'],
      'Choose an owner for moving and drawing': ['slide-wall', 'two-owners'],
    },
    lab: 'contact',
    labPrompt: 'The cart hits the wall straight on with a bounce of 0.5. Read the push and the speed after it. Predict both for a bounce of 1 and check. Then turn the direction to 45° and switch to sliding.',
    concepts: [
      concept('Change velocity at impact', '**Momentum** is mass times velocity. An **impulse** $J$ is a short push that changes it, measured in newton-seconds (N·s). For a body of mass $m$ kilograms, a push along the normal changes the velocity along the normal by $J/m$ in m/s.\n\nA body comes at a fixed wall with $v_n<0$. It should leave with $-e v_n$. The push for this is $J=-m(1+e)v_n$. The number $e$ is the **restitution**. It is 0 for no bounce and 1 for a full bounce. If the push misses the centre of a body, it also makes the body turn.'),
      concept('Enforce contact over several iterations', 'A **constraint** is a rule about how bodies may move. At a contact they may move apart but not closer together. A hinge keeps two points together. The program that finds suitable pushes is called a **solver**.\n\nIn a stack, repairing one contact disturbs the next. So the solver goes over all contacts several times and adds a small push each time. Friction pushes along the surface and is limited by how hard the bodies press together. A small extra correction can move bodies apart that already overlap. More passes and shorter steps cost time and make a stack calmer.\n\nReport the start and end of contacts only after the whole step.'),
      concept('Choose an owner for moving and drawing', 'A **dynamic** body is moved by forces and contacts. A **kinematic** body follows a requested motion. A character controller is a common mix. It tests the wanted path, removes the part that goes into a wall and slides along the rest. It has its own rules for ground and slopes. In Godot, CharacterBody2D offers this.\n\nSend wishes to physics before the step. Copy the finished positions afterwards, and smooth them only for drawing. If two parts of the program both write the position, the body shakes.'),
    ],
    examples: [{ title: 'Resolve one wall impact', text: 'Let $m=2$ kg, $v_n=-3$ m/s and $e=0.5$. The desired exit speed is +1.5 m/s. The impulse is $2\\,(1.5-(-3))=9$ N·s outward. This single wall example has no rotation, wall motion or simultaneous contact. The render transform should follow the committed body pose, including any movement during the part of the step after the impact.' }],
    questions: [
      exercise('A wall-facing controller asks for velocity (−2, 3) m/s and the outward normal is (1, 0). What is a simple sliding choice?', 'Take away the part into the wall. That leaves (0, 3) m/s along the wall. A complete program then checks this new path for edges, the floor or another wall.'),
      exercise('Under the wall assumptions above, what impulse is needed if the body is already separating?', 'None. The formula for the push is only for bodies that come closer. If the body is still a little inside the wall, the program can move it out in a separate step.'),
    ],
    sources: [box, controller, godotTime, gregory('§§13.4–13.6')],
  }),
];
