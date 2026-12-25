import React from 'react';
import { bistaticEllipse, delayUs, localPosition, pulseTrain, rangeKmOf, sampleRange, sceneReturns, twoEchoes } from '../labs/foundations/basics-models.js';
import { AngleArc, Arrow, bearing, Boat, Building, Buoy, Burst, c, Card, Chain, Cross, Dish, Dots, Echo, FigurePlot, Fronts, Guide, Land, Line, linePath, Mark, Note, Person, Plane, RainCloud, samples, Sent, Span, tone, Water, Wedge } from './parts-a.jsx';

const Mast = ({ x = 40, y = 96, base = 150, s = 1, tilt = 0 }) => <Dish x={x} y={y} base={base} s={s} tilt={tilt} />;

function ClapEcho() {
  return <><Guide d="M10 142H392" dash="" color={tone.frame} /><Person x={52} ground={142} /><path d="M330 24h26v118h-26Z" fill={tone.frame} fillOpacity=".25" stroke={tone.frame} strokeWidth="2" />
    <Sent x1={78} y1={70} x2={322} y2={70} /><Echo x1={322} y1={106} x2={78} y2={106} /><Mark x={200} y={60}>clap travels to the wall</Mark><Mark x={200} y={128}>echo travels back</Mark><Mark x={343} y={162}>wall</Mark>
    <Mark x={52} y={162}>you</Mark></>;
}

function EchoFromPlane() {
  const at = [286, 62];
  const rays = [[52, 40], [90, 34], [128, 38], [-8, 44], [-52, 38], [-92, 34], [-128, 36]];
  return <><Mast x={42} y={140} base={186} tilt={18} /><Guide d="M10 186H392" dash="" color={tone.frame} />
    <Fronts x={42} y={140} radii={[60, 90, 120, 150, 180]} from={8} to={28} fade={0.4} /><Plane x={at[0]} y={at[1]} s={1.15} flip />
    {rays.map(([angle, length]) => { const a = angle * Math.PI / 180; const p = r => [at[0] + r * Math.cos(a), at[1] - r * Math.sin(a) * 0.9]; const [x1, y1] = p(34); const [x2, y2] = p(34 + length * 0.7); return <Arrow key={angle} x1={x1} y1={y1} x2={x2} y2={y2} color={tone.ground} width={1.8} dashed="4 4" />; })}
    <Echo x1={262} y1={86} x2={80} y2={146} /><Mark x={108} y={64}>wave sent out</Mark><Mark x={212} y={134} anchor="start">echo: the small part</Mark><Mark x={212} y={152} anchor="start">that heads for the antenna</Mark><Mark x={392} y={176} anchor="end" color={c.muted}>most goes elsewhere</Mark></>;
}

function KnownStart() {
  const x = us => 34 + us * 3.3;
  const near = delayUs(5); const far = delayUs(12);
  return <><Guide d={`M${x(0)} 112H388`} dash="" color={tone.frame} /><Burst x={x(0)} y={84} w={34} a={20} /><Burst x={x(near)} y={96} w={34} a={11} color={tone.echo} /><Burst x={x(far)} y={104} w={34} a={6} color={tone.echo} />
    <Mark x={x(0) - 22} y={50} anchor="start" color={tone.sent}>sent</Mark><Mark x={x(near)} y={74} color={tone.echo}>first echo</Mark><Mark x={x(far)} y={88} color={tone.echo}>second echo</Mark>
    <Span x1={x(0)} x2={x(near)} y1={132} y2={132} /><Mark x={x(near / 2)} y={152}>short wait</Mark><Span x1={x(0)} x2={x(far)} y1={170} y2={170} /><Mark x={x(far / 2)} y={190}>long wait</Mark><Note x={388} y={130} anchor="end">time</Note></>;
}

function RangeRing() {
  const o = [200, 124]; const r = 96;
  const [px, py] = bearing(...o, r, 60);
  return <><circle cx={o[0]} cy={o[1]} r={r} fill="none" stroke={tone.echo} strokeWidth="2.4" strokeDasharray="7 5" />
    <Wedge x={o[0]} y={o[1]} r={r + 18} from={52} to={68} /><Dots points={[bearing(...o, r, 150), bearing(...o, r, 230), bearing(...o, r, 320)]} open r={5} /><Dots points={[[px, py]]} r={6.5} />
    <circle cx={o[0]} cy={o[1]} r="5" fill={c.ink} /><Mark x={o[0]} y={o[1] + 24}>radar</Mark><Guide d={`M${o[0]} ${o[1]}L${o[0] - r} ${o[1]}`} /><Mark x={o[0] - r / 2} y={o[1] - 9}>10 km</Mark>
    <path d={`M${o[0]} 20v-12m-5 6l5 -6l5 6`} fill="none" stroke={c.ink} strokeWidth="2" /><Mark x={o[0] + 14} y={18} anchor="start">north</Mark>
    <Mark x={326} y={74} anchor="start">direction</Mark><Mark x={326} y={92} anchor="start">settles it</Mark><Mark x={8} y={206} anchor="start" color={c.muted}>hollow: also 10 km</Mark></>;
}

function DropsScatter() {
  const drops = [[232, 52], [268, 96], [236, 138], [310, 66], [312, 126]];
  return <>{[0, 1, 2].map(k => <Line key={k} d={`M${70 + 26 * k} 40V156`} color={tone.sent} width={2.4} />)}<Sent x1={132} y1={98} x2={188} y2={98} /><Mark x={104} y={28}>wave arrives</Mark>
    {drops.map(([x, y], k) => <g key={k}><path d={`M${x} ${y - 11}q9 12 0 18q-9 -6 0 -18Z`} fill={tone.frame} fillOpacity=".35" stroke={tone.frame} strokeWidth="1.8" /><circle cx={x} cy={y} r="17" fill="none" stroke={tone.echo} strokeWidth="1.8" strokeDasharray="4 3" /></g>)}
    <Mark x={276} y={28}>each drop sends a little everywhere</Mark><Echo x1={210} y1={176} x2={36} y2={176} /><Mark x={222} y={181} anchor="start">what reaches the antenna</Mark></>;
}

function SendReceiveMeasure() {
  return <><Mast x={122} y={62} base={96} s={1.1} tilt={6} /><RainCloud x={330} y={44} s={0.95} /><Sent x1={152} y1={46} x2={286} y2={34} /><Echo x1={286} y1={62} x2={152} y2={70} />
    <Mark x={218} y={26}>out</Mark><Mark x={218} y={90}>echo</Mark><Chain y={132} h={48} w={85.25} items={[['transmitter', tone.sent, 'makes']]} /><Chain y={132} h={48} x={108.25} w={281.75} gap={13} items={[['receiver', tone.echo, 'strengthens'], ['processor', tone.echo, 'estimates'], ['display', tone.frame, 'shows']]} />
    <Sent x1={53} y1={130} x2={106} y2={92} width={2} /><Echo x1={132} y1={96} x2={152} y2={130} width={2} /></>;
}

function Stopwatch() {
  const x = us => 54 + us * 128;
  return <FigurePlot x={54} y={34} w={330} h={92} xDomain={[0, 2.58]} yDomain={[0, 1.15]} xTicks={[0, 1, 2]} xLabel="Time since the pulse left (µs)">{(px, py) => <>
    <rect x={px(0)} y={py(1)} width={px(0.22) - px(0)} height={py(0) - py(1)} fill={tone.sent} fillOpacity=".35" stroke={tone.sent} strokeWidth="2" /><rect x={px(2)} y={py(0.4)} width={px(0.22) - px(0)} height={py(0) - py(0.4)} fill={tone.echo} fillOpacity=".35" stroke={tone.echo} strokeWidth="2" strokeDasharray="5 3" />
    <Mark x={px(0.28)} y={py(0.86)} anchor="start">pulse sent: clock starts</Mark><Mark x={px(2.11)} y={py(0.4) - 9}>echo</Mark><Span x1={px(0)} x2={px(2)} y1={py(0.22)} y2={py(0.22)} /><Mark x={px(1.05)} y={py(0.3)}>{`echo delay ${delayUs(0.3).toFixed(0)} µs`}</Mark></>}</FigurePlot>;
}

function OutAndBack() {
  return <><Guide d="M10 122H392" dash="" color={tone.frame} /><Mast x={42} y={72} base={122} /><Building x={352} base={122} w={36} h={84} /><Sent x1={70} y1={56} x2={330} y2={56} /><Echo x1={330} y1={90} x2={70} y2={90} />
    <Mark x={200} y={46}>300 m out, 1 µs</Mark><Mark x={200} y={110}>300 m back, 1 µs</Mark><Span x1={42} x2={334} y1={140} y2={140} /><Mark x={190} y={160}>range R = 300 m</Mark><Mark x={200} y={186} color={c.muted}>{`600 m in ${delayUs(0.3).toFixed(0)} µs, so halve it`}</Mark></>;
}

function MicrosecondRuler() {
  const x = m => 32 + m * 0.74;
  return <><Mark x={200} y={20}>Echo delay (µs)</Mark><Line d={`M${x(0)} 48H${x(480)}`} color={tone.echo} width={3} />{[0, 1, 2, 3].map(us => { const at = x(rangeKmOf(us) * 1e3); return <g key={us}><Line d={`M${at} 40v16`} color={tone.echo} width={2.4} /><Mark x={at} y={36} mono>{us}</Mark><Guide d={`M${at} 58V94`} /></g>; })}
    <Line d={`M${x(0)} 102H${x(480)}`} color={c.ink} width={3} />{[0, 150, 300, 450].map(m => <g key={m}><Line d={`M${x(m)} 94v16`} color={c.ink} width={2.4} /><Mark x={x(m)} y={128} mono>{m}</Mark></g>)}<Mark x={200} y={150}>Range (m)</Mark>
    <rect x={x(0)} y={66} width={x(15) - x(0)} height="18" fill={tone.fault} fillOpacity=".4" stroke={tone.fault} strokeWidth="1.6" /><Mark x={x(15) + 8} y={80} anchor="start" color={tone.fault}>0.1 µs or 15 m</Mark></>;
}

function LookDirection() {
  const o = [180, 122];
  const marks = [[0, '000°', 0, -8, 'middle'], [90, '090°', 8, 5, 'start'], [180, '180°', 0, 18, 'middle'], [270, '270°', -8, 5, 'end']];
  return <><circle cx={o[0]} cy={o[1]} r="90" fill="none" stroke={tone.frame} strokeWidth="2" />{Array.from({ length: 36 }, (_, k) => { const [a, b] = bearing(...o, 90, k * 10); const [d, e] = bearing(...o, k % 9 ? 84 : 76, k * 10); return <path key={k} d={`M${a} ${b}L${d} ${e}`} stroke={tone.frame} strokeWidth="1.5" />; })}
    <Wedge x={o[0]} y={o[1]} r={86} from={52} to={68} /><Line d={`M${o.join(' ')}L${bearing(...o, 86, 60).join(' ')}`} color={tone.sent} width={2.6} /><AngleArc cx={o[0]} cy={o[1]} r={38} startDeg={-90} endDeg={-30} color={c.ink} />
    {marks.map(([a, text, dx, dy, anchor]) => { const [x, y] = bearing(...o, 90, a); return <Mark key={a} x={x + dx} y={y + dy} anchor={anchor}>{text}</Mark>; })}<Mark x={o[0] + 24} y={o[1] - 46} mono>060°</Mark>
    <Mark x={286} y={58} anchor="start">beam spreads</Mark><Mark x={286} y={76} anchor="start">to both sides</Mark><circle cx={o[0]} cy={o[1]} r="4" fill={c.ink} /></>;
}

function PlanAndSide() {
  const hill = sceneReturns[0]; const rain = sceneReturns[1]; const k = 5.1;
  const o = [24, 168]; const s = [214, 168];
  return <><Mark x={98} y={16}>from above</Mark><Mark x={300} y={16}>from the side</Mark>
    <path d={`M${o[0]} 28V${o[1]}H180`} fill="none" stroke={tone.frame} strokeWidth="1.6" /><path d={`M${s[0]} 28V${s[1]}H388`} fill="none" stroke={tone.frame} strokeWidth="1.6" />
    {[10, 20].map(r => { const a = bearing(...o, r * k, 0); const b = bearing(...o, r * k, 90); return <path key={r} d={`M${a.join(' ')}A${r * k} ${r * k} 0 0 1 ${b.join(' ')}`} fill="none" stroke={c.grid} strokeWidth="1.6" />; })}
    {[[hill, false], [rain, true]].map(([item, open]) => <Dots key={item.name} points={[bearing(...o, item.range * k, item.bearing)]} r={6} open={open} />)}<Mark x={96} y={54} anchor="start">hill, rain</Mark>
    <path d={`M${s[0] + 70} ${s[1]}Q${s[0] + 117} ${s[1] - 46} ${s[0] + 160} ${s[1]}Z`} fill={tone.ground} fillOpacity=".25" stroke={tone.ground} strokeWidth="1.8" /><Dots points={[[s[0] + hill.range * k, s[1] - 23]]} r={6} /><Dots points={[[s[0] + rain.range * k, s[1] - rain.height * 11]]} open r={6} />
    <Guide d={`M${s[0]} ${s[1]}L${s[0] + rain.range * k} ${s[1] - rain.height * 11}`} color={tone.echo} dash="6 4" /><Mark x={s[0] + 70} y={s[1] - 98} color={c.ink}>rain</Mark><Mark x={s[0] + 130} y={s[1] - 34} anchor="start">hill</Mark>
    <Mark x={102} y={188}>east</Mark><Mark x={18} y={42} anchor="start" color={c.muted}> </Mark><Mark x={300} y={188}>distance along ground</Mark></>;
}

function HillShadow() {
  return <><Land points={[[10, 150], [116, 150], [146, 118], [176, 74], [204, 118], [236, 150], [392, 150]]} base={164} /><Mast x={36} y={104} base={150} tilt={8} />
    <path d="M176 74L392 28V150H236L204 118Z" fill={tone.fault} fillOpacity=".12" /><Guide d="M50 101L176 74L392 28" color={tone.sent} /><Building x={300} base={150} w={34} h={36} /><RainCloud x={300} y={-2 + 34} s={0.6} drops={false} />
    <Echo x1={160} y1={84} x2={62} y2={105} width={2} /><Mark x={264} y={84} anchor="start" color={tone.fault}>hidden: no echo</Mark><Mark x={104} y={64}>hill answers</Mark><Mark x={300} y={182}>a blank here proves nothing</Mark></>;
}

function SlantTriangle() {
  const k = 34; const o = [84, 172]; const p = [o[0] + 3 * k, o[1] - 4 * k];
  return <><Guide d="M20 172H380" dash="" color={tone.frame} /><Dish x={o[0]} y={o[1] - 6} s={0.8} tilt={50} /><Echo x1={p[0] - 6} y1={p[1] + 8} x2={o[0] + 14} y2={o[1] - 20} /><Guide d={`M${p[0]} ${p[1] + 6}V${o[1]}`} color={c.ink} /><Plane x={p[0] + 6} y={p[1]} s={0.8} />
    <Span x1={o[0]} x2={p[0]} y1={o[1] + 14} y2={o[1] + 14} /><Mark x={o[0] + 51} y={o[1] + 34}>3 km along ground</Mark><Mark x={p[0] + 10} y={o[1] - 62} anchor="start">4 km up</Mark><Mark x={o[0] + 38} y={o[1] - 84} anchor="end" color={tone.echo}>5 km slant range</Mark>
    <Note x={262} y={64} anchor="start">the delay</Note><Note x={262} y={82} anchor="start">gives only this 5</Note></>;
}

function SampleClock() {
  const x = n => 22 + n * 10.6; const long = 10; const level = n => (n >= 0 && n < long ? 0.95 : n >= 22 && n < 22 + long ? 0.5 : 0);
  const got = sampleRange({ sample: 22 });
  return <><Line d={`M${x(0)} 104H${x(34)}`} />{Array.from({ length: 34 }, (_, n) => { const sent = n < long; const h = 62 * level(n); const color = sent ? tone.sent : h ? tone.echo : tone.ground; return <g key={n}><path d={`M${x(n)} 104v${-h}`} stroke={color} strokeWidth="1.8" /><circle cx={x(n)} cy={104 - h} r="3.2" fill={sent || h ? color : c.plot} stroke={color} strokeWidth="1.5" /></g>; })}
    <Mark x={x(0) - 8} y={32} anchor="start" color={tone.sent}>pulse from 0</Mark><Mark x={x(27)} y={60} color={tone.echo}>echo from 22</Mark>{[0, 10, 22, 32].map(n => <Mark key={n} x={x(n)} y={124} mono>{n}</Mark>)}<Note x={x(17)} y={142}>sample number, one every 0.1 µs</Note>
    <rect x={x(0)} y={156} width={x(2) - x(0)} height="16" fill={tone.fault} fillOpacity=".35" stroke={tone.fault} strokeWidth="1.6" /><rect x={x(2)} y={156} width={x(22) - x(2)} height="16" fill={tone.echo} fillOpacity=".2" stroke={tone.echo} strokeWidth="1.6" />
    <Mark x={x(12)} y={169}>{`${got.delay.toFixed(1)} µs of travel`}</Mark><Mark x={x(0) - 8} y={192} anchor="start" color={tone.fault}>0.2 µs inside the receiver</Mark><Mark x={390} y={169} anchor="end">{`${got.rangeM.toFixed(0)} m`}</Mark></>;
}

function WidthAndBins() {
  const far = twoEchoes({ widthUs: 1, separation: 300 }); const near = twoEchoes({ widthUs: 1, separation: 60 });
  const plot = (model, y, title) => <FigurePlot x={30} y={y} w={356} h={64} xDomain={[-180, 480]} yDomain={[0, 2]} xTicks={y > 100 ? [0, 150, 300, 450] : []} xLabel={y > 100 ? 'Range from the first reflector (m)' : undefined}>{(px, py) => <>
    {Array.from({ length: 45 }, (_, k) => -180 + 15 * k).map(v => <path key={v} d={`M${px(v)} ${py(0)}v-5`} stroke={tone.frame} strokeWidth="1" />)}
    <path d={linePath(samples(model.power, -180, 480, 220), px, py)} fill={tone.echo} fillOpacity=".15" stroke={tone.echo} strokeWidth="2.6" /><Mark x={px(-172)} y={y + 4} anchor="start">{title}</Mark></>}</FigurePlot>;
  return <>{plot(far, 22, '300 m apart: two separate bumps')}{plot(near, 122, '60 m apart: too close to separate')}<Mark x={386} y={104} anchor="end" color={c.muted}>small ticks: 15 m bins</Mark></>;
}

function FoldedEcho() {
  const m = pulseTrain({ prf: 1250, rangeKm: 150 }); const x = ms => 24 + ms * 200;
  const pulse = (at, h, color, dash) => <rect x={x(at)} y={92 - h} width="9" height={h} fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.8" strokeDasharray={dash} />;
  return <><Line d="M20 92H390" />{[0, 1, 2].map(k => <g key={k}>{pulse(k * m.interval, 54, tone.sent)}<Mark x={x(k * m.interval) + (k === 2 ? 2 : 4)} y={30}>{'ABC'[k]}</Mark></g>)}{pulse(m.delay, 28, tone.echo, '4 3')}{pulse(m.delay + m.interval - 0.0, 0, tone.echo)}<Mark x={x(m.delay) + 14} y={58} anchor="start" color={tone.echo}>echo of A</Mark>
    <Span x1={x(0)} x2={x(m.delay)} y1={112} y2={112} color={tone.truth} dashed="6 4" /><Mark x={x(0.42)} y={132} color={tone.truth}>true delay 1.0 ms: 150 km</Mark><Span x1={x(m.interval)} x2={x(m.delay)} y1={150} y2={150} color={tone.fault} width={2.2} /><Mark x={x(0.9)} y={172} color={tone.fault}>{`counted from B: 0.2 ms, ${m.apparentKm.toFixed(0)} km`}</Mark></>;
}

function SignalChain() {
  const row = [['clock', tone.frame], ['transmitter', tone.sent], ['antenna', c.ink], ['receiver', tone.echo], ['processor', tone.echo], ['display', tone.frame]];
  const notes = ['starts the timing', 'shapes and strengthens the wave', 'sends it and collects the echo', 'makes a weak echo into numbers', 'turns numbers into range or motion', 'shows the answer'];
  return <>{row.map(([name, color], k) => <g key={name}><rect x={14} y={10 + 36 * k} width={104} height={26} rx="5" fill={color} fillOpacity=".12" stroke={color} strokeWidth="1.8" /><Mark x={66} y={28 + 36 * k}>{name}</Mark><Note x={132} y={28 + 36 * k} anchor="start" color={c.ink}>{notes[k]}</Note>{k > 0 && <Arrow x1={66} y1={36 * k} x2={66} y2={10 + 36 * k} color={tone.frame} width={2} head={6} />}</g>)}</>;
}

function Bistatic() {
  const { a, b } = bistaticEllipse(6, 10); const k = 26; const o = [200, 120]; const t = [o[0] - 3 * k, o[1]]; const r = [o[0] + 3 * k, o[1]];
  const at = angle => [o[0] + a * k * Math.cos(angle), o[1] - b * k * Math.sin(angle)]; const p = at(1.2); const other = at(-2.4);
  return <><ellipse cx={o[0]} cy={o[1]} rx={a * k} ry={b * k} fill="none" stroke={tone.echo} strokeWidth="2.2" strokeDasharray="7 5" />
    {[p, other].map(([x, y], i) => <g key={i} opacity={i ? 0.75 : 1}><Sent x1={t[0]} y1={t[1]} x2={x} y2={y} width={i ? 1.6 : 2.6} /><Echo x1={x} y1={y} x2={r[0]} y2={r[1]} width={i ? 1.6 : 2.6} /><circle cx={x} cy={y} r="6" fill={i ? c.plot : tone.echo} stroke={tone.echo} strokeWidth="2" /></g>)}
    <circle cx={t[0]} cy={t[1]} r="6" fill={tone.sent} /><circle cx={r[0]} cy={r[1]} r="6" fill={tone.echo} /><Mark x={t[0] - 8} y={t[1] - 12}>sender</Mark><Mark x={r[0] + 10} y={r[1] - 12}>receiver</Mark>
    <Guide d={`M${t[0]} ${t[1]}H${r[0]}`} color={c.ink} /><Mark x={o[0]} y={o[1] - 7}>6 km</Mark><Mark x={200} y={250} color={c.ink}>out + back = 10 km all round the curve</Mark></>;
}

function SlantToGround() {
  const p = localPosition({ range: 10, azimuth: 30, elevation: 12 }); const k = 27; const o = [40, 92];
  const x = o[0] + p.ground * k; const m = [70, 252]; const kk = 13.5; const q = [m[0] + p.east * kk, m[1] - p.north * kk];
  return <><Note x={12} y={18} anchor="start">from the side</Note><Guide d="M20 92H390" dash="" color={tone.frame} /><Echo x1={x} y1={o[1] - p.up * k} x2={o[0] + 6} y2={o[1] - 2} /><Guide d={`M${x} ${o[1] - p.up * k}V${o[1]}`} color={c.ink} /><circle cx={x} cy={o[1] - p.up * k} r="5.5" fill={tone.echo} />
    <Mark x={150} y={48} color={tone.echo}>slant 10.0 km</Mark><Mark x={x + 10} y={68} anchor="start">{`${p.up.toFixed(2)} km up`}</Mark><AngleArc cx={o[0]} cy={o[1]} r={92} startDeg={-12} endDeg={0} color={c.ink} /><Mark x={o[0] + 98} y={88} anchor="start" mono>12°</Mark><Mark x={200} y={112}>{`ground ${p.ground.toFixed(2)} km`}</Mark>
    <Note x={12} y={138} anchor="start">from above</Note><path d={`M${m[0]} 146V${m[1]}H190`} fill="none" stroke={tone.frame} strokeWidth="1.8" /><Mark x={m[0]} y={272}>radar</Mark><Mark x={m[0] - 8} y={166} anchor="end">north</Mark><Mark x={196} y={257} anchor="start">east</Mark><Line d={`M${m.join(' ')}L${q.join(' ')}`} color={tone.echo} dash="6 4" /><circle cx={q[0]} cy={q[1]} r="5.5" fill={tone.echo} /><AngleArc cx={m[0]} cy={m[1]} r={34} startDeg={-90} endDeg={-60} color={c.ink} /><Mark x={m[0] + 15} y={m[1] - 44} mono anchor="start">030°</Mark>
    <Card x={226} y={164} w={158} title="local position" rows={[['east', `${p.east.toFixed(2)} km`], ['north', `${p.north.toFixed(2)} km`], ['up', `${p.up.toFixed(2)} km`]]} /></>;
}

export default {
  'clap-and-echo': [172, ClapEcho], 'listening-for-an-echo': [196, EchoFromPlane], 'known-start': [200, KnownStart],
  'range-ring': [230, RangeRing], 'drops-scatter': [196, DropsScatter], 'what-is-radar': [190, SendReceiveMeasure],
  'pulse-stopwatch': [174, Stopwatch], 'how-an-echo-measures-distance': [196, OutAndBack], 'microsecond-ruler': [160, MicrosecondRuler],
  'look-direction': [236, LookDirection], 'from-echo-to-display': [198, PlanAndSide], 'hill-shadow': [192, HillShadow],
  'slant-triangle': [214, SlantTriangle], 'sample-clock': [202, SampleClock], 'pulse-echo': [234, WidthAndBins], 'folded-echo': [184, FoldedEcho],
  'radar-signal-chain': [228, SignalChain], 'architecture-viewing-geometry': [262, Bistatic], 'slant-to-ground': [284, SlantToGround],
};
