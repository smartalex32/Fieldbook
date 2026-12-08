import { code, javaMonitor, javaSnapshot } from './examples.js';
import { lesson } from './lesson.js';

export const execution = [
  lesson({
    id: 'conc-concurrency-vs-parallelism',
    title: 'Concurrency, parallelism and execution',
    summary: 'Distinguish overlapping lifetimes from simultaneous execution and trace runnable work on one or more cores.',
    minutes: 18,
    outcome: 'Classify a workload and explain how a scheduler can interleave its steps.',
    intuition: 'OpenSky is a synthetic civil atmospheric monitoring workspace. Its dashboard must stay responsive while an observation packet is in flight and a previous packet is being decoded.',
    concepts: [
      ['Processes, threads and cores', 'A process is a running program with an address space and resources. A thread has its own execution state, including registers and a stack, and typically shares the process heap with its sibling threads. A CPU core executes instructions. A logical CPU exposed by simultaneous multithreading can share a physical core’s execution resources with another logical CPU. Separate processes can communicate by messages or explicitly mapped shared memory.'],
      ['Runnable, running and waiting', 'A runnable thread is eligible to run. A running thread has a CPU. A blocked thread waits for an event such as I/O completion, which can make it runnable again. An OS scheduler may preempt running work before it finishes. A context switch saves execution state and restores another thread’s state. Switching has direct costs and can disturb locality if the resumed thread’s data is no longer hot.'],
      ['Three different properties', 'Concurrency means multiple activities are in progress over overlapping lifetimes. Parallelism means work executes simultaneously. Asynchrony separates starting an operation from receiving its result. An asynchronous socket read can overlap other work on one core. Two independent decoders on two cores can execute in parallel even when each decoder uses synchronous code. An I/O-bound path spends much of its elapsed time waiting; a CPU-bound path spends much of it executing.'],
    ],
    illustration: true,
    figureAfter: 'Runnable, running and waiting',
    examples: [['Choose where to spend a core', 'The dashboard starts a 50 ms network wait and has 8 ms of independent CPU work ready. If it blocks its only worker on the response, the two take 58 ms. Overlap can finish both in about 50 ms, assuming no overhead and no dependency. A second CPU core can instead accelerate the case of two independent 8 ms CPU jobs, finishing in about 8 ms rather than 16 ms.']],
    lab: 'execution-timeline',
    labPrompt: 'Switch from one to two cores. Identify which segment overlaps the network wait and which segments overlap CPU work.',
    labModelNote: 'Fixed jobs and ideal time slices show the distinction. Real scheduling, dispatch cost and CPU contention are outside this model.',
    questions: [['A parser waits for input while a redraw runs. Can two threads be concurrent if they share one core?', 'Yes. The parser remains in progress while waiting. The redraw executes during that lifetime, with one CPU instruction stream in this model.']],
    takeaways: ['Choose the execution mechanism after finding what consumes elapsed time.', 'A scheduling decision can introduce an interleaving even on one core.'],
    checks: [
      ['Which case requires parallel CPU execution?', ['A socket waits while a chart renders', 'Two cores decode two frames simultaneously', 'A thread switches from parsing to painting'], 1, 'The two decoders execute at the same instant on different cores.'],
      ['After I/O completes, what may still delay the thread?', ['Waiting for a CPU dispatch', 'Waiting for a new process address space', 'Waiting for its stack to be allocated'], 0, 'Completion makes the thread eligible. Runnable work still competes for execution time.'],
    ],
    sourceKeys: ['processes'],
  }),
  lesson({
    id: 'conc-scaling-laws-amdahl-gustafson',
    title: 'Scaling laws and work in flight',
    summary: 'Estimate fixed-size speedup, scaled-work speedup and average work in flight under separate assumptions.',
    minutes: 24,
    prerequisites: ['conc-concurrency-vs-parallelism'],
    outcome: 'Compute Amdahl speedup, Gustafson speedup and mean occupancy from a trace.',
    intuition: 'The OpenSky team asks two questions about a sensor archive job. How fast can we process this afternoon’s fixed batch? How much larger a batch can we process within the same time budget?',
    concepts: [
      ['Repeat the same batch with one, two and four workers', `Time the archive job on one worker. Its trace shows 20 s to prepare the file and 80 s to decode a fixed batch of records. Use one core per worker and assume the decode splits evenly without extra setup.

| Workers | Serial preparation (s) | Decode (s) | Total (s) | Speedup from 100 s |
| --- | --- | --- | --- | --- |
| 1 | 20 | 80 | 100 | 1.00 |
| 2 | 20 | 80/2 = 40 | 60 | 1.67 |
| 4 | 20 | 80/4 = 20 | 40 | 2.50 |

Every row processes the same records. Divide the one-worker time of 100 s by the row’s total. When you add workers, only the decoding time falls in this model.`],
      ['Fixed-size Amdahl model', 'Let p be the fraction of **one-core elapsed time** ideally divisible across N identical cores. Normalize that elapsed time to 1. The serial part takes 1 − p and the parallel part takes p/N, so $$S_A(N) = \\frac{1}{1-p+p/N}.$$ When p < 1, the ideal limit as N grows is 1/(1 − p). A toy overhead of α(N − 1) can be added to the denominator, with α measured in fractions of the baseline time per extra core. This preserves S(1) = 1 and can produce a peak at finite N.'],
      ['Scaled-size Gustafson model', 'Let s be the serial fraction of the **measured N-core time** for a scaled workload. Normalize that time to 1. The same scaled workload would take s + N(1 − s) on one core under ideal scaling, giving $$S_G(N)=s+N(1-s).$$ Now make a deliberately larger batch. It still needs 20 s of preparation, but four workers each take 80 s decoding a different share in parallel. The four-worker time is 100 s. A single worker running this larger batch would spend 20 + 4 × 80 = 340 s. The scaled-work speedup is 340/100 = 3.4. This comparison uses the larger batch on both sides. The fixed batch above took 40 s on four workers and answered a different question.'],
      ['Little’s Law uses a boundary', 'For a stable observation boundary with consistent counting, $$L=\\lambda W.$$ L is mean items in the boundary, λ is mean throughput in items/s and W is mean residence time in s. At steady state the admitted and departing rates match over the long run. For a queue-only measurement, start the timer at enqueue and stop at service start. A steady archive pipeline starts service on 500 records/s and each record waits 0.010 s on average, so the time-average waiting count is 5. Include active service only if the timer and count both extend to completion. A mean occupancy cannot determine maximum queue length, a tail percentile or saturation without additional evidence.'],
    ],
    examples: [['Estimate two different experiments', 'A fixed batch takes 160 s on one core. Of that, 16 s is serial. On 16 cores the ideal time is 16 s + 144 s/16 = 25 s, a speedup of 6.4 and a limiting value of 10. In a separate scaled run, suppose 10% of the 16-core time is serial. Its scaled speedup is 0.10 + 16 × 0.90 = 14.5. For an interval from enqueue to service completion, if the same stable stream delivers 500 observations/s and mean residence is 0.040 s, it has 20 observations waiting or in service on average.']],
    lab: 'scaling',
    labOptions: { kind: 'scaling' },
    labPrompt: 'Start at 16 cores. Increase the per-extra-core cost to 1% and find a smaller core count that beats 16. Then halve mean residence time and compare occupancy.',
    labModelNote: 'The timing curves assume uniform division and ignore bandwidth limits. Occupancy is a separate steady-state calculation.',
    questions: [['A fixed-size forecast takes 10 s of serial input work and 60 s of computation on one worker. What ideal speedup does four-worker computation give?', 'The four-worker run takes 10 + 60/4 = 25 s. The one-worker time was 70 s, giving speedup 70/25 = 2.8.'],
    ['A larger forecast batch completes 10 s of serial input work and 60 s of parallel computation on four workers. What one-worker time belongs in the ideal speedup comparison for this larger batch?', 'Under ideal division, one worker takes four times the computation time. The one-worker baseline is 10 + 4(60) = 250 s, so speedup for that workload is 250/70 ≈ 3.57.'], ['For a fixed-size workload with parallel fraction p = 0.75, what ideal speedup is possible on four workers?', 'Amdahl\'s normalized time is 0.25 + 0.75/4 = 0.4375. Speedup is its reciprocal, about 2.29.'],
    ['For a fixed-size workload with parallel fraction p = 0.75, what is the speedup ceiling as workers are added without limit?', 'The serial fraction 0.25 is still required. The ceiling is 1/0.25 = 4.']],
    takeaways: ['State the workload and denominator when reporting speedup.', 'Use a stable boundary to interpret average work in flight.'],
    checks: [
      ['What is ideal fixed-size speedup at p = 0.90 and N = 16?', ['6.4', '10.0', '14.5'], 0, 'Divide 1 by 0.10 + 0.90/16 = 0.15625.'],
      ['A steady service completes 200 observations/s with a mean residence of 0.050 s. What follows?', ['The queue capacity is 10', 'The maximum in flight is 10', 'The mean in flight is 10'], 2, 'The rate multiplied by mean residence gives a mean for the measured boundary.'],
    ],
    sourceKeys: ['amdahl', 'gustafson', 'little'],
  }),
  lesson({
    id: 'conc-threads-virtual-coroutines',
    title: 'Platform threads, virtual threads and coroutines',
    summary: 'Choose an execution mechanism by following who schedules the work and what a wait occupies.',
    minutes: 19,
    prerequisites: ['conc-concurrency-vs-parallelism'],
    outcome: 'Compare platform-thread blocking, virtual-thread suspension and coroutine yielding.',
    intuition: 'A station connection may sit idle for minutes. Which execution resources does the runtime keep occupied while it waits?',
    concepts: [
      ['Who schedules what', 'A Java platform thread typically maps one-to-one to an OS thread. Its stack and scheduler state consume resources while it blocks. Java virtual threads are runtime-scheduled Thread instances multiplexed over carrier platform threads. Many supported blocking operations can unmount a virtual thread, freeing the carrier. A native frame can still pin a carrier in supported JDKs. In JDK 21 the runtime does not time-slice virtual threads, so a long CPU task can occupy its carrier. JDK 24 removed ordinary synchronized monitor pinning. Native code or callbacks from native code can still pin a carrier.'],
      ['Coroutine suspension', 'A coroutine is a computation that can suspend and later resume with its local state. Python async functions create coroutine objects when called. An event loop runs a coroutine through a task and can run another task when the first actually suspends. Awaiting an already-ready result can continue without yielding control. An ordinary synchronous CPU loop inside the coroutine keeps its event-loop thread busy.'],
      ['Match the scarce resource', 'Virtual threads or coroutines can reduce the cost of maintaining many waiting operations. CPU throughput still depends on actual cores, work per item and contention. A limit on downstream permits, a bounded buffer, or request admission controls how much work enters the scarce resource.'],
    ],
    illustration: true,
    examples: [['Keep socket and decoder budgets separate', 'OpenSky has 10,000 mostly idle station connections and eight cores available for decode. One platform thread per connection retains many idle thread resources. Use event-driven reads or virtual threads for the connection lifetime, then route CPU-heavy decoding through a bounded executor, the service that schedules submitted work. Admission is the point at which that service accepts a job under its capacity policy. Limit archive writes independently to the connections the archive accepts.']],
    questions: [['A coroutine calls a 70 ms synchronous decoder between two awaits. What occupies the loop over those 70 ms?', 'The decoder is ordinary synchronous CPU work and holds that event-loop thread until it returns. Move the work to a worker or, if latency permits, process bounded chunks with actual task yields.']],
    takeaways: ['Track the thread or carrier occupied by a wait.', 'Size CPU parallelism separately from connection concurrency.'],
    checks: [
      ['A virtual thread unmounts while waiting. Which resource becomes available?', ['Its station connection', 'Its runtime task identity', 'Its carrier platform thread'], 2, 'The carrier can run another virtual thread while the original wait continues.'],
      ['What limits the speed of eight pure CPU decoders on one CPU core?', ['The available instruction execution capacity', 'The maximum number of coroutine objects', 'The number of waiting socket operations'], 0, 'More schedulable tasks on one core give interleaving and still share CPU capacity.'],
    ],
    sourceKeys: ['processes', 'virtual', 'asyncio'],
  }),
];

export const synchronisation = [
  lesson({
    id: 'conc-mutual-exclusion-primitives',
    title: 'Critical sections, mutexes and semaphores',
    summary: 'Protect an invariant, choose a concurrency limit and explain when immutable snapshots simplify sharing.',
    minutes: 23,
    prerequisites: ['conc-threads-virtual-coroutines'],
    outcome: 'Choose the smallest scope that protects a shared invariant and distinguish it from a resource permit.',
    intuition: 'OpenSky keeps a count and sum of accepted temperature samples. The displayed mean is meaningful only when both fields describe the same accepted set.',
    concepts: [
      ['Protect the invariant as one operation', 'An invariant is a condition that every externally observable state must satisfy. A critical section is the code that accesses shared state under a common protection rule. A mutex lets at most one owner enter such code. All readers and writers of a coupled state must use the same rule. A lock per field leaves a reader free to combine an older count with a newer sum. A read–write lock allows simultaneous readers or one writer, subject to its policy. Measure whether its coordination overhead helps.'],
      ['Permits are a capacity budget', 'A counting semaphore tracks permits. A caller acquires one before using the limited resource and releases it on every exit path. It is commonly used to bound concurrent decodes or writes; in Java a release does not require ownership. A permit count of four still allows four conflicting writers through, so the count is a capacity policy and shared data needs protection of its own.'],
      ['Atomics, single ownership and snapshots', 'An atomic operation is indivisible with respect to competing accesses under the language’s rules. An atomic increment can maintain a single counter. Two atomic variables still permit a mixed snapshot. Prefer a single owner for mutable state or publish an immutable snapshot as a single unit using a safe publication mechanism such as a Java volatile reference. A final reference to a mutable object does not freeze its contents.'],
    ],
    illustration: true,
    figureAfter: 'Protect the invariant as one operation',
    examples: [['One Java monitor guards both fields', 'A naive reader loads sum and count independently. With an earlier pair (1, 280 K), adding a 300 K sample produces (2, 580 K); a mixed pair (1, 580 K) displays 580 K. Make update and snapshot synchronized instance methods on the same object. Each update holds the same object monitor while changing both fields; each snapshot copies the pair while holding it. The two valid means are 280 K and 290 K. Both virtual threads join before the main thread reads the immutable record. Expected output is count 2 and sum 580 K.\n\n' + code('java', javaSnapshot)]],
    applications: 'Keep network waits outside the lock. Copy the guarded state, release the lock, then format or send the snapshot.',
    questions: [['Would an AtomicLong for count and a separate atomic total preserve the pair?', 'Each individual access is atomic. A reader can still land between the two writes. Guard the entire pair or publish one immutable pair atomically.']],
    takeaways: ['Write down the invariant before choosing the primitive.', 'A mutex protects access and a semaphore limits admission.'],
    checks: [
      ['What should protect OpenSky’s sum and count together?', ['A shared mutex for all pair accesses', 'One mutex for each individual field', 'A four-permit semaphore for writers'], 0, 'The invariant spans the pair, so its observation and update need a shared critical section.'],
      ['A worker acquires a permit and then throws. Where should the release occur?', ['Only on the successful path', 'In cleanup after a successful acquisition', 'Before the worker uses the resource'], 1, 'Cleanup returns the permit whether use succeeds or fails.'],
    ],
    sourceKeys: ['locks', 'jls', 'juc'],
  }),
  lesson({
    id: 'conc-races-deadlocks-liveness',
    title: 'Data races, deadlock and liveness',
    summary: 'Trace lost updates and circular wait, then distinguish a safety defect from three kinds of progress failure.',
    minutes: 25,
    prerequisites: ['conc-mutual-exclusion-primitives'],
    outcome: 'Build a wait-for graph and repair a concurrency hazard with an invariant or progress rule.',
    intuition: 'Two OpenSky workers both report that they are waiting to update station records. Inspect what each one already holds before deciding whether they can recover.',
    concepts: [
      ['Data race versus race condition', 'A race condition is a timing-dependent violation of intent. A language-level data race involves conflicting accesses, at least one a write, without the required ordering or atomicity. The exact rule is language-specific. For example, a C++ data race results in undefined behaviour. A browser can have a race condition with no shared-memory data race when overlapping requests return out of order and the old result replaces the latest result.'],
      ['The four deadlock conditions', 'A deadlock is a permanent wait between participants in the model. In a mutex resource cycle, the Coffman conditions are mutual exclusion, hold and wait, no forced resource preemption, and circular wait. Draw a wait-for edge from a blocked thread to the owner. With one owner per lock and no timeout or forced release, A waiting for B and B waiting for A is a cycle. One blocked edge alone is ordinary contention.'],
      ['Different ways to lose progress', 'Safety asks whether an invalid state can occur. Liveness asks whether a required action eventually occurs under stated assumptions. In livelock threads remain active, for example repeatedly yielding and retrying in sync without doing useful work. In starvation some work completes while one participant waits indefinitely. Global lock ordering breaks circular wait; it does not provide fairness. A fairness policy or bounded retry changes a different part of the design.'],
    ],
    examples: [['Move two station records without circular wait', 'A takes metadata then waits for history. B takes history then waits for metadata. The wait-for graph has A → B and B → A. Assign metadata rank 1 and history rank 2 and acquire in ascending rank in every path. If A holds metadata, B must wait for it before taking history. A can take history, finish and release both. This assumes a holder eventually runs and leaves its critical section.']],
    lab: 'interleavings',
    labOptions: { kind: 'locks' },
    labPrompt: 'Step A, B, A, B. Find the first wait edge and then the cycle. Enable consistent lock order and repeat. Switch to the counter and read in both threads before writing.',
    labModelNote: 'Each click is one abstract operation. The counter is a sequentially interleaved teaching model; it is not a prediction of a C++ data race.',
    questions: [['A and B repeatedly release their first lock on observing contention, then immediately retry in sync. How would you classify it?', 'The threads keep taking steps but useful progress stops. That is livelock. Consistent lock ordering avoids the conflict pattern without relying on retry timing.']],
    takeaways: ['A single wait edge is contention; check for a cycle.', 'Check both forbidden states and eventual progress.'],
    checks: [
      ['A waits for B, which can release its lock without acquiring more locks. What does the graph show?', ['Starvation has already occurred', 'A cycle has already formed', 'Contention without a cycle'], 2, 'B has no wait edge back to A and can release the resource.'],
      ['Which condition does a global increasing lock order rule out?', ['Mutual exclusion', 'Circular wait', 'Hold and wait'], 1, 'A cycle would require ranks to increase along edges and return to the starting rank.'],
    ],
    sourceKeys: ['locks', 'races', 'jls'],
  }),
  lesson({
    id: 'conc-condition-variables-monitors',
    title: 'Monitors, conditions and bounded buffers',
    summary: 'Guard a queue predicate and handle wakeups, closure and notification without polling.',
    minutes: 22,
    prerequisites: ['conc-races-deadlocks-liveness'],
    outcome: 'Explain why a waiting consumer must recheck its predicate and design a close-and-drain rule.',
    intuition: 'The archive writer waits when no station packets are ready. On shutdown, it must wake even if the stations never send another packet.',
    concepts: [
      ['A monitor couples data and coordination', 'A monitor encapsulates mutable state and operations that execute under mutual exclusion. In Java each object has a monitor and wait set. A consumer checks the predicate under that monitor; Object.wait releases that monitor and suspends the caller, then reacquires it before returning. It does not release unrelated locks the caller holds. A sleeping thread can retain its lock and obstruct the producer.'],
      ['A notification means recheck', 'A wakeup can be spurious. Another consumer can also take the only item before the awakened consumer reacquires the monitor. Use a while loop testing the actual predicate. Make checks, mutation and signalling use the common monitor. With mixed waiters, notifyAll lets each recheck its own predicate; separate conditions can target space and items independently.'],
      ['Capacity and close are state', 'For a queue of capacity C, maintain 0 ≤ size ≤ C. A producer waits while full and open, then rejects if closed. A consumer waits while empty and open, then either takes an item or observes closed and drained. Close changes the waiting predicates and wakes all waiters. Cancellation or interruption must unwind rather than strand a worker waiting for a producer that has exited.'],
    ],
    illustration: true,
    examples: [['Two consumers and one station packet', 'The queue is empty, so C1 and C2 wait. P enqueues one packet and notifies both. C1 acquires the monitor and takes the packet. C2 acquires it next and sees size zero. A one-time if check would allow C2 to remove from an empty queue. A while check returns it to waiting unless the queue is closed.'],
      ['Run a one-slot Java monitor', 'If sequence 41 is still queued, the producer waits for space before admitting sequence 42. The consumer waits for data or closure. All state and predicate checks use the same monitor. The producer closes admission in cleanup, the consumer drains admitted values, and the scope joins the producer. The program prints 41 then 42.\n\n' + code('java', javaMonitor)],
    ],
    questions: [['Why must close wake a consumer blocked on an empty queue?', 'Closure makes the predicate “item available or closed” true. Without a wakeup the consumer might never notice the transition because no further arrivals are possible.']],
    takeaways: ['The predicate is the condition; the notification is a hint to check it.', 'A bounded queue needs a shutdown contract alongside its capacity.'],
    checks: [
      ['Why use a while loop around wait?', ['A wakeup can arrive after a peer consumes the item', 'The loop prevents all producers from running', 'The loop makes notification transfer ownership'], 0, 'Every returning waiter acquires the monitor and rechecks the state it sees then.'],
      ['A queue is closed with one existing item under a close-and-drain contract. What should a consumer observe?', ['Immediate closure and no item', 'An item, then closure after draining', 'A wait for an additional producer'], 1, 'Closure forbids new admission and still allows already admitted items to drain.'],
    ],
    sourceKeys: ['locks', 'jls', 'juc'],
  }),
];
