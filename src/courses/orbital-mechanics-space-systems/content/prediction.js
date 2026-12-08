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
  figureAfter: 'Two sets of axes, one spacecraft',
  concepts: [
    { title: 'Two sets of axes, one spacecraft', text: math`An Earth-centred inertial frame is suitable for the central-force equations. An Earth-fixed frame turns with Earth, making surface stations approximately stationary over an orbit. Earth-centred inertial (ECI) and Earth-centred Earth-fixed (ECEF) describe families of frames. For an exchange, identify the actual frames, such as GCRF (geocentric celestial reference frame) and a named ITRF (International Terrestrial Reference Frame) realisation. For the lab let $C_{F\leftarrow I}=R_z(-\theta)$ map inertial to fixed components, with $\theta$ the positive rotation angle of the fixed axes relative to inertial axes.` },
    { title: 'Include the change in the axes when converting velocity', text: math`With a shared origin, $\mathbf r_F=C\mathbf r_I$ and $\mathbf v_F=C\mathbf v_I+\dot C\mathbf r_I$. Under constant spin about the shared pole, the second term is $-\boldsymbol\omega_F\times\mathbf r_F$. A position-only rotation applied to velocity drops the motion of the axes. The full transform also matters for range rate and velocity relative to a co-rotating atmosphere.` },
    { title: 'Place an observer on Earth', text: 'Geocentric latitude is the angle of the radius above the equator. Geodetic latitude is the angle of the chosen reference ellipsoid’s normal above the equator. They coincide on a sphere. The local east, north and up frame uses that normal for up. To use a measured station, document latitude, longitude, ellipsoidal height, datum and station epoch. In particular, a height referenced to mean sea level needs a datum conversion before use as ellipsoidal height.' },
  ],
  examples: [{ title: 'A point carried along by Earth', text: math`At the equator and $r=6378.137$ km, the speed due to rotation is $\omega r\approx465.10$ m/s. At $\theta=0$, take $\mathbf v_I=(0,465.10,0)$ m/s and $\mathbf r_I=(6378137,0,0)$ m. The velocity correction cancels the inertial velocity to rounding, so the point is stationary in the fixed frame.` }],
  questions: [{ prompt: 'At a spin angle of 90°, where does an inertial position on +x appear in fixed components?', answer: 'Along −y in fixed coordinates. The axes have turned +90°, so use the −90° component rotation.' }],
  takeaways: 'Frame transforms for states carry rotation rates. State the transform direction and date.',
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
  concepts: [
    { title: 'A timestamp has a scale', text: 'Coordinated Universal Time (UTC) labels civil timestamps and includes leap seconds. International Atomic Time (TAI) is a continuous atomic time scale. TT (Terrestrial Time) runs at the same rate as TAI with a fixed offset TT = TAI + 32.184 s. Universal Time 1 (UT1) follows Earth’s measured rotation, and published UT1−UTC connects it to UTC. Use a time library and leap-second history to turn UTC inputs into elapsed SI seconds. A count of civil dates alone does not give the duration across a leap second.' },
    { title: 'Account for each motion of Earth’s axes', text: math`The International Earth Rotation and Reference Systems Service (IERS) convention maps terrestrial to celestial components with $C_{C\leftarrow T}=Q R W$. The rightmost polar-motion factor $W$ acts first, $R$ accounts for Earth rotation using UT1, and $Q$ accounts for celestial-pole motion (precession, nutation and corrections). Use the transpose for the reverse rotation at the same epoch. Earth orientation parameters (EOP) include polar motion, UT1−UTC and celestial-pole offsets. Record series, coverage, interpolation and predicted versus final values.` },
    { title: 'Separate ideal geometry from dated operations', text: 'A constant spin and arbitrary zero at elapsed time zero are sufficient to demonstrate daily rotation. A station prediction at a UTC label requires a defined orientation at that date. Check EOP coverage before converting a trajectory and compare velocity as well as position after a transform. Propagation, frame conversion, and station elevation should all use the same instant.' },
  ],
  examples: [{ title: 'A one-second spin mismatch', text: math`At the equator, a 1 s UT1 error at unchanged inertial state moves the terrestrial meridian by $\omega_E\Delta t\approx7.292\times10^{-5}$ rad (15.04 arcsec), about 465 m at the surface. This isolates rotation error. An epoch mismatch in propagation also moves the spacecraft along its trajectory.` }],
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
  concepts: [
    { title: 'Project a propagated position', text: math`The **ground track** connects the sub-satellite points at successive epochs. On a sphere after inertial-to-fixed rotation, $\lambda=\operatorname{atan2}(y_F,x_F)$ and $\phi=\operatorname{atan2}(z_F,\sqrt{x_F^2+y_F^2})$. Use an ellipsoid-normal projection for geodetic coordinates. Break the drawn track at the longitude seam to avoid a spurious line across the map. A near-polar track reaches high latitudes, while an equatorial track stays at the equator.` },
    { title: 'Subtract the station before measuring elevation', text: math`At a common epoch in the fixed frame, the line of sight is $\boldsymbol\rho=\mathbf r_F-\mathbf s_F$, where $\mathbf s_F$ is station position. Resolve it into local east, north and up components. Elevation is $\operatorname{atan2}(\rho_U,\sqrt{\rho_E^2+\rho_N^2})$. Geometric access satisfies $\mathrm{el}\ge\mathrm{el}_{\min}$. This mask can approximate local horizon constraints. A communications pass also needs antenna pointing, an adequate link, station availability and observation constraints.` },
    { title: 'Find when a pass begins and ends', text: 'A rising threshold crossing starts a geometric window and the falling crossing ends it. Sample the elevation-minus-mask function, then bracket sign changes and solve between samples. A very short pass or grazing contact may evade the samples. Use finer spacing and a maximum-elevation check where missing short passes matters.' },
  ],
  examples: [{ title: 'An equatorial circuit misses its old longitude', text: math`For a circular orbit of radius 7000 km, $T\approx5828.5$ s. After one orbit the inertial position returns while Earth turns about $24.35^\circ$ east. The sub-satellite longitude at that point is about $24.35^\circ$ farther west, modulo the longitude wrap.` }],
  lab: 'ground-track',
  labPrompt: 'Start at the equatorial station with a 10° mask. Raise the mask to 30° and compare the first access window. Then change station latitude and check whether the pass remains.',
  labModelNote: 'The station sits on a spherical, uniformly rotating Earth with the prime meridian aligned to inertial +x at time zero. The chart covers two periods. Access uses 480 intervals and refines bracketed crossings; short unbracketed passes may be missed.',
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
