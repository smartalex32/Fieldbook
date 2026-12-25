import React from 'react';
import { BANDS, wrapPhase } from '../labs/models/common.js';
import { fitMotion, lineOfSight, motionSeries } from '../labs/models/deformation.js';
import { coherenceWindows, heightOfAmbiguity, motionPhase } from '../labs/models/phase.js';
import { AngleArc, Arrow, c, Chain, Cloud, Curve, Dial, Dot, Dots, FigurePlot, Guide, Land, Line, Mark, Note, PhasePicture, PhaseScale, radians, samples, Satellite, show, Span, spread, tone, Tree, View } from './parts.jsx';

const wavelength = BANDS.c.wavelength;
const halfWave = wavelength * 500;
const bell = (x, y, x0 = 0, y0 = 0, s = 1) => Math.exp(-((x - x0) ** 2 + (y - y0) ** 2) / (2 * s * s));
/** Square map of n × n phases over ±3 units. */
const map = (value, n = 30) => Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, k) => value(-3 + 6 * (k + 0.5) / n, 3 - 6 * (r + 0.5) / n, r * n + k)));
const three = (items, cell = 4) => items.map(([rows, name], k) => <g key={name}><PhasePicture x={10 + k * 132} y={28} cell={cell * 30 / rows.length} rows={rows} /><Mark x={68 + k * 132} y={18}>{name}</Mark></g>);

function TwoPasses() {
  const item = (x, name, dx, degrees, color) => <g><Mark x={x} y={20}>{name}</Mark><Satellite x={x - 40 + dx} y={46} s={0.75} /><View x1={x - 40 + dx} y1={56} x2={x + 20} y2={136} color={color} /><Land points={[[x - 74, 138], [x + 64, 138]]} base={150} /><Dot x={x + 20} y={138} color={color} /><Dial x={x} y={184} r={24} degrees={degrees} color={color} /></g>;
  return <>{item(80, 'first pass', 0, 70, tone.echo)}{item(222, 'second pass', 4, 25, tone.second)}<Mark x={152} y={189}>−</Mark><Mark x={276} y={189}>=</Mark><Mark x={336} y={120}>what is left:</Mark><Mark x={336} y={138}>45° of turn</Mark><Dial x={336} y={184} r={24} degrees={45} color={tone.total} /></>;
}

function FourCauses() {
  const base = 96; const cell = (k, name, art) => <g key={name} transform={`translate(${k * 98} 0)`}><Mark x={52} y={20}>{name}</Mark>{art}</g>;
  return <>{cell(0, 'position', <><Land points={[[10, base], [94, base]]} base={base + 12} /><Satellite x={32} y={40} s={0.55} /><Satellite x={62} y={46} s={0.55} color={tone.second} /><Line d={`M32 48L66 ${base}`} color={tone.echo} /><Line d={`M62 54L66 ${base}`} color={tone.second} dash="5 3" /></>)}
    {cell(1, 'height', <><Land points={[[10, base], [36, base], [60, 62], [82, base], [94, base]]} base={base + 12} /><Span x1={60} y1={base} x2={60} y2={64} color={tone.total} /><Line d={`M22 36L58 60`} color={tone.echo} /></>)}
    {cell(2, 'motion', <><Land points={[[10, base - 14], [94, base - 14]]} base={base + 12} fill={0.06} /><Land points={[[10, base - 14], [30, base - 14], [52, base], [74, base - 14], [94, base - 14]]} base={base + 12} color={tone.second} /><Arrow x1={52} y1={base - 34} x2={52} y2={base - 3} color={tone.total} /></>)}
    {cell(3, 'moist air', <><Land points={[[10, base], [94, base]]} base={base + 12} /><Cloud x={54} y={68} s={0.8} /><Line d={`M26 34L78 ${base}`} color={tone.echo} /></>)}<Mark x={200} y={136}>each one can turn the measured phase</Mark></>;
}

const n = 26; const random = spread(n * n, 3).map(u => 2 * Math.PI * u); const bowl = (x, y) => motionPhase(-0.05 * bell(x, y, 0, 0, 1.2), wavelength);
const first = map((x, y, k) => random[k], n); const later = map((x, y, k) => random[k] - bowl(x, y), n); const difference = map((x, y) => bowl(x, y), n);
function SubtractImages() {
  return <>{three([[first, 'pass 1'], [later, 'pass 2'], [difference, 'pass 1 − pass 2']])}<Mark x={134} y={166}>each looks random</Mark><Mark x={332} y={166}>rings appear</Mark><PhaseScale x={120} y={184} w={160} /></>;
}

function MovingZero() {
  const f = x => -5 * bell(x, 0, 0, 0, 1.3); const plot = y0 => <FigurePlot x={50} y={36} w={332} h={150} xDomain={[-5, 5]} yDomain={[-6, 6]} xTicks={[[-5, 'edge'], [0, 'centre'], [5, 'edge']]} yTicks={[[-5, '−5'], [0, '0'], [5, '5']]} yLabel="Phase from the reference (rad)">{(px, py) => <><Guide d={`M${px(-5)} ${py(0)}H${px(5)}`} color={tone.limit} /><Curve points={samples(f, -5, 5)} px={px} py={py} tone={tone.echo} width={3} /><Curve points={samples(x => f(x) + 5, -5, 5)} px={px} py={py} tone={tone.second} width={3} dash="7 4" /><Dot x={px(-4.9)} y={py(0)} color={tone.echo} r={6} /><Dot x={px(0)} y={py(0)} color={tone.second} r={6} /></>}</FigurePlot>;
  return <>{plot()}<Mark x={50} y={234} anchor="start" color={tone.echo}>solid: reference at the edge</Mark><Mark x={50} y={254} anchor="start" color={tone.second}>dashed: reference at the centre</Mark></>;
}

function WrapSawtooth() {
  const phase = mm => -4 * Math.PI * -mm / (wavelength * 1000); const jumps = [halfWave / 2, halfWave * 1.5, halfWave * 2.5]; const edges = [0, ...jumps.filter(v => v < 69), 69];
  return <><FigurePlot x={52} y={36} w={330} h={168} xDomain={[0, 69]} yDomain={[-4, 16]} xTicks={[0, [27.7, '27.7'], [55.5, '55.5']]} yTicks={[[-Math.PI, '−π'], [0, '0'], [Math.PI, 'π'], [3 * Math.PI, '3π'], [5 * Math.PI, '5π']]} xLabel="Motion away from the radar (mm)" yLabel="Phase (rad)">{(px, py) => <><Curve points={samples(phase, 0, 69)} px={px} py={py} tone={tone.total} dash="7 4" />{edges.slice(1).map((to, k) => <Curve key={k} points={samples(v => wrapPhase(phase(v)), edges[k] + 0.02, to - 0.02, 12)} px={px} py={py} tone={tone.echo} width={3} />)}<Mark x={px(33)} y={py(10.6)} anchor="end" color={tone.total}>true phase</Mark><Mark x={px(62)} y={py(4.2)} color={tone.echo}>stored</Mark></>}</FigurePlot><Note x={210} y={262}>the same stored value returns every 27.7 mm</Note></>;
}

function AlignedPairs() {
  const near = spread(9, 4).map(u => [19, 24 + 44 * (u - 0.5)]); const far = [20, 95, 190, 260, 330, 60, 150, 235, 300].map(a => [19, a]);
  return <><Mark x={100} y={20}>pairs agree</Mark><Chain x={24} y={132} parts={near} /><Mark x={100} y={166}>sum almost as long</Mark><Mark x={100} y={184}>as all the pieces</Mark><Mark x={100} y={208} color={tone.total}>coherence near 1</Mark><Line d="M200 14V210" color={c.grid} width={1.4} /><Mark x={300} y={20}>pairs disagree</Mark><Chain x={290} y={108} parts={far} /><Mark x={300} y={166}>pieces cancel</Mark><Mark x={300} y={208} color={tone.total}>coherence near 0</Mark></>;
}

function LostAgreement() {
  const box = (k, name, note, art) => <g transform={`translate(${k * 132} 0)`}><Mark x={68} y={20}>{name}</Mark>{art}<Mark x={68} y={142}>{note}</Mark></g>;
  return <>{box(0, 'time', 'branches moved', <><Land points={[[16, 112], [120, 112]]} base={122} /><g opacity=".5"><Tree x={54} y={112} h={62} /></g><g transform="rotate(16 74 112)"><Tree x={76} y={112} h={62} color={tone.second} /></g></>)}{box(1, 'view', 'other angle', <><Land points={[[16, 112], [120, 112]]} base={122} /><View x1={22} y1={36} x2={70} y2={110} color={tone.echo} /><View x1={74} y1={32} x2={74} y2={110} color={tone.second} dash="5 3" /></>)}{box(2, 'noise', 'weak echo', <><Curve points={samples(x => 12 * Math.sin(x) * 0.35, 0, 18)} px={x => 16 + x * 5.8} py={v => 56 - v} tone={tone.echo} /><Curve points={spread(60, 6).map((u, k) => [k * 0.305, 30 * (u - 0.5)])} px={x => 16 + x * 5.8} py={v => 96 - v} tone={tone.fault} width={1.8} /></>)}</>;
}

const biasLooks = [1, 2, 4, 8, 16, 32]; const biasAt = coherence => biasLooks.map((looks, k) => [k, coherenceWindows({ coherence, looks, count: 400, seed: 9 }).mean]);
const [none, strong] = [biasAt(0), biasAt(0.8)];
function CoherenceBias() {
  return <FigurePlot x={48} y={36} w={334} h={150} xDomain={[0, 5]} yDomain={[0, 1]} xTicks={biasLooks.map((v, k) => [k, String(v)])} yTicks={[0, 0.5, 1]} xLabel="Independent pairs in the window" yLabel="Average estimate">{(px, py) => <><Guide d={`M${px(0)} ${py(0.8)}H${px(5)}M${px(0)} ${py(0)}H${px(5)}`} color={tone.limit} width={2} /><Curve points={strong} px={px} py={py} tone={tone.echo} /><Curve points={none} px={px} py={py} tone={tone.fault} dash="7 4" /><Dots points={strong.map(([a, b]) => [px(a), py(b)])} color={tone.echo} /><Dots points={none.map(([a, b]) => [px(a), py(b)])} color={tone.fault} open /><Mark x={px(4.9)} y={py(0.89)} anchor="end" color={tone.echo}>truth 0.8</Mark><Mark x={px(2.6)} y={py(0.42)} anchor="start" color={tone.fault}>truth 0: reads too high</Mark></>}</FigurePlot>;
}

function PerpendicularBaseline() {
  const p = [300, 206]; const a = [92, 52]; const b = [156, 34]; const d = [p[0] - a[0], p[1] - a[1]]; const len = Math.hypot(...d); const u = d.map(v => v / len); const t = (b[0] - a[0]) * u[0] + (b[1] - a[1]) * u[1]; const foot = [a[0] + t * u[0], a[1] + t * u[1]];
  return <><Land points={[[10, 208], [390, 208]]} base={222} /><View x1={a[0]} y1={a[1]} x2={p[0]} y2={p[1]} color={tone.echo} at={0.7} /><View x1={b[0]} y1={b[1]} x2={p[0]} y2={p[1]} color={tone.second} dash="7 4" at={0.6} /><Guide d={`M${a.join(' ')}L${b.join(' ')}`} /><Line d={`M${b.join(' ')}L${foot.join(' ')}`} color={tone.total} width={4} /><Satellite x={a[0]} y={a[1]} s={0.8} /><Satellite x={b[0]} y={b[1]} s={0.8} color={tone.second} /><Mark x={76} y={84} anchor="end">pass 1</Mark><Mark x={186} y={36} anchor="start">pass 2</Mark><Mark x={16} y={122} anchor="start" color={tone.total}>perpendicular</Mark><Mark x={16} y={140} anchor="start" color={tone.total}>baseline (thick)</Mark><Note x={200} y={242}>the gap is drawn far too large</Note></>;
}

function HeightFringes() {
  const hill = x => 170 * Math.exp(-((x / 0.42) ** 2)); const one = (x0, baseline, name) => { const step = heightOfAmbiguity({ wavelength, baseline }); const X = x => x0 + 88 + x * 88; const Y = h => 166 - h * 0.62; const rows = Array.from({ length: Math.floor(170 / step) }, (_, k) => (k + 1) * step); return <g><Mark x={x0 + 88} y={20}>{name}</Mark><Land points={samples(hill, -1, 1, 60).map(([x, h]) => [X(x), Y(h)])} base={174} />{rows.map(h => { const w = 0.42 * Math.sqrt(-Math.log(h / 170)); return <Line key={h} d={`M${X(-w)} ${Y(h)}H${X(w)}`} color={tone.total} width={2.4} />; })}<Mark x={x0 + 88} y={196}>{`a fringe each ${show(step, 1)} m`}</Mark></g>; };
  return <>{one(14, 150, '150 m baseline')}{one(210, 300, '300 m baseline')}<Note x={200} y={218}>the same hill, 170 m high</Note></>;
}

function DemResidual() {
  const residual = b => b === 0 ? 0 : Math.sign(b) * 10 / heightOfAmbiguity({ wavelength, baseline: b }) * 2 * Math.PI;
  return <FigurePlot x={52} y={36} w={330} h={150} xDomain={[-300, 300]} yDomain={[-2, 2]} xTicks={[[-300, '−300'], [-150, '−150'], [0, '0'], [150, '150'], [300, '300']]} yTicks={[[-1.5, '−1.5'], [0, '0'], [1.5, '1.5']]} xLabel="Perpendicular baseline (m)" yLabel="Phase left by a 10 m height error (rad)">{(px, py) => <><Guide d={`M${px(-300)} ${py(0)}H${px(300)}`} color={tone.limit} /><Curve points={samples(residual, -300, 300, 12)} px={px} py={py} tone={tone.fault} width={3} /><Dot x={px(0)} y={py(0)} color={tone.limit} /><Dot x={px(150)} y={py(residual(150))} color={tone.fault} r={6} /><Mark x={px(140)} y={py(1.15)} anchor="end" color={tone.fault}>0.74 rad, like 3.3 mm of motion</Mark></>}</FigurePlot>;
}

const hillPhase = (x, y) => 9 * bell(x, y, -0.9, 0.8, 1.1) + 7 * bell(x, y, 1.5, -0.4, 0.9); const sink = (x, y) => 5 * bell(x, y, 0.4, -1.2, 0.8);
function RemoveTerrain() {
  return <>{three([[map((x, y) => hillPhase(x, y) + sink(x, y)), 'measured'], [map(hillPhase), 'terrain, predicted'], [map(sink), 'left over']])}<Mark x={68} y={168}>hills and motion</Mark><Mark x={200} y={168}>hills only</Mark><Mark x={332} y={168}>motion</Mark><PhaseScale x={120} y={184} w={160} /></>;
}

function MotionProjection() {
  const i = 39; const p = [226, 72]; const L = 112; const drop = [p[0], p[1] + L]; const d = [Math.sin(radians(i)), Math.cos(radians(i))]; const k = L * Math.cos(radians(i)); const foot = [p[0] + k * d[0], p[1] + k * d[1]];
  return <><Land points={[[12, 72], [p[0], 72], [390, 72]]} base={78} fill={0.1} width={1.6} /><Line d={`M${p[0] - 64 * d[0] / d[1]} 8L${p[0]} ${p[1]}`} color={tone.sent} /><Guide d={`M${p.join(' ')}L${p[0] + 150 * d[0]} ${p[1] + 150 * d[1]}`} color={tone.sent} /><Mark x={156} y={30} anchor="end" color={tone.sent}>to the radar</Mark><Arrow x1={p[0]} y1={p[1]} x2={drop[0]} y2={drop[1]} color={tone.second} width={4} head={11} /><Guide d={`M${drop.join(' ')}L${foot.join(' ')}`} /><Arrow x1={p[0]} y1={p[1]} x2={foot[0]} y2={foot[1]} color={tone.total} width={4} head={11} /><AngleArc cx={p[0]} cy={p[1]} r={40} startDeg={90 - i} endDeg={90} color={tone.limit} /><Mark x={p[0] + 24} y={p[1] + 62} color={tone.limit}>39°</Mark><Mark x={p[0] - 12} y={p[1] + 76} anchor="end" color={tone.second}>10 mm down</Mark><Mark x={foot[0] + 14} y={foot[1] - 4} anchor="start" color={tone.total}>7.8 mm away</Mark><Mark x={foot[0] + 14} y={foot[1] + 14} anchor="start" color={tone.total}>from the radar</Mark><Dot x={p[0]} y={p[1]} color={tone.echo} /></>;
}

function MovingReference() {
  const zero = 82; const towns = [['A', 0], ['B', -6], ['C', -4]]; const half = (x, base, title) => <g><Mark x={x + 84} y={18}>{title}</Mark><Guide d={`M${x} ${zero}H${x + 170}`} color={tone.limit} width={2.2} />{towns.map(([name, mm], k) => { const v = mm - base; const at = x + 30 + k * 54; const tip = zero - v * 7; return <g key={name}>{v === 0 ? <Dot x={at} y={zero} color={tone.limit} /> : <Arrow x1={at} y1={zero} x2={at} y2={tip} color={tone.echo} width={4} head={10} />}<Mark x={at} y={166}>{name}</Mark><Mark x={at} y={v < 0 ? tip + 17 : tip - 9} mono>{show(v, 0)}</Mark></g>; })}</g>;
  return <>{half(16, 0, 'measured from A (still)')}{half(214, -4, 'measured from C (sinking)')}<Line d="M200 14V170" color={c.grid} width={1.4} /><Note x={200} y={190}>mm along the view: up is towards the radar</Note></>;
}

function UnwrapPath() {
  const f = x => 1.15 * x; const at = Array.from({ length: 13 }, (_, k) => k); const gap = k => k === 8 || k === 9;
  return <><FigurePlot x={48} y={36} w={334} h={164} xDomain={[-0.5, 12.5]} yDomain={[-4, 15]} yTicks={[[-Math.PI, '−π'], [0, '0'], [Math.PI, 'π'], [3 * Math.PI, '3π']]} xTicks={[]} yLabel="Phase (rad)">{(px, py) => <><rect x={px(7.5)} y={py(15)} width={px(9.5) - px(7.5)} height={py(-4) - py(15)} fill={tone.fault} fillOpacity=".15" /><Guide d={`M${px(-0.5)} ${py(Math.PI)}H${px(12.5)}M${px(-0.5)} ${py(-Math.PI)}H${px(12.5)}`} />{at.filter(k => !gap(k)).map(k => { const [w, u] = [wrapPhase(f(k)), f(k)]; return <g key={k}>{u - w > 1 && k < 8 && <Arrow x1={px(k)} y1={py(w) - 6} x2={px(k)} y2={py(u) + 7} color={tone.total} width={1.6} />}{k < 8 && <Dot x={px(k)} y={py(u)} color={tone.total} />}<Dot x={px(k)} y={py(w)} color={tone.echo} open />{k > 9 && <Mark x={px(k)} y={py(w + 5)} color={tone.fault}>?</Mark>}</g>; })}<Mark x={px(8.5)} y={py(12.6)} color={tone.fault}>river</Mark></>}</FigurePlot><Mark x={48} y={224} anchor="start" color={tone.echo}>open: stored angle</Mark><Mark x={196} y={224} anchor="start" color={tone.total}>filled: whole turns added</Mark></>;
}

function HeadingFromAbove() {
  const [x, y] = [118, 122]; const heading = 347; const go = [Math.sin(radians(heading)), -Math.cos(radians(heading))]; const look = [-go[1], go[0]];
  const parts = [['east', { east: 10, up: 0 }], ['north', { east: 0, north: 10, up: 0 }], ['up', { east: 0, up: 10 }]].map(([name, move]) => [name, lineOfSight({ ...move, incidence: 39, heading }).displacement]);
  return <><Arrow x1={26} y1={62} x2={26} y2={28} color={c.ink} /><Mark x={26} y={20}>N</Mark><Arrow x1={x - 88 * go[0]} y1={y - 88 * go[1]} x2={x + 88 * go[0]} y2={y + 88 * go[1]} color={tone.frame} width={2.6} /><Arrow x1={x} y1={y} x2={x + 76 * look[0]} y2={y + 76 * look[1]} color={tone.sent} width={3.4} head={11} /><Satellite x={x} y={y} s={0.7} /><Mark x={122} y={32} anchor="start">flies at 347°</Mark><Mark x={138} y={90} anchor="start" color={tone.sent}>looks right</Mark>
    <Line d="M228 14V206" color={c.grid} width={1.4} /><Mark x={312} y={20}>10 mm of motion gives</Mark><Guide d="M312 36V176" color={tone.limit} />{parts.map(([name, mm], k) => <g key={name}><Mark x={236} y={52 + k * 48} anchor="start">{name}</Mark><rect x={Math.min(312, 312 + mm * 5)} y={56 + k * 48} width={Math.abs(mm) * 5} height={14} fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="1.6" /><Mark x={312 + mm * 5 + (mm < 0 ? -6 : 6)} y={68 + k * 48} anchor={mm < 0 ? 'end' : 'start'} mono>{show(mm, 1)}</Mark></g>)}<Mark x={236} y={194} anchor="start">away</Mark><Mark x={390} y={194} anchor="end">towards</Mark></>;
}

function TwoViewsCross() {
  const truth = { east: 6, up: -8 }; const line = heading => { const { vector, displacement } = lineOfSight({ ...truth, incidence: 39, heading }); return east => (displacement - vector[0] * east) / vector[2]; }; const [up, down] = [line(347), line(193)];
  return <><FigurePlot x={52} y={36} w={330} h={168} xDomain={[-15, 25]} yDomain={[-24, 8]} xTicks={[[-10, '−10'], [0, '0'], [6, '6'], [20, '20']]} yTicks={[[-20, '−20'], [-8, '−8'], [0, '0']]} xLabel="Motion east (mm)" yLabel="Motion up (mm)">{(px, py) => <><Curve points={samples(up, -13, 25, 4)} px={px} py={py} tone={tone.echo} width={3} /><Curve points={samples(down, -13, 25, 4)} px={px} py={py} tone={tone.second} dash="7 4" width={3} /><Dot x={px(6)} y={py(-8)} r={7} color={tone.total} /><Mark x={px(8)} y={py(-8.8)} anchor="start" color={tone.total}>both fit here</Mark></>}</FigurePlot><Mark x={52} y={262} anchor="start" color={tone.echo}>solid: ascending alone</Mark><Mark x={214} y={262} anchor="start" color={tone.second}>dashed: descending alone</Mark></>;
}

function ErrorShapes() {
  const blob = (x, y) => 4 * bell(x, y, 0, 0, 1.1); const air = (x, y) => 3 * bell(x, y, -1.6, 1.4, 0.9) - 2.6 * bell(x, y, 1.2, 1.7, 0.8) + 3.2 * bell(x, y, 0.8, -1.5, 1) - 2 * bell(x, y, -1.8, -1.6, 0.7);
  return <>{three([[map(blob), 'sinking ground'], [map(air), 'moist air'], [map((x, y) => 1.5 * x + 0.8 * y), 'orbit error']])}<Mark x={68} y={168}>one bowl</Mark><Mark x={200} y={168}>uneven patches</Mark><Mark x={332} y={168}>a steady ramp</Mark><PhaseScale x={120} y={184} w={160} /></>;
}

function MissedBetween() {
  const f = day => day < 3 ? 0 : day < 7 ? -8 * Math.sin((day - 3) / 4 * Math.PI) : day < 15 ? 0 : -5 * Math.min(1, (day - 15) / 6);
  return <><FigurePlot x={50} y={36} w={332} h={134} xDomain={[-0.8, 24]} yDomain={[-10, 2]} xTicks={[0, 12, 24]} yTicks={[[-10, '−10'], [-5, '−5'], [0, '0']]} xLabel="Day" yLabel="Position of a bank (mm)">{(px, py) => <><Curve points={samples(f, 0, 24, 160)} px={px} py={py} tone={tone.limit} width={2.4} /><Curve points={[0, 12, 24].map(d => [d, f(d)])} px={px} py={py} tone={tone.echo} dash="7 4" width={2.8} /><Dots points={[0, 12, 24].map(d => [px(d), py(f(d))])} color={tone.echo} r={6} /><Mark x={px(5)} y={py(-9.1)} color={tone.limit}>missed</Mark></>}</FigurePlot><Mark x={50} y={236} anchor="start" color={tone.limit}>solid: what happened</Mark><Mark x={214} y={236} anchor="start" color={tone.echo}>dashed: what two dates show</Mark></>;
}

function PairNetwork() {
  const dates = [[36, 104], [78, 62], [116, 130], [158, 88], [196, 118], [286, 74], [326, 122], [366, 92]]; const links = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 4], [5, 6], [6, 7], [5, 7]];
  return <><Line d="M24 26V168H388" width={1.4} />{links.map(([a, b]) => <Line key={a + '-' + b} d={`M${dates[a].join(' ')}L${dates[b].join(' ')}`} color={a > 4 ? tone.second : tone.echo} dash={a > 4 ? '6 4' : undefined} />)}<Dots points={dates.slice(0, 5)} color={tone.echo} r={6} /><Dots points={dates.slice(5)} color={tone.second} r={6} open />{[[241, 100]].map(([x, y]) => <Mark key={x} x={x} y={y} color={tone.fault}>no link</Mark>)}<Mark x={30} y={20} anchor="start">orbit position</Mark><Mark x={206} y={188}>date</Mark><Mark x={110} y={212} color={tone.echo}>one shared zero</Mark><Mark x={322} y={212} color={tone.second}>its own zero</Mark></>;
}

const series = (cycleError, noise = 1.5) => motionSeries({ velocity: -8, season: 6, noise, cycleError, wavelength });
function LineAndSeason() {
  const data = series(false); const [line, annual] = [fitMotion(data, false), fitMotion(data, true)];
  return <><FigurePlot x={52} y={36} w={330} h={150} xDomain={[0, 2]} yDomain={[-30, 10]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[[-20, '−20'], [-10, '−10'], [0, '0'], [10, '10']]} xLabel="Years" yLabel="Motion towards the radar (mm)">{(px, py) => <><Dots points={data.map(p => [px(p.time), py(p.observed)])} color={tone.echo} r={2.6} open /><Curve points={data.map((p, k) => [p.time, line.fitted[k]])} px={px} py={py} tone={tone.second} dash="7 4" /><Curve points={data.map((p, k) => [p.time, annual.fitted[k]])} px={px} py={py} tone={tone.total} width={3} /></>}</FigurePlot><Mark x={52} y={246} anchor="start" color={tone.second}>dashed: line only</Mark><Mark x={196} y={246} anchor="start" color={tone.total}>solid: line and yearly cycle</Mark></>;
}

function CycleStep() {
  const data = series(true, 0.8);
  return <><FigurePlot x={52} y={36} w={330} h={150} xDomain={[0, 2]} yDomain={[-20, 30]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[[-20, '−20'], [0, '0'], [20, '20']]} xLabel="Years" yLabel="Motion towards the radar (mm)">{(px, py) => <><Curve points={data.map(p => [p.time, p.truth])} px={px} py={py} tone={tone.limit} dash="7 4" /><Dots points={data.map(p => [px(p.time), py(p.observed)])} color={tone.echo} r={2.6} open /><Span x1={px(0.985)} y1={py(data[29].truth + 1.5)} x2={px(0.985)} y2={py(data[29].truth + 27.7)} color={tone.fault} /><Mark x={px(0.94)} y={py(12)} anchor="end" color={tone.fault}>one lost turn: 27.7 mm</Mark></>}</FigurePlot><Mark x={52} y={246} anchor="start" color={tone.limit}>dashed: true motion</Mark><Mark x={214} y={246} anchor="start" color={tone.echo}>dots: what is reported</Mark></>;
}

export default {
  'two-looks-at-the-same-ground': [216, TwoPasses],
  'four-causes': [146, FourCauses],
  'subtract-images': [220, SubtractImages],
  'moving-zero': [264, MovingZero],
  'interferogram-phase-and-wrapping': [272, WrapSawtooth],
  'coherence-and-decorrelation': [218, AlignedPairs],
  'lost-agreement': [152, LostAgreement],
  'coherence-bias': [234, CoherenceBias],
  'baselines-and-topography': [250, PerpendicularBaseline],
  'height-fringes': [226, HeightFringes],
  'dem-residual': [234, DemResidual],
  'remove-terrain': [220, RemoveTerrain],
  'from-phase-to-motion': [204, MotionProjection],
  'moving-reference': [198, MovingReference],
  'unwrapping-and-line-of-sight': [234, UnwrapPath],
  'heading-from-above': [214, HeadingFromAbove],
  'two-views-cross': [272, TwoViewsCross],
  'repeat-pass-and-atmosphere': [220, ErrorShapes],
  'missed-between': [246, MissedBetween],
  'persistent-scatterers-and-time-series': [220, PairNetwork],
  'line-and-season': [256, LineAndSeason],
  'cycle-step': [256, CycleStep],
};
