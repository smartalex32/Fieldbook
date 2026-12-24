import React from 'react';
import { Arrow, c, Label, Tag, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Dimension } from '../../../components/lab/FigureKit.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { loadTorque, shoulderKick } from '../labs/motion.js';
import { armPose, radians } from '../labs/geometry.js';
import { Arm, Axes2, Ground, RoverTop, tone, Turn } from './parts.jsx';

/** One link on a fixed post with a load at its end. */
function LoadedArm({ x, y, length, angle = 0, load, size = 26 }) {
  const end = [x + length * Math.cos(radians(angle)), y - length * Math.sin(radians(angle))];
  return <g>
    <path d={`M${x} ${y}V${y + 58}M${x - 20} ${y + 58}H${x + 20}`} stroke={tone.world} strokeWidth="6" strokeLinecap="round" />
    <path d={`M${x} ${y}L${end.join(' ')}`} stroke={tone.body} strokeWidth="9" strokeLinecap="round" />
    <circle cx={x} cy={y} r="7" fill={c.plot} stroke={c.ink} strokeWidth="2" />
    <rect x={end[0] - size / 2} y={end[1] - size / 2} width={size} height={size} rx="3" fill={c.plot} />
    <rect x={end[0] - size / 2} y={end[1] - size / 2} width={size} height={size} rx="3" fill={tone.wanted} fillOpacity=".3" stroke={tone.wanted} strokeWidth="2" />
    {load && <Label x={end[0]} y={end[1] + 5} size={13} halo="none">{load}</Label>}
  </g>;
}

function EmptyAndFull() {
  return <>
    <line x1="200" x2="200" y1="8" y2="196" stroke={c.grid} strokeWidth="2" />
    {[[40, 'light cup', 16, 26, 2], [236, 'full cup', 34, 62, 5]].map(([x, name, size, pull, width]) => <g key={name}>
      <LoadedArm x={x} y={92} length={108} angle={20} size={size} />
      <Arrow x1={x + 101} y1={56 + size / 2} x2={x + 101} y2={60 + size / 2 + pull} color={tone.fault} width={width} head={8 + width} />
      <Turn cx={x} cy={92} r={44} from={-20} to={78} color={tone.body} width={width} />
      <Label x={x + 101} y={26} size={13}>{name}</Label>
      <Label x={x + 60} y={180} size={13} tone={tone.body}>{name === 'light cup' ? 'small effort' : 'large effort'}</Label>
    </g>)}
    <Label x={200} y={218} size={13} tone={c.muted}>same movement, same angles</Label>
  </>;
}

function LoadDistance() {
  return <>
    <line x1="200" x2="200" y1="8" y2="190" stroke={c.grid} strokeWidth="2" />
    {[[34, 132, 5, 'stretched out'], [234, 62, 2.6, 'held close']].map(([x, length, width, name]) => <g key={name}>
      <LoadedArm x={x} y={96} length={length} />
      <Arrow x1={x + length} y1={112} x2={x + length} y2={154} color={tone.fault} width={3} />
      <Dimension x1={x} y1={82} x2={x + length} y2={82} offset={-32} color={c.muted} />
      <Turn cx={x} cy={96} r={30} from={-10} to={110} color={tone.body} width={width} />
      <Label x={x + length / 2 + 10} y={36} size={13}>{name}</Label>
      <Label x={x + length + (length > 100 ? -12 : 12)} y={148} anchor={length > 100 ? 'end' : 'start'} size={13} tone={tone.fault}>weight</Label>
    </g>)}
    <Label x={100} y={186} size={13} tone={tone.body}>more torque</Label>
    <Label x={300} y={186} size={13} tone={tone.body}>less torque</Label>
  </>;
}

function WheelSlip() {
  return <>
    {[[70, 'grips', 226, 226], [168, 'slips', 226, 118]].map(([ground, name, turned, moved]) => <g key={name}>
      <Ground y={ground} x1={74} />
      <circle cx="100" cy={ground - 22} r="22" fill={c.plot} stroke={c.ink} strokeOpacity=".4" strokeWidth="4" />
      <circle cx={100 + moved} cy={ground - 22} r="22" fill={c.plot} stroke={c.ink} strokeWidth="5" />
      <Turn cx={100 + moved} cy={ground - 22} r={32} from={130} to={20} color={tone.body} />
      <Arrow x1={126} y1={ground - 12} x2={74 + moved} y2={ground - 12} color={tone.body} width={2.8} />
      <Label x={64} y={ground - 18} anchor="end" size={13}>{name}</Label>
      {turned !== moved && <>
        <path d={`M${126 + moved} ${ground - 12}H350`} stroke={tone.sensed} strokeWidth="2.4" strokeDasharray="5 4" />
        <Label x={300} y={ground - 39} size={13} tone={tone.sensed}>counted, not</Label>
        <Label x={300} y={ground - 22} size={13} tone={tone.sensed}>travelled</Label>
      </>}
    </g>)}
    <Label x={200} y={200} size={13} tone={c.muted}>the wheel turns by the same amount in both rows</Label>
  </>;
}

function LeverArm() {
  return <>
    <line x1="238" x2="238" y1="8" y2="222" stroke={c.grid} strokeWidth="2" />
    <LoadedArm x={42} y={104} length={146} load="1 kg" size={36} />
    <Arrow x1={188} y1={124} x2={188} y2={182} color={tone.fault} width={3.4} />
    <Label x={178} y={164} anchor="end" size={13} mono tone={tone.fault}>9.81 N</Label>
    <Dimension x1={42} y1={82} x2={188} y2={82} offset={-26} color={c.muted} />
    <Label x={115} y={48} size={13} mono>0.40 m</Label>
    <Turn cx={42} cy={104} r={34} from={-20} to={100} color={tone.body} width={3} />
    <Label x={115} y={24} size={13} tone={tone.body}>hold with 3.92 N·m</Label>
    <LoadedArm x={310} y={162} length={70} angle={90} load="1 kg" size={36} />
    <Arrow x1={310} y1={34} x2={310} y2={72} color={tone.fault} width={3.4} />
    <Label x={322} y={56} anchor="start" size={13} mono tone={tone.fault}>9.81 N</Label>
    <Label x={326} y={134} anchor="start" size={13} tone={tone.fault}>points at</Label>
    <Label x={326} y={151} anchor="start" size={13} tone={tone.fault}>the pivot</Label>
    <Label x={312} y={24} size={13} tone={tone.body}>hold with 0 N·m</Label>
  </>;
}

function GravityVersusAngle() {
  return <>
    <FigurePlot x={48} y={40} w={226} h={134} xDomain={[0, 90]} yDomain={[0, 4]} xTicks={[0, 45, 90]} yTicks={[0, 2, 4]}
      yLabel="Holding torque (N·m)" xLabel="Angle above horizontal (°)">
      {(px, py) => <>
        <Curve points={samples(angle => loadTorque(1, 0.4, angle).holding, 0, 90)} px={px} py={py} width={3} />
        {[[0, '3.92', 10, 22], [60, '1.96', 10, -8]].map(([angle, text, dx, dy]) => <g key={angle}>
          <circle cx={px(angle)} cy={py(loadTorque(1, 0.4, angle).holding)} r="5" fill={tone.wanted} stroke={c.plot} strokeWidth="2" />
          <Label x={px(angle) + dx} y={py(loadTorque(1, 0.4, angle).holding) + dy} anchor="start" size={13} mono>{text}</Label>
        </g>)}
      </>}
    </FigurePlot>
    <LoadedArm x={304} y={116} length={60} angle={60} size={18} />
    <path d="M304 116H346" stroke={tone.world} strokeDasharray="4 3" />
    <path d="M334 68V116" stroke={tone.fault} strokeWidth="1.6" strokeDasharray="4 3" />
    <Label x={350} y={104} anchor="start" size={13} mono>60°</Label>
    <Label x={334} y={36} size={13}>lever arm halves</Label>
  </>;
}

function TorqueStack() {
  const px = value => 20 + value * 76;
  return <>
    <rect x={px(0)} y="44" width={px(3.92) - px(0)} height="42" fill={tone.body} fillOpacity=".24" stroke={tone.body} strokeWidth="2" />
    <rect x={px(3.92)} y="44" width={px(4.24) - px(3.92)} height="42" fill={tone.wanted} fillOpacity=".4" stroke={tone.wanted} strokeWidth="2" />
    <Label x={px(1.96)} y={70} size={13} halo="none">hold against gravity 3.92</Label>
    <Label x={px(4.24)} y={34} anchor="end" size={13} tone={tone.wanted}>start upwards 0.32</Label>
    <line x1={px(4.24)} x2={px(4.24)} y1="38" y2="130" stroke={c.ink} strokeWidth="1.8" />
    <Label x={px(4.24)} y={146} anchor="end" size={13}>motor must supply 4.24 N·m</Label>
    <line x1={px(0)} x2={px(4.8)} y1="96" y2="96" stroke={tone.world} strokeWidth="1.6" />
    {[0, 1, 2, 3, 4].map(value => <g key={value}>
      <line x1={px(value)} x2={px(value)} y1="92" y2="100" stroke={tone.world} strokeWidth="1.6" />
      <Label x={px(value)} y={116} size={13} mono tone={c.muted}>{value}</Label>
    </g>)}
  </>;
}

/** Only the elbow motor pushes. On the left the shoulder is free, on the right its motor holds it. */
function JointCoupling() {
  const [rest, bent] = [[24, 10], 75];
  const kicked = rest[0] + shoulderKick(rest[1], bent);
  const panel = (ox, shoulder, held) => {
    const at = { ox, oy: 146, s: 124 };
    const { joint } = armPose([radians(shoulder), radians(bent)]);
    const [jx, jy] = [ox + joint[0] * at.s, at.oy - joint[1] * at.s];
    return <g>
      <rect x={ox - 14} y={at.oy - 14} width="28" height="28" rx="4" fill={tone.world} fillOpacity=".3" stroke={tone.world} strokeWidth="1.8" />
      <Arm {...at} q1={rest[0]} q2={rest[1]} base={false} ghost color={tone.world} />
      <Arm {...at} q1={shoulder} q2={bent} base={false} />
      <Turn cx={jx} cy={jy} r={26} from={shoulder - 40} to={shoulder + bent - 14} color={tone.elbow} width={3} />
      {held ? <Turn cx={ox} cy={at.oy} r={34} from={-46} to={14} color={tone.shoulder} width={3} /> : <Turn cx={ox} cy={at.oy} r={62} from={22} to={kicked} color={tone.fault} width={3} />}
    </g>;
  };
  return <>
    <line x1="200" x2="200" y1="8" y2="206" stroke={c.grid} strokeWidth="2" />
    <Label x={100} y={20} size={13}>shoulder left free</Label><Label x={300} y={20} size={13}>shoulder motor on</Label>
    {panel(44, kicked, false)}{panel(244, rest[0], true)}
    <Label x={100} y={202} size={13} tone={tone.fault}>first link kicks back</Label>
    <Label x={300} y={202} size={13} tone={tone.shoulder}>it must push to stay still</Label>
    <Label x={200} y={226} size={13} tone={tone.elbow}>the elbow motor pushes in both</Label>
  </>;
}

function TwoQuestions() {
  const arm = (x, y) => <LoadedArm x={x} y={y} length={64} angle={24} size={18} />;
  return <>
    <Tag y={16}>FORWARD: WHAT WILL HAPPEN?</Tag>
    <Turn cx={62} cy={72} r={30} from={-30} to={110} color={tone.wanted} width={3} />
    <Label x={62} y={120} size={13} tone={tone.wanted}>given torque</Label>
    <Arrow x1={118} y1={72} x2={196} y2={72} color={tone.world} width={2.4} />
    {arm(262, 66)}
    <Turn cx={262} cy={66} r={88} from={24} to={56} color={tone.body} width={3} dash="5 3" />
    <Label x={378} y={90} anchor="end" size={13} tone={tone.body}>motion?</Label>
    <line x1="8" x2="392" y1="134" y2="134" stroke={c.grid} strokeWidth="2" />
    <Tag y={156}>INVERSE: WHAT WILL IT TAKE?</Tag>
    {arm(44, 238)}
    <Turn cx={44} cy={238} r={88} from={24} to={56} color={tone.body} width={3} />
    <Label x={110} y={280} size={13} tone={tone.body}>given motion</Label>
    <Arrow x1={164} y1={234} x2={242} y2={234} color={tone.world} width={2.4} />
    <Turn cx={308} cy={234} r={30} from={-30} to={110} color={tone.wanted} width={3} dash="5 3" />
    <Label x={308} y={280} size={13} tone={tone.wanted}>torque?</Label>
  </>;
}

function TorqueRequest() {
  const px = value => 116 + value * 110;
  const rows = [
    ['gravity help', 0, 1.2, '+1.2', tone.body], ['position error', 1.2, 2, '+0.8', tone.wanted], ['speed error', 2, 1.8, '−0.2', tone.sensed],
  ];
  return <>
    {rows.map(([name, from, to, text, color], index) => <g key={name}>
      <Label x={106} y={39 + index * 38} anchor="end" size={13}>{name}</Label>
      <rect x={px(Math.min(from, to))} y={22 + index * 38} width={Math.abs(px(to) - px(from))} height="26" fill={color} fillOpacity=".28" stroke={color} strokeWidth="2" />
      <Label x={[px(0.6), px(1.76), px(2) + 8][index]} anchor={index === 2 ? 'start' : 'middle'} y={40 + index * 38} size={13} mono halo={index === 2 ? undefined : 'none'}>{text}</Label>
      <line x1={px(to)} x2={px(to)} y1={48 + index * 38} y2={60 + index * 38} stroke={tone.world} strokeDasharray="3 2" />
    </g>)}
    <Label x={106} y={153} anchor="end" size={13}>motor gives</Label>
    <rect x={px(0)} y="136" width={px(1.5) - px(0)} height="26" fill={tone.body} fillOpacity=".4" stroke={tone.body} strokeWidth="2" />
    <rect x={px(1.5)} y="136" width={px(1.8) - px(1.5)} height="26" fill={tone.fault} fillOpacity=".08" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="4 3" />
    <line x1={px(1.5)} x2={px(1.5)} y1="12" y2="176" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" />
    <Label x={px(0.75)} y={154} size={13} mono halo="none">1.5 N·m</Label>
    <Label x={px(1.8) + 6} y={154} anchor="start" size={13} tone={tone.fault}>0.3 short</Label>
    <Label x={px(1.5)} y={194} size={13} tone={tone.limit}>motor limit 1.5 N·m</Label>
  </>;
}

/** Slow joint driven by proportional and integral action with a torque limit, stepped at 20 ms. */
function windupTrace(guarded) {
  let [angle, sum] = [0, 0];
  return Array.from({ length: 401 }, (_, index) => {
    const time = index * 0.02;
    const error = 1 - angle;
    const wanted = 1.2 * error + sum;
    const torque = Math.max(-0.45, Math.min(0.45, wanted));
    if (!guarded || wanted === torque) sum += 0.9 * error * 0.02;
    angle += torque * 0.02;
    return [time, angle];
  });
}

function Windup() {
  return <FigurePlot x={44} y={42} w={336} h={128} xDomain={[0, 8]} yDomain={[0, 2]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 1, 2]}
    yLabel="Joint angle (rad)" xLabel="Time (s)">
    {(px, py) => <>
      <line x1={px(0)} x2={px(8)} y1={py(1)} y2={py(1)} stroke={tone.wanted} strokeWidth="2" strokeDasharray="6 4" />
      <Curve points={windupTrace(false)} px={px} py={py} tone={tone.fault} />
      <Curve points={windupTrace(true)} px={px} py={py} tone={tone.sensed} width={3} />
      <Label x={px(0.15)} y={py(1.1)} anchor="start" size={13} tone={tone.wanted}>target</Label>
      <Label x={px(4.5)} y={py(1.76)} anchor="start" size={13} tone={tone.fault}>sum kept growing</Label>
      <Label x={px(4.2)} y={py(0.62)} anchor="start" size={13} tone={tone.sensed}>sum held at the limit</Label>
    </>}
  </FigurePlot>;
}

function ContactModes() {
  const probe = (x, bottom, color = tone.body) => <g>
    <rect x={x - 10} y={bottom - 62} width="20" height="36" rx="3" fill={color} fillOpacity=".25" stroke={color} strokeWidth="2" />
    <path d={`M${x} ${bottom - 26}V${bottom}`} stroke={color} strokeWidth="4" strokeLinecap="round" />
  </g>;
  return <>
    {[132, 264].map(x => <line key={x} x1={x} x2={x} y1="8" y2="204" stroke={c.grid} strokeWidth="2" />)}
    <Label x={66} y={20} size={13}>position</Label>
    {probe(66, 112)}
    <path d="M36 112H96" stroke={tone.wanted} strokeWidth="2.2" strokeDasharray="5 3" />
    <Label x={66} y={132} size={13} tone={tone.wanted}>go to height</Label>
    <Label x={66} y={196} size={13} tone={c.muted}>free space</Label>
    <Label x={198} y={20} size={13}>force</Label>
    {probe(198, 150)}
    <Ground x1={146} x2={250} y={150} />
    <Arrow x1={178} y1={100} x2={178} y2={146} color={tone.wanted} width={3} />
    <Label x={198} y={76} size={13} tone={tone.wanted}>press 2 N</Label>
    <Label x={198} y={196} size={13} tone={c.muted}>touching</Label>
    <Label x={332} y={20} size={13}>impedance</Label>
    <rect x="322" y="42" width="20" height="24" rx="3" fill={tone.body} fillOpacity=".25" stroke={tone.body} strokeWidth="2" />
    <path d="M332 66v8l-10 5 20 8-20 8 20 8-20 8 10 5v32" fill="none" stroke={tone.wanted} strokeWidth="2.4" strokeLinejoin="round" />
    <Ground x1={280} x2={384} y={150} />
    <Label x={356} y={96} anchor="start" size={13} tone={tone.wanted}>like a</Label>
    <Label x={352} y={113} anchor="start" size={13} tone={tone.wanted}>spring</Label>
    <Label x={332} y={196} size={13} tone={c.muted}>gives way</Label>
  </>;
}

function GripFriction() {
  return <>
    <rect x="156" y="66" width="88" height="88" rx="6" fill={tone.world} fillOpacity=".25" stroke={tone.world} strokeWidth="2" />
    <Label x={200} y={106} size={13} halo="none">sample</Label>
    {[130, 244].map(x => <rect key={x} x={x} y="76" width="26" height="68" rx="4" fill={tone.body} fillOpacity=".3" stroke={tone.body} strokeWidth="2" />)}
    <Arrow x1={56} y1={110} x2={126} y2={110} color={tone.wanted} width={3.6} />
    <Arrow x1={344} y1={110} x2={274} y2={110} color={tone.wanted} width={3.6} />
    <Label x={74} y={98} size={13} tone={tone.wanted}>squeeze 10 N</Label>
    <Label x={326} y={98} size={13} tone={tone.wanted}>squeeze 10 N</Label>
    {[[156, 128], [244, 272]].map(([x, label]) => <g key={x}>
      <Arrow x1={x} y1={64} x2={x} y2={30} color={tone.sensed} width={3.2} />
      <Label x={x < 200 ? label : label} y={42} anchor={x < 200 ? 'end' : 'start'} size={13} tone={tone.sensed}>up to 3 N</Label>
    </g>)}
    <Arrow x1={200} y1={156} x2={200} y2={204} color={tone.fault} width={3.6} />
    <Label x={212} y={190} anchor="start" size={13} tone={tone.fault}>weight 5 N</Label>
    <Label x={184} y={190} anchor="end" size={13}>6 N available:</Label>
    <Label x={184} y={207} anchor="end" size={13}>it holds</Label>
  </>;
}

function DifferentialDrive() {
  const [cx, cy] = [66, 214];
  const s = 132;
  const arc = (radius, from, to, color, width, dash) => <path d={'M' + samples(angle => angle, from, to, 24)
    .map(([angle]) => `${(cx + radius * s * Math.cos(angle)).toFixed(1)} ${(cy - radius * s * Math.sin(angle)).toFixed(1)}`).join('L')}
    fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />;
  const end = 0.8;
  const at = (radius, angle) => [cx + radius * s * Math.cos(angle), cy - radius * s * Math.sin(angle)];
  return <>
    <line x1={cx} y1={cy} x2={at(1.5, 0)[0]} y2={cy} stroke={tone.world} strokeDasharray="4 4" />
    <line x1={cx} y1={cy} x2={at(1.5, end)[0]} y2={at(1.5, end)[1]} stroke={tone.world} strokeDasharray="4 4" />
    {arc(1, 0, end, tone.sensed, 2.6)}{arc(1.5, 0, end, tone.wanted, 2.6)}{arc(1.25, 0, end, tone.body, 2, '5 4')}
    <circle cx={cx} cy={cy} r="4" fill={c.ink} />
    <RoverTop x={at(1.25, 0)[0]} y={cy} heading={90} scale={1.75} />
    <RoverTop x={at(1.25, end)[0]} y={at(1.25, end)[1]} heading={90 + end * 180 / Math.PI} scale={1.75} ghost />
    <Label x={cx} y={cy + 22} size={13}>turning centre</Label>
    <Label x={at(0.66, 0)[0]} y={cy - 10} size={13} mono>1.25 m</Label>
    <Label x={180} y={cy + 32} size={13} tone={tone.sensed}>left</Label>
    <Label x={180} y={cy + 49} size={13} tone={tone.sensed}>0.4 m/s</Label>
    <Label x={at(1.5, 0)[0] + 10} y={cy - 70} anchor="start" size={13} tone={tone.wanted}>right</Label>
    <Label x={at(1.5, 0)[0] + 10} y={cy - 53} anchor="start" size={13} tone={tone.wanted}>0.6 m/s</Label>
    <Label x={154} y={cy - 32} size={13} mono>0.4 rad/s</Label>
    <Label x={at(1.5, end)[0] + 12} y={at(1.5, end)[1] - 16} anchor="start" size={13} tone={c.muted}>2 s later</Label>
  </>;
}

function VelocityHeading() {
  const [x, y] = [96, 166];
  const [ex, ey] = [x + 190 * Math.cos(radians(35)), y - 190 * Math.sin(radians(35))];
  return <>
    <Axes2 x={36} y={196} length={34} color={tone.map} />
    <path d={`M${x} ${y}H${ex}V${ey}`} fill="none" stroke={tone.map} strokeWidth="2.4" strokeDasharray="6 4" />
    <Arrow x1={x} y1={y} x2={ex} y2={ey} color={tone.body} width={3.4} />
    <RoverTop x={x} y={y} heading={35} scale={1.3} />
    <Turn cx={x} cy={y} r={66} from={0} to={35} color={c.ink} width={1.8} />
    <Label x={x + 78} y={y - 14} anchor="start" size={13}>θ</Label>
    <Label x={ex - 96} y={ey + 22} anchor="end" size={13} tone={tone.body}>v along the body</Label>
    <Label x={x + 104} y={y + 22} size={13} tone={tone.map}>map x speed = v cos θ</Label>
    <Label x={ex + 10} y={(y + ey) / 2} anchor="start" size={13} tone={tone.map}>map y speed</Label>
    <Label x={ex + 10} y={(y + ey) / 2 + 18} anchor="start" size={13} tone={tone.map}>= v sin θ</Label>
  </>;
}

function DriveTypes() {
  const wheel = (x, y, angle = 0, color = c.ink) => <rect x={x - 5} y={y - 11} width="10" height="22" rx="2.5" transform={`rotate(${angle} ${x} ${y})`} fill={color} fillOpacity=".7" />;
  const body = (x, y, w, h) => <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="6" fill={tone.body} fillOpacity=".2" stroke={tone.body} strokeWidth="2" />;
  return <>
    <path d="M200 8V262M8 132H392" stroke={c.grid} strokeWidth="2" />
    <Label x={100} y={20} size={13}>car steering</Label>
    {body(130, 74, 34, 72)}
    {wheel(108, 98)}{wheel(152, 98)}
    {wheel(108, 48, -Math.atan2(50, 84) * 180 / Math.PI)}{wheel(152, 48, -Math.atan2(50, 128) * 180 / Math.PI)}
    <path d="M24 98H152M24 98L108 48M24 98L152 48" stroke={tone.world} strokeWidth="1.4" strokeDasharray="4 3" />
    <circle cx="24" cy="98" r="4" fill={c.ink} />
    <Label x={56} y={122} size={13} tone={c.muted}>shared centre</Label>
    <Label x={300} y={20} size={13}>Mecanum wheels</Label>
    {body(268, 74, 34, 68)}
    {[[245, 50, 1], [291, 50, -1], [245, 98, -1], [291, 98, 1]].map(([x, y, lean]) => <g key={x + '-' + y}>{wheel(x, y)}
      <path d={`M${x - 5} ${y - 4 * lean - 2}L${x + 5} ${y + 4 * lean - 2}M${x - 5} ${y - 4 * lean + 6}L${x + 5} ${y + 4 * lean + 6}`} stroke={c.plot} strokeWidth="2" /></g>)}
    <Arrow x1={306} y1={74} x2={350} y2={74} color={tone.body} width={2.8} />
    <Label x={346} y={100} size={13}>sideways too</Label>
    <Label x={100} y={152} size={13}>tracks</Label>
    {body(100, 206, 36, 60)}
    {[72, 128].map(x => <rect key={x} x={x - 9} y="170" width="18" height="72" rx="8" fill={c.ink} fillOpacity=".35" stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 3" />)}
    <Label x={166} y={204} size={13} tone={c.muted}>skids</Label>
    <Label x={166} y={221} size={13} tone={c.muted}>to turn</Label>
    <Label x={300} y={152} size={13}>legs</Label>
    <rect x="262" y="172" width="76" height="22" rx="6" fill={tone.body} fillOpacity=".2" stroke={tone.body} strokeWidth="2" />
    <path d="M272 194L262 214L272 236M328 194L346 206L356 236M294 194L288 214L284 236" fill="none" stroke={tone.body} strokeWidth="4" strokeLinejoin="round" />
    <path d="M222 238H290V254M340 254V238H386" fill="none" stroke={tone.world} strokeWidth="2.4" />
    <Label x={315} y={254} size={13} tone={c.muted}>gap</Label>
  </>;
}

function OdometryArc() {
  const s = 420;
  const [ox, oy] = [84, 150];
  const spin = 0.2;
  const [mx, my] = [ox + 1.25 * Math.sin(spin) * s, oy - 1.25 * (1 - Math.cos(spin)) * s];
  const axle = (x, y, heading, ghost) => <g transform={`translate(${x} ${y}) rotate(${-heading * 180 / Math.PI})`} opacity={ghost ? 0.45 : 1}>
    <line y1={-0.25 * s} y2={0.25 * s} stroke={tone.body} strokeWidth="5" />
    {[-0.25 * s, 0.25 * s].map(at => <rect key={at} x="-17" y={at - 6} width="34" height="12" rx="3" fill={c.ink} fillOpacity=".75" />)}
    <circle r="5" fill={tone.body} />
  </g>;
  const arc = radius => 'M' + samples(angle => angle, 0, spin, 16).map(([angle]) =>
    `${(ox + radius * Math.sin(angle) * s).toFixed(1)} ${(oy - (1.25 - radius * Math.cos(angle)) * s).toFixed(1)}`).join('L');
  return <>
    <path d={arc(1)} fill="none" stroke={tone.sensed} strokeWidth="3" />
    <path d={arc(1.5)} fill="none" stroke={tone.sensed} strokeWidth="3" />
    <path d={arc(1.25)} fill="none" stroke={tone.body} strokeWidth="2.2" strokeDasharray="5 4" />
    {axle(ox, oy, 0, true)}{axle(mx, my, spin)}
    <Label x={ox + 50} y={18} size={13} tone={tone.sensed}>left 0.20 m</Label>
    <Label x={ox + 62} y={oy + 0.25 * s + 20} size={13} tone={tone.sensed}>right 0.30 m</Label>
    <Label x={ox + 56} y={oy + 18} size={13} tone={tone.body}>middle 0.25 m</Label>
    <Arrow x1={mx} y1={my} x2={mx + 92 * Math.cos(spin)} y2={my - 92 * Math.sin(spin)} color={tone.body} width={2.8} />
    <line x1={mx} y1={my} x2={mx + 92} y2={my} stroke={tone.world} strokeDasharray="4 4" />
    <Label x={mx + 100} y={my - 6} anchor="start" size={13}>turned</Label>
    <Label x={mx + 100} y={my + 11} anchor="start" size={13} mono>0.20 rad</Label>
    <Label x={mx + 34} y={my + 48} anchor="start" size={13}>new position</Label>
    <Label x={mx + 34} y={my + 66} anchor="start" size={13} mono>(0.249, 0.025) m</Label>
    <Dimension x1={ox - 26} y1={oy + 105} x2={ox - 26} y2={oy - 105} offset={-14} color={c.muted} />
    <Label x={22} y={oy - 118} size={13} mono>0.50</Label>
  </>;
}

function OdometryErrors() {
  const rows = [
    ['wheel size wrong', 'M116 34H344', 'M116 34H298', 'scale is off'],
    ['one wheel larger', 'M116 98Q240 98 336 62', 'M116 98H344', 'real path bends'],
    ['wheels slip', 'M116 164H280', 'M116 164H350', 'counted too much'],
  ];
  return <>
    {rows.map(([name, real, estimate, note], index) => {
      const y = [34, 98, 164][index];
      return <g key={name}>
        <Label x={8} y={y - 2} anchor="start" size={13}>{name.split(' ').slice(0, -1).join(' ')}</Label>
        <Label x={8} y={y + 15} anchor="start" size={13}>{name.split(' ').at(-1)}</Label>
        <path d={real} fill="none" stroke={tone.body} strokeOpacity=".4" strokeWidth="11" strokeLinecap="round" />
        <path d={estimate} fill="none" stroke={tone.sensed} strokeWidth="3" strokeDasharray="7 4" />
        <circle cx="116" cy={y} r="6" fill={c.plot} stroke={c.ink} strokeWidth="2" />
        <Label x={index === 1 ? 250 : 234} y={index === 1 ? y + 22 : y + 28} size={13} tone={c.muted}>{note}</Label>
      </g>;
    })}
    <path d="M118 214h24" stroke={tone.body} strokeOpacity=".4" strokeWidth="11" strokeLinecap="round" /><Label x={152} y={219} anchor="start" size={13}>real path</Label>
    <Wire d="M232 214h28" tone={tone.sensed} width={3} dash="7 4" /><Label x={268} y={219} anchor="start" size={13}>wheel estimate</Label>
  </>;
}

function MapOdomBase() {
  const panel = (left, odom, title) => {
    const base = [odom[0] + 82, odom[1] - 62];
    return <g key={title}>
      <Label x={left + 94} y={18} size={13}>{title}</Label>
      <Axes2 x={left + 22} y={176} length={26} color={tone.map} axes={['', '']} name="map" nameAt={[6, 20]} />
      <Axes2 x={left + odom[0]} y={odom[1]} heading={odom[2]} length={22} color={tone.sensed} axes={['', '']} name="odom" nameAt={[20, 20]} />
      <Arrow x1={left + 26} y1={172} x2={left + odom[0] - 5} y2={odom[1] + 4} color={tone.map} width={2.2} dashed="5 4" />
      <Arrow x1={left + odom[0] + 5} y1={odom[1] - 5} x2={left + base[0] - 16} y2={base[1] + 14} color={tone.sensed} width={2.2} />
      <RoverTop x={left + base[0]} y={base[1]} heading={30} scale={0.8} />
    </g>;
  };
  return <>
    <line x1="200" x2="200" y1="8" y2="204" stroke={c.grid} strokeWidth="2" />
    {panel(0, [66, 148, 0], 'before the landmark')}
    {panel(204, [82, 126, 0], 'after the landmark')}
    <Label x={136} y={132} size={13} tone={tone.sensed}>smooth</Label>
    <Label x={356} y={112} size={13} tone={tone.sensed}>unchanged</Label>
    <Label x={272} y={176} anchor="start" size={13} tone={tone.map}>corrected at once</Label>
  </>;
}

export default {
  'empty-and-full': [228, EmptyAndFull],
  'load-distance': [198, LoadDistance],
  'wheel-slip': [212, WheelSlip],
  'lever-arm': [228, LeverArm],
  'joint-coupling': [234, JointCoupling],
  'gravity-versus-angle': [216, GravityVersusAngle],
  'torque-stack': [156, TorqueStack],
  'two-questions': [304, TwoQuestions],
  'torque-request': [204, TorqueRequest],
  windup: [214, Windup],
  'contact-modes': [208, ContactModes],
  'grip-friction': [216, GripFriction],
  locomotion: [274, DifferentialDrive],
  'velocity-heading': [212, VelocityHeading],
  'drive-types': [268, DriveTypes],
  'wheel-odometry': [288, OdometryArc],
  'odometry-errors': [230, OdometryErrors],
  'map-odom-base': [208, MapOdomBase],
};
