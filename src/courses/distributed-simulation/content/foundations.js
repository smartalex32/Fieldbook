import { sources } from './sources.js';

export const federation = [
  {
    id: 'federation-basics',
    title: 'Why run a simulation across computers?',
    summary: 'Classify a run by how it divides work and who or what operates the participating systems.',
    minutes: 12,
    outcome: 'Distinguish a distributed run, concurrent work inside a run and independent replications. Classify participants in a civil transport exercise.',
    intuition: 'A tram operator and a traffic signal engineer use separate simulators. A simulated tram crossing changes the signal plan, and the new plan changes the tram operator’s next action. Both stations must see effects from the same exercise.',
    concepts: [
      { title: 'One run with several participants', text: 'A distributed simulation lets separate programs run parts of the same scenario and tell each other what happens. The programs can run on different computers. Each process owns part of the state and learns about other parts through messages. A federation is a group of participating applications organised around one shared simulation. A federate is a participant, such as the tram simulator, the signal model or a recorder.' },
      { title: 'What runs concurrently', text: 'Parallel simulation executes parts of a run concurrently, for example splitting a fluid solver across cores to finish a forecast faster. A distributed run can also be parallel. Distribution often serves another purpose, such as keeping an operator station in each city or reusing separate simulators. Twenty independent forecasts on twenty machines are parallel replications. They exchange no simulated events within a shared run.' },
      { title: 'People and equipment in the loop', text: 'In a live component, real people use real equipment, such as an operator driving an instrumented test tram on a closed track. In a virtual component, real people use simulated equipment, such as a trainee at a tram cab simulator. A constructive component represents the actors and equipment in software, such as a model that generates passenger arrivals and vehicle movements. A run can combine these roles, and the appropriate degree of detail depends on what the exercise must measure.' },
    ],
    examples: [{ title: 'Draw the participant boundary', text: 'A field crew operates a real signal cabinet in an isolated test yard, a trainee drives a simulated tram, and software creates 30 background vehicles. Classify the cabinet exercise as live, the cab as virtual and the background traffic as constructive. Make the first two participants explicit because their inputs arrive on a human timescale. A background vehicle can be an entity in one traffic federate without running as its own process.' }],
    questions: [
      { prompt: 'A 12-core solver advances one weather model on one host. What kind of parallel execution is this?', answer: 'It is parallel computation within a single simulation run.' },
      { prompt: 'Twelve solvers each run a different weather scenario with no shared simulation state. What kind of parallel execution is this?', answer: 'It is replication across independent runs. A federation is unnecessary for this parallel scenario sweep.' },
      { prompt: 'A person clicks Start on a dashboard, then software makes every vehicle decision. Which role describes the traffic component?', answer: 'Constructive. Starting the run is different from continuously performing the driver role during execution.' },
    ],
    takeaways: 'Pick the boundary of a run first. Identify who owns state, how work overlaps and where human or physical equipment imposes pacing limits.',
    sources: [sources.fujimoto, sources.nasaLvc],
  },
  {
    id: 'interoperability-contracts',
    title: 'A shared contract for a federation',
    summary: 'Trace a state update through a federation and identify the agreements that make it interpretable.',
    minutes: 15,
    outcome: 'Separate transport, encoding and semantic interoperability, and specify the minimum metadata for a shared state update.',
    prerequisites: ['federation-basics'],
    intuition: 'A display receives a valid value of 12 from the tram model. It places the tram 12 metres east of its origin. The sender meant 12 metres along the track from a different origin.',
    concepts: [
      { title: 'From producer to consumer', text: 'The publisher declares and provides an update. A subscriber declares which updates it wants. Middleware is the software that routes or coordinates exchange between participants. Some designs send peer to peer and others use middleware. Each receiver maintains its own representation of remote state. A copy can be stale even when all messages delivered so far decoded correctly.' },
      { title: 'Three kinds of agreement', text: 'Three agreements make the value 12 useful. The receiver must get the message, decode it as a number, and know which track, unit and starting point that number refers to.\n\nTransport interoperability means the endpoints can exchange data under a chosen delivery policy. Encoding interoperability means both can parse the fields and types. Semantic interoperability means both interpret the values and behaviour the same way. A schema specifies structure. A shared scenario agreement adds run identity, units, coordinate frames (origins and axis conventions), timestamp meaning, writer authority and expected behaviour for missing and stale values.' },
      { title: 'State and events carry different promises', text: 'A state update reports a value currently represented by the publisher and may supersede an older snapshot. An event records an occurrence, such as a particular crossing, that may have a non-repeatable effect. If a stale snapshot is expendable, drop it by version or sequence. If a crossing counts once, attach an event identity and make the counting effect idempotent, meaning repeated delivery with the same identity leaves the total unchanged.' },
    ],
    lab: 'federation-timeline',
    labPrompt: 'Play the exchange, then replay it one step at a time. Increase extra wall delay and find which record changes and which event keeps its original simulation timestamp.',
    labModelNote: 'The timeline illustrates one valid trace with a single writer and reliable in-order routing. It does not execute a synchronisation protocol.',
    examples: [{ title: 'Pin the meaning of a position', text: 'Publish object tram-07 with run city-a, schema v2, authoritative publisher Tram, sequence 42, track coordinate 12 m eastbound from marker M, and sample time 5 s since scenario start. A recorder can now distinguish this state from a delayed earlier sample or a message from a previous run. Require subscribers to verify the v2 schema and frame metadata before applying the update.' }],
    questions: [
      { prompt: 'Both sides decode 12 as an integer and agree it represents metres. The display still shows the tram on the wrong branch. Which test would isolate the likely disagreement?', answer: 'Inject known positions on both branches and check the branch ID, origin and axis direction. Successful decoding and matching units leave frame semantics unresolved.' },
      { prompt: 'The distributed simulation recorder receives crossing event C7 twice with the same event identity. What should it count?', answer: 'Count one crossing. Deduplicate the repeated event by its identity.' },
      { prompt: 'The distributed simulation recorder receives a position snapshot numbered 12, then an older snapshot numbered 11. Which snapshot should drive the current position?', answer: 'Keep sequence 12 because it is the newer authoritative position sample.' },
    ],
    sources: [sources.fujimoto, sources.omt, sources.mqtt],
  },
];

export const clocks = [
  {
    id: 'simulation-clocks',
    title: 'Simulation time, wall time and causal order',
    summary: 'Read represented time, elapsed execution time and happens-before as three distinct coordinates.',
    minutes: 16,
    outcome: 'Interpret a trace with multiple clocks and calculate an elapsed wall-time pacing target.',
    prerequisites: ['interoperability-contracts'],
    intuition: 'A replay shows the tram crossing at simulation second 5. The recorder receives that fact 300 ms after the program starts. Each number answers a different timing question.',
    concepts: [
      { title: 'Two clocks and an ordering relation', text: 'Simulation time is the time represented inside the scenario. In this course, wall time means real elapsed time measured on one monotonic clock that never steps backwards. A calendar clock gives dates and can be adjusted. Use its separate timestamps to correlate hosts and record the synchronisation error. Happens-before is a partial order built from earlier actions in the same process, message send before its receive, and paths formed by chaining those relations. Events with neither direction established are concurrent in this sense.' },
      { title: 'Follow a single crossing message', text: 'At wall second 0.10 the tram sends crossing C7 stamped simulation second 5. At wall second 0.30 the signal receives C7 and queues its model effect at simulation second 5. The send precedes the receive in causal order. The 0.20 wall seconds of transport leave the model timestamp at 5. For more causal traces, see [Happens-before and causal paths](#course/distributed-systems/happens-before).' },
      { title: 'A logical clock counts order', text: 'A Lamport clock is a counter for following the possible flow of information. Receiving a message makes the receiver’s counter go past the value on the message. The counter gives no duration in seconds.\n\nA Lamport clock increments before local actions and sends. On receiving a message, take the larger of the local and received counter, then increment. If one event happens-before another, its counter is smaller. A smaller counter alone cannot establish a causal edge. This counter has no seconds. A simulation timestamp has the scenario’s units and records when an effect belongs in the model. Some simulation APIs call their simulation timestamp logical time, so qualify the term when comparing it with a Lamport clock.' },
      { title: 'Pacing relates two clocks', text: String.raw`A target rate of two simulated seconds per wall second makes 10 simulated seconds take five wall seconds. In a paced run, delay early output and measure how far late output misses its deadline. A scheduler can slow an early model. An overloaded model needs less work, a slower target or a documented degradation or stop policy.

$$w_{\mathrm{target}} = w_0 + (t-t_0)/r$$

Here $t$ and $t_0$ are simulation points in seconds, $w_0$ is the elapsed wall-time anchor and $w_{\mathrm{target}}$ the target reading on the monotonic clock, both in seconds. The positive ratio $r$ is simulation seconds per wall second. Use the relation while a constant rate is in force and reset the anchors after pause or a rate change.` },
    ],
    examples: [{ title: 'Measure lateness on the correct clock', text: 'From zero on both clocks and at 2 simulated seconds per wall second, an event at simulation second 10 is due at wall second 5. If rendered at wall second 5.18, it is 0.18 wall seconds late. A model that instead runs as fast as practical can still give the crossing the same simulation timestamp.' }],
    questions: [
      { prompt: 'Two processes have unrelated events with Lamport counter values 3 and 8. Does 3 happen-before 8?', answer: 'The counters alone leave the relation unknown. Look for a same-process or send–receive chain. A smaller counter is compatible with causality but does not prove it.' },
      { prompt: 'Resume at simulation second 40 and wall second 75. At a rate of 0.5 simulated seconds per wall second, when is simulation second 43 due?', answer: 'Three simulated seconds divided by 0.5 simulated seconds per wall second give six wall seconds. The target is wall second 81.' },
    ],
    sources: [sources.lamport, sources.fujimoto, sources.helicsTiming],
  },
  {
    id: 'step-and-event-execution',
    title: 'Choosing steps or events',
    summary: 'Compare periodic steps, timestamped events and hybrid exchange with a defined order at boundaries.',
    minutes: 16,
    outcome: 'Trace the execution of a stepped or event-driven simulator and specify a deterministic rule for tied timestamps.',
    prerequisites: ['simulation-clocks'],
    intuition: 'A tram enters a track segment at 2.3 simulation seconds. The signal controller polls its inputs once per simulation second. Should it see the entry at 2.3 or at 3?',
    concepts: [
      { title: 'Stepped and event-driven models', text: 'A stepped model advances on a grid, such as 0, 1, 2 and 3 s. With sampling only at the grid points, an event between ticks becomes visible at the next tick. In a discrete-event model, a queue stores state-changing occurrences with timestamps. The scheduler removes the earliest event and can jump over idle periods. A hybrid model can integrate continuous motion between discrete events. Its solver step can be smaller than the communication step at which it exchanges data with another simulator.' },
      { title: 'Read the event queue', text: 'When the receiver has a crossing at 2.3 s and a poll at 3 s ready to run, event-driven execution handles the crossing first. A polling-only representation observes the crossing at the 3 s tick. [Jump to the next event](#course/modeling-simulation/discrete-events) gives another worked queue.' },
      { title: 'The meaning of the boundary', text: 'Agree whether a change stamped 3 s is already part of the state at 3 s or only affects steps that start after it. Advancing first and applying later can add a step of unintended delay. Events may share a simulation timestamp and still have a causal dependency. Use a phase or microstep to put the cause first without adding elapsed simulation time. Break remaining ties deterministically, for example by producer and sequence number.' },
      { title: 'Delivery order and partial failure', text: 'An earlier simulated event can arrive later in wall time. Hosts may stop, paths may lose, duplicate or reorder messages, or one group may become unreachable while another keeps running. This is partial failure. A timeout establishes that a reply missed a deadline and leaves the remote outcome unknown.' },
      { title: 'Set a delivery and run policy', text: 'A delivery policy can be at most once, allowing loss while avoiding duplicate delivery in scope, or at least once, retrying to improve delivery while allowing duplicates. Even an exactly-once protocol guarantee has a specific scope. An application can still need event identities and deduplication for its state changes. A run policy must decide whether to wait, substitute a declared fallback, or stop. If an old message can still affect the model, applying it immediately to a later state changes the experiment.' },
    ],
    examples: [{ title: 'A crossing and signal transition at one tick', text: 'At 3 s, a tram enters the previously clear segment. Let phase 0 apply occupancy transitions and phase 1 compute the signal. The signal reads occupied. Swapping the phases can make the signal read clear for the whole next interval. A reproducible trace records the phase order even if both messages share timestamp 3 s. If the occupancy event is missing at the phase deadline, a run that requires it must wait or record a declared failure instead of silently assuming the segment is clear.' }],
    questions: [
      { prompt: 'An event at 2.3 s is sampled at 3 s by a controller. What delay does sampling introduce with instantaneous transport?', answer: 'The sampling delay is 3.0 s − 2.3 s = 0.7 simulation seconds. An event queue could schedule analysis at 2.3 s if the model has that resolution.' },
      { prompt: 'A recipient has processed time 6 s when an input stamped 5 s arrives. When could it safely discard the input?', answer: 'It can discard it if the agreed model makes the input supersedable, for example a display snapshot older than the one already accepted. Conservative execution must wait before passing 5 s if the event can still arrive. After processing 6 s, an indispensable event requires rollback, a restart, or the declared failure policy.' },
    ],
    sources: [sources.fujimoto, sources.lamport, sources.fmi],
  },
];
