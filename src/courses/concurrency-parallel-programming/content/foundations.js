import { code, javaMonitor, javaSnapshot } from './examples.js';
import { lesson } from './lesson.js';

export const execution = [
  lesson({
    id: 'conc-concurrency-vs-parallelism',
    title: 'Concurrency, parallelism and execution',
    summary: 'Separate work that overlaps in time from work that runs at the same instant.',
    minutes: 18,
    outcome: 'Classify a workload and explain how a scheduler can interleave its steps.',
    intuition: 'One cook can keep three dishes going by stirring one pot while another simmers. Two cooks can also chop at the same moment. The first case is overlapping work and the second is simultaneous work. Programs have both, and the difference decides whether another processor core will help. The examples in this course use OpenSky, an invented service that collects weather readings from many stations. Its screen must stay responsive while data is on its way.',
    concepts: [
      ['Processes, threads and cores', 'A **process** is a running program with its own memory and other resources, such as open files. The range of memory addresses that it may use is its **address space**.\n\nA **thread** is one line of execution inside a process. It has its own registers, which are small storage places in the processor, and its own **stack**, which holds the local values of the functions it is in. The threads of a process normally share the **heap**, the part of memory where longer-lived data is kept.\n\nA **core** is the part of the CPU, the central processing unit, that carries out instructions. Some cores can hold the state of two threads and appear as two logical CPUs. This is called simultaneous multithreading. The two still share the working parts of one core. Separate processes can communicate by messages or explicitly mapped shared memory.'],
      ['Runnable, running and waiting', 'A **running** thread has a core. A **runnable** thread could run but has no core yet. A **blocked** thread waits for an event, such as the end of input or output (I/O). When the event comes, the thread becomes runnable again, not running.\n\nThe **scheduler** is the part of the operating system (OS) that decides which runnable thread gets a core. It may stop a running thread before its work is done. This is called preemption. A **context switch** saves the state of one thread and loads the state of another. It takes time. It can also slow the thread that comes back, because its data may no longer be in the fast memory close to the core.'],
      ['Three different properties', '**Concurrency** means that several activities are in progress over the same period. **Parallelism** means that work is carried out at the same instant. **Asynchrony** means that starting an operation and receiving its result are separate events.\n\nA program can start to read from a network connection, called a socket, and do other work on one core until the data comes. Two independent decoders on two cores can run in parallel even if each is ordinary synchronous code, which finishes one step before it starts the next.\n\nWork that spends most of its time waiting for input or output is **I/O-bound**. Work that spends most of its time calculating is **CPU-bound**.'],
    ],
    figureAfter: 'Runnable, running and waiting',
    conceptFigures: {
      'Processes, threads and cores': 'process-and-threads',
      'Three different properties': ['overlap-or-together', 'block-or-overlap'],
    },
    lab: 'execution-timeline',
    labPrompt: 'The lab opens after 5 ms with one core. Find the time in which thread B runs while thread A waits. Then choose two cores and step from the start. In which milliseconds do both threads run? Did the wait of A get any shorter?',
    labModelNote: 'The jobs are fixed and each time slice is exactly 1 ms. Real schedulers use other slice lengths and other programs compete for the cores.',
    examples: [['Choose where to spend a core', 'The dashboard starts a 50 ms network wait and has 8 ms of independent CPU work ready. If it blocks its only worker on the response, the two take 58 ms. Overlap can finish both in about 50 ms, assuming no overhead and no dependency. A second CPU core can instead accelerate the case of two independent 8 ms CPU jobs, finishing in about 8 ms rather than 16 ms.']],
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
    summary: 'Ask how much sooner a fixed job can finish, how much more work fits the same time, and how many items are in flight.',
    minutes: 24,
    prerequisites: ['conc-concurrency-vs-parallelism'],
    outcome: 'Compute Amdahl speedup, Gustafson speedup and mean occupancy from a trace.',
    intuition: 'Ten people can paint ten rooms much faster than one person can. They cannot drive to the shop for the paint any faster. The part that only one person can do sets a limit on what helpers can save. The same is true of a program on many cores. This lesson asks two questions about one batch of station records. How fast can we finish this batch, and how much larger a batch fits into the same time?',
    concepts: [
      ['Repeat the same batch with one, two and four workers', `Time the archive job on one worker. Its trace shows 20 s to prepare the file and 80 s to decode a fixed batch of records. Use one core per worker and assume the decode splits evenly without extra setup.

| Workers | Serial preparation (s) | Decode (s) | Total (s) | Speedup from 100 s |
| --- | --- | --- | --- | --- |
| 1 | 20 | 80 | 100 | 1.00 |
| 2 | 20 | 80/2 = 40 | 60 | 1.67 |
| 4 | 20 | 80/4 = 20 | 40 | 2.50 |

Every row processes the same records. Divide the one-worker time of 100 s by the row’s total. When you add workers, only the decoding time falls in this model.`],
      ['Fixed-size Amdahl model', '**Speedup** is the old time divided by the new time. Amdahl’s law gives the speedup of a job whose size stays the same.\n\nLet p be the fraction of **one-core elapsed time** that can ideally be shared among N identical cores. Count time in units of that one-core time, so the job takes 1 on one core. The serial part takes 1 − p and the parallel part takes p/N, so $$S_A(N) = \\frac{1}{1-p+p/N}.$$ When p < 1, the ideal limit as N grows is 1/(1 − p). However many cores there are, the part that cannot be shared still takes its full time.\n\nReal workers also cost time to start and coordinate. A simple overhead of α(N − 1) can be added to the denominator, with α measured in fractions of the baseline time per extra core. This leaves the one-core speedup at 1. With such a cost there can be a best number of cores, beyond which more cores make the job slower.'],
      ['Scaled-size Gustafson model', 'Often the job grows when more cores are available. Gustafson’s law describes that case. Let s be the serial fraction of the **measured N-core time** for a scaled workload. Serial means that only one core can do it. Count time in units of that N-core time. The same scaled workload would take s + N(1 − s) on one core under ideal scaling, giving $$S_G(N)=s+N(1-s).$$ \n\nNow make a deliberately larger batch. It still needs 20 s of preparation, but four workers each take 80 s decoding a different share in parallel. The four-worker time is 100 s. A single worker running this larger batch would spend 20 + 4 × 80 = 340 s. The scaled-work speedup is 340/100 = 3.4. This comparison uses the larger batch on both sides. The fixed batch above took 40 s on four workers and answered a different question.'],
      ['Little’s Law uses a boundary', 'Draw a boundary around the place you want to study, such as a queue. If as much work leaves as enters over the long run, and everything is counted in the same way, then $$L=\\lambda W.$$ L is mean items in the boundary, λ is the mean throughput, the number of items that leave each second, and W is mean residence time in s. \n\nTo measure a queue alone, start the timer when a record joins the queue and stop it when work on the record starts. A steady archive pipeline starts service on 500 records/s and each record waits 0.010 s on average, so the average number waiting is 500 × 0.010 = 5. Include the record being worked on only if both the timer and the count run until it is finished.\n\nAn average does not tell you the longest queue, the longest waits or whether the service is at its limit. Those need other measurements.'],
    ],
    figureAfter: 'Repeat the same batch with one, two and four workers',
    conceptFigures: {
      'Fixed-size Amdahl model': 'fixed-ceiling',
      'Scaled-size Gustafson model': 'larger-batch',
      'Little’s Law uses a boundary': 'work-in-flight',
    },
    lab: 'scaling',
    labPrompt: 'The lab opens in Same batch with the job of the worked example: one tenth cannot be split, on 16 cores. Set the extra cost of each added core to 1.0% and find a smaller number of cores that is faster than 16. Then choose Work in flight and halve the time inside. What happens to the number inside?',
    labModelNote: 'Work is divided evenly, and limits such as shared memory are left out. The three questions use separate settings.',
    examples: [['Estimate two different experiments', 'A fixed batch takes 160 s on one core. Of that, 16 s is serial. On 16 cores the ideal time is 16 s + 144 s/16 = 25 s, a speedup of 6.4 and a limiting value of 10. In a separate scaled run, suppose 10% of the 16-core time is serial. Its scaled speedup is 0.10 + 16 × 0.90 = 14.5. For an interval from enqueue to service completion, if the same stable stream delivers 500 observations/s and mean residence is 0.040 s, it has 20 observations waiting or in service on average.']],
    questions: [['A fixed-size forecast takes 10 s of serial input work and 60 s of computation on one worker. What ideal speedup does four-worker computation give?', 'The four-worker run takes 10 + 60/4 = 25 s. The one-worker time was 70 s, giving speedup 70/25 = 2.8.'],
    ['A larger forecast batch completes 10 s of serial input work and 60 s of parallel computation on four workers. What one-worker time belongs in the ideal speedup comparison for this larger batch?', 'Under ideal division, one worker takes four times the computation time. The one-worker baseline is 10 + 4(60) = 250 s, so speedup for that workload is 250/70 ≈ 3.57.'], ['For a fixed-size workload with parallel fraction p = 0.75, what ideal speedup is possible on four workers?', 'Amdahl\'s normalised time is 0.25 + 0.75/4 = 0.4375. Speedup is its reciprocal, about 2.29.'],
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
    summary: 'Choose how to run a task by asking who schedules it and which resources it holds while waiting.',
    minutes: 19,
    prerequisites: ['conc-concurrency-vs-parallelism'],
    outcome: 'Compare platform-thread blocking, virtual-thread suspension and coroutine yielding.',
    intuition: 'A receptionist can look after fifty people in a waiting room, because waiting people need very little. Fifty people who all need a haircut need fifty barbers, or patience. Programs are similar. Thousands of station connections may do nothing for minutes, and each should cost as little as possible while it waits. The question for this lesson is what the program keeps busy during a wait.',
    concepts: [
      ['Who schedules what', 'A Java **platform thread** normally corresponds to one operating system thread. It keeps its stack and its place in the scheduler even while it is blocked.\n\nA **virtual thread** is a Java thread that is scheduled by the Java runtime, the software that runs the program, instead of by the operating system. Many virtual threads share a few platform threads, which are then called **carriers**. When a virtual thread starts one of the many supported waits, it leaves its carrier. The carrier can run another virtual thread.\n\nThere are limits. A virtual thread that is inside native code, which is code not written in Java, cannot leave its carrier. The carrier is then said to be **pinned**. In version 21 of the Java Development Kit (JDK), waiting for a synchronized block also pinned the carrier. JDK 24 removed that case. The runtime does not take turns between virtual threads that calculate, so a long calculation can keep its carrier busy.'],
      ['Coroutine suspension', 'A **coroutine** is a function that can pause and later continue with its local values intact. In Python, calling a function defined with async creates a coroutine. An **event loop** is a loop that picks ready work and runs it, usually on one thread.\n\nThe word await marks a place where a coroutine may pause. If the result is not there yet, the coroutine pauses and the loop can run something else. If the result is already there, the coroutine may simply go on. An ordinary synchronous CPU loop inside the coroutine keeps its event-loop thread busy.'],
      ['Match the scarce resource', 'Virtual threads or coroutines can reduce the cost of maintaining many waiting operations. They do not make calculations faster. The number of calculations finished each second, the **throughput**, still depends on the cores, the work for each item and the competition for them.\n\nSo find out what is scarce and limit the work that goes there. The limit can be a fixed number of places in a queue, a fixed number of callers, or a rule that refuses new requests.'],
    ],
    figureAfter: 'Who schedules what',
    conceptFigures: {
      'Coroutine suspension': 'loop-turns',
      'Match the scarce resource': 'two-budgets',
    },
    examples: [['Keep socket and decoder budgets separate', 'OpenSky has 10,000 mostly idle station connections and eight cores available for decode. One platform thread per connection retains many idle thread resources. Use event-driven reads or virtual threads for the connection lifetime, then send CPU-heavy decoding through a bounded executor. An executor is a service that runs submitted jobs on a set of threads, and bounded means that it accepts only a limited number. Admission is the point at which that service accepts a job under its capacity policy. Limit archive writes independently to the connections the archive accepts.']],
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
    summary: 'Keep shared state consistent, limit how many callers use a resource and see when a read-only copy helps.',
    minutes: 23,
    prerequisites: ['conc-threads-virtual-coroutines'],
    outcome: 'Choose the smallest scope that protects a shared invariant and distinguish it from a resource permit.',
    intuition: 'Two people keep one shopping list. One is halfway through replacing “2 kg flour” with “3 kg sugar”. If the other looks at that moment, they read “3 kg flour”, which nobody ever wanted. A program has the same problem when two threads use values that belong together. OpenSky stores a count and a sum of temperature samples, and the mean is right only if both describe the same samples.',
    concepts: [
      ['Protect the invariant as one operation', 'An **invariant** is a condition that must be true whenever other code can look. Here it says that the count and the sum describe the same samples. Between the change of the count and the change of the sum, it is broken for a moment.\n\nA **critical section** is a piece of code that must not overlap with other code using the same data. A **mutex**, short for mutual exclusion, is a lock that at most one thread can hold.\n\nA thread takes the lock, runs the critical section and gives the lock back. Everybody who reads or writes the pair must use the same lock. One lock for each field is not enough, because a reader could still combine an older count with a newer sum.\n\nA **read–write lock** lets in several readers or one writer. It costs more to manage than a simple lock, so measure whether it helps.'],
      ['Permits are a capacity budget', 'A **semaphore** keeps a number of permits. A caller takes one before it uses a limited resource and gives it back afterwards, also when something goes wrong. If no permit is left, the caller waits. Semaphores are often used to limit how many decodes or writes run at once.\n\nIn Java, any thread may give a permit back, not only the one that took it. A permit count of four still allows four conflicting writers through, so the count is a capacity policy and shared data needs protection of its own.'],
      ['Atomics, single ownership and snapshots', 'An **atomic** operation is one that other threads cannot see half done. An atomic increment is enough for a single counter. Two atomic variables still allow a reader to see one before a change and the other after it.\n\nThere are two other good solutions. Let one thread own the data, so that nobody else changes it. Or build a complete new pair that is never changed, called an immutable snapshot, and make it visible with one switch.\n\nIn Java, a reference marked volatile is one safe way to do this. A later lesson explains why the switch needs such a marking. A final reference always points to the same object, but it does not stop that object from being changed.'],
    ],
    figureAfter: 'Protect the invariant as one operation',
    conceptFigures: {
      'Permits are a capacity budget': 'four-permits',
      'Atomics, single ownership and snapshots': 'publish-snapshot',
    },
    lab: 'pair',
    labPrompt: 'The lab opens after four steps without a lock. Read off which count and which sum the reader has copied. Then choose One lock for both. The lab keeps only the steps that the lock allows. Undo one step. Why can the writer not step now?',
    labModelNote: 'Each button press runs one step. With one lock for both, the first step of a thread takes the lock and its second step gives it back.',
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
    summary: 'Follow lost updates, permanent waits and other ways that workers can stop making useful progress.',
    minutes: 25,
    prerequisites: ['conc-mutual-exclusion-primitives'],
    outcome: 'Build a wait-for graph and repair a concurrency hazard with an invariant or progress rule.',
    intuition: 'Two people meet in a narrow corridor. Each waits for the other to step back first, and neither ever does. Or both step aside at the same moment, to the same side, again and again. Threads can get stuck in the same ways when they share locks. Two OpenSky workers both report that they are waiting. Before deciding whether they can recover, look at what each one already holds.',
    concepts: [
      ['Data race versus race condition', 'A **race condition** is a fault that appears only with some orders of events. A **data race** is a narrower term from the rules of a programming language. Two threads use the same memory, at least one of them writes, and nothing orders the two or makes them atomic. Each language has its own exact rule. In C++, a program with a data race has undefined behaviour, which means that the language promises nothing about what it does.\n\nThere can be a race condition without a data race. In a browser, two requests may be answered in the wrong order, so that the old result replaces the new one. No memory was shared unsafely, but the page is still wrong.'],
      ['The four deadlock conditions', 'A **deadlock** is a wait that can never end, because each participant waits for another. With locks, it needs four things at once. They are known as the Coffman conditions. Only one thread can hold a lock. A thread keeps the locks it has while it waits for more. Nobody can take a lock away. And the waiting goes round in a circle.\n\nTo find a deadlock, draw a **wait-for graph**. Draw an arrow, also called an edge, from each blocked thread to the thread that holds the lock it wants. If each lock has one holder and nobody gives up, then A waiting for B and B waiting for A form a **cycle**, and neither can go on. One arrow alone is only ordinary competition for a lock, called **contention**.'],
      ['Different ways to lose progress', 'There are two questions to ask of any design. **Safety** asks whether something wrong can ever happen. **Liveness** asks whether the right thing happens at some point, under the assumptions that you have stated.\n\nLiveness can fail without a deadlock. In a **livelock** the threads keep running, but they only step aside and try again in time with each other, and no useful work is done. In **starvation** other work goes on while one participant waits for ever.\n\nIf every thread takes locks in one agreed order, no circle can form. That does not make the waiting fair. A rule about whose turn it is, or a limit on the number of retries, solves a different part of the problem.'],
    ],
    figureAfter: 'The four deadlock conditions',
    conceptFigures: {
      'Data race versus race condition': 'lost-update',
      'Different ways to lose progress': 'lost-progress',
    },
    lab: 'interleavings',
    labOptions: { kind: 'locks' },
    labPrompt: 'A holds lock M1 and B holds lock M2. Press Step A to see the first arrow of waiting. Press Step B and look for the circle. Then choose Locks: same order. The lab keeps your order of steps as far as it can. Finish both threads. Last, choose Counter: read, then write. Undo all steps, then let both threads read before either writes.',
    labModelNote: 'Each press is one step of one thread. The counter shows one possible order of reads and writes. It does not predict what a C++ program with a data race would do.',
    examples: [['Move two station records without circular wait', 'A takes metadata then waits for history. B takes history then waits for metadata. The wait-for graph has A → B and B → A. Assign metadata rank 1 and history rank 2 and acquire in ascending rank in every path. If A holds metadata, B must wait for it before taking history. A can take history, finish and release both. This assumes a holder eventually runs and leaves its critical section.']],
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
    summary: 'Make a worker wait for data or space and wake it when those conditions might have changed.',
    minutes: 22,
    prerequisites: ['conc-races-deadlocks-liveness'],
    outcome: 'Explain why a waiting consumer must recheck its predicate and design a close-and-drain rule.',
    intuition: 'In a bakery, customers without bread sit down and wait. When a tray comes out, somebody calls and they all stand up. The first one takes the last loaf. The others must look at the shelf before they reach out, and then sit down again. And when the shop closes, somebody has to tell them. The archive writer of OpenSky waits for station packets in the same way.',
    concepts: [
      ['A monitor couples data and coordination', 'A **monitor** combines some data with a lock, so that only one thread at a time can run the code that uses the data. In Java each object has a monitor. It also has a **wait set**, which holds threads that are asleep until something changes.\n\nA **producer** puts items into a queue and a **consumer** takes them out. A consumer enters the monitor and tests its **predicate**, the condition it needs, such as “there is an item”. If the condition is false, it calls wait. That call gives the monitor back, puts the thread to sleep and takes the monitor again before it returns. Other locks held by the thread are not given back.\n\nA thread that calls sleep instead keeps its lock. The producer then cannot get in to add the item that the sleeper needs.'],
      ['A notification means recheck', 'To wake a waiting thread is to **notify** it. A notified thread cannot be sure that its condition is true. Another consumer may have taken the only item first. A thread may even wake for no reason, which is called a **spurious wakeup**.\n\nSo test the condition in a while loop, not with a single if. Do the test, the change and the notification inside the same monitor. If some threads wait for items and others for space, notifyAll wakes them all and each tests its own condition. Some libraries offer separate **condition variables**, so that a producer can wake only those waiting for items.'],
      ['Capacity and close are state', 'A queue with C places must always hold between 0 and C items. A producer waits while the queue is full and open, and its item is refused if the queue is closed. A consumer waits while the queue is empty and open. After that it either takes an item or learns that the queue is closed and empty.\n\nClosing changes what the waiting threads are waiting for, so it must wake all of them. A thread that is cancelled or interrupted must also leave the wait properly. Otherwise a worker could wait for a producer that no longer exists.'],
    ],
    figureAfter: 'A notification means recheck',
    conceptFigures: {
      'A monitor couples data and coordination': 'monitor-room',
      'Capacity and close are state': 'close-and-drain',
    },
    lab: 'monitor',
    labPrompt: 'Step on from here. C1 takes the only packet. What does C2 do when it gets in? Go on to the end and see why closing must also wake sleepers. Then choose Takes at once. What happens to C2 now?',
    labModelNote: 'The order in which threads get in is fixed. The simpler version that takes at once is wrong even without spurious wakeups.',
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
