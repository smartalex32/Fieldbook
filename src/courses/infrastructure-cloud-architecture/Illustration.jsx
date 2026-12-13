import React, { useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Arrow, HaloLabel, svgColors as c } from '../../components/lab/FigureKit.jsx';

// Tones: compute and request paths, data and storage, control and placement, shared dependencies and failures.
const compute = c.primary;
const data = c.secondary;
const control = c.violet;
const power = c.warning;
const fault = c.danger;
const neutral = c.axis;
const W = 400;

function Label({ x, y, children, anchor = 'middle', tone = c.ink, size = 15, weight = 600, mono = false }) {
  return <HaloLabel x={x} y={y} anchor={anchor} fill={tone} size={size} weight={weight} mono={mono}>{children}</HaloLabel>;
}

function Tag({ x = 8, y, tone = c.muted, anchor = 'start', children }) {
  return <Label x={x} y={y} anchor={anchor} tone={tone} size={13} weight={650} mono>{children}</Label>;
}

function Box({ x, y, w, h = 44, lines = [], tone = compute, dash, strong = false, fill, size = 15 }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill={fill ?? tone} fillOpacity={fill ? 1 : strong ? 0.2 : 0.1}
      stroke={tone} strokeWidth={strong ? 2.2 : 1.6} strokeDasharray={dash} />
    {lines.map((line, index) => <HaloLabel key={index} x={x + w / 2} y={y + h / 2 + 5.5 + (index - (lines.length - 1) / 2) * 18}
      fill={c.ink} size={index === 0 ? size : size - 1.5} weight={index === 0 ? 650 : 500} strokeWidth={0}>{line}</HaloLabel>)}
  </g>;
}

function Wire({ d, tone = compute, width = 2, dash }) {
  return <path d={d} fill="none" stroke={tone} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" />;
}

function Head({ x, y, dir = 'down', tone = compute }) {
  const shapes = {
    down: `M${x - 5} ${y - 8}L${x} ${y}L${x + 5} ${y - 8}Z`,
    up: `M${x - 5} ${y + 8}L${x} ${y}L${x + 5} ${y + 8}Z`,
    right: `M${x - 8} ${y - 5}L${x} ${y}L${x - 8} ${y + 5}Z`,
    left: `M${x + 8} ${y - 5}L${x} ${y}L${x + 8} ${y + 5}Z`,
  };
  return <path d={shapes[dir]} fill={tone} />;
}

function Cross({ x, y, size = 7, tone = fault }) {
  return <path d={`M${x - size} ${y - size}L${x + size} ${y + size}M${x + size} ${y - size}L${x - size} ${y + size}`}
    stroke={tone} strokeWidth="2.6" strokeLinecap="round" />;
}

function ServerBoard() {
  return <>
    <Tag y={16}>SERVER MAINBOARD · schematic</Tag>
    <rect x="4" y="24" width="392" height="250" rx="10" fill={c.surfaceMuted} fillOpacity=".55" stroke={c.line} strokeWidth="1.5" />
    {/* CPU socket with cores */}
    <rect x="18" y="40" width="112" height="112" rx="6" fill={compute} fillOpacity=".12" stroke={compute} strokeWidth="2" />
    {Array.from({ length: 8 }, (_, index) => <rect key={index} x={30 + (index % 4) * 23} y={54 + Math.floor(index / 4) * 23}
      width="17" height="17" rx="2" fill={compute} fillOpacity=".45" />)}
    <Label x={74} y={124} weight={700}>CPU</Label>
    <Label x={74} y={142} size={13} weight={500} tone={c.muted}>8 cores</Label>
    {/* Memory */}
    {[0, 1, 2, 3].map(index => <g key={index}>
      <rect x={232 + index * 16} y="40" width="9" height="112" rx="2" fill={data} fillOpacity=".25" stroke={data} strokeWidth="1.4" />
      {[0, 1, 2, 3, 4].map(chip => <rect key={chip} x={233.5 + index * 16} y={48 + chip * 20} width="6" height="12" fill={data} fillOpacity=".6" />)}
    </g>)}
    <Label x={298} y={88} anchor="start" weight={700}>RAM</Label>
    <Label x={298} y={106} anchor="start" size={13} weight={500} tone={c.muted}>4 DIMMs</Label>
    <Arrow x1={132} y1={100} x2={228} y2={100} color={data} width={3} doubleEnded />
    <Label x={180} y={88} size={13.5} tone={data}>memory bus</Label>
    {/* I/O */}
    <Arrow x1={74} y1={154} x2={74} y2={194} color={control} width={3} doubleEnded />
    <Label x={84} y={179} anchor="start" size={13.5} tone={control}>PCIe lanes</Label>
    <Box x={12} y={196} w={124} h={46} lines={['I/O controller']} tone={control} size={14.5} />
    <rect x="182" y="202" width="88" height="34" rx="3" fill={c.surface} stroke={c.ink} strokeWidth="1.4" />
    {[0, 1, 2].map(index => <rect key={index} x={188 + index * 22} y="208" width="16" height="12" fill={c.muted} fillOpacity=".5" />)}
    <Label x={226} y={232} size={13} weight={650}>Drive</Label>
    <Arrow x1={138} y1={219} x2={180} y2={219} color={control} width={2.4} doubleEnded />
    <rect x="304" y="196" width="66" height="46" rx="4" fill={c.surface} stroke={c.ink} strokeWidth="1.4" />
    <rect x="370" y="207" width="18" height="24" rx="2" fill={c.surfaceMuted} stroke={c.ink} strokeWidth="1.4" />
    <Label x={337} y={224} weight={700}>NIC</Label>
    <Wire d="M74 242V258H337V244" tone={control} width={2.4} />
    <Head x={337} y={244} dir="up" tone={control} />
    <Label x={200} y={290} size={13.5} tone={c.muted} weight={550}>Each link has its own bandwidth and queue</Label>
  </>;
}

function Rack({ x, y, label, feed }) {
  return <g>
    <rect x={x} y={y} width="110" height="112" rx="4" fill={c.surface} stroke={c.ink} strokeWidth="1.6" />
    {[0, 1, 2, 3].map(unit => <g key={unit}>
      <rect x={x + 10} y={y + 10 + unit * 18} width="90" height="13" rx="2" fill={compute} fillOpacity=".18" stroke={compute} strokeWidth="1" />
      <circle cx={x + 92} cy={y + 16.5 + unit * 18} r="2" fill={compute} />
    </g>)}
    <rect x={x + 10} y={y + 84} width="90" height="16" rx="2" fill={control} fillOpacity=".25" stroke={control} strokeWidth="1.2" />
    <HaloLabel x={x + 55} y={y + 97} size={13} weight={650} fill={c.ink} strokeWidth={0}>ToR switch</HaloLabel>
    <Label x={x + 55} y={y + 132}>{label}</Label>
    <Label x={x + 47} y={y - 14} anchor="end" size={13} tone={power} weight={600}>{feed}</Label>
  </g>;
}

function DataCentre() {
  return <>
    <Tag y={16} tone={power}>POWER</Tag>
    <Wire d="M200 8V30" tone={power} width={2.4} />
    <Label x={192} y={20} anchor="end" size={13} tone={c.muted} weight={550}>from UPS and utility</Label>
    <rect x="102" y="26" width="196" height="54" rx="8" fill="none" stroke={fault} strokeWidth="1.6" strokeDasharray="5 3" />
    <Box x={115} y={32} w={170} h={42} lines={['Distribution panel']} tone={power} strong />
    <Label x={304} y={45} anchor="start" size={13} tone={fault} weight={650}>shared</Label>
    <Label x={304} y={62} anchor="start" size={13} tone={fault} weight={650}>by A and B</Label>
    <Wire d="M200 80V96M95 96H305M95 96V142M305 96V142" tone={power} width={2.4} />
    <Head x={95} y={142} tone={power} />
    <Head x={305} y={142} tone={power} />
    <Rack x={40} y={150 - 4} label="Rack A" feed="feed A" />
    <Rack x={250} y={150 - 4} label="Rack B" feed="feed B" />
    <rect x="154" y="218" width="92" height="40" rx="6" fill={control} fillOpacity=".14" stroke={fault} strokeWidth="1.8" strokeDasharray="5 3" />
    <HaloLabel x={200} y={243} size={14} weight={650} fill={c.ink} strokeWidth={0}>Agg. switch</HaloLabel>
    <Wire d="M140 238H154M246 238H260" tone={control} width={2.4} />
    <Tag x={200} y={274} anchor="middle" tone={control}>NETWORK</Tag>
    <Label x={200} y={294} size={13} tone={fault} weight={650}>one shared uplink</Label>
  </>;
}

function VirtualMachine({ x, label }) {
  return <g>
    <rect x={x} y="36" width="180" height="140" rx="8" fill={compute} fillOpacity=".06" stroke={compute} strokeWidth="1.8" />
    <Label x={x + 90} y={56} weight={700}>{label}</Label>
    <Box x={x + 12} y={66} w={156} h={30} lines={['Application']} tone={c.muted} size={14} />
    <Box x={x + 12} y={102} w={156} h={30} lines={['Guest OS + kernel']} tone={compute} size={14} />
    {[0, 1].map(index => <rect key={index} x={x + 14 + index * 24} y="142" width="20" height="20" rx="3" fill={compute} fillOpacity=".4" stroke={compute} />)}
    <Label x={x + 66} y={157} anchor="start" size={13} tone={c.muted} weight={550}>vCPU</Label>
    <rect x={x + 120} y="142" width="46" height="20" rx="3" fill={data} fillOpacity=".2" stroke={data} />
    <HaloLabel x={x + 143} y={157} size={12.5} weight={650} fill={c.ink} strokeWidth={0}>vNIC</HaloLabel>
  </g>;
}

function Virtualisation() {
  return <>
    <Tag y={16} tone={compute}>ISOLATED GUESTS</Tag>
    <VirtualMachine x={10} label="VM A" />
    <VirtualMachine x={210} label="VM B" />
    <rect x="6" y="188" width="388" height="106" rx="8" fill="none" stroke={fault} strokeWidth="1.5" strokeDasharray="5 3" />
    <Label x={390} y={204} anchor="end" size={13} tone={fault} weight={650}>shared by both guests</Label>
    <rect x="12" y="210" width="376" height="34" rx="5" fill={control} fillOpacity=".16" stroke={control} strokeWidth="1.8" />
    <Label x={120} y={232} weight={700}>Hypervisor</Label>
    <rect x="270" y="214" width="110" height="26" rx="4" fill={data} fillOpacity=".2" stroke={data} />
    <HaloLabel x={325} y={232} size={13.5} weight={650} fill={c.ink} strokeWidth={0}>virtual switch</HaloLabel>
    <Wire d="M153 162V182H300V214" tone={data} width={2} />
    <Wire d="M353 162V214" tone={data} width={2} />
    <rect x="12" y="250" width="376" height="38" rx="5" fill={c.surfaceMuted} stroke={c.ink} strokeWidth="1.4" />
    {Array.from({ length: 6 }, (_, index) => <rect key={index} x={22 + index * 15} y="260" width="11" height="18" rx="1.5" fill={compute} fillOpacity=".45" />)}
    <Label x={118} y={274} anchor="start" size={14}>Host CPU · RAM</Label>
    <rect x="300" y="256" width="80" height="26" rx="3" fill={c.surface} stroke={c.ink} />
    <HaloLabel x={340} y={274} size={13.5} weight={650} fill={c.ink} strokeWidth={0}>NIC</HaloLabel>
    <Wire d="M325 240V256" tone={data} width={2} />
  </>;
}

function StorageInterfaces() {
  const cols = [
    { x: 6, name: 'Block', unit: 'address → bytes', attach: 'DAS · SAN', tone: compute },
    { x: 138, name: 'File', unit: 'path → file', attach: 'NAS · NFS, SMB', tone: data },
    { x: 270, name: 'Object', unit: 'key → object', attach: 'HTTPS API', tone: control },
  ];
  return <>
    <Box x={110} y={6} w={180} h={34} lines={['Application']} tone={c.muted} />
    {cols.map(({ x }) => <g key={x}>
      <Wire d={`M200 40V50H${x + 62}V62`} tone={c.muted} width={1.6} />
      <Head x={x + 62} y={66} tone={c.muted} />
    </g>)}
    {cols.map(({ x, name, unit, attach, tone }) => <g key={name}>
      <rect x={x} y="68" width="124" height="214" rx="8" fill={tone} fillOpacity=".06" stroke={tone} strokeWidth="1.6" />
      <Label x={x + 62} y={90} weight={700}>{name}</Label>
      <Label x={x + 62} y={108} size={13} tone={c.muted} weight={550}>{unit}</Label>
      <Label x={x + 62} y={272} size={12.5} mono tone={tone} weight={650}>{attach}</Label>
    </g>)}
    {/* Block: numbered addresses, one selected. */}
    {Array.from({ length: 20 }, (_, index) => <rect key={index} x={18 + (index % 5) * 20} y={124 + Math.floor(index / 5) * 20}
      width="16" height="16" rx="2" fill={compute} fillOpacity={index === 12 ? 0.75 : 0.15} stroke={compute} strokeWidth="1" />)}
    <Label x={68} y={222} size={13} mono weight={650}>LBA 2048</Label>
    <Label x={68} y={244} size={12.5} tone={c.muted} weight={500}>fixed-size blocks</Label>
    {/* File: a directory tree. */}
    <Wire d="M156 130V202M156 152H170M156 202H170M180 162V186M180 174H192" tone={data} width={1.6} />
    <Label x={150} y={134} anchor="start" size={13} mono weight={650}>/</Label>
    <Label x={172} y={157} anchor="start" size={13} mono weight={650}>obs/</Label>
    <Label x={196} y={179} anchor="start" size={13} mono tone={data} weight={700}>a.nc</Label>
    <Label x={172} y={207} anchor="start" size={13} mono weight={650}>docs/</Label>
    <Label x={200} y={244} size={12.5} tone={c.muted} weight={500}>open, seek, rename</Label>
    {/* Object: a bucket of keyed objects with metadata. */}
    <path d="M286 126H378L370 214H294Z" fill={control} fillOpacity=".1" stroke={control} strokeWidth="1.6" />
    {[[302, 146], [330, 140], [354, 150], [312, 176], [344, 182]].map(([ox, oy], index) => <rect key={index} x={ox} y={oy} width="18" height="18" rx="3"
      fill={control} fillOpacity={index === 3 ? 0.7 : 0.25} stroke={control} />)}
    <Label x={332} y={230} size={12.5} mono weight={650}>v3/tile-17</Label>
    <Label x={332} y={248} size={12.5} tone={c.muted} weight={500}>+ metadata</Label>
  </>;
}

function DataLifecycle() {
  const hatch = useId();
  const writes = [130, 170, 210, 250, 290, 330, 370];
  const errorX = 300;
  const snapshots = [150, 220, 280, 350];
  return <>
    <defs>
      <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0V6" stroke={fault} strokeWidth="2" />
      </pattern>
    </defs>
    <Label x={392} y={18} anchor="end" size={13} tone={c.muted} weight={550}>time →</Label>
    <Label x={8} y={62} anchor="start" weight={700}>Live</Label>
    <Label x={8} y={126} anchor="start" weight={700}>Replica</Label>
    <Label x={8} y={196} anchor="start" weight={700}>Backups</Label>
    <rect x={errorX} y="40" width={392 - errorX} height="102" fill={`url(#${hatch})`} opacity=".22" />
    <Wire d="M112 58H392" tone={compute} width={3} />
    <Wire d="M112 122H392" tone={compute} width={3} dash="7 4" />
    {writes.map(x => <g key={x}>
      <circle cx={x} cy={58} r="4" fill={x > errorX ? fault : compute} />
      <Arrow x1={x} y1={64} x2={x} y2={114} color={x > errorX ? fault : compute} width={1.4} head={6} />
    </g>)}
    <Cross x={errorX} y={42} size={7} />
    <Label x={errorX - 10} y={36} anchor="end" size={13.5} tone={fault} weight={700}>bad write</Label>
    <Label x={392} y={146} anchor="end" size={13} tone={fault} weight={650}>replication copies it too</Label>
    <Wire d="M112 192H392" tone={c.line} width={1.6} />
    {snapshots.map(x => <g key={x}>
      <rect x={x - 13} y="178" width="26" height="28" rx="3" fill={x > errorX ? fault : data} fillOpacity=".22"
        stroke={x > errorX ? fault : data} strokeWidth="1.8" />
      <path d={`M${x - 6} 186h12M${x - 6} 192h12M${x - 6} 198h8`} stroke={x > errorX ? fault : data} strokeWidth="1.4" />
    </g>)}
    <Label x={186} y={226} size={13} tone={data} weight={650}>protected, retained copies</Label>
    <Wire d="M280 206V246" tone={data} width={2.4} />
    <Head x={280} y={252} tone={data} />
    <Box x={194} y={252} w={198} h={40} lines={['Isolated restore test']} tone={data} strong />
    <Label x={8} y={268} anchor="start" size={13} tone={c.muted} weight={550}>restore from</Label>
    <Label x={8} y={286} anchor="start" size={13} tone={c.muted} weight={550}>before the error</Label>
  </>;
}

function Pod({ x, y, label, ready, tone = compute }) {
  return <g>
    <rect x={x} y={y} width="76" height="44" rx="6" fill={tone} fillOpacity={ready ? 0.18 : 0.04} stroke={tone}
      strokeWidth="1.6" strokeDasharray={ready ? undefined : '4 3'} />
    <rect x={x + 8} y={y + 8} width="14" height="12" rx="2" fill={tone} fillOpacity=".55" />
    <rect x={x + 26} y={y + 8} width="14" height="12" rx="2" fill={tone} fillOpacity=".55" />
    <HaloLabel x={x + 38} y={y + 37} size={12.5} weight={650} fill={ready ? c.ink : c.muted} strokeWidth={0}>{label}</HaloLabel>
  </g>;
}

function Cluster() {
  return <>
    <rect x="6" y="8" width="186" height="118" rx="8" fill={control} fillOpacity=".07" stroke={control} strokeWidth="1.6" />
    <Tag x={16} y={28} tone={control}>CONTROL PLANE</Tag>
    <Box x={16} y={38} w={166} h={24} lines={['API server']} tone={control} size={14} />
    <Box x={16} y={68} w={166} h={24} lines={['Scheduler']} tone={control} size={14} strong />
    <Box x={16} y={98} w={166} h={22} lines={['Controllers']} tone={control} size={13.5} />
    <Box x={230} y={8} w={164} h={36} lines={['Client']} tone={c.muted} />
    <Box x={230} y={80} w={164} h={46} lines={['Service', 'stable name + IP']} tone={compute} strong />
    <Wire d="M312 44V74" tone={compute} width={2.4} />
    <Head x={312} y={80} tone={compute} />
    {[{ x: 6, name: 'Node 1' }, { x: 206, name: 'Node 2' }].map(({ x, name }) => <g key={name}>
      <rect x={x} y="168" width="188" height="126" rx="8" fill={c.surfaceMuted} stroke={c.ink} strokeWidth="1.5" />
      <Label x={x + 12} y={188} anchor="start" weight={700}>{name}</Label>
      <Label x={x + 94} y={284} size={12.5} tone={c.muted} weight={550}>kubelet · runtime</Label>
    </g>)}
    <Pod x={16} y={226} label="not ready" />
    <Pod x={102} y={226} label="ready" ready />
    <Pod x={216} y={226} label="new Pod" ready={false} tone={control} />
    <Pod x={302} y={226} label="ready" ready />
    {/* Request path to ready endpoints only. */}
    <Wire d="M262 126V150H140V220" tone={compute} width={2.4} />
    <Head x={140} y={226} tone={compute} />
    <Wire d="M340 126V220" tone={compute} width={2.4} />
    <Head x={340} y={226} tone={compute} />
    <Wire d="M140 200H54V212" tone={compute} width={1.6} dash="3 4" />
    <Cross x={54} y={214} size={6} />
    {/* Placement path. */}
    <Wire d="M182 80H200V204H254V220" tone={control} width={2} dash="6 4" />
    <Head x={254} y={226} tone={control} />
    <Label x={262} y={216} anchor="start" size={12.5} tone={control} weight={650}>bind</Label>
    <Label x={200} y={312} size={13.5} tone={c.muted} weight={550}>Solid: requests · dashed: placement</Label>
  </>;
}

function RestrictedHybrid() {
  return <>
    <rect x="4" y="26" width="252" height="270" rx="8" fill={data} fillOpacity=".05" stroke={data} strokeWidth="1.8" />
    <Tag x={12} y={18} tone={data}>RESTRICTED SITES</Tag>
    <rect x="262" y="26" width="134" height="270" rx="8" fill={compute} fillOpacity=".05" stroke={compute} strokeWidth="1.8" strokeDasharray="6 4" />
    <Tag x={392} y={18} anchor="end" tone={compute}>PUBLIC CLOUD</Tag>
    <Box x={16} y={40} w={148} h={42} lines={['Raw observations']} tone={data} strong size={14.5} />
    <Box x={16} y={124} w={148} h={44} lines={['Local processing']} tone={data} size={14.5} />
    <Box x={16} y={226} w={148} h={56} lines={['Approved', 'recovery site']} tone={data} dash="5 3" />
    <Wire d="M90 82V118" tone={data} width={2.4} />
    <Head x={90} y={124} tone={data} />
    <Wire d="M90 168V220" tone={data} width={2.4} />
    <Head x={90} y={226} tone={data} />
    <Label x={98} y={200} anchor="start" size={13} tone={data} weight={650}>raw copy</Label>
    {/* Raw data never crosses the boundary. */}
    <Wire d="M164 61H236" tone={fault} width={2} dash="4 3" />
    <Cross x={246} y={61} />
    <Label x={206} y={50} size={13} tone={fault} weight={650}>raw stays</Label>
    {/* Approved derivative passes the release check. */}
    <rect x="200" y="122" width="124" height="50" rx="6" fill={c.plot} />
    <rect x="200" y="122" width="124" height="50" rx="6" fill={power} fillOpacity=".16" stroke={power} strokeWidth="2" />
    <HaloLabel x={262} y={143} size={14.5} weight={700} fill={c.ink} strokeWidth={0}>Release</HaloLabel>
    <HaloLabel x={262} y={161} size={14.5} weight={700} fill={c.ink} strokeWidth={0}>check</HaloLabel>
    <Wire d="M164 146H194" tone={compute} width={2.4} />
    <Head x={200} y={146} dir="right" tone={compute} />
    <Wire d="M324 146H336V208" tone={compute} width={2.4} />
    <Head x={336} y={214} tone={compute} />
    <Box x={276} y={214} w={114} h={56} lines={['Cloud tile', 'workers']} tone={compute} strong />
    <Label x={344} y={194} anchor="start" size={12.5} tone={compute} weight={650}>derived</Label>
  </>;
}

const figures = {
  'servers-and-bottlenecks': {
    title: 'Resource paths inside one server',
    caption: 'The processor reaches memory over the memory bus and reaches the drive and network card through PCIe lanes and the I/O controller. Each path has its own capacity and latency, so a busy link can queue work while the processor looks idle.',
    height: 300, Diagram: ServerBoard,
  },
  'data-centre-dependencies': {
    title: 'Two racks share upstream dependencies',
    caption: 'Each rack has its own power feed and top-of-rack switch. The shared distribution panel and the single aggregation switch can still interrupt both racks. Trace cooling paths the same way.',
    height: 302, Diagram: DataCentre,
  },
  'virtualisation-and-placement': {
    title: 'Guest isolation on a shared host',
    caption: 'Each virtual machine runs its own guest operating system and kernel on virtual processors. Their compute and their virtual network adapters still depend on the same hypervisor, virtual switch and physical host.',
    height: 300, Diagram: Virtualisation,
  },
  'storage-interfaces': {
    title: 'Storage contracts at the client boundary',
    caption: 'An application can address fixed-size blocks by number, open files by path, or request objects by key with metadata. The attachment underneath, such as a local disk, a storage network or an HTTPS service, can differ within each interface.',
    height: 290, Diagram: StorageInterfaces,
  },
  'durable-data-lifecycle': {
    title: 'Keep an independently restorable point',
    caption: 'A replica follows every live write, including a bad one. Protected backups taken earlier keep a clean point in time, and a restore to an isolated target proves the copy can be used.',
    height: 300, Diagram: DataLifecycle,
  },
  'containers-and-orchestration': {
    title: 'Placement and request paths through a cluster',
    caption: 'The scheduler binds a new Pod to a node, and the node agent starts it through its runtime. Client traffic goes to the stable Service, which sends it only to Pods whose readiness check succeeds.',
    height: 320, Diagram: Cluster,
  },
  'restricted-and-hybrid': {
    title: 'Raw observations and approved derivatives take different paths',
    caption: 'Raw data stays inside the restricted boundary: it is processed locally and copied only to an approved recovery site. A derived product crosses to the public cloud tile workers only after the release check.',
    height: 300, Diagram: RestrictedHybrid,
  },
};

export default function Illustration({ lesson }) {
  const { title, caption, height, Diagram } = figures[lesson.id];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={`0 0 ${W} ${height}`}>
    <Diagram />
  </StaticFigure>;
}
