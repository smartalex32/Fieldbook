import { sources } from './sources.js';

const math = String.raw;

export const gravity = {
  id: 'gravity-and-state',
  title: 'Gravity and the orbital state',
  prerequisites: ['why-a-satellite-stays-up'],
  summary: 'Describe where a satellite is, how it is moving, when those values apply and how gravity changes its motion.',
  outcome: 'Specify an inertial state and calculate central gravitational acceleration.',
  minutes: 14,
  markdown: true,
  intuition: 'An Earth observation spacecraft moves sideways while gravity pulls inward. Its velocity changes direction continuously, so free fall can trace a closed path around Earth.',
  figureAfter: 'Read the Earth-centred sketch',
  concepts: [
    { title: 'A position needs a velocity', text: 'The **state** is the position vector and velocity vector at a named **epoch**, the instant when they apply. Use right-handed Cartesian column vectors with an Earth-centred inertial origin for the teaching model. State the frame definition, time scale and units alongside the numbers. Two spacecraft at the same position can have different futures because they have different velocities.' },
    { title: 'Read the Earth-centred sketch', text: math`Look down the fixed inertial $+z$ axis. The $+x$ and $+y$ axes in the drawing stay aligned with distant directions while Earth’s surface turns about the centre. A surface mark would move through the inertial axes over time. At the chosen instant, the observation spacecraft is 7000 km along $+x$ from the centre. Its circular speed of about 7.55 km/s is along $+y$, so its velocity is tangent to the path. Acceleration is along $-x$: it turns the velocity inward. Altitude is measured from the surface, so for a reference radius of 6378.137 km the altitude is about 622 km. The following force law takes the full 7000 km as its radius.` },
    { title: 'Acceleration points inward', text: math`Newton’s second law gives acceleration as force per unit mass. In Newtonian gravity, point masses separated by $r$ attract with magnitude $Gm_1m_2/r^2$, where $G$ is the gravitational constant and $m_1,m_2$ are their masses. Subtract the two accelerations to obtain the relative two-body equation $$\ddot{\mathbf r}=-\mu\frac{\mathbf r}{r^3},\qquad \mu=G(m_1+m_2).$$ The spacecraft mass is negligible for the Earth case. Take $\mu=3.98600436\times10^{14}$ m³/s² and use $r=\|\mathbf r\|$ in metres. The minus sign points toward Earth’s centre.` },
    { title: 'From acceleration to prediction', text: math`The derivatives of the state are $\dot{\mathbf r}=\mathbf v$ and $\dot{\mathbf v}=\ddot{\mathbf r}$. Given a starting position and velocity and a rule for the forces, you can predict the state at a different time. That calculation is called **propagation**. Treat the bodies as points, or use the exterior field of a spherical mass. This model omits the atmosphere, Earth’s non-spherical field, the Sun and Moon, and thrust.` },
  ],
  examples: [{ title: 'Acceleration at 7000 km radius', text: math`Use $r=7.00\times10^6$ m to obtain $\mu/r^2=8.13$ m/s². At $(r,0,0)$ the acceleration vector is approximately $(-8.13,0,0)$ m/s². Against a reference radius of 6378.137 km the altitude is about 622 km.` }],
  questions: [
    { prompt: 'An observation spacecraft sits on +y at 400 km altitude above a spherical Earth of radius 6,378 km. What radius enters the gravitational force law?', answer: 'The distance to Earth\'s centre is 6,378 km + 400 km = 6,778 km, or 6.778 million metres.' },
    { prompt: 'An observation spacecraft sits on +y at 400 km altitude above a spherical Earth of radius 6,378 km. In which direction does gravitational acceleration point?', answer: 'Toward Earth\'s centre, along −y in the stated inertial coordinates.' }, { prompt: 'Compare gravitational acceleration at geocentric distances of 7000 km and 14,000 km.', answer: 'Doubling radius gives one quarter of the acceleration, so it falls from 8.13 m/s² to 2.03 m/s². The direction stays inward.' },
  ],
  takeaways: 'Carry epoch, frame and units with both vectors. Earth-centred radius and height above Earth describe different distances.',
  sources: [sources.gravity, sources.parameters],
};

export const energy = {
  id: 'energy-and-momentum',
  title: 'Energy, angular momentum and Kepler’s laws',
  summary: 'Use energy and angular momentum, two quantities that stay constant in this model, to reason about orbit size, tilt and speed.',
  outcome: 'Calculate specific energy and angular momentum from an inertial state.',
  minutes: 14,
  markdown: true,
  prerequisites: ['gravity-and-state'],
  intuition: 'A spacecraft moves faster near periapsis, the closest point of its ellipse, than at apoapsis, its farthest point. Two conserved quantities let you compare those points before solving for the time between them.',
  concepts: [
    { title: 'Specific energy is energy per unit mass', text: math`For a central inverse-square force, $\varepsilon=v^2/2-\mu/r$, where $v$ is inertial speed in m/s and $r$ is radius in m. Kinetic energy is energy of motion, half the mass times speed squared. Potential energy tracks work against gravity, with zero at infinite distance. Divide each by mass to obtain these specific quantities, both in J/kg or m²/s². Gravity exchanges kinetic and potential energy with their sum fixed. Specific energy below zero gives a bound orbit for nonzero angular momentum.`,
      derivation: math`Taking the time derivative using $\dot r=\mathbf r\cdot\mathbf v/r$ gives $\dot\varepsilon=\mathbf v\cdot(-\mu\mathbf r/r^3)+\mu\dot r/r^2=0$.` },
    { title: 'Angular momentum fixes the plane', text: math`The specific angular momentum $\mathbf h=\mathbf r\times\mathbf v$ has units m²/s and points along the right-hand normal to the orbital plane. In the observation orbit, gravity can turn the velocity but has no lever arm about Earth’s centre: the force and radius are parallel or antiparallel. Their cross product (torque) is zero. With no external torque about that origin, both magnitude and direction of $\mathbf h$ stay fixed. A purely radial state has $\mathbf h=0$ and needs separate treatment. Its orbital plane is undefined.` },
    { title: 'Kepler’s three laws', text: math`A bound non-radial two-body orbit is an ellipse with the attracting focus at the origin. The line to the spacecraft sweeps equal areas in equal times because $\dot A=\|\mathbf h\|/2$. The period $T$ satisfies $T^2=4\pi^2a^3/\mu$, where $a$ is the ellipse’s semimajor axis in m. Near the closest point the radius is shorter, so a larger transverse speed sweeps the same area per second.` },
  ],
  examples: [{ title: 'A state in the equator', text: math`At $\mathbf r=(7.0\times10^6,0,0)$ m with $\mathbf v=(0,7500,0)$ m/s, $\varepsilon \approx 28.125-56.943=-28.818$ MJ/kg. The orbit is bound. $\mathbf h=(0,0,5.25\times10^{10})$ m²/s, so motion lies in the equatorial plane and is prograde (along the positive sense about the reference pole).` }],
  questions: [{ prompt: 'At apoapsis a satellite is twice as far from the centre as at periapsis. Compare the speeds at those two points.', answer: 'At both extrema the velocity is transverse, so the same h = rv gives twice the speed at periapsis.' }],
  takeaways: 'Check specific energy and angular momentum when verifying propagation of a central-force model.',
  sources: [sources.gravity],
};

export const conics = {
  id: 'conic-trajectories',
  title: 'Circular, elliptic, parabolic and hyperbolic motion',
  summary: 'Use the two-body model to find the shape, closest and farthest points where they exist, speed and time for a full circuit when the path closes.',
  outcome: 'Classify a conic and calculate physically meaningful radii, speeds and periods.',
  minutes: 14,
  markdown: true,
  prerequisites: ['energy-and-momentum'],
  concepts: [
    { title: 'Shape about the attracting focus', text: math`For nonzero angular momentum, the distance is $r=p/(1+e\cos\nu)$. The **semilatus rectum** is $p=h^2/\mu$ in m, $e$ is **eccentricity**, and **true anomaly** $\nu$ is the signed angle measured in the orbital plane from **periapsis**, the closest point. The farthest point of an ellipse is **apoapsis**. A circle ($e=0$) has constant radius and an arbitrary reference direction for phase. An ellipse ($0<e<1$) closes. A parabola ($e=1$) is the escape threshold. A hyperbola ($e>1$) has positive energy and approaches asymptotes. For an open path use the branch on which $1+e\cos\nu>0$.` },
    { title: 'Apsides and the signed semimajor axis', text: math`The nearest radius is $r_p=p/(1+e)$ and for an ellipse the farthest is $r_a=p/(1-e)$. For ellipses, $a=(r_p+r_a)/2$ and $p=a(1-e^2)$. Use signed $a<0$ for a hyperbola and $1/a=0$ in the parabolic limit. For a physical spacecraft check whether the conic cuts through Earth before interpreting a full trajectory as a flight path.` },
    { title: 'Speed and period', text: math`With $\varepsilon=-\mu/(2a)$, the **vis-viva** relation gives $v=\sqrt{\mu(2/r-1/a)}$. Circular speed is $\sqrt{\mu/r}$ and escape speed at the same radius is $\sqrt{2\mu/r}$. A hyperbola retains excess speed $v_\infty=\sqrt{-\mu/a}$. A circle or ellipse repeats after $T=2\pi\sqrt{a^3/\mu}$ seconds. Open conics have no period.` },
  ],
  examples: [{ title: 'An ellipse between 7000 and 9000 km', text: 'The semimajor axis is 8000 km and eccentricity is (9000 − 7000)/(9000 + 7000) = 0.125. With consistent SI inputs the period is 7121 s (118.7 min). Vis-viva gives 8.004 km/s at periapsis and 6.225 km/s at apoapsis.' }],
  lab: 'orbit-elements',
  labOptions: { spatial: false },
  labPrompt: 'Set eccentricity to 0, 0.6, 1 and 1.4 at a fixed periapsis radius. Observe when the path stops closing and how the sign of specific energy changes. Compare the ellipse’s apoapsis with the drawing limit for open paths.',
  labModelNote: 'The focus stays at Earth’s centre. The view clips open branches and shows a finite segment. Phase is an angle within the plotted segment. Equal phase steps generally span unequal times.',
  questions: [{ prompt: 'At 7000 km radius, compare circular and escape speed.', answer: 'Circular speed is 7.546 km/s. Escape requires √2 times that speed, or 10.672 km/s, in the ideal two-body model.' }],
  takeaways: 'Eccentricity sets shape. Energy supplies the same bound or escape classification for non-radial two-body states.',
  sources: [sources.gravity, sources.escape, sources.parameters],
};

export const elements = {
  id: 'classical-elements',
  title: 'Classical orbital elements and singularities',
  summary: 'Describe how an orbit sits in space and choose an angle you can still measure when its usual reference point is missing.',
  outcome: 'Identify the six elements and select equivalent angles for circular or equatorial motion.',
  minutes: 14,
  markdown: true,
  prerequisites: ['describing-an-orbit', 'conic-trajectories'],
  concepts: [
    { title: 'Three angles orient the orbit', text: math`In the chosen inertial frame, inclination $i$ is the angle between $\mathbf h$ and the reference pole, from 0 to 180°. The **ascending node** is the south-to-north crossing of the reference plane. Right ascension of the ascending node $\Omega$ (RAAN) runs from inertial $+x$ towards $+y$ to that node. Argument of periapsis $\omega$ runs from the ascending node to periapsis in the direction of motion. True anomaly $\nu$ then locates the spacecraft. Together with $a$ and $e$, these give six elements. Use $p$ in place of $a$ if representing the parabolic case.` },
    { title: 'Some orbit shapes leave an angle undefined', text: math`A circular inclined orbit has a node but no unique periapsis. Use argument of latitude $u=\omega+\nu$, measured from the node. An eccentric prograde equatorial orbit has a periapsis but no ascending node. Use its longitude of periapsis $\varpi=\Omega+\omega$. A circular prograde equatorial orbit has only true longitude $\lambda=\Omega+\omega+\nu$. At $i=180^\circ$ the equatorial orbit is retrograde. Use Cartesian states or an explicitly retrograde-compatible convention rather than reusing prograde sums.` },
    { title: 'Element representations have a purpose', text: 'Classical elements explain geometry well away from their singularities. Near a circular or equatorial limit, small state errors can swing an ill-defined angle by many degrees. Keep Cartesian states for general exchange and seek a documented nonsingular representation, such as an equinoctial formulation with the appropriate inclination convention, when fitting smooth element parameters.' },
  ],
  examples: [{ title: 'Combine angles in a circular inclined orbit', text: math`With $i=55^\circ$ and a nominal $\omega=35^\circ,\ \nu=70^\circ$, the node-to-spacecraft angle is $u=105^\circ$. The pair $0^\circ,105^\circ$ describes exactly the same position and velocity on that circle.` }],
  lab: 'orbit-elements',
  labPrompt: 'Hold phase fixed and vary inclination and RAAN. Rotate the camera to inspect the tilted plane, then set eccentricity to zero and trade argument of periapsis against phase.',
  labModelNote: 'The spatial view projects a three-dimensional Cartesian trajectory onto the screen. The reference plane and node line are aids. At singularities, a chosen slider angle acts as a reference convention.',
  questions: [{ prompt: 'For an eccentric prograde equatorial orbit, which angle locates the periapsis?', answer: 'Use its longitude measured from inertial +x. The physical periapsis exists, but a separate node angle does not because the orbit never crosses the equator out of its plane.' }],
  takeaways: 'Choose angles according to which geometric references exist, and carry frame, epoch and anomaly type.',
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
  concepts: [
    { title: 'Construct position and velocity in the orbit plane', text: math`Use a right-handed **perifocal frame** $P$ whose first axis points to periapsis and whose third is parallel to $\mathbf h$. In metres and metres per second,

$$
\mathbf r_P=r(\cos\nu,\sin\nu,0)^T,\qquad
\mathbf v_P=\sqrt{\mu/p}(-\sin\nu,e+\cos\nu,0)^T.
$$

Choose an explicit first axis for a circle and measure the phase from it.` },
    { title: 'Rotate both vectors into inertial coordinates', text: math`Use active right-handed rotations on column vectors. The mapping from perifocal components to inertial components is $C_{I\leftarrow P}=R_z(\Omega)R_x(i)R_z(\omega)$. The rightmost factor acts first. Multiply both vectors by the same $C_{I\leftarrow P}$. For example, $R_z(+90^\circ)$ maps $+x$ to $+y$. This is a same-epoch map between fixed bases for the instantaneous conversion. First turn about the starting $z$ by $\omega$ to set periapsis within the plane. Next rotate about the intermediate $x$ by $i$ to tilt the plane. Finally turn about the inertial $z$ by $\Omega$ to place the ascending node. These are the axes in the matrix product as each factor acts on the current components.` },
    { title: 'Recover elements with oriented angles', text: math`Start with an ordinary eccentric inclined orbit so the directions exist. Form $\mathbf h=\mathbf r\times\mathbf v$, $\mathbf N=\hat{\mathbf z}\times\mathbf h$, and the **eccentricity vector** $\mathbf e=(\mathbf v\times\mathbf h)/\mu-\mathbf r/r$. Its magnitude is $e$ and it points toward periapsis when defined. Find $i=\operatorname{atan2}(\|\mathbf N\|,h_z)$, $\Omega=\operatorname{atan2}(N_y,N_x)$, $p=h^2/\mu$ and $a=-\mu/(2\varepsilon)$ away from the parabolic limit. Find $\omega$ from $\mathbf N$ to $\mathbf e$ and $\nu$ from $\mathbf e$ to $\mathbf r$ using the oriented angle about $\hat{\mathbf h}$. For unit directions $\hat{\mathbf u},\hat{\mathbf w}$ its formula is $\operatorname{atan2}(\hat{\mathbf h}\cdot(\hat{\mathbf u}\times\hat{\mathbf w}),\hat{\mathbf u}\cdot\hat{\mathbf w})$. Use the worked round trip below in the ordinary case. When a reference vector is nearly zero, branch to the meaningful combined angles before normalising it.` },
  ],
  examples: [{ title: 'Round trip an eccentric inclined orbit', text: math`Use $r_p=7000$ km, $e=0.10$, $\omega=60^\circ$, $i=30^\circ$, $\Omega=90^\circ$ and $\nu=0$. Then $p=7700$ km and the starting vectors are 7000 km times $[1,0,0]^\mathsf T$ and 7.914 km/s times $[0,1,0]^\mathsf T$. Track those **unit directions** before applying the two magnitudes.

| Rotation just applied | Position direction | Velocity direction |
| --- | --- | --- |
| $R_z(60^\circ)$ | $(0.500,0.866,0)$ | $(-0.866,0.500,0)$ |
| $R_x(30^\circ)$ | $(0.500,0.750,0.433)$ | $(-0.866,0.433,0.250)$ |
| $R_z(90^\circ)$ | $(-0.750,0.500,0.433)$ | $(-0.433,-0.866,0.250)$ |

For the reverse check, use unrounded vectors and take their cross product. The unit normal is $(0.5,0,0.866)$, giving inclination 30° and node direction $+y$, hence RAAN 90°. The eccentricity vector is 0.10 times the final position direction, confirming $\nu=0$ and $e=0.10$. The node’s dot product with the unit periapsis direction is 0.5, and the cross product points along the orbit normal, giving a positive $\omega=60^\circ$. The angular momentum gives $p=7700$ km again, so $a=p/(1-e^2)\approx7777.8$ km. Reconstruct both Cartesian vectors and compare at the same epoch before interpreting a different angle convention as an error.` },
  { title: 'A perpendicular plane at periapsis', text: math`Take $r_p=7000$ km, $e=0.10$, $\Omega=90^\circ$, $i=90^\circ$, $\omega=\nu=0$. Then $p=7700$ km. The rotation sends the position to $(0,7000,0)$ km and the velocity to $(0,0,7.914)$ km/s. The cross product points along $+x$, so $\hat{\mathbf z}\times\mathbf h$ points along $+y$, recovering the specified ascending node.` }],
  lab: 'orbit-elements',
  labPrompt: 'Set periapsis radius to 7000 km, eccentricity to 0.10, inclination and RAAN to 90°, and argument and phase to 0°. Check the displayed position and velocity components.',
  labModelNote: 'Components use the inertial axes even if you rotate the camera. The lab uses the same two-body parameter for position and velocity.',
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
  figureAfter: 'Advance time on an ellipse',
  concepts: [
    { title: 'Advance time on an ellipse', text: math`True anomaly does not grow uniformly along an ellipse. Define mean motion $n=\sqrt{\mu/a^3}$ in rad/s and **mean anomaly** $M(t)=M_0+n\Delta t$, where $M_0$ is the initial value in radians. **Eccentric anomaly** $E$ is an angle on the circle of radius $a$ about the ellipse centre. Its horizontal component gives $x_P=a(\cos E-e)$ in the focus-centred orbit plane. Kepler’s equation relates $E$ to time through $M=E-e\sin E$.` },
    { title: 'Solve then recover the geometric position', text: math`Iterate $E_{k+1}=E_k-(E_k-e\sin E_k-M)/(1-e\cos E_k)$. The **residual** is the difference between the two sides of Kepler’s equation. For $0\le e<1$, this difference always increases as $E$ increases, so the equation crosses zero only once. A bracket $[M-e,M+e]$ supports bisection and guards Newton steps near unity eccentricity. Then $y_P=a\sqrt{1-e^2}\sin E$, $r=a(1-e\cos E)$ and $\nu=\operatorname{atan2}(y_P,x_P)$. Keep whole revolutions when computing elapsed time across a wrap.` },
    { title: 'Open conics use different clocks', text: math`For a hyperbola use hyperbolic anomaly $H$, with $e\sinh H-H=\sqrt{\mu/(-a)^3}(t-t_p)$ and $r=(-a)(e\cosh H-1)$. For a parabola use $D=\tan(\nu/2)$ and Barker’s equation $t-t_p=\tfrac12\sqrt{p^3/\mu}(D+D^3/3)$. Here $t_p$ is periapsis time, within the same time scale. Neither time equation wraps.` },
  ],
  examples: [{ title: 'A quarter of an elliptic period', text: math`For $a=10,000$ km, $e=0.25$ and $M_0=0$, a quarter period gives $M=\pi/2$. Starting at $E_0=M$ gives $E_1=1.8208$ rad and convergence near $1.8134$ rad. This puts the spacecraft at $\nu\approx117.5^\circ$ and $r\approx10,600$ km.` }],
  questions: [{ prompt: 'On a parabola with p = 14,000 km, how long after periapsis is true anomaly 90°?', answer: math`Here $D=1$, so $\Delta t=\tfrac23\sqrt{p^3/\mu}\approx1749$ s, or 29.2 min.` }],
  takeaways: 'Keep radians inside time equations. Identify the conic before choosing a solver.',
  sources: [sources.timeOfFlight, sources.escape],
};
