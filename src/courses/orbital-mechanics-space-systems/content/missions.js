import { sources } from './sources.js';

const math = String.raw;

export const manoeuvres = {
  id: 'impulsive-manoeuvres',
  title: 'Hohmann transfers and plane changes',
  summary: 'Estimate the velocity budget for changing a circular orbit or moving into a new plane.',
  outcome: 'Compute a two-impulse transfer and compare plane-change costs at different speeds.',
  minutes: 14,
  markdown: true,
  prerequisites: ['what-choosing-an-orbit-means', 'conic-trajectories', 'orbital-time-of-flight'],
  intuition: 'A satellite needs a higher circular route. If a single push can get it to the right height, why push twice?',
  figureAfter: 'Connect two coplanar circles',
  conceptFigures: { 'Plane changes are vector differences': 'plane-chord' },
  concepts: [
    { title: 'Connect two coplanar circles', text: math`Coplanar means both circles lie on one flat sheet. Model each short push as an instant change of velocity, an **impulse**. A Hohmann transfer coasts along half an ellipse that touches both circles. The first burn starts the climb to the outer circle. The second gives the speed needed to stay there.

For radii $r_1=7000$ km and $r_2=9000$ km the transfer semimajor axis is $a_t=(r_1+r_2)/2=8000$ km. With Earth’s gravitational parameter $\mu$ in km³/s² the coast lasts $\pi\sqrt{a_t^3/\mu}$, about 3561 s.

At each end use radius $r$ to compare the circular speed $\sqrt{\mu/r}$ with the transfer speed $\sqrt{\mu(2/r-1/a_t)}$. Subtract the speed just before each burn from the speed just after it. Both burns point forwards for this outward transfer.` },
    { title: 'Plane changes are vector differences', text: math`Turning by 10° at 7.546 km/s costs 1.315 km/s even if speed stays constant. Draw both velocity arrows from the same point. The arrow joining their tips gives the change.

Make a pure plane change on the line shared by the planes. Keep radial velocity fixed. Turn the sideways component of speed $v_\perp$ through the angle $\delta$ between the plane normals. The cost is $2v_\perp\sin(\delta/2)$. Where the orbit is closest or farthest, all motion is sideways. A lower speed makes the same turn cheaper.`,
      derivation: math`For initial and final speeds $v_1,v_2$ and angle $\theta$ between the velocity arrows, apply the cosine rule to their triangle. The magnitude of the change is

$$\Delta v=\sqrt{v_1^2+v_2^2-2v_1v_2\cos\theta}.$$

For equal sideways speeds, bisect the triangle. Each half has a short side of length $v_\perp\sin(\delta/2)$.` },
    { title: 'Bound the transfer problem before using a formula', text: 'Hohmann assumes instantaneous burns and two circular, coplanar orbits. A finite burn requires acceleration, attitude and mass evolution. A different calculation, called a Lambert problem, specifies two positions and a flight time and asks for compatible conic arcs. Check mission time and pointing constraints separately from velocity cost.' },
  ],
  examples: [{ title: 'Raise a science satellite from 7000 to 9000 km radius', text: math`Here $a_t=8000$ km and coast time is about 3561 s. Departure circular and transfer speeds are 7.546 and 8.004 km/s. Arrival transfer and circular speeds are 6.225 and 6.655 km/s. The burns cost about 0.458 and 0.430 km/s, about 0.888 km/s in total.` }],
  lab: 'transfer-cost',
  labPrompt: 'Raise the outer radius from 7000 to 9000 km. Which push is larger? Compare the bars again at 14,000 km.',
  labModelNote: 'Both circles lie in the same plane. The drawing keeps a fixed scale. The burns take no time and gravity alone acts during the coast.',
  questions: [{ prompt: 'Compare a pure 10° plane change at a shared apsis for two candidate spacecraft speeds of 7.5 and 3.0 km/s.', answer: 'Multiply each speed by 2 sin(5°). The respective costs are about 1.31 and 0.52 km/s. At an apsis each speed is entirely transverse, so the plane rotation changes the whole velocity direction.' }],
  takeaways: 'Sum burn magnitudes for a velocity budget. Use vectors when speed and direction change together.',
  sources: [sources.transfer, sources.gravity],
};

export const regimes = {
  id: 'orbit-regimes',
  title: 'Earth orbit regimes and mission trades',
  summary: 'Compare low, medium, geosynchronous and Sun-synchronous orbit geometries.',
  outcome: 'Recommend an orbit regime for a civil measurement objective using revisit, range and illumination.',
  minutes: 14,
  markdown: true,
  prerequisites: ['ground-tracks-and-visibility', 'oblateness-and-node-drift'],
  intuition: 'A rooftop dish can point in the same direction all day. Which orbit keeps a satellite in its sights?',
  figureAfter: 'Compare low, medium and high-altitude views',
  mainFigure: 'orbit-scale',
  conceptFigures: { 'Geostationary adds geometry to synchronism': 'fixed-longitude', 'Sun synchronism controls the lighting schedule': 'sun-node' },
  concepts: [
    { title: 'Compare low, medium and high-altitude views', text: math`Measure radius from Earth’s centre and altitude from the surface. Compare radii of 7000 and 42,164 km. The higher craft can see a larger region at once. The lower one is closer to the detail a camera needs to resolve.

Low Earth orbit (LEO) gives short radio paths but often brief passes. Drag can matter. Medium Earth orbit (MEO) gives wider coverage per craft and is used for satellite navigation. A highly elliptical orbit spends more time near its far end. Compare light, radiation, radio range and image detail for each candidate.` },
    { title: 'Geostationary adds geometry to synchronism', text: math`A sidereal day measures one turn of Earth against distant stars, about 86,164 seconds. An orbit with that period is **geosynchronous**. For a fixed point on the ground it must also be circular, equatorial and travelling east. This is a **geostationary** orbit (GEO).

A tilted circle moves north and south in the sky. An oval orbit also changes speed, shifting its ground point east and west. A stationary view suits regional weather monitoring, though the satellite sits low in the sky at high latitudes. Real operators make small corrections to hold position.` },
    { title: 'Sun synchronism controls the lighting schedule', text: math`A Sun-synchronous orbit (SSO) crosses the equator at nearly the same mean local solar time on each visit. To follow the mean direction of the Sun, the ascending node needs to move east by $360^\circ/365.2422$ per day, about 0.9856° each day or 9.86° in ten days.

Earth’s equatorial bulge, represented by the gravity coefficient $J_2$, turns the node east for an inclination just above 90°. To repeat the ground track the orbit cycles must also line up with Earth’s turns after allowing for this drift. Check the actual return times separately.` },
  ],
  examples: [{ title: 'Size a geostationary orbit', text: math`Set period $T$ to 86,164 s. With Earth’s gravitational parameter $\mu$ in km³/s² the orbital radius is $a=[\mu(T/(2\pi))^2]^{1/3}\approx42164$ km from Earth’s centre. Subtract 6378.137 km to get roughly 35,786 km equatorial altitude.` }, { title: 'Select a coastal observing orbit', text: 'A coastal survey needs a short imaging range and comparable sunlight between visits. Compare a candidate low Sun-synchronous orbit with a geostationary platform. Start with the low Sun-synchronous orbit for the shorter range and consistent local solar time. Then test revisit against the chosen coastline and the width of ground the instrument images (its swath), because Sun synchronism alone does not establish revisit. A weather desk that needs nearly continuous wide-region imagery could favour the geostationary platform if the resolution and viewing geometry meet its needs.' }],
  questions: [{ prompt: 'What initial inclination would you try for a circular 7000 km radius Sun-synchronous orbit in the J2 rate model?', answer: math`For inclination $i$, use $\cos i=-0.9856/7.195\approx-0.1370$, where 7.195°/day is the magnitude of the rate prefactor. This gives $i\approx97.9^\circ$. Verify local solar time and revisit with a force and frame model suited to the mission.` }],
  takeaways: 'Match the orbit to the observing requirement. Revisit, lighting and station passes involve different geometry.',
  sources: [sources.esa, sources.parameters, sources.j2],
};

export const tle = {
  id: 'tle-and-sgp4',
  title: 'Two-line elements and SGP4',
  summary: 'Read a two-line orbit record and use the matching model to predict a state in its own coordinate frame.',
  outcome: 'Read a two-line element set (TLE), choose its prediction model and plan a reference check.',
  minutes: 14,
  markdown: true,
  prerequisites: ['spacecraft-between-ground-contacts', 'time-and-earth-orientation', 'propagation-methods'],
  intuition: 'A timetable was printed last week. How far can you trust it today? For an orbit prediction, check the date the numbers describe and how they were fitted.',
  figureAfter: 'Decode the epoch and units first',
  mainFigure: 'tle-digits',
  conceptFigures: { 'Read the archived Vanguard 1 record': 'vanguard-fields', 'Mean elements belong to the model that fitted them': 'model-time' },
  concepts: [
    { title: 'Decode the epoch and units first', text: math`An epoch is the time the fitted numbers describe. In a two-line element set (TLE), each field has a fixed position. Some fields save space by leaving out the decimal point. For eccentricity put it before all seven digits. The example 0012500 means 0.0012500.

Line 1 gives identifiers, the epoch as a two-digit year and a day of year with a fractional part, and a fitted drag term called BSTAR (B*). Line 2 gives inclination, right ascension of the ascending node (RAAN), eccentricity, argument of periapsis, mean anomaly and mean motion in revolutions per day. Check field widths, matching catalogue numbers and the check digit on each line. Save the original lines, source, epoch and retrieval time.` },
    { title: 'Read the archived Vanguard 1 record', text: 'Read the two lines below from top to bottom. The first five digits after the line number identify the same object on both lines. In the epoch, 00 means 2000. The rest counts days from 1 January, with day 1 starting at midnight.\n\nThe two rate terms describe how fast mean motion changes and how that rate itself changes, but the SGP4 prediction model ignores both. Ephemeris type is a code for the orbit model (zero in this record), and the set number labels this update for Vanguard 1.\n\nCelesTrak reports that the available five-digit catalogue numbers ran out on 11 July 2026. Newly catalogued objects have six-digit numbers starting at 100000. For those objects use formats such as CSV, JSON or XML. These mean elements still go with SGP4.' },
    { title: 'Mean elements belong to the model that fitted them', text: math`At 15 revolutions per day the mean cycle lasts 86,400 ÷ 15 = 5760 seconds. A station pass depends on the whole trajectory and the station location.

The fitted mean elements belong to the Simplified General Perturbations 4 model (SGP4). It selects the near-Earth or deep-space calculation. Putting these numbers straight into Kepler’s equation loses corrections built into the fit. Match the implementation and gravity constants to the reference, commonly WGS-72 for Vallado comparisons.

The output gives position and velocity in the true equator and mean equinox frame (TEME). Use a documented convention to change frames at the output time.` },
    { title: 'Separate algorithm benchmarks from prediction accuracy', text: math`First check the calculation against published SGP4 positions and velocities at matching times and settings. To judge real predictions, compare newer and older records with independent measurements at several times after the epoch. Manoeuvres and changes in air density can shift a prediction. A standard TLE gives no covariance, the table of uncertainties and how they vary together.` },
  ],
  examples: [{ title: 'Decode the Vanguard fields', text: 'The epoch 00179.78495062 means day 179 of 2000, with 0.78495062 of that day gone. The seven digits 1859667 mean eccentricity 0.1859667. In BSTAR, 28098-4 means 0.28098 × 10⁻⁴, or 0.000028098 in inverse Earth radii.' }, { title: 'Read two synthetic line-2 fields', text: 'An eccentricity field 0012500 decodes to 0.0012500. A mean motion of 15 rev/day suggests a timescale of 86400/15 = 5760 s (96 min). It is a diagnostic conversion of a mean element, with actual position and velocity determined by SGP4.' }],
  questions: [{ prompt: 'Read the inclination and mean motion from line 2 of the Vanguard record. What units go with each?', answer: 'The inclination is 34.2682°. The mean motion is 10.82419157 revolutions per day.' }, { prompt: 'A TEME vector and a vector in the Geocentric Celestial Reference Frame (GCRF) for the same date differ by kilometres. What check comes before concluding either orbit is inaccurate?', answer: 'Transform to a common frame with a documented, same-epoch transform. Also check time scale and units before interpreting the difference.' }],
  takeaways: 'Carry the element epoch, SGP4 version and TEME convention through to the validation record.',
  sources: [sources.tle, sources.tleFields, sources.gpFormats, sources.gp, sources.changes],
};

export const subsystems = {
  id: 'spacecraft-subsystems',
  title: 'Spacecraft subsystems and mission budgets',
  summary: 'Connect science observations to spacecraft resources and ground operations.',
  outcome: 'Trace an observing scenario into power, data, thermal and pointing demands.',
  minutes: 14,
  markdown: true,
  prerequisites: ['orbit-regimes'],
  intuition: 'Will the camera still have power on the dark side? Trace the jobs that use electricity, from pointing the camera to sending its pictures home.',
  figureAfter: 'Follow one observation through the spacecraft',
  conceptFigures: { 'Budget around the orbit timeline': 'dark-load' },
  concepts: [
    { title: 'Follow one observation through the spacecraft', text: math`The camera needs the bus to point it, power it, keep it cool and save its pictures with a time label. A radio link then sends them to Earth. At four million bits per second (4 Mbit/s) a six-minute contact carries 1440 Mbit. Eight bits make a byte, so this is 180 megabytes (MB) in decimal units.

Guidance chooses a direction. Sensors estimate attitude, the direction the spacecraft faces, and how fast it is turning. The controller commands devices called actuators to adjust that pointing. Orbit position and velocity alone cannot tell us where the camera faces. See [plant states in Guidance, Navigation & Control](#course/guidance-navigation-control/dynamic-plant-models).

Thrusters can change the orbit or help release angular momentum stored in spinning wheels. All these jobs compete for time, power and mass.` },
    { title: 'Budget around the orbit timeline', text: math`Power is how fast equipment uses energy. A load drawing 45 watts (W) for 32 minutes needs 45 × 32 ÷ 60 = 24 watt-hours (Wh). If we can discharge 80% of a battery and deliver 90% of what we draw, we need 24 ÷ (0.8 × 0.9) ≈ 33.33 Wh of installed capacity before adding a margin.

Mark sunlight, eclipse, observing and transmission on a timeline. Solar panels must power the craft and replace the charge. Check heaters, radiators and insulation against each interval. The structure must keep the camera aligned through launch and repeated heating and cooling.` },
    { title: 'Record what each operating mode needs', text: math`A mode is a set of jobs running together. For each mode list duration, power, data rate, actuator load and antenna direction. Check that a ground station is available. Test peak current and mode changes as well as total energy. An instrument imaging a wider strip can fill the recorder faster. Verify the timing, position and pointing that go with each image.` },
  ],
  examples: [{ title: 'Eclipse and downlink for a sampling orbit', text: 'A constant 45 W load for a 32 min eclipse consumes 86.4 kJ (24 Wh). At 80% allowable discharge and 90% delivery efficiency, nominal battery capacity must be at least 120 kJ (33.33 Wh) before ageing and other margin. A 6 min downlink at 4 Mbit/s net carries 1440 Mbit or 180 MB (decimal). Compare this with onboard backlog and the observation schedule.' }],
  lab: 'eclipse-reserve',
  labPrompt: 'Double the eclipse from 16 to 32 minutes. How far does the installed capacity mark rise compared with the energy delivered?',
  labModelNote: 'This sizing example uses a constant 45 W load, 80% allowable discharge and 90% delivery efficiency. It excludes ageing, extra allowances and the time needed to recharge.',
  questions: [{ prompt: 'Payload duty is 8 min per orbit at 5 Mbit/s. One 6 min downlink per orbit supplies 4 Mbit/s net. What happens to the backlog?', answer: 'Science data adds 2400 Mbit and downlink removes 1440 Mbit, so backlog grows by 960 Mbit (120 MB) per orbit. Add downlink capacity, reduce the generated load or compress the data.' }],
  takeaways: 'Test a spacecraft budget over its operating timeline and verify the interfaces that carry science data.',
  sources: [sources.spacecraft],
};

export const environment = {
  id: 'space-environment',
  title: 'Space environment and mission lifetime',
  summary: 'Identify which space conditions the spacecraft will face and use them to decide what its parts must withstand and how to test them.',
  outcome: 'Choose evidence for a civil spacecraft’s environmental operating limits.',
  minutes: 14,
  markdown: true,
  prerequisites: ['drag-and-radiation', 'spacecraft-subsystems'],
  intuition: 'A rechargeable lamp wears out after repeated use. How many cycles should a satellite battery survive?',
  figureAfter: 'Exposure depends on the orbit and vehicle',
  mainFigure: 'cycle-ruler',
  conceptFigures: { 'Distinguish two effects of radiation': 'radiation-effects', 'Turn hazards into quantities and tests': 'cycle-margin' },
  concepts: [
    { title: 'Exposure depends on the orbit and vehicle', text: math`Exposure counts what reaches a part over time. One eclipse every 96 minutes means 1440 ÷ 96 = 15 battery cycles a day if every lap includes an eclipse. The same schedule heats and cools the spacecraft repeatedly.

Shielding and orientation affect what reaches each part. In low orbit, individual oxygen atoms can damage exposed materials. Uneven electric charge can cause a discharge. Changes in air density also change drag and orbital lifetime.` },
    { title: 'Distinguish two effects of radiation', text: 'Radiation can gradually damage a part. The slow build-up is called total dose. A single particle can also upset a chip in an instant. This is a single-event effect. A part can pass a total-dose test and still need a way to recover after one upset.' },
    { title: 'Turn hazards into quantities and tests', text: math`A test needs both a level and a duration. Over 180 days our battery would see 2700 cycles. Choose an extra 20% for this example and test 3240 cycles. Set the temperature and how deeply to discharge it each time.

Test operating modes in a vacuum at the hottest and coldest expected temperatures. Estimate radiation behind the shielding and test individual particle effects separately. Check whether the equipment reports faults, restarts and can still do essential jobs after a failure.` },
    { title: 'Account for debris and end of mission', text: math`Track possible close approaches to debris and exchange predicted positions with their uncertainties. Plan disposal and passivation, the removal of stored energy, early. Solar activity changes drag. Record a range of plausible lifetimes and the assumptions behind them before quoting a disposal date.` },
  ],
  examples: [{ title: 'Battery cycle exposure', text: 'Assume one eclipse in each 96 min orbit for 180 days. The simplified bound is 180 × 1440/96 = 2700 eclipse cycles. An illustrative 1.2 cycle margin gives 3240 test cycles. A real test profile should represent depth of discharge and temperature, and an orbit-year analysis should check eclipse seasons.' }],
  questions: [{ prompt: 'A component passes total-dose testing. Which radiation impact needs separate evidence for safe recovery?', answer: 'Single-event effects. One particle can upset logic or trigger a reset, so test event susceptibility and verify recovery and fault containment separately.' }],
  takeaways: 'Document the environmental model, subsystem response and evidence at the levels the mission will face.',
  sources: [sources.spacecraft, sources.weather, sources.debris],
};
