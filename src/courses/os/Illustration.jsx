import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

// Nodes are ordered top to bottom. A two-column row expresses parallel paths,
// while arrows express a transition along the path being taught.
const diagrams = {
  'os-abstractions-user-kernel': {
    title: 'Protected entry to the kernel',
    caption: 'An application invokes a system call across the hardware privilege boundary. The kernel checks the request and acts on the device. The application receives the result in user mode.',
    rows: [['Application', 'Library wrapper'], ['System call entry'], ['Kernel permission check'], ['Device or memory']],
  },
  'os-syscalls-boot-init': {
    title: 'Boot and system call paths',
    caption: 'The left path runs once during boot. The right path happens each time a running program makes a kernel request. The two paths meet in the kernel but begin in different states.',
    rows: [['UEFI / loader', 'User program'], ['Linux early boot', 'System call entry'], ['Mount real root', 'Kernel handler'], ['PID 1 services', 'Return to program']],
    parallel: true,
  },
  'os-heap-stack-swap-oom': {
    title: 'Virtual regions and their backing',
    caption: 'One address space can map thread stacks, heap pages, and executable and file pages. Anonymous pages can have swap backing. File pages can be cached and reloaded from their file. A virtual mapping can also be nonresident.',
    rows: [['Stacks and heap', 'Code and file maps'], ['Anonymous pages', 'File-backed pages'], ['RAM or swap', 'RAM or filesystem']],
    parallel: true,
  },
  'os-buffered-io-page-cache': {
    title: 'Stages along a buffered write',
    caption: 'Library flush moves bytes towards the kernel. Writeback and file synchronisation move file state towards persistent storage. Persisting a new name also calls for synchronising its directory.',
    rows: [['Application buffer'], ['Library flush'], ['Dirty page cache'], ['Writeback / file sync'], ['Storage']],
  },
  'os-devices-drivers-interrupts': {
    title: 'From device completion to CPU service',
    caption: 'The device signals completion. An immediate IRQ handler can defer further work. The driver wakes the waiter after the result is ready, and the scheduler later dispatches it.',
    rows: [['Device signals IRQ'], ['Immediate handler'], ['Deferred driver work'], ['Wake blocked task'], ['Scheduler dispatches']],
  },
  'os-ipc-pipes-signals-sockets': {
    title: 'Two independent parts of graceful shutdown',
    caption: 'On the left, data drains from the writer through the pipe to the reader. The reader reaches end of file only after all writer references close. On the right, a signal notifies the main loop, which can stop intake and finish ordinary cleanup.',
    rows: [['Writer output', 'SIGTERM'], ['Pipe buffer', 'Notify main loop'], ['Reader input', 'Drain and checkpoint']],
    parallel: true,
  },
  'os-permissions-users-capabilities': {
    title: 'Two ways to hand a daemon a listener',
    caption: 'A supervisor can pass an open descriptor. For self-binding, the daemon first requests the port. The kernel checks the namespace’s threshold and, when the port is privileged, the relevant capability. After a successful bind, the daemon can listen and accept.',
    rows: [['Supervisor binds', 'Bind request'], ['Passed descriptor', 'Privilege check'], ['Daemon accepts', 'Bind allowed']],
    parallel: true,
  },
  'os-namespaces-cgroups': {
    title: 'View isolation and budgeting use different interfaces',
    caption: 'PID 530 on the host may be PID 1 within an inner namespace. The task still belongs to a service cgroup with a budget inherited through its own hierarchy. The cgroup budget and namespace numbering answer different questions.',
    rows: [['Host sees PID 530', 'Parent cgroup'], ['Inner PID 1', 'Service cgroup'], ['Scoped PID view', 'CPU / memory budget']],
    parallel: true,
  },
  'os-systemd-shell-automation': {
    title: 'Service startup and failure recovery',
    caption: 'A unit enters the start transaction with its dependencies and ordering. After starting, a failure can trigger a restart. Repeated failures can hit a start limit and require an operator decision.',
    rows: [['Start transaction'], ['Start daemon'], ['Failure exit'], ['Retry within limit'], ['Limit reached: inspect']],
  },
  'os-diagnostics-use-method': {
    title: 'Take comparable observations for each resource',
    caption: 'Start with the affected resource and symptom interval. Compare how busy the resource was, what work waited, and what failed. Use the same scope and interval throughout.',
    rows: [['One resource'], ['One symptom interval'], ['Busy? Waiting? Errors?'], ['Compare baseline']],
  },
  'os-virtualization-security': {
    title: 'Guest kernel and shared kernel',
    caption: 'A virtual machine application calls its guest kernel above the hypervisor. An isolated Linux workload calls the host kernel directly through its normal interfaces. In both cases, devices and file or network connections must be scoped.',
    rows: [['Guest application', 'Container application'], ['Guest kernel', 'Namespaced view'], ['Hypervisor', 'Host kernel'], ['Host / hardware', 'Hardware']],
    parallel: true,
  },
  'os-restricted-nonroot-envs': {
    title: 'From approved staging to user-owned execution',
    caption: 'Resolve and verify artifacts for the target on an approved staging system. Transfer the bundle through the authorised channel, verify it on the target and install into a user-controlled environment.',
    rows: [['Compatible toolchain'], ['Verified artifact bundle'], ['Authorised transfer'], ['User-owned environment'], ['Offline run and record']],
  },
};

function Flow({ diagram }) {
  const { title, caption, rows, parallel } = diagram;
  const height = 20 + rows.length * 53;
  const centers = row => row.length === 1 ? [190] : [98, 282];
  return (
    <StaticFigure title={title} caption={caption} viewBox={`0 0 380 ${height}`}>
      {rows.slice(1).flatMap((row, index) => {
        const from = centers(rows[index]);
        const to = centers(row);
        const edges = parallel ? from.map((x, column) => [x, to[column]]) : from.flatMap(x => to.map(next => [x, next]));
        const top = 48 + index * 53;
        return edges.map(([x, next]) => (
          <path key={`${index}-${x}-${next}`} d={`M${x} ${top} L${next} ${top + 17} m-4 -4 l4 4 l4 -4`}
            fill="none" stroke="var(--muted)" strokeWidth="1.6" />
        ));
      })}
      {rows.flatMap((row, index) => row.map((label, column) => {
        const x = centers(row)[column];
        const y = 12 + index * 53;
        return (
          <g key={`${index}-${column}`}>
            <rect x={x - 83} y={y} width="166" height="36" rx="7" fill="var(--plot)"
              stroke={column === 0 ? 'var(--accent)' : 'var(--green)'} strokeWidth="1.8" />
            <text x={x} y={y + 23} textAnchor="middle" fill="var(--text)" fontSize="14.5">{label}</text>
          </g>
        );
      }))}
    </StaticFigure>
  );
}

function FlameGraph() {
  const frames = [
    ['gateway main loop', 18, 89, 344],
    ['decode samples · 610', 18, 57, 210],
    ['publish · 390', 228, 57, 134],
    ['parse record · 430', 18, 25, 148],
  ];
  return (
    <StaticFigure title="Read stack sample widths" viewBox="0 0 380 130"
      caption="Of 1,000 sampled on-CPU stacks, 610 pass through decode and 390 through publish. The parse function accounts for 430 of decode’s 610 samples. These grouped counts are not a timeline.">
      {frames.map(([label, x, y, width], index) => (
        <g key={label}>
          <rect x={x} y={y} width={width} height="29" rx="2" fill="var(--plot)"
            stroke={index === 2 ? 'var(--green)' : 'var(--accent)'} strokeWidth="1.8" />
          <text x={x + width / 2} y={y + 19} textAnchor="middle" fill="var(--text)" fontSize="13">{label}</text>
        </g>
      ))}
    </StaticFigure>
  );
}

export default function Illustration({ lesson }) {
  if (lesson.id === 'os-tracing-perf-ebpf') return <FlameGraph />;
  const diagram = diagrams[lesson.id];
  return diagram ? <Flow diagram={diagram} /> : null;
}
