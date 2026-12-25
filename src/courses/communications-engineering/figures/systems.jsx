import React from 'react';
import { matchScores, preamble, preambleStart, receivedTrace } from '../labs/receiver-models.js';
import { capture, stationPower, zeroFailureBound } from '../labs/system-models.js';
import { Arrow, Bar, Box, c, Cross, Curve, Dipole, Dish, Dot, FigurePlot, Fronts, Guide, Mark, Mast, samples, show, Span, Tick, tone, Trace, tracePath } from './parts.jsx';

const turn = 2 * Math.PI;
const Cell = ({ x, y, w = 28, h = 28, color = c.axis, fill = 0.12, dash, children }) => <g><rect x={x} y={y} width={w} height={h} rx="3" fill={color} fillOpacity={fill} stroke={color} strokeWidth="1.6" strokeDasharray={dash} /><Mark x={x + w / 2} y={y + h / 2 + 5} mono>{children}</Mark></g>;
const Slab = ({ x, y, w, h = 32, color, fill = 0.22, dash, children }) => <g><rect x={x} y={y} width={w} height={h} rx="3" fill={color} fillOpacity={fill} stroke={color} strokeWidth="1.8" strokeDasharray={dash} /><Mark x={x + w / 2} y={y + h / 2 + 5}>{children}</Mark></g>;
const signed = value => show(value, 0);

/* Receiver recovery */

function PatternThenData() {
  const data = [1, -1, 1, 1, -1, 1];
  const steps = [...preamble, ...data];
  const level = t => { const k = Math.floor(t * 17) - 2; return k < 0 || k >= steps.length ? 0 : steps[k]; };
  return <><rect x={14 + 372 * 2 / 17} y="34" width={372 * 7 / 17} height="92" fill={tone.limit} fillOpacity=".16" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 4" /><Guide d="M14 80H386" color={c.axis} /><Trace value={t => level(Math.min(t, 0.9999))} x1={14} x2={386} y={80} a={28} count={510} color={tone.back} width={2.4} /><Mark x={134} y={24}>known pattern</Mark><Mark x={280} y={24}>report</Mark><Arrow x1={14 + 372 * 9 / 17} y1={158} x2={14 + 372 * 9 / 17} y2={132} color={tone.total} /><Mark x={211} y={178}>the report starts here</Mark></>;
}

function ThreeOffsets() {
  const wave = t => Math.cos(turn * 1.5 * t);
  return <>
    <Mark x={68} y={22}>start</Mark><Mark x={200} y={22}>sampling time</Mark><Mark x={334} y={22}>carrier angle</Mark>
    {[0, 1, 2, 3].map(k => <rect key={k} x={16 + 26 * k} y="62" width="24" height="26" fill={k === 2 ? tone.limit : c.axis} fillOpacity={k === 2 ? 0.35 : 0.08} stroke={k === 2 ? tone.limit : c.axis} strokeWidth="1.6" />)}<Arrow x1={81} y1={114} x2={81} y2={92} color={tone.total} />
    <Trace value={wave} x1={146} x2={254} y={76} a={24} color={tone.back} /><Guide d="M218 40V112" color={tone.total} width={2.2} /><Dot x={218} y={76 - 24 * wave(72 / 108)} /><Guide d="M232 40V112" color={tone.fault} /><Dot x={232} y={76 - 24 * wave(86 / 108)} color={tone.fault} open />
    <circle cx="334" cy="76" r="34" fill="none" stroke={c.axis} strokeWidth="1.6" /><Guide d="M334 76H368" color={tone.sent} width={2.4} /><Arrow x1={334} y1={76} x2={334 + 34 * Math.cos(0.7)} y2={76 - 34 * Math.sin(0.7)} color={tone.back} width={2.8} />
    <Mark x={68} y={140}>Which sample</Mark><Mark x={68} y={157}>is the first?</Mark><Mark x={200} y={140}>When is the</Mark><Mark x={200} y={157}>reading clearest?</Mark><Mark x={334} y={140}>How far has</Mark><Mark x={334} y={157}>it turned?</Mark>
  </>;
}

function SlideReference() {
  const received = [0, 1, -1, 1, 0];
  const Row = ({ y, start, score }) => <g>{[1, -1, 1].map((v, k) => <Cell key={k} x={100 + 42 * (start + k)} y={y} w={36} color={tone.sent}>{signed(v)}</Cell>)}<Mark x={386} y={y + 19} anchor="end" mono>{'score ' + score}</Mark><Mark x={14} y={y + 19} anchor="start">{`start ${start}`}</Mark></g>;
  return <><Mark x={14} y={39} anchor="start">received</Mark>{received.map((v, k) => <Cell key={k} x={100 + 42 * k} y={20} w={36} color={tone.back}>{signed(v)}</Cell>)}<Guide d="M14 62H386" color={c.grid} /><Row y={74} start={0} score="−2" /><rect x={137} y={110} width="130" height="36" rx="5" fill={tone.total} fillOpacity=".14" stroke={tone.total} strokeWidth="2" /><Row y={114} start={1} score="3" /><Row y={154} start={2} score="−2" /></>;
}

function DirectPlusEcho() {
  const shape = [1, 1, -1, 1, 0, 0, 0];
  const late = shape.map((_, k) => 0.5 * (shape[k - 2] ?? 0));
  const Row = ({ y, values, color, name }) => <g><path d={`M110 ${y}H386`} stroke={c.axis} strokeWidth="1.4" /><Mark x={14} y={y + 5} anchor="start">{name}</Mark>{values.map((v, k) => v !== 0 && <g key={k}><path d={`M${130 + 38 * k} ${y}V${y - 24 * v}`} stroke={color} strokeWidth="4" /><circle cx={130 + 38 * k} cy={y - 24 * v} r="4.5" fill={color} /></g>)}</g>;
  return <><Row y={44} values={shape} color={tone.sent} name="direct × 1" /><Row y={112} values={late} color={tone.back} name="late × 0.5" /><Row y={184} values={shape.map((v, k) => v + late[k])} color={tone.total} name="received" /><Span x1={130} y1={82} x2={206} y2={82} color={c.muted} width={1.6} head={6} /><Mark x={216} y={87} anchor="start" color={c.muted}>two samples late</Mark></>;
}

function MatchScores() {
  const { scores } = matchScores(receivedTrace({ noise: 0.6 }));
  return <FigurePlot x={44} y={36} w={340} h={140} xDomain={[-0.6, 11.6]} yDomain={[-3, 8]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 3, 7]} xLabel="Start position tried" yLabel="Match score">{(px, py) => <><path d={`M${px(-0.6)} ${py(0)}H${px(11.6)}`} stroke={c.axis} strokeWidth="1.6" />{scores.map((score, k) => <rect key={k} x={px(k) - 9} y={py(Math.max(0, score))} width="18" height={Math.abs(py(score) - py(0))} fill={k === preambleStart ? tone.total : c.axis} fillOpacity={k === preambleStart ? 0.5 : 0.25} stroke={k === preambleStart ? tone.total : c.axis} strokeWidth="1.6" />)}<Mark x={px(4) + 16} y={py(5.2)} anchor="start">the pattern starts here</Mark></>}</FigurePlot>;
}

function PhaseDrift() {
  return <>
    {[0, 1, 2, 3].map(k => { const x = 58 + 95 * k; const a = k * Math.PI / 6 + 0.2; return <g key={k}><circle cx={x} cy="74" r="36" fill="none" stroke={c.axis} strokeWidth="1.6" /><Guide d={`M${x} 74L${x + 36 * Math.cos(0.2)} ${74 - 36 * Math.sin(0.2)}`} color={c.muted} /><Arrow x1={x} y1={74} x2={x + 36 * Math.cos(a)} y2={74 - 36 * Math.sin(a)} color={tone.back} width={3} /><Mark x={x} y={24}>{`pilot ${k + 1}`}</Mark><Mark x={x} y={132} mono>{`${30 * k}°`}</Mark></g>; })}
    <Mark x={200} y={162}>An equal turn each time means the frequency is off.</Mark>
  </>;
}

function HiddenTurns() {
  return <FigurePlot x={52} y={36} w={330} h={140} xDomain={[0, 2]} yDomain={[0, 480]} xTicks={[0, 1, 2]} yTicks={[[0, '0°'], [90, '90°'], [360, '360°'], [450, '450°']]} xLabel="Time (ms)" yLabel="Phase">{(px, py) => <>{[[90, undefined, tone.back], [450, '7 4', tone.fault]].map(([end, dash, color]) => <Curve key={end} points={[[0, 0], [2, end]]} px={px} py={py} tone={color} width={3} dash={dash} />)}<Dot x={px(2)} y={py(90)} color={tone.back} /><Dot x={px(2)} y={py(450)} color={tone.fault} open /><Mark x={px(1.92)} y={py(120)} anchor="end">125 Hz off</Mark><Mark x={px(1.2)} y={py(340)} anchor="end">625 Hz off</Mark></>}</FigurePlot>;
}

function EchoAddsOrCancels() {
  const Row = ({ y, sign, name, total }) => <g><Mark x={14} y={y - 24} anchor="start">{name}</Mark><Arrow x1={30} y1={y} x2={180} y2={y} color={tone.sent} width={3.4} /><Arrow x1={180} y1={y + 10} x2={180 + sign * 75} y2={y + 10} color={tone.back} width={3.4} dashed="7 3" /><Arrow x1={30} y1={y + 26} x2={180 + sign * 75} y2={y + 26} color={tone.total} width={3.8} /><Mark x={386} y={y + 30} anchor="end" mono>{total}</Mark></g>;
  return <><Row y={50} sign={1} name="Echo in step" total="1 + 0.5 = 1.5" /><Row y={138} sign={-1} name="Echo half a cycle behind" total="1 − 0.5 = 0.5" /></>;
}

function MovingReceiver() {
  return <>
    <Mast x={40} y={74} base={132} h={30} />{[0, 1, 2, 3, 4, 5].map(k => <path key={k} d={`M${88 + 38 * k} 40V108`} stroke={tone.sent} strokeWidth="2.6" />)}<Span x1={126} y1={122} x2={164} y2={122} color={c.muted} head={6} width={1.6} /><Mark x={145} y={142}>λ</Mark><Mark x={190} y={26}>crests travel this way →</Mark>
    <path d="M296 126q34 14 74 0l-8 14h-58z" fill={tone.frame} fillOpacity=".3" stroke={tone.frame} strokeWidth="2" /><Dipole x={334} y={96} h={34} /><Arrow x1={312} y1={74} x2={278} y2={74} color={tone.total} width={3} /><Mark x={338} y={64}>speed v</Mark><Mark x={200} y={176}>Moving to meet the crests, it counts v / λ more each second.</Mark>
  </>;
}

function UndoTheChannel() {
  const Plane = ({ x, name, arrow, color, r = 0 }) => <g><Mark x={x} y={22}>{name}</Mark><path d={`M${x - 50} 90H${x + 50}M${x} 40V140`} stroke={c.axis} strokeWidth="1.4" /><Arrow x1={x} y1={90} x2={x + arrow[0]} y2={90 - arrow[1]} color={color} width={3.2} />{r > 0 && <circle cx={x + arrow[0]} cy={90 - arrow[1]} r={r} fill={tone.fault} fillOpacity=".22" stroke={tone.fault} strokeWidth="1.6" strokeDasharray="4 3" />}</g>;
  return <><Plane x={66} name="sent 1" arrow={[40, 0]} color={tone.sent} /><Plane x={200} name="received 0.5j" arrow={[0, 20]} color={tone.back} r={7} /><Plane x={334} name="divided by 0.5j" arrow={[40, 0]} color={tone.total} r={14} /><Arrow x1={118} y1={156} x2={150} y2={156} color={c.muted} /><Arrow x1={250} y1={156} x2={282} y2={156} color={c.muted} /><Mark x={200} y={184}>The symbol is right again, but its noise has doubled.</Mark></>;
}

/* Sharing */

function ThreeWaysToShare() {
  return <>
    <Mark x={68} y={22}>by time</Mark><Mark x={200} y={22}>by frequency</Mark><Mark x={334} y={22}>by path</Mark>{[16, 148].map(x => <path key={x} d={`M${x} 40V130H${x + 106}`} fill="none" stroke={c.axis} strokeWidth="1.8" />)}
    {[0, 1].map(k => <g key={k}><Slab x={20 + 50 * k} y={48} w={46} h={78} color={k ? tone.back : tone.sent} dash={k ? '5 3' : undefined}>{'AB'[k]}</Slab><Slab x={152} y={48 + 41 * k} w={98} h={37} color={k ? tone.back : tone.sent} dash={k ? '5 3' : undefined}>{'AB'[k]}</Slab></g>)}
    <Dipole x={292} y={64} h={26} /><Dipole x={292} y={108} h={26} /><Dipole x={378} y={64} h={26} /><Dipole x={378} y={108} h={26} /><path d="M298 64H372" stroke={tone.sent} strokeWidth="2.6" /><path d="M298 108H372" stroke={tone.back} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={334} y={56}>A</Mark><Mark x={334} y={126}>B</Mark><Mark x={68} y={150} color={c.muted}>time →</Mark><Mark x={200} y={150} color={c.muted}>time →</Mark><Mark x={334} y={150} color={c.muted}>separate views</Mark>
  </>;
}

function PlannedSeparation() {
  return <><Mark x={14} y={24} anchor="start">As planned</Mark><Slab x={20} y={36} w={150} color={tone.sent}>A</Slab><Slab x={200} y={36} w={150} color={tone.back} dash="5 3">B</Slab><Tick x={374} y={52} /><Mark x={185} y={88} color={c.muted}>gap</Mark><Mark x={14} y={122} anchor="start">B starts early</Mark><Slab x={20} y={134} w={150} color={tone.sent}>A</Slab><Slab x={140} y={134} w={150} color={tone.back} dash="5 3">B</Slab><rect x={140} y={130} width="30" height="40" fill={tone.fault} fillOpacity=".45" stroke={tone.fault} strokeWidth="2" /><Cross x={374} y={150} /><Mark x={155} y={190} color={tone.fault}>mixed together</Mark></>;
}

function SlotsBandsColours() {
  return <>
    <Mark x={14} y={52} anchor="start">time slots</Mark>{[...'ABAB'].map((name, k) => <Slab key={k} x={120 + 66 * k} y={30} w={60} h={34} color={name === 'A' ? tone.sent : tone.back} dash={name === 'A' ? undefined : '5 3'}>{name}</Slab>)}
    <Mark x={14} y={118} anchor="start">bands</Mark>{[...'AB'].map((name, k) => <Slab key={name} x={120} y={84 + 32 * k} w={258} h={26} color={name === 'A' ? tone.sent : tone.back} dash={name === 'A' ? undefined : '5 3'}>{name}</Slab>)}
    <Mark x={14} y={190} anchor="start">light in a fibre</Mark><rect x={120} y={160} width={258} height="52" rx="26" fill={tone.frame} fillOpacity=".12" stroke={tone.frame} strokeWidth="2" /><Trace value={t => Math.sin(turn * 12 * t)} x1={140} x2={360} y={176} a={8} count={300} color={tone.sent} /><Trace value={t => Math.sin(turn * 18 * t)} x1={140} x2={360} y={198} a={8} count={400} color={tone.back} dash="5 2" />
  </>;
}

const code = [1, 1, -1, -1, 1, -1, 1, -1];
const steps = (values, t) => values[Math.min(values.length - 1, Math.floor(t * values.length))];
function SpreadAndCollect() {
  const bits = [1, -1];
  const chips = bits.flatMap(bit => code.map(chip => bit * chip));
  const rows = [['data', t => steps(bits, t), tone.sent], ['chip pattern', t => steps([...code, ...code], t), tone.limit], ['sent', t => steps(chips, t), tone.sent], ['× pattern', t => steps(chips, t) * steps([...code, ...code], t), tone.total]];
  return <><Guide d="M250 18V256" color={c.muted} />{rows.map(([name, value, color], k) => <g key={name}><Guide d={`M116 ${40 + 60 * k}H384`} color={c.grid} /><Mark x={12} y={45 + 60 * k} anchor="start">{name}</Mark><Trace value={value} x1={116} x2={384} y={40 + 60 * k} a={18} count={640} color={color} width={2.4} /></g>)}</>;
}

function TwoPatterns() {
  const [a, b] = [[1, 1, -1, -1], [1, -1, 1, -1]];
  const Table = ({ x, other, name, sum, color }) => <g><Mark x={x + 74} y={22}>{name}</Mark>{a.map((v, k) => <g key={k}><Cell x={x + 38 * k} y={34} w={34} color={tone.sent}>{signed(v)}</Cell><Cell x={x + 38 * k} y={70} w={34} color={color}>{signed(other[k])}</Cell><Mark x={x + 17 + 38 * k} y={122} mono>{signed(v * other[k])}</Mark></g>)}<path d={`M${x} 132H${x + 148}`} stroke={c.axis} strokeWidth="1.6" /><Mark x={x + 74} y={154} mono>{'sum ' + sum}</Mark></g>;
  return <><Mark x={10} y={53} anchor="start">A</Mark><Mark x={10} y={122} anchor="start">×</Mark><Table x={32} other={a} name="A with itself" sum={4} color={tone.sent} /><Table x={234} other={b} name="A with B" sum={0} color={tone.back} /></>;
}

function WholeTurns() {
  const fillTo = value => tracePath(value, { x1: 96, x2: 384, y: 176, a: 26, count: 240 }).replace('M', 'M96 176L') + 'L384 176Z';
  const rows = [['2 turns', t => Math.cos(turn * 2 * t), tone.sent], ['3 turns', t => Math.cos(turn * 3 * t), tone.back], ['multiplied', t => Math.cos(turn * 2 * t) * Math.cos(turn * 3 * t), tone.total]];
  return <>{rows.map(([name, value, color], k) => <g key={name}><path d={`M96 ${44 + 66 * k}H384`} stroke={c.axis} strokeWidth="1.4" /><Mark x={12} y={49 + 66 * k} anchor="start">{name}</Mark>{k === 2 && <><path d={fillTo(t => Math.max(0, value(t)))} fill={color} fillOpacity=".3" /><path d={fillTo(t => Math.min(0, value(t)))} fill={tone.fault} fillOpacity=".3" /></>}<Trace value={value} x1={96} x2={384} y={44 + 66 * k} a={26} count={240} color={color} width={2.6} /></g>)}<Mark x={240} y={226}>Equal areas above and below: the sum is zero.</Mark></>;
}

function BlockFromTones() {
  const parts = [[1, 1], [2, -0.6], [3, 0.4]];
  const y = k => 34 + 48 * k;
  const total = t => parts.reduce((sum, [n, w]) => sum + w * Math.cos(turn * n * t), 0);
  return <>{parts.map(([n, w], k) => <g key={n}><Mark x={12} y={y(k) + 5} anchor="start">{`${show(w, 1)} × tone ${n}`}</Mark><Trace value={t => w * Math.cos(turn * n * t)} x1={126} x2={384} y={y(k)} a={18} color={tone.sent} /></g>)}<path d="M12 170H384" stroke={c.axis} strokeWidth="1.6" /><Mark x={12} y={211} anchor="start">the block</Mark><Trace value={total} x1={126} x2={384} y={206} a={18} color={tone.total} width={2.8} />{Array.from({ length: 8 }, (_, k) => <Dot key={k} x={126 + 258 * k / 8} y={206 - 18 * total(k / 8)} r={4} />)}</>;
}

function CopyTheTail() {
  const letters = [...'CDABCD'];
  return <>{letters.map((name, k) => { const copy = k < 2; const tail = k > 3; const x = 26 + 58 * k; return <Cell key={k} x={x} y={74} w={54} h={42} color={copy || tail ? tone.limit : tone.sent} fill={copy ? 0.3 : 0.14} dash={copy ? '5 3' : undefined}>{name}</Cell>; })}<path d="M315 68V34H84V60" fill="none" stroke={tone.limit} strokeWidth="2.2" /><Arrow x1={84} y1={54} x2={84} y2={70} color={tone.limit} /><Mark x={200} y={26}>copy the last two</Mark><Span x1={26} y1={136} x2={138} y2={136} color={tone.limit} /><Span x1={144} y1={136} x2={370} y2={136} color={tone.sent} /><Mark x={82} y={160}>prefix</Mark><Mark x={257} y={160}>window that is read</Mark></>;
}

const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
function OverlappingTones() {
  return <FigurePlot x={30} y={24} w={354} h={136} xDomain={[-2, 6]} yDomain={[-0.35, 1.15]} xTicks={[0, 1, 2, 3, 4]} xLabel="Frequency (in steps of 1/Tᵤ)">{(px, py) => <>{[0, 1, 2, 3, 4].map(k => <Curve key={k} points={samples(f => sinc(f - k), -2, 6, 320)} px={px} py={py} tone={k === 2 ? tone.total : tone.sent} width={k === 2 ? 3 : 1.5} dash={k === 2 ? undefined : '5 3'} />)}<Dot x={px(2)} y={py(1)} />{[0, 1, 3, 4].map(k => <Dot key={k} x={px(k)} y={py(0)} r={4} open />)}</>}</FigurePlot>;
}

function GuardAgainstEcho() {
  const Row = ({ y, guard, name, ok }) => { const w = 42 * guard; const shift = 84; return <g><Mark x={14} y={y - 8} anchor="start">{name}</Mark><Slab x={14} y={y} w={90} h={26} color={c.axis}>earlier</Slab><Slab x={104} y={y} w={w} h={26} color={tone.limit}>{' '}</Slab><Slab x={104 + w} y={y} w={168} h={26} color={tone.sent}>block</Slab><rect x={104 + w} y={y - 2} width="168" height="66" fill="none" stroke={tone.total} strokeWidth="2.2" /><Slab x={14 + shift} y={y + 32} w={90} h={26} color={ok ? c.axis : tone.fault} dash="5 3">echo</Slab><Slab x={104 + shift} y={y + 32} w={Math.min(w, 42 * guard)} h={26} color={tone.limit} dash="5 3">{' '}</Slab><Slab x={104 + shift + w} y={y + 32} w={Math.min(272 - shift, 282 - shift - w)} h={26} color={tone.sent} dash="5 3">echo</Slab></g>; };
  return <><Row y={34} guard={2} name="Guard as long as the delay: window stays clean" ok /><Row y={140} guard={1} name="Guard too short: the earlier block leaks in" /></>;
}

function TwoViewsTwoStreams() {
  return <><Mark x={40} y={24}>sent</Mark><Mark x={340} y={24}>received</Mark>{[60, 150].map((y, k) => <g key={y}><Dipole x={62} y={y} h={36} /><Mark x={28} y={y + 5} mono>{k ? 'x₂' : 'x₁'}</Mark><Dipole x={278} y={y} h={36} /><Mark x={296} y={y + 5} anchor="start" mono>{k ? 'x₁ − x₂' : 'x₁ + x₂'}</Mark></g>)}<path d="M72 60H268M72 60L268 146" stroke={tone.sent} strokeWidth="2.6" /><path d="M72 150H268M72 150L268 64" stroke={tone.back} strokeWidth="2.6" strokeDasharray="7 4" /><Mark x={200} y={200}>Two different sums let you solve for both.</Mark></>;
}

function CrossingLines() {
  const Panel = ({ x, name, same, note }) => { const at = v => [x + 60 + 26 * (v[0] - 1), 104 - 26 * (v[1] - 1)]; const line = pts => 'M' + pts.map(p => at(p).join(' ')).join('L'); return <g><Mark x={x + 60} y={22}>{name}</Mark><path d={`M${x} 164V40M${x} 164H${x + 124}`} fill="none" stroke={c.axis} strokeWidth="1.4" /><path d={line([[-0.8, 2.8], [2.8, -0.8]])} stroke={tone.sent} strokeWidth="3" />{same ? <path d={line([[-0.8, 2.8], [2.8, -0.8]])} stroke={tone.back} strokeWidth="6" strokeOpacity=".4" /> : <path d={line([[-0.8, -0.8], [2.8, 2.8]])} stroke={tone.back} strokeWidth="3" strokeDasharray="7 4" />}{same ? [[0, 2], [1, 1], [2, 0]].map(p => <Dot key={p[0]} x={at(p)[0]} y={at(p)[1]} open />) : <Dot x={at([1, 1])[0]} y={at([1, 1])[1]} r={6} />}<Mark x={x + 60} y={184} color={c.muted}>value of x₁ →</Mark><Mark x={x + 60} y={208}>{note}</Mark></g>; };
  return <><Panel x={30} name="two different views" note="one answer fits" /><Panel x={234} name="the same view twice" same note="many answers fit" /></>;
}

function SecondChance() {
  const fadeA = t => 0.55 + 0.42 * Math.sin(turn * 1.3 * t + 0.4) + 0.12 * Math.sin(turn * 4 * t);
  const fadeB = t => 0.55 + 0.42 * Math.sin(turn * 1.7 * t + 3.4) + 0.12 * Math.sin(turn * 5 * t + 1);
  return <FigurePlot x={64} y={36} w={320} h={140} xDomain={[0, 1]} yDomain={[-0.05, 1.2]} yTicks={[[0.3, 'needed']]} xLabel="Time" yLabel="Received strength">{(px, py) => <><path d={`M${px(0)} ${py(0.3)}H${px(1)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Curve points={samples(fadeA, 0, 1, 160)} px={px} py={py} tone={tone.sent} width={2.8} /><Curve points={samples(fadeB, 0, 1, 160)} px={px} py={py} tone={tone.back} width={2.8} dash="7 4" /></>}</FigurePlot>;
}

/* Systems */

function UsefulReports() {
  const px = s => 20 + 88 * s;
  const Row = ({ y, name, end, state }) => <g><Mark x={20} y={y - 8} anchor="start">{name}</Mark><rect x={20} y={y} width={px(end) - 20} height="20" fill={state === 'used' ? tone.back : tone.fault} fillOpacity=".3" stroke={state === 'used' ? tone.back : tone.fault} strokeWidth="1.8" strokeDasharray={state === 'used' ? undefined : '5 3'} /><Mark x={px(end) + 8} y={y + 15} anchor="start">{state}</Mark></g>;
  return <><Row y={42} name="report 1" end={1.1} state="used" /><Row y={92} name="report 2" end={2.95} state="too late" /><Row y={142} name="report 3" end={0.8} state="lost" /><path d={`M${px(2)} 24V172`} stroke={tone.limit} strokeWidth="2.8" /><Mark x={px(2) + 8} y={34} anchor="start">deadline</Mark><Mark x={380} y={186} anchor="end" color={c.muted}>time →</Mark></>;
}

function FourRoutes() {
  const rows = [['local radio', 'short', 'yours'], ['cellular', 'short', 'an operator'], ['satellite relay', 'longer', 'an operator'], ['fibre', 'short', 'yours or shared']];
  return <><Mark x={14} y={24} anchor="start" color={c.muted}>Route</Mark><Mark x={160} y={24} anchor="start" color={c.muted}>Path delay</Mark><Mark x={262} y={24} anchor="start" color={c.muted}>Who runs it</Mark>{rows.map(([a, b, d], k) => <g key={a}><Guide d={`M14 ${36 + 38 * k}H386`} color={c.grid} dash="none" /><Mark x={14} y={60 + 38 * k} anchor="start">{a}</Mark><Mark x={160} y={60 + 38 * k} anchor="start">{b}</Mark><Mark x={262} y={60 + 38 * k} anchor="start">{d}</Mark></g>)}</>;
}

function ReceiverStages() {
  return <><Box x={14} y={44} w={104} h={58} lines={['front end', 'band, gain']} tone={tone.frame} /><Box x={148} y={44} w={104} h={58} lines={['converter', 'samples']} tone={tone.limit} /><Box x={282} y={44} w={104} h={58} lines={['software', 'bits']} tone={tone.total} /><Arrow x1={120} y1={73} x2={145} y2={73} color={tone.back} /><Arrow x1={254} y1={73} x2={279} y2={73} color={tone.back} /><Span x1={14} x2={252} y1={122} y2={122} color={c.muted} /><Mark x={133} y={144}>hardware: loss here is permanent</Mark><Mark x={334} y={144}>can be rerun</Mark><Mark x={14} y={26} anchor="start">radio wave in</Mark></>;
}

function FlatTops() {
  const wave = t => 1.5 * Math.sin(turn * 2 * t);
  return <FigurePlot x={44} y={34} w={340} h={140} xDomain={[0, 1]} yDomain={[-1.7, 1.7]} yTicks={[[1, '+1'], [0, '0'], [-1, '−1']]} xLabel="Time" yLabel="Level (converter range = ±1)">{(px, py) => <><rect x={px(0)} y={py(1.7)} width={px(1) - px(0)} height={py(1) - py(1.7)} fill={tone.fault} fillOpacity=".14" /><rect x={px(0)} y={py(-1)} width={px(1) - px(0)} height={py(-1.7) - py(-1)} fill={tone.fault} fillOpacity=".14" /><Curve points={samples(wave, 0, 1, 160)} px={px} py={py} tone={tone.sent} width={2.2} dash="6 4" /><Curve points={samples(t => Math.max(-1, Math.min(1, wave(t))), 0, 1, 320)} px={px} py={py} tone={tone.back} width={3.2} /></>}</FigurePlot>;
}

function TwoTonesOneSet() {
  const fast = capture({ level: 1, toneKHz: 7, rateKHz: 8, spanMs: 1 });
  return <FigurePlot x={44} y={34} w={340} h={130} xDomain={[0, 1]} yDomain={[-1.15, 1.15]} xTicks={[0, 0.5, 1]} yTicks={[-1, 0, 1]} xLabel="Time (ms)" yLabel="Level">{(px, py) => <><Curve points={samples(fast.input, 0, 1, 280)} px={px} py={py} tone={tone.sent} width={1.9} dash="5 3" /><Curve points={samples(t => Math.cos(turn * t), 0, 1, 120)} px={px} py={py} tone={tone.back} width={3} />{fast.samples.map(({ t, value }) => <Dot key={t} x={px(t)} y={py(value)} />)}</>}</FigurePlot>;
}

function ResourceGrid() {
  const owner = (t, f) => t < 3 && f < 3 ? 'A' : t > 4 && f > 2 ? 'B' : (t + f) % 5 === 0 ? 'P' : '';
  return <>{Array.from({ length: 8 }, (_, t) => Array.from({ length: 6 }, (_, f) => { const who = owner(t, f); const color = who === 'A' ? tone.sent : who === 'B' ? tone.back : who === 'P' ? tone.limit : c.axis; return <Cell key={t + ',' + f} x={44 + 32 * t} y={180 - 28 * f - 24} w={30} h={26} color={color} fill={who ? 0.26 : 0.03} dash={who === 'B' ? '4 2' : undefined}>{who}</Cell>; }))}<Arrow x1={34} y1={184} x2={34} y2={20} color={c.muted} /><Arrow x1={44} y1={196} x2={300} y2={196} color={c.muted} /><Mark x={14} y={14} anchor="start">tones</Mark><Mark x={170} y={216}>time</Mark><Mark x={312} y={50} anchor="start">A and B:</Mark><Mark x={312} y={68} anchor="start">two users</Mark><Mark x={312} y={104} anchor="start">P: pilots</Mark><Mark x={312} y={140} anchor="start">empty:</Mark><Mark x={312} y={158} anchor="start">free now</Mark></>;
}

function TakingTurns() {
  const Row = ({ y, name, items }) => <g><Mark x={14} y={y + 21} anchor="start">{name}</Mark><path d={`M92 ${y + 32}H386`} stroke={c.axis} strokeWidth="1.6" />{items.map(([x, w, text, color], k) => <Slab key={k} x={x} y={y} w={w} color={color} fill={text === 'waits' ? 0.05 : 0.24} dash={text === 'waits' ? '4 3' : undefined}>{text}</Slab>)}</g>;
  return <><Row y={20} name="gateway" items={[[92, 74, 'waits', c.axis], [170, 82, 'sends', tone.sent], [256, 126, 'waits', c.axis]]} /><Row y={70} name="laptop" items={[[92, 74, 'sends', tone.back], [170, 82, 'waits', c.axis]]} /><Row y={120} name="camera" items={[[256, 126, 'sends', tone.back]]} /><Mark x={386} y={174} anchor="end" color={c.muted}>time on one shared channel →</Mark></>;
}

function PeakAndDelivered() {
  const Row = ({ y, name, share, color }) => <g><Mark x={14} y={y - 8} anchor="start">{name}</Mark><rect x={14} y={y} width={372 * share} height="24" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" /></g>;
  return <><Row y={30} name="peak rate of the link" share={1} color={c.axis} /><Row y={86} name="after waiting for airtime" share={0.5} color={tone.sent} /><Row y={142} name="after headers and pilots" share={0.35} color={tone.sent} /><Row y={198} name="after repeats: what is delivered" share={0.29} color={tone.back} /></>;
}

function RelayPath() {
  return <><path d="M176 40h48v20h-48z" fill={tone.frame} fillOpacity=".3" stroke={tone.frame} strokeWidth="2" /><path d="M134 44h38v12h-38zM228 44h38v12h-38z" fill="none" stroke={tone.frame} strokeWidth="2" /><path d="M14 190Q200 166 386 190" fill="none" stroke={c.axis} strokeWidth="2.4" /><Dish x={52} y={160} r={16} /><Dish x={348} y={160} r={16} flip /><Arrow x1={72} y1={146} x2={180} y2={68} color={tone.sent} width={2.8} /><Arrow x1={220} y1={68} x2={328} y2={146} color={tone.sent} width={2.8} /><Mark x={98} y={98} anchor="end">up 1,000 km</Mark><Mark x={302} y={98} anchor="start">down 1,000 km</Mark><Mark x={200} y={132} mono>6.67 ms</Mark><Mark x={200} y={150}>one way</Mark><Mark x={52} y={212}>station</Mark><Mark x={348} y={212}>gateway</Mark></>;
}

function FibreLedger() {
  const y = dbm => 34 - dbm * 9;
  const stages = [['launch', 0], ['fibre −4', -4], ['joints −2', -6], ['splitter −7', -13]];
  return <>{stages.map(([name, level], k) => <g key={name}><path d={`M${20 + 88 * k} ${y(level)}H${108 + 88 * k}`} stroke={tone.sent} strokeWidth="3.4" />{k > 0 && <path d={`M${20 + 88 * k} ${y(stages[k - 1][1])}V${y(level)}`} stroke={tone.fault} strokeWidth="2.6" strokeDasharray="5 3" />}<Mark x={64 + 88 * k} y={y(level) - 9} mono>{`${show(level, 0)} dBm`}</Mark><Mark x={64 + 88 * k} y={y(level) + 20}>{name}</Mark></g>)}<Guide d={`M20 ${y(-16)}H388`} color={tone.limit} width={2.4} /><Mark x={20} y={y(-16) - 8} anchor="start">needed: −16 dBm</Mark><Mark x={388} y={y(-16) + 20} anchor="end" color={tone.total}>3 dB of margin</Mark></>;
}

function PulsesSpread() {
  const [narrow, wide] = [0.05, 0.12];
  // Both traces use one height scale, and the wide pulse is lower by the same factor, so its area is unchanged.
  const pair = (t, s) => narrow / s * [0.3, 0.62].reduce((sum, m) => sum + Math.exp(-((t - m) ** 2) / (2 * s * s)), 0);
  return <><Mark x={14} y={22} anchor="start">into the fibre</Mark><Trace value={t => pair(t, narrow)} x1={20} x2={380} y={84} a={48} count={200} color={tone.sent} width={2.8} /><path d="M20 84H380M20 148H380" stroke={c.axis} strokeWidth="1.4" /><Mark x={14} y={114} anchor="start">out of the fibre</Mark><Trace value={t => pair(t, wide)} x1={20} x2={380} y={148} a={48} count={200} color={tone.back} width={2.8} /><Mark x={200} y={170}>wider, lower and starting to merge</Mark></>;
}

function OneCycle() {
  const base = 150;
  const Block = ({ x, w, h, name, color }) => <g><rect x={x} y={base - h} width={w} height={h} fill={color} fillOpacity=".28" stroke={color} strokeWidth="1.8" /><Mark x={x + w / 2} y={base - h - 8}>{name}</Mark></g>;
  return <><path d={`M30 24V${base}H386`} fill="none" stroke={c.axis} strokeWidth="1.8" /><Mark x={38} y={24} anchor="start">Power</Mark><Block x={36} w={42} h={26} name="sense" color={c.axis} /><Block x={92} w={76} h={96} name="send" color={tone.sent} /><Block x={182} w={92} h={40} name="listen" color={tone.back} /><Block x={286} w={96} h={4} name="sleep" color={c.axis} /><Mark x={386} y={172} anchor="end" color={c.muted}>time →</Mark><Mark x={200} y={196}>Energy is the area of each block.</Mark></>;
}

function ConfirmOrNot() {
  const Row = ({ y, name, items }) => <g><Mark x={14} y={y - 10} anchor="start">{name}</Mark><path d={`M14 ${y + 32}H386`} stroke={c.axis} strokeWidth="1.6" />{items.map(([x, w, text, color, dash]) => <Slab key={x} x={x} y={y} w={w} color={color} dash={dash}>{text}</Slab>)}</g>;
  return <><Row y={36} name="Unconfirmed" items={[[20, 90, 'report', tone.sent], [120, 262, 'sleep', c.axis, '4 3']]} /><Row y={116} name="Confirmed" items={[[20, 90, 'report', tone.sent], [120, 130, 'listen for reply', tone.back], [260, 122, 'sleep', c.axis, '4 3']]} /></>;
}

function ShorterRests() {
  const at = intervalS => stationPower({ intervalS, listenS: 0, confirmed: false }).total;
  return <FigurePlot x={48} y={36} w={318} h={140} xDomain={[0, 600]} yDomain={[0, 1.3]} xTicks={[[30, '30 s'], [120, '2 min'], [300, '5 min'], [600, '10 min']]} yTicks={[0, 0.5, 1]} xLabel="Time between reports" yLabel="Average power (mW)">{(px, py) => <><Curve points={samples(at, 30, 600, 200)} px={px} py={py} tone={tone.total} width={3} /><Curve points={[[0, 0.05], [600, 0.05]]} px={px} py={py} tone={c.muted} width={2} dash="5 4" />{[30, 120, 600].map(s => <Dot key={s} x={px(s)} y={py(at(s))} />)}<Mark x={px(30) + 12} y={py(at(30)) + 5} anchor="start" mono>{show(at(30), 2)}</Mark><Mark x={px(120) + 10} y={py(at(120)) - 6} anchor="start" mono>{show(at(120), 2)}</Mark><Mark x={px(600)} y={py(at(600)) - 12} anchor="end" mono>{show(at(600), 2)}</Mark></>}</FigurePlot>;
}

function UpperBound() {
  const log = Math.log10;
  const pct = n => 100 * zeroFailureBound(n);
  return <FigurePlot x={54} y={36} w={308} h={150} xDomain={[1, 4]} yDomain={[-2, 1.6]} xTicks={[[1, '10'], [2, '100'], [3, '1,000'], [4, '10,000']]} yTicks={[[1, '10%'], [0, '1%'], [-1, '0.1%']]} xLabel="Reports tried, with none lost" yLabel="Failure chance not ruled out">{(px, py) => <><path d={`M${px(1)} ${py(0)}H${px(4)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Curve points={samples(k => log(pct(10 ** k)), 1, 4, 60)} px={px} py={py} tone={tone.total} width={3} /><Dot x={px(3)} y={py(log(pct(1000)))} /><Mark x={px(3) + 8} y={py(log(pct(1000))) - 8} anchor="start" mono>0.299%</Mark><Mark x={px(3.96)} y={py(0) - 8} anchor="end">1% target</Mark></>}</FigurePlot>;
}

function TwoQuestions() {
  return <><Box x={14} y={34} w={166} h={52} lines={['known answer', 'from theory']} tone={tone.limit} /><Box x={220} y={34} w={166} h={52} lines={['measurements', 'from the site']} tone={tone.back} /><Box x={117} y={148} w={166} h={52} lines={['simulation']} tone={tone.total} /><Arrow x1={97} y1={90} x2={156} y2={144} color={tone.limit} /><Arrow x1={303} y1={90} x2={244} y2={144} color={tone.back} /><Mark x={97} y={132} anchor="end">Built right?</Mark><Mark x={303} y={132} anchor="start">Right model?</Mark><Mark x={97} y={22}>verification</Mark><Mark x={303} y={22}>validation</Mark></>;
}

function CountOnTime() {
  const late = [4, 11];
  const lost = [7];
  return <>{Array.from({ length: 12 }, (_, k) => { const [x, y] = [20 + 62 * (k % 6), 34 + 48 * Math.floor(k / 6)]; const good = !late.includes(k) && !lost.includes(k); return <g key={k}><rect x={x} y={y} width="52" height="34" rx="4" fill={good ? tone.back : tone.fault} fillOpacity={good ? 0.2 : 0.08} stroke={good ? tone.back : tone.fault} strokeWidth="1.8" strokeDasharray={good ? undefined : '5 3'} />{good ? <Tick x={x + 26} y={y + 17} /> : <Mark x={x + 26} y={y + 22}>{lost.includes(k) ? 'lost' : 'late'}</Mark>}</g>; })}<Mark x={14} y={22} anchor="start">Twelve reports in 12 minutes</Mark><Mark x={14} y={156} anchor="start">Useful: 9 × 192 bits in 720 s</Mark><Mark x={386} y={156} anchor="end" mono>2.4 bit/s</Mark></>;
}

export default {
  'finding-the-symbols': [194, PatternThenData],
  'three-offsets': [172, ThreeOffsets],
  'delay-and-correlation': [196, SlideReference],
  'direct-plus-echo': [226, DirectPlusEcho],
  'timing-and-carrier': [228, MatchScores],
  'phase-drift': [178, PhaseDrift],
  'hidden-turns': [228, HiddenTurns],
  'channel-estimation-and-equalisation': [190, EchoAddsOrCancels],
  'moving-receiver': [190, MovingReceiver],
  'undo-the-channel': [198, UndoTheChannel],
  'sharing-time-frequency-space': [164, ThreeWaysToShare],
  'planned-separation': [204, PlannedSeparation],
  'multiplexing-and-spreading': [224, SlotsBandsColours],
  'spread-and-collect': [262, SpreadAndCollect],
  'two-patterns': [168, TwoPatterns],
  'tones-and-orthogonality': [240, WholeTurns],
  'block-from-tones': [254, BlockFromTones],
  'ofdm-guard-and-overhead': [174, CopyTheTail],
  'overlapping-tones': [212, OverlappingTones],
  'guard-against-echo': [220, GuardAgainstEcho],
  'mimo-and-adaptation': [214, TwoViewsTwoStreams],
  'crossing-lines': [222, CrossingLines],
  'second-chance': [226, SecondChance],
  'choosing-a-link': [198, UsefulReports],
  'four-routes': [190, FourRoutes],
  'software-defined-radio': [160, ReceiverStages],
  'flat-tops': [214, FlatTops],
  'two-tones-one-set': [218, TwoTonesOneSet],
  'cellular-and-wifi': [228, ResourceGrid],
  'taking-turns': [188, TakingTurns],
  'peak-and-delivered': [236, PeakAndDelivered],
  'satellite-and-optical': [226, RelayPath],
  'fibre-ledger': [212, FibreLedger],
  'pulses-spread': [184, PulsesSpread],
  'telemetry-and-iot': [208, OneCycle],
  'confirm-or-not': [160, ConfirmOrNot],
  'shorter-rests': [228, ShorterRests],
  'link-evaluation': [240, UpperBound],
  'two-questions': [212, TwoQuestions],
  'count-on-time': [172, CountOnTime],
};
