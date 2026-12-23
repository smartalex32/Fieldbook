import { chapter, manual, upstream, unitManual } from './sources.js';

export const boundaries = [
  {
    id: 'os-abstractions-user-kernel',
    figureAfter: 'A boundary the hardware enforces',
    title: 'What the operating system controls',
    summary: 'See how two programs share one computer and when they must ask the kernel to act for them.',
    minutes: 30,
    outcome: 'Classify an operation by where it executes and identify what protects the resource.',
    markdown: true,
    intuition: 'Think of a shared workshop with one set of machines and a manager who holds the keys. People do their own work at their own benches. When someone needs a locked machine, they hand the manager a request.\n\nThe Cascade Basin gateway is a small computer at a field station. It runs a telemetry decoder, which turns raw sensor messages into readings, and a maintenance console at once. The decoder should get time to compute and a place to write samples. A bug in its index calculation should stay inside the decoder.',
    conceptFigures: {
      'The private machine every program sees': 'shared-machine',
      'An interface for handing work to the kernel': 'library-buffer',
    },
    concepts: [
      { title: 'The private machine every program sees', text: 'An operating system (OS) sits between programs and hardware. It shares one computer among many programs and gives each one a simpler machine to work with. A program sees its own stream of instructions, a private range of memory addresses, and named files.\n\nBehind that simple view, the OS decides which program uses the central processing unit (CPU), which parts of physical memory each program gets, and where its files sit on storage. These simpler views are called abstractions.\n\nProtection is the companion job. Sharing a disk would be unsafe if every program could write anywhere on it.' },
      { title: 'A boundary the hardware enforces', text: 'The kernel is the part of the OS that is trusted with full control. Ordinary programs run with fewer rights. The processor itself enforces the difference: it has privilege levels, and the current level decides which instructions are legal. On x86-64 processors, Linux ordinarily runs the kernel in the most privileged level, ring 0, and applications in the least privileged, ring 3. Other processors use different names and arrangements.\n\nMemory is protected in fixed-size blocks called pages. For each page a program can use, a mapping records where the page really is in memory and whether the program may read it, write it or run it as code. A part of the processor called the memory management unit (MMU) checks every access against these mappings.\n\nSo a program can freely read an address in its own allowed pages. It cannot change the mappings itself, and it cannot reach the kernel’s memory.' },
      { title: 'An interface for handing work to the kernel', text: 'A system call is a program’s controlled way into the kernel. The program supplies a request and its details. The kernel checks whether the caller is allowed, does the work, and returns a result.\n\nMost code never needs this. Sorting an array or formatting a temperature happens entirely in user space, meaning in the program with its ordinary rights. A library is ready-made code that a program uses, and it also runs in user space. A library function that prints text may collect characters in the program’s own memory and make one system call later to hand them over together.\n\nThere is one useful exception. The kernel can set up a mapping that lets an authorised program use part of a device’s memory directly, without a system call for each access.' },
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
    markdown: true,
    intuition: 'Starting a computer is like a relay race. Each runner knows just enough to find the next one and hand over the baton. Knowing who held it last tells you where the race stopped.\n\nOn one gateway the firmware screen appears but the Linux login never does. On another, the login works, but the telemetry program fails to open its spool, the file where readings wait to be sent. The first failure is in the relay. The second is in an ordinary request to a kernel that is already running.',
    conceptFigures: {
      'From call site to return value': ['syscall-registers', 'syscall-round-trip'],
      'Entry and scheduling are different events': 'kernel-entries',
      'From firmware to PID 1': 'boot-path',
    },
    concepts: [
      { title: 'From call site to return value', text: 'Suppose a program asks to read a file. It calls a small library function known as a wrapper. The wrapper puts a call number and the arguments into registers, the processor’s own tiny storage slots. Which register holds what is fixed by the application binary interface (ABI), the agreement about how compiled software passes values.\n\nA special instruction, SYSCALL on x86-64, then raises the privilege level and jumps to one fixed entry point in the kernel. The kernel saves what it needs to return later and runs the right handler. For a read, it looks up the file descriptor (FD), a small number that stands for a file the program has opened. It also checks the program’s buffer, the piece of memory that will receive the bytes.\n\nA read may wait, return fewer bytes than requested, return zero at the end of a regular file, or report an error. On an error the wrapper commonly returns −1 and stores the reason in a variable called errno.' },
      { title: 'Entry and scheduling are different events', text: 'There are three common ways into the kernel. A system call is a deliberate request. A page fault is raised when an instruction touches memory that is not ready or not allowed. Both are caused by the running program, so they are called synchronous. A hardware interrupt is different: a device raises it at any moment, for example when a disk has finished reading.\n\nEntering the kernel does not mean that another program takes over. A thread is one path of execution through a program. A quick call can return straight to the same thread. A read that has to wait may put its thread to sleep instead, and then the scheduler, the part of the kernel that shares out CPU time, picks another thread.' },
      { title: 'From firmware to PID 1', text: 'Firmware is the software built into the machine. On a typical Unified Extensible Firmware Interface (UEFI) system, it chooses a boot entry and starts either a boot loader or a kernel that can be started directly.\n\nLinux then sets up the hardware and memory. It often begins with a small temporary filesystem held in memory, the initial RAM filesystem or initramfs. The programs in it find the real root filesystem, which holds the installed system, and attach it. Attaching a filesystem is called mounting. The temporary init program can then hand over to the real one while keeping the same process.\n\nThe first ordinary process has process identifier (PID) 1. Its general name is init. On many Linux distributions it is systemd, a service manager that starts everything else. A small board may use different firmware, and a distribution can choose another init.' },
    ],
    examples: [{ title: 'Read a synthetic syscall trace', text: 'In a shortened Linux trace, openat(…, "sample.txt", O_RDONLY) = 3 opens the file read-only, which is what O_RDONLY means, and obtains handle 3. read(3, "8\\n", 4096) = 2 returns 2 bytes. The subsequent read returning 0 confirms end of file. Neither the 4096-byte request nor the syscall count tells you how many physical disk operations occurred.' }],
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
    title: 'Processes, threads and child lifetime',
    summary: 'Follow how a parent starts a worker, replaces its program and collects its exit status.',
    minutes: 40,
    prerequisites: ['os-syscalls-boot-init'],
    lab: 'process-tree',
    labPrompt: 'Wake the decoder, then let it exit. Select the gateway and collect the child’s status. Reset and simulate terminating the sleeping decoder from outside. Reset again, exit the gateway and locate the living decoder under PID 1.',
    labModelNote: 'This model has one thread per process and a single reaper. A real Linux subreaper or namespace init can adopt an orphan.',
    markdown: true,
    intuition: 'A process is like a rented workshop, with its own space, tools and address. Threads are the people working inside. They share the tools, but each person keeps track of their own task.\n\nThe gateway, itself a process, starts a second one to decode samples. It must know when that worker finishes and whether it succeeded.',
    conceptFigures: {
      'A process owns resources while a thread executes': 'process-and-threads',
      'Fork copies the starting view and exec replaces it': 'fork-and-exec',
      'Run, wait for work, then collect status': 'process-states',
    },
    concepts: [
      { title: 'A process owns resources while a thread executes', text: 'A process is a running program together with what it owns: its memory addresses, its open files and other resources. A thread is one path of execution inside a process. Every process has at least one.\n\nEach thread has its own position in the code, its own register values and its own stack. The stack records which function called which, along with their local values. Everything else in the process is shared, so two threads can change the same data. They must take turns when that matters.\n\nThe Linux kernel calls each thread a task and shares CPU time among tasks. Its clone system calls let the caller choose what a new task shares. Applications usually create threads through a standard library instead, called POSIX threads. POSIX is the Portable Operating System Interface, a standard shared by many operating systems.' },
      { title: 'Fork copies the starting view and exec replaces it', text: 'Linux often starts a program in two steps. Fork makes a new process, the child, that begins as a near copy of the caller, the parent. Both continue from the same point. Fork returns zero in the child and the child’s PID in the parent, which is how each knows its role. Later writes by one do not change the other’s private memory.\n\nExec then replaces the program inside the child. Its code, memory and arguments change, but its PID stays the same. Open file descriptors survive too, unless they are marked close-on-exec.\n\nFork copies only the thread that called it. If the parent had several threads, the child should do very little before exec, because another thread may have been halfway through changing shared data. It should use only functions documented as async-signal-safe, meaning safe to call when other code was interrupted midway. Where its setup options are enough, the single call posix_spawn is a simpler choice.' },
      { title: 'Run, wait for work, then collect status', text: 'A ready thread could run but has no CPU yet. A running thread has one. A blocked thread is waiting for an event, such as input. Linux tools usually show both ready and running as R, and an ordinary sleep as S.\n\nWhen a process exits, the kernel keeps its PID and exit status until the parent collects them with wait. In between, the process is called a zombie. It runs no code. A parent that keeps starting children and never collects them slowly fills the process table with zombies.\n\nAn orphan is the opposite case: the child is alive but its parent has gone. Linux gives the orphan a new parent. That is usually PID 1, or a nearer ancestor that has registered for the job, called a child subreaper.' },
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
    title: 'CPU scheduling and context switches',
    summary: 'Measure how long a task waits to start and to finish when several tasks share a processor.',
    minutes: 45,
    prerequisites: ['os-processes-threads-lifecycle'],
    lab: 'cpu-scheduler',
    labPrompt: 'At 3 ms, Poll and Spool are stuck behind Compute. Step forward to see when they run. Switch to round-robin and compare Poll’s response time. Then set the quantum to 1 ms, raise the switch cost, and see what the extra switches cost.',
    labModelNote: 'This single-core simulator models finite CPU bursts and fixed-duration I/O sleeps. Its weighted service lag and virtual deadlines are simplified teaching rules.',
    markdown: true,
    intuition: 'Picture one shop counter. A customer with a full trolley can hold up someone buying a single stamp. Letting people take short turns gets the stamp sold quickly, but every change of customer costs a moment too.\n\nThe gateway faces the same choice. A long calculation and a short check of a sensor both need the processor.',
    conceptFigures: {
      'The first service and the last service answer different questions': ['response-and-turnaround', 'context-switch'],
      'First come, then preemption, then learned priority': ['turn-taking', 'feedback-queues'],
      'Eligibility and a virtual deadline': 'virtual-deadline',
    },
    concepts: [
      { title: 'The first service and the last service answer different questions', text: 'Two measurements describe how long a task waited. Response time runs from arrival until the task first gets the CPU. Turnaround time runs from arrival until it finishes, and it includes all the waiting in between.\n\nWhen the CPU changes from one thread to another, the kernel saves the first thread’s registers and position and loads the second’s. This is a context switch. It takes a little time directly. It can also slow the next thread at first, because the processor’s fast memory still holds the previous thread’s data.\n\nA thread that wakes after waiting for input/output (I/O), such as a disk read, does not run at once. It becomes ready and joins the others competing for the CPU.' },
      { title: 'First come, then preemption, then learned priority', text: 'The simplest policy is first-in first-out (FIFO): each task keeps the CPU until it finishes or waits. One long task can then hold up many short ones.\n\nRound-robin (RR) lets a task run for at most a fixed slice of time, called the quantum. If the task still has work left, the CPU is taken away and the task goes to the back of the queue. Taking the CPU away is called preemption. Shorter slices reduce many waits, but they cause more switches.\n\nA multilevel feedback queue (MLFQ) learns from behaviour. New tasks start in a high-priority queue. A task that keeps using its full slice moves down. An occasional boost lifts everyone back up, so that long tasks are not left waiting forever.\n\nThese are textbook policies for comparing trade-offs. Linux also has real-time policies named SCHED_FIFO and SCHED_RR, which add their own priority rules.' },
      { title: 'Eligibility and a virtual deadline', text: 'For ordinary tasks, Linux aims to share the CPU fairly. It long used the Completely Fair Scheduler (CFS). Version 6.6 began moving to a rule called Earliest Eligible Virtual Deadline First (EEVDF), which asks two questions.\n\n**Who is owed time?** A task’s lag compares the CPU time it should have had with the time it received. A task is eligible when its lag is zero or positive, meaning it is even or still owed.\n\n**Which eligible task should go first?** Each task asks for a slice and gets a virtual deadline. The earliest deadline wins. Asking for a shorter slice brings the deadline forward, and a larger weight gives a task a larger share.\n\nA virtual deadline only decides the order. It does not promise that work finishes by a certain clock time. Real Linux also keeps a separate queue for each CPU, can schedule tasks in groups, and keeps changing how it treats tasks that sleep.' },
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
