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

For a spacecraft, first rotate the velocity into the new axes, then subtract the velocity the spinning frame would give a point there. This correction matters for the rate of change of range and for speed relative to moving air.`,
      derivation: math`Let $C$ rotate components from inertial to fixed axes at the same instant. For position $\mathbf r$ and velocity $\mathbf v$, subscripts F and I identify the axes. With a shared origin the position is $\mathbf r_F=C\mathbf r_I$. Differentiating the product gives

$$\mathbf v_F=C\mathbf v_I+\dot C\mathbf r_I.$$

Here $\dot C$ is the change in the matrix per second. For spin about the shared pole with angular velocity $\boldsymbol\omega_F$, the correction is $-\boldsymbol\omega_F\times\mathbf r_F$.` },
    { title: 'Place an observer on Earth', text: math`Geocentric latitude measures the angle of the radius above the equator. Geodetic latitude uses the line perpendicular to the surface of a chosen model of Earth, a slightly flattened sphere called an ellipsoid. That line defines local up. East and north lie in the local horizon. On a sphere the two latitudes agree.\n\nRecord the station latitude, longitude, date and height above the ellipsoid. Name the datum, the reference used to define the coordinates. A height above mean sea level needs conversion first.` },
  ],
  examples: [{ title: 'A point carried along by Earth', text: math`At the equator with spin rate $\omega$ and radius $r=6378.137$ km, the speed due to rotation is $\omega r\approx465.1$ m/s. At $\theta=0$, take $\mathbf v_I=(0,465.1,0)$ m/s and $\mathbf r_I=(6378137,0,0)$ m. The velocity correction cancels the inertial velocity to rounding, so the point is stationary in the fixed frame.` }],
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
    { title: 'A timestamp has a scale', text: math`A time scale tells us how to count and label seconds. International Atomic Time (TAI) counts continuously. Terrestrial Time (TT) keeps the same rate. Add 32.184 seconds to the TAI reading to get the TT reading for the same event.\n\nCoordinated Universal Time (UTC) labels civil dates and can include an extra leap second. Convert UTC labels to elapsed seconds with a time library and the leap-second history before calculating motion. Universal Time 1 (UT1) follows Earth’s turn. Published values of UT1 minus UTC connect the two.` },
    { title: 'Account for each motion of Earth’s axes', text: math`A one-second error in Earth’s turn shifts the map by about 465.1 m at the equator. For precise work we also need to know how the pole moves.

The International Earth Rotation and Reference Systems Service (IERS) gives a rotation $C_{C\leftarrow T}=Q R W$ from terrestrial to celestial coordinates. Read from the right. $W$ allows for the pole moving relative to the ground. $R$ turns Earth using UT1. $Q$ places the pole in space, including a slow change called precession, smaller oscillations called nutation and measured corrections. Transpose the matrix for the reverse rotation at the same instant.

Earth orientation parameters (EOP) give polar motion, UT1 minus UTC and pole offsets. Record the dates covered, how you estimate values between entries and which entries are predictions.` },
    { title: 'Separate ideal geometry from dated operations', text: 'A constant spin and arbitrary zero at elapsed time zero are sufficient to demonstrate daily rotation. A station prediction at a UTC label requires a defined orientation at that date. Check EOP coverage before converting a trajectory and compare velocity as well as position after a transform. Propagation, frame conversion, and station elevation should all use the same instant.' },
  ],
  examples: [{ title: 'A one-second spin mismatch', text: math`Hold the spacecraft fixed in space. At Earth’s spin rate $\omega_E$, a UT1 error of $\Delta t=1$ s moves the terrestrial meridian by $\omega_E\Delta t\approx7.292\times10^{-5}$ rad (15.04 arcsec), about 465.1 m at the surface. This isolates rotation error. An epoch mismatch in propagation also moves the spacecraft along its trajectory.` }],
  questions: [{ prompt: 'A 2016-12-31 UTC timestamp goes from 23:59:59 to 2017-01-01 00:00:00 across an inserted leap second. What elapsed time should a dynamics model receive?', answer: '2 s. The civil label 23:59:60 came in between. Convert both endpoints with a leap-aware time scale.' }],
  takeaways: 'Use UT1 for Earth rotation and a continuous elapsed duration for integration. Record the data used to link them.',
  sources: [sources.iers, sources.parameters, sources.frames],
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

On a sphere, first rotate the position into the Earth-fixed components $x_F,y_F,z_F$. Measure east longitude $\lambda$ around the equator and geocentric latitude $\phi$ up from it.

$$\lambda=\operatorname{atan2}(y_F,x_F)$$

$$\phi=\operatorname{atan2}(z_F,\sqrt{x_F^2+y_F^2})$$

Longitude is undefined at a pole. For geodetic coordinates project along the normal to the chosen ellipsoid.` },
    { title: 'Subtract the station before measuring elevation', text: math`For a craft 600 km directly overhead, the angle above the horizon is $\operatorname{atan2}(600,0)=90^\circ$. The **mask** is the lowest elevation the station can use.

At the same instant, subtract the station position $\mathbf s_F$ from the spacecraft position $\mathbf r_F$. The result $\boldsymbol\rho=\mathbf r_F-\mathbf s_F$ points along the sight line. Resolve it into local east, north and up distances $\rho_E,\rho_N,\rho_U$. Compare elevation $\mathrm{el}$ with the mask $\mathrm{el}_{\min}$.

$$\mathrm{el}=\operatorname{atan2}(\rho_U,\sqrt{\rho_E^2+\rho_N^2})$$

When $\mathrm{el}\ge\mathrm{el}_{\min}$ the geometry allows contact. The dish must also be available, pointed correctly and able to receive a usable signal.` },
    { title: 'Find when a pass begins and ends', text: math`Take a circular orbit 600 km above Earth tilted at 55°. Start overhead at an equatorial station. With a 10° mask we have 264.83 seconds left. A 30° mask leaves only 128.32 seconds.\n\nTo find either boundary, subtract the mask from each elevation. Look for a change of sign and narrow the interval around it. Rising through zero starts access and falling through zero ends it. A brief pass can fall between samples. Use a finer spacing and check for peaks if short passes matter.` },
  ],
  examples: [{ title: 'An equatorial circuit misses its old longitude', text: math`For a circular orbit of radius 7000 km, $T\approx5828.5$ s. After one orbit the inertial position returns while Earth turns about $24.35^\circ$ east. The sub-satellite longitude at that point is about $24.35^\circ$ farther west, modulo the longitude wrap.` }],
  lab: 'ground-track',
  labPrompt: 'Raise the mask from 10° to 30°. How much of the first window remains? Move the station north and watch the elevation curve.',
  labModelNote: 'The lab follows two circular orbits over a uniformly spinning sphere. At the start, zero longitude lines up with the inertial x axis. It checks 480 intervals and refines crossings. A short pass between samples can be missed.',
  questions: [{ prompt: 'At one instant the local range vector in east, north and up is (300, 400, 200) km. Is elevation above a 25° mask?', answer: 'Horizontal range is 500 km and elevation is atan2(200, 500) = 21.8°. This instant is below the mask.' }],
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
  concepts: [
    { title: 'Choose a solution method for the force model', text: 'The two-body case gives a Kepler solution from the initial elements and elapsed time, including a scalar anomaly solve. It is fast and offers a reference for tests. A numerical method integrates position and velocity directly, allowing additional accelerations and events. Specialised analytic and semi-analytic models trade force-model detail for runtime and may use model-specific mean elements.' },
    { title: 'Step the full state', text: math`Write $\dot{\mathbf x}=f(t,\mathbf x)=(\mathbf v,\mathbf a)^T$. Classical fourth-order Runge–Kutta (RK4) evaluates four slopes. With a step $\Delta t$, take $k_1=f(t,x)$, $k_2=f(t+\Delta t/2,x+\Delta t\,k_1/2)$, $k_3=f(t+\Delta t/2,x+\Delta t\,k_2/2)$ and $k_4=f(t+\Delta t,x+\Delta t\,k_3)$. Advance by $\Delta t(k_1+2k_2+2k_3+k_4)/6$. Evaluate acceleration at each intermediate state. Adaptive integrators use error estimates to adjust step size. Output cadence can be chosen separately from integration steps.` },
    { title: 'Compare at a common epoch', text: 'Keep force model, initial state and output times fixed when changing the step. Compare position error, phase and invariant drift. For smooth dynamics in the asymptotic regime, halving the RK4 step reduces global error by about a factor of 16. Periapsis can require shorter steps than apoapsis. Tightening tolerance does not correct a wrong gravity parameter or a missing force.' },
  ],
  examples: [{ title: 'A convergence check', text: 'Suppose an RK4 trajectory differs from Kepler by 32 m after one orbit at a 60 s step. Fourth-order behaviour would predict roughly 2 m at 30 s and 0.125 m at 15 s, at the same comparison time. A persistent 20 m error across refinement suggests checking initial state, frame and reference, or looking for a dominant non-integration error.' }],
  lab: 'propagation-comparison',
  labPrompt: 'Compare the final position separation at 120 s, 60 s and 30 s maximum steps. Increase eccentricity and check how the same coarse step performs near periapsis.',
  labModelNote: 'Both solvers use point-mass gravity and an identical state at periapsis. RK4 uses equal steps between output samples, shortened to land at the requested endpoint. The lab reports actual step size and two-body energy drift.',
  questions: [{ prompt: 'Two numerical models converge under refinement but stay 800 m apart. What controlled experiment would isolate the force model difference?', answer: 'Start from the same position and velocity, propagate over the same dates in the same frame, and use the same integrator settings. Toggle one force at a time and verify that each comparison is stable under refinement.' }],
  takeaways: 'A convergence result verifies a numerical calculation under its force assumptions. Validate against independent evidence for a physical prediction.',
  sources: [sources.rk, sources.timeOfFlight, sources.forces],
};

export const oblateness = {
  id: 'oblateness-and-node-drift',
  title: 'Oblateness and J2 node drift',
  summary: 'Use the leading non-spherical gravity term to explain precession of the orbital plane.',
  outcome: 'Estimate the direction and magnitude of secular nodal drift.',
  minutes: 14,
  markdown: true,
  prerequisites: ['propagation-methods', 'classical-elements'],
  concepts: [
    { title: 'Earth’s equatorial bulge alters gravity', text: math`Earth bulges at its equator. The largest correction to the spherical gravity model accounts for that bulge. It is the degree-two zonal term, with dimensionless coefficient $J_2\approx0.00108263$. Zonal means symmetric about the reference spin axis. In aligned inertial axes, the extra acceleration is

$$
\mathbf a_{J_2} = \frac{3J_2\mu R_E^2}{2r^5}
\begin{bmatrix}
x(5z^2/r^2-1)\\y(5z^2/r^2-1)\\z(5z^2/r^2-3)
\end{bmatrix}.
$$

Here $R_E=6378137$ m is the adopted equatorial reference radius, and $x,y,z$ are position components in m. The term can torque the orbit normal. Higher harmonics and a precise orientation model matter in higher-fidelity propagation.` },
    { title: 'Osculating and mean elements', text: 'An osculating conic is the two-body trajectory that shares the instantaneous position and velocity. In a perturbed orbit its elements change. Mean elements remove selected short-period terms according to a specified theory. Comparing differently averaged elements can create an apparent difference even when their predicted trajectories agree.' },
    { title: 'Use the long-term rate of drift', text: math`The first-order averaged rate of RAAN is $\dot\Omega=-\tfrac32J_2 n (R_E/p)^2\cos i$ in rad/s. Prograde inclinations away from the equator give a westward node drift, polar inclination gives zero in this approximation, and retrograde orbits have eastward drift. Short-period variations remain in a numerical osculating RAAN. J2 also changes the orientation of periapsis, so an inertial longitude history cannot generally be inferred from the node alone.` },
  ],
  examples: [{ title: 'Precession for a circular 7000 km orbit', text: math`At $i=98^\circ$, $n\approx0.001078$ rad/s and $p=7000$ km. Substitution gives $\dot\Omega\approx2.02\times10^{-7}$ rad/s, or $+1.00^\circ$/day. At $82^\circ$, the cosine changes sign and gives about $-1.00^\circ$/day.` }],
  lab: 'perturbations',
  labPrompt: 'Enable J2 alone. Compare 82°, 90° and 98° inclinations in the mean nodal-rate readout and inspect how the propagated positions separate.',
  labModelNote: 'The rate is an orbit-averaged first-order estimate. Separation is a short-arc comparison of integrated states and includes short-period motion. These quantities answer different questions.',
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
  concepts: [
    { title: 'Drag uses velocity through the atmosphere', text: math`The simple drag model is $\mathbf a_D=-\tfrac12\rho C_D(A/m)\|\mathbf v_{\mathrm{rel}}\|\mathbf v_{\mathrm{rel}}$. Density $\rho$ is in kg/m³, effective area $A$ in m², mass $m$ in kg, and drag coefficient $C_D$ is dimensionless. With a co-rotating atmosphere and no wind, subtract $\boldsymbol\omega_E\times\mathbf r$ from inertial velocity. Drag removes energy from the flow-relative motion and usually reduces orbital energy for an Earth satellite. Thermospheric density responds to solar and geomagnetic conditions, and projected area changes with attitude.` },
    { title: 'Photons transfer momentum', text: math`A simple illuminated spacecraft has $\mathbf a_{\mathrm{SRP}}=P_\odot C_R(A/m)\hat{\mathbf s}$, with $\hat{\mathbf s}$ directed away from the Sun. At 1 au use $P_\odot\approx4.56\times10^{-6}$ N/m², approximately solar irradiance divided by the speed of light. $C_R$ models the radiation response. Pressure falls with inverse squared Sun distance and drops in eclipse. A fixed direction and constant projected area isolate the effect over a short arc.` },
    { title: 'Prioritise forces by the predicted quantity', text: 'Third-body gravity in an Earth-centred model is the difference between that body’s pull on the spacecraft and its pull on Earth. Consider it for long or high arcs, alongside non-spherical gravity, drag, radiation, tides and thrust where relevant. Vary uncertain inputs, such as density and area-to-mass ratio, and inspect the quantities the mission actually uses, such as access time or ground footprint.' },
  ],
  examples: [{ title: 'Compare two accelerations', text: math`Set $\rho=10^{-12}$ kg/m³, $v_\mathrm{rel}=7500$ m/s, $A/m=0.02$ m²/kg and $C_D=2.2$. Drag magnitude is $1.24\times10^{-6}$ m/s². With $C_R=1.3$, the same area-to-mass ratio and full Sun at 1 au give $1.19\times10^{-7}$ m/s² from radiation. These are illustrative values for one state.` }],
  lab: 'perturbations',
  labPrompt: 'Switch off J2. Turn drag and radiation on one at a time, then raise area per mass. Compare both the separation curves and the final osculating semimajor axis change.',
  labModelNote: 'The atmosphere follows a synthetic exponential profile with scale height 65 km and density 2 × 10⁻¹² kg/m³ at 500 km. The atmosphere co-rotates, the Sun direction is fixed, and shadow is omitted. Coefficients are fixed at CD = 2.2 and CR = 1.3.',
  questions: [
    { prompt: 'The atmospheric density predicted for a spacecraft doubles while flow-relative velocity and attitude stay fixed. What happens to its instantaneous drag magnitude?', answer: 'It doubles because the model\'s drag force is proportional to density at fixed velocity, attitude and drag coefficient.' },
    { prompt: 'The atmospheric density predicted for a spacecraft doubles while all illumination and attitude conditions stay fixed. What happens to its modeled solar radiation pressure force?', answer: 'It stays the same because the model depends on illumination and geometry, independently of atmospheric density.' },
  ],
  takeaways: 'Model uncertainty in environmental inputs separately from the numerical integration error.',
  sources: [sources.drag, sources.weather, sources.forces],
};
