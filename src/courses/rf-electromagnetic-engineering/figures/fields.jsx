import React from 'react';
import { openingField, refractedAngle } from '../labs/models.js';
import { AngleArc, Arrow, Bar, c, Cross, Dipole, Dot, FigurePlot, Fronts, Ground, Guide, Label, Mark, Mast, Note, PolarCurve, samples, show, Span, tone, Trace, Wave, Curve } from './parts.jsx';

const rad = Math.PI / 180;
const turn = 2 * Math.PI;

/** Field pointing out of the page (a dot) or into it (a cross). */
function OutOfPage({ x, y, r = 7, color = tone.current, into = false }) {
  const k = r * 0.6;
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={color} strokeWidth="1.8" />
    {into ? <path d={`M${x - k} ${y - k}L${x + k} ${y + k}M${x + k} ${y - k}L${x - k} ${y + k}`} stroke={color} strokeWidth="1.8" /> : <circle cx={x} cy={y} r={r * 0.36} fill={color} />}</g>;
}

function Charge({ x, y, sign = '+', r = 11, color = c.ink }) {
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={color} strokeWidth="2" /><Label x={x} y={y + 5.5} size={17} tone={color}>{sign}</Label></g>;
}

/* Fields and waves */

function RopePulse() {
  const pulse = at => t => Math.exp(-(((t - at) / 0.075) ** 2));
  return <>{[[0.24, 'first'], [0.5, 'next'], [0.76, 'later']].map(([at, when], k) => { const y = 62 + 62 * k; const lift = pulse(at)(0.5); return <g key={when}>
    <Mark x={14} y={y - 24} anchor="start">{when}</Mark><Trace value={pulse(at)} x1={14} x2={386} y={y} a={30} color={tone.sent} width={3.4} />
    <Guide d={`M200 ${y - 34}V${y + 8}`} width={1.2} /><Dot x={200} y={y - 30 * lift} color={tone.back} /></g>; })}
    <Arrow x1={300} y1={22} x2={366} y2={22} color={tone.sent} /><Note x={200} y={212}>the bump travels, the knot moves up and down</Note></>;
}

function WaveViews() {
  return <><FigurePlot x={36} y={40} w={346} h={64} xDomain={[0, 10]} yDomain={[-1.2, 1.2]} xTicks={[0, 5, 10]} xLabel="Time at one place (nanoseconds)">{(px, py) => <>
    <Curve points={samples(t => Math.cos(turn * t / (10 / 3)), 0, 10, 160)} px={px} py={py} tone={tone.sent} /><Span x1={px(10 / 3)} y1={26} x2={px(20 / 3)} y2={26} /><Mark x={px(5)} y={17}>period 3.3 ns</Mark></>}</FigurePlot>
    <FigurePlot x={36} y={190} w={346} h={64} xDomain={[0, 3]} yDomain={[-1.2, 1.2]} xTicks={[0, 1, 2, 3]} xLabel="Distance at one instant (metres)">{(px, py) => <>
      <Curve points={samples(z => Math.cos(turn * z), 0, 3, 160)} px={px} py={py} tone={tone.sent} dash="8 4" /><Span x1={px(1)} y1={176} x2={px(2)} y2={176} /><Mark x={px(1.5)} y={167}>wavelength 1.0 m</Mark></>}</FigurePlot></>;
}

function CircuitMeetsWave() {
  return <><Dipole x={62} y={88} h={84} /><Dipole x={336} y={88} h={84} /><Arrow x1={50} y1={122} x2={50} y2={56} color={tone.current} width={2.6} />
    <Wave x1={82} x2={318} y={88} a={24} cycles={3} size={t => 1 - 0.62 * t} color={tone.sent} /><Arrow x1={350} y1={64} x2={350} y2={112} color={tone.current} width={2.4} head={7} />
    <path d="M334 85H380V70M334 91H380V106" stroke={tone.frame} strokeWidth="1.8" fill="none" /><circle cx="380" cy="88" r="14" fill={c.plot} stroke={tone.back} strokeWidth="2" /><Label x={380} y={93} size={14} tone={tone.back}>V</Label>
    <Mark x={62} y={28}>changing current</Mark><Mark x={200} y={50} color={tone.sent}>travelling field</Mark><Mark x={326} y={28}>charges pushed</Mark><Note x={74} y={156}>transmitting antenna</Note><Note x={322} y={156}>receiving antenna</Note><Arrow x1={160} y1={136} x2={240} y2={136} color={c.muted} /></>;
}

function FieldMapArrows() {
  const [cx, cy] = [150, 112];
  const at = [40, 95, 150, 205, 260].flatMap(x => [32, 72, 112, 152, 192].map(y => [x, y])).filter(([x, y]) => x !== cx || y !== cy);
  return <>{at.map(([x, y]) => { const [dx, dy] = [x - cx, y - cy]; const r = Math.hypot(dx, dy); const size = 52000 / r ** 2 / 1.1; const long = Math.min(29, size); return <Arrow key={x + '-' + y} x1={x - dx / r * long / 2} y1={y - dy / r * long / 2} x2={x + dx / r * long / 2} y2={y + dy / r * long / 2} color={tone.sent} width={2} head={6} />; })}
    <Charge x={cx} y={cy} /><Mark x={296} y={58} anchor="start">near the charge:</Mark><Note x={296} y={76} anchor="start">long arrow,</Note><Note x={296} y={93} anchor="start">strong push</Note><Mark x={296} y={140} anchor="start">farther away:</Mark><Note x={296} y={158} anchor="start">short arrow,</Note><Note x={296} y={175} anchor="start">weak push</Note></>;
}

function SidewaysForce() {
  return <>{[[104, 'charge at rest'], [298, 'charge moving right']].map(([x, title], k) => <g key={title}><Mark x={x} y={20}>{title}</Mark>
    {[-66, -22, 22, 66].flatMap(dx => [52, 92, 132].map(y => !(k && dx > 0 && y === 92) && <OutOfPage key={dx + '-' + y} x={x + dx} y={y} r={5.5} />))}<Charge x={x} y={72} />
    {k ? <><Arrow x1={x + 12} y1={72} x2={x + 76} y2={72} color={c.ink} width={2.8} /><Mark x={x + 50} y={90}>motion</Mark><Arrow x1={x} y1={84} x2={x} y2={146} color={tone.total} width={3.2} /><Mark x={x + 10} y={118} anchor="start" color={tone.total}>force</Mark></> : <Mark x={x} y={114}>no force</Mark>}</g>)}
    <OutOfPage x={74} y={172} r={6} /><Note x={88} y={177} anchor="start">magnetic field pointing out of the page at you</Note></>;
}

function FluxThroughSheet() {
  return <>{[[70, 0, 'head on', 'all of it'], [200, 60, 'tilted 60°', 'half of it'], [330, 90, 'along the sheet', 'none of it']].map(([x, tilt, name, share]) => { const [dx, dy] = [Math.cos(tilt * rad), -Math.sin(tilt * rad)]; const own = Math.cos(tilt * rad); return <g key={name}>
    <Mark x={x} y={20}>{name}</Mark><path d={`M${x} 36V136`} stroke={tone.frame} strokeWidth="5" />
    <Arrow x1={x - 28 * dx + (tilt === 90 ? 14 : 0)} y1={86 - 28 * dy} x2={x + 28 * dx + (tilt === 90 ? 14 : 0)} y2={86 + 28 * dy} color={tone.current} width={3} />
    {own > 0.01 && <Arrow x1={x} y1={152} x2={x + 56 * own} y2={152} color={tone.total} width={3.4} />}<Mark x={x} y={176} color={tone.total}>{share}</Mark></g>; })}
    <Note x={200} y={198}>part of the arrow that points through the sheet</Note></>;
}

function PlatesField() {
  const ys = [70, 88, 106, 124];
  return <><rect x="92" y="42" width="10" height="110" fill={tone.frame} /><rect x="252" y="42" width="10" height="110" fill={tone.frame} />{ys.map(y => <Arrow key={y} x1={104} y1={y} x2={250} y2={y} color={tone.sent} width={2} />)}
    <path d="M102 48C140 18 214 18 252 48M102 146C140 176 214 176 252 146" fill="none" stroke={tone.sent} strokeWidth="1.8" strokeDasharray="6 4" /><Mark x={52} y={92}>12 V</Mark><Mark x={52} y={110}>higher</Mark><Mark x={284} y={101}>0 V</Mark>
    <circle cx="150" cy="97" r="9" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Label x={150} y={102} size={15}>+</Label><Arrow x1={160} y1={97} x2={222} y2={97} color={tone.total} width={4} head={10} />
    <Span x1={102} y1={184} x2={252} y2={184} /><Mark x={177} y={202}>3.0 mm</Mark><Mark x={304} y={44} anchor="start">4.0 kV/m</Mark><Note x={304} y={61} anchor="start">in the middle</Note><Mark x={304} y={150} anchor="start" color={tone.total}>8.0 µN</Mark><Note x={304} y={167} anchor="start">on +2.0 nC</Note></>;
}

function ChargeAndCurrent() {
  return <><Mark x={104} y={20}>positive charge</Mark><Mark x={296} y={20}>current towards you</Mark>{Array.from({ length: 8 }, (_, k) => { const a = k * 45 * rad; return <Arrow key={k} x1={104 + 20 * Math.cos(a)} y1={100 + 20 * Math.sin(a)} x2={104 + 62 * Math.cos(a)} y2={100 + 62 * Math.sin(a)} color={tone.sent} width={2.4} />; })}<Charge x={104} y={100} />
    <OutOfPage x={296} y={100} r={11} color={c.ink} />{[32, 58].map(r => <g key={r}><circle cx="296" cy="100" r={r} fill="none" stroke={tone.current} strokeWidth="2.2" />{[0, 90, 180, 270].map(a => <path key={a} transform={`rotate(${a} 296 100)`} d={`M${302} ${100 - r - 5}L294 ${100 - r}L302 ${100 - r + 5}`} fill="none" stroke={tone.current} strokeWidth="2.4" />)}</g>)}
    <Mark x={104} y={184} color={tone.sent}>electric field E points away</Mark><Mark x={296} y={184} color={tone.current}>magnetic field B circles</Mark></>;
}

function MovingCharge() {
  return <>{[[72, 'at rest', null, 'no force'], [200, 'along the field', [1, 0], 'no force'], [328, 'across the field', [0, -1], 'force into']].map(([x, name, v, result]) => <g key={name}><Mark x={x} y={20}>{name}</Mark>
    {[56, 116].map(y => <Arrow key={y} x1={x - 50} y1={y} x2={x + 50} y2={y} color={tone.current} width={2} />)}<Charge x={x} y={86} r={10} />
    {v && <Arrow x1={x + 12 * v[0]} y1={86 + 12 * v[1]} x2={x + 48 * v[0]} y2={86 + 48 * v[1]} color={c.ink} width={3} />}{v?.[1] && <OutOfPage x={x + 32} y={86} into color={tone.total} r={9} />}<Mark x={x} y={148} color={tone.total}>{result}</Mark></g>)}
    <Mark x={328} y={166} color={tone.total}>the page</Mark><Note x={122} y={176}>long level arrows: magnetic field B</Note><Note x={122} y={193}>arrow from the charge: its motion</Note></>;
}

function MaterialResponse() {
  return <><Mark x={104} y={20}>insulator</Mark><Mark x={296} y={20}>conductor</Mark>{[104, 296].map(x => <rect key={x} x={x - 78} y={34} width="156" height="96" rx="4" fill={tone.frame} fillOpacity=".12" stroke={tone.frame} strokeWidth="1.8" />)}
    {[56, 104, 152].flatMap(x => [58, 104].map(y => <g key={x + '-' + y}><ellipse cx={x} cy={y} rx="19" ry="11" fill="none" stroke={c.muted} strokeWidth="1.4" /><Label x={x + 9} y={y + 5} size={15}>+</Label><Label x={x - 9} y={y + 5} size={15}>−</Label></g>))}
    {[240, 282, 324].flatMap(x => [58, 104].map(y => <g key={x + '-' + y}><circle cx={x + 18} cy={y} r="6" fill={c.plot} stroke={tone.current} strokeWidth="2" /><Arrow x1={x + 11} y1={y} x2={x - 10} y2={y} color={tone.current} width={2} head={6} /></g>))}
    <Mark x={104} y={152}>charges shift a little</Mark><Mark x={296} y={152}>free electrons drift on</Mark><Arrow x1={164} y1={178} x2={236} y2={178} color={tone.sent} width={3} /><Note x={152} y={182} anchor="end">electric field E</Note></>;
}

function OrientedLoop() {
  return <>{[[104, 'B points at you'], [296, 'B lies in the loop']].map(([x, name], k) => <g key={name}><Mark x={x} y={20}>{name}</Mark><circle cx={x} cy={92} r="54" fill={tone.current} fillOpacity={k ? 0 : 0.1} stroke={c.ink} strokeWidth="2.6" />
    <path d={`M${x + 9} 31L${x - 2} 38L${x + 9} 45`} fill="none" stroke={c.ink} strokeWidth="2.6" />
    {k ? [68, 92, 116].map(y => <Arrow key={y} x1={x - 36} y1={y} x2={x + 36} y2={y} color={tone.current} width={2.4} />) : [[-22, 74], [22, 74], [0, 96], [-22, 118], [22, 118]].map(([dx, y]) => <OutOfPage key={dx + '-' + y} x={x + dx} y={y} />)}<Mark x={x} y={168} color={tone.total}>{k ? 'zero flux' : 'positive flux'}</Mark></g>)}
    <Note x={200} y={190}>arrow on the ring: the loop direction</Note></>;
}

function ClosedBoxes() {
  const line = y => `M20 ${y}H188`;
  return <><Mark x={104} y={20}>charge outside</Mark><Mark x={296} y={20}>charge inside</Mark>{[66, 92, 118].map(y => <g key={y}><path d={line(y)} stroke={tone.sent} strokeWidth="2" /><path d={`M58 ${y - 5}l8 5l-8 5M168 ${y - 5}l8 5l-8 5`} fill="none" stroke={tone.sent} strokeWidth="2.2" /></g>)}<rect x="74" y="44" width="78" height="96" fill={tone.total} fillOpacity=".08" stroke={tone.total} strokeWidth="2.2" strokeDasharray="6 4" />
    {Array.from({ length: 8 }, (_, k) => { const a = k * 45 * rad; return <Arrow key={k} x1={296 + 17 * Math.cos(a)} y1={92 + 17 * Math.sin(a)} x2={296 + 72 * Math.cos(a)} y2={92 + 62 * Math.sin(a)} color={tone.sent} width={2} />; })}<Charge x={296} y={92} r={10} /><rect x="250" y="50" width="92" height="84" fill={tone.total} fillOpacity=".08" stroke={tone.total} strokeWidth="2.2" strokeDasharray="6 4" />
    <Mark x={104} y={176}>3 lines in, 3 out</Mark><Mark x={296} y={176}>8 lines out, none in</Mark><Mark x={104} y={194} color={tone.total}>net flux zero</Mark><Mark x={296} y={194} color={tone.total}>net flux outward</Mark></>;
}

function CapacitorGap() {
  const arrows = [60, 81, 103, 124];
  // Each ring is seen from one side. Its far half is broken where the wire or the electric field passes in front of it.
  return <>{[112, 200, 288].map(x => <path key={x} d={`M${x} 30A13 62 0 0 0 ${x} 154`} fill="none" stroke={tone.current} strokeWidth="1.8" strokeDasharray={x === 200 ? '6 4' : undefined} />)}<path d={'M92 92H107M268 92H283' + arrows.map(y => `M180 ${y}H196`).join('')} stroke={c.plot} strokeWidth="11" />
    <path d="M20 92H168M232 92H380" stroke={tone.frame} strokeWidth="4" /><path d="M168 48V136M232 48V136" stroke={tone.frame} strokeWidth="6" />{arrows.map(y => <Arrow key={y} x1={173} y1={y} x2={227} y2={y} color={tone.sent} width={2.2} />)}
    <Arrow x1={30} y1={80} x2={84} y2={80} color={tone.current} width={2.8} /><Arrow x1={312} y1={80} x2={366} y2={80} color={tone.current} width={2.8} />{[112, 200, 288].map(x => <g key={x}><path d={`M${x} 30A13 62 0 0 1 ${x} 154`} fill="none" stroke={tone.current} strokeWidth="2.6" strokeDasharray={x === 200 ? '6 4' : undefined} /><path d={`M${x + 7} 107h11l-5.5 11Z`} fill={tone.current} /></g>)}
    <Mark x={56} y={178}>charge flows</Mark><Mark x={200} y={178} color={tone.sent}>electric field grows</Mark><Mark x={344} y={178}>charge flows</Mark><Note x={200} y={198}>the same magnetic circulation at all three places</Note><Mark x={200} y={18} color={tone.current}>magnetic circulation</Mark></>;
}

function TinyBoxAndLoop() {
  return <><Mark x={104} y={20}>divergence: a tiny box</Mark><rect x="72" y="56" width="64" height="64" fill={tone.total} fillOpacity=".1" stroke={tone.total} strokeWidth="2.2" /><Arrow x1={34} y1={88} x2={70} y2={88} color={tone.sent} width={2.6} /><Arrow x1={138} y1={88} x2={192} y2={88} color={tone.sent} width={2.6} />
    <Note x={48} y={78}>in: 2</Note><Note x={166} y={78}>out: 3</Note><Mark x={104} y={152}>out minus in, per volume</Mark><Mark x={296} y={20}>curl: a tiny loop</Mark>
    <path d="M264 56H328V120H264Z" fill={tone.total} fillOpacity=".1" stroke={tone.total} strokeWidth="2.2" /><Arrow x1={344} y1={120} x2={344} y2={62} color={tone.sent} width={2.6} /><Arrow x1={248} y1={106} x2={248} y2={76} color={tone.sent} width={2.6} /><path d="M286 78a14 14 0 1 0 20 0M308 85l-1 -8l-8 1" fill="none" stroke={tone.total} strokeWidth="2.2" /><Mark x={296} y={152}>push round the loop, per area</Mark><Note x={200} y={178}>both shrink to describe one point</Note></>;
}

function FieldTriad() {
  const [x0, y0] = [40, 96]; const cycles = 2; const z = t => x0 + 316 * t;
  const e = t => 48 * Math.sin(turn * cycles * t); const at = Array.from({ length: 25 }, (_, k) => k / 24);
  const path = fn => 'M' + Array.from({ length: 121 }, (_, k) => fn(k / 120).map(v => v.toFixed(1)).join(' ')).join('L');
  const h = t => [z(t) - 0.55 * e(t), y0 + 0.42 * e(t)];
  return <><Arrow x1={x0 - 16} y1={y0} x2={386} y2={y0} color={c.muted} width={1.8} />{at.map(t => <g key={t}><path d={`M${z(t).toFixed(1)} ${y0}L${z(t).toFixed(1)} ${(y0 - e(t)).toFixed(1)}`} stroke={tone.sent} strokeWidth="1.3" /><path d={`M${z(t).toFixed(1)} ${y0}L${h(t).map(v => v.toFixed(1)).join(' ')}`} stroke={tone.current} strokeWidth="1.3" /></g>)}
    <path d={path(t => [z(t), y0 - e(t)])} fill="none" stroke={tone.sent} strokeWidth="2.6" /><path d={path(h)} fill="none" stroke={tone.current} strokeWidth="2.6" strokeDasharray="7 3" /><Mark x={z(0.125)} y={34} color={tone.sent}>E, up and down</Mark><Mark x={14} y={160} anchor="start" color={tone.current}>H, towards you and away</Mark><Mark x={372} y={122}>travel</Mark><Note x={200} y={180}>the crests of E and H travel together</Note></>;
}

function TwoProbes() {
  return <><Mark x={14} y={18} anchor="start">across the bench</Mark><Guide d="M20 62H380" dash="3 4" width={1.2} /><Trace value={t => Math.cos(turn * (1.5 * t - 0.25))} x1={20} x2={380} y={62} a={26} color={tone.sent} />{[[80, 'A', 36], [140, 'B', 62]].map(([x, name, y]) => <g key={name}><Guide d={`M${x} ${y}V104`} /><Dot x={x} y={y} color={tone.back} /><Mark x={x} y={119}>{name}</Mark></g>)}<Span x1={80} y1={99} x2={140} y2={99} width={1.6} head={6} /><Mark x={156} y={104} anchor="start">0.25 m, a quarter wavelength</Mark><Arrow x1={322} y1={22} x2={378} y2={22} color={tone.sent} />
    <FigurePlot x={40} y={156} w={340} h={58} xDomain={[0, 6]} yDomain={[-1.2, 1.2]} xTicks={[0, 2, 4, 6]} xLabel="Time (ns)">{(px, py) => <><Curve points={samples(t => Math.cos(turn * t * 0.3), 0, 6, 120)} px={px} py={py} tone={tone.back} /><Curve points={samples(t => Math.cos(turn * (t * 0.3 - 0.25)), 0, 6, 120)} px={px} py={py} tone={tone.back} dash="6 4" /><Mark x={px(3.33)} y={148}>A</Mark><Mark x={px(4.17)} y={148}>B</Mark><Note x={px(4.5)} y={148} anchor="start">0.83 ns later</Note></>}</FigurePlot></>;
}

function FieldSquared() {
  return <>{[[108, 1, 18], [292, 2, 36]].map(([x, e, a]) => <g key={e}><Mark x={x} y={20}>{`peak field ${e} V/m`}</Mark><Wave x1={x - 78} x2={x + 78} y={70} a={a} cycles={2} color={tone.sent} />{Array.from({ length: e * e }, (_, k) => <rect key={k} x={x - (e === 1 ? 13 : 28) + 29 * (k % 2)} y={(e === 1 ? 142 : 127) + 29 * Math.floor(k / 2)} width="26" height="26" fill={tone.total} fillOpacity=".3" stroke={tone.total} strokeWidth="1.8" />)}<Mark x={x} y={204} color={tone.total}>{`${show(1000 * e * e / (2 * 376.73), 2, 'mW/m²')}`}</Mark></g>)}
    <Mark x={200} y={148}>power</Mark><Mark x={200} y={165}>flow</Mark></>;
}

/* Waves at boundaries */

function TwoDirections() {
  return <><Arrow x1={24} y1={84} x2={222} y2={84} color={c.ink} width={2.4} /><Mark x={196} y={106}>travel</Mark>{[52, 92, 132].map((x, k) => <Span key={x} x1={x} y1={k === 1 ? 44 : 52} x2={x} y2={k === 1 ? 124 : 116} color={tone.sent} width={2.4} />)}<Mark x={92} y={30} color={tone.sent}>electric field</Mark><Note x={112} y={152}>seen from the side</Note>
    <circle cx="316" cy="84" r="46" fill="none" stroke={tone.sent} strokeWidth="1.8" strokeDasharray="5 4" /><Span x1={316} y1={44} x2={316} y2={124} color={tone.sent} width={3} /><Arrow x1={360} y1={71} x2={362} y2={80} color={tone.sent} width={2} /><Mark x={316} y={22}>line or circle</Mark><Note x={316} y={152}>seen along the path</Note></>;
}

function ThreeWaves() {
  return <><rect x="200" y="26" width="190" height="130" fill={tone.current} fillOpacity=".14" /><path d="M200 26V156" stroke={tone.frame} strokeWidth="3" /><Mark x={100} y={18}>air</Mark><Mark x={296} y={18}>glass</Mark><Wave x1={16} x2={194} y={62} a={20} cycles={3} color={tone.sent} /><Wave x1={16} x2={194} y={122} a={8} cycles={3} color={tone.back} dash="6 4" /><Wave x1={204} x2={384} y={62} a={15} cycles={4.5} color={tone.sent} />
    <Arrow x1={40} y1={92} x2={96} y2={92} color={tone.sent} /><Mark x={106} y={97} anchor="start">incident</Mark><Arrow x1={96} y1={146} x2={40} y2={146} color={tone.back} /><Mark x={106} y={151} anchor="start">reflected</Mark><Arrow x1={224} y1={92} x2={280} y2={92} color={tone.sent} /><Mark x={290} y={97} anchor="start">transmitted</Mark><Note x={296} y={124}>slower, so its</Note><Note x={296} y={141}>crests are closer</Note></>;
}

function PastAnEdge() {
  return <><rect x="196" y="112" width="12" height="74" fill={tone.frame} /><path d="M208 112H392V186H208Z" fill={c.ink} fillOpacity=".07" />{[40, 64, 88, 112, 136, 160, 184].map(x => <path key={x} d={`M${x} 28V184`} stroke={tone.sent} strokeWidth="2.2" />)}{[226, 250, 274, 298, 322, 346, 370].map(x => <path key={x} d={`M${x} 28V112`} stroke={tone.sent} strokeWidth="2.2" />)}
    <Fronts x={202} y={112} radii={[24, 48, 72, 96, 120, 144, 168]} from={0} to={25} color={tone.sent} width={2} dash="5 4" /><Fronts x={202} y={112} radii={[24, 48, 72]} from={25} to={80} color={tone.sent} width={1.6} dash="5 4" /><Mark x={112} y={18}>arriving wave</Mark><Mark x={300} y={18}>straight on</Mark><Mark x={380} y={200} anchor="end">shadow, yet some arrives</Mark></>;
}

function LineAndCircle() {
  return <>{[[104, 'linear', 'both parts peak together'], [296, 'circular', 'a quarter cycle apart']].map(([x, name, note], k) => <g key={name}><Mark x={x} y={18}>{name}</Mark><path d={`M${x - 64} 92H${x + 64}M${x} 30V154`} stroke={c.axis} strokeWidth="1.4" /><Mark x={x + 72} y={86}>x</Mark><Mark x={x + 12} y={40}>y</Mark>
    {k ? <><circle cx={x} cy={92} r="46" fill="none" stroke={tone.sent} strokeWidth="2.6" /><Arrow x1={x} y1={92} x2={x + 46 * Math.cos(50 * rad)} y2={92 - 46 * Math.sin(50 * rad)} color={tone.sent} width={3} /><Arrow x1={x - 19.4} y1={50.3} x2={x - 28} y2={55.6} color={tone.sent} width={2.4} /></> : <Span x1={x - 46} y1={138} x2={x + 46} y2={46} color={tone.sent} width={3} />}<Note x={x} y={176}>{note}</Note></g>)}</>;
}

function TipInTime() {
  return <>{[0, 45, 90, 135, 180].map((a, k) => { const x = 46 + 77 * k; const [dx, dy] = [30 * Math.cos(a * rad), 30 * Math.sin(a * rad)]; return <g key={a}><circle cx={x} cy={64} r="30" fill="none" stroke={c.axis} strokeWidth="1.6" />{a > 0 && <path d={`M${x + 30} 64A30 30 0 0 0 ${(x + dx).toFixed(1)} ${(64 - dy).toFixed(1)}`} fill="none" stroke={tone.sent} strokeWidth="2" strokeDasharray="4 3" />}<Arrow x1={x} y1={64} x2={x + dx} y2={64 - dy} color={tone.sent} width={3} /><Label x={x} y={116} size={13} mono>{['0', '1/8', '1/4', '3/8', '1/2'][k]}</Label></g>; })}
    <Mark x={200} y={138}>share of one cycle that has passed</Mark><Note x={200} y={160}>x points right, y points up, and the wave travels towards you</Note></>;
}

function ProjectionSquares() {
  const [x, y, r] = [96, 146, 104]; const a = 60 * rad;
  return <><Arrow x1={x} y1={y} x2={x} y2={y - r} color={tone.sent} width={3.2} /><Guide d={`M${x} ${y}L${x + 1.02 * r * Math.sin(a)} ${y - 1.02 * r * Math.cos(a)}`} color={tone.back} width={2} /><Arrow x1={x} y1={y} x2={x + r / 2 * Math.sin(a)} y2={y - r / 2 * Math.cos(a)} color={tone.back} width={4} /><Guide d={`M${x} ${y - r}L${x + r / 2 * Math.sin(a)} ${y - r / 2 * Math.cos(a)}`} />
    <AngleArc cx={x} cy={y} r={30} startDeg={-90} endDeg={-30} /><Mark x={x + 22} y={y - 38} anchor="start" color={tone.limit}>60°</Mark><Mark x={x} y={28}>arriving field</Mark><Mark x={x + 12} y={y + 16} anchor="start" color={tone.back}>antenna axis</Mark>
    <rect x="248" y="44" width="80" height="80" fill={tone.sent} fillOpacity=".12" stroke={tone.sent} strokeWidth="1.8" /><rect x="248" y="84" width="40" height="40" fill={tone.back} fillOpacity=".35" stroke={tone.back} strokeWidth="1.8" /><Mark x={288} y={34}>aligned: 8 mW</Mark><Mark x={296} y={110} anchor="start" color={tone.back}>2 mW</Mark><Mark x={268} y={142}>0.5</Mark><Note x={288} y={164}>half the field on each side</Note><Note x={288} y={181}>gives a quarter of the area</Note></>;
}

function SnellRays() {
  const [x, y] = [200, 104]; const out = refractedAngle(1, 2, 45); const ray = (deg, r) => [x + r * Math.cos(deg * rad), y + r * Math.sin(deg * rad)];
  const [ix, iy] = [x - 100 * Math.cos(45 * rad), y - 100 * Math.sin(45 * rad)]; const [tx, ty] = ray(out, 130);
  return <><rect x={x} y="12" width="190" height="178" fill={tone.current} fillOpacity=".13" /><path d={`M${x} 12V190`} stroke={tone.frame} strokeWidth="3" /><Guide d={`M40 ${y}H376`} /><Arrow x1={ix} y1={iy} x2={x} y2={y} color={tone.sent} width={3} /><Arrow x1={x} y1={y} x2={ix} y2={2 * y - iy} color={tone.back} width={2.4} dashed="7 4" /><Arrow x1={x} y1={y} x2={tx} y2={ty} color={tone.sent} width={3} />
    <AngleArc cx={x} cy={y} r={44} startDeg={180} endDeg={225} /><AngleArc cx={x} cy={y} r={44} startDeg={135} endDeg={180} /><AngleArc cx={x} cy={y} r={62} startDeg={0} endDeg={out} /><Mark x={136} y={90} anchor="end">45°</Mark><Mark x={136} y={128} anchor="end">45°</Mark><Mark x={x + 72} y={y + 20} anchor="start">{show(out, 1, '°')}</Mark>
    <Mark x={76} y={26}>air, index 1</Mark><Mark x={296} y={26}>index 2, half the speed</Mark><Note x={366} y={y - 8} anchor="end">normal</Note><Mark x={72} y={186} color={tone.back}>reflected</Mark><Mark x={302} y={178} color={tone.sent}>transmitted</Mark></>;
}

function FieldsMeet() {
  return <><rect x="200" y="24" width="190" height="112" fill={tone.current} fillOpacity=".13" /><path d="M200 24V136" stroke={tone.frame} strokeWidth="3" /><Guide d="M12 80H388" dash="3 4" width={1.2} /><Trace value={t => Math.cos(turn * 1.75 * (1 - t))} x1={14} x2={200} y={80} a={36} color={tone.sent} /><Trace value={t => -Math.cos(turn * 1.75 * (1 - t)) / 3} x1={14} x2={200} y={80} a={36} color={tone.back} dash="6 4" /><Trace value={t => 2 / 3 * Math.cos(turn * 3.5 * t)} x1={200} x2={386} y={80} a={36} color={tone.sent} />
    <Mark x={100} y={18}>air</Mark><Mark x={296} y={18}>index 2</Mark><Dot x={200} y={44} color={tone.sent} r={4.5} /><Dot x={200} y={92} color={tone.back} r={4.5} /><Dot x={200} y={56} color={tone.total} r={4.5} /><Mark x={192} y={40} anchor="end">1</Mark><Mark x={190} y={110} anchor="end" color={tone.back}>−1/3</Mark><Mark x={212} y={50} anchor="start" color={tone.total}>2/3</Mark>
    <rect x="14" y="152" width="372" height="22" fill={tone.sent} fillOpacity=".28" stroke={tone.sent} strokeWidth="1.6" /><rect x="14" y="152" width={372 / 9} height="22" fill={c.plot} /><rect x="14" y="152" width={372 / 9} height="22" fill={tone.back} fillOpacity=".45" stroke={tone.back} strokeWidth="1.6" /><Mark x={14} y={192} anchor="start" color={tone.back}>11.1% returns</Mark><Mark x={386} y={192} anchor="end">88.9% of the power goes in</Mark></>;
}

function TwoPolarisationsAtSurface() {
  return <>{[[100, 'TE', 'E points out of the page'], [300, 'TM', 'E lies in the page']].map(([x, name, note], k) => <g key={name}><Mark x={x} y={18}>{name}</Mark><path d={`M${x - 88} 130H${x + 88}`} stroke={tone.frame} strokeWidth="3" /><rect x={x - 88} y="130" width="176" height="24" fill={tone.current} fillOpacity=".14" /><Guide d={`M${x} 34V152`} /><Arrow x1={x - 74} y1={56} x2={x} y2={130} color={tone.sent} width={2.6} /><Arrow x1={x} y1={130} x2={x + 74} y2={56} color={tone.back} width={2.2} dashed="7 4" />
    {k ? <Span x1={x - 53} y1={105} x2={x - 23} y2={75} color={tone.sent} width={2.6} /> : <OutOfPage x={x - 38} y={92} r={9} color={tone.sent} />}<Note x={x} y={176}>{note}</Note></g>)}<Note x={200} y={196}>the page is the plane that holds both rays</Note></>;
}

function OpeningSpreads() {
  return <>{[[6, 60, 'wide opening', '6 wavelengths'], [2, 262, 'narrow opening', '2 wavelengths']].map(([w, x, name, size]) => { const half = w * 5; return <g key={name}><Mark x={x + 46} y={18}>{name}</Mark>{[-46, -36, -26, -16].map(dx => <path key={dx} d={`M${x + dx} 44V160`} stroke={tone.sent} strokeWidth="1.8" />)}<path d={`M${x} 34V${102 - half}M${x} ${102 + half}V170`} stroke={tone.frame} strokeWidth="6" />
    <path d={'M' + Array.from({ length: 121 }, (_, k) => { const a = -75 + 150 * k / 120; const r = 118 * openingField(w, a) ** 2; return `${(x + 4 + r * Math.cos(a * rad)).toFixed(1)} ${(102 + r * Math.sin(a * rad)).toFixed(1)}`; }).join('L')} fill={tone.sent} fillOpacity=".2" stroke={tone.sent} strokeWidth="2.4" /><Note x={x + 46} y={190}>{size}</Note></g>; })}</>;
}

function FresnelRoof() {
  const x = m => 30 + 0.34 * m; const y = m => 84 - 9 * m; const zone = side => samples(d => side * Math.sqrt(0.125 * d * (1000 - d) / 1000), 0, 1000, 60).map(([d, r]) => `${x(d).toFixed(1)} ${y(r).toFixed(1)}`);
  return <><path d={'M' + [...zone(1), ...zone(-1).reverse()].join('L') + 'Z'} fill={tone.sent} fillOpacity=".12" stroke={tone.sent} strokeWidth="2" /><Guide d={`M30 84H370`} color={tone.sent} dash="7 4" width={2} /><rect x="178" y={y(-2)} width="44" height="66" fill={c.plot} /><rect x="178" y={y(-2)} width="44" height="66" fill={tone.frame} fillOpacity=".35" stroke={tone.frame} strokeWidth="2.2" /><Mast x={30} y={84} base={168} /><Mast x={370} y={84} base={168} /><path d="M16 168H384" stroke={tone.frame} strokeWidth="2" />
    <Span x1={250} y1={84} x2={250} y2={y(-5.59)} color={tone.total} width={2} head={7} /><Mark x={258} y={114} anchor="start" color={tone.total}>5.59 m</Mark><Span x1={160} y1={84} x2={160} y2={y(-2)} width={1.8} head={5.5} /><Mark x={152} y={98} anchor="end">2 m</Mark><Mark x={200} y={22}>edge of the first Fresnel zone</Mark><Mark x={200} y={144}>roof</Mark><Mark x={115} y={188}>500 m</Mark><Mark x={285} y={188}>500 m</Mark><Note x={200} y={208}>heights are drawn far larger than distances</Note></>;
}

function HalfWaveDetour() {
  return <><path d="M40 104H360" stroke={tone.sent} strokeWidth="2.4" /><path d="M40 104L200 48L360 104" fill="none" stroke={tone.back} strokeWidth="2.4" strokeDasharray="7 4" /><Dipole x={40} y={104} h={36} /><Dipole x={360} y={104} h={36} /><Dot x={200} y={48} color={tone.back} /><Guide d="M200 54V104" /><Mark x={212} y={82} anchor="start">radius</Mark><Mark x={200} y={32}>edge point</Mark><Mark x={200} y={124} color={tone.sent}>direct: 1000 m</Mark><Mark x={76} y={58} color={tone.back}>1000 m + λ/2</Mark>
    <Wave x1={60} x2={180} y={164} a={13} cycles={2} color={tone.sent} /><Wave x1={220} x2={340} y={164} a={13} cycles={2} phase={Math.PI} color={tone.back} dash="6 4" /><Note x={200} y={196}>the two routes arrive half a cycle apart</Note></>;
}

function EdgeModels() {
  return <>{[[100, 'one narrow edge'], [300, 'a broad roof']].map(([x, name], k) => <g key={name}><Mark x={x} y={20}>{name}</Mark><path d={`M${x - 84} 66H${x + 84}`} stroke={tone.sent} strokeWidth="1.8" strokeDasharray="6 4" />{k ? <path d={`M${x - 44} 142V78H${x + 44}V142Z`} fill={tone.frame} fillOpacity=".4" stroke={tone.frame} strokeWidth="2" /> : <path d={`M${x - 3} 142V74L${x} 70L${x + 3} 74V142Z`} fill={tone.frame} stroke={tone.frame} strokeWidth="2" />}<Ground x1={x - 84} x2={x + 84} y={142} />
    <Fronts x={k ? x + 44 : x} y={k ? 78 : 70} radii={k ? [14, 26, 38] : [16, 32, 48, 64]} from={0} to={62} color={tone.sent} width={1.8} dash="5 4" /><Note x={x} y={166}>{k ? 'needs its own model' : 'knife-edge model fits'}</Note></g>)}</>;
}

export default {
  'what-is-a-radio-wave': [300, WaveViews],
  'wave-on-a-rope': [214, RopePulse],
  'circuit-meets-wave': [170, CircuitMeetsWave],
  'field-map-arrows': [222, FieldMapArrows],
  'sideways-magnetic-force': [188, SidewaysForce],
  'flux-through-a-sheet': [208, FluxThroughSheet],
  'field-between-plates': [212, PlatesField],
  'electric-and-magnetic-fields': [196, ChargeAndCurrent],
  'force-on-a-moving-charge': [202, MovingCharge],
  'material-response': [192, MaterialResponse],
  'maxwell-laws': [200, OrientedLoop],
  'closed-box-flux': [206, ClosedBoxes],
  'capacitor-gap': [208, CapacitorGap],
  'tiny-box-and-loop': [190, TinyBoxAndLoop],
  'waves-and-phase': [192, FieldTriad],
  'phase-at-two-probes': [260, TwoProbes],
  'field-squared-gives-power': [214, FieldSquared],
  'travel-and-field-directions': [164, TwoDirections],
  'three-waves-at-a-surface': [164, ThreeWaves],
  'waves-past-an-edge': [212, PastAnEdge],
  polarisation: [186, LineAndCircle],
  'tip-through-a-cycle': [170, TipInTime],
  'projection-sets-power': [192, ProjectionSquares],
  'reflection-and-refraction': [200, SnellRays],
  'fields-meet-at-boundary': [202, FieldsMeet],
  'te-and-tm-orientations': [206, TwoPolarisationsAtSurface],
  'opening-spreads-a-wave': [200, OpeningSpreads],
  diffraction: [218, FresnelRoof],
  'half-wave-detour': [206, HalfWaveDetour],
  'edge-or-roof': [178, EdgeModels],
};
