import { lesson } from './lesson.js';
import { cambridge, sources as s } from './sources.js';

export const time = [
  lesson({
    id: 'physical-clocks',
    title: 'Wall time and elapsed time',
    summary: 'Choose a clock for measuring a wait and check whether two machines’ timestamps can establish order.',
    prerequisites: ['latency-and-throughput'],
    intuition: 'A kitchen clock can run a minute fast, and somebody can put it right while your eggs are boiling. For the eggs you use a timer, which counts up and which nobody adjusts.\n\nIn the library, two branch logs disagree on which machine reported the first error. One wall clock was also corrected during the incident.',
    concepts: [
      ['Offset, drift and uncertainty', '**Clock offset** is the difference between a clock reading and a reference at the same instant. **Clock drift** comes from different clock rates. \n\nThe Network Time Protocol (NTP) estimates offset by exchanging messages with time servers. It assumes that the message takes as long to go as to come back. Unequal delays bias the estimate. Measure or budget uncertainty rather than assuming synchronised machines read the same time.', ['physical-clocks', 'ntp-bias']],
      ['Use the right clock', 'Use **wall time** for calendar timestamps and a **monotonic clock** for elapsed durations on one machine. A monotonic clock avoids going backward when wall time is adjusted. Declare whether it advances during suspension if that matters for the platform. Such a clock starts at an arbitrary point, often when the machine starts, so its readings cannot be compared between machines.', 'wall-and-monotonic'],
      ['Compare intervals', 'If each physical timestamp has a defensible uncertainty bound, construct an interval from its reading minus the bound to its reading plus the bound. A strictly earlier interval establishes real-time order. Overlap leaves order undetermined by those bounds.\n\nEven known real-time order does not establish that the earlier event influenced the later one.', 'clock-intervals'],
    ],
    examples: [['Combine timestamp bounds', 'Event A is at 100 ms ± 4 ms relative to a common reference and B at 106 ms ± 4 ms. Their intervals are [96, 104] ms and [102, 110] ms. They overlap. If B were at 110 ms ± 4 ms, its earliest time would be 106 ms and A would be earlier.']],
    questions: [
      ['A clock oscillator runs 20 parts per million fast for 60 s after a perfect correction. What is its offset in this model?', 'Multiply 60 s by 20 millionths, giving 0.0012 s or 1.2 ms fast. This ignores changing temperature and further corrections.'],
      ['A wall clock steps backward by 1 s during a 120 ms request. What should the request timer use?', 'Use two readings from the same monotonic clock. A wall-clock subtraction would incorrectly yield −880 ms in this example.'],
    ],
    check: ['A local retry budget is 250 ms. Which measurement should govern it?', ['Elapsed duration on the caller’s monotonic clock', 'Current wall time minus the server’s wall time', 'Elapsed duration inferred from message sequence numbers'], 0, 'Monotonic elapsed time avoids wall-clock steps and needs no cross-host synchronisation.'],
    lab: 'intervals',
    labPrompt: 'Event A reads 100 ms and event B reads 106 ms, each within ±4 ms. Check whether their order is known. Move B to 110 ms, then make both bounds larger until the order is open again.',
    labModelNote: 'The bounds are taken as certain. A real bound needs evidence about drift and about the path to the time server.',
    sources: [cambridge('§§3.1–3.2, pp. 25–32'), s.ntp],
  }),
  lesson({
    id: 'happens-before',
    title: 'Happens-before and causal paths',
    summary: 'Follow local steps and messages to see whether one event could have influenced another.',
    prerequisites: ['physical-clocks', 'request-reply'],
    intuition: 'A rumour can only change your plans if somebody told you about it, perhaps through a chain of friends. What a stranger did at the same moment had no effect on you.\n\nEvents in different machines work the same way. A library report changes after a branch sends an inventory update. A different branch updates its shelf count independently.',
    concepts: [
      ['Build a partial order', String.raw`**Happens-before** describes potential influence. Write $a \to b$ when $a$ is earlier than $b$ in the same process, when $a$ sends a message and $b$ receives it, or when a chain of such links connects them. The links are called edges, and the last rule is transitivity.

These edges form a **partial order**. Partial means that some pairs have no path in either direction, so they are left without an order.`, 'happens-before'],
      ['Concurrency is about evidence of influence', 'Events are **concurrent** in this model when neither happens before the other. They can have different wall times. Two branches can record independent updates minutes apart. A common observer receiving them later adds edges to its own receives, without creating a causal edge between the original updates.', 'concurrent-events'],
      ['Broadcast order adds a contract', 'A broadcast distributes a message among participating processes. To deliver a message here means to hand it to the application, which can happen some time after it arrived.\n\nFirst-in, first-out (FIFO) delivery orders messages from the same sender. **Causal delivery** also orders dependent messages from different senders. **Total-order delivery** requires recipients that deliver both messages to agree on their order.\n\nEach property needs its own guarantee. The transport protocol or a topic name alone does not supply it.', ['causal-delivery', 'total-order']],
    ],
    examples: [['Trace the dependency', 'East logs an update, sends it to Central, and Central receives it before sending an alert. The update happens before West receives the alert by transitivity. North’s independent local recount has no path to the alert in this history.']],
    questions: [
      ['A publishes a correction, B receives it and publishes a derived total, and C sees the total first. Which ordering contract would forbid that observation if C delivers both?', 'Causal delivery. The receive at B places the derived total after the correction. FIFO delivery per sender does not connect messages from different publishers.'],
      ['Two independent events get timestamps at 10:02 and 10:03. Does that prove a happens-before edge?', 'No. The model requires local process order, message edges or a chain of them. Clock order alone does not provide such a path.'],
    ],
    check: ['A sends to B, which receives and later sends to C. What connects A’s send to C’s receive?', ['The transitive chain of local and message edges', 'The fact that all three machines have clocks', 'The requirement that all topics serialise events'], 0, 'Send-to-receive edges and B’s local order compose into a happens-before path.'],
    sources: [cambridge('§3.3 and §§4.2–4.3, pp. 33–35, 41–47'), s.lamport],
  }),
  lesson({
    id: 'logical-clocks',
    title: 'Lamport and vector clocks',
    summary: 'Track which events could influence one another with one counter or a list of counters.',
    prerequisites: ['happens-before'],
    intuition: 'Put a number on every page of a letter exchange. If you always write a number larger than any you have seen, a reply always carries a larger number than the letter it answers. The numbers follow the conversation, not the clock.\n\nTwo branches each record a change while disconnected. Central needs to distinguish independent changes from changes that build on each other.',
    concepts: [
      ['Lamport timestamps preserve causal order', String.raw`A **Lamport clock** is a counter without a unit. Increment it before a local event or send and attach the resulting value to the message. On receipt, use $L_i \gets \max(L_i, L_m)+1$, where $L_i$ is the receiver’s prior counter and $L_m$ is the message counter. If $a \to b$, then $L(a)<L(b)$, where $L(a)$ is the number given to event $a$.

The reverse does not hold, because unrelated processes can advance their counters independently. Sorting by counter and then by process identifier gives one agreed order of all events that is compatible with causality.`, 'logical-clocks'],
      ['Vector timestamps can detect concurrency', 'A **vector clock** stores one count per process in a fixed participant set. Increment the local component before recording a local event or send. On receipt, compare the two lists one position at a time and keep the larger number in each position. Then add one to the receiver’s own count.\n\nCompare event vectors of the same length: A precedes B precisely when every A component is at most the matching B component and at least one is smaller. If neither distinct event vector is smaller, the events are concurrent under this model.', ['vector-merge', 'vector-compare']],
      ['Know the boundaries', 'These counters encode ordering evidence, not elapsed time. Vectors in the lab index three stable process identities. Production designs need rules for membership and process identity across restarts. Dropping components, or replacing the whole vector with a single number, may lose the ability to detect causal conflicts.', 'clock-identity'],
    ],
    examples: [['Merge a receive', 'A sends [2, 0, 0] to B, which has [0, 1, 0]. Taking maxima yields [2, 1, 0]; incrementing B yields [2, 2, 0]. The send vector is strictly earlier by the component rule. C’s event [0, 0, 1] is incomparable with both.']],
    questions: [
      ['B has scalar clock 3 and receives a message stamped 7. What clock value labels its receive?', 'Take the maximum, 7, then increment to 8. The receive is later than both B’s previous event and the send in causal order.'],
      ['Compare A = [2, 1, 0] and B = [1, 3, 0]. What can a fixed-membership vector clock tell you?', 'A is larger in the first component and B in the second, so neither vector precedes the other. These events are concurrent.'],
    ],
    lab: 'clocks',
    labPrompt: 'Step to event 4, C’s count. Its Lamport counter is smaller than that of A’s send. Read what the vectors say about the pair. Continue to B’s receive. Then move C’s calendar clock and check that no counter changes.',
    labModelNote: 'The script replays a fixed causal history with three processes. The offset changes displayed wall time without editing the message history.',
    check: ['Two independent events have Lamport counters 2 and 5. What follows?', ['The first event must precede the second', 'The second event must precede the first', 'The counters alone do not decide causality'], 2, 'Lamport counters respect a causal edge when one exists. Independent histories can yield unequal counters.'],
    sources: [cambridge('§4.1, pp. 36–40'), s.lamport, s.vector],
  }),
];

export const storage = [
  lesson({
    id: 'replication-and-sharding',
    title: 'Copies and shards of data',
    summary: 'Decide which group stores each record and how many copies must receive it before the caller gets a reply.',
    prerequisites: ['delivery-and-idempotency', 'logical-clocks'],
    intuition: 'An encyclopedia is split into volumes so that nobody has to carry all of it. A library keeps a second set in another building in case of fire. Splitting and copying solve different problems.\n\nA single catalogue store is growing too large. The library also wants to keep serving after a machine goes offline.',
    concepts: [
      ['Shard for distribution, replicate for redundancy', 'A **shard** owns part of the records. For example, one shard might own titles A–M and another N–Z. A hash of a book identifier can spread keys, while ranges support scans over adjacent keys. Neither guarantees balanced traffic: the same popular key still has one shard.\n\nA **replica** is another copy of the data for a shard. Copies placed in different buildings or power zones may survive different faults. Such a group that can fail together is a **failure domain**.', 'replication-and-sharding'],
      ['Choose the acknowledgement boundary', 'Leader-based replication routes writes through a leader and copies a sequence of updates to followers. \n\n**Asynchronous replication** can acknowledge after the leader has saved the write, before a follower durably stores it. **Synchronous replication** waits for the declared participants or threshold, adding their latency to the acknowledgement path.\n\nA multi-leader design accepts writes at more than one leader and needs a rule for conflicts. Leaderless designs send to replica sets and use version rules to reconcile histories. For two writers, versions [1,0] and [0,1] are incomparable by vector order. Preserve them as concurrent alternatives until a rule of the library resolves the conflict.', ['ack-boundary', 'two-writers']],
      ['Quorums promise intersection under stated conditions', String.raw`For a fixed set of $N$ replicas, a write set of size $W$ and read set of size $R$ must intersect if $R+W>N$. All three are replica counts. A **quorum** is a set of replicas large enough for the operation under its protocol.

Intersection gives a common node. It does not on its own specify version selection, concurrent writes, read repair, persistence or membership transitions. A **sloppy quorum** may substitute nodes outside the usual set and needs separate reasoning.`, 'quorum-overlap'],
    ],
    examples: [['Three copies per shard', 'With N = 3, W = 2 and R = 2, any read pair intersects every write pair. With R = 1 the read can select the single replica outside the write pair. With 8 equal-sized shards and three replicas per shard you store 24 shard copies, roughly three times the unreplicated data volume before metadata and history.']],
    questions: [
      ['Why can a leader acknowledge a write and still lose it on failover?', 'If the leader acknowledges locally and crashes before a surviving candidate durably replicates the write, the replacement can lack it. The acknowledgement boundary allowed the gap.'],
      ['A single key contributes 40% of 1,000 requests/s and each shard handles 300 requests/s. Does adding shards under the same key assignment solve the problem?', 'The hot key generates 400 requests/s, exceeding one shard’s capacity by 100 requests/s. The key’s traffic or processing must change. Merely adding other shards leaves that key on one shard.'],
    ],
    check: ['A fixed set has five replicas and reads use two. What write threshold guarantees intersection?', ['At least three replicas', 'At least four replicas', 'Exactly five replicas'], 1, 'Two plus four exceeds five. With three writes the two sets can be disjoint.'],
    lab: 'quorum',
    labPrompt: 'Three replicas, two stored the write and two answer the read. Check that the sets must overlap. Lower the read set to 1. Then set five replicas and three stored copies, and find the smallest safe read set.',
    labModelNote: 'The picture places the two sets as far apart as possible, which is the worst case. Overlap alone does not tell the reader which of two versions is newer.',
    sources: [cambridge('§§5.1–5.3, pp. 48–56'), s.dynamo],
  }),
  lesson({
    id: 'consistency-contracts',
    title: 'What a read is allowed to return',
    summary: 'Use a timeline of writes and reads to check what different rules allow a reader to see.',
    prerequisites: ['replication-and-sharding'],
    intuition: 'You move a meeting to Friday and tell a colleague, and a minute later the shared calendar still shows Thursday. Is the calendar broken? That depends on what it promised.\n\nA librarian changes the last-copy status from available to held. A kiosk immediately reads available from a follower.',
    concepts: [
      ['Linearisability honours real-time order', '**Linearisability** means each operation can be placed at a single point between its invocation and response, in a legal sequential history that respects nonoverlapping operations. Put simply, the system behaves as if there were one copy and each operation happened at one instant.\n\nIf the update completed before the read began and no later update intervened, a linearisable read cannot return the old status. Operations that overlap can be ordered either way if the result is otherwise legal.', 'consistency-contracts'],
      ['Name weaker promises', '**Read-your-writes** means a session, one user’s series of requests, can observe its own completed writes. **Causal consistency** preserves the order of causally related operations in the view presented to readers.\n\n**Eventual consistency** requires convergence after updates cease and communication and reconciliation can proceed, under the system’s convergence rules. To converge means that all copies end up with the same value. Without extra guarantees it supplies no bound on staleness, which is how old an answer may be.', 'session-reads'],
      ['Separate object order from transaction isolation', 'A **transaction** groups several reads and writes into one unit. **Serialisability** concerns entire transactions and asks whether their results match some serial order. It does not by itself impose real-time order. **Strict serialisability** adds real-time ordering. Ask what the interface guarantees for an object, session, partition or multi-record transaction before choosing an implementation.\n\nSpanner is a distributed database from Google. In its published design, transactions are externally consistent: transaction order respects real time. Spanner combines replication with transaction protocols and a clock API that exposes uncertainty. The three-copy lab in the next lesson illustrates stale reads and overlap without modelling those mechanisms.', 'serial-orders'],
    ],
    examples: [['Classify a history', 'Write “held” completes at 22 ms; a read starts at 27 ms and returns “available.” With no intervening write this violates linearisability. If the interface explicitly allows stale follower reads, the observation may fit eventual consistency. Convergence still has to be observed or justified once updates have stopped.']],
    questions: [
      ['A read starts at 18 ms, before the write completes at 22 ms, and returns the old value at 24 ms. Does this alone violate linearisability?', 'No. The operations overlap. If the sequential specification permits it, place the read just before the write during their overlap.'],
      ['A user writes at East then routes to West and sees old state. Which targeted guarantee is broken if it applies across both branches for that session?', 'Read-your-writes. The same session is promised visibility of its completed write. Other sessions can have different guarantees.'],
    ],
    check: ['Why can two overlapping operations appear in different valid orders across different histories?', ['Their response intervals have no required real-time order between them', 'Their network request order defines a mandatory commit order', 'Their wall-clock timestamps define what a read may return'], 0, 'Overlap permits either order as long as the resulting sequential history is legal.'],
    lab: 'linearize',
    labPrompt: 'The write of “held” runs from 8 to 22 ms. The read starts at 27 ms and returns “available”. Move its start earlier until the answer becomes legal. Then let it return “held”, move the start to 0 and shorten the read until that is too early.',
    labModelNote: 'One write and one read of one object, with exact times. With several operations a checker has to find one order that explains all of them.',
    sources: [cambridge('§§7.2–7.3, pp. 70–78'), s.linear, s.dynamo, s.spanner],
  }),
  lesson({
    id: 'partitions-and-pacelc',
    title: 'Choices during and between partitions',
    summary: 'Choose which requests can still get an answer when replicas lose contact and what they can promise.',
    prerequisites: ['consistency-contracts'],
    intuition: 'The telephone line between two shops is down and a customer asks for the last chair. You can sell it and risk that the other shop has done the same, or ask the customer to wait.\n\nEast can still answer its kiosks while it has lost its link to West. A reservation changes on the West side.',
    concepts: [
      ['The consistency, availability and partition tolerance result', 'The **CAP** result concerns a replicated read/write object. During arbitrary message loss that separates peers, linearisable consistency and availability cannot both be guaranteed in the asynchronous model. CAP stands for consistency, availability and partition tolerance.\n\nAvailability here requires every request at a non-failing node eventually to complete with the operation’s response under the specification. An error that refuses service still tells the user something but sacrifices availability in this formal sense.', 'partitions-and-pacelc'],
      ['Why uncertainty forces a choice', 'East cannot observe West’s write during the partition. East sees the same state whether West completed the write or never received it. An immediate successful read cannot be correct in both histories.\n\nWaiting or rejecting can protect consistency. Returning local state may be appropriate if the product contract permits stale results. Apply this decision per operation.', 'same-view'],
      ['Account for healthy-path latency', '**PACELC** asks what an operation trades during a partition (availability or consistency), and else what it trades during ordinary operation (latency or consistency). The letters stand for partition, availability, consistency, else, latency, consistency.\n\nFor example, a read routed to a local follower can avoid a cross-region round trip at the cost of freshness. Healthy latency also depends on placement, protocol and workload; these letters describe choices rather than benchmark numbers.', 'local-or-far'],
    ],
    examples: [['Keep browsing and guard allocation', 'Let West have two of three replicas. West can acknowledge a two-copy write while East is isolated. East can show the old catalogue value as stale. Block reservation writes on East until the authoritative path can confirm them. Publishing that distinction lets users keep searching without claiming the last copy twice.']],
    questions: [
      ['With a fixed two-of-three acknowledgement rule, can isolated East acknowledge an update from one replica?', 'No. Only one replica is reachable, so acknowledgement has to wait or the call has to fail. Reducing the threshold would change the contract.'],
      ['A cross-region read adds 45 ms to a healthy request. Which PACELC question helps justify taking that cost?', 'The else question. Compare the cost of coordinating for the required read consistency against the lower latency of a local read.'],
    ],
    lab: 'replicas',
    labPrompt: 'Step until C has answered the read. Then choose C isolated and step to the same point. Compare a read from one copy with a read that needs two, then step on through the repair.',
    labModelNote: 'One writer assigns increasing versions on a fixed three-replica set. Two acknowledgement copies and explicit synchronous repair simplify production protocols. The lab shows only the choice during a partition. For the cost with healthy links, see the drawing “The price of asking the leader”.',
    check: ['A replica is partitioned from a completed write and cannot see its value. Which action defends linearisability?', ['Serve its previous version immediately', 'Return a value based on its local clock', 'Wait for the required evidence or refuse the read'], 2, 'The isolated replica cannot distinguish histories in which the unseen write did or did not happen.'],
    sources: [s.cap, s.pacelc, s.dynamo],
  }),
];

export const coordination = [
  lesson({
    id: 'consensus',
    minutes: 17,
    title: 'Agreement with missing nodes',
    summary: 'Count how many nodes must agree and explain the difference between agreeing safely and finishing.',
    prerequisites: ['partitions-and-pacelc'],
    intuition: 'Five friends choose a restaurant by message while some phones are switched off. If any three agree, no other three can agree on a different place, because the groups would share a person who voted once.\n\nIn the library, several reservation replicas must agree in the same way on which change occupies the next position in the durable history.',
    concepts: [
      ['Agree on a decision', '**Consensus** lets participants propose values and decide a common one. It has three parts. **Agreement** rules out conflicting decisions. **Validity** constrains the decision to a permitted proposal. **Termination** asks whether participants eventually decide under the model.\n\nAgreement is a **safety** property, meaning something bad never happens. Termination is a **liveness** property, meaning progress eventually occurs under stated conditions.', 'consensus'],
      ['Intersection is necessary evidence', String.raw`In a fixed group of $N$ voters, the majority size is $q=\lfloor N/2\rfloor+1$. Both variables count voters. The brackets mean “round down”. Any two majorities intersect. Durable state and protocol rules use that overlap to preserve earlier decisions.

For crash faults, $2f+1$ voters allow a majority after up to $f$ voters fail, provided the survivors can communicate and the protocol can make progress.`, 'majorities'],
      ['Bound the liveness claim', 'Fischer, Lynch and Paterson (FLP) show that in a fully asynchronous message-passing model, deterministic consensus, which makes no random choices, cannot guarantee termination in every permitted run even with one possible crash. Safety can still hold.\n\nPractical protocols use timing assumptions for progress and may use randomisation or eventual leadership. These lessons consider crash-recovery with durable protocol state and non-Byzantine participants.', 'late-progress'],
    ],
    examples: [['Five voters through a fault', 'Five voters require three. On a 3–2 split, only the three-node side has a numerical majority. Its ability to elect and commit still depends on connectivity within that side and protocol rules. On a 2–2–1 split, every side lacks majority.']],
    questions: [
      ['How many unavailable voters can a group of four tolerate while preserving a reachable majority?', 'It needs three votes, so it tolerates one unavailable voter if the other three can communicate.'],
      ['How many unavailable voters can a group of five tolerate while preserving a reachable majority?', 'It needs three votes, so it tolerates two unavailable voters if the other three can communicate.'],
      ['A system stops deciding when two of three replicas are unreachable. Does stopping violate consensus safety?', 'Stopping can preserve safety. The system makes no conflicting decision. Liveness needs conditions that give the protocol a reachable majority.'],
    ],
    check: ['What helps a leader-driven protocol make progress even when some voters are unavailable?', ['Matching wall-clock readings across all surviving voters', 'Local timeouts that let each surviving voter act alone', 'A reachable majority and enough time to settle leadership'], 2, 'Counting replicas is only a reachability prerequisite. Timely exchanges and protocol state govern progress.'],
    lab: 'voters',
    labPrompt: 'Five voters are split 3 and 2. Read which side can decide. Stop one voter on the larger side and look again. Then set “Voters cut off” and “Voters stopped” to 0. Compare how many voters a group of three, four and five can lose.',
    labModelNote: 'The model counts voters that can reach each other. A side with a majority still has to elect a leader and follow the protocol.',
    sources: [cambridge('§6.1, pp. 58–60'), s.flp, s.raft, s.paxos],
  }),
  lesson({
    id: 'raft-and-paxos',
    minutes: 24,
    title: 'Raft logs and Paxos ballots',
    summary: 'Follow how Raft chooses a leader and commits a log entry, and how Paxos preserves an earlier value.',
    prerequisites: ['consensus'],
    intuition: 'A club elects a new secretary each year. The old minutes stay in the book and still count. But if last year’s secretary sends out a new instruction, everyone ignores it, so each instruction carries its year. Raft calls that year a term.\n\nIn the library, the elected leader loses its link to the other branches just as the kiosk sends an update.',
    concepts: [
      ['Raft elects a leader for a term', 'A **term** is a period with at most one leader, numbered so that the number only goes up. A follower whose election timer expires can become a **candidate**, advance its term and request votes. Each server persists its term and at most one vote per term.\n\nA winning candidate needs a majority, and voters apply a log freshness comparison using last log term then last log index. In other words, a voter refuses a candidate whose log is older than its own.\n\nRandomised timers help avoid repeated split votes. A server seeing a higher term updates its term and reverts to follower.', 'raft-and-paxos'],
      ['Raft replicates an ordered log', `The leader sends log entries with the previous index and term so followers can check the prefix. It advances commitment by counting a majority for an entry from its current term. Earlier entries become committed through the prefix of a committed current-term entry. The prefix is everything before that entry in the log.

Entries at the end of a log that conflict and were never committed may be overwritten. Servers apply committed entries in index order. A leader’s local append is insufficient evidence for a successful response. Real implementations also need stable storage, reconfiguration, snapshot and read rules.

Keep three markers apart when you read a log. An entry is **persisted** on a server once that server has written it to stable storage. An entry is **committed** once the leader may treat it as safe, which needs a majority of copies and the current-term rule above. A committed entry is **applied** when a server runs it on its state machine, the program that holds the reservations. An entry can be persisted without being committed, and committed without yet being applied.

Trace five servers, S1 to S5. Write each entry as index/term, so 2/3 is index 2 created in term 3. Index 1 is committed everywhere and omitted.

| Step | Event | Persisted copies of the term-2 entry 2/2 | Committed? | Applied on S1? |
| --- | --- | --- | --- | --- |
| 1 | S1 leads term 2, stores 2/2 on S1 and S2, then crashes | 2 of 5 | No | No |
| 2 | S5 wins term 3 with S3 and S4, stores its own entry 2/3 and crashes | 2 of 5 | No | No |
| 3 | S1 returns and wins term 4 with S2 and S3, then copies 2/2 to S3 | 3 of 5 | **No**: the entry is from term 2 | No |
| 4 | S1 stores a new entry 3/4 on S2 and S3 | 3 of 5; 3/4 also on 3 of 5 | Yes: index 3 is committed and index 2 with it | No |
| 5 | S1 applies index 2, then index 3 | 3 of 5 | Yes | Yes |

Step 3 shows the rule. Suppose S1 crashed right after step 3. S5’s last log term is 3, newer than the term 2 that S3 holds, so S3 and S4 would vote for S5. S5 would win and overwrite 2/2 on S1, S2 and S3. An entry held by a majority has disappeared, so counting copies of an older-term entry was never enough. After step 4, S1, S2 and S3 all hold an entry from term 4. S5’s last term is 3, so it loses the freshness comparison at each of them and cannot win. Persisted, committed and applied are three different facts. Only the leader’s majority count for a current-term entry advances commitment, and only then may servers apply the entry.`, ['log-markers', 'old-term-trace']],
      ['Paxos chooses a value per instance', 'Single-decree **Paxos** chooses one value. A **proposer** suggests values and **acceptors** vote on them. A **ballot** is a numbered attempt.\n\nIn phase one, a proposer sends a prepare request with a ballot number that nobody else uses and gathers promises from a majority of acceptors. An acceptor promises to refuse lower ballot numbers and returns its highest previously accepted proposal if any. The proposer must carry forward the value with the highest accepted ballot among the replies, or propose its own value if none exists.\n\nIn phase two, the proposer asks the acceptors to accept that value. An acceptor rejects the request if it has already promised a higher ballot. A majority accepting the proposal chooses its value. With durable promises and accepts, later ballots preserve a chosen value. Repeated instances can order a log, as in Multi-Paxos.', 'paxos-ballots'],
    ],
    examples: [['Carry a value across a new ballot', 'Compare this with the Raft trace. Raft protects an older entry by requiring a current-term entry on a majority. Paxos protects a chosen value by making each new proposer ask a majority first and carry forward the value with the highest accepted ballot. In ballot 5, acceptors A and B accept “hold East,” so it is chosen. In ballot 8, B and C answer prepare. B reports ballot 5 and C reports no accepted proposal. The proposer must request acceptance of “hold East” at ballot 8. If a delayed ballot-5 acceptance request reaches B after B promises ballot 8, B rejects it. Quorum overlap and the prepare rule preserve the choice.']],
    questions: [
      ['In a five-voter Raft group, the leader and one follower store a new current-term entry. May it advance commitment on this count?', 'No. Two stored copies fall short of the required majority of three.'],
      ['Why should a voter withhold a vote from a candidate with a less up-to-date log?', 'The freshness test works with quorum intersection and log matching to keep committed entries in future leaders’ logs. A timeout gives a candidate a reason to seek votes, without relaxing the vote rules.'],
      ['In a five-server Raft group, leader S1 in term 6 has stored old entry 5/5 on S1, S2 and S3, and new entry 6/6 only on S1. Which entries are persisted on S1?', 'Both 5/5 and 6/6 are stored on S1. Only 5/5 is currently stored on a majority.'],
      ['In a five-server Raft group, old entry 5/5 is stored on S1, S2 and S3, while term-6 leader S1 alone has current entry 6/6. Neither entry was previously committed. What can S1 commit on these counts?', 'Neither entry. The current-term entry needs two more follower copies to reach three stored copies total. The old entry cannot be committed by counting its copies alone.'],
      ['A term-6 Raft leader has persisted 5/5 and 6/6, with neither committed yet. Which of those entries can the leader apply to its state machine?', 'Neither. Once the leader commits 6/6 on a majority, commitment covers 5/5 too, and the leader applies the entries in log order.'],
    ],
    lab: 'election',
    labPrompt: 'Step through the healthy election and commit. Then choose Old leader isolated and follow the term, the votes and the copies. Last, choose A isolated; C down and check whether B gains a majority.',
    labModelNote: 'The model follows one fixed three-voter election and one current-term entry per scenario. The majority-side logs start equally up to date. The partition case begins with an empty log and no committed entries.',
    check: ['A Raft leader has majority copies only for an old-term entry. What can directly advance commitment by counting copies?', ['A current-term entry stored on a majority', 'Any older entry stored on the same majority', 'An acknowledgement from a single follower'], 0, 'Raft counts replicas for current-term entries. The newer committed prefix can carry earlier entries with it.'],
    sources: [s.raft, s.paxos, cambridge('§6.2, pp. 61–66')],
  }),
  lesson({
    id: 'coordination-and-fencing',
    title: 'Leases, leaders and fencing',
    summary: 'Stop a worker that lost its lease from changing data after a new worker takes over.',
    prerequisites: ['raft-and-paxos', 'physical-clocks'],
    intuition: 'You rent a locker for a day and fall asleep. When you wake up, somebody else has rented it, and your old key still turns. The lock itself has to refuse old keys.\n\nTwo background jobs attempt the nightly catalogue export after one worker pauses long enough to lose its lease.',
    concepts: [
      ['Coordinate slow-changing decisions', 'A **coordination service** can store leadership, membership or configuration metadata. A **lease** grants time-limited permission under a protocol’s timing and renewal assumptions. Election or locking establishes ownership in the coordination service. A paused process can resume with obsolete local knowledge.', 'lease-renewal'],
      ['Fence at the resource', 'A **fencing token** is a number that rises each time a new owner takes over. An exporter that pauses with token 14 is still older than the one that takes over with 15. A protected resource remembers the highest token it has accepted and rejects older ones, atomically with the effect.\n\nIf the resource must reject old owners the instant the coordinator reassigns the lease, it needs an additional mechanism to observe that change. A token scheme protects against stale effects after the protected resource has seen the newer token. The token number is also called the owner’s **generation**.', ['coordination-and-fencing', 'fence-gap']],
      ['Specify scope and recovery', 'Use a reliable coordination service for decisions that change rarely and check what its locks and notifications promise.\n\nA **watch** asks the service for a notice when something changes. The notice typically tells a client to read the state again. It does not replace that read.\n\nKeep operation identity too: a repeated request under the current token may still need deduplication.', 'watch-then-read'],
    ],
    examples: [['Reject the paused exporter', 'Export worker A has generation 14. Worker B gets generation 15 after A’s lease expires and writes to the protected store. A resumes with generation 14. The store compares 14 with 15 and rejects the stale write.']],
    questions: [
      ['A coordinator hands out generation 15 but the sink still knows only 14. Can the sink reject a request carrying 14 purely by checking its stored maximum?', 'No. It has not observed 15. If stale effects must stop at reassignment, the design must synchronise the protected resource with the reassignment or validate against current authority.'],
      ['A worker retries a mutation twice under generation 15. What other check can protect against a duplicate effect?', 'Use the same operation identifier and atomically store the result or otherwise make the intended effect idempotent. Generation checking addresses stale owners.'],
    ],
    check: ['Which component must enforce a fencing token for a catalogue export?', ['Only the worker holding the lease', 'The protected store applying the write', 'Only the service displaying worker health'], 1, 'The protected store sees late requests and must check the generation atomically with the write.'],
    lab: 'fencing',
    labPrompt: 'Worker A holds token 14 and pauses for 30 s. Watch its late write. Shorten the pause until A never loses the lease. Then use a long pause and switch the token check off.',
    labModelNote: 'The lease lasts 20 s and is not renewed during the pause. Worker B starts as soon as the lease ends and writes 5 s later.',
    sources: [s.chubby, s.raft],
  }),
];
