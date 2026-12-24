import React from 'react';
import { Arrow, Box, c, Cross, Label, Tag, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Dimension } from '../../../components/lab/FigureKit.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { Arm, armPoints, Axes2, Ground, RoverSide, RoverTop, Target, tone, Turn } from './parts.jsx';

function RobotBody() {
  return <>
    <Ground y={214} />
    <RoverSide x={196} ground={214} scale={2} />
    <Arm ox={156} oy={140} s={96} q1={122} q2={-78} base={false} />
    <Label x={196} y={171} size={13}>computer</Label>
    <Wire d="M264 98H290" tone={tone.sensed} width={1.4} />
    <Label x={294} y={102} anchor="start" size={13} tone={tone.sensed}>range sensor</Label>
    <Wire d="M116 92H86" tone={tone.world} width={1.4} />
    <Label x={82} y={96} anchor="end" size={13}>joint</Label>
    <Wire d="M144 136L86 142" tone={tone.world} width={1.4} />
    <Label x={82} y={146} anchor="end" size={13}>joint</Label>
    <Wire d="M160 62L176 34" tone={tone.world} width={1.4} />
    <Label x={180} y={30} anchor="start" size={13}>tool</Label>
    <Wire d="M262 194H298" tone={tone.world} width={1.4} />
    <Label x={302} y={198} anchor="start" size={13}>driven wheel</Label>
  </>;
}

function CommandAndReading() {
  return <>
    <Box x={10} y={62} w={112} h={76} lines={['Software', 'decides']} tone={tone.world} />
    <circle cx="318" cy="100" r="56" fill={c.plot} stroke={c.ink} strokeWidth="9" />
    {[0, 45, 90, 135].map(angle => <line key={angle} x1="272" x2="364" y1="100" y2="100" transform={`rotate(${angle} 318 100)`} stroke={tone.world} strokeWidth="2" />)}
    <circle cx="318" cy="100" r="17" fill={c.plot} stroke={tone.body} strokeWidth="3" />
    <Label x={318} y={105} size={13} tone={tone.body}>M</Label>
    <Arrow x1={126} y1={76} x2={254} y2={76} color={tone.wanted} width={2.8} />
    <Label x={190} y={50} size={13} tone={tone.wanted}>command</Label>
    <Label x={190} y={67} size={13} mono>2.0 rad/s</Label>
    <Arrow x1={254} y1={124} x2={126} y2={124} color={tone.sensed} width={2.8} dashed="6 4" />
    <Label x={190} y={146} size={13} mono>1.8 rad/s</Label>
    <Label x={190} y={163} size={13} tone={tone.sensed}>reading</Label>
    <Turn cx={318} cy={100} r={70} from={130} to={56} color={tone.body} />
    <Label x={318} y={22} size={13} tone={tone.body}>real motion</Label>
    <Label x={318} y={186} size={13} tone={c.muted}>M is the motor</Label>
  </>;
}

function WhoDecides() {
  const wall = (x, y) => <rect x={x} y={y} width="16" height="62" fill={tone.world} fillOpacity=".45" stroke={tone.world} strokeWidth="1.6" />;
  return <>
    <Tag y={16}>PERSON STEERS</Tag>
    <Tag x={210} y={16}>ROBOT CHOOSES</Tag>
    <line x1="200" x2="200" y1="8" y2="222" stroke={c.grid} strokeWidth="2" />
    {wall(96, 64)}{wall(300, 64)}
    <RoverTop x={34} y={94} />
    {[[56, 94, 78, 140], [78, 140, 128, 140], [128, 140, 158, 102]].map(([x1, y1, x2, y2], index) => <g key={index}>
      <Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={tone.wanted} width={2.6} />
      <circle cx={[56, 104, 158][index]} cy={[126, 156, 134][index]} r="10" fill={c.plot} stroke={tone.wanted} strokeWidth="1.6" />
      <Label x={[56, 104, 158][index]} y={[131, 161, 139][index]} size={13} tone={tone.wanted}>{index + 1}</Label>
    </g>)}
    <Target x={170} y={88} />
    <Label x={100} y={196} size={13}>three commands,</Label>
    <Label x={100} y={213} size={13}>one for each move</Label>
    <RoverTop x={238} y={94} />
    <path d="M266 94C284 96 280 144 308 144S344 116 362 98" fill="none" stroke={tone.body} strokeWidth="2.6" strokeDasharray="6 4" />
    <Target x={374} y={88} />
    <Label x={300} y={196} size={13}>one destination,</Label>
    <Label x={300} y={213} size={13}>robot finds the way</Label>
  </>;
}

function Architecture() {
  return <>
    <Ground y={250} />
    <RoverSide x={196} ground={250} scale={1.5} flip />
    <Box x={8} y={18} w={104} h={46} lines={['Estimator', 'where am I?']} tone={tone.sensed} />
    <Box x={148} y={18} w={104} h={46} lines={['Planner', 'where next?']} tone={tone.wanted} />
    <Box x={288} y={18} w={104} h={46} lines={['Controller', 'how hard?']} tone={tone.wanted} />
    <Arrow x1={142} y1={164} x2={66} y2={70} color={tone.sensed} width={2.4} dashed="6 4" />
    <Label x={92} y={134} anchor="end" size={13} tone={tone.sensed}>scan</Label>
    <Arrow x1={114} y1={41} x2={146} y2={41} color={tone.sensed} width={2.4} dashed="6 4" />
    <Arrow x1={254} y1={41} x2={286} y2={41} color={tone.wanted} width={2.4} />
    <Arrow x1={340} y1={66} x2={340} y2={112} color={tone.wanted} width={2.4} />
    <Box x={288} y={114} w={104} h={48} lines={['Supervisor', 'may I move?']} tone={tone.limit} strong />
    <path d="M340 164V235H256" fill="none" stroke={tone.wanted} strokeWidth="2.4" />
    <Arrow x1={268} y1={235} x2={246} y2={235} color={tone.wanted} width={2.4} />
    <Label x={300} y={226} size={13} tone={tone.wanted}>motor</Label>
    <Label x={196} y={279} size={13} tone={tone.body}>the rover moves, so the next scan is different</Label>
  </>;
}

function AuthorityRates() {
  const px = time => 104 + time * 200;
  const row = (y, name, note) => <>
    <Label x={94} y={y + 1} anchor="end" size={13}>{name}</Label>
    <Label x={94} y={y + 17} anchor="end" size={13} weight={500} tone={c.muted}>{note}</Label>
  </>;
  return <>
    {[0, 0.5, 1].map(time => <g key={time}>
      <line x1={px(time)} x2={px(time)} y1="24" y2="192" stroke={c.grid} strokeWidth="1.4" />
      <Label x={px(time)} y={210} size={13} mono weight={500} tone={c.muted}>{time} s</Label>
    </g>)}
    {row(42, 'Route', '4 a second')}
    {[0, 0.25].map(time => <line key={time} x1={px(time)} x2={px(time)} y1="28" y2="56" stroke={tone.wanted} strokeWidth="4" />)}
    {[0.5, 0.75, 1, 1.25].map(time => <line key={time} x1={px(time)} x2={px(time)} y1="28" y2="56" stroke={tone.fault} strokeWidth="2" strokeDasharray="3 3" />)}
    <Label x={px(0.88)} y={18} size={13} tone={tone.fault}>link lost, nothing arrives</Label>
    {row(94, 'Wheels', '50 a second')}
    {Array.from({ length: 65 }, (_, index) => <line key={index} x1={px(index * 0.02)} x2={px(index * 0.02)} y1="82" y2="106" stroke={tone.body} strokeWidth="1.6" />)}
    {row(146, 'May move', 'checked here')}
    <rect x={px(0)} y="132" width={px(0.55) - px(0)} height="28" fill={tone.sensed} fillOpacity=".2" stroke={tone.sensed} strokeWidth="1.8" />
    <rect x={px(0.55)} y="132" width={px(1.28) - px(0.55)} height="28" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 3" />
    <Label x={px(0.27)} y={151} size={13}>yes</Label>
    <Label x={px(0.9)} y={151} size={13}>no, stop</Label>
    <Dimension x1={px(0.25)} y1={160} x2={px(0.55)} y2={160} offset={12} color={tone.limit} />
    <Label x={px(0.4)} y={189} size={13} tone={tone.limit} mono>0.3 s</Label>
  </>;
}

function ReactOrPlan() {
  return <>
    <rect x="196" y="58" width="30" height="96" rx="3" fill={tone.world} fillOpacity=".45" stroke={tone.world} strokeWidth="1.8" />
    <RoverTop x={48} y={106} scale={1.3} />
    <path d="M86 106L176 72V140Z" fill={tone.sensed} fillOpacity=".12" stroke={tone.sensed} strokeWidth="1.4" strokeDasharray="4 3" />
    <line x1="182" x2="182" y1="66" y2="146" stroke={tone.limit} strokeWidth="5" />
    <Label x={128} y={52} size={13} tone={tone.limit}>react: stop now</Label>
    <path d="M44 132C60 206 250 214 292 160S338 112 352 108" fill="none" stroke={tone.wanted} strokeWidth="2.6" strokeDasharray="7 5" />
    <Target x={364} y={106} />
    <Label x={296} y={206} size={13} tone={tone.wanted}>plan: go around</Label>
    <Label x={211} y={46} size={13}>crate</Label>
    <Label x={364} y={82} size={13} tone={tone.wanted}>station</Label>
  </>;
}

function CountFreedoms() {
  return <>
    <Label x={70} y={18} size={13}>hinge</Label>
    <path d="M30 118H70" stroke={tone.world} strokeWidth="10" strokeLinecap="round" />
    <path d="M70 118L112 76" stroke={tone.body} strokeWidth="9" strokeLinecap="round" />
    <circle cx="70" cy="118" r="7" fill={c.plot} stroke={c.ink} strokeWidth="2" />
    <Turn cx={70} cy={118} r={64} from={14} to={76} color={tone.shoulder} />
    <Label x={70} y={158} size={13} tone={tone.shoulder}>1 angle</Label>
    <Label x={200} y={18} size={13}>slide</Label>
    <rect x="150" y="106" width="54" height="24" rx="3" fill={tone.world} fillOpacity=".25" stroke={tone.world} strokeWidth="2" />
    <path d="M204 118H248" stroke={tone.body} strokeWidth="9" />
    <Arrow x1={176} y1={86} x2={250} y2={86} color={tone.shoulder} doubleEnded />
    <Label x={200} y={158} size={13} tone={tone.shoulder}>1 length</Label>
    <Label x={330} y={18} size={13}>two hinges</Label>
    <Arm ox={292} oy={124} s={92} q1={48} q2={-76} />
    <Turn cx={292} cy={124} r={36} from={0} to={48} color={tone.shoulder} />
    <Turn cx={armPoints({ ox: 292, oy: 124, s: 92, q1: 48, q2: -76 }).elbow[0]} cy={armPoints({ ox: 292, oy: 124, s: 92, q1: 48, q2: -76 }).elbow[1]} r={24} from={48} to={-28} color={tone.elbow} />
    <Label x={330} y={158} size={13} tone={tone.shoulder}>2 angles</Label>
  </>;
}

function WorkspaceRing() {
  const at = { ox: 126, oy: 120, s: 100 };
  return <>
    <circle cx="126" cy="120" r="100" fill={tone.sensed} fillOpacity=".13" stroke={tone.sensed} strokeWidth="1.8" strokeDasharray="5 4" />
    <circle cx="126" cy="120" r="20" fill={c.plot} stroke={tone.sensed} strokeWidth="1.8" strokeDasharray="5 4" />
    <Arm {...at} q1={142} q2={0} base={false} ghost />
    <Arm {...at} q1={-20} q2={95} base={false} />
    <Dimension x1={126} y1={120} x2={126 + 100 * Math.cos(-0.9)} y2={120 + 100 * Math.sin(0.9)} offset={0} color={c.muted} />
    <Label x={250} y={48} anchor="start" size={13}>straight: reaches</Label>
    <Label x={250} y={65} anchor="start" size={13} mono>0.6 + 0.4 = 1.0 m</Label>
    <Label x={250} y={108} anchor="start" size={13}>folded: stops at</Label>
    <Label x={250} y={125} anchor="start" size={13} mono>0.6 − 0.4 = 0.2 m</Label>
    <Label x={250} y={168} anchor="start" size={13} tone={tone.sensed}>shaded: the tip</Label>
    <Label x={250} y={185} anchor="start" size={13} tone={tone.sensed}>can be placed here</Label>
  </>;
}

function ReadTheArm() {
  const at = { ox: 84, oy: 150, s: 210 };
  const { elbow, tip } = armPoints({ ...at, q1: 0, q2: 90 });
  return <>
    <line x1="60" x2="300" y1="150" y2="150" stroke={tone.world} strokeDasharray="4 4" />
    <Label x={310} y={155} size={13} tone={c.muted}>+x</Label>
    <Arm {...at} q1={0} q2={90} width={10} />
    <Turn cx={elbow[0]} cy={elbow[1]} r={42} from={0} to={90} color={tone.elbow} />
    <Label x={elbow[0] + 38} y={elbow[1] - 40} anchor="start" size={13} tone={tone.elbow}>elbow 90°</Label>
    <Label x={elbow[0] + 38} y={elbow[1] - 24} anchor="start" size={13} weight={500} tone={c.muted}>from link 1</Label>
    <Label x={84} y={126} size={13} tone={tone.shoulder}>shoulder 0°</Label>
    <Label x={84} y={110} size={13} weight={500} tone={c.muted}>from +x</Label>
    <Label x={148} y={177} size={13} mono>0.6 m</Label>
    <Label x={elbow[0] - 14} y={112} anchor="end" size={13} mono>0.4 m</Label>
    <Arrow x1={tip[0]} y1={tip[1] - 8} x2={tip[0]} y2={tip[1] - 40} color={tone.body} width={2.6} />
    <Label x={tip[0] + 12} y={tip[1] - 14} anchor="start" size={13} tone={tone.body}>heading 0° + 90° = 90°</Label>
  </>;
}

// Crank 46, coupler 128, rocker 84, ground 150 units.
function fourBar(angle) {
  const [ax, ay, dx] = [116, 158, 266];
  const b = [ax + 46 * Math.cos(angle), ay - 46 * Math.sin(angle)];
  const gap = Math.hypot(dx - b[0], ay - b[1]);
  const along = (128 ** 2 - 84 ** 2 + gap ** 2) / (2 * gap);
  const up = Math.sqrt(128 ** 2 - along ** 2);
  const [ux, uy] = [(dx - b[0]) / gap, (ay - b[1]) / gap];
  return [[ax, ay], b, [b[0] + along * ux + up * uy, b[1] + along * uy - up * ux], [dx, ay]];
}

function FourBar() {
  const [a, b, d, e] = fourBar(1.9);
  const path = points => 'M' + points.map(point => point.join(' ')).join('L');
  return <>
    <path d={path(fourBar(0.9))} fill="none" stroke={tone.body} strokeOpacity=".32" strokeWidth="7" strokeLinejoin="round" strokeDasharray="8 5" />
    <path d={path([a, b, d, e])} fill="none" stroke={tone.body} strokeWidth="8" strokeLinejoin="round" />
    <path d={path([a, e])} stroke={tone.world} strokeWidth="8" />
    {[a, b, d, e].map(([x, y], index) => <g key={index}>
      <circle cx={x} cy={y} r="8" fill={c.plot} stroke={c.ink} strokeWidth="2.2" />
    </g>)}
    <Label x={191} y={182} size={13} tone={c.muted}>ground counts as a link</Label>
    <Turn cx={a[0]} cy={a[1]} r={30} from={104} to={50} color={tone.shoulder} />
    <Label x={56} y={100} size={13} tone={tone.shoulder}>turn one</Label>
    <Label x={56} y={117} size={13} tone={tone.shoulder}>link</Label>
    <Label x={334} y={76} size={13}>the others</Label>
    <Label x={334} y={93} size={13}>must follow</Label>
    <Label x={200} y={16} size={13} mono>3 × (4 − 1) − 2 × 4 = 1</Label>
  </>;
}

function SidewaysParking() {
  return <>
    <Tag y={16}>SEEN FROM ABOVE</Tag>
    <RoverTop x={60} y={166} />
    <Arrow x1={60} y1={144} x2={60} y2={84} color={tone.fault} width={2} dashed="4 4" />
    <path d="M50 108l20 14m0-14l-20 14" stroke={tone.fault} strokeWidth="3" strokeLinecap="round" />
    <Label x={60} y={74} size={13} tone={tone.fault}>cannot slide</Label>
    <Arrow x1={210} y1={166} x2={210} y2={66} color={tone.body} width={2} dashed="4 4" />
    {[[166, 0, '1 start'], [112, 90, '2 turn left, drive'], [46, 0, '3 turn back']].map(([y, heading, name], index) => <g key={name}>
      <RoverTop x={210} y={y} heading={heading} ghost={index === 1} />
      <Label x={256} y={y + 5} anchor="start" size={13}>{name}</Label>
    </g>)}
    <Label x={60} y={204} size={13} tone={c.muted}>in one instant</Label>
  </>;
}

const intoPage = (x, y, color) => <g stroke={color} strokeWidth="2" fill="none"><circle cx={x} cy={y} r="8" fill={c.plot} /><path d={`M${x - 5} ${y - 5}l10 10m0-10l-10 10`} /></g>;
const outOfPage = (x, y, color) => <g><circle cx={x} cy={y} r="8" fill={c.plot} stroke={color} strokeWidth="2" /><circle cx={x} cy={y} r="3" fill={color} /></g>;

function AxesConventions() {
  return <>
    <Tag y={16} tone={tone.body}>BODY FRAME</Tag>
    <Tag x={212} y={16} tone={tone.sensed}>CAMERA FRAME</Tag>
    <line x1="200" x2="200" y1="6" y2="222" stroke={c.grid} strokeWidth="2" />
    <Ground x1={10} x2={190} y={184} />
    <RoverSide x={76} ground={184} scale={1.4} />
    <Arrow x1={76} y1={148} x2={166} y2={148} color={tone.body} width={2.8} />
    <Label x={156} y={138} size={13} tone={tone.body}>x forward</Label>
    <Arrow x1={76} y1={148} x2={76} y2={62} color={tone.body} width={2.8} />
    <Label x={76} y={52} size={13} tone={tone.body}>z up</Label>
    {intoPage(76, 148, tone.body)}
    <Label x={100} y={214} size={13} tone={tone.body}>⊗ y left, away from you</Label>
    <rect x="222" y="86" width="42" height="36" rx="4" fill={tone.sensed} fillOpacity=".2" stroke={tone.sensed} strokeWidth="2" />
    <path d="M264 96L276 88V120L264 112Z" fill={tone.sensed} fillOpacity=".2" stroke={tone.sensed} strokeWidth="2" strokeLinejoin="round" />
    <Arrow x1={264} y1={104} x2={366} y2={104} color={tone.sensed} width={2.8} dashed="6 4" />
    <Label x={346} y={92} size={13} tone={tone.sensed}>z forward</Label>
    <Arrow x1={264} y1={104} x2={264} y2={172} color={tone.sensed} width={2.8} dashed="6 4" />
    <Label x={276} y={168} anchor="start" size={13} tone={tone.sensed}>y down</Label>
    {outOfPage(264, 104, tone.sensed)}
    <Label x={300} y={214} size={13} tone={tone.sensed}>⊙ x right, towards you</Label>
  </>;
}

const gridLines = (px, py, xs, ys) => <g stroke={c.grid} strokeWidth="1.2">
  {xs.map(value => <line key={'x' + value} x1={px(value)} x2={px(value)} y1={py(ys[0])} y2={py(ys.at(-1))} />)}
  {ys.map(value => <line key={'y' + value} x1={px(xs[0])} x2={px(xs.at(-1))} y1={py(value)} y2={py(value)} />)}
</g>;

function ComposeTransforms() {
  const px = value => 60 + value * 48;
  const py = value => 236 - value * 48;
  return <>
    {gridLines(px, py, [0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4])}
    <Axes2 x={px(0)} y={py(0)} length={36} color={tone.map} name="map" nameAt={[-26, 16]} />
    <RoverTop x={px(1)} y={py(2)} heading={90} scale={0.9} />
    <Arrow x1={px(0)} y1={py(0)} x2={px(1)} y2={py(2)} color={tone.map} width={2.2} dashed="6 4" />
    <Label x={px(1) + 22} y={py(1.35)} anchor="start" size={13} tone={tone.map}>base at (1, 2), turned 90°</Label>
    <Arrow x1={px(1)} y1={py(2)} x2={px(1)} y2={py(4) + 8} color={tone.sensed} width={2.8} />
    <Target x={px(1)} y={py(4)} color={tone.sensed} />
    <Label x={px(1) + 18} y={py(4) + 5} anchor="start" size={13} tone={tone.sensed}>marker lands at (1, 4)</Label>
    <Label x={px(1) + 18} y={py(3) + 5} anchor="start" size={13} mono>(2, 0) turns into (0, 2)</Label>
    <Label x={px(1) + 18} y={py(3) + 23} anchor="start" size={13} mono>(1, 2) + (0, 2) = (1, 4)</Label>
  </>;
}

/** One reading of 2 m straight ahead, placed with the pose of that moment and with a newer one. */
function PoseAtCapture() {
  const py = value => 232 - (value - 1.6) * 52;
  const panel = (x, moved) => <g>
    {[2, 3, 4, 5].map(value => <g key={value}><line x1={x - 34} x2={x + 34} y1={py(value)} y2={py(value)} stroke={c.grid} strokeWidth="1.4" /><Label x={x - 42} y={py(value) + 4.5} anchor="end" size={13} mono tone={c.muted}>{value}</Label></g>)}
    <RoverTop x={x} y={py(2)} heading={90} scale={0.8} ghost={moved} />
    {moved && <RoverTop x={x} y={py(3)} heading={90} scale={0.8} />}
    <Arrow x1={x} y1={py(moved ? 3 : 2) - 24} x2={x} y2={py(moved ? 5 : 4) + 12} color={moved ? tone.fault : tone.sensed} width={2.6} dashed={moved ? '6 4' : undefined} />
    <Target x={x} y={py(4)} color={tone.sensed} />
    {moved && <Cross x={x} y={py(5)} size={7} />}
  </g>;
  return <>
    <line x1="200" x2="200" y1="8" y2="232" stroke={c.grid} strokeWidth="2" />
    <Label x={100} y={20} size={13}>pose of the reading</Label><Label x={300} y={20} size={13}>newer pose</Label>
    {panel(72, false)}{panel(272, true)}
    <Label x={112} y={py(4) + 5} anchor="start" size={13} tone={tone.sensed}>marker</Label>
    <Label x={112} y={py(3) + 5} anchor="start" size={13} mono>2 m ahead</Label>
    <Label x={312} y={py(5) + 5} anchor="start" size={13} tone={tone.fault}>1 m too far</Label>
    <Label x={312} y={py(4) + 5} anchor="start" size={13} tone={tone.sensed}>marker</Label>
    <Label x={312} y={py(3) + 5} anchor="start" size={13}>now</Label>
    <Label x={312} y={py(2) + 5} anchor="start" size={13} tone={c.muted}>at reading</Label>
    <Label x={200} y={254} size={13} tone={c.muted}>map y (m)</Label>
  </>;
}

function InvertPose() {
  const a = { px: value => 44 + value * 36, py: value => 182 - value * 36 };
  const b = { px: value => 300 + value * 36, py: value => 122 - value * 36 };
  return <>
    <Tag y={16} tone={tone.map}>IN MAP AXES</Tag>
    <Tag x={212} y={16} tone={tone.body}>IN BASE AXES</Tag>
    <line x1="200" x2="200" y1="6" y2="216" stroke={c.grid} strokeWidth="2" />
    <Axes2 x={a.px(0)} y={a.py(0)} length={28} color={tone.map} name="map" nameAt={[4, 20]} />
    <RoverTop x={a.px(1)} y={a.py(2)} heading={90} scale={0.8} />
    <Label x={a.px(1) + 24} y={a.py(2) + 5} anchor="start" size={13} mono tone={tone.body}>(1, 2)</Label>
    <Target x={a.px(1)} y={a.py(4)} color={tone.sensed} />
    <Label x={a.px(1) + 16} y={a.py(4) + 5} anchor="start" size={13} mono tone={tone.sensed}>(1, 4)</Label>
    <Axes2 x={b.px(-2)} y={b.py(1)} heading={-90} length={28} color={tone.map} name="map" nameAt={[4, -12]} />
    <Label x={b.px(-2) + 26} y={b.py(1) - 12} anchor="start" size={13} mono tone={tone.map}>(−2, 1)</Label>
    <RoverTop x={b.px(0)} y={b.py(0)} scale={0.8} />
    <Label x={b.px(0)} y={b.py(0) + 38} size={13} mono tone={tone.body}>(0, 0)</Label>
    <Target x={b.px(2)} y={b.py(0)} color={tone.sensed} />
    <Label x={b.px(2)} y={b.py(0) + 38} size={13} mono tone={tone.sensed}>(2, 0)</Label>
    <Label x={300} y={210} size={13} tone={c.muted}>same scene, turned −90°</Label>
  </>;
}

function gearPath(cx, cy, radius, teeth, depth) {
  return 'M' + Array.from({ length: teeth * 4 }, (_, index) => {
    const angle = (index - 0.5) * Math.PI / (teeth * 2);
    const r = radius + (index % 4 < 2 ? depth : -depth);
    return (cx + r * Math.cos(angle)).toFixed(1) + ' ' + (cy + r * Math.sin(angle)).toFixed(1);
  }).join('L') + 'Z';
}

function GearReduction() {
  return <>
    <path d={gearPath(262, 116, 96, 96, 2.4)} fill={tone.body} fillOpacity=".14" stroke={tone.body} strokeWidth="1.6" />
    <circle cx="262" cy="116" r="10" fill={c.plot} stroke={tone.body} strokeWidth="2" />
    <path d={gearPath(157, 116, 8, 8, 2.4)} fill={tone.wanted} fillOpacity=".35" stroke={tone.wanted} strokeWidth="1.6" />
    <Turn cx={262} cy={116} r={68} from={150} to={206} color={tone.body} width={2.6} />
    <Turn cx={157} cy={116} r={22} from={130} to={-60} color={tone.wanted} width={2.2} />
    <Label x={66} y={60} size={13} tone={tone.wanted}>motor side</Label>
    <Label x={66} y={82} size={13} mono>24 rad/s</Label>
    <Label x={66} y={100} size={13} mono>0.15 N·m</Label>
    <Label x={66} y={152} size={13}>fast but weak</Label>
    <Label x={272} y={64} size={13} tone={tone.body}>wheel side</Label>
    <Label x={272} y={84} size={13} mono>2 rad/s</Label>
    <Label x={272} y={148} size={13} mono>1.8 N·m</Label>
    <Label x={272} y={168} size={13}>slow but strong</Label>
    <Label x={66} y={192} size={13} mono tone={c.muted}>3.6 W each side</Label>
  </>;
}

function WhatSensorsSee() {
  return <>
    <Ground y={180} />
    {[70, 96, 118, 142, 168, 196, 224].map((x, index) => <circle key={x} cx={x} cy={176 - (index % 3) * 2} r={3 + index % 2} fill={tone.world} />)}
    <RoverSide x={150} ground={180} scale={1.6} />
    <Turn cx={116} cy={164} r={30} from={200} to={60} color={tone.body} />
    <path d="M210 88L370 46M210 88L370 126" stroke={tone.sensed} strokeWidth="1.4" strokeDasharray="4 4" />
    <rect x="366" y="40" width="22" height="140" fill={tone.world} fillOpacity=".35" stroke={tone.world} strokeWidth="1.6" />
    <Arrow x1={210} y1={88} x2={364} y2={88} color={tone.sensed} width={2.4} />
    <Label x={290} y={142} size={13} tone={tone.sensed}>lidar: 2.1 m to wall</Label>
    <Label x={280} y={36} size={13} tone={tone.sensed}>camera: brightness</Label>
    <Label x={8} y={98} anchor="start" size={13} tone={tone.sensed}>encoder:</Label>
    <Label x={8} y={115} anchor="start" size={13} tone={tone.sensed}>shaft angle</Label>
    <Label x={150} y={57} size={13} tone={tone.sensed}>IMU: turn rate</Label>
    <Wire d="M150 63V124" tone={tone.sensed} width={1.2} />
    <rect x="142" y="126" width="16" height="12" rx="2" fill={tone.sensed} fillOpacity=".4" stroke={tone.sensed} />
    <Label x={200} y={212} size={13} tone={tone.fault}>the wheel turns, but on gravel the rover hardly moves</Label>
  </>;
}

function ClippedAndStale() {
  const truth = time => 1.4 + 2.2 * Math.exp(-((time - 3) ** 2) / 1.4) - 0.9 * Math.exp(-((time - 8.6) ** 2) / 1.2);
  const clipped = time => Math.min(2.5, truth(Math.min(time, 6.5)));
  return <FigurePlot x={44} y={42} w={340} h={134} xDomain={[0, 10]} yDomain={[0, 4]} xTicks={[0, 5, 10]} yTicks={[0, 2, 4]}
    yLabel="Wheel speed (rad/s)" xLabel="Time (s)">
    {(px, py) => <>
      <rect x={px(6.5)} y={py(4)} width={px(10) - px(6.5)} height={py(0) - py(4)} fill={tone.limit} fillOpacity=".1" />
      <line x1={px(0)} x2={px(10)} y1={py(2.5)} y2={py(2.5)} stroke={tone.limit} strokeWidth="1.8" strokeDasharray="6 4" />
      <Curve points={samples(truth, 0, 10)} px={px} py={py} tone={tone.body} dash="4 4" width={2} />
      <Curve points={samples(clipped, 0, 10)} px={px} py={py} tone={tone.sensed} width={3} />
      <Label x={px(4.4)} y={py(3.4)} anchor="start" size={13} tone={tone.body}>real speed</Label>
      <Label x={px(0.15)} y={py(2.68)} anchor="start" size={13} tone={tone.limit}>range ends</Label>
      <Label x={px(3)} y={py(2.02)} size={13} tone={tone.sensed}>clipped</Label>
      <Label x={px(8.25)} y={py(1.7)} size={13} tone={tone.sensed}>stale: frozen</Label>
      <Label x={px(8.25)} y={py(3.4)} size={13} tone={tone.limit}>no new data</Label>
    </>}
  </FigurePlot>;
}

export default {
  'robot-body': [234, RobotBody],
  'command-and-reading': [200, CommandAndReading],
  'who-decides': [226, WhoDecides],
  'robot-architecture': [292, Architecture],
  'authority-rates': [220, AuthorityRates],
  'react-or-plan': [220, ReactOrPlan],
  'count-freedoms': [172, CountFreedoms],
  'workspace-ring': [236, WorkspaceRing],
  'read-the-arm': [192, ReadTheArm],
  'four-bar': [194, FourBar],
  'sideways-parking': [216, SidewaysParking],
  'axes-conventions': [230, AxesConventions],
  'compose-transforms': [262, ComposeTransforms],
  'pose-at-capture': [262, PoseAtCapture],
  'invert-pose': [222, InvertPose],
  'gear-reduction': [230, GearReduction],
  'what-sensors-see': [222, WhatSensorsSee],
  'clipped-and-stale': [220, ClippedAndStale],
};
