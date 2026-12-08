import { sources } from './sources.js';

export const synchronization = [
  {
    id: 'conservative-synchronization',
    title: 'Advance only when it is safe',
    summary: 'Use lookahead and incoming timestamp bounds to decide what a receiver can process.',
    minutes: 19,
    outcome: 'Calculate a safe event horizon under explicit assumptions and explain conservative waiting and deadlock.',
    prerequisites: ['step-and-event-execution'],
    intuition: 'A downstream signal model wants to process an event at 12 s. The upstream model has sent no crossing yet. It could still produce a crossing that belongs at 11 s.',
    concepts: [
      { title: 'Evidence for safe progress', text: String.raw`Lookahead is a promise about the timestamp of the earliest new message a participant can send. If a tram model is at 9 s and promises 2 s of lookahead, its next new message cannot have a timestamp before 11 s.

A conservative algorithm delays processing until an earlier causal message cannot arrive. For this simplified model, sender $i$ has reached simulation time $t_i$ and promises that its next sends cannot be stamped earlier than $t_i + \ell_i$. The offset $\ell_i$, called lookahead, must be justified by what the model can generate. A link takes at least 2 simulation seconds when the model assigns that delay to its effects. A measured wall delay says nothing about the model’s lookahead.

$$B = \min_i(t_i+\ell_i)$$

Here $B$ is the earliest bound on future incoming timestamps, and $t_i$ and $\ell_i$ are in simulation seconds. The minimum ranges over every relevant sender. Assuming all previously sent events below $B$ are accounted for, and equality may still conceal a tie, the receiver can process ready events strictly below $B$. A complete protocol also defines tie handling and how pending or in-flight messages affect the bound.` },
      { title: 'Requests, grants and local work', text: 'A time-advance request proposes a new simulation time. A grant authorises advancement under the chosen protocol, which may first deliver intervening timestamped work or grant an earlier time. A barrier makes participants rendezvous at a common boundary. It is useful when every exchange happens at that boundary and early effects cannot cross it. A dependency-aware coordinator only needs bounds from participants that can affect the receiver.' },
      { title: 'Waiting can outlast useful work', text: 'When each participant waits for another participant’s next event, the cycle can deadlock. A null message is a promise that future messages will be no earlier than a given time, with no model event attached. Progress messages can break some such wait cycles if the model can keep raising bounds. Zero lookahead or instantaneous circular dependencies may require a same-time phase protocol, iteration or repartitioning. An inflated lookahead can make an invalid order look safe.' },
    ],
    lab: 'synchronization-window',
    labOptions: { initialMode: 'conservative' },
    labPrompt: 'Raise lookahead from 1 s to 3 s. See which queued event becomes safe and why the event exactly at the bound still waits. Switch to optimistic to compare speculative work.',
    labModelNote: 'The lab treats sender B as the only dependency. All earlier sends have been accounted for when the bound is shown. For optimistic mode, one admissible late input is injected.',
    examples: [{ title: 'Use the tighter inbound guarantee', text: 'Two senders are at 9 s and 10 s, with lookaheads 2 s and 4 s. Their bounds are 11 s and 14 s. With earlier sends accounted for, a ready event at 10 s is safe and a ready event at 11 s waits under the strict tie rule. Increasing only the second lookahead cannot improve the 11 s bound.' }],
    questions: [
      { prompt: 'A sender at 12 s can emit at 12 s for a same-time change. Can the receiver assume 2 s of lookahead because the network takes 2 s?', answer: 'No. The model permits the outgoing timestamp to equal 12 s, so the valid lookahead for this rule is zero. The wall transit delay cannot raise the simulation timestamp.' },
      { prompt: 'A sender at 8 s has 3 s of lookahead and all accounted-for channels are empty. Can the receiver run its local event at 10 s?', answer: 'Yes. The earliest possible incoming timestamp is 8 + 3 = 11 s. A 10 s local event is strictly earlier.' },
      { prompt: 'A sender at 8 s has 3 s of lookahead and all accounted-for channels are empty. Can the receiver run its local event exactly at 11 s under the strict timestamp rule?', answer: 'Wait for additional evidence. A future incoming event could also have timestamp 11 s, so the strict rule does not permit that local event yet.' },
    ],
    sources: [sources.chandy, sources.fujimoto, sources.scaling],
  },
  {
    id: 'optimistic-synchronization',
    title: 'Run ahead, then repair a wrong order',
    summary: 'Trace a rollback and compare the cost of speculation with the cost of waiting.',
    minutes: 17,
    outcome: 'Identify a straggler, choose a checkpoint and explain which effects must wait for commitment.',
    prerequisites: ['conservative-synchronization'],
    intuition: 'A track model has already opened a gate at simulated 13 s when it receives a crossing stamped 11 s. Opening the gate once in a classroom program is easy to undo. Opening a real gate is irreversible.',
    concepts: [
      { title: 'Speculation and rollback', text: 'Optimistic synchronisation lets a participant run before it knows that all earlier messages have arrived. A straggler is an input that should have been processed before work the participant already did. The receiver rolls back, restoring state before the affected event order, and processes events again with the new input. A deterministic tie order also determines whether a same-timestamp arrival invalidates prior work.' },
      { title: 'Repair downstream effects', text: 'Time Warp is an optimistic method that keeps enough history to undo affected work. If a speculative event emitted a message, send a cancellation for the invalid output, often called an anti-message. The cancellation annihilates a matching unprocessed message or forces repair downstream if that input already ran. Global virtual time (GVT) provides a commitment frontier based on participant times and messages still in transit, with precise accounting determined by the algorithm. State before the safe frontier can be reclaimed and irreversible effects released under the protocol’s commitment rule.' },
      { title: 'Compare the costs', text: 'Conservative methods spend time waiting or exchanging bounds. Optimistic methods spend memory on state history and compute on re-execution, with possible cascades of rollback. Low lookahead can favour speculation when state is cheap to save and rollbacks are rare. External devices and people cannot be rewound. Keep their outputs beyond a commitment boundary or use a paced conservative or explicitly approximate interface.' },
    ],
    lab: 'synchronization-window',
    labOptions: { initialMode: 'optimistic' },
    labPrompt: 'Move the straggler from 11 s to 13 s and count how many events must run again. Try 12 s and observe that the local 12 s event still replays at the tie. Toggle to conservative and compare what was allowed to run before the new input.',
    labModelNote: 'The lab ignores cancellation traffic and applies a fixed rule that new input precedes queued work at a tie. It shows invalidation and replay of one local queue.',
    examples: [{ title: 'Undo and replay across two participants', text: `| Arrival order | Track participant | Display participant |
| --- | --- | --- |
| 1 | Saves a checkpoint after its 10 s event, then opens the simulated gate at 13 s and sends message G1 stamped 13 s. | Applies G1 at 13 s. The displayed open state is provisional. |
| 2 | Receives a crossing stamped 11 s, restores the 10 s checkpoint and sends a cancellation keyed to G1. | G1 already ran, so restores state before G1 and replays later inputs with G1 removed. If G1 had only been queued, the cancellation would remove it from the queue. |
| 3 | Processes the crossing at 11 s and replays the 13 s decision. The track is occupied, so it sends corrected message G2, gate closed at 13 s. | Processes G2 in timestamp order. Closed remains provisional. |
| 4 | Both participants account for pending and in-flight work, and the commitment frontier advances past 13 s. | Releases the corrected 13 s state to the committed log. G1 never enters that log. |` }],
    questions: [
      { prompt: 'A feeder model sends provisional load message L4 at 20 s. Its monitoring model has applied it and then processed a 21 s report. A 19 s input changes L4. Trace the repair through the monitoring model.', answer: 'The feeder restores a checkpoint before the 19 s input, cancels L4 and replays in order. The monitor restores state before L4, removes it, applies the corrected load message at its timestamp and recomputes the 21 s report. The repaired report can be released when the frontier passes 21 s.' },
      { prompt: 'Two workers show 16 s and 18 s but a pending in-transit message is stamped 14 s. Why can they not commit everything before 16 s?', answer: 'The 14 s input may require rollback before 16 s. A global frontier must account for the message in flight as well as both local clocks.' },
      { prompt: 'How can a speculative transit display show a predicted gate state while preventing it from changing a real actuator?', answer: 'Label speculative display state and make the actuation channel accept only outputs the simulation has committed. The display can revise an estimate, but actuation cannot be rolled back.' },
    ],
    sources: [sources.jefferson, sources.fujimoto, sources.hlaChanges, sources.scaling],
  },
];

export const interactiveExchange = [
  {
    id: 'interactive-state-exchange',
    title: 'DIS and responsive entity updates',
    summary: 'Share a moving object’s state and agree how other simulators should display it between reports.',
    minutes: 16,
    outcome: 'Describe a civilian state exchange using Distributed Interactive Simulation and identify what the participant must agree outside the message layout.',
    prerequisites: ['interoperability-contracts', 'simulation-clocks'],
    intuition: 'Two rail training stations need a smooth picture of a moving inspection cart. They can estimate its position between reports because visual responsiveness matters more than waiting for every new pose.',
    concepts: [
      { title: 'A standard packet vocabulary', text: 'Distributed Interactive Simulation (DIS) defines messages called Protocol Data Units (PDUs). For entity-state exchange, an authoritative sender provides information such as identity, pose, velocity and the agreed dead reckoning method, which is a rule for predicting motion from the last report. Receivers maintain their own state estimates. The common layout lets implementations decode the same report when they agree on the edition and profile.' },
      { title: 'A profile for live display', text: 'A common real-time profile sends entity-state datagrams, each a single message, via User Datagram Protocol (UDP), using multicast, where one send can reach a subscribed group, if the network and participants support it. UDP provides no delivery or ordering guarantee. Heartbeats refresh liveness. A sender can transmit earlier when its current state differs sufficiently from what a receiver could predict. Define identity and frame conventions, freshness and removal rules, and loss handling at the application boundary. This path does not provide a federation-wide grant that proves a timestamp is safe to process.' },
      { title: 'Published editions and project scope', text: 'IEEE 1278.1-2012 covers application protocols. IEEE 1278.2-2015 covers communication services and profiles, including connectionless exchange for real-time and non-real-time use. IEEE lists both published editions as Inactive-Reserved and lists P1278.1 and P1278.2 as revision projects. This lesson focuses on civil entity-state exchange within an agreed profile. The lab is a stand-in for one receiving display and does not encode PDUs.' },
    ],
    examples: [{ title: 'Separate snapshots from counted events', text: 'Send position snapshots at most 1 s apart, with extra sends when a position error threshold of 0.5 m is exceeded. If one snapshot is lost, the next fresh report supersedes it. If the exercise counts each station passage, use an event identity and a delivery and accounting policy that can detect a missing count. Simply increasing the position heartbeat does not establish that accounting guarantee.' }],
    questions: [
      { prompt: 'What must two teams specify in addition to saying they both use DIS?', answer: 'Agree on the protocol edition, supported PDU subset, communication profile, run and entity identifiers, coordinates and conventions, update and stale policies, and how these are exercised on the intended network.' },
      { prompt: 'A display is smooth even though its source stopped updating 4 s ago. What evidence do you need before treating its pose as usable?', answer: 'Compare the last valid sample’s age with a declared staleness limit and confirm what prediction mode is active. A smooth extrapolation gives no assurance that the publisher or network is still healthy.' },
    ],
    sources: [sources.dis, sources.disProfiles, sources.disProject, sources.disProfilesProject, sources.deadReckoning, sources.udp],
  },
  {
    id: 'latency-and-dead-reckoning',
    title: 'Delay, loss and dead reckoning',
    summary: 'Compare holding and extrapolating receiver state under delay, delay variation and loss.',
    minutes: 17,
    outcome: 'Compute sample age and prediction error for basic motion and choose a staleness response.',
    prerequisites: ['interactive-state-exchange'],
    intuition: 'A cart turns or slows as it reaches a station. A smooth position inferred from earlier motion can be further from the truth than the position in the last received packet.',
    concepts: [
      { title: 'Measure delay and age separately', text: 'One-way latency is elapsed time from send to receipt. Compare timestamps on a common clock basis with known synchronisation error. Packet-delay variation, often called jitter, describes differences in delay across packets. Loss means an expected packet does not arrive within the measurement rule. Age of information measures time since the newest available sample was taken, so it can grow across multiple missed transmissions. An out-of-order old snapshot should not replace a newer one.' },
      { title: 'Predict from the sample timestamp', text: String.raw`Holding uses the latest known position. Constant-velocity dead reckoning projects forward from the sample and uses the sample age rather than the time since its receipt:

$$\hat{x} = x_s + v_s(w-w_s)$$

Here $x_s$ and $\hat{x}$ are positions in metres, $v_s$ is the sampled velocity in metres per second, and $w$ and $w_s$ are render and sample wall readings in seconds on a shared time basis. This equation uses 1:1 pacing. For a constant pace $r$ measured in simulation seconds per elapsed wall second, use the simulated age $r(w-w_s)$ with velocity per simulated second. With constant actual acceleration $a$ since the sample, the signed truth-minus-estimate is $a(w-w_s)^2/2$ metres, where $a$ is in metres per second squared.` },
      { title: 'Choose what to do when prediction ages', text: 'A playout buffer holds updates long enough to get a sample on each side of the time it wants to display. The receiver can then estimate the position between those two samples. That trades responsiveness for smoother ordering and less extrapolation. Extrapolation predicts without waiting and can drift across turns or abrupt stops. A real display can show the age, stop projecting after an age limit, mark state unknown, and reacquire on a fresh update. Pick the limits from the display’s intended use and measured delay and motion.' },
    ],
    lab: 'latency-and-loss',
    labPrompt: 'At 450 ms render time, raise the delay variation until packets reorder. Then enable burst loss and compare held and projected positions, sample age and freshness.',
    labModelNote: 'An accelerating cart publishes every 100 ms over an imposed deterministic path. The render clock shares the sender clock and 1:1 pacing. Missing and late packets are simulated in memory.',
    examples: [{ title: 'Calculate extrapolation error', text: 'A packet samples position 4 m and velocity 3 m/s at wall second 1.0, arrives at 1.2, and is rendered at 1.5. Age is 0.5 s. The prediction is 4 m + (3 m/s)(0.5 s) = 5.5 m. If actual acceleration was 2 m/s², actual position is 5.75 m, so the prediction is low by 0.25 m.' }],
    questions: [
      { prompt: 'A position sample is collected at 3.0 s, sent at 3.1 s and received at 3.4 s on synchronized clocks. What is the transport latency?', answer: 'Subtract its send time from its receive time: 3.4 s − 3.1 s = 0.3 s.' },
      { prompt: 'A position sample is collected at 3.0 s and rendered at 3.7 s on synchronized clocks. What is its age at render time?', answer: 'Subtract collection time from render time: 3.7 s − 3.0 s = 0.7 s.' },
      { prompt: 'A 5 s sample arrives after a 6 s sample. With position snapshots and no replay, which sample drives the current display?', answer: 'The sample stamped 6 s remains authoritative for the estimate. Keep late arrival for diagnostics if useful. Replacing the 6 s sample with it would increase age.' },
    ],
    sources: [sources.oneWayDelay, sources.delay, sources.udp, sources.deadReckoning],
  },
];
