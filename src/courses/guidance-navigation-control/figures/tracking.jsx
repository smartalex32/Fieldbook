import React from 'react';
import { inspectionReplay } from '../implementation/cart.js';
import { aisle, pursueAisle } from '../labs/plants.js';
import { Arrow, Axes2, Box, c, Curve, FigurePlot, Label, RoverTop, Route, samples, Tag, Target, Tick, tone, Turn, Wire } from './parts.jsx';

const lane = 'M20 158C110 158 120 70 206 70S310 130 384 92';
const bezier = (p, t) => p[0].map((_, k) => (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t * t * p[2][k] + t ** 3 * p[3][k]);
const laneAt = u => u < 0.5 ? bezier([[20, 158], [110, 158], [120, 70], [206, 70]], u * 2) : bezier([[206, 70], [292, 70], [310, 130], [384, 92]], u * 2 - 1);

function SamePath() {
  const row = (dy, times, name, color) => <g transform={`translate(0 ${dy})`}>
    <path d={lane} fill="none" stroke={tone.wanted} strokeWidth="3" />
    {times.map(([u, text]) => { const [x, y] = laneAt(u); return <g key={text}><circle cx={x} cy={y} r="7" fill={c.plot} stroke={color} strokeWidth="3" /><Label x={x} y={y - 15} size={13} mono>{text}</Label></g>; })}
    <Label x={20} y={76} anchor="start" size={13} tone={color}>{name}</Label>
  </g>;
  return <>{row(-34, [[0.02, '0 s'], [0.34, '2 s'], [0.66, '4 s'], [0.97, '6 s']], 'quick walk', tone.body)}{row(92, [[0.02, '0 s'], [0.18, '2 s'], [0.34, '4 s'], [0.5, '6 s']], 'slow walk', tone.second)}</>;
}

function LateOnPath() {
  const [a, b] = [laneAt(0.36), laneAt(0.7)];
  return <g transform="translate(0 -24)">
    <path d={lane} fill="none" stroke={tone.wanted} strokeWidth="3" />
    <RoverTop x={a[0]} y={a[1]} heading={44} /><Target x={b[0]} y={b[1]} r={8} />
    <Label x={a[0] - 26} y={a[1] - 22} anchor="end" size={13}>cart at 5 s</Label>
    <Label x={b[0] + 10} y={b[1] - 24} size={13} tone={tone.wanted}>timetable at 5 s</Label>
    <path d={Array.from({ length: 21 }, (_, i) => laneAt(0.42 + 0.26 * i / 20)).map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1] + 16}`).join('')} fill="none" stroke={tone.fault} strokeWidth="2.6" strokeDasharray="6 4" />
    <Label x={226} y={124} size={13} tone={tone.fault}>behind by this much</Label>
    <Label x={200} y={200} size={13} tone={c.muted}>no sideways error, but still late</Label>
  </g>;
}

function WheelLoop() {
  return <>
    <Box x={8} y={14} w={108} h={48} lines={['Route', 'and timetable']} tone={tone.wanted} />
    <Box x={150} y={14} w={104} h={48} lines={['Tracking', 'speed and turn']} tone={tone.wanted} strong />
    <Box x={288} y={14} w={104} h={48} lines={['Wheel limits', 'what is allowed']} tone={tone.limit} size={13} />
    <Arrow x1={118} y1={38} x2={146} y2={38} color={tone.wanted} /><Arrow x1={256} y1={38} x2={284} y2={38} color={tone.wanted} />
    <Arrow x1={340} y1={64} x2={340} y2={118} color={tone.body} width={2.6} />
    <RoverTop x={336} y={150} scale={1.3} heading={12} />
    <Label x={330} y={96} anchor="end" size={13} tone={tone.body}>left and right</Label><Label x={330} y={113} anchor="end" size={13} tone={tone.body}>wheel speeds</Label>
    <Box x={150} y={128} w={104} h={46} lines={['Estimate', 'where, how fast']} tone={tone.sensed} size={13} />
    <Arrow x1={302} y1={150} x2={258} y2={150} color={tone.sensed} /><Arrow x1={202} y1={126} x2={202} y2={66} color={tone.sensed} />
  </>;
}

function CrossTrack() {
  const heading = 20;
  return <>
    <Arrow x1={14} y1={150} x2={392} y2={150} color={tone.wanted} width={3} />
    <Label x={30} y={172} anchor="start" size={13} tone={tone.wanted}>path</Label>
    <line x1="190" x2="376" y1="80" y2="80" stroke={tone.world} strokeWidth="1.6" strokeDasharray="5 4" />
    <RoverTop x={190} y={80} heading={heading} scale={1.35} />
    <Arrow x1={190} y1={80} x2={322} y2={80 - 132 * Math.tan(heading * Math.PI / 180)} color={tone.body} width={2.4} />
    <Turn cx={190} cy={80} r={104} from={0} to={heading} color={tone.fault} />
    <Label x={304} y={68} anchor="start" size={13} tone={tone.fault}>heading error:</Label><Label x={304} y={100} anchor="start" size={13} tone={tone.fault}>pointing away</Label>
    <Arrow x1={190} y1={148} x2={190} y2={92} color={tone.second} width={2.6} doubleEnded />
    <Label x={180} y={118} anchor="end" size={13} tone={tone.second}>cross-track error:</Label><Label x={180} y={136} anchor="end" size={13} tone={tone.second}>how far to the side</Label>
  </>;
}

function Lookahead() {
  // 140 units per metre: axle at (56, 170), goal 2.0 m forward and 0.5 m left. Turning radius is 4.25 m.
  const [ox, oy, s] = [56, 164, 140];
  const goal = [ox + 2 * s, oy - 0.5 * s];
  const arc = samples(a => a, 0, Math.asin(2 / 4.25)).map(([a]) => [ox + 4.25 * s * Math.sin(a), oy - 4.25 * s * (1 - Math.cos(a))]);
  return <>
    <path d={`M8 96C100 88 170 88 ${goal[0]} ${goal[1]}Q366 96 394 101`} fill="none" stroke={tone.wanted} strokeWidth="3" />
    <Label x={20} y={82} anchor="start" size={13} tone={tone.wanted}>path</Label>
    <line x1={ox} x2={goal[0]} y1={oy} y2={oy} stroke={tone.world} strokeWidth="1.8" strokeDasharray="5 4" /><line x1={goal[0]} x2={goal[0]} y1={oy} y2={goal[1]} stroke={tone.world} strokeWidth="1.8" strokeDasharray="5 4" />
    <line x1={ox} y1={oy} x2={goal[0]} y2={goal[1]} stroke={tone.sensed} strokeWidth="2.2" strokeDasharray="8 4" />
    <path d={'M' + arc.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={tone.body} strokeWidth="3.4" />
    <RoverTop x={ox} y={oy} scale={1.2} /><Target x={goal[0]} y={goal[1]} r={7} />
    <Label x={goal[0]} y={goal[1] - 20} size={13} tone={tone.wanted}>lookahead point</Label>
    <Label x={196} y={oy + 20} size={13} mono>2.0 m forward</Label>
    <Label x={goal[0] + 8} y={oy - 26} anchor="start" size={13} mono>0.5 m</Label><Label x={goal[0] + 8} y={oy - 9} anchor="start" size={13} mono>left</Label>
    <Label x={176} y={112} size={13} tone={tone.sensed}>straight line ℓ</Label>
    <Label x={260} y={152} size={13} tone={tone.body}>arc it drives</Label>
  </>;
}

function CutOrSwing() {
  const panel = (x, title, lookahead, note, color) => { const at = ([a, b]) => [x + 10 + a * 35, 168 - b * 35]; const run = pursueAisle({ lookahead, speed: 0.6, yawLimit: 0.6, offset: 0 }); return <g>
    <Tag x={x} y={18}>{title}</Tag>
    <path d={'M' + aisle.map(p => at(p).join(' ')).join('L')} fill="none" stroke={tone.wanted} strokeWidth="3" strokeDasharray="7 5" />
    <path d={'M' + run.map(p => at([p.x, p.y]).map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={color} strokeWidth="3.2" />
    <Label x={x + 88} y={204} size={13} tone={color}>{note}</Label>
  </g>; };
  return <>{panel(8, 'LOOKS 0.4 m AHEAD', 0.4, 'turns late, swings wide', tone.fault)}{panel(212, 'LOOKS 1.8 m AHEAD', 1.8, 'turns early, cuts in', tone.body)}
    <Label x={200} y={228} size={13} tone={c.muted}>0.6 m/s, with a turn limit of 0.6 rad/s</Label></>;
}

function TimedError() {
  return <>
    <path d="M10 146H390" stroke={tone.wanted} strokeWidth="3" />
    <RoverTop x={150} y={102} heading={0} scale={1.3} /><RoverTop x={286} y={146} ghost color={tone.wanted} scale={1.3} />
    <Arrow x1={150} y1={102} x2={286} y2={102} color={tone.fault} width={2.6} /><Arrow x1={286} y1={102} x2={286} y2={142} color={tone.second} width={2.6} />
    <Label x={226} y={90} size={13} tone={tone.fault}>forward error</Label><Label x={296} y={118} anchor="start" size={13} tone={tone.second}>sideways error</Label>
    <Label x={140} y={62} size={13}>estimate at 5.0 s</Label>
    <Label x={286} y={190} size={13} tone={tone.wanted}>reference at 5.0 s</Label>
    <Tag y={20}>BOTH AT THE SAME CLOCK TIME</Tag>
  </>;
}

function SpeedCorrection() {
  const row = (y, title, cart, error, result, color) => { const at = v => 200 + v * 420; return <g>
    <Tag y={y - 40}>{title}</Tag>
    <line x1="14" x2="386" y1={y} y2={y} stroke={tone.wanted} strokeWidth="2.6" />
    <RoverTop x={at(cart)} y={y} scale={0.95} /><Target x={200} y={y} r={6} />
    <Label x={200} y={y + 34} size={13} mono>{`0.5 + 2 × (${error}) = ${result} m/s`}</Label>
    <Label x={at(cart) + (cart > 0 ? 38 : -30)} y={y - 12} anchor={cart > 0 ? 'start' : 'end'} size={13} tone={color}>{cart > 0 ? 'so slow down' : 'so speed up'}</Label>
  </g>; };
  return <>{row(58, 'CART 0.15 m AHEAD OF ITS TIMETABLE', 0.15, '−0.15', '0.20', tone.fault)}{row(156, 'CART 0.15 m BEHIND ITS TIMETABLE', -0.15, '+0.15', '0.80', tone.body)}</>;
}

function HeadingWrap() {
  const [cx, cy, r] = [96, 118, 62];
  const at = (angle, size = r) => [cx + size * Math.cos(angle * Math.PI / 180), cy - size * Math.sin(angle * Math.PI / 180)];
  // Drawn at 165° and −165° so that the two directions can be told apart. The text uses 179° and −179°.
  const dial = (x, title, from, to, note, amount, color) => <g transform={`translate(${x} 0)`}>
    <Tag y={18} tone={color}>{title}</Tag>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={tone.world} strokeWidth="1.4" />
    <Arrow x1={cx} y1={cy} x2={at(165)[0]} y2={at(165)[1]} color={tone.body} width={3} />
    <Arrow x1={cx} y1={cy} x2={at(195)[0]} y2={at(195)[1]} color={tone.wanted} width={3} dashed="6 4" />
    <Turn cx={cx} cy={cy} r={from < to ? r + 11 : r - 26} from={from} to={to} color={color} width={3} />
    <Label x={cx} y={214} size={13} tone={color}>{note}</Label><Label x={cx} y={232} size={13} mono tone={color}>{amount}</Label>
  </g>;
  return <>
    {dial(0, 'PLAIN SUBTRACTION', 165, -165, 'almost a whole turn', '−165 − 165 = −330°', tone.fault)}
    {dial(204, 'REDUCED TO ±180°', 165, 195, 'the short way', '−330 + 360 = 30°', tone.sensed)}
    <Label x={8} y={256} anchor="start" size={13} tone={tone.body}>solid: facing 165°</Label>
    <Label x={392} y={256} anchor="end" size={13} tone={tone.wanted}>dashed: wanted −165°</Label>
  </>;
}

function ScaledWheels() {
  const panel = (x, title, left, right, note, color, forward, yaw) => { const s = 100; const radius = forward / yaw; const arc = samples(a => a, 0, 0.85, 20).map(([a]) => [x + 60 + radius * 118 * (Math.cos(a) - 1), 118 - radius * 118 * Math.sin(a)]); return <g>
    <Label x={x + 58} y={18} size={13} tone={color}>{title}</Label>
    <path d={'M' + arc.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={color} strokeWidth="2.6" strokeDasharray="6 4" />
    <RoverTop x={x + 60} y={128} heading={90} />
    <rect x={x + 22} y={190 - left * s * 0.5} width="18" height={left * s * 0.5} fill={color} fillOpacity=".55" /><rect x={x + 78} y={190 - right * s * 0.5} width="18" height={right * s * 0.5} fill={color} fillOpacity=".55" />
    <line x1={x + 10} x2={x + 108} y1={190 - 30} y2={190 - 30} stroke={tone.limit} strokeWidth="2" strokeDasharray="4 3" />
    <line x1={x + 10} x2={x + 108} y1="190" y2="190" stroke={tone.world} strokeWidth="1.6" />
    <Label x={x + 31} y={208} size={13} mono>{left.toFixed(1)}</Label><Label x={x + 87} y={208} size={13} mono>{right.toFixed(1)}</Label>
    <Label x={x + 58} y={230} size={13}>{note}</Label>
  </g>; };
  return <>
    {panel(8, 'asked for', 0.4, 0.8, 'over the limit', tone.wanted, 0.6, 1)}
    {panel(140, 'both × 0.75', 0.3, 0.6, 'same curve, slower', tone.sensed, 0.45, 0.75)}
    {panel(272, 'one cut off', 0.4, 0.6, 'a wider curve', tone.fault, 0.5, 0.5)}
  </>;
}

const replay = inspectionReplay();
const withoutMarkers = inspectionReplay({ useFixes: false });

function ClaimBand() {
  const miss = run => run.trace.map(row => [row.time, row.reference - row.position]);
  const quiet = (px, y, h) => <rect x={px(4)} y={y} width={px(8) - px(4)} height={h} fill={tone.limit} fillOpacity=".12" />;
  return <>
    <FigurePlot x={48} y={32} w={332} h={84} xDomain={[0, 14]} yDomain={[0, 4.5]} yTicks={[0, 2, 4]} yLabel="Position (m)">{(px, py) => <>
      {quiet(px, 32, 84)}
      <Curve points={replay.trace.map(r => [r.time, r.reference])} px={px} py={py} tone={tone.wanted} dash="6 4" />
      <Curve points={replay.trace.map(r => [r.time, r.position])} px={px} py={py} width={3} />
      <Label x={px(6)} y={25} size={13} tone={tone.limit}>no markers</Label>
      <Label x={px(5.6)} y={py(1.45)} anchor="start" size={13} tone={tone.wanted}>dashed: the reference</Label>
      <Label x={px(5.6)} y={py(0.4)} anchor="start" size={13} tone={tone.body}>solid: the simulated cart</Label>
    </>}</FigurePlot>
    <FigurePlot x={48} y={154} w={332} h={128} xDomain={[0, 14]} yDomain={[-0.3, 0.52]} xTicks={[0, 4, 8, 14]} yTicks={[[-0.1, '−0.1'], [0.1, '0.1'], [0.5, '0.5']]} yLabel="How far behind the reference (m)" xLabel="Time (s)">{(px, py) => <>
      {quiet(px, 154, 128)}
      <rect x={px(0)} y={py(0.1)} width={px(14) - px(0)} height={py(-0.1) - py(0.1)} fill={tone.sensed} fillOpacity=".24" />
      <Curve points={miss(withoutMarkers)} px={px} py={py} tone={tone.fault} width={2.4} dash="7 4" />
      <Curve points={miss(replay)} px={px} py={py} width={3} />
      <circle cx={px(14)} cy={py(withoutMarkers.metrics.finalError)} r="5" fill={tone.fault} /><circle cx={px(14)} cy={py(replay.metrics.finalError)} r="5" fill={tone.body} />
      <Label x={px(9.6)} y={py(0.44)} anchor="end" size={13} tone={tone.fault}>never any markers: fails</Label>
      <Label x={px(13.4)} y={py(-0.23)} anchor="end" size={13} tone={tone.body}>ends 0.08 m behind: passes</Label>
    </>}</FigurePlot>
  </>;
}

function SolverSteps() {
  const euler = count => { const h = 0.5 / count; let v = 0; const out = [[0, 0]]; for (let i = 1; i <= count; i += 1) { v += h * (0.6 - v) / 0.5; out.push([i * h, v]); } return out; };
  const exact = 0.6 * (1 - Math.exp(-1));
  return <FigurePlot x={52} y={34} w={240} h={166} xDomain={[0, 0.5]} yDomain={[0, 0.62]} xTicks={[0, [0.25, '0.25'], [0.5, '0.5']]} yTicks={[0, [0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6']]} yLabel="Speed (m/s)" xLabel="Time (s)">{(px, py) => <>
    {[[1, tone.fault, '3 5'], [2, tone.limit, '8 4'], [8, tone.sensed, '2 4']].map(([n, color, dash]) => <g key={n}><Curve points={euler(n)} px={px} py={py} tone={color} dash={dash} width={2.6} /><circle cx={px(0.5)} cy={py(euler(n).at(-1)[1])} r="4.5" fill={color} /></g>)}
    <Curve points={samples(t => 0.6 * (1 - Math.exp(-t / 0.5)), 0, 0.5)} px={px} py={py} width={3.2} />
    <Label x={302} y={py(0.6) + 5} anchor="start" size={13} tone={tone.fault}>1 step</Label>
    <Label x={302} y={py(0.45) + 1} anchor="start" size={13} tone={tone.limit}>2 steps</Label>
    <Label x={302} y={py(0.394) + 4} anchor="start" size={13} tone={tone.sensed}>8 steps</Label>
    <Label x={302} y={py(exact) + 21} anchor="start" size={13} tone={tone.body}>exact 0.379</Label>
  </>}</FigurePlot>;
}

function VerifyValidate() {
  return <>
    <Box x={146} y={84} w={108} h={52} lines={['Program', 'gives 0.379 m/s']} tone={tone.body} size={14} strong />
    <Box x={8} y={14} w={150} h={48} lines={['Maths of the model', '0.379 m/s']} tone={tone.wanted} size={13} />
    <Box x={242} y={14} w={150} h={48} lines={['Measured on a cart', '0.30 m/s']} tone={tone.sensed} size={13} />
    <Arrow x1={104} y1={64} x2={158} y2={82} color={tone.wanted} doubleEnded /><Arrow x1={296} y1={64} x2={242} y2={82} color={tone.sensed} doubleEnded />
    <Tag x={8} y={164} tone={tone.wanted}>VERIFICATION</Tag><Label x={8} y={184} anchor="start" size={13}>Did we solve the</Label><Label x={8} y={202} anchor="start" size={13}>model correctly?</Label>
    <Tick x={150} y={180} size={9} />
    <Tag x={242} y={164} tone={tone.sensed}>VALIDATION</Tag><Label x={242} y={184} anchor="start" size={13}>Is it the right</Label><Label x={242} y={202} anchor="start" size={13}>model for the cart?</Label>
    <Label x={380} y={188} size={22} tone={tone.fault}>?</Label>
  </>;
}

export default {
  'same-path': [262, SamePath], 'late-on-path': [186, LateOnPath], 'wheel-loop': [186, WheelLoop],
  'cross-track': [182, CrossTrack], 'path-following': [194, Lookahead], 'cut-or-swing': [238, CutOrSwing],
  'timed-error': [200, TimedError], 'heading-wrap': [266, HeadingWrap], 'speed-correction': [200, SpeedCorrection], 'scaled-wheels': [240, ScaledWheels],
  'claim-band': [330, ClaimBand], 'solver-steps': [246, SolverSteps], 'verify-validate': [212, VerifyValidate],
};
