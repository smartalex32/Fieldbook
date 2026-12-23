import { chapter, manual, upstream } from './sources.js';

export default [
  {
    id: 'os-virtual-memory-paging',
    title: 'Virtual addresses, page tables and the TLB',
    summary: 'Follow an address through a page table and see why remembering recent translations saves time.',
    minutes: 60,
    prerequisites: ['os-processes-threads-lifecycle'],
    lab: 'virtual-memory',
    labPrompt: 'Read 1024 twice, then read 2030. Watch which page is used, what stays the same, and when the answer comes from the TLB. Read 4008 to see a page fault. Below, lower the hit rate and watch the average move towards the cost of a miss.',
    labModelNote: 'The drawing uses a one-level table and 16-bit addresses. Real tables have several levels, which the timing chart lets you choose.',
    markdown: true,
    intuition: 'Room numbers in two hotels can both say 214, yet they lead to different rooms. A program’s memory addresses work the same way. The number means something only together with the table that belongs to that program.\n\nLooking in the table takes time, so the processor keeps a short note of the places it visited most recently.',
    conceptFigures: {
      'A page number says where to look, an offset says how far in': 'private-addresses',
      'Derive the offset width and split an address': 'address-split',
      'Sparse maps and cached translations': ['sparse-table', 'table-steps'],
      'Compare a hit, a miss with a present page and a page fault': 'hit-miss-fault',
      'Price the walk in a serial timing model': 'walk-cost',
    },
    concepts: [
      { title: 'A page number says where to look, an offset says how far in', text: 'Virtual memory gives each process its own view of addresses. The addresses a program uses are virtual. The hardware turns each one into a physical address, a real position in memory. Two processes can both use address 0x23A6 and reach different places.\n\nThe 0x prefix marks a hexadecimal number, which counts in sixteens. After 9 come A to F, which stand for 10 to 15. Memory sizes here use kibibytes: 1 KiB is 1,024 bytes.\n\nMemory is handled in pages, commonly 4 KiB (4,096 bytes) each. The memory management unit splits an address into two parts. The virtual page number (VPN) says which page. The offset says how far into that page. Physical memory is divided into slots of the same size, called frames. The page table lists the frame for each virtual page and what the program may do with it. Translation changes the page number into a frame number and leaves the offset alone.' },
      { title: 'Derive the offset width and split an address', text: `The offset must be able to name every byte inside one page. A page of 4,096 bytes is 2 to the power 12, so 12 bits are needed for the offset and the remaining high bits name the page. This lesson’s lab uses 16-bit addresses, so the page number has 16 − 12 = 4 bits and can name 16 pages. A hexadecimal digit (0x prefix) stands for four bits, so the three low digits of an address are the offset and the top digit is the page number.

Here is the address 0x23A6 with each field marked.

~~~text
bit         15 14 13 12 | 11 10  9  8  7  6  5  4  3  2  1  0
value        0  0  1  0 |  0  0  1  1  1  0  1  0  0  1  1  0
field        page number (VPN) = 2     |  offset = 0x3A6
hex digit        2      |     3        |     A        |    6
~~~

Page 2 and offset 0x3A6 (934 bytes into the page). A smaller page of 1,024 bytes would need 10 offset bits, so the same 16-bit address would carry a 6-bit page number and 0x23A6 would split differently.` },
      { title: 'Sparse maps and cached translations', text: 'A process uses only a tiny part of its possible address range, so one long table would be mostly empty. A multi-level page table works like a book’s index split into chapters. Each level uses part of the page number to find the table for the next level. If a whole region is unused, its lower tables are never created. Original x86-64 processors use four levels, and some newer ones can use five. Arm64 systems vary.\n\nFollowing the levels is called a page walk, and every level can cost a memory access. The translation lookaside buffer (TLB) is a small, fast store of recent translations. When the answer is there, the lookup is a TLB hit and no walk is needed. On a TLB miss the walk happens.\n\nA page fault is a separate event. It means that the page table has no usable entry for this access, so the kernel must step in. Real processors also store parts of recent walks and can stop a walk early for large pages.' },
      { title: 'Compare a hit, a miss with a present page and a page fault', text: `Use the lab’s mappings: page 2 is in frame 6, page 3 is in frame 7 and page 4 is a page the program may use, but it has no frame yet. Frame numbers name page-sized slots of physical memory. Trace three reads. Assume page 2 is already cached in the TLB.

| Read | Page and offset | TLB | Page table | What happens | Time in the serial model |
| --- | --- | --- | --- | --- | --- |
| 0x23A6 | page 2, offset 0x3A6 | Hit | Not consulted | Physical address 0x63A6 | 1 + 80 = 81 ns |
| 0x3010 | page 3, offset 0x010 | Miss | Present, frame 7 | Walk finds the frame, fills the TLB, then reads 0x7010 | 1 + 4 × 80 + 80 = 401 ns |
| 0x4008 | page 4, offset 0x008 | Miss | Not present | Page fault: the kernel supplies a zeroed frame, updates the table, and the read retries | Excluded from this timing model |

Read the second and third rows together. Both miss the TLB. Only the third needs the kernel, because the page table has no usable mapping. A TLB miss is a cache miss in a lookup structure, and a page fault is a failure to find a usable mapping. The hit and miss times are the two prices the next calculation weights.` },
      { title: 'Price the walk in a serial timing model', text: 'With a valid resident page on every access, assume the TLB lookup always takes the same time and each walk level takes one memory access. The effective memory access time (EMAT) is\n\n$$T = t_{\\mathrm{TLB}} + t_{\\mathrm{mem}} + (1-h)k t_{\\mathrm{mem}}.$$\n\nHere $T$, $t_{\\mathrm{TLB}}$ and $t_{\\mathrm{mem}}$ are times in nanoseconds, $h$ is the dimensionless hit fraction, and $k$ is the number of walk levels. The final data access occurs on both paths. This model omits overlap, data caches, page-walk caches and faults.' },
    ],
    examples: [{ title: 'Translate with a 4 KiB page', text: 'A virtual address of 0x23A6 has virtual page 2 and offset 0x3A6. Page 2 maps to frame 6 in the lab, so the physical address is 0x6000 + 0x3A6 = 0x63A6. In the serial model with a 1 ns lookup, 80 ns access and four levels, a hit costs 81 ns and a miss costs 401 ns. A 98% hit rate gives 0.98 × 81 ns + 0.02 × 401 ns = 87.4 ns, the same as 81 ns + 0.02 × 320 ns. At 85% it gives 81 ns + 0.15 × 320 ns = 129 ns.' }],
    questions: [
      { prompt: 'With 1 ns lookup, 80 ns memory and no TLB hits, what is the four-level model cost?', answer: '1 ns + 4 × 80 ns for the walk + 80 ns for data = 401 ns.' },
      { prompt: 'Does the first access after evicting a valid TLB entry always fault?', answer: 'It misses in the TLB and refills from the page table when the valid resident mapping is found. A fault requires a condition the walk and access cannot satisfy directly.' },
    ],
    sources: [chapter('Paging Introduction', 'vm-paging'), chapter('Translation-Lookaside Buffers', 'vm-tlbs'), chapter('Advanced Page Tables', 'vm-smalltables'), upstream('5-level paging', 'arch/x86/x86_64/5level-paging'), upstream('Memory Layout on AArch64 Linux', 'arch/arm64/memory')],
  },
  {
    id: 'os-page-faults-mmap-cow',
    title: 'Page faults, copy-on-write and mapped files',
    summary: 'See why a missing address mapping may need either a trip to storage or a quick change in memory.',
    minutes: 40,
    prerequisites: ['os-virtual-memory-paging'],
    lab: 'virtual-memory',
    labOptions: { forked: true },
    labPrompt: 'The child has just been forked. Read address 1024, then write it. Follow the arrows of page 1 in the child and the parent. Then read 5030, a page of a file that is not in memory yet.',
    labModelNote: 'The simulator shows one child view. Real Linux may reuse an exclusively owned frame, and file readahead can change which accesses fault.',
    markdown: true,
    intuition: 'A library catalogue can list a book that is still in the storeroom. Asking for it is not a mistake. Someone fetches it and you carry on reading. Asking for a book that is not in the catalogue is a different matter.\n\nThe gateway’s decoder meets both situations with memory. Most page faults are the first, harmless kind.',
    conceptFigures: {
      'A fault is a request to resolve an access': 'fault-outcomes',
      'Fork delays copying data': 'copy-on-write',
      'Mapped files trade explicit reads for address access': 'mapped-file',
    },
    concepts: [
      { title: 'A fault is a request to resolve an access', text: 'A page fault tells the kernel that the processor cannot finish a memory access with the current mapping. If the access is legitimate, the kernel fixes the mapping and the instruction runs again. The program never notices, apart from the delay.\n\nThe kernel may supply a fresh page filled with zeros the first time a program uses newly allocated memory. Such memory is called anonymous, because no file stands behind it. The kernel may also point the mapping at file data already in memory. Linux counts these as **minor** faults, because nothing had to be read from storage. If the data must first be read from storage, it is a **major** fault and takes far longer.\n\nIf the address is outside every valid range, or the write is forbidden, there is nothing to fix. The kernel usually sends the program the segmentation-fault signal, SIGSEGV, which ends it by default.' },
      { title: 'Fork delays copying data', text: 'Fork promises the child a private copy of the parent’s memory. Copying everything at once would waste time, because the child often replaces its program straight away. Instead, parent and child share the same frames, and both mappings are set to read-only. This is called copy-on-write (CoW).\n\nThe first write by either one causes a page fault. The kernel sees that the page is shared, copies that one page to a new frame, and lets the writer use the copy. Any remembered translation in the TLB must be updated as well.\n\nFork still has a cost. The kernel must create the task and set up its page table. If a process uses 10 GiB of memory, fork does not copy it all at once. If the child later changes most of those pages, though, it can still use up gigabytes.' },
      { title: 'Mapped files trade explicit reads for address access', text: 'With mmap, a program can make a file appear as a range of memory addresses. Reading an address then reads the file. The first touch of each page may cause a fault, and the kernel loads that part if it is not already in memory.\n\nThe type of mapping decides what a write means. With MAP_SHARED, changes can be seen through other mappings and reach the file, so the programs involved must coordinate. With MAP_PRIVATE, the writer gets its own copy and the file does not change.\n\nBeing visible to another program is not the same as being safe after a power loss. The program must use the right synchronisation call and check for errors. If another process shortens the file, touching a page that no longer exists can raise a different signal, SIGBUS, which normally ends the program.' },
    ],
    examples: [{ title: 'Keep readers on a stable file version', text: 'In-place truncation can leave a reader’s old mapping covering removed bytes. Instead, publish a complete replacement with rename on the same filesystem. Existing mappings still refer to the prior file object, while newly opening readers see the replacement. A publish transaction also needs the durability steps in the buffered I/O lesson.' }],
    questions: [
      { prompt: 'What is the first successful private write to a page still shared after fork likely to do?', answer: 'Take a minor fault to create a private copy in memory. The other mapping keeps its previous data.' },
      { prompt: 'A process maps a 12 GiB file and reads only the header. Must 12 GiB immediately become resident?', answer: 'No. A virtual mapping reserves an address range. Faults bring the pages into use as needed, and the kernel can read ahead.' },
    ],
    sources: [chapter('Beyond Physical Memory: Mechanisms', 'vm-beyondphys'), manual('fork', 2), manual('mmap', 2), manual('msync', 2), manual('getrusage', 2)],
  },
  {
    id: 'os-heap-stack-swap-oom',
    figureAfter: 'Free and available report different quantities',
    title: 'Memory layout, pressure and out-of-memory events',
    summary: 'Use memory and timing records to tell healthy caching from a system running short of working memory.',
    minutes: 50,
    prerequisites: ['os-page-faults-mmap-cow'],
    markdown: true,
    intuition: 'A desk covered in papers may be perfectly healthy if most of them can be swept into a drawer when you need room. The same desk is a problem if every paper is in use and you keep fetching back the one you just put away.\n\nTwo gateways both report 96 MiB of free memory. One is fine and the other is struggling. This lesson shows how to tell them apart.',
    conceptFigures: {
      'Virtual address regions have different owners': ['memory-regions', 'resident-and-proportional'],
      'When reclaim becomes work': 'reclaim-paths',
    },
    concepts: [
      { title: 'Virtual address regions have different owners', text: 'A process’s address space is divided into regions. Some hold the program’s code and its libraries. Each thread has a stack for the functions it is currently running and many of their local values. The heap holds data that must outlive the function that created it. A library called an allocator hands out pieces of it. Linux allocators can grow a heap region or ask for separate anonymous mappings, which have no file behind them.\n\nThree measurements answer different questions:\n\n- **Virtual size (VSZ)** counts all the address space that is mapped, whether or not memory is behind it.\n- **Resident set size (RSS)** counts the pages that are in physical memory now. Shared pages count in full for every process.\n- **Proportional set size (PSS)** divides each shared page by the number of mappings to it, so the totals can be added up.' },
      { title: 'Free and available report different quantities', text: 'Linux puts idle memory to work. It keeps recently used file data in the page cache, so that the next read does not need the disk. That makes free memory look small on a healthy machine.\n\nIn the output of `free -h`, the free column shows memory that nothing is using. The available column estimates how much new programs could use without swapping, because the kernel can drop part of the cache. Current versions of the tool report used memory as total minus available.\n\nThis estimate covers the whole system described by /proc/meminfo. It is not a promise to any one service. A service can have its own memory limit, set through a control group, which a later lesson explains. Such a service can run short even when the host has plenty.' },
      { title: 'When reclaim becomes work', text: 'When memory runs low, the kernel frees some pages. This is reclaim. A clean file page can simply be dropped, because the file still has the data. A dirty file page has unsaved changes and must be written back first. An anonymous page has no file, so it can leave memory only if there is swap space, an area of storage set aside for this.\n\nReclaim becomes a problem when the pages being evicted are still needed. The system then spends its time moving the same pages out and back in, which is called thrashing. Look for swap traffic that continues in both directions, work that stalls, and less useful output. Swap that is merely occupied may be left over from an earlier event.\n\nIf the kernel cannot find enough memory, an out-of-memory (OOM) event can follow, and a process may be killed. The limit that ran out may be the whole host’s or one service’s own. A report that a process was killed does not tell you which. A supervisor may also have stopped it.' },
    ],
    examples: [{ title: 'Compare two gateways at the same free memory', text: 'Both hosts report 96 MiB free. A reports 2.2 GiB available, zero swap traffic and stable throughput. B reports 110 MiB available, sustained swap reads and long stalls. Reclaimable cache explains the room in A. B warrants memory pressure investigation. If the daemon, the service’s background process, died on A, inspect the service’s own memory usage, ceiling and OOM event counters before drawing a host-wide conclusion.' }],
    applications: `On Linux, run \`free -h\`, \`grep -E "^(MemFree|MemAvailable|SwapFree):" /proc/meminfo\` and \`vmstat 1 3\`. For vmstat, compare the later interval reports. Read \`/proc/self/smaps_rollup\` with a program of your own if it is available, or use the worked sizes.

Without a Linux environment, read this synthetic transcript of gateway A. Each line is explained below it. Real output varies by version and host.

~~~text
$ free -h
               total        used        free      shared  buff/cache   available
Mem:           3.8Gi       1.6Gi        96Mi        12Mi       2.1Gi       2.2Gi
Swap:          2.0Gi          0B       2.0Gi

$ vmstat 1 3
procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 1  0      0  98304  41200 2180000    0    0    12     8  210  400  4  1 95  0  0
 0  0      0  98100  41200 2180100    0    0     0     0  190  380  3  1 96  0  0
 0  0      0  97980  41200 2180200    0    0     0    16  200  390  3  1 96  0  0
~~~

In \`free\`, the \`free\` column is 96 MiB but \`available\` is 2.2 GiB because most of the 2.1 GiB \`buff/cache\` can be reclaimed. In \`vmstat\`, memory columns are in KiB, so 98,304 is 96 MiB. The first report averages since boot, so read the second and third lines. The swap-in (\`si\`) and swap-out (\`so\`) columns are 0, so there is no swap traffic.`,
    questions: [
      { prompt: 'Each of two workers has 50 MiB of private resident pages. They share the same additional 100 MiB of resident pages. What is the resident set size of each worker?', answer: 'RSS counts all resident pages mapped by the worker. Each has 50 + 100 = 150 MiB.' },
      { prompt: 'Each of two workers has 50 MiB of private resident pages. They share the same additional 100 MiB of resident pages. What is the proportional set size of each worker?', answer: 'Split shared pages between their two mappings. Each contributes 50 + 100/2 = 100 MiB PSS, for 200 MiB physical memory total in the model.' },
      { prompt: 'Can you infer current thrashing from 1 GiB of swap in use?', answer: 'Use interval swap and stall evidence before attributing the slowdown to current reclaim. Historical swap occupancy can remain even on a healthy host.' },
    ],
    sources: [manual('free', 1), manual('proc_pid_smaps', 5), manual('vmstat', 8), upstream('The /proc Filesystem', 'filesystems/proc'), upstream('Control Group v2 · Memory interface', 'admin-guide/cgroup-v2')],
  },
];
