import { concept, exercise, practice, reading } from './lesson.js';
import { box, controller, godotTime, gregory, integration, memorial } from './sources.js';

export const motion = [
  reading({
    id: 'why-things-bump', title: 'Why things bump', minutes: 6,
    summary: 'Follow the difference between a drawn crate, its movement and the space it blocks.',
    outcome: 'Describe the three decisions that make moving objects interact.',
    prerequisites: ['ticks-and-frames'],
    concepts: [
      concept('Predict where a thing goes', 'Imagine a small cart rolling towards a gate. Each update changes the cart’s location from its current movement. A thin gate can fall between the two locations even though the cart crossed it. The interval between updates matters.'),
      concept('Find a possible meeting, then choose a response', 'A collision shape gives a simple outline to test, such as a circle or box. First find the shapes close enough to meet. Then check whether they touch and in which direction. Finally decide whether the bodies bounce, slide, stop or issue a notification. A picture of the gate can be more detailed than its collision shape.'),
    ],
    sources: [box, gregory('§§13.1–13.5')],
  }),
  reading({
    id: 'vectors-for-motion', title: 'Describe motion with arrows', minutes: 8,
    summary: 'Read components of an arrow and decide whether a body is moving into a surface.',
    outcome: 'Interpret signed velocity and its projection along a surface normal.',
    prerequisites: ['why-things-bump'],
    concepts: [
      concept('Name a coordinate frame', 'A coordinate frame gives an origin and positive directions. In the side-view frame used here, positive $x$ points right and positive $y$ points up. A velocity with a negative $y$ component therefore points partly down. A position is a location in metres from the origin. A **vector** gives a relative change or direction, such as velocity $(3,-2)$ m/s, meaning right 3 m and down 2 m in one second at constant velocity.'),
      concept('Measure motion along a direction', 'A unit vector has length 1. The outward **normal** is the unit direction perpendicular to a contact surface, pointing into the free space for the moving body. To find motion along it, multiply matching components and add. This is the **dot product**. For velocity $(3,-2)$ m/s and normal $(0,1)$, the result is $3(0)-2(1)=-2$ m/s. The negative value means approach. The remaining 3 m/s is along the surface.'),
      concept('Keep the signs when forces change motion', 'Acceleration is change in velocity per second, measured in m/s². A force can change the direction or speed. Choose a consistent direction for positive values before adding acceleration or applying a response. The motion lab uses a separate downward-positive axis for falling, so its positive position means further down.'),
    ],
    sources: [gregory('§§5.1–5.3, 13.4'), memorial('vector maths and kinematics')],
  }),
  practice({
    id: 'motion-in-ticks', title: 'Integrate motion one tick at a time', minutes: 22,
    summary: 'Calculate a rigid body’s next position and compare two Euler updates.',
    outcome: 'Explain how update order and step size change the integrated position.',
    prerequisites: ['why-things-bump', 'vectors-for-motion'], lab: 'collision',
    labOptions: { initialExperiment: 'fall' },
    labPrompt: 'Start with two steps and semi-implicit integration. Switch to explicit integration, then use ten steps and compare both errors.',
    concepts: [
      concept('Separate motion and shape', 'A rigid body is idealised as a shape that does not deform. Its position and angle describe its pose. Its linear velocity moves the centre of mass, and its angular velocity turns the body. Mass measures resistance to linear acceleration, and moment of inertia measures resistance to angular acceleration about an axis. Their inverses are commonly kept in a solver, with zero inverse mass for a body that cannot be moved by forces.'),
      concept('Integrate from acceleration to position', 'In one dimension, acceleration is $a=F/m$, with $F$ the net force in newtons and $m$ the mass in kilograms. For a step of $h$ seconds, explicit Euler first advances position using the old velocity, $x_{1}=x_{0}+hv_{0}$, then updates velocity, $v_{1}=v_{0}+ha$. Semi-implicit Euler instead uses $v_1$ in the position update. Positions $x_0,x_1$ are in metres and velocities $v_0,v_1$ are in m/s.'),
      concept('Check error and stability separately', 'Error measures how far a computed result is from a reference result you trust. Stability asks whether small errors in the calculation stay under control as you take more steps. Check both for the model and time interval you plan to simulate. Semi-implicit Euler often behaves better for simple oscillators, but either method can be inaccurate at a large step. Smaller substeps cost more work. Check an analytic trajectory where possible, and measure penetration and energy drift during longer contact tests.'),
    ],
    examples: [{ title: 'Fall for one second with two updates', text: 'Start from rest at 0 m, choose down as positive, and impose constant acceleration 2 m/s². With $h=0.5$ s, velocities are 1 then 2 m/s. Semi-implicit distances are 0.5 and 1 m, totalling 1.5 m. Explicit Euler adds 0 and 0.5 m, totalling 0.5 m. The exact distance for constant acceleration is half the acceleration times duration squared, or 1 m.' }],
    questions: [
      exercise('At 2 m/s² with four semi-implicit 0.25 s steps from rest, how far has the point moved?', 'Velocities are 0.5, 1, 1.5 and 2 m/s. Their sum times 0.25 s gives 1.25 m. The reference is 1 m, so the error is +0.25 m.'),
      exercise('Two crates have the same total force and one has twice the mass. Compare their velocity changes per tick.', 'With the same step duration, the heavier crate has half the acceleration and half the change in velocity. Mass alone does not tell us the position or angular response.'),
    ],
    sources: [gregory('§13.4, rigid-body dynamics'), memorial('kinematics'), integration, box],
  }),
  practice({
    id: 'collision-pipeline', title: 'Find candidates, then test contact', minutes: 21,
    summary: 'Reduce the pairs worth checking and detect a crossing between sampled positions.',
    outcome: 'Separate broad-phase filtering from precise and continuous collision detection.',
    prerequisites: ['motion-in-ticks'], illustration: true, figureAfter: 'Test across the interval',
    lab: 'collision', labOptions: { initialExperiment: 'slab' },
    labPrompt: 'Use a speed of 6 m/s. Compare discrete samples with a swept test, then lower speed to 4 m/s and compare again.',
    concepts: [
      concept('Reject far-away objects cheaply', 'The **broad phase** quickly finds pairs that might touch. A cart on one side of the map and a gate on the other can be ruled out before checking either shape in detail. An axis-aligned bounding box (AABB) contains a shape using intervals along the world axes. Grid buckets or a bounding-volume hierarchy group nearby boxes. Each real collision must survive the candidate filter. Overlapping boxes can still enclose separated shapes. Deduplicate pairs that meet in multiple buckets.'),
      concept('Find the actual contact geometry', 'The **narrow phase** tests the actual collision shapes. Two circles overlap when their centre distance is less than the sum of radii, with equality meaning touch under this convention. A contact may include a normal, point and separation. For polygon shapes the projection-interval test checks candidate axes. A collider can be a trigger that reports overlap without applying a physical response.'),
      concept('Test across the interval', 'Discrete tests check sampled poses. **Tunnelling** happens when an object crosses an obstacle between those samples. Continuous collision detection (CCD) estimates the first time of impact over the motion, often from a swept shape. Candidates must cover the swept bounds as well. A root search for translation alone does not cover a rotating long body. The lab isolates one-dimensional constant-speed motion against a stationary slab.'),
    ],
    examples: [{ title: 'Cross a slab completely', text: 'A point starts at 0 m and moves at 6 m/s for 0.5 s. Its final position is 3 m. A slab covers 2 to 2.5 m inclusive, so both endpoint samples are outside. The swept impact is at the near face after 2 m divided by 6 m/s, or about 0.333 s. The step time still has about 0.167 s left after impact.' }],
    questions: [
      exercise('A grid yields one candidate pair of 0.4 m-radius circles 1 m apart. Do the circles touch?', 'Their radii sum to 0.8 m, smaller than the 1 m separation. The broad phase allowed a possible pair and the narrow phase rejects it.'),
      exercise('A fast point starts outside and ends inside the slab. Is the discrete time of detection the impact time?', 'No. The end sample detects overlap at the end of the step. A sweep can identify the earlier crossing and leave time in the step to apply the response.'),
    ],
    sources: [box, gregory('§§13.3, 13.6'), memorial('collisions, line segments and ray casting')],
  }),
  practice({
    id: 'contact-and-control', title: 'Resolve contacts and control bodies', minutes: 21,
    summary: 'Stop closing motion and decide which subsystem owns the resulting transform.',
    outcome: 'Choose a contact response and an explicit synchronisation policy.',
    prerequisites: ['collision-pipeline'], lab: 'collision', labOptions: { initialExperiment: 'slab' },
    labPrompt: 'With swept detection and 6 m/s, read the impact time. Calculate the portion of the 0.5 s step left for the response.',
    concepts: [
      concept('Change velocity at impact', 'Linear momentum is mass times velocity. An **impulse** $J$ changes momentum and is measured in newton-seconds (N·s). For a point mass $m$ in kg and an impulse along the outward normal, the signed normal velocity changes by $J/m$ in m/s. For a body approaching a static wall at signed speed $v_n<0$, targeting rebound $-e v_n$ gives $J=-m(1+e)v_n$. Here $e$ is dimensionless restitution, from zero for no rebound to one for an ideal elastic collision in this simple case. Rotating bodies also change angular velocity when the contact misses the centre.'),
      concept('Enforce contact over several iterations', 'A constraint is a rule about how bodies may move relative to each other. At a contact, it can allow separation along the surface normal while stopping the two bodies from closing further along that direction. A hinge constraint keeps two attachment points together. A contact manifold groups contact points for a pair. A solver can apply incremental impulses across contacts and revisit them several times. Tangential friction typically limits its impulse by a coefficient times normal impulse. A solver bias is a correction term, for instance to remove some penetration during a step. Bias, tolerances, smaller substeps and iteration counts trade cost for penetration, drift and stacking jitter. Emit stable begin/end results after stepping.'),
      concept('Choose an owner for moving and drawing', 'Dynamic bodies are driven by forces and contact. A kinematic body is driven by requested movement. A character controller can sweep the intended displacement, remove the inward component on contact and slide along the remaining displacement, with separate ground and slope rules. Godot’s CharacterBody2D offers this at the scripting boundary. Send intents before physics, copy resolved transforms afterwards, and interpolate only in presentation. A body driven both ways can jitter or undo the solver.'),
    ],
    examples: [{ title: 'Resolve one wall impact', text: 'Let $m=2$ kg, $v_n=-3$ m/s and $e=0.5$. The desired exit speed is +1.5 m/s. The impulse is $2\\,(1.5-(-3))=9$ N·s outward. This single wall example has no rotation, wall motion or simultaneous contact. The render transform should follow the committed body pose, including any movement during the part of the step after the impact.' }],
    questions: [
      exercise('A wall-facing controller asks for velocity (−2, 3) m/s and the outward normal is (1, 0). What is a simple sliding choice?', 'Remove the inward x contribution, leaving (0, 3) m/s. A full controller then checks the remaining sweep against edges, floor or another wall.'),
      exercise('Under the wall assumptions above, what impulse is needed if the body is already separating?', 'Zero normal impact impulse. The restitution equation assumes closing motion. A solver may still handle existing penetration using its position-correction policy.'),
    ],
    sources: [box, controller, godotTime, gregory('§§13.4–13.6')],
  }),
];
