function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

function lessonCheck(lessonId, prompt, choices, correct, explanation) {
  return {
    id: lessonId + '-knowledge-check',
    title: 'Check your understanding',
    questions: [item('reasoning', lessonId, prompt, choices, correct, explanation)],
  };
}

export const lessonChecks = {
  'units-and-dimensions': lessonCheck('units-and-dimensions',
    'An intake length is 2.40 m and a drawing dimension is 35 cm. What is their total length?',
    ['2.435 m', '2.75 m', '37.4 m'], 1,
    'Convert 35 cm to 0.35 m before adding it to 2.40 m.'),
  'forces-and-friction': lessonCheck('forces-and-friction',
    'A crate stays still under an 18 N horizontal pull. The largest possible static friction is 30 N. What horizontal friction acts?',
    ['30 N opposite the pull', '12 N in the direction of the pull', '18 N opposite the pull'], 2,
    'Static friction adjusts to balance the pull up to its limit. The larger number is the limit.'),
  'rigid-body-rotation': lessonCheck('rigid-body-rotation',
    'A 40 N force acts at the end of a 0.5 m arm and points exactly through the pivot. What torque does it produce about the pivot?',
    ['0 N·m', '20 N·m', '80 N·m'], 0,
    'The perpendicular distance from the pivot to the force line of action is zero.'),
  'pressure-and-buoyancy': lessonCheck('pressure-and-buoyancy',
    'Two pressure sensors sit at depths of 1 m and 3 m in still water with uniform density. How do their gauge pressures relative to the surface compare?',
    ['The deeper sensor reads three times the gauge pressure', 'The sensors read the same gauge pressure', 'The deeper sensor reads nine times the gauge pressure'], 0,
    'Gauge pressure relative to the surface is density times gravitational acceleration times depth.'),
  'first-law-and-processes': lessonCheck('first-law-and-processes',
    'A closed system at rest takes in 160 J of heat and performs 60 J of work, with negligible change in kinetic and potential energy. What is its internal energy change?',
    ['+220 J', '−100 J', '+100 J'], 2,
    'For heat entering and work by the system both positive, subtract work from heat.'),
  'thermal-transients': lessonCheck('thermal-transients',
    'The thermal resistance and power stay constant while a sensor’s lumped heat capacity doubles. What changes?',
    ['The steady rise and time constant both double', 'The time constant doubles and the steady rise stays the same', 'The steady rise doubles and the time constant stays the same'], 1,
    'The time constant is resistance times heat capacity. The steady rise is power times resistance.'),
  'waves-and-phase': lessonCheck('waves-and-phase',
    'A travelling wave advances at 4 m/s and adjacent crests are 2 m apart. What is its frequency?',
    ['2 Hz', '0.5 Hz', '8 Hz'], 0,
    'Two metres pass in half a second at 4 m/s, so two cycles pass each second.'),
  'verify-and-measure': lessonCheck('verify-and-measure',
    'A model stops changing as the step size shrinks but misses the measured temperature rise. What does that result support?',
    ['The model is accurate because the steps converge', 'The measurement must be wrong', 'The step refinement supports numerical convergence, and the measured discrepancy still needs investigation'], 2,
    'The step study tests the numerical solution. Comparison with an experiment tests whether the model represents the system within its intended use.'),
};

export const checks = {
  measurement: {
    id: 'measurement-and-motion-check',
    title: 'Check a measurement and a motion model',
    questions: [
      item('speed-conversion', 'units-and-dimensions', 'A cart travels 150 mm in 0.50 s along +x. What is its average velocity in SI?',
        ['+0.075 m/s', '+0.30 m/s', '+300 m/s'], 1,
        '150 mm is 0.150 m. Divide signed displacement by 0.50 s to get +0.30 m/s.'),
      item('peak-condition', 'projectile-trajectories', 'At the top of a short gravity-only trajectory, what is true with +y upward?',
        ['Vertical velocity and acceleration are zero.', 'Vertical acceleration is zero while vertical velocity is negative.', 'Vertical velocity is zero while vertical acceleration is −g.'], 2,
        'Gravity continues at the peak, where the vertical velocity changes sign.'),
    ],
  },
  forces: {
    id: 'forces-and-balances-check',
    title: 'Check force and energy budgets',
    questions: [
      item('static-work', 'work-energy-power', 'A 30 N pull does not move a crate on a level deck. What is the horizontal friction magnitude and work done by the pull?',
        ['30 N and 0 J', '0 N and 0 J', '30 N and 30 J'], 0,
        'Friction balances the pull while the crate stays at rest. Work is force integrated over displacement, which is zero.'),
      item('collision-ledger', 'impulse-and-collisions', 'Two equal carts collide at restitution 0, with one initially at rest. The external impulse is negligible. What is retained?',
        ['Half the momentum and all the kinetic energy.', 'All the momentum and half the kinetic energy.', 'All the momentum and all the kinetic energy.'], 1,
        'The pair leaves at half the initial speed with twice the mass. Momentum is unchanged and the quadratic energy scales to half.'),
    ],
  },
  rotation: {
    id: 'rotation-and-vibration-check',
    title: 'Check load arms and drive response',
    questions: [
      item('arm-scaling', 'rigid-body-rotation', 'A fixed perpendicular force and a point mass both move to twice their original distances from a pivot. How do their torque and inertia contributions scale?',
        ['Torque doubles and inertia doubles.', 'Torque quadruples and inertia doubles.', 'Torque doubles and inertia quadruples.'], 2,
        'Torque is force times perpendicular distance. Point-mass inertia is mass times radius squared.'),
      item('mode-decay', 'oscillator-response', 'A drive is at the undamped frequency. Which two changes follow from increasing viscous damping from ratio 0.10 to 0.25?',
        ['Lower steady gain and faster decay of the free envelope.', 'Higher steady gain and faster decay of the free envelope.', 'Lower steady gain and slower decay of the free envelope.'], 0,
        'Gain there is 1/(2ζ) and the free envelope decays as exp(−ζωₙt).'),
    ],
  },
  fluids: {
    id: 'fluids-check',
    title: 'Check intake flow and regime',
    questions: [
      item('reducer', 'continuity-and-bernoulli', 'A horizontal reducer halves the diameter in a steady incompressible flow. How does downstream speed and ideal pressure change?',
        ['Speed doubles and pressure falls.', 'Speed quadruples and pressure falls.', 'Speed quadruples and pressure rises.'], 1,
        'Area decreases by four. The higher speed raises kinetic head, leaving less pressure head at equal elevation.'),
      item('similarity', 'flow-similarity-and-cfd', 'A same-fluid half-diameter test should match the pipe Reynolds number. Which test speed is required?',
        ['Half the original speed.', 'The same as the original speed.', 'Twice the original speed.'], 2,
        'For the same fluid, Reynolds number is proportional to speed times diameter.'),
    ],
  },
  thermodynamics: {
    id: 'thermodynamics-check',
    title: 'Check energy transfer and cycle limits',
    questions: [
      item('sealed-heating', 'first-law-and-processes', 'A rigid, sealed dilute gas warms from 300 K to 330 K with heat input only. What happens?',
        ['Pressure rises by 10% and boundary work is zero.', 'Pressure is unchanged and work equals heat input.', 'Pressure rises by 30% and boundary work is negative.'], 0,
        'The pressure ratio equals 330/300 at fixed volume and gas amount. A rigid boundary does no pressure–volume work.'),
      item('refrigerator-accounting', 'entropy-and-machines', 'A refrigerator absorbs 60 J and uses 20 J of work per cycle. What are its cooling COP and rejected heat?',
        ['COP 4 and rejected heat 60 J.', 'COP 3 and rejected heat 80 J.', 'COP 3 and rejected heat 40 J.'], 1,
        'Cooling COP is 60/20. Cyclic energy balance requires the hot side to receive both the extracted heat and input work.'),
    ],
  },
  heat: {
    id: 'heat-transfer-check',
    title: 'Check temperature limits and exchanger duty',
    questions: [
      item('thermal-change', 'thermal-transients', 'At constant power and heat capacity, what happens when the total thermal resistance of a one-node enclosure halves?',
        ['The final temperature rise halves and the time constant doubles.', 'The final rise stays fixed and the time constant halves.', 'The final rise and time constant both halve.'], 2,
        'The final rise is PRθ and the time constant is RθCθ. They scale with resistance in this case.'),
      item('exchange-bound', 'heat-exchangers', 'Two streams enter at 40 °C and 20 °C with capacity rates 30 and 50 W/K. What is the passive exchanger’s maximum duty?',
        ['600 W', '1,000 W', '1,600 W'], 0,
        'The smaller stream capacity rate sets the bound, so multiply 30 W/K by the 20 K inlet difference.'),
    ],
  },
  waves: {
    id: 'wave-physics-check',
    title: 'Check propagation and wave boundaries',
    questions: [
      item('path-phase', 'interference-and-modes', 'Equal coherent sound sources emit in phase. At 500 Hz and 340 m/s, which path difference gives the first cancellation?',
        ['0.17 m', '0.34 m', '0.68 m'], 1,
        'The wavelength is 340/500 = 0.68 m, and equal amplitudes cancel when the paths differ by half a wavelength.'),
      item('frequency-through-window', 'fields-light-and-optics', 'A monochromatic beam enters stationary glass from air. What changes inside the glass?',
        ['Frequency falls and photon energy falls.', 'Wavelength stays fixed and frequency falls.', 'Wavelength falls and frequency stays fixed.'], 2,
        'The boundary preserves frequency. Lower phase speed in glass means a shorter wavelength, with the same photon energy.'),
    ],
  },
  evidence: {
    id: 'engineering-evidence-check',
    title: 'Check the model and its evidence',
    questions: [
      item('tank-closure', 'balance-and-closure', 'Water accumulates at 0.050 kg/s in a tank. Which additional information converts this directly to a rate of volume rise?',
        ['Water density for the operating conditions.', 'The pressure sensor’s display resolution.', 'The total thermal resistance of the tank.'], 0,
        'For fixed density, divide mass accumulation rate by density to get volumetric accumulation rate in m³/s.'),
      item('verification', 'verify-and-measure', 'Pressure drop stabilises with three refined meshes. What does this establish by itself?',
        ['That pressure measurement uncertainty is negligible.', 'Evidence of numerical convergence for the chosen quantity.', 'That the flow model represents the physical intake.'], 1,
        'Mesh refinement probes discretisation. A separate experiment or other appropriate real-world evidence addresses physical agreement.'),
    ],
  },
};

export const capstone = {
  id: 'cedar-station-physics-project',
  title: 'Cedar Research Station design review',
  description: 'Screen two synthetic station designs and give the field team a reproducible comparison plan.',
  task: `Use the common operating conditions and candidate values in [Screen Cedar Research Station design options](#course/physics-for-engineers/station-design-review). Work in a spreadsheet, notebook or by hand. Submit a table with both candidates, intermediate results, units, margins and one recommendation.

1. Compute drag force and moment, intake outlet speed and absolute pressure, vapour pressure margin, temperature after 20 minutes and housing pressure difference. Apply every stated threshold at the given operating point. Explain what you would measure before treating the calculation as a field result.
2. Candidate B intake pressure drops measured on a comparison rig are 10.5, 10.7 and 10.9 kPa. Treat them as independent repeats. A calibration report contributes an independent standard uncertainty of 0.15 kPa to the mean. Calculate the mean, its combined standard uncertainty and the illustrative expanded interval using coverage factor 2. For this comparison treat the calculated pressure drop as a point prediction, then identify model contributions a real uncertainty budget would need.
3. Plan an acoustic check at 4 m and 8 m for a stationary source. Predict the 8 m level relative to 4 m with a synthetic extra path loss of 0.10 dB/m. Specify microphone placement, how to check background and reflections, and the data needed to estimate the spread of the difference. Discuss what outcome calls for another trial.

For self-review, A gives 69.12 N·m, 17.30 kPa vapour margin, 47.29 °C and 5.70 kPa differential. B gives 51.84 N·m, 22.02 kPa vapour margin, 41.57 °C and 3.82 kPa differential. The rig comparison gives 10.7 ± 0.38 kPa, and the calculated drop of about 10.68 kPa falls within that illustrative interval.

For a conservative pressure screen at the matched operating point, subtract the upper drop of 11.08 kPa from the 35 kPa inlet absolute pressure. The outlet is 23.92 kPa absolute and its 21.62 kPa vapour margin clears the 20 kPa minimum. This calculation holds inlet and vapour pressure fixed. Candidate B has only 1.43 K of thermal margin against a model that omits solar heating. Test the housing under representative solar load before using that margin for a field decision. The expected acoustic change is −6.42 dB.`,
  criteria: [
    'Report all four screens for A and B, and show signed margins with equations and units someone else can reproduce.',
    'Use absolute pressure for gas and vapour comparisons, and use the stated time and initial temperature for the pressure and thermal screen.',
    'Include repeatability and calibration uncertainty, and use the upper pressure-drop bound to screen the minimum vapour margin. List the fixed inputs and the additional uncertainties a field comparison needs.',
    'Specify repeatable acoustic measurements at both distances, a way to handle background and reflections, and a concrete trigger for further testing.',
    'State that B passes these synthetic screening conditions and identify evidence still needed for a physical deployment.',
  ],
  questions: [
    item('candidate', 'station-design-review', 'Which configuration passes all four calculated limits at the stated operating point?',
      ['A only', 'B only', 'Both A and B'], 1,
      'B is below the moment, temperature and differential limits and above the minimum vapour margin. A misses each threshold.'),
    item('pressure-reference', 'continuity-and-bernoulli', 'Which comparison estimates the pressure margin against vaporisation at the intake outlet?',
      ['Outlet absolute pressure minus water vapour pressure.', 'Outlet gauge pressure minus water vapour pressure.', 'Intake pressure drop minus water vapour pressure.'], 0,
      'Water vapour pressure is absolute. Use the local outlet pressure with the same reference.'),
    item('comparison', 'verify-and-measure', 'What does agreement between the model and rig readings establish in this case?',
      ['It confirms the same model error in every operating regime.', 'It confirms the enclosure’s thermal response in the field.', 'It supports agreement at the tested conditions within the stated budget.'], 2,
      'A bounded comparison at one operating point is evidence for those conditions. Other conditions and the thermal model need their own evidence.'),
    item('sound-observation', 'acoustic-measurements', 'A stationary-source trial shows about 1 dB of reduction from 4 m to 8 m, well outside the simple prediction and repeatability. What should be checked first?',
      ['Background, reflections and whether the source power stayed constant.', 'Doppler shift caused by the unchanged listener distance after each reading.', 'Gas pressure in the sealed instrument housing.'], 0,
      'The spreading model assumes a free field and constant source power. Background and reflections can mask distance-dependent levels.'),
  ],
};
