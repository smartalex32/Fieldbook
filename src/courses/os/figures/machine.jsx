import React from 'react';
import { Arrow, Box, c, Cross, Device, Fields, Label, Ladder, ladderHeight, Region, Tag, Tick, Tracks, Wire } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';

/** A run of equal slots. Each item is [label, strength], or null for an empty slot. */
function Slots({ x, y, w, h = 26, items, fill }) {
  const slot = w / items.length;
  return <g>{items.map((item, index) => <g key={index}>
    <rect x={x + index * slot + 1} y={y} width={slot - 2} height={h} rx="3" fill={fill} fillOpacity={item ? item[1] : 0.02}
      stroke={item ? fill : tone.idle} strokeWidth="1.4" strokeDasharray={item ? undefined : '3 3'} />
    {item && <Label x={x + (index + 0.5) * slot} y={y + h / 2 + 5} size={13} halo="none">{item[0]}</Label>}
  </g>)}</g>;
}

function SharedMachine() {
  const D = ['D', 0.42];
  const M = ['M', 0.12];
  return <>
    <Region x={6} y={14} w={188} h={74} label="Decoder’s view" tone={tone.program} dash={null} />
    <Region x={206} y={14} w={188} h={74} label="Console’s view" tone={tone.program} dash={null} />
    <Label x={100} y={40} size={13}>my memory, all mine</Label><Label x={300} y={40} size={13}>my memory, all mine</Label>
    <Slots x={30} y={50} w={140} items={[D, D, D]} fill={tone.program} />
    <Slots x={230} y={50} w={140} items={[M, M, M]} fill={tone.program} />
    <Arrow x1={100} y1={92} x2={100} y2={110} color={tone.idle} doubleEnded /><Arrow x1={300} y1={92} x2={300} y2={110} color={tone.idle} doubleEnded />
    <Box x={6} y={114} w={388} h={34} lines={['The kernel shares out the real machine']} tone={tone.kernel} strong />
    {[['CPU time', [D, M, D, D, M, D]], ['Memory', [M, D, null, D, M, D]], ['Disk', [D, D, M, null, null, M]]].map(([name, items], row) => <g key={name}>
      <Label x={88} y={180 + row * 34} anchor="end" size={13} tone={tone.hardware}>{name}</Label>
      <Slots x={98} y={162 + row * 34} w={294} items={items} fill={tone.program} />
    </g>)}
    <Label x={200} y={274} size={13} tone={c.muted}>D decoder · M maintenance console</Label>
  </>;
}

function PrivilegeBoundary() {
  return <>
    <Box x={8} y={62} w={96} h={96} lines={['Decoder', 'ring 3']} tone={tone.program} strong />
    <rect x="176" y="32" width="54" height="156" rx="6" fill={tone.hardware} fillOpacity=".12" stroke={tone.hardware} strokeWidth="2" />
    <Label x={203} y={106} size={14}>MMU</Label><Label x={203} y={124} size={13} weight={500}>checks</Label>
    <Arrow x1={108} y1={80} x2={172} y2={62} color={tone.program} width={2.4} /><Label x={134} y={54} size={13}>read</Label>
    <Arrow x1={234} y1={58} x2={286} y2={58} color={tone.good} width={2.4} />
    <Box x={290} y={34} w={102} h={48} lines={['own page', 'read, write']} size={13} tone={tone.program} />
    <Arrow x1={108} y1={140} x2={172} y2={158} color={tone.program} width={2.4} /><Label x={134} y={174} size={13}>read</Label>
    <Wire d="M234 162H270" tone={tone.bad} dash="5 4" /><Cross x={262} y={162} />
    <Box x={290} y={138} w={102} h={48} lines={['kernel page', 'ring 0 only']} size={13} tone={tone.kernel} />
    <Arrow x1={203} y1={190} x2={203} y2={210} color={tone.bad} width={2.4} />
    <Box x={92} y={212} w={222} h={34} lines={['The kernel takes over and decides']} size={13} tone={tone.kernel} strong />
  </>;
}

function LibraryBuffer() {
  return <>
    <Region x={6} y={14} w={388} h={118} label="User space: no kernel needed" tone={tone.program} dash={null} />
    {['21.4', '21.6', '21.5'].map((value, index) => <g key={value}>
      <Label x={20} y={50 + index * 28} anchor="start" size={13} mono>{'print ' + value}</Label>
      <Arrow x1={104} y1={46 + index * 28} x2={186} y2={66 + index * 10} color={tone.program} />
    </g>)}
    <Slots x={190} y={60} w={190} h={32} items={[['21.4', 0.4], ['21.6', 0.4], ['21.5', 0.4], null]} fill={tone.program} />
    <Label x={318} y={112} size={13} tone={c.muted}>library’s buffer</Label>
    <path d="M6 148H394" stroke={tone.kernel} strokeWidth="2" strokeDasharray="6 4" />
    <Arrow x1={240} y1={96} x2={240} y2={174} color={tone.program} width={3.4} head={10} />
    <Label x={252} y={166} anchor="start" size={13}>one write call</Label>
    <Box x={150} y={178} w={180} h={34} lines={['Kernel gets all 12 bytes']} size={13} tone={tone.kernel} strong />
  </>;
}

function SyscallRoundTrip() {
  return <>
    <Ladder actors={[{ x: 62, label: 'Program', tone: tone.program }, { x: 286, label: 'Kernel', tone: tone.kernel }]} step={48} messages={[
      { from: 0, to: 1, label: 'read(3, buffer, 4096)', tone: tone.program, mono: true, side: 'checks FD 3,' },
      { from: 1, to: 0, label: 'returns 2', tone: tone.kernel, mono: true, side: '2 bytes ready' },
      { from: 0, to: 1, label: 'read(3, buffer, 4096)', tone: tone.program, mono: true, side: 'nothing left' },
      { from: 1, to: 0, label: 'returns 0', tone: tone.kernel, mono: true, side: 'end of file' },
    ].map(message => ({ ...message, sideAt: 1, side: message.from === 0 ? message.side : undefined }))} />
    <Label x={295} y={96} anchor="start" size={13} weight={550} tone={c.muted}>finds 2 bytes</Label>
    <Label x={54} y={118} anchor="end" size={13} tone={tone.good}>“8↵”</Label>
    <Label x={54} y={214} anchor="end" size={13} tone={c.muted}>end</Label>
  </>;
}

function SyscallRegisters() {
  const outcome = (x, fill, answer, lines) => <g>
    <Arrow x1={x} y1={150} x2={x} y2={190} color={fill} width={2.4} />
    <Label x={x + 8} y={166} anchor="start" size={13} mono tone={fill}>{answer}</Label>
    <Box x={x - 78} y={194} w={176} h={44} lines={lines} size={13} tone={fill} />
  </g>;
  return <>
    <Fields x={8} y={14} w={384} h={32} mono size={13} items={[['read', 1, true], ['3', 1], ['buffer', 1], ['4096', 1]].map(([label, size, strong]) => ({ label, size, strong, tone: tone.program }))} />
    {['which call', 'which file', 'where to put it', 'how much'].map((note, index) => <Label key={note} x={56 + index * 96} y={64} size={13} tone={c.muted}>{note}</Label>)}
    <Arrow x1={200} y1={72} x2={200} y2={106} color={tone.program} width={3} head={10} />
    <Label x={210} y={92} anchor="start" size={13} mono>SYSCALL</Label>
    <Box x={8} y={110} w={384} h={36} lines={['Kernel reads the registers and does the work']} size={13} tone={tone.kernel} strong />
    {outcome(88, tone.good, '24', ['read returns 24', '24 bytes arrived'])}
    {outcome(292, tone.bad, 'error 9', ['read returns −1', 'errno = 9, bad file'])}
  </>;
}

function KernelEntries() {
  const column = index => 70 + index * 130;
  return <>
    {[['System call', 'the program asks', tone.program], ['Page fault', 'memory not ready', tone.program], ['Interrupt', 'a device signals', tone.hardware]].map(([name, note, fill], index) => <g key={name}>
      <Label x={column(index)} y={18}>{name}</Label>
      <Label x={column(index)} y={36} size={13} weight={500} tone={c.muted}>{note}</Label>
      <Arrow x1={column(index)} y1={102} x2={column(index)} y2={136} color={fill} width={3} head={10} />
    </g>)}
    <Box x={22} y={54} w={96} h={40} lines={['read( … )']} size={13} tone={tone.program} />
    <Slots x={146} y={58} w={108} h={32} items={[['1', 0.3], null, ['3', 0.3]]} fill={tone.program} />
    <Label x={200} y={79} size={16} tone={tone.bad}>?</Label>
    <Device kind="database" x={330} y={74} tone={tone.hardware} />
    <Box x={6} y={140} w={388} h={40} lines={['Kernel']} tone={tone.kernel} strong />
    <path d="M10 198H250M270 198H390" stroke={tone.idle} strokeWidth="2" />
    <Label x={130} y={216} size={13}>caused by the running program</Label><Label x={330} y={216} size={13}>at any moment</Label>
  </>;
}

function EntryOrSwitch() {
  return <Tracks x={86} y={16} w={304} domain={[0, 10]} ticks={[]} unit="time" rowHeight={38} gap={16} tracks={[
    { label: 'Quick call', spans: [{ from: 0, to: 3, label: 'thread A', tone: tone.program }, { from: 3, to: 4.6, label: 'kernel', tone: tone.kernel }, { from: 4.6, to: 10, label: 'thread A goes on', tone: tone.program }] },
    { label: 'Slow read', spans: [{ from: 0, to: 2, label: 'thread A', tone: tone.program }, { from: 2, to: 3.6, label: 'kernel', tone: tone.kernel }, { from: 3.6, to: 6.6, label: 'thread B', tone: tone.program },
      { from: 6.6, to: 8.1, label: 'kernel', tone: tone.kernel }, { from: 8.1, to: 10, label: 'thread A', tone: tone.program }] },
  ]} />;
}

function BootPath() {
  const stages = [
    ['1 · Firmware', 'built into the board', 'blank screen', tone.hardware], ['2 · Boot loader', 'from the boot partition', 'menu, but no kernel', tone.hardware],
    ['3 · Kernel', 'with a small root in memory', 'no real root found', tone.kernel], ['4 · Real root mounted', 'from the disk', 'PID 1 does not start', tone.kernel], ['5 · PID 1', 'starts the services', 'a service failed', tone.program],
  ];
  return <>{stages.map(([name, note, clue, fill], index) => {
    const x = 6 + index * 14;
    const y = 8 + index * 47;
    return <g key={name}>
      <Box x={x} y={y} w={158} h={33} lines={[name]} size={13} tone={fill} strong={index === 4} />
      <Label x={x + 168} y={y + 13} anchor="start" size={13} weight={500} tone={c.muted}>{note}</Label>
      <Label x={x + 168} y={y + 30} anchor="start" size={13} tone={tone.bad}>{'stuck: ' + clue}</Label>
      {index < 4 && <Arrow x1={x + 30} y1={y + 34} x2={x + 30} y2={y + 46} color={tone.idle} />}
    </g>;
  })}</>;
}

function ProcessAndThreads() {
  const thread = (x, name, frames, registers) => <g>
    <Region x={x} y={104} w={174} h={112} label={name} tone={tone.program} />
    <Label x={x + 44} y={132} size={13} tone={c.muted}>stack</Label>
    {frames.map((frame, index) => <Box key={frame} x={x + 10} y={182 - index * 25} w={78} h={24} lines={[frame]} size={13} tone={tone.program} />)}
    <Label x={x + 132} y={132} size={13} tone={c.muted}>registers</Label>
    <Slots x={x + 98} y={140} w={68} h={26} items={registers.map(value => [String(value), 0.1])} fill={tone.program} />
    <Label x={x + 132} y={196} size={13} tone={c.muted}>position ›</Label>
  </g>;
  return <>
    <Region x={4} y={12} w={392} h={214} label="Gateway, one process" tone={tone.program} dash={null} />
    <Box x={16} y={30} w={236} h={40} lines={['Shared memory', 'readings, settings']} size={13} tone={tone.program} strong />
    <Box x={264} y={30} w={120} h={40} lines={['Open files', '0 · 1 · 2 · 3']} size={13} tone={tone.program} strong />
    <Arrow x1={104} y1={98} x2={104} y2={73} color={tone.program} doubleEnded /><Arrow x1={296} y1={98} x2={296} y2={73} color={tone.program} doubleEnded />
    {thread(14, 'Thread 1', ['main', 'receive'], [7, 2, 5])}{thread(212, 'Thread 2', ['main', 'decode'], [3, 9, 4])}
  </>;
}

function ForkAndExec() {
  return <>
    <Label x={200} y={16} size={13} tone={c.muted}>time goes to the right</Label>
    <Box x={6} y={34} w={106} h={48} lines={['gateway', 'PID 2']} tone={tone.program} strong />
    <Arrow x1={114} y1={58} x2={286} y2={58} color={tone.program} width={2.4} />
    <Label x={150} y={48} size={13}>fork</Label>
    <Box x={288} y={34} w={106} h={48} lines={['gateway', 'PID 2']} tone={tone.program} strong />
    <Label x={248} y={48} size={13} tone={c.muted}>gets 42</Label>
    <Arrow x1={150} y1={60} x2={150} y2={118} color={tone.program} width={2.4} />
    <Box x={112} y={122} w={106} h={48} lines={['gateway copy', 'PID 42']} size={13} tone={tone.program} dash="5 3" />
    <Label x={104} y={150} anchor="end" size={13} tone={c.muted}>gets 0</Label>
    <Arrow x1={220} y1={146} x2={286} y2={146} color={tone.program} width={2.4} />
    <Label x={253} y={136} size={13}>exec</Label>
    <Box x={288} y={122} w={106} h={48} lines={['decoder', 'PID 42']} tone={tone.program} strong />
    <Label x={392} y={190} anchor="end" size={13}>new program, same PID</Label>
    <Label x={341} y={102} size={13} tone={c.muted}>waits for 42</Label>
  </>;
}

function ProcessStates() {
  return <>
    <Box x={8} y={34} w={104} h={44} lines={['Ready']} tone={tone.wait} strong />
    <Box x={208} y={34} w={104} h={44} lines={['Running']} tone={tone.program} strong />
    <Box x={92} y={156} w={104} h={44} lines={['Blocked']} tone={tone.idle} strong />
    <Box x={288} y={156} w={104} h={44} lines={['Zombie']} tone={tone.bad} dash="5 3" strong />
    <Arrow x1={116} y1={46} x2={204} y2={46} color={tone.program} /><Label x={160} y={34} size={13}>gets a CPU</Label>
    <Arrow x1={204} y1={66} x2={116} y2={66} color={tone.wait} /><Label x={160} y={86} size={13}>turn is over</Label>
    <Arrow x1={232} y1={82} x2={172} y2={152} color={tone.idle} /><Label x={212} y={124} anchor="start" size={13}>waits</Label>
    <Arrow x1={120} y1={152} x2={64} y2={82} color={tone.wait} /><Label x={80} y={130} anchor="end" size={13}>input came</Label>
    <Arrow x1={284} y1={82} x2={330} y2={152} color={tone.bad} /><Label x={314} y={116} anchor="start" size={13}>exits</Label>
    <Label x={340} y={222} size={13}>gone once the</Label><Label x={340} y={239} size={13}>parent collects</Label>
    <Label x={8} y={22} anchor="start" size={13} tone={c.muted}>new process</Label><Arrow x1={98} y1={10} x2={98} y2={31} color={tone.wait} />
  </>;
}

function Span({ x1, x2, y, label, fill }) {
  return <g>
    <path d={`M${x1} ${y - 6}V${y + 6}M${x2} ${y - 6}V${y + 6}M${x1} ${y}H${x2}`} stroke={fill} strokeWidth="2.2" fill="none" />
    <Label x={(x1 + x2) / 2} y={y - 7} size={13} tone={fill}>{label}</Label>
  </g>;
}

function ResponseAndTurnaround() {
  const px = ms => 34 + ms * 35;
  return <>
    <Tracks x={34} y={14} w={350} domain={[0, 10]} ticks={[0, 1, 8, 10]} tracks={[
      { label: 'A', spans: [{ from: 0, to: 8, label: 'A runs for 8 ms', tone: tone.program }] },
      { label: 'B', spans: [{ from: 1, to: 8, label: 'B waits', tone: tone.wait, dash: '4 3' }, { from: 8, to: 10, label: 'B runs', tone: tone.program }] },
    ]} />
    <Label x={px(1)} y={134} size={13} tone={c.muted}>arrives</Label>
    <Span x1={px(1)} x2={px(8)} y={166} label="response 7 ms" fill={tone.wait} />
    <Span x1={px(1)} x2={px(10)} y={200} label="turnaround 9 ms" fill={c.ink} />
  </>;
}

function ContextSwitch() {
  return <>
    <Region x={138} y={16} w={124} h={92} label="CPU" tone={tone.hardware} dash={null} anchor="middle" />
    <Label x={200} y={44} size={13}>registers now:</Label>
    <Box x={150} y={54} w={100} h={42} lines={['A, then B']} tone={tone.program} strong />
    <Region x={6} y={134} w={150} h={70} label="Record of A" tone={tone.kernel} dash={null} />
    <Region x={244} y={134} w={150} h={70} label="Record of B" tone={tone.kernel} dash={null} anchor="end" />
    <Label x={81} y={164} size={13} mono>at line 410</Label><Label x={81} y={186} size={13} mono>total = 37</Label>
    <Label x={319} y={164} size={13} mono>at line 96</Label><Label x={319} y={186} size={13} mono>count = 5</Label>
    <Arrow x1={148} y1={90} x2={124} y2={130} color={tone.kernel} width={2.8} /><Label x={122} y={98} anchor="end" size={13}>1 save A</Label>
    <Arrow x1={282} y1={130} x2={262} y2={99} color={tone.kernel} width={2.8} /><Label x={284} y={104} anchor="start" size={13}>2 load B</Label>
  </>;
}

function TurnTaking() {
  const px = ms => 12 + ms * 37.6;
  const lane = (y, title, note, spans) => <g>
    <Label x={12} y={y} anchor="start">{title}</Label><Label x={388} y={y} anchor="end" size={13} tone={tone.wait}>{note}</Label>
    {spans.map(([name, from, to]) => <g key={from}>
      <rect x={px(from) + 1} y={y + 10} width={px(to) - px(from) - 2} height="32" rx="3" fill={tone.program} fillOpacity={name === 'B' ? 0.55 : 0.13} stroke={tone.program} strokeWidth="1.5" />
      <Label x={(px(from) + px(to)) / 2} y={y + 31} halo="none">{name}</Label></g>)}
    <path d={`M${px(1) - 6} ${y + 53}h12l-6 -9Z`} fill={tone.wait} />
  </g>;
  return <>
    {lane(18, 'First in, first out', 'B waits 7 ms', [['A', 0, 8], ['B', 8, 10]])}
    {lane(98, 'Round-robin, 2 ms turns', 'B waits 1 ms', [['A', 0, 2], ['B', 2, 4], ['A', 4, 10]])}
    {[0, 2, 4, 6, 8, 10].map(ms => <Label key={ms} x={px(ms)} y={166} anchor={ms === 0 ? 'start' : ms === 10 ? 'end' : 'middle'} size={13} mono weight={500} tone={c.muted}>{ms}</Label>)}
    <Label x={px(1)} y={184} anchor="start" size={13} tone={tone.wait}>B arrives at 1 ms</Label><Label x={388} y={184} anchor="end" size={13} tone={c.muted}>time (ms)</Label>
  </>;
}

function FeedbackQueues() {
  return <>
    {[['High', ['Poll', 'new']], ['Middle', ['Spool']], ['Low', ['Compute']]].map(([name, tasks], row) => {
      const y = 20 + row * 62;
      return <g key={name}>
        <Region x={72} y={y} w={220} h={42} tone={tone.wait} dash={null} />
        <Label x={64} y={y + 26} anchor="end" size={13}>{name}</Label>
        {tasks.map((task, index) => <Box key={task} x={208 - index * 84} y={y + 6} w={78} h={30} lines={[task]} size={13} tone={tone.program} strong={row === 0} />)}
        {row < 2 && <Arrow x1={306} y1={y + 24} x2={306} y2={y + 82} color={tone.bad} width={2.4} />}
      </g>;
    })}
    <Label x={316} y={66} anchor="start" size={13}>used the</Label><Label x={316} y={83} anchor="start" size={13}>whole slice</Label>
    <Wire d="M10 176V44" tone={tone.good} dash="6 4" width={2.4} /><Arrow x1={10} y1={50} x2={10} y2={34} color={tone.good} />
    <Label x={12} y={210} anchor="start" size={13} tone={tone.good}>now and then, a boost lifts everyone to the top</Label>
  </>;
}

function VirtualDeadline() {
  const px = value => 150 + value * 23;
  return <>
    <Label x={8} y={18} anchor="start" size={13} tone={c.muted}>owed time?</Label><Label x={265} y={18} size={13} tone={c.muted}>virtual deadline</Label>
    {[['P', 'lag −2', 3, false], ['Q', 'lag +1', 6, true], ['R', 'lag 0', 8, true]].map(([name, lag, deadline, ok], row) => {
      const y = 34 + row * 46;
      return <g key={name}>
        <Box x={8} y={y} w={38} h={32} lines={[name]} tone={ok ? tone.program : tone.idle} strong={name === 'Q'} />
        <Label x={56} y={y + 21} anchor="start" size={13} mono>{lag}</Label>
        {ok ? <Tick x={132} y={y + 16} /> : <Cross x={132} y={y + 16} />}
        <path d={`M${px(0)} ${y + 16}H${px(10)}`} stroke={c.grid} strokeWidth="1.6" />
        <circle cx={px(deadline)} cy={y + 16} r="8" fill={name === 'Q' ? tone.program : ok ? c.plot : tone.idle} fillOpacity={ok ? 1 : 0.3} stroke={ok ? tone.program : tone.idle} strokeWidth="2" />
        {name === 'Q' && <Label x={px(deadline) - 14} y={y + 9} anchor="end" size={13} tone={tone.program}>goes first</Label>}
        {name === 'P' && <Label x={px(deadline) + 14} y={y + 9} anchor="start" size={13} tone={c.muted}>not allowed yet</Label>}
      </g>;
    })}
    {[0, 3, 6, 8].map(value => <Label key={value} x={px(value)} y={184} size={13} mono weight={500} tone={c.muted}>{value}</Label>)}
    <Tag x={390} y={184} anchor="end">later</Tag>
  </>;
}

export default {
  'shared-machine': [284, SharedMachine],
  'os-abstractions-user-kernel': [254, PrivilegeBoundary],
  'library-buffer': [220, LibraryBuffer],
  'syscall-registers': [246, SyscallRegisters],
  'syscall-round-trip': [ladderHeight(4, { step: 48 }), SyscallRoundTrip],
  'kernel-entries': [226, KernelEntries],
  'os-syscalls-boot-init': [168, EntryOrSwitch],
  'boot-path': [238, BootPath],
  'process-and-threads': [234, ProcessAndThreads],
  'fork-and-exec': [204, ForkAndExec],
  'process-states': [250, ProcessStates],
  'response-and-turnaround': [214, ResponseAndTurnaround],
  'context-switch': [214, ContextSwitch],
  'turn-taking': [194, TurnTaking],
  'feedback-queues': [222, FeedbackQueues],
  'virtual-deadline': [194, VirtualDeadline],
};
