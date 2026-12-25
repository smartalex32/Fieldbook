import React from 'react';
import { airyBrightness, mirrorFringes } from '../labs/models.js';
import { AngleArc, Arrow, c, Curve, Detector, Dot, FieldArrow, FigurePlot, Glass, Guide, Label, Line, Mark, Mirror, Note, Picture, Ray, samples, Span, Strip, tone, Unit } from './parts.jsx';

function Michelson() {
  const [x, y] = [176, 104];
  return <><Unit x={40} y={y} w={60}>source</Unit><Ray points={[[70, y], [x, y]]} width={3} /><Line d={`M${x - 16} ${y + 16}L${x + 16} ${y - 16}`} color={tone.glass} width={5} /><Ray points={[[x - 4, y], [x - 4, 34]]} /><Ray points={[[x + 4, 34], [x + 4, y]]} /><Mirror x={x} y={28} h={50} turn={-90} /><Ray points={[[x, y - 4], [312, y - 4]]} color={tone.second} dash="7 4" /><Ray points={[[312, y + 6], [x, y + 6]]} color={tone.second} dash="7 4" /><Mirror x={318} y={y} h={50} />
    <Ray points={[[x, y + 4], [x, 164]]} color={tone.total} width={3} /><g transform={`rotate(90 ${x} 166)`}><Detector x={x} y={166} h={40} /></g><Mark x={x + 34} y={26} anchor="start">fixed mirror</Mark><Mark x={x - 20} y={y - 24} anchor="end">splitter</Mark><Mark x={312} y={y - 38} color={tone.second}>moving mirror</Mark><Arrow x1={340} y1={y} x2={372} y2={y} color={tone.second} width={2.6} /><Arrow x1={372} y1={y} x2={340} y2={y} color={tone.second} width={2.6} /><Mark x={x + 34} y={178} anchor="start">detector</Mark></>;
}

function IndicationToValue() {
  return <FigurePlot x={48} y={34} w={326} h={130} xDomain={[0, 2]} yDomain={[0, 640]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[[0, '0'], [316.4, '316'], [474.6, '475'], [632.8, '633']]} xLabel="Fringes counted (the indication)" yLabel="Mirror motion (nm)">{(px, py) => <><Curve points={[[0, 0], [2, 632.8]]} px={px} py={py} tone={tone.limit} /><Guide d={`M${px(1.5)} ${py(0)}V${py(474.6)}H${px(0)}`} color={tone.reading} width={2} /><Dot x={px(1.5)} y={py(474.6)} color={tone.reading} /><Mark x={px(0.55)} y={py(400)} color={tone.limit}>calibrated relation</Mark></>}</FigurePlot>;
}

function FineOrTrue() {
  const x = v => 60 + (v - 101.5) * 160;
  const row = (y, value, half, name, color) => <g key={name}><Mark x={14} y={y - 26} anchor="start" color={color}>{name}</Mark><Line d={`M${x(value - half)} ${y}H${x(value + half)}M${x(value - half)} ${y - 8}v16M${x(value + half)} ${y - 8}v16`} color={color} width={2.6} /><Dot x={x(value)} y={y} r={6} color={color} /></g>;
  return <>{row(56, 102.437, 0.5, 'A shows 102.437 µm, uncertainty 0.5', tone.second)}{row(118, 102.1, 0.1, 'B shows 102.1 µm, uncertainty 0.1', tone.reading)}<Line d="M44 150H388" width={1.6} />{[102, 102.5, 103].map(v => <g key={v}><Line d={`M${x(v)} 145v10`} width={1.6} /><Label x={x(v)} y={174} size={13} mono weight={500} tone={c.muted}>{v}</Label></g>)}<Note x={200} y={196}>more digits on A, but a less certain value</Note></>;
}

function MirrorMoves() {
  const [y, from, to] = [66, 236, 300];
  return <><Line d={`M20 ${y}H${to}`} color={c.grid} width={1.4} /><Ray points={[[20, y - 12], [from, y - 12]]} /><Ray points={[[from, y + 2], [20, y + 2]]} /><Line d={`M${from + 4} ${y - 12}H${to - 6}M${to - 6} ${y + 2}H${from + 4}`} color={tone.second} width={3} dash="6 4" /><Line d={`M${from} ${y - 34}V${y + 26}`} color={tone.frame} width={4} dash="5 4" /><Mirror x={to} y={y - 4} h={60} /><Mark x={from} y={20}>before</Mark><Mark x={to + 6} y={20}>after</Mark>
    <Span x1={from} x2={to} y1={y + 40} y2={y + 40} color={tone.limit} /><Mark x={(from + to) / 2} y={y + 60} color={tone.limit}>x = 79.1 nm</Mark><Mark x={20} y={y + 46} anchor="start" color={tone.second}>extra path, dashed:</Mark><Mark x={20} y={y + 65} anchor="start" color={tone.second}>out and back, 158.2 nm</Mark><Note x={200} y={y + 94}>158.2 nm is a quarter of the 632.8 nm wavelength</Note></>;
}

function Quadrature() {
  const [cx, cy, r] = [66, 98, 42];
  return <><circle cx={cx} cy={cy} r={r} fill="none" stroke={c.axis} strokeWidth="1.4" /><Line d={`M${cx - 52} ${cy}H${cx + 52}M${cx} ${cy - 52}V${cy + 52}`} width={1.4} /><FieldArrow x={cx} y={cy} length={r} degrees={90} color={tone.light} /><FieldArrow x={cx} y={cy} length={r} degrees={-90} color={tone.second} dash="5 3" /><Mark x={cx} y={34}>+79.1 nm</Mark><Mark x={cx} y={172} color={tone.second}>−79.1 nm</Mark>
    <FigurePlot x={168} y={46} w={214} h={104} xDomain={[-316.4, 316.4]} yDomain={[-1.1, 1.1]} xTicks={[[-316.4, '−316'], [-79.1, '−79'], [79.1, '79'], [316.4, '316']]} yTicks={[-1, 0, 1]} xLabel="Mirror motion (nm)">{(px, py) => <><Curve points={samples(x => mirrorFringes(x).cosine, -316.4, 316.4, 120)} px={px} py={py} tone={tone.light} /><Curve points={samples(x => mirrorFringes(x).sine, -316.4, 316.4, 120)} px={px} py={py} tone={tone.reading} dash="7 4" />{[-79.1, 79.1].map(x => <g key={x}><Dot x={px(x)} y={py(0)} color={tone.light} /><Dot x={px(x)} y={py(mirrorFringes(x).sine)} color={tone.reading} open /></g>)}</>}</FigurePlot><Mark x={382} y={20} anchor="end">cosine: solid. <tspan fill={tone.reading}>sine: dashed</tspan></Mark></>;
}

function SameChange() {
  const bar = (y, end, text, color) => <g><rect x="20" y={y} width={end - 20} height="26" fill={color} fillOpacity=".25" stroke={color} strokeWidth="2" /><Mark x={30} y={y + 18} anchor="start">{text}</Mark></g>;
  return <>{bar(26, 270, 'length on the old scale', tone.frame)}{bar(66, 304, 'length on the new scale', tone.reading)}<Guide d="M270 20V128M304 60V128" /><Span x1={270} x2={304} y1={122} y2={122} color={tone.total} /><Mark x={287} y={144} color={tone.total}>compare this change</Mark><Note x={20} y={168} anchor="start">the change is drawn far too large</Note></>;
}

function ResidualLine() {
  const x = um => 36 + um * 5400;
  const y = 98;
  return <><rect x={x(0.03)} y="58" width={x(0.05) - x(0.03)} height="40" fill={tone.reading} fillOpacity=".2" /><Line d={`M20 ${y}H384`} width={1.8} />{[0, 0.01, 0.02, 0.03, 0.04, 0.05, 0.06].map(um => <g key={um}><Line d={`M${x(um)} ${y - 5}v10`} width={1.6} />{um * 100 % 2 < 1 && <Label x={x(um)} y={y + 24} size={13} mono weight={500} tone={c.muted}>{um.toFixed(2)}</Label>}</g>)}<Dot x={x(0.03)} y={y} r={6} color={tone.light} open /><Dot x={x(0.04)} y={78} r={6} color={tone.reading} /><Line d={`M${x(0.03)} 78H${x(0.05)}M${x(0.03)} 71v14M${x(0.05)} 71v14`} color={tone.reading} width={2.4} /><Mark x={x(0.029)} y={84} anchor="end">predicted 0.030</Mark><Mark x={x(0.04)} y={20} color={tone.reading}>measured 0.04 ± 0.01</Mark><Span x1={x(0.03)} x2={x(0.04)} y1={44} y2={44} color={tone.total} /><Mark x={x(0.03) - 8} y={49} anchor="end" color={tone.total}>residual +0.010</Mark><Mark x={200} y={148}>change in length (µm)</Mark></>;
}

function TiltAndOffset() {
  const tilt = 9;
  const stage = (dx, turn, dash) => <g transform={`translate(${dx} 0) rotate(${turn} 150 54)`}><rect x="110" y="46" width="80" height="104" fill={tone.frame} fillOpacity={dash ? 0.05 : 0.2} stroke={tone.frame} strokeWidth="2" strokeDasharray={dash} /><circle cx="150" cy="54" r="5" fill={tone.reading} /><circle cx="150" cy="136" r="5" fill={tone.fault} /></g>;
  const shift = 82 * Math.sin(tilt * Math.PI / 180);
  return <>{stage(0, 0, '5 4')}{stage(0, tilt)}<Guide d="M20 54H380" color={tone.reading} /><Guide d="M20 136H380" color={tone.fault} /><Mark x={380} y={46} anchor="end" color={tone.reading}>scale is read here</Mark><Mark x={380} y={128} anchor="end" color={tone.fault}>sample sits here</Mark><Span x1={64} x2={64} y1={54} y2={136} /><Mark x={56} y={100} anchor="end">offset</Mark><Span x1={150 - shift} x2={150} y1={160} y2={160} color={tone.total} /><Mark x={150} y={184} color={tone.total}>length error</Mark><Note x={236} y={90} anchor="start">10 mm × 10 µrad</Note><Note x={236} y={108} anchor="start">= 0.10 µm of error</Note></>;
}

const spots = separation => Array.from({ length: 25 }, (_, r) => Array.from({ length: 49 }, (_, k) => { const at = (dx) => airyBrightness(Math.hypot((k - 24) / 12 - dx, (r - 12) / 12) * 1.22); return (at(-separation / 2) + at(separation / 2)) / 1.05; }));
const pairs = [[0.5, 'half as far apart'], [1, 'just resolved']].map(([s, name]) => [s, name, spots(s)]);
function TwoSpots() {
  return <>{pairs.map(([s, name, rows], k) => { const x = 16 + 196 * k; return <g key={s}><Mark x={x + 86} y={20}>{name}</Mark><Picture x={x} y={30} cell={3.5} rows={rows} max={Math.max(...pairs[0][2].flat())} /><FigurePlot x={x} y={128} w={171.5} h={66} xDomain={[-2, 2]} yDomain={[0, 2.1]}>{(px, py) => <><Curve points={samples(at => airyBrightness((at - s / 2) * 1.22), -2, 2, 100)} px={px} py={py} tone={tone.light} width={1.6} dash="4 3" /><Curve points={samples(at => airyBrightness((at + s / 2) * 1.22), -2, 2, 100)} px={px} py={py} tone={tone.second} width={1.6} dash="4 3" /><Curve points={samples(at => airyBrightness((at - s / 2) * 1.22) + airyBrightness((at + s / 2) * 1.22), -2, 2, 100)} px={px} py={py} tone={tone.total} width={2.8} /></>}</FigurePlot></g>; })}<Note x={200} y={216}>solid: the total. dashed: each spot alone</Note></>;
}

function LightThereAndBack() {
  return <><Unit x={56} y={36} w={88}>instrument</Unit><path d="M8 150Q60 144 110 150T220 148T392 152V170H8Z" fill={tone.frame} fillOpacity=".25" stroke={tone.frame} strokeWidth="2" /><Ray points={[[46, 54], [46, 147]]} width={3} /><Ray points={[[66, 147], [66, 54]]} color={tone.second} dash="7 4" width={3} /><Span x1={96} x2={96} y1={54} y2={147} /><Mark x={106} y={104} anchor="start">range 6.0 m</Mark>
    <Line d="M212 112H388" width={1.6} /><Line d="M226 112V62" color={tone.light} width={5} /><Line d="M366 112V86" color={tone.second} width={5} /><Mark x={226} y={54}>sent</Mark><Mark x={360} y={78} color={tone.second}>return</Mark><Span x1={226} x2={366} y1={126} y2={126} color={tone.limit} /><Mark x={296} y={104} color={tone.limit}>40 ns</Mark><Mark x={296} y={26}>40 ns covers 12 m</Mark></>;
}

function LengthRuler() {
  const x = power => 34 + (power + 9) * 32;
  const items = [[-7.1, 'phase: motion of 79 nm', tone.light, 44], [-6.29, 'imaging: spots 0.52 µm apart', tone.second, 76], [0.778, 'timing: a surface 6 m away', tone.reading, 108]];
  return <><Line d={`M${x(-9)} 140H${x(2)}`} width={2.4} />{[[-9, '1 nm'], [-6, '1 µm'], [-3, '1 mm'], [0, '1 m']].map(([p, text]) => <g key={p}><Line d={`M${x(p)} 133v14`} /><Mark x={x(p)} y={166}>{text}</Mark></g>)}{items.map(([p, text, color, y]) => <g key={text}><Guide d={`M${x(p)} ${y + 4}V140`} color={color} /><Dot x={x(p)} y={140} r={6} color={color} /><Mark x={p > 0 ? x(p) + 12 : x(p) - 6} y={y - 2} anchor={p > 0 ? 'end' : 'start'} color={color}>{text}</Mark></g>)}<Note x={200} y={18}>each numbered step is 1,000 times longer</Note></>;
}

export default {
  'metrology-overview': [198, Michelson],
  'indication-to-value': [210, IndicationToValue],
  'fine-or-true': [204, FineOrTrue],
  'interferometric-displacement': [168, MirrorMoves],
  quadrature: [194, Quadrature],
  'same-change': [176, SameChange],
  'measurement-evidence': [158, ResidualLine],
  'tilt-and-offset': [194, TiltAndOffset],
  'two-spots': [224, TwoSpots],
  'light-there-and-back': [178, LightThereAndBack],
  'imaging-and-ranging': [176, LengthRuler],
};
