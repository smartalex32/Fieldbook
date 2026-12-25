// Title and caption of each figure. The drawings are in ../figures under the same names.
export const diagrams = {
  'process-and-threads': ['Two threads inside one process', 'Each thread has its own registers and its own stack, so each can be at a different place in the program. Both can read and change the shared heap. That shared part is where the problems in this course begin.'],
  'conc-concurrency-vs-parallelism': ['A waiting thread becomes ready before it runs', 'Thread A stops to wait for data and thread B gets the core. When the data arrives, A is able to run again, but B still has the core. A continues only when the core is free.'],
  'overlap-or-together': ['Overlapping is not the same as running together', 'Above, both jobs are in progress for a while, but the single core only ever runs one of them. Below, two cores decode two frames during the same time. Both cases are concurrent. Only the second is parallel.'],
  'block-or-overlap': ['Use the waiting time', 'The network takes 50 ms whatever the program does. If the thread waits first, its 8 ms of calculation comes on top. If it calculates while the reply is on its way, the calculation adds nothing to the total.'],

  'conc-scaling-laws-amdahl-gustafson': ['More workers shorten only the part that can be split', 'Decoding 80 s of records is shared out among the workers. Preparing the file takes 20 s in every row, because one worker must do it first. Two workers finish in 60 s and four in 40 s.'],
  'fixed-ceiling': ['A fixed job has a limit', 'Nine tenths of this job can be shared and one tenth cannot. With 16 cores it is 6.4 times faster. Even 128 cores stay below 10 times, because the unshared tenth still takes its full time.'],
  'larger-batch': ['The same time for a larger batch', 'Four workers each decode their own 80 s share after 20 s of preparation. The whole larger batch is ready after 100 s. One worker would need 340 s for it. The unlabelled short bar in each row is the preparation.'],
  'work-in-flight': ['Count what is waiting at one moment', 'A record arrives every 2 ms, which is 500 each second. Each one waits for 10 ms, drawn as a bar. A line through any moment, once the queue has settled, crosses five solid bars. That is 500 × 0.010 = 5.'],

  'conc-threads-virtual-coroutines': ['Two virtual threads take turns on one carrier', 'North leaves the carrier when it starts to wait, so South can use it. When the reply has come and the carrier is free, North gets on again. The wait does not keep an operating system thread busy.'],
  'loop-turns': ['A coroutine gives way only when it waits', 'Coroutine A waits at an await, and B runs in the gap. Later A calls a decoder that never waits. The data for B arrives at 45 ms, but B cannot run until the decoder ends at 100 ms.'],
  'two-budgets': ['Many connections, few decoders', 'Most of the 10,000 connections are only waiting, so they need little more than memory. Decoding needs a core, so a short queue feeds eight jobs at a time to the eight cores.'],

  'conc-mutual-exclusion-primitives': ['How a reader gets a pair that never existed', 'Before the change the station has 1 sample with sum 280. The reader takes the old count, then the writer changes both fields, then the reader takes the new sum. With one lock around both fields, the writer has to wait until the reader has the whole pair.'],
  'four-permits': ['A semaphore counts permits', 'Four callers hold the four permits and use the archive together. E and F wait. The permits limit how many get in. They do not stop A, B, C and D from getting in one another’s way inside.'],
  'publish-snapshot': ['Build a new pair, then switch to it', 'The writer leaves the old pair as it is, builds a new one and changes the shared reference in one step. A reader that came earlier still has a complete old pair. The next reader gets a complete new one.'],

  'lost-update': ['The same four steps in two orders', 'Each thread adds 1 by reading the count and then writing one more. In the first order both read 0, so both write 1 and one addition is lost. In the second order B reads what A has written, and the count ends at 2.'],
  'conc-races-deadlocks-liveness': ['A circle of waiting, and an order that prevents it', 'A solid arrow leads from a lock to the thread that holds it. A dashed arrow leads from a thread to the lock it wants. Follow a dashed arrow to a lock and the solid arrow on to its holder. Together they make one arrow of the wait-for graph: A → B on the left, and B → A back again. On the right both threads ask for M1 first, so the thread that waits holds nothing.'],
  'lost-progress': ['Three ways to get nowhere', 'In a deadlock no thread moves. In a livelock both are busy, but each gives up its lock and tries again at the same moment as the other. In starvation the work goes on, but one thread is never chosen.'],

  'monitor-room': ['One thread inside, the others outside', 'P is inside the monitor and may change the queue. C3 waits at the door for the lock. C1 and C2 found no data earlier. They left the monitor and now sleep until somebody wakes them.'],
  'conc-condition-variables-monitors': ['Being woken is not being served', 'P adds one item and wakes both consumers. C1 gets in first and takes it. When C2 gets in, it must look at the queue again. It finds nothing and goes back to sleep.'],
  'close-and-drain': ['Closing stops arrivals, not deliveries', 'The queue holds 41 and 42 when it is closed. Item 43 is refused. The two items that were already accepted still come out in order. Only then does a consumer get the answer “closed”.'],

  'one-owner': ['One owner for each station', 'Workers do not change the station themselves. They put messages in its mailbox, and the station handles them one at a time from the right. Its own state needs no lock, because nobody else writes to it.'],
  'conc-message-passing-backpressure': ['A full queue has to answer', 'The queue has eight places and all are taken. The next offer must wait or be refused, and the sender must be told which. This signal back to the sender is called backpressure.'],
  'burst-budget': ['A burst that is larger than the queue', 'During the burst 160 records arrive and 100 are written each second, so the backlog grows by 60 each second. After 2 s it is 120. A queue for 80 cannot hold the last 40.'],
  'freshest-or-every': ['Two users of the same messages', 'The live view needs only the newest reading of each station, so it can skip N 12 and N 13. The archive has promised to account for every message that it accepted, so it writes all four.'],

  'result-handle': ['A promise stands in for a value that is not ready', 'The caller gets the promise at once and goes on with other work. The worker produces the value later and the promise settles. The caller can then use the value. The promise itself does no work.'],
  'conc-async-event-loops': ['What the browser runs next', 'The packet task is running. It has added a timer task and a microtask called reaction. When the packet task ends, the loop first empties the microtask list. Only then does it take the next task.'],
  'click-waits': ['Why a click gets no answer', 'Above, the parse keeps the main thread busy for 90 ms. A click at 20 ms has to wait until it ends. Below, a worker does the parse, so the main thread is free when the click comes.'],

  'conc-structured-concurrency': ['A scope waits for both children', 'North fails, so the scope asks South to stop. South closes its connection first. The caller hears about the failure only after both children have ended, so nothing is left running.'],
  'ask-then-end': ['Asking a task to stop is not the end of it', 'The deadline passes at 100 ms and the child is asked to stop. It goes on using the buffer until 2000 ms. Only then is it safe to reuse the buffer.'],
  'late-answer': ['An old answer arrives last', 'The user looks at North and then picks South. The answer for South comes first. When the answer for North arrives, the page checks whether anybody still wants it, and drops it.'],

  'conc-python-gil-free-threading': ['Two calculating threads and one lock', 'With the interpreter lock, the two loops take turns and need as long as one thread would need for both. In a build without the lock they run at the same time on two cores.'],
  'cost-of-sending': ['Send large pieces, not small ones', 'In this example it costs 4 ms to send a piece of work to another process, whatever its size. That is more than a 2 ms task is worth. For batches of ten tasks the same 4 ms is small beside the work.'],
  'matched-runs': ['Three runs of one calculation', 'All three runs get the same two chunks and must give the same answer, 30. Only then does it make sense to compare the times. The times are invented to show the shape of such a comparison.'],

  'pipeline-overlap': ['Three frames move through three stages', 'Each row is one stage. While one frame is being mapped, the next is being filtered and the one after it decoded. No frame gets through faster, but frames come out closer together.'],
  'conc-parallel-decomposition-patterns': ['The longest path sets the shortest time', 'Each circle shows a time in milliseconds. The two tiles can be filtered together, but reading comes before both and merging comes after both. Two cores reach 10 ms. A third core would have nothing to do.'],
  'tile-edges': ['Split a grid, copy the edges', 'A filter needs the neighbours of each cell. Each tile therefore holds a dashed copy of the next tile’s edge, taken from the last step. After that copy, both tiles can be filtered without waiting for each other.'],
  'weighted-mean': ['Join the sums, not the means', 'Chunk 1 holds two samples and chunk 2 holds six. The middle of the two means is 290 K, which gives the small chunk too much weight. The sums and counts together give the true mean, 295 K.'],

  'pool-and-queue': ['A pool has two sizes', 'Four workers take jobs from a line. The number of workers limits how many jobs run at once. It says nothing about how long the line may grow, so the line needs a limit of its own.'],
  'conc-work-stealing-thread-pools': ['A pool that waits for itself', 'Above, both workers are held by parents that wait for their children. The children are in the queue for the same two workers, so they never start. Below, each parent leaves its worker and the last part runs when the child is done.'],
  'steal-far-end': ['An idle worker helps itself', 'Each worker has its own line of jobs. Worker 1 takes jobs from the right-hand end. Worker 2 has nothing to do, so it takes a job from the left-hand end of the line of worker 1, where the two seldom meet.'],
  'core-time': ['Three times faster on four workers', 'The job needs 120 ms on one worker. Four workers finish after 40 ms, and that uses 160 ms of worker time. The shorter bars are time lost to sharing and waiting. Useful time is 120 ÷ 160 = 0.75 of the total.'],

  'line-together': ['Memory arrives in blocks', 'The processor fetches a whole cache line even if the program asked for one reading. Neighbouring readings then come at no extra cost. Six scattered readings bring in three lines and most of what arrives is not used.'],
  'conc-cpu-caches-false-sharing': ['One line, two owners', 'Core 0 and core 1 write in turn, each to its own counter. Both counters lie in the same cache line, and only one core at a time may write to a line. So each write takes the line away from the other core.'],
  'separate-lines': ['Two layouts for two counters', 'A belongs to core 0 and B to core 1. At 8 bytes apart they share line 0, and each write disturbs the other core. At 64 bytes apart each has a line to itself.'],

  'flag-without-order': ['A flag without ordering promises nothing about the data', 'The writer sets the mean and then the flag. Some atomic flags ask for no ordering. They are called relaxed. With such a flag the reader may see true and still read the mean from before.'],
  'conc-memory-models-happens-before': ['Release and acquire carry the data across', 'The writer stores the mean first and then the flag with release. The reader loads the flag with acquire. If it sees the value from that release, everything the writer did before it is visible too.'],
  'both-read-zero': ['A result that no order explains', 'A sets x and then reads y. B sets y and then reads x. If the four steps ran one after another in some order, at least one thread would read 1. With relaxed access both may read 0. The first cell of each pair is what A reads.'],

  'check-then-swap': ['Replace it only if it is still the same', 'Worker A read 20 earlier and wants to store 30. If the peak is still 20, the swap happens. If another worker has put 25 there, the swap is refused and nothing changes.'],
  'two-attempts': ['A refused swap tells you the new value', 'A sees 20. B then puts 25. The first attempt of A expects 20 and is refused. A now expects 25, tries again and stores 30. The lower row shows the peak after each step.'],
  'who-finishes': ['Two promises about progress', 'Above, B finishes again and again while A keeps trying. The system makes progress, but A has no promise. Below, each operation is done after a limited number of its own steps, whatever the other one does.'],
  'conc-lock-free-atomics-aba': ['The same address, but a different list', 'Thread 1 sees A on top with B below it, and then pauses. Meanwhile A and B are removed and A is put back. A check of the address alone sees no change. A version number that goes up with each change shows the difference.'],

  'four-lanes': ['One round, four values', 'The calculation is the same for every reading: half the raw value plus 270. A processor with four lanes loads four readings side by side and changes all of them with the same instructions.'],
  'tail-of-two': ['The last few values need their own path', 'Eighteen readings fill four whole vectors. Two are left over. The program handles them one by one, or runs a last vector with two lanes switched off. A forgotten tail is a common fault.'],
  'conc-simd-vectorization': ['What one load brings in', 'T is a temperature and t is its time. In the array of records, a load of four values brings in two temperatures and two times. In separate arrays, the same load brings in four temperatures.'],
  'sum-order': ['The order of adding can change the total', 'These numbers have about seven reliable digits. In the first order, the 1 is lost beside 100,000,000. In two lanes the large numbers meet first and cancel, so both ones survive. Here the lanes are more accurate. Other data can go the other way.'],

  'conc-gpu-simt-architecture': ['A branch splits the group', 'Lanes 1 to 6 handle inner columns and lanes 0 and 7 handle edges. The group runs one rule and then the other. In each pass the lanes that do not take part are idle. Only eight lanes of a group are drawn.'],
  'neighbour-columns': ['Which cells should four lanes take?', 'The grid is stored row by row. Lanes 0 to 3 that take neighbouring columns read from one stretch of memory. Lanes that take neighbouring rows read from four.'],
  'old-and-new-grid': ['Read from one grid, write to another', 'The new value of a cell depends on the cell and its four neighbours. Every lane reads the old grid, which nobody changes, and writes one cell of the new grid. The order of the lanes then does not matter.'],
  'whole-trip': ['Time the whole journey', 'The GPU needs only 0.8 ms for the calculation that takes the CPU 5 ms. But the data must be sent and the result returned. The whole path takes 5.8 ms, so here the CPU is faster.'],

  'conc-testing-sanitizers-determinism': ['All six orders of a lost update', 'Two threads take two steps each, so there are six possible orders. The first two give 2. The other four lose an update. A written order such as A, B, A, B repeats the fault every time.'],
  'every-offer': ['Account for every offer', 'Offer 3 was cancelled before it got in, so it never counts as admitted. The other three were admitted, and each has exactly one ending. If the two sums at the bottom do not agree, something was lost or counted twice.'],
  'quiet-run': ['What a passing test has shown', 'The test ran two of the six orders, and both gave the right count. The four orders with a cross would have failed, but none of them came up. A passing run says something only about what ran.'],
};
