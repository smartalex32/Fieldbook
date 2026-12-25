import React from 'react';
import { bankComparison, floodScene, smoothBoundary, scatteringPowers } from '../labs/models/scattering.js';
import { reliefShift, slopeCompression } from '../labs/models/distortion.js';
import { multilookDensity, speckleScene } from '../labs/models/speckle.js';
import { Area, Arrow, Bar, c, CellMark, Chain, Curve, Dot, Dots, EchoPicture, FigurePlot, Guide, imageGrey, inDisplay, Land, Line, Mark, noEcho, Note, radians, samples, Satellite, Span, spread, tone, Tree, View } from './parts.jsx';

const ripple = (x1, x2, y, a, wave) => samples(x => y - a * Math.sin(2 * Math.PI * (x - x1) / wave), x1, x2, Math.round((x2 - x1) / 2));

function CalmAndRippled() {
  const half = (x, title, note) => <g><Mark x={x + 90} y={20}>{title}</Mark><View x1={x + 16} y1={36} x2={x + 88} y2={132} at={0.6} /><Mark x={x + 90} y={184}>{note}</Mark></g>;
  return <>{half(10, 'calm water', 'mirror: looks dark')}<Land points={[[10, 134], [190, 134]]} base={160} /><Arrow x1={98} y1={132} x2={166} y2={42} color={tone.echo} width={3.4} head={11} /><Mark x={150} y={104} anchor="start" color={tone.echo}>away</Mark><Line d="M200 12V190" color={c.grid} width={1.4} />{half(210, 'rippled water', 'some returns: brighter')}<Land points={ripple(210, 390, 136, 6, 22)} base={160} /><Arrow x1={308} y1={128} x2={260} y2={64} color={tone.echo} width={3.2} head={10} /><Mark x={264} y={46} anchor="start" color={tone.echo}>back to the radar</Mark>{[[240, 84], [306, 66], [338, 72], [366, 94]].map(([x, y]) => <Arrow key={x} x1={306} y1={128} x2={x} y2={y} color={tone.echo} width={1.8} />)}</>;
}

function WallAndCanopy() {
  return <><Mark x={100} y={20}>wall beside flat ground</Mark><Land points={[[10, 166], [190, 166]]} base={182} /><rect x={134} y={70} width={26} height={96} fill={tone.frame} fillOpacity=".35" stroke={tone.frame} strokeWidth="2" /><View x1={20} y1={62} x2={84} y2={164} at={0.5} /><Line d="M84 164L132 88" color={tone.sent} width={2.4} /><Arrow x1={132} y1={88} x2={99} y2={36} color={tone.echo} width={3.4} head={11} /><Mark x={100} y={204}>two reflections, then back</Mark>
    <Line d="M200 12V208" color={c.grid} width={1.4} /><Mark x={300} y={20}>leaves and branches</Mark><Land points={[[210, 166], [390, 166]]} base={182} />{[270, 316, 358].map((x, k) => <Tree key={x} x={x} y={166} h={92 + 8 * (k % 2)} />)}<View x1={218} y1={40} x2={268} y2={104} at={0.55} /><Line d="M268 104L286 90L280 116L312 96" color={tone.sent} width={1.8} dash="3 3" />{[[232, 88], [250, 146], [300, 44], [344, 60]].map(([x, y]) => <Arrow key={x} x1={280} y1={102} x2={x} y2={y} color={tone.echo} width={2} />)}<Mark x={300} y={204}>many small echoes, all ways</Mark></>;
}

function HeightAgainstWave() {
  const s = 26; const [cb, lb] = [smoothBoundary(55.5, 39), smoothBoundary(240, 39)];
  const row = (y, name, limit, verdict, color) => <g><Mark x={14} y={y + 15} anchor="start">{name}</Mark><rect x={106} y={y} width={limit * s} height={20} fill={color} fillOpacity=".25" stroke={color} strokeWidth="1.8" /><Mark x={106} y={y - 8} anchor="start">{`${limit.toFixed(2)} mm`}</Mark><Mark x={384} y={y - 8} anchor="end" color={color}>{verdict}</Mark></g>;
  return <><Mark x={106} y={20} anchor="start">smooth up to this height variation</Mark>{row(50, '5.55 cm wave', cb, 'this field is rough', tone.sent)}{row(108, '24 cm wave', lb, 'this field is smooth', tone.second)}<Guide d={`M${106 + 5 * s} 34V142`} color={tone.limit} width={2.4} /><Mark x={106 + 5 * s} y={160} color={tone.limit}>field: 5 mm</Mark><Note x={200} y={184}>incidence 39°</Note></>;
}

function DryAndWetSoil() {
  const half = (x, name, deep, lean, back, wet) => <g><Mark x={x + 90} y={20}>{name}</Mark><rect x={x} y={102} width={180} height={84} fill={tone.frame} fillOpacity={wet ? 0.36 : 0.14} /><path d={'M' + ripple(x, x + 180, 102, 4, 18).map(p => p.join(' ')).join('L')} fill="none" stroke={tone.frame} strokeWidth="2.2" />{wet && spread(26, 4).map((u, k) => <circle key={k} cx={x + 8 + 164 * u} cy={112 + 66 * spread(26, 9)[k]} r="2.6" fill={tone.second} />)}<View x1={x + 28} y1={34} x2={x + 86} y2={100} at={0.55} /><Line d={`M${x + 86} 102l${deep * lean} ${deep}`} color={tone.sent} width={2} dash="4 4" /><Arrow x1={x + 82} y1={96} x2={x + 82 - 24 * back} y2={96 - 28 * back} color={tone.echo} width={1.6 + 1.6 * back} head={7 + 2 * back} /></g>;
  return <>{half(10, 'dry soil', 66, 0.36, 0.95, false)}{half(210, 'wet soil', 20, 0.13, 1.9, true)}<Mark x={100} y={206}>weaker echo, goes deeper</Mark><Mark x={300} y={206}>stronger echo, stops sooner</Mark></>;
}

function BandsIntoForest() {
  const bands = [['X', '3 cm', 62, 60], ['C', '5–6 cm', 152, 76], ['L', '24 cm', 242, 142], ['P', '70 cm', 332, 160]];
  return <><Land points={[[10, 188], [390, 188]]} base={204} />{bands.map(([band, length, x, reach]) => <g key={band}><path d={`M${x} 188V96M${x} 150l-20 -26M${x} 138l20 -24`} stroke={tone.frame} strokeWidth="5" fill="none" />{[[0, 78, 30, 22], [-20, 104, 18, 14], [20, 100, 18, 14]].map(([dx, y, rx, ry]) => <ellipse key={dx} cx={x + dx} cy={y} rx={rx} ry={ry} fill={tone.frame} fillOpacity=".25" stroke={tone.frame} strokeWidth="1.4" />)}<Arrow x1={x} y1={30} x2={x} y2={28 + reach} color={tone.sent} width={3} head={9} /><Mark x={x} y={20}>{band}</Mark><Mark x={x} y={222}>{length}</Mark></g>)}<Note x={200} y={244}>typical reach only: moisture and gaps change it</Note></>;
}

function ChannelNames() {
  const item = (x, name, sent, back, note) => { const v = (at, way, color) => way === 'V' ? <Span x1={at} y1={48} x2={at} y2={96} color={color} width={2.8} /> : <Span x1={at - 24} y1={72} x2={at + 24} y2={72} color={color} width={2.8} />; return <g><Mark x={x} y={24}>{name}</Mark>{v(x - 34, sent, tone.sent)}{v(x + 34, back, tone.echo)}<Mark x={x - 34} y={120} color={tone.sent}>sent</Mark><Mark x={x + 34} y={120} color={tone.echo}>received</Mark><Mark x={x} y={142}>{note}</Mark></g>; };
  return <>{item(90, 'VV', 'V', 'V', 'same way: co-polarised')}{item(302, 'VH', 'V', 'H', 'turned: cross-polarised')}<Line d="M192 14V146" color={c.grid} width={1.4} /><Note x={200} y={168}>first letter: sent. Second letter: received.</Note></>;
}

function MechanismBars() {
  const base = 188; const kinds = [['surface', { surface: 1, doubleBounce: 0, volume: 0 }], ['double bounce', { surface: 0, doubleBounce: 1, volume: 0 }], ['volume', { surface: 0, doubleBounce: 0, volume: 1 }]];
  return <>{kinds.map(([name, weights], k) => { const x = 68 + k * 132; const { vv, hv } = scatteringPowers({ ...weights, band: 'c' }); return <g key={name}><Mark x={x} y={20}>{name}</Mark>{k === 0 && <><path d={'M' + ripple(24, 112, 82, 4, 14).map(p => p.join(' ')).join('L')} fill="none" stroke={tone.frame} strokeWidth="2.4" /><Line d="M36 34L66 76" color={tone.sent} /><Arrow x1={70} y1={74} x2={44} y2={34} color={tone.echo} width={2.2} /></>}{k === 1 && <><Line d="M156 84H232V36" width={3} /><Line d="M184 42L214 82L230 61" color={tone.sent} /><Arrow x1={230} y1={61} x2={209} y2={33} color={tone.echo} width={2.2} /></>}{k === 2 && <>{[306, 332, 358].map(t => <Tree key={t} x={t} y={86} h={46} />)}<Line d="M292 32L324 58" color={tone.sent} /><Arrow x1={324} y1={58} x2={300} y2={66} color={tone.echo} /><Arrow x1={324} y1={58} x2={350} y2={36} color={tone.echo} /></>}
    <Bar x={x - 24} base={base} w={36} h={vv * 120} color={tone.echo} text={vv.toFixed(2)} /><Bar x={x + 24} base={base} w={36} h={hv * 120} color={tone.second} text={hv.toFixed(2)} dash="4 3" /><Line d={`M${x - 50} ${base}H${x + 50}`} width={1.6} /><Mark x={x - 24} y={208} color={tone.echo}>VV</Mark><Mark x={x + 24} y={208} color={tone.second}>HV</Mark></g>; })}</>;
}

function PauliCorner() {
  const line = (y, name, a, b, sum) => <g><Mark x={14} y={y + 5} anchor="start">{name}</Mark><Line d={`M214 ${y - 26}V${y + 26}`} width={1.4} dash="3 4" /><Arrow x1={214} y1={y - 9} x2={214 + 62 * a} y2={y - 9} color={tone.echo} width={3} /><Arrow x1={214 + 62 * a} y1={y + 9} x2={214 + 62 * a + 62 * b} y2={y + 9} color={tone.second} width={3} dashed="6 4" />{sum}</g>;
  return <><Mark x={14} y={22} anchor="start" color={tone.echo}>solid: HH = +1</Mark><Mark x={200} y={22} anchor="start" color={tone.second}>dashed: VV = −1</Mark>{line(72, 'HH + VV', 1, -1, <Mark x={352} y={77} color={tone.total}>0</Mark>)}{line(138, 'HH − VV', 1, 1, <Mark x={362} y={143} color={tone.total}>2</Mark>)}<Note x={200} y={186}>divided by √2 and squared: powers 0 and 2</Note></>;
}

function NumbersToPower() {
  const row = (y, name, dn, a) => <g><Mark x={14} y={y + 26} anchor="start">{name}</Mark><rect x={72} y={y} width={42} height={42} fill={imageGrey(dn / 340)} stroke={c.axis} strokeWidth="1.4" /><Mark x={124} y={y + 26} anchor="start">{`stored ${dn}`}</Mark><Arrow x1={204} y1={y + 21} x2={274} y2={y + 21} color={tone.total} /><Mark x={236} y={y + 12}>{`÷ ${a}`}</Mark><Mark x={236} y={y + 38}>then square</Mark><rect x={288} y={y} width={42} height={42} fill={imageGrey(0.55)} stroke={c.axis} strokeWidth="1.4" /><Mark x={340} y={y + 26} anchor="start" color={tone.total}>0.10</Mark></g>;
  return <>{row(18, 'file 1', 200, 632)}{row(84, 'file 2', 300, 949)}<Note x={200} y={152}>the same field, before and after calibration</Note></>;
}

function ThreeAreas() {
  const t = 39; const y = 168; const [a, b] = [184, 312]; const d = [Math.sin(radians(t)), Math.cos(radians(t))]; const L = b - a; const slant = L * Math.sin(radians(t)); const across = L * Math.cos(radians(t)); const w = [d[1], -d[0]];
  return <><Land points={[[8, y], [392, y]]} base={y + 16} /><View x1={a - 150 * d[0]} y1={y - 150 * d[1]} x2={a} y2={y} at={0.4} /><View x1={b - 150 * d[0]} y1={y - 150 * d[1]} x2={b} y2={y} at={0.3} /><Line d={`M${a} ${y}H${b}`} color={tone.echo} width={6} /><Line d={`M${a} ${y}L${a + across * w[0]} ${y + across * w[1]}`} color={tone.second} width={5} dash="8 5" /><Line d={`M${b} ${y}L${b - slant * d[0]} ${y - slant * d[1]}`} color={tone.total} width={5} dash="2 7" />
    <Mark x={(a + b) / 2} y={y + 34} color={tone.echo}>σ⁰: on the ground (solid)</Mark><Mark x={14} y={y - 34} anchor="start" color={tone.second}>γ⁰: across</Mark><Mark x={14} y={y - 16} anchor="start" color={tone.second}>the view (dashed)</Mark><Mark x={b + 8} y={y - 62} anchor="start" color={tone.total}>β⁰: along</Mark><Mark x={b + 8} y={y - 44} anchor="start" color={tone.total}>the view</Mark></>;
}

function AverageInLinear() {
  const s = 1100; const base = 142;
  return <>{[[60, 0.01, '0.01', tone.echo], [140, 0.09, '0.09', tone.echo], [250, 0.05, '0.05', tone.total]].map(([x, v, text, color]) => <Bar key={x} x={x} base={base} w={52} h={v * s} color={color} text={text} />)}<Line d={`M24 ${base}H290`} width={1.8} /><Mark x={60} y={162}>−20 dB</Mark><Mark x={140} y={162}>−10.5 dB</Mark><Mark x={250} y={162} color={tone.total}>−13.0 dB</Mark><Mark x={100} y={184}>two pixels</Mark><Mark x={250} y={184}>their mean</Mark><Mark x={306} y={58} anchor="start" color={tone.fault}>mean of the</Mark><Mark x={306} y={76} anchor="start" color={tone.fault}>dB numbers:</Mark><Mark x={306} y={94} anchor="start" color={tone.fault}>−15.2 dB</Mark><Mark x={306} y={112} anchor="start" color={tone.fault}>too low</Mark></>;
}

const chance = spread(12, 8);
function TwoCells() {
  const strong = chance.slice(0, 8).map(u => [21, 20 + 70 * (u - 0.5)]); const weak = [10, 100, 215, 300, 30, 140, 250, 345].map((a, k) => [21, a + 8 * chance[k]]);
  return <><Mark x={104} y={20}>one cell</Mark><Chain x={34} y={128} parts={strong} /><rect x={82} y={156} width={44} height={44} fill={imageGrey(0.95)} stroke={c.axis} strokeWidth="1.4" /><Mark x={136} y={183} anchor="start">bright</Mark><Line d="M200 14V200" color={c.grid} width={1.4} /><Mark x={300} y={20}>the cell beside it</Mark><Chain x={282} y={90} parts={weak} /><rect x={278} y={156} width={44} height={44} fill={imageGrey(0.06)} stroke={c.axis} strokeWidth="1.4" /><Mark x={332} y={183} anchor="start">dark</Mark><Note x={200} y={222}>eight equal echoes in each, thick arrow: their sum</Note></>;
}

const evenField = looks => { const { values, width } = speckleScene({ looks, seed: 33, height: 18 }); return Array.from({ length: 18 }, (_, r) => values.slice(r * width + 21, r * width + 39).map(v => v / 0.32)); };
function OneAndMany() {
  return <>{[[20, 1, 'one look'], [216, 16, 'average of 16 looks']].map(([x, looks, name]) => <g key={x}><EchoPicture x={x} y={12} cell={9} rows={evenField(looks)} /><Mark x={x + 81} y={194}>{name}</Mark></g>)}</>;
}

function ExponentialGrain() {
  return <FigurePlot x={48} y={36} w={334} h={140} xDomain={[0, 4]} yDomain={[0, 1]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 0.5, 1]} xLabel="Intensity ÷ mean intensity" yLabel="How common">{(px, py) => <><Area points={samples(x => Math.exp(-x), 0, 4)} px={px} py={py} tone={tone.echo} /><Curve points={samples(x => Math.exp(-x), 0, 4)} px={px} py={py} tone={tone.echo} width={3} /><Guide d={`M${px(1)} ${py(1)}V${py(0)}`} color={tone.limit} width={2} /><Mark x={px(1) + 8} y={py(0.9)} anchor="start" color={tone.limit}>mean</Mark><Span x1={px(1)} y1={py(0.62)} x2={px(2)} y2={py(0.62)} color={tone.total} /><Mark x={px(2) + 8} y={py(0.6)} anchor="start" color={tone.total}>spread = mean</Mark><Mark x={px(0.42)} y={py(0.14)}>dark cells</Mark><Mark x={px(2.9)} y={py(0.2)} anchor="start">a few very bright</Mark></>}</FigurePlot>;
}

function LooksNarrow() {
  const kinds = [[1, tone.echo, undefined], [4, tone.second, '7 4'], [16, tone.total, '2 4']];
  return <><FigurePlot x={48} y={36} w={334} h={140} xDomain={[0, 3]} yDomain={[0, 1.7]} xTicks={[0, 1, 2, 3]} yTicks={[0, 0.5, 1, 1.5]} xLabel="Intensity ÷ mean intensity" yLabel="How common">{(px, py) => kinds.map(([looks, color, dash]) => <Curve key={looks} points={samples(x => multilookDensity(x, looks), 0, 3, 120)} px={px} py={py} tone={color} dash={dash} width={2.8} />)}</FigurePlot><Mark x={48} y={238} anchor="start" color={tone.echo}>solid: 1 look</Mark><Mark x={158} y={238} anchor="start" color={tone.second}>dashed: 4 looks</Mark><Mark x={284} y={238} anchor="start" color={tone.total}>dots: 16 looks</Mark></>;
}

function PatchChoice() {
  const { values, width } = speckleScene({ looks: 4, seed: 33, height: 16 }); const rows = Array.from({ length: 16 }, (_, r) => values.slice(r * width + 6, r * width + 38).map(v => inDisplay(10 * Math.log10(v), -28, -4)));
  return <><EchoPicture x={24} y={14} cell={11} rows={rows} /><CellMark x={24} y={14} cell={11} row={4} col={20} rows={8} cols={10} tone={tone.echo} /><CellMark x={24} y={14} cell={11} row={4} col={9} rows={8} cols={9} tone={tone.fault} dash="7 4" /><Mark x={300} y={212} color={tone.echo}>solid: good patch</Mark><Mark x={130} y={212} color={tone.fault}>dashed: crosses an edge</Mark><Note x={200} y={232}>water, then a field</Note></>;
}

const sinc2 = x => Math.abs(x) < 1e-9 ? 1 : (Math.sin(Math.PI * x) / (Math.PI * x)) ** 2;
function SplitSpectrum() {
  return <><Mark x={90} y={20}>one full spectrum</Mark><rect x={22} y={30} width={136} height={34} fill={tone.echo} fillOpacity=".35" stroke={tone.echo} strokeWidth="1.8" /><Mark x={90} y={112}>split into 3 looks</Mark>{[0, 1, 2].map(k => <rect key={k} x={22 + k * 47} y={122} width={42} height={34} fill={tone.second} fillOpacity=".3" stroke={tone.second} strokeWidth="1.8" strokeDasharray="5 3" />)}{[[30, 1, tone.echo], [122, 1 / 3, tone.second]].map(([y, f, color]) => <g key={y}><Arrow x1={172} y1={y + 17} x2={206} y2={y + 17} color={tone.total} /><Line d={'M' + samples(x => sinc2(x * f), -4, 4, 90).map(([x, v]) => `${(300 + x * 20).toFixed(1)} ${(y + 36 - 46 * v).toFixed(1)}`).join('L')} color={color} width={2.8} dash={f < 1 ? '7 4' : undefined} /></g>)}<Mark x={300} y={88}>narrow point</Mark><Mark x={300} y={180}>3 times as wide</Mark><Note x={200} y={204}>three calmer looks, each with a wider point</Note></>;
}

function BoxcarBank() {
  const cell = (x, y, v, text, wide = 74) => <g><rect x={x} y={y} width={wide} height={40} fill={imageGrey(inDisplay(10 * Math.log10(v), -26, -6))} stroke={c.axis} strokeWidth="1.4" /><Mark x={x + wide / 2} y={y + 58}>{text}</Mark></g>;
  return <>{[0.01, 0.01, 0.1].map((v, k) => <g key={k}>{cell(20 + k * 74, 30, v, v.toFixed(2))}</g>)}<Mark x={94} y={20}>water</Mark><Mark x={205} y={20}>land</Mark><path d="M20 100V108H242V100" fill="none" stroke={tone.total} strokeWidth="2" /><Arrow x1={131} y1={108} x2={131} y2={130} color={tone.total} />{cell(94, 134, 0.04, 'mean 0.04')}<Mark x={270} y={54} anchor="start">middle cell:</Mark><Mark x={270} y={72} anchor="start">−20 dB, water</Mark><Mark x={186} y={150} anchor="start" color={tone.fault}>now −14 dB, above</Mark><Mark x={186} y={168} anchor="start" color={tone.fault}>an −18 dB limit for water</Mark></>;
}

function NarrowChannel() {
  const water = (r, k) => Math.abs(r - 8 - 3 * Math.sin(k / 4)) < 0.9; const noise = spread(16 * 18, 21); const base = Array.from({ length: 16 }, (_, r) => Array.from({ length: 18 }, (_, k) => (water(r, k) ? 0.06 : 0.6) * (0.55 + 0.9 * noise[r * 18 + k])));
  const smooth = (rows, reach) => rows.map((row, r) => row.map((_, k) => { let [sum, count] = [0, 0]; for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) { const v = rows[r + i]?.[k + j]; if (v !== undefined) { sum += v; count++; } } return sum / count; }));
  return <>{[[8, base, 'no filter'], [140, smooth(base, 1), '3 × 3 average'], [272, smooth(base, 3), '7 × 7 average']].map(([x, rows, name]) => <g key={x}><EchoPicture x={x} y={12} cell={6.7} rows={rows} /><Mark x={x + 60} y={138}>{name}</Mark></g>)}<Note x={200} y={160}>the dark channel fades as the filter grows</Note></>;
}

const ridge = { a: [110, 0], b: [176, 92], e: [262, 0] };
function RidgeOrder() {
  const i = 38; const ground = 142; const at = ([x, h]) => x * Math.sin(radians(i)) - h * Math.cos(radians(i)); const pos = p => 46 + (at(p) + 8) * 1.75;
  const { a, b, e } = ridge; const d = [Math.sin(radians(i)), Math.cos(radians(i))];
  const front = (p, color, dash) => { const [x, y] = [p[0], ground - p[1]]; const up = Math.min(150, (y - 8) / d[0]); return <Guide d={`M${x + d[1] * up} ${y - d[0] * up}L${x - d[1] * Math.min(170, (ground - y) / d[0])} ${y + d[0] * Math.min(170, (ground - y) / d[0])}`} color={color} dash={dash} />; };
  const [pa, pb, pe] = [a, b, e].map(pos);
  return <><Land points={[[10, ground], [a[0], ground], [b[0], ground - b[1]], [e[0], ground], [390, ground]]} base={ground + 14} />{front(a, tone.limit, '3 4')}{front(b, tone.echo, '7 4')}<Arrow x1={20} y1={16} x2={20 + 62 * d[0]} y2={16 + 62 * d[1]} color={tone.sent} width={3} /><Mark x={44} y={18} anchor="start" color={tone.sent}>radar view</Mark><Dots points={[[a[0], ground]]} color={tone.limit} r={6} /><Dots points={[[b[0], ground - b[1]]]} color={tone.echo} r={6} /><Mark x={a[0] - 12} y={ground - 10} anchor="end">foot</Mark><Mark x={b[0] - 14} y={ground - b[1] - 4} anchor="end">summit</Mark><Note x={300} y={70}>same distance</Note><Note x={300} y={87}>along each line</Note>
    <Mark x={14} y={186} anchor="start">in the image, nearest first</Mark><rect x={14} y={196} width={372} height={26} fill={imageGrey(0.45)} /><rect x={pb} y={196} width={pa - pb} height={26} fill={imageGrey(1)} /><rect x={pa} y={196} width={pe - pa} height={26} fill={imageGrey(0.24)} /><rect x={14} y={196} width={372} height={26} fill="none" stroke={c.axis} strokeWidth="1.4" /><Mark x={pb} y={240} color={tone.echo}>summit</Mark><Mark x={pa} y={240} color={tone.limit}>foot</Mark><Mark x={(pa + pe) / 2 + 16} y={240}>back slope</Mark></>;
}

function TwoPassRidge() {
  const half = (x, name, flip) => { const m = v => flip ? x + 180 - v : x + v; const hidden = [[m(88), 60], [m(132), 128], [m(160), 128]]; return <g><Mark x={x + 90} y={20}>{name}</Mark><Land points={flip ? [[x, 128], [m(132), 128], [m(88), 60], [m(44), 128], [x + 180, 128]] : [[x, 128], [m(44), 128], [m(88), 60], [m(132), 128], [x + 180, 128]]} base={142} /><path d={'M' + hidden.map(p => p.join(' ')).join('L') + 'Z'} fill={noEcho} stroke={tone.frame} strokeWidth="1.4" /><Satellite x={m(20)} y={48} s={0.62} /><View x1={m(26)} y1={56} x2={m(66)} y2={92} at={0.62} /><Mark x={m(146)} y={104} color={c.ink}>hidden</Mark></g>; };
  return <>{half(10, 'ascending, looks east', false)}{half(210, 'descending, looks west', true)}<Line d="M200 12V166" color={c.grid} width={1.4} /><Mark x={16} y={166} anchor="start">west</Mark><Mark x={184} y={166} anchor="end">east</Mark><Mark x={216} y={166} anchor="start">west</Mark><Mark x={384} y={166} anchor="end">east</Mark></>;
}

function ProjectedSlopes() {
  const i = 35; const L = 62; const d = [Math.sin(radians(i)), Math.cos(radians(i))]; const item = (x, slope, q, note) => { const y = 112; const end = [x + L * Math.cos(radians(slope)), y - L * Math.sin(radians(slope))]; const colour = q < -0.01 ? tone.fault : tone.total; const from = [x, y]; const foot = [from[0] + q * L * Math.sin(radians(i)) * d[0], from[1] + q * L * Math.sin(radians(i)) * d[1]]; return <g><Mark x={x + 26} y={20}>{slope ? `${slope}° slope` : 'level'}</Mark><Line d={`M${x} ${y}L${end[0]} ${end[1]}`} width={4.4} /><Guide d={`M${end[0]} ${end[1]}L${foot[0]} ${foot[1]}`} />{Math.abs(q) > 0.01 ? <Arrow x1={from[0]} y1={from[1]} x2={foot[0]} y2={foot[1]} color={colour} width={3} head={8} /> : <Dot x={x} y={y} color={colour} />}<Mark x={x + 26} y={170} color={colour}>{note}</Mark></g>; };
  return <>{item(28, 0, 1, '1.00')}{item(124, 20, slopeCompression({ incidenceDeg: i, slopeDeg: 20 }), '0.45')}{item(222, 35, 0, '0')}{item(318, 45, slopeCompression({ incidenceDeg: i, slopeDeg: 45 }), '−0.30')}<Mark x={200} y={194}>length along the view, compared with level ground</Mark><Note x={200} y={212}>incidence 35°, same length of ground each time</Note></>;
}

function RangeOrderChart() {
  const q = slope => slopeCompression({ incidenceDeg: 35, slopeDeg: slope });
  return <FigurePlot x={48} y={36} w={334} h={150} xDomain={[-55, 60]} yDomain={[-1, 2]} xTicks={[[-55, '−55°'], [-20, '−20°'], [0, '0°'], [20, '20°'], [35, '35°'], [60, '60°']]} yTicks={[-1, 0, 1, 2]} xLabel="Slope towards the radar" yLabel="Length in the image, level ground = 1">{(px, py) => <><Area points={[[35, -1], [60, -1]]} px={px} py={py} base={0} tone={tone.fault} opacity={0.14} /><Guide d={`M${px(-55)} ${py(0)}H${px(60)}`} color={tone.limit} width={2} /><Curve points={samples(q, -55, 60)} px={px} py={py} tone={tone.echo} width={3} /><Dots points={[[px(20), py(q(20))], [px(35), py(0)], [px(45), py(q(45))]]} color={tone.echo} /><Mark x={px(47.5)} y={py(-0.86)} color={tone.fault}>layover</Mark><Mark x={px(17)} y={py(0.28)} anchor="end">shortened</Mark><Mark x={px(-30)} y={py(1.25)}>stretched</Mark></>}</FigurePlot>;
}

function GrazingSlope() {
  const i = 35; const ground = 150; const top = [150, 52]; const h = ground - top[1]; const half = (x, slope, name, note) => { const run = h / Math.tan(radians(slope)); const reach = h * Math.tan(radians(i)); const hidden = slope > 55; return <g><Mark x={x + 86} y={20}>{name}</Mark><Land points={[[x, ground], [x + 26, ground], [x + 70, top[1]], [x + 70 + run, ground], [x + 176, ground]]} base={ground + 14} />{hidden && <path d={`M${x + 70} ${top[1]}L${x + 70 + run} ${ground}H${x + 70 + reach}Z`} fill={noEcho} stroke={tone.frame} strokeWidth="1.4" />}{(hidden ? [[x + 70 + reach, ground, 0.7]] : [[x + 70 + run * 0.25, top[1] + h * 0.25, 0.4], [x + 70 + run * 0.7, top[1] + h * 0.7, 0.4]]).map(([tx, ty, at]) => <View key={tx} x1={tx - Math.tan(radians(i)) * (ty - 30)} y1={30} x2={tx} y2={ty} at={at} />)}<Mark x={x + 86} y={188}>{note}</Mark></g>; };
  return <>{half(12, 46, 'back slope 46°', 'lit all the way')}{half(212, 72, 'back slope 72°', 'dark: hidden ground')}<Line d="M200 12V196" color={c.grid} width={1.4} /><Note x={200} y={212}>at 35° incidence the limit is 55°</Note></>;
}

function HeightDecides() {
  const i = 35; const h = 70; const ground = 168; const p = [246, ground - h]; const shift = reliefShift(h, i); const d = [Math.sin(radians(i)), Math.cos(radians(i))]; const wrong = [p[0] - shift, ground];
  return <><Land points={[[10, ground], [120, ground], [190, ground - 34], [p[0], p[1]], [310, ground - 40], [390, ground - 20]]} base={ground + 16} /><View x1={p[0] - 130 * d[0] * 0.75} y1={p[1] - 130 * d[1] * 0.75} x2={p[0]} y2={p[1]} at={0.6} /><Guide d={`M${p[0] + 40 * d[1]} ${p[1] - 40 * d[0]}L${wrong[0]} ${wrong[1]}`} color={tone.echo} width={2.2} /><Guide d={`M20 ${ground}H380`} color={tone.fault} /><Dot x={p[0]} y={p[1]} color={tone.total} r={6} /><Dot x={wrong[0]} y={wrong[1]} color={tone.fault} r={6} open /><Mark x={p[0] + 14} y={p[1] + 2} anchor="start" color={tone.total}>with terrain heights</Mark><Mark x={wrong[0] - 10} y={ground - 12} anchor="end" color={tone.fault}>as if flat</Mark><Mark x={286} y={38} anchor="start" color={tone.echo}>all at one</Mark><Mark x={286} y={56} anchor="start" color={tone.echo}>range (dashed)</Mark><Span x1={wrong[0]} y1={ground + 26} x2={p[0]} y2={ground + 26} color={tone.fault} /><Mark x={(wrong[0] + p[0]) / 2} y={ground + 46} color={tone.fault}>position error</Mark></>;
}

function FacingArea() {
  const i = 40; const d = [Math.sin(radians(i)), Math.cos(radians(i))]; 
  const ground = 150; const p = x => x < 130 ? [x, ground] : x < 236 ? [x, ground - (x - 130) * Math.tan(radians(24))] : [x, ground - 106 * Math.tan(radians(24)) + (x - 236) * 0.2];
  const range = ([x, y]) => x * d[0] + y * d[1]; const starts = []; for (let r = range(p(20)); r < range(p(384)); r += 26) { let x = 20; while (x < 390 && range(p(x)) < r) x += 0.25; starts.push(p(x)); }
  return <><Land points={[[10, ground], [130, ground], p(236), p(390)]} base={ground + 14} />{starts.map((q, k) => <Guide key={k} d={`M${q[0] - 40 * d[0]} ${q[1] - 40 * d[1]}L${q[0]} ${q[1]}`} color={tone.sent} dash="0" />)}{starts.slice(1).map((q, k) => <Line key={k} d={`M${starts[k][0] + 2} ${starts[k][1]}L${starts[k][0] < 130 && q[0] > 130 ? `130 ${ground}L` : ''}${starts[k][0] < 236 && q[0] > 236 ? `${p(236).join(' ')}L` : ''}${q[0] - 2} ${q[1]}`} color={k % 2 ? tone.echo : tone.total} width={5} />)}<Mark x={74} y={188}>short patches</Mark><Mark x={186} y={188}>long patches</Mark><Mark x={330} y={188}>short again</Mark><Note x={200} y={208}>each coloured patch fills one range sample</Note></>;
}

const masked = new Set(['1-3', '1-4', '2-3', '2-4', '3-4']); const wet = new Set(['3-0', '3-1', '4-0', '4-1', '4-2', '2-0']);
function MaskedCells() {
  return <>{Array.from({ length: 25 }, (_, n) => { const [r, k] = [Math.floor(n / 5), n % 5]; const key = r + '-' + k; const [x, y] = [24 + k * 34, 16 + r * 34]; return <g key={key}><rect x={x} y={y} width="34" height="34" fill={masked.has(key) ? c.plot : wet.has(key) ? tone.second : tone.echo} fillOpacity={masked.has(key) ? 1 : 0.24} stroke={c.axis} strokeWidth="1.4" />{masked.has(key) ? <Line d={`M${x + 8} ${y + 8}L${x + 26} ${y + 26}M${x + 26} ${y + 8}L${x + 8} ${y + 26}`} color={tone.fault} width={2} /> : <Mark x={x + 17} y={y + 22}>{wet.has(key) ? '1' : '0'}</Mark>}</g>; })}
    <Mark x={218} y={42} anchor="start" color={tone.second}>1: seen, water</Mark><Mark x={218} y={66} anchor="start" color={tone.echo}>0: seen, dry</Mark><Mark x={218} y={90} anchor="start" color={tone.fault}>×: not seen</Mark><Mark x={218} y={128} anchor="start">25 − 5 = 20 seen cells</Mark><Mark x={218} y={148} anchor="start">20 × 400 m² = 8,000 m²</Mark><Mark x={218} y={176} anchor="start" color={tone.total}>flooded: 6 of 20</Mark></>;
}

function ScaleAndRepeat() {
  const u = spread(24, 12); const dots = (x, offset, size) => { const own = u.slice(offset ? 8 : 0, offset ? 16 : 8); const mean = own.reduce((a, b) => a + b, 0) / 8; return own.map((v, k) => [x + k * 17, 96 - offset + size * (v - mean)]); };
  const item = (x, points, name, color) => <g><Dots points={points} color={color} r={4} /><Mark x={x + 60} y={172}>{name}</Mark></g>;
  return <><Guide d="M24 96H380" color={tone.limit} width={2.2} /><Mark x={24} y={30} anchor="start" color={tone.limit}>dashed: known return of a test target</Mark>{item(40, dots(40, 0, 66), 'right on average,', tone.echo)}<Mark x={100} y={190}>varies a lot</Mark>{item(238, dots(238, 32, 9), 'repeats well,', tone.second)}<Mark x={298} y={190}>but on a wrong scale</Mark><Line d="M200 44V190" color={c.grid} width={1.4} /></>;
}

function ShiftedBank() {
  const { before, after, change } = bankComparison({ shift: 1 }); const show = v => inDisplay(10 * Math.log10(v), -24, 0); const row = (y, values, name) => <g><Mark x={14} y={y + 20} anchor="start">{name}</Mark><EchoPicture x={96} y={y} cell={12} rows={[values, values, values].slice(0, 3)} /></g>;
  return <>{row(14, before.map(show), 'before')}{row(62, after.map(show), 'one cell off')}<Mark x={14} y={148} anchor="start">change</Mark><Line d="M96 144H384" width={1.6} />{change.map((db, k) => Math.abs(db) < 0.1 ? null : <rect key={k} x={96 + k * 12} y={db > 0 ? 144 - db * 2 : 144} width="12" height={Math.abs(db) * 2} fill={db > 0 ? tone.echo : tone.fault} fillOpacity=".5" stroke={db > 0 ? tone.echo : tone.fault} strokeWidth="1.6" />)}<Mark x={256} y={122} anchor="start" color={tone.echo}>one edge brighter,</Mark><Mark x={256} y={172} anchor="start" color={tone.fault}>the other darker</Mark><Note x={200} y={204}>water, a bright bank, then a field: nothing really changed</Note></>;
}

const counts = [-24, -23, -22, -21, -20, -19, -18, -17, -16, -15, -14, -13, -12].map(threshold => { const s = floodScene({ wind: 0, vegetation: 0.35, cloud: 0, night: false, threshold }); return [threshold, (s.hits + s.extras) / 100]; });
function ThresholdRange() {
  const at = t => counts.find(([v]) => v === t)[1];
  return <FigurePlot x={48} y={36} w={334} h={140} xDomain={[-24, -12]} yDomain={[0, 10]} xTicks={[[-24, '−24'], [-20, '−20'], [-16, '−16'], [-12, '−12']]} yTicks={[0, 5, 10]} xLabel="Darkness limit (dB)" yLabel="Cells called flooded (hundreds)">{(px, py) => <><rect x={px(-18)} y={py(10)} width={px(-16) - px(-18)} height={py(0) - py(10)} fill={tone.limit} fillOpacity=".18" /><Curve points={counts} px={px} py={py} tone={tone.echo} width={3} /><Dots points={[[px(-18), py(at(-18))], [px(-16), py(at(-16))]]} color={tone.echo} /><Mark x={px(-15.7)} y={py(1)} anchor="start" color={tone.limit}>limits tried</Mark><Mark x={px(-18.3)} y={py(at(-18)) - 12} anchor="end">{`${Math.round(at(-18) * 100)} to ${Math.round(at(-16) * 100)} cells`}</Mark></>}</FigurePlot>;
}

export default {
  'what-controls-backscatter': [194, CalmAndRippled],
  'wall-and-canopy': [214, WallAndCanopy],
  'roughness-dielectric-and-wavelength': [192, HeightAgainstWave],
  'dry-and-wet-soil': [214, DryAndWetSoil],
  'bands-into-forest': [252, BandsIntoForest],
  'channel-names': [176, ChannelNames],
  'polarization-and-scattering-mechanisms': [216, MechanismBars],
  'pauli-corner': [194, PauliCorner],
  'numbers-to-power': [160, NumbersToPower],
  'sigma-beta-gamma-and-decibels': [212, ThreeAreas],
  'average-in-linear': [192, AverageInLinear],
  'why-sar-images-sparkle': [230, TwoCells],
  'one-and-many-looks': [202, OneAndMany],
  'speckle-statistics': [224, ExponentialGrain],
  'looks-narrow': [246, LooksNarrow],
  'patch-choice': [240, PatchChoice],
  'multilook-and-speckle-filters': [212, SplitSpectrum],
  'boxcar-bank': [202, BoxcarBank],
  'narrow-channel': [168, NarrowChannel],
  'when-mountains-lean': [248, RidgeOrder],
  'two-pass-ridge': [174, TwoPassRidge],
  'foreshortening-layover-shadow': [220, ProjectedSlopes],
  'range-order-chart': [234, RangeOrderChart],
  'grazing-slope': [220, GrazingSlope],
  'geocoding-and-terrain-correction': [224, HeightDecides],
  'facing-area': [216, FacingArea],
  'masked-cells': [196, MaskedCells],
  'scale-and-repeat': [198, ScaleAndRepeat],
  'calibration-and-product-uncertainty': [212, ShiftedBank],
  'threshold-range': [224, ThresholdRange],
};
