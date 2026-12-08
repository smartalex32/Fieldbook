import { chapter, manual, upstream } from './sources.js';

export const storage = [
  {
    id: 'os-filesystems-inodes-fds',
    illustration: false,
    title: 'Paths, inodes and open file descriptions',
    summary: 'Follow a name or open handle to the file it refers to and see when deleting the name actually frees space.',
    minutes: 45,
    prerequisites: ['os-syscalls-boot-init'],
    markdown: true,
    lab: 'inode-links',
    labPrompt: 'Open spool, add a hard link, then unlink both names. Observe zero hard links and the still-open inode. Close the selected descriptor and check when the inode disappears.',
    labModelNote: 'The model uses one mount and one process and omits memory mappings. Real filesystems can retain storage for additional reasons, including open mappings and snapshots.',
    concepts: [
      { title: 'A directory name leads to a file object', text: 'A filesystem stores file contents and facts about them, such as length and permissions. A name in a directory helps you find the file. A program that already has it open can keep using its handle even if the name changes. Linux’s Virtual File System (VFS) supplies a common interface across filesystem implementations. During path lookup, the kernel resolves each component with the current directory and mount context. A directory entry associates a name with an inode. The VFS dentry represents a name in that lookup and can cache even an unsuccessful lookup. An inode represents the file object with its ownership, mode and other metadata. Multiple hard links on one filesystem name the same inode. A symbolic link is its own file containing a path, which may become dangling.' },
      { title: 'Opening a name creates a separate reference', text: 'An open file description (OFD) stores the open’s current offset and status flags. A file descriptor (FD) is the per-process integer entry referring to the description. Two independent opens of the same file give two descriptions with separate offsets. Duplication with dup or inheritance after fork can share a description and its offset. Closing one duplicate does not invalidate the other. Close-on-exec is a descriptor flag that prevents inheriting an unintended handle across program replacement.' },
      { title: 'Unlink affects names first', text: 'Unlink removes one directory name and reduces the hard-link count for the object. When the last name is removed, new path lookups through those names fail, yet already open descriptions can still reach the file. In the simple local model, storage is reclaimed when the final link is gone and the last open reference goes away. Log rotation therefore needs a cooperative close or reopen in the writer. A directory listing measures visible names, while filesystem usage includes blocks held by open deleted files.' },
    ],
    examples: [{ title: 'Rotate a spool without losing the live writer', text: 'The gateway holds FD 3 to inode 71. The operator renames spool to archived and creates a new spool at inode 72. FD 3 still writes to inode 71. Have the gateway reopen the configured spool, confirm the new inode while both are present, and close the old descriptor before expecting deletion of archived to release its space.' }],
    applications: 'Try this in a new private directory. The fixed names are used only after changing to that directory. The final line closes the remaining handle before removing the empty directory.\n\n```sh\n(\n  work=$(mktemp -d) || exit 1\n  dir=$PWD\n  cd "$work" || exit 1\n  printf "%s\\n" sample > spool || exit 1\n  ln spool copy && ls -li spool copy || exit 1\n  exec 3< spool\n  rm spool copy || exit 1\n  cat <&3\n  exec 3<&-\n  cd "$dir" && rmdir "$work"\n)\n```',
    questions: [
      { prompt: 'A 4 GiB file has zero hard links and two descriptors sharing the same open description. What happens when one descriptor closes?', answer: 'The remaining descriptor keeps the description alive. In the single-mount model, the 4 GiB can be released after the final reference closes, subject to allocation details.' },
      { prompt: 'Why can a symlink work again after a vanished target name is recreated?', answer: 'It stores the target pathname. A later successful resolution can land on an entirely new inode.' },
    ],
    sources: [chapter('Files and Directories', 'file-intro'), upstream('Overview of the Linux VFS', 'filesystems/vfs'), manual('open', 2), manual('unlink', 2), manual('dup', 2), manual('symlink', 7)],
  },
  {
    id: 'os-buffered-io-page-cache',
    figureAfter: 'Synchronise the file and the name',
    title: 'Buffered I/O, writeback and durable publication',
    summary: 'Follow accepted bytes from a program to storage and plan an update that can survive a power loss.',
    minutes: 35,
    prerequisites: ['os-filesystems-inodes-fds', 'os-heap-stack-swap-oom'],
    concepts: [
      { title: 'A successful write answers a specific question', text: 'A program’s standard input and output library, stdio, can keep bytes in a buffer. Flushing that buffer hands the bytes to the kernel or reports failure. A later step determines when the data is durable. With normal buffered file I/O, the kernel can accept a write into the page cache, mark pages dirty, and write them back later. Another reader may observe these bytes while they are still dirty. Successful buffering, visibility across processes, and survival of a power loss are three separate milestones.' },
      { title: 'Synchronise the file and the name', text: 'On a local filesystem that supports the required operations, fsync on the file requests synchronisation of data and associated metadata. The directory entry may need its own fsync. For atomic replacement, write a temporary file in the target directory, check for short writes, flush library buffers, sync the file, and close it with errors handled. Rename it over the destination on the same filesystem, then fsync the containing directory. If the final sync fails, the rename may already be visible and the persistent outcome is uncertain. Design recovery to inspect both state and errors.' },
      { title: 'Direct I/O changes caching, not the contract', text: 'Linux O_DIRECT can minimise page-cache effects for supported filesystems, with alignment and behaviour depending on the filesystem, device and kernel. It does not by itself supply the durability guarantees of O_SYNC. Mixing buffered and direct access to overlapping bytes complicates coherence and performance comparisons. Device caches, filesystem semantics and virtual storage can affect the result even when the application uses the right interfaces.' },
    ],
    examples: [{ title: 'Publish a 40 KiB gateway checkpoint', text: 'A naive implementation truncates the current file before writing, so a system crash can leave an empty or partial record. Write a sibling temporary file and validate its contents, fsync it, then rename it into place and fsync the directory. Readers that open around the rename see one complete version. Test crash recovery on disposable storage or reason through recorded crash points without modifying a live filesystem.' }],
    questions: [
      { prompt: 'A file has been successfully renamed over its previous location, but the parent directory has yet to be synced. What can a normal new reader see?', answer: 'The reader can see the replacement through the renamed path after rename succeeds.' },
      { prompt: 'A file has been successfully renamed over its previous location, but the parent directory has yet to be synced. What evidence remains for the durability claim?', answer: 'The exercise requires a successful directory sync and its stated storage assumptions for the replacement to be durable through a crash.' },
      { prompt: 'A library flush succeeded. What additional evidence is needed before reporting a durable commit?', answer: 'Check the file synchronisation result and, when publishing a new name, the containing directory synchronisation result. Capture failure and recovery behaviour.' },
    ],
    sources: [chapter('Crash Consistency', 'file-journaling'), manual('fflush', 3), manual('fsync', 2), manual('open', 2), manual('rename', 2)],
  },
  {
    id: 'os-devices-drivers-interrupts',
    figureAfter: 'Hardware can work while the task sleeps',
    title: 'Devices, drivers and interrupt handling',
    summary: 'Follow a read until the hardware has finished and the waiting task is ready to run again.',
    minutes: 35,
    prerequisites: ['os-filesystems-inodes-fds', 'os-syscalls-boot-init'],
    concepts: [
      { title: 'A driver translates the generic request', text: 'A driver coordinates a device’s registers, buffers, state and errors behind an OS interface. A Linux device node identifies a device type and instance, commonly by major and minor numbers. A character device such as /dev/tty exposes terminal operations. A block device such as /dev/nvme0n1 serves addressed storage blocks and can support a filesystem above it. The interface category is about semantics. A character device can also buffer data and transfer many bytes at once.' },
      { title: 'Hardware can work while the task sleeps', text: 'A request can queue to a storage driver. With direct memory access (DMA), a device can transfer between its interface and permitted buffers without the CPU moving each byte. The device signals completion through an interrupt request (IRQ), or a driver polls for it. A fast handler acknowledges the interrupt and hands off work that can be deferred. Linux can use threaded interrupt handling, softirqs for deferred work still in restricted context, or workqueues whose workers execute in process context. The correct choice depends on what may block.' },
      { title: 'Separate wakeup from execution', text: 'Completion releases the right waiter after data and result are ready. That waiter becomes runnable. It may wait in a scheduler queue before running. High hardware interrupt counts can mean useful work, and low counts with high latency can occur under interrupt coalescing or polling. Compare latency, interrupt deltas and workload before deciding which component is slow.' },
    ],
    examples: [{ title: 'Separate device and scheduling delay', text: 'A read submits at 0 ms. The device signals at 3 ms and the driver wakes the task at 4 ms. The task runs at 9 ms. The final 5 ms is runnable waiting in this trace. Replacing a 3 ms device with a 2 ms one cannot by itself remove that scheduling delay.' }],
    applications: 'Use ls -l /dev/tty and, where readable, read /proc/interrupts to inspect node type and interrupt counts. Keep the inspection to metadata and counters. Device names and /proc visibility vary by host.',
    questions: [
      { prompt: 'Is /dev/nvme0n1 the same object as a file within a filesystem on that drive?', answer: 'The device node exposes a block interface. A filesystem mounted above that interface interprets blocks and exposes named file objects.' },
      { prompt: 'Why move a slow operation out of a hard interrupt handler?', answer: 'The immediate handler needs to return quickly and has restricted execution context. Work requiring sleep must use a suitable process context such as a workqueue.' },
    ],
    sources: [chapter('I/O Devices', 'file-devices'), upstream('Generic IRQ handling', 'core-api/genericirq'), upstream('Workqueue', 'core-api/workqueue'), upstream('Dynamic DMA mapping Guide', 'core-api/dma-api-howto')],
  },
];

export const communication = [
  {
    id: 'os-ipc-pipes-signals-sockets',
    figureAfter: 'Use local sockets or shared regions where the shape fits',
    title: 'Pipes, signals, local sockets and shared memory',
    summary: 'Choose how processes send bytes or notifications and find what must close for a reader to finish.',
    minutes: 40,
    prerequisites: ['os-processes-threads-lifecycle', 'os-filesystems-inodes-fds'],
    concepts: [
      { title: 'Inheritance makes pipelines possible', text: 'Interprocess communication (IPC) exchanges data or notifications between processes. An anonymous pipe has one handle for reading and one for writing. The reader reaches the end of the stream only after every write handle is closed and any buffered bytes have been read. A shell can redirect one program’s standard output to the write end and the next program’s standard input to the read end. A named pipe, or FIFO, uses a filesystem name to rendezvous. A pipe reader sees end of file after all write-end references close and buffered data is consumed. Every unused inherited endpoint matters. Writes to a full pipe block in the default mode, giving a bounded form of backpressure.' },
      { title: 'Use local sockets or shared regions where the shape fits', text: 'A Unix domain socket connects local processes and can support request/reply with separate connections per client. A stream socket needs application framing, such as a length prefix, because reads need not match writes. Linux also supports Unix sequenced packet sockets that preserve message boundaries. Shared memory lets processes reference the same pages and is useful for bulk data, but the application needs coordination for ownership, visibility and wakeups. A data race can occur when unsynchronised accesses overlap and at least one writes.' },
      { title: 'Signals notify and the normal code path cleans up', text: 'A POSIX signal is a notification delivered to a process or thread under defined rules. SIGTERM conventionally requests termination and can be handled. A handler written in C must restrict itself to async-signal-safe actions, such as setting a volatile sig_atomic_t flag or writing to a suitably configured notification pipe. The main loop can then stop intake, drain up to a deadline, sync the checkpoint and exit. Standard signals can coalesce, so use a proper queue for counted records. SIGKILL cannot be caught for graceful shutdown.' },
    ],
    examples: [{ title: 'The reader never observes end of file', text: 'The parent forks a writer and a reader but retains its own copy of the write descriptor. Even after the writer exits, the reader waits because a writer reference remains. Close unused copies in all three processes, then observe end of file once the last intended writer closes and input drains.' }],
    applications: 'Run printf "%s\\n" cedar alder | wc -l in your shell. It prints 2 when the stream completes. Explain why teeing bytes into a regular file would change replay behaviour and why the line counter only returns after closure.',
    questions: [
      { prompt: 'A control client needs local request/reply and may reconnect after a crash. Which IPC option fits?', answer: 'A Unix domain socket supports connection identity, bidirectional exchange and reconnect behaviour. Specify framing if using the stream type and check endpoint access policy.' },
      { prompt: 'Why move checkpoint sync outside the signal handler?', answer: 'The shutdown protocol may use library calls and application state unsuitable for a handler. Notify the main loop and perform ordinary coordinated cleanup there.' },
    ],
    sources: [manual('pipe', 7), manual('unix', 7), manual('shm_overview', 7), manual('signal', 7), manual('signal-safety', 7)],
  },
];
