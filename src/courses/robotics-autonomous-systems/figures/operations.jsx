import React from 'react';
import { Arrow, Box, c, Cross, Label, Ladder, ladderHeight, Tag, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { Arm, Ground, Person, RoverSide, RoverTop, Target, tone } from './parts.jsx';

function Probe({ x, ground, down }) {
  return <g>
    <path d={`M${x} ${ground - 24}V${down ? ground : ground - 14}`} stroke={tone.sensed} strokeWidth="4" strokeLinecap="round" />
  </g>;
}

function MissionStrip() {
  const stops = [[48, 'travel', false], [150, 'settle', false], [250, 'sample', true], [350, 'leave', false]];
  return <>
    <Ground y={98} />
    {stops.map(([x, name, down], index) => <g key={name}>
      <RoverSide x={x} ground={98} scale={0.86} />
      <Probe x={x} ground={98} down={down} />
      <Label x={x} y={28} size={13}>{name}</Label>
      {index < 3 && <Arrow x1={x + 38} y1={24} x2={x + 66} y2={24} color={tone.world} />}
    </g>)}
    <Arrow x1={84} y1={72} x2={106} y2={72} color={tone.body} width={2.6} />
    <Arrow x1={384} y1={72} x2={396} y2={72} color={tone.body} width={2.6} />
    {[[99, 'arrived?'], [200, 'still?'], [300, 'saved?']].map(([x, text]) => <Label key={text} x={x} y={132} size={13} tone={tone.limit}>{text}</Label>)}
    <Label x={200} y={156} size={13} tone={c.muted}>each question must be answered before moving on</Label>
  </>;
}

function PermissionChanges() {
  const px = value => 96 + value * 28.5;
  const span = (y, from, to, color, text, dash) => <g>
    <rect x={px(from)} y={y} width={px(to) - px(from)} height="28" fill={color} fillOpacity=".2" stroke={color} strokeWidth="1.8" strokeDasharray={dash} />
    {text && <Label x={(px(from) + px(to)) / 2} y={y + 19} size={13} halo="none">{text}</Label>}
  </g>;
  return <>
    <Label x={88} y={45} anchor="end" size={13}>position</Label>
    {span(26, 0, 3.4, tone.sensed, 'fresh')}{span(26, 3.4, 5.6, tone.fault, 'lost', '4 3')}{span(26, 5.6, 10, tone.sensed, 'fresh again')}
    <Label x={88} y={101} anchor="end" size={13}>motion</Label>
    {span(82, 0, 3.4, tone.body, 'driving')}{span(82, 3.4, 8, tone.limit, 'held')}{span(82, 8, 10, tone.body, 'on')}
    <path d={`M${px(3.4)} 54V82`} stroke={tone.fault} strokeWidth="2" strokeDasharray="3 3" />
    <Arrow x1={px(8)} y1={150} x2={px(8)} y2={114} color={tone.wanted} width={2.6} />
    <Label x={px(8)} y={168} size={13} tone={tone.wanted}>someone allows it</Label>
    <Label x={px(4.4)} y={136} size={13} tone={tone.limit}>fresh data alone</Label>
    <Label x={px(4.4)} y={153} size={13} tone={tone.limit}>does not restart it</Label>
  </>;
}

function AskedSentDone() {
  const px = value => 40 + value * 80;
  const events = [[0.2, 'asked', '“take a sample”', tone.wanted], [1.2, 'sent', 'motor command', tone.body], [3.6, 'confirmed', 'probe at the bottom', tone.sensed]];
  return <>
    <line x1="20" x2="388" y1="84" y2="84" stroke={tone.world} strokeWidth="2" />
    {[0, 1, 2, 3, 4].map(value => <g key={value}><line x1={px(value)} x2={px(value)} y1="79" y2="89" stroke={tone.world} strokeWidth="1.6" /><Label x={px(value)} y={106} size={13} mono tone={c.muted}>{value} s</Label></g>)}
    {events.map(([at, name, note, color], index) => <g key={name}>
      <line x1={px(at)} x2={px(at)} y1={index === 1 ? 62 : 44} y2="84" stroke={color} strokeWidth="2" />
      <circle cx={px(at)} cy="84" r="7" fill={color} stroke={c.plot} strokeWidth="2" />
      <Label x={index === 0 ? 12 : px(at)} anchor={index === 0 ? 'start' : 'middle'} y={index === 1 ? 54 : 36} size={13} tone={color}>{name}</Label>
      <Label x={index === 0 ? 12 : index === 2 ? 392 : px(at)} anchor={['start', 'middle', 'end'][index]} y={[136, 158, 136][index]} size={13}>{note}</Label>
    </g>)}
    <path d={`M${px(1.35)} 72H${px(3.4)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" />
    <Label x={px(2.35)} y={64} size={13} tone={tone.limit}>not done yet</Label>
  </>;
}

function RoverStates() {
  return <>
    <Box x={14} y={30} w={104} h={52} lines={['Travel', 'wheels may run']} tone={tone.body} size={14} />
    <Box x={270} y={30} w={116} h={52} lines={['Sample', 'probe may move']} tone={tone.sensed} size={14} />
    <Box x={142} y={150} w={116} h={48} lines={['Hold', 'nothing moves']} tone={tone.limit} strong size={14} />
    <Arrow x1={122} y1={44} x2={266} y2={44} color={tone.wanted} width={2.4} />
    <Label x={194} y={16} size={13} tone={tone.wanted}>arrived, stopped,</Label>
    <Label x={194} y={33} size={13} tone={tone.wanted}>position valid</Label>
    <Arrow x1={266} y1={70} x2={122} y2={70} color={tone.sensed} width={2.4} dashed="6 4" />
    <Label x={194} y={90} size={13} tone={tone.sensed}>sample saved</Label>
    <Arrow x1={66} y1={86} x2={138} y2={160} color={tone.fault} width={2.4} />
    <Arrow x1={330} y1={86} x2={262} y2={160} color={tone.fault} width={2.4} />
    <Label x={74} y={140} anchor="end" size={13} tone={tone.fault}>position</Label>
    <Label x={74} y={157} anchor="end" size={13} tone={tone.fault}>lost</Label>
    <Label x={324} y={140} anchor="start" size={13} tone={tone.fault}>position</Label>
    <Label x={324} y={157} anchor="start" size={13} tone={tone.fault}>lost</Label>
  </>;
}

function BehaviourTree() {
  const leaf = (x, w, lines, result, color) => <g>
    <Box x={x} y={150} w={w} h={48} lines={lines} size={13} tone={color} />
    <Label x={x + w / 2} y={220} size={13} tone={color === tone.world ? c.muted : color}>{result}</Label>
  </g>;
  return <>
    <path d="M206 48V64M206 64H112V84M206 64H330V84M112 126V138M52 150V138H176V150" fill="none" stroke={tone.world} strokeWidth="2" />
    <Box x={122} y={10} w={168} h={40} lines={['Fallback: try the next']} size={13} tone={tone.limit} />
    <Box x={34} y={86} w={156} h={40} lines={['Sequence: all in order']} size={13} tone={tone.body} />
    <Box x={270} y={86} w={120} h={40} lines={['Enter hold']} size={13} tone={tone.limit} strong />
    {leaf(6, 94, ['Position', 'fresh?'], 'fails', tone.fault)}
    {leaf(108, 82, ['Stopped?'], 'not asked', tone.world)}
    {leaf(198, 80, ['Lower', 'probe'], 'halted', tone.world)}
    <path d="M176 138H238V150" fill="none" stroke={tone.world} strokeWidth="2" />
    <path d="M22 146C14 120 18 104 30 100" fill="none" stroke={tone.fault} strokeWidth="2.4" />
    <Arrow x1={194} y1={104} x2={266} y2={104} color={tone.fault} width={2.4} dashed="5 4" />
    <Label x={230} y={95} size={13} tone={tone.fault}>failed</Label>
    <Label x={330} y={148} size={13} tone={tone.limit}>runs instead</Label>
  </>;
}

const cancelMessages = [
  { from: 0, to: 1, label: 'cancel the sample', tone: c.accent },
  { from: 1, to: 0, label: 'cancel accepted', tone: c.secondary, side: 'still moving', sideAt: 1, sideAnchor: 'start' },
  { from: 1, to: 0, label: 'probe stopped', tone: c.secondary, side: 'now it is safe to plan', sideAt: 0 },
];
function CancelComplete() {
  return <Ladder actors={[{ x: 76, label: 'Mission' }, { x: 286, label: 'Arm' }]} messages={cancelMessages} step={52} top={28} />;
}

function RosShapes() {
  const node = (x, y, name) => <Box x={x} y={y} w={84} h={36} lines={[name]} size={13} tone={tone.body} />;
  return <>
    <Label x={8} y={16} anchor="start" size={13}>topic: a steady stream</Label>
    {node(8, 26, 'lidar')}{node(308, 26, 'mapper')}
    {[106, 150, 194, 238].map(x => <Arrow key={x} x1={x} y1={44} x2={x + 34} y2={44} color={tone.sensed} width={2.6} />)}
    <Arrow x1={282} y1={44} x2={304} y2={44} color={tone.sensed} width={2.6} />
    <Label x={8} y={92} anchor="start" size={13}>service: ask once, hear once</Label>
    {node(8, 102, 'operator')}{node(308, 102, 'battery')}
    <Arrow x1={98} y1={113} x2={302} y2={113} color={tone.wanted} width={2.4} /><Arrow x1={302} y1={130} x2={98} y2={130} color={tone.sensed} width={2.4} dashed="6 4" />
    <Label x={8} y={168} anchor="start" size={13}>action: a long job you can cancel</Label>
    {node(8, 194, 'mission')}{node(308, 194, 'navigator')}
    <Arrow x1={98} y1={192} x2={302} y2={192} color={tone.wanted} width={2.4} /><Label x={200} y={186} size={13} tone={tone.wanted}>goal</Label>
    {[270, 218, 166].map(x => <Arrow key={x} x1={x} y1={216} x2={x - 34} y2={216} color={tone.sensed} width={2} dashed="3 3" />)}
    <Label x={200} y={210} size={13} tone={tone.sensed}>progress</Label>
    <Arrow x1={302} y1={240} x2={98} y2={240} color={tone.sensed} width={2.8} /><Label x={200} y={234} size={13} tone={tone.sensed}>result</Label>
  </>;
}

function QosMismatch() {
  const row = (y, wants, wantColor, ok) => <g>
    <Box x={8} y={y} w={122} h={46} lines={['Lidar offers', 'best effort']} size={13} tone={tone.sensed} />
    <Box x={270} y={y} w={122} h={46} lines={['Mapper needs', wants]} size={13} tone={wantColor} />
    {ok ? <Arrow x1={134} y1={y + 23} x2={266} y2={y + 23} color={tone.sensed} width={2.8} />
      : <><path d={`M134 ${y + 23}H188M212 ${y + 23}H266`} stroke={tone.fault} strokeWidth="2.4" strokeDasharray="5 4" /><Cross x={200} y={y + 23} size={8} /></>}
    <Label x={200} y={y + 52} size={13} tone={ok ? tone.sensed : tone.fault}>{ok ? 'scans arrive' : 'never connected'}</Label>
  </g>;
  return <>{row(12, 'reliable', tone.fault, false)}{row(94, 'best effort', tone.sensed, true)}</>;
}

function TransformTime() {
  return <>
    <line x1="8" x2="392" y1="120" y2="120" stroke={tone.world} strokeWidth="1.6" strokeDasharray="4 4" />
    <RoverTop x={50} y={120} ghost /><RoverTop x={150} y={120} />
    <Label x={64} y={160} size={13} tone={c.muted}>when it scanned</Label>
    <Label x={184} y={160} size={13}>when it arrived</Label>
    <Arrow x1={78} y1={110} x2={238} y2={56} color={tone.sensed} width={2.6} />
    <Target x={246} y={53} color={tone.sensed} />
    <Label x={246} y={28} size={13} tone={tone.sensed}>marker really here</Label>
    <Arrow x1={178} y1={110} x2={338} y2={56} color={tone.fault} width={2.2} dashed="5 4" />
    <Cross x={346} y={53} size={7} />
    <Label x={392} y={90} anchor="end" size={13} tone={tone.fault}>placed here</Label>
    <Label x={392} y={107} anchor="end" size={13} tone={tone.fault}>with new pose</Label>
  </>;
}

/** The base plans over the floor and the arm plans round an obstacle. */
function BaseAndArm() {
  const arm = { ox: 268, oy: 126, s: 100 };
  return <>
    <line x1="200" x2="200" y1="8" y2="196" stroke={c.grid} strokeWidth="2" />
    <Label x={98} y={20} size={13}>Nav2 moves the base</Label><Label x={302} y={20} size={13}>MoveIt 2 moves the arm</Label>
    <rect x="10" y="34" width="178" height="132" fill={c.plot} stroke={tone.world} strokeWidth="2.4" />
    {[44, 22].map(size => <path key={size} d={`M99 ${40 + size / 2}V110`} stroke={tone.limit} strokeOpacity=".2" strokeWidth={12 + size} strokeLinecap="round" />)}
    <path d="M99 34V110" stroke={tone.world} strokeWidth="12" />
    <path d="M44 74C44 156 78 150 102 146S158 128 160 66" fill="none" stroke={tone.wanted} strokeWidth="2.6" strokeDasharray="7 5" />
    <RoverTop x={44} y={66} heading={-90} scale={0.85} /><Target x={160} y={56} />
    <Label x={98} y={188} size={13} tone={tone.limit}>amber cells cost more</Label>
    <Ground x1={210} x2={394} y={166} /><RoverSide x={268} ground={166} mast={false} />
    <rect x="314" y="96" width="14" height="70" fill={tone.world} fillOpacity=".55" stroke={tone.world} strokeWidth="1.8" />
    <Arm {...arm} q1={128} q2={-100} base={false} ghost /><Arm {...arm} q1={92} q2={-60} base={false} ghost />
    <Arm {...arm} q1={58} q2={-76} base={false} />
    <Label x={302} y={188} size={13} tone={tone.body}>every link must clear</Label>
  </>;
}

function NodeLifecycle() {
  return <>
    {[[8, 'Unconfigured', 'just started', tone.world], [144, 'Inactive', 'set up, waiting', tone.limit], [280, 'Active', 'doing its job', tone.sensed]].map(([x, name, note, color]) =>
      <Box key={name} x={x} y={40} w={112} h={50} lines={[name, note]} size={13} tone={color} />)}
    <Arrow x1={122} y1={58} x2={142} y2={58} color={tone.world} /><Arrow x1={258} y1={58} x2={278} y2={58} color={tone.world} />
    <Arrow x1={278} y1={78} x2={258} y2={78} color={tone.world} dashed="4 3" />
    <Label x={132} y={28} size={13}>configure</Label><Label x={268} y={28} size={13}>activate</Label>
    <Label x={200} y={126} size={13}>may the survey start moving?</Label>
    {[['scan is fresh', 150], ['frames known', 172], ['controller active', 194]].map(([text, y]) => <g key={text}>
      <Tick x={140} y={y - 5} /><Label x={156} y={y} anchor="start" size={13}>{text}</Label>
    </g>)}
  </>;
}

function FidelityLevels() {
  const panel = (x, title, asks) => <g>
    <Label x={x + 60} y={20} size={13}>{title}</Label>
    <Label x={x + 60} y={150} size={13} tone={c.muted}>{asks[0]}</Label>
    <Label x={x + 60} y={167} size={13} tone={c.muted}>{asks[1]}</Label>
  </g>;
  return <>
    {[134, 266].map(x => <line key={x} x1={x} x2={x} y1="8" y2="172" stroke={c.grid} strokeWidth="2" />)}
    {panel(8, 'shapes only', ['is the', 'path clear?'])}
    <path d="M50 114C76 110 72 56 114 52" fill="none" stroke={tone.wanted} strokeWidth="2.2" strokeDasharray="5 4" />
    <rect x="66" y="44" width="54" height="30" rx="4" transform="translate(-44 56)" fill="none" stroke={tone.body} strokeWidth="2" />
    {panel(140, 'weight and grip', ['does it slip', 'or tip?'])}
    <Ground x1={146} x2={258} y={118} /><RoverSide x={200} ground={118} scale={0.9} mast={false} />
    <Arrow x1={200} y1={48} x2={200} y2={80} color={tone.fault} width={2.6} /><Arrow x1={180} y1={126} x2={150} y2={126} color={tone.limit} width={2.4} />
    {panel(272, 'sensor faults', ['what if a scan', 'is late or noisy?'])}
    <path d="M296 118L380 62M296 118L384 88M296 118L384 114" stroke={tone.sensed} strokeWidth="1.8" strokeDasharray="4 4" />
    {[[372, 60], [388, 74], [376, 88], [386, 104], [372, 116]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="3" fill={tone.sensed} />)}
    <Cross x={340} y={102} size={6} /><RoverTop x={296} y={118} scale={0.6} />
  </>;
}

function OpenOrClosed() {
  return <>
    <Tag y={16}>REPLAY A LOG</Tag>
    <Box x={8} y={26} w={96} h={42} lines={['old scans']} size={13} tone={tone.sensed} />
    <Arrow x1={108} y1={47} x2={150} y2={47} color={tone.sensed} width={2.4} />
    <Box x={154} y={26} w={112} h={42} lines={['new controller']} size={13} tone={tone.wanted} />
    <Arrow x1={270} y1={47} x2={302} y2={47} color={tone.wanted} width={2.4} />
    <Label x={307} y={44} anchor="start" size={13}>command,</Label>
    <Label x={307} y={61} anchor="start" size={13}>then nothing</Label>
    <line x1="8" x2="392" y1="86" y2="86" stroke={c.grid} strokeWidth="2" />
    <Tag y={108}>SIMULATE THE LOOP</Tag>
    <Box x={8} y={118} w={96} h={42} lines={['new scans']} size={13} tone={tone.sensed} />
    <Arrow x1={108} y1={139} x2={150} y2={139} color={tone.sensed} width={2.4} />
    <Box x={154} y={118} w={112} h={42} lines={['new controller']} size={13} tone={tone.wanted} />
    <Arrow x1={270} y1={139} x2={302} y2={139} color={tone.wanted} width={2.4} />
    <RoverTop x={334} y={139} />
    <path d="M334 162V190H56V176" fill="none" stroke={tone.body} strokeWidth="2.4" /><Arrow x1={56} y1={182} x2={56} y2={164} color={tone.body} width={2.4} />
    <Label x={196} y={210} size={13} tone={tone.body}>movement changes the next scan</Label>
  </>;
}

function DropoutTimeline() {
  const px = value => 30 + (value - 4.6) * 270;
  const scans = [4.7, 4.8, 4.9, 5, 5.6, 5.7, 5.8];
  return <>
    <rect x={px(5)} y="42" width={px(5.6) - px(5)} height="44" fill={tone.fault} fillOpacity=".1" />
    {scans.map(time => <line key={time} x1={px(time)} x2={px(time)} y1="46" y2="82" stroke={tone.sensed} strokeWidth="4" />)}
    <Label x={px(5.43)} y={69} size={13} tone={tone.fault} halo="none">no scans</Label>
    <Label x={px(4.66)} y={34} anchor="start" size={13} tone={tone.sensed}>scan times</Label>
    <line x1={px(4.6)} x2={px(5.9)} y1="86" y2="86" stroke={tone.world} strokeWidth="1.8" />
    <Arrow x1={px(5)} y1={106} x2={px(5.25)} y2={106} color={tone.limit} width={2} doubleEnded />
    <Label x={px(5.125)} y={127} size={13} mono tone={tone.limit}>0.25 s</Label>
    <line x1={px(5.25)} x2={px(5.25)} y1="40" y2="146" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />
    <Label x={px(5.25) + 8} y={112} anchor="start" size={13} tone={tone.limit}>too old: motion</Label>
    <Label x={px(5.25) + 8} y={129} anchor="start" size={13} tone={tone.limit}>requests blocked</Label>
    {[[5, '5.00'], [5.25, '5.25'], [5.6, '5.60']].map(([time, text]) => <Label key={text} x={px(time)} y={166} size={13} mono tone={c.muted}>{text}</Label>)}
    <Label x={px(5.25)} y={186} size={13}>time (s)</Label>
  </>;
}

function ThreeTasks() {
  return <>
    {[134, 266].map(x => <line key={x} x1={x} x2={x} y1="8" y2="180" stroke={c.grid} strokeWidth="2" />)}
    <Label x={68} y={20} size={13}>travel</Label><Label x={200} y={20} size={13}>clearing a jam</Label><Label x={332} y={20} size={13}>maintenance</Label>
    <Ground x1={6} x2={128} y={126} /><rect x="76" y="58" width="12" height="68" fill={tone.world} fillOpacity=".6" />
    <RoverSide x={34} ground={126} scale={0.72} mast={false} /><Person x={108} ground={126} scale={0.9} />
    <Label x={68} y={158} size={13} tone={tone.fault}>steps out from</Label><Label x={68} y={175} size={13} tone={tone.fault}>behind a gate</Label>
    <Ground x1={140} x2={260} y={126} /><RoverSide x={176} ground={126} scale={0.72} mast={false} /><Probe x={208} ground={126} down /><Person x={236} ground={126} scale={0.9} />
    <path d="M227 94L210 108" stroke={c.ink} strokeWidth="3" strokeLinecap="round" />
    <Label x={200} y={158} size={13} tone={tone.fault}>hand under</Label><Label x={200} y={175} size={13} tone={tone.fault}>the probe</Label>
    <Ground x1={272} x2={394} y={126} /><RoverSide x={308} ground={126} scale={0.72} mast={false} /><Person x={370} ground={126} scale={0.9} />
    <path d="M312 102L338 58" stroke={tone.body} strokeWidth="6" strokeLinecap="round" /><Arrow x1={344} y1={62} x2={344} y2={102} color={tone.fault} width={2.6} dashed="4 3" />
    <Label x={332} y={158} size={13} tone={tone.fault}>arm drops when</Label><Label x={332} y={175} size={13} tone={tone.fault}>power is cut</Label>
  </>;
}

function MeasuresInOrder() {
  return <>
    {[134, 266].map(x => <line key={x} x1={x} x2={x} y1="8" y2="180" stroke={c.grid} strokeWidth="2" />)}
    <Label x={68} y={20} size={13}>1 move the task</Label><Label x={200} y={20} size={13}>2 separate, stop</Label><Label x={332} y={20} size={13}>3 train, instruct</Label>
    <path d="M12 44V136M62 44V136" stroke={tone.world} strokeWidth="4" /><Label x={37} y={150 - 22} size={13} tone={c.muted}>path</Label>
    <circle cx="37" cy="56" r="8" fill="none" stroke={tone.fault} strokeWidth="2" strokeDasharray="3 3" /><Arrow x1={48} y1={60} x2={92} y2={98} color={tone.sensed} width={2.4} /><Target x={104} y={108} color={tone.sensed} />
    <Ground x1={140} x2={260} y={126} /><RoverSide x={172} ground={126} scale={0.7} mast={false} /><Person x={240} ground={126} scale={0.9} />
    <path d="M212 126V80M222 126V80M204 90H228M204 108H228" stroke={tone.limit} strokeWidth="3" />
    <Ground x1={272} x2={394} y={126} /><Person x={312} ground={126} /><rect x="334" y="58" width="48" height="36" rx="3" fill={tone.wanted} fillOpacity=".2" stroke={tone.wanted} strokeWidth="2" /><path d="M358 94V126" stroke={tone.world} strokeWidth="3" /><Label x={358} y={81} size={13} halo="none">wait</Label>
    <Label x={68} y={158} size={13} tone={tone.sensed}>hazard gone</Label><Label x={200} y={158} size={13} tone={tone.limit}>hazard guarded</Label><Label x={332} y={158} size={13} tone={tone.wanted}>depends on people</Label>
    <Arrow x1={30} y1={180} x2={370} y2={180} color={tone.world} />
  </>;
}

function OperatorSignal() {
  const states = [['Travelling', 'keep clear', tone.body, 'M-8 -6L8 0L-8 6Z'], ['Held', 'person ahead', tone.limit, 'M-7 -7H-2V7H-7ZM2 -7H7V7H2Z'], ['Needs you', 'clear and confirm', tone.fault, 'M-2 -8H2V3H-2ZM-2 6H2V9H-2Z'], ['Ready', 'press to resume', tone.sensed, 'M-8 0L-3 6L9 -7L5 -9L-3 0L-5 -3Z']];
  return <>
    <Ground x1={4} x2={106} y={170} /><RoverSide x={54} ground={170} scale={1.1} />
    <rect x="24" y="98" width="34" height="24" rx="3" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="2" /><path d="M36 105h4v10h-4zM44 105h4v10h-4z" fill={tone.limit} />
    {states.map(([name, note, color, icon], index) => <g key={name}>
      <rect x="116" y={12 + index * 44} width="276" height="36" rx="5" fill={color} fillOpacity=".12" stroke={color} strokeWidth="1.8" />
      <path d={icon} transform={`translate(136 ${30 + index * 44})`} fill={color} />
      <Label x={156} y={35 + index * 44} anchor="start" size={13} halo="none">{name}</Label>
      <Label x={382} y={35 + index * 44} anchor="end" size={13} weight={500} halo="none">{note}</Label>
    </g>)}
    <Label x={48} y={86} size={13} tone={tone.limit}>held</Label>
  </>;
}

function LatchedHold() {
  const px = value => 110 + value * 34;
  const rows = [['person ahead', [[1.6, 4.4]], tone.fault], ['hold is on', [[1.8, 7]], tone.limit], ['wheels turn', [[0, 2.4], [7, 8.3]], tone.body]];
  return <>
    {rows.map(([name, spans, color], row) => <g key={name}>
      <Label x={102} y={36 + row * 44} anchor="end" size={13}>{name}</Label>
      <line x1={px(0)} x2={px(8.3)} y1={46 + row * 44} y2={46 + row * 44} stroke={c.grid} strokeWidth="1.6" />
      {spans.map(([from, to]) => <rect key={from} x={px(from)} y={20 + row * 44} width={px(to) - px(from)} height="26" fill={color} fillOpacity=".24" stroke={color} strokeWidth="1.8" />)}
    </g>)}
    <Label x={px(5.7)} y={37} size={13} tone={tone.sensed}>path clear</Label>
    <line x1={px(4.4)} x2={px(4.4)} y1="16" y2="136" stroke={tone.sensed} strokeWidth="1.8" strokeDasharray="4 4" />
    <line x1={px(7)} x2={px(7)} y1="58" y2="136" stroke={tone.wanted} strokeWidth="2.4" />
    <Label x={px(4.4)} y={156} size={13} tone={tone.sensed}>clear, still held</Label>
    <Label x={392} y={176} anchor="end" size={13} tone={tone.wanted}>checked and confirmed</Label>
    <path d={`M${px(7)} 138V160`} stroke={tone.wanted} strokeWidth="1.4" />
  </>;
}

function SeparationBudget() {
  const px = value => 20 + value * 410;
  const parts = [[0, 0.45, tone.body, 'rover stops 0.45', 0], [0.45, 0.56, tone.sensed, '0.11', 1], [0.56, 0.81, tone.fault, 'person 0.25', 0], [0.81, 0.86, tone.limit, '0.05', 1]];
  return <>
    <Label x={px(0.43)} y={18} size={13} mono>0.86 m measured</Label>
    <Arrow x1={px(0)} y1={30} x2={px(0.86)} y2={30} color={c.muted} doubleEnded />
    {parts.map(([from, to, color, text, below]) => <g key={text}>
      <rect x={px(from)} y="44" width={px(to) - px(from)} height="42" fill={color} fillOpacity=".26" stroke={color} strokeWidth="2" />
      <Label x={(px(from) + px(to)) / 2} y={below ? 106 : 70} size={13} halo={below ? undefined : 'none'}>{text}</Label>
    </g>)}
    <Label x={px(0.505)} y={126} size={13} tone={tone.sensed}>gap left at halt</Label>
    <Label x={392} y={126} anchor="end" size={13} tone={tone.limit}>range error</Label>
    <Label x={px(0.505)} y={148} size={13} tone={tone.sensed}>0.10 m is required, so this passes</Label>
  </>;
}

function BuiltRight() {
  return <>
    <line x1="200" x2="200" y1="8" y2="174" stroke={c.grid} strokeWidth="2" />
    <Label x={100} y={20} size={13}>verification</Label><Label x={300} y={20} size={13}>validation</Label>
    <rect x="28" y="38" width="144" height="86" rx="4" fill={tone.world} fillOpacity=".1" stroke={tone.world} strokeWidth="1.8" />
    <Label x={100} y={60} size={13} halo="none">stop within 0.50 m</Label>
    <line x1="42" x2="158" y1="96" y2="96" stroke={tone.world} strokeWidth="2" /><rect x="42" y="84" width="94" height="12" fill={tone.body} fillOpacity=".5" /><line x1="146" x2="146" y1="78" y2="102" stroke={tone.limit} strokeWidth="2.4" />
    <Label x={90} y={116} size={13} mono halo="none">0.45 m</Label><Tick x={184} y={46} size={8} />
    <Ground x1={210} x2={392} y={124} /><RoverSide x={256} ground={124} scale={0.9} /><Person x={330} ground={124} /><Person x={362} ground={124} />
    {[[314, 40], [340, 32], [372, 44], [300, 58]].map(([x, y]) => <path key={x} d={`M${x} ${y}l-5 12`} stroke={tone.sensed} strokeWidth="2" />)}
    <Label x={100} y={154} size={13}>does it meet</Label><Label x={100} y={171} size={13}>the requirement?</Label>
    <Label x={300} y={154} size={13}>does it do the job,</Label><Label x={300} y={171} size={13}>here, for these people?</Label>
  </>;
}

function ThreeTimes() {
  const px = value => 36 + (value - 4.9) * 236;
  const events = [[5, 'seen', '5.00', tone.sensed, 38], [5.05, 'command', '5.05', tone.wanted, 18], [5.25, 'brakes act', '5.25', tone.limit, 38], [6.25, 'halted', '6.25', tone.body, 38]];
  const speed = [[4.9, 0.6], [5.25, 0.6], [6.25, 0], [6.4, 0]];
  return <>
    <path d={'M' + speed.map(([time, value]) => `${px(time)} ${160 - value * 110}`).join('L')} fill="none" stroke={tone.body} strokeWidth="3" />
    <line x1={px(4.9)} x2={px(6.42)} y1="160" y2="160" stroke={tone.world} strokeWidth="1.8" />
    {events.map(([time, name, text, color, y]) => <g key={name}>
      <line x1={px(time)} x2={px(time)} y1={y + 6} y2="166" stroke={color} strokeWidth="2" strokeDasharray="4 3" />
      <Label x={px(time) + ({ seen: -2, 'brakes act': -10 }[name] ?? 0)} y={y} anchor={{ seen: 'end', 'brakes act': 'start' }[name] ?? 'middle'} size={13} tone={color}>{name}</Label>
      {name !== 'command' && <Label x={px(time)} y={184} size={13} mono tone={c.muted}>{text}</Label>}
    </g>)}
    <Label x={px(5.86)} y={104} anchor="start" size={13} tone={tone.body}>real speed</Label>
    <Label x={200} y={206} size={13}>time (s)</Label>
  </>;
}

function OperatingDomain() {
  return <>
    <rect x="70" y="30" width="196" height="132" rx="8" fill={tone.sensed} fillOpacity=".12" stroke={tone.sensed} strokeWidth="2.2" />
    <Label x={168} y={54} size={13} tone={tone.sensed}>allowed conditions</Label>
    <Label x={168} y={84} size={13}>dry boards</Label><Label x={168} y={104} size={13}>daylight</Label>
    <Label x={168} y={124} size={13} mono>up to 0.60 m/s</Label><Label x={168} y={144} size={13}>steward present</Label>
    <circle cx="228" cy="93" r="6" fill={tone.body} /><circle cx="326" cy="80" r="6" fill={tone.fault} />
    <Arrow x1={236} y1={92} x2={316} y2={81} color={tone.fault} width={2.2} dashed="5 4" />
    <Label x={330} y={60} size={13} tone={tone.fault}>fog rolls in</Label>
    <Label x={330} y={110} size={13} tone={tone.limit}>slow, hold</Label><Label x={330} y={127} size={13} tone={tone.limit}>or go home</Label>
    <Label x={168} y={184} size={13} tone={c.muted}>evidence only covers the box</Label>
  </>;
}

function ZeroFailures() {
  return <FigurePlot x={48} y={42} w={332} h={132} xDomain={[0, 0.2]} yDomain={[0, 1]} xTicks={[0, 0.05, 0.1, 0.15, 0.2]} yTicks={[0, 0.5, 1]}
    yLabel="Chance that all 30 runs pass" xLabel="True chance that one run fails">
    {(px, py) => <>
      <rect x={px(0)} y={py(1)} width={px(0.095) - px(0)} height={py(0) - py(1)} fill={tone.sensed} fillOpacity=".1" />
      <Curve points={samples(p => (1 - p) ** 30, 0, 0.2)} px={px} py={py} tone={tone.body} width={3} />
      <line x1={px(0.095)} x2={px(0.095)} y1={py(1)} y2={py(0)} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" />
      <circle cx={px(0.01)} cy={py(0.99 ** 30)} r="5.5" fill={tone.wanted} stroke={c.plot} strokeWidth="2" />
      <Label x={px(0.017)} y={py(0.76)} anchor="start" size={13} mono>0.74 at 1%</Label>
      <circle cx={px(0.095)} cy={py(0.05)} r="5.5" fill={tone.limit} stroke={c.plot} strokeWidth="2" />
      <Label x={px(0.1)} y={py(0.62)} anchor="start" size={13} tone={tone.limit}>upper bound 9.5%</Label>
      <Label x={px(0.1)} y={py(0.62) + 17} anchor="start" size={13} mono>chance falls to 0.05</Label>
    </>}
  </FigurePlot>;
}

function IndependentRuns() {
  const run = (x, y, path, color = tone.body) => <g>
    <rect x={x} y={y} width="76" height="52" rx="4" fill={c.plot} stroke={tone.world} strokeWidth="1.6" />
    <path d={path} transform={`translate(${x} ${y})`} fill="none" stroke={color} strokeWidth="2.6" />
  </g>;
  const wavy = ['M8 36C24 8 44 46 68 16', 'M8 20C26 44 46 10 68 36', 'M8 40C30 40 40 12 68 22'];
  return <>
    <Label x={100} y={20} size={13}>three separate runs</Label><Label x={300} y={20} size={13}>one run, copied</Label>
    <line x1="200" x2="200" y1="8" y2="196" stroke={c.grid} strokeWidth="2" />
    {[0, 1, 2].map(index => <g key={index}>{run(14 + index * 24, 34 + index * 38, wavy[index])}{run(224 + index * 24, 34 + index * 38, wavy[0], index ? tone.world : tone.body)}</g>)}
    <Label x={100} y={188} size={13} tone={tone.sensed}>counts as 3</Label><Label x={300} y={188} size={13} tone={tone.fault}>counts as 1</Label>
  </>;
}

export default {
  'mission-strip': [164, MissionStrip],
  'permission-changes': [178, PermissionChanges],
  'asked-sent-done': [168, AskedSentDone],
  'rover-states': [206, RoverStates],
  'mission-behaviour': [230, BehaviourTree],
  'cancel-complete': [ladderHeight(3, { top: 28, step: 52 }), CancelComplete],
  'ros-shapes': [250, RosShapes],
  'qos-mismatch': [154, QosMismatch],
  'transform-time': [172, TransformTime],
  'base-and-arm': [198, BaseAndArm],
  'node-lifecycle': [206, NodeLifecycle],
  'fidelity-levels': [176, FidelityLevels],
  'open-or-closed': [218, OpenOrClosed],
  'dropout-timeline': [196, DropoutTimeline],
  'three-tasks': [184, ThreeTasks],
  'measures-in-order': [190, MeasuresInOrder],
  'operator-signal': [194, OperatorSignal],
  'shared-space-safety': [186, LatchedHold],
  'separation-budget': [158, SeparationBudget],
  'built-right': [182, BuiltRight],
  'three-times': [214, ThreeTimes],
  'operating-domain': [192, OperatingDomain],
  'zero-failures': [218, ZeroFailures],
  'independent-runs': [196, IndependentRuns],
};
