import { chapter, manual, upstream } from './sources.js';

export default [
  {
    id: 'os-virtual-memory-paging',
    illustration: false,
    title: 'Virtual addresses, page tables and the TLB',
    summary: 'Follow an address through a page table and see why remembering recent translations saves time.',
    minutes: 60,
    prerequisites: ['os-processes-threads-lifecycle'],
    markdown: true,
    lab: 'virtual-memory',
    labPrompt: 'Read 1024 twice, then read 2030. Compare the numbered pages, the unchanged offsets and which requests hit the translation cache.',
    labModelNote: 'The browser uses a one-level table and a 16-bit address. The timing estimate has an independent control for the number of walk levels.',
    concepts: [
      { title: 'A page number says where to look, an offset says how far in', text: 'Virtual memory gives each process its own view of addresses. Two processes can both use address 0x23A6 while the hardware connects those addresses to different physical memory. The memory management unit divides an address into a virtual page number (VPN) and an offset within that page. A physical frame is a page-sized region of physical memory. The page table maps virtual pages to frames and describes access permissions. With 4 KiB pages (4,096 bytes), the lower 12 bits are the offset. The same virtual address in two processes can translate to different frames.' },
      { title: 'Derive the offset width and split an address', text: `The offset must be able to name every byte inside one page. A page of 4,096 bytes is 2 to the power 12, so 12 bits are needed for the offset and the remaining high bits name the page. This lesson’s lab uses 16-bit addresses, so the page number has 16 − 12 = 4 bits and can name 16 pages. A hexadecimal digit (0x prefix) stands for four bits, so the three low digits of an address are the offset and the top digit is the page number.

Here is the address 0x23A6 with each field marked.

~~~text
bit         15 14 13 12 | 11 10  9  8  7  6  5  4  3  2  1  0
value        0  0  1  0 |  0  0  1  1  1  0  1  0  0  1  1  0
field        page number (VPN) = 2     |  offset = 0x3A6
hex digit        2      |     3        |     A        |    6
~~~

Page 2 and offset 0x3A6 (934 bytes into the page). A smaller page of 1,024 bytes would need 10 offset bits, so the same 16-bit address would carry a 6-bit page number and 0x23A6 would split differently.` },
      { title: 'Sparse maps and cached translations', text: 'A multi-level page table breaks a virtual page number into indices at each level. Unmapped regions can omit entire lower-level tables. Original x86-64 uses four levels for base pages and supporting systems can use five. Arm64 configurations also vary by address width and translation granule. A translation lookaside buffer (TLB) caches recently used translations and permissions. A TLB miss calls for a lookup, while a page fault requires handling an absent or incompatible mapping. Real CPUs can cache intermediate walks or terminate a walk early for large pages.' },
      { title: 'Compare a hit, a miss with a present page and a page fault', text: `Use the lab’s mappings: page 2 is in frame 6, page 3 is in frame 7 and page 4 is a valid anonymous page with no frame yet. Frame numbers name page-sized slots of physical memory. Trace three reads. Assume page 2 is already cached in the TLB.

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
    illustration: false,
    title: 'Page faults, copy-on-write and mapped files',
    summary: 'See why a missing address mapping may need either a trip to storage or a quick change in memory.',
    minutes: 40,
    prerequisites: ['os-virtual-memory-paging'],
    lab: 'virtual-memory',
    labOptions: { forked: true },
    labPrompt: 'Read page 1 at 1024, then write it. Compare the parent frame and the child frame. Next read 5030 to model a cold file-backed page.',
    labModelNote: 'The simulator shows one child view. Real Linux may reuse an exclusively owned frame, and file readahead can change which accesses fault.',
    concepts: [
      { title: 'A fault is a request to resolve an access', text: 'A page fault is a signal to the kernel that the processor cannot finish a memory access using its current mapping. The kernel may be able to supply or change the mapping and let the instruction continue. The kernel may fill in a demand-zero page, establish a mapping to a page already cached, or load data from storage. Linux counts resolved faults that required input/output (I/O) as major and those resolved without it as minor. An access outside any valid range or a forbidden write may instead cause SIGSEGV, the segmentation-fault signal.' },
      { title: 'Fork delays copying data', text: 'Copy-on-write (CoW) lets parent and child reference physical data together while maintaining private memory views. The kernel arranges for a store to a shared private page to fault. Where sharing still exists, it allocates a new frame, copies the data and makes the writer’s mapping writable. Translation caches must respect that updated mapping. Fork still incurs task setup and address-space bookkeeping, including page table work. With 10 GiB mapped in a process, the private data need not all be copied immediately, and dirtying most of it later can still consume gigabytes.' },
      { title: 'Mapped files trade explicit reads for address access', text: 'Linux mmap can map a file into a virtual range. On first access the file contents may already be cached, or a fault can wait for I/O. A writable MAP_SHARED mapping can expose changes to other mappings and the file, subject to coordination and synchronisation. A MAP_PRIVATE write stays in a private copy. Visibility is separate from crash durability. Use the correct synchronisation interface and handle errors. Access beyond the underlying file’s end can raise SIGBUS, including when another process truncates a mapped file.' },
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
    markdown: true,
    title: 'Memory layout, pressure and out-of-memory events',
    summary: 'Use memory and timing records to tell healthy caching from a system running short of working memory.',
    minutes: 50,
    prerequisites: ['os-page-faults-mmap-cow'],
    concepts: [
      { title: 'Virtual address regions have different owners', text: 'Executable code and library mappings hold program instructions and data. A thread’s stack holds active call frames, including return context and many local values. The heap is storage managed by an allocator for allocations whose lifetime need not follow a call. Linux allocators may extend a heap region or make separate anonymous mappings. Anonymous memory has no ordinary file backing. Virtual size (VSZ) counts mapped virtual space. Resident set size (RSS) counts pages resident in physical memory for the process. Proportional set size (PSS) apportions each shared resident page by its number of mappings.' },
      { title: 'Free and available report different quantities', text: 'Linux uses otherwise idle memory for the page cache, which holds recently used file data. The free column from free -h reports MemFree, or unused memory. Current procps reports used as total minus available. Available estimates how much memory may be available for new applications without swapping, factoring in reclaimable cache and kernel reserves. The estimate is for the scope of /proc/meminfo and is not a service’s allocation budget. Limited cgroups can experience memory pressure even when the host has ample available memory.' },
      { title: 'When reclaim becomes work', text: 'Reclaim can discard clean file pages and write back dirty ones. With swap configured it can move some anonymous pages to swap backing. Swap usage left over from a past event alone shows little about current pressure. Repeated eviction and rereading of active pages is thrashing. Look for sustained swap-in/out, stalls and reduced useful throughput. An out-of-memory (OOM) event can occur when the kernel cannot meet an allocation within its applicable memory domain. A process termination report alone does not identify whether a host OOM, cgroup OOM or supervisor action happened.' },
    ],
    examples: [{ title: 'Compare two gateways at the same free memory', text: 'Both hosts report 96 MiB free. A reports 2.2 GiB available, zero swap traffic and stable throughput. B reports 110 MiB available, sustained swap reads and long stalls. Reclaimable cache explains the room in A. B warrants memory pressure investigation. If the daemon died on A, inspect the service’s own memory usage, ceiling and OOM event counters before drawing a host-wide conclusion.' }],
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
