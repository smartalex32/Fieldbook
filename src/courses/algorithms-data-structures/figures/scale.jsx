import React from 'react';
import { modelMemory } from '../labs/cost.js';
import { huffman, prefixTable } from '../labs/matching.js';
import { bloomPositions, bloomState } from '../labs/summaries.js';
import { Arrow, Bar, Brace, c, Knot, Label, Link, Mark, Note, Slot, Slots, tone, Wire } from './parts.jsx';

function StreamToSummary() {
  return <><Slots x={8} y={30} w={30} h={26} gap={4} items={[7, 2, 9, 4, 2, 7]} /><Mark x={110} y={18}>records keep arriving</Mark><Arrow x1={216} y1={43} x2={250} y2={43} color={tone.now} width={2.6} /><Slot x={256} y={24} w={128} h={38} mono={false} tone={tone.aid} strong>count 6, sum 31</Slot><Note x={320} y={82}>two numbers, always</Note>
    <Slots x={8} y={112} w={30} h={26} gap={4} items={[2, 2, 4, 7, 7, 9]} /><Arrow x1={216} y1={125} x2={250} y2={125} color={tone.now} width={2.6} />{[0, 1, 2].map(k => <Slot key={k} x={262 + k * 6} y={104 + k * 6} w={104} h={30} mono={false} tone={tone.data}>{k === 2 ? 'sorted batch' : ''}</Slot>)}<Note x={110} y={160}>memory full: sort, then save</Note><Note x={320} y={166}>every record kept</Note></>;
}

function NeighboursTravel() {
  const row = (y, near) => <g key={y}><Slots x={14} y={y} w={23} h={26} items={Array.from({ length: 16 }, (_, k) => ({ v: '', tone: near ? (k < 8 ? tone.done : tone.rest) : (k % 8 === 0 ? tone.now : tone.rest), strong: near ? k < 8 : k % 8 === 0 }))} />{[0, 1].map(k => <Brace key={k} x1={16 + k * 184} x2={196 + k * 184} y={y + 32} color={near && k ? tone.rest : tone.extra} />)}</g>;
  return <><Mark x={8} y={18} anchor="start">Eight neighbours: one block to fetch</Mark>{row(28, true)}<Mark x={8} y={98} anchor="start">Two values far apart: two blocks to fetch</Mark>{row(108, false)}<Note x={106} y={164}>one block of eight</Note><Note x={290} y={164}>one block of eight</Note></>;
}

function ErrorDirections() {
  const line = (y, name, from, to, note) => <g key={name}><Mark x={8} y={y - 4} anchor="start">{name}</Mark><Wire d={`M150 ${y}H384`} width={1.4} />{to > from ? <rect x={from} y={y - 9} width={to - from} height="18" fill={tone.extra} fillOpacity=".35" stroke={tone.extra} strokeWidth="1.6" /> : null}<circle cx="250" cy={y} r="5.5" fill={tone.done} /><Note x={8} y={y + 14} anchor="start">{note}</Note></g>;
  return <><Mark x={250} y={18} color={tone.done}>true count</Mark>{line(52, 'exact log', 250, 250, 'never wrong')}{line(104, 'small sketch', 250, 340, 'only too high')}{line(156, 'random sample', 200, 304, 'either way')}<Note x={267} y={190}>shaded: where the answer can land</Note></>;
}

const pattern = 'ABABC';
function KeepThePrefix() {
  const text = 'ABABABC';
  const letters = (y, word, dx, paint) => <Slots x={64 + dx * 42} y={y} w={42} items={[...word].map((v, k) => ({ v, ...paint(k) }))} />;
  const plain = { tone: tone.data };
  return <><Note x={8} y={48} anchor="start">text</Note>{letters(28, text, 0, k => k === 4 ? { tone: tone.now, strong: true } : plain)}<Note x={8} y={92} anchor="start">try 0</Note>{letters(72, pattern, 0, k => k === 4 ? { tone: tone.wrong, strong: true } : k >= 2 ? { tone: tone.aid, strong: true } : { tone: tone.done })}<Note x={8} y={154} anchor="start">try 2</Note>{letters(134, pattern, 2, k => k < 2 ? { tone: tone.aid, strong: true } : k === 2 ? { tone: tone.now, strong: true } : plain)}
    <Arrow x1={190} y1={104} x2={190} y2={130} color={tone.aid} width={2.4} /><Mark x={288} y={92} anchor="start" color={tone.wrong}>A is not C</Mark><Note x={200} y={190}>the matched AB moves along and is not read again</Note></>;
}

function PrefixTableFigure() {
  const table = prefixTable(pattern);
  return <><Note x={8} y={50} anchor="start">pattern</Note><Slots x={90} y={30} w={56} items={[...pattern].map((v, k) => ({ v, tone: k < 4 ? tone.aid : tone.data, strong: k === 2 || k === 3 || k < 2 }))} /><Note x={8} y={100} anchor="start">keep</Note><Slots x={90} y={80} w={56} items={table.map((v, k) => ({ v, tone: k === 3 ? tone.now : tone.rest, strong: k === 3 }))} /><Brace x1={90} x2={202} y={24} up /><Brace x1={202} x2={314} y={24} up /><Mark x={146} y={14} color={tone.aid}>AB starts it</Mark><Mark x={258} y={14} color={tone.aid}>AB ends it</Mark><Note x={200} y={138}>after ABAB, two letters are already in place</Note></>;
}

function RollingWindow() {
  const digits = [3, 1, 4, 1, 5];
  return <><Mark x={8} y={18} anchor="start">A window of three digits</Mark><Slots x={30} y={30} w={46} items={digits.map((v, k) => ({ v, tone: k === 0 ? tone.wrong : k === 3 ? tone.now : k < 3 ? tone.done : tone.rest, strong: k < 4 }))} /><Brace x1={30} x2={168} y={66} color={tone.wrong} /><Brace x1={76} x2={214} y={76} color={tone.now} /><Mark x={274} y={50} anchor="start" mono>314</Mark>
    <Mark x={274} y={80} anchor="start" color={tone.wrong}>take off 300</Mark><Mark x={274} y={106} anchor="start">shift: 14 × 10</Mark><Mark x={274} y={132} anchor="start" color={tone.now}>add 1</Mark><Mark x={274} y={158} anchor="start" mono>141</Mark><Note x={122} y={112}>3 leaves, 1 enters</Note><Note x={122} y={129}>the 14 is not read again</Note></>;
}

const code = huffman({ A: 5, B: 2, C: 1, D: 1 });
function ShortPaths() {
  const spots = { root: [96, 28], A: [160, 76], BCD: [70, 76], B: [28, 126], CD: [108, 126], C: [80, 176], D: [138, 176] };
  const line = (a, b, bit, side) => <Link key={a + b} from={spots[a]} to={spots[b]} plain label={bit} off={side} labelTone={tone.now} />;
  const node = (name, text, leaf) => <Knot key={name} x={spots[name][0]} y={spots[name][1]} tone={leaf ? tone.done : tone.aid} strong={leaf}>{text}</Knot>;
  const lengths = { A: 5, B: 2, C: 1, D: 1 };
  return <>{line('root', 'BCD', 0, 12)}{line('root', 'A', 1, -12)}{line('BCD', 'B', 0, 12)}{line('BCD', 'CD', 1, -12)}{line('CD', 'C', 0, 12)}{line('CD', 'D', 1, -12)}{node('root', 9)}{node('A', 'A', true)}{node('BCD', 4)}{node('B', 'B', true)}{node('CD', 2)}{node('C', 'C', true)}{node('D', 'D', true)}
    {Object.entries(lengths).map(([s, n], k) => <g key={s}><Mark x={206} y={50 + k * 30} anchor="start" mono>{s}</Mark><Mark x={228} y={50 + k * 30} anchor="start" mono color={tone.now}>{code.codes[s]}</Mark><Note x={272} y={50 + k * 30} anchor="start">{`${n} × ${code.codes[s].length} = ${n * code.codes[s].length} ${n * code.codes[s].length === 1 ? 'bit' : 'bits'}`}</Note></g>)}<Wire d="M206 154H370" /><Mark x={272} y={174} anchor="start">15 bits, not 18</Mark></>;
}

const size = 16;
const stored = ['e11', 'e14'];
function BitsSet() {
  const absent = ['e19', 'e23', 'e31', 'e40', 'e52'].find(key => !bloomState(stored, 2, size, key).maybe);
  const unlucky = Array.from({ length: 200 }, (_, k) => 'e' + (20 + k)).find(key => bloomState(stored, 2, size, key).maybe);
  const { bits } = bloomState(stored, 2, size, absent);
  const x = k => 8 + k * 24;
  const from = { [stored[0]]: [90, 22], [stored[1]]: [280, 22], [absent]: [100, 172], [unlucky]: [290, 172] };
  return <>{Object.entries(from).map(([key, [kx, ky]], k) => bloomPositions(key, 2, size).map((at, i) => <Arrow key={key + i} x1={kx} y1={k < 2 ? 38 : 156} x2={x(at) + 12} y2={k < 2 ? 78 : 112} color={k < 2 ? tone.aid : bits[at] ? tone.extra : tone.done} dashed={k < 2 ? undefined : '5 4'} />))}
    <Slots x={8} y={80} w={24} h={28} items={bits.map(v => ({ v, tone: v ? tone.aid : tone.rest, strong: Boolean(v) }))} />{Object.entries(from).map(([key, [kx, ky]], k) => <Slot key={key} x={kx - 24} y={ky - 14} w={48} h={28} tone={k < 2 ? tone.aid : tone.data} strong={k < 2}>{key}</Slot>)}
    <Note x={122} y={26} anchor="start">stored</Note><Note x={312} y={26} anchor="start">stored</Note><Mark x={100} y={204} color={tone.done}>finds a 0: never stored</Mark><Mark x={290} y={204} color={tone.extra}>only 1s: may be stored</Mark></>;
}

function SmallestRow() {
  // Every event adds its weight once to each row, so the rows have equal totals.
  const rows = [[12, 40, 35, 27, 34], [30, 18, 27, 51, 22], [28, 39, 29, 12, 40]];
  return <><Slot x={8} y={74} w={56} tone={tone.data} strong>e17</Slot>{rows.map((row, r) => <g key={r}><Arrow x1={68} y1={89} x2={97} y2={43 + r * 46} color={tone.now} /><Slots x={100} y={28 + r * 46} w={48} items={row.map((v, k) => k === [2, 3, 1][r] ? { v, tone: r === 0 ? tone.done : tone.now, strong: true } : { v, tone: tone.rest })} /><Note x={352} y={48 + r * 46} anchor="start">{`row ${r + 1}`}</Note></g>)}<Mark x={200} y={182}>true count is 35 or less: report 35</Mark></>;
}

function CheckTheLog() {
  return <><Slot x={8} y={34} w={70} mono={false}>new key</Slot><Arrow x1={80} y1={49} x2={112} y2={49} color={tone.now} /><Slot x={116} y={30} w={90} h={38} mono={false} tone={tone.aid} strong>filter</Slot><Arrow x1={208} y1={49} x2={262} y2={49} color={tone.done} /><Slot x={266} y={34} w={126} mono={false} tone={tone.done}>accept at once</Slot><Note x={234} y={36}>a zero</Note><Arrow x1={161} y1={70} x2={161} y2={106} color={tone.extra} /><Note x={174} y={92} anchor="start">all ones</Note><Slot x={106} y={110} w={110} h={38} mono={false} tone={tone.extra} strong>exact log</Slot><Arrow x1={218} y1={122} x2={262} y2={108} color={tone.done} /><Arrow x1={218} y1={136} x2={262} y2={150} color={tone.wrong} /><Slot x={266} y={92} w={126} mono={false} tone={tone.done}>new: accept</Slot><Slot x={266} y={136} w={126} mono={false} tone={tone.wrong}>repeat: drop</Slot></>;
}

function LineLoads() {
  const near = modelMemory(16, 'packed', 1, 'sequential');
  const far = modelMemory(16, 'packed', 1, 'strided');
  const strip = (y, order, title, fills) => <g key={title}><Mark x={8} y={y - 10} anchor="start">{title}</Mark><Slots x={14} y={y} w={23} h={26} items={Array.from({ length: 16 }, (_, k) => ({ v: order.indexOf(k) >= 0 && order.indexOf(k) < 4 ? order.indexOf(k) + 1 : '', tone: order.indexOf(k) < 4 ? tone.now : tone.rest, strong: order.indexOf(k) < 4 }))} />{[0, 1].map(k => <Brace key={k} x1={15 + k * 184} x2={197 + k * 184} y={y + 31} color={tone.extra} />)}<Mark x={200} y={y + 56}>{`${fills} blocks loaded for 16 values`}</Mark></g>;
  return <>{strip(32, Array.from({ length: 16 }, (_, k) => k), 'One after another', near.fills)}{strip(130, Array.from({ length: 16 }, (_, k) => (k % 2) * 8 + Math.floor(k / 2)), 'Jumping by eight, with room for one block', far.fills)}</>;
}

function MergePasses() {
  const row = (y, count, w, text, note) => <g key={y}>{Array.from({ length: count }, (_, k) => <rect key={k} x={10 + k * (w + 1.6)} y={y} width={w} height="26" rx="2" fill={tone.data} fillOpacity=".3" stroke={tone.data} strokeWidth="1.2" />)}<Mark x={10} y={y - 8} anchor="start">{text}</Mark><Note x={388} y={y - 8} anchor="end">{note}</Note></g>;
  return <>{row(28, 91, 2.55, '91 sorted runs', 'pass 1: up to 11 pages each')}{row(92, 10, 36.2, '10 longer runs', 'pass 2: ten runs at a time')}{row(156, 1, 376.4, '1 sorted file', 'pass 3: ten at once')}<Arrow x1={200} y1={58} x2={200} y2={76} color={tone.now} /><Arrow x1={200} y1={122} x2={200} y2={140} color={tone.now} /><Note x={200} y={206}>1000 pages, read and written in each of three passes</Note></>;
}

function BufferRoles() {
  return <><Mark x={200} y={16}>eleven page buffers in memory</Mark>{Array.from({ length: 10 }, (_, k) => <g key={k}><Slot x={10 + k * 30} y={28} w={26} h={36} tone={tone.data}>{''}</Slot><path d={`M${23 + k * 30} 66L${135 + k * 3.4} 98`} stroke={tone.rest} strokeWidth="1.4" /></g>)}<Slot x={344} y={28} w={44} h={36} tone={tone.done} strong /><Slot x={96} y={100} w={108} mono={false} tone={tone.now} strong>smallest head</Slot><path d="M206 115H366V72" fill="none" stroke={tone.done} strokeWidth="2.4" /><path d="M366 66l-5 9h10Z" fill={tone.done} /><Note x={10} y={156} anchor="start">ten hold the front of a run each</Note><Note x={318} y={136}>one collects output</Note></>;
}

function OracleCheck() {
  const rows = [['trusted slow sort', ['1D', '2C', '3A', '3B'], true], ['fast sort under test', ['1D', '2C', '3B', '3A'], false]];
  return <><Mark x={8} y={22} anchor="start">input</Mark><Slots x={164} y={6} w={52} items={['3A', '3B', '2C', '1D']} />{rows.map(([name, values, ok], k) => <g key={name}><Mark x={8} y={86 + k * 58} anchor="start">{name}</Mark><Slots x={164} y={66 + k * 58} w={52} items={values.map((v, i) => ({ v, tone: !ok && i > 1 ? tone.wrong : tone.done, strong: !ok && i > 1 }))} /></g>)}<Arrow x1={268} y1={40} x2={268} y2={62} color={tone.rest} /><Mark x={268} y={178} color={tone.wrong}>same keys, but the tie is reversed</Mark></>;
}

function MedianAndTail() {
  const times = [2, 6, 9, 7, 4, 3, 2, 1, 1, 0, 0, 1, 0, 1];
  const total = times.reduce((a, b) => a + b, 0);
  const at = share => { let sum = 0; return times.findIndex(v => (sum += v) >= share * total); };
  const x = k => 24 + k * 25;
  return <><Mark x={8} y={18} anchor="start">37 timed runs of the same job</Mark>{times.map((v, k) => v > 0 && <Bar key={k} x={x(k)} base={130} w={22} h={v * 9} color={k === at(0.5) ? tone.done : k === at(0.95) ? tone.extra : tone.data} opacity={k === at(0.5) || k === at(0.95) ? 0.7 : 0.25} />)}<Wire d="M18 130H380" />{times.map((_, k) => k % 3 === 0 && <Label key={k} x={x(k) + 11} y={150} size={13} mono tone={c.muted}>{10 + k}</Label>)}<Note x={200} y={172}>milliseconds</Note><Mark x={x(at(0.5)) + 38} y={62} anchor="start" color={tone.done}>{`median ${10 + at(0.5)}`}</Mark><Mark x={x(at(0.95)) + 11} y={106} color={tone.extra}>{`95% within ${10 + at(0.95)}`}</Mark></>;
}

function AddingTree() {
  const spot = (level, k) => [20 + (k + 0.5) * 2 ** level * 30, 146 - level * 38];
  const nodes = [0, 1, 2, 3].flatMap(level => Array.from({ length: 8 / 2 ** level }, (_, k) => ({ level, k })));
  return <>{nodes.filter(n => n.level).flatMap(({ level, k }) => [0, 1].map(side => <Link key={level + '-' + k + side} from={spot(level - 1, 2 * k + side)} to={spot(level, k)} r={10} r2={10} plain tone={k === 0 && side === 0 ? tone.now : c.axis} width={k === 0 && side === 0 ? 3 : 1.6} />))}{nodes.map(({ level, k }) => <Knot key={level + '-' + k} x={spot(level, k)[0]} y={spot(level, k)[1]} r={level ? 11 : 9} tone={level ? k === 0 ? tone.now : tone.data : tone.rest} strong={level > 0 && k === 0}>{level ? '+' : undefined}</Knot>)}<Mark x={262} y={60} anchor="start">work: 7 sums</Mark><Mark x={262} y={92} anchor="start" color={tone.now}>span: 3 in a row</Mark><Note x={262} y={112} anchor="start">more workers cannot</Note><Note x={262} y={129} anchor="start">shorten this chain</Note><Note x={140} y={180}>eight numbers, added in pairs</Note></>;
}

export default {
  'data-at-scale': [178, StreamToSummary],
  'neighbours-travel': [174, NeighboursTravel],
  'error-directions': [200, ErrorDirections],
  'matching-and-coding': [202, KeepThePrefix],
  'prefix-table': [148, PrefixTableFigure],
  'rolling-window': [170, RollingWindow],
  'short-paths': [200, ShortPaths],
  'stream-summaries': [214, BitsSet],
  'smallest-row': [192, SmallestRow],
  'check-the-log': [176, CheckTheLog],
  'memory-and-external-data': [198, LineLoads],
  'merge-passes': [216, MergePasses],
  'buffer-roles': [166, BufferRoles],
  'oracle-check': [188, OracleCheck],
  'median-and-tail': [182, MedianAndTail],
  'practice-and-performance': [190, AddingTree],
};
