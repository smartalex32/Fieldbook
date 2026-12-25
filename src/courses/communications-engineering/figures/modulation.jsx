import React from 'react';
import { analyticBer } from '../labs/decision-models.js';
import { analogState, eyeModel, raisedCosine, waveforms } from '../labs/waveform-models.js';
import { Area, Arrow, AngleArc, Bar, c, Curve, Dot, FigurePlot, Guide, Mark, samples, show, Span, tone, Trace, tracePath } from './parts.jsx';

const turn = 2 * Math.PI;
const Cell = ({ x, y, w = 28, h = 28, color = c.axis, fill = 0.12, children }) => <g><rect x={x} y={y} width={w} height={h} rx="3" fill={color} fillOpacity={fill} stroke={color} strokeWidth="1.6" /><Mark x={x + w / 2} y={y + h / 2 + 5} mono>{children}</Mark></g>;
const Square = ({ x, y, r = 5, color = tone.sent }) => <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={color} />;
const Axes = ({ x, y, r, i = 'I', q = 'Q' }) => <g><path d={`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`} stroke={c.axis} strokeWidth="1.6" /><Mark x={x + r + 4} y={y + 5} anchor="start">{i}</Mark><Mark x={x} y={y - r - 6}>{q}</Mark></g>;

/* Changing a carrier */

function ThreeChanges() {
  const f = 9;
  const rows = [['steady carrier', t => Math.sin(turn * f * t), c.axis], ['change its size', t => (t < 0.5 ? 0.45 : 1) * Math.sin(turn * f * t), tone.sent], ['change its pace', t => Math.sin(turn * (t < 0.5 ? 6 * t : 3 + 14 * (t - 0.5))), tone.sent], ['shift its place', t => (t < 0.5 ? 1 : -1) * Math.sin(turn * 10 * t), tone.sent]];
  return <><Guide d="M260 14V240" color={c.muted} />{rows.map(([name, value, color], k) => <g key={name}><Mark x={12} y={41 + 60 * k} anchor="start">{name}</Mark><Trace value={value} x1={136} x2={384} y={36 + 60 * k} a={20} count={400} color={color} width={2.2} /></g>)}</>;
}

function SymbolSlots() {
  const choices = [2, 4, 4, 2, 4];
  return <>
    <Mark x={14} y={22} anchor="start">Two agreed patterns</Mark>{[[2, 30, 'slow means 0'], [4, 220, 'fast means 1']].map(([n, x, text]) => <g key={n}><Trace value={t => Math.sin(turn * n * t)} x1={x} x2={x + 64} y={52} a={14} count={80} color={tone.sent} /><Mark x={x + 72} y={57} anchor="start">{text}</Mark></g>)}
    <Mark x={14} y={104} anchor="start">Five slots</Mark>{choices.map((n, k) => <g key={k}><Trace value={t => Math.sin(turn * n * t)} x1={20 + 72 * k} x2={92 + 72 * k} y={140} a={18} count={80} color={tone.sent} /><Cell x={42 + 72 * k} y={172} color={tone.total}>{n === 4 ? 1 : 0}</Cell></g>)}<Guide d={Array.from({ length: 6 }, (_, k) => `M${20 + 72 * k} 114V204`).join('')} color={c.muted} />
  </>;
}

function QuarterCycle() {
  return <FigurePlot x={48} y={36} w={332} h={130} xDomain={[0, 360]} yDomain={[-1.15, 1.15]} xTicks={[0, 90, 180, 270, 360]} yTicks={[-1, 0, 1]} xLabel="Place in the cycle (degrees)" yLabel="Level">{(px, py) => <><Curve points={samples(a => Math.cos(a * Math.PI / 180), 0, 360)} px={px} py={py} tone={tone.sent} width={3} /><Curve points={samples(a => -Math.sin(a * Math.PI / 180), 0, 360)} px={px} py={py} tone={tone.back} width={3} dash="7 4" /><Mark x={px(26)} y={py(1) - 2} anchor="start">cosine, for I</Mark><Mark x={px(250)} y={py(1.02) - 2} anchor="end">minus sine, for Q</Mark></>}</FigurePlot>;
}

function PointOnPlane() {
  const [x, y, r] = [150, 128, 104];
  const [tx, ty] = [x + 0.8 * 90, y - 0.6 * 90];
  return <>
    <Axes x={x} y={y} r={r} /><Guide d={`M${tx} ${ty}V${y}`} color={tone.back} width={2.2} /><Guide d={`M${tx} ${ty}H${x}`} color={tone.sent} width={2.2} /><path d={`M${x} ${y}H${tx}`} stroke={tone.sent} strokeWidth="4.5" /><path d={`M${x} ${y}V${ty}`} stroke={tone.back} strokeWidth="4.5" /><Arrow x1={x} y1={y} x2={tx} y2={ty} color={tone.total} width={3.2} head={10} />
    <Mark x={x + 40} y={y + 22} mono>0.8</Mark><Mark x={x - 10} y={y - 24} anchor="end" mono>0.6</Mark><Mark x={x + 50} y={y - 8}>37°</Mark><Mark x={282} y={64} anchor="start">length 1.0</Mark><Mark x={282} y={84} anchor="start">is the wave’s size</Mark><Mark x={282} y={150} anchor="start">the angle, 37°,</Mark><Mark x={282} y={168} anchor="start">is its phase</Mark>
  </>;
}

function AddTwoWaves() {
  const rows = [['0.8 of I', t => 0.8 * Math.cos(turn * 2 * t), tone.sent], ['0.6 of Q', t => -0.6 * Math.sin(turn * 2 * t), tone.back], ['added', t => Math.cos(turn * 2 * t + Math.atan2(0.6, 0.8)), tone.total]];
  return <>{rows.map(([name, value, color], k) => <g key={name}><Guide d={`M96 ${42 + 68 * k}H384`} color={c.grid} /><Mark x={12} y={47 + 68 * k} anchor="start">{name}</Mark><Trace value={value} x1={96} x2={384} y={42 + 68 * k} a={28} count={160} color={color} width={2.8} dash={k === 1 ? '7 4' : undefined} /></g>)}<Mark x={48} y={78} >+</Mark><Mark x={48} y={146}>=</Mark></>;
}

/* Analogue modulation */

const traceOf = settings => { const points = waveforms(settings).map(({ timeMs, value }) => [timeMs, value]); return points; };
function SizeAndPace() {
  const Panel = ({ y, mode, label }) => <FigurePlot x={40} y={y} w={344} h={86} xDomain={[0, 4]} yDomain={[-1.6, 1.6]} yTicks={[-1, 0, 1]} xTicks={mode === 'FM' ? [0, 1, 2, 3, 4] : []} yLabel={label} xLabel={mode === 'FM' ? 'Time (ms)' : undefined}>{(px, py) => <><Curve points={traceOf({ mode, strength: 0.5 })} px={px} py={py} tone={tone.sent} width={1.8} />{mode === 'AM' && [1, -1].map(side => <Curve key={side} points={samples(t => side * analogState({ mode, strength: 0.5, timeMs: t }).envelope, 0, 4)} px={px} py={py} tone={tone.total} width={2.4} dash="6 4" />)}</>}</FigurePlot>;
  return <><Panel y={40} mode="AM" label="AM: the size follows the message" /><Panel y={166} mode="FM" label="FM: the pace follows the message" /></>;
}

function MessageLines() {
  // Sideband sizes for a peak phase swing of 1.5, from the Bessel functions J0 to J3.
  const besselSizes = [0.512, 0.558, 0.232, 0.061];
  const lines = [[-3, besselSizes[3]], [-2, besselSizes[2]], [-1, besselSizes[1]], [0, besselSizes[0]], [1, besselSizes[1]], [2, besselSizes[2]], [3, besselSizes[3]]];
  const Row = ({ base, name, items, span, text }) => <g><Mark x={14} y={base - 78} anchor="start">{name}</Mark><path d={`M30 ${base}H380`} stroke={c.axis} strokeWidth="1.8" />{items.map(([n, h]) => <path key={n} d={`M${205 + 44 * n} ${base}V${base - 66 * h}`} stroke={n ? tone.sent : tone.limit} strokeWidth="5" />)}<Span x1={205 - 44 * span} x2={205 + 44 * span} y1={base + 34} y2={base + 34} /><Mark x={205} y={base + 54} mono>{text}</Mark></g>;
  return <><Row base={96} name="AM" items={[[-1, 0.25], [0, 1], [1, 0.25]]} span={1} text="4 kHz" /><Mark x={205} y={114}>carrier</Mark><Row base={236} name="FM" items={lines} span={2.5} text="10 kHz by Carson’s rule" /><Mark x={205} y={254}>carrier</Mark></>;
}

function PhaseOrFrequency() {
  const phases = [['message', t => Math.cos(turn * t), tone.total], ['FM pace', t => Math.cos(turn * t), tone.sent], ['PM pace', t => -Math.sin(turn * t), tone.back]];
  return <><Guide d="M212 20V206M268 20V206" color={c.muted} />{phases.map(([name, value, color], k) => <g key={name}><Guide d={`M100 ${44 + 66 * k}H384`} color={c.grid} /><Mark x={12} y={49 + 66 * k} anchor="start">{name}</Mark><Trace value={t => value(1.27 * t)} x1={100} x2={384} y={44 + 66 * k} a={24} color={color} width={2.8} dash={k === 2 ? '7 4' : undefined} /></g>)}</>;
}

/* Digital keying */

function SameBitsThreeWays() {
  const bits = [0, 1, 1, 0];
  return <>
    {bits.map((bit, k) => <Cell key={k} x={126 + 68 * k} y={10} color={tone.total}>{bit}</Cell>)}<Guide d={Array.from({ length: 5 }, (_, k) => `M${106 + 68 * k} 44V238`).join('')} color={c.muted} />
    {['ASK', 'FSK', 'BPSK'].map((mode, k) => <g key={mode}><Mark x={14} y={77 + 64 * k} anchor="start">{mode === 'BPSK' ? 'PSK' : mode}</Mark><path d={'M' + waveforms({ mode, strength: 0 }).map(({ timeMs, value }) => `${(106 + 68 * timeMs).toFixed(1)} ${(72 + 64 * k - 24 * value).toFixed(1)}`).join('L')} fill="none" stroke={tone.sent} strokeWidth="2.2" strokeLinejoin="round" /></g>)}
  </>;
}

function BitsPerSymbol() {
  const bits = '101100';
  const Row = ({ y, size, choices }) => { const count = 6 / size; const w = 240 / count; return <g><Mark x={12} y={y + 14} anchor="start">{choices}</Mark><Mark x={12} y={y + 31} anchor="start" color={c.muted}>choices</Mark>{Array.from({ length: count }, (_, k) => <Cell key={k} x={92 + w * k + 2} y={y} w={w - 4} h={36} color={tone.sent}>{bits.slice(k * size, (k + 1) * size)}</Cell>)}<Mark x={344} y={y + 23} anchor="start">{count}</Mark></g>; };
  return <><Mark x={92} y={24} anchor="start">The same six bits</Mark><Mark x={388} y={24} anchor="end">Symbols</Mark><Row y={38} size={1} choices="2" /><Row y={92} size={2} choices="4" /><Row y={146} size={3} choices="8" /></>;
}

function EvidencePerScheme() {
  return <>
    <Mark x={66} y={22}>ASK</Mark><Mark x={200} y={22}>FSK</Mark><Mark x={334} y={22}>PSK</Mark>
    <path d="M18 120H114M152 120H248" stroke={c.axis} strokeWidth="2" /><Bar x={44} base={120} w={26} h={20} color={tone.sent} text="0" /><Bar x={88} base={120} w={26} h={74} color={tone.sent} text="1" /><Guide d="M18 74H114" color={tone.limit} width={2} />
    <Bar x={178} base={120} w={26} h={8} color={tone.sent} text="3 kHz" /><Bar x={224} base={120} w={26} h={56} color={tone.sent} text="5 kHz" />
    <Guide d="M334 44V122" color={tone.limit} width={2} /><path d="M282 84H386" stroke={c.axis} strokeWidth="1.6" /><Dot x={296} y={84} color={tone.sent} /><Dot x={372} y={84} color={tone.sent} /><Mark x={296} y={66}>0</Mark><Mark x={372} y={66}>1</Mark>
    <Mark x={66} y={146}>How big?</Mark><Mark x={200} y={146}>Which pitch</Mark><Mark x={200} y={163}>is stronger?</Mark><Mark x={334} y={146}>Which side of</Mark><Mark x={334} y={163}>the reference?</Mark>
  </>;
}

/* Constellations */

function NearestPoint() {
  const [x, y, r] = [140, 126, 98];
  const at = (i, q) => [x + 58 * i, y - 58 * q];
  const [mx, my] = at(0.45, -1.35);
  return <>
    <rect x={x} y={y} width={r} height={r} fill={tone.total} fillOpacity=".14" /><Axes x={x} y={y} r={r} />
    {[[-1, 1, '01'], [1, 1, '11'], [-1, -1, '00'], [1, -1, '10']].map(([i, q, bits]) => { const [px, py] = at(i, q); return <g key={bits}><Guide d={`M${mx} ${my}L${px} ${py}`} color={bits === '10' ? tone.total : c.muted} width={bits === '10' ? 3 : 1.4} dash={bits === '10' ? 'none' : '4 4'} /><Square x={px} y={py} /><Mark x={px + 18 * i} y={py + (q > 0 ? -8 : 20)} mono>{bits}</Mark></g>; })}
    <path d={`M${mx - 6} ${my - 6}l12 12m0 -12l-12 12`} stroke={tone.back} strokeWidth="3" /><Mark x={270} y={82} anchor="start">The cross is what</Mark><Mark x={270} y={100} anchor="start">was received.</Mark><Mark x={270} y={150} anchor="start">Nearest point: 10</Mark>
  </>;
}

const grid = (levels, scale) => levels.flatMap(i => levels.map(q => [i / scale, q / scale]));
function SameEnergy() {
  const sets = [['BPSK', [[-1, 0], [1, 0]], '2.00', [[-1, 0], [1, 0]]], ['QPSK', grid([-1, 1], Math.SQRT2), '1.41', [[-0.707, -0.707], [0.707, -0.707]]], ['16-QAM', grid([-3, -1, 1, 3], Math.sqrt(10)), '0.63', [[-0.316, -0.949], [0.316, -0.949]]]];
  return <>{sets.map(([name, points, gap, [a, b]], k) => { const [x, y, u] = [68 + 132 * k, 100, 42]; return <g key={name}><Mark x={x} y={22}>{name}</Mark><circle cx={x} cy={y} r={u} fill="none" stroke={c.muted} strokeWidth="1.4" strokeDasharray="4 4" /><path d={`M${x - 60} ${y}H${x + 60}M${x} ${y - 60}V${y + 60}`} stroke={c.grid} strokeWidth="1.4" />{points.map(([i, q]) => <Square key={i + ',' + q} x={x + u * i} y={y - u * q} r={4} />)}<path d={`M${x + u * a[0]} ${y - u * a[1]}H${x + u * b[0]}`} stroke={tone.total} strokeWidth="2.6" /><Mark x={x} y={184}>{'gap ' + gap}</Mark></g>; })}<Mark x={200} y={210} color={c.muted}>The dashed circle marks the average energy.</Mark></>;
}

function GrayNeighbours() {
  const labels = ['00', '01', '11', '10'];
  return <>
    {labels.flatMap((a, i) => labels.map((b, q) => { const [x, y] = [70 + 66 * i, 214 - 54 * q]; const chosen = i === 1 && q === 2; const next = Math.abs(i - 1) + Math.abs(q - 2) === 1; return <g key={a + b}><rect x={x - 27} y={y - 17} width="54" height="34" rx="4" fill={chosen ? tone.total : next ? tone.sent : c.axis} fillOpacity={chosen ? 0.34 : next ? 0.2 : 0.05} stroke={chosen ? tone.total : next ? tone.sent : c.axis} strokeWidth={chosen ? 2.6 : 1.5} strokeDasharray={next ? '5 3' : undefined} /><Mark x={x} y={y + 5} mono>{a + b}</Mark></g>; }))}
    <Mark x={312} y={90} anchor="start">sent</Mark><Mark x={312} y={108} anchor="start" mono>0111</Mark><Mark x={312} y={152} anchor="start">Each dashed</Mark><Mark x={312} y={170} anchor="start">box differs by</Mark><Mark x={312} y={188} anchor="start">one bit.</Mark>
  </>;
}

/* Sampling, pulses and eyes */

const bump = t => raisedCosine(t, 0.5);
function ClockOnTrace() {
  const bits = [1, -1, -1, 1, -1];
  const level = t => bits.reduce((sum, bit, k) => sum + bit * bump(t - k), 0);
  const [x0, step, y] = [56, 72, 92];
  return <><Guide d="M14 92H388" color={c.axis} /><path d={'M' + samples(level, -0.5, 4.5, 200).map(([t, v]) => `${(x0 + step * t).toFixed(1)} ${(y - 44 * v).toFixed(1)}`).join('L')} fill="none" stroke={tone.back} strokeWidth="2.8" />{bits.map((bit, k) => <g key={k}><Guide d={`M${x0 + step * k} 28V158`} color={tone.total} width={1.8} /><Dot x={x0 + step * k} y={y - 44 * level(k)} /></g>)}<Span x1={x0} y1={172} x2={x0 + step} y2={172} /><Mark x={x0 + step / 2} y={194}>one symbol</Mark><Mark x={388} y={194} anchor="end">dots: readings on the clock</Mark></>;
}

function EchoOnCentre() {
  const [x0, step] = [110, 90];
  const rows = [['direct pulse', t => bump(t), tone.sent, 60], ['echo, half size', t => 0.5 * bump(t - 1), tone.back, 140]];
  return <><Guide d={`M${x0} 14V196M${x0 + step} 14V196M${x0 + 2 * step} 14V196`} color={c.muted} />{rows.map(([name, value, color, y], k) => <g key={name}><path d={`M20 ${y}H384`} stroke={c.axis} strokeWidth="1.4" /><Trace value={t => value((20 + 364 * t - x0) / step)} x1={20} x2={384} y={y} a={40} count={180} color={color} width={2.8} dash={k ? '7 4' : undefined} /><Mark x={384} y={y - 26} anchor="end">{name}</Mark></g>)}<Dot x={x0 + step} y={60} color={tone.sent} /><Dot x={x0 + step} y={120} color={tone.back} /><Mark x={x0 + step + 10} y={176} anchor="start">0 + 0.5</Mark>{['this', 'next', 'later'].map((name, k) => <Mark key={name} x={x0 + step * k} y={214}>{name}</Mark>)}</>;
}

function MultiplyAndAdd() {
  const reference = [1, 1, -1];
  const Table = ({ x, values, name, total }) => <g><Mark x={x + 60} y={22}>{name}</Mark>{values.map((v, k) => <g key={k}><Cell x={x + 42 * k} y={36} w={36} color={tone.back}>{show(v, 0)}</Cell><Cell x={x + 42 * k} y={84} w={36} color={tone.sent}>{show(reference[k], 0)}</Cell><Mark x={x + 18 + 42 * k} y={79} color={c.muted}>×</Mark><Mark x={x + 18 + 42 * k} y={134} mono>{show(v * reference[k], 0)}</Mark></g>)}<path d={`M${x} 144H${x + 120}`} stroke={c.axis} strokeWidth="1.6" /><Mark x={x + 60} y={166} mono>{'sum ' + total}</Mark></g>;
  return <><Mark x={12} y={55} anchor="start">received</Mark><Mark x={12} y={103} anchor="start">reference</Mark><Mark x={12} y={134} anchor="start">products</Mark><Table x={100} values={[1, 1, -1]} name="lined up" total="3" /><Table x={256} values={[1, -1, 1]} name="shifted" total="−1" /></>;
}

function NyquistPulses() {
  const values = [1, 1, -1];
  return <FigurePlot x={40} y={34} w={344} h={150} xDomain={[-2, 4]} yDomain={[-1.3, 1.6]} xTicks={[-2, -1, 0, 1, 2, 3, 4]} yTicks={[-1, 0, 1]} xLabel="Time (symbols)" yLabel="Level">{(px, py) => <>{values.map((v, k) => <Curve key={k} points={samples(t => v * raisedCosine(t - k, 0.35), -2, 4, 240)} px={px} py={py} tone={tone.sent} width={1.8} dash={['6 4', '2 4', '9 3 2 3'][k]} />)}<Curve points={samples(t => values.reduce((sum, v, k) => sum + v * raisedCosine(t - k, 0.35), 0), -2, 4, 240)} px={px} py={py} tone={tone.total} width={3} />{values.map((v, k) => <Dot key={k} x={px(k)} y={py(v)} color={tone.total} />)}</>}</FigurePlot>;
}

function RolloffAndBand() {
  const spectrum = (f, a) => { const x = Math.abs(f); const [lo, hi] = [(1 - a) / 2, (1 + a) / 2]; return x <= lo ? 1 : x >= hi ? 0 : 0.5 * (1 + Math.cos(Math.PI / a * (x - lo))); };
  return <FigurePlot x={40} y={36} w={344} h={130} xDomain={[-1.2, 1.2]} yDomain={[0, 1.1]} xTicks={[[-1, '−1'], [-0.5, '−½'], [0, 'centre'], [0.5, '½'], [1, '1']]} yTicks={[0, 1]} xLabel="Frequency from the carrier, in symbol rates" yLabel="Strength">{(px, py) => <>{[[0.001, undefined, tone.total], [0.35, '7 4', tone.sent], [1, '2 4', tone.back]].map(([a, dash, color]) => <Curve key={a} points={samples(f => spectrum(f, a), -1.2, 1.2, 480)} px={px} py={py} tone={color} width={2.8} dash={dash} />)}<Mark x={px(-0.56)} y={py(0.9)} anchor="end">α = 0</Mark><Mark x={px(0.62)} y={py(0.42)} anchor="start">0.35</Mark><Mark x={px(0.88)} y={py(0.16)} anchor="start">1</Mark></>}</FigurePlot>;
}

function EyeOpening() {
  const eye = eyeModel({ rolloff: 0.5, echoGain: 0.15, samplePhase: 0 });
  return <FigurePlot x={44} y={36} w={336} h={170} xDomain={[-1, 1]} yDomain={[-2, 2]} xTicks={[-1, -0.5, 0, 0.5, 1]} yTicks={[-1, 0, 1]} xLabel="Time from the decision (symbols)" yLabel="Level">{(px, py) => <>{eye.traces.map((trace, k) => <Curve key={k} points={trace.points} px={px} py={py} tone={trace.symbol > 0 ? tone.sent : tone.back} width={1.1} dash={trace.symbol > 0 ? undefined : '4 3'} />)}<Span x1={px(0)} x2={px(0)} y1={py(eye.lowestPositive)} y2={py(eye.highestNegative)} color={c.ink} width={2.6} /><Mark x={px(0) + 10} y={py(0) + 5} anchor="start">opening</Mark></>}</FigurePlot>;
}

/* Counting errors */

function BitsAndSymbols() {
  const wrong = { 6: [2], 13: [0], 17: [1, 3] };
  return <>
    <Mark x={14} y={22} anchor="start">20 symbols of 4 bits each</Mark>{Array.from({ length: 20 }, (_, k) => { const [x, y] = [16 + 75 * (k % 5), 36 + 36 * Math.floor(k / 5)]; return <g key={k}><rect x={x} y={y} width="66" height="26" rx="3" fill={wrong[k] ? tone.fault : c.axis} fillOpacity={wrong[k] ? 0.12 : 0.04} stroke={wrong[k] ? tone.fault : c.axis} strokeWidth={wrong[k] ? 2.4 : 1.2} />{[0, 1, 2, 3].map(b => wrong[k]?.includes(b) ? <path key={b} d={`M${x + 7 + 15 * b} ${y + 8}l9 9m0 -9l-9 9`} stroke={tone.fault} strokeWidth="2.6" /> : <circle key={b} cx={x + 11.5 + 15 * b} cy={y + 13} r="3" fill={c.muted} />)}</g>; })}
    <Mark x={14} y={204} anchor="start">Symbols: 3 wrong of 20</Mark><Mark x={386} y={204} anchor="end" mono>15%</Mark><Mark x={14} y={228} anchor="start">Bits: 4 wrong of 80</Mark><Mark x={386} y={228} anchor="end" mono>5%</Mark>
  </>;
}

function BerCurve() {
  const at = db => Math.log10(analyticBer('BPSK', db));
  return <FigurePlot x={58} y={36} w={322} h={160} xDomain={[-2, 10]} yDomain={[-6, 0]} xTicks={[-2, 0, 3, 6, 9]} yTicks={[[0, '1'], [-2, '1/100'], [-4, '10⁻⁴'], [-6, '10⁻⁶']]} xLabel="Energy per bit ÷ noise density (dB)" yLabel="Chance that a bit is wrong">{(px, py) => <><Curve points={samples(at, -2, 10, 120)} px={px} py={py} tone={tone.fault} width={3} />{[[0, '79 in 1,000'], [6, '2.4 in 1,000']].map(([db, text]) => <g key={db}><Dot x={px(db)} y={py(at(db))} color={tone.fault} /><Mark x={px(db) + 10} y={py(at(db)) - 8} anchor="start">{text}</Mark></g>)}</>}</FigurePlot>;
}

function ErrorTail() {
  const sigma = 1 / Math.SQRT2;
  const bell = centre => v => Math.exp(-((v - centre) ** 2) / (2 * sigma ** 2));
  return <FigurePlot x={20} y={30} w={364} h={130} xDomain={[-3, 3]} yDomain={[0, 1.15]} xTicks={[[-1, 'sent 0'], [0, 'limit'], [1, 'sent 1']]} xLabel="Received value">{(px, py) => <><Area points={samples(bell(1), -3, 0, 60)} px={px} py={py} tone={tone.fault} opacity={0.5} /><Curve points={samples(bell(-1), -3, 3, 120)} px={px} py={py} tone={tone.back} width={2.6} dash="7 4" /><Curve points={samples(bell(1), -3, 3, 120)} px={px} py={py} tone={tone.sent} width={2.8} /><Guide d={`M${px(0)} ${py(0)}V${py(1.15)}`} color={tone.limit} width={2.4} /><Mark x={px(-2.9)} y={py(0.72)} anchor="start">sent as 1,</Mark><Mark x={px(-2.9)} y={py(0.72) + 17} anchor="start">read as 0</Mark><Arrow x1={px(-2.05)} y1={py(0.45)} x2={px(-0.45)} y2={py(0.1)} color={tone.fault} /></>}</FigurePlot>;
}

export default {
  'changing-a-carrier': [252, ThreeChanges],
  'symbol-slots': [214, SymbolSlots],
  'quarter-cycle': [218, QuarterCycle],
  'carrier-and-iq': [250, PointOnPlane],
  'add-two-waves': [218, AddTwoWaves],
  'analog-modulation': [304, SizeAndPace],
  'message-lines': [304, MessageLines],
  'phase-or-frequency': [214, PhaseOrFrequency],
  'digital-keying': [244, SameBitsThreeWays],
  'bits-per-symbol': [196, BitsPerSymbol],
  'evidence-per-scheme': [176, EvidencePerScheme],
  'constellations': [240, NearestPoint],
  'same-energy': [222, SameEnergy],
  'gray-neighbours': [244, GrayNeighbours],
  'reading-a-sampled-pulse': [206, ClockOnTrace],
  'echo-on-centre': [226, EchoOnCentre],
  'multiply-and-add': [180, MultiplyAndAdd],
  'nyquist-pulses': [238, NyquistPulses],
  'rolloff-and-band': [220, RolloffAndBand],
  'pulse-shaping-and-eyes': [260, EyeOpening],
  'measuring-error': [250, BerCurve],
  'bits-and-symbols': [240, BitsAndSymbols],
  'error-tail': [214, ErrorTail],
};
