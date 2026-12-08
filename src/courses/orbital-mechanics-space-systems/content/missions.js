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
  figureAfter: 'Connect two coplanar circles',
  concepts: [
    { title: 'Connect two coplanar circles', text: math`An impulse changes velocity at essentially fixed position. A **Hohmann transfer** uses the half ellipse tangent to the initial and final circular orbits. For radii $r_1,r_2$, use $a_t=(r_1+r_2)/2$. At each radius subtract the initial speed for that burn from the desired tangential speed. Compute circular and transfer speeds from vis-viva. An outward transfer requires two prograde burns under these assumptions. Transfer time is $\pi\sqrt{a_t^3/\mu}$.` },
    { title: 'Plane changes are vector differences', text: math`At a line shared by the two planes, a pure plane rotation holds the radial velocity component fixed and rotates only the transverse component. Its cost is $2v_\perp\sin(\delta/2)$, where $v_\perp$ is the speed perpendicular to the current radius and $\delta$ is the angle between the two plane normals. At an apsis or on a circular orbit, the radial velocity is zero and $v_\perp$ equals total speed. For both a speed and direction change, use $\Delta v=\sqrt{v_1^2+v_2^2-2v_1v_2\cos\theta}$, where $\theta$ is the angle between the initial and final velocity vectors. For a pure plane change, a slower shared point lowers cost.` },
    { title: 'Bound the transfer problem before using a formula', text: 'Hohmann assumes instantaneous burns and two circular, coplanar orbits. A finite burn requires acceleration, attitude and mass evolution. A Lambert problem instead specifies two positions and a flight time and asks for compatible conic arcs. Check mission time and pointing constraints separately from velocity cost.' },
  ],
  examples: [{ title: 'Raise a science satellite from 7000 to 9000 km radius', text: math`Here $a_t=8000$ km and coast time is about 3561 s. Departure circular and transfer speeds are 7.546 and 8.004 km/s. Arrival transfer and circular speeds are 6.225 and 6.655 km/s. The burns cost about 0.458 and 0.430 km/s, about 0.888 km/s in total.` }],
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
  concepts: [
    { title: 'Compare low, medium and high-altitude views', text: 'Low Earth orbit (LEO) offers shorter range for Earth imaging and downlink but gives brief passes at fixed stations and can require drag modelling. Medium Earth orbit (MEO), used for civil satellite navigation, trades larger coverage per spacecraft against range and environment. In a highly elliptic orbit, a spacecraft spends more time near the far end. Compare usable coverage, lighting, sensor resolution, communications and radiation exposure across candidate geometries.' },
    { title: 'Geostationary adds geometry to synchronism', text: math`A one-sidereal-day **geosynchronous** orbit has a period of about 86164 s. An ideal **geostationary** (GEO) orbit is also circular, equatorial and prograde. Its ground point is fixed in the uniform-spin model. Inclination introduces north–south motion and eccentricity introduces east–west variation. GEO supports continuous regional meteorology at long range, with low elevation towards polar regions. Real missions allocate station-keeping effort.` },
    { title: 'Sun synchronism controls the lighting schedule', text: math`A **Sun-synchronous orbit** (SSO) uses an eastward mean nodal precession of about $360^\circ/365.2422\,\mathrm{d}\approx0.9856^\circ/\mathrm{d}$ to keep nearly constant mean local solar time at an ascending or descending equator crossing. Earth’s positive $J_2$ drives the required direction for a slightly retrograde orbit. A repeat ground track also requires a commensurability between orbital and Earth rotation cycles, including nodal drift. Sun synchronism alone gives no exact repeat cadence.` },
  ],
  examples: [{ title: 'Size a geostationary orbit', text: math`Set the two-body period to 86164 s. Then $a=[\mu(T/(2\pi))^2]^{1/3}\approx42164$ km from Earth’s centre. Subtract 6378.137 km to get roughly 35,786 km equatorial altitude.` }, { title: 'Select a coastal observing orbit', text: 'A coastal survey needs a short imaging range and comparable sunlight between visits. Compare a candidate low Sun-synchronous orbit with a geostationary platform. Start with the low Sun-synchronous orbit for the shorter range and consistent local solar time. Then test revisit against the chosen coastline and instrument swath, because Sun synchronism alone does not establish revisit. A weather desk that needs nearly continuous wide-region imagery could favour the geostationary platform if the resolution and viewing geometry meet its needs.' }],
  questions: [{ prompt: 'What initial inclination would you try for a circular 7000 km radius Sun-synchronous orbit in the J2 rate model?', answer: math`Use $\cos i=-0.9856/7.195\approx-0.1370$, where 7.195°/day is the magnitude of the rate prefactor. This gives $i\approx97.9^\circ$. Verify local solar time and revisit with a force and frame model suited to the mission.` }],
  takeaways: 'Match the orbit to the observing requirement. Revisit, lighting and station passes involve different geometry.',
  sources: [sources.esa, sources.parameters, sources.j2],
};

export const tle = {
  id: 'tle-and-sgp4',
  title: 'Two-line elements and SGP4',
  summary: 'Read a two-line orbit record and use the matching model to predict a state in its own coordinate frame.',
  outcome: 'Identify TLE metadata, pair it with the right propagator and plan reference comparisons.',
  minutes: 14,
  markdown: true,
  prerequisites: ['spacecraft-between-ground-contacts', 'time-and-earth-orientation', 'propagation-methods'],
  concepts: [
    { title: 'Decode the epoch and units first', text: 'A **two-line element set** (TLE) has fixed-width fields. Line 1 carries identifiers, an epoch as a two-digit year and fractional day of year, and the B* (BSTAR) model term. Line 2 gives inclination, RAAN, eccentricity with an implied leading decimal, argument of periapsis, mean anomaly, and mean motion in revolutions per day. Validate field widths, matching catalogue IDs and checksums. Keep both raw lines, source, epoch and retrieval time. B* is an SGP4 parameter influenced by fit and drag modelling.' },
    { title: 'Mean elements belong to the model that fitted them', text: 'The TLE element set is adjusted for the Simplified General Perturbations model, SGP4, which selects near-Earth or deep-space behaviour as appropriate. Generic Keplerian propagation of the six fields loses model-specific mappings and perturbations. Use the associated implementation and gravity constants, commonly WGS-72 for Vallado reference comparisons. The output is Cartesian in TEME, the true equator and mean equinox frame. Transform TEME to the desired frame at the output epoch using a documented convention.' },
    { title: 'Separate algorithm benchmarks from prediction accuracy', text: 'First verify the implementation against published SGP4 Cartesian test vectors, at matched times and settings. To assess prediction quality for a civil application, compare fresh and older elements against independent ephemerides or measurements across the relevant lead times. A newer issue can move the predicted path, especially after manoeuvres or density changes. A standard TLE carries no orbit covariance.' },
  ],
  examples: [{ title: 'Read two synthetic line-2 fields', text: 'An eccentricity field 0012500 decodes to 0.0012500. A mean motion of 15 rev/day suggests a timescale of 86400/15 = 5760 s (96 min). It is a diagnostic conversion of a mean element, with actual position and velocity determined by SGP4.' }],
  questions: [{ prompt: 'A TEME vector and a GCRF vector for the same date differ by kilometres. What check comes before concluding either orbit is inaccurate?', answer: 'Transform to a common frame with a documented, same-epoch transform. Also check time scale and units before interpreting the difference.' }],
  takeaways: 'Carry the element epoch, SGP4 version and TEME convention through to the validation record.',
  sources: [sources.tle, sources.gp, sources.changes],
};

export const subsystems = {
  id: 'spacecraft-subsystems',
  title: 'Spacecraft subsystems and mission budgets',
  summary: 'Connect science observations to spacecraft resources and ground operations.',
  outcome: 'Trace an observing scenario into power, data, thermal and pointing demands.',
  minutes: 14,
  markdown: true,
  prerequisites: ['orbit-regimes'],
  figureAfter: 'Follow one observation through the spacecraft',
  concepts: [
    { title: 'Follow one observation through the spacecraft', text: 'The payload makes the science measurement. The spacecraft bus provides power, pointing, thermal control, structural support, computing and communications. Attitude determination estimates body orientation from sensors, and control maintains the requested attitude with actuators. Guidance plans the commanded orientation or path. An orbit estimate might give inertial position and velocity at 12:00 in a declared time scale. An attitude controller at its next sample instead uses body orientation and angular rate to command an actuator. See [plant states in Guidance, Navigation & Control](#course/guidance-navigation-control/dynamic-plant-models). Propulsion can change the orbit or support momentum unloading where the design calls for it. These functions compete for pointing time, mass, power and data capacity.' },
    { title: 'Budget around the orbit timeline', text: 'Work through sunlight, eclipse, payload duty and downlink intervals. Arrays generate energy in illumination and batteries bridge deficits. Thermal design uses heaters, radiators, insulation and operating limits to keep temperatures within range. Onboard processing, storage and timekeeping preserve science records until downlink. Structures keep the payload aligned through launch loads and thermal cycles.' },
    { title: 'Record what each operating mode needs', text: 'Use a mode table with power, data rate, actuator loads, and duration. Include antenna direction and the availability of the ground network. Track both peak current and total energy, and test mode transitions alongside steady operation. A wide-swath instrument may require storage and contact capacity that a narrow-swath instrument avoids. The delivered product also depends on calibrated timing, position and pointing.' },
  ],
  examples: [{ title: 'Eclipse and downlink for a sampling orbit', text: 'A constant 45 W load for a 32 min eclipse consumes 86.4 kJ (24 Wh). At 80% allowable discharge and 90% delivery efficiency, nominal battery capacity must be at least 120 kJ (33.3 Wh) before ageing and other margin. A 6 min downlink at 4 Mbit/s net carries 1440 Mbit or 180 MB (decimal). Compare this with onboard backlog and the observation schedule.' }],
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
  concepts: [
    { title: 'Exposure depends on the orbit and vehicle', text: 'Repeated eclipse changes thermal loads and battery cycling. Trapped particles, solar events and cosmic rays can accumulate dose or trigger single-event faults. Atomic oxygen in LEO attacks susceptible materials. Charging can build differential potentials and cause discharges. Thermospheric conditions shift drag and orbital lifetime. The radiation and thermal environment also depend on shielding, geometry and attitude.' },
    { title: 'Turn hazards into quantities and tests', text: 'Use dose behind shielding, particle spectra for single-event assessment, thermal hot and cold cases, and drag envelopes for lifetime and access planning. Specify the environment model, exposure period, design margins and supporting tests. Thermal-vacuum tests exercise temperatures and modes together. Radiation testing, reset recovery, fault telemetry and degraded operating modes address different failure paths.' },
    { title: 'Account for debris and end of mission', text: 'Use an appropriate debris environment and civil conjunction process, backed by useful ephemeris and uncertainty exchanges. Plan for passivation (removing stored energy) and disposal early. Solar activity and drag uncertainty affect lifetime and predictions. Record assumptions and mission context rather than inferring a guaranteed disposal date from an isolated trajectory.' },
  ],
  examples: [{ title: 'Battery cycle exposure', text: 'Assume one eclipse in each 96 min orbit for 180 days. The simplified bound is 180 × 1440/96 = 2700 eclipse cycles. An illustrative 1.2 cycle margin gives 3240 test cycles. A real test profile should represent depth of discharge and temperature, and an orbit-year analysis should check eclipse seasons.' }],
  questions: [{ prompt: 'A component passes total-dose testing. Which radiation impact needs separate evidence for safe recovery?', answer: 'Single-event effects. One particle can upset logic or trigger a reset, so test event susceptibility and verify recovery and fault containment separately.' }],
  takeaways: 'Document the environmental model, subsystem response and evidence at the levels the mission will face.',
  sources: [sources.spacecraft, sources.weather, sources.debris],
};
