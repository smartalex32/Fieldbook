import React from 'react';
import { edgeError, farFieldM, fresnelRadius, polarizationShare, rainLoss, rayHeight, twoPaths, wavelengthCm } from '../labs/foundations/waves-models.js';
import { AngleArc, Arrow, Buoy, c, Curve, Dish, Echo, FigurePlot, Fronts, Guide, Land, Line, linePath, Mark, Note, Plane, RainCloud, samples, Sent, Span, tone, Water, wavePath } from './parts-a.jsx';

function LeafOnRipple() {
  const row = (y, phase, name) => { const leaf = y - 13 * Math.sin(2 * Math.PI * 166 / 90 + phase); return <><path d={wavePath(34, 384, y, 13, 90, phase)} fill="none" stroke={tone.sent} strokeWidth="2.6" /><Guide d={`M200 ${y - 24}V${y + 24}`} /><path d={`M190 ${leaf - 3}q10 -10 20 0q-10 8 -20 0Z`} fill={tone.echo} stroke={tone.echo} strokeWidth="1.5" /><Mark x={12} y={y - 26} anchor="start">{name}</Mark></>; };
  return <>{row(56, 0, 'now')}{row(140, -1.9, 'a moment later')}<Sent x1={262} y1={98} x2={330} y2={98} /><Mark x={256} y={102} anchor="end">the pattern moves on</Mark><Mark x={200} y={186}>the leaf only goes up and down</Mark></>;
}

function SnapshotStopwatch() {
  return <><Mark x={12} y={16} anchor="start">snapshot in space</Mark><path d={wavePath(30, 380, 72, 24, 100)} fill="none" stroke={tone.sent} strokeWidth="2.6" /><Span x1={55} x2={155} y1={38} y2={38} /><Mark x={200} y={43}>wavelength</Mark><Note x={384} y={112} anchor="end">distance</Note>
    <Mark x={12} y={134} anchor="start">one point, watched over time</Mark><path d={wavePath(30, 380, 178, 24, 62)} fill="none" stroke={tone.sent} strokeWidth="2.6" /><Span x1={45.5} x2={107.5} y1={212} y2={212} /><Mark x={116} y={217} anchor="start">period</Mark><Note x={384} y={217} anchor="end">time</Note></>;
}

function WaveOrientation() {
  const arrows = (y, flat) => Array.from({ length: 13 }, (_, k) => { const x = 40 + k * 20; const v = Math.sin(k * Math.PI / 4); return Math.abs(v) > 0.1 && <Arrow key={k} x1={x} y1={y} x2={flat ? x + 13 * v : x} y2={flat ? y + 13 * v : y - 30 * v} color={tone.sent} width={2} head={6} />; });
  return <><Mark x={14} y={20} anchor="start">electric field up and down</Mark><Guide d="M20 66H318" />{arrows(66, false)}<Mark x={14} y={128} anchor="start">electric field side to side</Mark><Guide d="M20 164H318" />{arrows(164, true)}
    <Sent x1={296} y1={66} x2={330} y2={66} /><Sent x1={306} y1={164} x2={330} y2={164} /><Line d="M356 38V94" color={tone.echo} width={5} /><Line d="M344 150L372 178" color={tone.echo} width={5} /><Mark x={356} y={118}>rod</Mark><Mark x={356} y={200}>rod</Mark><Note x={176} y={200}>each receiving rod matches its wave</Note></>;
}

function PathChangesEcho() {
  return <><Guide d="M8 164H392" dash="" color={tone.frame} /><Dish x={34} y={120} base={164} tilt={10} /><Fronts x={34} y={120} radii={[50, 80, 110, 140]} from={2} to={26} fade={0.65} /><RainCloud x={220} y={62} s={0.8} /><Buoy x={344} y={156} s={1.2} />
    <Sent x1={60} y1={122} x2={320} y2={132} width={1.8} /><Echo x1={320} y1={142} x2={60} y2={132} width={1.8} /><Sent x1={58} y1={126} x2={150} y2={163} width={1.6} dashed="3 3" /><Sent x1={150} y1={163} x2={204} y2={141.3} width={1.6} dashed="3 3" /><Mark x={104} y={42}>spreads out</Mark><Mark x={262} y={44} anchor="start">some absorbed</Mark><Mark x={150} y={184}>some redirected</Mark></>;
}

function EarlyReflection() {
  return <><Mark x={12} y={20} anchor="start">1904: something is there</Mark><Dish x={36} y={56} s={0.8} /><Sent x1={56} y1={50} x2={232} y2={50} /><Echo x1={232} y1={64} x2={56} y2={64} /><path d="M246 66H312L300 82H256ZM262 66V48H288V66M276 48V34" fill={tone.frame} fillOpacity=".25" stroke={tone.frame} strokeWidth="2" /><Note x={328} y={64} anchor="start">a bell rings</Note>
    <Mark x={12} y={122} anchor="start">later: how far away it is</Mark><Dish x={36} y={156} s={0.8} /><rect x={70} y={136} width="10" height="40" fill={tone.sent} fillOpacity=".4" stroke={tone.sent} strokeWidth="1.8" /><rect x={262} y={152} width="10" height="24" fill={tone.echo} fillOpacity=".4" stroke={tone.echo} strokeWidth="1.8" strokeDasharray="4 3" /><Guide d="M58 176H384" dash="" color={tone.frame} /><Span x1={70} x2={262} y1={192} y2={192} /><Mark x={166} y={212}>timed pulse</Mark><Note x={328} y={164} anchor="start">a range</Note></>;
}

function PhaseLinesUp() {
  const chain = (x, y, turn) => { let p = [x, y]; return Array.from({ length: 6 }, (_, k) => { const a = k * turn * Math.PI / 180; const q = [p[0] + 26 * Math.cos(a), p[1] - 26 * Math.sin(a)]; const arrow = <Arrow key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} color={tone.echo} width={2.4} head={6.5} />; p = q; return arrow; }); };
  return <><Mark x={12} y={20} anchor="start">phase corrected for this point</Mark>{chain(40, 52, 0)}<Mark x={214} y={57} anchor="start">long sum: bright</Mark><Mark x={12} y={96} anchor="start">not corrected</Mark>{chain(84, 164, 62)}<Mark x={214} y={150} anchor="start">curls up: dark</Mark><Note x={392} y={184} anchor="end">one arrow per position</Note></>;
}

function BandScale() {
  const x = ghz => 24 + 350 * Math.log10(ghz) / Math.log10(30);
  const bands = [['L', 1, 2], ['S', 2, 4], ['C', 4, 8], ['X', 8, 12], ['K', 18, 27]];
  return <><Guide d={`M${x(1)} 66H${x(30)}`} dash="" color={tone.frame} />{bands.map(([name, a, b]) => <g key={name}><rect x={x(a)} y={36} width={x(b) - x(a)} height="30" fill={tone.sent} fillOpacity=".14" stroke={tone.sent} strokeWidth="1.6" /><Mark x={(x(a) + x(b)) / 2} y={56}>{name}</Mark></g>)}
    {[1, 2, 4, 8, 12, 27].map(g => <Mark key={g} x={x(g)} y={86} mono>{g}</Mark>)}<Mark x={200} y={22}>Frequency (GHz)</Mark>
    {[[3, 124], [10, 172]].map(([g, y]) => { const w = wavelengthCm(g) * 10; return <g key={g}><path d={wavePath(104, 304, y, 13, w)} fill="none" stroke={tone.sent} strokeWidth="2.4" /><Mark x={92} y={y + 5} anchor="end">{`${g} GHz`}</Mark><Mark x={316} y={y + 5} anchor="start">{`${wavelengthCm(g).toFixed(0)} cm`}</Mark></g>; })}<Note x={204} y={208}>both waves on the same 20 cm of space</Note></>;
}

function PowerSpreads() {
  const o = [34, 110];
  return <><circle cx={o[0]} cy={o[1]} r="6" fill={tone.sent} />{[-1, 1].map(s => <Guide key={s} d={`M${o[0]} ${o[1]}L356 ${o[1] + s * 74}`} color={tone.sent} />)}
    {[[1, 126, 21], [2, 218, 42], [3, 310, 63]].map(([n, x, h]) => <g key={n}><rect x={x} y={o[1] - h} width={h * 0.9} height={2 * h} transform={`skewY(0)`} fill={tone.sent} fillOpacity={0.36 / n} stroke={tone.sent} strokeWidth="1.8" />{Array.from({ length: n - 1 }, (_, k) => <path key={k} d={`M${x} ${o[1] - h + 2 * h * (k + 1) / n}h${h * 0.9}M${x + h * 0.9 * (k + 1) / n} ${o[1] - h}v${2 * h}`} stroke={tone.sent} strokeWidth="1.2" />)}<Mark x={x + h * 0.45} y={200}>{['1 share', '1/4 each', '1/9 each'][n - 1]}</Mark><Mark x={x + h * 0.45} y={22} mono>{['1 km', '2 km', '3 km'][n - 1]}</Mark></g>)}</>;
}

function PolarizationProjection() {
  const o = [112, 128]; const r = 92; const a = 60 * Math.PI / 180; const rod = [Math.sin(a), -Math.cos(a)]; const part = r * Math.cos(a);
  return <><Line d={`M${o[0] - rod[0] * 96} ${o[1] - rod[1] * 96}L${o[0] + rod[0] * 96} ${o[1] + rod[1] * 96}`} width={9} color={tone.frame} /><Arrow x1={o[0]} y1={o[1]} x2={o[0]} y2={o[1] - r} color={tone.sent} width={3} /><Arrow x1={o[0]} y1={o[1]} x2={o[0] + rod[0] * part} y2={o[1] + rod[1] * part} color={tone.echo} width={3.4} />
    <Guide d={`M${o[0]} ${o[1] - r}L${o[0] + rod[0] * part} ${o[1] + rod[1] * part}`} /><AngleArc cx={o[0]} cy={o[1]} r={26} startDeg={-90} endDeg={-30} color={c.ink} /><Mark x={o[0] + 26} y={o[1] - 28} mono>60°</Mark><Mark x={o[0]} y={24} color={tone.sent}>arriving field</Mark><Mark x={166} y={78} anchor="start">rod of the receiver</Mark>
    <Mark x={238} y={132} anchor="start" color={tone.echo}>along the rod: 0.5</Mark><Mark x={238} y={156} anchor="start">{`power 0.5² = ${polarizationShare(60).toFixed(2)}`}</Mark><Note x={238} y={180} anchor="start">a quarter gets in</Note></>;
}

function FarField() {
  const near = edgeError(1, 0.03, 5); const far = edgeError(1, 0.03, farFieldM(1, 0.03));
  // Crests are 34 units apart, so the edge trails the middle by the labelled share of a wavelength.
  const gap = 34; const front = (x, sag, y) => <path d={`M${x - sag} ${y - 38}Q${x + sag} ${y} ${x - sag} ${y + 38}`} fill="none" stroke={tone.sent} strokeWidth="2.4" />;
  return <>{[[56, 'source at 5 m', near], [154, 'source at 67 m', far]].map(([y, name, error]) => <g key={name}><Line d={`M292 ${y - 38}V${y + 38}`} width={6} color={c.ink} />{[0, 1, 2, 3].map(k => <React.Fragment key={k}>{front(170 + gap * k, error * gap, y)}</React.Fragment>)}<Mark x={14} y={y - 4} anchor="start">{name}</Mark><Note x={14} y={y + 16} anchor="start">{error > 0.2 ? 'curved crests' : 'almost flat'}</Note><Mark x={308} y={y - 4} anchor="start">edge late by</Mark><Mark x={308} y={y + 16} anchor="start">{`${error.toFixed(2)} λ`}</Mark></g>)}<Mark x={292} y={212}>1 m antenna, λ = 3 cm</Mark></>;
}

function TwoPathScene() {
  const add = (x, extra, name) => { const m = twoPaths({ amplitude: 0.5, extraCm: extra }); const k = 32; return <g><Arrow x1={x} y1={206} x2={x + k} y2={206} color={tone.sent} width={3} /><Arrow x1={extra ? x + k : x + k} y1={extra ? 216 : 206} x2={extra ? x + k / 2 : x + 1.5 * k} y2={extra ? 216 : 206} color={tone.ground} width={3} /><Mark x={x + 76} y={204} anchor="start">{name}</Mark><Mark x={x + 76} y={222} anchor="start">{`power ${m.power.toFixed(2)}`}</Mark></g>; };
  return <><Water x={8} y={142} w={384} h={26} tone={tone.ground} opacity={0.18} /><Dish x={36} y={56} base={142} tilt={-6} /><Buoy x={350} y={132} s={1.4} /><Sent x1={58} y1={58} x2={330} y2={98} /><Sent x1={58} y1={66} x2={232} y2={140} width={2} dashed="3 3" /><Sent x1={236} y1={140} x2={330} y2={106} width={2} dashed="3 3" /><Mark x={214} y={66}>direct</Mark><Mark x={108} y={122}>by way of the water</Mark>
    {add(20, 0, 'in step')}{add(212, 5, 'opposed')}</>;
}

function TerrainMask() {
  return <><Land points={[[8, 160], [130, 160], [170, 116], [194, 66], [222, 120], [260, 160], [392, 160]]} base={176} /><Dish x={34} y={112} base={160} tilt={14} /><path d="M194 66L392 14V160H260L222 120Z" fill={tone.fault} fillOpacity=".1" /><Sent x1={56} y1={104} x2={386} y2={16} /><Sent x1={56} y1={112} x2={176} y2={108} />
    <Fronts x={194} y={66} radii={[26, 44, 62]} from={-52} to={8} dash="3 4" fade={0.2} width={1.6} /><Mark x={246} y={28} anchor="end">passes over</Mark><Mark x={104} y={130}>blocked</Mark><Mark x={282} y={98} anchor="start">a little</Mark><Mark x={282} y={116} anchor="start">bends round</Mark><Mark x={330} y={150} color={tone.fault}>hidden zone</Mark></>;
}

function BendAndRain() {
  const loss = rainLoss(0.15, 20); const p = (from, to, up) => `M46 84Q${(from + to) / 2} ${84 - up} ${to} ${40 - up * 0.2}`;
  return <><path d="M8 118Q200 88 392 132V146H8Z" fill={tone.ground} fillOpacity=".25" stroke={tone.ground} strokeWidth="2" /><Dish x={36} y={82} base={112} s={0.8} tilt={10} /><path d="M56 78L376 26" stroke={c.muted} strokeWidth="1.8" strokeDasharray="4 4" /><path d="M56 78Q220 52 376 56" fill="none" stroke={tone.sent} strokeWidth="2.6" /><Mark x={300} y={26} anchor="end">straight line</Mark><Mark x={376} y={78} anchor="end">bent by the air</Mark>
    <rect x={92} y={168} width="216" height="40" fill={tone.frame} fillOpacity=".14" stroke={tone.frame} strokeDasharray="4 4" /><Note x={84} y={194} anchor="end">20 km rain</Note><Sent x1={92} y1={180} x2={308} y2={180} /><Echo x1={308} y1={198} x2={92} y2={198} /><Mark x={318} y={184} anchor="start">{`−${loss.one.toFixed(0)} dB`}</Mark><Mark x={318} y={204} anchor="start">{`−${loss.one.toFixed(0)} dB more`}</Mark></>;
}

function BeamOverEarth() {
  return <FigurePlot x={50} y={34} w={336} h={150} xDomain={[0, 200]} yDomain={[0, 8.5]} xTicks={[0, 50, 100, 150, 200]} yTicks={[0, 2, 4, 6, 8]} xLabel="Distance along the ground (km)" yLabel="Height above the ground (km)">{(px, py) => { const edge = a => samples(r => rayHeight(r, a), 0, 200, 60); return <>
    <path d={linePath(edge(1.5), px, py) + 'L' + linePath(edge(0.5).reverse(), px, py).slice(1) + 'Z'} fill={tone.sent} fillOpacity=".16" /><Curve points={edge(1)} px={px} py={py} tone={tone.sent} /><rect x={px(148)} y={py(2)} width={px(172) - px(148)} height={py(0) - py(2)} fill={tone.fault} fillOpacity=".16" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="4 3" />
    <Mark x={px(138)} y={py(0.8)} anchor="end" color={tone.fault}>low rain missed</Mark><Mark x={px(76)} y={py(5)} >beam at 1°</Mark></>; }}</FigurePlot>;
}

function FresnelZone() {
  const total = 20; const x = km => 36 + km * 16.4; const y = 74; const k = 2.4;
  const edge = side => samples(km => side * fresnelRadius(0.1, Math.max(0.0001, Math.min(total - 0.0001, km)), total) * k, 0, total, 60).map(([km, r]) => `${x(km).toFixed(1)} ${(y - r).toFixed(1)}`).join('L');
  return <><path d={`M${edge(1)}M${edge(-1)}`} fill="none" stroke={tone.sent} strokeWidth="2" strokeDasharray="5 4" /><path d={`M${edge(1)}L${edge(-1).split('L').reverse().join('L')}Z`} fill={tone.sent} fillOpacity=".1" /><Line d={`M${x(0)} ${y}H${x(20)}`} color={tone.sent} width={2.6} />
    <Land points={[[8, 164], [150, 160], [206, 98], [262, 158], [392, 164]]} base={178} /><circle cx={x(0)} cy={y} r="5" fill={c.ink} /><circle cx={x(20)} cy={y} r="5" fill={c.ink} /><Mark x={x(10)} y={y - 8}>straight line is clear</Mark><Mark x={280} y={132} anchor="start">hill intrudes</Mark><Span x1={102} x2={102} y1={y} y2={y + fresnelRadius(0.1, 4, 20) * k} color={c.ink} /><Mark x={94} y={124} anchor="end">zone</Mark><Note x={200} y={13}>{`20 km path, λ = 10 cm: ${fresnelRadius(0.1, 10, 20).toFixed(0)} m at the middle`}</Note></>;
}

function SurfaceAndSky() {
  return <><path d="M8 28H392" stroke={tone.frame} strokeWidth="8" opacity=".35" /><Mark x={200} y={18}>ionosphere</Mark><path d="M8 142Q200 116 392 160V178H8Z" fill={tone.ground} fillOpacity=".22" stroke={tone.ground} strokeWidth="2" /><path d="M36 138V92M28 102L36 92L44 102" fill="none" stroke={c.ink} strokeWidth="2.6" />
    <path d="M48 126Q200 102 352 142" fill="none" stroke={tone.sent} strokeWidth="2.8" /><path d="M48 104L190 32L372 146" fill="none" stroke={tone.sent} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={176} y={106}>surface wave</Mark><Mark x={296} y={74} anchor="start">sky wave</Mark><Mark x={200} y={164}>sea</Mark></>;
}

export default {
  'leaf-on-a-ripple': [198, LeafOnRipple], 'what-travels-in-a-radio-wave': [228, SnapshotStopwatch], 'wave-orientation': [212, WaveOrientation], 'path-changes-echo': [194, PathChangesEcho],
  'early-radio-reflection': [222, EarlyReflection], 'phase-lines-up': [194, PhaseLinesUp], 'radar-history-and-bands': [218, BandScale],
  'power-spreads': [212, PowerSpreads], 'waves-polarization-farfield': [212, PolarizationProjection], 'far-field-crests': [222, FarField],
  'multipath-terrain-weather': [234, TwoPathScene], 'terrain-mask': [186, TerrainMask], 'bend-and-rain': [220, BendAndRain],
  'horizons-and-medium-effects': [232, BeamOverEarth], 'fresnel-zone': [188, FresnelZone], 'surface-and-sky-wave': [186, SurfaceAndSky],
};
