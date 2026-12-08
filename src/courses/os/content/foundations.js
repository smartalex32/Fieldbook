import { chapter, manual, upstream, unitManual } from './sources.js';

export const boundaries = [
  {
    id: 'os-abstractions-user-kernel',
    figureAfter: 'A boundary the hardware enforces',
    title: 'What the operating system controls',
    summary: 'See how two programs share one computer and when they must ask the kernel to act for them.',
    minutes: 30,
    outcome: 'Classify an operation by where it executes and identify what protects the resource.',
    intuition: 'The Cascade Basin gateway runs a telemetry decoder and a maintenance console at once. The decoder should get time to compute and a place to write samples. A bug in its index calculation should stay inside the decoder.',
    concepts: [
      { title: 'The private machine every program sees', text: 'An operating system (OS) coordinates hardware and exposes abstractions, or simpler interfaces. A program sees its own stream of instructions, a private range of memory addresses, and named files. Behind those interfaces the OS allocates central processing unit (CPU) time, physical memory and storage across programs. Protection is the companion job. Sharing a disk would be unsafe if each program could issue arbitrary disk writes.' },
      { title: 'A boundary the hardware enforces', text: 'The kernel is the privileged core of the OS. CPU privilege levels control which instructions are legal. On x86-64, Linux ordinarily runs the kernel in ring 0 and applications in ring 3. Other processors use different names and arrangements. The processor works with fixed-size blocks of addresses called pages. A mapping connects a program’s page to memory and records which accesses it allows. The memory management unit (MMU) checks those permissions during address translation. A user-mode instruction can read an allowed address in its own mapping. It cannot change the active address map or directly access kernel memory.' },
      { title: 'An interface for handing work to the kernel', text: 'A system call is a controlled entry into the kernel. Linux first receives arguments, then checks whether the caller has access and performs the requested operation. A library function executes in the caller until it needs that boundary. Sorting an array and formatting a temperature can happen entirely in user space. A formatted output function may queue characters in user space and cross into the kernel only when it flushes them. An authorised application can also use a device mapping the kernel has established for it.' },
    ],
    examples: [{ title: 'Classify the gateway operations', text: 'Parse a sensor ID, compute a checksum, compare timestamps and format a decimal in user space. Opening a file, requesting input from a terminal, making a file synchronisation request and creating a new process each normally require a system call through the library interface. For buffered input, the boundary occurs when the library needs more bytes.' }],
    questions: [
      { prompt: 'A decoder touches an address with no valid mapping. What protects the rest of the gateway?', answer: 'Hardware checks the mapping and transfers control to the kernel. The kernel can resolve a valid demand for memory or reject the access, without granting the decoder access to other programs.' },
      { prompt: 'Why can one call to print a string have zero kernel entries at that point?', answer: 'A user-space library can buffer the characters and submit a later write. The source-language call and the kernel entry are separate events.' },
    ],
    takeaways: 'Follow the operation to the boundary where authority is needed. Library functions can combine local work with kernel requests.',
    sources: [chapter('Limited Direct Execution', 'cpu-mechanisms'), manual('syscalls', 2)],
  },
  {
    id: 'os-syscalls-boot-init',
    figureAfter: 'Entry and scheduling are different events',
    title: 'System calls and the Linux boot path',
    summary: 'Follow a program’s request to the kernel and see how Linux reaches its first service after power-on.',
    minutes: 40,
    prerequisites: ['os-abstractions-user-kernel'],
    intuition: 'On one gateway the firmware screen appears but the Linux login never does. On another, the login works and telemetry fails to open a spool file. The two failures occur at different layers.',
    concepts: [
      { title: 'From call site to return value', text: 'A library wrapper puts a call number and arguments into registers according to the architecture’s application binary interface (ABI), the agreement about how compiled software passes values. A controlled instruction such as x86-64 SYSCALL changes execution privilege and transfers to an entry point. The entry code saves the state needed for return and dispatches to the kernel handler. For read, the kernel looks up the process’s file descriptor, a small integer handle, and validates the user buffer as it accesses it. A read may block, return fewer bytes than requested, return zero at end of a regular file, or report an error. The wrapper commonly translates a negative error into a return of −1 and sets errno.' },
      { title: 'Entry and scheduling are different events', text: 'A system call is synchronous with the instruction stream. A hardware interrupt can arrive independently, for example when disk input finishes. A page fault is a synchronous exception caused by a memory access. All three enter the kernel, but a quick call can return to the same thread without choosing a different thread to run. A blocking read may instead leave that thread asleep and let the scheduler choose another.' },
      { title: 'From firmware to PID 1', text: 'On a typical Unified Extensible Firmware Interface (UEFI) system, firmware chooses a boot entry that launches a loader or a kernel with its own EFI stub. Linux initialises hardware and memory, and commonly runs early user space from an initial RAM filesystem, or initramfs, to discover and mount the real root filesystem. With an initramfs, its init program may hand off to the real init in the same process. The first user-space process has process identifier (PID) 1. A distribution using systemd has a service manager there. A board can use different firmware and a distribution can choose another init.' },
    ],
    examples: [{ title: 'Read a synthetic syscall trace', text: 'In a shortened Linux trace, openat(…, "sample.txt", O_RDONLY) = 3 obtains handle 3. read(3, "8\\n", 4096) = 2 returns 2 bytes. The subsequent read returning 0 confirms end of file. Neither the 4096-byte request nor the syscall count tells you how many physical disk operations occurred.' }],
    applications: 'On Linux, run the read-only command strace -e trace=openat,read,close -- ls -d . if strace is installed and tracing a child is permitted. The command traces only the ls child it launches. Startup library reads may appear before the directory argument is handled. Use the worked trace if tracing is disabled. Inspect uname -r and ps -p 1 -o comm= to record the kernel release and visible init name. Linux can give a group of processes its own numbering view, called a PID namespace. PID 1 in that view is its local init and may differ from the machine’s init.',
    questions: [
      { prompt: 'A boot log says the initramfs cannot find the root volume. Which transition failed?', answer: 'The kernel and early user space started. The failed transition is discovery or mounting of the real root volume before handoff to its service manager.' },
      { prompt: 'A read returns 2 for a request of 4,096 bytes. How many bytes may the program consume?', answer: 'Two bytes. The return value reports valid bytes for that call. Inspect a later result to distinguish end of file, more data and error.' },
    ],
    sources: [manual('read', 2), manual('strace', 1), upstream('Rootfs and initramfs', 'filesystems/ramfs-rootfs-initramfs'), upstream('EFI Boot Stub', 'admin-guide/efi-stub'), unitManual('bootup')],
  },
];

export const execution = [
  {
    id: 'os-processes-threads-lifecycle',
    illustration: false,
    title: 'Processes, threads and child lifetime',
    summary: 'Follow how a parent starts a worker, replaces its program and collects its exit status.',
    minutes: 40,
    prerequisites: ['os-syscalls-boot-init'],
    lab: 'process-tree',
    labPrompt: 'Wake the decoder, then let it exit. Select the gateway and collect the child’s status. Reset and simulate terminating the sleeping decoder from outside. Reset again, exit the gateway and locate the living decoder under PID 1.',
    labModelNote: 'This model has one thread per process and a single reaper. A real Linux subreaper or namespace init can adopt an orphan.',
    concepts: [
      { title: 'A process owns resources while a thread executes', text: 'A process owns the memory addresses a program can use and resources such as its open files. The threads in that process are the paths of execution that can use those resources. A thread carries an execution position, registers and its own stack of call frames. Threads in one process can act on the same objects, so coordination matters. Linux schedules tasks. Its clone interfaces let callers choose what tasks share, including memory and file tables, while applications typically create threads through the POSIX threads library. POSIX is the Portable Operating System Interface specification.' },
      { title: 'Fork copies the starting view and exec replaces it', text: 'A successful fork creates a new PID. The child sees return value zero and the parent sees the child’s PID. Both start from the calling point, with separate writable memory views. In a multithreaded parent, only the calling thread is duplicated. Until exec, the child of such a parent should restrict itself to async-signal-safe operations, which have defined behaviour in interrupted contexts. A successful exec replaces code, memory and program arguments in the existing PID. Inherited descriptors can survive unless marked close-on-exec. Prefer posix_spawn where its setup operations suffice.' },
      { title: 'Run, wait for work, then collect status', text: 'A ready thread could run when scheduled, a running thread owns a CPU, and a blocked thread is awaiting an event. Linux process displays commonly combine ready and running as R and show interruptible sleep as S. After exit, a zombie retains an identifier and status so its parent can collect the outcome via wait. A living child whose parent exits is an orphan. Linux can reparent it to the nearest living ancestor registered as a child subreaper, or to the relevant namespace init. A parent that repeatedly starts and ignores children can accumulate zombies.' },
    ],
    examples: [{ title: 'Collect a worker even after failure', text: 'The gateway forks worker PID 42 and the worker execs the decoder. When the decoder exits with status 3, it stops running but still appears as a zombie until collected. The gateway handles the child notification, calls waitpid in a loop until no more child exits are ready, and records the exit reason. One notification can cover multiple exits. Killing a zombie cannot collect its retained status.' }],
    questions: [
      { prompt: 'The decoder successfully execs. Which PID does the supervisor wait for?', answer: 'It still waits for the child PID returned by fork. Exec changes the program image in that process.' },
      { prompt: 'Trace gateway exit while its worker is still blocked on input.', answer: 'The live worker is reparented. It can remain blocked until input or another event occurs. The gateway itself may briefly retain an exit status until its own parent collects it.' },
    ],
    sources: [chapter('Process API', 'cpu-api'), manual('fork', 2), manual('execve', 2), manual('wait', 2), manual('clone', 2), { label: 'OS-02 · Linux man-pages · PR_SET_CHILD_SUBREAPER(2const)', url: 'https://man7.org/linux/man-pages/man2/PR_SET_CHILD_SUBREAPER.2const.html' }],
  },
  {
    id: 'os-cpu-scheduling-context-switch',
    illustration: false,
    title: 'CPU scheduling and context switches',
    summary: 'Measure how long a task waits to start and to finish when several tasks share a processor.',
    minutes: 45,
    prerequisites: ['os-processes-threads-lifecycle'],
    markdown: true,
    lab: 'cpu-scheduler',
    labPrompt: 'Compare FIFO, round-robin and EEVDF-style on the mixed workload. Set the round-robin quantum to 1 ms, then raise the switch cost and compare response and elapsed time.',
    labModelNote: 'This single-core simulator models finite CPU bursts and fixed-duration I/O sleeps. Its weighted service lag and virtual deadlines are simplified teaching rules.',
    concepts: [
      { title: 'The first service and the last service answer different questions', text: 'Response time measures arrival to first CPU service. Turnaround measures arrival to completion and includes waiting and blocking. A context switch saves one thread’s execution state and restores another’s. Its cost can include direct work and lost locality in caches or address translations. A thread waking from I/O needs to become runnable before it gets time on the CPU.' },
      { title: 'First come, then preemption, then learned priority', text: 'In a non-preemptive first-in first-out (FIFO) teaching policy, a long CPU burst can make short arrivals wait even when their work would finish quickly. Round-robin (RR) lets a task run for at most a quantum before returning it to the queue. Smaller quanta shorten many waits and increase switch opportunities. A multilevel feedback queue (MLFQ) instead adjusts priority using observed CPU consumption, often with periodic boosts to prevent starvation. These textbook policies help compare trade-offs. Linux also offers distinct real-time SCHED_FIFO and SCHED_RR policies with their own priority rules.' },
      { title: 'Eligibility and a virtual deadline', text: 'Linux began transitioning its fair scheduler from the Completely Fair Scheduler (CFS) to Earliest Eligible Virtual Deadline First (EEVDF) in 6.6. Among tasks ready to run, lag compares how much processor time a task is owed with how much it has received. A task can compete for the next slice when it is owed time or is even. The eligible task with earliest virtual deadline gets preference. A shorter requested slice can bring that deadline forward, while the weight affects the rate at which virtual time advances for a task. A virtual deadline orders fair-class service and provides no wall-clock guarantee. Actual Linux includes run queues per CPU, group scheduling and evolving sleep accounting.' },
    ],
    examples: [{ title: 'A short task waits behind a long one', text: 'Task A arrives at 0 ms and needs 8 ms. Task B arrives at 1 ms and needs 2 ms. With zero switch cost, FIFO first runs B at 8 ms, so its response is 7 ms and turnaround is 9 ms. With 2 ms round-robin, B runs from 2 to 4 ms, giving 1 ms response and 3 ms turnaround. With an extra 0.25 ms per task-to-task switch, B first runs at 2.25 ms. The extra 0.25 ms is waiting time, even though neither application did work in that interval.' }],
    questions: [
      { prompt: 'Which oversubscribed CPU change would you test if short polls wait behind long bursts?', answer: 'Test preemption with a shorter quantum in the model, then check response and switch overhead together. On a live Linux system also check CPU quota, concurrency and whether the class is the ordinary fair class.' },
      { prompt: 'A task arrives at 4 ms, first runs at 7 ms, and finishes at 15 ms. What is its response time?', answer: 'From arrival to first execution, (7 − 4) ms = 3 ms.' },
      { prompt: 'A task arrives at 4 ms, first runs at 7 ms, and finishes at 15 ms. What is its turnaround time?', answer: 'From arrival to completion, (15 − 4) ms = 11 ms.' },
    ],
    sources: [chapter('CPU Scheduling', 'cpu-sched'), chapter('Multi-level Feedback Queue', 'cpu-sched-mlfq'), upstream('EEVDF Scheduler', 'scheduler/sched-eevdf'), manual('sched', 7)],
  },
];
