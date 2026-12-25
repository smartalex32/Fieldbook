import React from 'react';
import { background, detector, rotor, tails, thresholdFactor, twoPathPower, upperRate } from '../labs/foundations/detection-models.js';
import { Area, Arrow, Bar, Boat, Building, Buoy, c, Curve, Dish, Dots, Echo, FigurePlot, Grid, Guide, Line, Mark, Note, RainCloud, samples, Sent, Span, spread, tone } from './parts-a.jsx';

function SheetAngles() {
  const panel = (x, name, sheet, back) => <g><Mark x={x + 90} y={20}>{name}</Mark><Dish x={x + 16} y={78} /><Sent x1={x + 36} y1={78} x2={x + 128} y2={78} />{sheet}{back}</g>;
  return <>{panel(8, 'face-on', <Line d="M150 46V126" color={c.ink} width={5} />, <Echo x1={142} y1={94} x2={46} y2={94} width={5} />)}{panel(212, 'at a slant', <Line d="M328 58L372 112" color={c.ink} width={5} />, <><Echo x1={341} y1={84} x2={332} y2={130} width={5} /><Echo x1={326} y1={62} x2={250} y2={62} width={1.6} /></>)}<Note x={92} y={156}>strong echo</Note><Note x={296} y={156}>most goes elsewhere</Note></>;
}
function EchoClutterNoise() {
  const n = spread(120, 8).map(v => 5 + 12 * v); const peaks = [[26, 78], [62, 40], [98, 34]];
  return <><path d={'M' + n.map((v, k) => { const p = peaks.reduce((s, [at, h]) => s + h * Math.exp(-(((k - at) / 2.4) ** 2)), 0); return `${(24 + k * 3).toFixed(1)} ${(134 - v - p).toFixed(1)}`; }).join('L')} fill="none" stroke={tone.echo} strokeWidth="2.2" /><Line d="M24 136H384" /><Building x={102} base={46} w={22} h={34} /><RainCloud x={210} y={48} s={0.5} /><Buoy x={318} y={62} s={0.8} /><Note x={102} y={158}>building</Note><Note x={210} y={158}>rain</Note><Mark x={318} y={158}>buoy</Mark><Note x={204} y={184}>small ripples everywhere: noise</Note></>;
}
function TwoMistakes() {
  const row = (y, name, dots, wrong, label) => <g><Mark x={90} y={y + 5} anchor="end">{name}</Mark><Line d={`M104 ${y}H384`} color={c.grid} />{dots.map(v => { const bad = wrong(v); return <circle key={v} cx={104 + v * 28} cy={y} r="7" fill={bad ? c.plot : tone.echo} stroke={bad ? tone.fault : tone.echo} strokeWidth="2.8" />; })}<Mark x={label[0]} y={y + 28} color={tone.fault}>{label[1]}</Mark></g>;
  return <>{row(52, 'with echo', [9, 7.6, 6.2, 3.8], v => v < 5, [210, 'miss'])}{row(116, 'no echo', [0.7, 1.8, 3, 6.6], v => v > 5, [289, 'false alarm'])}<Line d="M244 26V134" color={tone.limit} width={3} dash="6 4" /><Mark x={244} y={18}>threshold</Mark><Note x={244} y={172}>stronger reading to the right</Note></>;
}
function EqualSphere() {
  return <><Boat x={90} y={84} s={1.5} /><Mark x={90} y={124}>small boat</Mark><Mark x={180} y={82}>same echo as</Mark><circle cx={302} cy={74} r="46" fill={tone.echo} fillOpacity=".2" stroke={tone.echo} strokeWidth="2.4" /><Span x1={256} x2={348} y1={74} y2={74} /><Mark x={302} y={64}>5.6 m</Mark><Mark x={302} y={142}>a sphere of 25 m²</Mark><Note x={200} y={168}>for this direction, frequency and polarization</Note></>;
}
function TwoPartsAdd() {
  return <FigurePlot x={44} y={34} w={340} h={114} xDomain={[-4.2, 4.2]} yDomain={[0, 4.3]} xTicks={[[-4, '−4'], [-2, '−2'], 0, 2, 4]} yTicks={[0, 2, 4]} yLabel="Echo area (m²)" xLabel="Viewing angle (°)">{(px, py) => <><Curve points={samples(a => 2 + 2 * Math.cos(4 * Math.PI * 1 * Math.sin(a * Math.PI / 180) / 0.06), -4.2, 4.2, 400)} px={px} py={py} tone={tone.echo} /><Line d={`M${px(-4.2)} ${py(1)}H${px(4.2)}`} color={tone.truth} dash="6 4" /><Mark x={384} y={23} anchor="end" color={tone.truth}>dashed: one part alone</Mark></>}</FigurePlot>;
}
function BladeCurve() {
  const set = { rate: 1.8, radius: 0.45, tilt: 15 };
  return <FigurePlot x={52} y={34} w={330} h={124} xDomain={[0, 1.2]} yDomain={[-115, 115]} xTicks={[0, 0.5, 1]} yTicks={[[-100, '−100'], 0, 100]} yLabel="Doppler shift (Hz)" xLabel="Time (s)">{(px, py) => <><Line d={`M${px(0)} ${py(0)}H${px(1.2)}`} color={c.ink} width={2.4} /><Curve points={samples(t => rotor(set, t).doppler, 0, 1.2, 300)} px={px} py={py} tone={tone.echo} /><Curve points={samples(t => -rotor(set, t).doppler, 0, 1.2, 300)} px={px} py={py} tone={tone.i} dash="7 4" /></>}</FigurePlot>;
}
function SameMeanDifferentSpikes() {
  const r = spread(110, 12); const u = r.map(v => (r.filter(w => w < v).length + 0.5) / 110); const inv = (kind, p) => { let [a, b] = [0, 60]; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (tails[kind](m) > p) a = m; else b = m; } return a; };
  const row = (y, kind, name) => <g><Mark x={24} y={y - 62} anchor="start">{name}</Mark>{u.map((v, k) => { const h = 6 * inv(kind, v); if (h > 56) return <g key={k}><Line d={`M${24 + k * 3.25} ${y}v-46m0 -5v-7`} color={tone.fault} width={2.2} /><Line d={`M${20 + k * 3.25} ${y - 44}l8 -4m-8 1l8 -4`} width={1.4} /><Mark x={392} y={y - 63} anchor="end">{`${(h / 6).toFixed(0)} × mean`}</Mark></g>; return <Line key={k} d={`M${24 + k * 3.25} ${y}v${-h}`} color={h > 36 ? tone.fault : tone.ground} width={2.2} />; })}<Line d={`M20 ${y}H384`} /><Line d={`M20 ${y - 36}H384`} color={tone.limit} dash="6 4" width={2} /></g>;
  return <>{row(86, 'even', 'rough field: few strong echoes')}{row(184, 'spiky', 'sea: rare, very strong spikes')}<Mark x={204} y={208}>same average, same threshold</Mark></>;
}
function SameCountsTwoScenes() {
  const strong = 22; const r = spread(112, 3); const order = r.map((v, k) => [v, k]).sort((a, b) => a[0] - b[0]).map(v => v[1]).reduce((list, k) => (list.length < strong && !list.some(j => (Math.abs(j - k) === 14) || (Math.abs(j - k) === 1 && Math.floor(j / 14) === Math.floor(k / 14))) ? [...list, k] : list), []); const wave = Array.from({ length: 112 }, (_, k) => [Math.abs(((k % 14) + Math.floor(k / 14) * 0.6) % 7 - 3) + 0.05 * r[k], k]).sort((a, b) => a[0] - b[0]).slice(0, strong).map(v => v[1]);
  const grid = (x, list) => <g>{list.map(k => <rect key={k} x={x + (k % 14) * 12} y={34 + Math.floor(k / 14) * 12} width="12" height="12" fill={tone.ground} fillOpacity=".85" />)}<Grid x={x} y={34} cols={14} rows={8} size={12} color={c.grid} /></g>;
  return <>{grid(16, order)}{grid(216, wave)}<Mark x={100} y={22}>scattered</Mark><Mark x={300} y={22}>in wave crests</Mark><Mark x={200} y={156}>22 strong cells in both</Mark></>;
}
function SplitByDay() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']; const row = (y, name, test) => <g><Mark x={10} y={y - 10} anchor="start">{name}</Mark>{days.map((d, k) => <g key={d}>{Array.from({ length: 5 }, (_, i) => { const t = test(k, i); return <rect key={i} x={12 + 76 * k + 14 * i} y={y} width="11" height="24" fill={t ? tone.echo : tone.frame} fillOpacity={t ? 0.8 : 0.3} stroke={t ? tone.echo : tone.frame} />; })}</g>)}</g>;
  return <>{row(36, 'split at random: neighbours are alike', (k, i) => ['0 1', '0 4', '2 0', '3 3', '4 2'].includes(`${k} ${i}`))}{row(100, 'split by day: a real test', k => k === 4)}{days.map((d, k) => <Mark key={d} x={46 + 76 * k} y={144}>{d}</Mark>)}<rect x={70} y={162} width="11" height="14" fill={tone.frame} fillOpacity=".3" stroke={tone.frame} /><Note x={88} y={174} anchor="start">for learning</Note><rect x={226} y={162} width="11" height="14" fill={tone.echo} fillOpacity=".8" stroke={tone.echo} /><Note x={244} y={174} anchor="start">for testing</Note></>;
}
function PathsAtTwoFrequencies() {
  const add = (x, a, name, note) => { const q = [x + 62, 86]; const p = [q[0] + 62 * Math.cos(a), q[1] - 62 * Math.sin(a)]; const zero = Math.hypot(p[0] - x, p[1] - 86) < 4; return <g><Mark x={x + 62} y={20}>{name}</Mark><Arrow x1={x} y1={86} x2={q[0]} y2={q[1]} color={tone.i} width={3} /><Arrow x1={q[0]} y1={q[1] + (zero ? 12 : 0)} x2={p[0]} y2={p[1] + (zero ? 12 : 0)} color={tone.q} width={3} dashed="6 4" />{!zero && <><Arrow x1={x} y1={90} x2={p[0]} y2={p[1] + 4} color={tone.echo} width={3.6} /><Mark x={x + 38} y={58} anchor="end" color={tone.echo}>sum</Mark></>}<Mark x={x + 62} y={132}>{note}</Mark></g>; };
  return <>{add(40, Math.PI, 'first frequency', 'the two paths cancel')}{add(232, Math.PI / 3, 'second frequency', 'they add')}<Guide d="M200 14V136" dash="" color={c.grid} /></>;
}
function NearAndFarLooks() {
  return <FigurePlot x={40} y={34} w={344} h={112} xDomain={[0, 60]} yDomain={[0, 4.5]} xTicks={[0, 20, 40, 60]} yTicks={[0, 2, 4]} yLabel="Echo power" xLabel="Frequency change (MHz)">{(px, py) => <><Curve points={samples(f => twoPathPower(f, 9), 0, 60, 300)} px={px} py={py} tone={tone.truth} dash="6 4" />{[[0, tone.fault], [2, tone.fault], [16.7, tone.echo]].map(([f, color]) => <circle key={f} cx={px(f)} cy={py(twoPathPower(f, 9))} r="6" fill={color} stroke={c.plot} strokeWidth="1.8" />)}<Mark x={px(4.6)} y={py(0.25)} anchor="start">both weak</Mark><Mark x={px(20)} y={py(4) + 3} anchor="start">strong</Mark></>}</FigurePlot>;
}
function CombineWays() {
  const dir = [0.3, 2.2]; const add = (x, y, list, k) => { let p = [x, y]; const parts = list.map((a, i) => { const q = [p[0] + k * Math.cos(a), p[1] - k * Math.sin(a)]; const el = <Arrow key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} color={i ? tone.q : tone.i} width={3} dashed={i ? '6 4' : undefined} />; p = q; return el; }); return <>{parts}<Arrow x1={x} y1={y} x2={p[0]} y2={p[1]} color={tone.echo} width={3.6} /><Mark x={(x + p[0]) / 2 - 10} y={(y + p[1]) / 2 + 4} anchor="end" color={tone.echo}>sum</Mark></>; };
  return <><Mark x={100} y={20}>add the waves</Mark>{add(66, 110, dir, 62)}<Note x={100} y={136}>needs the right phase</Note><Mark x={300} y={20}>add the powers</Mark><Bar x={250} base={112} w={34} h={34} color={tone.i} /><Mark x={277} y={104}>+</Mark><Bar x={304} base={112} w={34} h={34} color={tone.q} /><Mark x={331} y={104}>=</Mark><Bar x={358} base={112} w={34} h={68} color={tone.echo} /><Note x={300} y={136}>phase does not matter</Note><Guide d="M200 14V142" dash="" color={c.grid} /></>;
}
function CountByGroup() {
  const x = v => 74 + v * 30; const row = (y, name, list, color, open) => <g><Mark x={60} y={y + 5} anchor="end">{name}</Mark>{list.map(v => <g key={v}><circle cx={x(v)} cy={y} r="13" fill={open ? c.plot : color} fillOpacity={open ? 1 : 0.25} stroke={color} strokeWidth="2.4" strokeDasharray={open ? '4 3' : undefined} /><Mark x={x(v)} y={y + 5}>{v}</Mark></g>)}</g>;
  return <>{row(56, 'rain', [3, 6, 9], tone.echo, false)}{row(104, 'dry', [1, 4, 7], tone.ground, true)}{[[2, 'above 2'], [5, 'above 5']].map(([v, name]) => <g key={v}><Line d={`M${x(v)} 30V128`} color={tone.limit} dash="6 4" /><Mark x={x(v)} y={20}>{name}</Mark></g>)}<Mark x={x(2)} y={150}>3 of 3 rain</Mark><Mark x={x(2)} y={168}>2 of 3 dry</Mark><Mark x={x(6)} y={150}>2 of 3 rain</Mark><Mark x={x(6)} y={168}>1 of 3 dry</Mark></>;
}
function NoiseTail() {
  return <FigurePlot x={40} y={34} w={344} h={118} xDomain={[0, 8]} yDomain={[0, 1.05]} xTicks={[0, 2, 4, 6, 8]} yTicks={[]} yLabel="How often" xLabel="Noise power (mean = 1)">{(px, py) => <><Area points={samples(v => Math.exp(-v), 3, 8)} px={px} py={py} base={0} tone={tone.fault} opacity={0.6} /><Curve points={samples(v => Math.exp(-v), 0, 8)} px={px} py={py} tone={tone.ground} /><Line d={`M${px(3)} ${py(0)}V${py(1)}`} color={tone.limit} width={3} /><Mark x={px(3) + 10} y={py(0.88)} anchor="start">threshold at 3 × the mean</Mark><Mark x={px(4)} y={py(0.3)} anchor="start" color={tone.fault}>5% of the noise is above</Mark></>}</FigurePlot>;
}
function RocPoints() {
  const d = detector(10, false);
  return <FigurePlot x={48} y={34} w={334} h={122} xDomain={[-8, 0]} yDomain={[0, 1.05]} xTicks={[[-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '10⁻²'], [0, '1']]} yTicks={[0, 0.5, 1]} yLabel="Found" xLabel="False-alarm probability">{(px, py) => <><Curve points={samples(v => d(-v * Math.LN10), -8, 0, 120)} px={px} py={py} tone={tone.echo} />{[[-6, 'high threshold'], [-2, 'low threshold']].map(([v, name]) => <g key={v}><Dots points={[[px(v), py(d(-v * Math.LN10))]]} color={tone.limit} r={5.5} /><Mark x={px(v) + (v < -4 ? 12 : 30)} y={py(d(-v * Math.LN10)) + (v < -4 ? 14 : 28)} anchor={v < -4 ? 'start' : 'middle'}>{name}</Mark></g>)}</>}</FigurePlot>;
}
function FadingScans() {
  const u = spread(24, 5).map(v => -Math.log(1 - 0.99 * v)); const mean = u.reduce((s, v) => s + v, 0) / 24;
  return <FigurePlot x={36} y={34} w={348} h={112} xDomain={[0, 24]} yDomain={[0, 3.6]} yTicks={[]} yLabel="Echo strength" xLabel="Scan">{(px, py) => <>{u.map((v, k) => { const s = Math.min(3.5, v / mean); const miss = s < 0.45; return <rect key={k} x={px(k + 0.15)} y={py(s)} width={px(0.7) - px(0)} height={py(0) - py(s)} fill={miss ? tone.fault : tone.echo} fillOpacity=".6" />; })}<Line d={`M${px(0)} ${py(1)}H${px(24)}`} color={tone.truth} dash="7 4" /><Line d={`M${px(0)} ${py(0.45)}H${px(24)}`} color={tone.limit} /><Mark x={px(24)} y={py(3.3)} anchor="end">dashed: mean. solid: threshold</Mark></>}</FigurePlot>;
}
function SlidingWindow() {
  const cells = [2, 3, 2, 4, 3, 2, 3, 9, 4, 2, 3, 3, 2, 3, 2]; const w = 24; const x = k => 20 + k * w; const kind = k => (k === 7 ? 'test' : Math.abs(k - 7) <= 2 ? 'guard' : Math.abs(k - 7) <= 6 ? 'train' : '');
  return <>{cells.map((v, k) => <g key={k}><rect x={x(k)} y={104 - v * 8} width={w - 4} height={v * 8} fill={kind(k) === 'test' ? tone.echo : tone.ground} fillOpacity=".6" />{kind(k) && <rect x={x(k) - 1} y={110} width={w - 2} height="16" fill={kind(k) === 'test' ? tone.echo : kind(k) === 'train' ? tone.i : c.plot} fillOpacity={kind(k) === 'train' ? 0.4 : 1} stroke={kind(k) === 'test' ? tone.echo : kind(k) === 'train' ? tone.i : tone.frame} strokeWidth="1.4" />}</g>)}<Mark x={x(2.9)} y={146}>averaged</Mark><Mark x={x(7) + 10} y={146}>tested</Mark><Mark x={x(12) - 2} y={146}>averaged</Mark><Note x={x(7) + 10} y={168}>empty boxes are skipped</Note><Line d={`M${x(1)} 50H${x(14)}`} color={tone.limit} dash="6 4" /><Mark x={x(1)} y={20} anchor="start">threshold = factor × average</Mark></>;
}
function EdgeThreshold() {
  const n = 8; const cells = Array.from({ length: 60 }, (_, k) => (k < 30 ? 1 : 10)); const f = thresholdFactor('mean', n, 1e-3); const lim = cells.map((_, k) => background(cells, k, n, 'mean')).map((v, k) => [k, v]).filter(([, v]) => v !== null).map(([k, v]) => [k, 10 * Math.log10(f * v)]);
  return <FigurePlot x={44} y={34} w={340} h={118} xDomain={[10, 49]} yDomain={[-3, 24]} xTicks={[]} yTicks={[0, 10, 20]} yLabel="Level (dB)" xLabel="Range">{(px, py) => <><Line d={`M${px(10)} ${py(0)}H${px(29.5)}V${py(10)}H${px(49)}`} color={tone.ground} width={3} /><Curve points={lim.filter(([k]) => k >= 10 && k <= 49)} px={px} py={py} tone={tone.limit} /><Mark x={px(19)} y={py(0) - 8}>sea</Mark><Mark x={px(41)} y={py(10) + 20}>land</Mark><Mark x={px(22.5)} y={py(18.4)}>too high</Mark><Mark x={px(36.6)} y={py(14.4)} anchor="start">too low</Mark></>}</FigurePlot>;
}
function RuleOfThree() {
  return <FigurePlot x={64} y={34} w={318} h={118} xDomain={[1, 6.6]} yDomain={[-6, 0.5]} xTicks={[[2, '100'], [4, '10,000'], [6, '1 million']]} yTicks={[[0, '1'], [-2, '10⁻²'], [-4, '10⁻⁴'], [-6, '10⁻⁶']]} yLabel="Rate that is still possible" xLabel="Trials without a false alarm">{(px, py) => <><Area points={samples(v => Math.log10(upperRate(10 ** v)), 1, 6)} px={px} py={py} base={-6} tone={tone.truth} opacity={0.15} /><Curve points={samples(v => Math.log10(upperRate(10 ** v)), 1, 6)} px={px} py={py} tone={tone.truth} /><Dots points={[[px(3), py(Math.log10(upperRate(1000)))]]} color={tone.truth} r={5} /><Mark x={px(3) + 12} y={py(-2.3)} anchor="start">1,000 trials: up to 0.003</Mark></>}</FigurePlot>;
}
function SameBudget() {
  const [a, b] = [detector(16, false), detector(16, true)]; const at = v => -v * Math.LN10;
  return <FigurePlot x={48} y={34} w={334} h={122} xDomain={[-8, 0]} yDomain={[0, 1.05]} xTicks={[[-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '10⁻²'], [0, '1']]} yTicks={[0, 0.5, 1]} yLabel="Found" xLabel="False-alarm probability">{(px, py) => <><Curve points={samples(v => a(at(v)), -8, 0, 120)} px={px} py={py} tone={tone.echo} /><Curve points={samples(v => b(at(v)), -8, 0, 120)} px={px} py={py} tone={tone.i} dash="7 4" /><Line d={`M${px(-6)} ${py(0)}V${py(1.05)}`} color={tone.limit} /><Dots points={[[px(-6), py(a(at(-6)))]]} color={tone.echo} r={5.5} /><Dots points={[[px(-6), py(b(at(-6)))]]} color={tone.i} r={5.5} /><Mark x={px(-3.7)} y={py(0.8)} anchor="start">steady echo</Mark><Mark x={px(-4.6)} y={py(0.42)} anchor="start" color={tone.i}>fading echo</Mark></>}</FigurePlot>;
}
function FourEstimates() {
  const left = [1.2, 0.8, 1.4, 0.9]; const right = [4.6, 5.2, 4.1, 5.5]; const all = [...left, ...right]; const mean = l => l.reduce((s, v) => s + v, 0) / l.length; const y = v => 134 - v * 16; const x = k => 14 + k * 22 + (k > 3 ? 34 : 0);
  const lines = [['larger side', mean(right)], ['ranked, 6th', [...all].sort((a, b) => a - b)[5]], ['mean of all', mean(all)], ['smaller side', mean(left)]];
  return <>{all.map((v, k) => <rect key={k} x={x(k)} y={y(v)} width="17" height={134 - y(v)} fill={tone.ground} fillOpacity=".5" stroke={tone.ground} />)}<rect x={112} y={112} width="17" height="22" fill="none" stroke={tone.echo} strokeWidth="2.4" strokeDasharray="4 3" /><Line d="M10 134H226" />{lines.map(([name, v], k) => <g key={name}><Guide d={`M228 ${y(v)}H264`} color={tone.limit} dash="" width={3} /><Mark x={272} y={y(v) + (k === 0 ? -4 : k === 1 ? 12 : 5)} anchor="start">{name}</Mark></g>)}<Mark x={50} y={154}>quiet side</Mark><Mark x={182} y={154}>strong side</Mark></>;
}
function HeavyTail() {
  return <FigurePlot x={62} y={34} w={320} h={122} xDomain={[0, 12]} yDomain={[-5.4, 0.4]} xTicks={[0, 4, 8, 12]} yTicks={[[0, '100%'], [-2, '1%'], [-4, '0.01%']]} yLabel="Cells above" xLabel="Threshold (times the mean)">{(px, py) => <><Curve points={samples(v => Math.log10(tails.even(v)), 0, 12)} px={px} py={py} tone={tone.truth} dash="7 4" /><Curve points={samples(v => Math.log10(tails.spiky(v)), 0, 12)} px={px} py={py} tone={tone.ground} /><Mark x={px(8)} y={py(-1.3)}>spiky background</Mark><Mark x={px(4.3)} y={py(-4.2)}>even noise</Mark></>}</FigurePlot>;
}

export default {
  'what-counts-as-an-echo': [166, SheetAngles], 'echo-clutter-noise': [194, EchoClutterNoise], 'two-mistakes': [180, TwoMistakes],
  'equal-sphere': [176, EqualSphere], 'two-parts-add': [196, TwoPartsAdd], 'rcs-micro-doppler': [204, BladeCurve],
  'clutter-statistics-attribution': [218, SameMeanDifferentSpikes], 'same-counts-two-scenes': [166, SameCountsTwoScenes], 'split-by-day': [186, SplitByDay],
  'frequency-diversity': [144, PathsAtTwoFrequencies], 'near-and-far-looks': [194, NearAndFarLooks], 'combine-looks': [148, CombineWays],
  'count-by-group': [178, CountByGroup], 'noise-tail': [198, NoiseTail], 'detection-roc-fluctuation': [204, RocPoints], 'fading-scans': [198, FadingScans],
  'cfar-detector-evaluation': [178, SlidingWindow], 'edge-threshold': [200, EdgeThreshold], 'rule-of-three': [200, RuleOfThree],
  'same-budget': [204, SameBudget], 'detection-models-and-clutter-edges': [164, FourEstimates], 'heavy-tail': [204, HeavyTail],
};
