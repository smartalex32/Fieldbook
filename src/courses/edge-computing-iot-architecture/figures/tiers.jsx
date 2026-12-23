import React from 'react';
import { Arrow, c, Cross, Device, Label, Region, Tag, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, Battery, Camera, Kind, Limit, Note, plot, Sampler, tone } from './parts.jsx';

function LocalPath() {
  return <>
    <path d="M0 212C70 206 110 122 200 116C290 122 320 200 400 212V240H0Z" fill={c.axis} fillOpacity=".14" />
    <Device kind="sensor" x={52} y={168} tone={tone.observation} label="Node N07" size={13} labelY={36} />
    <Arrow x1={78} y1={174} x2={126} y2={174} color={tone.decision} width={3} />
    <Note x={102} y={164} tone={tone.decision}>start</Note>
    <Sampler x={146} y={172} /><Note x={150} y={204}>Water sampler</Note>
    <Device kind="gateway" x={204} y={74} tone={tone.compute} label="Ridge gateway" size={13} />
    <Arrow x1={64} y1={142} x2={180} y2={80} color={tone.link} width={2.4} />
    <Note x={108} y={104} anchor="end" tone={tone.link}>radio, 3 s</Note>
    <Wire d="M228 70H314" tone={tone.fault} dash="6 5" width={2.4} /><Cross x={270} y={70} />
    <Note x={270} y={50} tone={tone.fault}>backhaul is down</Note>
    <Device kind="cloud" x={346} y={70} tone={tone.idle} label="Cloud" sub="cannot help now" size={13} />
    <Note x={8} y={24} anchor="start" tone={tone.decision}>The short path still works</Note>
  </>;
}

function FloodRise() {
  const x = minute => 58 + (minute + 3) * 62;
  const y = mm => 112 - mm * 1.7;
  const seconds = value => 58 + value * 52;
  const readings = [[-3, 0], [-2, 1], [-1, 0], [0, 0], [1, 17], [2, 40]];
  return <>
    <Note x={8} y={20} anchor="start">Water level, one reading a minute</Note>
    <Wire d={`M58 30V120H380`} tone={c.axis} width={1.5} />
    <path d={plot(readings.map(([m, mm]) => [x(m), y(mm)]))} fill="none" stroke={tone.observation} strokeWidth="2.4" />
    {readings.map(([m, mm]) => <circle key={m} cx={x(m)} cy={y(mm)} r="4.5" fill={tone.observation} />)}
    <path d={`M${x(0)} ${y(40)}V${y(0)}`} stroke={tone.observation} strokeWidth="1.4" strokeDasharray="3 3" /><path d={`M${x(0)} ${y(40)}H${x(2)}`} stroke={tone.observation} strokeWidth="1.4" strokeDasharray="3 3" />
    <Note x={x(0) - 8} y={y(20)} anchor="end" tone={tone.observation}>40 mm</Note>
    <Note x={x(1)} y={136} tone={c.muted}>2 minutes</Note>
    <path d={`M${x(2)} ${y(40) + 8}V144L${seconds(0)} 174M${x(2)} 144L${seconds(6)} 174`} fill="none" stroke={c.axis} strokeDasharray="3 3" strokeWidth="1.4" />
    <Note x={x(2)} y={34} tone={tone.decision}>detected</Note>
    <Bar x={seconds(0)} y={182} w={seconds(5) - seconds(0)} h={26} color={tone.wait} label="5 seconds to start the sampler" />
    <Limit x={seconds(5)} top={178} bottom={216} label="" />
    <Axis x={seconds} y={216} ticks={[0, 1, 2, 3, 4, 5, 6]} unit="seconds after detection" />
  </>;
}

function ThreeKinds() {
  return <>
    <path d="M22 16V62M22 22h10M22 32h6M22 42h10M22 52h6" stroke={c.muted} strokeWidth="1.8" /><path d="M32 40q8 -6 16 0t16 0V62H32Z" fill={tone.observation} fillOpacity=".25" stroke={tone.observation} strokeWidth="1.6" />
    <Kind kind="observation" x={92} y={18} w={144} h={44} lines={['612 mm', 'N07 at 14:02']} />
    <Label x={252} y={38} anchor="start">Observation</Label><Note x={252} y={56} anchor="start" weight={500} tone={c.muted}>measured</Note>
    <Device kind="chip" x={44} y={106} tone={tone.compute} />
    <Kind kind="estimate" x={92} y={84} w={144} h={44} lines={['smoke 0.91', 'model v1.3']} />
    <Label x={252} y={104} anchor="start">Model estimate</Label><Note x={252} y={122} anchor="start" weight={500} tone={c.muted}>computed</Note>
    <Sampler x={44} y={172} />
    <Kind kind="decision" x={92} y={150} w={144} h={44} lines={['start sampler', 'rule on N07']} />
    <Label x={252} y={170} anchor="start">Decision</Label><Note x={252} y={188} anchor="start" weight={500} tone={c.muted}>chosen</Note>
  </>;
}

function BasinMap() {
  return <>
    <Device kind="cloud" x={200} y={32} tone={tone.compute} />
    <Label x={230} y={30} anchor="start">Regional cloud</Label><Note x={230} y={47} anchor="start" weight={500} tone={c.muted}>archive, forecast, training</Note>
    {[52, 151, 249, 348].map((x, index) => <g key={x}>
      <Wire d={`M${x} 98L${200 + (x - 200) * 0.12} 56`} tone={tone.link} dash="6 4" />
      <Device kind="gateway" x={x} y={114} tone={tone.compute} />
      {index % 3 === 0 && <Camera x={x + 42 * (index ? -1 : 1)} y={122} />}
      {Array.from({ length: 12 }, (_, node) => {
        const nx = x - 33 + (node % 4) * 22;
        const ny = 164 + Math.floor(node / 4) * 18;
        return <circle key={node} cx={nx} cy={ny} r="5" fill={tone.observation} />;
      })}
      <Wire d={`M${x} 130V152M${x - 33} 152H${x + 33}`} tone={tone.link} width={1.8} />
      <Note x={x} y={222}>12 nodes</Note>
    </g>)}
    <Note x={12} y={74} anchor="start" tone={tone.link}>cellular</Note>
    <Note x={200} y={147} tone={tone.link}>radio</Note>
  </>;
}

function CloudPool() {
  return <>
    <Region x={236} y={20} w={156} h={150} label="Cloud: one shared pool" tone={tone.compute} />
    {Array.from({ length: 9 }, (_, index) => {
      const color = [tone.compute, tone.compute, tone.compute, tone.compute, c.axis, tone.compute, c.axis, c.axis, c.axis][index];
      return <Device key={index} kind="server" x={272 + (index % 3) * 42} y={52 + Math.floor(index / 3) * 42} tone={color} scale={0.8} />;
    })}
    {[[34, 'River basin'], [95, 'Water plant'], [156, 'Office']].map(([y, name]) => <g key={name}>
      <Note x={8} y={y + 5} anchor="start">{name}</Note>
      <Arrow x1={90} y1={y} x2={230} y2={95 + (y - 95) * 0.5} color={tone.link} width={2} />
    </g>)}
    <Note x={122} y={78} tone={tone.link}>long links</Note>
    <Note x={314} y={190} tone={c.muted}>violet: in use now</Note>
    <Note x={8} y={190} anchor="start" tone={c.muted}>every request makes the trip</Note>
  </>;
}

function FogLayers() {
  return <>
    <Device kind="cloud" x={200} y={30} tone={tone.compute} />
    <Label x={230} y={35} anchor="start">Cloud</Label>
    <Region x={8} y={76} w={384} h={78} label="Fog nodes" tone={tone.compute} fill={0.08} />
    <Region x={8} y={174} w={384} h={92} label="Mist" tone={tone.observation} fill={0.05} />
    {[74, 200, 326].map((x, index) => <g key={x}>
      <Arrow x1={x} y1={94} x2={200 + (x - 200) * 0.14} y2={54} color={tone.link} dashed="5 4" />
      <Device kind="gateway" x={x} y={112} tone={tone.compute} label={'Gateway G' + (index + 1)} size={13} labelY={33} />
      {[-34, 0, 34].map(dx => <g key={dx}>
        <Arrow x1={x + dx} y1={196} x2={x + dx * 0.3} y2={151} color={tone.link} width={1.6} />
        <Device kind="chip" x={x + dx} y={212} tone={tone.observation} scale={0.7} />
      </g>)}
    </g>)}
    <Note x={200} y={253}>microcontrollers beside the sensors</Note>
    <Note x={8} y={30} anchor="start" tone={c.muted}>far away,</Note><Note x={8} y={47} anchor="start" tone={c.muted}>very large</Note>
  </>;
}

function EdgeWords() {
  const places = [['sensor', 'Node', 'by the stream', tone.observation], ['gateway', 'Gateway', 'on the ridge', tone.compute], ['server', 'Cloudlet', 'in the town', tone.compute], ['router', 'MEC', 'phone network', tone.compute], ['cloud', 'Cloud', 'far region', tone.compute]];
  return <>
    <path d="M24 62H376" stroke={c.axis} strokeWidth="1.6" />
    {places.map(([kind, name, where, color], index) => {
      const x = 42 + index * 79;
      return <g key={name}>
        <Device kind={kind} x={x} y={62} tone={color} />
        <Label x={x} y={index % 2 ? 22 : 104}>{name}</Label>
        <Note x={x} y={index % 2 ? 38 : 120} weight={500} tone={c.muted}>{where}</Note>
      </g>;
    })}
    <path d="M8 146v6H76v-6" fill="none" stroke={tone.observation} strokeWidth="1.8" />
    <Note x={8} y={169} anchor="start" tone={tone.observation}>“edge” in NIST</Note>
    <path d="M8 186v6H314v-6" fill="none" stroke={tone.fault} strokeWidth="1.8" />
    <Note x={8} y={209} anchor="start" tone={tone.fault}>“edge” in a sales brochure: any of these</Note>
  </>;
}

function SensorChain() {
  return <>
    <Tag y={16}>SENSOR · from the world to a number</Tag>
    <path d="M10 34V94H58V34" fill="none" stroke={c.axis} strokeWidth="2" /><path d="M11 52q12 -6 23 0t23 0V93H11Z" fill={tone.idle} fillOpacity=".25" />
    <Note x={34} y={80} halo="none">water</Note>
    <Arrow x1={62} y1={70} x2={124} y2={70} color={tone.observation} /><Note x={92} y={60}>pressure</Note>
    <Device kind="sensor" x={146} y={74} tone={tone.observation} />
    <Arrow x1={168} y1={70} x2={242} y2={70} color={tone.observation} /><Note x={204} y={60}>voltage</Note>
    <Kind kind="observation" x={246} y={50} w={146} h={42} lines={['612 mm', 'N07 at 14:02']} />
    <Tag y={130}>ACTUATOR · from a command to an action</Tag>
    <Kind kind="decision" x={10} y={150} w={142} h={42} lines={['start sampler', 'from a known sender']} />
    <Arrow x1={156} y1={171} x2={200} y2={171} color={tone.decision} />
    <circle cx="226" cy="171" r="20" fill={tone.decision} fillOpacity=".16" stroke={tone.decision} strokeWidth="2" /><Note x={226} y={176} halo="none">pump</Note>
    <Arrow x1={250} y1={171} x2={308} y2={171} color={tone.decision} /><Note x={280} y={161}>water</Note>
    <Sampler x={330} y={172} /><Note x={330} y={208} tone={c.muted}>no command: stays off</Note>
  </>;
}

function Topologies() {
  const node = ([x, y], color = tone.observation) => <circle key={x + '-' + y} cx={x} cy={y} r="7" fill={c.plot} stroke={color} strokeWidth="3" />;
  const hub = ([x, y]) => <rect key={x + '-' + y} x={x - 9} y={y - 8} width="18" height="16" rx="3" fill={tone.compute} />;
  const line = ([x1, y1], [x2, y2]) => <line key={[x1, y1, x2, y2].join()} x1={x1} y1={y1} x2={x2} y2={y2} stroke={tone.link} strokeWidth="2" />;
  const star = [[22, 46], [100, 46], [20, 118], [102, 118], [61, 132]];
  const [relay, ...others] = [[62, 82], [24, 56], [28, 122], [92, 130], [102, 92]];
  const left = [[12, 118], [36, 134], [58, 122]], right = [[78, 134], [98, 118], [116, 134]];
  return <>
    {[0, 134, 268].map(x => <rect key={x} x={x + 4} y="24" width="124" height="126" rx="6" fill={c.surfaceMuted} fillOpacity=".5" stroke={c.line} />)}
    <Label x={66} y={16}>Star</Label><Label x={200} y={16}>Mesh</Label><Label x={334} y={16}>Star of stars</Label>
    <g transform="translate(5 0)">{star.map(point => line(point, [61, 86]))}{star.map(point => node(point))}{hub([61, 86])}</g>
    <g transform="translate(138 0)">
      {others.map(point => line(point, relay))}{line(others[1], others[2])}{line(relay, [100, 44])}
      {others.map(point => node(point))}{node(relay, tone.wait)}{hub([100, 44])}
    </g>
    <g transform="translate(268 0)">
      {left.map(point => line(point, [36, 88]))}{right.map(point => line(point, [98, 88]))}{line([36, 88], [66, 50])}{line([98, 88], [66, 50])}
      {[...left, ...right].map(point => node(point))}{hub([36, 88])}{hub([98, 88])}
      <rect x="52" y="36" width="28" height="22" rx="3" fill={c.plot} stroke={tone.compute} strokeWidth="2.4" />
    </g>
    <Note x={66} y={170}>nodes can sleep</Note><Note x={200} y={170} tone={tone.wait}>relay stays awake</Note><Note x={334} y={170}>used by LoRaWAN</Note>
    <g transform="translate(0 194)">
      <circle cx="50" cy="0" r="6" fill={c.plot} stroke={tone.observation} strokeWidth="3" /><Note x={62} y={5} anchor="start">node</Note>
      <rect x="134" y="-7" width="16" height="14" rx="3" fill={tone.compute} /><Note x={156} y={5} anchor="start">gateway</Note>
      <rect x="250" y="-8" width="20" height="16" rx="3" fill="none" stroke={tone.compute} strokeWidth="2.4" /><Note x={276} y={5} anchor="start">central server</Note>
    </g>
  </>;
}

function DownlinkWait() {
  const x = second => 24 + second * 0.56;
  return <>
    <Note x={8} y={18} anchor="start">The node’s radio</Note>
    <path d="M24 66H384" stroke={c.axis} strokeWidth="1.6" />
    {[0, 300, 600].map(at => <g key={at}>
      <rect x={x(at)} y="34" width="9" height="32" fill={tone.link} />
      <rect x={x(at) + 10} y="42" width="13" height="24" fill={tone.link} fillOpacity=".15" stroke={tone.link} strokeWidth="1.6" strokeDasharray="3 2" />
    </g>)}
    <Note x={x(170)} y={60} tone={c.muted}>asleep</Note><Note x={x(470)} y={60} tone={c.muted}>asleep</Note>
    <Note x={8} y={98} anchor="start">A command at the gateway</Note>
    <Bar x={x(50)} y={110} w={x(300) - x(50) + 9} h={28} color={tone.wait} label="waits 250 s" />
    <Arrow x1={x(300) + 16} y1={124} x2={x(300) + 16} y2={70} color={tone.decision} width={2.8} />
    <Note x={x(300) + 26} y={128} anchor="start" tone={tone.decision}>delivered</Note>
    <Axis x={x} y={150} ticks={[0, 300, 600]} unit="time (s)" />
    <Note x={384} y={18} anchor="end" tone={tone.link}>solid: sends · dashed: listens</Note>
  </>;
}

function SamplerRace() {
  const x = second => 24 + second * 50;
  return <>
    <Note x={8} y={20} anchor="start">The gateway decides</Note>
    <Bar x={x(0)} y={30} w={150} h={34} color={tone.link} label="reading up, 3 s" />
    <Bar x={x(3)} y={30} w={150} h={34} color={tone.link} /><Note x={x(4)} y={52} halo="none">command, 3 s</Note>
    <Sampler x={x(6) + 22} y={48} color={tone.fault} full={false} />
    <Note x={8} y={98} anchor="start">The node decides</Note>
    <rect x={x(0)} y="108" width="4" height="34" fill={tone.decision} /><Sampler x={x(0) + 28} y={126} /><Note x={x(1)} y={130} anchor="start" tone={tone.decision}>starts almost at once</Note>
    <Limit x={x(5)} top={24} bottom={152} label="5 s limit" />
    <Axis x={x} y={152} ticks={[0, 1, 2, 3, 4, 5, 6]} unit="seconds after detection" />
  </>;
}

function NodeMemory() {
  return <>
    <Note x={8} y={20} anchor="start">Flash, 256 KiB</Note>
    <Bar x={8} y={28} w={384} h={40} color={tone.compute} />
    <rect x="296" y="29" width="95" height="38" fill={tone.observation} fillOpacity=".3" />
    <Note x={152} y={53} halo="none">the program</Note><Note x={343} y={53} halo="none">a small log</Note>
    <Tick x={16} y={86} tone={tone.decision} /><Note x={30} y={90} anchor="start" tone={tone.decision}>still there after the power fails</Note>
    <Note x={8} y={126} anchor="start">RAM, 32 KiB</Note>
    <Bar x={8} y={134} w={48} h={40} color={tone.observation} />
    <Note x={66} y={159} anchor="start">readings and running totals</Note>
    <Cross x={16} y={190} /><Note x={30} y={195} anchor="start" tone={tone.fault}>gone when the power fails</Note>
  </>;
}

function ModelFit() {
  const x = bytes => 82 + (Math.log10(bytes) - 4) * 48;
  return <>
    <Note x={74} y={62} anchor="end">Node</Note>
    <Bar x={x(1e4)} y={42} w={x(262144) - x(1e4)} h={32} color={tone.observation} label="0.26 MB" />
    <Note x={74} y={122} anchor="end">Gateway</Note>
    <Bar x={x(1e4)} y={102} w={x(4e9) - x(1e4)} h={32} color={tone.compute} />
    <Note x={x(6e8)} y={123} halo="none">4 GB</Note>
    <line x1={x(14e6)} x2={x(14e6)} y1="28" y2="146" stroke={tone.compute} strokeWidth="2.6" strokeDasharray="7 4" />
    <Note x={x(14e6)} y={19} tone={tone.compute}>smoke model, 14 MB</Note>
    <Cross x={x(1.7e6)} y={58} /><Tick x={x(14e6) + 18} y={118} tone={tone.decision} />
    <Note x={x(14e6) + 12} y={63} anchor="start" tone={tone.fault}>does not reach</Note>
    <Axis x={x} y={148} ticks={[1e4, 1e6, 1e8, 1e10]} format={value => ({ 1e4: '10 kB', 1e6: '1 MB', 1e8: '100 MB', 1e10: '10 GB' })[value]} unit="each mark is 100 times larger than the one before" />
  </>;
}

function GatewayWork() {
  return <>
    <Device kind="sensor" x={34} y={84} tone={tone.observation} label="N07" size={13} />
    <Arrow x1={54} y1={84} x2={100} y2={84} color={tone.link} /><Note x={76} y={72} tone={tone.link}>radio</Note>
    <Region x={104} y={18} w={186} h={186} label="Gateway" tone={tone.compute} />
    <Bar x={118} y={36} w={158} h={30} color={tone.compute} label="known sender?" />
    <Arrow x1={197} y1={68} x2={197} y2={82} color={tone.compute} width={1.8} head={6} />
    <Bar x={118} y={84} w={158} h={30} color={tone.compute} label="add name and unit" />
    <Arrow x1={197} y1={116} x2={197} y2={130} color={tone.compute} width={1.8} head={6} />
    <Kind kind="observation" x={118} y={132} w={158} h={32} lines={['n07/stage = 612 mm']} />
    <Note x={197} y={188} tone={c.muted}>and a copy on disk</Note>
    <Arrow x1={280} y1={148} x2={338} y2={104} color={tone.link} dashed="5 4" /><Note x={326} y={148} anchor="start" tone={tone.link}>when up</Note>
    <Device kind="cloud" x={358} y={78} tone={tone.compute} label="Cloud" size={13} />
  </>;
}

function MemoryClasses() {
  const x = kib => 64 + Math.log10(kib) * 154;
  const y = kib => 206 - Math.log10(kib / 10) * 86;
  const point = (ram, flash, color, r = 6) => <circle cx={x(ram)} cy={y(flash)} r={r} fill={color} stroke={c.plot} strokeWidth="1.5" />;
  return <>
    <Note x={8} y={16} anchor="start">Code memory (KiB)</Note>
    {[10, 100, 1000].map(value => <g key={value}><line x1="64" x2="380" y1={y(value)} y2={y(value)} stroke={c.grid} /><Note x={56} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note></g>)}
    <path d={`M64 ${y(10)}V${y(1000)}`} stroke={c.axis} strokeWidth="1.5" />
    <rect x="64" y={y(60)} width={x(6) - 64} height={y(10) - y(60)} fill={tone.idle} fillOpacity=".18" stroke={tone.idle} strokeDasharray="4 3" />
    <Label x={(64 + x(6)) / 2} y={y(24)} halo="none">Class 0</Label>
    {point(10, 100, tone.idle)}<Label x={x(10)} y={y(100) - 12}>Class 1</Label>
    {point(50, 250, tone.idle)}<Label x={x(50) + 12} y={y(250) + 20} anchor="start">Class 2</Label>
    {point(32, 256, tone.observation, 8)}<Label x={x(32)} y={y(256) - 15} tone={tone.observation}>our node</Label>
    <Axis x={x} y={206} ticks={[1, 10, 100]} unit="working memory (KiB)" />
  </>;
}

function EnergyClasses() {
  return <>
    <circle cx="50" cy="46" r="18" fill={tone.observation} fillOpacity=".16" stroke={tone.observation} strokeWidth="2" /><circle cx="50" cy="46" r="9" fill={tone.observation} fillOpacity=".5" />
    <Arrow x1={50} y1={10} x2={50} y2={34} color={c.ink} width={2.4} />
    <circle cx="150" cy="22" r="9" fill={tone.wait} fillOpacity=".4" stroke={tone.wait} strokeWidth="2" /><path d="M150 7V3M150 37V41M135 22H131M165 22H169M139 11l-3 -3M161 11l3 -3" stroke={tone.wait} strokeWidth="2" />
    <Battery x={122} y={48} w={54} h={22} level={0.7} />
    <Battery x={222} y={34} w={54} h={24} level={0.45} color={tone.observation} />
    <path d="M334 34h30v16q0 10 -15 10t-15 -10ZM342 34V20M356 34V20M349 60V74" fill={tone.idle} fillOpacity=".2" stroke={c.ink} strokeWidth="2.2" />
    {[['E0', 'one event', 50], ['E1', 'refilled', 150], ['E2', 'one filling', 250], ['E9', 'mains power', 349]].map(([name, note, x]) => <g key={name}>
      <Label x={x} y={98} weight={700}>{name}</Label><Note x={x} y={116} weight={500} tone={c.muted}>{note}</Note>
    </g>)}
    <Bar x={106} y={134} w={88} h={28} color={tone.compute} label="gateways" />
    <Bar x={206} y={134} w={88} h={28} color={tone.observation} label="nodes" />
  </>;
}

function DutyCycle() {
  const x = second => 44 + second * 1.12;
  const y = ma => 104 - ma * 1.8;
  const parts = [['sense', 20, tone.observation], ['send', 16, tone.link], ['', 2.4, tone.link], ['', 2.97, tone.idle]];
  let start = 8;
  return <>
    <Note x={8} y={16} anchor="start">Current (mA)</Note>
    {[0, 40].map(value => <Note key={value} x={36} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note>)}
    <path d={`M44 ${y(0)}H${x(300)}`} stroke={tone.idle} strokeWidth="2.4" />
    {[0, 1, 2, 3, 4].map(index => <rect key={index} x={x(30 + index * 60)} y={y(8)} width="3" height={y(0) - y(8)} fill={tone.observation} />)}
    <rect x={x(292)} y={y(40)} width="3.5" height={y(0) - y(40)} fill={tone.link} /><rect x={x(296)} y={y(12)} width="3" height={y(0) - y(12)} fill={tone.link} fillOpacity=".5" />
    <Note x={x(100)} y={72} tone={tone.observation}>five samples, 8 mA</Note><Note x={x(286)} y={46} anchor="end" tone={tone.link}>one upload, 40 mA</Note>
    <Axis x={x} y={y(0)} ticks={[0, 60, 120, 180, 240, 300]} unit="time (s), pulses drawn wider than they are" />
    <Note x={8} y={172} anchor="start">The charge used in those 300 s</Note>
    {parts.map(([name, amount, color], index) => {
      const from = start;
      const w = amount / 41.37 * 384;
      start += w;
      return <Bar key={index} x={from} y={182} w={w} h={34} color={color} label={name || undefined} dash={index === 2 ? '3 2' : undefined} />;
    })}
    <Note x={392} y={234} anchor="end" tone={c.muted}>listen, sleep</Note>
    <Note x={8} y={234} anchor="start">41.4 mA·s ÷ 300 s = 0.138 mA</Note>
  </>;
}

export default {
  'edge-orientation': [240, LocalPath], 'flood-rise': [256, FloodRise], 'three-kinds-of-data': [206, ThreeKinds], 'basin-map': [232, BasinMap],
  'cloud-pool': [200, CloudPool], 'cloud-fog-edge-models': [274, FogLayers], 'words-for-edge': [218, EdgeWords],
  'sensor-chain': [218, SensorChain], 'sensor-actuator-networks': [208, Topologies], 'downlink-wait': [194, DownlinkWait], 'sampler-race': [196, SamplerRace],
  'node-memory': [206, NodeMemory], 'devices-and-gateways': [194, ModelFit], 'gateway-work': [212, GatewayWork],
  'constrained-computing': [250, MemoryClasses], 'energy-classes': [170, EnergyClasses], 'duty-cycle': [244, DutyCycle],
};
