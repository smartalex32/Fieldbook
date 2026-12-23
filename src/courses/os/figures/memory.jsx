import React from 'react';
import { Arrow, Box, c, Cross, Fields, Label, Region, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';

function Frame({ x, y, w = 100, h = 28, label, used = true, strong = false, fill = tone.hardware }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={fill} fillOpacity={strong ? 0.38 : used ? 0.16 : 0.02} stroke={used ? fill : tone.idle}
      strokeWidth={strong ? 2.4 : 1.4} strokeDasharray={used ? undefined : '3 3'} />
    {label && <Label x={x + w / 2} y={y + h / 2 + 5} size={13} halo="none" tone={used ? c.ink : c.muted}>{label}</Label>}
  </g>;
}

function PrivateAddresses() {
  return <>
    {[['Decoder', 14, 6, 2], ['Console', 120, 9, 5]].map(([name, y, frame, slot]) => <g key={name}>
      <Region x={6} y={y} w={112} h={78} label={name} tone={tone.program} dash={null} />
      <Label x={62} y={y + 38} size={14} mono>0x23A6</Label><Label x={62} y={y + 58} size={13} tone={c.muted}>page 2</Label>
      <Arrow x1={122} y1={y + 38} x2={150} y2={y + 38} color={tone.program} />
      <Box x={154} y={y + 14} w={86} h={48} lines={['its table', `2 → ${frame}`]} size={13} tone={tone.kernel} />
      <Arrow x1={244} y1={y + 38} x2={288} y2={26 + slot * 30 + 13} color={tone.kernel} width={2.6} />
    </g>)}
    <Label x={341} y={18} size={13} tone={tone.hardware}>Memory</Label>
    {[4, 5, 6, 7, 8, 9].map((frame, index) => <Frame key={frame} x={292} y={26 + index * 30} label={`frame ${frame}`} used={frame === 6 || frame === 9} strong={frame === 6 || frame === 9} />)}
  </>;
}

function AddressSplit() {
  const bits = '0010001110100110';
  return <>
    <Label x={8} y={18} anchor="start" size={13}>Virtual address 0x23A6 in bits</Label>
    {[...bits].map((bit, index) => <g key={index}>
      <rect x={8 + index * 24} y="28" width="24" height="28" fill={index < 4 ? tone.program : tone.idle} fillOpacity={index < 4 ? 0.28 : 0.08} stroke={index < 4 ? tone.program : tone.idle} />
      <Label x={20 + index * 24} y={47} size={13} mono halo="none">{bit}</Label>
    </g>)}
    {['2', '3', 'A', '6'].map((digit, index) => <Label key={index} x={56 + index * 96} y={76} mono size={15} weight={700} tone={index ? c.ink : tone.program}>{digit}</Label>)}
    <Label x={56} y={96} size={13} tone={tone.program}>page 2</Label><Label x={248} y={96} size={13} tone={c.muted}>offset 0x3A6 = 934 bytes in</Label>
    <Arrow x1={56} y1={102} x2={56} y2={122} color={tone.kernel} width={2.6} />
    <Box x={8} y={126} w={96} h={34} lines={['2 → frame 6']} size={13} tone={tone.kernel} strong />
    <Arrow x1={56} y1={162} x2={56} y2={182} color={tone.kernel} width={2.6} /><Arrow x1={248} y1={104} x2={248} y2={182} color={tone.idle} width={2.6} />
    <Label x={258} y={146} anchor="start" size={13}>copied unchanged</Label>
    <Fields x={8} y={186} w={384} h={32} mono size={15} items={[{ label: '6', size: 1, tone: tone.hardware, strong: true }, { label: '3', size: 1, tone: tone.idle }, { label: 'A', size: 1, tone: tone.idle }, { label: '6', size: 1, tone: tone.idle }]} />
    <Label x={8} y={238} anchor="start" size={13}>Physical address 0x63A6</Label>
  </>;
}

function SparseTable() {
  const table = (x, y, entries) => entries.map((entry, index) => <Frame key={index} x={x} y={y + index * 24} w={76} h={22} fill={tone.kernel} used={Boolean(entry)} label={entry || 'unused'} />);
  return <>
    <Label x={48} y={18} size={13}>first level</Label><Label x={200} y={18} size={13}>second level</Label><Label x={352} y={18} size={13} tone={tone.hardware}>frames</Label>
    {table(10, 74, ['table A', '', '', 'table B'])}
    {table(162, 28, ['', '', 'frame 6', 'frame 7'])}{table(162, 146, ['', '', '', 'frame 4'])}
    <Arrow x1={90} y1={85} x2={158} y2={58} color={tone.kernel} width={2.4} /><Arrow x1={90} y1={157} x2={158} y2={190} color={tone.kernel} width={2.4} />
    <Label x={124} y={118} size={13} tone={c.muted}>no tables</Label><Label x={124} y={135} size={13} tone={c.muted}>made here</Label>
    {[['6', 66, 87], ['7', 104, 111], ['4', 208, 229]].map(([frame, y, from]) => <g key={frame}>
      <Arrow x1={242} y1={from} x2={312} y2={y + 14} color={tone.hardware} /><Frame x={316} y={y} w={74} label={frame} /></g>)}
  </>;
}

function TableSteps() {
  const table = (x, y, name, entries, chosen) => <g>
    <Label x={x + 38} y={y - 8} size={13}>{name}</Label>
    {entries.map((entry, index) => <g key={index}>
      <Label x={x - 8} y={y + index * 26 + 17} anchor="end" size={13} mono tone={index === chosen ? tone.program : c.muted}>{index}</Label>
      <Frame x={x} y={y + index * 26} w={76} h={24} fill={tone.kernel} used={Boolean(entry)} strong={index === chosen} label={entry || 'unused'} />
    </g>)}
  </g>;
  return <>
    <Label x={8} y={18} anchor="start" size={13}>Page 2 is 0010 in bits. Read it two bits at a time.</Label>
    <Fields x={34} y={28} w={330} h={32} mono size={14} items={[{ label: '00', size: 1, tone: tone.program, strong: true }, { label: '10', size: 1, tone: tone.program, strong: true }, { label: 'offset 0x3A6', size: 2, tone: tone.idle }]} />
    <Label x={75} y={78} size={13} tone={tone.program}>entry 0</Label><Label x={158} y={78} size={13} tone={tone.program}>entry 2</Label>
    <Arrow x1={62} y1={84} x2={62} y2={106} color={tone.program} width={2.4} />
    {table(28, 130, 'first level', ['table A', '', '', 'table B'], 0)}
    {table(164, 130, 'table A', ['', '', 'frame 6', 'frame 7'], 2)}
    <Arrow x1={106} y1={142} x2={144} y2={142} color={tone.kernel} width={2.6} />
    <Arrow x1={242} y1={194} x2={302} y2={194} color={tone.kernel} width={2.6} />
    <Frame x={306} y={180} w={82} h={28} label="frame 6" strong /><Label x={347} y={228} size={13} tone={c.muted}>then add</Label><Label x={347} y={245} size={13} tone={c.muted}>the offset</Label>
  </>;
}

function HitMissFault() {
  const lane = (y, address, time) => <g>
    <Label x={8} y={y + 5} anchor="start" size={13} mono>{address}</Label>
    <Label x={8} y={y + 22} anchor="start" size={13} weight={500} tone={c.muted}>{time}</Label>
  </g>;
  const node = (x, y, ok) => <g><circle cx={x} cy={y} r="14" fill={ok ? tone.good : tone.bad} fillOpacity=".14" stroke={ok ? tone.good : tone.bad} strokeWidth="1.8" />
    {ok ? <Tick x={x} y={y} /> : <Cross x={x} y={y} size={5} />}</g>;
  return <>
    {[['TLB', 122], ['page table', 200], ['kernel', 278], ['memory', 358]].map(([name, x]) => <g key={name}>
      <Label x={x} y={18} size={13}>{name}</Label><path d={`M${x} 28V210`} stroke={c.grid} strokeWidth="1.6" /></g>)}
    {lane(52, '0x23A6', '81 ns')}{node(122, 52, true)}<Arrow x1={138} y1={52} x2={334} y2={52} color={tone.good} width={2.6} /><Frame x={336} y={38} w={46} label="6" strong />
    {lane(116, '0x3010', '401 ns')}{node(122, 116, false)}<Arrow x1={138} y1={116} x2={184} y2={116} color={tone.kernel} width={2.6} />{node(200, 116, true)}
    <Arrow x1={216} y1={116} x2={334} y2={116} color={tone.good} width={2.6} /><Frame x={336} y={102} w={46} label="7" strong />
    {lane(180, '0x4008', 'far longer')}{node(122, 180, false)}<Arrow x1={138} y1={180} x2={184} y2={180} color={tone.kernel} width={2.6} />{node(200, 180, false)}
    <Arrow x1={216} y1={180} x2={250} y2={180} color={tone.bad} width={2.6} /><Box x={252} y={164} w={54} h={32} lines={['fixes']} size={13} tone={tone.kernel} strong />
    <Arrow x1={308} y1={180} x2={334} y2={180} color={tone.kernel} width={2.6} /><Frame x={336} y={166} w={46} label="new" strong />
    <Wire d="M278 200V222H122V206" tone={tone.kernel} dash="5 4" /><Arrow x1={122} y1={214} x2={122} y2={197} color={tone.kernel} /><Label x={200} y={238} size={13}>then the read runs again</Label>
  </>;
}

function WalkCost() {
  const px = ns => 8 + ns * 0.957;
  const block = (from, y, fill, label) => <Frame key={from} x={px(from)} y={y} w={px(from + 80) - px(from)} h={34} fill={fill} label={label} />;
  return <>
    <Label x={8} y={18} anchor="start">TLB hit</Label><Label x={px(81) + 10} y={48} anchor="start" size={13}>81 ns</Label>{block(1, 26, tone.hardware, 'data')}
    <Label x={8} y={88} anchor="start">TLB miss</Label><Label x={392} y={88} anchor="end" size={13}>401 ns</Label>
    {[1, 2, 3, 4].map(level => block(1 + (level - 1) * 80, 96, tone.kernel, 'level ' + level))}{block(321, 96, tone.hardware, 'data')}
    <Label x={200} y={152} size={13} tone={c.muted}>each block is one 80 ns memory access</Label>
  </>;
}

function FaultOutcomes() {
  return <>
    <Label x={40} y={96} size={13}>access to</Label><Frame x={6} y={104} w={68} h={34} used={false} label="page ?" />
    <Arrow x1={76} y1={121} x2={90} y2={121} color={tone.program} width={2.6} />
    <Box x={92} y={90} w={80} h={62} lines={['Kernel', 'looks it up']} size={13} tone={tone.kernel} strong />
    {[['new memory', 'gives a zeroed frame', 'minor', tone.good], ['file already in memory', 'points to its frame', 'minor', tone.good], ['file only on disk', 'reads it first', 'major', tone.wait], ['not allowed', 'sends SIGSEGV', 'stop', tone.bad]].map(([name, action, kind, fill], row) => {
      const y = 28 + row * 58;
      return <g key={name}>
        <Arrow x1={175} y1={104 + row * 11} x2={204} y2={y} color={fill} width={2.2} />
        <rect x="206" y={y - 13} width="46" height="26" rx="13" fill={c.plot} stroke={fill} strokeWidth="1.8" /><Label x={229} y={y + 5} size={13} tone={fill} halo="none">{kind}</Label>
        <Label x={260} y={y - 2} anchor="start" size={13}>{name}</Label><Label x={260} y={y + 15} anchor="start" size={13} weight={500} tone={c.muted}>{action}</Label>
      </g>;
    })}
  </>;
}

function CopyOnWrite() {
  const panel = (x, title, copied) => <g transform={`translate(${x} 0)`}>
    <Label x={92} y={18}>{title}</Label>
    <Box x={4} y={34} w={70} h={42} lines={['parent', 'page 1']} size={13} tone={tone.program} /><Box x={4} y={112} w={70} h={42} lines={['child', 'page 1']} size={13} tone={tone.program} strong={copied} />
    <Frame x={112} y={41} w={70} label="frame 4" strong />
    <Arrow x1={77} y1={55} x2={109} y2={55} color={copied ? tone.idle : tone.wait} width={2.4} dashed={copied ? undefined : '5 3'} />
    {copied ? <><Frame x={112} y={119} w={70} label="frame 9" strong /><Arrow x1={77} y1={133} x2={109} y2={133} color={tone.program} width={2.4} />
      <Arrow x1={147} y1={72} x2={147} y2={115} color={tone.hardware} dashed="4 3" /><Label x={140} y={99} anchor="end" size={13}>copied</Label></>
      : <><Arrow x1={77} y1={130} x2={122} y2={73} color={tone.wait} width={2.4} dashed="5 3" /><Frame x={112} y={119} w={70} used={false} label="frame 9" /></>}
    <Label x={92} y={180} size={13} tone={copied ? tone.good : tone.wait}>{copied ? 'each has its own' : 'shared, read-only'}</Label>
  </g>;
  return <>{panel(4, 'After fork')}{panel(210, 'After the child writes', true)}<path d="M200 8V186" stroke={c.line} /></>;
}

function MappedFile() {
  const px = index => 76 + index * 53;
  const row = (y, label) => <Label x={68} y={y + 19} anchor="end" size={13}>{label}</Label>;
  return <>
    {row(18, 'addresses')}{row(88, 'memory')}{row(158, 'file')}
    {[0, 1, 2, 3, 4, 5].map(index => <g key={index}>
      <Frame x={px(index)} y={18} w={49} label={String(index)} fill={tone.program} strong={index === 0 || index === 3} />
      <Frame x={px(index)} y={88} w={49} used={index === 0 || index === 3} fill={index === 3 ? tone.wait : tone.hardware} strong={index === 3} label={index === 0 ? '0' : index === 3 ? '3 new' : ''} />
      <Frame x={px(index)} y={158} w={49} label={String(index)} />
    </g>)}
    <Arrow x1={px(0) + 24} y1={155} x2={px(0) + 24} y2={119} color={tone.hardware} width={2.4} /><Arrow x1={px(0) + 24} y1={85} x2={px(0) + 24} y2={49} color={tone.hardware} width={2.4} />
    <Arrow x1={px(3) + 24} y1={49} x2={px(3) + 24} y2={85} color={tone.program} width={2.4} />
    <Arrow x1={px(3) + 24} y1={155} x2={px(3) + 24} y2={119} color={tone.idle} dashed="4 3" />
    <Label x={px(0) + 34} y={142} anchor="start" size={13}>loaded on first read</Label><Label x={px(3) + 34} y={142} anchor="start" size={13} tone={tone.wait}>copied first</Label>
    <Label x={px(3) + 34} y={72} anchor="start" size={13}>private write</Label>
  </>;
}

function MemoryRegions() {
  const part = (y, h, name, fill, note, source) => <g>
    <Box x={12} y={y} w={150} h={h} lines={[name]} size={13} tone={fill} strong />
    <path d={`M168 ${y + 4}h8v${h - 8}h-8`} fill="none" stroke={fill} strokeWidth="1.8" />
    <Label x={188} y={y + h / 2 - 3} anchor="start" size={13}>{note}</Label><Label x={188} y={y + h / 2 + 14} anchor="start" size={13} weight={500} tone={fill}>{source}</Label>
  </g>;
  return <>
    <Label x={87} y={16} size={13} tone={c.muted}>high addresses</Label>
    <rect x="12" y="24" width="150" height="222" fill={tone.idle} fillOpacity=".04" stroke={tone.idle} strokeDasharray="3 4" />
    {part(24, 40, 'Stack', tone.program, 'one for each thread', 'no file behind it')}<Arrow x1={87} y1={66} x2={87} y2={84} color={tone.program} />
    {part(96, 40, 'Libraries', tone.hardware, 'often shared', 'from files on disk')}
    <Arrow x1={87} y1={164} x2={87} y2={146} color={tone.program} />{part(166, 40, 'Heap', tone.program, 'data kept for longer', 'no file behind it')}{part(208, 38, 'Program code', tone.hardware, 'the program itself', 'from a file on disk')}
    <Label x={87} y={266} size={13} tone={c.muted}>low addresses</Label>
  </>;
}

function Bracket({ x1, x2, y, label, up = false, fill = c.ink }) {
  const d = up ? 7 : -7;
  return <g><path d={`M${x1} ${y + d}V${y}H${x2}V${y + d}`} fill="none" stroke={fill} strokeWidth="2" />
    <Label x={(x1 + x2) / 2} y={up ? y - 7 : y + 18} size={13} tone={fill}>{label}</Label></g>;
}

function ResidentAndProportional() {
  const px = mib => 24 + mib * 2.514;
  return <>
    <Bracket x1={px(0)} x2={px(100)} y={36} up label="RSS of A: 40 + 60 = 100 MiB" />
    <Frame x={px(0)} y={52} w={px(40) - px(0)} h={44} fill={tone.program} strong label="A only, 40" />
    <Frame x={px(40)} y={52} w={px(100) - px(40)} h={44} label="shared, 60" strong />
    <Frame x={px(100)} y={52} w={px(140) - px(100)} h={44} fill={tone.program} label="B only, 40" />
    <Bracket x1={px(40)} x2={px(140)} y={112} label="RSS of B: 60 + 40 = 100 MiB" />
    <Label x={200} y={160} size={13} tone={tone.good}>PSS of each: 40 + half of 60 = 70 MiB</Label>
    <Label x={200} y={180} size={13} tone={tone.good}>70 + 70 = 140 MiB, the real total</Label>
  </>;
}

function FreeOrAvailable() {
  const px = gib => 8 + gib * 101;
  const bar = (y, title, used, note, fill) => <g>
    <Label x={8} y={y} anchor="start">{title}</Label>
    <Frame x={px(0)} y={y + 10} w={px(used) - px(0)} h={40} fill={tone.program} label="in use" strong />
    <Frame x={px(used)} y={y + 10} w={px(3.704) - px(used)} h={40} fill={tone.good} label={used < 3 ? 'cache it can drop' : ''} />
    <Frame x={px(3.704)} y={y + 10} w={px(3.8) - px(3.704)} h={40} used={false} />
    <Label x={392} y={y} anchor="end" size={13} tone={fill}>{note}</Label>
  </g>;
  return <>
    {bar(18, 'Gateway A', 1.6, '2.2 GiB available', tone.good)}
    {bar(106, 'Gateway B', 3.693, '110 MiB available', tone.bad)}
    <Arrow x1={px(3.752)} y1={176} x2={px(3.752)} y2={159} color={tone.idle} /><Label x={392} y={192} anchor="end" size={13}>free: 96 MiB on both</Label>
  </>;
}

function ReclaimPaths() {
  return <>
    <Label x={66} y={18} size={13} tone={tone.hardware}>page in memory</Label><Label x={330} y={18} size={13} tone={tone.hardware}>on storage</Label>
    {[['clean file page', 'same data already in the file', 'just drop it', tone.good, 30], ['dirty file page', 'newer than the file', 'write back, then drop', tone.wait, 94], ['no file behind it', 'needs swap space', 'write to swap', tone.wait, 158]].map(([name, , action, fill, y], row) => <g key={name}>
      <Frame x={6} y={y} w={124} h={36} label={name} strong />
      {row === 0 ? <><Wire d={`M134 ${y + 18}H176`} tone={fill} width={2.4} /><Cross x={186} y={y + 18} size={5} tone={tone.good} /></> : <Arrow x1={134} y1={y + 18} x2={288} y2={y + 18} color={fill} width={2.6} />}
      <Label x={row === 0 ? 200 : 210} y={row === 0 ? y + 23 : y + 9} anchor={row === 0 ? 'start' : 'middle'} size={13}>{action}</Label>
      <Frame x={292} y={y} w={102} h={36} label={row === 2 ? 'swap area' : 'file'} fill={tone.hardware} />
    </g>)}
    <Wire d="M343 198V214H68V202" tone={tone.bad} dash="5 4" width={2.4} /><Arrow x1={68} y1={210} x2={68} y2={197} color={tone.bad} />
    <Label x={206} y={232} size={13} tone={tone.bad}>needed again at once? That is thrashing</Label>
  </>;
}

export default {
  'private-addresses': [214, PrivateAddresses],
  'address-split': [246, AddressSplit],
  'sparse-table': [250, SparseTable],
  'table-steps': [258, TableSteps],
  'hit-miss-fault': [246, HitMissFault],
  'walk-cost': [162, WalkCost],
  'fault-outcomes': [230, FaultOutcomes],
  'copy-on-write': [192, CopyOnWrite],
  'mapped-file': [196, MappedFile],
  'memory-regions': [274, MemoryRegions],
  'resident-and-proportional': [190, ResidentAndProportional],
  'os-heap-stack-swap-oom': [202, FreeOrAvailable],
  'reclaim-paths': [242, ReclaimPaths],
};
