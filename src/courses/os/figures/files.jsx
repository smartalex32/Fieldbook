import React from 'react';
import { Arrow, Box, c, Cross, Device, Fields, Label, Region, Tag, Tick, Tracks, Wire } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';

function NamesAndInodes() {
  return <>
    <Label x={76} y={18} size={13} tone={c.muted}>names in a directory</Label><Label x={316} y={18} size={13} tone={c.muted}>file objects</Label>
    {[['spool', 30], ['copy', 78], ['latest', 146]].map(([name, y]) => <g key={name}>
      <rect x="8" y={y} width="136" height="36" rx="5" fill={tone.hardware} fillOpacity=".08" stroke={tone.hardware} strokeWidth="1.5" /><Label x={76} y={y + 23} mono halo="none">{name}</Label></g>)}
    <Box x={240} y={44} w={152} h={58} lines={['inode 71', 'owner, size, 4 KiB']} tone={tone.hardware} strong />
    <Box x={240} y={136} w={152} h={58} lines={['inode 80', 'holds a path: spool']} tone={tone.hardware} />
    <Arrow x1={148} y1={48} x2={236} y2={64} color={tone.hardware} width={2.4} /><Arrow x1={148} y1={96} x2={236} y2={82} color={tone.hardware} width={2.4} />
    <Label x={192} y={118} size={13}>two hard links</Label>
    <Arrow x1={148} y1={164} x2={236} y2={164} color={tone.hardware} width={2.4} />
    <Wire d="M316 198V216H2V48" tone={tone.wait} dash="5 4" /><Arrow x1={2} y1={48} x2={8} y2={48} color={tone.wait} head={6} />
    <Label x={160} y={234} size={13} tone={tone.wait}>symbolic link: look up “spool” again</Label>
  </>;
}

function DescriptorChain() {
  return <>
    <Label x={48} y={18} size={13} tone={tone.program}>descriptors</Label><Label x={196} y={18} size={13} tone={tone.kernel}>open files</Label><Label x={344} y={18} size={13} tone={tone.hardware}>file</Label>
    {[['FD 3', 34], ['FD 4', 82], ['FD 5', 146]].map(([name, y]) => <Box key={name} x={10} y={y} w={76} h={36} lines={[name]} tone={tone.program} />)}
    <Box x={134} y={48} w={124} h={56} lines={['open 1', 'position 120']} tone={tone.kernel} strong /><Box x={134} y={136} w={124} h={56} lines={['open 2', 'position 0']} tone={tone.kernel} strong />
    <Arrow x1={90} y1={52} x2={130} y2={68} color={tone.program} /><Arrow x1={90} y1={100} x2={130} y2={84} color={tone.program} /><Arrow x1={90} y1={164} x2={130} y2={164} color={tone.program} />
    <Box x={304} y={90} w={88} h={56} lines={['inode 71', 'spool']} tone={tone.hardware} strong />
    <Arrow x1={262} y1={76} x2={300} y2={106} color={tone.kernel} width={2.4} /><Arrow x1={262} y1={164} x2={300} y2={132} color={tone.kernel} width={2.4} />
    <Label x={8} y={136} anchor="start" size={13} tone={c.muted}>4 is a copy of 3</Label>
    <Label x={8} y={200} anchor="start" size={13} tone={c.muted}>opened again</Label>
  </>;
}

function LogRotation() {
  const file = (y, id, note, fill = tone.hardware) => <Box x={262} y={y} w={130} h={40} lines={[`inode ${id}`, note]} size={13} tone={fill} strong />;
  const name = (y, text) => <g><rect x="8" y={y} width="100" height="30" rx="5" fill={tone.hardware} fillOpacity=".08" stroke={tone.hardware} strokeWidth="1.5" /><Label x={58} y={y + 20} size={13} mono halo="none">{text}</Label></g>;
  return <>
    <Tag y={16}>BEFORE</Tag>{name(28, 'spool')}<Arrow x1={112} y1={43} x2={258} y2={46} color={tone.hardware} />{file(28, 71, 'being written')}
    <Box x={8} y={66} w={100} h={30} lines={['writer’s FD 3']} size={13} tone={tone.program} strong /><Arrow x1={112} y1={80} x2={258} y2={62} color={tone.program} width={2.6} />
    <path d="M8 112H392" stroke={c.line} />
    <Tag y={134}>AFTER THE ROTATION</Tag>{name(146, 'archived')}<Arrow x1={112} y1={161} x2={258} y2={164} color={tone.hardware} />{file(146, 71, 'still growing', tone.wait)}
    <Box x={8} y={184} w={100} h={30} lines={['writer’s FD 3']} size={13} tone={tone.program} strong /><Arrow x1={112} y1={198} x2={258} y2={180} color={tone.program} width={2.6} />
    {name(222, 'spool')}<Arrow x1={112} y1={237} x2={258} y2={240} color={tone.hardware} />{file(220, 72, 'empty, unused')}
  </>;
}

function WriteMilestones() {
  return <>
    {[['Program’s buffer', 'Buffered', 'lost if the program crashes', tone.program, 12], ['Kernel’s page cache', 'Visible', 'lost if the power fails', tone.kernel, 88], ['Disk', 'Durable', 'should survive both', tone.hardware, 164]].map(([name, milestone, risk, fill, y], row) => <g key={name}>
      <Box x={8} y={y} w={156} h={46} lines={[name]} tone={fill} strong />
      <Label x={182} y={y + 19} anchor="start">{milestone}</Label><Label x={182} y={y + 38} anchor="start" size={13} weight={500} tone={row === 2 ? tone.good : tone.bad}>{risk}</Label>
      {row < 2 && <><Arrow x1={86} y1={y + 48} x2={86} y2={y + 73} color={tone.idle} width={3} head={9} /><Label x={98} y={y + 66} anchor="start" size={13} mono>{row ? 'fsync' : 'flush'}</Label></>}
    </g>)}
  </>;
}

function SafePublish() {
  const steps = [['write temp', 0.5, 0], ['sync it', 1, 0], ['rename', 1, 1], ['sync folder', 1, 2]];
  return <>
    {steps.map(([name, filled, named], index) => {
      const x = 8 + index * 98;
      return <g key={name}>
        <Label x={x + 45} y={18} size={13}>{`${index + 1} ${name}`}</Label>
        {[['old', named === 2 ? 0 : 1, tone.hardware, x + 2], ['new', filled, tone.good, x + 48]].map(([label, amount, fill, left]) => <g key={label}>
          <rect x={left} y="32" width="40" height="54" rx="3" fill={fill} fillOpacity=".06" stroke={fill} strokeWidth="1.6" strokeDasharray={amount ? undefined : '4 3'} />
          <rect x={left} y={86 - 54 * amount} width="40" height={54 * amount} rx="3" fill={fill} fillOpacity=".3" />
          <Label x={left + 20} y={64} size={13} halo="none">{amount ? label : 'gone'}</Label>
        </g>)}
        <Arrow x1={x + 45} y1={118} x2={x + (named ? 66 : 24)} y2={90} color={named === 1 ? tone.wait : c.ink} width={2.4} dashed={named === 1 ? '4 3' : undefined} />
        <Label x={x + 45} y={134} size={13} mono>name</Label>
        {index < 3 && <path d={`M${x + 94} 28V138`} stroke={c.line} />}
        <Label x={x + 45} y={174} size={13} weight={700} tone={named === 2 ? tone.good : tone.hardware}>{named === 0 ? 'old' : named === 1 ? 'old or new' : 'new'}</Label>
      </g>;
    })}
    <Label x={200} y={155} size={13} tone={c.muted}>if the power fails now, a restart finds:</Label>
    <Label x={200} y={196} size={13} tone={c.muted}>always one whole version</Label>
  </>;
}

function DirectPath() {
  return <>
    <Box x={8} y={78} w={78} h={46} lines={['Program']} tone={tone.program} strong />
    <Box x={122} y={22} w={106} h={46} lines={['Page cache']} tone={tone.kernel} strong />
    <Region x={262} y={16} w={132} h={176} label="Disk" tone={tone.hardware} dash={null} />
    <Box x={274} y={80} w={108} h={42} lines={['its own memory']} size={13} tone={tone.wait} /><Box x={274} y={142} w={108} h={40} lines={['permanent']} size={13} tone={tone.good} strong />
    <Arrow x1={76} y1={74} x2={118} y2={50} color={tone.program} width={2.6} /><Arrow x1={232} y1={48} x2={270} y2={90} color={tone.kernel} width={2.6} />
    <Label x={70} y={52} anchor="end" size={13}>ordinary</Label>
    <Arrow x1={90} y1={104} x2={270} y2={104} color={tone.program} width={2.6} dashed="6 3" /><Label x={168} y={96} size={13}>O_DIRECT</Label>
    <Arrow x1={328} y1={124} x2={328} y2={139} color={tone.hardware} width={2.4} />
    <Label x={252} y={158} anchor="end" size={13} tone={tone.good}>a sync or O_SYNC waits</Label><Label x={252} y={175} anchor="end" size={13} tone={tone.good}>until data is here</Label>
  </>;
}

function DriverLayers() {
  return <>
    <Box x={110} y={8} w={180} h={34} lines={['Program calls read']} tone={tone.program} strong />
    <Arrow x1={200} y1={44} x2={200} y2={60} color={tone.program} width={2.6} />
    <Box x={8} y={64} w={384} h={32} lines={['Kernel: the same calls for everything']} size={13} tone={tone.kernel} strong />
    <Arrow x1={98} y1={98} x2={98} y2={114} color={tone.kernel} width={2.4} /><Arrow x1={302} y1={98} x2={302} y2={114} color={tone.kernel} width={2.4} />
    <Box x={18} y={118} w={160} h={32} lines={['terminal driver']} size={13} tone={tone.kernel} /><Box x={222} y={118} w={160} h={32} lines={['drive’s driver']} size={13} tone={tone.kernel} />
    <Arrow x1={98} y1={152} x2={98} y2={170} color={tone.hardware} width={2.4} /><Arrow x1={302} y1={152} x2={302} y2={170} color={tone.hardware} width={2.4} />
    <Fields x={28} y={174} w={140} h={28} mono items={[...'uptime'].map(label => ({ label, size: 1, tone: tone.hardware, dash: '2 3' }))} />
    <Fields x={222} y={174} w={160} h={28} mono items={[0, 1, 2, 3, 4].map(block => ({ label: String(block), size: 1, tone: tone.hardware, strong: true }))} />
    <Label x={98} y={220} size={13} mono>/dev/tty</Label><Label x={302} y={220} size={13} mono>/dev/nvme0n1</Label>
    <Label x={98} y={238} size={13} tone={c.muted}>character: a stream</Label><Label x={302} y={238} size={13} tone={c.muted}>block: numbered blocks</Label>
  </>;
}

function DirectMemoryAccess() {
  return <>
    <Device kind="database" x={52} y={150} tone={tone.hardware} label="Disk" scale={1.2} labelY={38} />
    <Device kind="chip" x={330} y={46} tone={tone.hardware} scale={1.3} label="CPU" labelY={42} /><Label x={330} y={106} size={13} tone={tone.program}>runs another task</Label>
    <Region x={234} y={134} w={158} h={58} label="Memory" tone={tone.hardware} dash={null} />
    <Fields x={246} y={150} w={134} h={30} items={[1, 2, 3, 4].map(label => ({ label, size: 1, tone: tone.program, strong: label < 4 }))} />
    <Arrow x1={82} y1={164} x2={230} y2={164} color={tone.program} width={3.4} head={10} /><Label x={156} y={154} size={13}>1 copies the data</Label>
    <Arrow x1={72} y1={122} x2={300} y2={48} color={tone.wait} width={2.6} dashed="6 4" /><Label x={150} y={66} size={13} tone={tone.wait}>2 interrupt: done</Label>
  </>;
}

function CompletionTimeline() {
  return <>
    <Tracks x={74} y={14} w={314} domain={[0, 12]} ticks={[0, 3, 4, 9, 12]} unit="time (ms)" tracks={[
      { label: 'Disk', spans: [{ from: 0, to: 3, label: 'reads', tone: tone.hardware }] },
      { label: 'Kernel', spans: [{ from: 3, to: 4, tone: tone.kernel }] },
      { label: 'Task', spans: [{ from: 0, to: 4, label: 'asleep', tone: tone.idle, dash: '2 4' }, { from: 4, to: 9, label: 'ready, no CPU', tone: tone.wait, dash: '4 3' }, { from: 9, to: 12, label: 'runs', tone: tone.program }] },
    ]} />
    <Label x={188} y={75} anchor="start" size={13} tone={tone.kernel}>handles it, wakes the task</Label>
  </>;
}

function PipeEnds() {
  const process = (x, name, keepWrite, keepRead) => <g>
    <Region x={x} y={16} w={122} h={84} label={name} tone={tone.program} dash={null} />
    {[['write', keepWrite, 38], ['read', keepRead, 70]].map(([end, keep, y]) => <g key={end}>
      <rect x={x + 10} y={y - 6} width="72" height="25" rx="4" fill={keep ? tone.program : tone.idle} fillOpacity={keep ? 0.35 : 0.04} stroke={keep ? tone.program : tone.idle} strokeDasharray={keep ? undefined : '3 3'} />
      <Label x={x + 46} y={y + 11} size={13} halo="none">{end}</Label>
      {keep ? <Tick x={x + 100} y={y + 6} /> : <Cross x={x + 100} y={y + 6} size={5} />}
    </g>)}
  </g>;
  return <>
    {process(6, 'Writer', true, false)}{process(139, 'Gateway', false, false)}{process(272, 'Reader', false, true)}
    <rect x="110" y="134" width="180" height="42" rx="12" fill={tone.kernel} fillOpacity=".1" stroke={tone.kernel} strokeWidth="2.2" /><Label x={200} y={160}>pipe</Label>
    <Wire d="M52 102V155H102" tone={tone.program} width={2.6} /><Arrow x1={90} y1={155} x2={107} y2={155} color={tone.program} />
    <Wire d="M293 155H318V112" tone={tone.program} width={2.6} /><Arrow x1={318} y1={118} x2={318} y2={102} color={tone.program} />
    <Label x={200} y={200} size={13} tone={c.muted}>fork gave every process both ends: close those marked ✕</Label>
  </>;
}

function MessageFraming() {
  const cells = (y, items) => <Fields x={150} y={y} w={items.length * 34} h={30} mono size={14} items={items} />;
  const byte = label => ({ label, size: 1, tone: tone.program });
  const length = label => ({ label, size: 1, tone: tone.kernel, strong: true });
  return <>
    <Tag y={16}>A STREAM HAS NO MESSAGE ENDS</Tag>
    <Label x={8} y={50} anchor="start" size={13}>sent: 42, then 7</Label>
    {cells(30, [byte('4'), byte('2'), byte('7')])}<Arrow x1={258} y1={45} x2={284} y2={45} color={tone.idle} />
    <Label x={290} y={41} anchor="start" size={13} tone={tone.bad}>42 and 7?</Label><Label x={290} y={58} anchor="start" size={13} tone={tone.bad}>4 and 27?</Label>
    <path d="M8 78H392" stroke={c.line} />
    <Tag y={100}>SEND THE LENGTH FIRST</Tag>
    <Label x={8} y={134} anchor="start" size={13}>2 bytes, 1 byte</Label>
    {cells(114, [length('2'), byte('4'), byte('2'), length('1'), byte('7')])}<Tick x={334} y={129} /><Label x={348} y={134} anchor="start" size={13} tone={tone.good}>clear</Label>
    <path d="M8 162H392" stroke={c.line} />
    <Tag y={184}>SHARED MEMORY: NOTHING IS SENT</Tag>
    <Box x={8} y={196} w={92} h={34} lines={['process A']} size={13} tone={tone.program} /><Box x={300} y={196} w={92} h={34} lines={['process B']} size={13} tone={tone.program} />
    <Box x={154} y={196} w={92} h={34} lines={['same page']} size={13} tone={tone.hardware} strong />
    <Arrow x1={104} y1={213} x2={150} y2={213} color={tone.program} doubleEnded /><Arrow x1={296} y1={213} x2={250} y2={213} color={tone.program} doubleEnded />
  </>;
}

function LostUpdate() {
  const steps = [['reads 7', null, 7], [null, 'reads 7', 7], ['stores 8', null, 8], [null, 'stores 8', 8]];
  return <>
    <Label x={70} y={18}>Process A</Label><Label x={200} y={18} tone={tone.hardware}>shared counter</Label><Label x={330} y={18}>Process B</Label>
    {steps.map(([a, b, value], index) => {
      const y = 30 + index * 42;
      const reads = index < 2;
      return <g key={index}>
        <Box x={176} y={y} w={48} h={32} lines={[String(value)]} tone={tone.hardware} strong={!reads} />
        {a && <Box x={16} y={y} w={108} h={32} lines={[a]} size={13} tone={tone.program} />}{b && <Box x={276} y={y} w={108} h={32} lines={[b]} size={13} tone={tone.program} strong />}
        {a && <Arrow x1={reads ? 172 : 128} y1={y + 16} x2={reads ? 128 : 172} y2={y + 16} color={tone.program} />}
        {b && <Arrow x1={reads ? 228 : 272} y1={y + 16} x2={reads ? 272 : 228} y2={y + 16} color={tone.program} />}
      </g>;
    })}
    <Label x={200} y={216} size={13} tone={tone.bad}>two additions, but the counter rose by one</Label>
  </>;
}

function GracefulShutdown() {
  return <>
    <Tracks x={78} y={40} w={312} domain={[0, 15]} ticks={[]} limit={{ at: 14, label: 'deadline, then SIGKILL' }} unit="time" tracks={[
      { label: 'Handler', spans: [{ from: 2, to: 2.7, tone: tone.wait }] },
      { label: 'Main loop', spans: [{ from: 0, to: 3, label: 'works', tone: tone.program }, { from: 3, to: 8, label: 'drains', tone: tone.program }, { from: 8, to: 12, label: 'saves', tone: tone.good }] },
    ]} />
    <Arrow x1={120} y1={18} x2={120} y2={38} color={tone.wait} width={2.6} /><Label x={112} y={22} anchor="end" size={13} tone={tone.wait}>SIGTERM</Label>
    <Label x={142} y={58} anchor="start" size={13}>only sets a flag</Label>
    <Label x={334} y={101} anchor="start" size={13}>exit</Label>
  </>;
}

function HandlerContexts() {
  const rows = [
    ['Handler', 'at once', 40, [[112, 26]], false], ['Softirq', 'soon after', 96, [[142, 64]], false], ['Kernel thread', 'when it gets a turn', 152, [[212, 34], [292, 34]], true],
  ];
  return <>
    <Label x={112} y={16} anchor="start" size={13} tone={tone.hardware}>device signals</Label><Label x={362} y={16} size={13}>may sleep?</Label>
    <path d="M112 22V196" stroke={tone.hardware} strokeWidth="2.2" strokeDasharray="5 4" />
    {rows.map(([name, when, y, spans, sleeps]) => <g key={name}>
      <Label x={8} y={y + 12} anchor="start" size={13}>{name}</Label>
      {when.length < 15 ? <Label x={8} y={y + 29} anchor="start" size={13} weight={500} tone={c.muted}>{when}</Label>
        : <><Label x={8} y={y + 29} anchor="start" size={13} weight={500} tone={c.muted}>when it gets</Label><Label x={8} y={y + 45} anchor="start" size={13} weight={500} tone={c.muted}>a turn</Label></>}
      {sleeps && <><rect x="246" y={y} width="46" height="30" fill={tone.idle} fillOpacity=".08" stroke={tone.idle} strokeDasharray="3 3" /><Label x={269} y={y + 20} size={13} tone={c.muted}>sleep</Label></>}
      {spans.map(([x, w]) => <rect key={x} x={x} y={y} width={w} height="30" rx="2" fill={tone.kernel} fillOpacity=".4" stroke={tone.kernel} strokeWidth="1.6" />)}
      {sleeps ? <Tick x={362} y={y + 15} /> : <Cross x={362} y={y + 15} />}
    </g>)}
    <Arrow x1={112} y1={206} x2={330} y2={206} color={tone.idle} /><Label x={221} y={222} size={13} tone={c.muted}>time</Label>
  </>;
}

export default {
  'names-and-inodes': [244, NamesAndInodes],
  'descriptor-chain': [212, DescriptorChain],
  'log-rotation': [268, LogRotation],
  'write-milestones': [222, WriteMilestones],
  'os-buffered-io-page-cache': [206, SafePublish],
  'direct-path': [202, DirectPath],
  'driver-layers': [248, DriverLayers],
  'os-devices-drivers-interrupts': [204, DirectMemoryAccess],
  'handler-contexts': [226, HandlerContexts],
  'completion-timeline': [184, CompletionTimeline],
  'pipe-ends': [212, PipeEnds],
  'os-ipc-pipes-signals-sockets': [240, MessageFraming],
  'lost-update': [226, LostUpdate],
  'graceful-shutdown': [164, GracefulShutdown],
};
