import { sources } from './sources.js';

export const synchronization = [
  {
    id: 'conservative-synchronization',
    title: 'Advance only when it is safe',
    summary: 'Use lookahead and incoming timestamp bounds to decide what a receiver can process.',
    minutes: 19,
    outcome: 'Calculate a safe event horizon under explicit assumptions and explain conservative waiting and deadlock.',
    prerequisites: ['step-and-event-execution'],
    intuition: 'You are about to seal a stack of letters that must stay in date order. A colleague may still hand you one. If they say “anything more from me will be dated the 11th or later”, you can seal everything up to the 10th now. Without that promise, you have to wait.',
    concepts: [
      { title: 'Evidence for safe progress', text: String.raw`Lookahead is a promise about how soon a program’s next message can take effect. If a tram model is at 9 s and promises 2 s of lookahead, its next new message cannot have a timestamp before 11 s.

A conservative method uses these promises. It runs an event only when no earlier message can still arrive.

The promise must come from the model. For example, a tram may need at least 2 scenario seconds to reach the next signal. A slow network does not give lookahead, because network delay is wall time.

With several senders, the earliest promise is the limit. Sender $i$ has reached time $t_i$ and has lookahead $\ell_i$, so its next message is stamped $t_i+\ell_i$ or later:

$$B = \min_i(t_i+\ell_i)$$

Here $B$ is the limit in simulation seconds, and $\min$ means the smallest value over all the senders that can affect this receiver. Once every message already sent has been accounted for, the receiver can run its events before $B$. An event exactly at $B$ waits, because another message could still have that same time.

A full protocol must also say how to break ties and how to count messages that are still on their way.` },
      { title: 'Requests, grants and local work', text: 'Many systems use a coordinator to look after these limits. A program sends a time-advance request, which asks to move to a new simulation time. The coordinator answers with a grant, which is permission to move. It may deliver earlier messages first, or grant an earlier time than the one asked for.\n\nA simpler choice is a barrier. Everyone stops at the same time, exchanges data and moves on together. This works when nothing can take effect between barriers.\n\nA coordinator that knows who depends on whom can do better. It waits only for the programs that can affect this one.' },
      { title: 'Waiting can outlast useful work', text: 'If two programs each wait for the other’s next event, neither can move. That is a deadlock.\n\nA null message can break it. It carries no event, only the promise that nothing earlier than a given time will come. This works as long as each promise reaches further than the last.\n\nWith zero lookahead, promises cannot move forward. The programs then need phases within one instant, repeated exchange until the answers agree, or a different way of dividing the model.\n\nNever claim more lookahead than the model can honour. The run would look safe and be wrong.' },
    ],
    figureAfter: 'Evidence for safe progress',
    conceptFigures: { 'Evidence for safe progress': 'tighter-bound', 'Waiting can outlast useful work': 'null-message' },
    lab: 'synchronization-window',
    labOptions: { initialMode: 'conservative' },
    labPrompt: 'Raise the lookahead from 1 s to 2 s, then to 4 s and 5 s. Which event becomes safe each time? At 3 s the limit is exactly 12 s. Why does the 12 s event still wait?',
    labModelNote: 'There is one sender, and everything it sent earlier has already arrived. In optimistic mode the lab adds one late message.',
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
    intuition: 'You start cooking before the last guest has replied. Usually you guess right and save time. Now and then the reply changes the plan, and you go back a few steps. That works for chopping vegetables. It does not work for a letter you have already posted.',
    concepts: [
      { title: 'Speculation and rollback', text: 'Optimistic synchronisation lets a program run ahead before it knows that every earlier message has arrived. Running ahead on a guess is called speculation.\n\nSometimes a message turns up for a time the program has already passed. That message is called a straggler. The program then rolls back. It returns to a checkpoint, a saved copy of its state from before that time, adds the straggler, and runs the later events again.\n\nThe rule for ties matters here too. It decides whether a message with the same time as finished work forces that work to be repeated.' },
      { title: 'Repair downstream effects', text: 'Undone work may already have sent messages to other programs. The best-known optimistic method, Time Warp, sends a cancellation after each one. It is called an anti-message. If the wrong message is still waiting in a queue, the two cancel out. If the receiver has already used it, the receiver has to roll back as well.\n\nHow far back could a rollback ever go? Look at the time each program has reached and the timestamps of all messages still on their way. The earliest of these is called global virtual time (GVT). Nothing before it can change.\n\nWork before that line can be committed, which means made final. Old checkpoints can be deleted, and effects that cannot be undone can be released. Each algorithm has its own exact rule for working out the line.' },
      { title: 'Compare the costs', text: 'Conservative methods spend time on waiting and on sending promises. Optimistic methods spend memory on saved states and computing time on repeated work. One rollback can also set off others.\n\nRunning ahead can pay off when lookahead is short, state is cheap to save and stragglers are rare.\n\nPeople and real devices cannot be wound back. Send them only committed output, or use a conservative paced link, or tell the user clearly that the output is an estimate.' },
    ],
    figureAfter: 'Speculation and rollback',
    conceptFigures: { 'Repair downstream effects': ['cancel-the-message', 'commit-frontier'] },
    lab: 'synchronization-window',
    labOptions: { initialMode: 'optimistic' },
    labPrompt: 'Move the late input from 11 s to 12 s, 13 s and 14 s. How many events must run again each time? Then switch off Process optimistically and see which of those events would have waited.',
    labModelNote: 'At a tie, the new message goes first. Only one program is shown, so no cancellations are sent to others.',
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
    intuition: 'On the phone to a friend on a train, you hear: “Just left Leeds, doing 100.” For the next few minutes you can picture where they are without another word. If the train stops, your picture is wrong until they speak again. Shared displays of moving vehicles work the same way.',
    concepts: [
      { title: 'A standard packet vocabulary', text: 'Distributed Interactive Simulation (DIS) defines messages called Protocol Data Units (PDUs). For entity-state exchange, one sender is responsible for each moving thing, or entity. Its report gives the entity’s identity, its pose (position and direction), its velocity, and the agreed dead reckoning method. Dead reckoning is a rule for predicting motion from the last report.\n\nEach receiver keeps its own estimate between reports. The shared layout lets different programs read the same report, as long as they use the same edition of the standard and the same profile, or agreed set of options.' },
      { title: 'A profile for live display', text: 'A common live profile uses the User Datagram Protocol (UDP). Each report is a datagram, a single message sent once. It may be lost or arrive out of order. With multicast, one send can reach a whole group of receivers, if the network allows it.\n\nThe sender works out the same prediction as the receivers. When the real position is too far from the prediction, it sends a new report. It also sends one after a quiet spell. This is a heartbeat, and it shows that the sender is still running.\n\nThe teams must still agree on names, coordinate frames, how old a report may be, and when to remove an entity that has gone silent. Nothing here tells a receiver that it is safe to pass a given simulation time. That needs the grants from the earlier lessons.' },
      { title: 'Published editions and project scope', text: 'DIS is published by IEEE, an engineering standards body. IEEE 1278.1-2012 covers the messages. IEEE 1278.2-2015 covers how they are carried, including sending without first setting up a connection.\n\nIEEE lists both published editions as Inactive-Reserved, and lists P1278.1 and P1278.2 as projects to revise them. Name the edition you use.\n\nThis lesson covers civil uses that share the state of moving things under an agreed profile.' },
    ],
    figureAfter: 'A standard packet vocabulary',
    conceptFigures: { 'A profile for live display': 'report-when-wrong' },
    lab: 'report-threshold',
    labPrompt: 'Lower the error threshold from 0.50 m to 0.10 m. How many more reports are sent, and when in the trip? Then set the heartbeat to 1 s and compare.',
    labModelNote: 'The trip is invented: the cart speeds up, travels steadily and brakes to a stop. Reports arrive at once and none are lost. The lab does not build real DIS messages.',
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
    intuition: 'A live match on television is a few seconds behind the stadium. Your neighbour cheers before you see the goal. A shared simulation has the same lag. It can show the old picture, or it can guess what has happened since. Each choice goes wrong in its own way.',
    concepts: [
      { title: 'Measure delay and age separately', text: 'Data travels in small messages called packets. One-way latency is the time a packet takes from sending to arrival. To measure it, the two computers’ clocks must agree, or you must know how far apart they are.\n\nDelay varies from packet to packet. This is packet-delay variation, often called jitter. A packet is counted as lost if it has not come by an agreed time.\n\nAge is different. It is the time since the newest position you have was sampled, or measured. If several packets in a row go missing, the age keeps growing even though the latency of the last one has not changed.\n\nIf an old position turns up after a newer one, ignore it.' },
      { title: 'Predict from the sample timestamp', text: String.raw`The simplest display holds the last known position. Dead reckoning carries it on at the last known speed. It must count from the moment the position was sampled, not from the moment the packet arrived:

$$\hat{x} = x_s + v_s(w-w_s)$$

Here $\hat{x}$ is the estimated position, $x_s$ is the sampled position, both in metres, and $v_s$ is the sampled velocity in metres per second. The drawing time is $w$ and the sample time is $w_s$, both in seconds on clocks that agree. So $w-w_s$ is the age.

This assumes the scenario runs at the pace of real time. If it runs at $r$ simulated seconds per wall second, use the age $r(w-w_s)$.

The guess is exact only at steady speed. If the cart has a constant acceleration $a$, in metres per second squared, the real position is ahead of the guess by $a(w-w_s)^2/2$ metres. Doubling the age makes that error four times as large.` },
      { title: 'Choose what to do when prediction ages', text: 'Projecting past the last sample is called extrapolation. It needs no waiting, but it goes wrong when the cart turns or stops suddenly.\n\nA playout buffer takes the other way. The display runs slightly behind, so it usually has a sample on each side of the moment it draws. It can then estimate a position between two known ones, which is called interpolation. The picture is smoother but always a little old.\n\nWhatever you choose, set an age limit. Past it, stop projecting and mark the position as unknown until a fresh report comes. Base the limit on what the display is for, how the cart moves and the delays you have measured.' },
    ],
    figureAfter: 'Measure delay and age separately',
    conceptFigures: { 'Predict from the sample timestamp': 'hold-or-project', 'Choose what to do when prediction ages': 'playout-buffer' },
    lab: 'latency-and-loss',
    labPrompt: 'Raise Delay variation until two sloping lines cross. The later sample then arrives first. Put it back to ±20 ms, set Render time to 550 ms and switch on Burst loss. How old is the newest sample now, and how far out are the held and projected carts?',
    labModelNote: 'The cart starts at 3 m/s and speeds up by 2 m/s every second. It is sampled every 100 ms, and delays alternate above and below the base value. A delay never goes below zero. Both clocks agree. All the numbers are invented.',
    examples: [{ title: 'Calculate extrapolation error', text: 'A packet samples position 4 m and velocity 3 m/s at wall second 1.0, arrives at 1.2, and is rendered at 1.5. Age is 0.5 s. The prediction is 4 m + (3 m/s)(0.5 s) = 5.5 m. If actual acceleration was 2 m/s², actual position is 5.75 m, so the prediction is low by 0.25 m.' }],
    questions: [
      { prompt: 'A position sample is collected at 3.0 s, sent at 3.1 s and received at 3.4 s on synchronized clocks. What is the transport latency?', answer: 'Subtract its send time from its receive time: 3.4 s − 3.1 s = 0.3 s.' },
      { prompt: 'A position sample is collected at 3.0 s and rendered at 3.7 s on synchronized clocks. What is its age at render time?', answer: 'Subtract collection time from render time: 3.7 s − 3.0 s = 0.7 s.' },
      { prompt: 'A 5 s sample arrives after a 6 s sample. With position snapshots and no replay, which sample drives the current display?', answer: 'The sample stamped 6 s remains authoritative for the estimate. Keep late arrival for diagnostics if useful. Replacing the 6 s sample with it would increase age.' },
    ],
    sources: [sources.oneWayDelay, sources.delay, sources.udp, sources.deadReckoning],
  },
];
