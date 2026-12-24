import React from 'react';
import { compressImage, makeImage } from '../labs/image-model.js';
import { huffmanCode, nestedIntervals, predictionLoop, warmingRecord } from '../labs/codec-models.js';
import { Arrow, Bracket, c, Cells, CodeTree, Cross, Curve, FigurePlot, Label, Letters, Mark, Note, num, Person, Picture, Pixels, rowsOf, samples, signed, Tick, tone } from './parts.jsx';

const post = makeImage('Faint point source');
const record = [20.6, 20.8, 21.2, 21.4, 21.5, 21.6, 21.8, 21.9, 21.5, 21.1, 20.9, 20.6];

function TwoCopies() {
  const px = k => 226 + k * 14; const py = v => 86 - (v - 20.4) * 36;
  return <>
    <Mark x={90} y={20}>preview</Mark><Picture x={42} y={30} cell={3} rows={rowsOf(compressImage(post, 12).pixels).map(row => row.map(v => (v - 34) * 8))} />
    <Mark x={303} y={20}>measurements</Mark><path d="M218 30V92H390" fill="none" stroke={tone.world} strokeWidth="1.6" /><path d={`M218 ${py(21.6)}H390`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />{record.map((v, k) => <circle key={k} cx={px(k)} cy={py(v)} r="4.2" fill={tone.original} />)}<Mark x={388} y={py(21.6) - 14} anchor="end" color={tone.limit}>alarm</Mark>
    <Arrow x1={90} y1={130} x2={90} y2={152} color={c.muted} /><Arrow x1={303} y1={100} x2={303} y2={152} color={c.muted} />
    <Person x={90} y={198} /><Person x={303} y={198} /><Mark x={90} y={218}>Is the lamp on?</Mark><Mark x={303} y={218}>Why did it ring?</Mark>
    <Note x={90} y={236}>close is enough</Note><Note x={303} y={236}>numbers must hold</Note></>;
}

function ExactOrClose() {
  const row = (y, name, decoded, color) => <><Mark x={12} y={y + 18} anchor="start">{name}</Mark><Cells x={92} y={y} w={34} values={[20, 22, 21, 23]} color={tone.original} /><Arrow x1={232} y1={y + 13} x2={254} y2={y + 13} color={c.muted} /><Cells x={262} y={y} w={34} values={decoded} color={(v, k) => v === [20, 22, 21, 23][k] ? color : tone.error} dash={(v, k) => v === [20, 22, 21, 23][k] ? undefined : '4 3'} /></>;
  return <><Mark x={159} y={22}>recorded (°C)</Mark><Mark x={329} y={22}>decoded</Mark>{row(34, 'lossless', [20, 22, 21, 23], tone.exact)}{row(84, 'lossy', [20, 22, 20, 24], tone.exact)}<Mark x={329} y={132} color={tone.error}>two readings moved</Mark></>;
}

function PixelBits() {
  const bits = value => value.toString(2).padStart(8, '0').split('');
  return <><Mark x={12} y={22} anchor="start">one grey pixel, code 200</Mark><rect x="12" y="32" width="34" height="34" fill="rgb(200 200 200)" stroke={c.axis} strokeWidth="1.4" /><Arrow x1={54} y1={49} x2={76} y2={49} color={c.muted} /><Cells x={86} y={36} w={24} values={bits(200)} color={tone.model} /><Mark x={292} y={54} anchor="start">8 bits</Mark>
    <Mark x={12} y={104} anchor="start">one colour pixel</Mark><rect x="12" y="114" width="34" height="34" fill="rgb(200 120 40)" stroke={c.axis} strokeWidth="1.4" /><Arrow x1={54} y1={131} x2={76} y2={131} color={c.muted} />
    {[['red', 200], ['green', 120], ['blue', 40]].map(([name, value], k) => <g key={name}><Cells x={86} y={114 + 34 * k} w={24} values={bits(value)} color={tone.model} /><Mark x={292} y={132 + 34 * k} anchor="start">{`8, ${name}`}</Mark></g>)}<Mark x={180} y={238}>3 × 8 = 24 bits</Mark></>;
}

function StoredLedger() {
  const s = 330 / 1024;
  return <><Mark x={20} y={24} anchor="start">thumbnail: 1,024 pixels</Mark><rect x="20" y="34" width={1024 * s} height="26" fill={tone.original} fillOpacity=".25" stroke={tone.original} strokeWidth="1.8" /><Mark x={185} y={52}>raw: 1,024 bytes, 8 bits a pixel</Mark>
    <rect x="20" y="72" width={20 * s} height="26" fill={tone.limit} fillOpacity=".8" stroke={tone.limit} /><rect x={20 + 20 * s} y="72" width={310 * s} height="26" fill={tone.model} fillOpacity=".3" stroke={tone.model} strokeWidth="1.8" /><Mark x={140} y={90} anchor="start">330 bytes, 2.58 bits a pixel</Mark>
    <Mark x={20} y={138} anchor="start">tiny record: 8 readings</Mark><rect x="20" y="148" width="160" height="26" fill={tone.original} fillOpacity=".25" stroke={tone.original} strokeWidth="1.8" /><Mark x={100} y={166}>raw: 8 bytes</Mark><rect x="20" y="186" width="160" height="26" fill={tone.limit} fillOpacity=".5" stroke={tone.limit} strokeWidth="1.8" /><rect x="180" y="186" width="40" height="26" fill={tone.model} fillOpacity=".3" stroke={tone.model} strokeWidth="1.8" /><Mark x={230} y={204} anchor="start" color={tone.error}>10 bytes: it grew</Mark>
    <rect x="20" y="232" width="14" height="12" fill={tone.limit} fillOpacity=".6" /><Mark x={40} y={243} anchor="start">header</Mark><rect x="110" y="232" width="14" height="12" fill={tone.model} fillOpacity=".4" stroke={tone.model} /><Mark x={130} y={243} anchor="start">coded samples</Mark></>;
}

function TwoPatterns() {
  const row = (y, name, values) => { const steps = values.slice(1).map((v, k) => v - values[k]); return <><Mark x={14} y={y + 4} anchor="start">{name}</Mark><Pixels x={14} y={y + 14} cell={40} rows={[values]} numbers /><Mark x={346} y={y + 39} anchor="start">pixels</Mark>{steps.map((v, k) => <g key={k}><path d={`M${34 + 40 * k} ${y + 58}q20 14 40 0`} fill="none" stroke={tone.model} strokeWidth="1.8" /><Label x={54 + 40 * k} y={y + 84} size={13} tone={tone.model} mono>{signed(v)}</Label></g>)}<Mark x={346} y={y + 84} anchor="start" color={tone.model}>steps</Mark></>; };
  return <>{row(18, 'one value repeats', Array(8).fill(120))}{row(128, 'eight values, one step repeats', Array.from({ length: 8 }, (_, k) => 40 + 24 * k))}</>;
}

function Surprise() {
  const at = [[0.5, 'A'], [0.25, 'B'], [0.125, 'C, D']];
  return <FigurePlot x={48} y={34} w={330} h={156} xDomain={[0, 1]} yDomain={[0, 6]} xTicks={[[0.125, '1/8'], [0.25, '1/4'], [0.5, '1/2'], 1]} yTicks={[0, 1, 2, 3, 6]} xLabel="Probability of the symbol" yLabel="Information (bits)">{(px, py) => <><Curve points={samples(p => -Math.log2(p), 1 / 64, 1, 160)} px={px} py={py} tone={tone.model} width={2.8} />{at.map(([p, name]) => <g key={name}><circle cx={px(p)} cy={py(-Math.log2(p))} r="6" fill={tone.decoded} /><Mark x={px(p) + 12} y={py(-Math.log2(p)) - 8} anchor="start">{`${name}: ${-Math.log2(p)}`}</Mark></g>)}<Mark x={px(0.07)} y={py(5.4)} anchor="start">rare: tells you much</Mark><Mark x={px(1)} y={py(0.55)} anchor="end">certain: 0</Mark></>}</FigurePlot>;
}

const shared = huffmanCode({ A: 4, B: 2, C: 1, D: 1 });
function PrefixTree() {
  return <><CodeTree root={shared.root} x={10} y={26} w={250} level={50} />{Object.entries(shared.codes).map(([letter, code], k) => <g key={letter}><Letters x={290} y={26 + 36 * k} w={30} values={letter} /><Label x={330} y={44 + 36 * k} anchor="start" size={15} mono>{code}</Label></g>)}
    <path d="M14 218H386" stroke={c.grid} strokeWidth="1.4" /><Mark x={14} y={244} anchor="start">stream</Mark>{[['0', 'A', 82], ['111', 'D', 118], ['10', 'B', 202]].map(([bits, letter, x]) => <g key={x}><Cells x={x} y={228} w={24} values={[...bits]} color={tone.model} /><Bracket x1={x + 2} x2={x + 24 * bits.length - 4} y={258} /><Letters x={x + 12 * bits.length - 15} y={268} w={28} values={letter} /></g>)}<Note x={274} y={246} anchor="start">stop at each leaf</Note></>;
}

function MergeSteps() {
  const box = (x, y, w, letters, weight) => <g key={letters + y}><rect x={x} y={y} width={w} height="28" rx="4" fill={tone.model} fillOpacity=".12" stroke={tone.model} strokeWidth="1.8" /><Label x={x + w / 2} y={y + 19} size={14} mono halo="none">{`${letters}  ${weight}`}</Label></g>;
  const rows = [[['A', 4, 150], ['B', 2, 78], ['C', 1, 42], ['D', 1, 42]], [['A', 4, 150], ['B', 2, 78], ['CD', 2, 86]], [['A', 4, 150], ['BCD', 4, 166]], [['ABCD', 8, 318]]];
  return <>{rows.map((row, r) => { let x = 20; const drawn = row.map(([letters, weight, w]) => { const el = box(x, 22 + 58 * r, w - 2, letters, weight); x += w + 1; return el; }); return <g key={r}>{drawn}</g>; })}
    {[[[172 + 80, 43], [172 + 123, 43]], [[172 + 35, 82], [172 + 122, 82]], [[95, 150], [252, 150]]].map((pair, r) => <g key={r}><path d={`M${pair[0][0]} ${52 + 58 * r}v7H${pair[1][0]}v-7`} fill="none" stroke={tone.decoded} strokeWidth="2.4" /><path d={`M${(pair[0][0] + pair[1][0]) / 2} ${59 + 58 * r}v19`} stroke={tone.decoded} strokeWidth="2.4" /></g>)}
    <Note x={200} y={250}>always join the two lightest</Note></>;
}

function AverageLength() {
  const rows = [['A', 4, 1], ['B', 2, 2], ['C', 1, 3], ['D', 1, 3]]; let y = 30;
  return <><Mark x={60} y={20}>symbols</Mark><Mark x={196} y={20}>code length</Mark><Mark x={344} y={20}>bits used</Mark>{rows.map(([letter, count, length]) => { const top = y; y += 40; return <g key={letter}><Letters x={8} y={top} w={26} values={letter.repeat(count)} />{Array.from({ length }, (_, k) => <rect key={k} x={150 + 32 * k} y={top + 2} width="28" height="22" fill={tone.model} fillOpacity=".3" stroke={tone.model} strokeWidth="1.6" />)}<Label x={344} y={top + 18} size={14} mono>{`${count} × ${length} = ${count * length}`}</Label></g>; })}<path d="M290 190H396" stroke={c.axis} strokeWidth="1.6" /><Label x={344} y={210} size={14} mono tone={tone.decoded}>14</Label><Mark x={14} y={210} anchor="start">14 bits ÷ 8 symbols = 1.75 bits each</Mark></>;
}

function Band({ y, low, high, from, to, share = 0.75, chosen, names = ['A', 'B'] }) {
  const s = v => 24 + 352 * (v - from) / (to - from); const split = low + (high - low) * share;
  return <g><rect x={s(low)} y={y} width={s(split) - s(low)} height="30" fill={c.primary} fillOpacity={chosen === 'A' ? 0.45 : 0.14} stroke={c.primary} strokeWidth="1.8" /><rect x={s(split)} y={y} width={s(high) - s(split)} height="30" fill={c.accent} fillOpacity={chosen === 'B' ? 0.5 : 0.14} stroke={c.accent} strokeWidth="1.8" />
    <Mark x={(s(low) + s(split)) / 2} y={y + 20}>{names[0]}</Mark><Mark x={(s(split) + s(high)) / 2} y={y + 20}>{names[1]}</Mark></g>;
}

function ShrinkingInterval() {
  const s = (v, to) => 24 + 352 * v / to;
  return <><Label x={24} y={22} size={13} mono>0</Label><Label x={288} y={22} size={13} mono>0.75</Label><Label x={376} y={22} size={13} mono>1</Label><Band y={30} low={0} high={1} from={0} to={1} chosen="A" />
    <path d={`M24 62L24 102M288 62L376 102`} stroke={c.muted} strokeWidth="1.8" strokeDasharray="4 4" /><Note x={170} y={86}>zoom into A</Note>
    <Band y={104} low={0} high={0.75} from={0} to={0.75} chosen="B" /><Label x={24} y={154} size={13} mono>0</Label><Label x={288} y={154} size={13} mono>0.5625</Label><Label x={370} y={154} size={13} mono>0.75</Label>
    <path d={`M${s(0.625, 0.75)} 98V178`} stroke={tone.exact} strokeWidth="3" /><circle cx={s(0.625, 0.75)} cy="178" r="5" fill={tone.exact} /><Mark x={s(0.625, 0.75) - 10} y={190} anchor="end" color={tone.exact}>0.625 can only mean A, then B</Mark></>;
}

function WidthAndDigits() {
  const cases = [['AA', 0.5625, '1'], ['AB', 0.1875, '3'], ['BB', 0.0625, '4']];
  const ends = nestedIntervals('A', 0.75);
  return <><Mark x={24} y={22} anchor="start">all two-symbol messages between 0 and 1</Mark>{['AA', 'AB', 'BA', 'BB'].map(word => { const { low, high } = nestedIntervals(word, ends[1].high).at(-1); return <g key={word}><rect x={24 + 352 * low} y="32" width={352 * (high - low)} height="34" fill={word[0] === 'A' ? c.primary : c.accent} fillOpacity={word === 'AA' || word === 'BB' ? 0.42 : 0.18} stroke={c.axis} strokeWidth="1.4" /><Mark x={24 + 176 * (low + high)} y={54} mono>{word}</Mark></g>; })}
    <Mark x={60} y={102}>message</Mark><Mark x={190} y={102}>width</Mark><Mark x={326} y={102}>digits needed</Mark>{cases.map(([word, width, digits], k) => <g key={word}><Letters x={32} y={114 + 36 * k} w={28} values={word} /><rect x="110" y={119 + 36 * k} width={Math.max(3, 100 * width)} height="16" fill={tone.model} fillOpacity=".5" /><Label x={182} y={132 + 36 * k} size={13} anchor="start" mono>{width}</Label>{Array.from({ length: Number(digits) }, (_, d) => <rect key={d} x={280 + 24 * d} y={117 + 36 * k} width="20" height="20" rx="3" fill={tone.model} fillOpacity=".25" stroke={tone.model} strokeWidth="1.6" />)}</g>)}</>;
}

function WhereToStop() {
  const s = v => 24 + 352 * (v - 0.5) / 0.3; const x = s(0.625);
  return <>{[['AB', '2 symbols'], ['ABA', '3 symbols'], ['ABAA', '4 symbols']].map(([word, count], k) => { const { low, high } = nestedIntervals(word, 0.75).at(-1); return <g key={word}><rect x={s(low)} y={30 + 46 * k} width={s(high) - s(low)} height="30" fill={tone.model} fillOpacity={0.14 + 0.1 * k} stroke={tone.model} strokeWidth="1.8" /><Mark x={s(high) - 8} y={50 + 46 * k} anchor="end" mono>{word}</Mark><Note x={s(0.5) - 6} y={50 + 46 * k} anchor="start">{count}</Note></g>; })}<path d={`M${x} 18V174`} stroke={tone.exact} strokeWidth="3" /><Mark x={x} y={194} color={tone.exact}>0.625 lies in all three</Mark><Note x={200} y={216}>a count or an end mark says which one was meant</Note></>;
}

function Runs() {
  return <><Mark x={14} y={22} anchor="start">long runs: 8 bytes become 4</Mark><Letters x={14} y={32} w={30} values="AAAABBBB" /><Bracket x1={16} x2={130} y={62} /><Bracket x1={136} x2={250} y={62} /><Cells x={42} y={74} w={34} values={['A', '4']} color={tone.model} /><Cells x={162} y={74} w={34} values={['B', '4']} color={tone.model} /><Tick x={300} y={88} size={9} />
    <Mark x={14} y={140} anchor="start">no runs: 8 bytes become 16</Mark><Letters x={14} y={150} w={30} values="ABABABAB" />{Array.from({ length: 8 }, (_, k) => <g key={k}><path d={`M${28 + 30 * k} 178L${26 + 46 * k} 190`} stroke={c.muted} strokeWidth="1.4" /><Cells x={8 + 48 * k} y={192} w={23} values={[k % 2 ? 'B' : 'A', '1']} color={tone.error} /></g>)}</>;
}

function RiceSplit() {
  return <><Mark x={14} y={22} anchor="start">a run of 13, counted in fours</Mark>{Array.from({ length: 13 }, (_, k) => <rect key={k} x={16 + 26 * k + 10 * Math.floor(k / 4)} y="34" width="22" height="22" rx="3" fill={k < 12 ? tone.model : tone.decoded} fillOpacity=".35" stroke={k < 12 ? tone.model : tone.decoded} strokeWidth="1.6" />)}{[0, 1, 2].map(k => <g key={k}><Bracket x1={16 + 114 * k} x2={116 + 114 * k} y={62} color={tone.model} /><Label x={66 + 114 * k} y={88} size={15} mono tone={tone.model}>1</Label></g>)}
    <Label x={371} y={88} size={13} mono tone={tone.decoded}>1 left</Label><Cells x={86} y={112} w={30} h={30} values={['1', '1', '1']} color={tone.model} strong /><Cells x={176} y={112} w={30} h={30} values={['0']} color={c.muted} /><Cells x={206} y={112} w={30} h={30} values={['0', '1']} color={tone.decoded} strong /><Mark x={130} y={164} color={tone.model}>3 fours</Mark><Mark x={191} y={164}>end</Mark><Mark x={250} y={164} color={tone.decoded}>1 left, in 2 bits</Mark></>;
}

function CopyBack() {
  const x = k => 36 + 41 * k;
  return <><Letters x={22} y={86} w={41} h={34} values="ABCDABCD" /><rect x="184" y="82" width="169" height="42" rx="5" fill="none" stroke={tone.decoded} strokeWidth="2.4" strokeDasharray="6 4" />{[0, 1, 2, 3].map(k => <g key={k}><path d={`M${x(k) + 5} 82C${x(k) + 40} ${32} ${x(k) + 124} ${32} ${x(k + 4) + 5} 74`} fill="none" stroke={tone.model} strokeWidth="2" /><path d={`M${x(k + 4)} 69l5 8l5 -8`} fill="none" stroke={tone.model} strokeWidth="2.2" /></g>)}<Mark x={186} y={26} color={tone.model}>go back 4, copy 4</Mark><Mark x={100} y={146}>sent as four letters</Mark><Mark x={270} y={146} color={tone.decoded}>sent as one pair (4, 4)</Mark></>;
}

function TokensToBits() {
  return <><Mark x={14} y={36} anchor="start">bytes</Mark><Letters x={92} y={18} w={34} values="ABABABAB" /><Bracket x1={94} x2={122} y={50} /><Bracket x1={128} x2={156} y={50} /><Bracket x1={162} x2={360} y={50} />{[[108, 108], [142, 146], [261, 261]].map(([a, b]) => <path key={a} d={`M${a} 57L${b} 78`} stroke={c.muted} strokeWidth="1.8" />)}
    <Mark x={14} y={98} anchor="start">tokens</Mark><Letters x={92} y={80} w={34} values="AB" /><Cells x={196} y={80} w={132} values={['back 2, copy 6']} color={tone.model} /><path d="M108 108L112 136M142 108L160 136M261 108L262 136" stroke={c.muted} strokeWidth="1.8" />
    <Mark x={14} y={156} anchor="start">bits</Mark><Cells x={92} y={138} w={22} values={['0', '0']} color={c.primary} /><Cells x={140} y={138} w={22} values={['0', '1']} color={c.accent} /><Cells x={218} y={138} w={22} values={['1', '0', '1', '1']} color={tone.model} /><Note x={210} y={190}>common tokens get the shorter codes</Note></>;
}

function Residuals() {
  const values = [20, 22, 21, 23]; const residuals = [null, 2, -1, 2]; const x = k => 84 + 82 * k;
  return <><Mark x={12} y={24} anchor="start">recorded (°C)</Mark><path d="M44 122H386" stroke={tone.world} strokeWidth="1.6" />{values.map((v, k) => <g key={k}><rect x={x(k) - 18} y={122 - 3.8 * v} width="36" height={3.8 * v} fill={tone.original} fillOpacity=".28" stroke={tone.original} strokeWidth="1.8" />{k > 0 && <path d={`M${x(k - 1) + 18} ${122 - 3.8 * values[k - 1]}H${x(k) + 18}`} stroke={tone.model} strokeWidth="2.2" strokeDasharray="5 4" />}<Label x={x(k)} y={108} size={14} mono halo="none">{v}</Label></g>)}
    <Mark x={12} y={158} anchor="start">sent</Mark><path d="M44 192H386" stroke={tone.world} strokeWidth="1.6" />{residuals.map((v, k) => v === null ? <Cells key={k} x={x(k) - 18} y={166} w={38} values={['20']} color={tone.original} /> : <g key={k}><rect x={x(k) - 18} y={v > 0 ? 192 - 7.6 : 192} width="36" height={3.8 * Math.abs(v)} fill={tone.model} fillOpacity=".6" /><Label x={x(k)} y={v > 0 ? 176 : 214} size={14} mono tone={tone.model}>{signed(v)}</Label></g>)}<Note x={225} y={236}>dashed: the guess, which is the reading before</Note></>;
}

const [closed, open] = [true, false].map(flag => predictionLoop(warmingRecord, { step: 4, closed: flag }).rows.map((row, k) => [k, row.decoded / 10]));
const damaged = predictionLoop(warmingRecord, { damaged: 2 }).errors;
const restarted = predictionLoop(warmingRecord, { damaged: 2, restart: 4 }).errors;
function DriftingDecoder() {
  return <><FigurePlot x={48} y={34} w={330} h={170} xDomain={[0, 11]} yDomain={[20, 24.5]} xTicks={[0, 3, 6, 9, 11]} yTicks={[20, 21, 22, 23, 24]} xLabel="Reading" yLabel="Temperature (°C)">{(px, py) => <><Curve points={open} px={px} py={py} tone={tone.error} dash="6 4" />{open.map(([k, v]) => <circle key={k} cx={px(k)} cy={py(v)} r="3" fill={tone.error} />)}<Curve points={closed} px={px} py={py} tone={tone.decoded} />{warmingRecord.map((v, k) => <circle key={k} cx={px(k)} cy={py(v / 10)} r="4.6" fill={tone.original} />)}<Mark x={px(8)} y={py(23.6)} anchor="end" color={tone.error}>guesses from the original: drifts</Mark><Mark x={px(6)} y={py(20.75)} anchor="start" color={tone.decoded}>guesses from its</Mark><Mark x={px(6)} y={py(20.3)} anchor="start" color={tone.decoded}>own decoded copy</Mark></>}</FigurePlot><circle cx="136" cy="260" r="4.6" fill={tone.original} /><Mark x={146} y={264.5} anchor="start">recorded readings</Mark></>;
}

function Restarts() {
  const row = (y, name, errors, every) => <><Mark x={14} y={y} anchor="start">{name}</Mark>{errors.map((error, k) => <g key={k}><rect x={14 + 31 * k} y={y + 10} width="27" height="27" rx="3" fill={error ? tone.error : tone.exact} fillOpacity={error ? 0.4 : 0.22} stroke={error ? tone.error : tone.exact} strokeWidth="1.6" />{k === 2 ? <Cross x={27.5 + 31 * k} y={y + 23.5} size={6} /> : null}{(every ? k % every === 0 : k === 0) && <path d={`M${12 + 31 * k} ${y + 5}V${y + 42}`} stroke={tone.limit} strokeWidth="3.4" />}</g>)}</>;
  return <>{row(24, 'one start: everything after the damage is wrong', damaged)}{row(98, 'a fresh start every 4 readings', restarted, 4)}<path d="M22 168v16" stroke={tone.limit} strokeWidth="3.4" /><Mark x={32} y={181} anchor="start">fresh start</Mark><Cross x={134} y={176} size={6} /><Mark x={148} y={181} anchor="start">damaged</Mark><rect x="226" y="169" width="14" height="14" fill={tone.error} fillOpacity=".4" stroke={tone.error} /><Mark x={246} y={181} anchor="start">wrong value</Mark></>;
}

export default {
  'why-keep-a-smaller-copy': [250, TwoCopies], 'exact-or-close': [144, ExactOrClose],
  'sample-representation': [250, PixelBits], 'stored-ledger': [256, StoredLedger], 'two-kinds-of-pattern': [224, TwoPatterns],
  'surprise-curve': [240, Surprise], 'entropy-and-prefix-codes': [304, PrefixTree], 'merge-the-lightest': [262, MergeSteps], 'average-length': [222, AverageLength],
  'arithmetic-coding': [204, ShrinkingInterval], 'width-and-digits': [224, WidthAndDigits], 'where-to-stop': [228, WhereToStop],
  'runs-and-dictionaries': [230, Runs], 'rice-split': [178, RiceSplit], 'copy-back': [160, CopyBack], 'tokens-to-bits': [202, TokensToBits],
  'predictive-residuals': [248, Residuals], 'drifting-decoder': [276, DriftingDecoder], 'restart-points': [196, Restarts],
};
