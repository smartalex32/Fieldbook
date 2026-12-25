import React from 'react';
import { circularField, rectangularField } from '../labs/aperture-models.js';
import { hornShare, pointingLossDb } from '../labs/field-models.js';
import { bands, circularCutoffHz, CIRCULAR_ROOTS, cutoffHz, propagation } from '../labs/waveguide-models.js';
import { Arrow, c, Curve, Dot, FigurePlot, Fronts, Guide, Mark, Note, samples, show, Span, tone, Trace, Wave } from './parts.jsx';

const rad = degrees => degrees * Math.PI / 180;
const outline = points => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
const decibels = (value, floor) => Math.max(floor, 20 * Math.log10(Math.max(value, 1e-5)));
const wr90 = bands.wr90;

/* Apertures, horns and reflectors */

function WideOrNarrow() {
  return <>{[[92, 60, 'wide opening'], [290, 12, 'narrow opening']].map(([x, half, name]) => <g key={name}>{[-46, -30, -14].map(dx => <path key={dx} d={`M${x + dx} 30V170`} stroke={tone.sent} strokeWidth="2.2" />)}<path d={`M${x} 26V${100 - half}M${x} ${100 + half}V174`} stroke={tone.frame} strokeWidth="7" />
    {half > 30 ? [18, 36, 54, 72].map(dx => <path key={dx} d={`M${x + dx - 5} ${100 - half - dx * 0.12}Q${x + dx + 5} ${100 - half * 0.7} ${x + dx + 5} 100T${x + dx - 5} ${100 + half + dx * 0.12}`} fill="none" stroke={tone.sent} strokeWidth="2.2" />) : <Fronts x={x} y={100} radii={[22, 40, 58, 74]} from={-78} to={78} />}<Mark x={x} y={196}>{name}</Mark><Note x={x} y={214}>{half > 30 ? 'the beam stays together' : 'the beam spreads'}</Note></g>)}</>;
}

function EvenOrTapered() {
  const field = { uniform: a => rectangularField('uniform', 8, Math.sin(rad(a))), cosine: a => rectangularField('cosine', 8, Math.sin(rad(a))) };
  return <>{[['uniform', 58, tone.back, 'even'], ['cosine', 154, tone.sent, 'fades at the edges']].map(([key, y, color, name]) => <g key={key}><path d={`M66 ${y - 36}V${y + 36}`} stroke={tone.frame} strokeWidth="3" />{[-32, -21, -10.5, 0, 10.5, 21, 32].map(dy => { const size = key === 'uniform' ? 1 : Math.cos(Math.PI * dy / 72); return <Arrow key={dy} x1={66} y1={y + dy} x2={66 + 12 + 34 * size} y2={y + dy} color={color} width={2.2} head={6} />; })}<Mark x={76} y={y + 56}>{name}</Mark>
    <FigurePlot x={182} y={y - 36} w={200} h={66} xDomain={[-30, 30]} yDomain={[-40, 0]} xTicks={[]} yTicks={[-40, -20, 0]}>{(px, py) => <><path d={outline([[px(-30), py(-40)], ...samples(a => decibels(field[key](a), -40), -30, 30, 300).map(([a, v]) => [px(a), py(v)]), [px(30), py(-40)]])} fill={color} fillOpacity=".12" stroke={color} strokeWidth="2.2" /></>}</FigurePlot></g>)}<Note x={282} y={108}>sidelobes −13 dB</Note><Note x={282} y={204}>−23 dB, wider beam</Note><Mark x={62} y={14}>field in the opening</Mark><Mark x={282} y={14}>far pattern (dB)</Mark></>;
}

const bowl = (x, y, r, f, count = 24) => Array.from({ length: count + 1 }, (_, k) => { const dy = -r + 2 * r * k / count; return [x + dy * dy / (4 * f), y + dy]; });
function OpeningLosses() {
  const [x, y, r, f] = [44, 100, 74, 70];
  return <><path d={outline(bowl(x, y, r, f))} fill="none" stroke={c.ink} strokeWidth="5" /><path d={`M${x + f + 14} ${y - 8}l-14 8 14 8Z`} fill={tone.current} />{[-56, -24, 24, 56].map(dy => <g key={dy}><path d={`M${x + f} ${y}L${x + dy * dy / (4 * f) + 3} ${y + dy}`} stroke={tone.sent} strokeWidth="1.8" /><Arrow x1={x + dy * dy / (4 * f) + 3} y1={y + dy} x2={186} y2={y + dy} color={tone.sent} width={1.8} /></g>)}<Arrow x1={x + f} y1={y} x2={62} y2={10} color={tone.fault} width={2.4} dashed="6 4" /><Arrow x1={x + f} y1={y} x2={62} y2={190} color={tone.fault} width={2.4} dashed="6 4" /><Mark x={122} y={18} anchor="start" color={tone.fault}>spillover misses the dish</Mark><Mark x={128} y={94} anchor="start">feed</Mark>
    <path d="M296 176C262 146 262 60 296 34" fill="none" stroke={tone.frame} strokeWidth="2" strokeDasharray="5 4" /><path d={outline(Array.from({ length: 41 }, (_, k) => { const t = k / 40; return [296 - 25.5 * 4 * t * (1 - t) + 4.5 * Math.sin(17 * t) * Math.sin(Math.PI * t), 34 + 142 * t]; }))} fill="none" stroke={c.ink} strokeWidth="3.4" /><Mark x={306} y={92} anchor="start">real surface</Mark><Note x={306} y={112} anchor="start">bumps are</Note><Note x={306} y={129} anchor="start">exaggerated</Note></>;
}

function BeamFromWidth() {
  return <FigurePlot x={52} y={36} w={330} h={142} xDomain={[-15, 15]} yDomain={[-40, 0]} xTicks={[[-15, '−15°'], [-10, '−10°'], [-5, '−5°'], [0, '0°'], [5, '5°'], [10, '10°'], [15, '15°']]} yTicks={[-40, -30, -20, -10, [-3, '−3']]} xLabel="Angle from straight ahead" yLabel="Level (dB)">{(px, py) => <><Curve points={samples(a => decibels(rectangularField('uniform', 10, Math.sin(rad(a))), -40), -15, 15, 480)} px={px} py={py} tone={tone.sent} width={2.6} /><Guide d={`M${px(-2.54)} ${py(-3)}H${px(2.54)}`} color={tone.limit} dash="none" width={3} /><Mark x={px(3.4)} y={py(-4)} anchor="start" color={tone.limit}>half power: 5.1° wide</Mark><Dot x={px(5.74)} y={py(-39)} color={tone.fault} /><Mark x={px(6.3)} y={py(-30.5)} anchor="start" color={tone.fault}>null at 5.7°</Mark><Mark x={px(-8.3)} y={py(-10.4)}>−13.3 dB</Mark></>}</FigurePlot>;
}

function RoundTapers() {
  const at = taper => a => decibels(circularField(taper, 10, Math.sin(rad(a))), -40);
  return <FigurePlot x={48} y={34} w={334} h={142} xDomain={[-18, 18]} yDomain={[-40, 0]} xTicks={[[-18, '−18°'], [-9, '−9°'], [0, '0°'], [9, '9°'], [18, '18°']]} yTicks={[-40, -30, -20, -10, 0]} xLabel="Angle from straight ahead" yLabel="Level (dB)">{(px, py) => <><Curve points={samples(at('uniform'), -18, 18, 240)} px={px} py={py} tone={tone.back} dash="6 4" width={2.2} /><Curve points={samples(at('parabolic'), -18, 18, 240)} px={px} py={py} tone={tone.sent} width={2.8} /><Mark x={px(5)} y={py(-6)} anchor="start" color={tone.back}>even: 5.9° wide</Mark><Mark x={px(-5)} y={py(-6)} anchor="end" color={tone.sent}>tapered: 7.3°</Mark></>}</FigurePlot>;
}

function AreaToDirectivity() {
  return <>{[[70, () => 1, 'even', '1.00', tone.back], [200, s => Math.cos(Math.PI * s / 2), 'cosine, one way', '0.81', tone.sent], [330, s => 1 - s * s, 'parabolic, round', '0.75', tone.total]].map(([x, field, name, share, color]) => <g key={name}><path d={outline([[x - 46, 120], ...samples(field, -1, 1, 40).map(([s, v]) => [x + 46 * s, 120 - 76 * v]), [x + 46, 120]])} fill={color} fillOpacity=".25" stroke={color} strokeWidth="2.4" /><path d={`M${x - 52} 122H${x + 52}`} stroke={tone.frame} strokeWidth="5" /><Mark x={x} y={28}>{name}</Mark><Mark x={x} y={148} mono>{share}</Mark></g>)}<Note x={200} y={172}>share of 4πA/λ² that is kept</Note></>;
}

function HornPlanes() {
  const [x, y, w, h] = [110, 42, 190, 120];
  return <><rect x={x} y={y} width={w} height={h} fill={tone.sent} fillOpacity=".08" stroke={tone.frame} strokeWidth="4" />{[0.1, 0.23, 0.365, 0.5, 0.635, 0.77, 0.9].map(u => { const size = Math.sin(Math.PI * u) * 44; return <Arrow key={u} x1={x + w * u} y1={y + h / 2 + size} x2={x + w * u} y2={y + h / 2 - size} color={tone.sent} width={2.4} />; })}<Trace value={t => Math.sin(Math.PI * t)} x1={x} x2={x + w} y={y + h + 48} a={34} color={tone.total} /><path d={`M${x} ${y + h + 49}H${x + w}`} stroke={tone.frame} strokeWidth="1.4" /><Mark x={x + w / 2} y={y + h + 68}>H-plane: cosine shape</Mark><path d={`M${x - 24} ${y + 2}H${x - 50}V${y + h - 2}H${x - 24}`} fill={tone.total} fillOpacity=".15" stroke={tone.total} strokeWidth="2.4" /><path d={`M${x - 24} ${y}V${y + h}`} stroke={tone.frame} strokeWidth="1.4" /><Mark x={12} y={y - 18} anchor="start">E-plane: even</Mark><Mark x={x + w + 14} y={y + 50} anchor="start">looking into</Mark><Mark x={x + w + 14} y={y + 68} anchor="start">the horn</Mark><Mark x={x + w / 2} y={24}>electric field</Mark></>;
}

function HornPhase() {
  const [ax, y, L, half] = [40, 112, 236, 78]; const edge = Math.hypot(L, half);
  return <><path d={`M8 ${y - 14}H${ax + 42}L${ax + L} ${y - half}M8 ${y + 14}H${ax + 42}L${ax + L} ${y + half}`} fill="none" stroke={tone.frame} strokeWidth="5" strokeLinejoin="round" /><Guide d={`M${ax} ${y}L${ax + 42} ${y - 14}M${ax} ${y}L${ax + 42} ${y + 14}M${ax + L} ${y - half}V${y + half}`} /><Dot x={ax} y={y} /><path d={`M${ax} ${y}H${ax + L}`} stroke={tone.sent} strokeWidth="2.2" /><path d={`M${ax + 42} ${y - 14}L${ax + L} ${y - half}`} stroke={tone.back} strokeWidth="2" strokeDasharray="6 4" /><Fronts x={ax} y={y} radii={[110, 160, 210]} from={-17} to={17} width={1.8} /><Fronts x={ax} y={y} radii={[L]} from={-18.3} to={18.3} color={tone.total} width={3} /><path d={`M${ax + L * L / edge} ${y - half * L / edge}L${ax + L} ${y - half}`} stroke={tone.limit} strokeWidth="6" /><Mark x={ax - 4} y={y + 40} >virtual</Mark><Mark x={ax - 4} y={y + 57}>apex</Mark><Mark x={ax + L + 14} y={y - half + 4} anchor="start" color={tone.limit}>extra path</Mark><Mark x={ax + L + 14} y={y + 5} anchor="start">flat opening</Mark><Mark x={ax + L + 14} y={y + 30} anchor="start" color={tone.total}>curved front</Mark><Span x1={ax} y1={212} x2={ax + L} y2={212} /><Mark x={ax + L / 2} y={232}>ρ, apex to opening</Mark></>;
}

function BestOpening() {
  const plain = w => 4 * Math.PI * 4 * w * 0.81; const real = w => 4 * Math.PI * 4 * w * hornShare(w, 10, 'cosine');
  const db = v => 10 * Math.log10(v);
  return <FigurePlot x={48} y={34} w={334} h={134} xDomain={[2, 12]} yDomain={[17, 28]} xTicks={[2, 4, 6, 8, 10, 12]} yTicks={[18, 21, 24, 27]} xLabel="Opening width (wavelengths)" yLabel="Directivity (dBi)">{(px, py) => { const best = samples(real, 2, 12, 200).reduce((a, b) => b[1] > a[1] ? b : a); return <><Curve points={samples(w => db(plain(w)), 2, 12, 60)} px={px} py={py} tone={tone.back} dash="6 4" /><Curve points={samples(w => db(real(w)), 2, 12, 100)} px={px} py={py} tone={tone.sent} width={2.8} /><Dot x={px(best[0])} y={py(db(best[1]))} r={6} /><Mark x={px(best[0])} y={py(db(best[1])) + 26}>best width</Mark><Mark x={px(8.4)} y={py(26.8)} anchor="end" color={tone.back}>if the phase stayed flat</Mark><Mark x={px(11.7)} y={py(17.5)} anchor="end" color={tone.sent}>with the phase error</Mark></>; }}</FigurePlot>;
}

function FlatFront() {
  const [x, y, r, f] = [40, 112, 88, 76]; const plane = 262;
  return <><path d={outline(bowl(x, y, r, f))} fill="none" stroke={c.ink} strokeWidth="5" />{[-78, -46, 46, 78].map(dy => { const sx = x + dy * dy / (4 * f) + 3; return <g key={dy}><path d={`M${x + f} ${y}L${sx} ${y + dy}`} stroke={tone.sent} strokeWidth="2" /><Arrow x1={sx} y1={y + dy} x2={plane - 2} y2={y + dy} color={tone.sent} width={2} /></g>; })}<Dot x={x + f} y={y} r={6} color={tone.current} /><Mark x={x + f + 12} y={y + 5} anchor="start">focus, with the feed</Mark><path d={`M${plane} 20V204`} stroke={tone.total} strokeWidth="3" /><path d={`M${plane + 16} 20V204M${plane + 32} 20V204`} stroke={tone.sent} strokeWidth="2.2" /><Arrow x1={plane + 40} y1={y} x2={plane + 74} y2={y} color={tone.sent} width={3} /><Mark x={plane + 42} y={42} anchor="start" color={tone.total}>flat front</Mark><Note x={plane + 42} y={62} anchor="start">every path</Note><Note x={plane + 42} y={79} anchor="start">is as long</Note><Span x1={12} y1={y - r} x2={12} y2={y + r} /><Mark x={24} y={y + 5} anchor="start">D</Mark></>;
}

function SurfaceError() {
  const keep = e => Math.exp(-((4 * Math.PI * e) ** 2));
  return <FigurePlot x={48} y={34} w={334} h={130} xDomain={[0, 0.1]} yDomain={[0, 1]} xTicks={[[0, '0'], [0.02, 'λ/50'], [0.04, 'λ/25'], [0.0625, 'λ/16'], [0.1, 'λ/10']]} yTicks={[0, 0.5, 1]} xLabel="Surface error (rms)" yLabel="Share of the gain that is kept">{(px, py) => <><Curve points={samples(keep, 0, 0.1)} px={px} py={py} tone={tone.sent} width={2.8} />{[[0.02, '94%'], [0.0625, '54%']].map(([e, text]) => <g key={e}><Dot x={px(e)} y={py(keep(e))} /><Mark x={px(e) + (e < 0.03 ? -4 : 10)} y={py(keep(e)) + (e < 0.03 ? 22 : -6)} anchor="start">{text}</Mark></g>)}</>}</FigurePlot>;
}

function PointingAndBlockage() {
  return <><FigurePlot x={46} y={36} w={150} h={112} xDomain={[-1, 1]} yDomain={[-6, 0]} xTicks={[[-1, '−1°'], [0, '0°'], [1, '1°']]} yTicks={[-6, -3, 0]} xLabel="Pointing error" yLabel="Level (dB)">{(px, py) => <><Curve points={samples(a => -pointingLossDb(a, 1.46), -1, 1)} px={px} py={py} tone={tone.sent} width={2.6} /><Dot x={px(0.3)} y={py(-0.51)} /><Mark x={px(0)} y={py(-2.6)}>0.3° off</Mark><Mark x={px(0)} y={py(-3.7)}>costs 0.5 dB</Mark></>}</FigurePlot>
    <path d={outline(bowl(232, 66, 40, 34))} fill="none" stroke={c.ink} strokeWidth="4" /><rect x="260" y="58" width="16" height="16" fill={tone.fault} fillOpacity=".5" stroke={tone.fault} strokeWidth="1.8" /><rect x="278" y="58" width="106" height="16" fill={tone.fault} fillOpacity=".16" />{[34, 48, 84, 98].map(y => <Arrow key={y} x1={250} y1={y} x2={380} y2={y} color={tone.sent} width={1.8} />)}<Mark x={318} y={20}>feed in the way</Mark>
    <path d={outline(bowl(232, 206, 76, 40).filter(([, y]) => y < 200))} fill="none" stroke={c.ink} strokeWidth="4" /><rect x="266" y="200" width="16" height="14" fill={tone.current} />{[146, 164, 182].map(y => { const from = 235 + (206 - y) ** 2 / 160; return <g key={y}><path d={`M272 202L${from} ${y}`} stroke={tone.sent} strokeWidth="1.4" /><Arrow x1={from} y1={y} x2={380} y2={y} color={tone.sent} width={1.8} /></g>; })}<Mark x={292} y={212} anchor="start">feed below</Mark></>;
}

/* Cables and pipes */

function CoaxFace({ x, y, r, inner }) {
  return <g><circle cx={x} cy={y} r={r} fill={tone.back} fillOpacity=".14" stroke={tone.frame} strokeWidth="5" /><circle cx={x} cy={y} r={inner} fill={c.ink} /></g>;
}
function CableShrinks() {
  return <>{[[58, 42, '1 GHz'], [150, 26, '10 GHz'], [224, 14, '30 GHz']].map(([x, r, name]) => <g key={name}><CoaxFace x={x} y={78} r={r} inner={r / 3.4} /><Mark x={x} y={148}>{name}</Mark></g>)}<rect x="286" y="50" width="92" height="50" fill={tone.sent} fillOpacity=".12" stroke={tone.frame} strokeWidth="6" /><Mark x={332} y={80}>empty</Mark><Mark x={332} y={148}>hollow pipe</Mark><Mark x={140} y={22}>cables shrink, and so does the wire</Mark><Note x={332} y={166}>no wire to heat</Note><Note x={140} y={166}>sizes are only a sketch</Note></>;
}

function ZigZag() {
  const [top, bottom] = [44, 138]; const xs = [40, 110, 180, 250, 320];
  return <><rect x="20" y={top} width="360" height={bottom - top} fill={tone.sent} fillOpacity=".06" /><path d={`M20 ${top}H380M20 ${bottom}H380`} stroke={tone.frame} strokeWidth="6" />{xs.slice(0, -1).map((x, k) => <Arrow key={x} x1={x} y1={k % 2 ? top + 4 : bottom - 4} x2={xs[k + 1]} y2={k % 2 ? bottom - 4 : top + 4} color={tone.sent} width={2.8} />)}<path d={outline(Array.from({ length: 31 }, (_, k) => [326 + 46 * Math.sin(Math.PI * k / 30), top + 3 + (bottom - top - 6) * k / 30]))} fill={tone.total} fillOpacity=".18" stroke={tone.total} strokeWidth="2.4" /><Arrow x1={130} y1={164} x2={250} y2={164} color={c.ink} width={2.6} /><Mark x={190} y={186}>net travel along the pipe</Mark><Mark x={196} y={28}>metal wall: electric field is zero here</Mark><Mark x={336} y={96} color={tone.total}>field</Mark></>;
}

function AboveAndBelow() {
  return <>{[[54, 'above cutoff', 'travels on', t => Math.sin(6 * Math.PI * t)], [148, 'below cutoff', 'fades away', t => Math.exp(-5 * t)]].map(([y, name, note, value], k) => <g key={name}><rect x="104" y={y - 30} width="280" height="60" fill={tone.sent} fillOpacity=".07" /><path d={`M104 ${y - 30}H384M104 ${y + 30}H384`} stroke={tone.frame} strokeWidth="4" /><Trace value={value} x1={108} x2={380} y={y} a={22} color={k ? tone.fault : tone.sent} width={2.8} />{k === 1 && <Trace value={t => -Math.exp(-5 * t)} x1={108} x2={380} y={y} a={22} color={tone.fault} width={2.8} />}<Mark x={8} y={y - 2} anchor="start">{name.split(' ')[0]}</Mark><Mark x={8} y={y + 15} anchor="start">cutoff</Mark><Note x={k ? 300 : 244} y={k ? y - 12 : y + 48}>{note}</Note></g>)}</>;
}

function CoaxSection() {
  const [x, y, a, b] = [130, 112, 24, 86];
  return <><CoaxFace x={x} y={y} r={b} inner={a} />{Array.from({ length: 12 }, (_, k) => rad(30 * k + 15)).map(t => <Arrow key={t} x1={x + (a + 3) * Math.cos(t)} y1={y + (a + 3) * Math.sin(t)} x2={x + (b - 6) * Math.cos(t)} y2={y + (b - 6) * Math.sin(t)} color={tone.sent} width={2} />)}{[42, 62].map(r => <circle key={r} cx={x} cy={y} r={r} fill="none" stroke={tone.current} strokeWidth="2" strokeDasharray="6 4" />)}<Guide d={`M${x} ${y}V214M${x + a} ${y}V214`} color={c.ink} /><path d={`M${x} ${y}h${a}`} stroke={c.plot} strokeWidth="2.6" /><Mark x={x + 12} y={230}>a</Mark><path d={`M${x} ${y}H${x + b}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="3 3" /><Mark x={x + b + 10} y={y + 5} anchor="start">b, to the shield</Mark><Mark x={240} y={42} anchor="start" color={tone.sent}>electric field:</Mark><Mark x={240} y={59} anchor="start" color={tone.sent}>wire to shield</Mark><Mark x={240} y={172} anchor="start" color={tone.current}>magnetic field:</Mark><Mark x={240} y={189} anchor="start" color={tone.current}>dashed rings</Mark></>;
}

function MicrostripSection() {
  const top = 92; const base = 152; const [l, r] = [146, 254];
  return <><rect x="30" y={top} width="340" height={base - top} fill={tone.back} fillOpacity=".16" stroke={tone.back} strokeWidth="1" /><path d={`M30 ${base + 3}H370`} stroke={c.ink} strokeWidth="6" /><path d={`M${l} ${top - 4}H${r}`} stroke={c.ink} strokeWidth="8" />{[160, 180, 200, 220, 240].map(x => <Arrow key={x} x1={x} y1={top + 2} x2={x} y2={base - 2} color={tone.sent} width={2.2} />)}{[-1, 1].map(s => <g key={s} fill="none" stroke={tone.sent} strokeWidth="2.2"><path d={`M${200 + s * 56} ${top - 2}Q${200 + s * 84} ${top + 14} ${200 + s * 84} ${base - 1}`} /><path d={`M${200 + s * 50} ${top - 9}C${200 + s * 78} ${top - 42} ${200 + s * 116} ${top - 14} ${200 + s * 120} ${base - 1}`} /></g>)}<Span x1={l} y1={62} x2={r} y2={62} /><Mark x={200} y={52}>strip, W wide</Mark><Span x1={48} y1={top} x2={48} y2={base} /><Mark x={56} y={126} anchor="start">h</Mark><Mark x={364} y={82} anchor="end">air</Mark><Mark x={364} y={126} anchor="end">board</Mark><Mark x={200} y={178}>ground plane</Mark><Note x={200} y={24}>part of the field is in air, most is in the board</Note></>;
}

function SkinDepth() {
  return <FigurePlot x={52} y={34} w={330} h={130} xDomain={[0, 5]} yDomain={[0, 1]} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, [0.37, '0.37'], 1]} xLabel="Depth into the copper (µm)" yLabel="Current density (surface = 1)">{(px, py) => <><path d={outline([[px(0), py(0)], ...samples(d => Math.exp(-d / 1.335), 0, 5).map(([d, v]) => [px(d), py(v)]), [px(5), py(0)]])} fill={tone.current} fillOpacity=".18" /><Curve points={samples(d => Math.exp(-d / 1.335), 0, 5)} px={px} py={py} tone={tone.current} width={2.8} /><Curve points={samples(d => Math.exp(-d / 0.661), 0, 5)} px={px} py={py} tone={tone.fault} dash="6 4" /><Dot x={px(1.335)} y={py(0.368)} /><Dot x={px(0.661)} y={py(0.368)} /><Mark x={px(1.6)} y={py(0.44)} anchor="start">2.45 GHz: skin depth 1.34 µm</Mark><Mark x={px(0.6)} y={py(0.78)} anchor="start" color={tone.fault}>dashed: 10 GHz, 0.66 µm</Mark></>}</FigurePlot>;
}

function ModeShapes() {
  return <>{[[72, 1, 0, 'TE₁₀', '1 hump across a'], [200, 2, 0, 'TE₂₀', '2 humps across a'], [328, 0, 1, 'TE₀₁', '1 hump across b']].map(([x, m, n, name, note]) => <g key={name}><rect x={x - 54} y="42" width="108" height="50" fill={tone.sent} fillOpacity=".06" stroke={tone.frame} strokeWidth="4" />{m > 0 ? <>{[0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88].map(u => { const s = Math.sin(m * Math.PI * u) * 17; return Math.abs(s) > 4 && <Arrow key={u} x1={x - 54 + 108 * u} y1={67 + s} x2={x - 54 + 108 * u} y2={67 - s} color={tone.sent} width={2} head={6} />; })}<path d={`M${x - 54} 132H${x + 54}`} stroke={tone.frame} strokeWidth="1.4" /><Trace value={t => Math.sin(m * Math.PI * t)} x1={x - 54} x2={x + 54} y={132} a={22} color={tone.total} /></> : <>{[0.2, 0.36, 0.5, 0.64, 0.8].map(v => { const s = Math.sin(Math.PI * v) * 42; return <Arrow key={v} x1={x - s} y1={42 + 50 * v} x2={x + s} y2={42 + 50 * v} color={tone.sent} width={2} head={6} />; })}<path d={`M${x - 24} 107V157`} stroke={tone.frame} strokeWidth="1.4" /><path d={outline(Array.from({ length: 21 }, (_, k) => [x - 24 + 34 * Math.sin(Math.PI * k / 20), 107 + 2.5 * k]))} fill="none" stroke={tone.total} strokeWidth="2.4" /></>}<Mark x={x} y={26}>{name}</Mark><Note x={x} y={180}>{note}</Note></g>)}</>;
}

function ModeLadder() {
  const cut = (m, n) => cutoffHz({ ...wr90, m, n }) / 1e9; const x = f => 24 + (f - 5) * 27;
  return <><rect x={x(cut(1, 0))} y="70" width={x(cut(2, 0)) - x(cut(1, 0))} height="50" fill={tone.back} fillOpacity=".15" /><rect x={x(8.2)} y="80" width={x(12.4) - x(8.2)} height="30" fill={tone.back} fillOpacity=".3" stroke={tone.back} strokeWidth="1.6" /><path d="M20 120H386" stroke={tone.frame} strokeWidth="2" />{[6, 8, 10, 12, 14, 16, 18].map(f => <g key={f}><path d={`M${x(f)} 120v6`} stroke={tone.frame} strokeWidth="1.8" /><Note x={x(f)} y={142}>{f}</Note></g>)}{[[1, 0, 'TE₁₀', 52], [2, 0, 'TE₂₀', 52], [0, 1, 'TE₀₁', 32], [1, 1, 'TE₁₁, TM₁₁', 52]].map(([m, n, name, y]) => <g key={name}><path d={`M${x(cut(m, n))} 120V${y + 6}`} stroke={tone.total} strokeWidth="2.6" /><Mark x={x(cut(m, n)) + (m + n === 2 && m === 1 ? 20 : 0)} y={y}>{name}</Mark></g>)}<Mark x={x(10.3)} y={100}>8.2 to 12.4</Mark><Note x={200} y={164}>frequency (GHz)</Note><Note x={x(9.8)} y={24}>one mode only</Note><Guide d={`M${x(9.8)} 30V68`} /></>;
}

function DominantMode() {
  const [x, y, w, h] = [16, 48, 150, 68]; const [tx, tw] = [206, 178];
  const loop = (cx, k) => outline(Array.from({ length: 61 }, (_, i) => { const t = 2 * Math.PI * i / 60; return [cx + 36 * k * Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.8, 82 + 40 * k * Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 0.8]; })) + 'Z';
  return <><rect x={x} y={y} width={w} height={h} fill={tone.sent} fillOpacity=".06" stroke={tone.frame} strokeWidth="4" />{[0.1, 0.23, 0.365, 0.5, 0.635, 0.77, 0.9].map(u => { const s = Math.sin(Math.PI * u) * 27; return <Arrow key={u} x1={x + w * u} y1={y + h / 2 + s} x2={x + w * u} y2={y + h / 2 - s} color={tone.sent} width={2.4} />; })}<Mark x={x + w / 2} y={26}>looking along the guide</Mark><Span x1={x} y1={134} x2={x + w} y2={134} /><Mark x={x + w / 2} y={153}>a</Mark><Mark x={x + w + 8} y={86} anchor="start">b</Mark><Note x={x + w / 2} y={176}>electric field</Note>
    <rect x={tx} y="32" width={tw} height="100" fill={tone.current} fillOpacity=".06" /><path d={`M${tx} 32H${tx + tw}M${tx} 132H${tx + tw}`} stroke={tone.frame} strokeWidth="4" />{[tx + 45, tx + 133].map((cx, k) => <g key={cx}>{[1, 0.55].map(s => <path key={s} d={loop(cx, s)} fill="none" stroke={tone.current} strokeWidth="2.2" />)}<Arrow x1={cx + (k ? 3 : -3)} y1={42} x2={cx + (k ? -8 : 8)} y2={42} color={tone.current} width={2.2} /></g>)}<Mark x={tx + tw / 2} y={22}>from above</Mark><Arrow x1={tx + 50} y1={146} x2={tx + 128} y2={146} color={c.ink} /><Note x={tx + tw / 2} y={176}>magnetic field loops</Note></>;
}

const at = (kind, ratio) => propagation({ ...wr90, m: 1, n: 0, kind, frequencyHz: ratio * cutoffHz({ ...wr90, m: 1, n: 0 }) });
function TwoSpeeds() {
  const f = ghz => propagation({ ...wr90, m: 1, n: 0, frequencyHz: ghz * 1e9 });
  return <FigurePlot x={48} y={34} w={334} h={140} xDomain={[6, 14]} yDomain={[0, 3]} xTicks={[6, 8, 10, 12, 14]} yTicks={[0, 1, 2, 3]} xLabel="Frequency (GHz)" yLabel="Speed (speed of light = 1)">{(px, py) => <><rect x={px(6)} y={py(3)} width={px(6.557) - px(6)} height={py(0) - py(3)} fill={tone.fault} fillOpacity=".16" /><Guide d={`M${px(6)} ${py(1)}H${px(14)}`} color={c.ink} /><Curve points={samples(g => f(g).phaseVelocityOverC, 6.965, 14, 160)} px={px} py={py} tone={tone.back} dash="7 4" width={2.6} /><Curve points={samples(g => f(g).groupVelocityOverC, 6.558, 14, 200)} px={px} py={py} tone={tone.sent} width={2.8} /><Dot x={px(10)} y={py(1.3245)} color={tone.back} /><Dot x={px(10)} y={py(0.755)} color={tone.sent} /><Mark x={px(10)} y={py(1.62)} color={tone.back}>crests: 1.32</Mark><Mark x={px(10.1)} y={py(0.4)} color={tone.sent}>energy: 0.755</Mark><Mark x={px(7.5)} y={py(2.6)} anchor="start" color={tone.fault}>shaded: below cutoff</Mark></>}</FigurePlot>;
}

function GuideImpedance() {
  return <FigurePlot x={56} y={34} w={326} h={136} xDomain={[1, 3]} yDomain={[0, 1200]} xTicks={[1, 1.5, 2, 2.5, 3]} yTicks={[0, [377, '377'], 800, 1200]} xLabel="Frequency / cutoff" yLabel="Wave impedance (Ω)">{(px, py) => <><Guide d={`M${px(1)} ${py(377)}H${px(3)}`} color={c.ink} /><Curve points={samples(r => at('TE', r).waveImpedance, 1.0535, 3, 160)} px={px} py={py} tone={tone.sent} width={2.8} /><Curve points={samples(r => at('TM', r).waveImpedance, 1.0001, 3, 200)} px={px} py={py} tone={tone.back} width={2.8} dash="7 4" /><Mark x={px(1.3)} y={py(780)} anchor="start" color={tone.sent}>TE modes come down</Mark><Mark x={px(1.5)} y={py(90)} anchor="start" color={tone.back}>TM modes climb</Mark><Mark x={px(2.95)} y={py(530)} anchor="end">open space: 377 Ω</Mark></>}</FigurePlot>;
}

function Fading() {
  const loss = ghz => propagation({ ...wr90, m: 1, n: 0, frequencyHz: ghz * 1e9 }).attenuationDbPerMm;
  return <FigurePlot x={52} y={34} w={330} h={132} xDomain={[0, 30]} yDomain={[0, 1]} xTicks={[0, 10, 20, 30]} yTicks={[0, 0.5, 1]} xLabel="Distance into the guide (mm)" yLabel="Field (entrance = 1)">{(px, py) => <>{[[3, tone.fault, '6 4'], [5, tone.sent]].map(([ghz, color, dash]) => <Curve key={ghz} points={samples(d => 10 ** (-loss(ghz) * d / 20), 0, 30)} px={px} py={py} tone={color} dash={dash} width={2.8} />)}<Mark x={px(9)} y={py(0.55)} anchor="start" color={tone.sent}>{`5 GHz: ${show(loss(5), 2)} dB per mm`}</Mark><Mark x={px(14)} y={py(0.32)} anchor="start" color={tone.fault}>{`3 GHz: ${show(loss(3), 2)} dB per mm`}</Mark><Note x={px(29)} y={py(0.86)} anchor="end">WR-90, cutoff 6.557 GHz</Note></>}</FigurePlot>;
}

function RoundModes() {
  const y = 92; const r = 54;
  const te11 = [-34, -17, 0, 17, 34];
  const cut = root => circularCutoffHz(0.01, root) / 1e9;
  return <><circle cx="92" cy={y} r={r} fill={tone.sent} fillOpacity=".06" stroke={tone.frame} strokeWidth="5" />{te11.map(dx => { const h = Math.sqrt(r * r - dx * dx) - 5; return <g key={dx}><path d={`M${92 + dx * 1.12} ${y + h}Q${92 + dx * 0.72} ${y} ${92 + dx * 1.12} ${y - h}`} fill="none" stroke={tone.sent} strokeWidth="2.2" /><Arrow x1={92 + dx * 0.92} y1={y + 6} x2={92 + dx * 0.92} y2={y - 6} color={tone.sent} width={2.2} /></g>; })}<circle cx="296" cy={y} r={r} fill={tone.sent} fillOpacity=".06" stroke={tone.frame} strokeWidth="5" />{Array.from({ length: 8 }, (_, k) => rad(45 * k + 22.5)).map(t => <Arrow key={t} x1={296 + 14 * Math.cos(t)} y1={y + 14 * Math.sin(t)} x2={296 + 46 * Math.cos(t)} y2={y + 46 * Math.sin(t)} color={tone.sent} width={2.2} />)}<circle cx="296" cy={y} r="8" fill="none" stroke={tone.sent} strokeWidth="2" /><circle cx="296" cy={y} r="2.6" fill={tone.sent} /><Mark x={92} y={24}>TE₁₁</Mark><Mark x={296} y={24}>TM₀₁</Mark><Mark x={92} y={168}>{`cutoff ${show(cut(CIRCULAR_ROOTS.TE11), 2, 'GHz')}`}</Mark><Mark x={296} y={168}>{`cutoff ${show(cut(CIRCULAR_ROOTS.TM01), 2, 'GHz')}`}</Mark><Note x={92} y={186}>can point any way</Note><Note x={296} y={186}>the same all round</Note></>;
}

function ProbeAndShort() {
  return <><rect x="60" y="60" width="318" height="76" fill={tone.sent} fillOpacity=".06" /><path d="M378 60H156M132 60H60V136H378" fill="none" stroke={tone.frame} strokeWidth="6" /><path d="M134 60V26M154 60V26" stroke={tone.frame} strokeWidth="4" /><path d="M144 26V108" stroke={tone.current} strokeWidth="5" strokeLinecap="round" /><Trace value={t => Math.sin(Math.PI * t / 2)} x1={63} x2={144} y={98} a={24} color={tone.back} dash="5 3" /><Wave x1={144} x2={372} y={98} a={24} cycles={228 / 324} phase={Math.PI / 2} color={tone.sent} width={2.8} /><Span x1={62} y1={154} x2={144} y2={154} /><Mark x={104} y={174}>λg/4 = 9.93 mm</Mark><Mark x={166} y={32} anchor="start">coaxial cable</Mark><Mark x={30} y={102} >short</Mark><Mark x={156} y={124} anchor="start" color={tone.current}>probe</Mark><Arrow x1={270} y1={154} x2={350} y2={154} color={tone.sent} width={3} /><Mark x={310} y={174}>wave travels on</Mark></>;
}

function VentHole() {
  return <><rect x="140" y="20" width="110" height="62" fill={tone.frame} fillOpacity=".4" stroke={tone.frame} strokeWidth="2" /><rect x="140" y="118" width="110" height="62" fill={tone.frame} fillOpacity=".4" stroke={tone.frame} strokeWidth="2" />{[40, 70, 100].map(x => <path key={x} d={`M${x} 34V166`} stroke={tone.sent} strokeWidth="2.6" />)}<Arrow x1={106} y1={100} x2={134} y2={100} color={tone.sent} width={3} /><path d={outline([...samples(t => 15 * Math.exp(-4 * t), 0, 1, 30).map(([t, v]) => [142 + 106 * t, 100 - v]), ...samples(t => -15 * Math.exp(-4 * (1 - t)), 0, 1, 30).map(([t, v]) => [248 - 106 * t, 100 - v])]) + 'Z'} fill={tone.fault} fillOpacity=".4" stroke={tone.fault} strokeWidth="1.8" /><Mark x={196} y={56}>thick wall</Mark><Mark x={70} y={24}>radio wave</Mark><Mark x={196} y={200}>10 mm hole</Mark><Mark x={268} y={92} anchor="start">almost nothing</Mark><Mark x={268} y={109} anchor="start">comes out</Mark><Note x={268} y={150} anchor="start">air still flows</Note></>;
}

export default {
  'from-an-opening-to-a-beam': [224, WideOrNarrow],
  'even-or-tapered': [216, EvenOrTapered],
  'opening-losses': [198, OpeningLosses],
  'aperture-patterns-and-beamwidth': [226, BeamFromWidth],
  'round-aperture-tapers': [224, RoundTapers],
  'area-to-directivity': [182, AreaToDirectivity],
  'horn-planes': [238, HornPlanes],
  'horn-antennas': [242, HornPhase],
  'best-opening': [216, BestOpening],
  'reflector-antennas': [218, FlatFront],
  'surface-error': [212, SurfaceError],
  'pointing-and-blockage': [222, PointingAndBlockage],
  'cable-shrinks': [176, CableShrinks],
  'from-cable-to-pipe': [196, ZigZag],
  'below-and-above-cutoff': [190, AboveAndBelow],
  'lines-and-planar-media': [240, CoaxSection],
  'microstrip-section': [188, MicrostripSection],
  'skin-depth': [212, SkinDepth],
  'mode-shapes': [190, ModeShapes],
  'mode-ladder': [174, ModeLadder],
  'rectangular-waveguide-modes': [186, DominantMode],
  'dispersion-impedance-and-cutoff-attenuation': [222, TwoSpeeds],
  'guide-impedance': [218, GuideImpedance],
  'fading-below-cutoff': [214, Fading],
  'circular-guides-and-excitation': [196, RoundModes],
  'probe-and-short': [184, ProbeAndShort],
  'vent-hole': [210, VentHole],
};
