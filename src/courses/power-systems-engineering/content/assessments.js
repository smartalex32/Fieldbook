import { item } from './lesson.js';

export const unitChecks = {
  'grid-and-ac': {
    id: 'grid-and-ac-assessment',
    title: 'Read the station’s incoming meter',
    questions: [
      item('interval', 'grid-architecture', 'Imported power holds at 0.60 MW for 20 minutes. What energy enters the boundary?', ['0.12 MWh', '0.20 MWh', '0.60 MWh'], 1, 'Twenty minutes is one third of an hour. Energy is 0.60 MW × 1/3 h.'),
      item('rms-current', 'ac-waveforms', 'An undistorted sine current peaks at 20 A. What RMS current determines cable heating?', ['10.0 A', '14.1 A', '20.0 A'], 1, 'A sine wave’s RMS is peak divided by √2.'),
      item('balance-compensation', 'complex-power', 'The same boundary serves 90 kW and 120 kvar for 20 minutes. After 60 kvar local compensation, what apparent power and active energy are imported?', ['108.2 kVA and 30 kWh', '108.2 kVA and 36.1 kWh', '150.0 kVA and 30 kWh'], 0, 'The upstream Q is 60 kvar, giving √(90²+60²) ≈ 108.2 kVA. Only the active component contributes 90 kW × 1/3 h = 30 kWh.'),
    ],
  },
  'three-phase-networks': {
    id: 'three-phase-networks-assessment',
    title: 'Compare phases and transformer bases',
    questions: [
      item('line-quantities', 'three-phase', 'A balanced 400 V line-to-line feeder supplies 10 A per line. What is its total apparent power on a 10 kVA three-phase base?', ['0.400 p.u.', '0.693 p.u.', '1.200 p.u.'], 1, 'Use √3 × 400 V × 10 A = 6.93 kVA for the balanced total, then divide by 10 kVA.'),
      item('winding-voltage', 'three-phase', 'For a wye load on this 400 V feeder, what is the balanced phase voltage?', ['231 V', '400 V', '693 V'], 0, 'A wye phase sees line-to-neutral voltage, which is 400 V divided by √3.'),
      item('base-change', 'per-unit', 'At 10 kV, 5 Ω is 0.05 p.u. on 1 MVA. What is it after changing only the base to 2 MVA?', ['0.025 p.u.', '0.050 p.u.', '0.100 p.u.'], 2, 'The impedance base falls from 100 Ω to 50 Ω, doubling the given per-unit impedance.'),
    ],
  },
  'grid-equipment': {
    id: 'grid-equipment-assessment',
    title: 'Check the generator, transformer and line',
    questions: [
      item('shaft-speed', 'electric-machines', 'An eight-pole synchronous unit serves a 60 Hz bus. What is its steady shaft speed?', ['450 rev/min', '900 rev/min', '1,800 rev/min'], 1, 'The synchronous speed is 120 × 60 / 8 = 900 rev/min.'),
      item('rating', 'power-transformers', 'A 2.0 MVA transformer supplies 1.20 MW at 0.80 PF. What apparent rating percentage is used?', ['60%', '75%', '96%'], 1, 'The load is 1.50 MVA, giving 75% of a 2.0 MVA rating.'),
      item('loss', 'transmission-lines', 'The 2.0 MVA transformer serves the same 1.50 MVA demand after feeder voltage doubles. The branch resistance is fixed and its initial loss was 8 kW. How do transformer loading and branch loss compare?', ['37.5% and 4 kW', '75% and 4 kW', '75% and 2 kW'], 2, 'The stated transformer demand and rating still give 75%. Branch current halves and resistive loss falls to one quarter.'),
    ],
  },
  'network-solution': {
    id: 'network-solution-assessment',
    title: 'Audit a power-flow study',
    questions: [
      item('stamp-pair', 'network-admittance', 'A simple series branch has admittance −j5 p.u. What contribution goes into the two off-diagonal entries?', ['−j5 p.u. each', '+j5 p.u. each', '0 p.u. each'], 1, 'The off-diagonals carry minus the series admittance.'),
      item('fixed-state', 'ac-power-flow', 'The utility reference has a fixed voltage magnitude and angle. Which values are calculated there?', ['Active and reactive injections', 'Active injection and voltage angle', 'Reactive injection and voltage magnitude'], 0, 'A reference bus supplies both injections needed by the solved network for that schedule.'),
      item('angle-reactance', 'dc-power-flow', 'A lossless two-bus network has Y₁₂ = +j4 p.u. and a zero-angle source. The receiving bus draws 0.40 p.u. active power. What result does DC flow establish?', ['−0.100 rad with voltage feasibility untested', '−0.100 rad and confirmed voltage feasibility', '+0.100 rad with voltage feasibility untested'], 0, 'The physical branch admittance is −j4, so reactance is 0.25 p.u. Receiving angle is lower by 0.10 rad. DC flow supplies no reactive or voltage feasibility check.'),
    ],
  },
  'grid-operations': {
    id: 'grid-operations-assessment',
    title: 'Balance a changing operating point',
    questions: [
      item('lossless-dispatch', 'forecasting-dispatch', 'Demand is 65 MW. Lower-cost A can supply 40 MW and higher-cost B can supply 50 MW. Both are already committed and have zero minimum output in this exercise. What lossless dispatch minimises cost for distinct linear costs?', ['A 15 MW, B 50 MW', 'A 32.5 MW, B 32.5 MW', 'A 40 MW, B 25 MW'], 2, 'Supply at the lower marginal cost as far as capacity allows, then fill the rest with B.'),
      item('network-limit', 'optimal-power-flow', 'If A must export through a 30 MW line limit to reach the same demand, what is the least-cost lossless dispatch?', ['A 15 MW, B 50 MW', 'A 30 MW, B 35 MW', 'A 40 MW, B 25 MW'], 1, 'The transfer constraint caps A at 30 MW. The remaining 35 MW must be served by B.'),
      item('frequency-layer', 'frequency-control', 'Immediately after a net load increase, which change most directly lowers the magnitude of the initial frequency slope in the one-machine model?', ['Increase aggregate inertia', 'Change the secondary target', 'Increase generator reactive limit'], 0, 'For the same step, initial rate magnitude falls as the inertia coefficient rises.'),
    ],
  },
  'stability-and-resilience': {
    id: 'stability-and-resilience-assessment',
    title: 'Interpret abnormal study outcomes',
    questions: [
      item('voltage-evidence', 'voltage-stability', 'A post-event load flow converges at 0.86 p.u. and the study minimum is 0.90 p.u. What does this establish?', ['The state passes voltage because it converged', 'The state solves the equations but violates voltage', 'The voltage equilibrium has disappeared'], 1, 'A numerical solution below the defined lower limit violates that limit.'),
      item('mode-type', 'angle-stability', 'A swing between two machines has the mode λ = +0.1 ± j2 s⁻¹ near the studied state. What happens after a small disturbance?', ['Growing oscillation near 0.32 Hz', 'Decaying oscillation near 0.32 Hz', 'Growing oscillation near 2 Hz'], 0, 'The real part, +0.1 per second, is positive, so the swing grows. The imaginary part is 2 rad/s, and 2 divided by 2π is about 0.32 Hz.'),
      item('zero-sequence', 'sequence-components', 'Phase currents at a four-wire bus sum to 21∠0° A. What is its phase-a zero-sequence current?', ['7∠0° A', '21∠0° A', '63∠0° A'], 0, 'Divide the phase sum by three for the sequence-a zero component.'),
      item('protection-study', 'short-circuit-protection', 'Which estimate helps establish breaker interrupting duty for a synthetic three-phase fault?', ['An economic dispatch solution with the branch open', 'A sequence network fault calculation for the relevant interval', 'An initial load forecast based on historic demand'], 1, 'The fault model with the correct interval and equivalent provides the relevant fault-current evidence.'),
      item('post-conductors', 'contingency-studies', 'After a line outage, DC screening flags 62 MW against a 60 MW limit. The follow-up AC flow converges at 0.86 p.u. with a 0.90 p.u. floor and one generator at its Q limit. What can you conclude?', ['Convergence clears the voltage screen', 'The state fails the voltage screen, and the AC branch loading still requires review', 'The Q limit proves the AC equilibrium disappeared'], 1, 'The AC state converged below the allowed voltage while exhausting that generator’s Q margin. Compare solved AC flows against their applicable ratings separately.'),
    ],
  },
  'distributed-grids': {
    id: 'distributed-grids-assessment',
    title: 'Verify a feeder-to-grid interface',
    questions: [
      item('q-room', 'inverter-resources', 'A 100 kVA inverter outputs 80 kW. What is the maximum reactive magnitude on a simple nominal-voltage circle?', ['20 kvar', '60 kvar', '80 kvar'], 1, 'The capability circle gives √(100² − 80²) = 60 kvar.'),
      item('island-pickup', 'microgrid-operation', 'Island load is 80 kW and 35 kvar. A 60 kVA inverter delivers 36 kW and takes the full Q demand if capable. With a battery as the local reference and 0.01 Hz/kW droop, what is the primary result against a 59.5 Hz minimum?', ['44 kW pickup, 0 kvar margin and 59.56 Hz', '80 kW pickup, 13 kvar margin and 59.20 Hz', '44 kW pickup, 13 kvar margin and 59.56 Hz'], 2, 'The battery picks up 44 kW. The inverter can supply 48 kvar and uses 35 kvar. The frequency drop is 0.44 Hz, so the primary estimate passes the fictional minimum.'),
      item('fresh-status', 'smart-grid-observability', 'A device sent a fresh measured switch indication that conflicts with a cached model. What should be checked before comparing the two?', ['The timestamp and topology version of both states', 'The number of computers running the study', 'The optimiser’s configured marginal cost'], 0, 'A model snapshot can describe an earlier topology. Compare equivalent timed evidence and verify measurement quality.'),
      item('coupling-sign', 'grid-cosimulation', 'The downstream model defines 2 MW of feeder import as positive. What injection should the generation-positive upstream model receive at the same boundary?', ['+2 MW', '0 MW', '−2 MW'], 2, 'The feeder import is a consuming load from the upstream model’s perspective.'),
    ],
  },
};

export const capstone = {
  id: 'cedar-grid-study',
  title: 'Cedar Research Station grid study',
  description: 'Submit a reproducible operating study. The scored questions check calculations and interpretations from the case. Use the criteria to review your study evidence.',
  task: `Draw a one-line for Cedar’s utility reference, synthetic inductive transfer branch and PQ station bus. Declare your physical sign conventions and a consistent base. For a separate island screen use the station scenario below. These are different abstractions at different scales.

1. Use a 1 p.u. reference, branch reactance 0.50 p.u. and 100% demand (0.60 + j0.20 p.u.). Record the analytic and converged iterative upper-branch voltage, the residuals and DC angle. Apply a fictional voltage floor of 0.90 p.u.
2. Repeat at 125% demand, then return to 100% at 0.30 p.u. reactance as a candidate network reinforcement. Describe which conclusions change and what still needs an AC or dynamic check.
3. On the separate island case, with 80 kW and 35 kvar of demand, evaluate grid-connected and islanded states with 36 kW from a 60 kVA inverter and the 100 kW battery available. Then test the loss of the local voltage reference. Report utility supply or local active pickup, the inverter’s scheduled Q and remaining Q margin, and compare island primary frequency with the fictional 59.5–60.5 Hz band. Distinguish the connected 60 Hz boundary from the computed island result. Keep the two-bus and island model outputs labelled.
4. Sketch a multi-tool repeat of the baseline using an upstream AC snapshot and a phase-aware feeder model. Define interface signs, units, sampling, initialisation and a step-refinement comparison. Record a timed synthetic exchange trace or table and state a failure response for a stale input. Give a decision supported by the available evidence and a test needed before relying on it.`,
  criteria: [
    'The one-line identifies all model boundaries, base and connection status, with signs sufficient for someone else to reproduce the inputs.',
    'The three power-flow cases show operating voltage, equilibrium status and solver residuals or the explicit reason no residual is available. Each result is compared with the declared operating criterion.',
    'Connected and islanded results include active and reactive balance and headroom. The island decision checks the local reference and the fictional frequency band separately and states the frequency-model limits.',
    'The exchange trace includes time, metering point, sign, units and boundary variables, and the refinement criterion names a measurable output and a tolerance.',
    'The final decision identifies infeasibility or margin and states whether an untested dynamic or equipment limit could change it.',
  ],
  questions: [
    item('base-voltage', 'voltage-stability', 'At baseline, upper voltage is about 0.803 p.u. with a small mismatch. How should it be classified against the project floor?', ['Converged equilibrium below the floor', 'Acceptable equilibrium above the floor', 'Case beyond the algebraic fold'], 0, 'The upper equilibrium exists, but 0.803 is below the declared floor of 0.90 p.u.'),
    item('high-load', 'ac-power-flow', 'At 125% load and 0.50 p.u. reactance, what should the lab report?', ['A feasible AC equilibrium with exactly 0.90 p.u. voltage', 'An approximate DC angle and no real AC equilibrium', 'A zero DC angle and an acceptable AC voltage'], 1, 'At that load the voltage equation has no real solution, although the linear DC angle calculation remains defined.'),
    item('reaction', 'voltage-stability', 'With reactance 0.30 p.u. at 100% load, how does the upper-branch voltage compare with the fictional floor?', ['Below the floor by about 0.10 p.u.', 'Exactly on the floor', 'Above the floor by about 0.01 p.u.'], 2, 'The upper voltage is about 0.915 p.u., just above the 0.90 p.u. minimum. This is a static voltage screen.'),
    item('island-reference', 'microgrid-operation', 'What changes when the local reference becomes unavailable with the utility connection open?', ['The model has no supported energised island frequency', 'Reactive headroom alone sets nominal frequency', 'The upstream utility restores frequency automatically'], 0, 'The current-controlled resource and active balance do not establish a local voltage/frequency reference on their own.'),
    item('exchange-energy', 'grid-cosimulation', 'A 0.40 MW step at the boundary is missed for 0.25 s while the old value is held. What is the energy error for that one interval?', ['0.10 MJ', '0.40 MJ', '1.60 MJ'], 0, 'Power multiplied by elapsed time gives 0.40 MJ/s × 0.25 s = 0.10 MJ.'),
  ],
};
