import { code, cppCas, cppPublication, cppVector } from './examples.js';
import { lesson } from './lesson.js';

export const memory = [
  lesson({
    id: 'conc-cpu-caches-false-sharing',
    title: 'Locality, coherence and false sharing',
    summary: 'Trace cache-line ownership and reduce communication between cores updating independent data.',
    minutes: 23,
    prerequisites: ['conc-work-stealing-thread-pools', 'conc-mutual-exclusion-primitives'],
    outcome: 'Predict line invalidations for an access layout and design a fair layout comparison.',
    intuition: 'Two people write in the same notebook, one on the left page and one on the right. They never touch each other’s words, but only one of them can hold the notebook. It goes back and forth after every line. Two cores can end up like this. Each OpenSky worker writes only its own counter, and yet the program slows down when the two counters lie next to each other in memory.',
    concepts: [
      ['Locality describes reuse', 'A **cache** is a small, fast memory close to a core. It holds copies of blocks of main memory. These blocks have a fixed size and are called **cache lines**.\n\n**Locality** describes how well a program reuses what is already in the cache. Using the same data again soon is temporal locality. Using data that lies nearby is spatial locality, because it may have arrived in the same line. Data stored side by side makes good use of its lines. Updates to scattered stations may fetch a new line for every item.\n\nWhen several cores have caches, they must agree about the contents of each line. The rules for this are called **coherence**. They cover one line at a time. In which order a thread sees changes to different addresses is a separate question for the rules of the language.'],
      ['MESI and false sharing', 'A common set of rules is called MESI, after its four states. **Modified** means that this core has the only copy and has changed it. **Exclusive** means that it has the only copy and has not changed it. **Shared** means that other cores may have the same unchanged copy. **Invalid** means that the copy must not be used. Real processors may have more states.\n\nBefore a core writes to a line, the copies in all other cores become invalid. Two independent counters can lie in the same line. If two cores change them in turn, the line moves back and forth, although neither core uses the counter of the other. This is called **false sharing**. If both cores really use the same counter, it is true sharing.'],
      ['Change ownership at useful granularity', 'Let each worker count in a local variable and add its result to the shared data only now and then. Or put the data that each worker changes often into a line of its own.\n\nThe examples use lines of 64 bytes. The counters must then start on a line boundary, which is called **alignment**, and be 64 bytes apart. Check the real layout and the real processor. The unused bytes in between, called **padding**, take up memory, so measure whether the program is faster overall.\n\nFor a fair comparison, change only the layout. Comparing one counter for each worker with one atomic counter for all changes two things at once.'],
    ],
    figureAfter: 'MESI and false sharing',
    conceptFigures: {
      'Locality describes reuse': 'line-together',
      'Change ownership at useful granularity': 'separate-lines',
    },
    lab: 'cache-layout',
    labPrompt: 'The cores have written four times in turn. How often did a write take the line away from the other core? Step to 8 writes and compare with the worked example. Then choose 64 bytes. What does this layout cost?',
    labModelNote: 'Both caches start empty. Only the two states that these writes reach, modified and invalid, are modelled.',
    examples: [['Separate adjacent per-worker counters', 'Two ingest workers alternate 8 writes starting with cold private caches. Their adjacent counters are at offsets 0 and 8 on one illustrative line. The first write obtains ownership without invalidating a valid peer copy. The next 7 writes each invalidate the other core. Align the storage and move the second counter to offset 64 with the model’s 64-byte lines. Neither writer needs the peer’s line; the model reports zero cross-invalidations.']],
    questions: [['Two workers read the same immutable line repeatedly after warmup. Does their sharing by itself cause the alternating-write invalidation pattern?', 'No. Both can hold readable copies. The simulated traffic requires a writer obtaining exclusive ownership of a line the peer holds.']],
    takeaways: ['A separate variable still shares coherence traffic if it lies on the same line.', 'Compare layouts under the same write pattern and report alignment.'],
    checks: [
      ['How many peer invalidations follow four alternating writes to one initially cold line in the toy model?', ['Two', 'Three', 'Four'], 1, 'The first write has no valid peer copy to invalidate. Each later write does.'],
      ['Which comparison isolates false sharing?', ['Two adjacent counters versus two separated counters', 'One shared atomic versus a private counter', 'Four workers versus two with different inputs'], 0, 'Both cases keep independent counters and use the same write pattern. Only the layout changes.'],
    ],
    sourceKeys: ['caches', 'align'],
  }),
  lesson({
    id: 'conc-memory-models-happens-before',
    title: 'Memory models, visibility and happens-before',
    summary: 'Explain why seeing a flag can let a reader safely see earlier changes to shared data.',
    minutes: 28,
    prerequisites: ['conc-cpu-caches-false-sharing', 'conc-races-deadlocks-liveness'],
    outcome: 'Trace the ordering chain from writing a payload to reading it in another thread.',
    intuition: 'You leave a parcel at a neighbour’s door and then switch on your porch light as a signal. The neighbour sees the light and goes to fetch the parcel. This works only if everyone can rely on the parcel being there before the light goes on. Between threads, that is not automatic. A worker writes a snapshot and then sets a flag. The reader needs a promise that seeing the flag means that the snapshot is ready.',
    concepts: [
      ['A relation over events', 'Compilers and processors may carry out memory operations in a different order from the one you wrote, as long as the thread itself cannot tell. Another thread can sometimes tell. The **memory model** of a language says what other threads are allowed to see.\n\nIts central idea is **happens-before**. An operation happens before a later one in the same thread. Certain pairs of operations in different threads also create such an order. We draw each order as an arrow, or edge. If A happens before B and B happens before C, then A happens before C.\n\nThe times on a clock do not create an edge, and neither does the coherence of the caches. Two uses of the same data in different threads **conflict** if at least one of them writes. In C++, if no chain of edges orders them and at least one is not atomic, the program has a data race and its behaviour is undefined.'],
      ['Publish, then acquire the publication', 'The data that the writer wants to hand over is the **payload**. To **publish** it is to make it safely visible to another thread. The writer first writes the payload and then stores the flag with **release**. The reader loads the flag with **acquire**.\n\nIf the acquire load reads the value written by that release store, the two operations synchronise. This gives an edge from the writer to the reader. The write of the payload then happens before the read that follows the acquire.\n\nIf the reader sees false, there is no such edge, and it must not touch the payload. A **relaxed** access is atomic too, but it gives no edge. A relaxed flag therefore does not publish the payload.'],
      ['Trace four events without a language-specific API', `The writer and reader share the same payload object and atomic ready flag, initially false. Each has its own local variables. The writer finishes writing the payload once and leaves it alone afterwards. In this possible trace, the reader polls before the publication arrives.

| Event | Pseudocode | Evidence |
| --- | --- | --- |
| 1 · Writer | write shared payload with count = 2, mean = 290 | Completes the payload before publishing it |
| 2 · Reader | seen = acquire-load ready → false | Waits and leaves the payload unread |
| 3 · Writer | release-store ready = true | Publishes its earlier payload write |
| 4 · Reader | seen = acquire-load ready → true | Acquires event 3. The reader can now use the shared payload |

The reader’s first load reads the initial flag value and gives no ordering edge from the writer. The second sees the actual release. Writer event 1 precedes 3 in its thread, 3 synchronises with 4, and 4 precedes the reader’s use. The guarantees refer to those edges even if a clock records some events as simultaneous.`],
      ['Compare guarantees by language', 'The simplest rule to think with is **sequential consistency**. All steps of all threads run one after another in some order, and each thread keeps its own order. In C++, atomic operations marked seq_cst take part in one such order for all of them. With relaxed atomics, all threads agree on the order of changes to each single variable, but not on an order between different variables.\n\nIn Java, a write to a volatile field and a later read that sees it order everything before the write, so they can publish data. Adding 1 to a volatile field is still a read followed by a write, and another thread can come in between.\n\nIn JavaScript, the operations called Atomics work on memory that is shared between the page and its workers. If you send a copy with postMessage instead, or hand the data over completely, no memory is shared and none of these rules are needed.'],
    ],
    figureAfter: 'Publish, then acquire the publication',
    conceptFigures: {
      'A relation over events': 'flag-without-order',
      'Compare guarantees by language': 'both-read-zero',
    },
    lab: 'publish',
    labPrompt: 'Follow the solid arrows from the write of the mean to the read. Then choose Relaxed. Which solid arrow is gone, and what can the reader no longer rely on? Choose Release and acquire again and let the reader look before the flag is set. Why can it still not rely on seeing 290?',
    labModelNote: 'The mean is atomic. The lab checks for a chain of solid arrows from the write to the read. It does not run C++ and does not show how often a real processor would give the old value.',
    examples: [['Publish one C++20 snapshot', 'Unlike the atomic mean in the illustration, this C++ snapshot is not atomic. With only relaxed accesses to the flag, reading the snapshot would race with the write. This data race makes the behaviour undefined. Use the release/acquire pair and write the payload just once. The C++ lambdas capture the surrounding payload and ready flag by reference, so both refer to the same objects. The threads join before those objects are destroyed. The reader loops until the flag is set and gives up its turn each time. This is called spinning and suits only a very short wait. A blocking wait or higher-level channel is preferable when the wait may be long. Expected output is 2 290.\n\n' + code('cpp', cppPublication)],
      ['Send ownership or share an atomic counter', 'On the main thread, create an ArrayBuffer named packet and call worker.postMessage(packet, [packet]). The dedicated worker receives it and the sender’s packet.byteLength becomes 0. Transfer gives the worker ownership of the bytes. In a secure, cross-origin-isolated browser document, instead create new SharedArrayBuffer(4) and send it with worker.postMessage(shared) without a transfer list. In the worker’s message handler, run Atomics.add(new Int32Array(event.data), 0, 1) and send a completion message. After that message, Atomics.load(new Int32Array(shared), 0) on the main thread returns 1. Both agents still refer to shared bytes. The counter does not publish a separate payload by itself. This example is separate from Fieldbook’s static hosting configuration.']],
    applications: 'Here is a thought experiment about writes that are not visible to other threads at once. Let x and y be atomic and start at zero. A writes x = 1 and reads y; B writes y = 1 and reads x. With relaxed operations both reads may return zero. Under sequential consistency, both zeros would require a cycle in the total order. Use a language specification to reason about allowed results; a particular CPU run need never exhibit every allowed result.',
    questions: [['A writer sets shared limit = 12, then release-stores a ready flag. Reader A loads false and waits. Reader B’s acquire load reads that release store. Which reader has an ordering chain for using limit?', 'Reader B has acquired the publication. Its later read of limit observes the published 12 in this one-write example. Reader A still needs an acquire load that reads the release.'], ['Can the writer reuse the same payload object immediately after the reader checks ready once?', 'The first publication orders prior writes with the first read. A later writer could race with that read. Add a separate acknowledgement, mutex or immutable version lifetime before reuse.']],
    takeaways: ['Draw both ends of a synchronisation edge and the dependent accesses.', 'Choose a publication protocol for lifetime as well as visibility.'],
    checks: [
      ['Which acquire load orders the one-shot payload read?', ['Any load issued after the write in wall time', 'The load that reads true from the release store', 'A load of an unrelated relaxed atomic'], 1, 'The reader must acquire the actual publication for this synchronisation chain.'],
      ['Why can Java volatile count++ lose increments?', ['Visibility can be disabled by a cache miss', 'The increment executes only once per process', 'The read–modify–write has separate actions'], 2, 'Two threads can read the same old value and write the same newly incremented value.'],
    ],
    sourceKeys: ['races', 'order', 'jls', 'ecma', 'workers', 'sharedMemory'],
  }),
  lesson({
    id: 'conc-lock-free-atomics-aba',
    title: 'CAS, progress guarantees and ABA',
    summary: 'Update a value only when it still matches what you read, and check when that comparison can mislead you.',
    minutes: 24,
    prerequisites: ['conc-memory-models-happens-before'],
    outcome: 'Trace a CAS retry and explain why progress and memory safety require separate arguments.',
    intuition: 'You want to correct a number on a shared whiteboard. You look at it, work out the new number at your desk and walk back. If the number on the board is still the one you saw, you replace it. If somebody has changed it meanwhile, you look again and start over. Two workers that record the highest quality score can do the same. Without this check, a smaller score can overwrite a larger one.',
    concepts: [
      ['Compare and exchange validates an expectation', '**Compare and swap** (CAS), also called compare and exchange, is one atomic operation. It gets an expected value and a new value. If the shared value is still the expected one, it is replaced. If not, nothing changes and the operation reports the value that it found.\n\nIn C++, the variable with the expected value is set to the value that was found. There is a strong form and a weak form. The weak form may fail even when the values match, so it belongs in a loop.\n\nAfter a failure, work out the new value again from what you now know. If another worker has already stored a larger peak, stop. Do not replace it with a smaller one. Other threads see the change at one instant, when the CAS succeeds. That instant is called the **linearisation point** of the operation.'],
      ['Walk a changed expectation through two attempts', `The peak starts at 20. Worker A wants to record 30, so its first proposed value is max(20, 30). Worker B publishes 25 after A reads 20 and before A’s first strong CAS.

| Attempt by A | Expected before | Observed shared peak | Proposed | Result |
| --- | --- | --- | --- | --- |
| 1 | 20 | 25 | 30 | Comparison fails. The shared peak stays 25 and the expected variable becomes 25 |
| 2 | 25 | 25 | 30 | Comparison succeeds and the shared peak becomes 30 |

For attempt 2, compute the candidate again from the changed expectation, max(25, 30) = 30. If the first failure had returned an observed peak of 35, the worker would stop because its sample could not improve that peak.`],
      ['Which participant must make progress?', 'An algorithm is **lock-free** if some operation always finishes as long as threads keep taking steps. One particular caller may still lose every time. It is **wait-free** if every operation finishes within a fixed number of its own steps.\n\nThe word atomic promises neither. The library may use a lock inside an atomic type. A loop with CAS does not prove that an algorithm is lock-free either. Many threads that compete and retry can be slower than a simple mutex. Measure the real work.'],
      ['ABA and object lifetime', 'A **pointer** is a variable that holds the address of an object. Suppose that a thread reads the address A at the top of a linked list and is then paused. Another thread removes A, changes the list and puts A back on top. A CAS that compares only the address finds A again and misses the changes. This is the **ABA problem**.\n\nA version number stored beside the address and changed together with it shows most such changes. The number has a limited size and can start again from zero, and the address and the number must be compared in one atomic step.\n\nA version number does not keep an object alive. If the memory of a removed object is given back, or **reclaimed**, a slow reader may still follow an old pointer into it. Two known solutions are hazard pointers, with which readers announce what they are using, and epochs, which delay freeing until all older readers have finished. Use a proven implementation and read what it promises.'],
    ],
    figureAfter: 'ABA and object lifetime',
    conceptFigures: {
      'Compare and exchange validates an expectation': 'check-then-swap',
      'Walk a changed expectation through two attempts': 'two-attempts',
      'Which participant must make progress?': 'who-finishes',
    },
    lab: 'peak',
    labPrompt: 'A has seen 20 and B has already stored 25. This is the situation in the table above. Step A twice and compare the messages with the two attempts there. Then choose Just store, undo all steps and find an order in which the peak ends at 25.',
    labModelNote: 'Every comparison sees the current value, as with the strong form in C++. The weak form can also fail without a reason.',
    examples: [['Maintain a monotonic peak', 'A naive load then store can overwrite 30 with 20. Both writers can read 0, then the smaller one stores last. If 30 wins the CAS first, the smaller writer observes 30 on failure and stops. The demo tracks a single integer without publishing extra data, so relaxed ordering suffices. It prints 30 after both writers join.\n\n' + code('cpp', cppCas)]],
    questions: [['A CAS attempts to change a peak from an expected 12 to 16, but another worker has already installed 18. Does the comparison succeed?', 'No. The observed value 18 differs from the expected value 12, so the CAS leaves the peak unchanged.'],
    ['A compare-exchange operation takes an in/out expected value. It fails when the observed peak is 18 and its expected value was 12. What expectation does it return?', 'The expected value becomes 18, the actual value observed by the failed comparison.'],
    ['A worker wants to update an atomic running maximum with a sample of 16. Its failed CAS reports a current value of 18. What should the worker propose next?', 'It should stop without proposing a write. The current maximum 18 already exceeds the sample.'], ['A CAS loop lets one update win every time, but the same caller can retry indefinitely. What guarantee is still possible?', 'This trace is compatible with lock-free progress because other operations complete. It rules out a bound on that caller’s own steps, which wait-freedom would require. A full proof must cover all permitted histories and underlying atomic operations.']],
    takeaways: ['Success criteria for progress, correctness and reclamation are independent.', 'CAS checks a value, not its history.'],
    checks: [
      ['What does wait-free progress add to a system-wide progress guarantee?', ['A per-operation bound on its own steps', 'A guarantee to beat a mutex in elapsed time', 'A guarantee that pointer tags never wrap'], 0, 'Wait-freedom rules out indefinite retries by a specific continuing operation.'],
      ['What can a version tag alone fail to protect?', ['Detection of any visible version mismatch', 'Lifetime of an object a reader still references', 'Comparison of the tag as part of the atomic value'], 1, 'Address/tag checks and safe reclamation solve different problems.'],
    ],
    sourceKeys: ['atomics', 'progress', 'caches'],
  }),
];

export const acceleration = [
  lesson({
    id: 'conc-simd-vectorization',
    title: 'SIMD and data-oriented layout',
    summary: 'Prepare a loop to do the same operation on several values at once while handling leftover values and checking accuracy.',
    minutes: 22,
    prerequisites: ['conc-parallel-decomposition-patterns', 'conc-cpu-caches-false-sharing'],
    outcome: 'Describe how a loop maps to lanes and verify both its vectorisation and result.',
    intuition: 'A baker with one stamp presses out one biscuit at a time. A tray with four stamps presses out four with the same movement, if the dough lies flat and evenly underneath. The last few biscuits may not fill the tray. Many processors have such a tray for numbers. In OpenSky, every sample of a field needs the same small calculation, and temperatures that lie side by side in memory can fill the tray.',
    concepts: [
      ['One operation over several lanes', '**Single instruction, multiple data** (SIMD) means that one instruction works on several values at once. The values sit side by side in a **vector**, and each position is a **lane**. An ordinary instruction that works on one value is called **scalar**.\n\nA loop suits SIMD if each element can be handled without the others. If an element needs the new value of the one before it, the loop has a dependency from one round to the next, and the lanes cannot simply work side by side.\n\nThe number of elements is seldom a multiple of the number of lanes. The rest, called the **tail**, is handled one by one or in a vector with some lanes switched off, or masked. All this happens inside one core. You can also give each thread a chunk of the data and use SIMD within each chunk.'],
      ['Layout changes the load', 'Readings can be stored as an array of records, also called an **array of structures** (AoS). All fields of one reading then lie together. Or each field gets an array of its own, a **structure of arrays** (SoA). A loop that uses only the temperatures can then load several of them from neighbouring places. For a loop that uses all fields, the first layout may be better.\n\nThe compiler must also know that the input and the output do not overlap in memory. If they might, which is called **aliasing**, it has to add a check or give up on vectors. The distance between the values and the address at which they start also decide which instructions are possible.'],
      ['Verify generated code and results', 'Compilers can turn a plain loop into vector instructions by themselves. This is called **vectorisation**. Do not assume that it happened. The compiler Clang reports its decisions if you add the options -Rpass=loop-vectorize and -Rpass-missed=loop-vectorize. You can also read the machine code.\n\nTime the loop with realistic lengths and compare it with the scalar version. Test the tail and the case of overlapping input and output.\n\nAdding up values in lanes changes the order of the additions. With decimal numbers the total can change slightly, so decide how large a difference your task allows and check it.'],
    ],
    figureAfter: 'Layout changes the load',
    conceptFigures: {
      'One operation over several lanes': ['four-lanes', 'tail-of-two'],
      'Verify generated code and results': 'sum-order',
    },
    lab: 'lanes',
    labPrompt: 'The lab opens with the first practice question: 18 readings and four lanes. How many are left over? Try 8 lanes. Then choose Array of records and compare the number of loads. Why does it double for whole vectors?',
    labModelNote: 'One load brings in as many neighbouring values as there are lanes. The lab counts calculations and loads, not time.',
    examples: [['Calibrate an atmospheric field', 'A loop over mixed station records repeatedly touches timestamps and quality fields alongside raw temperature. Separate the fields and calibrate contiguous arrays with the same multiplication and addition for each value. This C++20 function accepts disjoint ranges in the example; exact or partially overlapping ranges require a deliberate contract. Expected values are 270, 280, 290 and 300 K. The compiler decides whether a particular build uses vector instructions.\n\n' + code('cpp', cppVector)]],
    questions: [['With four SIMD lanes and 18 samples, what work must a complete loop account for?', 'Four full vectors cover 16 samples. The remaining two need two scalar iterations or two enabled lanes in a masked vector. Verify those elements against the scalar result.']],
    takeaways: ['Match layout to the fields the data path touches.', 'Validate tail results and report actual vectorisation evidence.'],
    checks: [
      ['An operation reads only temperature from records containing four fields. Which representation provides contiguous temperature values?', ['An array of four-field records', 'A separate array for each record field', 'A linked list of per-observation records'], 1, 'The separate array keeps successive temperature elements adjacent.'],
      ['What evidence shows whether Clang vectorised a hot loop?', ['A report or disassembly from the actual build', 'The number of CPU workers in the pool', 'An array length divisible by four'], 0, 'Source structure makes vectorisation possible; the generated build shows the decision.'],
    ],
    sourceKeys: ['vector', 'caches'],
  }),
  lesson({
    id: 'conc-gpu-simt-architecture',
    title: 'GPU execution and heterogeneous pipelines',
    summary: 'Share numerical work across graphics processor threads and measure the cost of moving the data as well as doing the work.',
    minutes: 22,
    prerequisites: ['conc-simd-vectorization'],
    outcome: 'Estimate device end-to-end time and identify how a stencil layout affects grouped execution.',
    intuition: 'A huge laundry across town washes your clothes in five minutes. The drive there and back takes an hour, so for one shirt your own machine is quicker. For the sheets of a whole hotel it is the other way round. A graphics processor is like that laundry. In OpenSky, it finishes a filter in less than a millisecond, and yet the screen waits longer for the result than it did with the CPU.',
    concepts: [
      ['Independent logical threads, grouped execution', 'A **graphics processing unit** (GPU) is a processor with a very large number of simple lanes. A **kernel** is a function that the GPU runs for many threads at once, usually one for each piece of data.\n\nThe threads run in groups. In CUDA, the system for NVIDIA processors, a group of 32 threads is called a **warp**. The threads of a warp normally carry out the same instruction together, each on its own data. This is called **single instruction, multiple threads** (SIMT).\n\nIf the threads of a warp take different sides of a branch, the GPU may run one side and then the other. In each pass only some lanes do useful work. This is called **divergence**.\n\nOther devices use other group sizes and other rules. Do not rely on lanes staying in step. If threads must wait for each other, say so with an explicit synchronisation.'],
      ['Coalescing and stencil boundaries', 'If neighbouring threads ask for neighbouring addresses, the hardware can answer many of them with one memory access. This is called **coalescing**. How much it helps depends on the device and on where the data starts.\n\nIn **row-major** storage, a grid is stored one row after another. Neighbouring threads should then take neighbouring columns of the same row.\n\nA stencil works out each new cell from an old cell and its neighbours. Read from the old grid and write to a new one. Cells at the edge have no neighbours on one side and need a rule of their own. Handling them in a separate, smaller kernel avoids divergence in the large one. It also costs an extra launch, so check that it pays.'],
      ['Measure CPU and GPU across the same boundary', 'Using different kinds of processor for one job is called **heterogeneous** execution. The computer that controls the GPU is the **host**.\n\nFor a fair comparison, add up everything: preparing the data, sending it, starting the kernel, running it, and waiting for the result to come back. If the GPU does many steps on data that stays there, the cost of sending is spread over all of them.\n\nThe call that starts a kernel may return before the GPU has finished. Stop the clock only when the result is there. Before you compare speeds, check that both versions give the same values within an agreed tolerance, also at the edges.'],
    ],
    figureAfter: 'Independent logical threads, grouped execution',
    conceptFigures: {
      'Coalescing and stencil boundaries': ['neighbour-columns', 'old-and-new-grid'],
      'Measure CPU and GPU across the same boundary': 'whole-trip',
    },
    lab: 'offload',
    labPrompt: 'One round gives the times of the worked example. Try 10 rounds. The GPU still loses, because the data travels in every round. Now keep the grids on the GPU. From how many rounds is it faster?',
    labModelNote: 'The times are the invented ones from the example. The return time includes waiting for the kernel to finish.',
    examples: [['Compare a GPU-filter path with CPU', 'A CPU filter finishes in 5 ms. The GPU kernel takes 0.8 ms but preparation and inbound transfer cost 3 ms, and return plus synchronisation cost 2 ms. With no overlap the device path takes 5.8 ms, slower than CPU. Retaining intermediate grids on the device across iteration can remove repeated transfers. A fair rerun still includes the initial upload and the required final result.']],
    questions: [['Two adjacent lanes access consecutive rows of a row-major array at the same column. Why might assigning them consecutive columns help?', 'Consecutive rows are separated by the row stride. Consecutive columns are adjacent in memory and can share transactions, provided the layout, alignment and hardware rules allow it.']],
    takeaways: ['Measure the device boundary as well as the kernel.', 'State the device’s grouping and memory assumptions.'],
    checks: [
      ['What does branch divergence within a warp typically reduce?', ['The number of values stored per byte', 'The number of cores visible to the host', 'The fraction of lanes doing useful work per issued path'], 2, 'Different paths can execute with different active-lane masks.'],
      ['Kernel time is 0.8 ms. Transfers and synchronisation take 5 ms without overlap. What end-to-end time should be compared?', ['0.8 ms', '5.0 ms', '5.8 ms'], 2, 'The comparison boundary includes both the kernel and its surrounding costs.'],
    ],
    sourceKeys: ['gpu', 'memory'],
  }),
  lesson({
    id: 'conc-testing-sanitizers-determinism',
    title: 'Concurrency testing and deterministic replay',
    summary: 'Control the order in which workers run, save an order that fails and interpret the evidence from a race detector.',
    minutes: 28,
    prerequisites: ['conc-memory-models-happens-before', 'conc-structured-concurrency', 'conc-work-stealing-thread-pools'],
    outcome: 'Record a failing schedule, reproduce it deterministically and distinguish the evidence from stress testing.',
    intuition: 'A tap drips once an hour, and never while the plumber is watching. The plumber needs to know exactly what was turned on, and in which order. Faults in concurrent programs behave like that. Two workers nearly always record both observations. Once in a thousand runs the count is one. If you write down the order of the steps in that run, you can repeat it as often as you like.',
    concepts: [
      ['Fix the inputs and the schedule', 'A **seed** is a number from which a program makes its random test data. The same seed gives the same input. It does not fix the order in which threads run, the clock or the moment at which a reply arrives.\n\nTo repeat a failure exactly, control the order yourself. Build a small model in which only one step runs at a time. At each point, write down which steps were possible and which one was chosen. This list is the **schedule**. Running it again is called **replay**. Keep it together with the version of the model and the starting data, which is called the **fixture**.\n\nTo test a timeout, use a clock that the test moves forward by hand. A **barrier**, a point where threads wait for each other, can also force a certain order. **Model checking** tries all possible schedules of a model. The result holds only for that model and up to the size that was tried.'],
      ['Safety and progress oracles', 'A test needs a rule that decides whether a result is right. Such a rule is called an **oracle**. It should check the property that you want to protect. For a bounded queue, check admitted = succeeded + failed + cancelled after admission + queued + active at observation boundaries. \n\nCount observations that were refused, or cancelled while they waited for a place, separately. They were never admitted.\n\nAlso check progress. Closing must wake the waiting threads, and every admitted item must reach exactly one ending. A test that only stops after a time limit shows that something hangs, but not why. Record which event should have let the work go on.'],
      ['Stress and dynamic detection', 'A **stress test** runs the program many times with changing load and timing, so that a rare fault has more chances to appear.\n\n**ThreadSanitizer** is a tool that adds checks to a program while it is compiled. If two threads use the same memory without an order between them during the run, it reports a data race and shows where in the program both accesses are. It can do so even if the result happened to be right.\n\nThe checks make the program slower, so do not measure speed in the same run, and find out whether your system supports the tool. A run without reports covers only the code that ran. The tool also does not look for every kind of fault. It can miss a deadlock, or an old result that replaces a newer one.'],
    ],
    figureAfter: 'Fix the inputs and the schedule',
    conceptFigures: {
      'Safety and progress oracles': 'every-offer',
      'Stress and dynamic detection': 'quiet-run',
    },
    lab: 'interleavings',
    labOptions: { kind: 'race' },
    labPrompt: 'Both threads have read 0. Press Step A and then Step B to finish the schedule A, B, A, B. How many additions are left in the count? Undo all steps and find an order that gives 2. Then choose Counter: one atomic step and try to lose an addition.',
    labModelNote: 'The lab shows that an order can lose an addition, not how often a real program would do so.',
    examples: [['Make an interleaving a regression fixture', 'A stress fixture occasionally observes count = 1 after two increments. Capture read A, read B, write A, write B in the abstract counter model. Both read zero, both write one, and the trace exposes the lost update without sleeping or hoping for a timing window. Re-run the schedule in atomic mode, where each increment is one step, and check that the count is 2. Add a separate direct-runtime test of the actual API. For a shutdown replay, offer four observations. Cancel one while waiting for a slot and admit the other three. After drain, record two successful decodes, one failed decode, zero active, zero queued and zero cancelled after admission. The failed decode is one terminal outcome, and the cancellation before admission is a separate offered outcome.']],
    questions: [['Why might a simulation with a fixed random seed still produce different floating-point totals when run in parallel?', 'The seed fixes input only. Thread scheduling can change the merge order. Fix a reduction tree or validate results under a meaningful error bound and record the schedule or combination order.']],
    takeaways: ['Keep failure schedules and invariant checks together.', 'Use runtime detection, model traces and stress results as distinct evidence.'],
    checks: [
      ['What is sufficient to reproduce a deterministic model failure with the same model version?', ['The model fixture and choices of enabled steps', 'The input seed and elapsed wall time', 'The original CPU model and thread count'], 0, 'The initial state and operation choices determine a replay in the stated model.'],
      ['What does a clean ThreadSanitizer run establish?', ['All thread schedules are race-free', 'No race was reported in the instrumented run', 'No operation can wait indefinitely'], 1, 'A dynamic detector observes exercised behaviour under its instrumentation and tool limits.'],
    ],
    sourceKeys: ['systematic', 'tsan', 'races', 'locks'],
  }),
];
