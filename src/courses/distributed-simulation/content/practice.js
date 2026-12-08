import { sources } from './sources.js';

export const experiment = [
  {
    id: 'synthetic-co-simulation',
    title: 'Run a two-tank co-simulation',
    summary: 'Check the two-tank calculation against a known answer and see how the exchange interval changes the result.',
    minutes: 25,
    outcome: 'Reproduce a synthetic run, compare coupling steps and test conservation, accuracy and stability separately.',
    prerequisites: ['coupling-and-model-interfaces'],
    intuition: 'Two tanks of equal area exchange water through a simple connection. Both models agree on the exchanged flow, so total volume looks correct. Their depths can still oscillate or become negative.',
    concepts: [
      { title: 'Publish, exchange, then advance', text: String.raw`Each tank has a cross-section $A=1$ m², a shared zero datum and an initial depth of 3 m for tank A or 1 m for tank B. There is no source or drain. The coupler computes a flow $q=K(z_A-z_B)$, where $q$ is in cubic metres per second, conductance $K=0.25$ m²/s, and $z_A$, $z_B$ are depths in metres. Positive flow leaves tank A and enters tank B. At each exchange, both publish current depth, the coordinator samples one signed flow, and the tanks advance independently with opposing volume changes from that same held flow.

$$z_A(t+h)=z_A(t)-hq/A,\qquad z_B(t+h)=z_B(t)+hq/A$$

Here $t$ is the current simulation time and $h$ is the communication step, both in seconds. Each tank’s update is exact for its held input over that interval. Treating the flow as constant between messages creates the error relative to continuous coupling.` },
      { title: 'A conserved total can hide an unstable difference', text: String.raw`Subtract the new B depth from the new A depth. The loss from A and the gain to B both shrink the gap:

$$g(t+h)=(z_A-hq/A)-(z_B+hq/A)=g(t)-2hq/A=(1-2Kh/A)g(t).$$

The initial gap is 2 m and the initial held flow is 0.50 m³/s. Compare the first exchange in two runs:

| Exchange interval | Transferred volume | New A depth | New B depth | New gap |
| --- | --- | --- | --- | --- |
| 1 s | 0.50 m³ | 2.50 m | 1.50 m | 1.00 m |
| 2 s | 1.00 m³ | 2.00 m | 2.00 m | 0.00 m |

The 2 s run reaches an equal depth in one update because it holds the initial flow for the whole interval. In the continuous reference the flow falls as the gap shrinks, and the difference obeys $dg/dt=-(2K/A)g$.

$$g(t)=g(0)e^{-2Kt/A}$$

Here $g=z_A-z_B$ is the depth gap in metres. The discrete gap decays when the multiplier magnitude is less than one, which requires $0<h<A/K$ for these positive constants. At $h=4$ s the multiplier is $-1$, so the levels swap without gap decay. At 8 s it is $-3$, so the gap grows. Adding the updates still preserves total volume. Conservation, valid depth and agreement with the continuous result are separate checks.` },
      { title: 'Run and compare the traces', text: 'Open Course sources and expand Reproducible two-tank example for the JavaScript files and commands. Run the baseline twice at a 1 s step and diff the CSV files. Run at 0.5, 4 and 8 s, inspect both levels and the maximum absolute gap error against the analytical curve, and write down the first negative depth. All traces end at 24 s. This is a dependency-free in-process co-simulation fixture. Each tank computes a local state update, and the coordinator handles exchange and time. There is no framework runtime, packet transport or claim about real hydraulic behaviour.' },
    ],
    figureAfter: 'Publish, exchange, then advance',
    lab: 'coupling-step',
    labPrompt: 'Compare a 1 s step with 0.5, 4 and 8 s. Track peak gap error, volume drift and the first invalid depth while the exact continuous gap decays.',
    labModelNote: 'The model has equal areas, linear conductance, an exact update for held flow, and no pumping, boundaries or dry-tank constraints. Coarse steps deliberately demonstrate the failure.',
    examples: [{ title: 'Advance the first interval by hand', text: 'At 0 s the gap is 2 m and flow is (0.25 m²/s)(2 m) = 0.50 m³/s. Over 1 s the transferred volume is 0.50 m³. With 1 m² cross-sections, the levels become 2.5 and 1.5 m. The gap is 1.0 m. Continuous exchange gives 2 exp(−0.5) = 1.213 m, so the absolute gap error is 0.213 m. Both models have total volume 4 m³.' }],
    questions: [
      { prompt: 'Two 1 m² tanks start at 3.5 m and 0.5 m. Their conductance is 0.25 m²/s. What depth pair follows from one 1 s held-flow exchange?', answer: 'The initial gap of 3 m gives 0.75 m³/s. Moving 0.75 m³ yields depths of 2.75 m and 1.25 m.' },
      { prompt: 'Two 1 m² tanks start at 3.5 m and 0.5 m. Their conductance is 0.25 m²/s. What depth pair follows from one 3 s held-flow exchange?', answer: 'The initial flow is 0.75 m³/s and the held-flow update moves 2.25 m³. Depths become 1.25 m and 2.75 m.' },
      { prompt: 'Tank A starts higher than B. A held-flow update ends with a signed A-minus-B depth gap of −1.5 m. What does the sign indicate?', answer: 'Tank B is now higher, so the update overshot the equal-depth state.' },
      { prompt: 'Two 1 m² tanks start at depths of 3 m and 1 m. The starting exchange rate is 0.50 m³/s from the higher tank. What depth pair follows if the rate is held for one 4 s step?', answer: 'The step moves 2 m³ from the first tank to the second, leaving depths of 1 m and 3 m.' },
      { prompt: 'With a 4 s communication step, the synthetic two-tank model\'s signed gap changes from +2 m to −2 m at its first update. Does the repeated model step converge?', answer: 'No. Each step reverses the sign and preserves the size of the gap. It oscillates without damping.' },
      { prompt: 'Two 1 m² tanks start at 3 m and 1 m. The held rate is 0.50 m³/s out of the first tank for an 8 s step. When does the discrete solution first report a negative depth?', answer: 'The first update at 8 s transfers 4 m³, taking the first tank from 3 m to −1 m.' },
      { prompt: 'A closed two-tank computation starts with 4 m³ total. After an update, its 1 m² tanks have depths of −1 m and 5 m. Does the conservation check detect missing total volume?', answer: 'No. The two volume contributions still sum to 4 m³. A separate physical validity check is needed for nonnegative depth.' },
    ],
    sources: [sources.coupling, sources.fmi, sources.helicsTiming],
  },
  {
    id: 'architecture-selection',
    title: 'Choose between DIS, HLA, HELICS and messaging',
    summary: 'Select an exchange approach from the required meaning, timing and evidence of a civil system.',
    minutes: 18,
    outcome: 'Justify a choice for a grid, transport or environmental system and identify the obligations left with the application.',
    prerequisites: ['interactive-state-exchange', 'hla-federation-lifecycle', 'helics-time-grants'],
    intuition: 'One city team is testing transport displays with people in the loop. Another is comparing scenarios for an electric feeder. A third just needs to deliver field observations to a dashboard. All three exchange timestamped messages.',
    concepts: [
      { title: 'What each approach is designed to do', text: `| Approach | Exchange and time | Civil fit and remaining work |
| --- | --- | --- |
| Distributed Interactive Simulation (DIS) | Standard Protocol Data Units for entity state and other defined exchanges. Many interactive profiles prioritise timely state. The entity-state path does not grant safe simulation advances. | Use for a transport rehearsal with compatible entity-state participants. Agree on profiles, frames, authority and freshness. |
| High Level Architecture (HLA) | A shared Federation Object Model with runtime infrastructure services for declarations, lifecycle, ownership and optional time-managed delivery. | Use for a multi-team transit or emergency-planning study needing a common federation model and controlled object and time semantics. Integrate solvers and define scenario-specific meanings. |
| Hierarchical Engine for Large-scale Infrastructure Co-Simulation (HELICS) | Named values, addressed messages and dependency-aware time coordination with relevant grants. | Use for grid and charging models, or coupled runoff and storage models. Specify solver exchange, unit conversion and convergence separately. |
| Conventional messaging, here Message Queuing Telemetry Transport (MQTT) 5.0 | Topic-based operational delivery with defined Quality of Service (QoS) and ordering scope. | Use to collect environmental field readings or publish dashboard status. Add schema, age and duplicate policies. Synchronisation and model ownership must be supplied if used for co-simulation. |` },
      { title: 'Delivery guarantees have a scope', text: 'MQTT QoS 1 allows repeated delivery, and its ordered-topic rules apply within a specified sender and topic scope. Protocol delivery neither orders application effects across publishers by simulated timestamp nor establishes that a state transition may be committed. A purpose-built coordinator can run over conventional messaging. Then its grants, tie policy and correctness evidence belong to the application.' },
      { title: 'A bridge translates behaviour too', text: 'A bridge does more than copy bytes. It has to tell the receiving system what run and time each update belongs to.\n\nIf a HELICS grid run publishes status to an operations dashboard, stamp output with run and simulation time. Prevent a slow or reconnecting dashboard from advancing the simulation or supplying stale state. If an interactive display drives a time-managed model, specify the mapping between its wall-clock samples and simulated input times, and what the time-managed side should do with late input.' },
    ],
    examples: [{ title: 'Choose for a feeder and a field dashboard', text: 'The feeder needs the charger’s scheduled changes at the right simulated time while both run faster than real time. Choose time-coordinated co-simulation, such as HELICS, and document grants and coupling tests. The field dashboard needs a recent temperature per sensor, even when the simulation is stopped. Use conventional messaging for that path with explicit timestamp, identity, freshness and duplicate handling.' }],
    questions: [
      { prompt: 'Two compatible cab simulators only need responsive positions for a human rehearsal. What makes a DIS entity-state profile plausible?', answer: 'The receiving displays can use recent snapshots and short bounded extrapolation without waiting for causal grants. The team still needs compatible protocol profiles, coordinates and a stale-state policy.' },
      { prompt: 'Which approach directly provides per-instance attribute ownership transfer for an inter-agency transport study?', answer: 'High Level Architecture provides ownership management services through the runtime infrastructure. The federation must still specify which transfers are permitted and how readiness is confirmed.' },
    ],
    sources: [sources.dis, sources.hla, sources.interface, sources.helicsTiming, sources.mqtt],
  },
];

export const evidence = [
  {
    id: 'lifecycle-and-replay',
    title: 'Start, stop and reproduce a run',
    summary: 'Define initial and final exchange, record causal decisions and choose a replay criterion.',
    minutes: 17,
    outcome: 'Specify a run manifest and a replay oracle, or expected result used for comparison, including the treatment of late inputs and partial failure.',
    prerequisites: ['synthetic-co-simulation', 'hla-federation-lifecycle'],
    intuition: 'A study of water controls gives different first thresholds on two runs from the same seed. One model used a default water level for its first interval because its input had not arrived.',
    concepts: [
      { title: 'Baseline and initialise', text: 'Record build, model data, participant identity and versions, runtime configuration, schema, units and frames, communication schedule and tie rules, initial state and random seeds per stream. Require compatible participants and explicit initial exchange before advancing. Choose timeouts, fallback and failure semantics before running. Log both the source timestamp and the applied timestamp if they can differ.' },
      { title: 'Determinism is an evidence target', text: 'A deterministic run gives the same specified results when it starts from the same inputs and follows the same event order, including how it breaks ties. State the conditions under which you expect that match. Replay feeds recorded inputs back to the models. Match model builds, initial state, solver settings and random streams, and log external inputs, delivery and commit decisions when they affect results. A seed is insufficient when execution order controls which model consumes each random number. Choose exact trace comparison for a pinned small fixture, or stated numerical tolerances and event invariants across floating-point environments.' },
      { title: 'Drain and label the outcome', text: 'Specify whether the stop time is included and which messages must be applied or recorded before completion. A run can stop advancing while a logger still has queued records. Drain required work, write final checks and status, and release the participants. In a partial failure, a degraded run can still supply useful evidence if it identifies the substitute inputs and limited claims. A timeout alone cannot distinguish delay from a crashed participant.' },
    ],
    examples: [{ title: 'Replay a tied transport decision', text: 'Pin the model versions and initial state, then replay a recorded occupancy change and signal decision at 10 s. Check the occupied-first phase rule, assert identical event IDs and order across two runs, and compare reported continuous values with the chosen tolerance. Keep the wall arrival timestamps for diagnosis even if the replay uses simulated timestamps and the phase rule.' }],
    questions: [
      { prompt: 'An operator changes a control at simulation time 21 s but the model applies it at 22 s. What does the trace need to support analysis and replay?', answer: 'Record the source and applied timestamps, actor and control value, sequence or tie key, and the policy that mapped the input to 22 s. Use the applied order when trying to reproduce model effects.' },
      { prompt: 'The stop marker is reached and the recorder still has two required final events. What should happen?', answer: 'Drain and confirm both events before claiming successful completion, or label the output incomplete and record why. A simulation clock at its target does not prove that evidence reached storage.' },
    ],
    sources: [sources.helicsStages, sources.interface, sources.credibility, sources.lamport],
  },
  {
    id: 'scaling-and-credibility',
    title: 'Measure scale and verify the evidence',
    summary: 'Design timing, numerical and interoperability tests whose results support a specific simulation use.',
    minutes: 19,
    outcome: 'Estimate communication growth, select meaningful performance measurements and separate verification from validation.',
    prerequisites: ['lifecycle-and-replay', 'architecture-selection'],
    intuition: 'An environmental forecast speeds up after partitioning it across four computers, then slows down on eight. Even its fastest run could be unsuitable if the coupling changes the predicted flood peak.',
    concepts: [
      { title: 'Communication and the critical path', text: String.raw`A partition assigns model work to participants. Keep strongly interacting pieces close when possible. If each of $N$ participants sends one copy to every other per tick, the number of directed deliveries is $N(N-1)$ per tick. This counts recipient deliveries, even if multicast reduces the number of physical transmissions at the origin. Subscription filtering, aggregation and partition changes can reduce unnecessary deliveries. A critical path is the chain of dependent work that limits completion time. Measure grant wait, step compute, delivered bytes, queue depth, pace misses and rollback work. Report distributions and the run conditions, not just mean latency.` },
      { title: 'Verification and validation ask different questions', text: 'Verification checks whether the implementation solves the declared model and contract correctly. Compare known unit and frame vectors, ordered traces, analytical results, conservation, negative cases and step refinement. Validation checks whether model behaviour is adequate for an intended use by comparing with relevant observations or physical benchmarks and recording uncertainty and limits. Accreditation, when required, is a decision by the authority for a specific use. A roomful of passing protocol tests alone cannot establish that a model predicts field behaviour.' },
      { title: 'Make the performance comparison fair', text: 'Keep the starting scenario and level of model detail the same. Decide whether to test more computing participants with the same work or increase the work as you add participants. Record simulated horizon, input and output rates, hardware, topology, warm-up and policies. At a fixed horizon, the ratio of baseline wall duration to candidate wall duration gives speedup. Compare correctness and wall timing together. Smaller runtime with lost causal inputs is a different run.' },
    ],
    examples: [{ title: 'Cut fan-out and preserve a trace oracle', text: 'With eight simulators sending one message to each peer per tick, there are 8 × 7 = 56 recipient deliveries. If each subscriber needs exactly two distinct publishers, there are 8 × 2 = 16 deliveries per tick. Check which received values contribute to the decision, then rerun the same case and compare its trace and outcomes while measuring grant waits and bytes.' }],
    questions: [
      { prompt: 'An eight-host run finishes in 20 s instead of 36 s but silently skips 5% of its coupling messages. What claim can you make?', answer: 'The elapsed time ratio is 36/20 = 1.8 for those runs. It is not an equivalent-work speedup result without accounting for changed inputs and errors. Repeat with the same model behaviour and report the delivery policy.' },
      { prompt: 'The two-tank fixture matches its analytical curve within tolerance. What evidence is needed before it predicts a real basin?', answer: 'Verify the implementation as before, then validate the model assumptions and parameter ranges against measured behaviour and uncertainty for the intended basin and decision. A synthetic analytical match supplies verification evidence only.' },
    ],
    sources: [sources.credibility, sources.scaling, sources.fujimoto, sources.coupling],
  },
];
