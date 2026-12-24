import React from 'react';
import { Arrow, Box, c, Cross, Label, Tag, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { armJacobian, dampedJointRates, linkFrame, radians } from '../labs/geometry.js';
import { Arm, armPoints, Axes2, Target, tone, Turn } from './parts.jsx';

function LinkChain() {
  const left = { ox: 62, oy: 172, s: 118 };
  const right = { ox: 262, oy: 172, s: 118 };
  const elbow = armPoints({ ...right, q1: 66, q2: 0 }).elbow;
  return <>
    <Tag y={16} tone={tone.shoulder}>TURN THE SHOULDER</Tag>
    <Tag x={212} y={16} tone={tone.elbow}>TURN THE ELBOW</Tag>
    <line x1="200" x2="200" y1="6" y2="222" stroke={c.grid} strokeWidth="2" />
    <Arm {...left} q1={92} q2={-40} ghost />
    <Arm {...left} q1={48} q2={-40} />
    <Turn cx={62} cy={172} r={44} from={92} to={50} color={tone.shoulder} />
    <Label x={100} y={216} size={13}>both links swing</Label>
    <Arm {...right} q1={66} q2={26} ghost />
    <Arm {...right} q1={66} q2={-62} />
    <Turn cx={elbow[0]} cy={elbow[1]} r={32} from={92} to={6} color={tone.elbow} />
    <Label x={300} y={216} size={13}>only the outer link swings</Label>
    <Label x={250} y={118} anchor="end" size={13}>link 1</Label>
    <Label x={334} y={94} anchor="start" size={13}>link 2</Label>
  </>;
}

function JointToTool() {
  const at = { ox: 232, oy: 168, s: 140 };
  const { tip } = armPoints({ ...at, q1: 60, q2: -45 });
  return <>
    <Box x={8} y={62} w={112} h={76} lines={['Joint settings', 'shoulder 60°', 'elbow −45°']} tone={tone.shoulder} size={13} />
    <Arm {...at} q1={60} q2={-45} />
    <Axes2 x={tip[0]} y={tip[1]} heading={15} length={30} axes={['', '']} color={tone.wanted} />
    <Label x={tip[0] + 4} y={tip[1] + 28} size={13} tone={tone.wanted}>tool pose</Label>
    <Label x={tip[0] + 4} y={tip[1] + 46} size={13} mono>(0.69, 0.62) m</Label>
    <Label x={tip[0] + 4} y={tip[1] + 63} size={13} mono>facing 15°</Label>
    <Arrow x1={124} y1={76} x2={206} y2={76} color={tone.body} width={2.6} />
    <Label x={164} y={60} size={13} tone={tone.body}>forward</Label>
    <Arrow x1={206} y1={124} x2={124} y2={124} color={tone.wanted} width={2.6} dashed="6 4" />
    <Label x={164} y={146} size={13} tone={tone.wanted}>inverse</Label>
    <Label x={62} y={172} size={13} tone={c.muted}>one answer</Label>
    <Label x={62} y={189} size={13} tone={c.muted}>going forward</Label>
  </>;
}

function TwoElbows() {
  const at = { ox: 70, oy: 196, s: 190 };
  const { tip } = armPoints({ ...at, q1: 90, q2: -90 });
  return <>
    <Arm {...at} q1={90} q2={-90} />
    <Arm {...at} q1={22.62} q2={90} ghost base={false} />
    <Target x={tip[0]} y={tip[1]} />
    <Label x={124} y={52} size={13} tone={tone.wanted}>one tool position</Label>
    <Label x={56} y={128} anchor="end" size={13}>elbow</Label>
    <Label x={56} y={145} anchor="end" size={13}>up</Label>
    <Wire d="M188 152H264" tone={tone.world} width={1.4} />
    <Label x={272} y={143} anchor="start" size={13}>elbow down</Label>
    <Label x={272} y={160} anchor="start" size={13}>reaches it too</Label>
    <path d={`M${at.ox - 6} ${at.oy - 190 * 1.0 + 0}A190 190 0 0 1 ${at.ox + 190} ${at.oy}`} fill="none" stroke={tone.sensed} strokeWidth="1.6" strokeDasharray="5 4" />
    <Label x={268} y={206} anchor="start" size={13} tone={tone.sensed}>farthest reach</Label>
  </>;
}

function TwoVectors() {
  const at = { ox: 74, oy: 188, s: 230 };
  const { elbow, tip } = armPoints({ ...at, q1: 90, q2: -90 });
  return <>
    <path d={`M${at.ox} ${at.oy}H320M${at.ox} ${at.oy}V24`} stroke={tone.world} strokeDasharray="4 4" />
    <Label x={330} y={192} size={13} tone={c.muted}>+x</Label>
    <Label x={74} y={16} size={13} tone={c.muted}>+y</Label>
    <Arm {...at} q1={90} q2={-90} width={9} />
    <Label x={83} y={128} anchor="start" size={13} tone={tone.shoulder}>link 1: 90°</Label>
    <Label x={83} y={146} anchor="start" size={13} mono>(0, 0.6) m</Label>
    <Label x={elbow[0] + 12} y={elbow[1] - 16} anchor="start" size={13} tone={tone.elbow}>link 2 at 90° − 90° = 0°</Label>
    <Label x={(elbow[0] + tip[0]) / 2 - 1} y={elbow[1] + 25} size={13} mono>(0.4, 0) m</Label>
    <Wire d={`M${tip[0]} ${tip[1] + 8}V${at.oy}`} tone={tone.world} width={1.4} dash="4 3" />
    <Label x={tip[0] + 14} y={elbow[1] + 5} anchor="start" size={13} tone={tone.body}>tip</Label>
    <Label x={tip[0] + 14} y={elbow[1] + 23} anchor="start" size={13} mono>(0.4, 0.6) m</Label>
  </>;
}

function AddTheAngles() {
  const at = { ox: 60, oy: 184, s: 210 };
  const { elbow, tip } = armPoints({ ...at, q1: 30, q2: 40 });
  const along = [elbow[0] + 88 * Math.cos(radians(30)), elbow[1] - 88 * Math.sin(radians(30))];
  return <>
    <line x1="60" x2="330" y1="184" y2="184" stroke={tone.world} strokeDasharray="4 4" />
    <line x1={elbow[0]} y1={elbow[1]} x2={elbow[0] + 150} y2={elbow[1]} stroke={tone.world} strokeDasharray="4 4" />
    <line x1={elbow[0]} y1={elbow[1]} x2={along[0]} y2={along[1]} stroke={tone.world} strokeWidth="1.8" strokeDasharray="4 4" />
    <Arm {...at} q1={30} q2={40} />
    <Turn cx={60} cy={184} r={56} from={0} to={30} color={tone.shoulder} />
    <Label x={122} y={174} anchor="start" size={13} tone={tone.shoulder}>30° from +x</Label>
    <Turn cx={elbow[0]} cy={elbow[1]} r={40} from={30} to={70} color={tone.elbow} />
    <Label x={elbow[0] + 50} y={elbow[1] - 58} anchor="start" size={13} tone={tone.elbow}>40° from link 1</Label>
    <Turn cx={elbow[0]} cy={elbow[1]} r={64} from={0} to={70} color={tone.body} dash="5 4" />
    <Label x={elbow[0] + 74} y={elbow[1] - 12} anchor="start" size={13} tone={tone.body}>70° from +x</Label>
    <Label x={tip[0] - 12} y={tip[1] - 2} anchor="end" size={13}>link 2</Label>
  </>;
}

const oblique = (ox, oy, s) => ([x, y, z]) => [ox + (x + 0.52 * y) * s, oy - (z + 0.34 * y) * s];

function Frame3({ at, p, axes, size = 0.2, color, names = [] }) {
  const [x, y] = p(at);
  return <g>{axes.map((axis, index) => {
    const [ex, ey] = p(at.map((value, k) => value + axis[k] * size));
    const [lx, ly] = p(at.map((value, k) => value + axis[k] * (size + 0.07)));
    return <g key={index}>
      <Arrow x1={x} y1={y} x2={ex} y2={ey} color={color} width={2.2} dashed={index === 1 ? '3 3' : undefined} head={7} />
      {names[index] && <Label x={lx} y={ly + 4} size={13} tone={color}>{names[index]}</Label>}
    </g>;
  })}<circle cx={x} cy={y} r="3.6" fill={color} /></g>;
}

function SpatialChain() {
  const p = oblique(66, 206, 210);
  const nodes = [[0, 0, 0], [0, 0, 0.5], [0.62, 0.2, 0.72], [1.06, 0.2, 0.36]];
  const line = nodes.map(node => p(node).join(' ')).join('L');
  const unit = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const tilt = [[0.77, 0, -0.64], [0, 1, 0], [0.64, 0, 0.77]];
  return <>
    <path d={'M' + line} fill="none" stroke={tone.body} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round" strokeOpacity=".4" />
    <Frame3 p={p} at={nodes[0]} axes={unit} color={tone.map} names={['x', 'y']} />
    <Label x={52} y={172} anchor="end" size={13} tone={tone.map}>z</Label>
    <Frame3 p={p} at={nodes[1]} axes={unit} color={tone.body} />
    <Frame3 p={p} at={nodes[2]} axes={unit} color={tone.body} />
    <Frame3 p={p} at={nodes[3]} axes={tilt} color={tone.wanted} />
    <Label x={30} y={226} anchor="start" size={13} tone={tone.map}>base</Label>
    <Label x={54} y={136} anchor="end" size={16}>T₀₁</Label>
    <Label x={136} y={66} size={16}>T₁₂</Label>
    <Label x={276} y={74} size={16}>T₂₃</Label>
    <Label x={p(nodes[3])[0] + 2} y={p(nodes[3])[1] + 26} size={13} tone={tone.wanted}>tool</Label>
    <Label x={250} y={218} size={16}>T₀₃ = T₀₁ T₁₂ T₂₃</Label>
  </>;
}

// Looking along the floor: x₁ comes towards the reader and to the right, so a positive twist about it leans z₁ towards the reader and to the left.
function DhFourNumbers() {
  const [theta, alpha] = [radians(40), radians(35)];
  const across = [0.85, 0.32];
  const away = [0.62, -0.36];
  const oldX = [Math.cos(theta) * across[0] - Math.sin(theta) * away[0], Math.cos(theta) * across[1] - Math.sin(theta) * away[1]];
  const [, sideways, upward] = linkFrame(0, 0, 0, alpha).z;
  const lean = [sideways * away[0], sideways * away[1] - upward];
  const move = ([x, y], [dx, dy], size) => [x + dx * size, y + dy * size];
  const foot = [96, 112];
  const next = move(foot, across, 196);
  const seg = (a, b, props) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} {...props} />;
  const thick = { strokeWidth: 8, strokeOpacity: 0.28, strokeLinecap: 'round' };
  const thin = { stroke: tone.world, strokeWidth: 1.8, strokeDasharray: '5 4' };
  const arc = (from, a, b, size) => {
    const middle = move(from, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], size * 1.12);
    return `M${move(from, a, size).join(' ')}Q${middle.join(' ')} ${move(from, b, size).join(' ')}`;
  };
  const arcEnd = (from, a, b, size, color) => {
    const [ex, ey] = move(from, b, size);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return <Arrow x1={ex - (b[0] - a[0]) / length * 9} y1={ey - (b[1] - a[1]) / length * 9} x2={ex} y2={ey} color={color} width={0.1} head={9} />;
  };
  return <>
    {seg([96, 204], [96, 24], { stroke: tone.shoulder, ...thick })}
    {seg(move(next, lean, -26), move(next, lean, 128), { stroke: tone.elbow, ...thick })}
    <Label x={110} y={30} anchor="start" size={13} tone={tone.shoulder}>joint axis z₀</Label>
    <Label x={move(next, lean, 128)[0]} y={move(next, lean, 128)[1] - 12} size={13} tone={tone.elbow}>next axis z₁</Label>
    <Arrow x1={96} y1={196} x2={96} y2={114} color={tone.wanted} width={3.4} />
    <Label x={82} y={160} anchor="end" size={13} tone={tone.wanted}>d: slide up</Label>
    {seg(foot, move(foot, oldX, 116), thin)}
    <path d={arc(foot, oldX, across, 88)} fill="none" stroke={tone.wanted} strokeWidth="2.4" />{arcEnd(foot, oldX, across, 88, tone.wanted)}
    <Label x={move(foot, oldX, 116)[0] + 8} y={move(foot, oldX, 116)[1] + 14} anchor="start" size={13} tone={c.muted}>x₀</Label>
    <Label x={166} y={176} anchor="start" size={13} tone={tone.wanted}>θ: turn</Label>
    <Label x={166} y={193} anchor="start" size={13} tone={tone.wanted}>about z₀</Label>
    <Arrow x1={foot[0]} y1={foot[1]} x2={next[0]} y2={next[1]} color={tone.body} width={3.4} />
    <Label x={154} y={102} size={13} tone={tone.body}>a: go across</Label>
    {seg(next, move(next, across, 34), { ...thin, stroke: tone.body })}
    <Label x={move(next, across, 46)[0]} y={move(next, across, 46)[1] + 5} size={13} tone={tone.body}>x₁</Label>
    {seg(next, move(next, [0, -1], 92), thin)}
    <path d={arc(next, [0, -1], lean, 72)} fill="none" stroke={tone.body} strokeWidth="2.4" />{arcEnd(next, [0, -1], lean, 72, tone.body)}
    <Label x={276} y={112} anchor="start" size={13} tone={tone.body}>α: twist</Label>
    <Label x={276} y={129} anchor="start" size={13} tone={tone.body}>about x₁</Label>
  </>;
}

function DhPlanarRows() {
  const at = { ox: 214, oy: 178, s: 210 };
  const { elbow, tip } = armPoints({ ...at, q1: 90, q2: -90 });
  return <>
    <Arm {...at} q1={90} q2={-90} />
    <Axes2 x={at.ox} y={at.oy} length={40} color={tone.map} axes={['x₀', '']} />
    <Axes2 x={elbow[0]} y={elbow[1]} heading={90} length={34} color={tone.shoulder} axes={['x₁', '']} />
    <Axes2 x={tip[0]} y={tip[1]} heading={0} length={34} color={tone.elbow} axes={['x₂', '']} />
    <Box x={8} y={26} w={150} h={62} lines={['Row 1', 'turn θ = +90°', 'then go a = 0.6 m']} size={13} tone={tone.shoulder} />
    <Box x={8} y={104} w={150} h={62} lines={['Row 2', 'turn θ = −90°', 'then go a = 0.4 m']} size={13} tone={tone.elbow} />
    <Label x={tip[0] + 10} y={tip[1] + 28} size={13} mono>(0.4, 0.6) m</Label>
    <Label x={300} y={150} size={13} tone={c.muted}>d = 0 and α = 0:</Label>
    <Label x={300} y={167} size={13} tone={c.muted}>the arm stays flat</Label>
  </>;
}

function DhOrder() {
  const panel = (ox, points, end, ok) => {
    const p = oblique(ox, 164, 116);
    return <g>
      {[[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((axis, index) => {
        const [ex, ey] = p(axis.map(value => value * 0.86));
        return <g key={index}>
          <line x1={ox} y1="164" x2={ex} y2={ey} stroke={tone.world} strokeWidth="1.6" strokeDasharray="3 3" />
          <Label x={ex + [9, 9, 0][index]} y={ey + [4, 0, -6][index]} size={13} tone={c.muted}>{'xyz'[index]}</Label>
        </g>;
      })}
      {points.slice(1).map((point, index) => <Arrow key={index} x1={p(points[index])[0]} y1={p(points[index])[1]} x2={p(point)[0]} y2={p(point)[1]}
        color={[tone.body, tone.wanted][index]} width={3} />)}
      <circle cx={p(end)[0]} cy={p(end)[1]} r="6" fill={ok ? tone.sensed : tone.fault} stroke={c.plot} strokeWidth="2" />
    </g>;
  };
  return <>
    <Tag y={16} tone={tone.sensed}>STANDARD ORDER</Tag>
    <Tag x={212} y={16} tone={tone.fault}>TERMS SWAPPED</Tag>
    <line x1="200" x2="200" y1="6" y2="226" stroke={c.grid} strokeWidth="2" />
    {panel(44, [[0, 0, 0], [0, 0.6, 0], [0, 0.6, 0.2]], [0, 0.6, 0.2], true)}
    {panel(264, [[0, 0, 0], [0.6, 0, 0], [0.6, -0.2, 0]], [0.6, -0.2, 0], false)}
    <Label x={100} y={212} size={13} mono>(0, 0.6, 0.2) m</Label>
    <Label x={300} y={212} size={13} mono>(0.6, −0.2, 0) m</Label>
  </>;
}

function DistanceTest() {
  const px = value => 28 + value * 290;
  return <>
    <path d={`M${px(0)} 98H${px(0.2)}M${px(1)} 98H${px(1.22)}`} stroke={tone.world} strokeWidth="2.4" />
    <rect x={px(0.2)} y="82" width={px(1) - px(0.2)} height="32" fill={tone.sensed} fillOpacity=".2" stroke={tone.sensed} strokeWidth="1.8" />
    <Label x={px(0.46)} y={103} size={13} tone={tone.sensed}>within reach</Label>
    {[[0, '0'], [0.2, '0.2'], [1, '1.0']].map(([value, text]) => <g key={text}>
      <line x1={px(value)} x2={px(value)} y1="92" y2="122" stroke={tone.world} strokeWidth="2" />
      <Label x={px(value)} y={138} size={13} mono>{text}</Label>
    </g>)}
    <Label x={px(0.6)} y={158} size={13} tone={c.muted}>distance from shoulder to target (m)</Label>
    {[[0.1, '0.10', 'too close', false], [0.721, '0.72', 'two elbows', true], [1.1, '1.10', 'too far', false]].map(([value, text, note, ok]) => <g key={text}>
      <Label x={px(value)} y={26} size={13} mono>{text}</Label>
      <Label x={px(value)} y={43} size={13} tone={ok ? tone.sensed : tone.fault}>{note}</Label>
      <line x1={px(value)} x2={px(value)} y1="50" y2="80" stroke={ok ? tone.sensed : tone.fault} strokeWidth="1.8" />
      {ok ? <Tick x={px(value)} y={98} /> : <Cross x={px(value)} y={98} size={5} />}
    </g>)}
  </>;
}

function ElbowTriangle() {
  const at = { ox: 90, oy: 196, s: 220 };
  const up = armPoints({ ...at, q1: 90, q2: -90 });
  const down = armPoints({ ...at, q1: 22.62, q2: 90 });
  return <>
    <line x1={at.ox} y1={at.oy} x2={up.tip[0]} y2={up.tip[1]} stroke={tone.wanted} strokeWidth="2.2" strokeDasharray="6 4" />
    <Arm {...at} q1={90} q2={-90} />
    <Arm {...at} q1={22.62} q2={90} ghost base={false} />
    <Target x={up.tip[0]} y={up.tip[1]} />
    <path d={`M${up.elbow[0]} ${up.elbow[1] + 18}h18v-18`} fill="none" stroke={tone.elbow} strokeWidth="2" />
    <Label x={78} y={134} anchor="end" size={13} mono>0.6</Label>
    <Label x={134} y={50} size={13} mono>0.4</Label>
    <Label x={152} y={134} anchor="start" size={13} mono tone={tone.wanted}>0.72</Label>
    <Label x={up.tip[0] + 18} y={up.tip[1] + 5} anchor="start" size={13} tone={tone.wanted}>target (0.4, 0.6) m</Label>
    <Label x={214} y={98} anchor="start" size={13}>solid: shoulder 90°,</Label>
    <Label x={214} y={115} anchor="start" size={13}>elbow −90°</Label>
    <Label x={down.elbow[0] + 14} y={down.elbow[1] + 12} anchor="start" size={13}>faint: shoulder 22.6°,</Label>
    <Label x={down.elbow[0] + 14} y={down.elbow[1] + 29} anchor="start" size={13}>elbow +90°</Label>
  </>;
}

function BranchCollision() {
  const at = { ox: 82, oy: 176, s: 210 };
  const { tip, elbow } = armPoints({ ...at, q1: 22.62, q2: 90 });
  const free = armPoints({ ...at, q1: 90, q2: -90 });
  return <>
    <rect x="168" y="112" width="112" height="22" rx="3" fill={tone.world} fillOpacity=".4" stroke={tone.world} strokeWidth="2" />
    <Label x={296} y={128} anchor="start" size={13}>tray</Label>
    <Arm {...at} q1={90} q2={-90} />
    <Arm {...at} q1={22.62} q2={90} base={false} color={tone.fault} ghost />
    <Cross x={(elbow[0] + tip[0]) / 2 + 10} y={123} size={9} />
    <Target x={tip[0]} y={tip[1]} />
    <Label x={tip[0] + 18} y={tip[1] + 4} anchor="start" size={13} tone={tone.wanted}>tip is right both ways</Label>
    <Label x={free.elbow[0] - 12} y={92} anchor="end" size={13} tone={tone.sensed}>clear:</Label>
    <Label x={free.elbow[0] - 12} y={109} anchor="end" size={13} tone={tone.sensed}>keep</Label>
    <Label x={elbow[0] + 14} y={elbow[1] + 22} anchor="start" size={13} tone={tone.fault}>link hits the tray: reject</Label>
  </>;
}

function ShortSwing() {
  const at = { ox: 60, oy: 168, s: 220 };
  const { elbow } = armPoints({ ...at, q1: 0, q2: 90 });
  const r = 88;
  return <>
    <Turn cx={elbow[0]} cy={elbow[1]} r={r} from={40} to={158} color={tone.world} dash="5 4" width={1.8} />
    <Arm {...at} q1={0} q2={118} ghost />
    <Arm {...at} q1={0} q2={90} base={false} />
    <Arrow x1={elbow[0]} y1={elbow[1] - r} x2={elbow[0] - 92} y2={elbow[1] - r} color={tone.elbow} width={3.4} />
    <Label x={elbow[0] - 46} y={elbow[1] - r - 14} size={13} tone={tone.elbow}>sets off this way</Label>
    <Label x={112} y={98} anchor="end" size={13}>a moment later,</Label>
    <Label x={112} y={115} anchor="end" size={13}>on the circle</Label>
    <Label x={elbow[0] + 76} y={elbow[1] - 66} anchor="start" size={13} tone={c.muted}>circle around</Label>
    <Label x={elbow[0] + 76} y={elbow[1] - 49} anchor="start" size={13} tone={c.muted}>the elbow</Label>
    <Label x={elbow[0] + 14} y={elbow[1] + 24} size={13}>elbow</Label>
  </>;
}

function velocityArrows(at, q1, q2, scale) {
  const { tip } = armPoints({ ...at, q1, q2 });
  const { matrix } = armJacobian([radians(q1), radians(q2)]);
  return { tip, ends: [0, 1].map(column => [tip[0] + matrix[0][column] * scale, tip[1] - matrix[1][column] * scale]) };
}

function JointContributions() {
  const at = { ox: 130, oy: 190, s: 210 };
  const { tip, ends } = velocityArrows(at, 0, 90, 150);
  const sum = [ends[0][0] + ends[1][0] - tip[0], ends[0][1] + ends[1][1] - tip[1]];
  return <>
    <Arm {...at} q1={0} q2={90} />
    <Arrow x1={tip[0]} y1={tip[1]} x2={ends[0][0]} y2={ends[0][1]} color={tone.shoulder} width={3} />
    <Arrow x1={tip[0]} y1={tip[1]} x2={ends[1][0]} y2={ends[1][1]} color={tone.elbow} width={3} dashed="5 4" />
    <Arrow x1={tip[0]} y1={tip[1]} x2={sum[0]} y2={sum[1]} color={tone.body} width={3.6} />
    <path d={`M${ends[0].join(' ')}L${sum.join(' ')}L${ends[1].join(' ')}`} fill="none" stroke={tone.world} strokeDasharray="3 4" strokeWidth="1.6" />
    <Label x={ends[0][0] + 14} y={ends[0][1] + 10} anchor="start" size={13} tone={tone.shoulder}>shoulder alone</Label>
    <Label x={ends[1][0] + 2} y={ends[1][1] + 22} size={13} tone={tone.elbow}>elbow alone</Label>
    <Label x={sum[0] - 10} y={sum[1] + 6} anchor="end" size={13} tone={tone.body}>both together</Label>
    <Label x={tip[0] + 16} y={tip[1] + 8} anchor="start" size={13}>tool</Label>
  </>;
}

function StraightArm() {
  const at = { ox: 60, oy: 128, s: 230 };
  const { tip, ends } = velocityArrows(at, 0, 0, 88);
  return <>
    <Arm {...at} q1={0} q2={0} />
    <Arrow x1={tip[0] - 7} y1={tip[1]} x2={ends[0][0] - 7} y2={ends[0][1]} color={tone.shoulder} width={3} />
    <Arrow x1={tip[0] + 7} y1={tip[1]} x2={ends[1][0] + 7} y2={ends[1][1]} color={tone.elbow} width={3} dashed="5 4" />
    <Label x={tip[0] - 18} y={ends[0][1] + 16} anchor="end" size={13} tone={tone.shoulder}>shoulder alone</Label>
    <Label x={tip[0] + 18} y={ends[1][1] + 8} anchor="start" size={13} tone={tone.elbow}>elbow alone</Label>
    <Arrow x1={tip[0] - 14} y1={tip[1] + 34} x2={tip[0] - 86} y2={tip[1] + 34} color={tone.fault} dashed="4 4" />
    <Cross x={tip[0] - 48} y={tip[1] + 34} />
    <Label x={tip[0] - 48} y={tip[1] + 60} size={13} tone={tone.fault}>no way to start inwards</Label>
  </>;
}

function ElbowNudge() {
  const px = value => 330 + value * 2300;
  const py = value => 76 - value * 2300;
  const arc = samples(angle => angle, 0, 0.34, 24).map(([angle]) => [-0.4 * Math.sin(angle), 0.4 * Math.cos(angle) - 0.4]);
  const end = [-0.4 * Math.sin(0.3), 0.4 * Math.cos(0.3) - 0.4];
  return <>
    <Tag y={16}>TIP MAGNIFIED · ELBOW TURNS 0.3 RAD</Tag>
    <Curve points={arc} px={px} py={py} tone={tone.body} width={3.2} />
    <Arrow x1={px(0)} y1={py(0)} x2={px(-0.12)} y2={py(0)} color={tone.elbow} width={3} dashed="6 4" />
    <circle cx={px(0)} cy={py(0)} r="6" fill={c.ink} />
    <circle cx={px(end[0])} cy={py(end[1])} r="6" fill={tone.body} />
    <Label x={px(0)} y={py(0) - 14} size={13}>start</Label>
    <Label x={164} y={58} size={13} tone={tone.elbow}>column × 0.3 = 0.120 m straight left</Label>
    <Label x={px(end[0]) + 14} y={py(end[1]) + 26} anchor="start" size={13} tone={tone.body}>real path: 0.118 m left, 0.018 m down</Label>
    <Arrow x1={px(end[0]) - 8} y1={py(0) + 4} x2={px(end[0]) - 8} y2={py(end[1])} color={tone.fault} width={1.6} head={6} doubleEnded />
    <Label x={px(end[0]) - 14} y={py(-0.009) + 5} anchor="end" size={13} tone={tone.fault}>gap</Label>
    <Label x={200} y={178} size={13} tone={c.muted}>at 0.01 rad the gap shrinks to 0.00002 m</Label>
  </>;
}

function LostDirection() {
  return <>
    {[[90, 16, '0.24'], [30, 148, '0.12'], [0, 280, '0']].map(([elbow, ox, det]) => {
      const at = { ox: ox + 14, oy: 150, s: 76 };
      const { tip } = armPoints({ ...at, q1: 0, q2: elbow });
      const { matrix } = armJacobian([0, radians(elbow)]);
      const loop = Array.from({ length: 49 }, (_, index) => {
        const angle = index * Math.PI / 24;
        const [a, b] = [Math.cos(angle), Math.sin(angle)];
        return [tip[0] + (matrix[0][0] * a + matrix[0][1] * b) * 46, tip[1] - (matrix[1][0] * a + matrix[1][1] * b) * 46];
      });
      return <g key={elbow}>
        <path d={'M' + loop.map(point => point.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'} fill={tone.sensed} fillOpacity=".18" stroke={tone.sensed} strokeWidth={elbow ? 2 : 4} />
        <Arm {...at} q1={0} q2={elbow} width={6} />
        <Label x={ox + 52} y={20} size={13}>elbow {elbow}°</Label>
        <Label x={ox + 52} y={196} size={13} mono tone={elbow ? c.ink : tone.fault}>{det} m²/rad²</Label>
      </g>;
    })}
    <Label x={200} y={220} size={13} tone={tone.sensed}>shaded: tip speeds the joints can produce</Label>
  </>;
}

function TipForce() {
  const at = { ox: 96, oy: 176, s: 220 };
  const { elbow, tip } = armPoints({ ...at, q1: 0, q2: 90 });
  return <>
    <line x1={at.ox} y1={at.oy} x2={tip[0] + 84} y2={tip[1] - 56} stroke={tone.wanted} strokeWidth="1.6" strokeDasharray="5 4" />
    <Arm {...at} q1={0} q2={90} />
    <Arrow x1={tip[0]} y1={tip[1]} x2={tip[0] + 72} y2={tip[1] - 48} color={tone.wanted} width={3.6} />
    <Label x={tip[0] + 82} y={tip[1] - 34} anchor="start" size={13} tone={tone.wanted}>push</Label>
    <Label x={tip[0] + 82} y={tip[1] - 17} anchor="start" size={13} mono>(3, 2) N</Label>
    <Label x={96} y={114} size={13} tone={tone.shoulder}>force line passes</Label>
    <Label x={96} y={131} size={13} tone={tone.shoulder}>through: 0 N·m</Label>
    <Turn cx={elbow[0]} cy={elbow[1]} r={34} from={40} to={-70} color={tone.elbow} width={2.8} />
    <Label x={elbow[0] + 44} y={elbow[1] - 8} anchor="start" size={13} tone={tone.elbow}>1.2 N·m clockwise</Label>
    <Label x={elbow[0] - 10} y={132} anchor="end" size={13} mono>0.4 m</Label>
  </>;
}

const peakRate = (elbow, damping) => Math.max(...dampedJointRates([0, radians(elbow)], [-0.1, 0], damping).map(Math.abs));

function DampedRates() {
  return <FigurePlot x={44} y={42} w={336} h={130} xDomain={[0, 90]} yDomain={[0, 4]} xTicks={[0, 30, 60, 90]} yTicks={[0, 1, 2, 3, 4]}
    yLabel="Faster joint (rad/s) for 0.1 m/s inwards" xLabel="Elbow angle (°), straight at 0">
    {(px, py) => <>
      <Curve points={samples(angle => peakRate(angle, 0), 6, 90)} px={px} py={py} tone={tone.fault} />
      <Curve points={samples(angle => peakRate(angle, 0.1), 0.01, 90)} px={px} py={py} tone={tone.sensed} width={3} dash="7 4" />
      <Label x={px(12)} y={py(2.6)} anchor="start" size={13} tone={tone.fault}>plain inverse: runs away</Label>
      <Label x={px(26)} y={py(1.15)} anchor="start" size={13} tone={tone.sensed}>damped: stays bounded</Label>
    </>}
  </FigurePlot>;
}

export default {
  'a-robot-arm-as-a-chain': [226, LinkChain],
  'joint-to-tool': [200, JointToTool],
  'two-elbows': [224, TwoElbows],
  'fk-two-vectors': [212, TwoVectors],
  'fk-add-angles': [212, AddTheAngles],
  'spatial-chain': [234, SpatialChain],
  'dh-four-numbers': [222, DhFourNumbers],
  'dh-planar-rows': [206, DhPlanarRows],
  'dh-order': [230, DhOrder],
  'ik-distance': [170, DistanceTest],
  'ik-triangle': [222, ElbowTriangle],
  'ik-collision': [204, BranchCollision],
  'short-swing': [206, ShortSwing],
  'joint-contributions': [216, JointContributions],
  'straight-arm': [200, StraightArm],
  'elbow-nudge': [192, ElbowNudge],
  'lost-direction': [232, LostDirection],
  'tip-force': [214, TipForce],
  'damped-rates': [216, DampedRates],
};
