import { lesson } from './lesson.js';

export const realtime = [
  lesson({
    id: 'rtos-real-time-taxonomy',
    title: 'Real-time requirements and RTOS primitives',
    summary: 'Decide what a late result costs, then choose how to pass work to a task within a stated time limit.',
    preparation: ['bare-metal-firmware-arch'],
    minutes: 40,
    intuition: 'The river node receives three requests at once: start a sample, refresh a display and forward an old report. What evidence would justify letting one wait?',
    concepts: [
      ['Write the timing requirement around a result', 'A hard deadline is a bound the specified system must meet under stated operating conditions. A firm result has no use once late, although the system may tolerate a defined amount of lost work. A soft result loses utility gradually and can be judged by an agreed distribution or rate. Classify by outcome. The sample-trigger limit can be hard if missing it invalidates the measurement; stale display frames can be firm; time to archive connected telemetry can be soft. A moderate maximum delay can be real-time even when it is slower than a machine with an excellent mean and unbounded stalls.'],
      ['Describe jobs and their state', 'A job is one activation of a task. Its release is when it can first execute. Its period is the time between consecutive releases for a periodic task. A sporadic task has a minimum separation between arrivals. An aperiodic arrival lacks that regularity and needs a defined service policy. Relative deadline measures allowed time after release. Absolute deadline adds release time to that allowance. A real-time operating system (RTOS) manages runnable, running and blocked tasks and switches saved CPU context. Preemption means a running task can be interrupted by a more urgent one. Cooperative work must relinquish execution at known points.'],
      ['Choose the handoff by ownership', 'A queue moves values or publishes references with explicit lifetime. A semaphore records available counts or notifications without assigning conventional mutex ownership. A mutex grants an owning thread exclusive access until release and can support priority inheritance, where the owner temporarily inherits urgency from a waiter. Use an ISR-safe queue rather than blocking in an interrupt. FreeRTOS Kernel V11.1.0 provides xQueueSendFromISR, which can request a port-specific reschedule if higher-priority work wakes. The Cortex-M4F port limits the NVIC urgencies permitted to call it. Zephyr 4.2.0 allows k_msgq_put from a regular ISR with K_NO_WAIT. Zero-latency interrupts configured outside ordinary kernel handling have separate restrictions. Zephyr static priorities take precedence over its optional deadline tie-break.'],
    ],
    example: ['Replace shared volatile bytes with a copied event', 'For a FreeRTOS V11.1.0 Cortex-M4F integration, create the queue with item size sizeof(uint16_t) before enabling its IRQ and pick a kernel-callable interrupt priority. In the ISR, call this helper after acknowledging the source and reading the sample register. False is an explicit lost-sample indication for the caller’s bounded diagnostic path. The queue copies the value while the automatic object is alive.\n\n~~~c\n#include <stdbool.h>\n#include <stdint.h>\n#include "FreeRTOS.h"\n#include "queue.h"\n\nbool queue_sample_isr(QueueHandle_t samples, uint16_t sample) {\n    BaseType_t wake = pdFALSE;\n    const BaseType_t result = xQueueSendFromISR(samples, &sample, &wake);\n    portYIELD_FROM_ISR(wake);\n    return result == pdPASS;\n}\n~~~\n\nIn Zephyr 4.2, create a fixed-size message queue and call k_msgq_put with K_NO_WAIT, checking its return. A successful enqueue only bounds the handoff operation. Response analysis also needs the consumer’s release, interference and blocking.'],
    practice: [
      ['A preview frame is discarded if it misses its deadline, with a permitted drop rate of 1%. What kind of deadline does each frame have?', 'It has a firm per-frame deadline because an expired frame has no use. The 1% drop target is a separate system-level criterion.'],
      ['A hardware interlock\'s late response would violate its stated safe envelope. What kind of deadline does its response have?', 'It has a hard deadline. Verification needs a clear release event and a measurable response endpoint.'],
      ['A periodic task has period 20 ms and relative deadline 6 ms. Give the absolute deadline for its job released at 40 ms.', '46 ms. Period and deadline are independent quantities; the next periodic release is 60 ms.'],
    ],
    checks: [
      ['firm', 'A screen completely discards any rendered frame that arrived after its display slot and tolerates occasional drops. What describes its job deadlines?', ['Hard because the screen has a fixed refresh period', 'Firm because late output is discarded and specified drops are tolerable', 'Soft because the application has a screen'], 1, 'Usefulness and acceptable misses define the class. Fixed period alone does not make it hard; a soft result can retain value after expiry.'],
      ['isr', 'An RTOS message queue is full inside a normal peripheral ISR. What should the handler do?', ['Wait until the consumer frees space', 'Take the consumer’s mutex', 'Return promptly and apply the documented overflow policy'], 2, 'The ISR must have a bounded non-blocking path. Waiting or taking a thread mutex can prevent the very work that would release it.'],
    ],
    takeaways: 'State the release, completion event and effect of lateness. An RTOS provides mechanisms; engineering analysis establishes deadlines.',
    sources: ['cps', 'liu', 'freertos', 'freertosPort', 'zephyrSched', 'zephyrQueue'],
  }),
  lesson({
    id: 'scheduling-rm-edf',
    title: 'Rate-monotonic and earliest-deadline-first scheduling',
    summary: 'Compare giving priority to the most frequent task with giving it to the job that is due first.',
    preparation: ['rtos-real-time-taxonomy'],
    minutes: 45,
    intuition: 'Three tasks share a processor. A spreadsheet reports 78.3% utilisation, a little above an RM rule of thumb. Before changing kernels, decide what that comparison actually proved.',
    concepts: [
      ['Model time demand, then name assumptions', 'Write each periodic task as a pair $(C_i,T_i)$: execution demand $C_i$ and period $T_i$ in the same time units. Job deadline is $D_i$ time units after release. Use a bound on execution demand in a guarantee. The lab uses independent jobs, one fully preemptible processor, synchronous initial release, implicit deadlines $D_i=T_i$, and zero dispatch overhead, blocking and release jitter. Utilisation $U=\\sum_i C_i/T_i$ is the fraction of processor capacity demanded in the long run. For $n$ tasks, $n$ is a count. Check whether all information required to use a theorem matches the firmware.'],
      ['Choose between static and dynamic priority', 'Rate-monotonic (RM) dispatch gives shorter periods higher fixed priorities and runs the highest-priority ready job. Its sufficient Liu–Layland check is $U\\le n(2^{1/n}-1)$. The limit of that expression is $\\ln 2\\approx0.693$, while the three-task bound is about 0.780. Crossing the bound leaves feasibility undecided. Earliest-deadline-first (EDF) runs the ready job with the earliest absolute deadline. For this implicit-deadline model, $U\\le1$ is necessary and sufficient under EDF. Different deadlines, blocking or overhead change the analysis. A kernel advertising deadline support may apply it only among equally ranked static priorities, as Zephyr 4.2.0 does.'],
      ['Trace at event boundaries', 'List every release and absolute deadline on the time axis. At each release or job completion, dispatch by the policy and account for remaining execution. A job completing exactly at its deadline meets it. At an observed miss, record the job, overdue instant and remaining work. The lab keeps late work in the queue to show cascading interference. An implementation might instead drop stale jobs or enter a controlled degrade mode, which changes the subsequent trace.'],
    ],
    example: ['Compare the same work under RM and EDF', 'For jobs A = (2,5) and B = (4,7) in milliseconds, $U=2/5+4/7\\approx0.9714$. In both policies A runs [0,2) and B [2,5). At 5 ms A releases again with absolute deadline 10 ms, while B needs 1 ms by 7 ms. RM runs A [5,7), so B misses. EDF keeps B running [5,6) and then dispatches A, which completes at 8 ms. The EDF theorem proves the ideal task set schedulable beyond this demonstrated prefix. The RM prefix is already a concrete miss.'],
    practice: [
      ['Why can (1,4), (2,6), (2,10) pass under RM with U above its three-task bound?', '0.7833 exceeds 0.7798, so the sufficient test is inconclusive. Test worst-case response times in the next lesson. The model returns 1, 3 and 6 ms, each within the corresponding period.'],
      ['For (2,4) and (3,5), can either RM or EDF guarantee all deadlines on one ideal CPU?', 'The utilisation is 0.5 + 0.6 = 1.1. Total required CPU time exceeds capacity in the long run, so neither policy can guarantee completion.'],
    ],
    checks: [
      ['bound', 'A three-task set has U = 0.79 under the Liu–Layland assumptions. What does the RM utilisation check conclude?', ['RM is infeasible', 'The check is inconclusive', 'All RM jobs meet deadlines by U ≤ 1'], 1, 'Above the sufficient RM bound, analyse response time. U ≤ 1 is the EDF result for this model.'],
      ['deadline', 'At t = 5 ms, a ready job’s absolute deadline is 7 ms and a newly released shorter-period job’s deadline is 10 ms. Which does EDF dispatch?', ['The job due at 7 ms', 'The shorter-period job', 'Always the newly released job'], 0, 'EDF compares absolute deadlines. Period orders RM; age alone is not the EDF criterion.'],
    ],
    lab: 'real-time-scheduler',
    labOptions: { initialPreset: 'policy-split' },
    labPrompt: 'Step the RM trace to 7 ms with the two-task preset, then switch to EDF and step again. Identify the job running at 5 ms and the first deadline result.',
    labModelNote: 'The timeline is a finite example. The separate analytical conditions use independent preemptible periodic jobs and no blocking, release jitter or overhead.',
    takeaways: 'A failed sufficient check is inconclusive. Compare job deadlines under EDF and task periods under RM.',
    sources: ['ll', 'cps', 'zephyrSched'],
  }),
  lesson({
    id: 'wcet-schedulability',
    title: 'Worst-case execution time and response-time analysis',
    summary: 'Use a justified upper bound for each job’s work and count time taken by higher-priority jobs.',
    preparation: ['scheduling-rm-edf'],
    minutes: 55,
    intuition: 'The sampler usually completes in 70 µs. Its rare cold-cache path takes 160 µs before any preemption. Which number is suitable for a guaranteed-response model, and when would even that be inadequate?',
    concepts: [
      ['Bound cost on the target configuration', 'Start with the sampler from the opening. Five timed runs on the bench took 70, 71, 70, 72 and 160 µs, where 160 µs was the cold-cache run. The largest observed value is 160 µs. A scheduling guarantee needs a number that no legal run can exceed, so suppose a path and cache analysis bounds the cold path at 180 µs. Use 180 µs as the sampler’s execution budget, written $C$, and do not use the average of 88.6 µs. Worst-case execution time (WCET) is the maximum execution demand of a job under defined assumptions about inputs, hardware and software state, distinct from wall-clock response while waiting. Cache misses, flash wait states, branch paths, pipeline stalls and bus contention can change the demand. A finite measured maximum is evidence over the tested conditions. Establish a defensible bound by constraining paths, checking code and memory placement, and combining static reasoning with deliberately stressful measurements. Record build flags, clocks, DMA load, states, and which costs were charged separately.'],
      ['Count interference until the window stabilises', 'Each task $i$ has a WCET budget $C_i$, a period $T_i$ (time between releases) and a deadline $D_i$, all in the same time unit. For fully preemptible independent periodic tasks on one core with implicit deadlines and no jitter, blocking or overhead, worst-case fixed-priority response occurs with simultaneous release with higher-priority tasks. Let $\\operatorname{hp}(i)$ denote the set of higher-priority tasks. Start $R_i^{(0)}=C_i$. Iterate $R_i^{(k+1)}=C_i+\\sum_{j\\in \\operatorname{hp}(i)}\\lceil R_i^{(k)}/T_j\\rceil C_j$. Here all execution, period and response values are in the same time units and $k$ counts iterations. RTA measures release to completion. [Linux scheduling](#course/os/os-cpu-scheduling-context-switch) uses response time for arrival to first CPU service. Always state the endpoints. The ceiling $\\lceil R_i^{(k)}/T_j\\rceil$ counts the releases of task $j$ in the half-open window $[0, R_i^{(k)})$ that starts at the critical release. Each release brings one more $C_j$ of work that must finish before task $i$ can. If an iterate equals the previous one and is within $D_i$, it is the exact worst-case response in this model. Crossing the deadline proves a miss. Stop there; further work would be needed to predict exact late completion.'],
      ['Bound additional effects as a revised model', 'With a suitable locking protocol, a bounded lower-priority blocking term can enter a revised recurrence. Higher-priority release jitter can increase the number of arrivals in the window. Include ISR load, protocol-dependent blocking and dispatch costs with justified windows; avoid charging any cost twice. For arbitrary deadlines, offsets, multicore or self-suspending tasks, select analysis that covers that model. Showing one clean execution trace does not establish coverage of every possible arrival pattern.'],
    ],
    examples: [
      ['Mark the releases behind each ceiling term', String.raw`Take A = (C 2, T 5), B = (C 1, T 10) and C = (C 8, T 25) in milliseconds, in priority order A, B, C. The three tasks release together at 0 ms. This timeline marks each higher-priority release before 18 ms with a caret.

~~~text
time (ms)   0    5    10   15   18
A (T = 5)   ^    ^    ^    ^         4 releases x 2 ms = 8 ms
B (T = 10)  ^         ^              2 releases x 1 ms = 2 ms
C           ^                        needs 8 ms of its own
~~~

Each caret before the window ends is a job of A or B that must run first. Now run the iteration for C from $R^{(0)} = C_C = 8$.

| Window $R$ (ms) | A releases in $[0,R)$ | A work (ms) | B releases | B work (ms) | Own work (ms) | Next $R$ (ms) |
| ---: | --- | ---: | --- | ---: | ---: | ---: |
| 8 | 0, 5 → ⌈8/5⌉ = 2 | 4 | 0 → ⌈8/10⌉ = 1 | 1 | 8 | 13 |
| 13 | 0, 5, 10 → ⌈13/5⌉ = 3 | 6 | 0, 10 → ⌈13/10⌉ = 2 | 2 | 8 | 16 |
| 16 | 0, 5, 10, 15 → ⌈16/5⌉ = 4 | 8 | 0, 10 → 2 | 2 | 8 | 18 |
| 18 | 0, 5, 10, 15 → ⌈18/5⌉ = 4 | 8 | 0, 10 → 2 | 2 | 8 | 18 |

The window grows because each longer window admits a release that adds more work. At 18 ms the next A release is at 20 ms, outside the window, so the count stops changing and 18 ms is the fixed point. Task C’s worst-case response is 18 ms, which meets its 25 ms deadline. A gives 2 ms and B gives 1 → 3 → 3 ms. All three meet 5, 10 and 25 ms.`],
      ['Compare the utilisation bound with the fixed points', String.raw`The utilisation is $U=0.4+0.1+0.32=0.82$. The RM utilisation bound did not prove this case; the fixed points did. A warm bench reading cannot justify substituting a smaller $C$ value. The bound shows what fails to settle the question, while the recurrence uses the budgets and release counts to settle it.`],
    ],
    practice: [
      ['For (1,4), (2,6), (2,10), why does the lowest-priority task’s iteration grow from 2 to 5 to 6 ms?', 'At 2 ms count one release each of the first two tasks: 2 + 1 + 2 = 5. At 5 ms count two A releases and one B: 2 + 2 + 2 = 6. At 6 ms the next B release is on the right boundary and does not interfere, so 6 is fixed.'],
      ['Change the lowest-priority execution demand in the 0.82 example to 15 ms. Show the failure under RM.', 'Start at 15; the next values are 15 + 6 + 2 = 23, then 15 + 10 + 3 = 28 ms. The 25 ms deadline has been exceeded.'],
    ],
    checks: [
      ['measurement', 'A lab observes a maximum execution time of 170 µs in 100 warm tests. What claim does that establish?', ['A portable WCET of 170 µs', 'A WCET of zero under preemption', 'An observed maximum over the specified conditions'], 2, 'An observed maximum is evidence about those runs. Other hardware states, paths and contention still need a justified bound.'],
      ['iteration', 'During fixed-priority RTA the recurrence reaches 8 ms for a 7 ms deadline. What has the iteration established?', ['A deadline miss under the model', 'An exact completion at 8 ms for all jobs', 'That EDF also fails'], 0, 'The deadline is already exceeded. An early-stop iterate need not be the exact late response and the recurrence is about fixed priorities.'],
    ],
    lab: 'real-time-scheduler',
    labPrompt: 'Read the exact response times of the default three-task preset. Increase task C’s execution to 4 ms and compare the response row, RM test and observed misses.',
    labModelNote: 'RTA is for the RM priority order even if the displayed trace uses EDF. Failed RTA shows a deadline-exceeded iterate.',
    takeaways: 'Use a WCET budget grounded in the target, then add blocking and interference using a model that covers the execution rules.',
    sources: ['cps', 'rta', 'll'],
  }),
  lesson({
    id: 'priority-inversion-jitter',
    title: 'Priority inversion, inheritance and jitter',
    summary: 'Find why a high-priority job waits for a lower-priority one, and track delays in job starts separately.',
    preparation: ['wcet-schedulability'],
    minutes: 40,
    intuition: 'A low-priority logger owns the only bus mutex. A high-priority sampler blocks on it. A medium-priority filter now runs, even though the logger is the only task that can unblock the sampler.',
    concepts: [
      ['Trace the owner and waiter', 'Priority inversion happens when a high-priority task needs a resource that a lower-priority task is holding. The high-priority task has to wait for that holder to run again and let go. Medium-priority tasks can preempt the low-priority owner while the high task waits indirectly. If the medium workload is unconstrained, the extra delay can be unbounded relative to the critical section. Priority inheritance raises the owner’s effective priority while an urgent waiter is blocked, so medium work no longer delays release. The high task still waits for the owner and for higher-urgency interference. A semaphore without ownership does not offer the same inheritance contract.'],
      ['Use a protocol that matches your blocking argument', 'A priority ceiling for a resource reflects the highest base priority of any task that may lock it. Under immediate ceiling boosting a task takes the resource’s ceiling on acquisition for the affected section. Other ceiling protocols include system-ceiling admission rules. Bounded single-section blocking claims need the exact locking model, nesting rules and analysis. In Zephyr 4.2.0, CONFIG_PRIORITY_CEILING caps inheritance boosting; it is not a resource-ceiling locking protocol. Check the kernel’s rules for nested mutex release, blocked timeouts and ISR interactions before deriving a bound. Often a single driver owner and bounded message queue make the resource’s delay easier to analyse.'],
      ['Give jitter an origin and a unit', 'Release jitter is variation or bounded delay of actual job release relative to its ideal or external event. Completion jitter is variation in finish time relative to the chosen reference. A task can have little execution-time variation and substantial jitter from scheduler or ISR delay. For a higher-priority arrival delayed by up to $J_j$ time units in a nominal periodic sequence, a suitable jitter-aware interference bound uses $\\lceil(R_i+J_j)/T_j\\rceil$ jobs in a window of length $R_i$. Apply the bound only under the matching arrival model and include the analysed task’s own release delay if its requirement starts at the physical event.'],
    ],
    example: ['Trace the 4 ms increase in lock waiting', 'The logger has 3 ms of lock-holding work left at time 1 ms, when the sampler wakes and blocks. A filter needing 4 ms is already ready. Without inheritance it can run [1,5), then the logger runs [5,8). The sampler waits 7 ms and starts at 8 ms. With inheritance the logger runs [1,4), so the sampler waits 3 ms. If the sampler requires 1 ms CPU and its external release could be delayed 0.7 ms, a request-to-completion budget with those assumptions is 0.7 + 3 + 1 = 4.7 ms. The same argument fails if the logger waits on an unbounded bus while holding the mutex.'],
    practice: [
      ['With T = 5 ms, J = 1 ms and an interference window of 5 ms, how many jobs does the jitter-aware ceiling allow?', 'ceil((5 + 1)/5) = 2. Without release jitter the half-open 5 ms window bound would be one.'],
      ['A sampler waits for a shared I²C controller held by a low-priority logger. What blocking can priority inheritance reduce?', 'It reduces extra waiting from unrelated work at intermediate priorities by letting the resource holder run and finish sooner. The bus transaction itself still takes its required time.'],
      ['A logging request can hold a shared I²C controller for 20 ms. What design change could reduce the sampler\'s remaining blocking after adding priority inheritance?', 'Use an explicit bus owner and shorter bounded requests, split logging at legal protocol boundaries, or allocate the logger to a separate interface.'],
    ],
    checks: [
      ['inheritance', 'Who receives the temporary priority boost when a high task blocks on a mutex?', ['The medium task', 'The mutex owner', 'The ISR that last ran'], 1, 'Boosting the owner helps it run to release. Boosting intermediate work or a previous ISR does not unblock the waiter.'],
      ['meaning', 'A sample’s ISR enters 0.1–0.8 ms after the timer event each cycle. What does that range characterise?', ['Variation of event-to-handler latency', 'CPU execution demand of the ISR', 'The task period'], 0, 'The observed delays span 0.7 ms under those tests. Handler execution demand begins after entry and the period is the separation of ideal releases.'],
    ],
    takeaways: 'Assign a lock protocol, bound the critical section itself, and account for scheduling uncertainty using the correct time origin.',
    sources: ['rta', 'liu', 'zephyrMutex', 'cps'],
  }),
];
