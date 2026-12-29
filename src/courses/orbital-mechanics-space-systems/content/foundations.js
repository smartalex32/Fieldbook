import { sources } from './sources.js';

const math = String.raw;

export const gravity = {
  id: 'gravity-and-state',
  title: 'Gravity and the orbital state',
  prerequisites: ['why-a-satellite-stays-up'],
  summary: 'Describe a satellite’s position and motion at one instant and find how hard gravity pulls there.',
  outcome: 'Give enough information to predict motion and calculate acceleration towards Earth.',
  minutes: 14,
  markdown: true,
  intuition: 'Two drivers pass the same junction in opposite directions. Where will each be a minute later? The location of the junction alone cannot tell you.',
  figureAfter: 'Read the Earth-centred sketch',
  conceptFigures: {
    'A position needs a velocity': 'fork-state',
    'Acceleration points inward': 'radius-law',
  },
  concepts: [
    { title: 'A position needs a velocity', text: math`Two spacecraft at the same position can have different futures. Imagine two possible flights past a point 7000 kilometres (km) from Earth’s centre. At the equator one heads north at 7.55 kilometres per second (km/s), the other south at the same speed. A second later the two possible positions are about 15.1 km apart.

A **vector** is an arrow with a length and a direction. The position vector points from the centre to the craft. The velocity vector tells you how fast and which way it travels. Together they give the **state**. Record the **epoch**, the instant when both apply, with the date, time and the time scale used by the clock.` },
    { title: 'Read the Earth-centred sketch', text: math`Choose a **frame**, an origin and three directions called axes. Here the origin is Earth’s centre. Our axes stay lined up with distant stars while Earth turns. We treat this frame as **inertial**, so we can use Newton’s laws without correcting for rotating axes.

For **Cartesian coordinates**, write the three distances along perpendicular axes in a column. We list them in the order $x,y,z$. Point $+x$ to the right and $+y$ up the page. Curl your right fingers from $+x$ towards $+y$. Your thumb points along $+z$, out of the page. This is a right-handed frame. In this view we look down from the north pole, so both $x$ and $y$ lie in the equatorial plane.

Take a circular orbit with position $(7000,0,0)$ km and velocity about $(0,7.55,0)$ km/s. The **radius** runs all the way from the centre. **Altitude** starts at the surface. Using a spherical Earth of radius 6378.137 km gives an altitude of 7000 − 6378.137 = 621.863 km.` },
    { title: 'Acceleration points inward', text: math`At twice the distance, gravity gives a quarter of the acceleration. This **inverse-square law** uses the whole radius. With the craft on the positive $x$ axis, the pull is along $-x$.

Here we consider only Earth and the craft. In this **two-body model**, divide Earth’s gravitational parameter $\mu$ by the square of the radius $r$ in metres. We use $\mu=3.98600436\times10^{14}$ cubic metres per second squared (m³/s²). This number is also called Earth GM.

At 7000 km from the centre the acceleration is $\mu/r^2\approx8.135$ metres per second squared (m/s²). Over ten seconds the velocity changes by about 81.3 m/s towards Earth. Starting with no inward motion, the average speed in that direction is about half of 81.3 m/s. Multiply by ten seconds to get the 407 metre drop below the tangent. This estimate treats the pull as constant for those ten seconds.`,
      derivation: math`In the **two-body model**, only Earth and the craft attract one another. Write Earth’s mass as $m_1$ and the craft’s mass as $m_2$, both in kilograms. Newton’s law of gravity gives the strength of the pull as $Gm_1m_2/r^2$, where $G$ is the gravitational constant and $r$ is the distance between the centres in metres.

Divide the force by each mass to find how quickly that body accelerates towards the other. The two accelerations add when we measure how the craft moves relative to Earth. That gives a common factor called the gravitational parameter $\mu=G(m_1+m_2)$. The craft adds so little that we use Earth’s value, often called Earth GM. It is $3.98600436\times10^{14}$ cubic metres per second squared (m³/s²).

Write the position arrow as $\mathbf r$ and its length in metres as $r$. Divide by the length to get an arrow of length one. Reverse it and multiply by the strength $\mu/r^2$ to get the acceleration.
$$\ddot{\mathbf r}=-\frac{\mu}{r^2}\frac{\mathbf r}{r}.$$
The two dots mean the rate of change of velocity, measured in metres per second squared (m/s²).` },
    { title: 'From acceleration to prediction', text: math`One dot means a rate of change with time. Position changes at the velocity $\dot{\mathbf r}=\mathbf v$ in metres per second (m/s). Velocity changes at the acceleration $\dot{\mathbf v}=\ddot{\mathbf r}$. Over a short time, use the velocity to update position and gravity to update velocity. Then calculate the pull again at the new position.

Predicting a state at another time is **propagation**. Here we treat Earth as a sphere and the craft as a point outside it. We leave out air resistance, Earth’s bulge, the Sun, the Moon and thrust.` },
  ],
  examples: [{ title: 'Acceleration at 7000 km radius', text: math`Convert 7000 km to 7,000,000 m to match Earth’s gravitational parameter. Divide $3.98600436\times10^{14}$ by $7{,}000{,}000^2$. The result is 8.135 m/s² to three decimal places. At $(7000,0,0)$ km the acceleration is approximately $(-8.135,0,0)$ m/s².` }],
  questions: [
    { prompt: 'A craft is 400 km above a spherical Earth of radius 6378 km. What radius enters the force law?', answer: 'Add the altitude to Earth’s radius. The distance from the centre is 6378 km + 400 km = 6778 km, or 6,778,000 m.' },
    { prompt: 'The craft is on the positive y axis. In which direction does gravitational acceleration point?', answer: 'The position arrow points along +y. Reverse that arrow to point towards Earth’s centre, along −y.' },
    { prompt: 'How does acceleration change between radii of 7000 km and 14,000 km?', answer: 'The radius doubles, so its square grows by a factor of four. Divide 8.135 m/s² by four to get about 2.034 m/s². The pull still points inwards.' },
  ],
  takeaways: 'Record the time, axes and units with both vectors. Use the distance from the centre in the gravity law.',
  sources: [sources.gravity, sources.parameters, sources.earthSize],
};

export const energy = {
  id: 'energy-and-momentum',
  title: 'Energy, angular momentum and Kepler’s laws',
  summary: 'Use two quantities that stay constant under gravity alone to explain the path and changes in speed.',
  outcome: 'Calculate energy and angular momentum per kilogram from position and velocity.',
  minutes: 14,
  markdown: true,
  prerequisites: ['gravity-and-state'],
  intuition: 'Can a fast throw leave Earth for good? Imagine throwing sideways high above the atmosphere. As the object climbs, gravity slows it. Will it keep climbing, or start coming back towards Earth?',
  figureAfter: 'Specific energy is energy per unit mass',
  mainFigure: 'energy-ledger',
  conceptFigures: {
    'Angular momentum fixes the plane': 'normal-hand',
    'Kepler’s three laws': 'equal-slices',
  },
  concepts: [
    { title: 'Specific energy is energy per unit mass', text: math`**Specific** means per kilogram. Motion gives the craft kinetic energy. Climbing against gravity increases its potential energy. Choose zero potential energy infinitely far away. At any finite distance the potential energy is negative. Its size tells us how much energy the craft needs to climb the rest of the way.

Use kilometres (km) and seconds (s). At 7000 km from Earth’s centre a speed of 7.5 km/s gives 28.125 megajoules per kilogram (MJ/kg) of kinetic energy. The potential energy is about −56.943 MJ/kg. The sum is negative, so the craft cannot escape.

Call the sum **specific energy** $\varepsilon$. With speed $v$ in km/s, radius $r$ in km and Earth’s gravitational parameter $\mu=398600.436$ km³/s², we have
$$\varepsilon=\frac{v^2}{2}-\frac{\mu}{r}.$$
Squaring 1000 metres gives a million square metres. One km²/s² therefore gives a million joules per kilogram, or one MJ/kg. Gravity alone trades energy between the two terms while keeping the sum fixed. Negative energy means the path is **bound**, so the craft stays within a finite distance of Earth.`,
      derivation: math`A dot above a symbol means change per second. The dot between two arrows multiplies matching components and adds them. In particular, $\dot r=\mathbf r\cdot\mathbf v/r$ is the speed outwards. With position $\mathbf r$ and velocity $\mathbf v$, the change in kinetic energy per second cancels the change in potential energy.
$$\dot\varepsilon=\mathbf v\cdot(-\mu\mathbf r/r^3)+\mu\dot r/r^2=0.$$` },
    { title: 'Angular momentum fixes the plane', text: math`Point your right fingers along the position arrow. Curl them towards the velocity arrow through the smaller angle. Your thumb points perpendicular to both, along the **normal** to the flat plane of motion.

The **cross product** makes an arrow in that thumb direction. Its length is the radius times the **transverse speed**, the part of the speed across the radius. Applied to position and velocity, this gives specific angular momentum $\mathbf h=\mathbf r\times\mathbf v$ in km²/s. Write its length as $h$. If the craft moves straight towards or away from Earth, this length is zero and the two arrows cannot pick out a plane.

A turning effect about the centre is called **torque**. Gravity pulls directly through the centre, so it has no leverage. With zero torque, both the length and direction of the angular momentum arrow stay fixed.` },
    { title: 'Kepler’s three laws', text: math`**Shape.** A bound orbit with some sideways motion traces an ellipse, an oval that includes the circle as a special case. Earth’s centre sits at one of two special points called foci. The sum of the distances from a point on the ellipse to the two foci stays fixed.

**Area.** Imagine the line from Earth’s centre to the satellite painting a patch as it moves. It covers equal areas in equal times. A shorter line must move faster across the radius. The area covered per second, $\dot A$, is half the specific angular momentum magnitude, $\dot A=h/2$, in km²/s. A short sweep is almost a triangle with the radius as its base and the sideways distance as its height.

**Time.** Half the longest width is the **semimajor axis** $a$ in km. A bigger ellipse takes longer to go round. The **period** $T$, the time for one lap in seconds, obeys $T^2=4\pi^2a^3/\mu$. Here $\pi$ is the circumference of a circle divided by its diameter. These laws assume two bodies under gravity alone.` },
  ],
  examples: [{ title: 'A sideways flight over the equator', text: math`At a radius of 7000 km, take a velocity of 7.5 km/s at right angles to the radius. Half the speed squared is $7.5^2/2=28.125$ MJ/kg. Subtract $398600.436/7000\approx56.943$ MJ/kg to get −28.818 MJ/kg. The craft is bound.

Point the radius right and velocity up the page. Then $h=7000\times7.5=52500$ km²/s. The normal points out of the page. Viewed from the north pole the motion is anticlockwise, the same sense as Earth’s spin. This is called prograde motion.` }],
  questions: [{ prompt: 'On a different ellipse the farthest point (apoapsis) is twice as far from the centre as the closest point (periapsis). Compare the speeds there.', answer: 'At each end the craft travels at right angles to the radius. The product of radius and speed stays fixed. Going from 7000 to 14,000 km doubles the radius, so the speed at the far end is half the speed at the near end.' }],
  takeaways: 'Energy tells you whether the craft can escape. Angular momentum fixes the plane and the area covered per second.',
  sources: [sources.gravity, sources.parameters],
};

export const conics = {
  id: 'conic-trajectories',
  title: 'Circular, elliptic, parabolic and hyperbolic motion',
  summary: 'Decide whether a path closes and calculate distances, speeds and the time for a circuit.',
  outcome: 'Identify the four path shapes and recognise the boundary between return and escape.',
  minutes: 14,
  markdown: true,
  prerequisites: ['energy-and-momentum'],
  intuition: 'A tracking plot ends at the edge of the screen. Will the craft return? You need to know the shape of the whole path.',
  figureAfter: 'Shape about the attracting focus',
  mainFigure: 'focus-family',
  conceptFigures: {
    'Apsides and the signed semimajor axis': 'apsis-rule',
    'Speed and period': 'period-rail',
  },
  concepts: [
    { title: 'Shape about the attracting focus', text: math`Send four craft sideways from the same point, 7000 kilometres (km) from Earth’s centre. Give each a little more speed than the last. With gravity alone the paths are curves called **conics**. Earth’s centre sits at the **focus**, the point from which we measure distance.

**Eccentricity** $e$ is a number without units that describes the shape. At $e=0$ the path is a circle. At $e=0.6$ it is a stretched ellipse. Both close and have negative energy. At $e=1$ the path is a parabola. The craft just escapes with zero total energy. Above one, for example $e=1.4$, it follows a hyperbola and keeps some speed even very far away.

The nearest point is **periapsis**. Measure the angle $\nu$ from that direction in the orbit plane, positive in the direction of motion. This is **true anomaly**, also called phase here. On a circle choose a zero direction. The radius at 90° is the **semilatus rectum** $p$. At any angle on the path the radius is
$$r=\frac{p}{1+e\cos\nu}.$$
Here $\cos\nu$ is the cosine of the angle. It is 1 at 0°, zero at 90° and −1 at 180°. Use only angles giving a positive denominator. With specific angular momentum magnitude $h$ in km²/s and Earth’s gravitational parameter $\mu=398600.436$ km³/s², $p=h^2/\mu$ in km. This model needs some sideways motion.` },
    { title: 'Apsides and the signed semimajor axis', text: math`The two ends of an ellipse are its **apsides**. At the near end the radius is $r_p=p/(1+e)$. At the far end, **apoapsis**, it is $r_a=p/(1-e)$. Add the two radii to get the full width. Half of that gives the semimajor axis $a=(r_p+r_a)/2$ in km. The focus is offset from the middle by $ae$.

For example, with radii 7000 and 9000 km, the half-width is 8000 km. The offset is 8000 − 7000 = 1000 km. Divide by the half-width to get $e=1000/8000=0.125$.

On an ellipse $p=a(1-e^2)$. Keeping this rule on a hyperbola gives a negative $a$. A parabola has no finite $a$, so use $1/a=0$ in the speed formula. Neither open path has a farthest point. Before treating any curve as a flight path, check that it clears Earth.` },
    { title: 'Speed and period', text: math`Near Earth the craft trades potential energy for speed. Specific energy $\varepsilon$ in megajoules per kilogram (MJ/kg) is $-\mu/(2a)$. Combine this with the energy of motion to find speed $v$ in kilometres per second (km/s). This is the **vis-viva** relation.
$$v=\sqrt{\mu(2/r-1/a)}.$$
On a circle $a=r$, so the speed is $\sqrt{\mu/r}$. At zero energy the speed is $\sqrt{2\mu/r}$, the **escape speed**. On a hyperbola the remaining speed very far away is $v_\infty=\sqrt{-\mu/a}$. The curve approaches straight lines called asymptotes.

For a closed orbit take the square root of Kepler’s period law. One lap takes $T=2\pi\sqrt{a^3/\mu}$ seconds (s), where $\pi$ is about 3.14159. Open paths never complete a lap.` },
  ],
  examples: [{ title: 'A lap between 7000 and 9000 km', text: math`Use the half-width of 8000 km. The period is $2\pi\sqrt{8000^3/398600.436}\approx7121$ s, or 118.7 minutes. A circle of radius 7000 km takes only 5829 s.

At the near end, multiply $2/7000-1/8000$ by 398600.436 and take the square root. This gives 8.004 km/s. At the far end use $2/9000-1/8000$ instead. The speed drops to 6.225 km/s. At both ends motion is entirely sideways. The faster end exceeds the local circular speed and the slower end falls below it.` }],
  lab: 'orbit-elements',
  labOptions: { spatial: false },
  labPrompt: 'Keep the nearest radius at 7000 km. Move eccentricity from 0 through 0.6 to 1 and 1.4. Which paths come back? Watch the energy marker cross zero.',
  labModelNote: 'For a circle the far radius is also 7000 km. At 0.6 it is 28,000 km. Open paths continue beyond the drawing, which stops at four times the nearest radius. The model omits air resistance and does not check for a surface crossing.',
  questions: [{ prompt: 'At 7000 km radius, compare circular and escape speed.', answer: math`Divide 398600.436 km³/s² by 7000 km. The square root of 56.943 km²/s² gives 7.546 km/s for the circle. Double the number inside the root to get the escape speed, about 10.672 km/s. This assumes gravity alone and a clear path.` }],
  takeaways: 'Below eccentricity one the path closes. At one the energy reaches zero and escape becomes possible.',
  sources: [sources.gravity, sources.escape, sources.parameters],
};

export const elements = {
  id: 'classical-elements',
  title: 'Classical orbital elements and singularities',
  summary: 'Describe how an orbit sits in space and choose an angle you can still measure when a landmark disappears.',
  outcome: 'Identify six orbital elements and combine angles for circles and orbits over the equator.',
  minutes: 14,
  markdown: true,
  prerequisites: ['describing-an-orbit', 'conic-trajectories'],
  intuition: 'Turn a tilted hoop around a globe without changing its tilt. Which angle changed? Watch where the hoop crosses the equator.',
  figureAfter: 'Three angles orient the orbit',
  mainFigure: 'node-angles',
  conceptFigures: { 'Some orbit shapes leave an angle undefined': 'circle-origin' },
  concepts: [
    { title: 'Three angles orient the orbit', text: math`Use the flat plane through Earth’s equator as the reference. Keep the axes fixed relative to the stars. The positive $z$ axis points north. The positive $x$ and $y$ axes lie in the reference plane.

1. The **ascending node** is where the craft crosses the plane northwards. Its direction round the equator is the **right ascension of the ascending node** (RAAN), written $\Omega$. Measure from $+x$ towards $+y$. Turning the hoop around the pole changes this angle.
2. Tilt the orbit around the line through the node and Earth’s centre. This tilt is the **inclination** $i$. Measure it from the north pole direction to the angular momentum arrow $\mathbf h$, which stands perpendicular to the orbit. It runs from 0° to 180°.
3. In the tilted plane, measure from the node to the closest point, **periapsis**, following the direction of motion. This is the **argument of periapsis** $\omega$.

From periapsis, travel through the **true anomaly** $\nu$ to find the craft at the recorded time. These four angles plus the semimajor axis $a$ (size) and eccentricity $e$ (shape) give six **orbital elements**. For a parabola replace $a$ with the semilatus rectum $p$, the radius at 90° from periapsis.` },
    { title: 'Some orbit shapes leave an angle undefined', text: math`On a tilted circle the craft still crosses the equator, but every point is equally close to Earth. Choosing a different starting point for phase changes two angles. Their sum, the **argument of latitude** $u=\omega+\nu$, still measures the angle from the ascending node to the craft.

At zero tilt the craft travels over the equator in the direction of Earth’s spin (**prograde**). It never crosses from south to north, so there is no ascending node. For an ellipse with a distinct near end, measure straight from $+x$ to that end. This is the **longitude of periapsis** $\varpi=\Omega+\omega$. For a circle measure straight to the craft. This is the **true longitude** $\lambda=\Omega+\omega+\nu$. In these sums a missing landmark can be placed anywhere by agreement.

At $i=180^\circ$ the motion is opposite to Earth’s spin (**retrograde**). The prograde sums no longer apply. Use position and velocity along the three axes instead.` },
    { title: 'Element representations have a purpose', text: 'A **singularity** here means a choice of coordinates has lost a reference direction. The spacecraft still has a definite position and velocity. Even on a nearly circular orbit a tiny measurement change can move the estimated nearest point a long way around the circle. Use the combined angle on a circle. To exchange measurements near either limit, give the Cartesian state, the three components of position and of velocity, with axes and time.' },
  ],
  examples: [{ title: 'Find the same point two ways', text: math`Tilt a circle of radius 7000 kilometres (km) by 55°. Choose a starting direction 35° from the node, then go another 70°. The result is $u=35^\circ+70^\circ=105^\circ$. Start at the node instead and go the full 105°. Both choices give exactly the same position and velocity.

To check, first take the part of the radius across the hinge in the sheet, $7000\sin105^\circ$ km. Tilting lifts a fraction $\sin55^\circ$ of that distance north of the equator. Here sine gives the fraction perpendicular to the starting line. The northward coordinate is $z=7000\sin105^\circ\sin55^\circ\approx5539$ km.` }],
  lab: 'orbit-elements',
  labPrompt: 'Keep inclination at 55°. Turn the node (RAAN) from 35° to 90°. Set eccentricity to zero. Set argument of periapsis to 35° and true anomaly to 70°. Compare with 0° and 105°. Does the dot end up in the same place?',
  labModelNote: 'The camera changes only your view. Azimuth turns the view around the pole and elevation looks from above or below. At zero tilt the northward coordinate is zero and the node angle is just a choice of reference. The model ignores air resistance and does not test for a surface crossing.',
  questions: [{ prompt: 'For an eccentric prograde equatorial orbit, which angle locates periapsis?', answer: 'The orbit stays in the equatorial plane, so it has no ascending node. It still has one closest point. Measure from the fixed +x axis to that point in the direction of motion. The result is longitude of periapsis.' }],
  takeaways: 'Start each angle at a landmark you can identify. If a landmark disappears, combine the angles or give position and velocity directly.',
  sources: [sources.gravity, sources.esa],
};

export const conversions = {
  id: 'state-conversions',
  title: 'Convert orbital elements and Cartesian states',
  relevance: 'Review [Basis changes and rotation matrices](#course/coordinate-systems-transformations/basis-and-rotation) for active rotations on column vectors. Use sine and cosine to resolve distances and speeds along each axis.',
  summary: 'Convert position and velocity between axes that lie in the orbit and axes that stay fixed in space.',
  outcome: 'Convert a non-radial state in both directions and explain how to verify the result.',
  minutes: 14,
  markdown: true,
  prerequisites: ['classical-elements'],
  intuition: 'Rotate a map on your phone. The pin that marks your position and the arrow that shows your direction of travel must turn together. How do we do that for a spacecraft?',
  figureAfter: 'Construct position and velocity in the orbit plane',
  mainFigure: 'plane-state',
  conceptFigures: { 'Rotate both vectors into inertial coordinates': 'rotate-state', 'Recover elements with oriented angles': 'inverse-state' },
  concepts: [
    { title: 'Construct position and velocity in the orbit plane', text: math`**Perifocal** means measured in the orbit’s own plane, starting towards its closest point. Call these axes $P$. Point the first axis towards periapsis, the second a quarter turn along the orbit and the third along the orbit normal. For a circle choose and record a starting direction.

Take a nearest radius $r_p$ of 7000 km and eccentricity $e=0.10$. The radius a quarter turn on is $p=r_p(1+e)=7700$ km. At periapsis the true anomaly $\nu$ is zero. The radial speed is zero and the sideways speed is $\sqrt{\mu(1+e)/r_p}=7.914$ km/s, using Earth’s gravitational parameter $\mu$ in km³/s².

At any angle, use the current radius $r$ to construct the position $\mathbf r_P$ and velocity $\mathbf v_P$. The superscript $T$ turns each row into a column.

$$\mathbf r_P=r(\cos\nu,\sin\nu,0)^T$$

$$\mathbf v_P=\sqrt{\mu/p}(-\sin\nu,e+\cos\nu,0)^T$$` },
    { title: 'Rotate both vectors into inertial coordinates', text: math`Turn the radius at periapsis by 60° about the north axis, tilt by 30° about the horizontal x axis, then turn by 90° about north. The tip ends up at about (−5250, 3500, 3031) km. Use the very same turns for velocity.

Write $R_z$ and $R_x$ for right-handed turns about the fixed z and x axes. A positive quarter turn about z sends x towards y. The matrix $C_{I\leftarrow P}$ takes a column from orbit axes to inertial axes at one instant.

$$C_{I\leftarrow P}=R_z(\Omega)R_x(i)R_z(\omega)$$

Read the product from the right. Set the argument of periapsis $\omega$, then inclination $i$, then the node angle $\Omega$, the right ascension of the ascending node (RAAN).` },
    { title: 'Recover elements with oriented angles', text: math`Working backwards, the cross product of position $\mathbf r$ and velocity $\mathbf v$ points along the orbit normal. Cross the north direction into that normal to find the ascending node. In our example the plane tilts 30° and the node lies on the positive y axis.

If the plane lies on the equator, the two normals line up or oppose each other. Their cross product vanishes. Report longitude instead of a node angle. If the orbit is circular, use a combined angle since there is no unique periapsis.`,
      derivation: math`Use specific angular momentum $\mathbf h=\mathbf r\times\mathbf v$ with length $h$. Hats denote unit directions. The node vector is $\mathbf N=\hat{\mathbf z}\times\mathbf h$. The eccentricity vector $\mathbf e=(\mathbf v\times\mathbf h)/\mu-\mathbf r/r$ points to periapsis and has length $e$.

Subscripts x, y and z pick out components. The function atan2 uses both signs to choose the quadrant. Compute $i=\operatorname{atan2}(\|\mathbf N\|,h_z)$ and, for a distinct crossing, $\Omega=\operatorname{atan2}(N_y,N_x)$. Recover $p=h^2/\mu$ and, for nonzero specific energy $\varepsilon$, semimajor axis $a=-\mu/(2\varepsilon)$.

For a tilted eccentric orbit measure $\omega$ from $\mathbf N$ to $\mathbf e$, then $\nu$ from $\mathbf e$ to $\mathbf r$. For each pair take unit directions $\hat{\mathbf u},\hat{\mathbf w}$ in that order. The signed angle is

$$\operatorname{atan2}(\hat{\mathbf h}\cdot(\hat{\mathbf u}\times\hat{\mathbf w}),\hat{\mathbf u}\cdot\hat{\mathbf w}).$$

Check for a nearly zero vector before dividing by its length.` },
  ],
  examples: [{ title: 'Round trip an eccentric inclined orbit', text: math`Use $r_p=7000$ km, $e=0.10$, $\omega=60^\circ$, $i=30^\circ$, $\Omega=90^\circ$ and $\nu=0$. Then $p=7700$ km and the starting vectors are 7000 km times $[1,0,0]^\mathsf T$ and 7.914 km/s times $[0,1,0]^\mathsf T$. Track those **unit directions** before applying the two magnitudes.

| Rotation just applied | Position direction | Velocity direction |
| --- | --- | --- |
| $R_z(60^\circ)$ | $(0.500,0.866,0)$ | $(-0.866,0.500,0)$ |
| $R_x(30^\circ)$ | $(0.500,0.750,0.433)$ | $(-0.866,0.433,0.250)$ |
| $R_z(90^\circ)$ | $(-0.750,0.500,0.433)$ | $(-0.433,-0.866,0.250)$ |

For the reverse check, use unrounded vectors.

1. Take the cross product of position and velocity. The unit normal $(0.5,0,0.866)$ gives inclination $i=30^\circ$.
2. The node points along $+y$, so $\Omega=90^\circ$.
3. The eccentricity vector is 0.10 times the final position direction. That gives $e=0.10$ and $\nu=0$.
4. The node’s dot product with the unit periapsis direction is 0.5. Their cross product points along the normal, giving $\omega=60^\circ$.
5. The angular momentum $h$ gives $p=7700$ km and $a=p/(1-e^2)\approx7777.8$ km.
6. Rebuild both Cartesian vectors and compare at the same epoch. Check the angle convention before deciding there is an error.` },
  { title: 'A perpendicular plane at periapsis', text: math`Take $r_p=7000$ km, $e=0.10$, $\Omega=90^\circ$, $i=90^\circ$, $\omega=\nu=0$. Then $p=7700$ km. The rotation sends the position to $(0,7000,0)$ km and the velocity to $(0,0,7.914)$ km/s. The cross product points along $+x$, so $\hat{\mathbf z}\times\mathbf h$ points along $+y$, recovering the specified ascending node.` }],
  lab: 'orbit-elements',
  labPrompt: 'Set the nearest radius to 7000 km and eccentricity to 0.10. Start with all four orbit angles at zero. Raise the node angle and inclination to 90°. Which axis now carries the velocity?',
  labModelNote: 'At zero tilt the node is a chosen reference. Read the inertial components below the controls. Moving the camera leaves them unchanged.',
  questions: [
    { prompt: 'In the worked orbital state conversion, set the node angle to 0° and leave the remaining angles fixed. What direction does the position vector point?', answer: 'The final rotation around +z is the identity. The position unit vector is approximately (0.500, 0.750, 0.433).' },
    { prompt: 'In the worked orbital state conversion, set the node angle to 0° and leave the remaining angles fixed. What direction does the velocity vector point?', answer: 'With no final rotation about +z, the worked orbit gives direction (−0.866, 0.433, 0.250).' },
    { prompt: 'In the worked orbital state conversion, set the node angle to 0° and leave the remaining angles fixed. What node direction is recovered from the state?', answer: 'The cross product of position and velocity points along (0, −0.500, 0.866). Crossing +z into that normal gives the node along +x, as expected for 0°.' }, { prompt: 'A circular equatorial round trip changes the reported node by 80°. Cartesian position and velocity agree to tolerance. Did the physical orbit change?', answer: 'No. Compare Cartesian position and velocity at one epoch. Both the ascending node and periapsis are undefined for a circular equatorial orbit.' },
  ],
  takeaways: 'Verify round trips with position and velocity and convention-aware angular comparisons.',
  sources: [sources.gravity, sources.esa, sources.frames],
};

export const anomaly = {
  id: 'orbital-time-of-flight',
  title: 'Anomalies and Kepler’s equation',
  summary: 'Use elapsed time to find where the satellite is on either a closed orbit or an open path.',
  outcome: 'Solve the elliptic time equation and choose the corresponding equation for an open conic.',
  minutes: 14,
  markdown: true,
  prerequisites: ['why-orbital-angle-is-not-a-clock', 'state-conversions'],
  intuition: 'A quarter of the journey time has passed. Has the satellite turned through a right angle as seen from Earth?',
  figureAfter: 'Advance time on an ellipse',
  conceptFigures: { 'Solve then recover the geometric position': 'solve-clock', 'Open conics use different clocks': 'open-clock' },
  concepts: [
    { title: 'Advance time on an ellipse', text: math`For eccentricity $e=0.25$ a quarter period from periapsis puts the craft about 117.5° around the orbit. Three angles describe the same instant. Mean anomaly $M$ is the angle on an even clock. Eccentric anomaly $E$ labels the helper circle. True anomaly $\nu$ points from Earth to the craft.

A radian is another unit of angle. A full turn is 2π radians, so a quarter turn is π/2. Kepler’s equation connects the first two angles in radians.

$$M=E-e\sin E$$

At a quarter period $M=2\pi/4=\pi/2$ and $E\approx1.8135$ rad. For any time $t$, add the turn over the elapsed seconds $\Delta t$ to the starting angle $M_0$. The clock rate, or mean motion, is $n=\sqrt{\mu/a^3}$ rad/s for semimajor axis $a$ and gravitational parameter $\mu$. So $M(t)=M_0+n\Delta t$.` },
    { title: 'Solve then recover the geometric position', text: math`Try a helper angle, compute the clock reading and compare it with the one you want. The difference is the **residual**. Once it is small enough, read the position from the circle. The horizontal and vertical distances from Earth in the orbit plane are

$$x_P=a(\cos E-e),\qquad y_P=a\sqrt{1-e^2}\sin E.$$

The function atan2(y, x) gives the direction of the point (x, y). It uses both signs to pick the right quarter of the circle. At $a=10{,}000$ km our quarter period gives (−4903, 9399) km. The radius is $r=a(1-e\cos E)$ and the direction is $\nu=\operatorname{atan2}(y_P,x_P)$. Keep track of complete turns when measuring elapsed time.`,
      derivation: math`Newton’s method corrects the current guess $E_k$ by dividing the residual by the slope. The index $k$ counts corrections.

$$E_{k+1}=E_k-\frac{E_k-e\sin E_k-M}{1-e\cos E_k}$$

Starting at $\pi/2$, the first correction adds 0.25 rad. The slope stays positive for $0\le e<1$, so there is one solution. Since sine lies between −1 and 1, it must be in $[M-e,M+e]$. Keep the half containing the root if a proposed step leaves the interval.` },
    { title: 'Open conics use different clocks', text: math`A spacecraft on an open path passes periapsis once. Measure time $t$ from that event at $t_p$ using one time scale. Never wrap the answer to a new lap.

For a hyperbola the signed semimajor axis is negative. Solve for the hyperbolic anomaly $H$ using hyperbolic sine, then use hyperbolic cosine to get the radius.

$$e\sinh H-H=\sqrt{\mu/(-a)^3}(t-t_p)$$

$$r=(-a)(e\cosh H-1)$$

For a parabola set $D=\tan(\nu/2)$ and use the radius $p$ at a quarter turn. Barker’s equation gives

$$t-t_p=\tfrac12\sqrt{p^3/\mu}(D+D^3/3).$$` },
  ],
  examples: [{ title: 'A quarter of an elliptic period', text: math`For $a=10,000$ km, $e=0.25$ and $M_0=0$, a quarter period gives $M=\pi/2$. Start at $E_0=M=1.5708$ rad to four decimal places. The clock reads 1.5708 − 0.25 = 1.3208, which is 0.25 short. The slope $1-0.25\cos E$ is 1 there. Add 0.25 to get $E_1=1.8208$ rad. Repeat until the difference is small, reaching $1.8135$ rad. This puts the spacecraft at $\nu\approx117.5^\circ$ and $r\approx10,600$ km.` }],
  lab: 'ellipse-clock',
  labPrompt: 'At a quarter period, set eccentricity to zero and raise it to 0.25. Which point runs ahead? Try three quarters of a period too.',
  labModelNote: 'Earth and the spacecraft are the only bodies. The ellipse has a fixed semimajor axis of 10,000 km. Positions use Earth as the origin.',
  questions: [{ prompt: 'On a parabola with p = 14,000 km, how long after periapsis is true anomaly 90°?', answer: math`Here $D=1$, so $\Delta t=\tfrac23\sqrt{p^3/\mu}\approx1749$ s, or 29.2 min.` }],
  takeaways: 'Keep radians inside time equations. Identify the conic before choosing a solver.',
  sources: [sources.timeOfFlight, sources.escape],
};
