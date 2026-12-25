import React from 'react';
import { BARKER, cancellerGain, compressed, levelDb, mismatchResponse, speedSpectrum } from '../labs/foundations/waveform-models.js';
import { Area, Arrow, Boat, bump, Burst, c, Curve, Dish, Dots, Echo, FigurePlot, Grid, Guide, Line, linePath, Mark, Note, samples, Sent, Span, spread, tone, wavePath } from './parts-a.jsx';

const sweepWave = (x1, x2, y, a, start = 26, end = 6) => { const w = x2 - x1; const k = (1 / end - 1 / start) / w; return linePath(samples(x => Math.sin(2 * Math.PI * (x / start + k * x * x / 2)), 0, w, Math.round(w * 1.5)), v => x1 + v, v => y - a * v); };
const Dial = ({ x, y, r = 13, turn, color = tone.echo }) => <g><circle cx={x} cy={y} r={r} fill="none" stroke={tone.frame} strokeWidth="1.5" /><Arrow x1={x} y1={y} x2={x + r * Math.cos(turn)} y2={y - r * Math.sin(turn)} color={color} width={2.2} head={5} /></g>;

function ThreeWaveforms() {
  return <>{[[40, 'steady tone', wavePath(120, 384, 40, 15, 16)], [98, 'pulse', `M120 98H180${wavePath(180, 236, 98, 15, 8, 0, u => Math.sin(Math.PI * u) ** 0.6).replace('M', 'L')}L384 98`], [156, 'sweep', sweepWave(120, 384, 156, 15)]].map(([y, name, d]) => <g key={name}><Mark x={106} y={y + 5} anchor="end">{name}</Mark><Line d={d} color={tone.sent} /></g>)}<path d="M180 98Q208 66 236 98" fill="none" stroke={c.ink} strokeWidth="1.8" strokeDasharray="4 3" /><Mark x={246} y={82} anchor="start">envelope</Mark><Note x={252} y={194}>time</Note></>;
}
function RecogniseTwice() {
  return <><Mark x={14} y={22} anchor="start">tone: which crest is which?</Mark><Line d={wavePath(14, 386, 50, 12, 24)} color={tone.sent} /><Line d={wavePath(14, 386, 84, 9, 24, -1.6)} color={tone.echo} dash="6 3" /><Mark x={14} y={126} anchor="start">pulse: one clear beginning</Mark><Line d={`M14 154H40${wavePath(40, 88, 154, 12, 8).replace('M', 'L')}L386 154`} color={tone.sent} /><Line d={`M14 188H230${wavePath(230, 278, 188, 9, 8).replace('M', 'L')}L386 188`} color={tone.echo} dash="6 3" /><Span x1={40} x2={230} y1={171} y2={171} /></>;
}
function SlideToMatch() {
  const copy = (x, y, color, dash) => <Line d={sweepWave(x, x + 90, y, 11, 24, 6)} color={color} dash={dash} />;
  return <><Mark x={14} y={42} anchor="start">record</Mark><Line d="M80 38H214M304 38H386" color={tone.echo} />{copy(214, 38, tone.echo)}{[[80, 78], [150, 108], [214, 138]].map(([x, y], k) => <g key={x}>{copy(x, y, tone.sent)}<Mark x={k === 2 ? 316 : x + 100} y={y + 5} anchor="start">{['no match', 'no match', 'match'][k]}</Mark></g>)}<Guide d="M214 22V58M304 22V58M214 122V154M304 122V154" color={c.ink} /><Mark x={14} y={112} anchor="start">copy</Mark></>;
}
function ThreeRadars() {
  const p = (x, name, sent, echo) => <g><Mark x={x + 58} y={20}>{name}</Mark><Line d={`M${x} 34V122H${x + 118}`} /><Line d={sent} color={tone.sent} width={3} /><Line d={echo} color={tone.echo} width={3} dash="6 4" /></g>;
  return <>{p(14, 'steady tone', 'M16 74H130', 'M16 80H130')}{p(146, 'pulses', 'M156 78H170M214 78H228', 'M184 78H198M242 78H256')}{p(278, 'sweeps', 'M282 116L316 44M322 116L356 44', 'M294 116L328 44M334 116L368 44')}<Note x={72} y={146}>speed only</Note><Note x={204} y={146}>delay</Note><Note x={336} y={146}>delay as frequency</Note><Mark x={200} y={174}>frequency (up) over time</Mark></>;
}
function CodeMatch() {
  const n = 13; const r = k => { let s = 0; for (let i = 0; i < n; i++) if (BARKER[i + k] !== undefined) s += BARKER[i] * BARKER[i + k]; return s; }; const lag = Array.from({ length: 25 }, (_, i) => [i - 12, r(i - 12)]);
  let d = 'M20 40'; BARKER.forEach((v, k) => { const x = 20 + k * 25; const y = v > 0 ? 28 : 52; d += `${k ? 'L' : 'M'}${x} ${y}H${x + 25}`; });
  return <><Line d={d.replace('M20 40', '')} color={tone.sent} /><Mark x={372} y={44}>code</Mark><FigurePlot x={40} y={84} w={340} h={84} xDomain={[-12, 12]} yDomain={[0, 14]} xTicks={[[0, 'aligned']]} yTicks={[0, 13]}>{(px, py) => <><Curve points={lag} px={px} py={py} tone={tone.echo} /><Mark x={px(1.2)} y={py(11)} anchor="start">all 13 parts agree</Mark></>}</FigurePlot><Note x={210} y={206}>shift between echo and copy</Note></>;
}
function PassiveScene() {
  const [a, b] = [[70, 128], [250, 128]]; const [cx, rx] = [160, 142]; const ry = Math.sqrt(rx * rx - 90 * 90); const t = 1.12; const p = [cx + rx * Math.cos(t), 128 - ry * Math.sin(t)];
  return <><clipPath id="above"><rect x="0" y="0" width="400" height="132" /></clipPath><ellipse clipPath="url(#above)" cx={cx} cy={128} rx={rx} ry={ry} fill="none" stroke={tone.truth} strokeWidth="2.2" strokeDasharray="6 4" /><Line d="M8 146H392" color={tone.ground} /><path d="M58 146L70 104L82 146M62 132H78" fill="none" stroke={c.ink} strokeWidth="2.4" /><Dish x={250} y={128} base={146} flip s={0.8} /><Sent x1={74} y1={104} x2={p[0] - 8} y2={p[1] + 5} /><Echo x1={p[0]} y1={p[1] + 6} x2={248} y2={112} /><Guide d="M86 124H234" color={tone.sent} dash="" width={2} /><Dots points={[p]} color={c.ink} r={5} /><Mark x={p[0] + 12} y={p[1] - 4} anchor="start">aircraft</Mark><Mark x={70} y={166}>broadcast tower</Mark><Mark x={250} y={166}>receiver</Mark><Mark x={160} y={118}>direct</Mark><Mark x={310} y={80} anchor="start">same total</Mark><Mark x={310} y={98} anchor="start">path length</Mark></>;
}
const Sheet = ({ x, y, cell = 25, cols = 9, rows = 5, hot = [], turning }) => <g>{Array.from({ length: rows }, (_, r) => hot.map(([col, mode]) => <rect key={col + '-' + r} x={x + col * cell} y={y + r * cell} width={cell} height={cell} fill={mode === 'move' ? tone.echo : tone.ground} fillOpacity=".22" />))}<Grid x={x} y={y} cols={cols} rows={rows} size={cell} color={tone.frame} width={1} />{turning && Array.from({ length: rows }, (_, r) => hot.map(([col, mode]) => <Dial key={col + 'd' + r} x={x + (col + 0.5) * cell} y={y + (r + 0.5) * cell} r={cell / 2 - 3} turn={mode === 'move' ? r * 1.1 : 0.4} color={mode === 'move' ? tone.echo : c.ink} />))}</g>;
function EchoSheet() {
  return <><Sheet x={92} y={44} cell={26} hot={[[2, 'still'], [6, 'move']]} turning /><Arrow x1={92} y1={32} x2={326} y2={32} color={c.ink} /><Mark x={209} y={20}>fast time: later in one record</Mark>{[1, 2, 3, 4, 5].map(k => <Mark key={k} x={82} y={49 + 26 * (k - 0.5)} anchor="end">{`pulse ${k}`}</Mark>)}<Arrow x1={344} y1={44} x2={344} y2={174} color={c.ink} /><Mark x={354} y={106} anchor="start">slow</Mark><Mark x={354} y={124} anchor="start">time</Mark><Mark x={157} y={196}>tree</Mark><Mark x={261} y={196} color={tone.echo}>car</Mark></>;
}
function OneRow() {
  return <><Dish x={26} y={48} /><Boat x={170} y={58} s={0.8} /><Boat x={320} y={58} s={1.2} /><Line d="M44 66H388" color={tone.ground} /><Grid x={44} y={104} cols={12} rows={1} size={28} color={tone.frame} width={1.4} /><rect x={156} y={104} width="28" height="28" fill={tone.echo} fillOpacity=".4" /><rect x={296} y={104} width="28" height="28" fill={tone.echo} fillOpacity=".8" /><Guide d="M170 70V102M310 70V102" color={tone.echo} /><Mark x={44} y={154} anchor="start">pulse leaves</Mark><Mark x={384} y={154} anchor="end">later and farther</Mark></>;
}
function TurningColumn() {
  const row = (y, name, step, color) => <g><Mark x={96} y={y + 5} anchor="end">{name}</Mark>{Array.from({ length: 7 }, (_, k) => <Dial key={k} x={126 + 41 * k} y={y} r={16} turn={0.4 + step * k} color={color} />)}</g>;
  return <>{row(40, 'standing tree', 0, c.ink)}{row(94, 'moving car', 0.7, tone.echo)}<Arrow x1={110} y1={128} x2={388} y2={128} color={c.ink} /><Mark x={249} y={148}>pulse after pulse</Mark></>;
}
function RoundAndClip() {
  const wave = a => samples(t => a * Math.sin(2 * Math.PI * t), 0, 1.5, 90); const step = 0.25;
  const panel = (x, a, name) => <g><Mark x={x + 82} y={20}>{name}</Mark><FigurePlot x={x} y={34} w={164} h={112} xDomain={[0, 1.5]} yDomain={[-1.4, 1.4]}>{(px, py) => <>{[1, -1].map(v => <Line key={v} d={`M${px(0)} ${py(v)}H${px(1.5)}`} color={tone.limit} dash="6 4" width={1.6} />)}<Curve points={wave(a)} px={px} py={py} tone={tone.truth} dash="4 3" width={1.8} />{Array.from({ length: 19 }, (_, k) => { const t = k / 12; const v = Math.max(-1, Math.min(1, Math.round(a * Math.sin(2 * Math.PI * t) / step) * step)); return <circle key={k} cx={px(t)} cy={py(v)} r="3.4" fill={Math.abs(v) === 1 && Math.abs(a * Math.sin(2 * Math.PI * t)) > 1.02 ? tone.fault : tone.echo} />; })}</>}</FigurePlot></g>;
  return <>{panel(20, 0.92, 'rounded: small errors')}{panel(222, 1.38, 'clipped: the top is lost')}<Mark x={200} y={174}>dashed limits: largest number</Mark></>;
}
function FilterPeak() {
  const n = spread(240, 6).map(v => (v - 0.5) * 2.2); const x = k => 24 + k * 1.48; const code = k => (k >= 90 && k < 142 ? BARKER[Math.floor((k - 90) / 4)] : 0); const rec = Array.from({ length: 240 }, (_, k) => n[k] + 0.9 * code(k));
  const out = Array.from({ length: 240 }, (_, k) => { let s = 0; for (let i = 0; i < 52; i++) s += (rec[k + i] ?? 0) * BARKER[Math.floor(i / 4)]; return [k, Math.abs(s) / 47]; });
  return <><Mark x={24} y={20} anchor="start">record: the echo is hard to see</Mark><path d={'M' + rec.map((v, k) => `${x(k).toFixed(1)} ${(58 - 13 * v).toFixed(1)}`).join('L')} fill="none" stroke={tone.ground} strokeWidth="1.6" /><Mark x={24} y={112} anchor="start">after comparing with the copy</Mark><path d={'M' + out.map(([k, v]) => `${x(k).toFixed(1)} ${(188 - 58 * v).toFixed(1)}`).join('L')} fill="none" stroke={tone.echo} strokeWidth="2.2" /><Guide d={`M${x(90)} 30V78M${x(90)} 122V188`} color={tone.truth} /><Line d="M24 188H386" /><Mark x={x(90)} y={208}>start of the echo</Mark></>;
}
function LongToShort() {
  return <><Mark x={100} y={20}>long echo of a sweep</Mark><Line d={sweepWave(16, 186, 62, 20, 26, 5)} color={tone.echo} /><Span x1={16} x2={186} y1={96} y2={96} /><Mark x={100} y={116}>12 km</Mark><Arrow x1={196} y1={62} x2={226} y2={62} color={c.ink} /><Mark x={308} y={20}>after the filter</Mark><FigurePlot x={236} y={34} w={148} h={104} xDomain={[-0.24, 0.24]} yDomain={[-45, 3]} yTicks={[]} >{(px, py) => <><Curve points={samples(t => levelDb(Math.abs(compressed(t, 80, 25, false)), -45), -0.24, 0.24, 500)} px={px} py={py} tone={tone.echo} width={1.8} /><Mark x={px(0.06)} y={py(-5)} anchor="start">6 m</Mark></>}</FigurePlot><Mark x={310} y={162}>side peaks 13 dB down</Mark><Note x={310} y={180}>magnified, height in dB</Note></>;
}
function MatchMaps() {
  const map = (x, kind, name) => <g><Mark x={x + 74} y={20}>{name}</Mark>{Array.from({ length: 37 * 25 }, (_, k) => { const v = mismatchResponse(kind, -0.9 + 1.8 * (k % 37) / 36, 4 - 8 * Math.floor(k / 37) / 24); return v > 0.05 && <rect key={k} x={x + (k % 37) * 4} y={34 + Math.floor(k / 37) * 4.4} width="4.3" height="4.7" fill={tone.echo} fillOpacity={v} />; })}<rect x={x} y={34} width="148" height="110" fill="none" stroke={tone.frame} strokeWidth="1.6" /><Note x={x + 74} y={164}>delay</Note></g>;
  return <>{map(52, 'pulse', 'plain pulse')}{map(236, 'up', 'rising sweep')}<Note x={26} y={94}>speed</Note></>;
}
function TwoShiftsLookAlike() {
  return <><FigurePlot x={44} y={34} w={336} h={118} xDomain={[0, 10]} yDomain={[0, 10]} yLabel="Frequency" xLabel="Time">{(px, py) => <><Line d={`M${px(1)} ${py(1)}L${px(7)} ${py(7)}`} color={tone.truth} width={2.4} dash="6 4" /><Line d={`M${px(1)} ${py(2.6)}L${px(7)} ${py(8.6)}`} color={tone.echo} width={3} /><Arrow x1={px(5)} y1={py(5.2)} x2={px(5)} y2={py(6.3)} color={c.ink} /><Arrow x1={px(3.9)} y1={py(4)} x2={px(2.7)} y2={py(4)} color={c.ink} /><Mark x={px(5.8)} y={py(3.2)} anchor="start">up: higher, by motion</Mark><Mark x={px(4.2)} y={py(1.3)} anchor="start">left: earlier, by a shorter path</Mark></>}</FigurePlot></>;
}
function Stretch() {
  return <><FigurePlot x={36} y={34} w={160} h={104} xDomain={[0, 10]} yDomain={[0, 10]} yLabel="Frequency" xLabel="Time">{(px, py) => <><Line d={`M${px(0)} ${py(0.6)}L${px(8.6)} ${py(9.2)}`} color={tone.sent} width={2.6} />{[1.5, 2.6].map((d, k) => <Line key={d} d={`M${px(d)} ${py(0.6)}L${px(8.6)} ${py(9.2 - d)}`} color={tone.echo} dash={k ? '3 4' : '7 4'} />)}</>}</FigurePlot><Arrow x1={204} y1={86} x2={230} y2={86} color={c.ink} /><FigurePlot x={246} y={34} w={138} h={104} xDomain={[0, 10]} yDomain={[0, 10]} yLabel="Difference" xLabel="Time">{(px, py) => <>{[1.5, 2.6].map((d, k) => <Line key={d} d={`M${px(d)} ${py(d)}H${px(8.6)}`} color={tone.echo} dash={k ? '3 4' : '7 4'} />)}<Mark x={px(5.2)} y={py(4.4)}>two steady tones</Mark></>}</FigurePlot></>;
}
function SheetToMap() {
  const at = [2, 6]; const left = 230; return <><Mark x={96} y={20}>record</Mark><Sheet x={18} y={34} cell={20} cols={8} rows={5} hot={[[at[0], 'still'], [at[1], 'move']]} turning /><Mark x={98} y={156}>range</Mark><Arrow x1={186} y1={84} x2={222} y2={84} color={c.ink} /><Mark x={310} y={20}>map</Mark><Grid x={left} y={34} cols={8} rows={5} size={20} color={tone.frame} width={1} /><rect x={left + 20 * at[0]} y={74} width="20" height="20" fill={tone.ground} fillOpacity=".7" /><rect x={left + 20 * at[1]} y={54} width="20" height="20" fill={tone.echo} fillOpacity=".9" /><Mark x={left + 20 * at[0] + 10} y={110}>tree</Mark><Mark x={left + 20 * at[1] + 10} y={48} color={tone.echo}>car</Mark><Mark x={310} y={156}>range</Mark><Note x={200} y={180}>up the map: speed toward the radar</Note></>;
}
function AddInStep() {
  const angles = spread(8, 163).map(v => v * 2 * Math.PI); const chain = (x, y, list, k, color) => { const all = list.reduce((l, a) => [...l, [l.at(-1)[0] + k * Math.cos(a), l.at(-1)[1] - k * Math.sin(a)]], [[0, 0]]); const low = v => Math.min(...all.map(q => q[v])); const start = [x - low(0), y - low(1)]; let p = start; const steps = list.map((a, i) => { const q = [p[0] + k * Math.cos(a), p[1] - k * Math.sin(a)]; const el = <Arrow key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} color={color} width={2.6} head={6} />; p = q; return el; }); return { steps, start, end: p, size: Math.hypot(p[0] - start[0], p[1] - start[1]) / k }; };
  const echo = chain(20, 44, Array(8).fill(0), 40, tone.echo); const noise = chain(20, 118, angles, 40, tone.ground);
  return <><Mark x={14} y={24} anchor="start">echo, eight pulses in step</Mark>{echo.steps}<Arrow x1={echo.start[0]} x2={echo.end[0]} y1={60} y2={60} color={c.ink} width={2} /><Mark x={180} y={79}>{`total ${echo.size.toFixed(0)}`}</Mark><Mark x={14} y={104} anchor="start">noise, eight random directions</Mark>{noise.steps}<Arrow x1={noise.start[0]} y1={noise.start[1]} x2={noise.end[0]} y2={noise.end[1]} color={c.ink} width={2} /><Mark x={166} y={150} anchor="start">{`total only ${noise.size.toFixed(1)}`}</Mark><Note x={166} y={170} anchor="start">each arrow has length 1</Note></>;
}
function BlindSpeeds() {
  return <FigurePlot x={44} y={34} w={340} h={116} xDomain={[-3, 48]} yDomain={[0, 2.2]} xTicks={[0, 15, 30, 45]} yTicks={[0, 1, 2]} yLabel="Output for each unit of echo" xLabel="Speed (m/s)">{(px, py) => <><Curve points={samples(v => cancellerGain(v * 55 / 15), -3, 48, 400)} px={px} py={py} tone={tone.echo} /><Dots points={[[px(0), py(0)]]} color={tone.ground} r={5} /><Dots points={[15, 30, 45].map(v => [px(v), py(0)])} open color={tone.fault} r={5} /><Mark x={384} y={23} anchor="end" color={tone.fault}>blind at 15, 30, 45</Mark></>}</FigurePlot>;
}
function TaperDoppler() {
  const set = { speed: 9, count: 32, groundDb: 30 };
  return <FigurePlot x={48} y={34} w={336} h={124} xDomain={[-14, 14]} yDomain={[-30, 34]} xTicks={[[-10, '−10'], 0, 10]} yTicks={[[-20, '−20'], 0, 20]} yLabel="Level (dB)" xLabel="Speed (m/s)">{(px, py) => <><Curve points={samples(v => Math.max(-30, speedSpectrum(v, { ...set, tapered: false })), -14, 14, 400)} px={px} py={py} tone={tone.ground} dash="5 4" width={1.7} /><Curve points={samples(v => Math.max(-30, speedSpectrum(v, { ...set, tapered: true })), -14, 14, 400)} px={px} py={py} tone={tone.echo} width={2.4} /><Mark x={px(0) + 24} y={py(29)} anchor="start">ground</Mark><Mark x={px(9)} y={py(14)}>boat</Mark></>}</FigurePlot>;
}
function SecondTrip() {
  const x = us => 24 + us * 0.236;
  return <>{[0, 1000].map((t, k) => <g key={t}><Burst x={x(t) + 14} y={64} w={28} a={22} wavelength={7} /><Mark x={x(t) + 14} y={32}>{`pulse ${k + 1}`}</Mark></g>)}<Line d="M24 92H388" /><Burst x={x(1333) + 12} y={70} w={24} a={14} wavelength={7} color={tone.echo} width={2.6} /><Mark x={x(1333) + 14} y={46} color={tone.echo}>echo</Mark><Span x1={x(0)} x2={x(1333)} y1={110} y2={110} /><Mark x={x(500)} y={130}>true: 200 km</Mark><Span x1={x(1000)} x2={x(1333)} y1={138} y2={138} color={tone.fault} /><Mark x={x(1166)} y={160} color={tone.fault}>shown: 50 km</Mark></>;
}
function DwellRevisit() {
  const wheel = (x, n, name, note) => <g><Mark x={x} y={20}>{name}</Mark><circle cx={x} cy={88} r="52" fill="none" stroke={tone.frame} strokeWidth="1.6" />{Array.from({ length: n }, (_, k) => { const a = 2 * Math.PI * k / n; const b = 2 * Math.PI * (k + 1) / n; const p = t => `${(x + 52 * Math.sin(t)).toFixed(1)} ${(88 - 52 * Math.cos(t)).toFixed(1)}`; return <path key={k} d={`M${x} 88L${p(a)}A52 52 0 0 1 ${p(b)}Z`} fill={k === 0 ? tone.sent : 'none'} fillOpacity=".35" stroke={k === 0 ? tone.sent : c.grid} strokeWidth="1.4" />; })}<Mark x={x} y={164}>{note}</Mark></g>;
  return <>{wheel(104, 8, '8 directions', '1/8 of the time each')}{wheel(296, 24, '24 directions', '1/24 of the time each')}</>;
}
function RangeSpeedTrade() {
  return <FigurePlot x={48} y={34} w={336} h={124} xDomain={[400, 3000]} yDomain={[0, 400]} xTicks={[500, 1000, 2000, 3000]} yTicks={[]} xLabel="Pulses per second">{(px, py) => <><Curve points={samples(f => 150e3 / f, 400, 3000)} px={px} py={py} tone={tone.sent} /><Curve points={samples(f => 0.1 * f / 4 * 4, 400, 3000)} px={px} py={py} tone={tone.i} dash="7 4" /><Mark x={px(640)} y={py(330)} anchor="start">range limit falls</Mark><Mark x={px(2900)} y={py(330)} anchor="end" color={tone.i}>speed limit rises</Mark></>}</FigurePlot>;
}
function PulsePair() {
  const o = [104, 92]; const r = 62; const p = a => [o[0] + r * Math.cos(a), o[1] - r * Math.sin(a)]; const [a, b] = [0.35, 1.15];
  return <><circle cx={o[0]} cy={o[1]} r={r} fill="none" stroke={tone.frame} strokeWidth="1.6" />{[[a, 'pulse 1', '6 4'], [b, 'pulse 2', undefined]].map(([v, name, dash]) => { const q = p(v); return <g key={name}><Arrow x1={o[0]} y1={o[1]} x2={q[0]} y2={q[1]} color={tone.echo} width={2.8} dashed={dash} /><Mark x={q[0] + 10} y={q[1] - 2} anchor="start">{name}</Mark></g>; })}<path d={`M${o[0] + 30 * Math.cos(a)} ${o[1] - 30 * Math.sin(a)}A30 30 0 0 0 ${o[0] + 30 * Math.cos(b)} ${o[1] - 30 * Math.sin(b)}`} fill="none" stroke={c.ink} strokeWidth="2.4" /><Mark x={236} y={86} anchor="start">turn between pulses</Mark><Mark x={236} y={106} anchor="start">gives the mean speed</Mark></>;
}
function NotchCutsRain() {
  return <FigurePlot x={44} y={34} w={340} h={112} xDomain={[-12, 12]} yDomain={[0, 1.15]} xTicks={[[-10, '−10'], 0, 10]} xLabel="Speed toward the radar (m/s)">{(px, py) => <><rect x={px(-1.5)} y={py(1.12)} width={px(1.5) - px(-1.5)} height={py(0) - py(1.12)} fill={tone.fault} fillOpacity=".14" stroke={tone.fault} strokeDasharray="4 3" /><Curve points={samples(v => bump(v, 0, 0.9, 1), -12, 12, 400)} px={px} py={py} tone={tone.ground} /><Area points={samples(v => bump(v, 2.2, 5, 0.6), -12, 12, 200)} px={px} py={py} base={0} tone={tone.echo} opacity={0.25} /><Mark x={px(-1.8)} y={py(0.98)} anchor="end">ground</Mark><Mark x={px(5.2)} y={py(0.5)} anchor="start" color={tone.echo}>rain</Mark><Mark x={px(1.8)} y={py(0.98)} anchor="start" color={tone.fault}>removed</Mark></>}</FigurePlot>;
}
function CellsToPlot() {
  const v = [[0, 0, 1, 0, 0, 0], [0, 2, 3, 2, 0, 0], [0, 2, 4, 3, 1, 0], [0, 0, 2, 1, 0, 0]]; const grid = (x, hits) => <g>{v.flatMap((row, r) => row.map((s, k) => <rect key={r + '-' + k} x={x + 18 * k} y={44 + 18 * r} width="18" height="18" fill={hits ? s >= 2 ? tone.echo : 'none' : tone.echo} fillOpacity={hits ? 0.55 : s * 0.2} />))}<Grid x={x} y={44} cols={6} rows={4} size={18} color={tone.frame} width={1} /></g>;
  // Weighted centre of the cells above the limit, as the caption says.
  const kept = v.flatMap((row, r) => row.map((s, k) => [k + 0.5, r + 0.5, s])).filter(([, , s]) => s >= 2); const sum = kept.reduce((all, [, , s]) => all + s, 0);
  const [cx, cy] = [278, 44].map((edge, axis) => edge + 18 * kept.reduce((all, cell) => all + cell[axis] * cell[2], 0) / sum);
  return <>{grid(14, false)}{grid(146, true)}<rect x={278} y={44} width="108" height="72" fill="none" stroke={tone.frame} strokeWidth="1.6" /><circle cx={cx} cy={cy} r="6" fill={tone.echo} /><circle cx={cx} cy={cy} r="15" fill="none" stroke={tone.echo} strokeWidth="1.8" strokeDasharray="4 3" /><Mark x={68} y={30}>strength</Mark><Mark x={200} y={30}>above limit</Mark><Mark x={332} y={30}>one plot</Mark><Note x={200} y={142}>range across, direction down</Note></>;
}
function BeatDifference() {
  return <FigurePlot x={48} y={34} w={332} h={128} xDomain={[0, 44]} yDomain={[0, 330]} xTicks={[0, 20, 40]} yTicks={[0, 150, 300]} yLabel="Frequency above the start (MHz)" xLabel="Time (μs)">{(px, py) => <><Line d={`M${px(0)} ${py(0)}L${px(40)} ${py(300)}`} color={tone.sent} width={2.8} /><Line d={`M${px(3)} ${py(0)}L${px(43)} ${py(300)}`} color={tone.echo} width={2.8} dash="7 4" /><Line d={`M${px(24)} ${py(157.5)}V${py(180)}`} color={c.ink} width={5} /><Mark x={px(22)} y={py(205)} anchor="end">sweep</Mark><Mark x={px(29)} y={py(120)} anchor="start">echo</Mark><Mark x={px(27)} y={py(62)} anchor="start">gap = beat</Mark></>}</FigurePlot>;
}
function OneBeatManyPairs() {
  return <FigurePlot x={48} y={34} w={332} h={118} xDomain={[-10, 10]} yDomain={[0, 10]} xTicks={[[0, '0']]} yLabel="Range" xLabel="Speed toward the radar">{(px, py) => <><Line d={`M${px(-10)} ${py(2.2)}L${px(10)} ${py(8.2)}`} color={tone.sent} width={2.6} /><Line d={`M${px(-10)} ${py(9.4)}L${px(10)} ${py(3.4)}`} color={tone.i} width={2.6} dash="7 4" /><circle cx={px(2)} cy={py(5.8)} r="6" fill={tone.echo} stroke={c.plot} strokeWidth="2" /><Mark x={px(-9)} y={py(1)} anchor="start">fits the rising sweep</Mark><Mark x={px(-8)} y={py(9.4)} anchor="start" color={tone.i}>fits the falling sweep</Mark><Mark x={px(2)} y={py(5.8) - 14}>fits both</Mark></>}</FigurePlot>;
}
function SweepTrain() {
  return <>{[0, 1, 2, 3].map(k => <g key={k}><Line d={`M${24 + 92 * k} 74L${90 + 92 * k} 28`} color={tone.sent} width={2.8} /><Line d={`M${90 + 92 * k} 74H${116 + 92 * k}`} color={tone.frame} dash="3 4" /><Dial x={56 + 92 * k} y={132} r={18} turn={0.3 + 0.9 * k} /></g>)}<Span x1={24} x2={116} y1={90} y2={90} /><Mark x={70} y={108}>50 μs</Mark><Mark x={200} y={174}>phase of the same beat, sweep by sweep</Mark></>;
}

export default {
  'what-a-waveform-tells-the-receiver': [202, ThreeWaveforms], 'recognise-twice': [206, RecogniseTwice], 'slide-to-match': [162, SlideToMatch],
  'radar-principle-families': [184, ThreeRadars], 'code-match': [214, CodeMatch], 'passive-radar-scene': [176, PassiveScene],
  'two-time-scales-in-an-echo-record': [206, EchoSheet], 'one-row-of-samples': [164, OneRow], 'turning-column': [158, TurningColumn],
  'round-and-clip': [184, RoundAndClip], 'matched-filter-peak': [218, FilterPeak], 'sampling-pulse-compression': [190, LongToShort],
  'ambiguity-and-stretch': [174, MatchMaps], 'two-shifts-look-alike': [198, TwoShiftsLookAlike], 'stretch-processing': [184, Stretch],
  'range-doppler-mti': [190, SheetToMap], 'add-in-step': [218, AddInStep], 'blind-speeds': [196, BlindSpeeds], 'taper-doppler': [204, TaperDoppler],
  'pulsed-coverage-and-revisit': [170, SecondTrip], 'dwell-and-revisit': [174, DwellRevisit], 'range-speed-trade': [204, RangeSpeedTrade],
  'pulse-pair': [168, PulsePair], 'notch-cuts-rain': [192, NotchCutsRain], 'radar-plot-processing': [152, CellsToPlot],
  'fmcw-chirp-sequence': [208, BeatDifference], 'one-beat-many-pairs': [198, OneBeatManyPairs], 'sweep-train': [184, SweepTrain],
};
