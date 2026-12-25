import React from 'react';
import { channelPhases, reportScene, twoShips } from '../labs/applications/traffic-models.js';
import { AngleArc, Arrow, Block, c, Car, CarTop, Card, Cloud, Curve, Dial, Dish, Dots, Element, FigurePlot, Guide, Land, Line, Mark, Note, Person, Plane, radians, samples, Satellite, Ship, ShipTop, Span, spread, tone } from './parts-b.jsx';

const path = points => 'M' + points.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
const Panel = ({ x, y, w, h, color = tone.frame, dash }) => <rect x={x} y={y} width={w} height={h} rx="6" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.8" strokeDasharray={dash} />;

function EchoOrReply() {
  const side = (x, reply) => <g><Dish x={x} y={176} s={0.9} tilt={34} /><Plane x={x + 126} y={54} s={0.9} /><Arrow x1={x + 14} y1={136} x2={x + 98} y2={70} color={tone.sent} width={2.6} /><Arrow x1={x + 114} y1={76} x2={x + 28} y2={146} color={reply ? tone.truth : tone.echo} width={reply ? 3 : 1.8} dash={reply ? undefined : '5 4'} /><Mark x={x + 86} y={20}>{reply ? 'its radio answers' : 'it reflects'}</Mark><Mark x={x + 112} y={142}>{reply ? '“4721, 9,000 m”' : 'position only'}</Mark></g>;
  return <>{side(26, false)}{side(222, true)}<Line d="M8 178H188M204 178H392" width={1.6} /></>;
}

function PredictedSymbol() {
  return <><Guide d="M40 130L196 82" color={tone.echo} dash="0" width={2} /><Dots points={[[40, 130], [92, 114], [144, 98], [196, 82]]} r={6} /><Guide d="M196 82L340 38" color={tone.truth} width={2.4} dash="7 5" /><rect x={331} y={29} width="18" height="18" fill={c.plot} stroke={tone.truth} strokeWidth="2.6" strokeDasharray="4 3" transform="rotate(45 340 38)" /><Mark x={100} y={72}>measured</Mark><Mark x={272} y={38} anchor="end" color={tone.truth}>expected now</Mark><Line d="M196 120H340M196 114V126M340 114V126" color={c.ink} width={1.6} /><Mark x={268} y={142}>no measurement for 12 s</Mark></>;
}

function WhoseMotion() {
  const wall = x => <g><rect x={x} y={62} width="20" height="66" fill={tone.frame} fillOpacity=".5" stroke={tone.frame} strokeWidth="1.8" /></g>;
  return <><Mark x={96} y={20}>seen from the shore</Mark><Mark x={302} y={20}>seen from the ship</Mark><Line d="M10 128H190M210 128H392" color={tone.truth} width={1.8} /><Ship x={50} y={128} s={0.9} />{wall(160)}<Arrow x1={74} y1={86} x2={122} y2={86} color={tone.echo} width={3.4} /><Ship x={250} y={128} s={0.9} />{wall(362)}<Arrow x1={352} y1={86} x2={304} y2={86} color={tone.echo} width={3.4} /><Note x={96} y={154}>the ship moves</Note><Note x={302} y={154}>the wall comes closer</Note></>;
}

function PrimaryEcho() {
  return <><Dish x={34} y={166} s={1} tilt={26} /><Line d="M10 168H390" width={1.6} /><Plane x={210} y={56} s={1} /><Arrow x1={54} y1={120} x2={172} y2={66} color={tone.sent} width={3.4} /><Arrow x1={180} y1={80} x2={62} y2={134} color={tone.echo} width={1.8} dash="5 4" /><Card x={266} y={72} w={124} title="what it tells" rows={[['range', 'yes', tone.echo], ['direction', 'yes', tone.echo], ['identity', 'no', tone.fault]]} /></>;
}

function QuestionReply() {
  const x = us => 22 + us * 0.88;
  return <><Block x={x(0)} y={44} w={x(200) - x(0)} h={34} color={tone.sent} text="question: 200 µs" /><rect x={x(200)} y={38} width="5" height="46" fill={c.ink} /><Block x={x(203) + 3} y={44} w={x(403) - x(203)} h={34} color={tone.truth} text="answer: 200 µs" /><Mark x={x(201.5)} y={26}>waits 3 µs</Mark><Line d={`M${x(0)} 100H${x(403) + 3}M${x(0)} 94V106M${x(403) + 3} 94V106`} color={c.ink} width={1.6} /><Mark x={200} y={122}>measured: 403 µs</Mark><Mark x={200} y={150}>(403 − 3) ÷ 2 = 200 µs, or 60 km</Mark></>;
}

function OverlappingReplies() {
  return <><Mark x={14} y={22} anchor="start">everybody answers</Mark><Block x={70} y={34} w={150} color={tone.truth} /><Block x={172} y={68} w={150} color={tone.echo} /><rect x={172} y={30} width="48" height="68" fill={tone.fault} fillOpacity=".2" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="4 3" /><Mark x={121} y={52}>aircraft A</Mark><Mark x={271} y={86}>aircraft B</Mark><Mark x={236} y={52} anchor="start" color={tone.fault}>unreadable here</Mark>
    <Mark x={14} y={126} anchor="start">called one at a time</Mark><Block x={20} y={138} w={44} color={tone.sent} text="A?" /><Block x={70} y={138} w={112} color={tone.truth} text="aircraft A" /><Block x={204} y={138} w={44} color={tone.sent} text="B?" /><Block x={254} y={138} w={112} color={tone.echo} text="aircraft B" /><Mark x={200} y={186}>Time</Mark></>;
}

function OwnReport() {
  const { stations } = reportScene;
  return <><Satellite x={60} y={24} s={0.7} /><Satellite x={340} y={24} s={0.7} /><Plane x={200} y={76} s={1.1} /><Guide d="M80 32L168 66M320 32L230 66" color={tone.truth} width={1.8} /><Mark x={200} y={24} color={tone.truth}>finds its position</Mark>{stations.map(([x, y], k) => <g key={k}><Arrow x1={200 + (x - 200) * 0.17} y1={76 + (y - 100) * 0.17} x2={x + (200 - x) * 0.05} y2={y - 26} color={tone.echo} width={2.4} /><Element x={x} y={y} /></g>)}<Mark x={124} y={124} anchor="end">2nd</Mark><Mark x={208} y={136} anchor="start">1st</Mark><Mark x={312} y={118} anchor="start">3rd</Mark><Note x={200} y={206}>three stations, three arrival times</Note></>;
}

function FusedTrack() {
  const x = s => 118 + s * 20; const rows = [['radar echo', tone.echo, [0, 5, 10]], ['transponder', tone.truth, [0.6, 5.6, 10.6]], ['own report', tone.sent, Array.from({ length: 7 }, (_, k) => k)]];
  return <>{rows.map(([name, color, at], k) => <g key={name}><Mark x={104} y={35 + k * 30} anchor="end">{name}</Mark><Line d={`M${x(0)} ${30 + k * 30}H${x(12.6)}`} width={1.2} />{at.map(s => <circle key={s} cx={x(s)} cy={30 + k * 30} r="5" fill={color} />)}</g>)}<Mark x={x(9.6)} y={83} color={tone.fault}>stopped at 6 s</Mark>
    <Arrow x1={x(6.3)} y1={104} x2={x(6.3)} y2={122} color={tone.frame} /><Mark x={104} y={143} anchor="end">one track</Mark><Line d={`M${x(0)} 138H${x(12.6)}`} color={c.ink} width={5} /><Line d={`M${x(0)} 162H${x(12)}${[0, 5, 10].map(s => `M${x(s)} 158V166`).join('')}`} width={1.4} />{[0, 5, 10].map(s => <Mark key={s} x={x(s)} y={182}>{s}</Mark>)}<Mark x={x(7.5)} y={182}>Time (s)</Mark></>;
}

function TwoBands() {
  const beam = (x, deg, name, width, drops, looks) => { const half = deg * 2; const p = a => [x + 160 * Math.sin(radians(a)), 190 - 160 * Math.cos(radians(a))]; return <g>{looks.map((look, k) => <path key={look} d={`M${x} 190L${p(look - half)}L${p(look + half)}Z`} fill={tone.sent} fillOpacity={k ? 0.08 : 0.25} stroke={tone.sent} strokeWidth="1.8" strokeDasharray={k ? '5 4' : undefined} />)}<Mark x={x} y={22}>{name}</Mark><ShipTop x={x - 8} y={62} s={0.5} color={tone.echo} /><ShipTop x={x + 8} y={62} s={0.5} color={tone.echo} /><Mark x={x} y={212}>{width}</Mark><Note x={x} y={230}>{drops}</Note></g>; };
  return <>{beam(100, 0.9, 'X band, 3 cm', '0.9° wide', 'two looks, one ship each', [-3.6, 3.6])}{beam(300, 2.9, 'S band, 10 cm', '2.9° wide', 'one look, both ships', [0])}</>;
}

const seaY = x => 92 + ((x - 40) / 330) ** 2 * 86;
function Horizon() {
  const t = 176; const slope = 2 * 86 / 330 ** 2 * (t - 40); const ray = x => seaY(t) + slope * (x - t);
  return <><Land points={samples(seaY, 8, 394, 60)} base={204} color={tone.truth} fill={0.16} /><Line d={`M40 ${ray(40)}L394 ${ray(394)}`} color={tone.sent} width={2.2} /><path d={`M40 92V${ray(40)}`} stroke={c.ink} strokeWidth="3" /><circle cx="40" cy={ray(40)} r="4" fill={c.ink} />
    <Ship x={300} y={seaY(300)} s={1.05} color={tone.echo} /><rect x={341} y={seaY(346) - 7} width="13" height="7" fill={tone.fault} /><Mark x={52} y={50} anchor="start">antenna 15 m</Mark><Mark x={292} y={70}>ship: top visible</Mark><Mark x={336} y={196} color={tone.fault}>boat: hidden</Mark><Mark x={150} y={160}>sea</Mark></>;
}

function NearGain() {
  const sea = km => 70 * Math.exp(-km / 1.1) + 3; const limit = km => 12 + 64 * Math.exp(-km / 1.3);
  return <FigurePlot x={44} y={34} w={334} h={146} xDomain={[0, 8]} yDomain={[0, 85]} xTicks={[0, 2, 4, 6, 8]} yTicks={[]} xLabel="Distance (km)" yLabel="Echo">{(px, py) => <><path d={path([...samples(sea, 0, 8, 80).map(([a, b]) => [px(a), py(b)]), [px(8), py(0)], [px(0), py(0)]]) + 'Z'} fill={tone.clutter} fillOpacity=".35" /><Curve points={samples(limit, 0, 8, 80)} px={px} py={py} tone={tone.sent} dash="7 4" width={2.6} />{[[1.4, 28, tone.fault], [5, 28, tone.echo]].map(([at, v, color]) => <g key={at}><Line d={`M${px(at)} ${py(0)}V${py(v)}`} color={color} width={5} /><circle cx={px(at)} cy={py(v)} r="5" fill={color} /></g>)}<Mark x={px(5)} y={py(36)}>boat, shown</Mark><Mark x={px(1.9)} y={py(60)} anchor="start" color={tone.fault}>same boat, near: lost</Mark><Mark x={px(6.4)} y={py(17)} color={tone.sent}>needed</Mark><Mark x={px(0.1) + 4} y={py(4)} anchor="start">waves</Mark></>}</FigurePlot>;
}

function TwoPictures() {
  const scope = (x, title, own, other, buoy) => <g><Mark x={x} y={20}>{title}</Mark><circle cx={x} cy={112} r="78" fill={c.plot} stroke={tone.frame} strokeWidth="1.8" /><circle cx={x} cy={112} r="39" fill="none" stroke={c.grid} /><ShipTop x={x} y={122} s={0.85} />{own && <Arrow x1={x} y1={100} x2={x} y2={66} color={c.ink} width={2.6} />}<ShipTop x={x + 42} y={98} s={0.7} color={tone.echo} />{other && <Arrow x1={x + 42} y1={82} x2={x + 42} y2={48} color={tone.echo} width={2.6} />}<circle cx={x - 40} cy={102} r="5" fill={tone.truth} />{buoy && <Arrow x1={x - 40} y1={110} x2={x - 40} y2={144} color={tone.truth} width={2.6} />}</g>;
  return <>{scope(100, 'over the sea', true, true, false)}{scope(300, 'from the own ship', false, false, true)}<Mark x={132} y={214} anchor="end">other ship</Mark><ShipTop x={144} y={210} s={0.5} color={tone.echo} /><Mark x={258} y={214} anchor="end">buoy</Mark><circle cx={270} cy={209} r="5" fill={tone.truth} /></>;
}

function Beacons() {
  const scope = (x, title, mark) => <g><circle cx={x} cy={96} r="80" fill={c.plot} stroke={tone.frame} strokeWidth="1.8" /><circle cx={x} cy={96} r="40" fill="none" stroke={c.grid} /><circle cx={x} cy={96} r="4" fill={c.ink} />{mark}<Mark x={x} y={200}>{title}</Mark></g>; const p = (x, r, deg) => [x + r * Math.cos(radians(deg)), 96 - r * Math.sin(radians(deg))];
  return <>{scope(100, 'racon on a buoy', <g><Dots points={[p(100, 32, 35)]} r={4} />{[[39, 48], [56, 58], [66, 75]].map(([a, b]) => <Line key={a} d={path([p(100, a, 35), p(100, b, 35)])} color={tone.truth} width={5} />)}</g>)}{scope(300, 'SART in a lifeboat', <Dots points={Array.from({ length: 12 }, (_, k) => p(300, 20 + k * 5.1, 140))} r={1.9} color={tone.truth} />)}</>;
}

function TwoRamps() {
  const f = t => t; return <FigurePlot x={40} y={34} w={300} h={140} xDomain={[0, 12]} yDomain={[0, 11]} xTicks={[]} yTicks={[]} xLabel="Time" yLabel="Frequency">{(px, py) => <><Curve points={[[0, 0], [10, f(10)]]} px={px} py={py} tone={tone.sent} width={3} /><Curve points={[[1.8, 0], [11.8, 10]]} px={px} py={py} tone={tone.echo} dash="7 4" width={3} /><Span x1={px(8)} y1={py(8) + 3} x2={px(8)} y2={py(6.2) - 3} /><Mark x={px(8) + 10} y={py(6.2) + 22} anchor="start">beat</Mark><Span x1={px(3) + 3} y1={py(3)} x2={px(4.8) - 3} y2={py(3)} /><Mark x={px(5.1)} y={py(3) + 5} anchor="start">delay</Mark><Mark x={px(6.4)} y={py(8.9)} color={tone.sent}>sent</Mark><Mark x={px(11.4)} y={py(6.9)}>echo</Mark></>}</FigurePlot>;
}

function PhaseSteps() {
  return <>{[0, 1, 2, 3, 4].map(k => <g key={k}><Line d={`M${20 + k * 76} 62L${62 + k * 76} 26`} color={tone.sent} width={3} /><Dial x={42 + k * 76} y={108} r={28} deg={k * 40} /><Mark x={42 + k * 76} y={160}>{`${k * 40}°`}</Mark></g>)}<Mark x={14} y={18} anchor="start">chirps</Mark><Mark x={200} y={186}>the same step from chirp to chirp: steady speed</Mark></>;
}

function VirtualChannels() {
  const x = at => 40 + at * 29;
  return <><Mark x={14} y={22} anchor="start">3 transmitters</Mark>{[0, 4, 8].map((at, k) => <Element key={k} x={x(at)} y={58} color={tone.sent} />)}<Mark x={14} y={86} anchor="start">4 receivers</Mark>{[0, 1, 2, 3].map(at => <Element key={at} x={x(at)} y={122} color={tone.echo} />)}<Mark x={14} y={150} anchor="start">12 virtual antennas</Mark>{Array.from({ length: 12 }, (_, k) => <g key={k}><Element x={x(k)} y={186} color={tone.truth} /><Note x={x(k)} y={204}>{Math.floor(k / 4) + 1}</Note></g>)}<Note x={200} y={224}>number: which transmitter</Note></>;
}

function Tank() {
  return <><path d="M120 34H300V204H120Z" fill="none" stroke={tone.frame} strokeWidth="3" /><path d="M122 126Q212 122 298 126V202H122Z" fill={tone.truth} fillOpacity=".25" stroke={tone.truth} strokeWidth="2" /><rect x={188} y={26} width="28" height="14" fill={c.ink} /><path d="M202 40L180 124H224Z" fill={tone.sent} fillOpacity=".25" /><Line d="M278 34V202M290 34V202" width={1.6} />{Array.from({ length: 8 }, (_, k) => <Line key={k} d={`M278 ${50 + k * 19}h12`} width={1.6} />)}
    <Line d="M152 40V122M147 40H157M147 122H157" color={tone.echo} width={2} /><Mark x={146} y={86} anchor="end" color={tone.echo}>5 m</Mark><Line d="M104 34V204M98 34H110M98 204H110" color={c.ink} width={1.6} /><Mark x={92} y={122} anchor="end">10 m</Mark><Mark x={196} y={170}>level 5 m</Mark><Mark x={312} y={90} anchor="start">ladder</Mark><Mark x={234} y={24} anchor="start">sensor</Mark></>;
}

function DamagedSamples() {
  const wave = t => Math.sin(t * 0.42); const hit = t => t > 56 && t < 70; const row = (y, mode) => path(samples(t => y - (mode === 'cut' && hit(t) ? 0 : 13 * wave(t) + (mode === 'raw' && hit(t) ? 24 * Math.sin(t * 2.9) : 0)), 0, 120, 480).map(([t, v]) => [22 + t * 3, v]));
  return <><Mark x={14} y={20} anchor="start">received</Mark><Line d={row(64, 'raw')} color={tone.echo} width={2} /><rect x={190} y={32} width="42" height="64" fill={tone.fault} fillOpacity=".18" stroke={tone.fault} strokeWidth="1.6" /><Mark x={240} y={34} anchor="start" color={tone.fault}>another radar</Mark><Mark x={14} y={122} anchor="start">cleaned</Mark><Line d={row(146, 'cut')} color={tone.echo} width={2} /><rect x={190} y={128} width="42" height="36" fill="none" stroke={tone.truth} strokeWidth="1.8" strokeDasharray="4 3" /><Mark x={211} y={184} color={tone.truth}>cut and marked</Mark></>;
}

function LeaveChannel() {
  const x = t => 82 + t * 30; const pulses = [3, 3.35, 3.7, 8, 8.35, 8.7];
  return <><Mark x={70} y={51} anchor="end">channel 1</Mark><Mark x={70} y={117} anchor="end">channel 2</Mark><Line d={`M${x(0)} 66H${x(10)}M${x(0)} 132H${x(10)}`} width={1.4} /><Block x={x(0)} y={36} w={x(4) - x(0)} color={tone.truth} text="Wi-Fi" /><Block x={x(4.4)} y={102} w={x(10) - x(4.4)} color={tone.truth} text="Wi-Fi" />{pulses.map(t => <Line key={t} d={`M${x(t)} 66V28`} color={tone.sent} width={4} />)}<Mark x={x(3.35)} y={20} color={tone.sent}>radar pulses</Mark><Arrow x1={x(4.1)} y1={72} x2={x(4.6)} y2={96} color={c.ink} /><Mark x={x(4.8)} y={88} anchor="start">hears them, leaves</Mark><Mark x={x(5)} y={158}>Time</Mark></>;
}

function TurbineSpeeds() {
  const blade = v => 26 * Math.exp(-((v / 52) ** 4)) + 3; const spike = (v, at, w, h) => h * Math.exp(-(((v - at) / w) ** 2));
  return <FigurePlot x={44} y={34} w={334} h={146} xDomain={[-100, 100]} yDomain={[0, 85]} xTicks={[[-100, '−100'], [-50, '−50'], [0, '0'], [50, '50'], [100, '100']]} yTicks={[]} xLabel="Closing speed (m/s)" yLabel="Echo">{(px, py) => <><rect x={px(-7)} y={py(85)} width={px(7) - px(-7)} height={py(0) - py(85)} fill={tone.frame} fillOpacity=".25" /><Curve points={samples(v => blade(v) * (0.86 + 0.14 * Math.cos(v * 0.9)) + spike(v, 0, 2.6, 52), -100, 100, 500)} px={px} py={py} tone={tone.clutter} width={2.2} /><Curve points={samples(v => spike(v, 40, 3, 44), 28, 52, 80)} px={px} py={py} tone={tone.echo} width={2.8} /><Mark x={px(9)} y={py(75)} anchor="start">tower: filtered out</Mark><Mark x={px(42)} y={py(50)} anchor="start">aircraft</Mark><Mark x={px(-46)} y={py(37)}>blades: stay</Mark></>}</FigurePlot>;
}

function PeakAverage() {
  const x = v => 56 + v * 82; return <>{[0, 1, 2, 3].map(k => <rect key={k} x={x(k)} y={42} width="4.100" height="120" fill={tone.sent} stroke={tone.sent} strokeWidth="1.4" />)}<Guide d={`M56 42H${x(4)}`} color={tone.sent} /><rect x={56} y={156} width={x(4) - 56} height="6" fill={tone.echo} fillOpacity=".7" /><Line d={`M56 30V162H${x(4)}`} width={1.6} /><Mark x={48} y={47} anchor="end">100 W</Mark><Mark x={48} y={160} anchor="end">5 W</Mark><Mark x={x(1.55)} y={36} color={tone.sent}>peak</Mark><Mark x={x(1.55)} y={144} color={tone.echo}>average</Mark><Note x={x(2)} y={205}>silent for 95% of it</Note><Mark x={x(2)} y={186}>Time</Mark></>;
}

function Spreading() {
  return <><path d="M24 104L372 66V142Z" fill={tone.sent} fillOpacity=".1" stroke={tone.sent} strokeWidth="1.4" /><Element x={20} y={116} />{[[180, 1, '100 m'], [340, 2, '200 m']].map(([x, n, name]) => { const s = 34; return <g key={x}>{Array.from({ length: n * n }, (_, k) => <rect key={k} x={x - s * n / 2 + (k % n) * s} y={104 - s * n / 2 + Math.floor(k / n) * s} width={s} height={s} fill={tone.sent} fillOpacity={0.6 / (n * n)} stroke={tone.sent} strokeWidth="1.8" />)}<Mark x={x} y={212}>{name}</Mark></g>; })}<Mark x={180} y={160}>all on one square</Mark><Mark x={272} y={109} anchor="end">a quarter</Mark><Arrow x1={276} y1={104} x2={298} y2={92} color={c.ink} width={1.6} /></>;
}

function Downburst() {
  const down = [-14, 0, 14]; return <><Cloud x={210} y={42} s={1.5} drops={0} />{down.map(d => <Arrow key={d} x1={210 + d} y1={66} x2={210 + d} y2={112} color={tone.truth} width={3} />)}<Line d="M10 176H392" width={1.8} /><Arrow x1={190} y1={148} x2={112} y2={148} color={tone.echo} width={4} head={10} /><Arrow x1={230} y1={148} x2={308} y2={148} color={tone.fault} width={4} head={10} /><Dish x={26} y={176} s={0.85} /><Guide d="M40 146H100" color={tone.sent} width={2} /><Mark x={144} y={134}>closing</Mark><Mark x={272} y={134}>going away</Mark><g transform="translate(720 0) scale(-1 1)"><Plane x={360} y={104} s={0.8} /></g><Arrow x1={334} y1={106} x2={306} y2={112} color={tone.frame} width={2} /><Mark x={206} y={200}>the wind changes over a few kilometres</Mark></>;
}

function TwoReports() {
  return <><rect x={12} y={78} width="376" height="44" fill={tone.frame} fillOpacity=".25" stroke={tone.frame} strokeWidth="1.6" /><Guide d="M22 100H378" color={c.ink} dash="14 10" width={2} /><path d="M256 122V190H296V122" fill={tone.frame} fillOpacity=".25" stroke={tone.frame} strokeWidth="1.6" /><ellipse cx={150} cy={100} rx="17" ry="11" fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="2" /><rect x={162} y={88} width="16" height="16" fill="none" stroke={tone.truth} strokeWidth="2.8" /><Mark x={128} y={48}>radar echo</Mark><Guide d="M132 54L146 86" color={tone.echo} /><Mark x={252} y={48} color={tone.truth}>report: “flight 12”</Mark><Guide d="M212 54L180 86" color={tone.truth} /><ellipse cx={276} cy={158} rx="11" ry="8" fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="2" /><Mark x={246} y={158} anchor="end">echo without a report:</Mark><Mark x={246} y={176} anchor="end">a vehicle?</Mark></>;
}

function Birds() {
  const bird = (x, y, k) => <path key={k} d={`M${x} ${y}q7 -9 13 0q7 -9 13 0`} fill="none" stroke={tone.frame} strokeWidth="2.4" strokeLinecap="round" />;
  return <><Mark x={100} y={20}>on the radar</Mark><Mark x={300} y={20}>on the field</Mark><Panel x={12} y={32} w={176} h={130} />{[[62, 74], [96, 96], [118, 70], [86, 122], [136, 110]].map(([x, y], k) => <ellipse key={k} cx={x} cy={y} rx={9 + (k % 3) * 2} ry={6} fill={tone.echo} fillOpacity=".6" />)}<Mark x={100} y={150}>a moving group</Mark><Panel x={212} y={32} w={176} h={130} />{[[232, 80], [262, 64], [296, 86], [330, 70], [272, 104]].map(([x, y], k) => bird(x, y, k))}<Person x={362} ground={150} scale={0.75} /><Mark x={284} y={150}>40 gulls, 6:15</Mark></>;
}

function TakeAway() {
  const { offset, own, other } = twoShips; const relative = other.map((v, k) => v - own[k]);
  const arrow = ([x, y], [dx, dy], color, width) => { const gap = 12 / Math.hypot(dx, dy); return <Arrow x1={x + dx * gap} y1={y + dy * gap} x2={x + dx} y2={y + dy} color={color} width={width} />; };
  const [left, right] = [[44, 184], [256, 184]]; const beside = ([x, y]) => [x + offset[0], y + offset[1]]; const [there, here] = [beside(left), beside(right)];
  return <>{arrow(left, own, c.ink, 3)}<ShipTop x={left[0]} y={left[1]} s={0.8} /><Mark x={left[0] + 14} y={left[1] + 8} anchor="start">own ship</Mark>{arrow(there, other, tone.echo, 3)}<ShipTop x={there[0]} y={there[1]} s={0.8} heading={-45} color={tone.echo} /><Mark x={there[0]} y={there[1] + 30}>other ship</Mark>
    <Mark x={310} y={28}>as seen from</Mark><Mark x={310} y={45}>the own ship</Mark>{arrow(here, relative, tone.truth, 3.6)}<ShipTop x={here[0]} y={here[1]} s={0.8} heading={-45} color={tone.echo} /><ShipTop x={right[0]} y={right[1]} s={0.8} /><Mark x={318} y={140} anchor="end" color={tone.truth}>relative</Mark></>;
}

function ClosestPoint() {
  const x = v => 62 + v * 92; const y = v => 176 - v * 96;
  return <><Line d={`M${x(-0.4)} ${y(0)}H${x(3.4)}M${x(0)} ${y(-0.2)}V${y(1.5)}`} width={1.2} color={c.grid} /><ShipTop x={x(0)} y={y(0)} s={0.9} heading={90} /><Guide d={`M${x(3)} ${y(1)}H${x(-0.4)}`} color={tone.truth} width={2.2} dash="7 5" /><Dots points={[[x(3), y(1)]]} r={7} /><Arrow x1={x(3) - 9} y1={y(1)} x2={x(2.1)} y2={y(1)} color={tone.echo} width={3.6} /><Mark x={x(2.55)} y={y(1) - 12}>6 kt</Mark><Mark x={x(3)} y={y(1) + 26}>now</Mark><Line d={`M${x(0)} ${y(0) - 14}V${y(1)}`} color={tone.fault} width={3} /><circle cx={x(0)} cy={y(1)} r="6" fill={c.plot} stroke={tone.truth} strokeWidth="2.4" /><Mark x={x(0) + 10} y={y(0.5)} anchor="start" color={tone.fault}>CPA 1 NM</Mark><Mark x={x(0) + 2} y={y(1) - 16}>in 30 min</Mark><Mark x={x(1.7)} y={y(0) + 20}>3 NM ahead</Mark><Mark x={x(3) + 9} y={y(0.36)} anchor="start">1 NM</Mark><Guide d={`M${x(3)} ${y(0)}V${y(0.66)}`} /></>;
}

function LostBoat() {
  const scope = (x, title, strong) => <g><Mark x={x} y={20}>{title}</Mark><circle cx={x} cy={110} r="78" fill={c.plot} stroke={tone.frame} strokeWidth="1.8" /><circle cx={x} cy={110} r="4" fill={c.ink} />{spread(strong ? 10 : 90, 3).map((v, k) => { const r = 8 + 40 * spread(90, 5)[k] ** 0.8; const a = v * 2 * Math.PI; return <circle key={k} cx={x + r * Math.cos(a)} cy={110 + r * Math.sin(a)} r="2" fill={tone.clutter} />; })}<circle cx={x + 28} cy={88} r="6.500" fill={strong ? 'none' : tone.echo} stroke={strong ? tone.fault : tone.echo} strokeWidth="2.200" strokeDasharray={strong ? '3 3' : undefined} /><circle cx={x - 52} cy={72} r="7" fill={tone.echo} /></g>;
  return <>{scope(100, 'control low', false)}{scope(300, 'control high', true)}<Mark x={140} y={84} anchor="start">boat</Mark><Mark x={338} y={84} anchor="start" color={tone.fault}>gone</Mark><Mark x={100} y={210}>hard to read</Mark><Mark x={300} y={210}>clean, but not complete</Mark></>;
}

function TakingTurns() {
  const x = k => 56 + k * 54; return <>{Array.from({ length: 6 }, (_, k) => <g key={k}><Line d={`M${x(k)} ${k % 2 ? 126 : 72}l42 -34`} color={k % 2 ? tone.truth : tone.sent} width={3.4} dash={k % 2 ? '6 4' : undefined} /></g>)}<Mark x={44} y={62} anchor="end">T1</Mark><Mark x={44} y={116} anchor="end">T2</Mark><Line d={`M${x(0)} 142H${x(6)}`} width={1.4} /><Line d={`M${x(0)} 156H${x(1)}M${x(0)} 151V161M${x(1)} 151V161`} color={c.ink} width={1.6} /><Mark x={x(0.5)} y={178}>one slot</Mark><Line d={`M${x(2)} 156H${x(4)}M${x(2)} 151V161M${x(4)} 151V161`} color={c.ink} width={1.6} /><Mark x={x(3)} y={178}>until T1 sends again</Mark></>;
}

function MotionStep() {
  const phases = channelPhases({ velocity: 5, slot: 50 }); return <FigurePlot x={52} y={34} w={326} h={136} xDomain={[0.5, 8.5]} yDomain={[-10, 70]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[[0, '0°'], [47, '47°']]} xLabel="Virtual antenna" yLabel="Phase">{(px, py) => <><Curve points={[[1, 0], [8, 0]]} px={px} py={py} tone={tone.truth} dash="6 4" width={2} /><Dots points={phases.slice(0, 4).map((v, k) => [px(k + 1), py(v)])} color={tone.sent} r={6} /><Dots points={phases.slice(4).map((v, k) => [px(k + 5), py(v)])} color={tone.fault} r={6} /><Mark x={px(2.5)} y={py(14)} color={tone.sent}>transmitter 1</Mark><Mark x={px(6.5)} y={py(58)} color={tone.fault}>transmitter 2, later</Mark><Mark x={px(6.5)} y={py(8)} color={tone.truth}>if the car stood still</Mark></>}</FigurePlot>;
}

function Ghost() {
  return <><Line d="M22 92H384" color={tone.frame} width={6} /><Mark x={56} y={80}>guard rail</Mark><CarTop x={50} y={156} heading={90} /><CarTop x={310} y={156} heading={90} color={tone.echo} /><CarTop x={310} y={28} heading={90} color={tone.fault} /><Arrow x1={72} y1={160} x2={288} y2={160} color={tone.sent} width={2.6} /><Line d="M72 150L188 95" color={tone.fault} width={2.4} /><Arrow x1={188} y1={95} x2={292} y2={146} color={tone.fault} width={2.4} /><Guide d="M188 95L290 38" color={tone.fault} width={2} /><Mark x={180} y={182}>direct path</Mark><Mark x={188} y={134} color={tone.fault}>path by the rail</Mark><Mark x={310} y={188}>real car</Mark><Mark x={276} y={24} anchor="end" color={tone.fault}>ghost</Mark></>;
}

function SharedTime() {
  return <><Mark x={14} y={22} anchor="start">as measured</Mark><Line d="M14 76H386" width={1.6} /><Car x={150} y={76} s={0.9} color={tone.echo} /><Car x={246} y={76} s={0.9} color={tone.truth} /><Mark x={150} y={44}>radar, 0 ms</Mark><Mark x={262} y={44} color={tone.truth}>camera, 40 ms</Mark><Mark x={14} y={116} anchor="start">moved to one time</Mark><Line d="M14 170H386" width={1.6} /><Guide d="M150 156V130H243" color={tone.echo} width={2} /><Arrow x1={243} y1={130} x2={243} y2={146} color={tone.echo} width={2.4} head={6} /><Car x={243} y={170} s={0.9} color={tone.echo} /><Car x={248} y={170} s={0.9} color={tone.truth} /><Mark x={288} y={156} anchor="start">they agree</Mark></>;
}

function SmallMotion() {
  return <><Panel x={14} y={72} w={26} h={46} color={c.ink} /><Mark x={27} y={140}>sensor</Mark> <path d="M228 34Q190 40 186 96Q190 152 224 164H262V34Z" fill={tone.echo} fillOpacity=".25" stroke={tone.echo} strokeWidth="2.2" /><path d="M218 34Q180 40 176 96Q180 152 214 164" fill="none" stroke={tone.echo} strokeWidth="2.2" strokeDasharray="5 4" /><Arrow x1={46} y1={86} x2={174} y2={86} color={tone.sent} width={2.4} /><Arrow x1={174} y1={106} x2={46} y2={106} color={tone.echo} width={2.4} /><Mark x={108} y={72}>0.5 mm less</Mark><Mark x={108} y={128}>0.5 mm less</Mark><Dial x={330} y={78} r={34} deg={0} color={tone.truth} /><Dial x={330} y={78} r={34} deg={72} /><AngleArc cx={330} cy={78} r={18} startDeg={-72} endDeg={0} color={c.ink} /><Mark x={330} y={136}>phase: 72°</Mark><Note x={330} y={155}>for a 5 mm wave</Note><Mark x={230} y={186}>chest</Mark></>;
}

function BreathOrFan() {
  const curve = (y, f) => path(samples(t => y - f(t), 0, 12, 500).map(([t, v]) => [110 + t * 23, v]));
  return <>{[[46, 'breathing', t => 20 * Math.sin(2 * Math.PI * t / 4), tone.echo], [106, 'slow fan', t => 14 * Math.sin(2 * Math.PI * t / 3.1), tone.fault], [166, 'empty room', t => 2.2 * Math.sin(t * 9) * Math.cos(t * 2.3), tone.clutter]].map(([y, name, f, color]) => <g key={name}><Mark x={100} y={y + 5} anchor="end">{name}</Mark><Line d={curve(y, f)} color={color} width={2.4} /></g>)}<Line d="M110 194H386" width={1.4} />{[0, 4, 8, 12].map(s => <Mark key={s} x={110 + s * 23 - (s === 12 ? 4 : 0)} y={212}>{s}</Mark>)}<Mark x={248} y={230}>Time (s)</Mark></>;
}

function LessData() {
  return <><Panel x={12} y={34} w={262} h={112} color={tone.frame} /><Mark x={143} y={24}>inside the sensor</Mark><Panel x={24} y={56} w={108} h={56} color={tone.echo} /><Line d={path(samples(t => 84 - 13 * Math.sin(t) * (0.7 + 0.3 * Math.sin(t * 0.31)), 0, 26, 120).map(([t, v]) => [30 + t * 3.7, v]))} color={tone.echo} width={2} /><Mark x={78} y={132}>detailed signal</Mark><Arrow x1={138} y1={84} x2={168} y2={84} color={tone.frame} /><Panel x={174} y={56} w={88} h={56} color={tone.truth} /><Mark x={218} y={80}>somebody</Mark><Mark x={218} y={97}>there?</Mark><Arrow x1={280} y1={84} x2={318} y2={84} color={tone.truth} width={3} /><Mark x={354} y={80}>“yes”</Mark><Note x={354} y={100}>leaves</Note><Mark x={143} y={172}>the detailed signal is deleted here</Mark></>;
}

export default {
  'traffic-echo-or-reply': [190, EchoOrReply],
  'traffic-predicted-symbol': [156, PredictedSymbol],
  'traffic-whose-motion': [166, WhoseMotion],
  'atc-primary-echo': [180, PrimaryEcho],
  'atc-question-and-reply': [162, QuestionReply],
  'atc-overlapping-replies': [196, OverlappingReplies],
  'atc-own-report': [216, OwnReport],
  'atc-fused-track': [192, FusedTrack],
  'marine-two-bands': [240, TwoBands],
  'marine-horizon': [206, Horizon],
  'marine-near-gain': [230, NearGain],
  'marine-two-pictures': [226, TwoPictures],
  'marine-beacons': [212, Beacons],
  'auto-two-ramps': [216, TwoRamps],
  'auto-phase-steps': [196, PhaseSteps],
  'auto-virtual-channels': [234, VirtualChannels],
  'auto-tank': [216, Tank],
  'auto-damaged-samples': [196, DamagedSamples],
  'share-leave-channel': [168, LeaveChannel],
  'share-turbine-speeds': [230, TurbineSpeeds],
  'share-peak-average': [214, PeakAverage],
  'share-spreading': [222, Spreading],
  'airport-downburst': [210, Downburst],
  'airport-two-reports': [200, TwoReports],
  'airport-birds': [172, Birds],
  'arpa-take-away-own-motion': [208, TakeAway],
  'arpa-closest-point': [206, ClosestPoint],
  'arpa-lost-boat': [220, LostBoat],
  'cars-taking-turns': [188, TakingTurns],
  'cars-motion-step': [218, MotionStep],
  'cars-ghost': [200, Ghost],
  'cars-shared-time': [184, SharedTime],
  'presence-small-motion': [196, SmallMotion],
  'presence-breath-or-fan': [238, BreathOrFan],
  'presence-less-data': [184, LessData],
};
