import React from 'react';
import { arrayResponse } from '../labs/array-model.js';
import { echoTrace, hydrophoneRecord, monostaticDoppler, oneWayReceivedFrequency, spectrogram } from '../labs/models.js';
import { Arcs, Area, Arrow, Bar, Bed, Boat, burst, c, Curve, Dots, FigurePlot, Guide, Hydrophone, Label, Mark, Note, samples, School, Sea, Span, tone, Wave } from './parts.jsx';

const rad = Math.PI / 180;
/** Straight chain of short values joined by arrows. Each item is [centre, value, name below]. */
function Chain({ y, items, color = tone.echo }) {
  return items.map(([x, value, name], k) => <g key={x}>{k > 0 && <Arrow x1={items[k - 1][0] + 42} y1={y} x2={x - 42} y2={y} color={c.ink} width={1.8} />}<Label x={x} y={y + 5} size={14} mono tone={k === items.length - 1 ? tone.derived : color}>{value}</Label><Note x={x} y={y + 26}>{name}</Note></g>);
}

function VoltageAndWave() {
  return <>{[[28, 'sounder: voltage pushes water', true], [128, 'hydrophone: water makes voltage', false]].map(([y, t, out]) => <g key={t}><Mark x={200} y={y - 8}>{t}</Mark>{out ? <><Wave x1={20} x2={130} y={y + 26} a={18} cycles={4} size={burst} color={c.ink} /><rect x="150" y={y + 6} width="26" height="40" rx="3" fill={tone.frame} fillOpacity=".4" stroke={c.ink} strokeWidth="1.8" /><Arcs x={60} y={y + 26} radii={[140, 170, 200, 230, 260, 290]} from={-5} to={5} /></> : <><Arcs x={540} y={y + 26} radii={[330, 300, 270, 240, 210, 180]} from={176.500} to={183.500} color={tone.echo} /><rect x="172" y={y + 6} width="18" height="40" rx="9" fill={c.plot} stroke={tone.echo} strokeWidth="2.4" /><Wave x1={20} x2={150} y={y + 26} a={9} cycles={4} size={burst} color={c.ink} /></>}</g>)}<Note x={76} y={94}>voltage</Note><Note x={290} y={94}>pressure</Note><Note x={76} y={194}>small voltage</Note><Note x={290} y={194}>pressure</Note></>;
}

function OneOrMany() {
  return <><Mark x={100} y={18}>one element</Mark><Mark x={300} y={18}>a row working together</Mark><Bed points={[[12, 146], [188, 146]]} base={160} /><Bed points={[[212, 146], [388, 146]]} base={160} /><rect x="95" y="34" width="10" height="8" fill={c.ink} /><Arcs x={100} y={40} radii={[26, 50, 74, 98]} from={8} to={172} />{[0, 1, 2, 3, 4, 5].map(k => <rect key={k} x={268 + 11 * k} y="34" width="8" height="8" fill={c.ink} />)}<path d="M284 46L272 146H328L316 46Z" fill={tone.sent} fillOpacity=".2" />{[64, 86, 108, 130].map(y => <path key={y} d={`M${286 - (y - 46) * 0.12} ${y}H${314 + (y - 46) * 0.12}`} stroke={tone.sent} strokeWidth="2.4" />)}<Note x={100} y={180}>sound goes every way</Note><Note x={300} y={180}>most goes straight down</Note></>;
}

function PiezoBothWays() {
  const block = (x, h, color) => <><rect x={x - 32} y={74 - h / 2} width="64" height={h} rx="3" fill={color} fillOpacity=".25" stroke={color} strokeWidth="2.2" /><path d={`M${x - 32} ${74 - h / 2}h64M${x - 32} ${74 + h / 2}h64`} stroke={c.ink} strokeWidth="4" /></>;
  return <><Mark x={100} y={18}>send</Mark><Mark x={300} y={18}>receive</Mark>{block(100, 56, tone.sent)}<rect x="68" y="54" width="64" height="40" fill="none" stroke={c.muted} strokeWidth="1.4" strokeDasharray="4 3" /><Arrow x1={150} y1={92} x2={150} y2={108} color={tone.sent} /><Arrow x1={150} y1={56} x2={150} y2={40} color={tone.sent} />{block(300, 34, tone.echo)}<Arrow x1={300} y1={30} x2={300} y2={52} color={tone.echo} /><Arrow x1={300} y1={118} x2={300} y2={96} color={tone.echo} /><path d="M332 60H352V66M332 88H352V82" fill="none" stroke={c.ink} strokeWidth="1.8" /><circle cx="352" cy="74" r="9" fill={c.plot} stroke={c.ink} strokeWidth="1.8" /><Label x={352} y={79} size={13}>V</Label><path d="M68 60H44M68 88H44" stroke={c.ink} strokeWidth="1.8" /><Label x={34} y={79} size={14}>±V</Label><Note x={100} y={146}>voltage makes it swell</Note><Note x={300} y={146}>a squeeze makes voltage</Note></>;
}

function VoltsToPressure() {
  return <><Hydrophone x={200} y={32} /><Mark x={216} y={36} anchor="start">work back towards the water</Mark><Chain y={84} items={[[62, '0.020 V', 'on the recorder'], [200, '0.0002 V', 'at the sensor'], [338, '0.20 Pa', 'in the water']]} /><Mark x={131} y={70}>÷ 100</Mark><Mark x={269} y={70}>÷ 10⁻⁹</Mark><Note x={131} y={132}>undo the gain</Note><Note x={269} y={132}>undo the sensitivity</Note><path d="M131 118V94M269 118V94" stroke={c.muted} strokeWidth="1.4" strokeDasharray="3 3" /></>;
}

function ClippedPeaks() {
  return <>{[[70, 'too much gain', 40, 24], [200, 'turned down later', 24, 14.4], [330, 'lower gain first', 21, 99]].map(([x, t, a, limit], k) => <g key={t}><Mark x={x} y={22}>{t}</Mark>{k !== 1 && <Guide d={`M${x - 56} 50H${x + 56}M${x - 56} 98H${x + 56}`} color={tone.limit} />}<Wave x1={x - 54} x2={x + 54} y={74} a={a} cycles={2} limit={limit} color={k === 2 ? tone.echo : tone.fault} width={2.6} /></g>)}<Note x={70} y={128}>tops cut flat</Note><Note x={200} y={128}>still flat</Note><Note x={330} y={128}>whole wave kept</Note><Note x={200} y={154}>dashed lines: the largest voltage the recorder can hold</Note></>;
}

function CompareInTurn() {
  return <>{[[104, 'reference', '10 mV', c.ink], [296, 'yours', '8 mV', tone.echo]].map(([x, t, v, color]) => <g key={t}><rect x={x - 82} y="28" width="164" height="78" fill={tone.water} fillOpacity=".12" stroke={tone.frame} strokeWidth="1.8" /><rect x={x - 74} y="54" width="12" height="30" fill={tone.sent} fillOpacity=".5" stroke={tone.sent} strokeWidth="1.6" /><Arcs x={x - 68} y={69} radii={[34, 56, 78, 100]} from={-16} to={16} /><Hydrophone x={x + 50} y={69} color={color} /><Mark x={x} y={20}>{t}</Mark><Label x={x + 50} y={128} size={14} mono>{v}</Label></g>)}<Note x={200} y={152}>same sound, same place: yours gives 0.8 of the voltage</Note></>;
}

function DelaysLineUp() {
  const row = (x, aligned) => [0, 1, 2, 3].map(k => <Wave key={k} x1={x} x2={x + 92} y={40 + 25 * k} a={9} cycles={2} phase={aligned ? 0 : -k * 1.75} color={tone.echo} />);
  return <><Mark x={62} y={18}>as heard</Mark><Mark x={236} y={18}>after delays</Mark>{row(16, false)}{row(190, true)}<Arrow x1={122} y1={78} x2={176} y2={78} color={c.ink} />{[16, 190].map(x => <path key={x} d={`M${x} 134H${x + 92}`} stroke={c.ink} strokeWidth="1.4" />)}
    <path d={samples(t => [0, 1, 2, 3].reduce((sum, k) => sum + Math.sin(4 * Math.PI * t - k * 1.75), 0), 0, 1, 60).map(([t, v], k) => `${k ? 'L' : 'M'}${16 + 92 * t} ${158 - 5.5 * v}`).join('')} fill="none" stroke={tone.fault} strokeWidth="2.4" /><Wave x1={190} x2={282} y={158} a={22} cycles={2} color={tone.derived} width={2.6} /><Mark x={300} y={44} anchor="start">element 1</Mark><Mark x={300} y={119} anchor="start">element 4</Mark><Mark x={300} y={163} anchor="start" color={tone.derived}>sum: strong</Mark><Mark x={62} y={194} color={tone.fault}>sum: weak</Mark></>;
}

const patternCurve = shaded => samples(angleDeg => Math.max(-45, 10 * Math.log10(Math.max(1e-6, arrayResponse({ elements: 8, spacing: 0.5, shaded, angleDeg })))), -90, 90, 180);
function MainAndSideLobes() {
  return <FigurePlot x={56} y={32} w={326} h={118} xDomain={[-90, 90]} yDomain={[-45, 0]} xTicks={[[-90, '−90°'], [-45, '−45°'], 0, [45, '45°'], [90, '90°']]} yTicks={[[0, '0'], [-20, '−20'], [-40, '−40']]} xLabel="Direction" yLabel="Response (dB)">{(px, py) => <><Curve points={patternCurve(false)} px={px} py={py} tone={tone.echo} /><Curve points={patternCurve(true)} px={px} py={py} tone={tone.derived} dash="6 4" /><Mark x={px(14)} y={py(-5)} anchor="start">main lobe</Mark><Mark x={px(-55)} y={py(-11)} color={tone.echo}>side lobes</Mark><Mark x={px(55)} y={py(-12)} color={tone.derived}>shaded, dashed</Mark></>}</FigurePlot>;
}

function Footprint() {
  const half = Math.tan(1.905 * rad) * 20; const s = 5;
  return <><Sea y={34} bed={140} base={154} /><Boat x={130} y={34} /><path d={`M130 46L${130 - half * s * 4} 140H${130 + half * s * 4}Z`} fill={tone.sent} fillOpacity=".3" stroke={tone.sent} strokeWidth="1.8" /><Span x1={166} y1={46} x2={166} y2={138} /><Mark x={176} y={96} anchor="start">20 m down</Mark><path d={`M${130 - half * s * 4} 140H${130 + half * s * 4}`} stroke={tone.derived} strokeWidth="6" /><Mark x={130} y={174} color={tone.derived}>1.33 m across</Mark><Mark x={270} y={66} anchor="start">0.20 m array</Mark><Mark x={270} y={86} anchor="start">100 kHz</Mark><Mark x={270} y={106} anchor="start">beam 3.81° wide</Mark><Note x={290} y={174}>width drawn 4 times too large</Note></>;
}

function QuietOtherWays() {
  const petals = (x, narrow) => { const at = a => arrayResponse({ elements: narrow ? 8 : 1, spacing: 0.5, angleDeg: a }) ** 0.5; return <path d={samples(at, -90, 90, 120).map(([a, r], k) => `${k ? 'L' : 'M'}${(x + 60 * r * Math.sin(a * rad)).toFixed(1)} ${(128 - 60 * r * Math.cos(a * rad)).toFixed(1)}`).join('') + 'Z'} fill={tone.echo} fillOpacity=".22" stroke={tone.echo} strokeWidth="2" />; };
  return <>{[[104, 'hears all round', false], [296, 'hears mostly ahead', true]].map(([x, t, narrow]) => <g key={t}><Mark x={x} y={18}>{t}</Mark>{petals(x, narrow)}{[-72, -44, 44, 72].map(a => <Arrow key={a} x1={x + 94 * Math.sin(a * rad)} y1={128 - 84 * Math.cos(a * rad)} x2={x + 68 * Math.sin(a * rad)} y2={128 - 62 * Math.cos(a * rad)} color={tone.fault} width={1.8} />)}<circle cx={x} cy={128} r="4" fill={c.ink} /><Arrow x1={x} y1={34} x2={x} y2={60} color={tone.sent} width={2.6} /></g>)}<Note x={200} y={160}>red: noise from every side. orange: the wanted sound</Note><Note x={200} y={180}>directivity index says how much noise the beam shuts out</Note></>;
}

/** Levels in dB stepping from left to right. Steps are [name, level]. */
function Steps({ steps, x, w, y, extra }) {
  return <>{steps.map(([name, level], k) => <g key={k}><path d={`M${x + w * k} ${y(level)}h${w * 0.86}`} stroke={k ? (k === steps.length - 1 ? tone.echo : tone.sent) : tone.sent} strokeWidth="4" /><Label x={x + w * (k + 0.43)} y={y(level) - 8} size={13} mono>{String(level)}</Label>{k > 0 && <Guide d={`M${x + w * k - 3} ${y(steps[k - 1][1])}V${y(level)}`} width={1.4} />}<Note x={x + w * (k + 0.43)} y={y(level) + 18}>{name}</Note></g>)}{extra}</>;
}
function ActiveLadder() {
  const y = v => 176 - (v - 40) * 0.82;
  return <><Steps x={14} w={74} y={y} steps={[['source', 210], ['−65 path', 145], ['−10 target', 135], ['−65 path', 70]]} /><rect x="318" y={y(45)} width="72" height={26} fill={tone.fault} fillOpacity=".3" stroke={tone.fault} strokeWidth="1.6" /><path d={`M318 ${y(55)}h72`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="5 3" /><path d={`M296 ${y(70)}H390`} stroke={tone.echo} strokeWidth="2" strokeDasharray="4 4" /><Span x1={354} y1={y(55)} x2={354} y2={y(70)} color={tone.derived} width={1.6} /><Mark x={354} y={y(70) - 10} color={tone.derived}>15 spare</Mark><Mark x={354} y={y(45) + 17} color={tone.fault}>noise 45</Mark><Note x={150} y={196}>an echo pays for the path twice</Note><Mark x={310} y={34}>levels in dB</Mark></>;
}

function PassiveLadder() {
  const y = v => 150 - (v - 60) * 1.15;
  return <><Steps x={30} w={104} y={y} steps={[['source', 150], ['after −70 path', 80]]} /><rect x="250" y={y(75)} width="124" height={166 - y(75)} fill={tone.fault} fillOpacity=".3" stroke={tone.fault} strokeWidth="1.6" /><path d={`M250 ${y(81)}h124`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="5 3" /><path d={`M224 ${y(80)}H374`} stroke={tone.echo} strokeWidth="2.4" /><Mark x={312} y={y(75) + 19} color={tone.fault}>noise 75</Mark><Mark x={312} y={y(81) - 10} color={tone.limit}>needs 81</Mark><Mark x={312} y={34}>1 dB short</Mark><Note x={200} y={188}>listening pays for the path once</Note></>;
}

function ReverberationRisesToo() {
  return <>{[[92, 'before', 0], [276, 'source turned up 6 dB', 24]].map(([x, t, up]) => <g key={t}><Mark x={x + 28} y={18}>{t}</Mark><Bar x={x - 26} base={150} w={44} h={64 + up} color={tone.echo} /><Bar x={x + 28} base={150} w={44} h={48 + up} color={tone.fault} /><Bar x={x + 82} base={150} w={44} h={24} color={tone.fault} dash="4 3" opacity={0.15} /></g>)}<path d="M36 150H384" stroke={tone.frame} strokeWidth="1.8" />{[92, 276].map(x => <g key={x}><Note x={x - 26} y={168}>echo</Note><Note x={x + 28} y={184}>other echoes</Note><Note x={x + 82} y={168}>noise</Note></g>)}<Guide d="M44 86H142" color={tone.echo} /><Guide d="M228 62H326" color={tone.echo} /></>;
}

function FishThenBed() {
  const { envelope, step } = echoTrace({ depth: 18, noiseRms: 0.05, method: 'threshold' }); const s = 6; const px = 214;
  return <><Sea x1={12} x2={190} y={34} bed={34 + 18 * s} base={156} /><Boat x={80} y={34} s={0.9} /><School x={70} y={34 + 7.2 * s} /><Arrow x1={112} y1={48} x2={112} y2={138} color={tone.sent} /><path d={'M' + envelope.slice(0, Math.round(0.0262 / step)).map((v, k) => `${(px + v * 74).toFixed(1)} ${(34 + k * step * 750 * s).toFixed(1)}`).join('L')} fill="none" stroke={tone.echo} strokeWidth="1.8" /><path d={`M${px} 34V152`} stroke={tone.frame} strokeWidth="1.6" /><Mark x={px + 74} y={18}>strength of the return</Mark><Mark x={px + 48} y={34 + 7.2 * s + 5} anchor="start">fish, 9.6 ms</Mark><Mark x={px + 84} y={34 + 18 * s - 8} anchor="start">seabed, 24 ms</Mark><Note x={200} y={180}>time runs down, beside the depth that sent each echo</Note></>;
}

function PitchOfPassing() {
  return <><Mark x={94} y={18}>moving away: crests spread</Mark><Mark x={300} y={18}>coming closer: crests bunch</Mark><g transform="translate(0 20)"><Guide d="M10 84H390" dash="2 5" width={1.2} />{[0, 1, 2, 3, 4].map(k => <circle key={k} cx={200 - 9 * k} cy={84} r={12 + 13 * k} fill="none" stroke={tone.sent} strokeWidth="2" />)}<Boat x={214} y={88} s={0.6} /><Arrow x1={236} y1={84} x2={264} y2={84} color={c.ink} /><Hydrophone x={66} y={84} /><Hydrophone x={340} y={84} /><Mark x={60} y={118} color={tone.echo}>lower pitch</Mark><Mark x={340} y={118} color={tone.echo}>higher pitch</Mark><Wave x1={12} x2={100} y={142} a={10} cycles={3} color={tone.echo} /><Wave x1={286} x2={390} y={142} a={10} cycles={6} color={tone.echo} /></g></>;
}

function HalfTheTrip() {
  return <><Sea y={36} bed={142} base={156} /><Boat x={70} y={36} /><Arrow x1={62} y1={50} x2={62} y2={140} color={tone.sent} /><Arrow x1={78} y1={140} x2={78} y2={50} color={tone.echo} /><Mark x={52} y={100} anchor="end" color={tone.sent}>12 ms</Mark><Mark x={90} y={100} anchor="start" color={tone.echo}>12 ms</Mark><Mark x={286} y={66}>1500 m/s × 0.024 s = 36 m</Mark><Note x={286} y={86}>there and back</Note><Mark x={286} y={114} color={tone.derived}>half of it: 18 m</Mark></>;
}

function MergeOrSeparate() {
  const pair = (x, gap, t) => { const w = 48; return <g><Mark x={x} y={20}>{t}</Mark>{[0, gap].map((d, k) => <rect key={k} x={x - 66 + d} y={36 + 34 * k} width={w} height="24" fill={tone.echo} fillOpacity=".3" stroke={tone.echo} strokeWidth="1.8" />)}<path d={gap < w ? `M${x - 80} 142H${x - 66}V116H${x - 66 + gap}V94H${x - 66 + w}V116H${x - 66 + w + gap}V142H${x + 78}` : `M${x - 80} 142H${x - 66}V116H${x - 66 + w}V142H${x - 66 + gap}V116H${x - 66 + gap + w}V142H${x + 78}`} fill="none" stroke={c.ink} strokeWidth="2.4" /></g>; };
  return <>{pair(100, 24, '0.30 m apart')}{pair(300, 80, '1.00 m apart')}<Note x={100} y={162}>one long blur</Note><Note x={300} y={162}>two echoes</Note><Note x={200} y={186}>a 0.80 ms pulse covers 0.60 m, there and back counted</Note></>;
}

function MatchedPeak() {
  const { envelope, filtered, step, bottomTime } = echoTrace({ depth: 18, noiseRms: 0.32, school: false, method: 'matched', seed: 9 }); const cut = Math.round(0.018 / step); const end = Math.round(0.03 / step); const range = (list) => list.slice(cut, end); const x = k => 24 + k * 352 / (end - cut); const start = x(bottomTime / step - cut);
  return <><path d={'M' + range(envelope).map((v, k) => `${x(k).toFixed(1)} ${(86 - 34 * v).toFixed(1)}`).join('L')} fill="none" stroke={tone.echo} strokeWidth="1.6" /><path d={'M' + range(filtered).map((v, k) => `${x(k).toFixed(1)} ${(172 - 40 * v).toFixed(1)}`).join('L')} fill="none" stroke={tone.derived} strokeWidth="2.6" /><Guide d={`M${start} 26V176`} /><Mark x={24} y={18} anchor="start">noisy record</Mark><Mark x={24} y={120} anchor="start" color={tone.derived}>how well a pulse fits</Mark><Mark x={start} y={16}>true start</Mark><Arrow x1={300} y1={186} x2={376} y2={186} color={c.ink} /><Note x={292} y={190} anchor="end">time</Note></>;
}

function FalseSlowWave() {
  const fs = 4000; const dots = Array.from({ length: 13 }, (_, k) => [24 + k * 29.3, 78 - 40 * Math.sin(2 * Math.PI * 3000 * k / fs)]);
  return <><Wave x1={24} x2={24 + 12 * 29.3} y={78} a={40} cycles={9} width={1.6} /><Wave x1={24} x2={24 + 12 * 29.3} y={78} a={-40} cycles={3} color={tone.fault} dash="6 4" /><Dots points={dots} color={c.ink} r={3.8} /><Mark x={200} y={20} color={tone.sent}>real tone: 3000 Hz</Mark><Mark x={200} y={146} color={tone.fault}>what the samples suggest: 1000 Hz</Mark><Note x={200} y={168}>dots: 4000 samples a second is too few for this tone</Note></>;
}

const harbour = hydrophoneRecord({ scene: 'harbour', noiseRms: 0.3 });
const boards = [128, 1024].map(fftLength => spectrogram(harbour, { fftLength }));
function ShortOrLong() {
  return <>{boards.map(({ frames, binSpacing }, b) => { const [x0, cols, rows] = [44 + 184 * b, 32, 22]; return <g key={b}><Mark x={x0 + 80} y={20}>{b ? 'long window, 256 ms' : 'short window, 32 ms'}</Mark>{Array.from({ length: cols * rows }, (_, k) => { const [col, row] = [k % cols, Math.floor(k / cols)]; const frame = frames[Math.round((1.4 + 1.8 * col / (cols - 1)) / 4 * (frames.length - 1))]; const [low, high] = [-0.5, 0.5].map(half => Math.round((500 - 480 * (row - half) / (rows - 1)) / binSpacing)); const v = (Math.max(...frame.bins.subarray(Math.min(low, high), Math.max(low, high) + 1)) + 14) / 32; return v > 0.04 && <rect key={k} x={x0 + col * 5} y={32 + row * 5} width="5.2" height="5.200" fill={tone.echo} fillOpacity={Math.min(1, v).toFixed(2)} />; })}<path d={`M${x0} 32V142H${x0 + 160}`} fill="none" stroke={tone.frame} strokeWidth="1.6" /></g>; })}<Mark x={38} y={118} anchor="end">tone</Mark><Mark x={38} y={82} anchor="end">tone</Mark><Mark x={114} y={160}>burst has sharp edges</Mark><Mark x={312} y={160}>tones are thin lines</Mark><Note x={200} y={182}>time runs across, higher pitch is further up</Note></>;
}

function BandPass() {
  const level = f => 14 + 6 * Math.abs(Math.sin(f / 23) + Math.cos(f / 9)) / 2 + 62 * Math.exp(-(((f - 150) / 9) ** 2)) + 38 * Math.exp(-(((f - 60) / 40) ** 2));
  return <FigurePlot x={48} y={32} w={334} h={104} xDomain={[0, 500]} yDomain={[0, 90]} xTicks={[0, 100, 200, 300, 400, 500]} xLabel="Frequency (Hz)" yLabel="Power">{(px, py) => <><Area points={samples(level, 120, 180, 40)} px={px} py={py} tone={tone.echo} opacity={0.4} /><Curve points={samples(level, 0, 500, 250)} px={px} py={py} tone={tone.fault} width={1.800} /><Guide d={`M${px(120)} ${py(0)}V${py(88)}M${px(180)} ${py(0)}V${py(88)}`} color={tone.limit} /><Mark x={px(188)} y={py(72)} anchor="start" color={tone.echo}>kept: the tone and a little noise</Mark><Mark x={px(340)} y={py(36)} color={tone.fault}>removed</Mark></>}</FigurePlot>;
}

function ThreeRoutes() {
  const [sy, ry, top, bed] = [84, 104, 34, 146]; const [sx, rx] = [60, 336]; const up = sx + (rx - sx) * (sy - top) / (sy - top + ry - top); const down = sx + (rx - sx) * (bed - sy) / (bed - sy + bed - ry);
  return <><Sea y={top} bed={bed} base={160} /><path d={`M${sx} ${sy}L${rx - 8} ${ry}`} stroke={tone.sent} strokeWidth="2.6" /><path d={`M${sx} ${sy}L${up} ${top}L${rx - 8} ${ry - 3}`} fill="none" stroke={tone.derived} strokeWidth="2.200" strokeDasharray="7 4" /><path d={`M${sx} ${sy}L${down} ${bed}L${rx - 8} ${ry + 3}`} fill="none" stroke={tone.echo} strokeWidth="2.2" strokeDasharray="2 4" /><circle cx={sx} cy={sy} r="6" fill={tone.sent} /><Hydrophone x={rx} y={ry} /><Mark x={44} y={70}>source</Mark><Mark x={348} y={86} anchor="start">hears</Mark><Mark x={234} y={58} color={tone.derived} anchor="start">off the surface</Mark><Mark x={180} y={86}>direct</Mark><Mark x={120} y={138} color={tone.echo} anchor="end">off the bed</Mark></>;
}

function LagPeaks() {
  return <FigurePlot x={48} y={32} w={334} h={96} xDomain={[0, 14]} yDomain={[0, 1.15]} xTicks={[0, 4, 8, 12]} xLabel="Shift that fits (ms)" yLabel="Match with the sent pulse">{(px, py) => { const first = 5; const second = first + 2; const f = t => Math.exp(-(((t - first) / 0.35) ** 2)) + 0.6 * Math.exp(-(((t - second) / 0.35) ** 2)) + 0.03; return <><Curve points={samples(f, 0, 14, 280)} px={px} py={py} tone={tone.derived} /><Span x1={px(first)} y1={py(1.09)} x2={px(second)} y2={py(1.09)} /><Mark x={px(second) + 10} y={py(0.9)} anchor="start">2 ms later: 3 m longer route</Mark><Mark x={px(first) - 14} y={py(0.7)} anchor="end">first arrival</Mark></>; }}</FigurePlot>;
}

function ShiftOnceOrTwice() {
  const once = oneWayReceivedFrequency(3, 100000) - 100000; const twice = monostaticDoppler(3, 100000);
  return <><Mark x={104} y={20}>moving source</Mark><Mark x={296} y={20}>moving reflector</Mark><circle cx="38" cy="66" r="7" fill={tone.sent} /><Arrow x1={50} y1={66} x2={74} y2={66} color={c.ink} width={2.6} /><Wave x1={82} x2={158} y={66} a={12} cycles={5} /><Hydrophone x={172} y={66} /><Hydrophone x={228} y={66} color={tone.sent} /><Wave x1={242} x2={334} y={52} a={8} cycles={5} /><Wave x1={242} x2={334} y={82} a={8} cycles={6} color={tone.echo} /><rect x="348" y="44" width="9" height="46" fill={tone.frame} fillOpacity=".5" stroke={c.ink} strokeWidth="1.6" /><Arrow x1={384} y1={67} x2={362} y2={67} color={c.ink} width={2.6} /><Mark x={104} y={118} color={tone.derived}>{`+${once.toFixed(0)} Hz`}</Mark><Mark x={296} y={118} color={tone.derived}>{`+${twice.toFixed(0)} Hz`}</Mark><Note x={104} y={138}>squeezed once</Note><Note x={296} y={138}>squeezed out and back</Note><Note x={200} y={164}>both move at 3 m/s and use 100 kHz</Note></>;
}

export default {
  'transducers-and-sonar-equations-introduction': [204, VoltageAndWave], 'one-or-many': [188, OneOrMany],
  'transducers-hydrophones-and-calibration': [156, PiezoBothWays], 'volts-to-pressure': [142, VoltsToPressure], 'compare-in-turn': [162, CompareInTurn], 'clipped-peaks': [164, ClippedPeaks],
  'beams-and-arrays': [202, DelaysLineUp], 'main-and-side-lobes': [196, MainAndSideLobes], 'beam-footprint': [184, Footprint], 'quiet-from-other-ways': [188, QuietOtherWays],
  'passive-and-active-sonar-equations': [204, ActiveLadder], 'passive-ladder': [196, PassiveLadder], 'reverberation-rises-too': [192, ReverberationRisesToo],
  'echoes-and-spectra-introduction': [188, FishThenBed], 'pitch-of-a-passing-boat': [182, PitchOfPassing],
  'echo-timing-and-range-resolution': [164, HalfTheTrip], 'merge-or-separate': [194, MergeOrSeparate], 'pulse-shape-fits': [198, MatchedPeak],
  'spectra-spectrograms-and-filters': [176, FalseSlowWave], 'short-or-long-window': [190, ShortOrLong], 'band-pass': [182, BandPass],
  'correlation-doppler-and-multipath': [168, ThreeRoutes], 'late-peak': [176, LagPeaks], 'shift-once-or-twice': [172, ShiftOnceOrTwice],
};
