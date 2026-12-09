import { checks } from './assessments.js';
import { drepper, hp, mit6004, mit6823, ph, practice, primer, reading, riscvAtomics, riscvOrdering } from './lesson.js';

export const multicore = [
  reading({
    id: 'sharing-memory-between-cores',
    title: 'What changes when cores share memory?',
    summary: 'Explain why private caches create stale copies, what coherence promises, and why ordering is a separate question.',
    prerequisites: ['tlb-reach-and-cache-indexing'],
    sources: [ph('chapter 6, Parallel Processors from Client to Cloud'), hp('chapter 5, Multiprocessors and Thread-Level Parallelism'), mit6823('sessions L16 and L17, Synchronization and Sequential Consistency; Cache Coherence'), primer],
    concepts: [
      ['Many cooks, one pantry', 'A chip with several cores lets several programs, or several threads of one program, run at once. They share main memory but each core has its own private caches for speed. When two cores read the same address, each keeps a copy in its own cache. That is cheap and fine as long as nobody changes the data.'],
      ['Stale copies', 'Suppose core A updates a shared counter in its cache. Core B still holds the old value and keeps using it. A shared-memory machine must prevent this. **Cache coherence** is the hardware guarantee that, for each memory location, all cores observe the same sequence of values, and that a write by one core is eventually seen by the others. The hardware does it by tracking the state of each cached block and by invalidating or updating other copies when one core writes.'],
      ['Coherence and ordering are different promises', 'Coherence is about one location at a time. It does not say when a write to location X becomes visible relative to a write to location Y. That is a question of **memory ordering**, set by the memory consistency model. A program that sets `data = 42` and then `flag = 1` might have another core see `flag = 1` before `data = 42` on some machines. The next lessons cover how coherence works and what ordering rules software gets. Software-level use of these guarantees is in [Concurrency & Parallel Programming](#course/concurrency-parallel-programming/conc-memory-models-happens-before).'],
    ],
  }),
  practice({
    id: 'cache-coherence',
    title: 'Cache coherence and false sharing',
    summary: 'Trace the MESI states for reads and writes on three cores, compare snooping with directories, and explain false sharing.',
    prerequisites: ['sharing-memory-between-cores'],
    knowledgeCheck: checks.coherence,
    illustration: true,
    figureId: 'arch-mesi-states',
    figureAfter: 'Invalidate on write: the MESI states',
    lab: 'coherence',
    labOptions: { initialScenario: 'pingpong', initialLayout: 'same' },
    labPrompt: 'Pick Two cores write different words in turn with the layout Same cache line. Step through and watch each write turn the other core\'s copy to Invalid. Note the six bus transactions. Change the layout to Separate lines (padded) and compare.',
    labModelNote: 'The model is a write-back, invalidate-based MESI protocol on a snooping bus with three cores, one private cache each, no store buffers and no directory. One line stands for 64 bytes of data. Capacity evictions are not modelled.',
    sources: [primer, hp('chapter 5, Multiprocessors and Thread-Level Parallelism'), mit6823('sessions L17 to L19, Cache Coherence and Snoopy Protocols'), drepper, ph('chapter 6, Parallel Processors from Client to Cloud')],
    relevance: 'The software view of false sharing and padding is in [Locality, coherence and false sharing](#course/concurrency-parallel-programming/conc-cpu-caches-false-sharing).',
    intuition: 'Four people edit different paragraphs of one shared page. Each edit forces everyone else to reload the whole page, even though nobody touched their paragraph.',
    concepts: [
      ['Invalidate on write: the MESI states', 'In the **MESI** protocol each cached block is in one of four states. **Modified** (M): this cache has the only copy and it differs from memory. **Exclusive** (E): the only copy, same as memory. **Shared** (S): clean, and other caches may hold it. **Invalid** (I): not usable. A read hit never needs the bus. A read miss broadcasts a bus read. If no other cache has the block, the reader gets E. If others hold it, everyone ends in S, and a cache with an M copy first writes it back. A write needs exclusive ownership. From E it becomes M silently. From S it broadcasts an upgrade that invalidates the other copies. From I it broadcasts a read-for-ownership that fetches the block and invalidates the others. At any moment, if a block is M or E in one cache, every other cache holds it as I.'],
      ['Snooping and directories', 'In a **snooping** protocol, every cache watches (snoops) the broadcast transactions on a shared bus or interconnect and reacts. It is simple and fast for a few cores, but the broadcast traffic limits scaling. A **directory** protocol keeps a record of which caches hold each block and sends point-to-point messages only to them. It scales to many cores and several chips, at the cost of an extra lookup. Coherence is tracked per **cache line**, commonly 64 bytes, not per variable.'],
      ['False sharing', '**False sharing** occurs when different cores write different variables that happen to sit in the same cache line. No data is truly shared, but the line must move between caches on every write, because each write needs exclusive ownership. The line ping-pongs. Throughput can collapse although the program is correct. The remedy is to give each thread\'s frequently written data its own cache line, by padding or aligning to the line size. True sharing, where cores really use the same variable, has the same transfers but cannot be removed by layout.'],
    ],
    example: ['Count the bus traffic for ping-pong writes', 'Core 0 writes word 0 and core 1 writes word 1 in turn, three times each. When both words are in one line, the first write starts cold and each later write finds the line owned by the other core. Each of the 6 writes broadcasts a read-for-ownership, 5 of them invalidate a copy and 5 of them force a write-back, so there are 6 bus transactions. When the words sit in separate lines, each core misses once to fetch its own line and then hits in state M: 2 transactions and 4 hits. Padding cut the bus traffic by a factor of 3.'],
    questions: [
      ['Core 0 reads a line and gets E. Core 1 then reads it. Core 0 then writes it. Give the states after each step and the bus transaction for the write.', 'After core 0\'s read: core 0 is E. After core 1\'s read: both are S. When core 0 writes, its copy is S, so it broadcasts an upgrade that invalidates core 1\'s copy. After the write core 0 is M and core 1 is I.'],
      ['Four threads each increment their own element of `int count[4]`, which is 16 bytes. Explain why this scales badly and fix it.', 'The four elements share one 64-byte cache line, so each increment needs exclusive ownership of the line that three other cores are also using. The line bounces among the cores, which is false sharing. Padding each counter to its own 64-byte line, or keeping a thread-local counter and combining at the end, removes the traffic.'],
    ],
    takeaways: 'MESI keeps one writer or many readers per line. A write to a Shared line invalidates other copies. Directories scale where snooping cannot. Keep per-thread hot data on separate lines.',
  }),
  practice({
    id: 'ordering-and-atomics',
    title: 'Memory ordering and atomic instructions',
    summary: 'Explain how store buffers allow reordering, compare sequential consistency with weaker models, and describe how atomic instructions and fences restore order.',
    prerequisites: ['cache-coherence'],
    sources: [primer, riscvAtomics, riscvOrdering, mit6823('sessions L16 and L20, Synchronization and Sequential Consistency; Relaxed Memory Models'), hp('chapter 5, Multiprocessors and Thread-Level Parallelism'), mit6004('chapter 19, Concurrency and Synchronization')],
    relevance: 'Programmers meet these rules as language memory models and lock-free code. See [Memory models, visibility and happens-before](#course/concurrency-parallel-programming/conc-memory-models-happens-before) and [CAS, progress guarantees and ABA](#course/concurrency-parallel-programming/conc-lock-free-atomics-aba).',
    intuition: 'A core can write to memory so slowly that it would stall for dozens of cycles. To avoid that, it keeps writing and lets the write complete later. Other cores may notice.',
    concepts: [
      ['Store buffers let reads pass writes', 'A core places a store in a small queue called a **store buffer** and carries on. A later load from a different address can complete before the store has become visible to other cores. Consider these assembly-like operations on two cores, with `x` and `y` both starting at 0. Core 0 runs `x = 1; r1 = y;` and core 1 runs `y = 1; r2 = x;`. If all four steps happened in one global order that respects each thread\'s program order, at least one of the two loads would see a 1, so the result `r1 = 0, r2 = 0` would be impossible. With store buffers, both stores can still be waiting when both loads read, and `0, 0` can happen. x86 processors allow exactly this reordering of a store with a later load.'],
      ['Consistency models', 'A **memory consistency model** says which orders of memory operations software may observe. **Sequential consistency** (SC) requires one global order that respects every thread\'s program order. It is the easiest to reason about and the slowest to build. **Total store order** (TSO), used by x86, is close to SC and allows only the store-then-load reordering above. **Weak** models, such as those of Arm and RISC-V, permit many more reorderings, so more of the burden falls on software. Software restores order with **fences**, instructions that stop memory operations from crossing them, or with **acquire and release** operations that order the accesses around a flag or lock.'],
      ['Atomic read-modify-write', 'Some operations must happen as one indivisible step, such as incrementing a shared counter. An **atomic** instruction reads and writes a location with no other core able to interleave. The RISC-V A extension adds atomic memory operations such as `amoadd.w` and a load-reserved / store-conditional pair (`lr`, `sc`) to the base instruction set. The load establishes a reservation set that includes the accessed bytes. A write by another core anywhere in that set can invalidate it. The reservation can also be lost for other reasons, so the conditional store can fail and software may need to retry the pair. x86 uses a `lock` prefix and compare-and-exchange, and Arm offers both styles. In the write-invalidate coherence model used here, the updating core obtains exclusive ownership of the line for the operation. Many cores updating one shared counter therefore take turns, and the line moves between caches each time.'],
    ],
    example: ['Why (0, 0) needs reordering', 'Suppose `r1 = 0` and `r2 = 0`. Then core 0\'s load of `y` came before core 1\'s store `y = 1`, and core 1\'s load of `x` came before core 0\'s store `x = 1`. Under SC, core 0\'s store to `x` precedes its own load of `y` in program order, so $x{=}1 \\prec r1{=}y \\prec y{=}1 \\prec r2{=}x \\prec x{=}1$. That is a cycle, which is impossible in one global order. A store buffer breaks the cycle by letting each load run before its own earlier store becomes visible.'],
    questions: [
      ['In assembly-like pseudocode, core 0 stores 42 to data and then stores 1 to a flag initially at 0. Core 1 polls the flag, then reads data when it sees 1. On a weakly ordered machine, can core 1 read the old data? How can you order the accesses?', 'Yes. The two stores can become visible in the opposite order, so core 1 may see `flag = 1` while `data` is still old. Core 0 can publish the flag with release ordering and core 1 can use an acquire load that observes that publication. At the instruction level, appropriately ordered fences can also enforce the store-to-store and load-to-load ordering. In C or C++, use an atomic flag with a release store and a matching acquire load. Ordinary concurrent reads and writes to the flag form a data race.'],
      ['Why does an atomic counter increment from 8 cores scale poorly?', 'Every increment needs the cache line in state M, so only one core can hold the line at a time. Each increment moves the line from one cache to another through the interconnect. The updates are serialised and each has the line-transfer latency, so adding cores does not add throughput.'],
    ],
    takeaways: 'Store buffers allow a later load to pass an earlier store. SC, TSO and weak models differ in allowed reorderings. Fences, acquire and release restore order. In the coherence model here, atomic updates acquire exclusive line ownership, so contending updates take turns.',
  }),
  practice({
    id: 'scaling-and-numa',
    title: 'Multicore scaling, shared caches and NUMA',
    summary: 'Find where shared memory bandwidth limits core scaling, compute average access time on a NUMA system, and name what simultaneous multithreading adds.',
    prerequisites: ['ordering-and-atomics'],
    sources: [hp('chapter 5, Multiprocessors and Thread-Level Parallelism'), ph('chapter 6, Parallel Processors from Client to Cloud'), drepper, mit6823('session L23, Multithreaded Processors')],
    intuition: 'Adding cooks to a kitchen helps until they all queue for the one stove. A chip has the same limit when every core needs the same memory channels.',
    concepts: [
      ['Shared bandwidth limits scaling', 'Cores usually share the last-level cache and the memory channels. A loop that streams through memory is limited by that shared bandwidth, not by core count. In the memory unit, one core with 10 outstanding misses could use about 12.8 GB/s. If the memory system offers 32 GB/s, a third core reaches only 32 − 25.6 = 6.4 GB/s of the remainder, and more cores add nothing: the loop saturates at $32/12.8 = 2.5$ cores\' worth of throughput. Compute-heavy loops with good cache reuse scale much further because they use little shared bandwidth.'],
      ['Non-uniform memory access', 'In a system with several sockets or chiplets, each node has its own memory controllers. Reaching memory attached to another node, called **remote** memory, is slower and has less bandwidth than **local** memory. Such a machine is **non-uniform memory access** (NUMA). The operating system usually places a page near the first thread that touches it, and good software keeps a thread near its data. Cross-node coherence uses directories. If local accesses take 80 ns and remote accesses 140 ns (illustrative), and 30% of accesses are remote, the average is $0.7 \\times 80 + 0.3 \\times 140 = 98$ ns.'],
      ['More threads on one core', '**Simultaneous multithreading** (SMT) lets one core hold the state of two or more threads and issue instructions from either in the same cycle. It fills issue slots that one thread leaves idle, for example while it waits for memory. The threads share the core\'s execution units and caches, so the gain is typically well below a doubling and depends on the workload. Counting hardware threads as full cores overstates capacity. The next lesson on performance limits shows how the serial part of a program caps the gain from more parallel hardware.'],
    ],
    example: ['Saturate a memory channel', 'A streaming loop on one core reaches 12.8 GB/s. The chip has memory bandwidth of 32 GB/s. With 2 cores the demand is 25.6 GB/s, which fits, and throughput doubles. With 3 cores the demand would be 38.4 GB/s, which exceeds 32 GB/s, so throughput reaches only $32/12.8 = 2.5$ times the single core. With 8 cores the speedup stays at 2.5 for this loop. Speedup is limited by bandwidth, not by core count.'],
    questions: [
      ['Eight cores each need 10 GB/s for a loop and the memory system provides 40 GB/s. What is the maximum speedup over one core?', 'One core gets 10 GB/s. The system can deliver at most 40 GB/s in total, which is 4 cores\' worth. The speedup is at most $40/10 = 4$, not 8. The other four cores wait for memory.'],
      ['A NUMA machine has 80 ns local and 140 ns remote latency. Placing data well raises the local share from 70% to 95%. What does the average latency become?', 'Before: $0.7 \\times 80 + 0.3 \\times 140 = 98$ ns. After: $0.95 \\times 80 + 0.05 \\times 140 = 83$ ns. That is a reduction of 15 ns, about 15%.'],
    ],
    takeaways: 'Shared memory bandwidth caps core scaling for streaming loops. Remote memory in a NUMA system is slower than local memory. SMT fills idle slots and gives less than a doubling.',
  }),
];
