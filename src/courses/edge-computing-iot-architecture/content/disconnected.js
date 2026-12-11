import { intro, lab, practice, unit } from './lesson.js';
import { azureOffline, bundle, crdt, hlc, mqtt, ntp, shadow, sqliteWal } from './citations.js';

export const offlineFirst = unit('offline-first', 'Working through outages',
  intro('connectivity-orientation', 'Planning for a link that fails', 'Decide what Alder Basin has to keep doing through an 18-hour outage.', [
    ['Sort the jobs by what can wait', 'A storm cuts the cellular link for 18 hours. The stream sampler still needs to start within 5 seconds of a detected rise. A field worker still needs the most recent readings at the ridge. The regional archive can catch up once the link returns. Put each job beside the resources it needs during the outage.'],
    ['Plan for a whole interruption', '**Availability** is the fraction of time a service can be used. **Outage duration** is how long one interruption lasts. The arriving records that cannot yet be delivered form a **backlog**. Sending that backlog after reconnect is called **draining** it. If records still arrive faster than the link can send them, reconnecting alone does little for the backlog.'],
    ['Decide who can act on site', '**Local authority** means that the site has permission to take named actions while disconnected. The sampler keeps its local start rule. A new cloud configuration stays pending until the gateway can check and apply it. In this unit, decide who acts, how much history to keep and how to recover that history safely.'],
  ], [azureOffline, bundle]),
  practice('intermittent-connectivity', 'Intermittent network connectivity', 'Use outage duration and available contact time to size a site’s recovery plan.', {
    outcome: 'Given repeated contact windows, estimate how many contacts a known backlog needs and explain why annual availability alone is insufficient.',
    teach: [
      ['Read the fraction and the interruption length', 'The same 97% availability can mean short gaps most days or a long gap every season. For repeated up/down cycles, divide mean operating time by mean operating time plus mean time to restore. This convention measures mean time between failures as operating time only. Check how your data defines it before using the ratio.'],
      ['Size storage against long gaps', 'An **outage-duration distribution** shows how often different gap lengths occur. Use measured start and end times to estimate how many interruptions exceed your design length. Report storm-season results separately if storms both increase arrivals and prolong outages. Mark an open incident as ongoing. Its elapsed duration is already a lower bound.'],
      ['Use contact windows explicitly', 'A **contact window** is an interval when a path can carry data. With scheduled connectivity, allow discovery and setup time before estimating bytes delivered. Delay-tolerant networking relays stored messages through such contacts. Bundle Protocol messages carry a lifetime so expiry is explicit. A contact must have enough net capacity to reduce the backlog.'],
    ],
    example: ['Compare two ways to reach 97%', 'Over 100 days, one site loses about 43 minutes each day. Another loses 3 consecutive days. Both lose about 3% of the period. At 5 bytes per second (B/s), a 43-minute gap creates about 13 kilobytes (kB). A three-day gap creates 1.296 megabytes (MB). The second site needs roughly 100 times the storage, before reserve.'],
    questions: [
      ['A link is up for 97 hours on average and takes 3 hours to restore. What fraction is available?', '97 ÷ (97 + 3) = 0.97, or 97%. Use the interruption lengths separately to size the store.'],
      ['A 12-minute contact spends 2 minutes on setup, then carries 20 kB/s of payload. How much can it transfer?', 'It has 600 seconds for payload. That carries 12,000 kB, or 12 MB, if the rate holds. New arrivals consume part of that allowance.'],
    ],
    check: ['Which measure best distinguishes frequent short gaps from occasional overnight gaps at equal availability?', ['Total outage hours over the year', 'Average bytes sent per contact', 'Distribution of individual outage lengths'], 2, 'The distribution retains the lengths of individual interruptions.'],
    review: ['A site has a 20 MB backlog and each planned contact can carry 8 MB, with no new arrivals. How many contacts are needed?', ['Two contacts', 'Four contacts', 'Three contacts'], 2, 'Two contacts carry 16 MB. A third carries the remaining 4 MB.'],
    sources: [bundle, azureOffline],
    refreshers: [['infrastructure-cloud-architecture', 'ha-and-failure-domains', 'Review how a shared link can interrupt several services.']],
  }),
  practice('offline-first-architecture', 'Offline-first architectures', 'Decide which functions can keep working at the ridge and which should wait.', {
    outcome: 'Specify what a technician sees after saving an inspection offline and what the gateway does when a permission expires.',
    teach: [
      ['Define the site’s usable mode', 'The ridge tablet reads the gateway’s local database during an outage. A **degraded mode** keeps essential functions available and states their limits. Show the time of the newest local observation and the time of the last successful cloud sync. A delayed regional view has a different age from a fresh local reading.'],
      ['Assign authority per kind of change', 'Use a **local source of truth**, the authoritative store for a named kind of record at the site. The node owns its sampler events. The gateway may append a technician’s inspection. A regional policy change waits for the cloud owner. A **lease** grants a particular permission for a limited interval. If a lease expires or time is unreliable, follow a predefined safe default.'],
      ['Make each transition observable', 'In connected mode the gateway forwards acknowledged records. In isolated mode it persists new records, marks remote data stale and keeps only local decisions enabled. In recovery mode it verifies the peer, delivers the backlog, reconciles configuration and declares normal operation when the required checks pass. Specify which data survive reboot in all three modes.'],
    ],
    example: ['Keep the ridge tablet useful', 'At 09:00 the cloud link fails. At 09:10 the technician sees a 09:09 observation, the cached forecast from 08:55 and an offline banner. They record an inspection locally. The export remains pending. A request for a new basin-wide flood threshold stays pending as well. The sampler keeps the last approved local threshold throughout.'],
    questions: [
      ['The last cloud forecast is 45 minutes old and policy allows its use for 30 minutes. What should the tablet do?', 'Label it expired and withhold forecast-based advice. Keep the local history and authorised local sampler rule available.'],
      ['A technician saves an inspection just before a reboot. What should the user interface promise once the local record is committed?', 'Show it as saved on the gateway and pending regional upload. Retain the durable inspection and its upload state across reboot.'],
    ],
    check: ['What lets the tablet show current ridge observations during a cellular outage?', ['Read the current local copy over the site network', 'Reuse the last regional snapshot on the tablet', 'Hold each request for the next regional connection'], 0, 'The tablet needs a live local read path to the current observations.'],
    review: ['A cloud-only permission lease expired during a long outage. Which rule should the gateway follow?', ['Extend the last lease for the rest of the outage', 'Apply the documented local safe default', 'Grant pending requests using the cached identity'], 1, 'The lease defines the time limit. An outage does not extend it.'],
    sources: [azureOffline, shadow],
  }),
  practice('store-and-forward', 'Store-and-forward messaging', 'Size a gateway queue, choose what to retain and estimate recovery with live arrivals.', {
    outcome: 'Calculate spool fill and drain times and identify which parts of an outage survive under two retention policies.',
    teach: [
      ['Store before forwarding', 'A **spool** is durable storage for data awaiting delivery. Write each record before promising it is safe locally. Keep it until the destination confirms the required result, such as a committed archive write. A radio or broker acknowledgement may confirm only its own hop.'],
      ['Decide which history matters', 'Alder Basin separates alerts, readings and camera images. An **overflow policy** decides what to discard when the spool fills. Dropping oldest preserves recent history. Dropping newest preserves the start of an outage. Evicting images first protects alerts and readings while image bytes are still available to evict. A **time to live** sets how long an item remains useful. Record the class, identity and reason for any loss.'],
      ['Allow for arrivals during recovery', 'Let $B$ be stored backlog in bytes, $\\mu$ the restored payload service rate in bytes per second (B/s) and $\\lambda$ the live arrival rate in B/s. With constant rates, drain time is $t_{\\mathrm{drain}} = B/(\\mu-\\lambda)$ in seconds when $\\mu>\\lambda$. If $B>0$ and $\\mu\\leq\\lambda$, the backlog cannot clear. First-in, first-out sends in arrival order. Priority drain sends alerts and readings first. Give lower priorities a service allowance if they must eventually get through.'],
    ],
    example: ['Recover one camera gateway', 'A 12-hour gap at 2,004.86 B/s creates about 86.61 megabytes (MB). A 64 MB spool fills after about 8.87 hours and drops 22.61 MB. A restored 256-kilobit-per-second (kbit/s) link carries 32,000 B/s. Live arrivals leave about 29,995 B/s for the backlog. Drain takes about 2,134 s, or 35.6 minutes. These are continuous byte-rate estimates. A real spool must allocate whole records and account for metadata.'],
    questions: [
      ['A spool holds 9 MB at reconnect. Service is 20,000 B/s, and new arrivals average 2,000 B/s. When does the queue empty?', '9,000,000 ÷ (20,000 − 2,000) = 500 s, or 8 minutes 20 seconds, at constant rates.'],
      ['Which data would you keep when images fill the spool but the sampler’s alert history must survive?', 'Reserve durable storage for alert history and shed images first. Record which images were omitted so downstream analysis can distinguish gaps from an absence of smoke.'],
    ],
    check: ['A full spool reconnects at a payload rate equal to the live arrival rate. What happens in the constant-rate model?', ['The backlog shrinks at the link rate', 'The backlog stays at the same size', 'The backlog grows at the arrival rate'], 1, 'There is no spare service for stored bytes.'],
    review: ['Which acknowledgement lets the gateway release the sole durable local copy when the contract requires archive persistence?', ['The field gateway received the frame', 'The regional broker accepted the message', 'The archive committed the record'], 2, 'Only the archive commit confirms that another durable copy exists under this contract.'],
    illustration: true, figureAfter: 'Decide which history matters',
    ...lab('outage', 'Compare the retained intervals under drop newest, drop oldest and evict images first. Switch the drain order and compare how soon the saved readings arrive.', 'The model uses constant class arrival rates and continuous byte capacity.'),
    equationNotation: { t_drain: 'Time to drain the backlog in seconds.', B: 'Stored backlog in bytes.', '\\mu': 'Restored payload service rate in bytes per second.', '\\lambda': 'Live arrival rate in bytes per second.' },
    sources: [azureOffline, bundle, mqtt('§4.3 Quality of Service levels')],
    refreshers: [['messaging-protocols-event-driven-architecture', 'disconnection-and-recovery', 'Review reconnect drain time. The Messaging lesson counts records, while this lesson counts bytes.']],
  }),
  practice('local-persistence', 'Local persistence', 'Choose a durability policy and estimate how its writes consume flash endurance.', {
    outcome: 'Choose what must commit together before acknowledging a reading and calculate the physical daily writes that consume endurance.',
    teach: [
      ['Keep the record and its upload state together', 'An **atomic commit** makes a group of changes take effect together. For example, insert the reading and its pending status in the same transaction. After power loss, either both are committed or both must be tried again. Give the reading a stable identity so a retry of that transaction is safe.'],
      ['Decide when a commit must survive power loss', 'A **write-ahead log (WAL)** appends changes before the main database is updated. A **checkpoint** folds committed log entries into the main database. With SQLite WAL mode, FULL synchronous mode syncs the WAL at commit. NORMAL may lose recent commits on power loss. The design also depends on the device honouring filesystem sync operations such as fsync. Test by cutting power on representative hardware and reading back committed identifiers.'],
      ['Estimate flash wear per day', '**Write amplification** is physical bytes written divided by bytes written by the application. Logs, checkpoints and storage management can all increase writes. Multiply logical gigabytes per day (GB/day) by the amplification factor. Divide the endurance rating in GB written by that physical rate for a first estimate of days. Confirm whether a vendor’s rating counts host writes or physical writes before applying the factor.'],
    ],
    example: ['Compare spool write loads', 'Suppose a flash endurance budget represents 30 terabytes (TB) of physical writes. At 2 GB of application writes per day and amplification 3, physical writes are 6 GB/day. Life from writes alone is 30,000 ÷ 6 = 5,000 days, or 13.7 years. At 20 GB/day, the same estimate is 500 days. Temperature and failures independent of wear still matter.'],
    questions: [
      ['A sudden shutdown leaves an uploaded reading in the local pending queue. What happens after restart?', 'Send the same record identity again. The archive acknowledges the original commit without adding a duplicate. Then the gateway can clear the pending entry.'],
      ['A gateway writes 4 GB/day logically. With amplification 2 and a physical budget of 16 TB, estimate its write lifetime.', 'It writes 8 GB/day physically. 16,000 ÷ 8 = 2,000 days, or about 5.5 years.'],
    ],
    check: ['Why put a reading and its pending flag in one transaction?', ['So retries can skip looking up the upload status', 'So a checkpoint can write less data to flash', 'So recovery preserves both changes together'], 2, 'Atomic commit gives both changes the same transaction outcome.'],
    review: ['SQLite with a write-ahead log in NORMAL mode acknowledged a batch. Which test checks whether the batch survives a power failure?', ['Cut power and verify the batch after restart', 'Restart normally and verify the same batch', 'Interrupt the upload and check the retry log'], 0, 'A sudden power loss tests whether recent acknowledgements really survive the storage path.'],
    ...lab('resources', 'Compare 2 and 20 GB/day. Record how changing the amplification changes your replacement interval.', 'This is an endurance estimate under constant writes.', { view: 'flash' }),
    sources: [sqliteWal, azureOffline],
    refreshers: [['emb', 'emb-memory-flash-ram-nvm', 'Review flash storage and non-volatile memory.']],
  }),
);

export const synchronization = unit('synchronization', 'Synchronisation and reconciliation',
  intro('sync-orientation', 'Two copies that disagree', 'Explain how two disconnected copies can change and later come back together.', [
    ['Two editors and one stream node', 'The technician measures a calibration offset at N07 while an analyst estimates a value from a nearby sensor. They save their changes on different computers during a cellular outage. Each **replica** is a copy that can receive changes. A **partition** is a loss of communication between them.'],
    ['Choose what it means to combine updates', 'A **merge** combines changes. Two replicas **converge** when they reach the same state after processing the same updates under the same rules. **Eventual consistency** promises convergence once updates stop and delivery catches up. Decide separately whether the converged value makes sense for a scientific record.'],
    ['Keep measurement, estimate and choice distinct', 'The staff gauge comparison is an observation. The offset inferred from another site is an estimate. Selecting the offset for the active configuration is a decision. Keep enough evidence to explain all three when the link returns.'],
  ], [crdt, hlc]),
  practice('edge-time', 'Time at the edge', 'Use time evidence for observations and choose a clock for measuring intervals.', {
    outcome: 'Use four timestamps to estimate clock offset and choose how to record uncertainty in an old observation.',
    teach: [
      ['Separate offset from drift', '**Clock offset** is the difference between clocks at one instant. **Drift** is a change in that difference over time. Store a timestamp together with its source and uncertainty. A receiver for a global navigation satellite system (GNSS) can give a site an external reference when its signal and receiver are healthy.'],
      ['Estimate the difference using four timestamps', 'With Network Time Protocol (NTP), $T_1$ is the local send time, $T_2$ the server arrival, $T_3$ the server send and $T_4$ the local arrival, all in seconds. Server-minus-local offset is $\\theta = [(T_2-T_1)+(T_3-T_4)]/2$. The network round trip is $\\delta = (T_4-T_1)-(T_3-T_2)$. The offset assumes similar delays in both directions. A heavily asymmetric link can skew it.'],
      ['Use different clocks for different promises', 'Use a **monotonic clock**, one that does not step backwards while running, for retry intervals. A **hybrid logical clock** combines physical time with a logical counter to respect causal order when messages are exchanged. It helps compare update order, while Coordinated Universal Time (UTC) timestamps with stated uncertainty serve scientific measurements. During a partition the order of independent events may be unknown.'],
    ],
    example: ['Recognise a badly wrong clock', 'The gateway sends at 0.000 s, the reference receives at 2400.060 s and replies at 2400.070 s, and the gateway receives at 0.130 s. The estimated offset is [(2400.060 − 0) + (2400.070 − 0.130)] ÷ 2 = +2,400 s. The reference is 40 minutes ahead. The network round trip is 0.130 − 0.010 = 0.120 s. A gateway running 40 minutes fast would instead produce a negative offset of that size.'],
    questions: [
      ['A gateway clock gains 2 s per day. How far ahead can it get over three days if it began aligned?', 'It can be about 6 s ahead at that constant drift rate. Record the age of the last clock check with the timestamps.'],
      ['Which clock would you use for a 60-second retry timer while the wall clock is correcting itself?', 'Use the monotonic clock. The wall-clock correction could otherwise expire the timer too early or too late.'],
    ],
    check: ['What weakens the four-timestamp offset estimate on a cellular link?', ['Different delays in each direction', 'A long but equal delay in both directions', 'A server pause captured by the timestamps'], 0, 'An asymmetric path biases the midpoint used for the offset.'],
    review: ['N07’s observation was timestamped from a clock last checked a week ago. What should the archive retain?', ['The upload time and the receiver’s clock source', 'The observation time, its source and uncertainty', 'The observation time and a fixed correction for all nodes'], 1, 'This preserves event time and what is known about its quality.'],
    equationNotation: { T_1: 'Local send time in seconds.', T_2: 'Server arrival time in seconds.', T_3: 'Server send time in seconds.', T_4: 'Local arrival time in seconds.', '\\theta': 'Server-minus-local offset in seconds.', '\\delta': 'Network round-trip delay in seconds.' },
    sources: [ntp, hlc],
    refreshers: [['distributed-systems', 'physical-clocks', 'Review clock synchronisation and uncertainty.'], ['distributed-systems', 'happens-before', 'Review which events can be ordered by cause and effect.']],
  }),
  practice('eventual-consistency', 'Eventual consistency at the edge', 'Distinguish convergence from freshness and choose a useful promise for an offline operator.', {
    outcome: 'Given a stale regional view, choose a display and a consistency promise that support the operator’s next action.',
    teach: [
      ['Follow the same record on both sides', 'During a partition a ridge technician sees the sensor-cleaned flag. The cloud sees a turbidity-spike flag. Local writes can be available on both sides even while their replicas disagree. The system converges after communication resumes, all updates arrive and both sides apply the same merge policy.'],
      ['Say what a user can rely on sooner', '**Read your writes** means an operator can see their own accepted update on a later read within the promised session. **Monotonic reads** mean later reads do not go backwards within that session. The tablet can offer these from a durable local cache that retains known record versions and marks queued changes.'],
      ['State a freshness bound only with evidence', 'A **staleness bound** promises a maximum age. A partition of unknown duration prevents a finite blanket bound for central data. Show the last observation time and last successful sync. The regional app can publish a separate target for healthy links. Use an expiry rule where a decision requires a maximum age.'],
    ],
    example: ['Explain an old dashboard value', 'At 12:00 the archive still shows a 09:00 status. At 12:02 a reconnect delivers the technician’s change and the dashboard converges with the site under the same merge policy. It was three hours stale before reconnect. Successful convergence leaves that earlier staleness unchanged.'],
    questions: [
      ['A technician saves a note and switches to a replica that has not seen it. What protects the experience?', 'Keep reading from the local replica or pass a minimum version to the next replica. If it cannot meet the version, show the local copy and its pending status.'],
      ['Two copies agree after reconciliation. Does that establish that all intended readings reached the archive?', 'Check the sequence gaps and committed record identifiers separately. Agreement can result from a rule that deliberately drops or overwrites some changes.'],
    ],
    check: ['When does the eventual consistency promise apply?', ['As soon as each replica accepts local updates', 'As soon as the link is available again', 'After updates arrive and merge completes'], 2, 'The promise concerns convergence after delivery, so it allows divergence during a partition.'],
    review: ['Which display helps an operator distinguish fresh local data from an old regional view?', ['Show each view’s timestamp and sync state', 'Show only the last time the gateway connected', 'Show both views under one regional timestamp'], 0, 'The operator can evaluate age and decide which data are safe to use.'],
    ...lab('reconciliation', 'Compare the two replica states. Select version-vector detection and see what decisions remain pending after delivery.', 'The fixed event script treats delivery as complete at reconnect.', { strategy: 'version-vector' }),
    sources: [crdt, azureOffline],
    refreshers: [['distributed-systems', 'consistency-contracts', 'Review consistency promises and session guarantees.']],
  }),
  practice('conflict-resolution', 'Conflict resolution', 'Choose merge rules separately for a counter, flags and a calibration offset.', {
    outcome: 'Compare merged counts, flags and competing offsets and explain which evidence supports the active offset.',
    teach: [
      ['See which edits a timestamp rule discards', '**Last-writer-wins (LWW)** keeps the value with the greatest timestamp. In this exercise the gateway wins ties, so the same two records produce the same choice each time. Whole-record LWW can discard independent edits to different fields. Field-level LWW narrows the overwrite, but clocks can still rank competing values in the wrong order.'],
      ['Detect changes that neither writer saw', 'A **version vector** records an update counter per replica. If one vector is at least as large in every entry and larger in one, it includes progress beyond the other. If each vector is higher in a different entry, the edits are **concurrent**. Detecting a conflict lets the system hold it for review.'],
      ['Choose a type that matches the record', 'A **conflict-free replicated data type (CRDT)** takes concurrent updates and converges under a deterministic rule. Use a grow-only counter with one component per writer, merged by taking the maximum of each component before summing. An **add-wins set** keeps a concurrent addition that the removing site did not see. A **multi-value register** keeps both concurrent assignments. Choose the active calibration as a separate decision with evidence.'],
    ],
    example: ['Merge the node’s field and cloud records', 'Both copies start at 10,000 readings. The gateway ingests 360 and the cloud 40 in disjoint batches. Per-writer counters sum to 10,400. An icing flag re-added by the cloud survives the technician’s concurrent removal under add-wins, so it needs review. A multi-value register preserves the measured +12 mm offset and the estimated +9 mm. The teaching rule selects +12 mm for this validated observation and records the choice.'],
    questions: [
      ['The gateway has vector (3, 1), and the cloud has (2, 4). Can one version replace the other as a causal successor?', 'Neither dominates. The gateway is ahead in its first entry, and the cloud is ahead in its second. Keep both edits or use a documented merge.'],
      ['A fallback path can upload the same readings as the primary path. When would summing per-path counters overcount?', 'If both paths counted the same reading. Deduplicate by record identity before counting, or define ownership so writers only count disjoint batches.'],
    ],
    check: ['Which policy keeps both concurrent calibration assignments available for a decision?', ['Choose the latest assignment per field', 'Keep siblings in a multi-value register', 'Choose the latest complete record'], 1, 'The register retains siblings for the domain decision.'],
    review: ['One site removes an icing flag and a disconnected site adds it again. Which outcome follows the add-wins policy?', ['The concurrent removal deletes the flag', 'The update with the later clock wins', 'The concurrent addition keeps the flag'], 2, 'The remover has not observed the new addition, so that addition remains.'],
    illustration: true, figureAfter: 'Detect changes that neither writer saw',
    ...lab('reconciliation', 'Move the gateway clock forward, then compare last-writer-wins with the type-specific merge. Inspect the surviving offset evidence.'),
    sources: [crdt, hlc],
  }),
  practice('reconciliation-protocols', 'Reconciliation and backfill', 'Resume an upload without duplicates and distinguish missing records from unapplied configuration.', {
    outcome: 'Given a set of committed ranges, place the upload cursor and specify how to handle a repeated identifier with different contents.',
    teach: [
      ['Give each observation an identity that survives retries', 'Use an origin identifier, a restart epoch and a sequence number within that epoch. An **idempotent upload** can repeat the same record without adding a second copy. At the archive use a uniqueness constraint on the full identity. Reject or quarantine a repeat whose contents disagree.'],
      ['Advance past contiguous evidence', 'An **upload cursor** records how much of a stream has been durably received. A contiguous cursor stops before the first missing identifier. A separate list of received ranges can acknowledge later arrivals while preserving the gap. Request missing ranges after critical alerts have been sent. Record a loss marker if the source has already discarded the range.'],
      ['Reconcile instructions separately from history', '**Desired state** is the authorised configuration the operator wants. **Reported state** is the version and values the device says it applied. Compare them after reconnect and await application acknowledgement. Never reconstruct a new instruction from the time ordering of old field observations.'],
    ],
    example: ['Resume at the first gap', 'The archive has epoch 4 records 801–850 and 861–900 from N07, with the earlier prefix confirmed. Keep the cursor at 850 and request 851–860. If an acknowledgement is lost, receipt of duplicate 861 with the same values leaves one archive row. Once 851–860 commit, the cursor reaches 900.'],
    questions: [
      ['After a reboot the node starts again at sequence 1. What prevents collisions with older data?', 'Persist a distinct restart epoch or use a stable unique per-record identifier. The archive compares the full identity, including the origin.'],
      ['The desired sampling version is 18 and a returning device reports version 17. Can the fleet page say 18 is applied?', 'Keep 18 pending. Send or repeat the authorised configuration and wait for a report showing that version 18 was actually applied.'],
    ],
    check: ['Records 1–20 and 22–30 are committed. How far does the contiguous cursor advance?', ['20', '22', '30'], 0, 'Record 21 is missing. Later ranges can be recorded separately.'],
    review: ['Which response protects provenance when a repeated observation identifier has different contents?', ['Replace the archived contents with the new copy', 'Keep the original and quarantine the mismatch', 'Keep both as ordinary records with the same identifier'], 1, 'The difference needs investigation rather than silent replacement or double counting.'],
    sources: [azureOffline, mqtt('§4.3 Quality of Service levels'), shadow, sqliteWal],
    refreshers: [['distributed-systems', 'delivery-and-idempotency', 'Review delivery retries and idempotent effects.']],
  }),
);
