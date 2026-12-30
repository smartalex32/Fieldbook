import { si, universityPhysics as physics } from './sources.js';

export const measurement = [
  {
    id: 'measure-and-model',
    title: 'From a reading to a physical model',
    summary: 'Follow a water-level reading from the river to a decision about the Cedar Research Station intake.',
    outcome: 'Identify the observation, physical model, assumptions and decision in a water-level estimate.',
    intro: true,
    minutes: 8,
    concepts: [
      {
        title: 'What the instrument sees',
        text: 'Can the pump still draw water after a storm? At Cedar Research Station the pipe opening, or intake, must stay under water. A probe under the surface measures pressure, the force that the water exerts on each square metre. A rise in pressure could mean deeper water, or it could reflect a change in air pressure. The instrument gives a reading. A physical model tells us what that reading implies about the river.',
      },
      {
        title: 'Where the model applies',
        text: 'A physical model is a description that keeps the effects important to a particular question. For a depth estimate, draw the water surface, the probe and the vertical distance between them. Quiet water and a known air pressure are useful starting conditions. A probe in a fast jet or under a breaking wave needs extra checks.',
      },
      {
        title: 'What counts as evidence',
        text: 'A staff gauge is a ruler fixed to the bank. Its zero may be higher than the probe. Before comparing heights, measure both from the same zero. Comparing its reading with the pressure estimate checks whether the model fits an observation made a different way. Throughout the course, the station team makes a prediction, checks its units and limits, and decides what to measure separately before relying on it.',
      },
    ],
    questions: [],
    sources: [physics(1, 1, 'Physical models, scale and measurement')],
  },
  {
    id: 'units-and-dimensions',
    title: 'SI units, scale and dimensions',
    summary: 'Convert readings at the boundary of a calculation and check whether an equation can be physically meaningful.',
    outcome: 'Convert a pressure reading to SI and distinguish a unit conversion from a dimensional check.',
    minutes: 11,
    prerequisites: ['measure-and-model'],
    intuition: 'How hard does the river push on a small inspection cover? The instrument records a pressure difference in kilopascals. The drawing gives the width and height in millimetres. Convert both before multiplying.',
    concepts: [
      {
        title: 'Measure in a consistent system',
        text: 'The International System of Units (SI) has seven base units. Mechanics and thermal models here mostly use metre (m), kilogram (kg), second (s), kelvin (K) and mole (mol). Electric current uses ampere (A), and luminous intensity uses candela (cd). A newton (N) measures force. One newton gives a kilogram an acceleration of one metre per second each second. A pascal (Pa) measures pressure and equals one N/m². The prefix kilo multiplies a unit by 1,000, while milli divides it by 1,000. For area, convert both lengths. For volume, convert all three. A square 10 mm on each side is one square centimetre (cm²).',
      },
      {
        title: 'Check dimensions before calculating',
        text: String.raw`Dimensions tell us what kind of quantity we have. Both edges are lengths, whether measured in millimetres or metres. Pressure times area gives force because the square metres cancel. Let \(M,L,T\) denote mass, length and time dimensions. Pressure has dimension \(ML^{-1}T^{-2}\). Water density \(\rho\) in kg/m³, local gravitational acceleration \(g\) in m/s² and water depth \(d\) in m give the same dimension in \(\rho gd\). Matching dimensions cannot tell us whether we missed a factor of two or used the wrong model.`,
      },
      {
        title: 'Carry resolution and the sign',
        text: 'A gauge pressure is measured relative to a reference, usually the surrounding air. An offset of −0.30 kPa is −300 Pa. Preserve the sign and keep enough digits internally so conversions do not dominate rounding. A 0.01 kPa display increment is 10 Pa. Calibration, drift and repeatability also affect what the display can establish.',
      },
    ],
    examples: [{ title: 'Align the logger with the drawing', text: 'A 40 mm × 60 mm inspection plate has area (0.040 m)(0.060 m) = 0.0024 m². A uniform 12 kPa pressure difference acts at right angles to it with force (12,000 N/m²)(0.0024 m²) = 28.8 N.' }],
    questions: [{ prompt: 'A calculation multiplies 24 kPa by 400 mm². Find the result in newtons.', answer: '24 kPa is 24,000 N/m². Since each millimetre is 0.001 m, 400 mm² is 0.000400 m². Multiply to get 9.6 N.' }],
    sources: [si, physics(1, 1, 'Conversions and dimensional analysis')],
  },
  {
    id: 'vectors-and-kinematics',
    intuition: 'A winch slows as a bucket nears the top. Is the bucket still rising? Velocity tells us how fast and in which direction it moves. Acceleration tells us how that velocity changes. They can point in opposite directions.',
    title: 'Vectors and motion',
    summary: 'Choose axes and read position, displacement, velocity and acceleration on a motion record.',
    outcome: 'Resolve a velocity into components and interpret the slope of a velocity plot.',
    minutes: 12,
    prerequisites: ['units-and-dimensions'],
    concepts: [
      {
        title: 'Components inherit the frame',
        text: String.raw`A quantity with size alone is a scalar. A mass of 5 kg is one example. A vector also has a direction. Fix an origin, choose \(+x\) horizontally to the right and \(+y\) straight up, and measure angle \(\theta\) anticlockwise from \(+x\). A velocity of magnitude \(v\) in m/s then has components \(v_x=v\cos\theta\) and \(v_y=v\sin\theta\), both in m/s. Changing the axes changes the components but describes the same motion.`,
      },
      {
        title: 'From position to acceleration',
        text: String.raw`Position \(x\) (m) locates an object along an axis. Displacement \(\Delta x\) (m) is final position minus initial position. Average velocity is \(\Delta x/\Delta t\) (m/s) over elapsed time \(\Delta t\) (s). For the hoist below, take x along the upward track. As the bucket slows, its position graph flattens. Join two points to find the average velocity. The line that just touches the curve and follows its direction there is a tangent. Its slope gives the velocity now. In the limit, this instantaneous velocity is the slope \(v_x=dx/dt\) at one instant. Acceleration \(a_x=dv_x/dt\) (m/s²) is the slope of velocity. Speed is the magnitude of velocity, so it stays nonnegative during a reversal.`,
      },
      {
        title: 'Use a slope or an area',
        text: String.raw`At a steady 0.2 m/s for 2 s, a bucket rises 0.4 m. That is the area of a rectangle on a velocity graph. If the speed falls steadily from 0.6 to 0.2 m/s, add the triangle above the rectangle to get the whole trapezium. For constant \(a_x\), the velocity line rises or falls by \(a_x t\) in time \(t\) (s). Its signed area gives displacement \(v_{x,0}t+\tfrac12a_xt^2\), where \(v_{x,0}\) (m/s) is initial velocity. For changing acceleration, sum narrow strips. The limit as their widths shrink to zero is an integral.`,
      },
    ],
    examples: [{ title: 'A hoist slows into its upper limit', text: 'A hoist moving upward at 0.60 m/s slows uniformly to 0.20 m/s in 2 s. Its acceleration is −0.20 m/s² and its upward displacement is (0.40 m/s)(2 s) = 0.80 m. Negative acceleration and positive velocity coexist.' }],
    questions: [
      { prompt: 'A marked cart passes x = 1 m, x = 5 m and x = 1 m at two-second intervals. What is its average velocity over the full four seconds?', answer: 'The displacement is zero, so the average velocity is 0 m/s.' },
      { prompt: 'A marked cart passes x = 1 m, x = 5 m and x = 1 m at two-second intervals. What is its average speed over the full four seconds?', answer: 'The path length is 8 m, giving 8 m / 4 s = 2 m/s.' },
    ],
    sources: [physics(1, 2, 'Scalars and vectors'), physics(1, 3, 'Motion along a straight line'), physics(1, 4, 'Motion in two and three dimensions')],
  },
  {
    id: 'projectile-trajectories',
    intuition: 'Drop one marker and throw another sideways from the same height at the same instant. Which hits first? Follow the horizontal and vertical parts separately to find where it lands.',
    title: 'Model a short free-flight trajectory',
    summary: 'Predict peak height and landing for a tossed survey marker using component motion.',
    outcome: 'Solve a constant-gravity trajectory and check the time and height reference.',
    minutes: 13,
    prerequisites: ['vectors-and-kinematics'],
    lab: 'trajectory',
    labPrompt: 'Set launch speed to 4 m/s and release height to 1.225 m. Compare the landing marks at 0° and 90°. Which toss travels 2 m along the ground?',
    labModelNote: 'A vertical launch has zero horizontal range. With a positive release height, the angle that maximises range falls below 45° at fixed nonzero speed.',
    concepts: [
      {
        title: 'Two motions with one clock',
        text: String.raw`Let a marker leave a platform at height \(y_0\) (m) and speed \(v_0\) (m/s) at angle \(\theta\) above horizontal. Neglect air forces and use \(g=9.8\) m/s² downward. Measure horizontal distance x from release and height y above the ground, both in metres. With \(t\) in seconds, \[x=v_0t\cos\theta,\qquad y=y_0+v_0t\sin\theta-\tfrac12gt^2.\] Both coordinates describe the same moment. Horizontal velocity is constant while vertical velocity falls by \(g\) each second.`,
      },
      {
        title: 'Choose the physical event',
        text: String.raw`At the peak, \(v_y=v_0\sin\theta-gt\) (m/s) is zero. Acceleration remains \(-g\). The height equation can give two times. Choose the time when the marker is coming down to ground level. Landing at \(y=0\) uses the nonnegative falling-branch root \(t_{\rm land}=(v_0\sin\theta+\sqrt{(v_0\sin\theta)^2+2gy_0})/g\) in seconds. For a launch from ground level the other root describes release. Multiplying the landing time by horizontal velocity gives range in metres.`,
      },
      {
        title: 'Check the approximation',
        text: 'A dense marker over a short path is a better match than a light ribbon in gusting wind. Check which height marks zero on the drawing. Video frames can test whether horizontal displacement grows at a constant rate. A persistent deviation may also come from camera angle or poor timing.',
      },
    ],
    examples: [{ title: 'Horizontal toss from the deck', text: 'A 4 m/s horizontal toss from 1.225 m lands after √(2 × 1.225 m / 9.8 m/s²) = 0.50 s. It travels 2.0 m horizontally. Its falling speed at landing is (9.8 m/s²)(0.50 s) = 4.9 m/s.' }],
    questions: [{ prompt: 'Why does a marker held 1.225 m above the landing plane take the same time to fall when dropped as when tossed horizontally?', answer: 'Both start at the same height with zero vertical velocity and have the same vertical acceleration in this model. The horizontal motion changes only where the marker lands.' }],
    sources: [physics(1, 4, 'Projectile motion')],
  },
];

export const forces = [
  {
    id: 'forces-and-friction',
    intuition: 'A rope tightens before the crate starts sliding. What balances that first pull? To find the changeover, compare the pull with the greatest friction the deck can supply.',
    title: 'Newton’s laws, free-body diagrams and friction',
    summary: 'Draw the forces on a station crate and predict whether a pull makes it move.',
    outcome: 'Determine the breakaway threshold, then calculate slide acceleration under a horizontal pull.',
    minutes: 15,
    prerequisites: ['vectors-and-kinematics'],
    lab: 'forces',
    labPrompt: 'Keep the 10 kg crate and coefficient of 0.50. Try a pull of 49 N, then 60 N. When does the crate move? Compare friction with the pull.',
    labModelNote: 'At the threshold the crate can still be at rest. A cable tilted upward would reduce the contact force and lower the threshold.',
    concepts: [
      {
        title: 'Isolate one object',
        text: String.raw`A free-body diagram draws each external force on the chosen object. Let m be mass in kilograms and g the acceleration due to gravity, here 9.8 m/s². A crate on a level deck has weight \(mg\) (N) downward and normal force \(N\) (N), a supporting contact force perpendicular to the deck. Friction acts along the deck to oppose sliding or the tendency to slide. Newton’s third law pairs the cable’s pull on the crate with an equal, opposite pull from the crate on the cable. The forces act on different objects, so include only the pull on the crate here.`,
      },
      {
        title: 'Apply Newton’s laws by component',
        text: String.raw`In an **inertial frame**, an object with no net force keeps moving at the same speed and direction, or stays at rest. For constant mass \(m\) in kg, \(\sum \mathbf F=m\mathbf a\), where the net force \(\sum\mathbf F\) is in N and acceleration \(\mathbf a\) is in m/s². A level deck and horizontal cable give \(N=mg\) because vertical acceleration is zero. A tilted cable adds a vertical component and changes \(N\).`,
      },
      {
        title: 'Static friction adjusts up to a limit',
        text: String.raw`Static friction can match a small pull. Its largest possible value is a limit. Its size in newtons satisfies \(0\le f_s\le\mu_sN\). The dimensionless \(\mu_s\) specifies the largest supportable ratio before sliding. During sliding, kinetic friction in newtons follows \(f_k=\mu_kN\) opposite relative motion, with dimensionless kinetic coefficient \(\mu_k\). A measured coefficient depends on the materials and condition, so a dry-deck value deserves a wet-deck check.`,
      },
    ],
    examples: [{ title: 'From rest to slide', text: 'For 10 kg and g = 9.8 m/s², N = 98 N. With μs = 0.50 a 30 N pull is balanced by 30 N of static friction. At 60 N the crate slides. If μk = 0.375, the net forward force is 60 N − 36.75 N = 23.25 N and the acceleration is 2.325 m/s².' }],
    questions: [{ prompt: 'For the same 10 kg crate, could static equilibrium hold under exactly 49 N in this model?', answer: 'Yes. The required static friction equals μsN = 49 N, so the force is exactly at the limit. Any further increase exceeds the model’s static capacity.' }],
    sources: [physics(1, 5, 'Newton’s laws and free-body diagrams'), physics(1, 6, 'Friction and other applications')],
  },
  {
    id: 'work-energy-power',
    lab: 'lift',
    labPrompt: 'Halve the lift time from 4 s to 2 s and compare the input and useful power. What might the lost part turn into? Then raise efficiency to 100% and watch it vanish.',
    labModelNote: 'At 75% efficiency the motor draws 98 W over 4 s and 196 W over 2 s. It delivers 73.5 W and 147 W respectively to the load. A real motor can need more power while starting.',
    intuition: 'Why does a faster hoist need a bigger motor? Two hoists raise the same sampler through the same distance. They transfer the same energy in an ideal lift, but the faster hoist must supply it at a greater rate.',
    title: 'Work, energy and power',
    summary: 'Calculate lift energy, frictional losses and the rate at which a station drive must supply them.',
    outcome: 'Build a signed energy budget and calculate average and instantaneous power.',
    minutes: 13,
    prerequisites: ['forces-and-friction'],
    concepts: [
      {
        title: 'Force along motion does work',
        text: String.raw`Only the part of a pull along the movement counts towards work. Multiply this part by the distance moved. The dot between the vectors picks out that component. The integral adds the work of many small moves to give \(W=\int \mathbf F\cdot d\mathbf r\). Here \(W\) is in joules (J), force \(\mathbf F\) is in N and the displacement increment \(d\mathbf r\) is in m. A constant force does \(Fd\cos\theta\) of work over distance \(d\) at angle \(\theta\) to the displacement. A stationary support can exert a force while doing zero mechanical work.`,
      },
      {
        title: 'Choose where you track energy',
        text: String.raw`Kinetic energy is energy of motion. Net work on a particle equals the change in kinetic energy \(K=\tfrac12mv^2\) (J), with mass \(m\) in kg and speed \(v\) in m/s. Include Earth in the system to track a near-surface gravitational potential change \(mg\Delta y\) (J), where \(\Delta y\) is height change in m. A linear spring with stiffness in N/m stores half the stiffness times the squared displacement in J. Include the rubbing surfaces to trace lost mechanical energy to internal energy. Count gravity once, either as work or as a change in potential energy.`,
      },
      {
        title: 'Power is a rate',
        text: String.raw`Average power is \(W/\Delta t\) in watts (W, meaning J/s). Instantaneous mechanical power is \(\mathbf F\cdot\mathbf v\) in W, where \(\mathbf v\) is velocity in m/s. A motor can need a higher rating than the average lifting power if the motion accelerates sharply or if conversion has losses.`,
      },
    ],
    examples: [{ title: 'Raise a sampler', text: 'A 15 kg sampler rises 2.0 m in 4.0 s at constant speed. The rope does +294 J of work. Gravity does −294 J because it pulls against the motion. Net work is zero, so the speed stays the same. The ideal lift transfers (15 kg)(9.8 m/s²)(2.0 m) = 294 J, or 73.5 W on average. At a constant 75% conversion efficiency, the mean input is 98 W.' }],
    questions: [
      { prompt: 'A crate slides 3.0 m at steady speed against 20 N of friction while a horizontal pull keeps it moving. How much work does the pull do?', answer: 'The pull balances friction, so it does (20 N)(3.0 m) = 60 J of positive work.' },
      { prompt: 'A crate slides 3.0 m at steady speed against 20 N of friction while a horizontal pull keeps it moving. What is the change in the crate\'s kinetic energy?', answer: 'The speed is unchanged, so there is no change. The +60 J from the pull and −60 J from friction give zero net work.' },
    ],
    sources: [physics(1, 7, 'Work, kinetic energy and power'), physics(1, 8, 'Potential energy and conservation')],
  },
  {
    id: 'impulse-and-collisions',
    intuition: 'Why does one trolley stop when it bumps another? A moving cart hits a heavier cart. Draw a boundary around both carts to see what the impact can change inside that pair and what would require an outside push.',
    title: 'Momentum, impulse and collisions',
    summary: 'Predict the signed departure speeds of two carts and calculate the energy that leaves their translational motion.',
    outcome: 'Combine momentum conservation with restitution and interpret the energy budget.',
    minutes: 15,
    prerequisites: ['work-energy-power'],
    lab: 'collisions',
    labPrompt: 'Keep the incoming speed at 3 m/s. Set target mass to 4 kg and restitution to 0.5. Which cart stops? Then raise restitution to 1 and check the direction.',
    labModelNote: 'A negative departure velocity means the incoming cart rebounds. The retained energy describes translational motion of both carts.',
    concepts: [
      {
        title: 'Impulse changes momentum',
        text: String.raw`Multiply mass m in kilograms by velocity v in metres per second. The result is linear momentum, \(\mathbf p=m\mathbf v\) in kg·m/s. Add the net force F in newtons over short time intervals dt in seconds. The impulse \(\mathbf J=\int \mathbf F\,dt\) in N·s is the area under a force-time curve and equals change in momentum. An average 100 N contact over 0.02 s supplies 2 N·s, as does an average 20 N over 0.10 s. A stop that bends or compresses can spread impulse over a longer time. Peak force additionally depends on the shape of the force history.`,
      },
      {
        title: 'Track the two-cart system',
        text: String.raw`When external impulse is negligible, the total signed momentum before and after contact is the same. For masses \(m_1,m_2\) in kg, the centre-of-mass velocity \(v_{\rm cm}=(m_1u_1+m_2u_2)/(m_1+m_2)\) (m/s) stays constant, where \(u_1,u_2\) are signed incoming velocities in m/s. During contact the opposing forces transfer momentum within the system.`,
      },
      {
        title: 'Use restitution to connect the outgoing speeds',
        text: String.raw`Restitution compares how fast the gap opens afterwards with how fast it closed before. For one-dimensional contact with \(u_1>u_2\), the coefficient of restitution is \(e=(v_2-v_1)/(u_1-u_2)\), with signed outgoing velocities \(v_1,v_2\) in m/s. With \(e=1\), this isolated two-body model conserves kinetic energy. With \(e=0\), the carts leave contact at the same speed. Intermediate values account for energy going into deformation, sound or heat. Measure \(e\) for the relevant speed and bumper pair.`,
      },
    ],
    examples: [{ title: 'A cart meets a heavier cart', text: 'A 2 kg cart at +3 m/s meets a stationary 4 kg cart with restitution 0.5. The two constraints are 2v₁ + 4v₂ = 6 in kg·m/s and v₂ − v₁ = 1.5 m/s. Substitute v₂ = v₁ + 1.5 into the first equation. In these units, 6v₁ + 6 = 6. So v₁ = 0 m/s and v₂ = 1.5 m/s. Translational kinetic energy falls from 9 J to 4.5 J.' }],
    questions: [{ prompt: 'If the two carts instead stick together, what is their common speed and combined kinetic energy?', answer: 'The combined 6 kg carries 6 kg·m/s at +1.0 m/s. Its kinetic energy is ½(6 kg)(1.0 m/s)² = 3 J. The remaining 6 J left translational motion.' }],
    sources: [physics(1, 9, 'Impulse, conservation, collisions and centre of mass')],
  },
];

export const rotation = [
  {
    id: 'rigid-body-rotation',
    lab: 'tie',
    labPrompt: 'Move the tie from 0.40 m to 0.80 m. How does its force change? Watch the pin force as well.',
    labModelNote: 'A tie farther from the pin needs less force to provide the same turning effect. The pin must still keep the arm from moving vertically.',
    intuition: 'Can a short tie hold a long arm still? A tie holds up a bracket on the mast. Moving the tie closer to the pivot can require a stronger pull, even when the instrument weight stays the same.',
    title: 'Torque and rigid-body rotation',
    summary: 'Use lever arms, angular acceleration and moment of inertia to screen a mast bracket.',
    outcome: 'Calculate a signed torque and reason about how the rotation axis changes inertia.',
    minutes: 14,
    prerequisites: ['forces-and-friction'],
    concepts: [
      {
        title: 'Torque depends on the lever arm',
        text: String.raw`A rigid body keeps the distances between its points fixed. A force can move it as a whole and turn it. In the formula for torque the cross sign combines two vectors. The turning effect depends only on the part of the force perpendicular to the arm. Torque \(\boldsymbol\tau=\mathbf r\times\mathbf F\) (N·m) uses the displacement \(\mathbf r\) in m from the pivot to the force application and force \(\mathbf F\) in N. Its size equals force times the perpendicular distance to its line of action. For a drawing in the page plane, assign anticlockwise torque positive and keep the same pivot for all terms.`,
      },
      {
        title: 'Mass placement sets moment of inertia',
        text: String.raw`Moment of inertia measures how hard it is to change the spin about this axis. A radian (rad) measures angle and a full turn covers 2π radians. For masses \(m_i\) (kg) at perpendicular distances \(r_i\) (m) from a fixed axis, moment of inertia is \(I=\sum m_ir_i^2\) (kg·m²). A continuous body uses an integral over mass. A rigid object rotating about a fixed axis obeys \(\sum\tau=I\alpha\), where \(\alpha\) is angular acceleration in rad/s². Angular velocity \(\omega\) is in rad/s and a point there moves at \(v=r\omega\) in m/s.`,
      },
      {
        title: 'Equilibrium includes force and moment',
        text: 'A motionless bracket needs zero net external force and zero net torque. Taking moments about a pin eliminates forces whose lines of action pass through it. A bracket can resist net force and still rotate if the torque balance fails. Screening a rigid bracket leaves stress, deflection, fatigue and attachment integrity for a structural assessment.',
      },
    ],
    examples: [{ title: 'Move the axis', text: 'Fix two 1 kg masses 0.40 m apart on a light rod. Spin it about an axis perpendicular to the rod through its midpoint. Each mass is 0.20 m from the axis, giving 2 × 1 × 0.20² = 0.080 kg·m². Move the axis through one mass. Its contribution vanishes, but the other is now 0.40 m away. The total doubles to 1 × 0.40² = 0.160 kg·m².' }, { title: 'Read a bracket moment', text: 'A 32 N instrument hangs 1.25 m from the pivot on a horizontal arm. It gives a clockwise moment of 40 N·m. A tie with a 0.40 m perpendicular lever arm needs 100 N to balance this moment. The pin takes the residual force through its own reaction.' }],
    questions: [{ prompt: 'Two 1 kg masses move from 0.20 m to 0.40 m from the same axis. How does their combined inertia change?', answer: 'It increases from 2(1 kg)(0.20 m)² = 0.080 kg·m² to 0.320 kg·m². Doubling radius quadruples each mass contribution.' }],
    sources: [physics(1, 10, 'Fixed-axis rotation'), physics(1, 12, 'Static equilibrium')],
  },
  {
    id: 'angular-momentum-and-gravity',
    intuition: 'Why does pulling in your arms speed up a swivel chair? Choose a line through the chair as the spin axis. A spinning test rig speeds up when its weights move inward. The weights change how the mass is spread around the axis. Check whether an outside turning force changes the total spin quantity.',
    title: 'Angular momentum and gravity',
    summary: 'Predict a spin rate after mass moves and choose between local gravity and an inverse-square model.',
    outcome: 'Apply angular momentum conservation about a specified axis and evaluate the constant-gravity approximation.',
    minutes: 13,
    prerequisites: ['rigid-body-rotation', 'work-energy-power'],
    concepts: [
      {
        title: 'Track the chosen axis',
        text: String.raw`Angular momentum measures motion around a chosen point or axis. A particle with momentum \(\mathbf p\) (kg·m/s) at offset \(\mathbf r\) (m) has angular momentum \(\mathbf L=\mathbf r\times\mathbf p\) (kg·m²/s). Net external torque about a fixed inertial origin equals \(d\mathbf L/dt\). For a rigid body spinning about a fixed axis the component along the axis is \(I\omega\). Here I is the moment of inertia in kg·m² and ω is spin rate in radians per second. If external torque along that axis vanishes, a configuration change that decreases \(I\) increases \(\omega\). Work done by the mechanism that moves the weights can still change the rotational energy \(\tfrac12 I\omega^2\) (J).`,
      },
      {
        title: 'A central force has zero central torque',
        text: String.raw`For a spherical mass \(M\) (kg), a point outside its surface experiences inward acceleration \(g=GM/r^2\) (m/s²), where \(G\) is the gravitational constant in m³/(kg·s²) and \(r\) (m) is distance from the centre. A turn changes the direction of velocity even at constant speed. For a circle of radius \(r\), the acceleration points inwards and has size \(v^2/r\). At 2 m/s on a 1 m radius it is 4 m/s². A body of mass \(m\) (kg) moving in a circle at speed \(v\) (m/s) needs a net inward force \(mv^2/r\) (N). Equating that force to gravity alone gives the circular orbit speed \(v=\sqrt{GM/r}\). The force line passes through the centre, so central torque vanishes and angular momentum is conserved in the ideal two-body model.`,
      },
      {
        title: 'Pick a scale for constant gravity',
        text: String.raw`Near the surface, local altitude change \(h\) (m) is often tiny compared with Earth's radius \(R_E\) (m). The field ratio is \(g(R_E+h)/g(R_E)=(1+h/R_E)^{-2}\), approximately \(1-2h/R_E\) for small \(h/R_E\). The corresponding near-surface potential change is \(mg h\) (J) using local \(g\). For an altitude of 0.01 times Earth’s radius the estimate gives 0.9800 against 0.9803 exactly to four decimals. At 0.1 it gives 0.8 against 0.8264, already over 3% low. Use the exact ratio when that error matters. Latitude and location can matter earlier than altitude across a short mast.`,
      },
    ],
    examples: [{ title: 'A changing test rotor', text: 'A nearly torque-free rig spins at 4 rad/s with axial inertia 0.50 kg·m². Moving two contained weights inward reduces inertia to 0.40 kg·m², so the maintained 2.0 kg·m²/s gives 5 rad/s. Rotational energy rises from 4 J to 5 J. The adjustment mechanism supplies the difference.' },
      { title: 'A circular Earth-observation orbit', text: 'At 400 km altitude over idealised spherical Earth, the orbital radius is 6.77 × 10⁶ m. With GM ≈ 3.99 × 10¹⁴ m³/s², the circular speed is √[(3.99 × 10¹⁴ m³/s²)/(6.77 × 10⁶ m)] ≈ 7.68 km/s. This approximation omits atmospheric drag and variations of the gravity field.' },
    ],
    questions: [{ prompt: 'For a 10 m difference in elevation and Earth radius 6.37 × 10⁶ m, estimate the fractional drop in gravity.', answer: 'The approximate drop is 2(10 m)/(6.37 × 10⁶ m) ≈ 3.1 × 10⁻⁶. A constant local g is a reasonable approximation if the allowable relative error is much larger.' }],
    sources: [physics(1, 11, 'Angular momentum'), physics(1, 13, '§13.4 Satellite Orbits and Energy', '13-4-satellite-orbits-and-energy')],
  },
  {
    id: 'oscillator-response',
    intuition: 'Why does a shelf rattle at one motor speed? One tap can start a pump mount vibrating. A repeated push can keep it moving. Compare those two cases before choosing a mount.',
    title: 'Oscillations, damping and resonance',
    summary: 'Distinguish the motion after a tap from the response to repeated forcing.',
    outcome: 'Estimate a natural frequency and compare the undamped frequency with the peak of the driven displacement response.',
    minutes: 16,
    prerequisites: ['rigid-body-rotation', 'work-energy-power'],
    lab: 'oscillator',
    labPrompt: 'Keep both frequencies at 5 Hz and reduce the damping ratio to 0.10. Watch gain rise from 3.33 to 5. Does the lag change?',
    labModelNote: 'Compare the forced displacement peak with the natural frequency. If the predicted displacement nears the mount’s travel limit, check whether the linear model still applies.',
    concepts: [
      {
        title: 'A restoring force sets a natural frequency',
        text: String.raw`One complete swing is one cycle, or 2π radians of phase. One hertz (Hz) means one cycle per second. A bracket moved a small distance from equilibrium may act like a mass \(m\) (kg) on a spring with stiffness \(k\) (N/m). The spring force \(-kx\) opposes displacement \(x\) (m). Two dots over x mean acceleration. Without losses and driving, \(m\ddot x+kx=0\) gives simple harmonic motion at angular frequency \(\omega_n=\sqrt{k/m}\) in rad/s and frequency \(f_n=\omega_n/(2\pi)\) in Hz. For a pendulum the swing angle in radians and its sine nearly agree at small angles. At 5° they are 0.08727 and 0.08716. At 30° they are 0.5236 and 0.5, so a 1% tolerance on the restoring force would rule out that approximation. For small swings the pendulum has \(\omega_n\approx\sqrt{g/\ell}\) for length \(\ell\) (m).`,
      },
      {
        title: 'Damping changes the free response',
        text: String.raw`Pull the mount aside and let go. A damper resists motion and takes energy out of each swing. A linear viscous damper adds the opposing force \(-b\dot x\), with \(b\) in N·s/m and velocity \(\dot x\) in m/s. The damping ratio \(\zeta=b/(2\sqrt{km})\) is dimensionless. When \(0<\zeta<1\), the mount swings past rest. An envelope is a curve that touches the shrinking peaks. Its size falls in proportion to \(\exp(-\zeta\omega_n t)\) at time \(t\) (s). The swing has angular frequency \(\omega_n\sqrt{1-\zeta^2}\) in rad/s. Critical damping at \(\zeta=1\) is the least damping that stops the released mount swinging past rest. Greater damping slows its return.`,
      },
      {
        title: 'Driving produces a frequency-dependent response',
        text: String.raw`Gain compares the size of a steady vibration with the bend from a steady push. A force \(F_0\cos(\omega t)\) of amplitude \(F_0\) (N) drives the oscillator at \(\omega\) (rad/s). After the initial motion dies away, divide displacement amplitude by \(F_0/k\) (m) to get gain \([ (1-r^2)^2+(2\zeta r)^2 ]^{-1/2}\), with \(r=\omega/\omega_n\). For \(0<\zeta<1/\sqrt2\), the displacement peak occurs at \(r=\sqrt{1-2\zeta^2}\). Increasing damping reduces and broadens the peak. At or above that damping threshold the largest displacement comes from a steady force. Lag is the angle by which the displacement cycle trails the applied force. At matched frequencies it is 90°, a quarter of a cycle.`,
      },
    ],
    examples: [{ title: 'Screen a 5 Hz pump disturbance', text: 'A mount of 2 kg with stiffness 2,000 N/m has natural frequency √(2,000/2)/(2π) ≈ 5.03 Hz. At drive ratio 1 with damping ratio 0.10, the gain is 5. A 2 N drive gives 1 mm of static displacement and about 5 mm of steady vibration. Check that this displacement stays within the linear range.' }],
    questions: [{ prompt: 'At frequency ratio 1, what happens to gain if damping ratio rises from 0.10 to 0.25?', answer: 'At ratio 1 the gain is 1/(2ζ). It drops from 5 to 2. The undamped natural frequency remains set by stiffness and mass.' }],
    sources: [physics(1, 15, 'Simple, damped and forced harmonic motion')],
  },
];
