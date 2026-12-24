import React from 'react';
import { absorptionCoefficient, coastalProfile, munkSoundSpeed, particleVelocity, planeWaveIntensity, rayFan, rayleighReflection, seabeds } from '../labs/models.js';
import { AngleArc, Arcs, Arrow, Bar, Bed, Boat, burst, c, Cross, Curve, Dots, FigurePlot, Guide, Hydrophone, Label, linePath, Mark, Note, Route, samples, Sea, Span, tone, Wave } from './parts.jsx';

const rad = Math.PI / 180;

function BoatAndMooring() {
  return <><Sea y={46} bed={158} base={172} /><Boat x={84} y={46} /><path d="M54 53v14M50 56q4 4 8 0M50 64q4 -4 8 0" stroke={c.ink} strokeWidth="2" fill="none" /><Arcs x={54} y={62} radii={[30, 62, 94, 126, 158, 190, 222]} from={2} to={24} /><Hydrophone x={316} y={118} bed={158} />
    <Mark x={98} y={14}>workboat</Mark><Mark x={330} y={84} anchor="start">mooring</Mark><Mark x={330} y={122} anchor="start" color={tone.echo}>listens</Mark><Mark x={128} y={150} color={tone.sent}>sound travels</Mark></>;
}

function ThreeDescriptions() {
  return <>{[[70, 'amplitude', 'how large'], [200, 'frequency', 'how often'], [330, 'level', 'compared with']].map(([x, t, n]) => <g key={t}><Mark x={x} y={20}>{t}</Mark><Note x={x} y={170}>{n}</Note></g>)}<Note x={330} y={187}>a reference</Note>
    <Wave x1={18} x2={122} y={62} a={7} cycles={2} /><Wave x1={18} x2={122} y={120} a={24} cycles={2} /><Wave x1={148} x2={252} y={62} a={18} cycles={2} /><Wave x1={148} x2={252} y={120} a={18} cycles={7} />
    <path d="M296 146H372" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 3" /><Bar x={312} base={146} w={24} h={20} color={tone.sent} /><Bar x={350} base={146} w={24} h={96} color={tone.sent} /></>;
}

function Particles() {
  const cycles = 2; const pos = k => { const x = 20 + 8 * k; return x + 14 * Math.cos(2 * Math.PI * cycles * (x - 20) / 360); };
  const middle = [65, 245];
  return <>{[34, 46, 58].map(y => Array.from({ length: 45 }, (_, k) => <circle key={y + '-' + k} cx={pos(k)} cy={y} r="2.2" fill={tone.water} />))}
    {middle.map(x => <g key={x}><Guide d={`M${x} 28V178`} /></g>)}<Mark x={65} y={18}>crowded</Mark><Mark x={245} y={18}>crowded</Mark><Note x={155} y={18}>spread out</Note>
    <Guide d="M20 104H380M20 156H380" dash="3 4" width={1.2} /><Wave x1={20} x2={380} y={104} a={17} cycles={cycles} color={tone.sent} /><Wave x1={20} x2={380} y={156} a={17} cycles={cycles} color={tone.water} dash="7 4" />
    <Mark x={155} y={90} color={tone.sent}>pressure</Mark><Mark x={155} y={142} color={tone.water}>water speed</Mark><Arrow x1={330} y1={190} x2={384} y2={190} color={c.ink} /><Note x={322} y={194} anchor="end">the pattern travels this way</Note></>;
}

function RippleOnSteady() {
  return <><path d="M54 24V146H384" fill="none" stroke={tone.frame} strokeWidth="1.8" /><rect x="54" y="66" width="330" height="80" fill={tone.water} fillOpacity=".16" /><Guide d="M54 66H384" color={tone.water} width={2} /><Wave x1={54} x2={384} y={66} a={15} cycles={5} />
    <Mark x={220} y={112} color={tone.water}>steady push of the water above</Mark><Mark x={220} y={38} color={tone.sent}>sound adds and takes a little</Mark><Mark x={219} y={168}>time</Mark><Label x={14} y={92} anchor="start" size={13}>total</Label><Note x={219} y={187}>the ripple is drawn far too large</Note></>;
}

function SamePressure() {
  const water = particleVelocity(1) * 1e6; const ratio = planeWaveIntensity(1, 1.2, 343) / planeWaveIntensity(1);
  return <>{[[104, 'water', 6, tone.water, `${water.toFixed(2)} µm/s`], [298, 'air', 34, tone.frame, '2.43 mm/s']].map(([x, name, swing, color, speed]) => <g key={name}><rect x={x - 82} y={34} width="164" height="66" rx="5" fill={color} fillOpacity=".13" stroke={color} strokeWidth="1.8" /><Mark x={x} y={22}>{name}, 1 Pa</Mark><Span x1={x - swing} y1={72} x2={x + swing} y2={72} color={c.ink} /><circle cx={x} cy={56} r="6" fill={color} /><Mark x={x} y={122}>{speed}</Mark></g>)}
    <Bar x={104} base={176} w={60} h={2} color={tone.derived} /><Bar x={298} base={176} w={60} h={38} color={tone.derived} opacity={0.35} /><Note x={201} y={148}>energy flow,</Note><Note x={201} y={166}>not to scale</Note><Note x={201} y={196}>{`the same pressure carries about ${Math.round(ratio / 100) * 100} times more in air`}</Note></>;
}

function QuarterWave() {
  const at = [100, 160];
  return <><Guide d="M22 76H384" dash="3 4" width={1.2} /><Wave x1={22} x2={382} y={76} a={28} cycles={1.5} phase={-2 * Math.PI * (78 / 240) + Math.PI / 2} />
    {at.map((x, k) => <g key={x}><Guide d={`M${x} 76V136`} /><Hydrophone x={x} y={146} /><circle cx={x} cy={k ? 76 : 48} r="5" fill={tone.echo} /></g>)}<Mark x={86} y={151} anchor="end">1</Mark><Mark x={148} y={151} anchor="end">2</Mark><Mark x={100} y={34}>peak now</Mark><Mark x={184} y={128} anchor="start">gets the peak a quarter</Mark><Mark x={184} y={146} anchor="start">of a cycle later</Mark>
    <Span x1={100} y1={176} x2={160} y2={176} /><Mark x={172} y={180} anchor="start">λ/4 apart, so 90° behind</Mark><Arrow x1={320} y1={24} x2={376} y2={24} color={tone.sent} /></>;
}

function TwoWavelengths() {
  const s = 2.4;
  return <><Mark x={20} y={24} anchor="start">12 kHz</Mark><Wave x1={20} x2={20 + 150 * s} y={56} a={18} cycles={150 / 125} /><Span x1={20} y1={86} x2={20 + 125 * s} y2={86} /><Mark x={20 + 62 * s} y={104}>one wave: 125 mm</Mark>
    <Mark x={20} y={134} anchor="start">200 kHz</Mark><Wave x1={20} x2={20 + 150 * s} y={156} a={12} cycles={20} width={1.8} /><Span x1={20} y1={182} x2={20 + 7.5 * s} y2={182} width={1.6} /><Mark x={48} y={187} anchor="start">one wave: 7.5 mm, at the same scale</Mark></>;
}

function WholeCycles() {
  return <>{[[24, 'behind by a quarter cycle', 0.25], [118, 'behind by one cycle and a quarter', 1.25]].map(([y, t, lag]) => <g key={y}><Mark x={200} y={y}>{t}</Mark><Wave x1={24} x2={376} y={y + 36} a={18} cycles={4} /><Wave x1={24 + 88 * lag} x2={376} y={y + 36} a={18} cycles={4 - lag} color={tone.echo} dash="6 4" /></g>)}<Note x={200} y={198}>once both are running, the two pairs look the same</Note></>;
}

function DetailOrReach() {
  return <><Sea y={40} bed={158} base={170} /><Boat x={92} y={40} s={0.8} /><Boat x={300} y={40} s={0.8} /><Arcs x={92} y={48} radii={[22, 46, 70, 94]} from={62} to={118} width={3} /><Arcs x={300} y={48} radii={[10, 17, 24, 31, 38, 45, 52, 59]} from={72} to={108} width={1.6} /><Mark x={112} y={14}>low pitch</Mark><Mark x={318} y={14}>high pitch</Mark><Note x={160} y={94} anchor="start">wide, reaches far</Note><Note x={300} y={128}>fine, fades early</Note></>;
}

function DecibelSteps() {
  return <><Mark x={14} y={42} anchor="start">pressure</Mark><Mark x={14} y={140} anchor="start">level</Mark><path d="M96 84H380" stroke={tone.frame} strokeWidth="2" />{[1, 10, 100, 1000].map((p, k) => { const x = 110 + 84 * k; return <g key={p}><path d={`M${x} 76v16`} stroke={tone.frame} strokeWidth="2" /><Label x={x} y={60} size={14} mono>{p}</Label><Label x={x} y={118} size={14} mono tone={tone.derived}>{20 * k}</Label></g>; })}{[0, 1, 2].map(k => <g key={k}><Mark x={152 + 84 * k} y={38} color={tone.sent}>× 10</Mark><Mark x={152 + 84 * k} y={142} color={tone.derived}>+ 20</Mark></g>)}<Mark x={240} y={18}>micropascals</Mark><Mark x={240} y={164}>dB above 1 micropascal</Mark></>;
}

function TwoReferences() {
  const px = p => 30 + 190 * Math.log10(p);
  return <><rect x="30" y="58" width={px(40) - 30} height="22" fill={tone.sent} fillOpacity=".35" stroke={tone.sent} strokeWidth="1.8" /><Mark x={px(40) + 24} y={28} anchor="end">the same sound, 40 µPa</Mark><Guide d={`M${px(40)} 36V142`} color={c.ink} />
    <path d="M30 50V108" stroke={tone.limit} strokeWidth="2.6" /><path d={`M${px(20)} 88V146`} stroke={tone.limit} strokeWidth="2.6" /><Span x1={30} y1={102} x2={px(40)} y2={102} color={tone.derived} /><Mark x={150} y={96} color={tone.derived}>32 dB</Mark><Span x1={px(20)} y1={134} x2={px(40)} y2={134} color={tone.derived} /><Mark x={px(40) + 10} y={139} anchor="start" color={tone.derived}>6 dB</Mark>
    <Mark x={18} y={126} anchor="start" color={tone.limit}>1 µPa, used in water</Mark><Mark x={px(20)} y={166} color={tone.limit}>20 µPa, used in air</Mark></>;
}

function SourceLevel() {
  return <FigurePlot x={52} y={30} w={330} h={104} xDomain={[-0.25, 3]} yDomain={[110, 195]} xTicks={[[0, '1'], [1, '10'], [2, '100'], [3, '1000']]} yTicks={[120, 150, 180]} xLabel="Distance (m)" yLabel="Level (dB)">{(px, py) => <>
    <Curve points={[[1, 160], [3, 120]]} px={px} py={py} tone={tone.sent} /><path d={linePath([[0, 180], [1, 160]], px, py)} fill="none" stroke={tone.sent} strokeWidth="2.4" strokeDasharray="6 4" /><circle cx={px(2)} cy={py(140)} r="5.500" fill={tone.echo} /><circle cx={px(0)} cy={py(180)} r="5.500" fill={c.plot} stroke={tone.derived} strokeWidth="2.4" /><Mark x={px(2) + 6} y={py(140) - 10} anchor="start" color={tone.echo}>measured here</Mark><Mark x={px(0) + 12} y={py(180) - 1} anchor="start" color={tone.derived}>source level, worked back</Mark></>}</FigurePlot>;
}

function TwoBoatsAdd() {
  return <><Mark x={76} y={20}>boat A</Mark><Mark x={186} y={20}>boat B</Mark><Mark x={316} y={20}>together</Mark>{[[76, 44, '80 dB'], [186, 44, '80 dB'], [316, 88, '83 dB']].map(([x, h, t]) => <Bar key={x} x={x} base={140} w={56} h={h} color={tone.sent} text={t} />)}<path d="M288 96H344" stroke={tone.sent} strokeWidth="1.6" strokeDasharray="4 3" /><Label x={131} y={124} size={20}>+</Label><Label x={250} y={124} size={20}>=</Label><path d="M34 140H370" stroke={tone.frame} strokeWidth="1.8" /><Note x={200} y={164}>bar height is power: twice the power is 3 dB more</Note></>;
}

function SameEcho() {
  return <>{[[104, 'cold water', '1480 m/s', 126, '14.8 m'], [296, 'warm water', '1520 m/s', 134, '15.2 m']].map(([x, t, v, bed, d]) => <g key={t}><Sea x1={x - 88} x2={x + 88} y={48} bed={bed} base={150} /><Boat x={x} y={48} s={0.8} /><Mark x={x + 30} y={18}>{t}</Mark><Arrow x1={x - 7} y1={60} x2={x - 7} y2={bed - 3} color={tone.sent} /><Arrow x1={x + 7} y1={bed - 3} x2={x + 7} y2={60} color={tone.echo} /><Mark x={x + 18} y={96} anchor="start">{v}</Mark><Mark x={x} y={170} color={tone.derived}>{d}</Mark></g>)}<Note x={200} y={192}>both echoes take 20 ms, and the gap is drawn too large</Note></>;
}

function ProfileBendsPath() {
  const fan = rayFan({ preset: 'summer', sourceDepth: 4, spreadDeg: 14, rays: 3 }); const ray = fan.traced.at(-1).refracted.filter((_, k) => k % 4 === 0); const end = ray.at(-1);
  return <><FigurePlot x={50} y={34} w={92} h={120} xDomain={[1480, 1514]} yDomain={[40, 0]} xTicks={[[1488, 'slow'], [1508, 'fast']]} yTicks={[0, 20, 40]} yLabel="Depth (m)">{(px, py) => <Curve points={fan.speeds.filter((_, k) => k % 4 === 0).map(([z, v]) => [v, z])} px={px} py={py} tone={tone.water} />}</FigurePlot>
    <Sea x1={172} x2={392} y={34} bed={154} base={166} /><Boat x={196} y={34} s={0.65} /><path d={linePath(ray, x => 196 + x * 180 / end[0], z => 34 + z * 3)} fill="none" stroke={tone.sent} strokeWidth="2.6" /><path d={`M196 46L376 ${(34 + 3 * (4 + end[0] * Math.tan(14 * rad))).toFixed(1)}`} stroke={c.muted} strokeWidth="1.800" strokeDasharray="5 4" /><Mark x={288} y={62}>straight guess</Mark><Mark x={246} y={134} color={tone.sent}>real path</Mark><Note x={282} y={186}>distance is squeezed</Note></>;
}

const cast = coastalProfile();
function CastPanels() {
  return <>{[[46, 'T', 'Warmth (°C)', [6, 18], [8, 16]], [168, 'S', 'Salinity', [30, 36], [31, 35]], [290, 'c', 'Speed (m/s)', [1482, 1514], [1490, 1510]]].map(([x, key, name, domain, ticks], k) => <FigurePlot key={key} x={x} y={36} w={94} h={122} xDomain={domain} yDomain={[40, 0]} xTicks={ticks} yTicks={k ? [[0, ''], [20, ''], [40, '']] : [0, 20, 40]}>{(px, py) => <><Curve points={cast.map(row => [row[key], row.z])} px={px} py={py} tone={key === 'c' ? tone.derived : tone.water} /><Mark x={x + 47} y={24}>{name}</Mark></>}</FigurePlot>)}<Note x={168} y={196}>depth in metres runs down every panel</Note></>;
}

function WhatAddsSpeed() {
  return <>{[[74, '1 °C warmer', 3.6], [200, 'salinity up 1', 1.24], [326, '100 m deeper', 1.63]].map(([x, t, v]) => <g key={t}><Bar x={x} base={136} w={54} h={v * 24} color={tone.water} text={'+' + v.toFixed(1)} /><Mark x={x} y={157}>{t}</Mark></g>)}<path d="M24 136H376" stroke={tone.frame} strokeWidth="1.8" /><Mark x={200} y={20}>speed added, in m/s</Mark><Note x={200} y={180}>starting from 10 °C, salinity 35, at the surface</Note></>;
}

function SlowLayer() {
  const [a, b] = [10 / 1507 * 1000, 10 / 1480 * 1000];
  return <><rect x="24" y="34" width="120" height="58" fill={tone.water} fillOpacity=".12" /><rect x="24" y="92" width="120" height="58" fill={tone.water} fillOpacity=".34" /><Arrow x1={44} y1={36} x2={44} y2={148} color={tone.sent} /><Mark x={56} y={58} anchor="start">1507 m/s</Mark><Mark x={56} y={78} anchor="start">10 m</Mark><Mark x={56} y={116} anchor="start">1480 m/s</Mark><Mark x={56} y={136} anchor="start">10 m</Mark><Mark x={84} y={24}>two layers</Mark><Mark x={280} y={24}>time to cross</Mark>
    {[[50, a, 0.2], [108, b, 0.45]].map(([y, v, o]) => <g key={y}><rect x="176" y={y} width={v * 20} height="26" fill={tone.derived} fillOpacity={o} stroke={tone.derived} strokeWidth="1.8" /><Mark x={184 + v * 20} y={y + 18} anchor="start" mono>{v.toFixed(2) + ' ms'}</Mark></g>)}<Note x={200} y={176}>20 m in 13.39 ms is 1493.4 m/s, and 26.79 ms there and back</Note></>;
}

function BendAtLayer() {
  const y0 = 92; const [t1, t2] = [40, 25]; const [x0, len] = [186, 92];
  return <><rect x="10" y="22" width="380" height="70" fill={tone.water} fillOpacity=".3" /><rect x="10" y="92" width="380" height="72" fill={tone.water} fillOpacity=".09" /><path d="M10 92H390" stroke={tone.water} strokeWidth="1.8" /><Guide d={`M${x0} 26V160`} />
    <path d={`M${x0 - 62 / Math.tan(t1 * rad)} 30L${x0} ${y0}`} stroke={tone.sent} strokeWidth="2.6" /><Arrow x1={x0} y1={y0} x2={x0 + 58 / Math.tan(t2 * rad)} y2={y0 + 58} color={tone.sent} width={2.6} /><Guide d={`M${x0} ${y0}L${x0 + len * Math.cos(t1 * rad) * 0.86} ${y0 + len * Math.sin(t1 * rad) * 0.86}`} />
    <AngleArc cx={x0} cy={y0} r={46} startDeg={180} endDeg={180 + t1} color={tone.derived} /><AngleArc cx={x0} cy={y0} r={62} startDeg={0} endDeg={t2} color={tone.derived} /><Mark x={128} y={82} color={tone.derived}>θ₁</Mark><Mark x={x0 + 74} y={y0 + 22} color={tone.derived}>θ₂</Mark><Mark x={172} y={44} color={tone.limit}>φ₁</Mark><Mark x={324} y={62}>slower water</Mark><Mark x={86} y={134}>faster water</Mark><Note x={200} y={184}>θ is from level, φ from straight down: together 90°</Note></>;
}

function FrontsTurn() {
  // Wavefronts cross a level boundary. Both layers share the spacing along the boundary.
  const [t1, step] = [52, 34]; const ratio = 0.72; const phi1 = t1 * rad; const phi2 = Math.asin(Math.sin(phi1) * ratio);
  return <><rect x="10" y="14" width="380" height="76" fill={tone.water} fillOpacity=".09" /><rect x="10" y="90" width="380" height="76" fill={tone.water} fillOpacity=".3" /><path d="M10 90H390" stroke={tone.water} strokeWidth="1.8" />
    {Array.from({ length: 7 }, (_, k) => { const x = 76 + step * k; return <g key={k} stroke={tone.sent} strokeWidth="2.2"><path d={`M${x} 90L${x + 52 * Math.cos(phi1)} ${90 - 52 * Math.sin(phi1)}`} /><path d={`M${x} 90L${x - 62 * Math.cos(phi2)} ${90 + 62 * Math.sin(phi2)}`} /></g>; })}
    <Arrow x1={42} y1={30} x2={42 + 46 * Math.sin(phi1)} y2={30 + 46 * Math.cos(phi1)} color={c.ink} /><Arrow x1={318} y1={98} x2={318 + 56 * Math.sin(phi2)} y2={98 + 56 * Math.cos(phi2)} color={c.ink} /><Mark x={346} y={34}>fast</Mark><Mark x={36} y={150}>slow</Mark><Note x={200} y={186}>the slow side holds each crest back, so the wave turns</Note></>;
}

function TurnsBack() {
  return <><rect x="10" y="18" width="380" height="60" fill={tone.water} fillOpacity=".3" /><rect x="10" y="78" width="380" height="60" fill={tone.water} fillOpacity=".09" /><path d="M10 78H390" stroke={tone.water} strokeWidth="1.8" /><path d="M30 48L200 78" stroke={tone.sent} strokeWidth="2.6" /><Arrow x1={200} y1={78} x2={366} y2={48.7} color={tone.sent} width={2.6} /><Guide d="M200 78L340 102.7" color={tone.fault} /><Cross x={262} y={89} /><Mark x={200} y={38}>slower, 1480 m/s</Mark><Mark x={96} y={118}>faster, 1520 m/s</Mark><Mark x={326} y={128} color={tone.fault}>cannot cross</Mark><Note x={200} y={160}>it meets the layer at only 10° from level</Note></>;
}

function LayerTriangles() {
  const [x1, x2] = [11.55, 17.95]; const s = 5.2; const v = 2.6; const [ox, oy] = [36, 24];
  return <>{[[0, x1, 20, 0, '23.1 m, 15.6 ms', tone.sent], [x1, x2, 30, 20, '35.0 m, 23.0 ms', tone.sent]].map(([sx, w, h, sz, t, color], k) => <g key={k}><rect x="20" y={oy + sz * v} width="196" height={h * v} fill={tone.water} fillOpacity={k ? 0.09 : 0.26} /><path d={`M${ox + sx * s} ${oy + sz * v}V${oy + (sz + h) * v}H${ox + (sx + w) * s}Z`} fill={color} fillOpacity=".14" stroke={color} strokeWidth="2" strokeLinejoin="round" /><Mark x={ox + (sx + w / 2) * s} y={oy + (sz + h) * v + (k ? -6 : 15)}>{w.toFixed(1) + ' m'}</Mark><Mark x={232} y={oy + (sz + h / 2) * v - 6} anchor="start">{k ? '30 m deep, 1520 m/s' : '20 m deep, 1480 m/s'}</Mark><Mark x={232} y={oy + (sz + h / 2) * v + 14} anchor="start" color={tone.sent}>{t}</Mark></g>)}<Note x={200} y={176}>add the parts: 29.5 m across, 38.6 ms one way</Note></>;
}

const channel = rayFan({ preset: 'channel', spreadDeg: 10, rays: 5 });
const duct = rayFan({ preset: 'duct', spreadDeg: 6, rays: 5 });
const thin = (points, n) => points.filter((_, k) => k % n === 0);
function DeepChannel() {
  return <><FigurePlot x={54} y={34} w={84} h={122} xDomain={[1495, 1552]} yDomain={[4000, 0]} xTicks={[[1500, '1500'], [1540, '1540']]} yTicks={[[0, '0'], [2000, '2000'], [4000, '4000']]} yLabel="Depth (m)" xLabel="Speed (m/s)">{(px, py) => <><Curve points={samples(z => munkSoundSpeed(z), 0, 4000, 60).map(([z, v]) => [v, z])} px={px} py={py} tone={tone.water} /><circle cx={px(1500)} cy={py(1300)} r="4.600" fill={tone.derived} /></>}</FigurePlot>
    <FigurePlot x={170} y={34} w={212} h={122} xDomain={[0, 100]} yDomain={[4000, 0]} xTicks={[0, 50, 100]} yTicks={[[0, ''], [2000, ''], [4000, '']]} xLabel="Distance (km)">{(px, py) => <><Guide d={`M138 ${py(1300)}H${px(100)}`} color={tone.derived} />{channel.traced.filter(ray => Math.abs(ray.angle) > 1).map(ray => <Curve key={ray.angle} points={thin(ray.points, 6).map(([x, z]) => [x / 1000, z])} px={px} py={py} tone={tone.sent} width={1.800} />)}<Mark x={276} y={24}>rays swing about the slowest depth</Mark></>}</FigurePlot></>;
}

function SurfaceDuct() {
  return <FigurePlot x={48} y={32} w={334} h={116} xDomain={[0, 8]} yDomain={[200, 0]} xTicks={[0, 4, 8]} yTicks={[0, 100, 200]} xLabel="Distance (km)" yLabel="Depth (m)">{(px, py) => <><rect x={px(0)} y={py(0)} width={px(8) - px(0)} height={py(62) - py(0)} fill={tone.water} fillOpacity=".16" />{duct.traced.map(ray => { const points = thin(ray.refracted, 4).map(([x, z]) => [x / 1000, z]); const stop = points.findIndex(([, z]) => z > 200); const trapped = Math.max(...points.map(p => p[1])) < 70; return <Curve key={ray.angle} points={stop < 0 ? points : points.slice(0, stop)} px={px} py={py} tone={tone.sent} width={trapped ? 2.2 : 1.6} dash={trapped ? undefined : '5 4'} />; })}<circle cx={px(0)} cy={py(20)} r="4.600" fill={tone.sent} /><Mark x={px(5.8)} y={py(88)} color={tone.water}>shallow rays stay in the duct</Mark><Mark x={px(5)} y={py(150)}>steep rays leave, dashed</Mark></>}</FigurePlot>;
}

function ShadowStillHeard() {
  return <><Sea y={34} bed={150} base={164} /><Boat x={54} y={34} s={0.8} /><path d="M54 48Q176 62 262 150" fill="none" stroke={tone.sent} strokeWidth="2.2" /><path d="M54 48Q200 44 380 60" fill="none" stroke={tone.sent} strokeWidth="2.2" /><path d="M262 150L290 72L392 62V150Z" fill={tone.fault} fillOpacity=".12" /><path d="M54 48L158 150" stroke={tone.echo} strokeWidth="2.2" strokeDasharray="7 4" /><Route points={[[158, 150], [276, 34], [332, 89]]} color={tone.echo} dash="7 4" /><Hydrophone x={338} y={96} /><Mark x={334} y={134} color={tone.fault}>no direct ray</Mark><Mark x={110} y={138} color={tone.echo} anchor="end">bounce</Mark><Note x={200} y={184}>a bounced or scattered path can still reach the shadow</Note></>;
}

function EnergySplits() {
  return <><Sea y={34} bed={128} base={172} /><Boat x={80} y={34} /><path d="M80 46L166 128" stroke={tone.sent} strokeWidth="9" strokeOpacity=".75" /><path d="M166 128L228 69" stroke={tone.echo} strokeWidth="5" strokeOpacity=".8" /><path d="M166 128L196 168" stroke={tone.sent} strokeWidth="3.5" strokeOpacity=".6" /><Arcs x={80} y={44} radii={[36, 64, 92]} from={16} to={70} width={1.6} />
    <Mark x={206} y={54} anchor="start" color={tone.echo}>turned back</Mark><Mark x={210} y={158} anchor="start">into the seabed</Mark><Mark x={16} y={88} anchor="start">some turns</Mark><Mark x={16} y={106} anchor="start">to heat</Mark><Mark x={306} y={106}>the rest spreads out</Mark></>;
}

function HiddenEcho() {
  const base = k => 5 + 4 * Math.abs(Math.sin(k * 2.1) * Math.cos(k * 0.7)); const y = (k, extra) => 150 - base(k) - extra;
  const path = busy => 'M' + Array.from({ length: 85 }, (_, k) => { const bed = k > 57 && k < 62 ? 62 : 0; const clutter = busy && k > 24 && k < 76 ? 44 + 22 * Math.sin(k * 1.7) * Math.sin(k * 0.9) : 0; return `${30 + 4 * k} ${y(k, Math.max(bed, clutter)).toFixed(1)}`; }).join('L');
  return <><g transform="translate(0 -78)"><path d={path(false)} fill="none" stroke={tone.echo} strokeWidth="2" /></g><path d={path(true)} fill="none" stroke={tone.fault} strokeWidth="2" /><Mark x={256} y={20} anchor="end">seabed echo</Mark><Mark x={30} y={36} anchor="start">clear water</Mark><Mark x={30} y={96} anchor="start">fish and bubbles</Mark><Guide d="M268 26V164" /><Arrow x1={300} y1={172} x2={376} y2={172} color={c.ink} /><Note x={292} y={176} anchor="end">time after the ping</Note></>;
}

function ThreeBoundaries() {
  const ratio = key => rayleighReflection({ density2: seabeds[key].density, speed2: seabeds[key].soundSpeed, grazingDeg: 90 }).signed;
  return <>{[[72, 'mud', 'small echo'], [200, 'sand', 'larger echo'], [328, 'air', 'upside down']].map(([x, key, n]) => { const r = ratio(key); return <g key={key}><rect x={x - 56} y="26" width="112" height="92" fill={tone.water} fillOpacity=".1" /><rect x={x - 56} y="118" width="112" height="24" fill={tone.frame} fillOpacity={key === 'air' ? 0.08 : key === 'mud' ? 0.25 : 0.45} /><path d={`M${x - 56} 118H${x + 56}`} stroke={tone.frame} strokeWidth="2" /><Wave x1={x - 52} x2={x - 4} y={72} a={28} cycles={2} size={burst} /><Wave x1={x + 4} x2={x + 52} y={72} a={28 * r} cycles={2} size={burst} color={tone.echo} /><Mark x={x} y={135}>{key}</Mark><Mark x={x} y={18}>{(r < 0 ? '−' : '+') + Math.abs(r).toFixed(2)}</Mark><Note x={x} y={164}>{n}</Note></g>; })}<Note x={200} y={186}>left pulse going in, right pulse coming back</Note></>;
}

function CriticalAngle() {
  return <>{[[104, 50, 'steep: some goes in'], [296, 18, 'below 28°: all turns back']].map(([x, a, t]) => { const [dx, dy] = [78 * Math.cos(a * rad), 78 * Math.sin(a * rad)]; const back = Math.acos(Math.min(1, Math.cos(a * rad) * 1700 / 1500)); return <g key={x}><rect x={x - 88} y="26" width="176" height="74" fill={tone.water} fillOpacity=".1" /><rect x={x - 88} y="100" width="176" height="50" fill={tone.frame} fillOpacity=".4" /><path d={`M${x - dx} ${100 - dy}L${x} 100`} stroke={tone.sent} strokeWidth="5" /><Arrow x1={x} y1={100} x2={x + dx} y2={100 - dy} color={tone.echo} width={a > 28 ? 2 : 5} head={a > 28 ? 8 : 12} />{a > 28 && <Arrow x1={x} y1={100} x2={x + 62 * Math.cos(back)} y2={100 + 62 * Math.sin(back)} color={tone.sent} width={4} head={11} />}<Mark x={x} y={170}>{t}</Mark><AngleArc cx={x} cy={100} r={40} startDeg={180} endDeg={180 + a} color={tone.derived} /><Mark x={x - 54} y={a > 28 ? 84 : 95} color={tone.derived} anchor="end">{a + '°'}</Mark></g>; })}<Mark x={200} y={18}>water over sand</Mark></>;
}

function FourTimesArea() {
  return <><circle cx="34" cy="88" r="5" fill={tone.sent} /><path d="M34 88L340 28M34 88L340 148" stroke={tone.sent} strokeWidth="1.6" strokeOpacity=".6" /><rect x="170" y="60" width="26" height="56" fill={tone.sent} fillOpacity=".5" stroke={tone.sent} strokeWidth="2" transform="skewY(0)" /><g fill={tone.sent} fillOpacity=".18" stroke={tone.sent} strokeWidth="2">{[[300, 33], [326, 33], [300, 88], [326, 88]].map(([x, y]) => <rect key={x + ':' + y} x={x} y={y} width="26" height="55" />)}</g><Mark x={183} y={46}>1 square</Mark><Mark x={326} y={20}>4 squares</Mark><Mark x={183} y={166}>distance r</Mark><Mark x={326} y={166}>distance 2r</Mark><Note x={200} y={188}>a quarter of the power in each square: 6 dB less</Note></>;
}

function SphereOrDuct() {
  return <><Mark x={104} y={18}>open water</Mark><Mark x={296} y={18}>trapped layer</Mark><circle cx="104" cy="84" r="5" fill={tone.sent} />{[22, 40, 58].map(r => <circle key={r} cx="104" cy="84" r={r} fill="none" stroke={tone.sent} strokeWidth="2.2" strokeOpacity={1.2 - r / 80} />)}
    <rect x="206" y="60" width="182" height="48" fill={tone.water} fillOpacity=".12" /><path d="M206 60H388M206 108H388" stroke={tone.water} strokeWidth="2" /><circle cx="297" cy="84" r="5" fill={tone.sent} />{[24, 48, 72].map(d => <path key={d} d={`M${297 - d} 62Q${297 - d - 7} 84 ${297 - d} 106M${297 + d} 62Q${297 + d + 7} 84 ${297 + d} 106`} fill="none" stroke={tone.sent} strokeWidth="2.2" />)}<Note x={104} y={164}>spreads every way</Note><Note x={296} y={164}>spreads only sideways</Note><Note x={104} y={182}>−6 dB per doubling</Note><Note x={296} y={182}>−3 dB per doubling</Note></>;
}

function AbsorptionCurve() {
  const at = f => Math.log10(absorptionCoefficient({ frequencyKHz: 10 ** f }).total);
  return <FigurePlot x={58} y={30} w={324} h={114} xDomain={[0, 2.7]} yDomain={[-1.6, 2.4]} xTicks={[[0, '1'], [1, '10'], [2, '100'], [2.602, '400']]} yTicks={[[-1, '0.1'], [0, '1'], [1, '10'], [2, '100']]} xLabel="Frequency (kHz)" yLabel="Lost to heat (dB per km)">{(px, py) => <><Curve points={samples(at, 0, 2.6, 50)} px={px} py={py} tone={tone.fault} /><Dots points={[[px(1), py(at(1))], [px(2), py(at(2))]]} color={tone.fault} /><Mark x={px(1) + 10} y={py(at(1)) + 16} anchor="start">10 kHz: 1 dB</Mark><Mark x={px(2) - 12} y={py(at(2)) - 6} anchor="end">{`100 kHz: ${(10 ** at(2)).toFixed(0)} dB`}</Mark></>}</FigurePlot>;
}

function HeatTakesShare() {
  return <>{[0, 1, 2, 3, 4].map(k => { const v = 100 * 10 ** (-k / 10); return <Bar key={k} x={56 + 72 * k} base={138} w={46} h={v} color={tone.sent} text={v.toFixed(0) + '%'} />; })}<path d="M24 138H376" stroke={tone.frame} strokeWidth="1.8" />{[0, 1, 2, 3, 4].map(k => <Label key={k} x={56 + 72 * k} y={158} size={13} mono>{k + ' km'}</Label>)}<Note x={200} y={180}>each kilometre keeps 79% of what is left, at 1 dB/km</Note></>;
}

function PingOnOff() {
  const noise = k => 5 + 5 * Math.abs(Math.sin(k * 2.3) + Math.cos(k * 1.1)) / 2; const x = k => 30 + 3.4 * k;
  const line = (y, on) => 'M' + Array.from({ length: 103 }, (_, k) => { const t = (k + 8) % 52; const rev = on && t > 6 ? 58 * Math.exp(-(t - 6) / 11) * (0.8 + 0.2 * Math.sin(k * 2.7)) : 0; const echo = on && t > 32 && t < 35 ? 36 : 0; return `${x(k).toFixed(1)} ${(y - noise(k) - Math.max(rev, echo)).toFixed(1)}`; }).join('L');
  return <><path d={line(92, true)} fill="none" stroke={tone.echo} strokeWidth="2" /><path d={line(156, false)} fill="none" stroke={tone.fault} strokeWidth="2" /><Mark x={30} y={18} anchor="start">sounder on</Mark><Mark x={30} y={126} anchor="start">sounder off</Mark><Mark x={200} y={18} anchor="end">ping</Mark><Mark x={140} y={42}>seabed</Mark><Mark x={244} y={34} anchor="start" color={tone.echo}>fades after the ping</Mark><Mark x={250} y={126} anchor="start" color={tone.fault}>always there</Mark><Note x={200} y={180}>what follows the ping is reverberation, the rest is noise</Note></>;
}

function SmoothOrRough() {
  const rough = [[212, 122], [228, 112], [240, 124], [254, 110], [270, 122], [286, 113], [300, 125], [316, 111], [332, 123], [350, 113], [388, 121]];
  return <><Mark x={100} y={18}>smooth bed</Mark><Mark x={300} y={18}>rough bed</Mark><Bed points={[[12, 118], [188, 118]]} base={146} /><Bed points={rough} base={146} /><Arrow x1={36} y1={40} x2={98} y2={116} color={tone.sent} /><Arrow x1={102} y1={116} x2={164} y2={40} color={tone.echo} /><Arrow x1={232} y1={40} x2={284} y2={110} color={tone.sent} />{[[-46, 3], [-26, -34], [6, -52], [40, -46], [66, -22]].map(([dx, dy]) => <Arrow key={dx} x1={288 + dx * 0.15} y1={106 + dy * 0.15} x2={288 + dx} y2={96 + dy} color={tone.echo} width={1.8} />)}<Note x={100} y={168}>one way out, like a mirror</Note><Note x={300} y={168}>a little in every direction</Note></>;
}

function NoiseBands() {
  const px = f => 24 + 88 * (Math.log10(f) - 1);
  return <>{[[34, 10, 1000, 'ships and machinery', tone.fault], [72, 200, 50000, 'wind and waves', tone.water], [110, 1000, 50000, 'rain', tone.derived]].map(([y, a, b, t, color]) => <g key={t}><rect x={px(a)} y={y} width={px(b) - px(a)} height="18" rx="9" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" /><Mark x={(px(a) + px(b)) / 2} y={y - 6}>{t}</Mark></g>)}<path d="M24 146H376" stroke={tone.frame} strokeWidth="1.8" />{[[10, '10'], [100, '100'], [1000, '1000'], [10000, '10,000'], [100000, '100,000']].map(([f, t]) => <g key={t}><path d={`M${px(f)} 141v10`} stroke={tone.frame} strokeWidth="1.800" /><Label x={Math.min(362, px(f))} y={168} size={13} mono weight={500} tone={c.muted}>{t}</Label></g>)}<Mark x={200} y={188}>Frequency (Hz)</Mark></>;
}

function LevelGap() {
  const y = v => 156 - (v - 50) * 3;
  return <>{[[112, 'quiet channel', 62], [288, 'vessel passing', 72]].map(([x, t, n]) => <g key={t}><Mark x={x} y={22}>{t}</Mark><rect x={x - 60} y={y(n)} width="120" height={156 - y(n)} fill={tone.fault} fillOpacity=".25" stroke={tone.fault} strokeWidth="1.6" /><path d={`M${x - 60} ${y(85)}H${x + 60}`} stroke={tone.echo} strokeWidth="3" /><Span x1={x} y1={y(n)} x2={x} y2={y(85)} color={tone.derived} /><Mark x={x + 12} y={(y(n) + y(85)) / 2 + 5} anchor="start" color={tone.derived}>{85 - n + ' dB'}</Mark><Mark x={x} y={146} color={tone.fault}>{'noise ' + n}</Mark></g>)}<Mark x={200} y={y(85) + 5} color={tone.echo}>echo 85</Mark><path d="M34 156H366" stroke={tone.frame} strokeWidth="1.8" /><Note x={200} y={178}>levels in dB re 1 µPa, in the same band</Note></>;
}

export default {
  'sound-waves-in-water-introduction': [176, BoatAndMooring], 'three-descriptions': [194, ThreeDescriptions],
  'pressure-and-particle-motion': [200, Particles], 'ripple-on-steady-pressure': [196, RippleOnSteady], 'same-pressure-two-fluids': [204, SamePressure],
  'frequency-wavelength-and-phase': [190, QuarterWave], 'two-wavelengths': [196, TwoWavelengths], 'whole-cycles-hide': [206, WholeCycles], 'detail-or-reach': [174, DetailOrReach],
  'decibel-steps': [174, DecibelSteps], 'underwater-decibels': [176, TwoReferences], 'source-level-worked-back': [180, SourceLevel], 'two-boats-add': [174, TwoBoatsAdd],
  'sound-speed-and-refraction-introduction': [200, SameEcho], 'profile-bends-path': [196, ProfileBendsPath],
  'a-cast-in-three-panels': [204, CastPanels], 'what-adds-speed': [190, WhatAddsSpeed], 'slow-layer-takes-longer': [186, SlowLayer],
  'refraction-through-layers': [194, BendAtLayer], 'wavefronts-turn': [196, FrontsTurn], 'ray-turns-back': [170, TurnsBack], 'triangle-in-each-layer': [186, LayerTriangles],
  'ducts-channels-and-shadow-zones': [202, DeepChannel], 'surface-duct': [194, SurfaceDuct], 'shadow-still-heard': [194, ShadowStillHeard],
  'boundaries-and-losses-introduction': [180, EnergySplits], 'hidden-echo': [186, HiddenEcho],
  'reflection-and-transmission': [196, ThreeBoundaries], 'critical-angle': [180, CriticalAngle],
  'spreading-and-absorption': [198, FourTimesArea], 'sphere-or-duct': [192, SphereOrDuct], 'absorption-by-frequency': [190, AbsorptionCurve], 'heat-takes-a-share': [190, HeatTakesShare],
  'scattering-reverberation-and-noise': [190, PingOnOff], 'smooth-or-rough': [178, SmoothOrRough], 'noise-bands': [196, NoiseBands], 'gap-above-the-noise': [188, LevelGap],
};
