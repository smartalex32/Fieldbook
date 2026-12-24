import { lesson } from './lesson.js';
import { matpower, mit, sources } from './sources.js';

export const resilience = [
  lesson({
    id: 'voltage-stability',
    title: 'Voltage limits and the loadability curve',
    summary: 'Read a two-bus voltage curve to find where the model has a steady voltage solution and where that voltage stays within the operating limits.',
    outcome: 'Interpret a voltage margin and explain what an algebraic fold establishes for the stated model.',
    prerequisites: ['ac-power-flow', 'frequency-control'],
    minutes: 18,
    intuition: 'At higher load, the Cedar workshop draws more current and its voltage slips. An operating voltage limit can be reached long before the network’s simplified mathematical loadability limit.',
    conceptFigures: {
      'Reactive demand and network impedance affect voltage': 'load-types',
      'Track equilibrium as the load scales': 'nose-curve',
      'Declare the event and the criterion': 'two-questions',
    },
    concepts: [
      ['Reactive demand and network impedance affect voltage', 'Local reactive injection can improve voltage in an inductive network by reducing reactive transfer. At fixed active demand, a constant-power load draws more current as voltage drops. A constant-impedance load draws less current as voltage drops.\n\nGenerator reactive limits, load recovery and tap delays change the response. On resistance-heavy feeders, active power can also strongly affect voltage.'],
      ['Track equilibrium as the load scales', String.raw`For the lab’s unit-voltage reference, pure series reactance $x$ and consuming load $p+jq$, let $u=V_r^2$, the squared receiving voltage magnitude. All electrical terms are in per unit.

With the reference angle zero, real and imaginary coordinates of receiving voltage are $u+xq$ and $-xp$. Squaring and summing gives

$$u^2+(2xq-1)u+x^2(p^2+q^2)=0.$$

For positive load on the specified path, the upper branch connects to the no-load solution.

The two branches meet at the **fold**, where the term under the square root, $1-4xq-4x^2p^2$, reaches zero. This term is the **discriminant**. Beyond the fold there is no solution. Raising the load in fixed steps struggles near this point. **Continuation power flow** follows the curve itself, so it can go round the fold.`],
      ['Declare the event and the criterion', 'A steady voltage violation compares a solved state with a chosen limit. Voltage stability concerns the ability to maintain or recover acceptable voltages after a disturbance.\n\nA static fold shows only whether a steady state exists on the modelled path. It does not time a dynamic voltage collapse.\n\nAn iterative failure could also come from the starting point, from equations that are very sensitive to small changes, or from the configuration. A dynamic study may need motor recovery, reactive limits and tap time response.'],
    ],
    example: ['Electrical limit before the fold', 'For x = 0.5 p.u., P = 0.60 and Q = 0.20 p.u. demand, the upper root yields about 0.803 p.u. receiving voltage. A synthetic 0.90 p.u. minimum already fails even though the discriminant is 0.24 and a real solution exists. Along P = 0.60λ and Q = 0.20λ, the fold is at λ ≈ 1.201.'],
    practice: [['At x = 0.50 p.u., demand rises to P = 0.80 and Q = 0.40 p.u. Calculate the discriminant and interpret it.', 'D = 1 − 4(0.5)(0.4) − 4(0.5)²(0.8)² = −0.44. There is no real equilibrium for the stated lossless constant-power model. A different load or control model changes the conclusion.']],
    check: ['An AC solution exists but receiving voltage is below the project minimum. Which statement holds?', ['The operating voltage screen fails', 'The voltage screen passes when residual is small', 'The static fold has already been crossed'], 0, 'Equation feasibility and the operating voltage criterion are distinct checks.'],
    lab: 'two-bus-flow',
    labOptions: { view: 'limit' },
    labPrompt: 'Move the load through 50%, 80%, 100% and 125%. Where does the voltage first drop below 0.90? Where does the solution disappear? Then lower the line reactance and see both limits move.',
    labModelNote: 'The curve shows steady states only. It says nothing about how fast a voltage would fall. The load keeps the same power whatever its voltage.',
    sources: [sources.stability, matpower('5', 'Continuation power flow')],
  }),
  lesson({
    id: 'angle-stability',
    title: 'Large excursions and small oscillations',
    summary: 'Choose nonlinear rotor-angle simulation or local mode analysis based on the disturbance.',
    outcome: 'Interpret a stable operating angle, predict acceleration under a temporary change, and read modal frequency and damping.',
    prerequisites: ['frequency-control', 'ac-power-flow'],
    minutes: 19,
    intuition: 'A feeder connection returns to a steady voltage after a change, yet two machines can still oscillate against one another. Voltage magnitude describes how large the AC voltage is. Rotor synchronism describes whether machines keep rotating together, with their relative angles staying bounded.',
    conceptFigures: {
      'Large events move the operating curve': 'equal-area',
      'Small events reveal local modes': 'ring-down',
    },
    concepts: [
      ['A relative rotor angle stores information about synchronism', String.raw`The **rotor angle** $\delta$ says how far a machine’s rotor runs ahead of the grid. The simplest model has one machine connected to a **stiff bus**, a grid so large that its voltage never changes. The machine has an internal voltage $E$ behind a total reactance $x$, and the grid has voltage $V$.

For negligible resistance, $P_e=(EV/x)\sin\delta$, with $E,V,x,P_e$ in per unit and $\delta$ in electrical radians. Mechanical input $P_m$ and electrical output $P_e$ balance at an equilibrium.

If the slope $dP_e/d\delta$ is positive there, a rotor that moves slightly ahead sends out more power. That slows it down and brings it back.`],
      ['Large events move the operating curve', 'Transient rotor-angle stability concerns maintaining synchronism after a large event. During a temporary reduction in transfer capability, electrical output can drop while mechanical input changes little. The machine accelerates and the angle grows.\n\nWhen transfer returns, deceleration can recover synchronism or the angle can continue to separate.\n\nThe **equal-area criterion** compares two areas on the power–angle chart: the energy gained while the rotor speeds up and the energy it can give back. The machine stays in step if it can give back all it gained. The method holds for one machine without damping. A multi-machine study typically integrates nonlinear differential and algebraic equations with the defined event sequence.'],
      ['Small events reveal local modes', String.raw`For small disturbances, replace the curves with straight lines through the operating point. The motion is then a sum of **modes**, each a swing with its own frequency that grows or fades at its own rate. A complex mode $\lambda=\sigma\pm j\omega$ has envelope proportional to $e^{\sigma t}$ and frequency $|\omega|/(2\pi)$ in Hz, with $\sigma$ in inverse seconds, $\omega$ in rad/s and $t$ in seconds.

A negative real part damps the mode locally. **Participation analysis** shows which machines and controls take part in each mode.

This local test cannot certify recovery from a large excursion. Converter-driven and resonance stability can also need faster models than the classical swing model.`],
    ],
    figureAfter: 'A relative rotor angle stores information about synchronism',
    example: ['Angle and modal checks', 'With maximum electrical transfer 1.0 p.u. and mechanical input 0.6 p.u., the low-angle equilibrium is arcsin(0.6) ≈ 36.9°. Its local power-angle slope is 0.8 p.u./rad. In a separate linearised case a mode at −0.4 ± j4 s⁻¹ oscillates at 0.637 Hz and has an envelope time constant of 2.5 s.'],
    practice: [['A mode changes from −0.2 ± j3 to +0.1 ± j3 s⁻¹. Which observed feature changes direction?', 'The mode grows instead of decaying because its real part becomes positive. Its nominal oscillation frequency remains 3/(2π) ≈ 0.477 Hz.']],
    check: ['Which study is appropriate for recovery after a large, temporary topology change?', ['A steady balance at the starting point', 'A nonlinear trajectory through the event', 'A small-disturbance calculation alone'], 1, 'The trajectory must reflect the changed topology and the nonlinear evolution through the large disturbance.'],
    lab: 'rotor-swing',
    labPrompt: 'Play the event at 0.20 s. Then make it last 0.28 s, and then 0.30 s. How can such a small change matter so much? Next, raise the inertia and look at the longest safe event.',
    labModelNote: 'One machine is tied to a grid that never moves, and nothing damps the swing. A real swing would die away.',
    takeaways: 'State which mechanism and disturbance size your study represents. A local mode and a large-event trajectory provide different evidence.',
    sources: [mit(9, 'Synchronous machine model'), sources.iit, sources.securityStudies, sources.stability],
  }),
  lesson({
    id: 'sequence-components',
    title: 'Positive, negative and zero sequence',
    summary: 'Write an unbalanced set of three phase currents as a sum of three standard patterns. Each pattern has a simple relationship between phases.',
    outcome: 'Calculate sequence components for a one-phase current and relate zero sequence to the return path.',
    prerequisites: ['three-phase', 'network-admittance'],
    minutes: 18,
    intuition: 'A single workshop phase changes current while the other two scarcely move. Three sequence patterns let us describe that asymmetry and reuse balanced network models where their assumptions fit.',
    conceptFigures: {
      'Each sequence has a distinct phase pattern': 'three-patterns',
      'Calculate the components of any phase set': 'patterns-add',
      'Grounding and windings change zero-sequence paths': 'zero-return',
    },
    concepts: [
      ['Each sequence has a distinct phase pattern', 'Positive sequence has equal magnitudes and the normal a–b–c rotating order. Negative sequence has equal magnitudes and the opposite order. Zero sequence has equal in-phase quantities and no rotating order.\n\nWhen all three phases of a network are built alike, each pattern can be studied alone in its own circuit, called a **sequence network**. An uneven connection links these circuits.\n\nNegative-sequence current can heat synchronous machine rotors because its field rotates opposite the rotor.'],
      ['Calculate the components of any phase set', String.raw`Let $a=e^{j2\pi/3}$, the unit rotation through +120°. RMS phase currents $\mathbf I_a,\mathbf I_b,\mathbf I_c$ in amperes give sequence-a components in amperes:

$$
\begin{aligned}
\mathbf I_0&=(\mathbf I_a+\mathbf I_b+\mathbf I_c)/3\\
\mathbf I_1&=(\mathbf I_a+a\mathbf I_b+a^2\mathbf I_c)/3\\
\mathbf I_2&=(\mathbf I_a+a^2\mathbf I_b+a\mathbf I_c)/3.
\end{aligned}
$$

To reconstruct phase a, add the three components. Phase b takes $\mathbf I_0+a^2\mathbf I_1+a\mathbf I_2$ and phase c $\mathbf I_0+a\mathbf I_1+a^2\mathbf I_2$. The same transform applies to voltages.`],
      ['Grounding and windings change zero-sequence paths', 'Three in-phase currents sum to three times their phase value, so external zero-sequence current needs a return path, for example a grounded neutral.\n\nA delta winding can support internal circulating zero-sequence current while its three external line currents sum to zero. Actual zero-sequence impedance depends on network grounding, transformer connections and return paths. Use the appropriate network data.'],
    ],
    example: ['One-phase current with a neutral return', 'With phase currents 30∠0°, 0 and 0 A, all three sequence-a components are 10∠0° A. Reconstructing phase b gives 10(1 + a² + a) = 0 A. Neutral return magnitude is 3 × 10 = 30 A.'],
    practice: [['Phase a is 20∠0° A, b is 20∠−120° A and c is 20∠120° A. What remains after the transform?', 'The positive sequence is 20∠0° A. The zero and negative sequences vanish by 1+a+a²=0.']],
    check: ['Which sequence magnitude is 4 A when the sum of phase currents is 12∠0° A?', ['Positive sequence', 'Negative sequence', 'Zero sequence'], 2, 'The in-phase zero-sequence contribution appears three times in the phase-current sum.'],
    lab: 'sequence-patterns',
    labPrompt: 'At 10 A each, the three patterns cancel in phases b and c and leave 30 A in phase a. Set the zero pattern to 0 A. What happens to the neutral? Then keep only the positive pattern.',
    labModelNote: 'All three phase a arrows point the same way here. In a real network each pattern can have its own angle.',
    sources: [mit(4, 'Introduction to symmetrical components'), sources.iit],
  }),
  lesson({
    id: 'short-circuit-protection',
    title: 'Fault models and protective selectivity',
    summary: 'Use simple fault equivalents to interpret protective duties in a synthetic network.',
    outcome: 'Compare balanced and single-phase faults and explain primary protection, backup and equipment duty.',
    prerequisites: ['sequence-components', 'electric-machines'],
    minutes: 19,
    intuition: 'An insulation failure on a synthetic benchmark branch raises current. Protection should isolate the affected zone while neighbouring healthy branches remain energised where possible.',
    conceptFigures: {
      'Reduce the network at the observation bus': 'thevenin-fault',
      'Connect sequence equivalents by the fault boundary': 'sequence-series',
      'How relays and breakers isolate a fault': 'protection-zones',
    },
    concepts: [
      ['Reduce the network at the observation bus', String.raw`A **short circuit**, or **fault**, is an accidental path with very little impedance. A short-circuit study estimates the current and voltage while it lasts.

A **Thévenin equivalent** replaces the surrounding network by a source and a series impedance seen at the fault point.

A **bolted** fault has no resistance of its own. When it joins all three phases equally, it needs just the positive-sequence circuit. $\mathbf I_{3\phi}=\mathbf V_\mathrm{pre}/Z_1$, where the prefault positive-sequence phase voltage and impedance may both be in consistent per unit, or phase volts and ohms giving amperes.

Choose impedances for the interval being studied. A synchronous machine feeds the most current in the first few cycles, before its internal field weakens. Its small **subtransient reactance** represents this first interval.`],
      ['Connect sequence equivalents by the fault boundary', String.raw`For a phase-a-to-ground fault with a balanced prefault source, phase-b and phase-c currents injected into the fault vanish. The fault point has equal sequence currents, placing the sequence networks in series.

The phase-a current is $\mathbf I_a=3\mathbf V_\mathrm{pre}/(Z_1+Z_2+Z_0+3Z_f)$, with $Z_1,Z_2,Z_0$ the positive, negative and zero sequence Thévenin impedances and $Z_f$ the fault impedance. Use a common base.

For a line-to-line connection with no ground path, zero sequence is absent.

For larger synthetic networks the diagonal entry for a bus, in a properly referenced sequence bus impedance matrix, gives the Thévenin impedance at that bus.`],
      ['How relays and breakers isolate a fault', 'Instrument transformers or sensors feed a relay that detects conditions within its protection function. A circuit breaker interrupts current on the trip signal.\n\nOvercurrent elements use current magnitude and time. Differential elements compare currents entering a zone.\n\n**Selectivity** means that the smallest possible part of the network is switched off, while a slower backup waits in case the first breaker fails. Short-circuit current, asymmetrical peak, breaking duty and clearing time are distinct checks.\n\nConverter fault contributions can be limited and controlled, so synchronous equivalents may misrepresent what a relay observes.'],
    ],
    figureAfter: 'How relays and breakers isolate a fault',
    example: ['A synthetic ground fault', 'For a 1∠0° p.u. prefault voltage and Z₁ = j0.20, Z₂ = j0.20, Z₀ = j0.40 p.u., a bolted phase-a-to-ground fault gives 3/j0.80 = −j3.75 p.u. Phase current magnitude is 3.75 p.u. The balanced three-phase result for the same positive-sequence equivalent is 1/j0.20 = −j5.0 p.u. These comparisons do not generalise to every grounding arrangement.'],
    practice: [['An engineer computes a symmetrical RMS fault current. Can it alone give the highest current the breaker may close onto?', 'No. The early peak can include a decaying offset that depends on the point in the cycle when the fault starts and on the network resistance-to-reactance relationship. Use a suitable waveform or approved duty model.'], ['A synthetic primary zone covers only the affected feeder and a validated backup covers that feeder plus a healthy feeder. Both detect the modelled event. Which clears while preserving healthy service?', 'Under the declared coordination, the primary clears its own feeder. The wider backup is reserved for failure of the primary and would interrupt the healthy feeder too.']],
    check: ['Which impedance often changes most when the ground-return path changes?', ['Zero-sequence impedance', 'Positive-sequence impedance', 'All sequence impedances equally'], 0, 'The three in-phase zero-sequence currents require a return path and see the grounding arrangement directly.'],
    lab: 'fault-current',
    labPrompt: 'The lab opens on the ground fault of the worked example, 3.75 p.u. Compare it with a three-phase fault. Then go back and raise the zero reactance. Why does a poor return path lower the current?',
    labModelNote: 'The source is 1 p.u. behind reactances of 0.20 for positive and negative sequence. The first moments, with their higher peak, are not shown.',
    takeaways: 'Choose a fault type, a return path and a study interval. Keep protective detection distinct from breaker duty.',
    sources: [mit(4, 'Symmetrical components'), sources.iit, sources.nerc, sources.inverters],
  }),
  lesson({
    id: 'contingency-studies',
    title: 'Checking credible single outages',
    summary: 'Simulate the loss of one part of a made-up network. Check whether voltages stay in range, equipment remains within its heating limits, and loads still receive power.',
    outcome: 'Recompute a post-contingency case and distinguish a detected violation from a justified corrective action.',
    prerequisites: ['optimal-power-flow', 'short-circuit-protection', 'voltage-stability'],
    minutes: 16,
    intuition: 'Cedar has two equivalent routes for imports. A single planned outage changes the transfer distribution even when generation and demand remain unchanged.',
    conceptFigures: {
      'Start with a credible scenario and an accepted baseline': 'two-routes',
      'Rebuild the network and evaluate separate limits': 'corrected-route',
      'Compare timed corrective options': 'time-to-act',
    },
    concepts: [
      ['Start with a credible scenario and an accepted baseline', 'A contingency is a specified element loss or other abnormal event assessed for reliability. An **N−1 study** removes one element at a time from a grid of N elements and checks what is left. The list, ratings, allowable actions and timescales depend on the applicable planning or operating criteria.\n\nIn North America, NERC TPL-001-5.1 §§A–B covers Bulk Electric System planning performance and names responsible planning entities. Cedar’s two-route exercise uses its own declared screen and illustrates one contingency concept.\n\nGive each case an ID and retain the pre-event control and topology assumptions.'],
      ['Rebuild the network and evaluate separate limits', 'Update topology and determine which buses still share a reference. Solve the post-event network and report any islands, convergence issues, limits exceeded or load unable to be served.\n\nDC screening can prioritise branches, and AC confirmation adds voltage, Q limits, losses and MVA. Some events also require a short-circuit or dynamic recovery study. An **emergency rating** is a higher limit allowed for a short time. Check both the normal and the emergency ratings that apply, with their durations.'],
      ['Compare timed corrective options', 'Corrective redispatch, available local supply, reactive support or changes to a planned work window may resolve a scenario.\n\nDocument the assumed detection time, dispatch ramp and expected time at an emergency rating. Test the corrected case and record uncertainty. Adequacy asks whether resources suffice over the stated conditions. Resilience also asks how service is maintained and recovered.'],
    ],
    example: ['Two parallel pathways', 'Two identical lossless routes each carry 40 MW for an 80 MW transfer. Each has a fictional 60 MW screening limit. When one is unavailable, the surviving route carries 80 MW, exceeding its limit by 20 MW. Adding 25 MW of deliverable local generation reduces surviving transfer to 55 MW in this DC example. An AC and timing check remains part of assessing this option.'],
    practice: [['An outage leaves one group of loads electrically isolated with no energising source. How should it appear in the study?', 'Record an unserved island with its separated load. A missing angle reference is a modelling symptom of the isolation, and a newly inserted mathematical slack would mask the physical result.']],
    check: ['Which workflow supports a claim that redispatch resolves a contingency?', ['Apply the base-case flow to the surviving lines', 'Report the cost reduction for the new dispatch', 'Re-solve with new topology and check timed limits'], 2, 'Corrected flows must satisfy the post-event topology and the limits applicable while the action takes effect.'],
    lab: 'route-outage',
    labPrompt: 'Take route 2 out of service and read the overload. Then add local supply until route 1 is within its limit. Put route 2 back. How much demand could this station have and still survive the loss?',
    labModelNote: 'This is a lossless DC estimate. Voltage, reactive power and the time allowed for the response need separate checks.',
    takeaways: 'Preserve the original and corrected case with the event, applicable limit, magnitude and timing of each result.',
    sources: [sources.nerc, sources.planningStandard, sources.securityStudies, matpower('4', 'Power flow')],
  }),
];

export const distributed = [
  lesson({
    id: 'inverter-resources',
    title: 'Interconnection and inverter controls',
    summary: 'Interpret inverter limits and distinguish grid-following from grid-forming behaviour.',
    outcome: 'Calculate a simplified P–Q capability limit and identify the appropriate interconnection scope for a study.',
    prerequisites: ['frequency-control', 'voltage-stability', 'short-circuit-protection'],
    minutes: 18,
    intuition: 'A station inverter can supply reactive power to help support local voltage. The inverter has a limited current capacity, so sending more active power can leave less capacity to supply reactive power.',
    conceptFigures: {
      'Describe the electrical interface of the resource': 'two-controls',
      'Apply the converter current and power limits': 'capability-circle',
      'Use the standard scope to route the question': 'standard-scopes',
    },
    concepts: [
      ['Describe the electrical interface of the resource', 'A distributed energy resource (DER) is a resource connected at or near the distribution system and includes different technologies.\n\nAn inverter-based resource (IBR) exchanges power through a controlled converter and can connect at distribution or transmission level.\n\nA **grid-following** control measures the voltage wave that is already there and pushes current in step with it. A **grid-forming** control makes the voltage wave itself. Several of them can share the load by using droop. Dynamic limits, available energy and current priority shape both behaviours.'],
      ['Apply the converter current and power limits', String.raw`At specified nominal AC voltage, a simple inverter limit can be expressed as $P^2+Q^2\le S_\mathrm{rated}^2$. When P is given in kW, Q in kvar and apparent limit $S_\mathrm{rated}$ in kVA, maximum $|Q|=\sqrt{S_\mathrm{rated}^2-P^2}$.

Real capability may be asymmetric, voltage dependent, constrained by the DC-side power and limited by thermal or control priorities. Fast current limiting can change dynamic behaviour and fault contribution. **Ride-through** means staying connected and responding during a specified disturbance.`],
      ['Use the standard scope to route the question', 'The IEEE 1547-2018 public scope addresses distributed resource interconnection and interoperability at typical distribution voltages. IEEE 1547a-2020 amends flexibility for abnormal operating performance Category III.\n\nIEEE 2800-2022 covers applicable inverter-based resources interconnecting with transmission and sub-transmission systems. The public scopes help identify documents. Compliance depends on adopted requirements, equipment data and verified tests at the applicable interface.'],
    ],
    example: ['Reactive headroom at the station bus', 'At 36 kW on a 60 kVA capability circle, the maximum reactive magnitude is √(60² − 36²) = 48 kvar. At 48 kW it is 36 kvar. A voltage-control study needs the capability under the solved voltage and the reactive priority in each scenario.'],
    practice: [['A 50 kVA resource produces 50 kW at the specified nominal voltage. Can the circular model supply 10 kvar without reducing active output?', 'No. At 50 kW, Q must be zero on this circle. To provide 10 kvar, active power is at most √(50²−10²) ≈ 49.0 kW.']],
    check: ['Which public scopes are appropriate starting references for a distribution-voltage DER and a transmission-connected inverter-based resource?', ['IEEE 1547 for the distribution DER and IEEE 2800 for the transmission IBR', 'IEEE 2800 for both installations', 'IEEE 1547 for both installations'], 0, 'Check adoption, the exact interface, equipment capability and applicable tests before deciding what requirements apply.'],
    lab: 'inverter-limit',
    labPrompt: 'The lab opens at the edge of the limit, with 36 kW and 48 kvar. Raise the active power to 48 kW. What is cut? Then change the priority and see what is cut instead.',
    labModelNote: 'The limit is a simple circle at normal voltage. Real inverters often have a smaller or uneven shape.',
    sources: [sources.inverters, sources.ieee1547, sources.ieee1547a, sources.ieee2800, sources.interconnection],
  }),
  lesson({
    id: 'microgrid-operation',
    title: 'Import, island and restore a microgrid',
    summary: 'Check that local equipment can meet demand and set voltage and frequency when a microgrid disconnects from the utility.',
    outcome: 'Evaluate active and reactive pickup and distinguish connected, islanded and reconnection studies.',
    prerequisites: ['inverter-resources', 'contingency-studies'],
    minutes: 18,
    intuition: 'Cedar’s microgrid coordinator must know whether essential loads can remain supplied after a planned utility separation. In connected mode the utility absorbs any shortfall. In an island the local equipment has to supply it.',
    conceptFigures: {
      'Define the boundary and operating modes': 'microgrid-boundary',
      'Check local pickup before energy endurance': 'power-not-energy',
      'Treat restoration as a separate state transition': 'back-to-grid',
    },
    concepts: [
      ['Define the boundary and operating modes', 'A microgrid is a group of loads and energy resources, such as a battery and a generator, that run under coordinated control within a defined electrical boundary.\n\nAt the point of common coupling (PCC), open or closed status separates grid-connected and islanded modes. In connected mode the external grid may provide the voltage reference and supply residual active and reactive demand.\n\nAn intentionally energised island needs a local grid-forming resource or synchronous reference and equipment approved for that mode.'],
      ['Check local pickup before energy endurance', 'At a steady island snapshot, add active sources and compare them with load and losses. Check reactive support, branch current and voltage, and the regulating resource’s headroom and dynamics.\n\nAlthough a device may have sufficient energy for an interval, its inverter power or transient response can still be insufficient. Conversely, a power-feasible snapshot does not establish endurance. Apply critical-load tiers only as declared scenario assumptions.'],
      ['Treat restoration as a separate state transition', 'Reconnection requires local and external conditions and a verified synchronisation assessment.\n\nAfter reconnection the resource controls may change modes and exchange setpoints. Evaluate the transition with models capable of representing the relevant transients and controls. For the lab, grid-connected balance, island capability and availability of a local reference are separate observations.'],
    ],
    example: ['Cedar’s declared essential load', 'With 80 kW and 35 kvar demand, the inverter provides 36 kW and has up to 48 kvar on its 60 kVA circle.\n\nAt nominal voltage the model schedules the inverter to supply up to 35 kvar within its capability circle, leaving 13 kvar of unused capacity here. Connected operation has 44 kW of utility import, zero kvar of utility import and prescribed frequency of 60 Hz.\n\nThe island’s battery supplies the other 44 kW, with 56 kW to spare, if it can set the voltage and frequency.\n\nIts droop is 0.01 Hz for each kW, so 44 kW lowers the frequency by 0.44 Hz. That gives 59.56 Hz, inside Cedar’s fictional 59.5–60.5 Hz band. The power balance and the frequency band are separate checks.'],
    practice: [['Load stays at 80 kW and 35 kvar while the inverter moves to 55 kW. Does the static island check still pass with no other reactive source?', 'Active pickup decreases to 25 kW, but the inverter reactive ceiling falls to √(60²−55²) ≈ 24.0 kvar. There is an 11.0 kvar gap, so the reactive screen fails.']],
    check: ['What has to be checked even when local energy supply exceeds the island’s expected energy demand?', ['Only the energy forecast interval', 'Voltage reference and instantaneous P/Q limits', 'Only the utility import meter calibration'], 1, 'An energised island needs a reference and sufficient instantaneous electrical capability independently of its energy budget.'],
    lab: 'microgrid',
    labPrompt: 'Open the utility switch. The battery takes over 44 kW. What happens to the frequency? Close the switch, raise the solar output to 55 kW and open it again. Why can the station not run alone now?',
    labModelNote: 'The battery supplies no reactive power here, which is a simplification. The figures describe a steady state after the switch has moved. The moment of switching and the energy left in the battery need separate checks. The frequency band is an example.',
    sources: [sources.microgrids, sources.inverters, sources.ieee1547],
  }),
  lesson({
    id: 'smart-grid-observability',
    title: 'Measurements, state estimates and coordination',
    summary: 'Follow a meter reading from local equipment to the control system. See how operators combine readings to estimate the grid’s condition and check that equipment carried out a command.',
    outcome: 'Identify valid measurements and separate state estimates, commands and confirmed device states.',
    prerequisites: ['microgrid-operation', 'network-admittance'],
    minutes: 15,
    intuition: 'The operator display shows an open switch command and still reports current in the branch. The command time, physical status time and reading time can differ.',
    conceptFigures: {
      'Measurement types support different timescales': 'sampling-speeds',
      'Estimate a consistent state from redundant evidence': 'meter-fit',
      'Close a command with confirmed physical evidence': 'stale-reading',
    },
    concepts: [
      ['Measurement types support different timescales', 'Supervisory control and data acquisition (SCADA) gathers statuses and measurements and supports supervisory commands.\n\nA phasor measurement unit (PMU) reports waveform-derived phasors with a common time reference.\n\nAdvanced metering infrastructure (AMI) connects customer-scale metering and can support load estimates and planning. Each source has a sampling interval, reporting delay, time quality and measurement boundary. Faster reporting does not guarantee trustworthy timing.'],
      ['Estimate a consistent state from redundant evidence', String.raw`A **state estimator** combines measurements aligned to one time to estimate the grid condition at that moment. It can represent those measurements as $z=h(x)+e$.

The vector $z$ carries time-aligned measured quantities, such as MW and kV. The state $x$ contains model voltages and angles, $h$ predicts the measurements from that state and current topology, and $e$ is error in each measurement’s units.

Weighted least squares minimises $\sum_i[(z_i-h_i(x))/\sigma_i]^2$, dimensionless after dividing by each assumed measurement standard deviation $\sigma_i$.

A grid is **observable** when there is enough independent information to recover the modelled state, locally for a nonlinear model. A bad topology can yield misleading residuals or estimates.`],
      ['Close a command with confirmed physical evidence', 'A smart grid combines sensing, communication, estimation and controls across local and supervisory layers. Distribution management systems can coordinate voltage and switching studies.\n\nA DER management system can aggregate setpoints and resource constraints. Treat a command acknowledgement, actual switch indication and power measurement as different observations. Reconcile timestamp, instrument quality, topology and fallback state before relying on each.'],
    ],
    figureAfter: 'Close a command with confirmed physical evidence',
    example: ['Resolve an apparent disagreement', 'At 12:00:05 the supervisory system confirms the switch is open. A nonzero feeder flow labelled 11:59:50 describes an earlier topology and cannot confirm the new state. Compare time-aligned readings on both sides and verify that the current measurement is from the intended circuit.'],
    practice: [['Two readings on a model predict residuals of 4 kW and 2 kW. Their standard deviations are 8 kW and 1 kW. Which contributes more to independent weighted squared error?', 'The squared normalised residuals are (4/8)² = 0.25 and (2/1)² = 4. The second reading contributes more despite the smaller raw error.']],
    check: ['Which observation directly supports the present switch position?', ['A scheduled power-flow value', 'A command submission acknowledgement', 'A fresh validated position indication'], 2, 'A fresh device indication distinguishes observed position from the request or an estimated state.'],
    sources: [sources.planning, sources.interconnection, sources.securityStudies],
  }),
  lesson({
    id: 'grid-cosimulation',
    title: 'Benchmarking and co-simulation',
    summary: 'Set up two simulation tools to study the same grid. Define what electrical values they exchange, when they exchange them, and how to repeat the study.',
    outcome: 'Specify a voltage/power interface, benchmark the coupled base case, and test timing sensitivity.',
    prerequisites: ['smart-grid-observability', 'angle-stability'],
    minutes: 20,
    intuition: 'One simulator can model Cedar’s upstream grid as balanced. A second can model the local feeder and track customers that load its phases unevenly. The tools need to agree on which connection they share and what voltage and power at that point mean.',
    conceptFigures: {
      'Assign each question to an appropriate solver': 'who-solves-what',
      'Verify the shared state and the time order': 'hold-step',
    },
    concepts: [
      ['Assign each question to an appropriate solver', 'MATPOWER supports AC and DC network power flow and optimisation.\n\nIts case9 is a small benchmark with known inputs. pandapower provides Python-based AC, DC and asymmetric three-phase power flow interfaces. EPRI OpenDSS supports multi-phase distribution studies and sequential quasi-static time series.\n\nThe IEEE PES 13-bus feeder tests asymmetric phase modelling and controls. GridPACK supports parallel large-network studies and dynamics. A local browser case illustrates equations. Use reference cases and suitable external studies for richer comparisons.'],
      ['Define the exchange before connecting tools', 'In a transmission–distribution co-simulation, the upstream solver can send feeder-head voltage magnitude and angle or phase data.\n\nThe downstream feeder returns complex power at the same metering point. State line-to-line versus phase RMS, reference angle, phase order, units, bases and whether import is positive into the feeder.\n\nMap the downstream result to the upstream positive-sequence model and record what asymmetry that aggregation discards.\n\nTools such as HELICS pass data between the simulations, called **federates**, and keep their clocks in order. It leaves electrical models and numerical coupling choices to the study.'],
      ['Verify the shared state and the time order', 'Initialise the uncoupled solvers, then iterate boundary voltage and power at the initial time when coupling is strong.\n\nAt each later exchange, use the granted logical time and define whether an earlier value is held, interpolated or iterated. A time grid aligns updates. Check the electrical interface separately for algebraic consistency.\n\nCompare voltage and power residuals, refine exchange steps, and replay an event with the same ordering. Record tool versions and data provenance. Distribute independent cases first unless coupled workload and communication justify parallel decomposition.\n\nFor optional follow-up, see [Coordinate HELICS time grants](#course/distributed-simulation/helics-time-grants) for logical-time exchange and [Strong and weak scaling](#course/hpc/hpc-strong-weak-scaling) for measuring parallel scaling.'],
    ],
    figureAfter: 'Define the exchange before connecting tools',
    example: ['One exchange and a refinement check', 'At logical time 0.00 s, initialise the Cedar feeder head with 10 kV line-to-line RMS and zero positive-sequence angle.\n\nAt 0.25 s the upstream solver holds that voltage for the next interval. The feeder publishes its three-phase sum +0.40 MW and +0.10 Mvar at the same meter. The first consuming upstream step is 0.25 s, with net injection −0.40 MW and −0.10 Mvar. The balanced aggregate omits phase imbalance.\n\nIf import jumps another 0.40 MW just after that exchange, the discrepancy over the 0.25 s hold is bounded by 0.10 MJ. Halving the interval to 0.125 s bounds it at 0.05 MJ.\n\nCheck both signs and compare aligned paired boundary readings to within a fictional 0.001 MW and 0.001 Mvar, then separately report the change in minimum voltage when refining the time step.'],
    practice: [['An upstream solver reads a feeder import of +0.7 MW as +0.7 MW of bus generation. How can a benchmark detect the mismatch?', 'Compare the two balances at the agreed metering point. A 0.7 MW feeder import should appear as −0.7 MW injection into the upstream bus with its generation-positive convention. Test a zero-transfer case and a known one-way transfer before coupling controls.']],
    check: ['Which evidence tests whether the co-simulation result depends on time exchange resolution?', ['Pinning both solver versions only', 'Repeating with a smaller exchange step', 'Converting every value to per unit'], 1, 'A step-refinement comparison probes the effect of exchange timing on the selected results. Record convergence and interface balance as separate checks.'],
    applications: 'For an external exercise, save a versioned MATPOWER case9 and IEEE PES 13-bus feeder baseline with the tool versions. Run case9 in AC and DC modes, and run an OpenDSS feeder snapshot at its baseline head voltage. Record bus voltage magnitudes, active and reactive balances, branch direction and control states. Keep the two standalone baselines as regression cases.\n\nFor a synthetic coupled case, replace an explicit upstream load with the feeder on a declared voltage/base interface, preserving the net load definition. Start with controls frozen and exchange at an agreed time, then iterate the boundary voltage and import until both changes meet stated tolerances.\n\nRelease controls one layer at a time.\n\nIn a HELICS-coordinated replay, log each grant, published value and first consuming step. Repeat with half the exchange interval and compare peak active import and minimum phase voltage.',
    sources: [matpower('4–6', 'Network studies'), sources.case9, sources.pandapower, sources.openDss, sources.feeders, sources.gridpack, sources.helics],
  }),
];
