import { flameGraphs, manual, unitManual, upstream, useMethod } from './sources.js';

export const services = [
  {
    id: 'os-permissions-users-capabilities',
    figureAfter: 'Extra entries still obey a mask',
    title: 'Service identities, permissions and capabilities',
    summary: 'Trace why a file cannot be opened and grant a service just the rights it needs.',
    minutes: 35,
    prerequisites: ['os-filesystems-inodes-fds'],
    concepts: [
      { title: 'Follow access through the path', text: 'A process has user and group identifiers (UIDs and GIDs) along with supplementary groups. Ordinary file mode bits describe read, write and execute permissions for the owner, group and others. Reading a file by path requires search permission on each containing directory and read permission at the file. In a directory, execute means search and read means list entries. Directory write and search control creation and removal, subject to rules such as the sticky bit on shared temporary directories.' },
      { title: 'Extra entries still obey a mask', text: 'A POSIX-style access control list (ACL) can grant access to more named users or groups. The mask limits effective access for named users and group-class entries. Inspect actual identity, each path component and effective ACL output before changing mode bits. On managed systems, mandatory policy can impose an additional check. Changing a spool to mode 0777 exposes much more authority than a decoder needs.' },
      { title: 'Split special privileges into specific authorities', text: 'A set-user-ID (setuid) executable may run with the file owner as its effective user. This changes authority for the executable and its inputs, increasing the importance of a narrow interface. Linux capabilities divide traditional root authority into specific checks. CAP_NET_BIND_SERVICE permits binding privileged Internet ports where the network namespace sets the low-port threshold above that port. A dedicated unprivileged identity can use a higher port or receive a listening descriptor from an approved supervisor. Explicitly granting a capability requires an authorised configuration and a review of what else the service inherits.' },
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
    concepts: [
      { title: 'Different tasks can see different objects', text: 'A namespace lets groups of processes see different versions of a resource. Two isolated groups can each have a process numbered 1 because they use separate process-numbering views. A process identifier (PID) namespace provides a numbering domain, a mount namespace scopes the mount tree, a network namespace scopes interfaces, routing and sockets, and a user namespace maps identities and their scoped privileges. A task with one host PID can have a different PID inside a child namespace. A suitable procfs mount is needed to present the intended PID view. These processes still use the same Linux kernel.' },
      { title: 'Budget a group and its descendants', text: 'Control groups (cgroups) organise tasks into a hierarchy. Controllers meter and distribute resources under parent limits. With cgroup v2, cpu.weight influences relative shares among competing siblings, while cpu.max specifies a maximum CPU time per period for fair-class work. Real-time policies have different controls. BPF schedulers may implement cgroup bandwidth through their own support. A memory.high threshold causes reclaim and throttling pressure. A memory.max ceiling can lead to cgroup out-of-memory handling if reclaim cannot resolve the charge. Memory accounting can include charged page cache. Controller availability and write access depend on configuration and delegation.' },
      { title: 'Read the limits and the counters in the same scope', text: 'Find the process’s cgroup from /proc/PID/cgroup, then use the corresponding controller files when visible. Compare memory.current and memory.stat to the configured thresholds. Read deltas for high, max, oom and oom_kill. The hierarchical memory.events counters can include descendants. The memory.events.local oom_kill counter counts victims in the group, including victims of a host-wide OOM kill. Compare local and ancestor max and oom deltas with the timestamped OOM record to identify the initiating constraint. An exit signal alone cannot establish an OOM cause.' },
    ],
    examples: [{ title: 'An idle host still throttles a busy group', text: 'A cgroup has cpu.max of 50000 100000, in microseconds. Its budget is 50,000 µs / 100,000 µs = 0.5 CPU on average over a sustained interval. Two threads can exhaust that budget before the period ends. Inspect deltas of nr_throttled and throttled_usec in cpu.stat, plus request latency. Inspect ancestor cpu.stat too if a parent quota could be binding.' }],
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
    concepts: [
      { title: 'Describe ordering and requirements separately', text: 'A systemd unit describes a managed object such as a service. After orders units if both are queued. Wants and Requires pull units into a transaction with different failure semantics. Ordering alone does not pull a dependency in. A running process and an application ready to serve requests are separate observations. Type=exec establishes successful execution of the binary, while a compatible Type=notify daemon can explicitly report readiness.' },
      { title: 'Bound resource use and failure recovery', text: 'Use a dedicated identity, explicit writable storage and resource settings for CPU, memory and task count. On a unified cgroup hierarchy, MemoryHigh controls pressure and MemoryMax supplies a final ceiling. CPUQuota describes fair-class bandwidth as a percentage of one CPU. Restart=on-failure can recover transient failures, while start limits and logs keep persistent failure visible. On shutdown, a bounded service should coordinate the drain in its normal loop before TimeoutStopSec expires.' },
      { title: 'Make shell failures satisfy the caller’s contract', text: 'Use a declared interpreter and quote expansions that should stay one argument. In POSIX sh, use explicit checks for important failures. Bash supports pipefail, while set -e has control-flow exceptions and set -u requires deliberate handling of optional values. A Bash script may choose set -euo pipefail as a baseline and still check critical commands. systemd ExecStart uses its own argument parsing. Invoke a shell explicitly only for a script that needs one.' },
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
    concepts: [
      { title: 'Start with a symptom and an interval', text: 'The utilisation, saturation and errors (USE) method asks three questions for each resource. How busy was it? What work waited or stalled? What failed? Define the scope and measure through the same symptom window. Convert cumulative counters into changes across that window. Compare with a known healthy interval under comparable load. Pressure Stall Information (PSI) estimates how often work is stalled on CPU, memory or input/output. The some line represents at least one stalled task in the measured scope.' },
      { title: 'Use matching Linux observations', text: '| Resource | Activity | Waiting or failure evidence |\n| --- | --- | --- |\n| CPU | CPU times in vmstat or service cpu.stat | runnable work, CPU pressure and quota throttling |\n| Memory | free -h, service memory.current | memory pressure, swap changes, allocation and OOM events |\n| Block I/O | iostat device operations and bandwidth | await, queue depth and device errors |\n| Network | interface bytes from ip -s link | drops and error deltas, socket queues from ss and retransmissions where available |\n\nDisk await includes queue and service time. Device busy percentage does not give a universal saturation threshold for parallel devices. Network software queues and physical interface counters answer different questions. Scope and interval matter more than a familiar-looking percentage.' },
      { title: 'Choose an observation that can disprove your story', text: 'Queue growth with idle host CPUs can indicate a service CPU quota, a lock wait or downstream backpressure. Compare per-service throttling and local socket or device queues. Many visible file descriptors can be normal with many concurrent clients. A growing count under constant load, paired with file-open errors, is stronger evidence. Confirm correlation with application latency or throughput before tuning.' },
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
    markdown: true,
    title: 'Trace system calls and profile CPU or wait time',
    summary: 'Choose whether to record system calls, running code or time spent waiting, and read the result within its limits.',
    minutes: 55,
    prerequisites: ['os-diagnostics-use-method'],
    concepts: [
      { title: 'Trace an interface when the question is about calls', text: 'strace records system calls and signals, and can measure call durations. It can reveal unexpected short reads, failed opens or long waits. A read duration can include time off CPU and should not be read as CPU consumption. Tracing changes timing and can expose argument data. Prefer a short capture of a synthetic command you launch, and record permission failures as a constraint.' },
      { title: 'Use sampling to explain where work runs', text: 'Linux perf can count or sample events such as CPU cycles or software events. A sampled stack flame graph groups stacks. The horizontal width of a frame represents sample weight for that stack segment including descendants. Vertical height is stack depth, and horizontal position is not time. Missing symbols, inaccurate unwinding, measurement overhead and scope can bias a comparison. To explain waiting, pair CPU samples with scheduler or wait evidence. A thread asleep on a lock may contribute few on-CPU samples.' },
      { title: 'Use approved event aggregation when it answers the question', text: 'Extended Berkeley Packet Filter (eBPF) lets authorised programs run at supported kernel hooks. A verifier analyses instructions, memory accesses and possible execution paths before loading. Tracing programs can count events or accumulate latency into buckets in maps, which are kernel-managed data structures. Stable semantic events are usually easier to compare across releases than an internal function probe. Hook availability, privilege, kernel configuration and allowed collection scope vary.' },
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
    concepts: [
      { title: 'Run a second kernel when the boundary requires one', text: 'A virtual machine (VM) provides virtual CPUs, memory and devices on which a guest OS boots its own kernel. A hypervisor mediates the guest’s access to host resources. The Linux Kernel-based Virtual Machine (KVM) subsystem provides hardware-assisted virtualisation interfaces, and a user-space monitor commonly provides device emulation and management. Containers instead share the host’s kernel with isolated views and budgets. Both designs require host maintenance and validation of the devices, mounts and credentials exposed to workloads.' },
      { title: 'Layer access controls with independent jobs', text: 'Linux seccomp filters reduce the system-call surface exposed to a process. Seccomp-BPF uses a filter over system call number, architecture and certain argument values. It cannot inspect a pathname through a pointer. Use file ownership and mandatory access control (MAC), such as SELinux labels or AppArmor profiles, to govern object access. Namespace visibility, resource ceilings, capabilities and policy enforcement solve separate parts of the design.' },
      { title: 'Evaluate where a failure would propagate', text: 'List data the workload may read, data it can change, identities it can use, and the availability it requires. Test the chosen policy with ordinary allowed and denied application actions in a disposable environment. Confirm that updating the runtime or kernel preserves the needed behaviour. For separate tenants, include disk and network boundaries around the guest as well as the guest’s kernel boundary.' },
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
    concepts: [
      { title: 'Inventory the target before transporting artifacts', text: 'Record CPU architecture, interpreter and library versions, compiler and link dependencies, writable directories, service manager and available resource controls. A virtual environment isolates Python package paths and still depends on a compatible base interpreter. A prebuilt binary can depend on an incompatible runtime library even when the architecture matches. For an existing C or C++ toolchain, install with a user prefix such as $HOME/.local or a dedicated workspace and test on a matching host.' },
      { title: 'Use the authorised transfer path', text: 'A restricted network can have a vetted proxy or internal mirror, while an offline host needs pre-staged artifacts. Request a wheelhouse with the full transitive dependency closure, locked hashes and matching platform and interpreter tags. Validate the expected release bundle against a trusted manifest before installing. Use the approved endpoint and trust configuration when an internal mirror is available, keeping credentials out of command transcripts. If artifacts or runtimes are missing, provide the owner with a concrete request and use a synthetic replay meanwhile.' },
      { title: 'Match execution to available delegation', text: 'A rootless container commonly uses Linux user namespaces and subordinate ID mappings approved by the host. Storage drivers, user networking and cgroup delegation can vary. In a constrained environment an ordinary unprivileged process with an isolated writable directory and a high port or local socket may be enough. A user service manager can supervise it where supported. Record which controls were actually enforced and who owns any production settings.' },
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
