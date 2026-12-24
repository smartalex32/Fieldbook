import React from 'react';
import { changeThreshold } from '../labs/delivery-models.js';
import { bathymetricDepth } from '../labs/scanning-models.js';
import { Area, Arrow, bump, c, Cross, Curve, Dots, FigurePlot, Grid, Guide, Label, Land, Line, Mark, Note, Point, samples, Span, spread, Tick, tone, Tree, Tripod, Water } from './parts.jsx';

const smooth = (fn, from, to, count = 60) => samples(fn, from, to, count).map(([x, y]) => [Number(x.toFixed(1)), Number(y.toFixed(1))]);
const path = points => 'M' + points.map(p => p.join(' ')).join('L');

function ThreeSurfaces() {
  const ground = x => 146 - 0.05 * x - bump(x, 92, 30, 7);
  const crowns = [[176, 34], [222, 40], [268, 34]];
  const top = x => Math.min(ground(x), ...crowns.map(([cx, half]) => Math.abs(x - cx) < half ? 58 + 42 * ((x - cx) / half) ** 2 : 999), x > 330 && x < 376 ? 98 : 999);
  return <><Land points={smooth(ground, 8, 392)} base={166} width={3} />{crowns.map(([x]) => <Tree key={x} x={x} y={ground(x)} h={78} w={0.4} />)}<rect x="330" y="98" width="46" height={ground(353) - 98} fill={tone.frame} fillOpacity=".25" stroke={tone.frame} strokeWidth="1.8" /><path d={path(smooth(top, 8, 392, 192))} fill="none" stroke={tone.echo} strokeWidth="2.6" strokeDasharray="7 4" /><Span x1={222} y1={60} x2={222} y2={133} /><Mark x={232} y={110} anchor="start">20 m</Mark><Mark x={14} y={26} anchor="start" color={tone.echo}>dashed: surface model, the top of everything</Mark><Mark x={14} y={186} anchor="start" color={tone.ground}>solid: terrain model, the bare ground</Mark><Note x={92} y={122}>bank</Note></>;
}

function GridOrTriangles() {
  const pts = [[20, 112], [52, 104], [78, 66], [98, 62], [122, 96], [166, 110]];
  const average = (from, to) => { const inside = pts.filter(([x]) => x >= from && x < to); return inside.length ? inside.reduce((s, p) => s + p[1], 0) / inside.length : null; };
  return <><Mark x={94} y={22}>grid: one height per square</Mark>{[0, 1, 2, 3].map(k => { const y = average(14 + 40 * k, 54 + 40 * k); return y && <rect key={k} x={14 + 40 * k} y={y} width="40" height={134 - y} fill={tone.ground} fillOpacity=".2" stroke={tone.ground} strokeWidth="1.8" />; })}<Dots points={pts} r={4} />
    <Mark x={304} y={22}>triangles: point to point</Mark><Land points={pts.map(([x, y]) => [x + 208, y])} base={134} /><Dots points={pts.map(([x, y]) => [x + 208, y])} r={4} /><Note x={200} y={164}>same six points from the side, two guesses in between</Note></>;
}

function DatumShift() {
  const ground = x => 116 - bump(x, 130, 70, 24);
  return <><Land points={smooth(ground, 14, 262)} base={150} /><path d={path(smooth(x => ground(x) - 22, 14, 262))} fill="none" stroke={tone.fault} strokeWidth="2.6" strokeDasharray="7 4" /><Span x1={222} y1={94} x2={222} y2={116} color={c.ink} /><Mark x={276} y={86} anchor="start" color={tone.fault}>second survey</Mark><Mark x={276} y={110} anchor="start">0.3 m apart</Mark><Mark x={276} y={134} anchor="start" color={tone.ground}>first survey</Mark><Mark x={130} y={34}>nothing moved</Mark><Note x={200} y={176}>two height references make a false change everywhere</Note></>;
}

const raw = [2, 2, 9, 8.6, 2, 2, 2, 3.6, 3.8, 2, 2, 5, 5.2, 5.2, 5.2, 5.2, 5, 2, 2, 9, 8.6];
const pass = (values, find) => values.map((_, k) => find(...values.slice(Math.max(0, k - 2), k + 3)));
const lowest = pass(raw, Math.min), opened = pass(lowest, Math.max);

function MinThenMax() {
  const row = (values, y, name, color) => <g key={name}><Mark x={12} y={y - 46} anchor="start">{name}</Mark>{values.map((v, k) => <rect key={k} x={14 + 17.6 * k} y={y - 4.6 * v} width="15.4" height={4.6 * v} fill={color} fillOpacity=".35" stroke={color} strokeWidth="1.3" />)}</g>;
  return <>{row(raw, 66, '1 lowest echo in each square', tone.echo)}{row(lowest, 140, '2 each takes the lowest of its neighbours', tone.sent)}{row(opened, 214, '3 then the highest of its neighbours', tone.ground)}<Note x={200} y={238}>trees and the narrow bank vanish, the wide mound stays</Note></>;
}

function UpsideDownCloth() {
  const ground = x => 118 - bump(x, 82, 40, 26) - 0.05 * x;
  const flip = y => 172 - y;
  const trees = [[36, 60], [140, 54], [164, 60]].map(([x, h]) => [[x, ground(x) - h], [x + 9, ground(x) - h + 8], [x - 9, ground(x) - h + 8]]);
  const low = smooth(ground, 12, 184, 15);
  const turned = points => points.map(([x, y]) => [x + 204, flip(y)]);
  return <><Mark x={98} y={20}>right way up</Mark><path d={path(smooth(ground, 8, 188))} fill="none" stroke={tone.frame} strokeWidth="1.6" /><Dots points={low} r={3.2} />{trees.map((t, k) => <Dots key={k} points={t} r={3.2} color={tone.plants} />)}
    <Mark x={302} y={20}>upside down</Mark><Dots points={turned(low)} r={3.2} />{trees.map((t, k) => <Dots key={k} points={turned(t)} r={3.2} color={tone.plants} />)}<path d={path(turned(smooth(x => ground(x) + 8, 8, 188)))} fill="none" stroke={tone.limit} strokeWidth="3" /><Mark x={302} y={41} color={tone.limit}>cloth drops onto it</Mark><Note x={200} y={168}>the cloth rests on the ground, treetops hang below it</Note></>;
}

function TwoMistakes() {
  return <FigurePlot x={64} y={30} w={184} h={132} xDomain={[0, 4]} yDomain={[99.9, 100.7]} yTicks={[[100, '100.0'], [100.4, '100.4']]} yLabel="height (m)">{(px, py) => <><rect x={px(0)} y={py(100.4)} width="184" height={py(100) - py(100.4)} fill={tone.ground} fillOpacity=".16" /><path d={`M${px(0)} ${py(100)}H${px(4)}`} stroke={tone.ground} strokeWidth="2.6" /><path d={`M${px(0)} ${py(100.4)}H${px(4)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Point x={px(1)} y={py(100.55)} r={6} kind="triangle" color={tone.ground} /><Point x={px(3)} y={py(100.3)} r={6} color={tone.plants} /><Mark x={262} y={50} anchor="start" color={tone.ground}>bank at 100.55:</Mark><Mark x={262} y={67} anchor="start">real, thrown out</Mark><Mark x={262} y={96} anchor="start" color={tone.plants}>scrub at 100.30:</Mark><Mark x={262} y={113} anchor="start">not ground, kept</Mark><Note x={200} y={188}>shaded: heights this rule accepts as ground</Note></>}</FigurePlot>;
}

function TwoWaysToFill() {
  return <FigurePlot x={58} y={34} w={220} h={118} xDomain={[-1.6, 2.6]} yDomain={[99.6, 102.4]} xTicks={[[-1, '1 m'], [0, '0'], [2, '2 m']]} yTicks={[100, 101, 102]} yLabel="ground height (m)">{(px, py) => <><path d={`M${px(-1)} ${py(100)}L${px(2)} ${py(102)}`} stroke={tone.echo} strokeWidth="2" strokeDasharray="6 4" /><Dots points={[[px(-1), py(100)], [px(2), py(102)]]} r={5.500} color={tone.ground} /><Point x={px(0)} y={py(100.4)} r={6} kind="square" color={tone.limit} /><Point x={px(0)} y={py(100.667)} r={6} kind="diamond" color={tone.echo} /><Mark x={290} y={76} anchor="start" color={tone.echo}>straight line:</Mark><Mark x={290} y={93} anchor="start">100.67 m</Mark><Mark x={290} y={122} anchor="start" color={tone.limit}>near favoured:</Mark><Mark x={290} y={139} anchor="start">100.40 m</Mark><Note x={200} y={196}>two measured points, two estimates for the spot at 0</Note></>}</FigurePlot>;
}

function ShiftedGrids() {
  const height = k => 128 - 16 * k;
  return <>{[[14, 0, 'grids line up'], [214, 1, 'one grid slipped a square']].map(([x, slip, name]) => <g key={name}><Mark x={x + 86} y={20}>{name}</Mark>{[0, 1, 2, 3, 4].map(k => <g key={k}><path d={`M${x + 34 * k} ${height(k)}h34`} stroke={tone.ground} strokeWidth="4" /><path d={`M${x + 34 * k} ${height(k + slip) - 5}h34`} stroke={tone.echo} strokeWidth="3" strokeDasharray="6 3" />{slip > 0 && <rect x={x + 34 * k + 2} y={height(k + 1) - 2} width="30" height="12" fill={tone.fault} fillOpacity=".3" />}</g>)}<Mark x={x + 86} y={158} color={slip ? tone.fault : tone.ground}>{slip ? 'false height on a slope' : 'difference: none'}</Mark></g>)}<Note x={200} y={184}>bare slope, solid: ground grid, dashed: surface grid</Note></>;
}

function EmptyIsNotZero() {
  const rows = [['top', ['117', '118', '119'], tone.echo], ['ground', ['100', '', '101'], tone.ground], ['blank kept', ['17', '', '18'], tone.ground], ['blank as 0', ['17', '118', '18'], tone.fault]];
  return <>{rows.map(([name, values, color], r) => { const y = 20 + 36 * r + (r > 1 ? 14 : 0); return <g key={name}><Mark x={112} y={y + 21} anchor="end">{name}</Mark>{values.map((v, k) => <g key={k}><rect x={124 + 66 * k} y={y} width="62" height="32" fill={v ? color : 'none'} fillOpacity=".18" stroke={color} strokeWidth="1.6" strokeDasharray={v ? undefined : '5 4'} />{v && <Label x={155 + 66 * k} y={y + 21} size={13} mono>{v}</Label>}</g>)}</g>; })}<Mark x={334} y={64} anchor="start">metres</Mark><Mark x={334} y={156} anchor="start" color={tone.fault}>118 m</Mark><Mark x={334} y={173} anchor="start" color={tone.fault}>tree!</Mark><Note x={200} y={204}>the gap in the middle must stay a gap</Note></>;
}

function TriangleHeight() {
  const at = (x, y, z) => [70 + 74 * x + 40 * y, 174 - 26 * y - 11 * (z - 8)];
  const A = [0, 0, 10], B = [2, 0, 12], C = [0, 2, 14], P = [0.5, 0.5, 11.5];
  const foot = ([x, y]) => at(x, y, 8);
  return <><path d={path([A, B, C].map(foot)) + 'Z'} fill={tone.frame} fillOpacity=".1" stroke={tone.frame} strokeWidth="1.4" strokeDasharray="5 4" />{[A, B, C, P].map((p, k) => <Guide key={k} d={path([foot(p), at(...p)])} />)}<path d={path([A, B, C].map(p => at(...p))) + 'Z'} fill={tone.ground} fillOpacity=".25" stroke={tone.ground} strokeWidth="2.4" /><Dots points={[A, B, C].map(p => at(...p))} color={tone.ground} r={5} /><Dots points={[at(...P)]} r={6} /><Mark x={at(...A)[0] - 8} y={at(...A)[1] - 8} anchor="end">10 m</Mark><Mark x={at(...B)[0] + 10} y={at(...B)[1] + 4} anchor="start">12 m</Mark><Mark x={at(...C)[0]} y={at(...C)[1] - 12}>14 m</Mark><Mark x={258} y={66} anchor="start" color={tone.echo}>dot inside: 11.5 m</Mark><Mark x={258} y={84} anchor="start">½ of 10, ¼ of 12</Mark><Mark x={258} y={102} anchor="start">and ¼ of 14</Mark><Note x={200} y={200}>flat map below, tilted triangle above it</Note></>;
}

function BridgeUnderside() {
  const deck = <><rect x="0" y="58" width="164" height="14" fill={tone.frame} fillOpacity=".3" stroke={tone.frame} strokeWidth="1.6" /></>;
  const bed = [[0, 120], [30, 120], [62, 138], [102, 138], [134, 120], [164, 120]];
  return <><g transform="translate(16 0)">{deck}<Land points={bed} base={150} fill={0.1} width={1.6} /><path d="M0 56H164" stroke={tone.echo} strokeWidth="4" /><Mark x={82} y={28}>one height per spot</Mark><Mark x={82} y={98} color={tone.fault}>underside lost</Mark></g><g transform="translate(220 0)">{deck}<Land points={bed} base={150} fill={0.1} width={1.6} /><path d="M0 56H164V74H0Z" fill="none" stroke={tone.echo} strokeWidth="4" /><path d={path(bed)} fill="none" stroke={tone.echo} strokeWidth="4" /><Mark x={82} y={28}>true 3D surface</Mark><Mark x={82} y={98}>both sides kept</Mark></g><Note x={200} y={176}>thick line: the surface the model can hold</Note></>;
}

function SmoothUnsupported() {
  const left = [20, 46, 72, 98, 122], right = [268, 294, 320, 346, 372];
  const y = x => 84 + 10 * Math.sin(x / 40);
  return <><path d={`M20 ${y(20)}` + smooth(y, 20, 122, 12).map(p => `L${p.join(' ')}`).join('') + `C170 60 210 40 268 ${y(268)}` + smooth(y, 268, 372, 12).map(p => `L${p.join(' ')}`).join('')} fill="none" stroke={tone.echo} strokeWidth="2.8" /><path d={`M122 ${y(122)}C126 150 160 158 194 158S262 150 268 ${y(268)}`} fill="none" stroke={tone.ground} strokeWidth="2.4" strokeDasharray="6 4" /><Dots points={[...left, ...right].map(x => [x, y(x)])} r={4.6} /><Mark x={194} y={36} color={tone.echo}>smooth skin</Mark><Span x1={128} y1={98} x2={262} y2={98} color={tone.fault} /><Mark x={195} y={118} color={tone.fault}>no points here</Mark><Mark x={195} y={176} color={tone.ground}>the real gorge</Mark></>;
}

function TilePyramid() {
  const levels = [[1, 4, 'whole valley'], [2, 2, 'closer'], [4, 1, 'one stream bend']];
  const picked = [[0], [2], [9]];
  return <>{levels.map(([n], r) => { const size = 88 / n; const x = 20 + 124 * r; return <g key={r}><rect x={x} y="40" width="88" height="88" fill={c.plot} stroke={tone.frame} strokeWidth="1.6" /><Grid x={x} y={40} cols={n} rows={n} size={size} width={1.4} /><rect x={x + size * (picked[r][0] % n)} y={40 + size * Math.floor(picked[r][0] / n)} width={size} height={size} fill={tone.sent} fillOpacity=".3" stroke={tone.sent} strokeWidth="2.4" /><Dots points={spread(16, 3).map((v, k) => [x + size * (picked[r][0] % n) + 3 + (size - 6) * v, 40 + size * Math.floor(picked[r][0] / n) + 3 + (size - 6) * spread(16, 9)[k]])} r={1.8} /><Mark x={x + 44} y={28}>{levels[r][2]}</Mark><Note x={x + 44} y={148}>{n * n === 1 ? '1 tile' : `${n * n} tiles`}</Note></g>; })}<Arrow x1={114} y1={84} x2={138} y2={84} /><Arrow x1={238} y1={84} x2={262} y2={84} /><Note x={186} y={174}>filled: the only tile read at each step</Note></>;
}

function BufferBand() {
  return <><rect x="32" y="24" width="176" height="136" fill={tone.sent} fillOpacity=".12" stroke={tone.sent} strokeWidth="2" strokeDasharray="6 4" /><rect x="58" y="50" width="124" height="84" fill={tone.ground} fillOpacity=".2" stroke={tone.ground} strokeWidth="2.4" /><Dots points={spread(46, 5).map((v, k) => [38 + 164 * v, 30 + 124 * spread(46, 12)[k]])} r={2.4} /><circle cx="182" cy="92" r="22" fill="none" stroke={c.ink} strokeWidth="2.2" /><Cross x={182} y={92} size={4} tone={c.ink} /><Mark x={224} y={48} anchor="start" color={tone.sent}>dashed: points read</Mark><Mark x={224} y={96} anchor="start">edge point sees all</Mark><Mark x={224} y={113} anchor="start">its neighbours</Mark><Mark x={224} y={152} anchor="start" color={tone.ground}>solid: result kept</Mark></>;
}

function FarAndNear() {
  const eye = (y) => <><circle cx="22" cy={y} r="7" fill="none" stroke={c.ink} strokeWidth="2" /><circle cx="24" cy={y} r="3" fill={c.ink} /></>;
  return <>{[[56, 330, 'far away'], [146, 150, 'close']].map(([y, x, name]) => <g key={name}>{eye(y)}<Dots points={[-22, 0, 22].map(d => [x, y + d])} r={4.5} />{[-22, 0, 22].map(d => <path key={d} d={`M30 ${y}L${x - 6} ${y + d}`} stroke={tone.sent} strokeWidth="1.4" />)}<path d={`M70 ${y - 30}V${y + 30}`} stroke={tone.frame} strokeWidth="2.4" />{[-1, 1].map(s => <circle key={s} cx="70" cy={y + s * 22 * 40 / (x - 30)} r="3.4" fill={tone.limit} />)}<Mark x={x + 14} y={y + 5} anchor="start">{name}</Mark></g>)}<Mark x={78} y={24} anchor="start">screen</Mark><Mark x={214} y={136} anchor="start" color={tone.limit}>wide gaps on screen:</Mark><Mark x={214} y={153} anchor="start">fetch finer points</Mark><Note x={200} y={200}>three points, the same distance apart in both rows</Note></>;
}

function ByteRanges() {
  const chunks = [18, 30, 24, 40, 28, 36, 22, 34, 44, 26];
  let x = 20;
  return <><Mark x={20} y={26} anchor="start">one file, chunks packed end to end</Mark>{chunks.map((w, k) => { const at = x; x += w + 2; const want = k === 3 || k === 7; return <rect key={k} x={at} y="38" width={w} height="40" fill={want ? tone.sent : tone.frame} fillOpacity={want ? 0.45 : 0.14} stroke={want ? tone.sent : tone.frame} strokeWidth="1.8" />; })}<path d="M352 38H384V78H352" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="1.8" /><Mark x={384} y={98} anchor="end" color={tone.limit}>list of chunks</Mark><Grid x={36} y={122} cols={4} rows={2} size={34} h={26} /><rect x="104" y="122" width="34" height="26" fill={tone.sent} fillOpacity=".4" /><rect x="138" y="122" width="34" height="26" fill={tone.sent} fillOpacity=".4" /><Arrow x1={118} y1={82} x2={118} y2={118} color={tone.sent} /><Arrow x1={254} y1={82} x2={158} y2={118} color={tone.sent} /><Mark x={196} y={146} anchor="start">two map tiles wanted,</Mark><Mark x={196} y={163} anchor="start">two chunks fetched</Mark><Note x={104} y={194}>map</Note></>;
}

function RoundToGrid() {
  const shape = x => 0.62 * Math.exp(-(((x - 5) / 1.5) ** 2)) + 0.08;
  const panel = (x, step, name) => <FigurePlot key={name} x={x} y={42} w={140} h={90} xDomain={[0, 10]} yDomain={[0, 0.9]} yTicks={x < 100 ? [0, 0.4, 0.8] : []}>{(px, py) => <><Curve points={samples(shape, 0, 10)} px={px} py={py} tone={tone.ground} width={1.6} /><Dots points={samples(shape, 0.5, 9.5, 18).map(([u, v]) => [px(u), py(Math.round(v / step) * step)])} r={3} /><Mark x={px(5)} y={30}>{name}</Mark></>}</FigurePlot>;
  return <>{panel(50, 0.01, 'steps of 0.01 m')}{panel(236, 0.25, 'steps of 0.25 m')}<Note x={120} y={156}>shape kept</Note><Note x={306} y={156}>bank turned to steps</Note><Note x={200} y={180}>line: true bank, dots: heights the file can store</Note></>;
}

function IntegerRange() {
  const row = (y, name, share, color, text) => <g><Mark x={16} y={y - 10} anchor="start">{name}</Mark><rect x="16" y={y} width="250" height="26" fill={tone.frame} fillOpacity=".12" stroke={tone.frame} strokeWidth="1.8" />{share > 1 ? <path d={`M16 ${y + 13}H384`} stroke={color} strokeWidth="12" strokeOpacity=".6" /> : <rect x="16" y={y} width={Math.max(3, 250 * share)} height="26" fill={color} fillOpacity=".6" />}<Mark x={share > 1 ? 274 : 28} y={share > 1 ? y - 10 : y + 18} anchor="start" color={share > 1 ? color : c.ink}>{text}</Mark></g>;
  return <>{row(40, 'steps of 0.001 m', 0.0093, tone.echo, '20 million counts')}{row(108, 'steps of 0.000001 m', 9.3, tone.fault, 'far past the end')}<Note x={200} y={160}>box: the 2,147 million counts available above zero</Note><Note x={200} y={180}>both rows measure the same 20,000 m</Note></>;
}

function PixelsOnScreen() {
  const row = (y, d, px) => <g><circle cx="20" cy={y} r="7" fill="none" stroke={c.ink} strokeWidth="2" /><path d={`M27 ${y}L${40 + 1.35 * d} ${y - 15}M27 ${y}L${40 + 1.35 * d} ${y + 15}`} stroke={tone.sent} strokeWidth="1.6" /><path d={`M${40 + 1.35 * d} ${y - 15}v30`} stroke={tone.echo} strokeWidth="5" /><path d={`M90 ${y - 24}v48`} stroke={tone.frame} strokeWidth="2.2" /><path d={`M90 ${y - 15 * 63 / (13 + 1.35 * d)}v${30 * 63 / (13 + 1.35 * d)}`} stroke={tone.limit} strokeWidth="6" /><Mark x={98} y={y - 20} anchor="start" color={tone.limit}>{px}</Mark></g>;
  return <>{row(50, 100, '3.46 px')}{row(130, 200, '1.73 px')}<Mark x={186} y={55} anchor="start" color={tone.echo}>0.5 m gap, 100 m away</Mark><Mark x={302} y={170} color={tone.echo}>0.5 m gap, 200 m away</Mark><Mark x={90} y={172}>screen</Mark><Note x={200} y={196}>twice as far away, half the size on the screen</Note></>;
}

function HalvingSpacing() {
  return <>{[['4 m', 1], ['2 m', 2], ['1 m', 4]].map(([name, n], k) => { const x = 20 + 130 * k, step = 96 / n; return <g key={name}><rect x={x} y="36" width="100" height="100" fill="none" stroke={tone.frame} strokeWidth="1.4" /><Dots points={Array.from({ length: (n + 1) ** 2 }, (_, i) => [x + 2 + step * (i % (n + 1)), 38 + step * Math.floor(i / (n + 1))])} r={3.4} /><Mark x={x + 50} y={24}>{`level ${k}`}</Mark><Mark x={x + 50} y={158}>{`${name} apart`}</Mark></g>; })}<Note x={200} y={182}>each level halves the distance between points</Note></>;
}

function ReplaceOrAdd() {
  const coarse = [[14, 14], [70, 14], [14, 58], [70, 58]], fine = [[42, 14], [14, 36], [42, 36], [70, 36], [42, 58]];
  const box = (x, y, list, name) => <g transform={`translate(${x} ${y})`}><rect width="84" height="72" fill={c.plot} stroke={tone.frame} strokeWidth="1.6" />{list}<Note x={42} y={88}>{name}</Note></g>;
  const old = <Dots points={coarse} r={4.4} color={tone.limit} open />, added = <Dots points={fine} r={3.6} />, all = <Dots points={[...coarse, ...fine]} r={3.6} />;
  return <><Mark x={14} y={22} anchor="start">replace</Mark>{box(14, 32, old, 'coarse tile')}<Arrow x1={104} y1={68} x2={146} y2={68} />{box(154, 32, all, 'finer tile')}<Note x={254} y={64} anchor="start">coarse one dropped</Note><Mark x={14} y={150} anchor="start">add</Mark>{box(14, 160, old, 'coarse tile')}<Mark x={126} y={201}>+</Mark>{box(154, 160, added, 'extra points')}<Mark x={250} y={201}>=</Mark>{box(268, 160, <>{old}{added}</>, 'both shown')}</>;
}

function FourQuestions() {
  return <>{[['tree height', 0, 0], ['hidden bank', 1, 0], ['water depth', 0, 1], ['wall movement', 1, 1]].map(([name, i, j]) => { const x = 14 + 192 * i, y = 30 + 104 * j; return <g key={name}><Mark x={x + 90} y={y - 8}>{name}</Mark><rect x={x} y={y} width="180" height="72" fill={c.plot} stroke={tone.frame} strokeWidth="1.4" /><g transform={`translate(${x} ${y})`}>
    {i === 0 && j === 0 && <><Land points={[[1, 60], [179, 60]]} base={71} /><Tree x={60} y={60} h={46} w={0.4} /><Tree x={110} y={60} h={38} w={0.4} /><Span x1={146} y1={14} x2={146} y2={58} /></>}
    {i === 1 && j === 0 && <><Land points={smooth(u => 48 - bump(u, 64, 26, 16) - bump(u, 122, 26, 16), 1, 179)} base={71} /><Span x1={64} y1={24} x2={122} y2={24} color={c.ink} /></>}
    {i === 0 && j === 1 && <><Water x={1} y={16} w={178} h={54} tone={tone.water} /><Land points={[[1, 40], [60, 58], [130, 54], [179, 36]]} base={71} /><Span x1={94} y1={18} x2={94} y2={54} /></>}
    {i === 1 && j === 1 && <><Land points={[[1, 62], [179, 62]]} base={71} /><rect x="72" y="14" width="14" height="48" fill={tone.frame} fillOpacity=".4" stroke={tone.frame} strokeWidth="1.8" /><path d="M96 14L88 62" stroke={tone.fault} strokeWidth="2.2" strokeDasharray="5 3" /><Tripod x={150} y={62} s={0.8} /></>}
  </g></g>; })}<Note x={200} y={228}>one valley, four jobs, four different products</Note></>;
}

function FeatureAndSpacing() {
  const ditch = x => 60 + (x > 74 && x < 104 ? 34 : 0);
  const line = [[10, 60], [74, 60], [80, 94], [98, 94], [104, 60], [172, 60]];
  const y = x => x <= 74 || x >= 104 ? 60 : x < 80 ? 60 + (x - 74) * 34 / 6 : x > 98 ? 94 - (x - 98) * 34 / 6 : 94;
  return <>{[[10, [12, 66, 120, 172], 'points 2 m apart', 'ditch missed'], [208, Array.from({ length: 13 }, (_, k) => 10 + 13.5 * k), 'points 0.5 m apart', 'ditch found']].map(([x, at, name, found], k) => <g key={name} transform={`translate(${x} 0)`}><Mark x={91} y={26}>{name}</Mark><Land points={line} base={118} fill={0.1} width={1.6} /><path d={path(at.map(u => [u, y(u)]))} fill="none" stroke={tone.echo} strokeWidth="2.4" strokeDasharray="6 3" /><Dots points={at.map(u => [u, y(u)])} r={4} /><Mark x={91} y={142} color={k ? tone.ground : tone.fault}>{found}</Mark></g>)}<Note x={200} y={170}>a ditch about 1 m wide, dashed: the shape drawn</Note></>;
}

function BackToPoints() {
  const steps = [['a line', 'on the map'], ['its points', 'and gaps'], ['settings', 'used'], ['visit', 'the place']];
  return <>{steps.map(([a, b], k) => <g key={a}><rect x={10 + 98 * k} y="34" width="84" height="76" rx="4" fill={c.plot} stroke={k ? tone.echo : tone.limit} strokeWidth="1.8" /><Mark x={52 + 98 * k} y={132}>{a}</Mark><Note x={52 + 98 * k} y={149}>{b}</Note>{k < 3 && <Arrow x1={95 + 98 * k} y1={72} x2={107 + 98 * k} y2={72} head={6} />}</g>)}<path d="M24 94Q44 44 80 50" fill="none" stroke={tone.limit} strokeWidth="3" /><Dots points={[[122, 96], [128, 84], [136, 74], [168, 52], [178, 50]]} r={3.4} /><Cross x={151} y={62} size={5} tone={tone.fault} /><path d="M218 56H276M218 74H276M218 92H276" stroke={tone.frame} strokeWidth="2.4" /><Dots points={[[236, 56], [262, 74], [228, 92]]} r={5} color={tone.sent} /><Land points={[[310, 88], [334, 88], [346, 76], [358, 88], [382, 88]]} base={104} /><Tick x={346} y={60} size={8} tone={tone.ground} /><Note x={200} y={180}>from the drawn line back to what was measured</Note></>;
}

function LocalRelief() {
  const trend = x => 101.7 + 0.02 * x;
  const ground = x => trend(x) + 0.5 * Math.exp(-(((x - 10) / 1.8) ** 2));
  const at = [1, 2.6, 4.2, 6.4, 8.2, 9.4, 10.6, 11.8, 14, 16.4, 18.6];
  return <FigurePlot x={66} y={34} w={206} h={118} xDomain={[0, 20]} yDomain={[101.4, 102.8]} xTicks={[0, 10, 20]} yTicks={[[101.5, '101.5'], [102, '102.0'], [102.5, '102.5']]} yLabel="height (m)" xLabel="distance (m)">{(px, py) => <><Curve points={samples(trend, 0, 20, 2)} px={px} py={py} tone={tone.limit} dash="7 4" /><Curve points={samples(ground, 0, 20)} px={px} py={py} tone={tone.ground} width={1.6} />{at.map((x, k) => <Point key={x} x={px(x)} y={py(ground(x) + 0.03 * (k % 3 - 1))} r={4.4} kind="triangle" color={tone.ground} />)}<Span x1={px(10)} y1={py(101.9)} x2={px(10)} y2={py(102.36)} /><Mark x={284} y={58} anchor="start" color={tone.ground}>ground: 102.4 m</Mark><Mark x={284} y={82} anchor="start">bank: +0.5 m</Mark><Mark x={284} y={106} anchor="start" color={tone.limit}>slope: 101.9 m</Mark></>}</FigurePlot>;
}

function CoverCells() {
  const order = spread(80, 14).map((v, k) => [v + 0.5 * Math.sin((k % 10) / 2), k]).sort((a, b) => a[0] - b[0]);
  const tall = new Set(order.slice(20).map(([, k]) => k));
  return <>{Array.from({ length: 80 }, (_, k) => <rect key={k} x={20 + 19 * (k % 10)} y={22 + 17 * Math.floor(k / 10)} width="17" height="15" fill={tall.has(k) ? tone.plants : 'none'} fillOpacity=".45" stroke={tall.has(k) ? tone.plants : tone.frame} strokeWidth="1.3" />)}<Mark x={230} y={56} anchor="start" color={tone.plants}>filled: over 2 m tall</Mark><Mark x={230} y={86} anchor="start">empty: lower than that</Mark><Mark x={230} y={122} anchor="start">60 of 80 squares</Mark><Mark x={230} y={142} anchor="start">= 75% cover</Mark><Note x={200} y={182}>another height limit would give another answer</Note></>;
}

function FourLookalikes() {
  const shapes = { 'old ditch': u => 44 + bump(u, 82, 60, 26), 'modern drain': u => 44 + (u > 58 && u < 106 ? 26 : 0), 'vehicle track': u => 44 + bump(u, 56, 22, 18) + bump(u, 108, 22, 18), 'survey seam': u => u < 82 ? 40 : 58 };
  return <>{Object.entries(shapes).map(([name, fn], k) => { const x = 18 + 196 * (k % 2), y = 26 + 94 * Math.floor(k / 2); return <g key={name} transform={`translate(${x} ${y})`}><Mark x={84} y={22}>{name}</Mark><Land points={smooth(fn, 2, 166, 82)} base={78} color={k === 3 ? tone.fault : tone.ground} /></g>; })}<Note x={200} y={222}>each one can show as a dark line on a shaded map</Note></>;
}

function RefractedBeam() {
  const shot = bathymetricDepth({ inWaterDelayNs: 48, incidenceDeg: 30 });
  const scale = 17, sx = 168, sy = 72;
  const bend = shot.waterAngleDeg * Math.PI / 180;
  const depth = shot.depth * scale, run = depth * Math.tan(bend);
  return <><Water x={20} y={sy} w={260} h={depth + 6} tone={tone.water} opacity={0.2} /><Land points={[[20, sy + depth], [280, sy + depth]]} base={sy + depth + 14} /><Guide d={`M${sx} 18V${sy + depth}`} /><Arrow x1={sx - 54 * Math.tan(Math.PI / 6)} y1={sy - 54} x2={sx} y2={sy} color={tone.sent} width={2.8} /><Arrow x1={sx} y1={sy} x2={sx + run} y2={sy + depth} color={tone.sent} width={2.8} /><Guide d={`M${sx} ${sy}L${sx + depth * Math.tan(Math.PI / 6)} ${sy + depth}`} color={tone.fault} /><Mark x={sx - 34} y={34} anchor="end" color={tone.sent}>30° in air</Mark><Mark x={sx - 10} y={112} anchor="end" color={tone.sent}>22.1° in water</Mark><Span x1={300} y1={sy} x2={300} y2={sy + depth} /><Mark x={312} y={120} anchor="start">5.01 m</Mark><Mark x={sx + 56} y={sy + 22} anchor="start" color={tone.fault}>unbent</Mark><Note x={200} y={196}>light slows in water and turns towards straight down</Note></>;
}

function TwoInterfaceEchoes() {
  const trace = t => 0.8 * Math.exp(-4 * Math.LN2 * ((t - 14) / 7) ** 2) + 0.28 * Math.exp(-4 * Math.LN2 * ((t - 62) / 9) ** 2) + (t > 14 ? 0.1 * Math.exp(-(t - 14) / 22) : 0.1 * Math.exp(-(((14 - t) / 4) ** 2))) + 0.02;
  return <FigurePlot x={48} y={34} w={330} h={112} xDomain={[0, 90]} yDomain={[0, 1.05]} xTicks={[[14, '0'], [38, '24'], [62, '48']]} xLabel="time after the surface echo (ns)" yLabel="echo strength">{(px, py) => <><Area points={samples(trace, 0, 90)} px={px} py={py} tone={tone.echo} /><Curve points={samples(trace, 0, 90, 160)} px={px} py={py} tone={tone.echo} /><Mark x={px(20)} y={py(0.86)} anchor="start">water surface</Mark><Mark x={px(70)} y={py(0.4)}>bottom</Mark><Mark x={px(20)} y={py(0.3)} anchor="start" color={tone.water}>glow of the water</Mark></>}</FigurePlot>;
}

function DepthGap() {
  const bed = x => 118 + 16 * Math.sin(x / 70) - (x > 300 ? (x - 300) * 0.5 : 0);
  const xs = Array.from({ length: 23 }, (_, k) => 26 + 16 * k);
  return <><Water x={14} y={44} w={372} h={106} tone={tone.water} opacity={0.18} /><ellipse cx="196" cy="86" rx="66" ry="36" fill={tone.fault} fillOpacity=".22" /><path d={path(smooth(bed, 14, 386))} fill="none" stroke={tone.ground} strokeWidth="1.6" strokeDasharray="5 4" /><Dots points={xs.map(x => [x, 44])} r={3} /><Dots points={xs.filter(x => Math.abs(x - 196) > 62).map(x => [x, bed(x)])} r={4} color={tone.ground} /><Mark x={196} y={90}>murky water</Mark><Span x1={136} y1={164} x2={256} y2={164} color={tone.fault} /><Mark x={196} y={184} color={tone.fault}>depth not known</Mark><Note x={60} y={30}>surface echoes</Note><Note x={336} y={184}>bed echoes</Note></>;
}

function WireClearance() {
  return <><Line d="M44 160V40M44 48H64" width={4} /><path d="M62 48Q220 96 392 60" fill="none" stroke={tone.frame} strokeWidth="2.4" /><path d="M62 48Q220 116 392 60" fill="none" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 4" /><Land points={[[8, 162], [392, 162]]} base={174} /><path d="M236 162V122" stroke={tone.frame} strokeWidth="5" /><ellipse cx="236" cy="124" rx="36" ry="18" fill={tone.plants} fillOpacity=".3" stroke={tone.plants} strokeWidth="1.8" /><Span x1={236} y1={72} x2={236} y2={106} /><Mark x={248} y={36} anchor="start">2.30 m measured</Mark><Guide d="M244 40L238 74" /><Mark x={284} y={112} anchor="start">− 0.40 m of doubt</Mark><Mark x={284} y={130} anchor="start" color={tone.fault}>= 1.90 m, under</Mark><Mark x={284} y={147} anchor="start" color={tone.fault}>the 2.00 m rule</Mark><Mark x={62} y={112} anchor="start" color={tone.limit}>dashed: a hot,</Mark><Mark x={62} y={129} anchor="start" color={tone.limit}>sagging wire</Mark></>;
}

function StableControls() {
  return <><Land points={[[8, 108], [110, 108], [140, 158], [260, 158], [290, 108], [392, 108]]} base={174} /><rect x="96" y="92" width="208" height="12" fill={tone.frame} fillOpacity=".25" stroke={tone.frame} strokeWidth="1.8" /><path d="M96 104Q200 132 304 104" fill="none" stroke={tone.fault} strokeWidth="2.6" strokeDasharray="6 4" />{[32, 66, 336, 370].map(x => <Point key={x} x={x} y={98} r={7} kind="triangle" color={tone.ground} />)}<Cross x={200} y={82} /><Mark x={56} y={70} color={tone.ground}>line up here</Mark><Mark x={348} y={70} color={tone.ground}>and here</Mark><Mark x={200} y={62} color={tone.fault}>not on the deck</Mark><Mark x={200} y={142} color={tone.fault}>it may have sagged</Mark><Note x={200} y={30}>two dates are matched on parts that stay still</Note></>;
}

function MovingWhileWaiting() {
  const cart = (x, ghost) => <g opacity={ghost ? 0.6 : 1}><rect x={x} y="92" width="58" height="24" rx="5" fill={tone.frame} fillOpacity=".25" stroke={tone.frame} strokeWidth="1.8" strokeDasharray={ghost ? '5 4' : undefined} /><circle cx={x + 14} cy="118" r="7" fill={c.plot} stroke={c.ink} strokeWidth="2" /><circle cx={x + 44} cy="118" r="7" fill={c.plot} stroke={c.ink} strokeWidth="2" /></g>;
  return <><Line d="M8 126H392" />{cart(30, true)}{cart(150)}<rect x="340" y="76" width="16" height="50" fill={tone.frame} fillOpacity=".4" stroke={tone.frame} strokeWidth="1.8" /><Span x1={88} y1={146} x2={208} y2={146} color={tone.fault} /><Mark x={148} y={166} color={tone.fault}>0.25 m</Mark><Mark x={59} y={80}>scan taken</Mark><Mark x={179} y={80}>50 ms later</Mark><Mark x={348} y={62}>obstacle</Mark><Note x={200} y={30}>at 5 m/s the cart is closer than its scan says</Note></>;
}

function LevelOfDetection() {
  const lod = changeThreshold(0.05, 0.08);
  return <FigurePlot x={64} y={34} w={200} h={134} xDomain={[0, 4]} yDomain={[-0.3, 0.22]} yTicks={[[0.185, '+0.185'], 0, [-0.185, '−0.185']]} yLabel="height change (m)">{(px, py) => <><rect x={px(0)} y={py(lod)} width="200" height={py(-lod) - py(lod)} fill={tone.limit} fillOpacity=".16" />{[lod, -lod].map(v => <path key={v} d={`M${px(0)} ${py(v)}H${px(4)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />)}<path d={`M${px(0)} ${py(0)}H${px(4)}`} stroke={c.ink} strokeWidth="1.6" />{[[1.1, -0.23, tone.echo], [2.9, -0.12, tone.frame]].map(([x, v, color]) => <rect key={x} x={px(x) - 20} y={py(0)} width="40" height={py(v) - py(0)} fill={color} fillOpacity=".5" stroke={color} strokeWidth="2" />)}<Mark x={276} y={74} anchor="start" color={tone.limit}>shaded: could be</Mark><Mark x={276} y={91} anchor="start" color={tone.limit}>survey error</Mark><Mark x={276} y={124} anchor="start" color={tone.echo}>−0.23: real</Mark><Mark x={276} y={148} anchor="start">−0.12: not proven</Mark></>}</FigurePlot>;
}

function LaterMinusEarlier() {
  const old = () => 66, now = x => 66 + bump(x, 196, 110, 34);
  return <><path d={`M60 66${smooth(now, 60, 332).map(p => `L${p.join(' ')}`).join('')}Z`} fill={tone.fault} fillOpacity=".2" /><Land points={smooth(now, 14, 386)} base={134} /><path d={path(smooth(old, 14, 386, 2))} fill="none" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" /><Arrow x1={196} y1={68} x2={196} y2={97} color={c.ink} /><Mark x={196} y={52}>later − earlier = −0.23 m</Mark><Mark x={196} y={122}>soil washed away</Mark><Mark x={16} y={30} anchor="start" color={tone.limit}>dashed: before the storm</Mark><Mark x={384} y={156} anchor="end" color={tone.ground}>solid: after the storm</Mark><Note x={200} y={182}>below zero means the ground went down</Note></>;
}

function CliffDirection() {
  return <><Land points={[[14, 50], [150, 50], [166, 144], [270, 148]]} base={164} /><path d="M150 50L192 50L208 144" fill="none" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" /><Arrow x1={200} y1={96} x2={161} y2={102} color={tone.echo} width={2.8} /><Span x1={176} y1={52} x2={176} y2={142} color={tone.fault} /><Mark x={222} y={84} anchor="start" color={tone.echo}>square to the face:</Mark><Mark x={222} y={101} anchor="start">the true retreat</Mark><Mark x={222} y={34} anchor="start" color={tone.fault}>straight down: a huge</Mark><Mark x={222} y={51} anchor="start" color={tone.fault}>drop at one spot</Mark><Mark x={80} y={38}>cliff top</Mark><Note x={200} y={186}>dashed: old cliff face, solid: new face</Note></>;
}

export default {
  'from-points-to-surfaces': [196, ThreeSurfaces], 'grid-or-triangles': [174, GridOrTriangles], 'datum-shift': [186, DatumShift],
  'ground-filtering': [248, MinThenMax], 'cloth-upside-down': [180, UpsideDownCloth], 'two-mistakes': [198, TwoMistakes],
  'dtm-dsm-and-chm': [206, TwoWaysToFill], 'shifted-grids': [194, ShiftedGrids], 'empty-is-not-zero': [214, EmptyIsNotZero],
  'meshes-and-reconstruction': [210, TriangleHeight], 'bridge-underside': [186, BridgeUnderside], 'smooth-but-unsupported': [188, SmoothUnsupported],
  'handling-billions-of-points': [184, TilePyramid], 'buffer-band': [174, BufferBand], 'far-and-near': [210, FarAndNear],
  'compression-and-cloud-formats': [204, ByteRanges], 'round-to-a-grid': [190, RoundToGrid], 'integer-range': [190, IntegerRange],
  'tiling-lod-and-web-rendering': [206, PixelsOnScreen], 'halving-spacing': [192, HalvingSpacing], 'replace-or-add': [262, ReplaceOrAdd],
  'where-lidar-earns-its-keep': [238, FourQuestions], 'feature-and-spacing': [180, FeatureAndSpacing], 'back-to-points': [190, BackToPoints],
  'forestry-and-archaeology': [200, LocalRelief], 'cover-above-threshold': [192, CoverCells], 'four-lookalikes': [232, FourLookalikes],
  'coasts-and-bathymetry': [206, RefractedBeam], 'two-interface-echoes': [194, TwoInterfaceEchoes], 'depth-gap': [194, DepthGap],
  'infrastructure-surveying-and-robotics': [182, WireClearance], 'controls-off-the-bridge': [180, StableControls], 'moving-while-waiting': [176, MovingWhileWaiting],
  'change-detection-and-uncertainty': [184, LevelOfDetection], 'later-minus-earlier': [192, LaterMinusEarlier], 'cliff-direction': [196, CliffDirection],
};
