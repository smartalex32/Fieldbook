import { sources } from './sources.js';

export const experiment = [
  {
    id: 'synthetic-co-simulation',
    title: 'Run a two-tank co-simulation',
    summary: 'Check the two-tank calculation against a known answer and see how the exchange interval changes the result.',
    minutes: 25,
    outcome: 'Reproduce a synthetic run, compare coupling steps and test conservation, accuracy and stability separately.',
    prerequisites: ['coupling-and-model-interfaces'],
    intuition: 'Two people share a bill by passing coins across the table, and each time they look at the difference before deciding how much to pass. If they look often, they soon end up level. If they look rarely and pass too much, the money swings back and forth. No coin is lost, yet they never settle. Two linked water tanks can do the same.',
    concepts: [
      { title: 'Publish, exchange, then advance', text: String.raw`Two tanks stand on the same level floor. Each has a base area $A=1$ m². Tank A starts 3 m deep and tank B 1 m deep. No water enters or leaves the pair.

Water flows from the deeper tank to the shallower one, faster when the gap is larger. A small program called the coupler works out the flow as $q=K(z_A-z_B)$. Here $q$ is in cubic metres per second, $z_A$ and $z_B$ are the depths in metres, and $K=0.25$ m²/s is the conductance, which says how easily water passes. A positive flow goes from A to B.

At each exchange both tanks publish their depth, the coupler works out one flow, and each tank then moves forward by itself using that same flow:

$$z_A(t+h)=z_A(t)-hq/A,\qquad z_B(t+h)=z_B(t)+hq/A$$

Here $t$ is the simulation time and $h$ is the communication step, both in seconds. For a steady flow, each tank’s sum is exact. The error comes from holding the flow steady, when real water would slow down as the gap closes.` },
      { title: 'A conserved total can hide an unstable difference', text: String.raw`Subtract the new B depth from the new A depth. The loss from A and the gain to B both shrink the gap:

$$g(t+h)=(z_A-hq/A)-(z_B+hq/A)=g(t)-2hq/A=(1-2Kh/A)g(t).$$

The initial gap is 2 m and the initial held flow is 0.50 m³/s. Compare the first exchange in two runs:

| Exchange interval | Transferred volume | New A depth | New B depth | New gap |
| --- | --- | --- | --- | --- |
| 1 s | 0.50 m³ | 2.50 m | 1.50 m | 1.00 m |
| 2 s | 1.00 m³ | 2.00 m | 2.00 m | 0.00 m |

The 2 s run reaches an equal depth in one update because it holds the initial flow for the whole interval. If the flow could change at every moment, it would fall as the gap shrinks. The gap $g=z_A-z_B$ would then close at a rate of $dg/dt=-(2K/A)g$, which gives the exact answer:

$$g(t)=g(0)e^{-2Kt/A}$$

Here $g$ is in metres and $e\approx2.718$.

In the stepped run, each exchange multiplies the gap by $1-2Kh/A$. The gap shrinks only if the size of this multiplier is less than 1, so the step must be shorter than $A/K=4$ s. At 4 s the multiplier is $-1$ and the levels swap for ever. At 8 s it is $-3$ and the gap grows.

In every case the total volume stays the same. So make three separate checks: is the volume kept, are the depths possible, and does the result match the exact curve?` },
      { title: 'Run and compare the traces', text: 'You can run this model on your own computer. Open Course sources and expand Reproducible two-tank example for the JavaScript files and the commands.\n\n1. Run it twice with a 1 s step and compare the two output files. They should be identical.\n2. Run it with steps of 0.5, 4 and 8 s.\n3. For each run, look at both depths and the largest difference from the exact gap. Write down when a depth first goes below zero.\n\nEvery run ends at 24 s. The whole thing is one small program that needs nothing else installed. It has no network and no simulation framework, and it does not claim to describe real pipes.' },
    ],
    figureAfter: 'Publish, exchange, then advance',
    conceptFigures: { 'A conserved total can hide an unstable difference': ['first-exchange', 'gap-multiplier'] },
    lab: 'coupling-step',
    labPrompt: 'Start with a 1 s step and press Play. Compare it with 0.5 s, 4 s and 8 s. In which runs does the gap close? In which is a depth impossible, although no water has been lost?',
    labModelNote: 'The model lets a depth go below zero, so that the failure can be seen. A real tank would run dry. The chart stops at a gap of 4 m, and the numbers go on.',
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
    intuition: 'A phone call, a signed letter and a noticeboard all carry words. You would not use a noticeboard for an emergency, or a phone call for a contract. In the same way, a driving exercise, a power study and a weather dashboard all send messages with times on them, and each needs something different.',
    concepts: [
      { title: 'What each approach is designed to do', text: `| Approach | Exchange and time | Civil fit and remaining work |
| --- | --- | --- |
| Distributed Interactive Simulation (DIS) | Standard Protocol Data Units for entity state and other defined exchanges. Many interactive profiles prioritise timely state. The entity-state path does not grant safe simulation advances. | Use for a transport rehearsal with compatible entity-state participants. Agree on profiles, frames, authority and freshness. |
| High Level Architecture (HLA) | A shared Federation Object Model with runtime infrastructure services for declarations, lifecycle, ownership and optional time-managed delivery. | Use for a multi-team transit or emergency-planning study needing a common federation model and controlled object and time semantics. Integrate solvers and define scenario-specific meanings. |
| Hierarchical Engine for Large-scale Infrastructure Co-Simulation (HELICS) | Named values, addressed messages and dependency-aware time coordination with relevant grants. | Use for grid and charging models, or coupled runoff and storage models. Specify solver exchange, unit conversion and convergence separately. |
| Conventional messaging, here Message Queuing Telemetry Transport (MQTT) 5.0 | Topic-based operational delivery with defined Quality of Service (QoS) and ordering scope. | Use to collect environmental field readings or publish dashboard status. Add schema, age and duplicate policies. Synchronisation and model ownership must be supplied if used for co-simulation. |` },
      { title: 'Delivery guarantees have a scope', text: 'A promise about delivery covers less than it seems to. In MQTT, senders publish to a named topic and a server passes the message to everyone who has subscribed. Quality of Service 1 means at least once, so the same reading can come twice. Messages are kept in order only within one sender, one topic and one Quality of Service level.\n\nNothing in this sorts messages from different senders by simulation time, or says that a program may move its clock on.\n\nYou can build your own coordinator on top of ordinary messaging. Then the grants, the tie rule and the proof that they work are your responsibility.' },
      { title: 'A bridge translates behaviour too', text: 'A bridge is a program that connects two of these systems. It does more than copy bytes. It has to tell the receiving system what run and time each update belongs to.\n\nSuppose a HELICS run sends results to a dashboard. Label each value with the run and the simulation time. Make sure a slow dashboard cannot hold up the run, and that old values cannot flow back into it.\n\nThe other direction is harder. If a person at a display controls a model that waits for grants, decide how a moment of real time becomes a simulation time, and what to do with an input that comes too late.' },
    ],
    conceptFigures: { 'What each approach is designed to do': 'three-needs', 'Delivery guarantees have a scope': 'sent-twice', 'A bridge translates behaviour too': 'bridge-one-way' },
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
    intuition: 'You bake the same cake twice and it comes out differently. Same recipe, same oven. Later you remember that the butter was cold the second time. Unless you wrote that down, you will never explain it. A simulation run needs notes that are good enough to repeat it.',
    concepts: [
      { title: 'Baseline and initialise', text: 'Write a run manifest, a list of everything needed to repeat the run:\n\n- the version of every program, and its input data\n- the settings, units and coordinate frames\n- how often data is exchanged, and the rule for ties\n- the starting values\n- the random seeds. A seed is the starting number that fixes a list of random numbers\n\nDo not let time move until every model has received its real starting values. Decide in advance how long to wait, what to use instead and when to give up.\n\nIf an input can take effect later than it was sent, log both times.' },
      { title: 'Determinism is an evidence target', text: 'A deterministic run gives the same results every time it starts from the same inputs and follows the same order of events, ties included.\n\nA replay feeds recorded inputs back into the models. The same seed is not enough. If two models take numbers from one list, the order in which they ask decides who gets which number. Give each model its own list, or record the order.\n\nDecide how you will compare the two runs. For a small model on one computer, ask for an exact match. Different computers can round the last digits differently, so there you need a stated tolerance, plus facts that must match exactly, such as the order of events. The result you compare with is called the oracle.' },
      { title: 'Drain and label the outcome', text: 'Say whether an event exactly at the stop time counts. Say which messages must be handled before the run is over.\n\nThe clock can reach the end while records are still waiting to be saved. To drain a run is to finish that waiting work. Drain it first, then write the final status and let the programs go.\n\nIf one program failed on the way, the run may still be useful. Label it, name the substitute inputs, and limit what you claim from it.' },
    ],
    conceptFigures: { 'Baseline and initialise': 'default-input', 'Determinism is an evidence target': 'seed-order', 'Drain and label the outcome': 'drain-before-stop' },
    lab: 'replay-a-run',
    labPrompt: 'The replay starts from a default level, and the alarm never comes. Turn on Recorded starting level and check that the lines meet. Then turn off Recorded request order. At which step does the replay first go wrong?',
    labModelNote: 'The basin, its rain and its demand are invented. In a replay without the recorded order, demand asks first at every third step.',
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
    intuition: 'Four people put up a tent faster than one. Twenty people mostly talk to each other. Computers sharing a simulation behave the same way. And a tent that goes up quickly but falls over is no use, so the speed of a run and the truth of its answer have to be checked separately.',
    concepts: [
      { title: 'Communication and the critical path', text: String.raw`A partition is the way the model is divided between programs. Pieces that exchange a lot should stay together.

Suppose there are $N$ programs and each sends one message to every other in each tick. That makes $N(N-1)$ deliveries per tick. Doubling the programs makes about four times as many. It helps to send only to those who need the data, to combine small messages, or to divide the model differently.

Adding computers cannot make a tick shorter than its longest chain of work in which each part waits for the one before. That chain is the critical path. To shorten the run, shorten the chain.

Measure where the time goes: computing, waiting for grants, sending data, queues and repeated work. Show the spread of the times as well as the average, and say what the test conditions were.` },
      { title: 'Verification and validation ask different questions', text: 'Verification asks whether the program does the sums it was meant to do. Try values with known answers, compare with an exact solution, check that nothing is lost, use smaller steps, and test cases that ought to fail.\n\nValidation asks whether the model is close enough to the real thing for a stated use. It needs measurements from the real system, with their uncertainty.\n\nAccreditation, where it is required, is a formal decision by a responsible authority that a model may be used for one purpose.\n\nPassing every message test does not show that a model can predict a real flood.' },
      { title: 'Make the performance comparison fair', text: 'Speed-up is the wall time of the first run divided by the wall time of the new one. It means something only if both runs do the same job. Use the same scenario, the same level of detail and the same length of simulated time.\n\nThen choose what to vary. You can keep the work fixed and add computers, or let the work grow with them. Say which.\n\nRecord the computers, the network, the message rates and any warm-up. Check the answers together with the times. A run that is faster because it lost messages is a different run.' },
    ],
    conceptFigures: { 'Communication and the critical path': ['everyone-to-everyone', 'critical-path'], 'Verification and validation ask different questions': 'two-questions' },
    lab: 'scale-out',
    labPrompt: 'With everyone writing to everyone, try 2, 4, 8 and 16 computers. Where does adding computers stop helping? Then choose Two neighbours and compare 8 and 16.',
    labModelNote: 'The times are example values: 32 ms of work shared evenly, plus 1.5 ms for each message a program receives. A real run also has uneven work and network limits.',
    examples: [{ title: 'Cut fan-out and preserve a trace oracle', text: 'With eight simulators sending one message to each peer per tick, there are 8 × 7 = 56 recipient deliveries. If each subscriber needs exactly two distinct publishers, there are 8 × 2 = 16 deliveries per tick. Check which received values contribute to the decision, then rerun the same case and compare its trace and outcomes while measuring grant waits and bytes.' }],
    questions: [
      { prompt: 'An eight-host run finishes in 20 s instead of 36 s but silently skips 5% of its coupling messages. What claim can you make?', answer: 'The elapsed time ratio is 36/20 = 1.8 for those runs. It is not an equivalent-work speedup result without accounting for changed inputs and errors. Repeat with the same model behaviour and report the delivery policy.' },
      { prompt: 'The two-tank example matches its analytical curve within tolerance. What evidence is needed before it predicts a real basin?', answer: 'Verify the implementation as before, then validate the model assumptions and parameter ranges against measured behaviour and uncertainty for the intended basin and decision. A synthetic analytical match supplies verification evidence only.' },
    ],
    sources: [sources.credibility, sources.scaling, sources.fujimoto, sources.coupling],
  },
];
