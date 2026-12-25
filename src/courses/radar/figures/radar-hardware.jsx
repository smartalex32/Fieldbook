import React from 'react';
import { amplifier, guide, noiseChain, pulseTrainPhases } from '../labs/foundations/hardware-models.js';
import { AngleArc, Area, Arrow, bump, Burst, c, Chain, Cross, Curve, Dish, Dots, Echo, FigurePlot, Guide, Line, Mark, Note, samples, Sent, Span, spread, tone, wavePath } from './parts-a.jsx';

const box = (x, y, w, h, color = tone.frame) => <><rect x={x} y={y} width={w} height={h} rx="5" fill={c.plot} /><rect x={x} y={y} width={w} height={h} rx="5" fill={color} fillOpacity=".13" stroke={color} strokeWidth="1.8" /></>;
const noise = (n, seed, size) => spread(n, seed).map(v => (v - 0.5) * 2 * size);

function RadioPaths() {
  return <><Chain y={34} x={10} w={264} h={42} gap={14} items={[['oscillator', tone.sent], ['transmitter', tone.sent], ['switch']]} />{box(10, 126, 80, 42, tone.echo)}<Mark x={50} y={152}>numbers</Mark>{box(108, 126, 80, 42, tone.echo)}<Mark x={148} y={152}>receiver</Mark><Arrow x1={108} y1={147} x2={92} y2={147} /><Arrow x1={231} y1={147} x2={190} y2={147} color={tone.echo} /><Line d="M231 76V147" color={tone.echo} /><Line d="M274 55H318" color={c.ink} /><Dish x={322} y={55} s={1.3} /><Sent x1={346} y1={42} x2={390} y2={42} /><Echo x1={390} y1={70} x2={346} y2={70} /><Mark x={330} y={104}>antenna</Mark><Note x={142} y={22}>on the way out</Note><Note x={92} y={192}>on the way back</Note></>;
}

function FilterAmplify() {
  const n = noise(60, 2, 9); const m = noise(60, 5, 4);
  const trace = (x, y, fn) => 'M' + Array.from({ length: 60 }, (_, k) => `${(x + k * 1.7).toFixed(1)} ${(y - fn(k)).toFixed(1)}`).join('L');
  const wave = k => 8 * Math.sin(k / 3.2);
  return <>{[[10, k => wave(k) + n[k], 'arrives', 'echo with noise'], [148, k => wave(k) + m[k], 'filtered', 'less noise'], [286, k => 3.4 * (wave(k) + m[k]), 'amplified', 'both are larger']].map(([x, fn, a, b], i) => <g key={a}><Line d={trace(x, 84, fn)} color={tone.echo} width={2} /><Mark x={x + 50} y={26}>{a}</Mark><Note x={x + 50} y={146}>{b}</Note>{i > 0 && <Arrow x1={x - 26} y1={84} x2={x - 6} y2={84} color={c.ink} />}</g>)}</>;
}

function SharedAntenna() {
  const panel = (x, sending) => <g><Mark x={x + 88} y={20}>{sending ? 'sending' : 'listening'}</Mark>{box(x, 42, 82, 32, tone.sent)}<Mark x={x + 41} y={63}>transmitter</Mark>{box(x, 108, 82, 32, tone.echo)}<Mark x={x + 41} y={129}>receiver</Mark><Line d={`M${x + 82} 58h22M${x + 82} 124h22`} color={c.ink} /><Dots points={[[x + 106, 58], [x + 106, 124], [x + 138, 91]]} color={c.ink} r={3.6} /><Line d={`M${x + 138} 91L${x + 108} ${sending ? 60 : 122}`} color={c.ink} width={3.4} /><Dish x={x + 150} y={91} />{sending ? <Sent x1={x + 150} y1={62} x2={x + 176} y2={48} /> : <Echo x1={x + 176} y1={134} x2={x + 150} y2={120} />}</g>;
  return <>{panel(8, true)}{panel(214, false)}<Guide d="M200 14V148" dash="" color={c.grid} /></>;
}

function PeakAverage() {
  const x = ms => 40 + 88 * ms;
  return <><Line d="M40 122H388" />{[0, 1, 2, 3].map(t => <g key={t}><rect x={x(t)} y={34} width="3" height="88" fill={tone.sent} stroke={tone.sent} /><Mark x={x(t)} y={142} mono>{t}</Mark></g>)}<Mark x={214} y={164}>Time (ms)</Mark><Mark x={36} y={24} anchor="start">4 kW for 15 μs</Mark><Line d="M40 120.7H388" color={tone.echo} width={3} /><Mark x={388} y={24} anchor="end" color={tone.echo}>average: 60 W</Mark><Span x1={x(1) + 3} x2={x(2)} y1={74} y2={74} /><Mark x={x(1.5)} y={66}>1 ms</Mark></>;
}

function AmplifierBends() {
  return <><FigurePlot x={50} y={34} w={150} h={126} xDomain={[-15, 8]} yDomain={[-15, 8]} xLabel="Input (dB)" yLabel="Output (dB)">{(px, py) => <><Line d={`M${px(-15)} ${py(-15)}L${px(8)} ${py(8)}`} color={tone.truth} dash="6 4" /><Curve points={samples(amplifier, -15, 8)} px={px} py={py} tone={tone.sent} /><Guide d={`M${px(0)} ${py(-1)}V${py(-15)}`} /><Dots points={[[px(0), py(-1)]]} color={tone.sent} /><Mark x={px(0) + 10} y={py(-1) + 20} anchor="start">1 dB low</Mark></>}</FigurePlot>
    <FigurePlot x={246} y={34} w={138} h={126} xDomain={[-3, 3]} yDomain={[0, 1.1]} xLabel="Frequency">{(px, py) => { const core = f => 1 / (1 + (Math.abs(f) / 0.75) ** 12); return <><Curve points={samples(f => Math.max(core(f), 0.3 / (1 + (Math.abs(f) / 1.9) ** 10)), -3, 3)} px={px} py={py} tone={tone.fault} /><Curve points={samples(core, -3, 3)} px={px} py={py} tone={tone.sent} /><Mark x={px(1.75)} y={py(0.42)} color={tone.fault}>spill</Mark><Mark x={px(0)} y={26}>wanted</Mark></>; }}</FigurePlot></>;
}

function BlindStart() {
  const x = us => 24 + us * 17.6;
  return <><rect x={x(0)} y={52} width={x(8) - x(0)} height="46" fill={tone.sent} fillOpacity=".3" stroke={tone.sent} strokeWidth="2" /><Mark x={x(4)} y={80}>pulse 8 μs</Mark><rect x={x(8)} y={52} width={x(10) - x(8)} height="46" fill={tone.fault} fillOpacity=".15" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="5 4" /><Mark x={x(9)} y={36}>recovery 2 μs</Mark><rect x={x(10)} y={52} width={x(20) - x(10)} height="46" fill={tone.echo} fillOpacity=".15" stroke={tone.echo} strokeWidth="1.8" /><Mark x={x(15)} y={80}>receiver is ready</Mark><Span x1={x(0)} x2={x(10)} y1={120} y2={120} /><Mark x={x(5)} y={142}>no echoes from the first 1.5 km</Mark></>;
}

function OneClock() {
  const row = (y, name, d, color) => <g><Mark x={96} y={y + 5} anchor="end">{name}</Mark><Line d={d} color={color} /></g>;
  let clock = 'M108 44'; for (let k = 0; k < 16; k++) clock += `v-16h8v16h9`;
  return <>{row(36, 'clock', clock, c.ink)}{row(82, 'trigger', 'M108 90H142v-18h9v18h127v-18h9v18H384', c.ink)}{row(128, 'pulse', `M108 128H142${wavePath(142, 192, 128, 13, 10).replace('M', 'L')}L278 128${wavePath(278, 328, 128, 13, 10).replace('M', 'L')}L384 128`, tone.sent)}<Guide d="M142 20V150M278 20V150" color={c.ink} /><Mark x={246} y={174}>every event is lined up with one clock</Mark></>;
}

function CoherentOrNot() {
  const starts = pulseTrainPhases('random', 0);
  const row = (y, name, phases, sub) => <g><Mark x={8} y={y - 28} anchor="start">{name}</Mark>{[0, 1, 2, 3].map(k => { const x = 14 + 98 * k; const p = phases[k] * Math.PI / 180; return <g key={k}><Line d={wavePath(x, x + 52, y, 13, 26, p)} color={tone.sent} /><circle cx={x} cy={y - 13 * Math.sin(p)} r="4" fill={c.ink} /></g>; })}<Note x={200} y={y + 34}>{sub}</Note></g>;
  return <>{row(52, 'amplified from one oscillator', [0, 0, 0, 0], 'every pulse starts at the same phase')}{row(152, 'oscillator switched on for each pulse', starts, 'the start changes, so it must be measured')}</>;
}

function CentralOrMany() {
  return <>{box(16, 62, 74, 44, tone.sent)}<Mark x={53} y={80}>one large</Mark><Mark x={53} y={99}>amplifier</Mark><Line d="M90 84H116M116 40V128M116 40H142M116 62H142M116 84H142M116 106H142M116 128H142" color={tone.sent} />{[40, 62, 84, 106, 128].map(y => <path key={y} d={`M142 ${y - 7}v14l12 -7Z`} fill={c.plot} stroke={c.ink} strokeWidth="1.8" />)}<Mark x={84} y={164}>one fault stops all</Mark>
    <Line d="M226 84H244M244 40V128" color={tone.sent} />{[40, 62, 84, 106, 128].map((y, k) => <g key={y}><Line d={`M244 ${y}H262`} color={tone.sent} />{box(262, y - 9, 62, 18, k === 1 ? tone.fault : tone.sent)}{k === 1 ? <Cross x={293} y={y} size={5} /> : <Line d={`M324 ${y}H344`} color={tone.sent} />}<path d={`M344 ${y - 7}v14l12 -7Z`} fill={c.plot} stroke={c.ink} strokeWidth="1.8" /></g>)}<Mark x={296} y={164}>one fault weakens the beam</Mark></>;
}

function DuplexDiplex() {
  return <><Mark x={96} y={20}>duplexer: by time</Mark><Line d="M14 118H184" />{[0, 1].map(k => <g key={k}><rect x={18 + 82 * k} y={62} width="24" height="56" fill={tone.sent} fillOpacity=".35" stroke={tone.sent} /><rect x={48 + 82 * k} y={82} width="48" height="36" fill={tone.echo} fillOpacity=".25" stroke={tone.echo} strokeDasharray="4 3" /></g>)}<Mark x={40} y={52}>send</Mark><Mark x={154} y={72}>listen</Mark><Note x={100} y={140}>time</Note><Guide d="M200 10V148" dash="" color={c.grid} /><Mark x={302} y={20}>diplexer: by frequency</Mark><FigurePlot x={218} y={44} w={166} h={74} xDomain={[0, 10]} yDomain={[0, 1.1]}>{(px, py) => <><Area points={samples(f => bump(f, 3, 2.2), 0, 10)} px={px} py={py} base={0} tone={tone.sent} /><Area points={samples(f => bump(f, 7, 2.2), 0, 10)} px={px} py={py} base={0} tone={tone.i} /><Mark x={px(3)} y={py(0.3)}>path 1</Mark><Mark x={px(7)} y={py(0.3)}>path 2</Mark></>}</FigurePlot><Note x={300} y={140}>frequency</Note></>;
}

function WaveAtLoad() {
  return <><Line d="M14 58H310M14 122H310" color={c.ink} width={3} /><rect x={310} y={52} width="70" height="76" rx="5" fill={c.plot} stroke={c.ink} strokeWidth="2.2" /><Mark x={345} y={88}>load</Mark><Mark x={345} y={106} mono>100 Ω</Mark><Mark x={14} y={42} anchor="start">line, 50 Ω</Mark><Line d={wavePath(28, 178, 90, 24, 50)} color={tone.sent} /><Sent x1={182} y1={90} x2={214} y2={90} /><Line d={wavePath(238, 304, 90, 8, 50)} color={tone.echo} /><Echo x1={236} y1={104} x2={210} y2={112} /><Mark x={100} y={150} color={tone.sent}>arriving: 1</Mark><Mark x={268} y={150} color={tone.echo}>returning: 1/3</Mark><Note x={200} y={174}>voltage. In power that is 1/9, or 11%</Note></>;
}

function CoaxAndGuide() {
  return <><circle cx="104" cy="82" r="50" fill={tone.frame} fillOpacity=".12" stroke={c.ink} strokeWidth="5" /><circle cx="104" cy="82" r="12" fill={c.ink} />{Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4; return <Arrow key={k} x1={104 + 15 * Math.cos(a)} y1={82 + 15 * Math.sin(a)} x2={104 + 44 * Math.cos(a)} y2={82 + 44 * Math.sin(a)} color={tone.sent} head={6} />; })}<Mark x={104} y={156}>coaxial cable</Mark><Note x={104} y={174}>no lowest frequency</Note>
    <rect x="224" y="46" width="152" height="72" fill={tone.frame} fillOpacity=".12" stroke={c.ink} strokeWidth="5" />{[1, 2, 3, 4, 5].map(k => { const h = 60 * Math.sin(Math.PI * k / 6); return <Arrow key={k} x1={224 + 152 * k / 6} y1={82 + h / 2} x2={224 + 152 * k / 6} y2={82 - h / 2} color={tone.sent} head={6} />; })}<Mark x={300} y={156}>waveguide</Mark><Note x={300} y={174}>only above its cutoff</Note></>;
}

function GentleTransition() {
  return <><path d="M14 46H150M14 74H150" stroke={c.ink} strokeWidth="4" fill="none" /><Line d={wavePath(22, 128, 60, 9, 22)} color={tone.sent} /><Echo x1={142} y1={94} x2={74} y2={94} /><Mark x={90} y={24}>sudden end</Mark><Mark x={90} y={118}>much comes back</Mark><path d="M214 46H290L378 14M214 74H290L378 106" stroke={c.ink} strokeWidth="4" fill="none" /><Line d={wavePath(222, 296, 60, 9, 22)} color={tone.sent} /><Fan /><Mark x={256} y={24}>horn</Mark><Mark x={296} y={136}>most goes out as a beam</Mark></>;
}
function Fan() { return [316, 338, 360].map((x, k) => <path key={x} d={`M${x} ${48 - 7 * k}Q${x + 9} 60 ${x} ${72 + 7 * k}`} fill="none" stroke={tone.sent} strokeWidth="2.2" />); }

function CouplerCirculator() {
  return <><Mark x={96} y={20}>directional coupler</Mark><Line d="M12 104H184" color={c.ink} width={4} /><Sent x1={18} y1={92} x2={70} y2={92} /><Echo x1={178} y1={118} x2={128} y2={118} /><Line d="M60 48V66Q60 80 78 80H114Q132 80 132 66V48" color={c.ink} width={3} /><Mark x={46} y={42} anchor="middle">forward</Mark><Mark x={146} y={42}>reflected</Mark><Note x={98} y={148}>two small samples</Note><Guide d="M202 10V156" dash="" color={c.grid} />
    <Mark x={304} y={20}>circulator</Mark><circle cx="304" cy="86" r="28" fill={tone.frame} fillOpacity=".12" stroke={c.ink} strokeWidth="2.4" /><path d="M292 74A17 17 0 1 1 290 96" fill="none" stroke={c.ink} strokeWidth="2.2" /><path d="M284 100l4 -11l7 8Z" fill={c.ink} /><Sent x1={236} y1={86} x2={274} y2={86} /><Mark x={250} y={74}>1</Mark><Sent x1={326} y1={66} x2={352} y2={44} /><Mark x={364} y={42}>2</Mark><Echo x1={326} y1={106} x2={352} y2={130} /><Mark x={364} y={138}>3</Mark><Note x={270} y={148}>1 to 2 to 3</Note></>;
}

function FilterPasses() {
  const lines = [[2, 0.5], [3.4, 0.35], [5, 0.95], [6.8, 0.45], [8.6, 0.6]];
  return <><FigurePlot x={24} y={36} w={352} h={104} xDomain={[0, 10]} yDomain={[0, 1.15]} xLabel="Frequency">{(px, py) => <><Area points={samples(f => 1.06 / (1 + (Math.abs(f - 5) / 1.1) ** 10), 0, 10, 200)} px={px} py={py} base={0} tone={tone.truth} opacity={0.14} />{lines.map(([f, h]) => <Line key={f} d={`M${px(f)} ${py(0)}V${py(h)}`} color={f === 5 ? tone.echo : tone.ground} width={5} dash={f === 5 ? undefined : '4 5'} />)}<Mark x={px(5)} y={24}>passed by the filter</Mark><Mark x={px(1.6)} y={py(0.72)}>removed</Mark><Mark x={px(8.6)} y={py(0.78)}>removed</Mark></>}</FigurePlot></>;
}

function PinSwitch() {
  const x = t => 30 + t * 44;
  return <><Line d={`M${x(0)} 40H${x(2)}V62H${x(8)}`} color={c.ink} /><Mark x={x(5)} y={50}>command: receiver on</Mark><Line d={`M${x(0)} 136H${x(2)}C${x(2.8)} 136 ${x(2.7)} 90 ${x(4)} 88H${x(8)}`} color={tone.echo} width={2.8} /><Guide d={`M${x(2)} 30V148M${x(4)} 74V148`} color={c.ink} /><Span x1={x(2)} x2={x(4)} y1={156} y2={156} /><Mark x={x(3)} y={176}>switching time</Mark><Mark x={x(6.2)} y={112}>small loss</Mark><Mark x={x(1)} y={122}>leak</Mark></>;
}

function EncoderDelay() {
  const o = [116, 116]; const at = (r, a) => [o[0] + r * Math.sin(a * Math.PI / 180), o[1] - r * Math.cos(a * Math.PI / 180)]; const [p, q] = [at(92, 40), at(92, 62)];
  return <><circle cx={o[0]} cy={o[1]} r="92" fill="none" stroke={tone.frame} strokeWidth="1.6" /><Line d={`M${o.join(' ')}L${p.join(' ')}`} color={tone.truth} dash="6 4" width={3} /><Line d={`M${o.join(' ')}L${q.join(' ')}`} color={tone.fault} width={3} /><AngleArc cx={o[0]} cy={o[1]} r={54} startDeg={-50} endDeg={-28} color={c.ink} /><Dots points={[o]} color={c.ink} /><Mark x={p[0] + 12} y={p[1] - 2} anchor="start">true direction</Mark><Mark x={q[0] + 12} y={q[1] + 6} anchor="start" color={tone.fault}>written down</Mark><Mark x={226} y={134} anchor="start">The antenna turned</Mark><Mark x={226} y={152} anchor="start">on before its angle</Mark><Mark x={226} y={170} anchor="start">was read.</Mark></>;
}

function NoiseStack() {
  const m = noiseChain({ loss: 2, gain: 20 }); const k = 104; let x = 36; const names = ['antenna', 'cable', 'amplifier', 'mixer'];
  return <>{m.parts.map((p, i) => { const el = <g key={i}><rect x={x} y={54} width={p * k} height="42" fill={i ? tone.limit : tone.ground} fillOpacity={i % 2 ? 0.45 : 0.22} stroke={i ? tone.limit : tone.ground} strokeWidth="1.8" />{i < 3 && <><Mark x={x + p * k / 2} y={80} mono>{p.toFixed(2)}</Mark><Mark x={x + p * k / 2} y={118}>{names[i]}</Mark></>}</g>; x += p * k; return el; })}<Mark x={x + 6} y={40} anchor="end">mixer 0.13</Mark><Guide d={`M${x - 6} 44V54`} dash="" color={c.ink} /><Span x1={36} x2={x} y1={136} y2={136} /><Mark x={(36 + x) / 2} y={158}>2.94 times the antenna noise, or 4.69 dB</Mark></>;
}

function FaintStrong() {
  const y = v => 172 - (v + 110) * 1.42; const rows = [[-20, 'the receiver overloads', tone.fault], [-40, 'ship nearby', tone.echo], [-92, 'buoy far away', tone.echo], [-100, 'noise', tone.ground]];
  return <><rect x={92} y={y(-20)} width="34" height={y(-100) - y(-20)} fill={tone.echo} fillOpacity=".2" /><Line d={`M92 ${y(0)}V${y(-110)}`} />{[0, -50, -100].map(v => <Mark key={v} x={84} y={y(v) + 5} anchor="end" mono>{String(v).replace('-', '−')}</Mark>)}<Note x={8} y={y(-25) + 4} anchor="start">dBm</Note>{rows.map(([v, name, color]) => <g key={name}><Line d={`M88 ${y(v)}H136`} color={color} width={3} dash={v === -20 || v === -100 ? '6 4' : undefined} /><Mark x={146} y={y(v) + (v === -100 ? 10 : v === -92 ? -1 : 5)} anchor="start">{name}</Mark></g>)}</>;
}

function ClockOffset() {
  const x = ns => 30 + ns * 6.4;
  return <><Line d="M30 104H384" /><Guide d={`M${x(26.7)} 40V104`} color={tone.truth} width={2.2} dash="6 4" /><Line d={wavePath(x(26.7), x(26.7) + 40, 76, 16, 12, 0, u => Math.sin(Math.PI * u))} color={tone.truth} /><Line d={wavePath(x(36.7), x(36.7) + 40, 76, 16, 12, 0, u => Math.sin(Math.PI * u))} color={tone.echo} width={2.8} /><Span x1={x(26.7)} x2={x(36.7)} y1={42} y2={42} /><Mark x={x(31.7)} y={30}>10 ns late</Mark><Burst x={x(0) + 22} y={76} w={40} a={16} wavelength={12} /><Mark x={x(0) + 22} y={50}>sent</Mark><Mark x={x(26.7) - 6} y={126}>true 4.0 m</Mark><Mark x={x(36.7) + 34} y={126} color={tone.echo}>reads 5.5 m</Mark></>;
}

function TwoInOneOut() {
  const x = f => 40 + (f - 85) * 11; const u = f => 60 + f * 14;
  return <><Line d="M30 82H372" />{[[90, tone.fault, 'image 90'], [100, c.ink, 'oscillator 100'], [110, tone.echo, 'wanted 110']].map(([f, color, name]) => <g key={f}><Line d={`M${x(f)} 82V${f === 100 ? 40 : 48}`} color={color} width={5} /><Mark x={x(f)} y={102}>{name}</Mark></g>)}<Span x1={x(90) + 4} x2={x(100) - 4} y1={62} y2={62} /><Span x1={x(100) + 4} x2={x(110) - 4} y1={62} y2={62} /><Mark x={x(95)} y={52}>10</Mark><Mark x={x(105)} y={52}>10</Mark><Line d="M30 178H372" /><Line d={`M${u(10) - 4} 178V134`} color={tone.fault} width={5} /><Line d={`M${u(10) + 4} 178V134`} color={tone.echo} width={5} /><Arrow x1={u(10)} y1={112} x2={u(10)} y2={128} color={c.ink} /><Mark x={u(10) + 16} y={152} anchor="start">both come out at 10</Mark><Mark x={200} y={202}>Frequency (MHz)</Mark></>;
}

function GainOverTime() {
  return <><FigurePlot x={44} y={34} w={336} h={118} xDomain={[0.5, 10]} yDomain={[-60, 12]} xTicks={[2, 4, 6, 8, 10]} yLabel="Level (dB)" xLabel="Range (km)">{(px, py) => <><Curve points={samples(r => -40 * Math.log10(r / 0.6), 0.6, 10)} px={px} py={py} tone={tone.echo} dash="6 4" /><Curve points={samples(r => Math.min(0, -40 + 40 * Math.log10(r / 0.6)), 0.6, 10, 200)} px={px} py={py} tone={c.ink} /><Curve points={samples(r => -40 * Math.log10(r / 0.6) + Math.min(0, -40 + 40 * Math.log10(r / 0.6)), 0.6, 10, 200)} px={px} py={py} tone={tone.echo} /><Mark x={px(8)} y={py(0) - 6}>gain</Mark><Mark x={px(1.1)} y={py(5)} anchor="start">echo of one object</Mark><Mark x={px(6.2)} y={py(-54)}>after the gain control</Mark></>}</FigurePlot></>;
}

function WideNarrowNoise() {
  const f = samples(v => 0.34 + 0.06 * Math.sin(v * 9) + 0.05 * Math.sin(v * 23), 0, 10, 160);
  const panel = (x, w, name, out) => <g><Mark x={x + 80} y={20}>{name}</Mark><FigurePlot x={x} y={34} w={164} h={84} xDomain={[0, 10]} yDomain={[0, 1.1]}>{(px, py) => <><Area points={f.filter(([v]) => Math.abs(v - 5) <= w)} px={px} py={py} base={0} tone={tone.ground} opacity={0.45} /><Curve points={f} px={px} py={py} tone={tone.ground} width={1.6} /><Line d={`M${px(5)} ${py(0)}V${py(1)}`} color={tone.echo} width={5} /></>}</FigurePlot><Note x={x + 82} y={140}>{out}</Note></g>;
  return <>{panel(16, 4, 'wide filter', 'much noise')}{panel(218, 1, 'narrow filter', 'a quarter of the noise')}<Mark x={200} y={168}>Frequency</Mark></>;
}

function ThreeInstruments() {
  const frame = (x, name, sub) => <g><rect x={x} y={34} width="116" height="84" rx="4" fill={c.plot} stroke={c.ink} strokeWidth="2.2" /><Mark x={x + 58} y={22}>{name}</Mark><Note x={x + 58} y={138}>{sub}</Note></g>;
  return <>{frame(8, 'oscilloscope', 'voltage in time')}<Line d="M16 100H46V56H82V100H116" color={tone.echo} />{frame(142, 'spectrum', 'level by frequency')}<Curve points={samples(f => 0.06 + bump(f, 0, 1.1, 0.8) + bump(f, 2.2, 0.8, 0.22) + bump(f, -2.2, 0.8, 0.22), -4, 4)} px={v => 200 + v * 12.5} py={v => 108 - 70 * v} tone={tone.echo} />{frame(276, 'network', 'size and phase')}<circle cx="334" cy="76" r="33" fill="none" stroke={c.grid} strokeWidth="1.6" /><path d="M301 76H367M334 43V109" stroke={c.grid} /><Arrow x1={334} y1={76} x2={353} y2={56} color={tone.echo} /></>;
}

function SlowScope() {
  return <><FigurePlot x={34} y={34} w={350} h={104} xDomain={[0, 10]} yDomain={[0, 1.15]} xLabel="Time">{(px, py) => <><Line d={`M${px(0)} ${py(0)}H${px(2.5)}V${py(1)}H${px(7)}V${py(0)}H${px(10)}`} color={tone.truth} dash="6 4" /><Curve points={samples(t => t < 2.5 ? 0 : t < 7 ? 1 - Math.exp(-(t - 2.5) / 0.7) : (1 - Math.exp(-4.5 / 0.7)) * Math.exp(-(t - 7) / 0.7), 0, 10, 300)} px={px} py={py} tone={tone.echo} /><Mark x={px(2.3)} y={py(0.75)} anchor="end" color={tone.truth}>real pulse</Mark><Mark x={px(7.1)} y={py(1.03)} anchor="start" color={tone.echo}>on a slow scope</Mark></>}</FigurePlot></>;
}

function ReferencePlane() {
  return <>{box(12, 52, 88, 54)}<Mark x={56} y={84}>analyser</Mark><path d="M100 79C150 40 190 118 252 79" fill="none" stroke={c.ink} strokeWidth="5" />{box(252, 56, 70, 46, tone.echo)}<Mark x={287} y={84}>device</Mark><Guide d="M104 32V124" color={tone.fault} width={2.4} /><Guide d="M250 32V124" color={tone.truth} width={2.4} /><Mark x={104} y={146}>zero here:</Mark><Mark x={104} y={164}>cable included</Mark><Mark x={258} y={146}>zero here:</Mark><Mark x={258} y={164}>device only</Mark></>;
}

function GuideModes() {
  const guideBox = (x, name, cut, field) => <g><Mark x={x + 56} y={22}>{name}</Mark><rect x={x} y={36} width="112" height="52" fill={c.plot} stroke={c.ink} strokeWidth="4" />{field}<Mark x={x + 56} y={112} mono>{cut}</Mark></g>;
  const up = (x, k, n) => Array.from({ length: n }, (_, i) => { const u = (i + 1) / (n + 1); const h = 40 * Math.sin(k * Math.PI * u); return Math.abs(h) < 6 ? null : <Arrow key={i} x1={x + 112 * u} y1={62 + h / 2} x2={x + 112 * u} y2={62 - h / 2} color={tone.sent} head={5} />; });
  return <>{guideBox(12, 'TE₁₀', '6.25 GHz', up(12, 1, 5))}{guideBox(144, 'TE₂₀', '12.5 GHz', up(144, 2, 7))}{guideBox(276, 'TE₀₁', '15.0 GHz', [1, 2, 3].map(j => { const w = 90 * Math.sin(Math.PI * j / 4); return <Arrow key={j} x1={332 - w / 2} y1={36 + 13 * j} x2={332 + w / 2} y2={36 + 13 * j} color={tone.sent} head={5} />; }))}<Note x={200} y={140}>lowest frequency that can travel in each pattern</Note></>;
}

function SlowNearCutoff() {
  return <FigurePlot x={52} y={34} w={330} h={128} xDomain={[4, 16]} yDomain={[0, 1.05]} xTicks={[4, 7, 10, 13, 16]} yTicks={[0, 0.5, 1]} yLabel="Speed (fraction of c)" xLabel="Frequency (GHz)">{(px, py) => <><Curve points={[[6.246, 0], ...samples(f => guide(f, 24).modes[0].speed, 6.25, 16, 300)]} px={px} py={py} tone={tone.sent} /><Guide d={`M${px(4)} ${py(1)}H${px(16)}`} color={tone.truth} /><Dots points={[[px(10), py(guide(10, 24).modes[0].speed)]]} color={tone.sent} r={5} /><Mark x={px(10) + 6} y={py(0.6)} anchor="start">0.78 at 10 GHz</Mark><Mark x={px(5.1)} y={py(0.45)}>fades</Mark><Mark x={px(5.7)} y={py(1) + 18}>in free air</Mark></>}</FigurePlot>;
}

function Bunching() {
  const u = Array.from({ length: 46 }, (_, k) => k / 46); const stage = (x, w, b) => u.map((v, k) => [x + w * (((v * 3 + b * Math.sin(2 * Math.PI * v * 3) / (2 * Math.PI)) / 3) % 1), 74 + 10 * (((k * 7) % 5) / 2 - 1)]);
  // The bunches form between the cavities, so they stand before the output cavity.
  const cavity = [130, 330]; const bunches = [250, 279, 308].flatMap(x => Array.from({ length: 13 }, (_, k) => [x + ((k * 5) % 13 - 6) * 0.75, 74 + (k - 6) * 1.9]));
  return <><path d="M12 46V102H52V46ZM12 46H388M12 102H388" fill="none" stroke={c.ink} strokeWidth="2.4" /><Dots points={stage(60, 62, 0)} color={tone.i} r={2.2} /><Dots points={stage(141, 84, -0.25)} color={tone.i} r={2.2} /><Dots points={bunches} color={tone.i} r={2.2} /><Dots points={[343, 349, 358, 363, 374, 379].map((x, k) => [x, 74 + (k % 3 - 1) * 5])} color={tone.i} r={2.2} />{cavity.map((x, k) => <g key={x}><rect x={x - 6} y={34} width="12" height="80" rx="3" fill={k ? tone.sent : tone.frame} fillOpacity=".4" stroke={c.ink} strokeWidth="1.8" /></g>)}<Mark x={cavity[0]} y={24}>weak wave in</Mark><Mark x={cavity[1]} y={24}>strong wave out</Mark><Mark x={32} y={80}>gun</Mark><Mark x={88} y={136}>even stream</Mark><Mark x={184} y={136}>speeds differ</Mark><Mark x={282} y={136}>bunches</Mark></>;
}

function BenchLayout() {
  return <>{box(12, 60, 84, 46)}<Mark x={54} y={80}>radar</Mark><Mark x={54} y={97}>module</Mark><Line d="M96 72H146M96 96H146" color={c.ink} /><Dish x={152} y={66} s={0.7} /><Dish x={152} y={102} s={0.7} /><path d="M330 62l22 22l-22 22Z" fill={tone.frame} fillOpacity=".3" stroke={c.ink} strokeWidth="2.2" /><Line d="M338 104V142M322 142H354" color={c.ink} /><Sent x1={172} y1={68} x2={322} y2={76} /><Echo x1={322} y1={92} x2={172} y2={100} /><Mark x={246} y={60}>known distance</Mark><Mark x={338} y={48}>reference</Mark><path d="M112 72C134 74 134 94 112 96" fill="none" stroke={tone.limit} strokeWidth="3" strokeDasharray="5 3" /><Dots points={[[112, 72], [112, 96]]} color={tone.limit} r={3.4} /><Guide d="M116 34V66" color={tone.limit} dash="" /><Mark x={20} y={26} anchor="start">test cable replaces the antennas</Mark><Mark x={200} y={166}>measure the cable first, then the reflector</Mark></>;
}

function PhaseNoiseSkirt() {
  const strong = v => 3 / (1 + (v / 0.05) ** 2) + 62 / (1 + Math.abs(v) * 0.55);
  return <><FigurePlot x={44} y={34} w={340} h={118} xDomain={[-10, 10]} yDomain={[0, 70]} yLabel="Level (dB)" xLabel="Doppler frequency">{(px, py) => <><Area points={samples(strong, -10, 10, 300)} px={px} py={py} base={0} tone={tone.ground} opacity={0.22} /><Curve points={samples(strong, -10, 10, 300)} px={px} py={py} tone={tone.ground} /><Curve points={samples(v => bump(v, 4.2, 0.5, 14), 3, 5.4)} px={px} py={py} tone={tone.echo} width={2.8} /><Mark x={px(-0.6)} y={py(56)} anchor="end">strong echo</Mark><Mark x={px(4.4)} y={py(38)} anchor="start" color={tone.echo}>weak, hidden</Mark><Guide d={`M${px(5.4)} ${py(36)}L${px(4.35)} ${py(15)}`} color={tone.echo} dash="" /></>}</FigurePlot></>;
}

function AngleHalves() {
  const o = [212, 142]; const L = 128;
  const a = Math.PI / 3; const e = [o[0] - L * Math.cos(a), o[1] - L * Math.sin(a)];
  return <><Dish x={32} y={142} /><Guide d="M54 142H384" /><Arrow x1={o[0]} y1={o[1]} x2={e[0]} y2={e[1]} color={c.ink} width={3} /><Arrow x1={o[0]} y1={o[1]} x2={e[0]} y2={o[1]} color={tone.echo} width={4} /><Guide d={`M${e[0]} ${e[1]}V${o[1]}`} color={c.ink} /><Dots points={[o]} color={c.ink} r={5} /><AngleArc cx={o[0]} cy={o[1]} r={30} startDeg={180} endDeg={240} color={c.ink} /><Mark x={174} y={122}>60°</Mark><Mark x={e[0] + 52} y={56} anchor="start">true speed 1.0 m/s</Mark><Mark x={e[0] + 28} y={166} color={tone.echo}>toward the radar 0.5 m/s</Mark><Mark x={256} y={102} anchor="start">Doppler 8 Hz,</Mark><Mark x={256} y={120} anchor="start">not 16 Hz</Mark></>;
}

export default {
  'inside-a-radar-radio': [202, RadioPaths], 'filter-and-amplify': [160, FilterAmplify], 'shared-antenna': [156, SharedAntenna],
  'transmitters-tr-isolation': [176, PeakAverage], 'amplifier-bends': [206, AmplifierBends], 'blind-start': [154, BlindStart],
  'one-clock': [186, OneClock], 'rf-transmitter-families': [196, CoherentOrNot], 'central-or-many': [176, CentralOrMany], 'duplexer-and-diplexer': [154, DuplexDiplex],
  'transmission-lines-waveguides': [184, WaveAtLoad], 'coax-and-waveguide': [184, CoaxAndGuide], 'gentle-transition': [148, GentleTransition],
  'rf-subassemblies': [162, CouplerCirculator], 'filter-passes': [186, FilterPasses], 'pin-switch': [186, PinSwitch], 'encoder-delay': [218, EncoderDelay],
  'receiver-noise-calibration': [168, NoiseStack], 'faint-and-strong': [186, FaintStrong], 'clock-offset': [138, ClockOffset],
  'receiver-architectures': [210, TwoInOneOut], 'gain-over-time': [200, GainOverTime], 'wide-and-narrow-noise': [178, WideNarrowNoise],
  'radar-bench-measurement': [150, ThreeInstruments], 'slow-scope': [184, SlowScope], 'reference-plane': [176, ReferencePlane],
  'waveguide-modes-and-rf-devices': [150, GuideModes], 'slow-near-cutoff': [210, SlowNearCutoff], 'electron-bunching': [148, Bunching],
  'low-power-radar-metrology-lab': [176, BenchLayout], 'phase-noise-skirt': [198, PhaseNoiseSkirt], 'angle-halves-speed': [176, AngleHalves],
};
