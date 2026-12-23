# Linux & Operating Systems course plan

## Audience and scope

This course serves STEM professionals and software engineers with basic programming skills and enough terminal experience to run a documented command. Learners progress from OS abstractions to diagnosis and operation of a restricted Linux edge gateway. General concepts include OS protection, execution, virtual memory, persistence and interprocess communication. Linux supplies the concrete scheduler, namespaces, resource controllers and service interfaces. The Cascade Basin Environmental Monitoring Network is fictional and all its observations are synthetic.

The Batch 6 preflight supplied the scope, outline and canonical sources. Defaults from the course agent brief were the STEM audience, coverage developed from independent reference contents, international English, SI time units with binary units for memory, immediate implementation without a plan approval checkpoint, and title-only listings for excluded material. The overview allows 12 hours 35 minutes for lessons and their inline work, 4 hours 5 minutes for seven unit exercises and 6 hours 5 minutes for the capstone, extended replay and evidence write-up. The total is 22 hours 45 minutes. This is a study estimate rather than a performance benchmark.

The Radar calibration used the three-concept, two-question entry lessons *What is radar?* and *How an echo measures distance* and the four-/three-concept, three-question engineering lessons *Pulse echo* and *I/Q phasors and spectra*. Their progression from defined terms and assumptions to a calculation guided the paging and scheduling examples. The range lab's two-position comparison guided the OS lab prompts.

## Preparation and ownership

The lab and assessment sequence assumes basic programming. The integration registry can supply the following optional preparation links. Each course and lesson ID was resolved against the existing catalog. The OS lessons include the local vocabulary required to proceed independently.

| Live course ID | Live lesson ID | Boundary |
| --- | --- | --- |
| `containerization` | `kernel-isolation` | OS teaches namespace and cgroup mechanics. Containerization teaches runtimes, images and orchestration. |
| `security-plus` | `objective-4-5` | OS applies process credentials and Linux filesystem access. Security+ owns wider identity and access management. |
| `computer-networking` | `socket-programming` | OS teaches local descriptors, framing and socket queues. Networking owns transport, topology and network-path diagnostics. |
| `concurrency-parallel-programming` | `conc-threads-virtual-coroutines` | OS teaches runnable tasks and process lifetimes. Concurrency owns synchronization, language runtimes and parallel program design. |
| `devsecops-ci-cd` | `restricted-delivery` | OS teaches target-side installation and execution. DevSecOps owns promotion, signing and supply-chain policy. |

## Sources

All online references in this section were consulted or identified on 2026-12-03. The in-app Sources page lists the precise reference used for each lesson.

| Key | Citation and access | Topics and evidence |
| --- | --- | --- |
| OS-01 | Remzi H. Arpaci-Dusseau and Andrea C. Arpaci-Dusseau, *Operating Systems: Three Easy Pieces*, v1.10. [Open textbook and chapter index](https://pages.cs.wisc.edu/~remzi/OSTEP/) | Independent foundations and chapter map for CPU virtualisation, memory and persistence. Lesson references point to individual open chapters. |
| OS-02 | Michael Kerrisk, *The Linux Programming Interface*, 2010, No Starch Press. [Detailed table of contents](https://man7.org/tlpi/download/TLPI-TOC-detailed.pdf). [Linux man-pages](https://man7.org/linux/man-pages/) and the tool manuals reproduced there. | Book contents establish scope. Public interface manuals establish the syscall, credential, descriptor and IPC semantics. The full book was not inspected. |
| OS-03 | Brendan Gregg, *Systems Performance: Enterprise and the Cloud*, 2nd ed., Addison-Wesley, 2020. [Author's contents](https://www.brendangregg.com/systems-performance-2nd-edition-book.html), [USE Method](https://www.brendangregg.com/usemethod.html), [CPU Flame Graphs](https://www.brendangregg.com/FlameGraphs/cpuflamegraphs.html). | Contents and author explanations support interval diagnostics, resource scoping and sample interpretation. The full book was not inspected. |
| OS-04 | Linux kernel project. [Kernel documentation](https://docs.kernel.org/), [Kernel Archives release list](https://www.kernel.org/), [release policy](https://www.kernel.org/category/releases.html), [v6.6 fair scheduler source](https://github.com/torvalds/linux/blob/v6.6/kernel/sched/fair.c). | Linux implementation sources on EEVDF, memory, control groups, procfs, performance security, isolation and drivers. |
| OS-05 | systemd project. [Official manual index](https://www.freedesktop.org/software/systemd/man/latest/). | Unit dependencies, runtime settings, service types, cgroup controls and draft verification. The cited online upstream manual identified itself as systemd 262. Installed versions and feature availability vary. |
| OS-06 | GNU Project, [Bash Reference Manual, The Set Builtin](https://www.gnu.org/software/bash/manual/bash.html#The-Set-Builtin). Python Software Foundation, [venv](https://docs.python.org/3/library/venv.html). Python Packaging Authority, [pip install](https://pip.pypa.io/en/stable/cli/pip_install/). Rootless Containers project, [Subordinate IDs](https://rootlesscontaine.rs/getting-started/common/subuid/). | Public maintainers' guidance for command behaviour, dependency staging and rootless environment prerequisites. |

## Coverage map

The OSTEP chapter index and Kerrisk's detailed contents supply independent scope checks. The map combines those foundations with Linux-specific implementation and operational extensions. Prerequisites use earlier lesson numbers from this table. The corresponding manifest supplies exact lesson IDs. IPC is a standalone synthesis unit between storage and operations.

| Preflight topic and unit | Foundations and implementation references | Destination | Preparation | Media |
| --- | --- | --- | --- | --- |
| 01 · OS interfaces and boot · privilege, abstraction and boundary | OS-01 Limited Direct Execution. OS-02 TLPI chs. 2–3 | `os-abstractions-user-kernel` | Programming | Shared machine, hardware boundary, write buffer |
| 02 · OS interfaces and boot · syscall and boot | OS-02 TLPI ch. 3 and read(2). OS-04 EFI and initramfs. OS-05 bootup | `os-syscalls-boot-init` | 01 | System-call round trip, kernel entries, boot path |
| 03 · Processes and scheduling · lifecycle and thread sharing | OS-01 Process API. OS-02 TLPI chs. 6, 24–28, 33 | `os-processes-threads-lifecycle` | 02 | LAB-OS-01, process and threads, fork and exec, states |
| 04 · Processes and scheduling · CPU policy and switches | OS-01 Scheduling and MLFQ. OS-02 TLPI ch. 35. OS-04 EEVDF | `os-cpu-scheduling-context-switch` | 03 | LAB-OS-02, response and turnaround, switch, turns, feedback queues, virtual deadline |
| 05 · Virtual memory and pressure · translation | OS-01 Paging, TLBs and Advanced Page Tables. OS-04 x86/Arm64 paging | `os-virtual-memory-paging` | 03 | LAB-OS-03, private addresses, address split, sparse table, three reads, walk cost |
| 06 · Virtual memory and pressure · mmap, faults and CoW | OS-01 Beyond Physical Memory. OS-02 TLPI chs. 24, 49–50 | `os-page-faults-mmap-cow` | 05 | LAB-OS-03 with fork, fault outcomes, copy-on-write, mapped file |
| 07 · Virtual memory and pressure · memory layout, swap and OOM | OS-01 Address Spaces and Swapping Policies. OS-02 TLPI chs. 6–7 and procps free(1). OS-04 procfs | `os-heap-stack-swap-oom` | 06 | Free and available, memory regions, resident and proportional size, reclaim paths |
| 08 · Filesystems and I/O · inode, path and FD | OS-01 Files and Directories. OS-02 TLPI chs. 4–5, 14–18. OS-04 VFS | `os-filesystems-inodes-fds` | 02 | LAB-OS-04, names and inodes, descriptor chain, log rotation |
| 09 · Filesystems and I/O · cached I/O and durability | OS-01 Crash Consistency. OS-02 TLPI ch. 13 and fsync(2) | `os-buffered-io-page-cache` | 07, 08 | LAB-OS-05, write milestones, direct path, safe publish |
| 10 · Filesystems and I/O · devices, drivers and interrupts | OS-01 I/O Devices. OS-04 IRQ, DMA and workqueue | `os-devices-drivers-interrupts` | 02, 08 | Driver layers, device work during sleep, completion timeline |
| 11 · Interprocess communication · pipes, signals, sockets and shared memory | OS-02 TLPI chs. 20–22, 43–44, 54 and 56–57 | `os-ipc-pipes-signals-sockets` | 03, 08 | LAB-OS-06, pipe ends, message framing, lost update, graceful shutdown |
| 12 · Isolation and service supervision · permissions and capabilities | OS-02 TLPI chs. 9, 15, 17 and 39 | `os-permissions-users-capabilities` | 08 | Path access, mask, listener handoff |
| 13 · Isolation and service supervision · namespaces and budgets | OS-02 namespaces(7). OS-04 cgroup v2 | `os-namespaces-cgroups` | 07, 12 | LAB-OS-07, process ID views, nested limits, memory ceiling |
| 14 · Isolation and service supervision · service manager and shell | OS-05 unit, service, exec and resource-control. OS-06 Bash | `os-systemd-shell-automation` | 11, 13 | Order or requirement, restart limit, check then use |
| 15 · Diagnostics and restricted deployments · resources and USE | OS-03 USE. OS-02 vmstat, iostat and ss. OS-04 PSI | `os-diagnostics-use-method` | 04, 09, 13 | Three questions, counter change, requests in progress, idle-host suspects |
| 16 · Diagnostics and restricted deployments · tracing and profiling | OS-03 CPU Flame Graphs. OS-04 perf security and eBPF verifier | `os-tracing-perf-ebpf` | 15 | One slow request, flame graph, events to buckets |
| 17 · Diagnostics and restricted deployments · VM and hardening | OS-04 KVM, seccomp and Linux Security Modules | `os-virtualization-security` | 12, 13 | Kernel sharing, layered checks, failure reach |
| 18 · Diagnostics and restricted deployments · offline installation | OS-05 resource control. OS-06 venv, pip and rootless mappings | `os-restricted-nonroot-envs` | 12, 14 | Target fit, transfer path, user number map |

## Adjacent textbook topics

| Reference topics | Disposition |
| --- | --- |
| OSTEP chs. 8–10 and TLPI ch. 35 · feedback scheduling, lottery scheduling, multiprocessor placement and affinity | The CPU scheduling lesson teaches the shared service and response measures. Lottery scheduling and Linux placement policy are deferred. Concurrency's `conc-cpu-caches-false-sharing` is a follow-up on locality costs when tasks move. |
| OSTEP chs. 16–17 and 21–23 · segmentation, free space, swapping and full VM implementations | The virtual memory and pressure unit teaches paging, faults, mapping and reclaim. Historical segmentation, allocator internals and full VM implementation are deferred. |
| OSTEP chs. 26–33 and TLPI chs. 29–33 · thread APIs, synchronization, concurrency bugs and event loops | The process and IPC lessons teach thread identity and lifecycle. Use Concurrency's `conc-mutual-exclusion-primitives`, `conc-condition-variables-monitors`, `conc-races-deadlocks-liveness` and `conc-async-event-loops` for the programming mechanisms. |
| OSTEP chs. 37–45 and TLPI chs. 13–18 · disks, RAID, on-disk allocation, journaling and integrity | Filesystems and I/O covers inodes, cached I/O, device queues and crash consistency. Detailed RAID layouts, FFS and LFS design, flash translation, repair and on-disk allocation are deferred. |
| OSTEP chs. 48–50 and TLPI chs. 56–61 · distributed storage and sockets | Local IPC teaches descriptors, message framing and socket operation. Computer Networking's `socket-programming` and Distributed Systems' `replication-and-sharding` provide follow-up. NFS and AFS protocol internals are deferred. |
| OSTEP chs. 53–56 and TLPI chs. 9, 15, 38–39 · authentication, object access, privilege, cryptography | Permissions and isolation cover credentials, path access, capabilities and supervised services. Security+ `objective-4-5` covers access decisions and `objective-1-3` covers cryptographic solutions. Privileged-program exploit development and isolation escapes are excluded. |
| TLPI chs. 20–23, 34, 43–55 and 62–64 · signals, terminal job control, IPC variants and pseudoterminals | The IPC lesson covers signals, pipes, sockets and shared memory. Terminal job control, pseudoterminal programming, IPC family API surveys and advanced terminal I/O are deferred. |

## Outline

The coverage table gives the ordered lesson outline with unit, prerequisites and media in each row.

- **Foundations** · OS interfaces and boot, then Processes and scheduling. Trace privilege transitions and predict execution state.
- **Applied** · Virtual memory and pressure, Filesystems and I/O, then Interprocess communication. Connect mapping, ownership, persistence and channel behaviour.
- **Advanced** · Isolation and service supervision, then Diagnostics and restricted deployments. Apply bounded service controls and assemble incident and deployment evidence.

## Labs and verification

| Lab | Controls and observations | Assumptions and analytic oracles |
| --- | --- | --- |
| LAB-OS-01 · Process tree | Choose a PID, fork, exec, block, wake, exit, collect a child, or simulate forced termination. Inspect the labelled tree. | Single-threaded processes, fixed init reaper, nonblocking wait. Exiting child persists as Z until collected. An exiting parent leaves its child attached to PID 1. |
| LAB-OS-02 · CPU scheduler | Compare FIFO, RR and simplified EEVDF. Vary burst preset, slice, switch cost and fair weight. Inspect Gantt and text intervals and response and turnaround. | One core, deterministic ms ticks, fixed switch cost, finite jobs. Earliest eligible pair in independent fixture A(−1, 2), B(0, 5), C(+1, 4) is C. This model does not replicate kernel scheduling, including sleeping-task lag decay or multicore placement. |
| LAB-OS-03 · Virtual memory | Read and write hexadecimal addresses, fork a fresh scenario, inspect translations and page state, and vary hit rate or walk depth for a serial estimate. | Four-entry fully associative LRU and one level for translation. VA 0x3ABC maps to 0x7ABC, then to 0x9ABC on model child CoW. Parent remains at PFN 7. At 1 ns lookup, 100 ns memory, 95% hits and one walk level the estimate is 106 ns. |
| LAB-OS-04 · Links and descriptors | Create a fixed-size sample file, hard-link, symlink, open, duplicate, unlink and close. Track linked objects by ID. | One mount, one process and no extra mapping references. Two names and duplicated descriptors give two links and two descriptors but one open description. Last unlink drops link count to zero. Last close permits reclamation. |
| LAB-OS-05 · Save a checkpoint | Step through a write by temporary file and rename, or by overwriting in place. Cut the power after any step. | Ten 4 KiB pages, a filesystem and disk that honour every sync. Opens at step 2 of 6. Replacement always leaves a whole version. Overwriting is unsafe from the truncating open until the sync. |
| LAB-OS-06 · Pipe ends | Send and read chunks, let the writer exit, close the gateway's spare write end. | Capacity of four chunks. Opens with one chunk and two write ends. The fifth send blocks. An empty pipe gives end of file only when both write ends are closed. |
| LAB-OS-07 · CPU quota | Set the quota per 100 ms period and 1, 2 or 4 threads. | 200 ms of CPU work shared equally on idle CPUs. The default of 50 ms and two threads finishes at 325 ms with three throttled periods, against 100 ms with no quota. |

**Lab defaults.** The process tree opens with PID 3 selected. The scheduler opens on FIFO at 3 ms with the mixed workload. The paging lesson opens at address 1024 with reads only and a timing estimate of 87.4 ns (98% hits, four levels, 80 ns). The page-fault lesson opens after fork at 3ABC with writes enabled.

**Figures.** The 18 lessons have 65 drawings in `src/courses/os/figures`, with captions in `content/diagrams.js`. Figures and labs share one colour map in `tones.js`: orange for programs, violet for the kernel, blue for hardware, teal for a good outcome, amber for waiting, rose for a failure and grey for idle.

**Symbols and scope.** The serial effective memory access time estimate uses $T$, $t_{\mathrm{TLB}}$ and $t_{\mathrm{mem}}$ in ns, $h$ as dimensionless hit fraction and $k$ as the number of walked levels. It assumes resident mappings, fixed serial latencies and no page-walk cache. Scheduler timings use ms relative to task arrival or exercise start, while cgroup quota examples report the kernel's µs units. Hexadecimal address offsets are bytes.

## Technical verification and deviations

- **VER-B6-09.** Kernel.org listed 7.3.7 stable and 6.18.66 / 6.12.120 longterm on 2026-12-03, dated 30 November. December 2028 was the projected upstream end of maintenance for 6.12 and 6.18. Distribution timelines can differ. The lessons teach the transition starting in 6.6 (October 2023) and EEVDF selection among eligible runnable entities with virtual deadlines. The dated release sample lives in this plan. [Kernel Archives](https://www.kernel.org/), [release projections](https://www.kernel.org/category/releases.html), [EEVDF documentation](https://docs.kernel.org/scheduler/sched-eevdf.html), [v6.6 source](https://github.com/torvalds/linux/blob/v6.6/kernel/sched/fair.c).
- **VER-B6-10.** Current procps uses MemFree for free, MemAvailable for available and total minus available for used. Require scope and interval evidence for pressure. The inode model counts names, file descriptors and open descriptions distinctly, including dup. Linux can retain an unlinked object through mappings as well. [free(1)](https://man7.org/linux/man-pages/man1/free.1.html), [procfs MemAvailable](https://docs.kernel.org/filesystems/proc.html#meminfo), [unlink(2)](https://man7.org/linux/man-pages/man2/unlink.2.html), [dup(2)](https://man7.org/linux/man-pages/man2/dup.2.html).
- **Preflight reconciliation.** Group and lesson order follow §6.5. Its six labelled units become seven with an IPC unit. Open descriptions and duplicate descriptors cover the independent review fixture, exceeding the original inode control list. Process termination is simulated. Duty-specific controls and measurements use existing course-local UI. Shared chart, figure and lab components replace proposed new cross-batch engines.
- **Restricted workflows.** Use own-workspace writes, read-only host checks and controlled synthetic fallbacks. The systemd system unit is a workspace draft for review. A user manager may enforce a different subset of controls. The capstone uses a runnable local batch job and separate operational drafts and synthetic incident snapshots. Privileged port binding is reasoned about using a high-port or supervisor handoff design and authorised capability configuration. Tracing uses owned commands or synthetic sample evidence. The lab’s missing or disabled evidence is treated as unavailable.
- **Implementation checks.** The 76 lesson reference URLs resolved. The focused Node tests (now 16) check coverage and model fixtures. The OS browser cases (now 12) exercise the learner routes at 320 and 1,280 px in light and dark, including all lessons, score and progress persistence, model controls and reset. The POSIX descriptor exercise, shell preflight and Python capstone replay passed on macOS. Linux-only service verification, controller enforcement and live tracing still require a Linux target.
- **Review.** The independent Batch 6 source reviewer, 2026-12-03, verified version and interface claims and calculated the EEVDF, paging and inode fixtures. Those oracles are used in the course tests. A separate Codex instructional reviewer checked all 18 lessons, the figures, labs, unit assessments and capstone. The review led to a process-model wakeup requirement, revised OOM evidence and feedback, the adjacent-textbook crosswalk, earlier definitions of mappings and PID namespaces, stronger guided tracing and timing exercises, an explicit restricted-target acceptance exercise and a corrected permissions figure. The independent technical reviewer verified all 156 reachable scheduling configurations, the paging and descriptor fixtures, selected upstream Linux semantics and the extracted shell and Python examples. Both reviewers identified the OOM and wakeup issues. Technical review also led to fair-class quota scoping and ancestor checks, disallowing inherited pip configuration in the offline exercise, and requiring regular input files in shell preflight. Human subject-matter approval and live Linux target checks remain pending.

## Future candidates

Production out-of-tree kernel modules and full KVM/QEMU internals remain deferred as in the preflight. Advanced pressure-driven admission control, NUMA policy, and hands-on tracing across managed Linux fleets would benefit from a separately provisioned training environment.

## Excluded topics

Exploit development, privilege escalation, and isolation escape procedures are outside this defensive engineering course.
