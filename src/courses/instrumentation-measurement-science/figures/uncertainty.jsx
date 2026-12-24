import React from 'react';
import { Area, Arrow, bell, c, Cross, Curve, Diamond, Dimension, Dots, FigurePlot, Interval, Label, Mark, Meter, Note, NumberLine, Probe, samples, scatter, Stream, Tick, tone, Wire } from './parts.jsx';

const temperature = { x1: 40, x2: 380 };
const at = (v, domain) => temperature.x1 + (v - domain[0]) * (temperature.x2 - temperature.x1) / (domain[1] - domain[0]);

function SameRounding() {
  const d = [19, 21]; const p = v => at(v, d);
  return <><Mark x={40} y={24} anchor="start">station A reports 20 °C</Mark><Interval x1={p(20.02)} x2={p(20.22)} y={50} /><Mark x={40} y={92} anchor="start">station B reports 20 °C</Mark><Interval x1={p(19.15)} x2={p(20.65)} y={118} />
    <NumberLine y={152} x1={40} x2={380} domain={d} ticks={[[19, '19'], [19.5, '19.5'], [20, '20'], [20.5, '20.5'], [21, '21']]} /><Dimension x1={p(20.4)} y1={62} x2={p(20.9)} y2={62} offset={0} color={tone.fault} /><Mark x={p(20.65)} y={82} color={tone.fault}>half a degree</Mark></>;
}

function InputsMoveTheEstimate() {
  const input = (y, name, half) => <g><Mark x={8} y={y + 5} anchor="start">{name}</Mark><Interval x1={176 - half} x2={176 + half} y={y} h={10} /><Wire d={`M${182 + half} ${y}H226L250 92`} tone={c.axis} /></g>;
  return <>{input(28, 'voltage mean', 20)}{input(70, 'calibration', 30)}{input(114, 'local correction', 14)}{input(156, 'logger box', 10)}
    <rect x="250" y="62" width="56" height="60" rx="8" fill={tone.model} fillOpacity=".18" stroke={tone.model} strokeWidth="2.2" /><Mark x={278} y={97}>model</Mark><Arrow x1={310} y1={92} x2={326} y2={92} color={c.axis} /><Interval x1={332} x2={394} y={92} /><Mark x={362} y={70}>result</Mark><Mark x={362} y={124}>°C</Mark></>;
}

function RangeOfSupport() {
  return <FigurePlot x={40} y={26} w={336} h={112} xDomain={[18.6, 21.6]} yDomain={[0, 1.15]} xTicks={[19, 20, 21]} xLabel="Water temperature (°C)">{(px, py) => { const p = samples(v => bell(v, 20.06, 0.374), 18.6, 21.6, 120); return <><Area points={p} px={px} py={py} tone={tone.spread} opacity={0.25} /><Curve points={p} px={px} py={py} tone={tone.spread} /><path d={`M${px(20.06)} ${py(0)}V${py(1)}`} stroke={tone.reading} strokeWidth="2.4" /><Mark x={px(20.14)} y={py(1.05)} anchor="start" color={tone.reading}>estimate 20.06</Mark><Mark x={px(18.7)} y={py(0.78)} anchor="start">hard to defend</Mark><Mark x={px(20.55)} y={py(0.6)} anchor="start" color={tone.spread}>well supported</Mark></>; }}</FigurePlot>;
}

function ReadingsToShape() {
  const counts = [1, 3, 7, 12, 14, 12, 7, 3, 1];
  return <FigurePlot x={48} y={34} w={328} h={124} xDomain={[19.05, 20.95]} yDomain={[0, 16]} xTicks={[[19.2, '19.2'], [19.6, '19.6'], [20, '20.0'], [20.4, '20.4'], [20.8, '20.8']]} yTicks={[0, 5, 10, 15]} xLabel="Reading of a steady bath (°C)" yLabel="How many readings">{(px, py) => counts.map((n, k) => <g key={k}>{Array.from({ length: n }, (_, j) => <circle key={j} cx={px(19.2 + k * 0.2)} cy={py(j + 0.5)} r="3.6" fill={tone.reading} />)}</g>)}</FigurePlot>;
}

function SameCentreTwoSpreads() {
  return <FigurePlot x={40} y={30} w={336} h={122} xDomain={[18.6, 21.4]} yDomain={[0, 2.2]} xTicks={[19, 20, 21]} xLabel="Temperature (°C)" yLabel="How plausible">{(px, py) => <><path d={`M${px(20)} ${py(0)}V${py(2.1)}`} stroke={tone.truth} strokeWidth="2" strokeDasharray="6 4" /><Curve points={samples(v => 2 * bell(v, 20, 0.2), 18.6, 21.4, 140)} px={px} py={py} tone={tone.reading} width={3} /><Curve points={samples(v => bell(v, 20, 0.4), 18.6, 21.4, 140)} px={px} py={py} tone={tone.reading} width={3} dash="7 4" /><Mark x={px(20.3)} y={py(1.7)} anchor="start">narrow set</Mark><Mark x={px(20.62)} y={py(0.5)} anchor="start">wide set</Mark><Mark x={px(19.9)} y={py(1.95)} anchor="end" color={tone.truth}>same centre</Mark></>}</FigurePlot>;
}

function SquaresToSpread() {
  // Deviations of 0.6, 0.2, −0.2 and −0.6 °C have squares 0.36, 0.04, 0.04 and 0.36.
  const items = [0.6, 0.2, -0.2, -0.6]; const s = 90; let x = 14;
  return <><Mark x={14} y={20} anchor="start">square each distance from the centre</Mark>{items.map(d => { const size = Math.abs(d) * s; const left = x; x += size + 18; return <g key={d}><rect x={left} y={92 - size} width={size} height={size} fill={tone.spread} fillOpacity=".26" stroke={tone.spread} strokeWidth="1.8" /><Mark x={left + size / 2} y={112}>{String(d).replace('-', '−')}</Mark></g>; })}
    <Arrow x1={222} y1={70} x2={250} y2={70} color={c.axis} /><rect x="262" y={92 - 0.516 * s} width={0.516 * s} height={0.516 * s} fill={tone.spread} fillOpacity=".5" stroke={tone.spread} strokeWidth="2.4" /><Mark x={318} y={62} anchor="start">area 0.27</Mark><Mark x={318} y={79} anchor="start">side 0.52</Mark><Mark x={200} y={142}>area: variance in °C²</Mark><Mark x={200} y={160}>side: standard deviation in °C</Mark></>;
}

/** Four groups whose means all differ enough to show as separate diamonds. */
const groups = [scatter.slice(0, 4), scatter.slice(4, 8), scatter.slice(8, 12), [1.27, -0.45, 1.05, -1.1]];
const mean = values => values.reduce((a, b) => a + b, 0) / values.length;

function GroupsAndMeans() {
  const px = v => 218 + v * 80;
  return <><path d="M218 22V176" stroke={tone.truth} strokeWidth="1.8" strokeDasharray="6 4" />{groups.map((g, k) => <g key={k}><Mark x={8} y={45 + k * 28} anchor="start">{`group ${k + 1}`}</Mark><path d={`M80 ${40 + k * 28}H376`} stroke={c.grid} strokeWidth="1.6" /><Dots points={g.map(v => [px(v), 40 + k * 28])} r={4.4} /><Diamond x={px(mean(g))} y={40 + k * 28} color={tone.model} /></g>)}
    <Mark x={8} y={165} anchor="start">means</Mark>{groups.map((g, k) => <Diamond key={k} x={px(mean(g))} y={160} color={tone.model} />)}<Mark x={218} y={196}>the diamonds stay closer to the centre</Mark></>;
}

function MeanOfFour() {
  const px = v => 200 + (v - 20) * 220; const v = [19.62, 19.84, 19.98, 20.56];
  return <><Dots points={v.map(t => [px(t), 48])} /><Interval x1={px(19.6)} x2={px(20.4)} y={84} color={tone.reading} /><Mark x={200} y={26}>four readings of the same bath</Mark><Mark x={304} y={89} anchor="start">0.40 °C</Mark><Mark x={98} y={89} anchor="end">one reading</Mark><Interval x1={px(19.8)} x2={px(20.2)} y={128} color={tone.model} /><Mark x={304} y={133} anchor="start">0.20 °C</Mark><Mark x={98} y={133} anchor="end">their mean</Mark><Arrow x1={200} y1={98} x2={200} y2={114} color={c.axis} /><Mark x={210} y={110} anchor="start">÷ √4</Mark></>;
}

function BoundToStandard() {
  return <FigurePlot x={48} y={30} w={328} h={104} xDomain={[-0.3, 0.3]} yDomain={[0, 1.3]} xTicks={[[-0.173, '−0.173'], [0, '0'], [0.173, '0.173']]} xLabel="Possible effect of the logger box (°C)">{(px, py) => <><rect x={px(-0.173)} y={py(0.8)} width={px(0.173) - px(-0.173)} height={py(0) - py(0.8)} fill={tone.spread} fillOpacity=".2" stroke={tone.spread} strokeWidth="2" /><Arrow x1={px(-0.1)} y1={py(0.4)} x2={px(0.1)} y2={py(0.4)} color={tone.spread} width={2.8} doubleEnded /><Mark x={px(0)} y={py(0.5)}>standard ±0.10</Mark><Mark x={px(0)} y={py(0.94)}>equally likely anywhere inside</Mark></>}</FigurePlot>;
}

function ShiftStays() {
  const px = v => 92 + (v - 19.5) * 230; const counts = [[1, 0.4], [4, 0.2], [16, 0.1]];
  return <><path d={`M${px(20)} 28V166`} stroke={tone.truth} strokeWidth="2" strokeDasharray="6 4" /><Mark x={px(20)} y={18} color={tone.truth}>true 20.0</Mark>{counts.map(([n, u], k) => <g key={n}><Mark x={8} y={59 + k * 42} anchor="start">{n === 1 ? '1 reading' : `mean of ${n}`}</Mark><Interval x1={px(20.3 - u)} x2={px(20.3 + u)} y={54 + k * 42} /></g>)}<Arrow x1={px(20)} y1={160} x2={px(20.3)} y2={160} color={tone.fault} width={3} /><Mark x={px(20.34)} y={165} anchor="start" color={tone.fault}>the shift stays</Mark></>;
}

function SlopeConverts() {
  return <FigurePlot x={58} y={34} w={318} h={128} xDomain={[1.58, 1.62]} yDomain={[19.55, 20.45]} xTicks={[[1.59, '1.59'], [1.6, '1.60'], [1.61, '1.61']]} yTicks={[[19.8, '19.8'], [20, '20.0'], [20.2, '20.2']]} xLabel="Voltage (V)" yLabel="Temperature (°C)">{(px, py) => <><rect x={px(1.59)} y={py(20)} width={px(1.61) - px(1.59)} height={py(19.55) - py(20)} fill={tone.reading} fillOpacity=".2" /><rect x={px(1.58)} y={py(20.2)} width={px(1.6) - px(1.58)} height={py(19.8) - py(20.2)} fill={tone.spread} fillOpacity=".24" /><Curve points={[[1.58, 19.6], [1.62, 20.4]]} px={px} py={py} tone={tone.model} width={3} /><Mark x={px(1.6)} y={py(19.62)} color={tone.reading}>±0.010 V in</Mark><Mark x={px(1.581)} y={py(20.26)} anchor="start" color={tone.spread}>±0.20 °C out</Mark><Mark x={px(1.619)} y={py(19.9)} anchor="end">slope 20 °C per volt</Mark></>}</FigurePlot>;
}

function SharedShift() {
  const bar = (x, h, extra, name) => <g><rect x={x} y={144 - h} width="34" height={h} fill={tone.reading} fillOpacity=".3" stroke={tone.reading} strokeWidth="1.6" />{extra > 0 && <rect x={x} y={144 - h - extra} width="34" height={extra} fill={tone.fault} fillOpacity=".4" stroke={tone.fault} strokeWidth="1.6" />}<Mark x={x + 17} y={162}>{name}</Mark></g>;
  return <><path d="M8 144H392" stroke={c.axis} strokeWidth="1.6" />{bar(16, 60, 16, 'A')}{bar(60, 36, 16, 'B')}<Mark x={56} y={26}>both shifted</Mark><Arrow x1={106} y1={104} x2={132} y2={104} color={c.axis} />{bar(150, 96, 0, '')}<rect x="150" y="16" width="34" height="32" fill={tone.fault} fillOpacity=".4" stroke={tone.fault} strokeWidth="1.6" /><Mark x={167} y={162}>A + B</Mark><Mark x={192} y={36} anchor="start" color={tone.fault}>shift counts twice</Mark>{bar(312, 24, 0, 'A − B')}<Mark x={329} y={90}>shift gone</Mark><Tick x={329} y={106} size={7} /></>;
}

function CombineAsSides() {
  const s = 230;
  return <>
    <path d={`M28 ${126}H${28 + 0.3 * s}V${126 - 0.2 * s}Z`} fill={tone.spread} fillOpacity=".2" stroke={tone.spread} strokeWidth="2.4" /><Mark x={62} y={144}>0.3</Mark><Mark x={104} y={108} anchor="start">0.2</Mark><Mark x={56} y={92}>0.36</Mark><Mark x={68} y={26}>no link</Mark><Mark x={68} y={168}>right angle</Mark>
    <path d={`M156 100h${0.2 * s}m0 0h${0.3 * s}`} stroke={tone.spread} strokeWidth="8" /><path d={`M${156 + 0.2 * s} 90v20`} stroke={c.plot} strokeWidth="2.4" /><Mark x={214} y={82}>0.2 + 0.3 = 0.5</Mark><Mark x={214} y={26}>shared, in a sum</Mark><Mark x={214} y={168}>same direction</Mark>
    <path d={`M306 84h${0.3 * s}`} stroke={tone.spread} strokeWidth="8" /><path d={`M${306 + 0.3 * s} 104h${-0.2 * s}`} stroke={tone.fault} strokeWidth="8" /><path d={`M306 124h${0.1 * s}`} stroke={tone.truth} strokeWidth="8" /><Mark x={338} y={129} anchor="start">0.1 left</Mark><Mark x={342} y={26}>in a difference</Mark><Mark x={342} y={168}>opposite</Mark>
  </>;
}

function VarianceAreas() {
  const s = 230; const base = 116; const items = [['repeats', 0.2], ['reference', 0.3], ['box', 0.1]]; let x = 14;
  return <>{items.map(([name, u], k) => { const size = u * s; const left = x + (k === 0 ? 4 : 0); x = left + size + 26; return <g key={name}><rect x={left} y={base - size} width={size} height={size} fill={tone.spread} fillOpacity=".26" stroke={tone.spread} strokeWidth="1.8" /><Mark x={left + size / 2} y={base + 18}>{name}</Mark><Mark x={left + size / 2} y={base + 35}>{(u * u).toFixed(2)}</Mark>{k < 2 && <Label x={left + size + 13} y={base - 12} size={16}>+</Label>}</g>; })}
    <Label x={250} y={base - 12} size={16}>=</Label><rect x="274" y={base - 0.374 * s} width={0.374 * s} height={0.374 * s} fill={tone.spread} fillOpacity=".45" stroke={tone.spread} strokeWidth="2.4" /><Mark x={317} y={base - 38}>0.14</Mark><Mark x={317} y={base + 18}>side 0.374 °C</Mark><Mark x={317} y={base + 35}>all together</Mark></>;
}

function FactorWidens() {
  return <FigurePlot x={30} y={26} w={346} h={96} xDomain={[18.7, 21.42]} yDomain={[0, 1.1]} xTicks={[19, 20, 21]}>{(px, py) => { const p = samples(v => bell(v, 20.06, 0.374), 18.7, 21.42, 120); return <><Area points={p} px={px} py={py} tone={tone.spread} opacity={0.18} /><Curve points={p} px={px} py={py} tone={tone.spread} />{[1, 2, 3].map(k => <g key={k}><path d={`M${px(20.06 - 0.374 * k)} ${160 + k * 24}H${px(20.06 + 0.374 * k)}`} stroke={tone.reading} strokeWidth="7" /><Mark x={12} y={165 + k * 24} anchor="start">{`k = ${k}`}</Mark></g>)}</>; }}</FigurePlot>;
}

function CoverageDependsOnShape() {
  const panel = (x, title, note, shape) => <FigurePlot x={x} y={42} w={160} h={82} xDomain={[-3, 3]} yDomain={[0, 1.15]} xTicks={[[-2, '−2u'], [0, '0'], [2, '+2u']]}>{(px, py) => <><rect x={px(-2)} y={py(1.12)} width={px(2) - px(-2)} height={py(0) - py(1.12)} fill={tone.truth} fillOpacity=".14" /><Curve points={shape} px={px} py={py} tone={tone.spread} width={3} /><Mark x={px(0)} y={20}>{title}</Mark><Mark x={px(0)} y={168}>{note}</Mark></>}</FigurePlot>;
  const w = Math.sqrt(3);
  return <>{panel(16, 'bell shape', 'about 95% inside', samples(v => bell(v, 0, 1), -3, 3))}{panel(224, 'uniform bound', '100% inside', [[-3, 0], [-w, 0], [-w, 0.8], [w, 0.8], [w, 0], [3, 0]])}</>;
}

function LightAndDark() {
  const bench = (y, on) => <g><circle cx="36" cy={y} r="13" fill={on ? c.warning : c.plot} fillOpacity={on ? 0.45 : 1} stroke={c.axis} strokeWidth="2" />{on ? <path d={`M52 ${y - 5}H166M52 ${y + 5}H166`} stroke={c.warning} strokeWidth="2.4" /> : <><path d={`M52 ${y}H96`} stroke={c.warning} strokeWidth="2.4" strokeDasharray="4 4" /><rect x="98" y={y - 22} width="8" height="44" fill={c.ink} /></>}<rect x="168" y={y - 18} width="16" height="36" rx="3" fill={tone.reading} fillOpacity=".4" stroke={tone.reading} strokeWidth="2" /><Wire d={`M184 ${y}H222`} tone={c.ink} /><Meter x={268} y={y - 19} w={88} value={on ? '5.20 µA' : '0.20 µA'} /><Mark x={322} y={y + 5} anchor="start">{on ? 'light' : 'blocked'}</Mark></g>;
  return <>{bench(40, true)}{bench(106, false)}<path d="M224 136H312" stroke={c.axis} strokeWidth="1.8" /><Mark x={268} y={156}>5.00 µA</Mark><Mark x={200} y={184}>5.00 µA ÷ 0.50 A/W = 10.0 µW of light</Mark></>;
}

function BeamAndStray() {
  const face = (x, dx, title, stray) => <g><rect x={x - 32} y="44" width="64" height="64" rx="4" fill={tone.reading} fillOpacity=".16" stroke={tone.reading} strokeWidth="2.2" /><circle cx={x + dx} cy="76" r="15" fill={c.warning} fillOpacity=".55" stroke={c.warning} strokeWidth="1.8" />{stray && [[-20, -18], [16, -22], [-18, 20], [22, 18], [2, 24]].map(([a, b]) => <circle key={a} cx={x + a} cy={76 + b} r="3" fill={tone.fault} />)}<Mark x={x} y={132}>{title}</Mark></g>;
  return <>{face(68, 0, 'aligned')}{face(200, 30, 'part misses')}{face(332, 0, 'stray light added', true)}<Note x={200} y={24}>the detector face, seen from the source</Note></>;
}

function PairedSessions() {
  const y = v => 144 - (v - 19.2) * 46; const sessions = [[19.6, 0.3], [20.6, 0.5]];
  return <>{sessions.map(([b, d], k) => { const x = 90 + k * 170; return <g key={k}><rect x={x - 58} y="30" width="132" height="126" rx="6" fill={c.axis} fillOpacity=".08" stroke={c.axis} strokeWidth="1.4" strokeDasharray="5 4" /><Mark x={x + 8} y={20}>{`session ${k + 1}`}</Mark><Dots points={[[x - 18, y(b)]]} open r={6} /><Dots points={[[x - 18, y(b + d)]]} r={6} /><Mark x={x - 32} y={y(b) + 6} anchor="end">B</Mark><Mark x={x - 32} y={y(b + d) + 4} anchor="end">A</Mark><Arrow x1={x + 4} y1={y(b)} x2={x + 4} y2={y(b + d)} color={tone.model} width={2.8} /><Mark x={x + 14} y={y(b + d / 2) + 5} anchor="start">{`+${d} °C`}</Mark></g>; })}
    <Mark x={364} y={80}>mean</Mark><Mark x={364} y={97}>+0.4</Mark><Note x={200} y={178}>The bath was warmer in session 2. The gaps still compare.</Note></>;
}

function PowerOrTiming() {
  return <><Mark x={96} y={20}>power check</Mark><path d="M24 80H128" stroke={c.warning} strokeWidth="9" strokeOpacity=".6" /><rect x="130" y="58" width="16" height="44" rx="3" fill={tone.reading} fillOpacity=".4" stroke={tone.reading} strokeWidth="2" /><Mark x={90} y={128}>how bright?</Mark><path d="M200 12V140" stroke={c.axis} strokeWidth="1.2" strokeDasharray="3 5" />
    <Mark x={302} y={20}>timing check</Mark><rect x="214" y="58" width="26" height="44" rx="4" fill={c.surfaceMuted} stroke={c.ink} strokeWidth="2" /><path d="M382 44V116" stroke={c.axis} strokeWidth="6" /><Arrow x1={246} y1={70} x2={374} y2={70} color={tone.model} width={2.6} /><Arrow x1={374} y1={92} x2={246} y2={92} color={tone.truth} width={2.6} dashed="6 4" /><Mark x={310} y={60}>out</Mark><Mark x={310} y={110}>back</Mark><Mark x={302} y={132}>how long?</Mark></>;
}

function SteadyPassEventFail() {
  const pulse = t => t < 3 ? 0 : t < 5 ? 10 * (1 - Math.exp(-(t - 3) / 5)) : 3.3 * Math.exp(-(t - 5) / 5);
  const panel = (x, title, yLabel, children, domain, ticks) => <FigurePlot x={x} y={48} w={142} h={92} xDomain={[0, 12]} yDomain={domain} xTicks={[0, 6, 12]} yTicks={ticks} xLabel="Time (s)" yLabel={yLabel}>{(px, py) => <>{children(px, py)}<Mark x={px(6)} y={18}>{title}</Mark></>}</FigurePlot>;
  return <>{panel(40, 'steady bath', 'Bath (°C)', (px, py) => <><path d={`M${px(0)} ${py(20)}H${px(12)}`} stroke={tone.truth} strokeWidth="2.2" strokeDasharray="6 4" /><Dots points={[1, 3, 5, 7, 9, 11].map((t, k) => [px(t), py(20 + 0.2 * scatter[k])])} r={4} /><Tick x={px(10.4)} y={py(24)} size={8} /></>, [15, 25], [15, 20, 25])}
    {panel(244, 'two-second event', 'Rise (°C)', (px, py) => <><Curve points={[[0, 0], [3, 0], [3, 10], [5, 10], [5, 0], [12, 0]]} px={px} py={py} tone={tone.truth} width={2.2} dash="6 4" /><Curve points={samples(pulse, 0, 12, 96)} px={px} py={py} tone={tone.reading} width={3} /><Cross x={px(10.4)} y={py(9)} size={7} /></>, [0, 11], [0, 10])}</>;
}

function StationReport() {
  const d = [19, 21.2]; const p = v => 178 + (v - d[0]) * 206 / (d[1] - d[0]);
  return <><Stream y={52} h={98} x2={150} /><path d="M104 28V160" stroke={c.axis} strokeWidth="5" /><Probe x={84} y={108} cable={40} /><Dimension x1={62} y1={56} x2={62} y2={102} offset={10} /><Mark x={46} y={76} anchor="end">0.30</Mark><Mark x={46} y={93} anchor="end">m</Mark><Mark x={76} y={18}>marked point</Mark>
    <Mark x={281} y={34}>12:00 to 12:10 UTC mean</Mark><Interval x1={p(20.06 - 0.75)} x2={p(20.06 + 0.75)} y={84} /><Mark x={p(20.06)} y={62}>(20.06 ± 0.75) °C</Mark><path d={`M${p(21)} 74V116`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="7 4" /><NumberLine y={116} x1={178} x2={384} domain={d} ticks={[[19, '19'], [20, '20'], [21, '21']]} /><Mark x={281} y={160}>expanded, factor 2</Mark></>;
}

function GuardBand() {
  const d = [19, 22]; const p = v => at(v, d);
  return <><rect x={p(19)} y="38" width={p(20.25) - p(19)} height="112" fill={tone.truth} fillOpacity=".14" /><rect x={p(20.25)} y="38" width={p(21) - p(20.25)} height="112" fill={tone.limit} fillOpacity=".2" /><path d={`M${p(21)} 30V150`} stroke={tone.limit} strokeWidth="2.8" strokeDasharray="8 4" /><path d={`M${p(20.25)} 38V150`} stroke={tone.truth} strokeWidth="2.4" />
    <Mark x={p(19.62)} y={30} color={tone.truth}>accept</Mark><Mark x={p(20.6)} y={30} color={tone.limit}>guard band</Mark><Mark x={p(21.08)} y={30} anchor="start">limit 21.00</Mark><Interval x1={p(19.31)} x2={p(20.81)} y={72} /><Mark x={p(21.08)} y={77} anchor="start">20.06: below</Mark><Interval x1={p(19.85)} x2={p(21.35)} y={120} color={tone.fault} /><Mark x={p(21.42)} y={116} anchor="start">20.60:</Mark><Mark x={p(21.42)} y={133} anchor="start">not sure</Mark><NumberLine y={156} x1={40} x2={380} domain={d} ticks={[[19, '19'], [20, '20'], [21, '21'], [22, '22']]} /></>;
}

export default {
  'why-uncertainty-matters': [184, SameRounding], 'inputs-move-the-estimate': [178, InputsMoveTheEstimate], 'range-of-support': [186, RangeOfSupport],
  'readings-to-shape': [204, ReadingsToShape], 'read-measurement-distributions': [198, SameCentreTwoSpreads], 'squares-to-spread': [172, SquaresToSpread], 'groups-and-means': [206, GroupsAndMeans],
  'mean-of-four': [150, MeanOfFour], 'bound-to-standard': [180, BoundToStandard], 'shift-stays': [178, ShiftStays],
  'slope-converts': [208, SlopeConverts], 'shared-shift': [172, SharedShift], 'combine-as-sides': [178, CombineAsSides],
  'variance-areas': [160, VarianceAreas], 'factor-widens': [244, FactorWidens], 'coverage-depends-on-shape': [178, CoverageDependsOnShape],
  'compare-field-and-bench-evidence': [194, LightAndDark], 'beam-and-stray': [142, BeamAndStray], 'paired-sessions': [188, PairedSessions], 'power-or-timing': [142, PowerOrTiming],
  'steady-pass-event-fail': [186, SteadyPassEventFail], 'validate-and-report': [170, StationReport], 'guard-band': [184, GuardBand],
};
