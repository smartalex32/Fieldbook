import React from 'react';
import { contributions, coverage, revisitSeconds, roughParts, rowPower, surface } from '../labs/foundations/antenna-models.js';
import { AngleArc, Arrow, Boat, Building, c, Cross, Curve, Dish, Dots, Echo, FigurePlot, Fronts, Grid, Guide, Land, Line, linePath, Mark, Note, Plane, samples, Sent, Span, tone, wavePath } from './parts-a.jsx';

const row = { count: 12, spacing: 0.5 };
const rad = Math.PI / 180;
/** Pattern drawn as a closed outline. `at` maps power to a radius. */
const outline = (x, y, r, power, from = -90, to = 90, turn = 0) => 'M' + samples(a => power(a), from, to, 240).map(([a, p]) => `${(x + r * p * Math.cos((a + turn) * rad)).toFixed(1)} ${(y - r * p * Math.sin((a + turn) * rad)).toFixed(1)}`).join('L') + 'Z';

function PatternAround() {
  const o = [74, 104]; const p = a => Math.sqrt(rowPower({ count: 6, spacing: 0.5 }, a));
  return <><path d={outline(o[0], o[1], 270, p)} fill={tone.sent} fillOpacity=".18" stroke={tone.sent} strokeWidth="2.4" /><Dish x={o[0] - 8} y={o[1]} s={1.3} /><Guide d={`M${o[0]} ${o[1]}H386`} /><Mark x={262} y={60}>main beam: strong</Mark><Mark x={106} y={40} anchor="start">weak side lobe</Mark><Guide d="M118 46L102 74" color={c.ink} dash="" width={1.4} /><Mark x={222} y={196}>distance from the antenna shows the response</Mark></>;
}

function TorchCone() {
  const o = [40, 100]; const k = Math.tan(9 * rad);
  return <><path d={`M${o[0]} ${o[1]}L372 ${o[1] - 332 * k}V${o[1] + 332 * k}Z`} fill={tone.sent} fillOpacity=".16" stroke={tone.sent} strokeWidth="1.8" /><Dish x={30} y={100} />{[150, 350].map(x => <Span key={x} x1={x} x2={x} y1={o[1] - (x - o[0]) * k} y2={o[1] + (x - o[0]) * k} />)}<Mark x={160} y={105} anchor="start">narrow patch</Mark><Mark x={342} y={105} anchor="end">wide patch</Mark><AngleArc cx={o[0]} cy={o[1]} r={62} startDeg={-9} endDeg={9} color={c.ink} /><Mark x={96} y={146}>same angle</Mark><Mark x={200} y={186}>the same beam, seen at two distances</Mark></>;
}

function OpeningAdds() {
  const chain = (x, y, list, k) => { const all = list.reduce((l, [a, b]) => [...l, [l.at(-1)[0] + a, l.at(-1)[1] + b]], [[0, 0]]); const mid = v => (Math.min(...all.map(q => q[v])) + Math.max(...all.map(q => q[v]))) / 2; let p = [x - mid(0) * k, y + mid(1) * k]; return list.map(([a, b], i) => { const q = [p[0] + a * k, p[1] - b * k]; const el = <Arrow key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} color={tone.echo} width={2.2} head={5} />; p = q; return el; }); };
  const panel = (y, tilt, name, result) => <g><Line d={`M150 ${y - 38}V${y + 38}`} color={c.ink} width={6} />{[0, 1, 2].map(k => { const x = 40 + 34 * k; const d = 38 * Math.tan(tilt * rad); return <Line key={k} d={`M${x - d} ${y - 38}L${x + d} ${y + 38}`} color={tone.sent} />; })}<Mark x={12} y={y - 48} anchor="start">{name}</Mark><Mark x={290} y={y + 48}>{result}</Mark></g>;
  return <>{panel(66, 0, 'from straight ahead', 'all in step: strong')}{chain(290, 60, contributions({ count: 8, spacing: 0.5 }, 0), 176)}{panel(176, 16, 'from slightly to the side', 'out of step: weak')}{chain(290, 162, contributions({ count: 8, spacing: 0.5 }, 13), 150)}<Note x={150} y={234}>opening</Note></>;
}

function GainArea() {
  return <>{[[52, 16, 'gain ×1'], [168, 32, 'gain ×4'], [312, 64, 'gain ×16']].map(([x, r, name]) => <g key={r}><circle cx={x} cy={84} r={r} fill={tone.echo} fillOpacity=".22" stroke={tone.echo} strokeWidth="2.2" /><Mark x={x} y={174}>{name}</Mark></g>)}<Mark x={52} y={194}>area ×1</Mark><Mark x={168} y={194}>area ×4</Mark><Mark x={312} y={194}>area ×16</Mark></>;
}

function BeamFootprint() {
  const o = [30, 98]; const x = 312; const h = 30;
  return <><path d={`M${o[0] + 10} ${o[1]}L${x} ${o[1] - h}V${o[1] + h}Z`} fill={tone.sent} fillOpacity=".18" stroke={tone.sent} strokeWidth="1.8" /><Dish x={o[0]} y={o[1]} /><Span x1={x + 10} x2={x + 10} y1={o[1] - h} y2={o[1] + h} /><Mark x={x + 20} y={o[1] - 2} anchor="start">200 m</Mark><Note x={x + 20} y={o[1] + 16} anchor="start">across</Note><Mark x={136} y={70}>0.95° wide</Mark><Span x1={o[0] + 8} x2={x} y1={146} y2={146} /><Mark x={172} y={166}>12 km</Mark>
    <Boat x={x - 30} y={o[1] + 3} s={0.42} /><path d={`M${x - 30} 26V${o[1] - 14}`} stroke={tone.echo} strokeWidth="2" /><Mark x={x - 36} y={26} anchor="end" color={tone.echo}>one boat can be placed more finely</Mark></>;
}

function ShipInSidelobe() {
  const o = [36, 150]; const p = a => Math.max(0.02, Math.sqrt(rowPower({ count: 10, spacing: 0.5 }, a)));
  return <><path d={outline(o[0], o[1], 250, p, -25, 90, 6)} fill={tone.sent} fillOpacity=".16" stroke={tone.sent} strokeWidth="2" /><Dish x={o[0] - 6} y={o[1]} tilt={6} /><path d="M344 116l22 -4l-3 8q-10 4 -18 1Z" fill={tone.frame} stroke={c.ink} strokeWidth="1.6" /><Mark x={352} y={142}>kayak</Mark><g transform="translate(262 48)"><path d="M-52 0H60L48 18H-44ZM-40 0V-16H10V0M20 0V-24H40V0" fill={tone.frame} fillOpacity=".4" stroke={c.ink} strokeWidth="1.8" /></g><Echo x1={206} y1={60} x2={96} y2={122} color={tone.fault} width={3} /><Mark x={106} y={66} color={tone.fault}>through a side lobe</Mark><Mark x={262} y={86}>50 dB stronger ship</Mark><Mark x={206} y={196}>−44 dB both ways: ship still 6 dB stronger</Mark></>;
}

function WireAntennas() {
  const rods = (x, y, lengths, gap) => <><Line d={`M${x} ${y}h${gap * (lengths.length - 1)}`} width={2} />{lengths.map((h, k) => <Line key={k} d={`M${x + gap * k} ${y - h}V${y + h}`} color={c.ink} width={3} />)}</>;
  return <><Line d="M56 34V70M56 76V112" color={tone.sent} width={4} /><Mark x={56} y={138}>dipole</Mark><Note x={56} y={156}>two rods</Note><Line d="M142 73h80" width={2} />{[36, 0, 26, 25, 24].map((h, k) => h > 0 && <Line key={k} d={`M${142 + 20 * k} ${73 - h}V${73 + h}`} color={c.ink} width={3} />)}<Line d="M162 41V70M162 76V105" color={tone.sent} width={4} /><Mark x={170} y={26} color={tone.sent}>driven</Mark><Mark x={182} y={138}>Yagi</Mark><Note x={182} y={156}>one direction</Note>{rods(280, 73, [40, 32, 25, 20, 16], 20)}<Mark x={320} y={138}>log-periodic</Mark><Note x={320} y={156}>many frequencies</Note></>;
}

function ApertureAntennas() {
  return <><path d="M34 34Q6 78 34 122" fill="none" stroke={c.ink} strokeWidth="4" /><Dots points={[[74, 78]]} color={tone.sent} /><Guide d="M70 76L26 52H112M70 80L26 104H112" color={tone.sent} dash="" width={1.6} /><Mark x={66} y={146}>dish and feed</Mark>
    <path d="M156 34Q128 78 156 122" fill="none" stroke={c.ink} strokeWidth="4" /><path d="M196 66Q188 78 196 90" fill="none" stroke={c.ink} strokeWidth="4" /><Dots points={[[146, 78]]} color={tone.sent} /><Guide d="M150 77L190 70L149 52H232M150 79L190 86L149 104H232" color={tone.sent} dash="" width={1.6} /><Mark x={190} y={146}>second mirror</Mark>
    <rect x={282} y={38} width="84" height="80" rx="4" fill={tone.frame} fillOpacity=".15" stroke={c.ink} strokeWidth="2" />{Array.from({ length: 16 }, (_, k) => <path key={k} d={`M${294 + (k % 4) * 18} ${50 + Math.floor(k / 4) * 18}h8`} stroke={tone.sent} strokeWidth="4" />)}<Mark x={324} y={146}>slots or modules</Mark></>;
}

function CoverageShapes() {
  const kinds = [['pencil', 3], ['fan', 8], ['shaped', 3]];
  return <>{kinds.map(([kind, tilt], k) => { const o = [14 + 130 * k, 118]; const fn = coverage(kind, tilt); const pts = samples(fn, 0, 60, 120).map(([a, r]) => `${(o[0] + r * 0.64 * Math.cos(a * rad)).toFixed(1)} ${(o[1] - r * 5 * Math.sin(a * rad)).toFixed(1)}`); return <g key={kind}><path d={`M${o.join(' ')}L${pts.join('L')}Z`} fill={tone.sent} fillOpacity=".2" stroke={tone.sent} strokeWidth="2" /><Guide d={`M${o[0] - 4} ${o[1]}h118`} dash="" color={tone.frame} /><Mark x={o[0] + 54} y={142}>{['pencil', 'fan', 'shaped'][k]}</Mark><Note x={o[0] + 54} y={160}>{['far, one height', 'near, many heights', 'follows a height'][k]}</Note></g>; })}</>;
}

function RowAndPanel() {
  const element = (x, y) => <rect key={`${x} ${y}`} x={x} y={y} width="9" height="9" fill={tone.frame} fillOpacity=".35" stroke={c.ink} strokeWidth="1.4" />;
  const eight = [0, 1, 2, 3, 4, 5, 6, 7];
  const half = (x, name, elements, beam, note) => <g><Mark x={x} y={20}>{name}</Mark>{elements}<Arrow x1={x} y1={128} x2={x} y2={148} color={tone.sent} width={2.4} /><rect x={x - 48} y={152} width="96" height="96" fill="none" stroke={tone.frame} strokeWidth="1.6" /><ellipse cx={x} cy={200} rx={7} ry={beam} fill={tone.sent} fillOpacity=".35" stroke={tone.sent} strokeWidth="2" /><Mark x={x} y={268}>{note[0]}</Mark><Note x={x} y={286}>{note[1]}</Note></g>;
  return <>{half(100, 'a row', eight.map(k => element(52 + 12.4 * k, 72)), 43, ['fan beam', 'narrow sideways only'])}{half(300, 'a square panel', eight.flatMap(r => eight.map(k => element(252 + 12.4 * k, 30 + 12 * r))), 7, ['pencil beam', 'narrow both ways'])}<Mark x={200} y={196}>patch</Mark><Mark x={200} y={213}>of sky</Mark><Guide d="M200 20V176M200 224V288" color={c.grid} dash="" /></>;
}

function SumDifference() {
  const a = x => Math.exp(-(((x + 0.5) / 0.9) ** 2)); const b = x => Math.exp(-(((x - 0.5) / 0.9) ** 2));
  return <><FigurePlot x={34} y={32} w={150} h={100} xDomain={[-2, 2]} yDomain={[0, 1.1]} xTicks={[[0, 'centre']]}>{(px, py) => <><Curve points={samples(a, -2, 2)} px={px} py={py} tone={tone.echo} /><Curve points={samples(b, -2, 2)} px={px} py={py} tone={tone.echo} dash="6 4" /><Line d={`M${px(0.35)} ${py(0)}V${py(1.05)}`} color={c.ink} width={1.6} /><Mark x={px(-1.1)} y={20}>left</Mark><Mark x={px(1.1)} y={20}>right</Mark></>}</FigurePlot>
    <FigurePlot x={234} y={32} w={150} h={100} xDomain={[-1, 1]} yDomain={[-1.05, 1.05]} xTicks={[[0, 'centre']]} yTicks={[0]}>{(px, py) => { const f = x => (b(x) - a(x)) / (b(x) + a(x)); return <><Curve points={samples(f, -1, 1)} px={px} py={py} tone={tone.echo} /><circle cx={px(0.35)} cy={py(f(0.35))} r="5" fill={tone.echo} stroke={c.plot} strokeWidth="1.5" /><Mark x={309} y={20}>difference ÷ sum</Mark></>; }}</FigurePlot><Note x={108} y={176}>two beams, one echo</Note><Note x={309} y={176}>gives the angle</Note></>;
}

function PhaseSteps() {
  const n = 5; const gap = 56; const x0 = 78; const y = 142; const a = 30 * rad;
  return <>{Array.from({ length: n }, (_, k) => <g key={k}><path d={`M${x0 + gap * k - 9} ${y - 10}h18l-9 14Z`} fill={c.plot} stroke={c.ink} strokeWidth="2" /><Mark x={x0 + gap * k} y={y + 26} mono>{`${k ? '−' : ''}${90 * k}°`}</Mark></g>)}
    <Line d={`M${x0 + gap * 4} ${y - 12}l${-gap * 4 * Math.cos(a) ** 2} ${-gap * 4 * Math.cos(a) * Math.sin(a)}`} color={tone.sent} width={2.4} />{[0, 1, 2, 3].map(k => { const d = gap * (4 - k) * Math.sin(a); return <Guide key={k} d={`M${x0 + gap * k} ${y - 12}l${d * Math.sin(a)} ${-d * Math.cos(a)}`} color={tone.sent} />; })}
    <Sent x1={218} y1={81} x2={246} y2={33} /><Mark x={256} y={34} anchor="start">beam at 30°</Mark><Mark x={14} y={52} anchor="start">each path is</Mark><Mark x={14} y={70} anchor="start">λ/4 longer</Mark><Span x1={x0} x2={x0 + gap} y1={y + 42} y2={y + 42} /><Mark x={x0 + gap / 2} y={y + 62}>λ/2</Mark><Note x={250} y={y + 52}>phase added to each element</Note></>;
}

function WhereItAdds() {
  const tri = (x, y) => <path d={`M${x} ${y - 6}v12l10 -6Z`} fill={c.plot} stroke={c.ink} strokeWidth="1.8" />;
  const col = (k, name, sub, join, adc) => { const x = 14 + 130 * k; return <g><Mark x={x + 52} y={20}>{name}</Mark>{[0, 1, 2, 3].map(i => { const y = 44 + 26 * i; const end = join === 'all' ? 84 : join === 'pairs' ? (i < 2 ? 57 : 109) : y; return <g key={i}>{tri(x, y)}<path d={`M${x + 12} ${y}H${x + 32}L${x + 50} ${end}H${x + 62}`} fill="none" stroke={tone.echo} strokeWidth="1.8" /></g>; })}{adc.map(y => <g key={y}><rect x={x + 62} y={y - 10} width="38" height="20" rx="3" fill={tone.echo} fillOpacity=".2" stroke={tone.echo} strokeWidth="1.6" /><Mark x={x + 81} y={y + 5}>123</Mark></g>)}<Note x={x + 52} y={154}>{sub}</Note></g>; };
  return <>{col(0, 'analogue', 'one beam', 'all', [84])}{col(1, 'hybrid', 'a few beams', 'pairs', [57, 109])}{col(2, 'digital', 'many beams', 'none', [44, 70, 96, 122])}<Mark x={200} y={182}>123: the signal is turned into numbers</Mark></>;
}

function ScanBudget() {
  const x = s => 74 + s * 37;
  return <><Mark x={66} y={52} anchor="end">120</Mark><Mark x={66} y={112} anchor="end">480</Mark><Note x={8} y={20} anchor="start">beam positions</Note>{[[120, 34], [480, 94]].map(([n, y]) => { const t = revisitSeconds(n, 12, 3); return <g key={n}><rect x={x(0)} y={y} width={x(t) - x(0)} height="28" fill={tone.sent} fillOpacity=".25" stroke={tone.sent} strokeWidth="1.8" />{Array.from({ length: n / 24 }, (_, k) => <path key={k} d={`M${x(revisitSeconds(24 * (k + 1), 12, 3))} ${y}v28`} stroke={tone.sent} strokeWidth="1" />)}<Mark x={x(t) + 8} y={y + 19} anchor="start">{`${t.toFixed(1)} s`}</Mark></g>; })}{[0, 2, 4, 6].map(s => <Mark key={s} x={x(s)} y={146} mono>{s}</Mark>)}<Mark x={220} y={168}>Time for one full scan (s)</Mark></>;
}

function EqualPaths() {
  const f = 74; const o = [70, 104]; const y = v => o[1] + v; const px = v => o[0] + v * v / (4 * f);
  return <><path d={'M' + samples(v => px(v), -84, 84, 40).map(([v, x]) => `${x.toFixed(1)} ${y(v)}`).join('L')} fill="none" stroke={c.ink} strokeWidth="4" />{[-70, -36, 36, 70].map(v => <Line key={v} d={`M${o[0] + f} ${o[1]}L${px(v)} ${y(v)}H292`} color={tone.sent} width={2} />)}<Dots points={[[o[0] + f, o[1]]]} color={tone.sent} r={6} /><Mark x={o[0] + f + 14} y={o[1] + 5} anchor="start">feed at the focus</Mark><Line d="M292 24V184" color={tone.sent} width={3} dash="6 4" /><Mark x={302} y={100} anchor="start">flat crest:</Mark><Mark x={302} y={118} anchor="start">equal paths</Mark></>;
}

function RoughSurface() {
  const panel = (x, wave, name) => { const s = surface(1, wave); const start = [x, 84]; let p = start; const k = 150; const arrows = roughParts(1, wave).map(([a, b], i) => { const q = [p[0] + k * a, p[1] - k * b]; const el = <path key={i} d={`M${p.map(v => v.toFixed(1)).join(' ')}L${q.map(v => v.toFixed(1)).join(' ')}`} stroke={tone.echo} strokeOpacity={i % 2 ? 1 : 0.5} strokeWidth="4" />; p = q; return el; }); return <g><Mark x={x + 75} y={24}>{name}</Mark>{arrows}<Arrow x1={start[0]} y1={start[1]} x2={p[0]} y2={p[1]} color={c.ink} width={2.4} /><Guide d={`M${x} 124h${k}`} color={tone.truth} dash="6 4" width={2.2} /><Mark x={x + 75} y={156}>{`${(100 * s.kept).toFixed(0)}% of the power`}</Mark><Note x={x + 75} y={174}>{`${s.lossDb.toFixed(1).replace('-', '−')} dB`}</Note></g>; };
  return <>{panel(24, 30, '30 mm wave')}{panel(226, 10, '10 mm wave')}<Mark x={200} y={202}>the same 1 mm of roughness</Mark></>;
}

function RadomeShift() {
  const o = [62, 112]; const f = shift => a => Math.exp(-(((a - shift) / 9) ** 2));
  return <><path d={`M${o[0] - 30} 176V112A56 56 0 0 1 ${o[0] + 82} 112V176`} fill={tone.frame} fillOpacity=".1" stroke={tone.frame} strokeWidth="6" /><Dish x={o[0] + 10} y={122} base={174} s={1.2} tilt={12} /><Mark x={88} y={196}>cover, or radome</Mark>
    <FigurePlot x={196} y={40} w={186} h={106} xDomain={[-25, 25]} yDomain={[0, 1.1]} xTicks={[[0, 'true']]} xLabel="Direction">{(px, py) => <><Curve points={samples(f(0), -25, 25)} px={px} py={py} tone={tone.truth} dash="6 4" /><Curve points={samples(a => 0.92 * f(5)(a), -25, 25)} px={px} py={py} tone={tone.echo} /><Mark x={px(-5)} y={24} anchor="end" color={tone.truth}>bare</Mark><Mark x={px(8)} y={24} anchor="start" color={tone.echo}>with cover</Mark></>}</FigurePlot></>;
}

export default {
  'antenna-pattern': [208, PatternAround], 'where-an-antenna-looks': [196, TorchCone], 'opening-adds': [242, OpeningAdds],
  'gain-and-area': [204, GainArea], 'antenna-aperture-patterns': [176, BeamFootprint], 'ship-in-a-side-lobe': [206, ShipInSidelobe],
  'wire-antennas': [166, WireAntennas], 'aperture-antennas': [158, ApertureAntennas], 'civilian-antenna-families': [170, CoverageShapes], 'row-and-panel': [296, RowAndPanel], 'sum-and-difference': [186, SumDifference],
  'phased-arrays-scanning': [212, PhaseSteps], 'where-it-adds': [192, WhereItAdds], 'scan-budget': [178, ScanBudget],
  'equal-paths': [206, EqualPaths], 'reflector-shaping-and-radomes': [212, RoughSurface], 'radome-shift': [204, RadomeShift],
};
