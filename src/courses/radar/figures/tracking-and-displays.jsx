import React from 'react';
import { combine, gateDistance, rangeResponse, trackBuoy, trackLife } from '../labs/foundations/tracking-models.js';
import { Area, Arrow, bearing, Buoy, c, Cross, Curve, Dish, Dots, FigurePlot, Grid, Guide, Line, linePath, Mark, Note, samples, spread, Tick, tone, Wedge } from './parts-a.jsx';

const ring = (x, y, rx, ry, color = tone.truth, turn = 0, dash) => <ellipse cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${turn} ${x} ${y})`} fill={color} fillOpacity=".12" stroke={color} strokeWidth="2" strokeDasharray={dash} />;

function MarksOrTrack() {
  const at = [[34, 118], [68, 100], [106, 88], [146, 70]];
  const panel = (dx, name, linked) => <g transform={`translate(${dx} 0)`}><Mark x={90} y={20}>{name}</Mark><rect x={6} y={34} width="170" height="108" rx="4" fill="none" stroke={c.grid} strokeWidth="1.6" />{linked && <Line d={linePath(at, v => v, v => v)} color={c.ink} />}<Dots points={at} r={5.5} />{linked && at.map(([x, y], k) => <Mark key={k} x={x + 4} y={y + 22}>{k + 1}</Mark>)}</g>;
  return <>{panel(4, 'four marks', false)}{panel(212, 'one track', true)}<Note x={94} y={166}>which belong together?</Note><Note x={302} y={166}>linked in order of time</Note></>;
}
function PredictThenCompare() {
  return <><Dots points={[[42, 128], [118, 106]]} r={6} /><Line d="M42 128L118 106L194 84" color={c.ink} /><Guide d="M194 84L294 55" color={tone.truth} width={2.4} dash="7 4" /><Dots points={[[194, 84]]} r={6} /><circle cx={294} cy={55} r="8" fill={c.plot} stroke={tone.truth} strokeWidth="2.6" /><Dots points={[[318, 100]]} r={6} /><Arrow x1={298} y1={64} x2={314} y2={91} color={c.ink} width={2} head={7} /><Mark x={284} y={36}>predicted</Mark><Mark x={318} y={124}>new reading</Mark><Mark x={326} y={78} anchor="start">difference</Mark><Mark x={96} y={78}>track so far</Mark></>;
}
function SpreadInGap() {
  const s = [9, 15, 22, 30, 11]; const x = [40, 114, 192, 274, 358];
  return <>{x.map((v, k) => <g key={k}>{ring(v, 78, s[k], s[k] * 1.25, tone.truth, 0, '6 4')}{(k === 0 || k === 4) ? <Dots points={[[v, 78]]} r={5} /> : <circle cx={v} cy={78} r="4.5" fill={c.plot} stroke={tone.truth} strokeWidth="2.2" />}</g>)}{x.slice(1).map((v, k) => <Arrow key={k} x1={x[k] + s[k] + 5} y1={78} x2={v - s[k + 1] - 5} y2={78} color={tone.frame} width={2} head={7} />)}<Mark x={40} y={140}>reading</Mark><Mark x={193} y={140}>three scans without a reading</Mark><Mark x={354} y={140}>reading</Mark></>;
}
function OneStep() {
  const x = v => 30 + (v - 99) * 34;
  return <><Line d={`M${x(99)} 104H${x(109.6)}`} />{[100, 102, 104, 106, 108].map(v => <g key={v}><Line d={`M${x(v)} 99V109`} /><Mark x={x(v)} y={128} mono>{v}</Mark></g>)}<Note x={x(109.6)} y={150} anchor="end">distance (m)</Note><Buoy x={x(100)} y={84} s={0.9} /><path d={`M${x(100) + 14} 70Q${x(103)} 34 ${x(106) - 8} 84`} fill="none" stroke={tone.truth} strokeWidth="2.4" strokeDasharray="7 4" /><circle cx={x(106)} cy={92} r="7" fill={c.plot} stroke={tone.truth} strokeWidth="2.6" /><Dots points={[[x(108), 92]]} r={6} /><Line d={`M${x(107)} 104V60`} color={c.ink} width={2.6} /><Mark x={x(103)} y={36}>3 s at 2 m/s</Mark><Mark x={x(107)} y={52}>estimate 107</Mark><Mark x={x(106) - 14} y={95} anchor="end">predicted</Mark><Mark x={x(108) + 10} y={80} anchor="start">read</Mark></>;
}
function SidewaysSpread() {
  const o = [34, 146]; const at = r => bearing(...o, r, 72); const dots = r => spread(26, r).map((v, k) => bearing(...o, r + 10 * (spread(26, 5)[k] - 0.5), 72 + 14 * (v - 0.5)));
  return <><Dish x={o[0]} y={o[1]} tilt={18} /><Guide d={`M${at(24)}L${at(370)}`} />{[110, 330].map(r => <g key={r}>{ring(...at(r), 9, r * 0.14, tone.truth, -18)}<Dots points={dots(r)} r={2.6} /></g>)}<Mark x={138} y={86}>near: narrow</Mark><Mark x={300} y={112} anchor="end">far: wide</Mark><Note x={216} y={166}>same error of the bearing angle</Note></>;
}
function LagOrJitter() {
  const runs = [[0.03, tone.i, '7 4'], [1.5, c.ink]]; const steady = trackBuoy({ trust: 6, change: 0.2 });
  return <FigurePlot x={46} y={34} w={338} h={128} xDomain={[0, 72]} yDomain={[90, 205]} xTicks={[0, 36, 72]} yTicks={[100, 150, 200]} yLabel="Distance (m)" xLabel="Time (s)">{(px, py) => <><Dots points={steady.scans.map(s => [px(s.time), py(s.reading)])} r={2.8} />{runs.map(([change, color, dash]) => <Curve key={change} points={trackBuoy({ trust: 6, change }).scans.map(s => [s.time, s.estimate])} px={px} py={py} tone={color} dash={dash} />)}<Mark x={px(56)} y={py(190)} color={tone.i}>too stiff</Mark><Mark x={px(47)} y={py(116)}>too nervous</Mark></>}</FigurePlot>;
}
function TwoHills() {
  const sum = combine(228, 9, 220, 18); const f = (at, v) => x => Math.exp(-((x - at) ** 2) / (2 * v)) / Math.sqrt(v); const top = 1.08 / Math.sqrt(sum.variance);
  return <FigurePlot x={16} y={18} w={368} h={128} xDomain={[205, 240]} yDomain={[0, top * 1.12]} xTicks={[210, 220, 230, 240]} yTicks={[]} xLabel="Distance (m)">{(px, py) => <>{[[f(220, 18), tone.echo], [f(228, 9), tone.truth, '7 4'], [f(sum.estimate, sum.variance), c.ink]].map(([g, color, dash], k) => <g key={k}><Area points={samples(g, 205, 240, 200)} px={px} py={py} base={0} tone={color} opacity={0.1} /><Curve points={samples(g, 205, 240, 200)} px={px} py={py} tone={color} dash={dash} /></g>)}<Mark x={px(214.6)} y={py(0.2)} color={tone.echo} anchor="end">reading</Mark><Mark x={px(231.6)} y={py(0.23)} anchor="start">prediction</Mark><Mark x={px(222.4)} y={py(0.38)} anchor="end">new estimate</Mark></>}</FigurePlot>;
}
function StretchedGate() {
  const o = [150, 88]; const u = 2.3; const p = [[8, 15], [15, 8]]; const s = Math.sqrt(9.21);
  return <>{ring(o[0], o[1], 4 * s * u, 10 * s * u, tone.truth, 0, '7 4')}{p.map(([x, y], k) => { const q = [o[0] + x * u, o[1] - y * u]; const inside = gateDistance([0, 0], [x, y], [4, 10]) <= 9.21; return <g key={k}><Line d={`M${o}L${q}`} color={c.muted} width={1.8} />{inside ? <Dots points={[q]} r={5.5} /> : <Cross x={q[0]} y={q[1]} s={6} tone={tone.fault} />}</g>; })}<circle cx={o[0]} cy={o[1]} r="6" fill={c.plot} stroke={tone.truth} strokeWidth="2.6" /><Mark x={206} y={48} anchor="start">inside: 6.25</Mark><Mark x={206} y={75} anchor="start" color={tone.fault}>outside: 14.70</Mark><Mark x={136} y={93} anchor="end">predicted</Mark><Note x={206} y={104} anchor="start">both are 17 m away</Note><Note x={206} y={136} anchor="start">limit 9.21</Note></>;
}
function TwoAssignments() {
  const panel = (dx, name, pairs, total) => <g transform={`translate(${dx} 0)`}><Mark x={90} y={20}>{name}</Mark>{pairs.map(([t, r, v]) => <g key={t}><Line d={`M44 ${62 + 62 * t}L136 ${62 + 62 * r}`} color={c.ink} width={2.6} /><Mark x={t === r ? 90 : 66} y={t === r ? 55 + 62 * t : t ? 98 : 70}>{v}</Mark></g>)}{['A', 'B'].map((n, k) => <g key={n}><circle cx={32} cy={62 + 62 * k} r="13" fill={c.plot} stroke={tone.truth} strokeWidth="2.4" /><Mark x={32} y={67 + 62 * k}>{n}</Mark><circle cx={148} cy={62 + 62 * k} r="13" fill={c.plot} stroke={tone.echo} strokeWidth="2.4" /><Mark x={148} y={67 + 62 * k}>{k + 1}</Mark></g>)}<Mark x={90} y={164}>{total}</Mark></g>;
  return <>{panel(6, 'A chooses first', [[0, 0, '1.2'], [1, 1, '7.5']], 'total 8.7')}{panel(214, 'best total', [[0, 1, '2.5'], [1, 0, '2.0']], 'total 4.5')}</>;
}
function LifeStrip() {
  const hits = [1, 0, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0]; const states = trackLife(hits); const x = k => 14 + k * 31.4;
  const runs = [['tentative', 0, 2], ['confirmed', 3, 4], ['coasting', 5, 6], ['confirmed', 7, 8], ['coasting', 9, 10], ['deleted', 11, 11]]; const shade = { tentative: tone.limit, confirmed: tone.echo, coasting: tone.truth, deleted: tone.fault };
  return <>{hits.map((h, k) => (h ? <Tick key={k} x={x(k) + 13} y={48} s={7} tone={tone.echo} /> : <Cross key={k} x={x(k) + 13} y={48} s={5} tone={tone.ground} />))}{states.map((s, k) => <rect key={k} x={x(k)} y={66} width="28" height="22" fill={shade[s]} fillOpacity={s === 'coasting' ? 0.12 : 0.55} stroke={shade[s]} strokeWidth="1.6" strokeDasharray={s === 'coasting' ? '4 3' : undefined} />)}{runs.map(([s, a, b], k) => <Mark key={k} x={Math.min(362, (x(a) + x(b) + 28) / 2)} y={k % 2 ? 128 : 108}>{s}</Mark>)}<Note x={14} y={24} anchor="start">one box for each scan</Note></>;
}
function SharpAndPrecise() {
  const panel = (dx, name, second, note) => { const px = v => dx + 90 + v * 0.42; const py = v => 124 - v * 42; return <g><Mark x={dx + 90} y={20}>{name}</Mark><Line d={`M${dx + 4} 124H${dx + 176}`} />{(second ? [-37.5, 37.5] : [0]).map(v => <Guide key={v} d={`M${px(v)} 32V124`} color={tone.truth} />)}<Curve points={samples(v => rangeResponse(v + second / 2, 1, second), -190, 190, 300)} px={px} py={py} tone={tone.echo} />{!second && <Line d={`M${px(-6)} 74H${px(6)}`} color={c.ink} width={7} />}<Note x={dx + 90} y={150}>{note}</Note></g>; };
  return <>{panel(6, 'one echo', 0, 'its middle is well known')}{panel(212, 'two echoes, 75 m apart', 75, 'one hump')}</>;
}
function BentSpread() {
  const o = [200, 176]; const r = 118; const pts = spread(90, 4).map((v, k) => { const g = spread(90, 9)[k]; return bearing(...o, r + 9 * (g - 0.5), 104 * (v - 0.5)); });
  return <><Dish x={200} y={170} tilt={90} s={0.8} /><Dots points={pts} r={2.4} color={tone.echo} />{ring(200, 58, 96, 8, tone.truth, 0, '7 4')}<Mark x={200} y={28}>straight approximation</Mark><Mark x={200} y={104}>true positions</Mark><Mark x={222} y={166} anchor="start">radar</Mark></>;
}
function TwoMotions() {
  const turn = Array.from({ length: 20 }, (_, k) => [180 + 100 * Math.sin(k / 19 * 1.25), 146 - 58 - 100 * (1 - Math.cos(k / 19 * 1.25)) + 30]);
  return <><Line d="M40 118H180" color={c.ink} width={2.6} /><Dots points={[[40, 118], [87, 118], [133, 118], [180, 118]]} r={5} /><Guide d="M180 118H296" color={tone.truth} width={2.4} dash="7 4" /><path d={linePath(turn, v => v, v => v)} fill="none" stroke={tone.i} strokeWidth="2.6" strokeDasharray="3 4" /><circle cx={298} cy={118} r="7" fill={c.plot} stroke={tone.truth} strokeWidth="2.4" /><circle cx={turn[19][0]} cy={turn[19][1]} r="7" fill={c.plot} stroke={tone.i} strokeWidth="2.4" /><Dots points={[[292, 62]]} r={6} /><Mark x={312} y={123} anchor="start">straight on</Mark><Mark x={262} y={36} color={tone.i}>turning</Mark><Mark x={304} y={67} anchor="start">reading</Mark><Mark x={110} y={98}>boat so far</Mark></>;
}
function PlanAndSlice() {
  return <><Mark x={90} y={20}>from above</Mark><Wedge x={34} y={150} r={114} from={0} to={90} color={tone.frame} opacity={0.06} /><Dish x={34} y={150} tilt={45} s={0.7} /><Guide d={`M${bearing(34, 150, 20, 50)}L${bearing(34, 150, 114, 50)}`} /><Dots points={[bearing(34, 150, 84, 50)]} r={6} /><Mark x={88} y={82} anchor="end">A and B</Mark><Mark x={300} y={20}>from the side</Mark><Line d="M212 150H390" /><Line d="M212 150V34" /><Dish x={220} y={142} tilt={25} s={0.7} /><Dots points={[[318, 64], [318, 126]]} r={6} /><Guide d="M318 72V118" /><Mark x={332} y={69} anchor="start">A</Mark><Mark x={332} y={131} anchor="start">B</Mark><Note x={90} y={176}>bearing and distance</Note><Note x={300} y={176}>height and distance</Note></>;
}
function TraceAndTable() {
  const peaks = [[60, 1], [110, 0.65]]; const o = [16, 134]; const strength = v => peaks.reduce((s, [at, h]) => s + h * Math.exp(-(((v - at) / 5) ** 2)), 0.05);
  return <><Mark x={96} y={20}>A-scope: one direction</Mark><Line d={`M${o[0]} 40V${o[1]}H182`} /><Curve points={samples(strength, 0, 160, 200)} px={v => o[0] + v} py={v => o[1] - 82 * v} tone={tone.echo} /><Note x={98} y={156}>distance</Note><Mark x={304} y={20}>B-scope: all directions</Mark><Line d="M222 40V134H388" /><rect x={286} y={40} width="22" height="94" fill={tone.sent} fillOpacity=".14" stroke={tone.sent} strokeWidth="1.4" /><Dots points={[[297, 134 - 36], [297, 134 - 66], [354, 134 - 50]]} r={5.5} /><Note x={304} y={156}>bearing</Note><Note x={230} y={52} anchor="start">distance</Note></>;
}
function CellsAndPixels() {
  const o = [28, 180]; const angles = [20, 30, 40, 50, 60, 70, 80]; const radii = [60, 110, 160];
  return <>{radii.slice(0, 2).map((r, i) => angles.slice(0, 6).map((a, k) => <Wedge key={`${i}${k}`} x={o[0]} y={o[1]} inner={r} r={radii[i + 1]} from={a} to={a + 10} color={i === 1 && (k === 2 || k === 3) ? tone.echo : tone.frame} opacity={i === 1 && (k === 2 || k === 3) ? 0.6 : 0.08} />))}<Dish x={o[0]} y={o[1]} tilt={40} s={0.7} /><Mark x={96} y={20}>measured</Mark><Mark x={306} y={20}>shown</Mark>{Array.from({ length: 144 }, (_, i) => { const [x, y] = [228 + (i % 12) * 13, 34 + Math.floor(i / 12) * 10.6]; const [u, v] = [x + 6.5 - 228 + 18, 160 - (y + 5.3)]; const r = Math.hypot(u, v); const a = Math.atan2(u, v) * 180 / Math.PI; return r > 110 && r < 160 && a > 40 && a < 60 && <rect key={i} x={x} y={y} width="13" height="10.6" fill={tone.echo} fillOpacity=".6" />; })}<Grid x={228} y={34} cols={12} rows={12} size={13} h={10.6} color={c.grid} /></>;
}

export default {
  'marks-or-track': [176, MarksOrTrack], 'what-is-a-radar-track': [146, PredictThenCompare], 'spread-in-a-gap': [154, SpreadInGap],
  'tracking-models-kalman': [158, OneStep], 'sideways-spread': [176, SidewaysSpread], 'lag-or-jitter': [212, LagOrJitter], 'two-hills': [196, TwoHills],
  'gating-association-lifecycle': [176, StretchedGate], 'two-assignments': [174, TwoAssignments], 'track-life': [140, LifeStrip],
  'estimation-accuracy-and-models': [160, SharpAndPrecise], 'bent-spread': [192, BentSpread], 'two-motions': [150, TwoMotions],
  'radar-display-formats': [186, PlanAndSlice], 'trace-and-table': [166, TraceAndTable], 'cells-and-pixels': [192, CellsAndPixels],
};
