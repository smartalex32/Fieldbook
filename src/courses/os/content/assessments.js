// Each tuple specifies a correct choice, its location, two distractors and feedback.
function item(id, lessonId, prompt, answer, correct, distractors, explanation) {
  const choices = [...distractors];
  choices.splice(correct, 0, answer);
  return { id, lessonId, prompt, choices, correct, explanation };
}

const formative = {
  'os-abstractions-user-kernel': [
    ['decode', 'The gateway computes a checksum over bytes already in its own readable memory. What privilege is needed?', 'Ordinary user-mode execution', 1, ['A privileged device operation', 'A new kernel entry for each byte'], 'The checksum uses existing memory and ordinary instructions. Kernel authority is needed to establish access, not for each permitted read.'],
    ['library', 'A formatted output function appends text to its existing buffer. When is a write syscall required?', 'When the library submits bytes to a kernel-managed handle', 2, ['Immediately on every formatting call', 'When the next arithmetic instruction runs'], 'The library owns the buffer in user space and can batch writes.'],
  ],
  'os-syscalls-boot-init': [
    ['short', 'A trace reports read(3, …, 1024) = 24. How much input did that call deliver?', '24 bytes', 0, ['1,024 bytes', '3 bytes'], 'The return value counts bytes delivered, the third argument is a ceiling and the first identifies the descriptor.'],
    ['root', 'A log ends at “cannot mount real root” in early user space. Which stage has been reached?', 'Linux and its initramfs', 1, ['Only the UEFI firmware', 'The real root’s service manager'], 'The initramfs runs after kernel entry and precedes handoff to the services on the real root.'],
  ],
  'os-processes-threads-lifecycle': [
    ['exec', 'The forked worker runs exec successfully. What should the supervisor track?', 'The original child PID', 2, ['The parent PID as the worker', 'A new PID returned by exec'], 'Exec replaces the image without creating a new process.'],
    ['reap', 'A child has state Z while the parent continues. What action releases that child status?', 'The parent collects it with wait', 0, ['The scheduler dispatches the child again', 'The parent sends it a second termination signal'], 'The child already exited. The retained state exists so its parent can collect the result.'],
  ],
  'os-cpu-scheduling-context-switch': [
    ['response', 'A task arrives at 4 ms, starts at 7 ms and finishes at 12 ms. Which pair is response and turnaround?', '3 ms and 8 ms', 1, ['7 ms and 12 ms', '5 ms and 8 ms'], 'Subtract 4 ms from first service and from completion, respectively.'],
    ['deadline', 'The lag and virtual-deadline pairs are A (−1, 2), B (0, 5) and C (+1, 4). Which task is eligible with the earliest deadline?', 'Task C', 2, ['Task A', 'Task B'], 'A is ineligible because its lag is negative. Both B and C are eligible, and C has the earlier virtual deadline.'],
  ],
  'os-virtual-memory-paging': [
    ['split', 'With 4 KiB pages, page 3 maps to frame 7. Translate virtual address 0x3ABC.', '0x7ABC', 0, ['0x3AB7', '0x7ABC0'], 'Substitute the frame for the virtual page and preserve the low 12 bits.'],
    ['emat', 'The TLB lookup is 1 ns, memory is 100 ns, hit rate is 95%, and one level is walked on a miss. What is serial EMAT?', '106 ns', 1, ['101 ns', '201 ns'], 'All references cost 101 ns before walk costs. Five percent incur a further 100 ns, giving 106 ns.'],
  ],
  'os-page-faults-mmap-cow': [
    ['resident', 'A child first writes a still-shared anonymous page after fork. No storage access occurs. What event explains a new physical frame?', 'A minor copy-on-write fault', 2, ['A major read from the swap device', 'A TLB hit with no permission check'], 'The protected mapping is still shared and the kernel can make a private copy in memory.'],
    ['truncate', 'A reader maps a file and a writer must publish a shorter version. Which scheme preserves the reader’s original file object?', 'Publish a separate file with same-filesystem rename', 0, ['Truncate the original file before writing', 'Overwrite through a shared mapping'], 'Rename changes which object the name reaches. The old mapping retains its existing file object.'],
  ],
  'os-heap-stack-swap-oom': [
    ['cache', 'A host has 80 MiB free, 2 GiB available and no measured stalls. What is the best interpretation?', 'The snapshot is consistent with healthy caching', 1, ['The host is already thrashing', 'The daemon can safely allocate another 2 GiB'], 'The host estimate includes reclaimable memory. A service limit or a later interval may tell a different story.'],
    ['pss', 'A worker has 30 MiB private and shares 120 MiB equally with one other worker. What PSS does the model predict?', '90 MiB', 2, ['150 MiB', '60 MiB'], 'Charge all 30 MiB private and half of the 120 MiB shared.'],
  ],
  'os-filesystems-inodes-fds': [
    ['unlink', 'Two descriptors share one description. The last directory name is unlinked. When can the simplified model reclaim the inode?', 'After both descriptor references are closed', 0, ['Immediately after unlink succeeds', 'After the first descriptor closes'], 'A shared open description stays alive with either descriptor.'],
    ['offset', 'Two processes independently open the same file for reading. Which objects stay separate?', 'Their open descriptions and current offsets', 1, ['Their copies of the underlying inode', 'Their copies of the filesystem directory entry'], 'Independent opens create their own descriptions, while the name can resolve to the same file.'],
  ],
  'os-buffered-io-page-cache': [
    ['visibility', 'A reader can see a newly written checkpoint, but no sync has run. Which property has this observation established?', 'Visibility to the reader', 2, ['Survival after power loss', 'Durable creation of the directory entry'], 'Buffered state can be visible while still in RAM.'],
    ['directory', 'Which remaining sync covers publishing the new name after syncing the file and renaming it?', 'Synchronise the containing directory', 0, ['Flush the reader’s stdio buffer', 'Sync the source executable'], 'The changed name is directory metadata.'],
  ],
  'os-devices-drivers-interrupts': [
    ['defer', 'Device completion needs to queue work that may sleep. What is a suitable Linux context?', 'A workqueue worker', 1, ['A hard interrupt handler', 'A softirq handler'], 'Workqueue workers run in process context. The hard callback and ordinary softirq context have tighter blocking restrictions.'],
    ['wait', 'A task wakes at 6 ms and starts running at 9 ms. Which interval measures runnable scheduling wait?', '3 ms', 2, ['6 ms', '9 ms'], 'The waiting is measured from runnable wakeup to dispatch.'],
  ],
  'os-ipc-pipes-signals-sockets': [
    ['pipe', 'A pipe reader has consumed all data but waits after the only intended writer exits. What is a likely cause?', 'Another process retained a write descriptor', 0, ['The last reader closed its own write buffer', 'The read side uses a short byte count'], 'End of file requires all write-end references to be closed.'],
    ['signal', 'A C service receives SIGTERM. Where should it normally sync application state?', 'In the main loop after receiving notification', 1, ['Inside the handler with normal application locks', 'After replacing SIGTERM with SIGKILL'], 'The handler should limit itself to allowed operations. The main code owns coordinated shutdown.'],
  ],
  'os-permissions-users-capabilities': [
    ['traverse', 'A file grants group read and its containing directory denies search to that group. What should be checked first?', 'Whether the process may traverse the directory', 2, ['Whether the process can bind a low port', 'Whether the file grants data execution'], 'Path lookup checks search permission along the path before file access.'],
    ['identity', 'A daemon is behind an approved local listener. How can it avoid root and privileged-port capability?', 'Have it accept a passed socket or bind a permitted high port', 0, ['Set its executable to run with the root owner identity', 'Give it unrestricted access to the service directory'], 'Both listener handoff and high ports can meet the requirement with less authority.'],
  ],
  'os-namespaces-cgroups': [
    ['budget', 'A workload sees itself as PID 1 and is limited to 0.5 CPU. Which mechanism enforces bandwidth?', 'The cgroup CPU quota', 1, ['The PID namespace', 'The network namespace'], 'Namespaces control visibility. A quota in cpu.max sets maximum CPU bandwidth.'],
    ['memory', 'The service’s local oom_kill counter increased. What would identify a local memory limit as the trigger?', 'Local max and oom deltas aligned with the kernel OOM record and checked against ancestor limits', 2, ['The victim count by itself', 'A host MemFree snapshot from the same interval'], 'The victim count includes processes in the cgroup killed by any OOM killer. Check which limit initiated the decision.'],
  ],
  'os-systemd-shell-automation': [
    ['order', 'After=collector.service was added. Why can the daemon still start without the collector?', 'After constrains ordering only when both units are queued', 0, ['After marks the collector as the restart handler', 'After controls the daemon’s process user'], 'Dependency and ordering directives express separate constraints.'],
    ['failure', 'The preflight cannot open a deleted input after its readability check. What must the script report?', 'Failure from the actual attempted read', 1, ['Success from the earlier readability result', 'Success because the path expansion was quoted'], 'A path can change between check and use, so propagate the command failure.'],
  ],
  'os-diagnostics-use-method': [
    ['interval', 'A network interface has 1,204 historical drops. What would connect drops to a recent latency spike?', 'The drop delta in the same interval and interface scope', 2, ['The accumulated drop count by itself', 'CPU utilisation from the previous boot'], 'Time-aligned changes are needed to compare the resource evidence with the symptom.'],
    ['local', 'The machine is idle overall but the daemon’s CPU throttle count rises. What scope is likely important?', 'The daemon’s cgroup and its ancestors', 0, ['Only global swap capacity', 'Only the process’s virtual address range'], 'A service quota can delay a task on an otherwise idle host.'],
  ],
  'os-tracing-perf-ebpf': [
    ['width', 'One frame spans 60% of a CPU flame graph. What does its width measure?', 'Its share of the sampled stacks including descendant samples', 1, ['A contiguous first 60% of wall time', 'Its share of elapsed time asleep'], 'Grouped sample width is independent of timeline order.'],
    ['scope', 'A child command’s perf request is denied on a managed host. What is the appropriate evidence path?', 'Use the fixture or request an approved scoped capture', 2, ['Treat denial as a zero count', 'Interpret old samples as measurements of this run'], 'A denied recording left an evidence gap. A fixture supports interpretation, and a scoped capture can support a live claim.'],
  ],
  'os-virtualization-security': [
    ['guest', 'A workload requires a different kernel configuration. Which boundary supports that directly?', 'A VM running its own guest kernel', 0, ['A separate mount namespace', 'A lower cgroup memory ceiling'], 'The VM runs a different kernel. Both Linux controls still use the host kernel.'],
    ['path', 'Which layer can enforce which labelled files an application may write?', 'Mandatory access control policy', 1, ['The CPU quota controller', 'A syscall-number condition by itself'], 'Object access policy can inspect labels and object identity independently of syscall filtering.'],
  ],
  'os-restricted-nonroot-envs': [
    ['closure', 'An offline wheelhouse has the project wheel but lacks a required dependency. What should staging include?', 'A compatible, hash-locked dependency closure', 2, ['A second copy of the top-level project wheel', 'An interpreter from a different architecture'], 'Every required transitive package must be available for the target.'],
    ['manager', 'The foreground replay succeeds without a user service manager. Which claim is supported?', 'The app runs as the workspace identity with the tested inputs', 0, ['The system unit’s restart policy was enforced', 'The cgroup’s memory ceiling was measured'], 'Supervisor behaviour and limits require a suitable target manager and delegation.'],
  ],
};

export function attachChecks(lessons) {
  return lessons.map(lesson => ({
    ...lesson,
    ...(lesson.lab ? { illustration: false } : { figureAfter: lesson.concepts[1].title }),
    knowledgeCheck: {
      id: `${lesson.id}-check`,
      title: 'Check your reasoning',
      questions: formative[lesson.id].map(([id, ...question]) => item(id, lesson.id, ...question)),
    },
  }));
}

export const unitChecks = {
  boundaries: {
    title: 'Trace two gateway failures',
    task: 'Draw the boot path from firmware to the service, and the read path from the daemon to the kernel. Annotate where a missing root volume and a short read belong. Capture a child trace or use the supplied trace.',
    criteria: ['Identify the two boundaries and label the evidence before each.', 'State the number of bytes returned and why it differs from the request size.'],
    questions: [
      item('boundary', 'os-abstractions-user-kernel', 'A working service cannot open a file because access is denied. Which stage is directly implicated?', 'The kernel’s access decision for the open request', 1, ['The firmware selecting a boot entry', 'The library formatting a string'], 'The service is running and the pathname request crossed into the kernel.'),
      item('boot', 'os-syscalls-boot-init', 'Which record helps establish a failure before PID 1’s service transaction?', 'The early boot record for mounting the root volume', 0, ['The daemon’s later open result', 'The daemon’s later exit status'], 'The service manager depends on having the intended real root available.'),
    ],
  },
  execution: {
    title: 'Repair a worker supervisor',
    task: 'In the process lab, reproduce and resolve an unreaped worker, then model an orphan. In the scheduler lab, compare first service to a short poll under FIFO and RR and record the extra switch time.',
    criteria: ['Record parent and child IDs and the exact action that removes the zombie.', 'Compare response and turnaround at the same arrival and CPU demand.'],
    questions: [
      item('pool', 'os-processes-threads-lifecycle', 'A pool has several exited workers and an overloaded runnable queue. Which fix directly removes zombie entries?', 'Collect completed child statuses', 2, ['Increase the scheduling quantum', 'Expand the CPU bandwidth'], 'Zombie cleanup requires wait. Scheduler tuning addresses a separate runnable workload.'),
      item('latency', 'os-cpu-scheduling-context-switch', 'Which measurement tests first-service improvement after switching from FIFO to RR?', 'Arrival-to-first-run delay of the short worker', 0, ['The count of retained child exit statuses', 'Only the long worker’s final finish time'], 'First-service delay is response time and matches the stated latency goal.'),
    ],
  },
  memory: {
    title: 'Account for a forked decoder',
    task: 'Replay a read and write of 3ABC in the fork scenario. Record frames and the fault type. Calculate EMAT at 95% hits with a 1 ns lookup, 100 ns per memory access, and one walked level. Explain why the estimate does not price the observed fault.',
    criteria: ['Identify the private writer frame and unchanged parent frame.', 'Use units and separate the resident-access timing model from fault and pressure evidence.'],
    questions: [
      item('access', 'os-page-faults-mmap-cow', 'A cached translation still points to a write-protected shared page. Which event can an attempted write produce?', 'A TLB hit followed by a copy-on-write fault', 1, ['A forced TLB miss followed by normal writable access', 'A guaranteed major page-in on storage'], 'The cached permissions still require fault handling for that write.'),
      item('usage', 'os-heap-stack-swap-oom', 'A fork briefly doubles summed RSS before either process writes. What should you inspect to estimate apportioned physical occupancy?', 'PSS for each process and the shared mapping', 2, ['The sum of VSZ across both processes', 'The parent’s virtual page offsets'], 'RSS can count shared pages twice. PSS apportions them.'),
    ],
  },
  storage: {
    title: 'Publish a replacement spool safely',
    task: 'Create and open two names of one inode in the lab, unlink both, then close the descriptors. Separately sketch the states of the old or new checkpoint at four crash points in the publication sequence.',
    criteria: ['Account for links and open references separately.', 'Distinguish the time of device completion from the persistence guarantee and include the directory sync.'],
    questions: [
      item('old', 'os-filesystems-inodes-fds', 'A reader opened the old spool before rename. What will its descriptor continue to reference?', 'The old open description and inode', 0, ['The new inode at the same path', 'A newly opened description at the new offset'], 'Changing the directory name leaves existing open descriptions intact.'),
      item('commit', 'os-buffered-io-page-cache', 'Device work completed for syncing a temporary file, then rename succeeds. Which step still matters for persistent publication?', 'Sync the containing directory and check the result', 1, ['Close the old reader’s descriptor before syncing any data', 'Wait for one more device interrupt without issuing a sync'], 'The name change has its own durability requirement.'),
    ],
  },
  communication: {
    title: 'Drain a local telemetry channel',
    task: 'Draw the descriptors held by a parent, writer and reader before and after pipeline setup. Walk through stopping intake, closing writer references, draining, syncing and reporting completion.',
    criteria: ['Label every inherited writer that must close.', 'Place compound cleanup outside the signal handler and bound the drain.'],
    questions: [
      item('inherited', 'os-ipc-pipes-signals-sockets', 'The writer closed its descriptor and exited. An inherited parent writer is still open. Can the reader reach EOF after the data drains?', 'Only after the parent’s writer is also closed', 2, ['Yes, immediately on the child exit', 'Yes, as soon as the parent reaps the child'], 'Exit and wait concern child status. The pipe continues to see the parent’s writer.'),
      item('drain', 'os-buffered-io-page-cache', 'The pipe drains cleanly and the gateway writes a replacement checkpoint. When can the plan claim a durable publication?', 'After the file and directory synchronisation succeed under the storage assumptions', 0, ['Once the last pipe writer closes', 'As soon as the output is visible to one reader'], 'Channel completion and persistence are independent properties.'),
    ],
  },
  services: {
    title: 'Specify a bounded service',
    task: 'Draft a workspace unit for a non-root spool processor. Include the writable location, a deliberate CPU ceiling, a pressure boundary and a hard memory limit. Explain deployment differences for a user manager.',
    criteria: ['Account for what the service can read and write as its own identity.', 'Map each resource setting to its effect and evidence of enforcement.'],
    questions: [
      item('limits', 'os-namespaces-cgroups', 'A service should begin reclaim before reaching an upper memory ceiling. Which controls fit?', 'Set a lower memory.high and a higher memory.max', 1, ['Set a PID namespace and adjust cpu.weight', 'Set a lower file mode and a higher task count'], 'The high threshold introduces throttling and reclaim, while max supplies the final limit.'),
      item('user', 'os-systemd-shell-automation', 'A non-root user manager lacks a delegated memory controller. How should the unit test be recorded?', 'Control enforcement is unverified for that manager', 2, ['The limit passed if the file parsed', 'The limit passed if the process started'], 'Parsing and launch cannot establish controller enforcement.'),
    ],
  },
  diagnostics: {
    title: 'Design an evidence-first incident response',
    task: 'Pick one gateway symptom and lay out an aligned measurement window with a baseline. Include a read-only source, a tracing fallback and the access boundary for recovery.',
    criteria: ['Record scope and separate observations from diagnosis.', 'Use an observation that could disprove the leading hypothesis.'],
    questions: [
      item('throttle', 'os-diagnostics-use-method', 'Host utilisation is low, and service throttle counters increase during the delay. Which comparison could support a CPU quota diagnosis?', 'Check latency and throttle deltas under the same workload and quota scope', 0, ['Compare host run-queue depth while ignoring the service quota', 'Compare application lock waits while holding no record of throttle intervals'], 'Comparable intervals can align throttling with the delayed requests.'),
      item('denied', 'os-restricted-nonroot-envs', 'The restricted target denies stack collection. What can a fallback verify?', 'Triage reasoning on synthetic data plus any permitted target observations', 1, ['The same measured stacks as a successful live trace', 'Kernel configuration that was never observed'], 'The fallback preserves evidence about what was tested and what remains uncertain.'),
    ],
  },
};

export const capstone = {
  id: 'cascade-gateway-capstone',
  title: 'Harden the Cascade Basin gateway and triage incidents',
  description: 'The score measures the closed triage items. Use the review criteria to evaluate the workspace project and operational handoff.',
  task: `Prepare a reproducible deployment and incident handoff for a fictional Cascade Basin receiver. It reads synthetic readings from a local file and publishes the count as a checkpoint.

### Stage and run
Use a new user-owned directory and a compatible existing Python 3 installation. Save this exercise code as gateway.py and create samples.txt containing three nonempty lines. No downloads are required for this standard-library baseline.

\`\`\`python
from pathlib import Path
import os
from tempfile import NamedTemporaryFile

def publish(directory, count):
    with NamedTemporaryFile(mode="w", dir=directory, encoding="utf-8",
                            delete=False) as temporary:
        temporary_path = Path(temporary.name)
        try:
            temporary.write(f"{count}\\n")
            temporary.flush()
            os.fsync(temporary.fileno())
        except OSError:
            temporary_path.unlink(missing_ok=True)
            raise
    try:
        os.replace(temporary_path, directory / "checkpoint.txt")
        dir_fd = os.open(directory, os.O_RDONLY | os.O_DIRECTORY)
        try:
            os.fsync(dir_fd)
        finally:
            os.close(dir_fd)
    finally:
        temporary_path.unlink(missing_ok=True)

if __name__ == "__main__":
    workspace = Path.cwd()
    with (workspace / "samples.txt").open(encoding="utf-8") as samples:
        count = sum(bool(line.strip()) for line in samples)
    publish(workspace, count)
\`\`\`

Run python3 gateway.py in that directory on a filesystem that supports directory synchronisation. Record the identity, interpreter version, expected and observed checkpoint, and result with samples.txt missing in a fresh workspace. A failed sync after rename is an uncertain commit. Explain how a rerun handles a complete checkpoint and account for a crash-abandoned temporary file. For a version with dependencies, specify a verified target-compatible wheelhouse and lock file using the restricted-environment lesson.

Draft a systemd service for this batch job with Type=oneshot, an approved non-root User, an explicit WorkingDirectory and persistent writable state. Adapt the resource limits and filesystem controls from the service lesson. The real-time receiver extension would need readiness, signal handling and bounded drain. Tie ExecStart to the staged interpreter and script by absolute path. Set WorkingDirectory to the approved state path that contains the staged samples.txt. Record bundle identity and verify that the launcher identity can read the staged inputs and write checkpoint.txt without root. For a supervised target test, collect the service identity, resolved executable and launch result from the approved service manager, and inspect effective CPU and memory settings while the cgroup is present. Arrange the evidence collection before launching a short-lived oneshot, whose cgroup may disappear after exit.

If no compatible target is available, use this labelled synthetic acceptance record. Bundle verified, interpreter /opt/cascade/.venv/bin/python, service UID 1203, working directory /var/lib/cascade, three lines accepted, exit 0, checkpoint 3, cpu.max 50000 100000, memory.high 201326592 bytes and memory.max 268435456 bytes. Describe which fields establish function or configuration, and which observations still require a real target. The local replay establishes only the observed workspace result.

### Explain three incident records

| Record | Before → during the 30 s symptom window |
| --- | --- |
| Cache or OOM | Host available 1,900 → 1,840 MiB and free 97 → 81 MiB. Service memory.current peaks at 256 MiB against a 256 MiB limit. Service-local oom_kill increments from 0 to 1. Local max and oom deltas and the kernel OOM record are missing. |
| Descriptor leak | Client count stays at 20. Open descriptors 34 → 250 while the limit stays 256. Filesystem allocation remains elevated after rotation. The writer still holds descriptors for deleted segments. |
| CPU scheduling | Host CPU busy 32% → 35%. Service cpu.max is 50000 100000. Its nr_throttled increases by 245 and request p95 latency rises from 12 to 73 ms. |

For each record, give a likely mechanism, one read-only check that could distinguish it from an alternative, a scoped correction, and an after-check using the same load window. Separate proposed production changes from workspace evidence.`,
  criteria: [
    'Include reproducible unprivileged command, target identity, runtime version, input and expected output, observed result and failure case.',
    'Include a bounded service draft, writable path reasoning and a test for effective enforcement as distinct from a successful parse.',
    'Distinguish the OOM victim’s cgroup from the initiating constraint and name the missing evidence. Explain inode lifetime after unlink and quota throttling despite spare host CPU.',
    'For each incident, name a falsifying observation and an acceptance measure. Identify unverified production assumptions and the responsible owner.',
  ],
  questions: [
    item('oom', 'os-namespaces-cgroups', 'Which observation best distinguishes the first record from healthy host caching alone?', 'The service-local oom_kill counter registered a victim during the symptom window', 1, ['Host unused memory fell during the sample', 'The service’s cached data approached the configured limit'], 'The counter places a victim in the service. Establish the initiating limit using local and ancestor max and oom deltas and the kernel OOM record.'),
    item('inode', 'os-filesystems-inodes-fds', 'Why can the deleted segments still occupy space?', 'The writer’s descriptors still reference the unlinked file objects', 0, ['All deleted names stay active until the next boot', 'The new segments use the same path names'], 'Unlink removes names. The open references continue to hold the old objects.'),
    item('quota', 'os-diagnostics-use-method', 'What should the CPU investigation prioritise?', 'Service bandwidth delay measured with aligned throttle and latency deltas', 2, ['More host memory based on the free column alone', 'Changing the size of the archive without measuring CPU delay'], 'A local quota can bind while the host as a whole is mostly idle.'),
    item('scope', 'os-restricted-nonroot-envs', 'What does a successful offline foreground run establish?', 'The selected inputs and program worked under the recorded workspace identity', 1, ['The production manager enforced the service ceiling', 'The daemon survived every target crash scenario'], 'The run supports functional evidence at its recorded scope.'),
  ],
};
