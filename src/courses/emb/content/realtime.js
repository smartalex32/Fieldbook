import { lesson } from './lesson.js';

export const realtime = [
  lesson({
    id: 'rtos-real-time-taxonomy',
    title: 'Real-time requirements and RTOS primitives',
    summary: 'Decide what a late result costs, then choose how to pass work to a task within a stated time limit.',
    preparation: ['bare-metal-firmware-arch'],
    minutes: 40,
    intuition: 'An airbag must never open late. A train ticket is worthless once the train has gone, but you can buy another. A pizza that comes ten minutes late is still worth eating. “On time” means something different in each case.\n\nThe river node receives three requests at once: take a sample, refresh a display and forward an old report. This lesson gives you the words to say which may wait, and the tools to pass work between them.',
    concepts: [
      ['Write the timing requirement around a result', '**Real-time** means that a result has to arrive by a stated time. It does not mean fast. A system that always answers within 50 ms is real-time for a 100 ms limit. A quicker one that sometimes freezes is not.\n\nAsk what a late result costs:\n\n- **Hard deadline.** Being late breaks the system’s guarantee. The sample trigger is hard if a late sample spoils the measurement.\n- **Firm deadline.** A late result is useless and is thrown away, but an occasional loss is allowed. An outdated display frame is an example.\n- **Soft deadline.** A late result is still worth something, though less. Forwarding an old report is an example. Judge it by a target such as “95% within a minute”.\n\nThe same kind of job can fall into different classes in different products. Decide from the consequence of being late.'],
      ['Describe jobs and their state', 'A **task** is a piece of work that repeats, such as “take a sample”. Each single run is a **job**. A job is **released** at the moment it may start. Its **period** is the time between releases. Its **relative deadline** is the time allowed after release, and its **absolute deadline** is the point on the clock when that time is up. Suppose a task is released every 10 ms with a relative deadline of 7 ms. The job released at 20 ms must finish by 27 ms, and the next one is released at 30 ms.\n\nTasks that repeat exactly are periodic. Sporadic tasks come irregularly but keep a minimum gap. Aperiodic requests promise no gap, so they need a separate rule for how they are served.\n\nA **real-time operating system (RTOS)** is a small program that shares the processor between tasks. A task is running, ready (waiting for its turn) or blocked (waiting for something to happen). When a more urgent task becomes ready, the RTOS can stop the running one and save its place. This is **preemption**. In a cooperative system, a task keeps the processor until it gives it up.'],
      ['Choose the handoff by ownership', 'Tasks have to pass things to each other. Choose the tool by what is being passed.\n\n- A **queue** passes values, in order. Use it for samples.\n- A **semaphore** passes a count or a signal, such as “two blocks are ready”. Nobody owns it.\n- A **mutex** lets one task at a time use something shared, such as a bus. The task that took it owns it and must give it back. If a more urgent task is waiting, the owner can borrow that urgency for a while. This is priority inheritance, and a later lesson covers it.\n\nAn interrupt service routine (ISR) must never wait. It uses special calls that return at once. In FreeRTOS V11.1.0 the call is `xQueueSendFromISR`, which also reports whether a more urgent task should run next. The FreeRTOS version for the Cortex-M4F limits which interrupt priorities may use it.\n\nIn Zephyr 4.2.0 an ordinary ISR can call `k_msgq_put` with `K_NO_WAIT`. Zephyr’s zero-latency interrupts run outside the kernel’s control and have their own restrictions. Zephyr can also order equally ranked tasks by deadline, but its fixed priorities come first.'],
    ],
    example: ['Replace shared volatile bytes with a copied event', 'An ISR and a task used to share two bytes marked `volatile`. The task could read them halfway through an update. A queue passes a complete copy instead.\n\nThis example uses FreeRTOS V11.1.0 on a Cortex-M4F. Create the queue with item size `sizeof(uint16_t)` before enabling the interrupt, and choose an interrupt priority that is allowed to call the kernel. In the ISR, acknowledge the device, read the sample and then call this helper. If it returns false, the queue was full and the sample was lost, so the caller should count it.\n\n~~~c\n#include <stdbool.h>\n#include <stdint.h>\n#include "FreeRTOS.h"\n#include "queue.h"\n\nbool queue_sample_isr(QueueHandle_t samples, uint16_t sample) {\n    BaseType_t wake = pdFALSE;\n    const BaseType_t result = xQueueSendFromISR(samples, &sample, &wake);\n    portYIELD_FROM_ISR(wake);\n    return result == pdPASS;\n}\n~~~\n\nIn Zephyr 4.2, create a fixed-size message queue and call k_msgq_put with K_NO_WAIT, checking its return. A successful enqueue only bounds the handoff operation. Response analysis also needs the consumer’s release, interference and blocking.'],
    practice: [
      ['A preview frame is discarded if it misses its deadline, with a permitted drop rate of 1%. What kind of deadline does each frame have?', 'It has a firm per-frame deadline because an expired frame has no use. The 1% drop target is a separate system-level criterion.'],
      ['A hardware interlock\'s late response would violate its stated safe envelope. What kind of deadline does its response have?', 'It has a hard deadline. Verification needs a clear release event and a measurable response endpoint.'],
      ['A periodic task has period 20 ms and relative deadline 6 ms. Give the absolute deadline for its job released at 40 ms.', '46 ms. Period and deadline are independent quantities; the next periodic release is 60 ms.'],
    ],
    checks: [
      ['firm', 'A screen completely discards any rendered frame that arrived after its display slot and tolerates occasional drops. What describes its job deadlines?', ['Hard because the screen has a fixed refresh period', 'Firm because late output is discarded and specified drops are tolerable', 'Soft because the application has a screen'], 1, 'Usefulness and acceptable misses define the class. Fixed period alone does not make it hard; a soft result can retain value after expiry.'],
      ['isr', 'An RTOS message queue is full inside a normal peripheral ISR. What should the handler do?', ['Wait until the consumer frees space', 'Take the consumer’s mutex', 'Return promptly and apply the documented overflow policy'], 2, 'The ISR must have a bounded non-blocking path. Waiting or taking a thread mutex can prevent the very work that would release it.'],
    ],
    figureAfter: 'Write the timing requirement around a result',
    conceptFigures: {
      'Describe jobs and their state': ['job-times', 'task-states'],
      'Choose the handoff by ownership': 'handoff-tools',
    },
    takeaways: 'State when a job starts, when it counts as finished and what being late costs. An RTOS supplies the tools. Meeting the deadlines still has to be shown by analysis.',
    sources: ['cps', 'liu', 'freertos', 'freertosPort', 'zephyrSched', 'zephyrQueue'],
  }),
  lesson({
    id: 'scheduling-rm-edf',
    title: 'Rate-monotonic and earliest-deadline-first scheduling',
    summary: 'Compare giving priority to the most frequent task with giving it to the job that is due first.',
    preparation: ['rtos-real-time-taxonomy'],
    minutes: 45,
    intuition: 'You have several chores that keep coming back at different intervals. You could always start with the one that comes round most often. Or you could always start with the one that is due first. Both are sensible, and they do not always give the same result.\n\nThree tasks share a processor and together need 78.3% of it. A rule of thumb for the first method stops at 78.0%. What does that really tell you?',
    concepts: [
      ['Model time demand, then name assumptions', 'Describe each task with two numbers: how long one job runs, $C_i$, and how often it comes, its period $T_i$. The small $i$ just says which task. A task that needs 2 ms every 5 ms uses 2 ÷ 5 = 40% of the processor. Add the shares of all tasks to get the **utilisation**, $U=\\sum_i C_i/T_i$. The symbol $\\sum$ means “add up”.\n\nAbove 100% the work cannot fit, whatever the method. Below 100% it may still fail, because jobs can get in each other’s way at the wrong moment.\n\nThe rules in this lesson hold for a simplified machine:\n\n- There is one processor. Every job can be interrupted at any time, and switching costs nothing.\n- The jobs are independent, so none is blocked by another. None is released late, and all tasks release together at the start.\n- Each job must finish before the next job of the same task is released, so its deadline is $D_i=T_i$. This is called an implicit deadline.\n\nUse an upper limit for each $C_i$, and check how well your firmware fits these assumptions before you rely on a result.'],
      ['Choose between static and dynamic priority', '**Rate-monotonic (RM)** scheduling gives every task a fixed priority. The shorter the period, the higher the priority. **Earliest-deadline-first (EDF)** looks at the jobs that are ready now and runs the one whose deadline comes first. Its choice can change from moment to moment.\n\nFor RM there is a quick check by Liu and Layland. With $n$ tasks, all deadlines are met if $U\\le n(2^{1/n}-1)$. For three tasks the limit is about 0.780. For a very large number of tasks it falls to $\\ln 2\\approx0.693$. The check works in one direction only. Up to the limit, RM is safe. Above it, this check cannot tell, and the next lesson shows an exact test. That answers the opening question. At 78.3% the quick check has not decided anything.\n\nFor EDF on the same simplified machine, $U\\le1$ is enough, and it is also necessary. EDF can therefore use the whole processor. Blocking, overhead or deadlines that differ from the period change these results. An operating system may also offer deadline scheduling only among tasks of equal fixed priority, as Zephyr 4.2.0 does.'],
      ['Trace at event boundaries', 'You can check a schedule by drawing it. Mark every release and every deadline on a time line. Whenever a job is released or finishes, ask the rule which job runs next, and note how much work each job has left. Finishing exactly at the deadline counts as on time.\n\nWhen a job misses, write down which one, when, and how much was left. The lab keeps running late jobs, so you can see one miss cause another. A real system might drop the late job or switch to a reduced mode, and the drawing after that point would look different.'],
    ],
    example: ['Compare the same work under RM and EDF', 'Task A = (2,5) runs for 2 ms every 5 ms. Task B = (4,7) runs for 4 ms every 7 ms. Together $U=2/5+4/7\\approx0.9714$. The notation [0,2) means from 0 up to, but not including, 2 ms.\n\nIn both policies A runs [0,2) and B [2,5). At 5 ms A releases again with absolute deadline 10 ms, while B still needs 1 ms by 7 ms.\n\nRM runs A in [5,7) because A has the shorter period, so B misses. EDF keeps B running in [5,6) because B is due first, and then runs A, which completes at 8 ms.\n\nOne miss is enough to show that RM fails for these tasks. A few good milliseconds do not prove that EDF always works, but $U\\le1$ does.'],
    practice: [
      ['Why can (1,4), (2,6), (2,10) pass under RM with U above its three-task bound?', '0.7833 exceeds 0.7798, so the sufficient test is inconclusive. Test worst-case response times in the next lesson. The model returns 1, 3 and 6 ms, each within the corresponding period.'],
      ['For (2,4) and (3,5), can either RM or EDF guarantee all deadlines on one ideal CPU?', 'The utilisation is 0.5 + 0.6 = 1.1. Total required CPU time exceeds capacity in the long run, so neither policy can guarantee completion.'],
    ],
    checks: [
      ['bound', 'A three-task set has U = 0.79 under the Liu–Layland assumptions. What does the RM utilisation check conclude?', ['RM is infeasible', 'The check is inconclusive', 'All RM jobs meet deadlines by U ≤ 1'], 1, 'Above the sufficient RM bound, analyse response time. U ≤ 1 is the EDF result for this model.'],
      ['deadline', 'At t = 5 ms, a ready job’s absolute deadline is 7 ms and a newly released shorter-period job’s deadline is 10 ms. Which does EDF dispatch?', ['The job due at 7 ms', 'The shorter-period job', 'Always the newly released job'], 0, 'EDF compares absolute deadlines. Period orders RM; age alone is not the EDF criterion.'],
    ],
    figureAfter: 'Choose between static and dynamic priority',
    conceptFigures: {
      'Model time demand, then name assumptions': 'processor-share',
      'Choose between static and dynamic priority': 'bound-zones',
    },
    lab: 'real-time-scheduler',
    labOptions: { initialPreset: 'policy-split' },
    labPrompt: 'Under RM, step to 7 ms and find the miss. Go back, switch to EDF and step again. Which job runs at 5 ms, and why?',
    labModelNote: 'A finite picture can show a miss. It cannot prove that none ever happens. The checks below the picture do that for this simplified machine.',
    takeaways: 'RM compares periods, and EDF compares deadlines. Exceeding the quick RM limit does not mean that RM fails.',
    sources: ['ll', 'cps', 'zephyrSched'],
  }),
  lesson({
    id: 'wcet-schedulability',
    title: 'Worst-case execution time and response-time analysis',
    summary: 'Use a justified upper bound for each job’s work and count time taken by higher-priority jobs.',
    preparation: ['scheduling-rm-edf'],
    minutes: 55,
    intuition: 'You plan a trip to the airport. Usually it takes 40 minutes, but once in a while traffic makes it 90. If missing the flight is not an option, you plan for the slowest journey, and you also leave time for stops on the way.\n\nThe sampler usually needs 70 µs. On a rare slow path it needs 160 µs, even before anything interrupts it. This lesson finds a safe number for the work itself, and then adds the time taken by other tasks.',
    concepts: [
      ['Bound cost on the target configuration', 'Five timed runs of the sampler on the bench took 70, 71, 70, 72 and 160 µs. In the slow run, the instructions were not yet in the cache, the small fast memory next to the processor. The average is 88.6 µs, which hides the slow run. The largest reading is 160 µs, but a sixth run might be slower still.\n\nA guarantee needs a number that no allowed run can exceed. Suppose an analysis of the paths through the code and of the cache shows that the slow path can never take more than 180 µs. Use 180 µs as the execution budget, written $C$.\n\n**Worst-case execution time (WCET)** is the longest time a job can need on the processor, for stated inputs, hardware and starting conditions. It counts only the job’s own running time. Waiting for others comes separately. The WCET depends on which branches are taken, on cache misses, on how fast the flash memory answers, on delays inside the processor and on other users of the memory bus.\n\nThe largest measurement is evidence about the cases you tested. To support a real limit, restrict the possible paths, check where code and data are placed, and combine analysis with measurements that provoke the slowest case. Record the compiler settings, clock speeds, direct memory access (DMA) load and starting state, and note which costs you have counted elsewhere.'],
      ['Count interference until the window stabilises', 'A task’s **response time** runs from its release to its completion. It includes the job’s own work and every more urgent job that cuts in. On our simplified machine, the longest response comes when all tasks are released at the same instant.\n\nFind it by growing a window. This method is called **response-time analysis (RTA)**. Start with a window as long as the job’s own work. Count how often each more urgent task is released inside that window, and add all that work. The window is now longer, so more releases may fit. Count again. When the window stops growing, its length is the exact worst-case response time. If it passes the deadline, the job misses its deadline and you can stop. The worked example below goes through every step.\n\nIn symbols, $R_i$ is the response time of task $i$, $C_i$ its budget and $D_i$ its deadline, all in the same unit. $\\operatorname{hp}(i)$ stands for the set of more urgent tasks, $T_j$ is the period of one of them, and $k$ counts the rounds. Start with $R_i^{(0)}=C_i$ and repeat this step:\n\n$R_i^{(k+1)}=C_i+\\sum_{j\\in \\operatorname{hp}(i)}\\lceil R_i^{(k)}/T_j\\rceil C_j$\n\nThe brackets around $\\lceil R_i^{(k)}/T_j\\rceil$ mean “round up”. They give the number of releases of task $j$ from time 0 up to, but not including, the end of the window. A release exactly at the end does not count.\n\nThe result is exact for independent periodic tasks on one core that can be interrupted at any time, with deadlines equal to periods and no blocking, late releases or overhead. Always say what your response time measures. The lesson on [Linux scheduling](#course/os/os-cpu-scheduling-context-switch) measures from arrival to the first moment on the processor.'],
      ['Bound additional effects as a revised model', 'Real systems have more sources of delay. Each one becomes an extra term in a revised calculation.\n\n- **Blocking.** A less urgent task may hold something this one needs. With a suitable lock, that time has a limit. In the worked example below, task C responds within 18 ms. If a lock could hold it up for 1 ms, the window would settle at 19 ms.\n- **Late releases.** If a more urgent task can be released late, more of its jobs can fall into the window. This is release jitter, and the next lesson covers it.\n- **Interrupts and task switches.** Add their time, and take care not to count any cost twice.\n\nTasks with unusual deadlines, fixed offsets between them, several cores or pauses in the middle of a job need a different analysis. One clean test run does not show that every possible timing is safe.'],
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
    figureAfter: 'Count interference until the window stabilises',
    conceptFigures: {
      'Bound cost on the target configuration': 'measured-and-bound',
      'Bound additional effects as a revised model': 'blocking-term',
    },
    lab: 'real-time-scheduler',
    labOptions: { showResponse: true },
    labPrompt: 'Task C needs 2 ms but responds after 6 ms. Read each round of the window. Then raise its running time to 4 ms and see whether the window still settles before the deadline.',
    labModelNote: 'The response windows use RM priorities.',
    takeaways: 'Use a justified limit for each job’s own work. Then add blocking and more urgent work with an analysis that fits how the system really runs.',
    sources: ['cps', 'rta', 'll'],
  }),
  lesson({
    id: 'priority-inversion-jitter',
    title: 'Priority inversion, inheritance and jitter',
    summary: 'Find why a high-priority job waits for a lower-priority one, and track delays in job starts separately.',
    preparation: ['wcet-schedulability'],
    minutes: 40,
    intuition: 'A junior clerk is using the only photocopier, and the director is waiting for it. Then a manager asks the clerk to help with something else, and the clerk has to go. Now the director is waiting for a job that has nothing to do with the photocopier.\n\nIn firmware, a low-priority logger holds the only lock on a bus. A high-priority sampler needs it. A medium-priority filter now runs, although the logger is the only task that can let the sampler continue.',
    concepts: [
      ['Trace the owner and waiter', 'A **mutex** is a lock that one task at a time can hold. When the sampler wants a lock that the logger holds, the sampler has to wait. A more urgent task waiting for a less urgent one is called **priority inversion**. Some waiting is unavoidable, because the logger must finish its short use of the bus.\n\nThe real trouble comes from a third task. The filter is more urgent than the logger, so it interrupts the logger. It never touches the lock, but it keeps the logger from giving it back. The sampler’s wait now depends on how long the filter runs. If work of middle urgency keeps arriving, the wait may have no limit at all.\n\n**Priority inheritance** repairs this. While the sampler waits, the logger borrows the sampler’s priority. The filter can no longer push in. The logger finishes and releases the lock, and its priority drops back. The sampler still waits for the logger’s own work and for any task more urgent than itself. A plain semaphore has no owner, so there is nobody to lend the priority to.'],
      ['Use a protocol that matches your blocking argument', 'Another approach is a **priority ceiling**. Each lock has a ceiling: the highest normal priority of any task that may use it. With immediate ceiling locking, a task jumps to the ceiling as soon as it takes the lock, whether or not anyone is waiting. Other versions use rules for the whole system to decide who may take a lock.\n\nTo promise a limit on waiting, you need the exact rules of your system. Find out what happens with locks inside locks, with timeouts and with interrupts. Names can mislead. In Zephyr 4.2.0 the setting `CONFIG_PRIORITY_CEILING` only limits how far inheritance may raise a task. It is not a ceiling lock.\n\nOften the simplest design has no shared lock. One task owns the bus, and the others send it short requests through a queue of limited size.'],
      ['Give jitter an origin and a unit', '**Jitter** is variation in timing. Always state what it is measured from. **Release jitter** is how late a job may be released compared with its ideal time. **Completion jitter** is the variation in when it finishes. A task can always need the same running time and still have a lot of jitter, because of the scheduler or interrupts.\n\nJitter can squeeze jobs together. Take an urgent task with a period of 10 ms that can be released up to 3 ms late. One job comes 3 ms late and the next comes on time, so they are only 7 ms apart. A window of 8 ms can then contain two of them instead of one.\n\nThe count becomes $\\lceil(R_i+J_j)/T_j\\rceil$. Here $J_j$ is the largest delay, $T_j$ the period and $R_i$ the length of the window. For the example that is $\\lceil(8+3)/10\\rceil=2$. Use it only if late releases really follow this pattern. If the requirement starts at a physical event, also add the task’s own release delay.'],
    ],
    example: ['Trace the 4 ms increase in lock waiting', 'The logger has 3 ms of lock-holding work left at time 1 ms, when the sampler wakes and blocks. A filter needing 4 ms is already ready.\n\nWithout inheritance it can run [1,5), then the logger runs [5,8). The sampler waits 7 ms and starts at 8 ms. With inheritance the logger runs [1,4), so the sampler waits 3 ms and starts at 4 ms.\n\nIf the sampler needs 1 ms of processor time and its release could be 0.7 ms late, the total from the physical event to completion is 0.7 + 3 + 1 = 4.7 ms. The same argument fails if the logger waits on an unbounded bus while holding the mutex.'],
    practice: [
      ['With T = 5 ms, J = 1 ms and an interference window of 5 ms, how many jobs does the jitter-aware ceiling allow?', 'ceil((5 + 1)/5) = 2. Without release jitter the half-open 5 ms window bound would be one.'],
      ['A sampler waits for a shared I²C controller held by a low-priority logger. What blocking can priority inheritance reduce?', 'It reduces extra waiting from unrelated work at intermediate priorities by letting the resource holder run and finish sooner. The bus transaction itself still takes its required time.'],
      ['A logging request can hold a shared I²C controller for 20 ms. What design change could reduce the sampler\'s remaining blocking after adding priority inheritance?', 'Use an explicit bus owner and shorter bounded requests, split logging at legal protocol boundaries, or allocate the logger to a separate interface.'],
    ],
    checks: [
      ['inheritance', 'Who receives the temporary priority boost when a high task blocks on a mutex?', ['The medium task', 'The mutex owner', 'The ISR that last ran'], 1, 'Boosting the owner helps it run to release. Boosting intermediate work or a previous ISR does not unblock the waiter.'],
      ['meaning', 'A sample’s ISR enters 0.1–0.8 ms after the timer event each cycle. What does that range characterise?', ['Variation of event-to-handler latency', 'CPU execution demand of the ISR', 'The task period'], 0, 'The observed delays span 0.7 ms under those tests. Handler execution demand begins after entry and the period is the separation of ideal releases.'],
    ],
    figureAfter: 'Trace the owner and waiter',
    conceptFigures: {
      'Use a protocol that matches your blocking argument': 'inherit-or-ceiling',
      'Give jitter an origin and a unit': 'jitter-squeeze',
    },
    lab: 'priority-inversion',
    labPrompt: 'The filter runs for 4 ms while the sampler waits. Make the filter longer and watch the wait grow. Then turn on inheritance and change the filter again.',
    labModelNote: 'The filter is ready when the sampler starts to wait. Taking and releasing the lock costs nothing.',
    takeaways: 'Know the exact lock rules, limit the time a lock is held, and measure jitter from the event that matters.',
    sources: ['rta', 'liu', 'zephyrMutex', 'cps'],
  }),
];
