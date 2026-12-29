import { sources } from './sources.js';

export const federation = [
  {
    id: 'federation-basics',
    title: 'Why run a simulation across computers?',
    summary: 'Classify a run by how it divides work and who or what operates the participating systems.',
    minutes: 12,
    outcome: 'Distinguish a distributed run, concurrent work inside a run and independent replications. Classify participants in a civil transport exercise.',
    intuition: 'Two friends play the same game on their own computers, in different houses. When one moves, the other must see it soon enough to react. Now put a tram operator at one screen and a signal engineer at the other. The tram reaches a crossing, the signal changes, and the operator has to brake. Neither program holds the whole story, but both must be telling the same one.',
    concepts: [
      { title: 'One run with several participants', text: 'A distributed simulation lets separate programs run parts of the same scenario and tell each other what happens. The programs can run on different computers. Each program owns part of the state, which means the values that describe the scenario now, such as where the tram is. It learns about the other parts through messages.\n\nA federation is the group of programs that take part in one shared simulation. Each member is called a federate. The tram simulator, the signal model and a recorder can all be federates.' },
      { title: 'What runs concurrently', text: 'Concurrent work overlaps in time. A parallel simulation runs parts of one model at the same time to finish sooner. For example, a weather program can split its map across the cores, or separate processors, of one computer.\n\nA distributed simulation may also be faster, but it often has another purpose. It can keep an operator station in each city, or reuse simulators that already exist.\n\nTwenty separate forecasts on twenty machines are different again. They are parallel replications, or independent runs. They share no scenario and send each other no simulated events.' },
      { title: 'People and equipment in the loop', text: 'In a live component, real people use real equipment, such as an operator driving a test tram on a closed track.\n\nIn a virtual component, real people use simulated equipment, such as a trainee at a tram cab simulator.\n\nA constructive component represents the actors and equipment in software, such as a model that generates passenger arrivals and vehicle movements.\n\nA run can mix all three. How much detail each part needs depends on what the exercise must measure.' },
    ],
    figureAfter: 'One run with several participants',
    conceptFigures: { 'What runs concurrently': 'three-parallels', 'People and equipment in the loop': 'live-virtual-constructive' },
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
    intuition: 'A friend texts you: “I’m 12 minutes away.” The message arrives, you can read it, and it still leaves questions. Twelve minutes on foot or by car? From your house or from the station? And when was it sent? Programs in a shared simulation have the same trouble. A bare number is not enough.',
    concepts: [
      { title: 'From producer to consumer', text: 'A publisher is the program that provides an update. A subscriber is a program that has asked for it. Some programs send straight to each other. Others use middleware, which is software in between that passes messages on.\n\nEach receiver keeps its own copy of what the others have told it. That copy can be stale, or out of date, even when every message so far arrived and was read correctly.' },
      { title: 'Three kinds of agreement', text: 'Three agreements make the value 12 useful. The receiver must get the message, decode it as a number, and know which track, unit and starting point that number refers to.\n\nInteroperability means that separate programs can work together. Each agreement gives one kind of it:\n\n- **Transport interoperability**: the message gets there, under an agreed rule for lost messages.\n- **Encoding interoperability**: both sides split the message into the same fields and types.\n- **Semantic interoperability**: both sides give the values the same meaning.\n\nA schema is the written list of fields and their types. It covers structure only. A shared scenario agreement adds the rest: which run this is, the units, the coordinate frame (where zero is and which way the axes point), what the timestamp means, who may write the value, and what to do when a value is missing or stale.' },
      { title: 'State and events carry different promises', text: 'A state update says how things are now, such as the tram’s position. A newer one replaces it. Number the updates in sequence, and the receiver can throw away an old one that turns up late.\n\nAn event says that something happened, such as one particular crossing. Losing it, or counting it twice, gives a wrong total. Give each event its own name, called an event identity. Then make the counting idempotent, which means that receiving the same event again changes nothing.' },
    ],
    conceptFigures: { 'From producer to consumer': 'stale-copy', 'Three kinds of agreement': 'same-number', 'State and events carry different promises': 'state-and-event' },
    lab: 'federation-timeline',
    labPrompt: 'Press Play and follow the envelope. Then set Extra wall delay to 400 ms and play it again. Which time changes, and which stays at 5 s?',
    labModelNote: 'The delays are example values. One program writes the position and no message is lost. The tram moves at a steady 5 m/s and the scenario runs at the pace of real time.',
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
    intuition: 'In a film, a character waits an hour and you see ten seconds of it. There is time in the story and time on your watch. A simulation has both as well. A tram can cross at second 5 of the story while your watch says that only 0.3 s has gone by since the program started.',
    concepts: [
      { title: 'Two clocks and an ordering relation', text: 'Simulation time is the time inside the scenario. Wall time is real elapsed time, as on a clock on the wall. In this course we measure it with a monotonic clock, one that never goes backwards, like a stopwatch. A calendar clock gives dates, but it can be corrected and jump. Use it to compare records from different computers, and note how far apart their clocks may be.\n\nThere is also order without any clock. One event happens-before another if it came earlier in the same program, or if it sent the message that the other received. These links can be joined into a chain. If no chain connects two events in either direction, they are called concurrent. Nothing in the record says which came first.' },
      { title: 'Follow a single crossing message', text: 'At wall second 0.10 the tram sends crossing C7 stamped simulation second 5. At wall second 0.30 the signal receives C7 and puts its effect in the queue at simulation second 5.\n\nThe send happens-before the receive. This is also called causal order, because the first could have influenced the second. The 0.20 wall seconds on the network do not change the timestamp of 5. For more traces like this, see [Happens-before and causal paths](#course/distributed-systems/happens-before).' },
      { title: 'A logical clock counts order', text: 'A Lamport clock is a counter for following the possible flow of information. Receiving a message makes the receiver’s counter go past the value on the message. The counter gives no duration in seconds.\n\nEach program adds 1 before it does something or sends a message. When it receives a message, it takes the larger of its own counter and the one in the message, then adds 1.\n\nIf one event happens-before another, its counter is smaller. The reverse does not hold. A smaller counter alone does not prove that one event led to the other.\n\nA simulation timestamp is different. It is in scenario seconds and says when an effect belongs in the model. Some simulation software calls that timestamp logical time, so check which meaning is intended.' },
      { title: 'Pacing relates two clocks', text: String.raw`A target rate of two simulated seconds per wall second makes 10 simulated seconds take five wall seconds. Running a scenario in step with a real clock is called pacing.

If the model is early, it waits. If it is late, waiting cannot help. It needs less work, a slower target, or a rule agreed in advance for dropping detail or stopping. Measure how late each output is.

To find when a scenario second is due, start from a moment when you know both clocks:

$$w_{\mathrm{target}} = w_0 + (t-t_0)/r$$

Here $t$ is the simulation second you want, and $w_{\mathrm{target}}$ is the wall second when it is due. The known starting moment, called the anchor, is simulation second $t_0$ at wall second $w_0$. The pace $r$ is in simulated seconds per wall second. After a pause or a change of pace, choose a new anchor.` },
    ],
    conceptFigures: { 'Follow a single crossing message': 'two-clocks', 'A logical clock counts order': 'counter-order', 'Pacing relates two clocks': 'pacing-line' },
    lab: 'pace-a-run',
    labPrompt: 'Raise Work per step from 0.4 to 0.7 wall s. At 2 simulated s per wall s, each step has only 0.5 s of real time. How late is second 10? Then lower the target pace until every step is on time.',
    labModelNote: 'Every step takes the same time to compute. A real program varies from step to step.',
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
    intuition: 'You can check the letterbox once an hour, or listen for the letter to drop. If you check on the hour, a letter that comes at ten past waits fifty minutes. If you listen, you know at once, but you need something that wakes you. Simulators make the same choice.',
    concepts: [
      { title: 'Stepped and event-driven models', text: 'A stepped model moves forward in equal steps, such as 0, 1, 2 and 3 s. Each step point is called a tick. If the model looks only at ticks, it sees anything in between at the next tick.\n\nA discrete-event model keeps a queue of things that will happen, each with a time. It takes the earliest one, and can jump straight over quiet periods.\n\nA hybrid model does both. It works out smooth motion in small steps between events. Those small solver steps can be shorter than the communication step, which is how often it exchanges data with another simulator.' },
      { title: 'Read the event queue', text: 'A tram enters a track segment at 2.3 s. The signal controller polls, or checks its inputs, once per second. An event queue handles the entry at 2.3 s and the poll at 3 s. A controller that only polls does not see the entry until 3 s. [Jump to the next event](#course/modeling-simulation/discrete-events) gives another worked queue.' },
      { title: 'The meaning of the boundary', text: 'Agree whether a change stamped 3 s is already part of the state at 3 s or only affects steps that start after it. If one program assumes the first and another the second, a change can arrive one whole step late.\n\nTwo events can have the same simulation time even though one causes the other. Split that instant into numbered phases, also called microsteps, and put the cause in the earlier phase. No scenario time passes between phases.\n\nSome ties will remain. Break them by a fixed rule, such as sender name and then sequence number, so that every run gives the same order.' },
      { title: 'Delivery order and partial failure', text: 'An event that belongs earlier in the scenario can arrive later in real time. A network can also lose a message, repeat it or change the order. One computer can stop while the others carry on. That is called partial failure.\n\nA timeout means that no reply came by a set time. It does not tell you what happened at the other end.' },
      { title: 'Set a delivery and run policy', text: 'A delivery policy says what the messaging may do. **At most once** never repeats a message, but may lose it. **At least once** sends again until it gets a receipt, so a message may come twice. Some systems promise exactly once, but only within limits that you have to read. The application may still need event identities to spot repeats.\n\nA run policy says what the simulation does when an input is missing. It can wait, use an agreed substitute, or stop. Do not simply apply an old message to a later state. That changes the experiment.' },
    ],
    conceptFigures: { 'Read the event queue': 'poll-or-event', 'The meaning of the boundary': 'phase-order', 'Delivery order and partial failure': 'silence-looks-the-same' },
    lab: 'step-or-event',
    labPrompt: 'With a 1 s step, two crossings are found in the same look. Which two? Set the step to 4 s and read the longest wait, then try 0.5 s and count how many looks find nothing.',
    labModelNote: 'Messages take no time here, so all of the wait comes from the step.',
    examples: [{ title: 'A crossing and signal transition at one tick', text: 'At 3 s, a tram enters the previously clear segment. Let phase 0 apply occupancy transitions and phase 1 compute the signal. The signal reads occupied. Swapping the phases can make the signal read clear for the whole next interval. A reproducible trace records the phase order even if both messages share timestamp 3 s. If the occupancy event is missing at the phase deadline, a run that requires it must wait or record a declared failure instead of silently assuming the segment is clear.' }],
    questions: [
      { prompt: 'An event at 2.3 s is sampled at 3 s by a controller. What delay does sampling introduce with instantaneous transport?', answer: 'The sampling delay is 3.0 s − 2.3 s = 0.7 simulation seconds. An event queue could schedule analysis at 2.3 s if the model has that resolution.' },
      { prompt: 'A recipient has processed time 6 s when an input stamped 5 s arrives. When could it safely discard the input?', answer: 'It can discard it if the agreed model makes the input supersedable, for example a display snapshot older than the one already accepted. If the event must not be lost, a careful program waits before passing 5 s while the event can still arrive. After 6 s it must go back and redo the work, restart, or follow the agreed failure rule.' },
    ],
    sources: [sources.fujimoto, sources.lamport, sources.fmi],
  },
];
