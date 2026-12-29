import { sources } from './sources.js';

const math = String.raw;

export const frames = {
  id: 'reference-frames',
  title: 'Inertial, rotating and local reference frames',
  summary: 'Express the same orbit in axes that turn with Earth. See why converting velocity also requires accounting for how those axes move.',
  outcome: 'Transform both position and velocity between Earth-centred frames.',
  minutes: 14,
  markdown: true,
  prerequisites: ['orbit-above-a-turning-earth', 'state-conversions'],
  intuition: 'Watch a tree from a moving train. The tree stays beside the track but moves past your window. What counts as still depends on the observer.',
  figureAfter: 'Two sets of axes, one spacecraft',
  conceptFigures: { 'Include the change in the axes when converting velocity': 'moving-axes' },
  concepts: [
    { title: 'Two sets of axes, one spacecraft', text: math`Inertial axes here point towards distant stars. Earth-fixed axes turn with the ground. A mark on the equator stays at (R, 0) in ground coordinates, where R is Earth’s radius. After a quarter turn it moves from (R, 0) to (0, R) in the axes fixed in space.

For a positive Earth turn $\theta$, rotate the spacecraft’s components back by that angle. The matrix $C_{F\leftarrow I}=R_z(-\theta)$ turns about the north axis from inertial components (I) to fixed components (F).

Earth-centred inertial (ECI) and Earth-centred Earth-fixed (ECEF) each describe a family of frames. When sharing data, name the actual frames. Examples include the Geocentric Celestial Reference Frame (GCRF) and a specific version of the International Terrestrial Reference Frame (ITRF).` },
    { title: 'Include the change in the axes when converting velocity', text: math`Try a ground mark that moves east at 465.1 m/s in space. The ground axes carry it east at exactly that speed. Subtract 465.1 m/s and the mark is stationary in the ground frame.

For a spacecraft, first rotate the velocity into the new axes, then subtract the velocity the spinning frame would give a point there. This correction matters for how quickly the distance to a station changes and for speed relative to moving air.`,
      derivation: math`Let $C$ rotate components from inertial to fixed axes at the same instant. For position $\mathbf r$ and velocity $\mathbf v$, subscripts F and I identify the axes. With a shared origin the position is $\mathbf r_F=C\mathbf r_I$. Differentiating the product gives

$$\mathbf v_F=C\mathbf v_I+\dot C\mathbf r_I.$$

Here $\dot C$ is the change in the matrix per second. For spin about the shared pole with angular velocity $\boldsymbol\omega_F$, the correction is $-\boldsymbol\omega_F\times\mathbf r_F$.` },
    { title: 'Place an observer on Earth', text: math`Geocentric latitude measures the angle of the radius above the equator. Geodetic latitude uses the line perpendicular to the surface of a chosen model of Earth, a slightly flattened sphere called an ellipsoid. That line defines local up. East and north lie in the local horizon. On a sphere the two latitudes agree.

Record the station latitude, longitude, date and height above the ellipsoid. Name the datum, the reference used to define the coordinates. A height above mean sea level needs conversion first.` },
  ],
  examples: [{ title: 'A point carried along by Earth', text: math`At the equator with spin rate $\omega_E$ and radius $r=6378.137$ km, the speed due to rotation is $\omega_E r\approx465.1$ m/s. At $\theta=0$, take $\mathbf v_I=(0,465.1,0)$ m/s and $\mathbf r_I=(6378137,0,0)$ m. The velocity correction cancels the inertial velocity to rounding, so the point is stationary in the fixed frame.` }],
  questions: [{ prompt: 'At a spin angle of 90°, where does an inertial position on +x appear in fixed components?', answer: 'Along −y in fixed coordinates. The axes have turned +90°, so use the −90° component rotation.' }],
  takeaways: 'Give the direction and date of a frame change. Include the motion of the axes when converting velocity.',
  sources: [sources.iers, sources.esa, sources.frames],
};

export const time = {
  id: 'time-and-earth-orientation',
  title: 'Time scales and Earth orientation',
  summary: 'Use continuous elapsed seconds for dynamics and Earth rotation data for terrestrial geometry.',
  outcome: 'Choose a time scale for each calculation and identify the orientation data a transform needs.',
  minutes: 14,
  markdown: true,
  prerequisites: ['reference-frames'],
  intuition: 'Two clocks show the same digits. Did they label the same instant? Before you compare their readings, check how each clock counts time.',
  figureAfter: 'A timestamp has a scale',
  mainFigure: 'clock-rulers',
  conceptFigures: { 'Account for each motion of Earth’s axes': 'meridian-error' },
  concepts: [
    { title: 'A timestamp has a scale', text: math`A time scale tells us how to count and label seconds. International Atomic Time (TAI) counts continuously. Terrestrial Time (TT) keeps the same rate. Add 32.184 seconds to the TAI reading to get the TT reading for the same event.

Coordinated Universal Time (UTC) labels civil dates and can include an extra leap second. On 30 June 2015 the clock read 23:59:59, then 23:59:60, then 00:00:00 on 1 July. The first and last labels look one second apart but two seconds passed. Convert UTC labels to elapsed seconds with a time library and the leap-second history before calculating motion. Universal Time 1 (UT1) follows Earth’s turn. Published values of UT1 minus UTC connect the two.` },
    { title: 'Account for each motion of Earth’s axes', text: math`Using a rotation time one second too late shifts the map by about 465.1 m at the equator. For precise work we also need to know how the pole moves.

The International Earth Rotation and Reference Systems Service (IERS) gives a rotation $C_{C\leftarrow T}=Q R W$ from terrestrial to celestial coordinates. Read from the right. $W$ allows for the pole moving relative to the ground. $R$ turns Earth using UT1. $Q$ places the pole in space, including a slow change called precession, smaller oscillations called nutation and measured corrections. Transpose the matrix for the reverse rotation at the same instant.

Earth orientation parameters (EOP) give polar motion, UT1 minus UTC and pole offsets. Record the dates covered, how you estimate values between entries and which entries are predictions.` },
    { title: 'Separate ideal geometry from dated operations', text: 'A constant spin and arbitrary zero at elapsed time zero are sufficient to demonstrate daily rotation. A station prediction at a UTC label requires a defined orientation at that date. Check EOP coverage before converting a trajectory and compare velocity as well as position after a transform. Propagation, frame conversion, and station elevation should all use the same instant.' },
  ],
  examples: [{ title: 'A one-second spin mismatch', text: math`Hold the spacecraft fixed in space. At Earth’s spin rate $\omega_E$, a UT1 error of $\Delta t=1$ s moves the terrestrial meridian by $\omega_E\Delta t\approx7.292\times10^{-5}$ rad (15.04 arcseconds), about 465.1 m at the surface. This isolates rotation error. An epoch mismatch in propagation also moves the spacecraft along its trajectory.` }],
  questions: [{ prompt: 'A 2016-12-31 UTC timestamp goes from 23:59:59 to 2017-01-01 00:00:00 across an inserted leap second. What elapsed time should a dynamics model receive?', answer: '2 s. The civil label 23:59:60 came in between. Convert both endpoints with a leap-aware time scale.' }],
  takeaways: 'Use UT1 for Earth rotation and a continuous elapsed duration for integration. Record the data used to link them.',
  sources: [sources.leapSeconds, sources.iers, sources.parameters, sources.frames],
};

export const visibility = {
  id: 'ground-tracks-and-visibility',
  title: 'Ground tracks and station visibility',
  summary: 'Trace the points beneath the satellite and find when it is high enough above a station’s horizon.',
  outcome: 'Estimate a pass over a station and explain the gap between access and communications.',
  minutes: 14,
  markdown: true,
  prerequisites: ['orbital-time-of-flight', 'time-and-earth-orientation'],
  intuition: 'The satellite is above the horizon but behind a hill. When can the dish see it?',
  figureAfter: 'Project a propagated position',
  mainFigure: 'wrap-track',
  conceptFigures: { 'Subtract the station before measuring elevation': 'local-sky', 'Find when a pass begins and ends': 'mask-window' },
  concepts: [
    { title: 'Project a propagated position', text: math`The point directly underneath is the **sub-satellite point**. Join these points to draw the ground track. Split the line at the map edge. Going east from +179° to −179° crosses only 2° of longitude.

On a sphere, first rotate the position into the Earth-fixed components $x_F,y_F,z_F$. The function atan2(y, x) uses both signs to pick the right quarter of the circle for the direction of (x, y). Measure east longitude $\lambda$ around the equator and geocentric latitude $\phi$ up from it.

$$\lambda=\operatorname{atan2}(y_F,x_F)$$

$$\phi=\operatorname{atan2}(z_F,\sqrt{x_F^2+y_F^2})$$

Longitude is undefined at a pole. For geodetic coordinates project along the normal to the chosen ellipsoid.` },
    { title: 'Subtract the station before measuring elevation', text: math`For a craft 600 km directly overhead, the angle above the horizon is $\operatorname{atan2}(600,0)=90^\circ$. The **mask** is the lowest elevation the station can use.

At the same instant, subtract the station position $\mathbf s_F$ from the spacecraft position $\mathbf r_F$. The result $\boldsymbol\rho=\mathbf r_F-\mathbf s_F$ points along the sight line. Resolve it into local east, north and up distances $\rho_E,\rho_N,\rho_U$. Compare elevation $\mathrm{el}$ with the mask $\mathrm{el}_{\min}$.

$$\mathrm{el}=\operatorname{atan2}(\rho_U,\sqrt{\rho_E^2+\rho_N^2})$$

When $\mathrm{el}\ge\mathrm{el}_{\min}$ the geometry allows contact. The dish must also be available, pointed correctly and able to receive a usable signal.` },
    { title: 'Find when a pass begins and ends', text: math`Take a circular orbit 600 km above Earth tilted at 55°. Start overhead at an equatorial station. With a 10° mask we have 264.83 seconds left. A 30° mask leaves only 128.32 seconds.

To find either boundary, subtract the mask from each elevation. Look for a change of sign and narrow the interval around it. Rising through zero starts access and falling through zero ends it. A brief pass can fall between samples. Use a finer spacing and check for peaks if short passes matter.` },
  ],
  examples: [{ title: 'An equatorial circuit misses its old longitude', text: math`For a circular orbit of radius 7000 km, $T\approx5828.5$ s. After one orbit the inertial position returns while Earth turns about $24.35^\circ$ east. The sub-satellite longitude at that point is about $24.35^\circ$ farther west, modulo the longitude wrap.` }],
  lab: 'ground-track',
  labPrompt: 'Raise the mask from 10° to 30°. How much of the first window remains? Set the mask back to 10° and move the station from 0° to 20° north. When does the highest point come, and how high is it?',
  labModelNote: 'The lab follows two circular orbits over a uniformly spinning sphere. At the start, zero longitude lines up with the inertial x axis. It checks 480 intervals and refines crossings. A short pass between samples can be missed.',
  questions: [{ prompt: 'At one instant the arrow from the station to the craft in east, north and up is (300, 400, 200) km. Is elevation above a 25° mask?', answer: 'Horizontal range is 500 km and elevation is atan2(200, 500) = 21.8°. This instant is below the mask.' }],
  takeaways: 'Inertial repetition, ground-track repetition and a usable station pass are separate tests.',
  sources: [sources.esa, sources.iers],
};

export const propagation = {
  id: 'propagation-methods',
  title: 'Analytical and numerical propagation',
  summary: 'Compare a prediction made in time steps with the two-body solution and see how the step size affects the difference.',
  outcome: 'Use step refinement and invariants to verify a numerical propagator.',
  minutes: 14,
  markdown: true,
  prerequisites: ['what-an-orbit-prediction-contains', 'orbital-time-of-flight'],
  intuition: 'How much would a route estimate change if you recalculated twice as often? We can test that idea on a path with a known answer.',
  figureAfter: 'Step the full state',
  mainFigure: 'rk-samples',
  conceptFigures: { 'Compare at a common epoch': 'step-error' },
  concepts: [
    { title: 'Choose a solution method for the force model', text: math`For Earth and a spacecraft alone, Kepler’s equation takes us from time to position. This analytical solution gives a useful reference. A numerical method instead takes steps in time, updating position and velocity. We can add other forces at each step. Some specialised methods combine formulas and steps. Use them with the particular averaged orbit parameters they expect.` },
    { title: 'Step the full state', text: math`Runge–Kutta of order four (RK4) blends four estimates of the rate of change into each step. For a 60 s step, try the start, the midpoint twice and the end. Each trial uses the previous estimate to predict a new state. Recalculate acceleration at every trial.

An adaptive method adjusts the step using an estimate of its error. You can still record the results at regular times.`,
      derivation: math`The state $\mathbf x$ contains position and velocity. Its rate of change at time $t$ is $\dot{\mathbf x}=f(t,\mathbf x)=(\mathbf v,\mathbf a)^T$, with velocity $\mathbf v$ and acceleration $\mathbf a$ stacked as a column. For a step $\Delta t$ the four estimates are

$$k_1=f(t,x)$$

$$k_2=f(t+\Delta t/2,x+\Delta t\,k_1/2)$$

$$k_3=f(t+\Delta t/2,x+\Delta t\,k_2/2)$$

$$k_4=f(t+\Delta t,x+\Delta t\,k_3)$$

Add $\Delta t(k_1+2k_2+2k_3+k_4)/6$ to the starting state. The weights sum to one.` },
    { title: 'Compare at a common epoch', text: math`For a smooth orbit and sufficiently small steps, halving the step tends to divide the final RK4 error by 16. For example, a gap of 32 m at 60 s would fall to about 2 m at 30 s.

Keep the forces, starting state and comparison time fixed. Check the position gap, how far round the orbit each solution has gone and how much the energy and angular momentum have changed. Fast motion near periapsis can need smaller steps. A wrong gravity parameter still gives a wrong orbit.` },
  ],
  examples: [{ title: 'A convergence check', text: 'Suppose an RK4 trajectory differs from Kepler by 32 m after one orbit at a 60 s step. Fourth-order behaviour would predict roughly 2 m at 30 s and 0.125 m at 15 s, at the same comparison time. A persistent 20 m error across refinement suggests checking initial state, frame and reference, or looking for a dominant non-integration error.' }],
  lab: 'propagation-comparison',
  labPrompt: 'Halve the maximum step twice from 120 s. Read the final gap each time. Increase eccentricity and repeat.',
  labModelNote: 'Both paths start at periapsis, 7000 km from Earth’s centre. Only point-mass gravity acts. At eccentricity 0.20 the gap falls by factors of about 21 and then 19. The factor approaches 16 with smaller steps. The solver takes enough equal steps to finish exactly one period without exceeding your limit. It measures numerical error against Kepler’s solution.',
  questions: [{ prompt: 'Two numerical models converge under refinement but stay 800 m apart. What controlled experiment would isolate the force model difference?', answer: 'Start from the same position and velocity, propagate over the same dates in the same frame, and use the same integrator settings. Toggle one force at a time and verify that each comparison is stable under refinement.' }],
  takeaways: 'A convergence result verifies a numerical calculation under its force assumptions. Validate against independent evidence for a physical prediction.',
  sources: [sources.rk, sources.timeOfFlight, sources.forces],
};

export const oblateness = {
  id: 'oblateness-and-node-drift',
  title: 'Oblateness and J2 node drift',
  summary: 'Use the leading non-spherical gravity term to explain the slow turning of the orbit plane (precession).',
  outcome: 'Estimate the direction and magnitude of long-term nodal drift.',
  minutes: 14,
  markdown: true,
  prerequisites: ['propagation-methods', 'classical-elements'],
  intuition: 'Why does the line where an orbit crosses the equator turn a little each day, even when the engine stays off?',
  figureAfter: 'Earth’s equatorial bulge alters gravity',
  mainFigure: 'bulge-section',
  conceptFigures: { 'Use the long-term rate of drift': 'node-sign' },
  concepts: [
    { title: 'Earth’s equatorial bulge alters gravity', text: math`Earth is slightly wider at the equator than from pole to pole. $J_2$ is a number describing the leading effect of that bulge on gravity. It is about 0.001083 and has no units. The bulge pulls the high parts of a tilted orbit back towards the equator. As the craft moves, the plane swings sideways like the axis of a spinning top. That moves the ascending node, the northward crossing of the equator.`,
      derivation: math`The correction is called zonal because it has the same form at every longitude. Use $J_2=0.00108263$, equatorial radius $R_E=6378137$ m and Earth’s gravitational parameter $\mu$. Measure the position components $x,y,z$ in metres with z north. Let $r$ be the distance from Earth’s centre. The extra acceleration is

$$
\mathbf a_{J_2} = \frac{3J_2\mu R_E^2}{2r^5}
\begin{bmatrix}
x(5z^2/r^2-1)\\y(5z^2/r^2-1)\\z(5z^2/r^2-3)
\end{bmatrix}.
$$

For greater precision include finer variations in gravity and the measured orientation of Earth.` },
    { title: 'Osculating and mean elements', text: math`Freeze the motion at one instant. The two-body path matching that position and velocity is the osculating orbit. As extra forces act, its shape and orientation change. Mean elements average out selected short changes. Check which averaging method produced a set of elements before comparing it with another.` },
    { title: 'Use the long-term rate of drift', text: math`On a circular orbit of radius 7000 km, a tilt of 82° gives about 1° of westward drift per day. A polar orbit at 90° has zero average drift from this term. At 98° the drift is eastward.

For an orbit with a distinct node, the average change in node angle per second is

$$\dot\Omega=-\tfrac32J_2 n (R_E/p)^2\cos i.$$

Here $n$ is the mean motion in radians per second, $R_E$ the equatorial radius, $p$ the radius a quarter turn from periapsis and $i$ the inclination. This first approximation leaves out short swings. The bulge also turns the direction of periapsis.` },
  ],
  examples: [{ title: 'Precession for a circular 7000 km orbit', text: math`At $i=98^\circ$, $n\approx0.001078$ rad/s and $p=7000$ km. Substitution gives $\dot\Omega\approx2.02\times10^{-7}$ rad/s, or $+1.00^\circ$/day. At $82^\circ$, the cosine changes sign and gives about $-1.00^\circ$/day.` }],
  lab: 'perturbations',
  labPrompt: 'Leave just the bulge on. Try inclinations of 82°, 90° and 98°. When the drift reaches zero, do the two positions coincide?',
  labModelNote: 'This orbit has a radius of 6878.137 km. The drift rate averages over one orbit. The position gap also includes short changes within each orbit.',
  questions: [{ prompt: 'At the same inclination and zero eccentricity, what happens to the magnitude of first-order J2 nodal drift when the orbital radius doubles?', answer: math`It falls by $2^{7/2}\approx11.3$. Mean motion contributes $a^{-3/2}$ and $(R_E/p)^2$ contributes $a^{-2}$.` }],
  takeaways: 'Report the gravity coefficient convention and distinguish mean nodal drift from instantaneous osculating changes.',
  sources: [sources.j2, sources.geopotential, sources.esa],
};

export const nonGravity = {
  id: 'drag-and-radiation',
  title: 'Drag, radiation pressure and other forces',
  summary: 'Relate force strength to density, relative velocity, illumination and spacecraft properties.',
  outcome: 'Estimate drag and solar radiation pressure accelerations and choose a fidelity trade.',
  minutes: 14,
  markdown: true,
  prerequisites: ['oblateness-and-node-drift', 'reference-frames'],
  intuition: 'Hold a sheet edge on to a breeze, then turn the broad face towards it. Which way does it pull harder?',
  figureAfter: 'Drag uses velocity through the atmosphere',
  mainFigure: 'relative-wind',
  conceptFigures: { 'Photons transfer momentum': 'light-push' },
  concepts: [
    { title: 'Drag uses velocity through the atmosphere', text: math`Subtract the air’s velocity first. The arrow left over is $\mathbf v_{\mathrm{rel}}$, the craft’s velocity through the air. With the craft at 8000 m/s and air at 500 m/s in the same direction, the relative speed is 7500 m/s. Drag points the other way. It takes energy from the orbit, so the craft sinks to a lower path. There a lap takes less time, so the craft gradually moves ahead of where it would have been without air.

Use density $\rho$ in kg/m³, drag coefficient $C_D$, exposed area $A$ in m² and mass $m$ in kg. The drag acceleration is

$$\mathbf a_D=-\tfrac12\rho C_D(A/m)\|\mathbf v_{\mathrm{rel}}\|\mathbf v_{\mathrm{rel}}.$$

For air turning with Earth without wind, subtract $\boldsymbol\omega_E\times\mathbf r$ from inertial velocity. Here $\boldsymbol\omega_E$ is Earth’s spin vector and $\mathbf r$ the spacecraft position. Solar activity changes the density of the upper atmosphere. Turning the craft changes its exposed area.` },
    { title: 'Photons transfer momentum', text: math`Light carries momentum. Doubling the lit area at the same mass doubles the acceleration. At Earth’s mean distance from the Sun, one astronomical unit (au), take sunlight pressure $P_\odot\approx4.56\times10^{-6}$ N/m². Use a response coefficient $C_R$ for the surface and a unit arrow $\hat{\mathbf s}$ pointing away from the Sun.

$$\mathbf a_{\mathrm{SRP}}=P_\odot C_R(A/m)\hat{\mathbf s}$$

Double the distance from the Sun and the pressure falls to one quarter. It drops in shadow. The lab holds the direction fixed and keeps the craft lit.` },
    { title: 'Prioritise forces by the predicted quantity', text: 'The Moon pulls on Earth as well as on the spacecraft. Subtract those pulls per unit mass to get its effect on the motion relative to Earth. This is called third-body gravity. It can matter on long flights or high orbits. Try each extra force in turn, including tides or thrust where relevant. Vary uncertain inputs such as air density and check the change in contact time or the area seen on the ground.' },
  ],
  examples: [{ title: 'Compare two accelerations', text: math`For this example use air density $\rho=10^{-12}$ kg/m³, $v_\mathrm{rel}=7500$ m/s, $A/m=0.02$ m²/kg and $C_D=2.2$. Drag magnitude is $1.238\times10^{-6}$ m/s². With $C_R=1.3$, the same area-to-mass ratio and full Sun at 1 au give $1.186\times10^{-7}$ m/s² from radiation. At 0.04 m²/kg the light acceleration rises to $2.371\times10^{-7}$ m/s². These are illustrative values for one state.` }],
  labOptions: { air: true },
  lab: 'perturbations',
  labPrompt: 'Keep the bulge off. Try drag and sunlight separately. Double the area per mass from 0.02 to 0.04 m²/kg. With drag alone, set density to zero.',
  labModelNote: 'The teaching atmosphere rotates with Earth. Its density at 500 km is 2 × 10⁻¹² kg/m³ before scaling and falls by a factor of about 2.72 every 65 km. The model uses a drag coefficient of 2.2, a light response of 1.3 and constant illumination.',
  questions: [
    { prompt: 'The atmospheric density predicted for a spacecraft doubles while flow-relative velocity and attitude stay fixed. What happens to its instantaneous drag magnitude?', answer: 'It doubles because the model\'s drag force is proportional to density at fixed velocity, attitude and drag coefficient.' },
    { prompt: 'The atmospheric density predicted for a spacecraft doubles while all illumination and attitude conditions stay fixed. What happens to its modelled solar radiation pressure force?', answer: 'It stays the same because the model depends on illumination and geometry, independently of atmospheric density.' },
  ],
  takeaways: 'Model uncertainty in environmental inputs separately from the numerical integration error.',
  sources: [sources.drag, sources.weather, sources.forces],
};
