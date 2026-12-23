import { flameGraphs, manual, unitManual, upstream, useMethod } from './sources.js';

export const services = [
  {
    id: 'os-permissions-users-capabilities',
    figureAfter: 'Extra entries still obey a mask',
    title: 'Service identities, permissions and capabilities',
    summary: 'Trace why a file cannot be opened and grant a service just the rights it needs.',
    minutes: 35,
    prerequisites: ['os-filesystems-inodes-fds'],
    markdown: true,
    intuition: 'To reach a document in an office, you need to pass the front door, the corridor door and the lock on the cabinet. A key to the cabinet does not help if the corridor is locked.\n\nThe gateway’s decoder has the right to read a file, yet the open fails. The answer is usually further up the path.',
    conceptFigures: {
      'Follow access through the path': 'path-permissions',
      'Split special privileges into specific authorities': 'listener-handoff',
    },
    concepts: [
      { title: 'Follow access through the path', text: 'Every process runs with a user identifier (UID), a group identifier (GID) and possibly some extra groups. A file has an owner and a group. Its mode has three sets of permissions: one for the owner, one for the group and one for everyone else. Each set can allow read (r), write (w) and execute (x). The mode is often written as a number, where r counts 4, w counts 2 and x counts 1. Mode 0640 means that the owner can read and write, the group can read, and others get nothing.\n\nFor a directory the letters mean something else. Read lists the names. Execute, here called search, lets you pass through to something inside. Write together with search lets you create and remove names. Shared temporary directories add the sticky bit, which stops users from deleting each other’s files.\n\nTo open a file by its path, a process needs search permission on every directory along the way as well as permission on the file itself.' },
      { title: 'Extra entries still obey a mask', text: 'Sometimes three sets are not enough. An access control list (ACL) can add entries for more named users or groups. A mask then sets the most that the group and all of those named entries can have. An entry may say read and write, but if the mask allows only read, the real access is read.\n\nBefore changing any permissions, check three things: which identity the process really has, each directory in the path, and the effective permissions after the mask. On a managed system, a further policy set by the administrator can also refuse access.\n\nAvoid the quick fix of mode 0777. It lets every user on the machine read, change and delete files in the spool, which is far more than a decoder needs.' },
      { title: 'Split special privileges into specific authorities', text: 'The traditional administrator account, root, can bypass most checks. A program marked set-user-ID (setuid) runs with its owner’s rights instead of the caller’s. If that owner is root, every input the program accepts becomes a possible way to misuse those rights.\n\nLinux capabilities split root’s power into smaller pieces. For example, CAP_NET_BIND_SERVICE allows a program to listen on a low, privileged network port. The system setting for which ports count as low is usually below 1024, and it can differ between isolated network environments.\n\nOften a service needs no special right at all. It can run as its own unprivileged user and use a higher port. Or a trusted supervisor can open the port first and pass the ready socket to the service as a file descriptor. If you do grant a capability, get approval and check what else the service inherits.' },
    ],
    examples: [{ title: 'A group reader cannot reach the spool', text: 'The file is mode 0640 and the process belongs to the reader group. Its parent directory is 0700 owned by a different UID. The file mode would allow reading once reached, but directory search fails. Place the spool under a service-owned path or have the owner grant only the necessary directory traversal. Test again as the real service identity.' }],
    applications: 'Run id and ls -ld . to inspect your own identity and working-directory mode. If installed, getfacl . shows effective local ACL entries. Compare the observed identities to the worked example before considering changes.',
    questions: [
      { prompt: 'The file ACL grants group read but the group-class mask removes read. What can the named group do?', answer: 'Its effective access is limited by the mask. The named group entry alone cannot grant reading.' },
      { prompt: 'A telemetry receiver accepts local forwarded traffic. Can it avoid low-port authority?', answer: 'Use a permitted high port behind the approved listener, or receive an already-open descriptor through a supported activation interface.' },
    ],
    sources: [manual('credentials', 7), manual('path_resolution', 7), manual('acl', 5), manual('capabilities', 7), upstream('IP sysctl · ip_unprivileged_port_start', 'networking/ip-sysctl')],
  },
  {
    id: 'os-namespaces-cgroups',
    figureAfter: 'Budget a group and its descendants',
    title: 'Linux namespaces and control groups',
    summary: 'Separate which resources a process can see from how much of each resource it can use.',
    minutes: 45,
    prerequisites: ['os-permissions-users-capabilities', 'os-heap-stack-swap-oom'],
    markdown: true,
    intuition: 'Two questions about a flat are easy to mix up: what can you see from the window, and how much electricity may you use? Curtains do not cut the bill, and a smaller fuse does not change the view.\n\nLinux separates them too. Namespaces decide what a process can see. Control groups decide how much it can use.',
    lab: 'cpu-quota',
    labPrompt: 'Two threads share a quota of 50 ms in every 100 ms period. Find the moment they run out. Predict what happens to the finish time with one thread, then with four. Raise the quota until nothing is throttled.',
    labModelNote: 'Each thread has its own idle CPU and always has work. Real kernels hand out quota in small slices, so the exact moments vary.',
    conceptFigures: {
      'Different tasks can see different objects': 'pid-views',
      'Read the limits and the counters in the same scope': 'memory-ceiling',
    },
    concepts: [
      { title: 'Different tasks can see different objects', text: 'A namespace gives a group of processes its own view of one kind of resource. There are several kinds:\n\n- A process identifier (PID) namespace has its own numbering, so two isolated groups can each have a process 1.\n- A mount namespace has its own set of attached filesystems.\n- A network namespace has its own interfaces, routes and sockets.\n- A user namespace has its own user numbers, and privileges that count only inside it.\n\nOne process can have PID 530 on the host and PID 1 inside its namespace. It is still a single process. Tools such as ps read process information from a special filesystem mounted at /proc, so a matching /proc must be mounted inside to show the inner view.\n\nAll of these processes still use the same Linux kernel. Containers are built on this idea.' },
      { title: 'Budget a group and its descendants', text: 'Control groups, or cgroups, arrange processes in a tree. Each group can have limits, and a child group can never use more than its parents allow. In the current version, cgroup v2, the settings are small files:\n\n- **cpu.weight** sets a relative share. It matters only when groups compete for the CPU.\n- **cpu.max** sets a hard limit on CPU time in each period. A group that uses it up is throttled, meaning paused, until the next period.\n- **memory.high** is an early threshold. Above it, the kernel slows the group down and reclaims its memory.\n- **memory.max** is the ceiling. If reclaim cannot make room, an out-of-memory kill can follow inside the group.\n\nA group’s memory total can include page cache as well as its programs’ own data. These CPU controls apply to ordinary, fair-class tasks. Real-time tasks have different controls, and custom schedulers may treat the limits in their own way. Which settings exist, and who may change them, depends on how the system is configured.' },
      { title: 'Read the limits and the counters in the same scope', text: 'First find the process’s group in /proc/PID/cgroup, replacing PID with its number. Then read the files of that group. Compare memory.current and memory.stat with the limits.\n\nThe file memory.events counts what has happened: how often usage passed high or hit max, and how many out-of-memory events and kills there were. Look at how much a counter changed during the problem, not at its total. These counts can include child groups. The file memory.events.local covers only the group itself.\n\nBe careful with oom_kill. It counts processes of this group that were killed, even if the whole host ran out of memory. To find out which limit was responsible, compare the max and oom changes in the group and its parents with the time in the kernel’s out-of-memory record. The exit signal alone cannot prove an out-of-memory kill.' },
    ],
    examples: [{ title: 'An idle host still throttles a busy group', text: 'A cgroup has cpu.max of 50000 100000, in microseconds. Its budget is 50,000 µs / 100,000 µs = 0.5 CPU on average over a sustained interval. Two threads can exhaust that budget before the period ends. In cpu.stat, nr_throttled counts how often the group was stopped, and throttled_usec adds up for how long. Inspect the change in both, plus request latency. Inspect ancestor cpu.stat too if a parent quota could be binding.' }],
    applications: 'Read cat /proc/self/cgroup and readlink /proc/self/ns/pid on Linux. If the current group’s cgroup v2 files are visible, inspect cpu.max and memory.events there. Read-only access and paths vary in a restricted mount. Keep a missing counter distinct from a zero counter.',
    questions: [
      { prompt: 'A container process reports PID 1 while the host shows a different PID for it. What accounts for that difference?', answer: 'A PID namespace gives the container a separate view of process identifiers, including its own PID 1.' },
      { prompt: 'A process is killed for lack of memory at 256 MiB inside a container while the host has several GiB free. What mechanism could explain that?', answer: 'A cgroup memory ceiling can apply regardless of host headroom. Correlate local and ancestor limit and OOM events with the OOM record. A victim counter shows where the killed process was running.' },
      { prompt: 'Why does lowering a sibling’s cpu.weight fail to promise a fixed ceiling?', answer: 'Weight provides relative allocation under competition. Configure an authorised quota to set a maximum bandwidth.' },
    ],
    sources: [manual('namespaces', 7), manual('pid_namespaces', 7), upstream('Control Group v2 · CPU and Memory', 'admin-guide/cgroup-v2')],
  },
  {
    id: 'os-systemd-shell-automation',
    figureAfter: 'Bound resource use and failure recovery',
    title: 'Supervise a Linux service and script its checks',
    summary: 'Describe how a Linux service starts, what it needs and how its startup checks report a failure.',
    minutes: 40,
    prerequisites: ['os-ipc-pipes-signals-sockets', 'os-namespaces-cgroups'],
    markdown: true,
    intuition: 'A good caretaker opens the building in the right order, restarts a tripped boiler once or twice, and then calls for help instead of flipping the switch all night.\n\nOn many Linux systems that caretaker is systemd. The gateway tells it, in a short text file, how its service should start, what it may use and when to give up.',
    conceptFigures: {
      'Describe ordering and requirements separately': 'order-or-requirement',
      'Make shell failures satisfy the caller’s contract': 'check-then-use',
    },
    concepts: [
      { title: 'Describe ordering and requirements separately', text: 'systemd describes each thing it manages in a unit, a short text file. A service unit describes a program that should be kept running. When you start one, systemd works out everything that must start with it. It calls that set a transaction.\n\nTwo questions are kept apart. **Should the other unit be started too?** Wants and Requires say yes. Requires is stricter if the other unit fails. **In what order?** After says that this unit waits its turn, but only if both are being started anyway. After alone never starts the other unit.\n\nA running process is not always ready to work. With Type=exec, systemd knows only that the program was launched. With Type=notify, a program written for it can report when it is ready to serve requests.' },
      { title: 'Bound resource use and failure recovery', text: 'Give the service its own user, name the directories it may write to, and set limits. MemoryHigh and MemoryMax set the early threshold and the ceiling from the previous lesson. CPUQuota=50% allows half of one CPU for ordinary tasks. TasksMax limits the number of processes and threads.\n\nRestart=on-failure starts the service again after a failure, which helps with a passing fault. A start limit stops endless restarts. Once it is reached, the unit stays failed until someone looks at the log.\n\nWhen the service is stopped, systemd normally sends SIGTERM and waits. The service must finish its clean-up before TimeoutStopSec runs out, or it is killed.' },
      { title: 'Make shell failures satisfy the caller’s contract', text: 'A shell script reports success or failure through its exit status: zero means success. The caller, here systemd, relies on it.\n\nName the shell on the first line. Put quotation marks around a variable that should stay one argument, so that a file name with a space is not split in two. In a plain POSIX shell script, check every important command yourself.\n\nBash has options that help. `set -e` stops on many failures but has exceptions. `set -u` reports variables that were never set. `pipefail` makes a pipeline fail when any part fails. A script can start with `set -euo pipefail` and should still check its critical commands.\n\nThe ExecStart line in a unit is not run by a shell. It has its own rules for splitting arguments. Start a shell there only for a script that needs one.' },
    ],
    examples: [{
      title: 'Draft a managed system unit in your workspace',
      text: 'The production owner would provision a non-root gateway account, an approved executable and a persistent state directory. Draft this unit as a local file only. The binary must accept the shown arguments and finish its graceful shutdown within 15 seconds.\n\n```ini\n[Unit]\nDescription=Cascade telemetry spool processor\nStartLimitIntervalSec=60\nStartLimitBurst=3\n\n[Service]\nType=exec\nUser=gateway\nWorkingDirectory=/var/lib/cascade\nStateDirectory=cascade\nStateDirectoryMode=0750\nExecStart=/opt/cascade/bin/gateway --spool /var/lib/cascade\nRestart=on-failure\nRestartSec=2s\nTimeoutStopSec=15s\nMemoryHigh=192M\nMemoryMax=256M\nCPUQuota=50%\nTasksMax=32\nNoNewPrivileges=yes\nProtectSystem=strict\nProtectHome=yes\nPrivateTmp=yes\n```\n\nOn Linux with systemd tooling, systemd-analyze verify ./cascade.service checks a draft. A missing executable or dependency may be expected on a draft-only host. Record those findings separately from parse errors. A user-unit variant uses the current identity and user-writable paths and needs its own supported controller delegation and sandbox settings.',
    }],
    applications: 'Save this preflight in your workspace and run it against a readable regular file and a missing file. A named pipe is a channel and may block when opened for reading. The script exits with status 2 for a missing path or a non-regular file.\n\n```sh\n#!/bin/sh\ninput=${1-}\nif [ -z "$input" ] || [ ! -f "$input" ] || [ ! -r "$input" ]; then\n  printf "%s\\n" "Provide a readable regular sample file" >&2\n  exit 2\nfi\nwc -l < "$input" || exit 1\n```',
    questions: [
      { prompt: 'A unit with After=archive.service sometimes starts by itself with no archive process. Why?', answer: 'After controls ordering of queued units. Model the actual dependency and readiness contract before adding requirement directives.' },
      { prompt: 'Why quote the variable holding an input path in a shell script?', answer: 'Quoting preserves it as one path operand, even if the name contains spaces.' },
      { prompt: 'Why check the status of the actual file read after checking readability?', answer: 'The prior check can become stale before the file is read. The read status tells you whether the actual operation succeeded.' },
    ],
    sources: [unitManual('systemd.unit'), unitManual('systemd.service'), unitManual('systemd.exec'), unitManual('systemd.resource-control'), unitManual('systemd-analyze'), { label: 'GNU Bash Reference Manual · The Set Builtin', url: 'https://www.gnu.org/software/bash/manual/bash.html#The-Set-Builtin' }],
  },
];

export const diagnostics = [
  {
    id: 'os-diagnostics-use-method',
    figureAfter: 'Use matching Linux observations',
    title: 'Diagnose resource pressure with the USE method',
    summary: 'Measure how busy each resource was, how much work waited and whether anything failed.',
    minutes: 50,
    prerequisites: ['os-cpu-scheduling-context-switch', 'os-buffered-io-page-cache', 'os-namespaces-cgroups'],
    markdown: true,
    intuition: 'If a supermarket is slow, you would look at each checkout in turn. Is it busy? Is there a queue? Is something broken? A glance at how full the car park is would not tell you.\n\nThe same three questions, asked of each part of a computer, turn a vague “the gateway is slow” into something you can check.',
    conceptFigures: {
      'Start with a symptom and an interval': ['three-questions', 'counter-change'],
      'Choose an observation that can disprove your story': 'idle-host-suspects',
    },
    concepts: [
      { title: 'Start with a symptom and an interval', text: 'The utilisation, saturation and errors (USE) method asks three questions about each resource, such as the CPU, memory, a disk or a network link:\n\n- **Utilisation.** How busy was it?\n- **Saturation.** How much work was waiting?\n- **Errors.** What failed?\n\nStart with the symptom and the time it happened, and measure every resource over that same stretch of time. Many counters have been adding up since the machine started. Take the difference between two readings to see what happened in between. Compare it with a healthy period under a similar load.\n\nPressure Stall Information (PSI) is a Linux measurement of time lost to waiting for CPU, memory or input/output (I/O). Its line called some gives the share of time in which at least one task was stalled.' },
      { title: 'Use matching Linux observations', text: '| Resource | Activity | Waiting or failure evidence |\n| --- | --- | --- |\n| CPU | CPU times in vmstat or service cpu.stat | runnable work, CPU pressure and quota throttling |\n| Memory | free -h, service memory.current | memory pressure, swap changes, allocation and OOM events |\n| Block I/O | iostat device operations and bandwidth | await, queue depth and device errors |\n| Network | interface bytes from ip -s link | drops and error deltas, socket queues from ss and retransmissions where available |\n\nDisk await includes queue and service time. Device busy percentage does not give a universal saturation threshold for parallel devices. Network software queues and physical interface counters answer different questions. Scope and interval matter more than a familiar-looking percentage.' },
      { title: 'Choose an observation that can disprove your story', text: 'A likely explanation is not yet a proven one. Ask what you would see if it were wrong, and look for that.\n\nSuppose a queue is growing while the host’s CPUs are mostly idle. The service may have used up its own CPU quota. It may be waiting for a lock, a rule that lets only one thread into a piece of code at a time. Or the next stage may be too slow to accept its output. Compare the service’s throttling counters with the queues of its sockets or devices.\n\nThe number of open file descriptors is another example. Many can be normal with many clients. A count that keeps growing under a constant load, together with failures to open files, is much stronger evidence of a leak. Check that the change lines up with slower or fewer requests before you tune anything.' },
    ],
    examples: [{ title: 'Three incident snapshots', text: 'A: 80 MiB free, 1.8 GiB available, flat PSI and stable latency point toward healthy cache. B: iostat shows await rising from 2 to 38 ms and average outstanding requests rising from 0.8 to 15.2 at the same 400 operations/s. At steady load, 400 requests/s × 0.038 s gives 15.2 requests in service or waiting. Inspect writeback timing and device errors. C: transmit drops increase on the gateway interface while storage and CPU wait stay flat. Check queue and link behaviour in the affected namespace and interface before scaling compute.' }],
    applications: `On a Linux host where tools are installed, read \`vmstat 1 3\`, \`iostat -xz 1 3\` and \`ss -s\`. For vmstat and iostat, use interval reports after their initial report since boot. Record unavailable tools or restricted output. Synthetic snapshots support the same reasoning.

Without a Linux environment, read this expected output for snapshot B. Column names vary by sysstat version, and unneeded columns are trimmed.

~~~text
$ iostat -xz 1 3
Device    r/s    w/s   await  aqu-sz  %util
sda      40.0  360.0     2.0     0.8   55.0     <- healthy interval
sda      38.0  362.0    38.0    15.2   99.0     <- incident B
~~~

Read it by column. \`r/s\` and \`w/s\` are reads and writes per second, here 400 per second in both lines. \`await\` is the average milliseconds a request spent queued and serviced. \`aqu-sz\` is the average number of requests outstanding. Throughput is unchanged while \`await\` rose from 2 to 38 ms, so requests are waiting. Check the arithmetic: 400 per second × 0.038 s = 15.2 outstanding.`,
    questions: [
      { prompt: 'Request time rises with a growing CPU run queue and no new I/O or swap waits. Which evidence should follow?', answer: 'Compare CPU pressure and cgroup quota counters for the affected service with host and per-core utilisation. Test whether runnable demand or local throttling coincides with latency.' },
      { prompt: 'Why is one cumulative drop count insufficient to date a network incident?', answer: 'It includes older drops. Compare the delta during the actual symptom window against a baseline.' },
    ],
    sources: [useMethod, manual('vmstat', 8), manual('iostat', 1), manual('ss', 8), upstream('Pressure Stall Information', 'accounting/psi')],
  },
  {
    id: 'os-tracing-perf-ebpf',
    figureAfter: 'Use sampling to explain where work runs',
    title: 'Trace system calls and profile CPU or wait time',
    summary: 'Choose whether to record system calls, running code or time spent waiting, and read the result within its limits.',
    minutes: 55,
    prerequisites: ['os-diagnostics-use-method'],
    markdown: true,
    intuition: 'To learn why a delivery takes all day, you could write down every stop, or look out of the window every few minutes and note what the driver is doing. The first shows each delay. The second shows where the time usually goes.\n\nTracing and sampling work in the same two ways. This lesson shows which to use for a slow gateway request.',
    conceptFigures: {
      'Trace an interface when the question is about calls': 'one-slow-request',
      'Use approved event aggregation when it answers the question': 'events-to-buckets',
    },
    concepts: [
      { title: 'Trace an interface when the question is about calls', text: 'The tool strace records each system call a program makes, along with signals, and can show how long each call took. It is a good way to find a file that could not be opened, a read that returned less than expected, or a call that waited a long time.\n\nThe time shown is from call to return. It may include sleeping, so it is not CPU time. Tracing also slows the program and can reveal private data in the arguments. Prefer a short recording of a test command that you started yourself. If tracing is not permitted, write that down as a limit of your evidence.\n\nOne call name needs explaining. A futex is what a Linux thread uses to sleep until a lock is free. A long futex call in a trace usually means that the thread was waiting for another one.' },
      { title: 'Use sampling to explain where work runs', text: 'The Linux tool perf can count events or take samples. To take a sample, it notes which function is running and which functions called it. That chain of callers is the stack. Many samples show where CPU time goes without recording every step.\n\nA flame graph draws many stacks together. The width of a box shows how many samples include that function, counting the functions it called. Height shows how deep the calls go. Left to right is not time.\n\nThe picture can mislead. Function names may be missing, stacks may be cut short, and measuring has a cost of its own. A thread that is asleep hardly appears in CPU samples at all. To explain waiting, you also need evidence of when it was off the CPU.' },
      { title: 'Use approved event aggregation when it answers the question', text: 'Extended Berkeley Packet Filter (eBPF) lets an authorised user run small programs inside the kernel, attached to chosen points called hooks. Before one is loaded, a part of the kernel called the verifier checks its instructions, memory use and possible paths, and rejects unsafe programs.\n\nSuch a program can summarise events where they happen. It can count them, or sort delays into ranges, called buckets, in a small kernel table known as a map. Only the summary has to be copied out, so this suits frequent events.\n\nPrefer hooks documented as stable. A hook on an internal kernel function can break with the next version. What you may collect depends on your privileges, the kernel’s configuration and local rules.' },
    ],
    examples: [
      { title: 'Annotate two observations from one interval', text: `Take one 10 s interval, 12:00:00 to 12:00:10, for a service with one worker thread that handled 20 requests. Two tools watched it. The first output is a system-call trace of the slowest request, with the duration of each call at the end of the line. The second is a CPU profile for the whole interval, sampled 100 times per second, so one sample stands for 10 ms of CPU time.

~~~text
Observation 1: system-call trace of the slow request
12:00:03.100  read(7, ..., 4096)  = 4096                    <0.002100>
12:00:03.103  futex(0x55d0, FUTEX_WAIT, ...) = 0            <0.180000>
12:00:03.284  write(8, ..., 128)  = 128                     <0.000120>

Observation 2: on-CPU profile, 12:00:00 to 12:00:10
total samples          400   (400 x 10 ms = 4.0 s of CPU)
  decode_samples       244
  parse_header         100
  everything else       56
~~~

| Observation | Value | What it says |
| --- | --- | --- |
| \`<0.002100>\` | 2.1 ms | The read took 2.1 ms from call to return. |
| \`<0.180000>\` | 180 ms | The wait call took 180 ms. Sleeping inside the call contributes to elapsed time while the thread is off CPU. |
| 400 CPU samples | 4.0 s of CPU | The thread was on the CPU for 4.0 s of 10 s, which is 40% utilisation. |
| 244 of 400 samples | 61% | Decode accounts for the largest share of the CPU time that was used. |

Averaged over 20 requests, the samples estimate 200 ms of CPU per request. The actual CPU time of the slow request could differ from that average. The 180 ms lock wait is directly measured for that request, so investigate it first. Use [Diagnose resource pressure with the USE method](#course/os/os-diagnostics-use-method) to look for runnable queueing and brief bursts that an interval average could hide. Decode is the largest sampled CPU cost. Check how many of the 20 requests waited for the lock before deciding which change will improve the tail.` },
      { title: 'Compare compute and lock wait', text: 'A synthetic profile has 1,000 on-CPU samples, 610 beneath decode_samples. A separate off-CPU profile records 180 ms of futex wait across several stacks. Decode dominates sampled CPU activity. The lock wait is a separate latency hypothesis. Compare a controlled run with less decoder work, then test a lock scope change while holding offered load fixed.' },
    ],
    applications: 'On an approved Linux lab host, try `perf stat -e task-clock -- true` for a child you launch. The command returns a counter, like this synthetic transcript: `0.45 msec task-clock # 0.470 CPUs utilized`, where the value varies by host. For stack reasoning, compare two synthetic 10 s windows under the same load. A has 610 of 1,000 CPU samples beneath decode_samples, with 20 ms of request-thread lock wait. B has 210 of 1,000 samples beneath decode_samples, with 180 ms of request-thread lock wait. Which bottleneck would you investigate first in each window? Test a smaller decoding workload for A and measure request latency against the lock-hold duration in B. If profiling is denied, complete the comparison using these snapshots.',
    questions: [
      { prompt: 'What can you infer from a wide frame on the left of an on-CPU flame graph?', answer: 'Many samples belong to that stack segment. Its left position does not show when it ran.' },
      { prompt: 'Which evidence helps explain slow requests from a mostly sleeping daemon?', answer: 'Compare off-CPU waits, call durations and pressure or queue metrics in the same interval. A CPU profile alone underrepresents sleeping time.' },
    ],
    sources: [flameGraphs, manual('strace', 1), upstream('Perf events and tool security', 'admin-guide/perf-security'), upstream('eBPF verifier', 'bpf/verifier')],
  },
  {
    id: 'os-virtualization-security',
    figureAfter: 'Layer access controls with independent jobs',
    title: 'Virtual machines and layered Linux isolation',
    summary: 'Compare running a separate guest kernel with sharing the host kernel under layered controls.',
    minutes: 35,
    prerequisites: ['os-namespaces-cgroups', 'os-permissions-users-capabilities'],
    markdown: true,
    intuition: 'Two families can share one house with locked rooms, or live in two separate houses. The shared house is cheaper to run, but everyone relies on the same foundations and front door.\n\nContainers share the host’s kernel. A virtual machine brings its own. The gateway’s owner must choose which separation fits a decoder from an outside supplier.',
    conceptFigures: {
      'Run a second kernel when the boundary requires one': 'kernel-sharing',
      'Evaluate where a failure would propagate': 'failure-reach',
    },
    concepts: [
      { title: 'Run a second kernel when the boundary requires one', text: 'A virtual machine (VM) looks like a complete computer to the software inside it. It has virtual CPUs, memory and devices, and it starts its own operating system, the guest. A hypervisor controls what the guest can use of the real machine, the host. On Linux, the Kernel-based Virtual Machine (KVM) uses processor features built for this, and an ordinary program usually provides the virtual devices.\n\nA container has no kernel of its own. Its processes make system calls to the host’s kernel, with a limited view and a limited budget. That makes it lighter, and it also means that a fault in the host kernel can affect every container.\n\nBoth need care. Keep the host updated, and check which devices, directories and passwords each workload is given.' },
      { title: 'Layer access controls with independent jobs', text: 'No single control does everything. Several work together, each with its own question:\n\n- **System calls.** Linux seccomp limits which kinds of request a process may make to the kernel. Its filter sees the call number and simple arguments, but it cannot look up the file name behind an argument.\n- **Files and objects.** File permissions, and mandatory access control (MAC) policies set by the administrator, decide which files may be used. SELinux and AppArmor are two such systems.\n- **Privileges.** Capabilities grant single administrator rights.\n- **Visibility.** Namespaces decide what a process can see.\n- **Amounts.** Control groups decide how much it can use.\n\nA request must pass every check that applies to it. If one check is wrong, another may still stop the damage.' },
      { title: 'Evaluate where a failure would propagate', text: 'Assume that the workload is broken or hostile, and ask what it could reach. List the data it can read, the data it can change, the accounts it can use, and the services that depend on it.\n\nThen test the controls in an environment you can throw away. Try actions that should work and actions that should be refused. Repeat the test after updating the kernel or the software that runs the workload.\n\nIf different customers share the machine, look beyond the kernel. Their disks and networks need boundaries too.' },
    ],
    examples: [{ title: 'Isolate a vendor decoder from field records', text: 'A small fixed-trust decoder can run with a dedicated identity, read-only input and write access only to its spool. For an independently supplied decoder with low trust, a VM with explicit input handoff, resource limits and minimal peripherals provides a separate kernel boundary. The operation must still control what leaves the guest and protect the hypervisor and guest update path.' }],
    questions: [
      { prompt: 'What feature of a VM matters when the application needs a different kernel configuration?', answer: 'It boots a guest kernel with its own configuration. A shared-kernel container uses the host kernel configuration.' },
      { prompt: 'Which control should decide whether a daemon may write the checkpoint directory?', answer: 'Use ordinary filesystem permissions and applicable MAC policy for object access. A syscall policy can independently constrain which interfaces the daemon invokes.' },
    ],
    sources: [upstream('KVM API · General description', 'virt/kvm/api'), upstream('Seccomp BPF', 'userspace-api/seccomp_filter'), upstream('Linux Security Module Usage', 'admin-guide/LSM/index')],
  },
  {
    id: 'os-restricted-nonroot-envs',
    figureAfter: 'Use the authorised transfer path',
    title: 'Build and run without root or public network access',
    summary: 'Prepare compatible software and dependencies so someone can run it in a user workspace without public network access.',
    minutes: 35,
    prerequisites: ['os-permissions-users-capabilities', 'os-systemd-shell-automation'],
    markdown: true,
    intuition: 'Packing for a cabin with no shops nearby means checking the plugs, the stove and the list before you leave. One missing part can make everything else useless.\n\nThe target gateway has no public internet access, and you do not have administrator rights on it. Everything must be prepared, checked and carried in.',
    conceptFigures: {
      'Inventory the target before transporting artifacts': 'fit-the-target',
      'Match execution to available delegation': 'user-number-map',
    },
    concepts: [
      { title: 'Inventory the target before transporting artifacts', text: 'Write down what the target has: the processor type, the versions of its interpreter and libraries, the directories you may write to, its service manager and its resource controls. If something must be compiled, list the compiler and libraries it needs.\n\nMatching the processor is not enough. A ready-built program can still fail because a library on the target is too old. A Python virtual environment keeps packages separate, but it still uses the Python already on the machine.\n\nFor C or C++ code with an existing compiler, you can install into your own directory, such as $HOME/.local, instead of a system directory. Test on a machine that matches the target.' },
      { title: 'Use the authorised transfer path', text: 'Some restricted networks offer an approved proxy or an internal copy of the package server, called a mirror. A fully offline machine needs every file brought to it in advance.\n\nPython packages come as files called wheels, and a folder of them is a wheelhouse. It must contain the packages you asked for, the packages they need, and so on down the chain. That complete set is the dependency closure. Each wheel must also match the target’s Python version and platform.\n\nA hash is a short fingerprint calculated from a file’s contents. Lock the expected hashes in a list that you trust, and check the files against it on the target before installing. If you use a mirror, follow its approved settings and keep passwords out of recorded commands.\n\nIf something is missing, ask the owner for that exact item. Meanwhile, carry on with made-up test data.' },
      { title: 'Match execution to available delegation', text: 'Without administrator rights, you can use only what the owner has made available. A rootless container is one that an ordinary user can start. It uses a user namespace, in which user 0, the administrator inside, is really your own account outside. Other inside users map to a reserved range of numbers that the host has assigned to you, called subordinate IDs. Storage, networking and resource limits also depend on the host’s setup.\n\nYou may not need a container. An ordinary process with its own directory and a high port or a local socket is often enough. A user-level service manager can supervise it, if the system offers one.\n\nWrite down which controls were really enforced in your test, and who is responsible for the production settings.' },
    ],
    examples: [{
      title: 'Replay staged Python inputs offline',
      text: 'In a new workspace containing an approved wheelhouse, hash-locked requirements and a trusted gateway.py, use the existing Python interpreter. The lock file should name packages, versions and hashes without remote URLs or index options. Setting PIP_CONFIG_FILE to /dev/null disables configuration files that could add other package locations. The gateway example reads local synthetic input and assumes the depicted command-line interface.\n\n```sh\npython3 -m venv .venv &&\n  PIP_CONFIG_FILE=/dev/null .venv/bin/python -m pip --isolated install --no-index \\\n    --find-links ./wheelhouse --only-binary=:all: --require-hashes \\\n    -r ./requirements.lock &&\n  .venv/bin/python ./gateway.py --input ./synthetic-samples.csv\n```\n\nIf the runtime is absent, ask the owner for the matching offline toolchain. Preserve the failure output, tool versions and bundle check results. If the user manager is unavailable, capture a foreground replay and document the supervisor validation step on the target.',
    }],
    questions: [
      { prompt: 'All top-level wheels are staged, yet an offline install cannot find a nested dependency. What changes?', answer: 'Resolve and lock the full dependency closure on the approved staging system for the target platform, then transfer the verified bundle and rerun offline.' },
      { prompt: 'A workspace replay passes but cgroup controllers are unavailable. What should the deployment report claim?', answer: 'It verifies the unprivileged program and inputs. Enforcement of resource limits remains to be verified on a target with delegated controllers.' },
    ],
    sources: [
      { label: 'Python documentation · Creation of virtual environments', url: 'https://docs.python.org/3/library/venv.html' },
      { label: 'pip documentation · pip install options', url: 'https://pip.pypa.io/en/stable/cli/pip_install/' },
      { label: 'Rootless Containers · Subordinate UIDs and GIDs', url: 'https://rootlesscontaine.rs/getting-started/common/subuid/' },
      unitManual('systemd.resource-control'),
    ],
  },
];
