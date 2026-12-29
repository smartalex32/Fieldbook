// Question IDs are scoped to their assessment. lessonId supplies the review link.
const question = (id, lessonId, prompt, choices, correct, explanation) =>
  ({ id, lessonId, prompt, choices, correct, explanation });

const checks = {
  'gravity-and-state': ['A 7000 km position and epoch arrive without a velocity. What can you calculate from that packet in the teaching model?',
    ['The orbital period from the position alone', 'The central acceleration at that position', 'The exact time to the next node'], 1, 'Position and Earth GM determine central acceleration. Orbital size and phase evolution also depend on initial velocity.'],
  'energy-and-momentum': ['What remains fixed for an elliptical two-body orbit?',
    ['The specific angular momentum vector', 'The velocity vector', 'The distance to the attracting focus'], 0, 'The central force exerts zero torque about the focus, so the angular momentum vector is constant even while radius and velocity change.'],
  'conic-trajectories': ['A non-radial two-body state has zero specific energy. What conic describes it?',
    ['Circle', 'Hyperbola', 'Parabola'], 2, 'The parabola is the zero-energy boundary between a bound ellipse and a positive-energy hyperbola.'],
  'classical-elements': ['A circular orbit is inclined by 40°. What phase describes its spacecraft position?',
    ['Argument of periapsis alone', 'RAAN alone', 'Argument of latitude measured from the ascending node'], 2, 'There is an ascending node and no unique periapsis. The node-to-position angle remains defined.'],
  'state-conversions': ['What happens to a perifocal position and velocity at a single epoch when mapping to inertial components?',
    ['Apply the same directed rotation to both', 'Rotate the position only', 'Rotate velocity through the inverse rotation'], 0, 'The basis map acts on both vectors because both are expressed in the same starting basis at the epoch.'],
  'orbital-time-of-flight': ['On an ellipse with e = 0.4, what anomaly grows linearly in time?',
    ['True anomaly', 'Mean anomaly', 'Eccentric anomaly'], 1, 'Mean anomaly grows with the constant mean motion. Kepler’s equation maps it to eccentric anomaly.'],
  'reference-frames': ['What extra term appears in a co-origin rotating-frame velocity transform?',
    ['The time derivative of the rotation acting on position', 'The time derivative of the rotation acting on velocity', 'The inverse rotation acting on the already rotated velocity'], 0, 'The product rule differentiates both factors. The additional term multiplies position by the time derivative of the frame rotation.'],
  'time-and-earth-orientation': ['Which scale drives the Earth rotation angle in the IERS chain?',
    ['TT', 'TAI', 'UT1'], 2, 'UT1 tracks Earth’s measured rotation. The other scales have separate uses for time tags and celestial models.'],
  'ground-tracks-and-visibility': ['The sub-satellite point does not cross a station, but elevation reaches 40°. With a 10° mask, what does the geometry show?',
    ['No access without a track crossing', 'Geometric access at that instant', 'A guaranteed successful downlink'], 1, 'A spacecraft may be above the mask while off the station’s zenith. A downlink needs additional evidence.'],
  'propagation-methods': ['What should stay fixed during an RK4 convergence check?',
    ['The number of integration steps', 'The residual, which must be identical at each step', 'Initial state, force model and comparison epochs'], 2, 'Changing step size while holding the physical problem fixed isolates numerical error.'],
  'oblateness-and-node-drift': ['Which orbit has positive first-order J2 node drift?',
    ['Circular at 82°', 'Circular at 98°', 'Polar at 90°'], 1, 'The rate is proportional to minus cosine of inclination. A 98° orbit is retrograde and the cosine is negative.'],
  'drag-and-radiation': ['Which velocity belongs in a simple drag model?',
    ['Velocity relative to the local atmosphere', 'Inertial vehicle velocity in every case', 'Speed of the Sun relative to Earth'], 0, 'Drag opposes motion through the gas, so subtract atmospheric motion before evaluating the force.'],
  'impulsive-manoeuvres': ['Where does a pure plane change occur?',
    ['At any point on Earth’s equator', 'Only at maximum speed', 'At a position shared by the two planes'], 2, 'An instantaneous change affects velocity at the same position, so both planes must contain the burn point.'],
  'orbit-regimes': ['A circular prograde orbit has a one-sidereal-day period and 12° inclination. Which statement is accurate?',
    ['It is geosynchronous with a moving ground point', 'It is automatically Sun synchronous', 'It is geostationary'], 0, 'The period is synchronous, but nonzero inclination produces latitude variation.'],
  'tle-and-sgp4': ['What is the native output frame of SGP4 for a TLE?',
    ['ITRF', 'TEME', 'GCRF'], 1, 'SGP4 returns TEME coordinates. Apply a documented epoch-dependent transform for other frames.'],
  'spacecraft-subsystems': ['Which evidence tests whether storage is sufficient?',
    ['Peak backlog across observation and downlink modes', 'Average power during eclipse only', 'The orbital period alone'], 0, 'Storage sizing requires the timeline of generated and downlinked data and the accumulated backlog.'],
  'space-environment': ['Which orbit input belongs in a battery cycling estimate?',
    ['Azimuth reference of a station', 'Eclipse duration and recurrence across seasons', 'The SGP4 checksum'], 1, 'Eclipse conditions drive battery use and depth of discharge. Estimate recurrence over the mission.'],
  'orbit-determination': ['Why can a single accurate range remain insufficient for a three-dimensional position?',
    ['Its value is independent of position', 'Range is always biased', 'Positions on a sphere about the station share the same range'], 2, 'Range along one line-of-sight magnitude leaves directions ambiguous without other geometry or prior information.'],
  'uncertainty-and-validation': ['What is the best next evidence after a fit agrees with the observations used to train it?',
    ['Report the fit residual as a forecast guarantee', 'Compare predictions with a held-out arc in matched frames', 'Reduce the stated covariance until it looks precise'], 1, 'A held-out arc tests extrapolation. Use reference uncertainty and matched time/frame conventions.'],
  'orekit-workflow': ['Which evidence verifies the data-free circular benchmark?',
    ['The printed UTC offset', 'Agreement with a station mask event', 'Quarter-period position and velocity compared with their analytical values'], 2, 'The benchmark uses a known synthetic orbit in GCRF. A station check needs independent EOP and geometry evidence.'],
};

export function withKnowledgeChecks(...lessons) {
  return lessons.map(lesson => lesson.intro ? lesson : ({
    ...lesson,
    illustration: Boolean(lesson.figureAfter),
    knowledgeCheck: {
      id: lesson.id + '-check',
      title: 'Check your understanding',
      questions: [question('concept', lesson.id, ...checks[lesson.id])],
    },
  }));
}

const assessment = (id, title, questions) => ({
  id, title, questions,
  description: 'Combine results from the unit. The score reflects these closed questions.',
});

export const gravityAssessment = assessment('gravity-assessment', 'Apply the central-force model', [
  question('energy', 'energy-and-momentum', 'At 7000 km radius the craft moves exactly sideways at 8.0 km/s with no radial speed. What is the specific energy (Earth GM ≈ 3.986 × 10¹⁴ m³/s²)?',
    ['−56.94 MJ/kg', '−24.94 MJ/kg', '+32.00 MJ/kg'], 1, 'Kinetic energy per mass is 32 MJ/kg. Add the potential of −56.94 MJ/kg. The resulting orbit is bound.'),
  question('apsis', 'conic-trajectories', 'At 7000 km radius the craft moves exactly sideways at 8.0 km/s with no radial speed. Where on the resulting ellipse is the spacecraft?',
    ['At apoapsis', 'At quadrature', 'At periapsis'], 2, 'The radial speed is zero and transverse speed exceeds the 7.546 km/s circular value. At this apsis the radial distance will start increasing.'),
  question('units', 'gravity-and-state', 'To propagate that state using Earth GM in m³/s², which input packet is ready?',
    ['Inertial position in m and velocity in m/s with a named epoch and frame', 'An altitude of 7000 km and speed of 8 km/s', 'A position in kilometres, labelled Earth-centred'], 0, 'The differential equations use both vectors in matching units and a stated frame.'),
]);

export const elementsAssessment = assessment('elements-assessment', 'Reconstruct position from elements', [
  question('phase', 'classical-elements', 'For a circular inclined orbit with conventional ω = 40° and ν = 70°, which quantity locates the spacecraft from the ascending node?',
    ['70° intrinsic true anomaly', '40° RAAN', '110° argument of latitude'], 2, 'In a circle, the arbitrary two-angle split combines to u = 110°.'),
  question('node-vector', 'state-conversions', 'For i = 90°, Ω = 90° and u = 0°, which inertial direction is the position along?',
    ['+y', '+z', '−x'], 0, 'At u = 0° the point is on the ascending node and Ω = 90° rotates +x to +y.'),
  question('quarter', 'orbital-time-of-flight', 'Starting at the ascending node, where is the same circular polar satellite after one quarter of its period?',
    ['−z', '+z', '−y'], 1, 'Circular phase advances 90°. The orbit goes north at the ascending node, reaching +z.'),
]);

export const earthAssessment = assessment('earth-geometry-assessment', 'Predict a station view', [
  question('sign', 'reference-frames', 'An initially aligned Earth turns east by 24° while the spacecraft completes one inertial circle. Which longitude shift occurs?',
    ['24° east', '24° west', 'Zero'], 1, 'Apply the component rotation of −24° to the repeated inertial position.'),
  question('epoch', 'time-and-earth-orientation', 'For a dated, precise version of that prediction, which input links the UTC record to rotation?',
    ['A covered UT1−UTC series', 'Spacecraft mass', 'The ascending-node elevation mask'], 0, 'UT1−UTC is part of Earth orientation data and lets the calculation find the appropriate rotation phase.'),
  question('mask', 'ground-tracks-and-visibility', 'At the same epoch station-relative horizontal distance is 600 km and up is 600 km. Which access result follows for a 30° mask?',
    ['Below mask at 30°', 'No access without a sub-satellite crossing', 'Above mask at 45°'], 2, 'atan2(600,600) is 45°, giving geometric access.'),
]);

export const dynamicsAssessment = assessment('dynamics-assessment', 'Explain differences between predictions', [
  question('solver', 'propagation-methods', 'An RK4 model and Kepler model started from the same state agree increasingly well when the step is halved. What evidence does that provide?',
    ['Operational validation of all forces', 'A bound on all future tracking errors', 'Numerical convergence in the shared two-body model'], 2, 'Both are solving the same physics, so the experiment checks the numerical solution.'),
  question('drift', 'oblateness-and-node-drift', 'Adding J2 to a non-equatorial prograde orbit gives which expected mean node drift?',
    ['Eastward', 'Westward', 'Zero for all inclinations'], 1, 'The first-order nodal rate has the sign of −cos i.'),
  question('force', 'drag-and-radiation', 'At the same geometry, the estimated density rises and the drag contribution changes. How would you separate this effect from step-size error?',
    ['Run paired density cases and verify each under step refinement', 'Change solver and density together', 'Use smaller tolerance as a replacement for a density input'], 0, 'Each comparison isolates one input, so persistent separation has a clear physical interpretation within the model.'),
]);

export const designAssessment = assessment('orbit-design-assessment', 'Select and change a science orbit', [
  question('lighting', 'orbit-regimes', 'A mission needs nearly consistent lighting at an equator crossing over many months. Which orbit would you analyse first?',
    ['Any low-inclination circular orbit', 'Sun-synchronous', 'Any one-sidereal-day orbit'], 1, 'Matching mean nodal motion to the mean Sun controls the mean local solar time of the crossing.'),
  question('plane', 'impulsive-manoeuvres', 'If a separate 10° plane change is necessary and both apsides lie on the common line, where is it cheaper for an ellipse?',
    ['Apoapsis', 'Periapsis', 'Both cost the same'], 0, 'The speed is lower at apoapsis, and pure plane-change cost is proportional to speed.'),
  question('arrival', 'impulsive-manoeuvres', 'When an ideal outward Hohmann transfer reaches the outer circle, which burn circularises it?',
    ['Retrograde impulse', 'Out-of-plane impulse', 'Prograde impulse'], 2, 'The transfer speed at the far apsis is below the local circular speed, so add tangential speed.'),
]);

export const operationsAssessment = assessment('spacecraft-operations-assessment', 'Plan access, data and resilience', [
  question('input', 'tle-and-sgp4', 'A preliminary contact estimate starts with a current TLE. Which workflow preserves the model and frame conventions?',
    ['SGP4 to TEME, then a timed frame conversion for station geometry', 'TLE angles straight to ITRF', 'Kepler propagation of the raw fields into GCRF'], 0, 'The TLE and SGP4 are paired. TEME needs a timed conversion before computing terrestrial access.'),
  question('contact', 'spacecraft-subsystems', 'A usable contact is 5 min at a constant 8 Mbit/s net. How much data can be offloaded?',
    ['40 Mbit', '4800 Mbit', '2400 Mbit'], 2, 'Five minutes is 300 seconds. Multiply by 8 Mbit/s to get 2400 Mbit.'),
  question('density', 'space-environment', 'At the start of the planned 5 min, 8 Mbit/s contact, 2400 Mbit is still waiting to be sent. After a solar storm, updated tracking supports only 4 min of usable time. What should the team plan for?',
    ['No backlog, because the downlink bitrate has not changed', '480 Mbit of backlog and a revised schedule with an access uncertainty margin', '1920 Mbit of backlog and the original schedule'], 1, 'Four minutes carries 1920 Mbit at the same net rate, leaving 480 Mbit. Updated tracking and access uncertainty should inform the revised schedule.'),
]);

export const evidenceAssessment = assessment('orbit-evidence-assessment', 'Evaluate an orbit solution', [
  question('weights', 'orbit-determination', 'Two independent range observations of comparable geometry have 5 m and 20 m standard deviations. What is their inverse-variance weight ratio, more precise over less precise?',
    ['4', '16', '1'], 1, 'The inverse-square ratio is (20/5)² = 16.'),
  question('holdout', 'uncertainty-and-validation', 'Which result helps assess whether an estimated covariance represents forecast uncertainty?',
    ['Held-out errors in matched frames are compared to intervals across forecast spans', 'Its entries have small magnitudes', 'The estimator ran without errors'], 0, 'Observed coverage and independent forecast errors provide evidence about the uncertainty model.'),
  question('benchmark', 'orekit-workflow', 'The two-body benchmark matches an analytical reference. What should happen before using the software for high-precision station access?',
    ['Use the same radius and ignore dated Earth orientation', 'Reduce the two-body integrator tolerance alone', 'Configure dated orientation and station data and validate predictions for the intended geometry'], 2, 'The simple benchmark verifies part of the workflow. Physical and data-model tests must cover the new use.'),
]);

export const capstone = {
  id: 'civil-science-orbit-capstone',
  title: 'Build an orbit evidence brief for a coastal science mission',
  description: 'Use the labs and an analytical or Orekit replay to review a synthetic observation plan. The score covers the closed questions. Assess the brief with the criteria below.',
  task: [
    'A coastal mapper starts at the ascending node of a circular orbit 600 km above the 6378.137 km reference sphere. Initial inclination is 98°, RAAN is 0°, and the reference meridian is aligned with inertial +x at elapsed time zero. Use an equatorial station at longitude 0° and a 10° elevation mask. The sensor produces 3 Mbit/s for 4 min per orbit and the net downlink is 5 Mbit/s. A baseline eclipse is 32 min at 45 W.',
    'Record the inertial state, units, frame and time origin. Use the spherical two-body access lab with 600 km altitude, 98° inclination and the stated station to report the two-orbit access windows, including a window clipped by the run boundary. Compare 10° and 30° elevation masks using the event readout in seconds. Estimate J2 node drift separately as a first-order correction. Balance data and eclipse energy and explain where the estimates could fail for a real station.',
    'Run the propagation comparison with two step sizes and the perturbation lab with J2 only, then with drag only. Record the different initial radius of the perturbation fixture. State what each comparison isolates. Use the Orekit check or an independent analytical calculation as a limiting benchmark. Propose an observation fit and held-out validation, with a reproducible ledger of input provenance, time, force options and acceptance thresholds tied to access time and delivered data.',
  ].join('\n\n'),
  criteria: [
    'Initial state uses right-handed Earth-centred inertial position and velocity, SI, a declared relative time origin and a clear rotation convention.',
    'Period is near 96.7 min and first-order J2 node drift is about +1.01°/day. In the spherical fixture the sole window at both masks starts at t = 0 by clipping. It ends near 252 s at 10° and 122 s at 30°.',
    'Data bookkeeping shows 1,440 Mbit generated in two orbits. The two masks allow at most about 1,261 and 611 Mbit, leaving at least about 179 and 829 Mbit respectively. Explain how data availability during the initial pass affects the bound. Eclipse load is 86.4 kJ (24 Wh) before capacity margin.',
    'Paired numerical and force experiments declare settings, use common epochs within each comparison, and distinguish a synthetic benchmark from physical validation.',
    'The validation plan names usable observations, model provenance, held-out data, covariance conventions, forecast horizon and explicit mission acceptance thresholds.',
  ],
  questions: [
    question('clock', 'time-and-earth-orientation', 'For a dated Earth-fixed prediction, which change adds the correct rotation input?',
      ['Replace the gravitational parameter with a time offset', 'Keep the arbitrary prime-meridian alignment for all dates', 'Use covered UT1 and EOP in a dated transform'], 2, 'The synthetic t = 0 alignment is an illustrative initial condition. Dated access uses measured Earth orientation.'),
    question('data', 'spacecraft-subsystems', 'What usable link duration per orbit is needed to downlink 720 Mbit at 5 Mbit/s net?',
      ['72 s', '144 s', '216 s'], 1, 'Divide data size by the net link rate. More contact capacity may be needed to recover from outages.'),
    question('drift', 'oblateness-and-node-drift', 'Which sign is expected for the mean node drift at 98° under positive Earth J2?',
      ['Positive', 'Negative', 'Zero'], 0, 'The negative cosine of the retrograde inclination gives a positive rate.'),
    question('comparison', 'propagation-methods', 'When changing integration step, which result should remain the same in the converged limit?',
      ['The total number of internal integration steps', 'The exact floating-point bit pattern at all steps', 'The prediction at the common epoch under the same model'], 2, 'The converged trajectory solves the same initial value problem.'),
    question('fit', 'uncertainty-and-validation', 'What evidence best supports an access-time error bound?',
      ['Independent pass times, with station and reference uncertainty, over the intended forecast spans', 'Residuals from only the fitted observations', 'An invariant check on a two-body trajectory alone'], 0, 'Independent evidence tests the time prediction across relevant use conditions.'),
  ],
};
