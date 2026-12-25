import React from 'react';
import { abs, C } from '../labs/complex.js';
import { resonatorTransmission } from '../labs/field-models.js';
import { gammaOf, lSection, matchTrajectory } from '../labs/matching-models.js';
import { butterworthPrototype, chebyshevPrototype, ladderAbcd, magnitudeDb, sParameters } from '../labs/network-models.js';
import { Arrow, Box, c, Curve, Dot, FigurePlot, Fronts, Guide, Line, Mark, Note, Resistor, samples, SmithGrid, tone, Trace, Wave } from './parts.jsx';

const rad = degrees => degrees * Math.PI / 180;
const outline = points => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

/** Capacitor between two points on a vertical line. */
function Capacitor({ x, y1, y2 }) {
  const m = (y1 + y2) / 2;
  return <path d={`M${x} ${y1}V${m - 4}M${x - 13} ${m - 4}H${x + 13}M${x - 13} ${m + 4}H${x + 13}M${x} ${m + 4}V${y2}`} fill="none" stroke={c.ink} strokeWidth="2.4" />;
}
/** Coil between two points on a horizontal line. */
function Coil({ x1, x2, y }) {
  const w = (x2 - x1) / 4;
  return <path d={`M${x1} ${y}` + `a${w / 2} ${w / 2} 0 0 1 ${w} 0`.repeat(4)} fill="none" stroke={c.ink} strokeWidth="2.4" />;
}
/** Resistor lying along a horizontal line. */
function FlatResistor({ x1, x2, y }) {
  return <g transform={`rotate(-90 ${x1} ${y})`}><Resistor x={x1} y1={y} y2={y + x2 - x1} /></g>;
}
const Wire = ({ d, width = 2 }) => <path d={d} fill="none" stroke={c.ink} strokeWidth={width} strokeLinejoin="round" />;

/* Reflections and matching */

function PowerReturns() {
  const unit = 9;
  return <><rect x="18" y="52" width="230" height={9 * unit} fill={tone.sent} fillOpacity=".25" stroke={tone.sent} strokeWidth="1.8" /><rect x="248" y="52" width="70" height={8 * unit} fill={tone.total} fillOpacity=".28" stroke={tone.total} strokeWidth="1.8" /><path d={`M18 ${52 + 9 * unit + 8}H248V${52 + 10 * unit + 8}H18Z`} fill={tone.back} fillOpacity=".5" stroke={tone.back} strokeWidth="1.8" /><Arrow x1={60} y1={92} x2={206} y2={92} color={tone.sent} width={3.4} /><Arrow x1={206} y1={166} x2={60} y2={166} color={tone.back} width={2.6} /><Mark x={130} y={80}>9 parts go in</Mark><Mark x={130} y={188} color={tone.back}>1 part comes back</Mark><Resistor x={352} y1={52} y2={124} /><Mark x={282} y={92}>8 parts</Mark><Mark x={352} y={42}>100 Ω</Mark><Mark x={352} y={146}>load</Mark><Mark x={130} y={36}>50 Ω cable</Mark></>;
}

function WavesAtConnector() {
  return <><Box x={136} y={46} w={128} h={92} lines={['device']} tone={c.primary} strong size={14} /><Line x1={18} x2={136} y={92} gap={66} /><Line x1={264} x2={382} y={92} gap={66} /><Arrow x1={36} y1={78} x2={122} y2={78} color={tone.sent} width={3} /><Arrow x1={122} y1={108} x2={36} y2={108} color={tone.back} width={3} /><Arrow x1={278} y1={92} x2={364} y2={92} color={tone.sent} width={3} /><Mark x={78} y={48} color={tone.sent}>goes in</Mark><Mark x={78} y={146} color={tone.back}>comes back</Mark><Mark x={320} y={48} color={tone.sent}>gets through</Mark><Mark x={320} y={146}>matched end</Mark><Mark x={78} y={24}>port 1</Mark><Mark x={320} y={24}>port 2</Mark></>;
}

function PlaneTurns() {
  const [x, y, r] = [300, 100, 60]; const at = a => [x + 40 * Math.cos(rad(a)), y - 40 * Math.sin(rad(a))]; const [p, q] = [at(60), at(-30)];
  return <><Line x1={16} x2={188} y={92} gap={44} /><rect x="188" y="66" width="18" height="52" fill={tone.frame} /><Guide d="M176 48V136" color={tone.back} dash="6 4" width={2.4} /><Guide d="M88 48V136" color={tone.limit} dash="none" width={2.6} /><Arrow x1={96} y1={84} x2={168} y2={84} color={tone.sent} /><Arrow x1={168} y1={102} x2={96} y2={102} color={tone.back} /><Mark x={198} y={52}>load</Mark><Mark x={166} y={40} anchor="end" color={tone.back}>old plane</Mark><Mark x={88} y={156} color={tone.limit}>new plane</Mark><Mark x={132} y={176}>λ/8 out, λ/8 back</Mark>
    <circle cx={x} cy={y} r={r} fill="none" stroke={tone.frame} strokeWidth="1.8" /><path d={`M${x - r} ${y}h${2 * r}`} stroke={tone.frame} strokeWidth="1.2" /><Arrow x1={x} y1={y} x2={p[0]} y2={p[1]} color={tone.back} width={3} dashed="6 3" /><Arrow x1={x} y1={y} x2={q[0]} y2={q[1]} color={tone.limit} width={3} /><Fronts x={x} y={y} radii={[50]} from={-56} to={22} color={c.ink} width={1.8} /><Arrow x1={x + 50 * Math.cos(rad(16))} y1={y + 50 * Math.sin(rad(16))} x2={x + 50 * Math.cos(rad(27))} y2={y + 50 * Math.sin(rad(27))} color={c.ink} width={1.8} /><Mark x={x - 4} y={26}>outline of a Smith chart</Mark><Mark x={x - r + 7} y={y - 6} anchor="start">short</Mark><Mark x={x + r + 5} y={y + 5} anchor="start">open</Mark><Mark x={x - 4} y={y + 19} anchor="end">match</Mark><Mark x={x} y={184}>turns 90° clockwise</Mark></>;
}

function SeriesOrParallel() {
  return <>{[[104, 'in series'], [300, 'in parallel']].map(([x, name], k) => <g key={name}><Wire d={k ? `M${x - 76} 62H${x + 60}V72M${x - 76} 132H${x + 60}V122M${x - 8} 62V72M${x - 8} 132V122` : `M${x - 76} 62H${x - 40}M${x + 4} 62H${x + 60}V72M${x - 76} 132H${x + 60}V122`} /><Resistor x={x + 60} y1={72} y2={122} />{k ? <Capacitor x={x - 8} y1={72} y2={122} /> : <Coil x1={x - 40} x2={x + 4} y={62} />}<Mark x={x} y={26}>{name}</Mark><Mark x={x} y={164}>{k ? 'add admittance' : 'add impedance'}</Mark><Note x={x} y={184}>{k ? 'both share the voltage' : 'both carry one current'}</Note></g>)}</>;
}

function WaveRatio() {
  return <><path d="M16 66H224M16 146H224" stroke={tone.frame} strokeWidth="1.2" /><Wave x1={16} x2={224} y={66} a={32} cycles={2} phase={Math.PI / 2} color={tone.sent} width={2.8} /><Wave x1={16} x2={224} y={146} a={16} cycles={2} phase={Math.PI / 2 - rad(60)} color={tone.back} width={2.8} /><Guide d={`M120 30V130M${120 + 104 / 6} 60V130`} /><Mark x={16} y={24} anchor="start" color={tone.sent}>wave in</Mark><Mark x={16} y={190} anchor="start" color={tone.back}>wave out: half as big, 60° late</Mark><circle cx="318" cy="96" r="54" fill="none" stroke={tone.frame} strokeWidth="1.6" /><path d="M264 96H372" stroke={tone.frame} strokeWidth="1.2" /><Arrow x1={318} y1={96} x2={318 + 27 * 0.5} y2={96 + 27 * 0.866} color={tone.total} width={3.4} /><Fronts x={318} y={96} radii={[16]} from={0} to={52} color={c.ink} width={1.6} /><Mark x={318} y={28}>their ratio</Mark><Mark x={318} y={170}>size 0.5</Mark><Mark x={318} y={188}>angle −60°</Mark></>;
}

function MatchOrMismatch() {
  return <>{[[58, 8 / 9, '100 Ω on 50 Ω', '0.51 dB lost'], [136, 1, 'matched', '0 dB lost']].map(([y, share, name, note]) => <g key={name}><Mark x={14} y={y - 8} anchor="start">{name}</Mark><rect x="14" y={y} width={280 * share} height="28" fill={tone.sent} fillOpacity=".35" stroke={tone.sent} strokeWidth="1.8" />{share < 1 && <rect x={14 + 280 * share} y={y} width={280 * (1 - share)} height="28" fill={tone.back} fillOpacity=".6" stroke={tone.back} strokeWidth="1.8" />}<Mark x={14 + 140 * share} y={y + 19}>{`${Math.round(100 * share)}% reaches the load`}</Mark><Mark x={304} y={y + 19} anchor="start">{note}</Mark></g>)}<Mark x={294} y={50} anchor="end" color={tone.back}>11% returns</Mark></>;
}

const route = (() => { const load = { resistance: 100, reactance: 0, topology: 'shunt-first' }; return matchTrajectory({ ...load, ...lSection(load) }); })();
function MatchPath() {
  const [x, y, r] = [112, 122, 100]; const on = ([a, b]) => [x + r * a, y - r * b];
  const start = on(gammaOf(C(100))); const node = on(route.node);
  return <><SmithGrid x={x} y={y} r={r} resistances={[0.5, 1, 2]} reactances={[0.5, 1, 2]} labels={[]} /><path d={outline(route.first.map(on))} fill="none" stroke={tone.sent} strokeWidth="4" /><path d={outline(route.second.map(on))} fill="none" stroke={tone.back} strokeWidth="4" strokeDasharray="7 4" /><Dot x={start[0]} y={start[1]} /><Dot x={node[0]} y={node[1]} color={c.ink} r={4} /><Dot x={x} y={y} r={7} color={tone.limit} open /><Mark x={start[0] + 8} y={start[1] - 9} anchor="start">load</Mark><Mark x={x - 12} y={y - 10} anchor="end">match</Mark>
    <Wire d="M232 62H262M306 62H372V74M344 62V74M232 128H372V116M344 128V116" /><Coil x1={262} x2={306} y={62} /><Resistor x={372} y1={74} y2={116} /><Capacitor x={344} y1={74} y2={116} /><Mark x={284} y={42} color={tone.back}>2: series 3.2 nH</Mark><Mark x={390} y={150} anchor="end" color={tone.sent}>1: across the load, 0.64 pF</Mark><Note x={308} y={184}>100 Ω to 50 Ω</Note><Note x={308} y={202}>at 2.5 GHz</Note></>;
}

function StubAndQuarter() {
  return <><Line x1={24} x2={206} y={64} gap={22} /><Line x1={206} x2={322} y={64} gap={22} color={tone.sent} fill={0.16} /><path d="M195 75V150M217 75V150" stroke={tone.total} strokeWidth="3" /><rect x="195" y="75" width="22" height="75" fill={tone.total} fillOpacity=".16" /><Resistor x={344} y1={44} y2={84} /><Wire d="M322 53H336V44H344M322 75H336V84H344" /><Mark x={264} y={40}>line 0.152 λ</Mark><Mark x={228} y={138} anchor="start">open stub 0.402 λ</Mark><Mark x={344} y={106}>100 Ω</Mark><Mark x={98} y={40}>50 Ω line</Mark><Mark x={14} y={16} anchor="start">single stub</Mark><Note x={392} y={16} anchor="end">lengths not to scale</Note>
    <Line x1={24} x2={150} y={212} gap={22} /><Line x1={150} x2={322} y={212} gap={13} color={tone.sent} fill={0.16} /><Resistor x={344} y1={192} y2={232} /><Wire d="M322 206H334V192H344M322 218H334V232H344" /><Mark x={236} y={194}>70.7 Ω, λ/4 long</Mark><Mark x={86} y={194}>50 Ω line</Mark><Mark x={344} y={254}>100 Ω</Mark><Mark x={14} y={176} anchor="start">quarter-wave section</Mark></>;
}

/* Scattering parameters and chains */

function FourWaves() {
  return <><Box x={136} y={52} w={128} h={104} lines={[]} tone={c.primary} strong />{[[24, 128], [272, 376]].map(([l, r], k) => <g key={l}><Arrow x1={k ? r : l} y1={76} x2={k ? l : r} y2={76} color={tone.sent} width={3} /><Arrow x1={k ? l : r} y1={132} x2={k ? r : l} y2={132} color={tone.back} width={3} /><Mark x={(l + r) / 2} y={64} color={tone.sent}>{k ? 'a₂ in' : 'a₁ in'}</Mark><Mark x={(l + r) / 2} y={152} color={tone.back}>{k ? 'b₂ out' : 'b₁ out'}</Mark></g>)}<path d="M144 82C182 82 182 126 150 128" fill="none" stroke={tone.total} strokeWidth="2.6" /><Arrow x1={158} y1={127} x2={144} y2={130} color={tone.total} width={2.6} /><path d="M144 72C200 68 206 134 246 132" fill="none" stroke={tone.sent} strokeWidth="2.6" /><Arrow x1={240} y1={132} x2={256} y2={132} color={tone.sent} width={2.6} /><Mark x={162} y={109} color={tone.total}>S₁₁</Mark><Mark x={228} y={96} color={tone.sent}>S₂₁</Mark><Mark x={76} y={28}>port 1</Mark><Mark x={324} y={28}>port 2</Mark><Note x={200} y={182}>the first number is where the wave leaves</Note></>;
}

function PowerBalance() {
  return <>{[[52, 'a 6 dB pad', 0, 0.251], [134, 'a different part', 0.04, 0.9025]].map(([y, name, back, on]) => { const w = 368; return <g key={name}><Mark x={16} y={y - 10} anchor="start">{name}</Mark>{back > 0 && <rect x="16" y={y} width={w * back} height="30" fill={tone.back} fillOpacity=".6" stroke={tone.back} strokeWidth="1.6" />}<rect x={16 + w * back} y={y} width={w * on} height="30" fill={tone.sent} fillOpacity=".32" stroke={tone.sent} strokeWidth="1.6" /><rect x={16 + w * (back + on)} y={y} width={w * (1 - back - on)} height="30" fill={tone.fault} fillOpacity=".25" stroke={tone.fault} strokeWidth="1.6" /></g>; })}<Mark x={62} y={72}>25.1%</Mark><Mark x={246} y={72}>74.9% heat</Mark><Mark x={62} y={100}>gets through</Mark><Mark x={196} y={154}>90.25% gets through</Mark><Mark x={16} y={184} anchor="start" color={tone.back}>4% returns</Mark><Mark x={384} y={184} anchor="end" color={tone.fault}>5.75% heat</Mark></>;
}

function TwoReferences() {
  return <>{[[38, 100, 'S₁₁ = 0', 'nothing returns'], [128, 50, 'S₁₁ = 0.33', '11% returns']].map(([y, ohms, s, note], k) => <g key={ohms}><Mark x={52} y={y + 22} mono>50 Ω</Mark><Box x={92} y={y} w={124} h={36} lines={['70.7 Ω, λ/4']} tone={tone.sent} strong /><Mark x={256} y={y + 22} mono>{`${ohms} Ω`}</Mark><Mark x={296} y={y + 14} anchor="start">{s}</Mark><Note x={296} y={y + 32} anchor="start">{note}</Note><Arrow x1={30} y1={y + 46} x2={86} y2={y + 46} color={tone.sent} width={2.6} />{k === 1 && <Arrow x1={86} y1={y + 58} x2={30} y2={y + 58} color={tone.back} width={2.2} />}</g>)}<Mark x={52} y={20}>port 1</Mark><Mark x={256} y={20}>port 2</Mark><Note x={154} y={106}>the same line in both rows</Note></>;
}

function OrderMatters() {
  return <>{[[104, true], [300, false]].map(([x, first]) => { const g11 = first ? 'S₁₁ = 0' : 'S₁₁ = −0.25'; return <g key={String(first)}><Wire d={first ? `M${x - 84} 60H${x - 62}M${x - 14} 60H${x + 62}V72M${x + 14} 60V72M${x - 84} 130H${x + 62}V120M${x + 14} 130V120` : `M${x - 84} 60H${x - 24}M${x - 48} 60V72M${x + 24} 60H${x + 62}V72M${x - 84} 130H${x + 62}V120M${x - 48} 130V120`} /><FlatResistor x1={first ? x - 62 : x - 24} x2={first ? x - 14 : x + 24} y={60} /><Resistor x={first ? x + 14 : x - 48} y1={72} y2={120} /><Resistor x={x + 62} y1={72} y2={120} /><Mark x={first ? x - 38 : x} y={44}>25 Ω</Mark><Mark x={first ? x + 4 : x - 38} y={101} anchor={first ? 'end' : 'start'}>50 Ω</Mark><Mark x={x + 62} y={150}>load 50 Ω</Mark><Mark x={x - 20} y={180}>{first ? 'looks like 50 Ω' : 'looks like 30 Ω'}</Mark><Note x={x - 20} y={198}>{g11}</Note><Mark x={x} y={20}>{first ? 'series part first' : 'parallel part first'}</Mark></g>; })}</>;
}

function Bounces() {
  return <><Line x1={14} x2={386} y={70} gap={70} fill={0.08} /><path d="M128 30V110M282 30V110" stroke={tone.limit} strokeWidth="5" /><Arrow x1={20} y1={52} x2={378} y2={52} color={tone.sent} width={3} /><Arrow x1={276} y1={66} x2={134} y2={66} color={tone.back} width={2.4} /><Arrow x1={134} y1={82} x2={378} y2={82} color={tone.back} width={2.2} dashed="6 4" /><Mark x={128} y={22}>joint 1</Mark><Mark x={282} y={22}>joint 2</Mark><Mark x={205} y={132}>two bounces: 0.2 × 0.2 = 0.04</Mark>
    <FigurePlot x={64} y={166} w={318} h={70} xDomain={[0, 3]} yDomain={[-0.5, 0.5]} xTicks={[]} yTicks={[[-0.35, '−0.35'], [0, '0'], [0.34, '+0.34']]}>{(px, py) => <Curve points={samples(f => -20 * Math.log10(Math.hypot(1 - 0.04 * Math.cos(2 * Math.PI * f), 0.04 * Math.sin(2 * Math.PI * f))), 0, 3, 160)} px={px} py={py} tone={tone.total} width={2.8} />}</FigurePlot><Note x={223} y={256}>what gets through (dB) as the frequency rises</Note></>;
}

function MovePlane() {
  const [x, y, r] = [306, 118, 64]; const p = a => [x + 46 * Math.cos(rad(a)), y - 46 * Math.sin(rad(a))]; const [part, seen] = [p(116.1), p(-100)];
  return <><Box x={10} y={74} w={56} h={56} lines={['VNA']} tone={c.primary} /><Line x1={66} x2={168} y={102} gap={24} /><Box x={168} y={74} w={48} h={56} lines={['part']} tone={tone.total} strong /><Arrow x1={76} y1={102} x2={158} y2={102} color={tone.sent} /><Guide d="M66 48V152" color={tone.limit} dash="none" width={2.6} /><Guide d="M168 48V152" color={tone.back} dash="6 4" width={2.6} /><Mark x={117} y={40}>30 mm of line</Mark><Mark x={117} y={176}>θ = 108.1° one way</Mark><circle cx={x} cy={y} r={r} fill="none" stroke={tone.frame} strokeWidth="1.8" /><path d={`M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`} stroke={tone.frame} strokeWidth="1" /><Arrow x1={x} y1={y} x2={part[0]} y2={part[1]} color={tone.back} width={3} dashed="6 3" /><Arrow x1={x} y1={y} x2={seen[0]} y2={seen[1]} color={tone.limit} width={3} /><Fronts x={x} y={y} radii={[26]} from={-108} to={92} color={c.ink} width={1.8} /><Arrow x1={x + 5} y1={y + 25.6} x2={x - 5} y2={y + 25.6} color={c.ink} width={1.8} /><Mark x={274} y={40} color={tone.back}>at the part</Mark><Mark x={x} y={206} color={tone.limit}>at the analyser</Mark><Mark x={x + 34} y={y - 24} anchor="start">2θ</Mark></>;
}

/* Parts */

function FourJobs() {
  const cells = [[104, 48, 'split and combine'], [300, 48, 'choose frequencies'], [104, 142, 'set level and direction'], [300, 142, 'connect']];
  return <>{cells.map(([x, y, name]) => <g key={name}><rect x={x - 90} y={y - 34} width="180" height="84" rx="6" fill={tone.frame} fillOpacity=".07" stroke={tone.frame} strokeWidth="1.4" /><Mark x={x} y={y + 40}>{name}</Mark></g>)}<Wire d="M44 44H84L118 26H164M84 44L118 62H164" width={4} /><path d="M232 62L262 62L276 26H324L338 62H368" fill="none" stroke={tone.sent} strokeWidth="3" /><FlatResistor x1={36} x2={96} y={138} /><Arrow x1={116} y1={138} x2={172} y2={138} color={tone.sent} width={3.4} /><path d="M232 138H286M314 138H368" stroke={tone.frame} strokeWidth="13" /><path d="M284 128V148M316 128V148" stroke={c.ink} strokeWidth="6" /><path d="M286 138H314" stroke={tone.current} strokeWidth="4" /></>;
}

function DataSheet() {
  return <><Box x={132} y={70} w={120} h={66} lines={['part']} tone={c.primary} strong /><Wire d="M22 103H132M252 90H378M192 136V182" width={3} /><Arrow x1={34} y1={90} x2={118} y2={90} color={tone.sent} width={4.4} head={11} /><Arrow x1={118} y1={116} x2={34} y2={116} color={tone.back} width={2} /><Arrow x1={266} y1={76} x2={360} y2={76} color={tone.sent} width={3.4} /><Arrow x1={206} y1={144} x2={206} y2={176} color={tone.fault} width={1.8} /><Mark x={76} y={78}>signal in</Mark><Mark x={76} y={138} color={tone.back}>return loss</Mark><Mark x={312} y={62} color={tone.sent}>insertion loss</Mark><Mark x={218} y={166} anchor="start" color={tone.fault}>isolation: a small leak</Mark><Mark x={192} y={204}>quiet port</Mark><Mark x={192} y={34}>bandwidth: where the numbers hold</Mark></>;
}

function IdealAndReal() {
  return <FigurePlot x={48} y={34} w={334} h={130} xDomain={[0.6, 1.4]} yDomain={[-30, 0]} xTicks={[0.6, 0.8, 1, 1.2, 1.4]} yTicks={[-30, -20, -10, 0]} xLabel="Frequency / design frequency" yLabel="Level (dB)">{(px, py) => { const pass = (qu) => f => Math.max(-30, 20 * Math.log10(abs(resonatorTransmission({ unloaded: qu, external: 12, ratio: f })))); return <><Curve points={samples(pass(1e6), 0.6, 1.4, 160)} px={px} py={py} tone={tone.back} dash="6 4" /><Curve points={samples(f => pass(26)(f / 1.015), 0.6, 1.4, 160)} px={px} py={py} tone={tone.sent} width={2.8} /><Mark x={px(1.07)} y={py(-2.6)} anchor="start" color={tone.back}>ideal</Mark><Mark x={px(1)} y={py(-11)}>real:</Mark><Mark x={px(1)} y={py(-14.7)}>lower, shifted</Mark></>; }}</FigurePlot>;
}

function Wilkinson() {
  return <><Wire d="M22 104H86" width={6} /><path d="M86 104C104 40 180 40 252 56" fill="none" stroke={tone.sent} strokeWidth="5" /><path d="M86 104C104 168 180 168 252 152" fill="none" stroke={tone.sent} strokeWidth="5" /><Wire d="M252 56H330M252 152H330" width={6} /><Resistor x={252} y1={58} y2={150} color={tone.fault} width={2.6} /><Mark x={48} y={88}>port 1</Mark><Mark x={48} y={130}>all of it</Mark><Mark x={164} y={32}>70.7 Ω, λ/4 long</Mark><Mark x={164} y={184}>70.7 Ω, λ/4 long</Mark><Mark x={266} y={92} anchor="start" color={tone.fault}>100 Ω, no current</Mark><Mark x={266} y={109} anchor="start" color={tone.fault}>while the outputs</Mark><Mark x={266} y={126} anchor="start" color={tone.fault}>are equal</Mark><Mark x={336} y={50} anchor="start">half</Mark><Mark x={336} y={168} anchor="start">half</Mark><Note x={292} y={40}>port 2</Note><Note x={292} y={176}>port 3</Note></>;
}

function DirectionalCoupler() {
  return <><Line x1={24} x2={376} y={62} gap={24} /><path d="M96 158V116Q96 104 108 104H292Q304 104 304 116V158" fill="none" stroke={tone.frame} strokeWidth="14" /><path d="M96 158V116Q96 104 108 104H292Q304 104 304 116V158" fill="none" stroke={c.plot} strokeWidth="8" /><Arrow x1={40} y1={62} x2={360} y2={62} color={tone.sent} width={5} head={12} /><Arrow x1={150} y1={72} x2={128} y2={98} color={tone.back} width={2.6} /><Arrow x1={96} y1={122} x2={96} y2={158} color={tone.back} width={2.8} /><Mark x={56} y={40}>1: in, 100%</Mark><Mark x={336} y={40}>2: on, 99%</Mark><Mark x={96} y={180} color={tone.back}>3: sample, 1%</Mark><Mark x={304} y={180}>4: almost quiet</Mark><Mark x={200} y={136}>20 dB coupler</Mark></>;
}

function QuadratureHybrid() {
  return <><Wire d="M14 60H70M14 142H70M190 60H250M190 142H250" width={5} /><path d="M70 60H190M70 142H190" stroke={tone.sent} strokeWidth="9" /><path d="M70 60V142M190 60V142" stroke={tone.sent} strokeWidth="5" /><Mark x={130} y={46}>35.4 Ω</Mark><Mark x={130} y={166}>35.4 Ω</Mark><Mark x={130} y={106}>50 Ω sides</Mark><Mark x={36} y={46}>in</Mark><Mark x={36} y={166}>quiet</Mark><Wave x1={260} x2={384} y={58} a={20} cycles={1.5} phase={Math.PI / 2} color={tone.back} width={2.8} /><Wave x1={260} x2={384} y={140} a={20} cycles={1.5} phase={0} color={tone.total} width={2.8} /><Guide d="M260 34V164M280.7 34V164" /><Mark x={322} y={26} color={tone.back}>half</Mark><Mark x={322} y={182} color={tone.total}>half, 90° later</Mark></>;
}

const ladder = (values, ratio) => magnitudeDb(sParameters(ladderAbcd(values, ratio)).s21, -60);
function TwoResponses() {
  const [flat, ripple] = [butterworthPrototype(3), chebyshevPrototype(3, 0.5)];
  return <FigurePlot x={48} y={34} w={334} h={140} xDomain={[0, 3]} yDomain={[-32, 2]} xTicks={[[0, '0'], [1, 'edge'], [2, '2×'], [3, '3×']]} yTicks={[-30, -20, -10, 0]} xLabel="Frequency / edge frequency" yLabel="Level that gets through (dB)">{(px, py) => <><Curve points={samples(f => Math.max(-32, ladder(flat, f)), 0, 3, 200)} px={px} py={py} tone={tone.back} dash="7 4" width={2.6} /><Curve points={samples(f => Math.max(-32, ladder(ripple, f)), 0, 3, 200)} px={px} py={py} tone={tone.sent} width={2.8} /><Mark x={px(1.5)} y={py(-5.5)} anchor="start" color={tone.back}>dashed: Butterworth</Mark><Mark x={px(1.35)} y={py(-21.5)} anchor="end" color={tone.sent}>solid: Chebyshev</Mark></>}</FigurePlot>;
}

function LadderOfParts() {
  return <><Wire d="M96 62H164M212 62H350V74M116 62V74M260 62V74M30 62H62V62M30 74V62M30 122V138H350V120M116 138V120M260 138V120" /><FlatResistor x1={48} x2={100} y={62} /><Coil x1={164} x2={212} y={62} /><Capacitor x={116} y1={74} y2={120} /><Capacitor x={260} y1={74} y2={120} /><Resistor x={350} y1={74} y2={120} /><circle cx="30" cy="98" r="15" fill={c.plot} stroke={c.ink} strokeWidth="2.2" /><Wire d="M30 74V83M30 113V122" /><Wave x1={21} x2={39} y={98} a={5} cycles={1} color={tone.sent} width={2} /><Mark x={74} y={44}>50 Ω</Mark><Mark x={188} y={40}>g₂ = 2</Mark><Mark x={188} y={88}>15.9 nH</Mark><Mark x={134} y={114} anchor="start">3.18 pF</Mark><Mark x={278} y={114} anchor="start">3.18 pF</Mark><Mark x={116} y={160}>g₁ = 1</Mark><Mark x={260} y={160}>g₃ = 1</Mark><Mark x={350} y={160}>50 Ω</Mark><Note x={200} y={184}>Butterworth, 1 GHz edge</Note></>;
}

function LowToBand() {
  const g = butterworthPrototype(3); const low = f => Math.max(-40, ladder(g, Math.abs(f)));
  return <>{[[46, 'low-pass', [0, 3], [[0, '0'], [1, 'edge']], low], [246, 'band-pass', [0.8, 1.25], [[1, 'centre']], f => low((f - 1 / f) / 0.1)]].map(([x, name, domain, ticks, at]) => <g key={name}><FigurePlot x={x} y={36} w={138} h={76} xDomain={domain} yDomain={[-40, 0]} xTicks={ticks} yTicks={[-40, -20, 0]}>{(px, py) => <Curve points={samples(at, ...domain, 160)} px={px} py={py} tone={tone.sent} width={2.6} />}</FigurePlot><Mark x={x + 69} y={22}>{name}</Mark></g>)}
    <Capacitor x={60} y1={152} y2={206} /><Coil x1={112} x2={156} y={180} /><Arrow x1={176} y1={180} x2={222} y2={180} color={c.ink} width={2.6} /><Wire d="M252 158H292M252 200H292" /><Capacitor x={252} y1={158} y2={200} /><g transform="rotate(90 292 158)"><Coil x1={292} x2={334} y={158} /></g><Coil x1={322} x2={352} y={180} /><g transform="rotate(-90 352 180)"><Capacitor x={352} y1={180} y2={214} /></g><Mark x={60} y={228}>C</Mark><Mark x={134} y={228}>L</Mark><Mark x={272} y={228}>L beside C</Mark><Mark x={354} y={228}>L then C</Mark></>;
}

function QWidths() {
  const at = q => f => 1 / Math.hypot(1, q * (f - 1 / f));
  return <FigurePlot x={48} y={34} w={334} h={134} xDomain={[0.9, 1.1]} yDomain={[0, 1]} xTicks={[0.9, 0.95, 1, 1.05, 1.1]} yTicks={[0, [0.707, '0.71'], 1]} xLabel="Frequency / resonance" yLabel="Response (peak = 1)">{(px, py) => <><Curve points={samples(at(20), 0.9, 1.1, 160)} px={px} py={py} tone={tone.back} dash="7 4" /><Curve points={samples(at(100), 0.9, 1.1, 320)} px={px} py={py} tone={tone.sent} width={2.8} /><Mark x={px(1.035)} y={py(0.83)} anchor="start" color={tone.back}>Q = 20: 5% wide</Mark><Mark x={px(0.904)} y={py(0.83)} anchor="start" color={tone.sent}>Q = 100: 1% wide</Mark></>}</FigurePlot>;
}

function TwoWaysToLose() {
  return <><rect x="148" y="62" width="104" height="78" rx="8" fill={tone.total} fillOpacity=".2" stroke={tone.total} strokeWidth="2.6" /><Mark x={200} y={96}>stored</Mark><Mark x={200} y={114}>energy</Mark><Line x1={20} x2={140} y={100} gap={26} /><Line x1={260} x2={380} y={100} gap={26} /><Arrow x1={138} y1={100} x2={62} y2={100} color={tone.sent} width={3.4} /><Arrow x1={262} y1={100} x2={338} y2={100} color={tone.sent} width={3.4} />{[176, 200, 224].map(x => <Arrow key={x} x1={x} y1={58} x2={x} y2={34} color={tone.fault} width={2.4} />)}<Mark x={236} y={34} anchor="start" color={tone.fault}>heat in the walls sets Qᵤ</Mark><Mark x={80} y={140} color={tone.sent}>out to port 1</Mark><Mark x={320} y={140} color={tone.sent}>out to port 2</Mark><Mark x={200} y={170}>leaving through the ports sets Qₑ</Mark><Note x={200} y={190}>both together set the loaded value</Note></>;
}

function CavityFields() {
  return <><rect x="24" y="44" width="150" height="110" fill={tone.sent} fillOpacity=".06" stroke={tone.frame} strokeWidth="6" />{[0.12, 0.31, 0.5, 0.69, 0.88].map(u => { const s = Math.sin(Math.PI * u) * 42; return <Arrow key={u} x1={24 + 150 * u} y1={99 + s} x2={24 + 150 * u} y2={99 - s} color={tone.sent} width={2.4} />; })}<Mark x={99} y={26}>metal box</Mark><Mark x={99} y={178}>60 mm: 3.533 GHz</Mark><Note x={99} y={196}>Q of many thousand</Note><rect x="222" y="112" width="160" height="22" fill={tone.back} fillOpacity=".2" /><path d="M222 136H382" stroke={c.ink} strokeWidth="5" /><path d="M250 109H354" stroke={tone.current} strokeWidth="6" /><Trace value={t => Math.cos(Math.PI * t)} x1={250} x2={354} y={76} a={22} color={tone.sent} width={2.6} /><path d="M250 76H354" stroke={tone.frame} strokeWidth="1.2" /><Mark x={302} y={26}>strip on a board</Mark><Mark x={302} y={46} color={tone.sent}>voltage</Mark><Mark x={302} y={178}>half a guided wave</Mark><Note x={302} y={196}>Q of a few hundred</Note></>;
}

function PadFigure() {
  return <><Wire d="M24 62H70M130 62H252M312 62H376M192 62V76M24 140H376M192 140V126" /><FlatResistor x1={70} x2={130} y={62} /><FlatResistor x1={252} x2={312} y={62} /><Resistor x={192} y1={76} y2={126} /><Mark x={100} y={42}>26.0 Ω</Mark><Mark x={282} y={42}>26.0 Ω</Mark><Mark x={208} y={106} anchor="start">35.1 Ω</Mark><Arrow x1={24} y1={84} x2={78} y2={84} color={tone.sent} width={5} head={12} /><Arrow x1={330} y1={84} x2={376} y2={84} color={tone.sent} width={2} /><Mark x={54} y={110}>10 mW in</Mark><Mark x={346} y={110}>1 mW out</Mark><Mark x={192} y={166} color={tone.fault}>9 mW becomes heat</Mark></>;
}

function OneWayParts() {
  const [x, y] = [302, 92]; const arm = a => [x + 62 * Math.cos(rad(a)), y + 62 * Math.sin(rad(a))];
  return <><Box x={56} y={66} w={92} h={52} lines={[]} tone={c.primary} strong /><Arrow x1={14} y1={80} x2={190} y2={80} color={tone.sent} width={3.2} /><path d="M190 104H112" stroke={tone.back} strokeWidth="3" /><Arrow x1={190} y1={104} x2={116} y2={104} color={tone.back} width={3} /><path d="M104 97l10 14m0 -14l-10 14" stroke={tone.fault} strokeWidth="2.8" /><Mark x={102} y={26}>isolator</Mark><Mark x={102} y={144}>one way passes</Mark><Note x={102} y={162}>the other is absorbed</Note>
    {[180, -50, 50].map(a => { const p = arm(a); return <path key={a} d={`M${x + 34 * Math.cos(rad(a))} ${y + 34 * Math.sin(rad(a))}L${p[0]} ${p[1]}`} stroke={tone.frame} strokeWidth="9" />; })}<circle cx={x} cy={y} r="36" fill={c.plot} stroke={c.ink} strokeWidth="2.4" /><Fronts x={x} y={y} radii={[20]} from={-200} to={60} color={tone.sent} width={3} /><Arrow x1={x + 20 * Math.cos(rad(50))} y1={y + 20 * Math.sin(rad(50))} x2={x + 20 * Math.cos(rad(74))} y2={y + 20 * Math.sin(rad(74))} color={tone.sent} width={3} /><Mark x={228} y={y - 10}>1</Mark><Mark x={arm(-50)[0] + 12} y={arm(-50)[1] + 2}>2</Mark><Mark x={arm(50)[0] + 12} y={arm(50)[1] + 8}>3</Mark><Mark x={x} y={26}>circulator</Mark><Mark x={x} y={180}>1 to 2, 2 to 3, 3 to 1</Mark></>;
}

function ConnectorGap() {
  return <>{[[102, 0, 'clean and tight'], [298, 16, 'worn or loose']].map(([x, gap, name]) => <g key={name}><path d={`M${x - 86} 50H${x - gap / 2}V110H${x - 86}`} fill={tone.back} fillOpacity=".14" /><path d={`M${x + 86} 50H${x + gap / 2}V110H${x + 86}`} fill={tone.back} fillOpacity=".14" /><path d={`M${x - 86} 50H${x - gap / 2}M${x - 86} 110H${x - gap / 2}M${x + 86} 50H${x + gap / 2}M${x + 86} 110H${x + gap / 2}`} stroke={tone.frame} strokeWidth="6" /><path d={`M${x - 86} 80H${x - gap / 2}M${x + 86} 80H${x + gap / 2}`} stroke={tone.current} strokeWidth="6" /><Arrow x1={x - 78} y1={66} x2={x + 74} y2={66} color={tone.sent} width={2.6} />{gap > 0 && <Arrow x1={x - 14} y1={96} x2={x - 78} y2={96} color={tone.fault} width={2.6} />}<Mark x={x} y={30}>{name}</Mark><Mark x={x} y={138} color={gap ? tone.fault : c.ink}>{gap ? 'a gap reflects' : 'the wave passes'}</Mark></g>)}</>;
}

export default {
  'from-reflection-to-network': [198, PowerReturns],
  'waves-at-a-connector': [156, WavesAtConnector],
  'read-complex-port-waves': [194, PlaneTurns],
  'series-or-parallel': [194, SeriesOrParallel],
  'a-wave-ratio': [198, WaveRatio],
  'match-or-mismatch': [178, MatchOrMismatch],
  'matching-with-reactances-and-stubs': [232, MatchPath],
  'stub-and-quarter-wave': [264, StubAndQuarter],
  'scattering-parameters': [192, FourWaves],
  'power-in-power-out': [194, PowerBalance],
  'same-part-two-references': [198, TwoReferences],
  'order-matters': [208, OrderMatters],
  'bouncing-between-joints': [266, Bounces],
  'cascades-and-reference-planes': [216, MovePlane],
  'from-parts-to-networks': [200, FourJobs],
  'data-sheet-numbers': [214, DataSheet],
  'ideal-and-real': [212, IdealAndReal],
  'couplers-and-power-dividers': [194, Wilkinson],
  'directional-coupler': [190, DirectionalCoupler],
  'quadrature-hybrid': [192, QuadratureHybrid],
  'filters-from-prototypes': [222, TwoResponses],
  'ladder-of-parts': [194, LadderOfParts],
  'low-pass-to-band-pass': [238, LowToBand],
  'resonators-and-quality-factor': [216, QWidths],
  'two-ways-to-lose': [200, TwoWaysToLose],
  'cavity-fields': [206, CavityFields],
  'attenuators-isolators-and-connectors': [178, PadFigure],
  'one-way-parts': [190, OneWayParts],
  'connector-gap': [150, ConnectorGap],
};
