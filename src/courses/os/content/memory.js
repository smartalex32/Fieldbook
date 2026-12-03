import { chapter, manual, upstream } from './sources.js';

export default [
  {
    id: 'os-virtual-memory-paging',
    title: 'Virtual addresses, page tables and the TLB',
    summary: 'Translate an address by hand and estimate the timing cost of a translation-cache miss.',
    minutes: 45,
    prerequisites: ['os-processes-threads-lifecycle'],
    markdown: true,
    lab: 'virtual-memory',
    labPrompt: 'Read 1024 twice, then read 2030. Compare the numbered pages, the unchanged offsets and which requests hit the translation cache.',
    labModelNote: 'The browser uses a one-level table and a 16-bit address. The timing estimate has an independent control for the number of walk levels.',
    concepts: [
      { title: 'A page number says where to look, an offset says how far in', text: 'Virtual memory lets each process use its own addresses. The memory management unit divides an address into a virtual page number (VPN) and an offset within that page. A physical frame is a page-sized region of physical memory. The page table maps virtual pages to frames and describes access permissions. With 4 KiB pages (4,096 bytes), the lower 12 bits are the offset. The same virtual address in two processes can translate to different frames.' },
      { title: 'Sparse maps and cached translations', text: 'A multi-level page table breaks a virtual page number into indices at each level. Unmapped regions can omit entire lower-level tables. Original x86-64 uses four levels for base pages and supporting systems can use five. Arm64 configurations also vary by address width and translation granule. A translation lookaside buffer (TLB) caches recently used translations and permissions. A TLB miss calls for a lookup, while a page fault requires handling an absent or incompatible mapping. Real CPUs can cache intermediate walks or terminate a walk early for large pages.' },
      { title: 'Price the walk in a serial timing model', text: 'With a valid resident page on every access, assume the TLB lookup always takes the same time and each walk level takes one memory access. The effective memory access time (EMAT) is\n\n$$T = t_{\\mathrm{TLB}} + t_{\\mathrm{mem}} + (1-h)k t_{\\mathrm{mem}}.$$\n\nHere $T$, $t_{\\mathrm{TLB}}$ and $t_{\\mathrm{mem}}$ are times in nanoseconds, $h$ is the dimensionless hit fraction, and $k$ is the number of walk levels. The final data access occurs on both paths. This model omits overlap, data caches, page-walk caches and faults.' },
    ],
    examples: [{ title: 'Translate with a 4 KiB page', text: 'A virtual address of 0x23A6 has virtual page 2 and offset 0x3A6. If page 2 maps to frame 7, the physical address is 0x7000 + 0x3A6 = 0x73A6. In the serial model with a 1 ns lookup, 80 ns access and four levels, a 98% hit rate gives 81 ns + 0.02 × 320 ns = 87.4 ns. At 85% it gives 81 ns + 0.15 × 320 ns = 129 ns.' }],
    questions: [
      { prompt: 'With 1 ns lookup, 80 ns memory and no TLB hits, what is the four-level model cost?', answer: '1 ns + 4 × 80 ns for the walk + 80 ns for data = 401 ns.' },
      { prompt: 'Does the first access after evicting a valid TLB entry always fault?', answer: 'It misses in the TLB and refills from the page table when the valid resident mapping is found. A fault requires a condition the walk and access cannot satisfy directly.' },
    ],
    sources: [chapter('Paging Introduction', 'vm-paging'), chapter('Translation-Lookaside Buffers', 'vm-tlbs'), chapter('Advanced Page Tables', 'vm-smalltables'), upstream('5-level paging', 'arch/x86/x86_64/5level-paging'), upstream('Memory Layout on AArch64 Linux', 'arch/arm64/memory')],
  },
  {
    id: 'os-page-faults-mmap-cow',
    title: 'Page faults, copy-on-write and mapped files',
    summary: 'Distinguish faults that need storage from faults resolved in memory, and predict which writes become visible.',
    minutes: 40,
    prerequisites: ['os-virtual-memory-paging'],
    lab: 'virtual-memory',
    labOptions: { forked: true },
    labPrompt: 'Read page 1 at 1024, then write it. Compare the parent frame and the child frame. Next read 5030 to model a cold file-backed page.',
    labModelNote: 'The simulator shows one child view. Real Linux may reuse an exclusively owned frame, and file readahead can change which accesses fault.',
    concepts: [
      { title: 'A fault is a request to resolve an access', text: 'A page fault transfers control to the kernel when the processor cannot complete a mapped access. The kernel may fill in a demand-zero page, establish a mapping to a page already cached, or load data from storage. Linux counts resolved faults that required input/output (I/O) as major and those resolved without it as minor. An access outside any valid range or a forbidden write may instead cause SIGSEGV, the segmentation-fault signal.' },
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
    title: 'Memory layout, pressure and out-of-memory events',
    summary: 'Separate virtual size, resident memory and reclaimable cache, then use interval evidence to diagnose pressure.',
    minutes: 40,
    prerequisites: ['os-page-faults-mmap-cow'],
    concepts: [
      { title: 'Virtual address regions have different owners', text: 'Executable code and library mappings hold program instructions and data. A thread’s stack holds active call frames, including return context and many local values. The heap is storage managed by an allocator for allocations whose lifetime need not follow a call. Linux allocators may extend a heap region or make separate anonymous mappings. Anonymous memory has no ordinary file backing. Virtual size (VSZ) counts mapped virtual space. Resident set size (RSS) counts pages resident in physical memory for the process. Proportional set size (PSS) apportions each shared resident page by its number of mappings.' },
      { title: 'Free and available report different quantities', text: 'Linux uses otherwise idle memory for the page cache, which holds recently used file data. The free column from free -h reports MemFree, or unused memory. Current procps reports used as total minus available. Available estimates how much memory may be available for new applications without swapping, factoring in reclaimable cache and kernel reserves. The estimate is for the scope of /proc/meminfo and is not a service’s allocation budget. Limited cgroups can experience memory pressure even when the host has ample available memory.' },
      { title: 'When reclaim becomes work', text: 'Reclaim can discard clean file pages and write back dirty ones. With swap configured it can move some anonymous pages to swap backing. Swap usage left over from a past event alone shows little about current pressure. Repeated eviction and rereading of active pages is thrashing. Look for sustained swap-in/out, stalls and reduced useful throughput. An out-of-memory (OOM) event can occur when the kernel cannot meet an allocation within its applicable memory domain. A process termination report alone does not identify whether a host OOM, cgroup OOM or supervisor action happened.' },
    ],
    examples: [{ title: 'Compare two gateways at the same free memory', text: 'Both hosts report 96 MiB free. A reports 2.2 GiB available, zero swap traffic and stable throughput. B reports 110 MiB available, sustained swap reads and long stalls. Reclaimable cache explains the room in A. B warrants memory pressure investigation. If the daemon died on A, inspect the service’s own memory usage, ceiling and OOM event counters before drawing a host-wide conclusion.' }],
    applications: 'On Linux, run free -h, grep -E "^(MemFree|MemAvailable|SwapFree):" /proc/meminfo and vmstat 1 3. For vmstat, compare the later interval reports. Read /proc/self/smaps_rollup with a program of your own if it is available, or use the worked sizes.',
    questions: [
      { prompt: 'Two workers each have 50 MiB private and share the same 100 MiB of resident pages. Compare their RSS and PSS.', answer: 'Each RSS is 50 + 100 = 150 MiB. Each PSS is 50 + 100/2 = 100 MiB. Adding PSS gives the 200 MiB of modeled physical pages.' },
      { prompt: 'Can you infer current thrashing from 1 GiB of swap in use?', answer: 'Use interval swap and stall evidence before attributing the slowdown to current reclaim. Historical swap occupancy can remain even on a healthy host.' },
    ],
    sources: [manual('free', 1), manual('proc_pid_smaps', 5), manual('vmstat', 8), upstream('The /proc Filesystem', 'filesystems/proc'), upstream('Control Group v2 · Memory interface', 'admin-guide/cgroup-v2')],
  },
];
