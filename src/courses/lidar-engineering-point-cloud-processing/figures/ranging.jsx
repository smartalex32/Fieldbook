import React from 'react';
import { receivedPower } from '../labs/ranging-models.js';
import { AngleArc, Area, Arrow, Bar, bump, c, Card, Curve, Dots, FigurePlot, Guide, Label, Land, Line, Mark, Note, Plane, Point, samples, Span, spread, tone, Tree, Tripod } from './parts.jsx';

const hills = [[8, 156], [90, 154], [130, 142], [164, 142], [190, 160], [250, 158], [330, 152], [392, 154]];

function OutAndBack() {
  return <><Tripod x={44} y={120} /><Line d="M8 120H392" /><rect x="344" y="40" width="16" height="80" fill={tone.frame} fillOpacity=".4" stroke={tone.frame} strokeWidth="2" /><Arrow x1={54} y1={76} x2={340} y2={76} color={tone.sent} width={2.6} /><Arrow x1={340} y1={94} x2={54} y2={94} color={tone.echo} width={2.6} /><Mark x={198} y={66} color={tone.sent}>30 m out: 100 ns</Mark><Mark x={198} y={113} color={tone.echo}>30 m back: 100 ns</Mark><Mark x={352} y={32}>target</Mark><Note x={200} y={146}>200 ns in all covers 60 m, so the range is half: 30 m</Note></>;
}

function ThreeMeasurements() {
  return <><Land points={hills} base={176} /><Tree x={226} y={158} h={52} /><Tree x={272} y={156} h={44} /><Plane x={96} y={62} s={1.1} /><Line d="M96 72L150 142" color={tone.echo} width={2.6} /><Guide d="M96 72V154" /><AngleArc cx={96} cy={72} r={36} startDeg={52} endDeg={90} color={tone.sent} /><Mark x={142} y={114} anchor="start" color={tone.echo}>1 range</Mark><Mark x={88} y={118} anchor="end" color={tone.sent}>2 direction</Mark><Point x={150} y={141} r={5} kind="triangle" color={tone.ground} />
    <Mark x={140} y={82} anchor="start">3 where the aircraft was, and its tilt</Mark><g stroke={tone.frame} fill={tone.frame} fillOpacity=".25" strokeWidth="1.6"><rect x="350" y="10" width="12" height="12" rx="2" /><rect x="330" y="12" width="14" height="8" /><rect x="368" y="12" width="14" height="8" /></g><Guide d="M350 28L132 59" /><Note x={318} y={21} anchor="end">satellites, far higher than drawn</Note><Note x={200} y={198}>all three belong to the same instant</Note></>;
}

function LeavesAndGaps() {
  const beams = [[60, 98, 'plants'], [104, 154, 'triangle'], [150, 92, 'plants'], [196, 108, 'plants'], [240, 154, 'triangle'], [286, 100, 'plants'], [330, 104, 'plants'], [372, 154, 'triangle']];
  return <><Land points={[[8, 154], [392, 154]]} base={168} />{[60, 150, 196, 286, 330].map((x, k) => <Tree key={x} x={x} y={154} h={[92, 98, 78, 88, 82][k]} w={0.24} />)}{beams.map(([x, y, kind]) => <g key={x}><Line d={`M${x} 18V${y}`} color={tone.sent} width={1.8} dash="5 4" /><Point x={x} y={y - (kind === 'triangle' ? 3 : 0)} r={5} kind={kind === 'triangle' ? 'triangle' : 'circle'} color={kind === 'triangle' ? tone.ground : tone.plants} /></g>)}<Note x={200} y={190}>triangles: ground points, seen through a gap</Note></>;
}

function Timing() {
  return <FigurePlot x={30} y={44} w={344} h={76} xDomain={[-0.4, 5]} yDomain={[0, 1.1]} xTicks={[0, 1, 2, 3, 4, 5]} xLabel="Time since the flash (µs)">{(px, py) => <><Area points={samples(t => bump(t, 0, 0.18), -0.4, 0.5)} px={px} py={py} tone={tone.sent} /><Curve points={samples(t => bump(t, 0, 0.18), -0.4, 0.5)} px={px} py={py} tone={tone.sent} /><Curve points={samples(t => bump(t, 4, 0.22, 0.45), 0.5, 5, 160)} px={px} py={py} tone={tone.echo} /><Mark x={px(0.2)} y={py(0.8)} anchor="start" color={tone.sent}>flash</Mark><Mark x={px(4.25)} y={py(0.5)} anchor="start" color={tone.echo}>echo</Mark><Span x1={px(0)} y1={32} x2={px(4)} y2={32} /><Guide d={`M${px(0)} 32V${py(1)}M${px(4)} 32V${py(0.45)}`} /><Mark x={px(2)} y={24}>4.00 µs there and back</Mark><Mark x={px(2)} y={py(0.42)}>half of the path: 599.6 m</Mark></>}</FigurePlot>;
}

function ClockStep() {
  const x = ns => 40 + 160 * ns;
  return <><Mark x={12} y={20} anchor="start">the clock counts (ns)</Mark><Line d={`M${x(0)} 52H${x(2)}`} />{[0, 0.5, 1, 1.5, 2].map(n => <g key={n}><Line d={`M${x(n)} 46v12`} width={1.8} /><Label x={x(n)} y={40} size={13} mono weight={500} tone={c.muted}>{n}</Label></g>)}<rect x={x(0)} y="46" width={160 * 0.334} height="12" fill={tone.sent} fillOpacity=".5" stroke={tone.sent} /><path d={`M${x(0)} 60V108M${x(0.334)} 60V108`} stroke={tone.sent} strokeWidth="1.6" strokeDasharray="4 4" /><Mark x={x(0.4)} y={84} anchor="start" color={tone.sent}>0.334 ns is one 5 cm step</Mark><Line d={`M${x(0)} 114H${x(2)}`} />{[0, 5, 10, 15, 20, 25, 30].map(cm => <g key={cm}><Line d={`M${x(cm / 14.99)} 108v12`} width={1.8} /><Label x={x(cm / 14.99)} y={138} size={13} mono weight={500} tone={c.muted}>{cm}</Label></g>)}<rect x={x(0)} y="108" width={160 * 0.334} height="12" fill={tone.echo} fillOpacity=".4" stroke={tone.echo} /><Mark x={12} y={162} anchor="start">one-way distance (cm)</Mark><Note x={390} y={162} anchor="end">1 ns is about 15 cm</Note></>;
}

function WrongPulse() {
  const x = t => 26 + 64 * t;
  return <><Mark x={12} y={18} anchor="start">a flash every 2.5 µs</Mark><Line d={`M${x(0)} 90H${x(5.6)}`} />{[0, 2.5, 5].map((t, k) => <g key={t}><path d={`M${x(t)} 90V48`} stroke={tone.sent} strokeWidth="5" /><Mark x={x(t)} y={40} color={tone.sent}>{k + 1}</Mark></g>)}<path d={`M${x(4)} 90V66`} stroke={tone.echo} strokeWidth="5" /><Mark x={x(4)} y={58} color={tone.echo}>echo of 1</Mark><Span x1={x(0)} y1={112} x2={x(4)} y2={112} color={tone.ground} /><Mark x={x(1.1)} y={130} color={tone.ground}>true: 4.0 µs, 599.6 m</Mark><Span x1={x(2.5)} y1={146} x2={x(4)} y2={146} color={tone.fault} /><Mark x={x(3.25)} y={164} color={tone.fault}>taken as 2: 1.5 µs, 224.8 m</Mark><Guide d={`M${x(4)} 92V150M${x(2.5)} 92V150`} /></>;
}

const wave = (px, py, from, to, lag, tint, dash) => <path d={'M' + samples(t => Math.cos(2 * Math.PI * t - lag), from, to, 120).map(([t, v]) => `${px(t).toFixed(1)} ${py(v).toFixed(1)}`).join('L')} fill="none" stroke={tint} strokeWidth="2.6" strokeDasharray={dash} />;
function PhaseLag() {
  return <FigurePlot x={24} y={44} w={352} h={84} xDomain={[0, 2]} yDomain={[-1.1, 1.1]} xTicks={[[0, '0'], [0.5, '½'], [1, '1'], [1.5, '1½'], [2, '2']]} xLabel="Cycles of brightness">{(px, py) => <>{wave(px, py, 0, 2, 0, tone.sent)}{wave(px, py, 0, 2, 0.6 * Math.PI, tone.echo, '7 4')}<Span x1={px(1)} y1={32} x2={px(1.3)} y2={32} /><Guide d={`M${px(1)} 32V${py(1)}M${px(1.3)} 32V${py(1)}`} /><Mark x={px(1.4)} y={30} anchor="start">108°, 0.3 cycle</Mark><Mark x={px(0)} y={24} anchor="start" color={tone.sent}>going out</Mark><Mark x={px(0.47)} y={24} anchor="start" color={tone.echo}>back, dashed</Mark></>}</FigurePlot>;
}

function TwoRulers() {
  const x = m => 30 + (m - 40) * 16.5;
  return <><Mark x={12} y={20} anchor="start" color={tone.limit}>coarse wave: about 51 m</Mark><Line d={`M${x(40)} 62H${x(61)}`} />{[40, 45, 50, 55, 60].map(m => <g key={m}><Line d={`M${x(m)} 56v12`} width={1.8} /><Label x={x(m)} y={86} size={13} mono weight={500} tone={c.muted}>{m}</Label></g>)}<rect x={x(49)} y="36" width={x(53) - x(49)} height="22" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="1.6" /><Mark x={x(51)} y={51}>51 ± 2</Mark><Line d={`M${x(40)} 116H${x(61)}`} />{[41.5, 46.5, 51.5, 56.5].map(m => <circle key={m} cx={x(m)} cy="116" r={m === 51.5 ? 7 : 5} fill={m === 51.5 ? tone.echo : c.plot} stroke={tone.echo} strokeWidth="2.2" />)}<Guide d={`M${x(51.5)} 60V108`} color={tone.echo} /><Mark x={12} y={142} anchor="start" color={tone.echo}>fine wave: 1.50 m plus any number of 5 m steps</Mark><Mark x={x(51.5) + 12} y={106} anchor="start" color={tone.echo}>51.50 m</Mark><Note x={200} y={166}>only one ring falls inside the coarse guess</Note></>;
}

function SweepBeat() {
  return <FigurePlot x={44} y={34} w={330} h={104} xDomain={[0, 1.2]} yDomain={[0, 1.15]} xTicks={[[0, '0'], [0.5, '0.5'], [1, '1 ms']]} yTicks={[[0, '0'], [1, '1']]} yLabel="Frequency above the start (GHz)" xLabel="Time">{(px, py) => <><Curve points={[[0, 0], [1, 1]]} px={px} py={py} tone={tone.sent} /><Curve points={[[0.12, 0], [1.12, 1]]} px={px} py={py} tone={tone.echo} dash="7 4" /><Span x1={px(0.7)} y1={py(0.7)} x2={px(0.7)} y2={py(0.58)} color={tone.ground} width={2.2} /><Mark x={px(0.52)} y={py(0.78)} anchor="end" color={tone.sent}>laser now</Mark><Mark x={px(0.86)} y={py(0.5)} anchor="start" color={tone.echo}>echo, late</Mark><Mark x={px(0.5)} y={py(0.13)} anchor="start">the gap is the beat: 344 kHz</Mark></>}</FigurePlot>;
}

function BeamPatch() {
  return <><path d="M28 84L372 44V124Z" fill={tone.sent} fillOpacity=".15" stroke={tone.sent} strokeWidth="1.8" /><rect x="16" y="75" width="14" height="18" rx="2" fill={tone.sent} /><path d="M200 60V108M372 40V128" stroke={tone.frame} strokeWidth="4" /><ellipse cx="200" cy="84" rx="6" ry="20" fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="2" /><ellipse cx="372" cy="84" rx="9" ry="40" fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="2" /><Mark x={200} y={36} color={tone.echo}>0.25 m wide</Mark><Mark x={344} y={24} color={tone.echo}>0.50 m wide</Mark><Mark x={200} y={132}>500 m</Mark><Mark x={360} y={150}>1000 m</Mark><Note x={96} y={150}>0.5 mrad, drawn too wide</Note></>;
}

function ThreeSurfaces() {
  const out = (x, y, deg, r) => [x + r * Math.sin(deg / 57.3), y - r * Math.cos(deg / 57.3)];
  return <>{[[68, 'rough stone'], [200, 'still water'], [332, 'road reflector']].map(([x, t]) => <Mark key={x} x={x} y={18}>{t}</Mark>)}{[68, 200, 332].map(x => <Arrow key={x} x1={x - 50} y1={44} x2={x - 3} y2={x === 332 ? 116 : 121} color={tone.sent} width={2.6} />)}<path d="M20 126H116" stroke={tone.frame} strokeWidth="4" strokeDasharray="7 3" /><path d="M152 126H248" stroke={tone.water} strokeWidth="4" /><path d="M296 126l12 12l12 -12l12 12l12 -12l12 12l12 -12" fill="none" stroke={tone.frame} strokeWidth="3" />
    {[-66, -36, 0, 36, 66].map(a => { const [u, v] = out(70, 122, a, 40 * Math.cos(a / 57.3) + 18); return <Arrow key={a} x1={70} y1={121} x2={u} y2={v} color={tone.echo} width={1.8} />; })}<Arrow x1={203} y1={121} x2={250} y2={44} color={tone.echo} width={2.6} /><Arrow x1={336} y1={114} x2={293} y2={48} color={tone.echo} width={2.6} /><Note x={68} y={162}>a little every way</Note><Note x={200} y={162}>all the other way</Note><Note x={332} y={162}>straight back</Note></>;
}

function PowerWithRange() {
  const power = { peakPowerW: 30, reflectance: 0.3, apertureDiameterM: 0.08, extinctionPerKm: 0.2 }; const at = (r, k = 0.2) => receivedPower({ ...power, extinctionPerKm: k, rangeM: r }) / receivedPower({ ...power, rangeM: 500 });
  return <FigurePlot x={48} y={34} w={326} h={116} xDomain={[400, 1500]} yDomain={[0, 1.7]} xTicks={[500, 1000, 1500]} yTicks={[[0, '0'], [0.5, '50%'], [1, '100%']]} xLabel="Range (m)" yLabel="Echo compared with 500 m">{(px, py) => <><Curve points={samples(r => at(r), 400, 1500)} px={px} py={py} tone={tone.echo} /><circle cx={px(500)} cy={py(1)} r="5.500" fill={tone.echo} /><circle cx={px(1000)} cy={py(at(1000))} r="5.500" fill={tone.echo} /><Mark x={px(1010)} y={py(0.42)} anchor="start">about 20% is left</Mark><Note x={px(720)} y={py(1.1)} anchor="start">twice as far: ¼ from spreading,</Note><Note x={px(720)} y={py(0.86)} anchor="start">and haze takes 18% of that</Note></>}</FigurePlot>;
}

function ThreeDetectors() {
  return <>{[[66, 'PIN'], [200, 'APD'], [334, 'SPAD']].map(([x, t]) => <g key={t}><Mark x={x} y={18}>{t}</Mark><Arrow x1={x} y1={30} x2={x} y2={58} color={tone.echo} width={2.6} /><rect x={x - 40} y="60" width="80" height="24" rx="3" fill={tone.frame} fillOpacity=".2" stroke={tone.frame} strokeWidth="1.8" /></g>)}<Dots points={[[66, 98]]} r={3.6} color={c.ink} /><Dots points={[0, 1, 2, 3, 4, 5, 6].map(k => [170 + 10 * k, 98 + 8 * (k % 2)])} r={3.6} color={c.ink} /><path d="M294 132V96H304V132H378" fill="none" stroke={c.ink} strokeWidth="2.4" /><rect x="306" y="112" width="62" height="20" fill={tone.fault} fillOpacity=".25" /><Mark x={337} y={106} color={tone.fault}>resting</Mark><Note x={66} y={152}>one in, one out</Note><Note x={200} y={152}>one in, many out</Note><Note x={334} y={152}>one full click</Note><Note x={200} y={176}>light arrives from above as photons, its smallest packets</Note></>;
}

const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
function ThresholdChoice() {
  return <FigurePlot x={24} y={40} w={352} h={104} xDomain={[-7, 16]} yDomain={[0, 1.15]} xTicks={[[-6, '−6'], 0, 6, 8, 14]} xLabel="Received power (nW)">{(px, py) => <><Area points={samples(x => gauss(x, 8, 2), 6, 16)} px={px} py={py} tone={tone.echo} opacity={0.35} /><Curve points={samples(x => gauss(x, 0, 2), -7, 16, 140)} px={px} py={py} tone={tone.fault} dash="6 4" /><Curve points={samples(x => gauss(x, 8, 2), -7, 16, 140)} px={px} py={py} tone={tone.echo} /><path d={`M${px(6)} ${py(0)}V${py(1.1)}`} stroke={tone.limit} strokeWidth="2.6" /><Mark x={px(6)} y={26} color={tone.limit}>threshold</Mark><Mark x={px(-3.2)} y={py(0.8)} anchor="end" color={tone.fault}>noise</Mark><Mark x={px(10.4)} y={py(0.8)} anchor="start" color={tone.echo}>noise</Mark><Mark x={px(10.4)} y={py(0.62)} anchor="start" color={tone.echo}>and echo</Mark><Mark x={px(8.8)} y={py(0.25)}>84%</Mark></>}</FigurePlot>;
}

function RangeWalk() {
  const w = 1.7; const cross = h => 3 - w / 2 * Math.sqrt(Math.log2(h / 0.3)); const [a, b] = [cross(1), cross(0.42)];
  return <FigurePlot x={24} y={38} w={352} h={104} xDomain={[0, 7]} yDomain={[0, 1.1]} xLabel="Time">{(px, py) => <><Curve points={samples(t => bump(t, 3, w), 0, 7, 120)} px={px} py={py} tone={tone.echo} /><Curve points={samples(t => bump(t, 3, w, 0.42), 0, 7, 120)} px={px} py={py} tone={tone.echo} dash="7 4" /><Guide d={`M${px(0)} ${py(0.3)}H${px(7)}`} color={tone.limit} width={2} /><Guide d={`M${px(a)} ${py(0.3)}V${py(0)}M${px(b)} ${py(0.3)}V${py(0)}`} color={c.ink} /><Dots points={[[px(a), py(0.3)], [px(b), py(0.3)]]} color={c.ink} /><Mark x={px(4)} y={py(0.85)} anchor="start" color={tone.echo}>bright target</Mark><Mark x={px(4)} y={py(0.6)} anchor="start" color={tone.echo}>dark target, dashed</Mark><Mark x={px(a) + 4} y={py(0) + 18} anchor="end">early</Mark><Mark x={px(b) - 4} y={py(0) + 18} anchor="start">late</Mark><Mark x={px(6.9)} y={py(0.33)} anchor="end" color={tone.limit}>threshold</Mark></>}</FigurePlot>;
}

function EchoTrace() {
  const at = [[52, 0.55, 'leaves', tone.plants], [100, 0.35, 'low branches', tone.plants], [154, 0.8, 'ground', tone.ground]]; const y = t => t;
  const total = t => at.reduce((s, [m, a]) => s + bump(t, m, 15, a), 0);
  return <><path d="M88 14L62 160H118Z" fill={tone.sent} fillOpacity=".16" /><Tree x={90} y={156} h={122} w={0.36} /><Line d="M20 156H166" color={tone.ground} width={3} /><path d="M60 102Q90 92 122 104" fill="none" stroke={tone.plants} strokeWidth="6" strokeOpacity=".7" /><path d={`M200 14V168`} stroke={tone.frame} strokeWidth="1.6" /><path d={'M' + samples(total, 14, 168, 110).map(([t, v]) => `${(200 + 100 * v).toFixed(1)} ${y(t)}`).join('L')} fill="none" stroke={tone.echo} strokeWidth="2.6" />{at.map(([t, a, name, color]) => <g key={name}><Guide d={`M130 ${t}H${196}`} /><Mark x={200 + 100 * a + 10} y={t + 5} anchor="start" color={color}>{name}</Mark></g>)}<Arrow x1={380} y1={24} x2={380} y2={160} color={tone.frame} /><Mark x={372} y={36} anchor="end">later</Mark><Note x={280} y={188}>strength of the echo, to the right</Note><Note x={90} y={188}>one flash</Note></>;
}

function TraceOrList() {
  const f = t => bump(t, 1, 0.5, 0.55) + bump(t, 2.3, 0.5, 0.35) + bump(t, 4, 0.5, 0.8);
  return <><Mark x={110} y={18}>full waveform</Mark><Mark x={310} y={18}>discrete returns</Mark><FigurePlot x={16} y={34} w={184} h={94} xDomain={[0, 5]} yDomain={[0, 1]} xLabel="Time">{(px, py) => <><Curve points={samples(f, 0, 5, 90)} px={px} py={py} tone={tone.echo} width={1.6} /><Dots points={samples(f, 0, 5, 26).map(([t, v]) => [px(t), py(v)])} r={2.4} /></>}</FigurePlot><Arrow x1={208} y1={82} x2={228} y2={82} color={tone.frame} /><Card x={236} y={40} w={152} rows={[['1 of 3', 'first'], ['2 of 3', 'middle'], ['3 of 3', 'last']]} color={tone.echo} /><Note x={108} y={186}>keeps every sample</Note><Note x={312} y={150}>keeps three echoes</Note><Note x={312} y={168}>and drops the shape</Note></>;
}

function ThreeQuestions() {
  return <><Mark x={66} y={18}>one bump or two?</Mark><Mark x={200} y={18}>how scattered?</Mark><Mark x={334} y={18}>how far off?</Mark><FigurePlot x={14} y={34} w={104} h={74} xDomain={[0, 4]} yDomain={[0, 1.6]}>{(px, py) => <><Curve points={samples(t => bump(t, 1.6, 1.3) + bump(t, 2.5, 1.3), 0, 4, 60)} px={px} py={py} tone={tone.echo} /><Curve points={samples(t => bump(t, 1.6, 1.3), 0, 4, 60)} px={px} py={py} tone={tone.frame} dash="3 4" width={1.6} /><Curve points={samples(t => bump(t, 2.5, 1.3), 0, 4, 60)} px={px} py={py} tone={tone.frame} dash="3 4" width={1.6} /></>}</FigurePlot><Dots points={spread(9, 4).map((v, k) => [156 + 11 * k, 58 + 30 * v])} r={3.6} /><Guide d="M148 73H252" color={tone.echo} /><Dots points={spread(9, 6).map((v, k) => [290 + 11 * k, 52 + 10 * v])} r={3.6} /><Line d="M282 94H386" color={tone.ground} width={2.6} /><Span x1={334} y1={66} x2={334} y2={92} color={tone.fault} /><Mark x={344} y={84} anchor="start" color={tone.fault}>gap</Mark><Mark x={334} y={112} color={tone.ground}>survey mark</Mark><Note x={66} y={134}>width of the pulse</Note><Note x={200} y={134}>repeat the reading</Note><Note x={334} y={134}>compare with a mark</Note></>;
}

function SumOfPulses() {
  const parts = [[0.9, 0.55], [2.6, 0.35], [4.1, 0.8]]; const total = t => parts.reduce((s, [m, a]) => s + bump(t, m, 0.8, a), 0);
  return <><Mark x={14} y={18} anchor="start">each layer sends back its own copy</Mark><FigurePlot x={16} y={26} w={368} h={62} xDomain={[0, 5.4]} yDomain={[0, 1]}>{(px, py) => parts.map(([m, a], k) => <g key={m}><Area points={samples(t => bump(t, m, 0.8, a), 0, 5.4, 120)} px={px} py={py} tone={k === 2 ? tone.ground : tone.plants} /><Curve points={samples(t => bump(t, m, 0.8, a), Math.max(0, m - 1), Math.min(5.4, m + 1), 60)} px={px} py={py} tone={k === 2 ? tone.ground : tone.plants} dash="5 4" /></g>)}</FigurePlot><Mark x={14} y={110} anchor="start">the receiver records their sum</Mark><FigurePlot x={16} y={118} w={368} h={62} xDomain={[0, 5.4]} yDomain={[0, 1]} xLabel="Time">{(px, py) => <><Curve points={samples(total, 0, 5.4, 160)} px={px} py={py} tone={tone.echo} />{[['leaves', 0.9, 0.55], ['shrub', 2.6, 0.35], ['ground', 4.1, 0.8]].map(([t, m, a]) => <Mark key={t} x={px(m) + 24} y={py(a) + 8} anchor="start">{t}</Mark>)}</>}</FigurePlot></>;
}

function MergeOrSplit() {
  return <>{[[0.45, 3.0, 16], [1.2, 8.0, 212]].map(([m, ns, x]) => <g key={m}><Mark x={x + 86} y={18}>{m.toFixed(2) + ' m apart'}</Mark><FigurePlot x={x} y={32} w={172} h={92} xDomain={[-7, 15]} yDomain={[0, 1.15]}>{(px, py) => <><Curve points={samples(t => bump(t, 0, 4, 0.55), -7, 15, 80)} px={px} py={py} tone={tone.plants} dash="4 4" width={1.8} /><Curve points={samples(t => bump(t, ns, 4, 0.6), -7, 15, 80)} px={px} py={py} tone={tone.ground} dash="4 4" width={1.8} /><Curve points={samples(t => bump(t, 0, 4, 0.55) + bump(t, ns, 4, 0.6), -7, 15, 100)} px={px} py={py} tone={tone.echo} /></>}</FigurePlot><Mark x={x + 86} y={142}>{`${ns} ns apart: ${ns < 4 ? 'one bump' : 'two bumps'}`}</Mark></g>)}<Note x={200} y={166}>a 4 ns pulse, shrub and ground both dashed</Note></>;
}

function ThreeFromOne() {
  return <><path d="M70 16V150" stroke={tone.sent} strokeWidth="2.4" strokeDasharray="6 4" /><Line d="M20 152H126" color={tone.ground} width={3} />{[[44, 'circle', tone.plants, '1 of 3'], [94, 'circle', tone.plants, '2 of 3'], [148, 'triangle', tone.ground, '3 of 3']].map(([y, k, color, t]) => <g key={t}><Point x={70} y={y} r={6} kind={k} color={color} /><Label x={86} y={y + (k === 'triangle' ? -8 : 5)} anchor="start" size={13} mono>{t}</Label></g>)}<Bar x={210} base={150} h={34} color={tone.sent} text="1" /><Bar x={284} base={150} h={102} color={tone.echo} text="3" /><Line d="M176 150H318" /><Mark x={210} y={168}>pulse</Mark><Mark x={284} y={168}>points</Mark><Note x={348} y={86}>density</Note><Note x={348} y={103}>counts</Note><Note x={348} y={120}>pulses</Note></>;
}

function TargetBoards() {
  const cases = [['tight, but off', 26, -14, 6], ['centred, but loose', 0, 0, 30], ['tight and centred', 0, 0, 6]];
  return <>{cases.map(([t, dx, dy, s], k) => { const x = 68 + 132 * k; const [a, b] = [spread(9, k + 2), spread(9, k + 12)]; return <g key={t}><Mark x={x} y={18}>{t}</Mark>{[44, 29, 14].map(r => <circle key={r} cx={x} cy="78" r={r} fill="none" stroke={tone.ground} strokeWidth="1.6" />)}<circle cx={x} cy="78" r="3" fill={tone.ground} /><Dots points={a.map((v, i) => [x + dx + s * 2 * (v - 0.5), 78 + dy + s * 2 * (b[i] - 0.5)])} r={3.2} /></g>; })}<Note x={68} y={146}>precise</Note><Note x={200} y={146}>accurate on average</Note><Note x={332} y={146}>both</Note><Note x={200} y={170}>rings: the reference height, with the truth in the middle</Note></>;
}

function ResolveWhat() {
  return <><Mark x={66} y={18}>along the beam</Mark><Mark x={200} y={18}>on the clock</Mark><Mark x={334} y={18}>across the ground</Mark><Arrow x1={66} y1={30} x2={66} y2={126} color={tone.sent} width={2.6} /><Line d="M36 74H96M36 104H96" width={3.2} /><Span x1={108} y1={74} x2={108} y2={104} color={tone.echo} /><path d="M200 34V126" stroke={tone.frame} strokeWidth="1.8" />{Array.from({ length: 10 }, (_, k) => <Line key={k} d={`M190 ${36 + 10 * k}h20`} width={1.6} />)}<Span x1={222} y1={76} x2={222} y2={86} color={tone.echo} width={1.2} /><Line d="M280 120H388" color={tone.ground} width={3} />{[290, 322, 354, 384].map(x => <Point key={x} x={x} y={114} r={4.4} kind="triangle" color={tone.ground} />)}<Span x1={292} y1={94} x2={320} y2={94} color={tone.echo} /><Note x={66} y={150}>smallest gap between</Note><Note x={66} y={167}>two targets</Note><Note x={200} y={150}>smallest step it</Note><Note x={200} y={167}>can write down</Note><Note x={334} y={150}>distance between</Note><Note x={334} y={167}>neighbours</Note></>;
}

function OverlapAndCheck() {
  return <><Line d="M20 122H380" color={tone.ground} width={3} /><Line d="M20 72H250" color={tone.echo} width={2.6} /><Line d="M150 76H380" color={tone.echo} width={2.6} dash="7 4" /><Mark x={60} y={62} color={tone.echo}>pass A</Mark><Mark x={344} y={62} color={tone.echo}>pass B, dashed</Mark><rect x="150" y="54" width="100" height="40" fill="none" stroke={tone.frame} strokeWidth="1.6" strokeDasharray="4 4" /><Mark x={200} y={44}>they agree here: 0.02 m</Mark><Span x1={100} y1={74} x2={100} y2={119} color={tone.fault} width={2.2} /><Span x1={300} y1={78} x2={300} y2={119} color={tone.fault} width={2.2} /><Mark x={112} y={106} anchor="start" color={tone.fault}>both 0.20 m high</Mark><Point x={100} y={122} r={6} kind="triangle" color={tone.ground} /><Point x={300} y={122} r={6} kind="triangle" color={tone.ground} /><Mark x={200} y={146} color={tone.ground}>surveyed check points</Mark><Note x={200} y={172}>only a check from outside the survey can show a shared error</Note></>;
}

function AngleMatters() {
  const lobe = x => <g key={x}>{[-60, -30, 0, 30, 60].map(a => <Arrow key={a} x1={x} y1={112} x2={x + 46 * Math.cos(a / 57.3) * Math.sin(a / 57.3)} y2={112 - 46 * Math.cos(a / 57.3) ** 2 - 6} color={tone.echo} width={1.6} />)}</g>;
  return <><Mark x={104} y={18}>dry panel</Mark><Mark x={296} y={18}>wet, smooth stone</Mark><path d="M44 118H164" stroke={tone.frame} strokeWidth="4" strokeDasharray="7 3" /><path d="M236 118H356" stroke={tone.water} strokeWidth="4" />{lobe(104)}<Arrow x1={52} y1={36} x2={98} y2={108} color={tone.sent} width={2.4} /><Arrow x1={244} y1={36} x2={292} y2={108} color={tone.sent} width={2.4} /><Arrow x1={300} y1={108} x2={346} y2={38} color={tone.echo} width={2.4} /><Guide d="M296 112V40M104 60V34" /><Mark x={104} y={142}>some comes back</Mark><Mark x={296} y={142}>almost none comes back</Mark><Note x={200} y={166}>same light, same angle, different echo</Note></>;
}

function RangeCounts() {
  return <><path d="M34 86L160 68V104Z" fill={tone.sent} fillOpacity=".18" stroke={tone.sent} strokeWidth="1.6" /><path d="M160 68L286 50V122L160 104" fill={tone.sent} fillOpacity=".08" stroke={tone.sent} strokeWidth="1.6" strokeDasharray="5 4" /><rect x="20" y="77" width="14" height="18" rx="2" fill={tone.sent} /><path d="M160 60V112M286 42V130" stroke={tone.frame} strokeWidth="5" /><Mark x={160} y={50}>100 m</Mark><Mark x={286} y={32}>200 m</Mark><Bar x={344} base={122} w={24} h={80} color={tone.echo} text="320" /><Bar x={376} base={122} w={24} h={20} color={tone.echo} text="80" /><Line d="M328 122H392" /><Mark x={344} y={140}>near</Mark><Mark x={379} y={140}>far</Mark><Label x={174} y={158} size={14} mono>80 × (200 ÷ 100)² = 320</Label><Note x={200} y={180}>the same panel gives the same number again</Note></>;
}

function MatchOnPanel() {
  const near = [320, 210, 120]; const far = near.map(v => v * 0.8);
  const group = (x, second, t) => <g><Mark x={x + 72} y={18}>{t}</Mark>{near.map((v, k) => <g key={k}><Bar x={x + 14 + 48 * k} base={122} w={16} h={v / 4} color={tone.echo} /><Bar x={x + 33 + 48 * k} base={122} w={16} h={second[k] / 4} color={tone.echo} dash="4 3" opacity={0.15} /></g>)}<Line d={`M${x} 122H${x + 146}`} /><Mark x={x + 24} y={140} color={tone.ground}>panel</Mark><Mark x={x + 72} y={140}>stone</Mark><Mark x={x + 120} y={140}>leaf</Mark></g>;
  return <>{group(20, far, 'two passes, as recorded')}<Arrow x1={176} y1={84} x2={222} y2={84} color={tone.ground} width={2.4} /><Mark x={199} y={72} color={tone.ground}>× 1.25</Mark>{group(234, near, 'matched on the panel')}<Note x={200} y={166}>one factor, found on a target that never changes</Note></>;
}

export default {
  'out-and-back': [158, OutAndBack], 'what-lidar-measures': [206, ThreeMeasurements], 'leaves-and-gaps': [200, LeavesAndGaps],
  'pulsed-time-of-flight': [168, Timing], 'clock-step': [172, ClockStep], 'wrong-pulse': [174, WrongPulse],
  'phase-and-fmcw-ranging': [176, PhaseLag], 'two-rulers': [176, TwoRulers], 'sweep-beat': [186, SweepBeat],
  'light-on-the-way': [162, BeamPatch], 'three-surfaces': [172, ThreeSurfaces], 'power-with-range': [198, PowerWithRange],
  'receivers-and-detection': [192, ThresholdChoice], 'three-detectors': [186, ThreeDetectors], 'range-walk': [192, RangeWalk],
  'from-echo-to-returns': [198, EchoTrace], 'trace-or-list': [196, TraceOrList], 'three-questions': [144, ThreeQuestions],
  'multiple-and-full-waveform-returns': [226, SumOfPulses], 'merge-or-split': [176, MergeOrSplit], 'three-from-one': [178, ThreeFromOne],
  'accuracy-precision-resolution': [180, TargetBoards], 'resolve-what': [178, ResolveWhat], 'overlap-and-check': [182, OverlapAndCheck],
  'angle-matters': [176, AngleMatters], 'intensity-and-radiometric-calibration': [190, RangeCounts], 'match-on-panel': [176, MatchOnPanel],
};
