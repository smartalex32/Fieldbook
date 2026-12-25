import React from 'react';
import { beamHeight, clearRangeKm, nyquist, rainFrom, seaBragg, sideView } from '../labs/applications/weather-models.js';
import { AngleArc, Arrow, c, Cloud, Cross, Curve, Dish, Dots, FigurePlot, Fronts, Guide, Label, Land, Line, Mark, Note, Plane, radians, samples, Satellite, Span, spread, tone, Water } from './parts-b.jsx';

const Panel = ({ x, y, w, h, color = tone.frame, dash }) => <rect x={x} y={y} width={w} height={h} rx="6" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.8" strokeDasharray={dash} />;
const Ell = ({ x, y, rx, ry, turn = 0, color = tone.echo, fill = 0.3, dash }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${turn} ${x} ${y})`} fill={color} fillOpacity={fill} stroke={color} strokeWidth="1.8" strokeDasharray={dash} />;
const seaLine = (x, w, y, h, cycles, shift = 0) => 'M' + samples(t => y - h * Math.sin(2 * Math.PI * (cycles * t) + shift), 0, 1, 90).map(([t, v]) => `${(x + t * w).toFixed(1)} ${v.toFixed(1)}`).join('L');

function EchoVolume() {
  const drops = spread(46, 4); const more = spread(46, 9);
  return <><Dish x={26} y={174} s={1} /><path d="M36 138L372 54V162Z" fill={tone.sent} fillOpacity=".1" /><Guide d="M36 138L372 54M36 138L372 162" color={tone.sent} />
    <path d="M250 85Q262 118 250 153L306 158Q320 116 306 70Z" fill={tone.echo} fillOpacity=".18" stroke={tone.echo} strokeWidth="2.2" />{drops.map((v, k) => { const x = 150 + v * 206; const half = (x - 36) * 0.15; const y = 138 - (x - 36) * 0.09 + (more[k] - 0.5) * 2 * half; if (x >= 306 && x < 316) return null; const inside = x > 256 && x < 306; return <circle key={k} cx={x} cy={y} r={inside ? 3 : 2} fill={inside ? tone.echo : tone.clutter} fillOpacity={inside ? 1 : 0.55} />; })}
    <Mark x={280} y={34}>one patch on the map</Mark><Guide d="M280 40V70" /><Line d="M250 178H306M250 173V183M306 173V183" color={c.ink} width={1.6} /><Note x={278} y={200}>one listening interval</Note><Note x={120} y={168}>beam</Note></>;
}

function BrightOrFast() {
  const patch = (x, title, n, bright, speed, size) => <g><Mark x={x} y={20}>{title}</Mark><Ell x={x} y={74} rx={56} ry={36} fill={bright} />{spread(n, 3).map((v, k) => <circle key={k} cx={x - 40 + v * 80} cy={54 + spread(n, 8)[k] * 40} r={size} fill={tone.echo} />)}<Arrow x1={x - speed * 1.6} y1={130} x2={x + speed * 1.6} y2={130} color={c.ink} width={3} /><Mark x={x} y={156}>{`${speed} m/s`}</Mark></g>;
  return <>{patch(104, 'heavy rain, slow air', 34, 0.45, 5, 3.4)}{patch(296, 'light rain, fast air', 9, 0.12, 25, 2.4)}<Note x={104} y={178}>bright</Note><Note x={296} y={178}>faint</Note></>;
}

function WavesOnCurrent() {
  return <><path d={seaLine(12, 376, 74, 11, 7) + 'V120H12Z'} fill={tone.truth} fillOpacity=".12" /><Line d={seaLine(12, 376, 74, 11, 7)} color={tone.truth} width={2.6} /><Arrow x1={150} y1={46} x2={250} y2={46} color={tone.echo} width={2.8} /><Mark x={200} y={34}>waves through the water</Mark><Arrow x1={175} y1={106} x2={200} y2={106} color={tone.truth} width={2.8} /><Mark x={136} y={111}>current</Mark>
    <Line d="M100 158H300" color={tone.echo} width={9} /><Line d="M300 158H350" color={tone.truth} width={9} /><Mark x={196} y={146}>waves through the water</Mark><Mark x={325} y={146}>current</Mark><Note x={225} y={193}>what the radar measures</Note><Line d="M100 168V174H350V168" width={1.4} /></>;
}

function WhatEachMeasures() {
  const pulse = (x, w, cycles, h) => 'M' + samples(t => 162 - h * Math.sin(Math.PI * t) * Math.sin(2 * Math.PI * cycles * t), 0, 1, 120).map(([t, v]) => `${(x + t * w).toFixed(1)} ${v.toFixed(1)}`).join('L');
  return <><Dish x={34} y={108} s={0.9} tilt={14} /><Line d="M10 110H390" width={1.4} /><Guide d="M46 73L222 38" color={tone.sent} width={2} /><Guide d="M46 73H128" color={tone.clutter} /><AngleArc cx={46} cy={73} r={66} startDeg={-11.2} endDeg={0} color={c.ink} /><Mark x={120} y={96}>direction: where</Mark>
    <Ell x={252} y={38} rx={24} ry={15} /><Arrow x1={252} y1={38} x2={288} y2={38} color={tone.echo} width={2.4} /><Arrow x1={252} y1={38} x2={252} y2={11} color={tone.echo} width={2.4} /><Mark x={296} y={34} anchor="start">polarization:</Mark><Mark x={296} y={51} anchor="start">shape</Mark>
    <Line d="M20 162H390" width={1.2} color={tone.clutter} /><Line d={pulse(34, 60, 4, 24)} color={tone.sent} width={2.2} /><Line d={pulse(258, 60, 6, 11)} color={tone.echo} width={2.2} /><Mark x={20} y={134} anchor="start">sent</Mark><Mark x={228} y={134}>echo</Mark>
    <Line d="M328 151V173M323 151H333M323 173H333" color={c.ink} width={1.6} /><Mark x={328} y={134}>strength: how much</Mark><Span x1={64} y1={196} x2={286} y2={196} /><Mark x={150} y={216}>delay: distance</Mark><Mark x={310} y={216}>Doppler shift: speed</Mark></>;
}

function PointAndVolume() {
  const beam = (y, rain) => <g><path d={`M20 ${y}L380 ${y - 40}V${y + 40}Z`} fill={tone.sent} fillOpacity=".09" stroke={tone.sent} strokeWidth="1.4" />{[[150, 14.4], [280, 28.9]].map(([x, half]) => rain ? <g key={x}><path d={`M${x} ${y - half}H${x + 26}V${y + half}H${x}Z`} fill={tone.echo} fillOpacity=".2" stroke={tone.echo} strokeWidth="1.8" />{Array.from({ length: x === 150 ? 6 : 24 }, (_, k) => { const col = x === 150 ? 2 : 3; const lines = x === 150 ? 3 : 8; return <circle key={k} cx={x + 5 + (k % col) * (16 / (col - 1))} cy={y - half + 5 + Math.floor(k / col) * ((2 * half - 10) / (lines - 1))} r="2" fill={tone.echo} />; })}</g> : <g key={x}><Plane x={x + 10} y={y} s={0.6} color={tone.echo} /></g>)}</g>;
  return <>{beam(58, false)}{beam(158, true)}<Mark x={14} y={22} anchor="start">one aircraft</Mark><Mark x={14} y={122} anchor="start">rain</Mark><Note x={163} y={218}>distance R</Note><Note x={293} y={218}>distance 2R</Note></>;
}

function FrequencyScale() {
  const x = mhz => 28 + (Math.log10(mhz) - 1) * 86; const uses = [[12, 'sea currents', 40], [400, 'buried pipes', 40], [1300, 'forests', 66], [2800, 'rain', 40], [9400, 'ships', 66], [77000, 'cars', 66], [94000, 'cloud', 40]];
  return <><Line d={`M${x(10)} 112H${x(100000)}`} width={2} />{[[10, '10 MHz'], [100, '100 MHz'], [1000, '1 GHz'], [10000, '10 GHz'], [100000, '100 GHz']].map(([v, t]) => <g key={v}><Line d={`M${x(v)} 106V118`} /><Mark x={Math.min(362, Math.max(36, x(v)))} y={136}>{t}</Mark></g>)}
    {uses.map(([v, name, y]) => { const at = v > 90000 ? 368 : v > 70000 ? 343 : v < 20 ? 50 : x(v); return <g key={name}><Guide d={`M${x(v)} ${y + 6}V106`} /><Dots points={[[x(v), 112]]} r={5} /><Mark x={at} y={y}>{name}</Mark></g>; })}
    <Arrow x1={190} y1={166} x2={60} y2={166} color={tone.truth} width={2.4} /><Arrow x1={210} y1={166} x2={340} y2={166} color={tone.truth} width={2.4} /><Note x={110} y={188}>passes through more</Note><Note x={296} y={188}>narrow beam, small antenna</Note></>;
}

function ThreeSensors() {
  const row = (y, name, color) => <Mark x={12} y={y + 5} anchor="start" color={color}>{name}</Mark>;
  return <><rect x={150} y={20} width="96" height="90" rx="20" fill={tone.clutter} fillOpacity=".25" stroke={tone.clutter} strokeWidth="1.6" strokeDasharray="4 4" /><Mark x={198} y={14}>fog</Mark><Mark x={342} y={14}>object</Mark><rect x={336} y={24} width="14" height="82" fill={tone.frame} />
    {row(42, 'radar', tone.sent)}<Arrow x1={62} y1={42} x2={330} y2={42} color={tone.sent} width={3} />{row(88, 'lidar', tone.echo)}<Arrow x1={62} y1={88} x2={196} y2={88} color={tone.echo} width={3} /><Cross x={210} y={88} size={7} />
    <Water x={56} y={132} w={330} h={66} />{row(156, 'radar', tone.sent)}<Arrow x1={62} y1={154} x2={92} y2={154} color={tone.sent} width={3} /><Cross x={106} y={154} size={7} />{row(184, 'sonar', tone.truth)}<Arrow x1={62} y1={182} x2={330} y2={182} color={tone.truth} width={3} /><rect x={336} y={144} width="14" height="48" fill={tone.frame} /><Mark x={240} y={156}>sea water</Mark></>;
}

function MeasuredInferred() {
  const card = (x, w, color, a, b, dash) => <g><Panel x={x} y={42} w={w} h={64} color={color} dash={dash} /><Note x={x + w / 2} y={66}>{a}</Note><Mark x={x + w / 2} y={90}>{b}</Mark></g>;
  return <>{card(10, 104, tone.echo, 'measured', '40 dBZ')}{card(142, 116, tone.truth, 'assumed', 'typical drops', '6 4')}{card(286, 104, tone.echo, 'inferred', '11.5 mm/h', '6 4')}<Label x={128} y={82} size={20}>+</Label><Arrow x1={261} y1={74} x2={282} y2={74} color={tone.frame} /><path d="M330 142h18l-3 30h-12Z" fill={tone.truth} fillOpacity=".25" stroke={tone.truth} strokeWidth="1.8" /><Arrow x1={338} y1={136} x2={338} y2={112} color={tone.truth} /><Mark x={318} y={162} anchor="end">a rain gauge checks it</Mark></>;
}

function DropSize() {
  return <><circle cx={84} cy={86} r="15" fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="2" /><Mark x={84} y={150}>1 drop of 2 mm</Mark><Label x={174} y={94} size={26}>=</Label>{Array.from({ length: 64 }, (_, k) => <circle key={k} cx={226 + (k % 8) * 20} cy={18 + Math.floor(k / 8) * 18} r="7.500" fill={tone.echo} fillOpacity=".3" stroke={tone.echo} strokeWidth="1.2" />)}<Mark x={296} y={172}>64 drops of 1 mm</Mark><Note x={84} y={170}>same echo</Note><Note x={296} y={191}>same echo, 8 times the water</Note></>;
}

function SpeedOrDistance() {
  return <FigurePlot x={58} y={34} w={318} h={160} xDomain={[60, 300]} yDomain={[0, 50]} xTicks={[100, 150, 200, 250, 300]} yTicks={[0, 25, 50]} xLabel="Greatest clear range (km)" yLabel="Greatest clear speed (m/s)">{(px, py) => <>
    <Curve points={samples(km => nyquist(3e5 / (2 * km)), 82, 300)} px={px} py={py} tone={tone.truth} width={2.8} />{[[500, '500 pulses/s'], [1000, '1,000 pulses/s'], [1500, '1,500 pulses/s']].map(([prf, name]) => <g key={prf}><Dots points={[[px(clearRangeKm(prf)), py(nyquist(prf))]]} color={tone.truth} r={5.5} /><Mark x={px(clearRangeKm(prf)) + (prf === 500 ? 2 : 11)} y={py(nyquist(prf)) - (prf === 500 ? 26 : 4)} anchor={prf === 500 ? 'end' : 'start'}>{name}</Mark></g>)}</>}</FigurePlot>;
}

function DropShapes() {
  const item = (x, name, shape, h, v, note) => <g><Mark x={x} y={20}>{name}</Mark>{shape}<Arrow x1={x - h} y1={126} x2={x + h} y2={126} color={tone.echo} width={2.8} /><Arrow x1={x} y1={174 + v} x2={x} y2={174 - v} color={tone.truth} width={2.8} /><Mark x={x} y={230}>{note}</Mark></g>;
  return <>{item(70, 'small drop', <circle cx={70} cy={68} r="14" fill={tone.echo} fillOpacity=".35" stroke={tone.echo} strokeWidth="2" />, 20, 20, 'equal')}{item(200, 'large drop', <Ell x={200} y={68} rx={34} ry={22} />, 40, 24, 'flat: above 0 dB')}{item(330, 'tumbling hail', <g>{[0, 60, 120].map(t => <Ell key={t} x={330} y={68} rx={30} ry={20} turn={t} fill={0.08} dash="4 3" />)}</g>, 34, 34, 'near 0 dB')}</>;
}

function BeamOverSnow() {
  const x = km => 34 + km * 1.62; const y = sideView;
  const ground = samples(km => km, 0, 210, 40).map(([km]) => [x(km), y(km, 0)]); const beam = off => samples(km => km, 0, 210, 40).map(([km]) => `${x(km).toFixed(1)} ${y(km, beamHeight(km, 0.5 + off)).toFixed(1)}`);
  return <><path d={'M' + [...beam(0.45), ...beam(-0.45).reverse()].join('L') + 'Z'} fill={tone.sent} fillOpacity=".14" /><Line d={'M' + beam(0).join('L')} color={tone.sent} width={2.2} /><Land points={ground} base={212} /><Dish x={34} y={151} s={0.8} />
    <Ell x={x(182)} y={y(182, 1.1)} rx={26} ry={13} color={tone.echo} />{[-14, 0, 14].map(d => <path key={d} d={`M${x(182) + d} ${y(182, 0.4)}l-2 6`} stroke={tone.echo} strokeWidth="2" />)}<Mark x={x(182) - 34} y={y(182, 1.1) - 6} anchor="end">snow cloud</Mark><Span x1={x(200)} y1={y(200, 0) - 2} x2={x(200)} y2={y(200, beamHeight(200, 0.5)) + 2} /><Mark x={394} y={62} anchor="end">4 km up at 200 km</Mark><Mark x={116} y={106} color={tone.sent}>lowest beam</Mark></>;
}

function FalseRain() {
  const cell = (x, y, name, art) => <g><Panel x={x} y={y} w={182} h={88} />{art}<Note x={x + 91} y={y + 80}>{name}</Note></g>;
  return <>{cell(10, 10, 'hills', <Land points={[[20, 72], [58, 42], [84, 56], [122, 28], [180, 72]]} base={74} />)}{cell(208, 10, 'wind turbines', <g fill="none" stroke={tone.frame} strokeWidth="2.6">{[256, 328].map(x => <path key={x} d={`M${x} 72V44M${x} 44V22M${x} 44L${x + 19} 55M${x} 44L${x - 19} 55`} />)}</g>)}
    {cell(10, 108, 'birds and insects', <g fill="none" stroke={tone.frame} strokeWidth="2.4" strokeLinecap="round">{[[46, 134], [82, 150], [104, 128], [142, 144]].map(([x, y]) => <path key={x} d={`M${x} ${y}q7 -9 13 0q7 -9 13 0`} />)}</g>)}
    {cell(208, 108, 'a beam bent to the ground', <g><Line d="M218 170H380" /><Line d="M222 160Q290 116 352 168" color={tone.sent} width={2.6} /><path d="M352 170l-10 -7l11 -5Z" fill={tone.sent} /></g>)}</>;
}

function HalfWave() {
  const xs = [150, 210, 270, 330];
  return <><Fronts x={18} y={76} count={3} from={12} step={8} />{xs.map(x => <rect key={x} x={x - 4} y={30} width="8" height="92" rx="4" fill={tone.echo} fillOpacity=".4" stroke={tone.echo} strokeWidth="1.4" />)}<Line d={seaLine(56, 94, 76, 13, 0.783)} color={tone.sent} width={2} /><Line d={seaLine(150, 180, 76, 13, 1.5, 2 * Math.PI * 0.783)} color={tone.sent} width={2} />
    <Line d="M210 136H270M210 131V141M270 131V141" color={c.ink} width={1.6} /><Mark x={240} y={156}>half a wavelength</Mark>{[0, 1, 2, 3].map(k => <Arrow key={k} x1={xs[k] - 10} y1={24} x2={xs[k] - 46} y2={24} color={tone.echo} width={2.4} />)}<Mark x={54} y={29}>echoes in step</Mark></>;
}

function ThreeBeams() {
  const top = [200, 158]; const p = (deg, r) => [top[0] + r * Math.sin(radians(deg)), top[1] - r * Math.cos(radians(deg))];
  return <><Line d="M10 160H390" width={1.8} /><rect x={182} y={150} width="36" height="10" fill={tone.frame} />{[-15, 0, 15].map(deg => <g key={deg}><path d={`M${top}L${p(deg - 2.4, 142)}L${p(deg + 2.4, 142)}Z`} fill={tone.sent} fillOpacity=".3" /></g>)}
    <Arrow x1={52} y1={56} x2={128} y2={56} color={tone.truth} width={3.4} /><Mark x={88} y={44}>wind</Mark><Arrow x1={p(15, 88)[0]} y1={p(15, 88)[1]} x2={p(15, 110)[0]} y2={p(15, 110)[1]} color={tone.echo} width={3.6} /><Mark x={246} y={66} anchor="start">away: 2.0 m/s</Mark><Arrow x1={200} y1={72} x2={200} y2={60} color={tone.echo} width={3.6} head={8} /><Mark x={200} y={12}>0.2 m/s</Mark><Arrow x1={p(-15, 110)[0]} y1={p(-15, 110)[1]} x2={p(-15, 92)[0]} y2={p(-15, 92)[1]} color={tone.echo} width={3.6} /><Mark x={148} y={86} anchor="end">closer: 1.6 m/s</Mark>
    <AngleArc cx={200} cy={158} r={62} startDeg={-90} endDeg={-75} color={c.ink} /><Mark x={222} y={114} anchor="start">15°</Mark></>;
}

function SoundLadder() {
  return <><Line d="M10 176H390" width={1.8} /><path d="M150 176V165H166V176ZM150 165L139 152H177L166 165Z" fill={tone.frame} fillOpacity=".3" stroke={tone.frame} strokeWidth="1.8" /><Mark x={148} y={196}>loudspeaker</Mark><rect x={216} y={166} width="44" height="10" fill={tone.frame} /><Mark x={238} y={196}>radar</Mark>
    {Array.from({ length: 7 }, (_, k) => <path key={k} d={`M120 ${142 - k * 18}Q200 ${128 - k * 18} 280 ${142 - k * 18}`} fill="none" stroke={tone.truth} strokeWidth="3" strokeOpacity={0.9 - k * 0.08} />)}<Mark x={200} y={16}>crests of sound</Mark><Arrow x1={230} y1={162} x2={230} y2={84} color={tone.sent} width={2.6} /><Arrow x1={247} y1={84} x2={247} y2={162} color={tone.echo} width={2.6} />
    <Line d="M104 52V70M99 52H109M99 70H109" color={c.ink} width={1.6} /><Mark x={94} y={58} anchor="end">half a</Mark><Mark x={94} y={74} anchor="end">radio wave</Mark><Arrow x1={352} y1={120} x2={352} y2={62} color={tone.truth} width={3} /><Note x={352} y={48}>faster if warm</Note></>;
}

function RoughSea() {
  const side = (x, rough) => <g><Satellite x={x + 26} y={24} s={0.6} /><path d={(rough ? seaLine(x, 176, 130, 5, 16) : `M${x} 130H${x + 176}`) + `V160H${x}Z`} fill={tone.truth} fillOpacity=".15" /><Line d={rough ? seaLine(x, 176, 130, 5, 16) : `M${x} 130H${x + 176}`} color={tone.truth} /><Arrow x1={x + 36} y1={38} x2={x + 92} y2={120} color={tone.sent} width={2.6} />{rough ? <><Arrow x1={x + 82} y1={122} x2={x + 28} y2={44} color={tone.echo} width={2.8} /><Arrow x1={x + 98} y1={120} x2={x + 116} y2={96} color={tone.echo} width={1.6} /></> : <Arrow x1={x + 94} y1={122} x2={x + 148} y2={44} color={tone.echo} width={2.8} />}<Mark x={x + 88} y={180}>{rough ? 'wind: some comes back' : 'calm: reflected away'}</Mark></g>;
  return <>{side(10, false)}{side(212, true)}</>;
}

const seaEcho = deg => 1 + 0.18 * Math.cos(radians(deg)) + 0.48 * Math.cos(radians(2 * deg));
function WindDirection() {
  return <FigurePlot x={52} y={34} w={326} h={146} xDomain={[0, 360]} yDomain={[0, 2]} xTicks={[[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']]} yTicks={[0, 1, 2]} xLabel="Angle between view and wind" yLabel="Echo strength">{(px, py) => { const level = seaEcho(50); const hits = [50, 146.1, 213.9, 310]; return <><Curve points={samples(seaEcho, 0, 360, 120)} px={px} py={py} tone={tone.echo} width={2.8} /><Guide d={`M${px(0)} ${py(level)}H${px(360)}`} color={tone.fault} /><Dots points={hits.map(a => [px(a), py(seaEcho(a))])} color={tone.fault} r={5} /><Mark x={px(180)} y={py(0.22)} color={tone.fault}>four directions fit one echo</Mark></>; }}</FigurePlot>;
}

function ScanSchedule() {
  const p = (deg, r) => [30 + r * Math.cos(radians(deg * 3)), 172 - r * Math.sin(radians(deg * 3))]; const tilts = [[0.5, '0:00'], [1.5, '0:50'], [3, '1:40'], [5, '2:30'], [8, '3:20']];
  return <><Line d="M10 174H390" width={1.8} />{tilts.map(([deg, time], k) => { const r = deg > 6 ? 250 : 296; const at = p(deg, r); return <g key={deg}><path d={`M30 172L${p(deg - 0.5, r)}L${p(deg + 0.5, r)}Z`} fill={tone.sent} fillOpacity={k % 2 ? 0.16 : 0.3} /><Mark x={at[0] + 8} y={at[1] + 5} anchor="start">{time}</Mark></g>; })}<Dish x={30} y={174} s={0.7} /><Cloud x={210} y={72} s={1.5} drops={3} /><Note x={136} y={196}>minutes and seconds after the start</Note></>;
}

function SpeedCandidates() {
  const x = v => 200 + v * 2.05;
  return <><rect x={x(-25)} y={56} width={x(25) - x(-25)} height="26" fill={tone.echo} fillOpacity=".16" stroke={tone.echo} strokeWidth="1.6" /><Note x={200} y={46}>what the radar can show</Note><Line d="M12 69H388" width={1.6} />{[-70, -20, 30, 80].map(v => <g key={v}><circle cx={x(v)} cy="69" r="7" fill={v === -20 ? tone.fault : v === 30 ? tone.echo : c.plot} stroke={v === -20 ? tone.fault : tone.echo} strokeWidth="2.2" /><Mark x={x(v)} y={102}>{String(v).replace('-', '−')}</Mark></g>)}
    <Mark x={x(-20)} y={122} color={tone.fault}>shown</Mark><Mark x={x(30)} y={122}>likely</Mark>{[26, 28, 31, 33].map(v => <path key={v} d={`M${x(v) - 3} 144v14`} stroke={tone.truth} strokeWidth="2.6" />)}<Guide d={`M${x(29.5)} 128V140`} color={tone.truth} /><Mark x={x(29.5)} y={176} color={tone.truth}>neighbours: 26 to 33 m/s</Mark><Mark x={200} y={22}>Speed away from the radar (m/s)</Mark></>;
}

function SameEcho() {
  const curve = (a, b) => samples(d => rainFrom(10 ** (d / 10), a, b), 15, 45);
  return <FigurePlot x={52} y={34} w={326} h={158} xDomain={[15, 45]} yDomain={[0, 40]} xTicks={[20, 30, 40]} yTicks={[0, 10, 20, 30, 40]} xLabel="Echo (dBZ)" yLabel="Rain rate (mm/h)">{(px, py) => <><Curve points={curve(200, 1.6)} px={px} py={py} tone={tone.echo} width={2.8} /><Curve points={curve(250, 1.2).filter(([, v]) => v <= 40)} px={px} py={py} tone={tone.truth} dash="7 4" width={2.6} /><Guide d={`M${px(40)} ${py(0)}V${py(21.6)}H${px(15)}M${px(40)} ${py(11.5)}H${px(15)}`} /><Dots points={[[px(40), py(11.5)]]} /><Dots points={[[px(40), py(21.6)]]} color={tone.truth} /><Mark x={px(18)} y={py(23.6)} anchor="start" color={tone.truth}>many small drops: 22</Mark><Mark x={px(18)} y={py(13.5)} anchor="start">typical rain: 11.5</Mark></>}</FigurePlot>;
}

function TwoPaths() {
  const earth = x => 150 + ((x - 60) / 320) ** 2 * 44;
  return <><path d="M10 34Q200 14 390 52V34Q200 -4 10 16Z" fill={tone.truth} fillOpacity=".2" /><Mark x={78} y={46} color={tone.truth}>ionosphere</Mark><Land points={samples(earth, 10, 392, 40)} base={214} color={tone.truth} fill={0.14} /><path d="M56 150V104M46 150L56 116L66 150" fill="none" stroke={tone.frame} strokeWidth="2.2" />
    <Line d={'M' + samples(x => earth(x) - 7, 66, 230, 30).map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')} color={tone.echo} width={3.4} /><Mark x={150} y={134}>surface wave</Mark><Line d="M60 104L206 34" color={tone.sent} width={2.6} /><Arrow x1={206} y1={34} x2={372} y2={178} color={tone.sent} width={2.6} /><Mark x={306} y={96} anchor="start">skywave</Mark><Note x={200} y={206}>follows the salt water</Note></>;
}

function TwoPeaks() {
  const f = seaBragg(12); const peak = (at, h, x) => h * Math.exp(-(((x - at) / 0.014) ** 2)); const curve = shift => samples(x => peak(-f + shift, 0.62, x) + peak(f + shift, 1, x) + 0.03, -0.5, 0.5, 260);
  return <FigurePlot x={40} y={36} w={338} h={140} xDomain={[-0.5, 0.5]} yDomain={[0, 1.1]} xTicks={[[-0.353, '−0.35'], [0, '0'], [0.353, '0.35']]} yTicks={[]} xLabel="Frequency shift (Hz)" yLabel="Echo">{(px, py) => <><Curve points={curve(0)} px={px} py={py} tone={tone.truth} dash="5 4" width={2} /><Curve points={curve(0.04)} px={px} py={py} tone={tone.echo} width={2.8} />{[-f, f].map((at, k) => <Arrow key={at} x1={px(at)} y1={py(k ? 1.06 : 0.7)} x2={px(at + 0.04)} y2={py(k ? 1.06 : 0.7)} color={c.ink} width={2.2} head={5} />)}<Mark x={px(0)} y={py(0.72)}>both move by +0.04 Hz</Mark><Note x={px(0)} y={py(0.55)}>a current of 0.5 m/s</Note></>}</FigurePlot>;
}

function CrossingViews() {
  const one = (x, half, title, a, b) => { const at = [x, 82]; const s = deg => [x + 112 * Math.sin(radians(deg)), 82 + 112 * Math.cos(radians(deg))]; const [p, q] = [s(-half), s(half)]; return <g><Mark x={x} y={20}>{title}</Mark><Line d={`M${x - 92} 176H${x + 92}`} width={2.4} />{[p, q].map((v, k) => { const foot = at[0] + (v[0] - at[0]) * (168 - at[1]) / (v[1] - at[1]); return <g key={k}><Guide d={`M${at}L${foot} 170`} color={tone.sent} width={1.8} /><path d={`M${foot} 164l7 12h-14Z`} fill={tone.sent} /></g>; })}<ellipse cx={x} cy={82} rx={b} ry={a} fill={tone.echo} fillOpacity=".25" stroke={tone.echo} strokeWidth="2.2" /><Arrow x1={x - 16} y1={88} x2={x + 20} y2={74} color={c.ink} width={2.4} /></g>; };
  return <>{one(100, 45, 'views at 90°', 15, 15)}{one(300, 10, 'views at 20°', 10.7, 61)}<Note x={100} y={196}>equally good all round</Note><Note x={300} y={196}>poor from side to side</Note></>;
}

function SeparateParcels() {
  const x = v => 200 + v * 26; const y = km => 176 - km * 15;
  return <><Line d="M14 178H386" width={1.8} />{[[0, 0], [-15, 1], [15, 2]].map(([deg]) => { const at = km => x(km * Math.tan(radians(deg))); return <g key={deg}><Line d={`M200 176L${at(10.2)} ${y(10.2)}`} color={tone.sent} width={2} />{[2, 10].map(km => <Ell key={km} x={at(km)} y={y(km)} rx={8 + km * 0.7} ry={6} />)}</g>; })}
    {[2, 10].map(km => <g key={km}><Mark x={40} y={y(km) + 5}>{`${km} km up`}</Mark></g>)}<Line d={`M${x(-2.68)} ${y(10) + 16}H${x(2.68)}M${x(-2.68)} ${y(10) + 11}v10M${x(2.68)} ${y(10) + 11}v10`} color={c.ink} width={1.6} /><Mark x={x(2.68) + 14} y={y(10) + 21} anchor="start">5.4 km apart</Mark><Mark x={x(0.54) + 22} y={y(2) + 5} anchor="start">1.1 km apart</Mark></>;
}

function WarmOrRising() {
  const x = v => 130 + (v - 334) * 52; const row = (y, sound, wind, title) => <g><Mark x={12} y={y + 10} anchor="start">{title[0]}</Mark><Note x={12} y={y + 27} anchor="start">{title[1]}</Note><rect x={130} y={y} width={x(sound) - 130} height="30" fill={tone.echo} fillOpacity=".4" stroke={tone.echo} strokeWidth="1.8" />{wind > 0 && <rect x={x(sound)} y={y} width={52 * wind} height="30" fill={tone.fault} fillOpacity=".4" stroke={tone.fault} strokeWidth="1.8" />}</g>;
  return <>{row(34, 338.38, 0, ['11.7 °C', 'still air'])}{row(92, 337.38, 1, ['10.0 °C', 'rising 1 m/s'])}<Guide d={`M${x(338.38)} 24V136`} color={tone.truth} width={2.2} />{[34, 92].map(y => <path key={y} d={`M144 ${y - 4}l6 0l-8 38l-6 0Z`} fill={c.plot} />)}{[34, 92].map(y => <Line key={y} d={`M144 ${y - 4}l-8 38M150 ${y - 4}l-8 38`} color={c.ink} width={1.6} />)}
    <Line d={`M130 136H388${[334, 336, 338].map(v => `M${x(v)} 132V140`).join('')}`} width={1.4} />{[334, 336, 338].map(v => <Mark key={v} x={x(v)} y={155}>{v}</Mark>)}<Mark x={12} y={155} anchor="start">Speed (m/s)</Mark><Mark x={x(338.38) + 8} y={178} anchor="end" color={tone.truth}>338.4 m/s in both</Mark><Mark x={130} y={18} anchor="start">speed seen by the radar</Mark><Note x={x(337.9)} y={82}>wind</Note></>;
}

function CloudProfile() {
  const top = samples(t => 60 - 10 * Math.sin(t / 26), 58, 380, 60); const base = samples(t => 112 + 5 * Math.sin(t / 34), 58, 380, 60);
  return <><path d={'M' + [...top, ...base.toReversed()].map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'} fill={tone.echo} fillOpacity=".25" stroke={tone.echo} strokeWidth="2" />{spread(26, 6).map((v, k) => <path key={k} d={`M${206 + v * 84} ${122 + spread(26, 2)[k] * 44}l-2 7`} stroke={tone.echo} strokeWidth="2.2" />)}<Curve points={base} px={v => v} py={v => v} tone={tone.truth} dash="7 4" width={3} /><Line d="M58 30V184H384" width={1.5} />
    <Mark x={130} y={90}>cloud</Mark><Mark x={198} y={150} anchor="end">drizzle</Mark><Mark x={316} y={146} anchor="start" color={tone.truth}>base seen</Mark><Mark x={316} y={162} anchor="start" color={tone.truth}>by laser</Mark><Mark x={14} y={24} anchor="start">Height</Mark><Mark x={220} y={204}>Time</Mark></>;
}

export default {
  'weather-echo-volume': [208, EchoVolume],
  'weather-bright-or-fast': [186, BrightOrFast],
  'weather-waves-on-current': [204, WavesOnCurrent],
  'landscape-what-each-measures': [226, WhatEachMeasures],
  'landscape-point-and-volume': [226, PointAndVolume],
  'landscape-frequency-scale': [198, FrequencyScale],
  'landscape-three-sensors': [204, ThreeSensors],
  'landscape-measured-or-inferred': [180, MeasuredInferred],
  'weather-drop-size': [200, DropSize],
  'weather-speed-or-distance': [242, SpeedOrDistance],
  'weather-drop-shapes': [242, DropShapes],
  'weather-beam-height': [216, BeamOverSnow],
  'weather-false-rain': [206, FalseRain],
  'clear-air-half-wave': [166, HalfWave],
  'clear-air-three-beams': [172, ThreeBeams],
  'clear-air-sound-ladder': [206, SoundLadder],
  'clear-air-rough-sea': [190, RoughSea],
  'clear-air-wind-direction': [230, WindDirection],
  'rain-scan-schedule': [206, ScanSchedule],
  'rain-speed-candidates': [188, SpeedCandidates],
  'rain-same-echo': [240, SameEcho],
  'ocean-two-paths': [216, TwoPaths],
  'ocean-two-peaks': [224, TwoPeaks],
  'ocean-crossing-views': [206, CrossingViews],
  'research-separate-parcels': [188, SeparateParcels],
  'research-warm-or-rising': [186, WarmOrRising],
  'research-cloud-profile': [212, CloudProfile],
};
