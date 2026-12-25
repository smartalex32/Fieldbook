import React from 'react';
import { alias, closing, echoBudget, fromDb, match, rotation, sumLevels } from '../labs/foundations/signals-models.js';
import { AngleArc, Area, Arrow, Bar, bearing, Box, bump, c, Card, Chain, Cross, Curve, Dish, Dots, Echo, FigurePlot, Fronts, Guide, Line, linePath, Mark, Note, samples, Sent, Span, spread, Tick, tone, Turn, wavePath, Wedge } from './parts-a.jsx';

function PowerIsARate() {
  const x = s => 60 + s * 80;
  return <><Line d="M60 20V120H388" width={1.6} />{[[0.2, 0.4, 88, 'burst'], [1.2, 2.6, 13.5, 'slow and steady']].map(([at, w, h, name], k) => <g key={name}><rect x={x(at)} y={120 - h} width={w * 80} height={h} fill={k ? tone.echo : tone.sent} fillOpacity=".3" stroke={k ? tone.echo : tone.sent} strokeWidth="2" /><Mark x={x(at + w / 2)} y={k ? 98 : 24}>{name}</Mark></g>)}
    <Mark x={12} y={74} anchor="start">power</Mark><Note x={388} y={138} anchor="end">time</Note><Mark x={200} y={164}>equal areas: the same energy</Mark></>;
}

function GainChain() {
  return <><Chain y={64} h={52} gap={34} x={46} w={312} items={[['×10', tone.echo], ['×2', tone.echo], ['×5', tone.echo]]} /><Echo x1={8} y1={90} x2={44} y2={90} /><Echo x1={360} y1={90} x2={396} y2={90} /><Mark x={8} y={48} anchor="start">1 nW in</Mark><Mark x={394} y={48} anchor="end">100 nW out</Mark>
    <Mark x={132} y={142}>10 nW</Mark><Mark x={268} y={142}>20 nW</Mark><Guide d="M147 126V94M257 126V94" /><Mark x={200} y={176}>total gain 10 × 2 × 5 = 100</Mark></>;
}

function TenfoldSteps() {
  return <>{[0, 1, 2, 3, 4].map(k => { const x = 30 + k * 72; const y = 132 - k * 22; return <g key={k}><path d={`M${x} 154V${y}H${x + 68}V154Z`} fill={tone.echo} fillOpacity={0.12 + 0.07 * k} stroke={tone.echo} strokeWidth="1.8" /><Mark x={x + 34} y={y - 8}>{['1', '10', '100', '1,000', '10,000'][k]}</Mark><Mark x={x + 34} y={172} mono>{`${k * 10} dB`}</Mark></g>; })}<Mark x={12} y={22} anchor="start">times the power</Mark><Note x={200} y={196}>each step up is ten times more, and 10 dB</Note></>;
}

function DbLadder() {
  const rows = [[10, '10 times'], [6, '4 times'], [3, 'about 2 times'], [0, 'the same'], [-3, 'about half'], [-6, 'a quarter'], [-10, 'a tenth']];
  const y = v => 116 - v * 8.6;
  return <><Line d={`M118 ${y(11)}V${y(-11)}`} width={2.4} />{rows.map(([v, name]) => <g key={v}><Line d={`M112 ${y(v)}h12`} /><Mark x={102} y={y(v) + 5} anchor="end" mono>{`${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)} dB`}</Mark><rect x={136} y={y(v) - 7} width={fromDb(v) * 11.5} height="14" fill={v < 0 ? tone.ground : tone.echo} fillOpacity=".4" stroke={v < 0 ? tone.ground : tone.echo} strokeWidth="1.5" /><Mark x={144 + fromDb(v) * 11.5} y={y(v) + 5} anchor="start">{name}</Mark></g>)}</>;
}

function AddNoise() {
  const sum = sumLevels(-90, -90);
  return <><Guide d="M20 150H380" dash="" color={tone.frame} /><Bar x={62} base={150} w={56} h={52} color={tone.ground} text="1 pW" /><Mark x={112} y={128}>+</Mark><Bar x={162} base={150} w={56} h={52} color={tone.ground} text="1 pW" dash="4 3" /><Mark x={214} y={128}>=</Mark><Bar x={268} base={150} w={56} h={104} color={tone.ground} text="2 pW" />
    <Mark x={62} y={172} mono>−90 dBm</Mark><Mark x={162} y={172} mono>−90 dBm</Mark><Mark x={268} y={172} mono>{`−${Math.abs(sum).toFixed(0)} dBm`}</Mark><Cross x={346} y={98} /><Mark x={346} y={128} color={tone.fault}>not</Mark><Mark x={346} y={146} color={tone.fault} mono>−180</Mark><Mark x={200} y={200}>add the powers, never the dBm labels</Mark></>;
}

function VerifyValidate() {
  const card = (x, title, a, b, ok) => <><rect x={x} y={34} width={180} height={118} rx="6" fill={c.plot} stroke={tone.frame} strokeWidth="1.8" /><Mark x={x + 90} y={22}>{title}</Mark><Mark x={x + 90} y={60}>{a}</Mark><Arrow x1={x + 90} y1={70} x2={x + 90} y2={92} color={c.ink} doubleEnded /><Mark x={x + 90} y={112}>{b}</Mark>{ok ? <Tick x={x + 90} y={134} /> : <Cross x={x + 90} y={134} />}</>;
  return <>{card(12, 'verification', 'equation: 300 m', 'program: 300 m', true)}{card(208, 'validation', 'program: 300 m', 'measured: 303 m', false)}<Mark x={102} y={176}>the code is right</Mark><Mark x={298} y={176}>the model is not yet</Mark></>;
}

function BiasSpread() {
  return <FigurePlot x={30} y={40} w={350} h={104} xDomain={[1486, 1518]} yDomain={[0, 1.12]} xTicks={[1490, 1500, 1510]} xLabel="Reported range (m)">{(px, py) => { const fn = x => Math.exp(-0.5 * ((x - 1503) / 4) ** 2); return <>
    <Area points={samples(fn, 1486, 1518, 100)} base={0} px={px} py={py} tone={tone.echo} opacity={0.2} /><Curve points={samples(fn, 1486, 1518, 100)} px={px} py={py} tone={tone.echo} /><Line d={`M${px(1500)} ${py(0)}V${py(1.12)}`} color={tone.truth} dash="6 4" /><Line d={`M${px(1503)} ${py(0)}V${py(1)}`} color={tone.echo} width={1.6} /><Mark x={px(1500) - 6} y={26} anchor="end" color={tone.truth}>true 1,500</Mark><Mark x={px(1503) + 6} y={26} anchor="start" color={tone.echo}>mean 1,503</Mark>
    <Span x1={px(1503)} x2={px(1507)} y1={py(0.607)} y2={py(0.607)} /><Mark x={px(1508)} y={py(0.607) + 5} anchor="start">spread 4 m</Mark><Mark x={px(1498.6)} y={py(0.5)} anchor="end">bias 3 m</Mark></>; }}</FigurePlot>;
}

function TwoWaySpread() {
  const beam = (x1, y1, x2, y2, h, color, dash) => <path d={`M${x1} ${y1}L${x2} ${y2 - h}M${x1} ${y1}L${x2} ${y2 + h}`} stroke={color} strokeWidth="1.8" strokeDasharray={dash} />;
  return <><Dish x={34} y={56} /><Mark x={12} y={20} anchor="start">out: spread over R²</Mark>{beam(48, 56, 340, 56, 34, tone.sent)}{[110, 180, 250, 320].map(x => <Line key={x} d={`M${x} ${56 - (x - 48) * 0.1164}V${56 + (x - 48) * 0.1164}`} color={tone.sent} width={6 - x / 70} />)}<circle cx="360" cy="56" r="8" fill={c.plot} stroke={tone.frame} strokeWidth="2.4" />
    <Mark x={12} y={118} anchor="start">back: spread over R² again</Mark><Dish x={34} y={156} />{beam(352, 156, 60, 156, 34, tone.echo, '6 4')}<g opacity=".5">{[290, 220, 150, 80].map(x => <Line key={x} d={`M${x} ${156 - (352 - x) * 0.1164}V${156 + (352 - x) * 0.1164}`} color={tone.echo} width={1.4 + x / 90} dash="6 3" />)}</g><circle cx="360" cy="156" r="8" fill={c.plot} stroke={tone.frame} strokeWidth="2.4" /><Mark x={200} y={212}>twice as far: 1/4 × 1/4 = 1/16 of the power</Mark></>;
}

function NoiseFloor() {
  const noise = spread(121, 4).map(v => 0.16 + 0.24 * v);
  return <FigurePlot x={30} y={30} w={354} h={104} xDomain={[0, 120]} yDomain={[0, 1.5]} xLabel="Range">{(px, py) => { const fn = i => noise[i] + bump(i, 38, 5, 1) + bump(i, 88, 5, 0.12); return <><Curve points={noise.map((_, i) => [i, fn(i)])} px={px} py={py} tone={tone.echo} width={2} /><Line d={`M${px(0)} ${py(0.28)}H${px(120)}`} color={tone.ground} dash="6 4" /><Mark x={px(44)} y={py(1.2)} anchor="start">strong echo stands out</Mark><Mark x={px(88)} y={py(0.62)}>weak echo is lost</Mark><Note x={px(4)} y={py(0.55)} anchor="start">noise</Note></>; }}</FigurePlot>;
}

function FourthRoot() {
  const x = km => 16 + km * 7.6;
  return <>{[[1, 20, '1 × power'], [2, 20 * 2 ** 0.25, '2 × power'], [16, 40, '16 × power']].map(([p, km, name], k) => { const y = 48 + 48 * k; return <g key={p}><Mark x={12} y={y - 12} anchor="start">{name}</Mark><path d={`M${x(0)} ${y}L${x(km)} ${y - 9}V${y + 9}Z`} fill={tone.sent} fillOpacity=".3" stroke={tone.sent} strokeWidth="1.8" /><Mark x={x(km) + 10} y={y + 5} anchor="start">{`${km.toFixed(km % 1 ? 1 : 0)} km`}</Mark></g>; })}<Note x={200} y={182}>range grows with the fourth root of power</Note></>;
}

function GainOrArea() {
  const dish = (x, y, d, h, name, text) => <><path d={`M${x + 4} ${y - d}Q${x - d * 0.6} ${y} ${x + 4} ${y + d}`} fill="none" stroke={c.ink} strokeWidth="4" strokeLinecap="round" /><path d={`M${x + 10} ${y}L${x + 92} ${y - h}V${y + h}Z`} fill={tone.sent} fillOpacity=".22" stroke={tone.sent} strokeWidth="1.6" /><Mark x={x + 40} y={y + 52}>{name}</Mark><Note x={x + 40} y={y + 70}>{text}</Note></>;
  return <><Mark x={98} y={18}>same gain</Mark><Mark x={298} y={18}>same dish</Mark><Guide d="M200 10V226" />{dish(64, 66, 34, 14, '10 cm wave', 'large dish')}{dish(64, 176, 11, 14, '', '')}{dish(254, 66, 22, 24, '10 cm wave', 'wide beam')}{dish(254, 176, 22, 7, '', '')}<Mark x={104} y={222}>3 cm: small dish</Mark><Mark x={300} y={222}>3 cm: narrow beam</Mark></>;
}

const Dial = ({ x, y, r = 46, angles, labels = [], color = tone.echo, axes = true }) => <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={tone.frame} strokeWidth="1.8" />{axes && <Guide d={`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`} color={c.grid} dash="" />}{angles.map((a, k) => { const p = angle => [x + r * Math.cos(angle * Math.PI / 180), y - r * Math.sin(angle * Math.PI / 180)]; const [px, py] = p(a); return <g key={k} opacity={0.6 + 0.4 * (k + 1) / angles.length}><Arrow x1={x} y1={y} x2={px} y2={py} color={color} width={2.6} />{labels[k] && <Mark x={x + (r + 15) * Math.cos(a * Math.PI / 180)} y={y - (r + 13) * Math.sin(a * Math.PI / 180) + 5}>{labels[k]}</Mark>}</g>; })}</g>;

function ClockHand() {
  return <><Dial x={78} y={92} r={52} angles={[60]} /><Turn cx={78} cy={92} r={26} from={6} to={54} color={c.ink} width={1.8} /><Mark x={112} y={74} mono anchor="start">60°</Mark><path d={wavePath(170, 386, 92, 52, 180, 0)} fill="none" stroke={tone.echo} strokeWidth="2.6" /><Guide d={`M170 92H386M${78 + 26} ${92 - 45}H200`} /><circle cx={200} cy={92 - 52 * Math.sin(Math.PI / 3)} r="5.5" fill={tone.echo} stroke={c.plot} strokeWidth="1.5" />
    {[0, 90, 180, 270, 360].map(a => <Mark key={a} x={170 + a / 2 + (a === 0 ? 4 : 0)} y={164} mono>{`${a}°`}</Mark>)}<Note x={278} y={184}>place in the cycle</Note><Mark x={78} y={164}>one turn, one cycle</Mark></>;
}

function TwoReadings() {
  return <><Dial x={96} y={92} r={50} angles={[90, -90]} labels={['A', 'B']} /><Mark x={154} y={97} anchor="start">I</Mark><Mark x={114} y={36} anchor="start">Q</Mark><Card x={214} y={50} w={170} row={26} title="what is recorded" rows={[['A', 'I 0, Q +1'], ['B', 'I 0, Q −1']]} /><Note x={299} y={136}>I alone cannot</Note><Note x={299} y={154}>tell A from B</Note><Mark x={96} y={184}>opposite points</Mark></>;
}

function SlowDrift() {
  return <>{[0, 1, 2, 3].map(k => <g key={k}><Dial x={54 + 98 * k} y={74} r={38} angles={[90 - 24 * k]} /><Mark x={54 + 98 * k} y={134}>{`echo ${k + 1}`}</Mark></g>)}<Mark x={200} y={164}>each echo 24° further round</Mark><Mark x={200} y={18}>the path is changing a little each time</Mark></>;
}

function IqTrace() {
  const x = n => 208 + n * 70;
  return <><Dial x={86} y={98} r={52} angles={[0, 90, 180]} labels={['0', '1', '2']} /><Turn cx={86} cy={98} r={30} from={10} to={80} color={c.ink} width={1.8} /><Mark x={86} y={186}>turning anticlockwise</Mark>{[['I', 56, [1, 0, -1]], ['Q', 128, [0, 1, 0]]].map(([name, y, values]) => <g key={name}><Guide d={`M194 ${y}H380`} dash="" color={tone.frame} /><Mark x={186} y={y + 5} anchor="end">{name}</Mark>{values.map((v, n) => <g key={n}><Line d={`M${x(n)} ${y}V${y - 24 * v}`} color={tone.echo} /><circle cx={x(n)} cy={y - 24 * v} r="5" fill={tone.echo} /></g>)}</g>)}{[0, 1, 2].map(n => <Mark key={n} x={x(n)} y={174} mono>{n}</Mark>)}<Note x={278} y={194}>sample</Note></>;
}

function AliasPicture() {
  const tick = [0, 1, 2, 3, 4, 5]; const f = [700, alias(700, 1000)];
  return <FigurePlot x={36} y={36} w={350} h={96} xDomain={[0, 5]} yDomain={[-1.15, 1.15]} xTicks={tick} yTicks={[-1, 0, 1]} xLabel="Time (ms)">{(px, py) => <><Curve points={samples(t => Math.sin(2 * Math.PI * f[0] * t / 1e3), 0, 5, 260)} px={px} py={py} tone={tone.echo} width={2} /><Curve points={samples(t => Math.sin(2 * Math.PI * f[1] * t / 1e3), 0, 5, 200)} px={px} py={py} tone={tone.fault} width={2} dash="6 4" /><Dots points={tick.map(t => [px(t), py(Math.sin(2 * Math.PI * 0.7 * t))])} color={c.ink} r={4.6} /><Mark x={px(1.1)} y={24} color={tone.echo}>+700 Hz</Mark><Mark x={px(3.8)} y={24} color={tone.fault}>−300 Hz, dashed</Mark></>}</FigurePlot>;
}

function LongerLooks() {
  const plot = (y, count, title) => <FigurePlot x={30} y={y} w={354} h={56} xDomain={[-500, 500]} yDomain={[0, 1.1]} xTicks={y > 60 ? [[-250, '−250'], 0, 250, 500] : []} xLabel={y > 60 ? 'Candidate frequency (Hz)' : undefined}>{(px, py) => <><Curve points={samples(f => match(rotation(250, count), f), -500, 500, 320)} px={px} py={py} tone={tone.echo} /><Mark x={px(-490)} y={y + 6} anchor="start">{title}</Mark></>}</FigurePlot>;
  return <>{plot(20, 4, '4 samples, 4 ms: broad peak')}{plot(104, 16, '16 samples, 16 ms: narrow peak')}</>;
}

function RadialPart() {
  const o = [40, 128]; const p = [250, 96]; const toward = [o[0] - p[0], o[1] - p[1]]; const len = Math.hypot(...toward); const u = toward.map(v => v / len); const v = [-86, -56]; const along = v[0] * u[0] + v[1] * u[1];
  return <><Dish x={o[0]} y={o[1]} tilt={9} /><Guide d={`M${o.join(' ')}L${p.join(' ')}L388 75`} /><Arrow x1={p[0]} y1={p[1]} x2={p[0] + v[0]} y2={p[1] + v[1]} color={c.ink} width={2.8} /><Arrow x1={p[0]} y1={p[1]} x2={p[0] + u[0] * along} y2={p[1] + u[1] * along} color={tone.echo} width={3.4} /><Arrow x1={p[0] + u[0] * along} y1={p[1] + u[1] * along} x2={p[0] + v[0]} y2={p[1] + v[1]} color={c.ink} width={2} dashed="5 3" /><circle cx={p[0]} cy={p[1]} r="7" fill={c.plot} stroke={tone.frame} strokeWidth="2.6" />
    <Mark x={164} y={30}>velocity</Mark><Mark x={206} y={134}>toward the radar: measured</Mark><Mark x={155} y={66} anchor="end">across:</Mark><Mark x={155} y={84} anchor="end">not measured</Mark><Note x={200} y={166}>closing is positive, receding is negative</Note></>;
}

function TwoClocks() {
  return <><Line d="M20 74H386" />{[0, 1, 2, 3].map(k => <rect key={k} x={26 + 92 * k} y={34} width="10" height="40" fill={tone.sent} fillOpacity=".4" stroke={tone.sent} strokeWidth="1.8" />)}{[0, 1, 2, 3].map(k => <Dots key={k} points={[0, 1, 2, 3, 4, 5].map(j => [46 + 92 * k + j * 11, 74])} r={2.8} color={tone.echo} />)}
    <Span x1={46} x2={101} y1={92} y2={92} /><Mark x={74} y={112}>fast: distance</Mark><Span x1={31} x2={307} y1={132} y2={132} /><Mark x={170} y={152}>slow, pulse to pulse: motion</Mark><Mark x={200} y={20}>pulses</Mark></>;
}

function PrfTrade() {
  const rows = [1200, 2400, 4800].map(prf => ({ prf, ...closing({ speed: 0, heading: 0, wavelength: 0.05, prf }) }));
  return <><Mark x={86} y={18} anchor="start">range limit (km)</Mark><Mark x={250} y={18} anchor="start">speed limit (m/s)</Mark>{rows.map((r, k) => { const y = 34 + 44 * k; return <g key={r.prf}><Mark x={76} y={y + 19} anchor="end" mono>{`${r.prf} Hz`}</Mark><rect x={86} y={y} width={r.rangeKm * 0.84} height="26" fill={tone.sent} fillOpacity=".25" stroke={tone.sent} strokeWidth="1.8" /><Mark x={92} y={y + 18} anchor="start">{r.rangeKm < 40 ? '' : r.rangeKm.toFixed(k === 1 ? 1 : 0)}</Mark>{r.rangeKm < 40 && <Mark x={122} y={y + 18} anchor="start">31</Mark>}<rect x={250} y={y} width={r.limit * 1.9} height="26" fill={tone.echo} fillOpacity=".25" stroke={tone.echo} strokeWidth="1.8" strokeDasharray="5 3" /><Mark x={k ? 258 : 286} y={y + 18} anchor="start">{`±${r.limit.toFixed(0)}`}</Mark></g>; })}<Note x={200} y={182}>wavelength 5 cm: more of one is less of the other</Note></>;
}

export default {
  'power-is-a-rate': [174, PowerIsARate], 'how-echo-strength-is-described': [188, GainChain], 'tenfold-steps': [206, TenfoldSteps],
  'decibels-model-ledgers': [222, DbLadder], 'add-noise-powers': [210, AddNoise], 'verify-or-validate': [186, VerifyValidate], 'bias-and-spread': [190, BiasSpread],
  'radar-range-equation': [222, TwoWaySpread], 'noise-floor': [182, NoiseFloor], 'fourth-root-range': [192, FourthRoot], 'gain-or-area': [232, GainOrArea],
  'phase-as-a-place-in-a-cycle': [194, ClockHand], 'two-readings': [194, TwoReadings], 'slow-drift': [174, SlowDrift],
  'iq-trace': [202, IqTrace], 'same-samples': [180, AliasPicture], 'iq-phasors-spectra': [206, LongerLooks],
  'doppler-prf-tradeoff': [176, RadialPart], 'two-clocks': [162, TwoClocks], 'prf-trade': [192, PrfTrade],
};
