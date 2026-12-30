import { check, item } from './checks.js';

export const quantitiesAssessment = {
  ...check('quantities-assessment', 'Check a roof drainage calculation',
    item('rain-rate', 'A 360 m² roof captures all the rain in a uniform 20 mm/h storm. What volume rate reaches the collection tank?',
      ['0.20 L/s', '2.0 L/s', '7.2 L/s'], 1, '360 m² × 0.020 m/h = 7.2 m³/h. Convert that to 2.0 L/s.', 'units-and-scaling'),
    item('flow-limit', 'The outlet under test delivers 3.0 L/s per metre of depth up to a 2.4 L/s cap. At 1.0 m depth, what outlet behaviour should the operator expect?',
      ['It delivers 3.0 L/s and continues increasing.', 'It delivers 2.4 L/s and increases with further depth.', 'It delivers 2.4 L/s and stays capped with further depth.'],
      2, 'The cap starts at 0.80 m. Further depth does not increase outlet flow under this law.', 'engineering-functions'),
    item('sensor-lag', 'The depth logger follows first-order settling after a step. Its gap to the final reading falls from 0.20 m to 0.05 m in 60 s. What is its time constant?',
      ['About 43 s', 'About 60 s', 'About 87 s'],
      0, 'The remaining ratio is 0.25, so τ = −60/ln(0.25) ≈ 43.3 s.', 'exponentials-and-logarithms')),
  description: 'Audit flow, outlet regime and instrument response using a single drainage example.',
};

export const complexAssessment = {
  ...check('complex-assessment', 'Combine two slab vibration readings',
    item('rotation-sign', 'With a cosine clock and positive rotating exponential, a unitless multiplier of −i does what to a phasor?',
      ['Advances phase by 90°.', 'Delays phase by 90°.', 'Reverses phase by 180°.'],
      1, '−i has unit magnitude and phase −90°. Multiplication adds that phase.', 'complex-numbers'),
    item('different-amplitudes', 'Two contributors at 2 Hz and the same sensor are (4 + 0i) mm and (−1 − i) mm. What is their sum peak?',
      ['About 3.16 mm', 'About 4.24 mm', 'About 5.41 mm'],
      0, 'The sum is (3 − i) mm, so the peak is √(9 + 1) mm ≈ 3.16 mm.', 'phasors-and-phase'),
    item('interpret-angle', 'The summed phasor is (3 − i) mm at 2 Hz. Which interpretation matches the cosine convention?',
      ['Its first peak after time zero occurs about 0.026 s later.', 'Its first peak after time zero occurs about 0.250 s later.', 'Its first peak after time zero occurs about 0.474 s later.'],
      0, 'The phase is about −0.322 rad. With angular frequency 4π rad/s, the argument first reaches zero about 0.0256 s after time zero.', 'phasors-and-phase')),
  description: 'Apply the phase convention, form a combined phasor and convert its phase to time.',
};

export const linearAssessment = {
  ...check('linear-assessment', 'Diagnose a coupled loading test',
    item('resolve-load', 'A load has components (8, 6, 0) kN in the declared frame. The platforms are modelled along x only. What enters the first platform equation?',
      ['6 kN', '8 kN', '10 kN'], 1, 'Project onto the x unit vector to get 8 kN.', 'vectors-and-projections'),
    item('coupled-solution', 'With stiffness rows (3, −1) and (−1, 3) in kN/mm and load (8, 0) kN, which displacements give zero force residual?',
      ['(2, 2) mm', '(8/3, 0) mm', '(3, 1) mm'], 2, 'The two stiffness rows give 9 − 1 = 8 kN and −3 + 3 = 0 kN.', 'matrix-models'),
    item('modal-effect', 'Which shape uses more stiffness per millimetre of amplitude in that model?',
      ['The opposing shape (1, −1).', 'The common shape (1, 1).', 'The two shapes have equal stiffness.'],
      0, 'The opposing load moves one platform against the other, giving modal stiffness 4 kN/mm versus 2 kN/mm.', 'eigenvectors-and-modes'),
    item('sensor-error', 'To check displacement readings, a sensor is fitted with a line at reference values 0, 1 and 2 mm. Which remaining residual pattern satisfies both least-squares checks?',
      ['(−0.1, −0.1, −0.1) mm', '(0.1, 0, −0.1) mm', '(0.1, −0.2, 0.1) mm'],
      2, 'The residual sum and the reference-weighted residual sum both vanish for (0.1, −0.2, 0.1) mm.', 'least-squares-fit')),
  description: 'Resolve the load, verify the matrix prediction and check the instrument fit.',
};

export const calculusAssessment = {
  ...check('calculus-assessment', 'Read changes in a basin record',
    item('rate-versus-total', 'Water level rises at 1.5 mm/s where the surveyed surface is 120 m². What net flow does the rate imply?',
      ['0.18 m³/s', '1.80 m³/s', '180 m³/s'], 0, 'Convert the depth rate to 0.0015 m/s and multiply by 120 m².', 'rates-and-derivatives'),
    item('depth-perturbation', 'At that same level, what first-order storage change follows from a 5 cm depth correction?',
      ['0.60 m³', '6.0 m³', '24 m³'], 1, 'The local derivative of storage with respect to depth is 120 m². Multiply by 0.05 m.', 'sensitivity-and-optima'),
    item('event-volume', 'Over the next 100 s net flow falls linearly from 0.18 m³/s to zero. What storage does that interval add?',
      ['0.9 m³', '9.0 m³', '18 m³'], 1, 'The triangular area is one half times 100 s times 0.18 m³/s.', 'accumulation-and-balance')),
  description: 'Use derivatives for local responses and a definite integral for an entire interval.',
};

export const dynamicsAssessment = {
  ...check('dynamics-assessment', 'Compare a basin and a vibrating walkway',
    item('initial-state', 'At the end of a 300 s pulse the basin depth is 0.80 m. Inflow stops and the linear outlet has a 200 s time constant. What is depth 200 s later?',
      ['About 0.11 m', 'About 0.29 m', 'About 0.51 m'], 1, 'The new equilibrium is zero. The depth at the switch becomes the new initial value, so depth is 0.80/e m.', 'first-order-balances'),
    item('overdamping', 'The walkway model has positive stiffness and mass and a damping ratio of 1.3. What form does its free vibration take?',
      ['Undamped oscillation.', 'An oscillation with a decaying envelope.', 'A nonoscillatory combination of decaying terms.'],
      2, 'A damping ratio above one gives two real negative roots in the constant-coefficient model.', 'second-order-response'),
    item('measurement-plan', 'Two outlet laws match below 0.8 m. One caps above that depth. Which new measurement best tests the difference?',
      ['More flow measurements at 0.4 m depth.', 'Paired flow and depth measurements above 0.8 m.', 'More precise timings of low-flow readings.'],
      1, 'Only measurements in the regime where the outlet laws diverge can identify the proposed plateau.', 'choosing-a-model')),
  description: 'Use model state, free-response behaviour and evidence to interpret two dynamic systems.',
};

export const capstone = {
  id: 'basin-screening-capstone',
  title: 'Screen a stormwater detention basin',
  description: 'The scored decisions measure calculations and interpretation for this synthetic screening case. Use the rubric to review the separate engineering memo.',
  task: String.raw`You are comparing two outlet settings and a proposed flow regulator for a synthetic civil drainage concept. Prepare a reproducible screening memo using a worksheet, script or hand calculation.

The basin has constant area **100 m²** and starts at **0.20 m** depth. Inflow is **0.50 m³/s** for the first **300 s**, then zero. Repeat for an elevated inflow of **0.65 m³/s** with the same duration. $k_q$ is the linear outlet coefficient in square metres per second. The two linear outlets have $k_q=0.25$ and $0.50\ \mathrm{m^2/s}$. The proposed regulator retains the $0.50\ \mathrm{m^2/s}$ law until outflow reaches **0.40 m³/s** and then holds it there until depth drops back to the threshold. Both **1.20 m maximum depth** and **0.40 m³/s maximum discharge** apply. Equality meets a limit with zero margin. Assume no losses, overflow or downstream feedback.

1. Write the volume balance with units. Calculate the equilibrium and time constant of each linear outlet during the pulse and apply the storm-end depth as the starting state for drawdown.
2. Find whether and when the regulator activates. Use the matching depth at each switch and show the peak depth, peak discharge and margins for each outlet under both inflows. Evaluate the whole event, including drawdown.
3. Show a volume ledger at the end of the elevated pulse for the regulated case. Integrate outlet flow on its linear and capped intervals, then check it against inflow and storage change. Keep enough precision to judge near-limit results.
4. Recommend which alternative to investigate next. State the scenarios used, the model assumptions behind any pass, and what field measurements near the cap or under a wider range of conditions could change your recommendation.`,
  criteria: [
    'The memo gives units, the depth initial condition, the inflow timeline and both balance terms, with enough detail to reproduce the calculations.',
    'The results show both linear cases and the regulator under both inputs, with the regulator transition calculated and its depth continuous across switches.',
    'The memo tabulates full-event peaks and signed margins for both constraints, treats equality as zero margin, and explains why drawdown cannot create a larger peak here.',
    'The elevated-pulse volume ledger uses independently integrated outlet discharge and reconciles inflow, outflow and change in storage within 0.1 m³.',
    'The recommendation distinguishes a nominal pass from an elevated-case pass, states the limits of the synthetic model and identifies measurements that discriminate the outlet laws.',
  ],
  questions: [
    item('volume-in', 'What volume enters during the elevated 300 s pulse?',
      ['150 m³', '180 m³', '195 m³'], 2, '0.65 m³/s × 300 s = 195 m³.', 'accumulation-and-balance'),
    item('nominal-linear', 'At nominal inflow, which linear outlet meets both limits?',
      ['Only the 0.25 m²/s outlet.', 'Only the 0.50 m²/s outlet.', 'Both linear outlets.'],
      0, 'The slower outlet peaks at about 1.150 m and 0.287 m³/s. The faster one peaks at about 0.8215 m and 0.411 m³/s, just above the downstream flow limit.', 'first-order-balances'),
    item('elevated-switch', 'At elevated inflow, when does the regulator reach its cap?',
      ['About 158 s into the pulse.', 'About 200 s into the pulse.', 'About 277 s into the pulse.'],
      0, 'The uncapped equilibrium is 1.30 m. Solve 0.80 = 1.30 − 1.10 exp(−t/200) to obtain about 158 s.', 'first-order-balances'),
    item('capped-depth', 'Which peak depth and discharge does the regulator predict at elevated inflow?',
      ['About 0.80 m and 0.40 m³/s.', 'About 1.05 m and 0.53 m³/s.', 'About 1.16 m and 0.40 m³/s.'],
      2, 'Depth rises at (0.65 − 0.40)/100 = 0.0025 m/s after the switch. Over the remaining 142 s it rises about 0.356 m from 0.80 m.', 'choosing-a-model'),
    item('volume-out', 'About how much volume has left the regulated basin by the end of the elevated pulse?',
      ['79.4 m³', '99.4 m³', '115.6 m³'],
      1, 'The basin holds about 115.6 m³ at the switch-off and held 20.0 m³ initially. Outflow is 195 − (115.6 − 20.0) ≈ 99.4 m³. The separately integrated outlet should agree.', 'accumulation-and-balance'),
    item('evidence', 'What is the best conclusion from the elevated comparison?',
      ['Choose the smaller linear outlet based on its nominal pass.', 'Investigate the regulator and test whether it maintains the cap at high depth.', 'Choose the larger linear outlet based on its lower peak depth.'],
      1, 'The regulator alone meets both model limits at elevated input. It has zero outflow margin, so high-depth outlet measurements matter to the decision.', 'choosing-a-model'),
  ],
};
