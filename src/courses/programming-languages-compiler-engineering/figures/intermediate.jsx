import React from 'react';
import { formatInstruction } from '../calx/ir.js';
import { buildIR, lowered } from '../calx/pipeline.js';
import { presets } from '../calx/presets.js';
import { Arrow, Block, c, Chips, Code, Cross, Label, loop, Mark, Note, parsed, Path, Slot, Tick, tone, Tree, treeData } from './parts.jsx';

const linesOf = block => [...block.instrs, block.term].map(formatInstruction);
const loopBlocks = lowered(loop.source, loop.inputs).module.functions[0].blocks.map(linesOf);
const loopSsa = buildIR(loop.source, loop.inputs).ssa.functions[0].blocks.map(linesOf);
const absBlocks = buildIR(presets['abs-branch'].source, ['x']).ssa.functions[0].blocks.map(linesOf);

function OrderWrittenOut() {
  return <>
    <Tree root={treeData(parsed('let s: int = 0; let i: int = 0; s = s + i * 2;').body[2])} x={2} y={26} w={180} level={48} />
    <Arrow x1={180} y1={96} x2={212} y2={96} color={c.axis} width={2.4} /><Block x={218} y={50} w={174} name="one step on each line" lines={['t1 = mul i, 2', 's = add s, t1']} row={24} />
    <Note x={304} y={146}>t1 names the result</Note><Note x={304} y={163}>in the middle</Note>
  </>;
}

function SmallGraph() {
  return <>
    <Slot x={120} y={10} w={110} h={32} tone={tone.a} mono={false}>set s and i</Slot><Arrow x1={175} y1={42} x2={175} y2={62} color={c.axis} />
    <Slot x={120} y={64} w={110} h={32} tone={tone.b} strong mono={false}>is i ≤ n?</Slot><Path points={[[150, 96], [150, 128]]} color={tone.good} /><Mark x={142} y={117} anchor="end">yes</Mark><Slot x={70} y={130} w={110} h={32} tone={tone.a} mono={false}>add, step on</Slot>
    <Path points={[[68, 146], [40, 146], [40, 80], [118, 80]]} color={tone.hold} width={2.4} /><Path points={[[210, 96], [210, 112], [280, 112], [280, 128]]} color={c.axis} /><Mark x={240} y={106}>no</Mark><Slot x={225} y={130} w={110} h={32} tone={tone.a} mono={false}>return s</Slot><Mark x={34} y={64} anchor="start" color={tone.hold}>again</Mark>
  </>;
}

function OneShape() {
  const jobs = ['find repeated work', 'find unused values', 'move work out of loops'];
  return <><Block x={8} y={42} w={132} name="one small form" lines={['t1 = mul 3, 4', 'a = add 2, t1']} row={24} />{jobs.map((name, k) => <g key={name}><Arrow x1={142} y1={78} x2={194} y2={31 + k * 46} color={c.axis} /><Slot x={196} y={14 + k * 46} w={190} h={34} tone={tone.b} mono={false}>{name}</Slot></g>)}<Note x={200} y={172}>every job reads and writes the same few kinds of line</Note></>;
}

/** Sum loop with real instructions. `lines` holds the text of its four blocks. */
export function LoopGraph({ lines, marks = [], w = 188 }) {
  const y = [8, 0, 0, 0]; const h = lines.map(list => 26 + list.length * 18); y[1] = y[0] + h[0] + 24; y[2] = y[1] + h[1] + 24; y[3] = y[2] + h[2] + 24; const x = 96;
  return <>
    <Path points={[[x + 60, y[0] + h[0]], [x + 60, y[1]]]} /><Path points={[[x + 60, y[1] + h[1]], [x + 60, y[2]]]} color={tone.good} /><Mark x={x + 70} y={y[2] - 8} anchor="start">true</Mark>
    <Path points={[[x + w, y[1] + h[1] - 12], [x + w + 26, y[1] + h[1] - 12], [x + w + 26, y[3] + 14], [x + w, y[3] + 14]]} color={tone.b} /><Mark x={x + w + 32} y={(y[1] + h[1] + y[3]) / 2 + 4} anchor="start">false</Mark>
    <Path points={[[x, y[2] + 20], [x - 28, y[2] + 20], [x - 28, y[1] + 14], [x, y[1] + 14]]} color={tone.hold} width={2.6} /><Mark x={x - 34} y={(y[1] + y[2]) / 2 + 6} anchor="end" color={tone.hold}>back</Mark>
    {lines.map((list, k) => <Block key={k} x={x} y={y[k]} w={w} name={`B${k}`} lines={list.map(v => marks.some(m => v.includes(m)) ? { v, tone: tone.hold } : v)} color={k === 1 ? tone.b : tone.a} />)}
  </>;
}
const graphHeight = lines => 8 + lines.reduce((sum, list) => sum + 26 + list.length * 18, 0) + 72 + 6;

function ThreePlaces() {
  const row = (y, dst, op, a, b) => <g>{[[56, 58, dst, tone.good], [148, 58, op, tone.b], [222, 46, a, tone.a], [282, 46, b, tone.a]].map(([x, w, v, color]) => <Slot key={x} x={x} y={y} w={w} h={30} tone={color} strong={color === tone.good}>{v}</Slot>)}<Mark x={131} y={y + 20}>=</Mark></g>;
  return <><Mark x={85} y={18}>result</Mark><Mark x={177} y={18}>operation</Mark><Mark x={275} y={18}>two operands</Mark>{row(28, 't1', 'mul', '3', '4')}{row(72, 'a', 'add', '2', 't1')}<Path points={[[85, 60], [85, 65], [305, 65], [305, 70]]} color={tone.good} /><Note x={200} y={128}>2 + 3 * 4, one operation at a time</Note></>;
}

function AndBranches() {
  return <>
    <Block x={118} y={8} w={164} name="work out a" lines={['r = a', 'branch r, B1, B2']} color={tone.b} /><Path points={[[160, 70], [160, 84], [90, 84], [90, 100]]} color={tone.good} /><Mark x={108} y={78} anchor="end">true</Mark>
    <Block x={18} y={100} w={144} name="B1: work out b" lines={['r = b', 'jump B2']} /><Path points={[[240, 70], [240, 84], [310, 84], [310, 180], [262, 180]]} color={tone.b} /><Mark x={292} y={78} anchor="start">false</Mark><Path points={[[90, 162], [90, 180], [138, 180]]} />
    <Slot x={140} y={164} w={120} h={32} tone={tone.good}>B2: use r</Slot><Note x={318} y={130} anchor="start">b is not</Note><Note x={318} y={147} anchor="start">looked at</Note>
  </>;
}

function BothRoutes() {
  const box = (x, y, name, color, strong) => <Slot x={x - 46} y={y} w={92} h={32} tone={color} strong={strong} mono={false}>{name}</Slot>;
  return <>
    <Path points={[[190, 44], [110, 78]]} color={tone.a} width={3} /><Path points={[[110, 112], [186, 146]]} color={tone.a} width={3} /><Path points={[[210, 44], [290, 78]]} color={tone.b} width={3} dash="6 4" /><Path points={[[290, 112], [214, 146]]} color={tone.b} width={3} dash="6 4" />
    {box(200, 12, 'entry', tone.good, true)}{box(110, 80, 'then', tone.rest)}{box(290, 80, 'else', tone.rest)}{box(200, 148, 'join', tone.hold, true)}
    <Mark x={256} y={26} anchor="start" color={tone.good}>on both routes:</Mark><Mark x={256} y={43} anchor="start" color={tone.good}>dominates join</Mark><Note x={8} y={136} anchor="start">on one route only</Note><Note x={392} y={136} anchor="end">on one route only</Note>
  </>;
}

function DominatorTree() {
  const at = { B0: [70, 28], B1: [70, 84], B2: [30, 140], B3: [112, 140] };
  const node = ([x, y], name, color = tone.a) => <Slot key={name} x={x - 21} y={y - 15} w={42} h={30} tone={color} strong={color !== tone.a}>{name}</Slot>;
  const shift = ([x, y]) => [x + 210, y];
  return <>
    <Mark x={76} y={186}>what can run next</Mark><Path points={[[70, 43], [70, 69]]} /><Path points={[[58, 99], [36, 125]]} /><Path points={[[82, 99], [106, 125]]} /><Path points={[[18, 125], [18, 84], [49, 84]]} color={tone.hold} />{Object.entries(at).map(([name, p]) => node(p, name))}
    <Mark x={290} y={186}>closest block that must run first</Mark>{[['B0', 'B1'], ['B1', 'B2'], ['B1', 'B3']].map(([a, b]) => { const [p, q] = [shift(at[a]), shift(at[b])]; return <path key={b} d={`M${p[0]} ${p[1] + 15}L${q[0]} ${q[1] - 15}`} stroke={tone.good} strokeWidth="2.6" />; })}{Object.entries(at).map(([name, p]) => node(shift(p), name, tone.good))}<Arrow x1={158} y1={84} x2={204} y2={84} color={c.axis} />
  </>;
}

function WhereItEnds() {
  return <>
    <rect x={36} y={66} width="130" height="60" rx="12" fill={tone.a} fillOpacity=".1" stroke={tone.a} strokeWidth="2" strokeDasharray="5 3" /><Mark x={101} y={60}>then rules here</Mark><rect x={234} y={66} width="130" height="60" rx="12" fill={tone.b} fillOpacity=".1" stroke={tone.b} strokeWidth="2" strokeDasharray="5 3" /><Mark x={299} y={60}>else rules here</Mark>
    <Path points={[[190, 40], [130, 78]]} /><Path points={[[210, 40], [270, 78]]} /><Path points={[[112, 112], [176, 150]]} color={tone.a} width={2.6} /><Path points={[[288, 112], [224, 150]]} color={tone.b} width={2.6} />
    <Slot x={160} y={10} w={80} h={30} tone={tone.rest} mono={false}>entry</Slot><Slot x={66} y={80} w={70} h={32} tone={tone.a} mono={false}>then</Slot><Slot x={264} y={80} w={70} h={32} tone={tone.b} mono={false}>else</Slot><Slot x={154} y={152} w={92} h={34} tone={tone.hold} strong mono={false}>join</Slot><Mark x={254} y={174} anchor="start" color={tone.hold}>frontier of both</Mark>
  </>;
}

function ChooseByRoute() {
  return <>
    <Block x={120} y={6} w={160} name="B0" lines={absBlocks[0].slice(0, 2)} color={tone.b} /><Path points={[[150, 68], [86, 90]]} color={tone.a} width={2.6} /><Path points={[[250, 68], [314, 90]]} color={tone.b} width={2.6} />
    <Block x={14} y={92} w={150} name="B1, x is negative" lines={[{ v: absBlocks[1][0], tone: tone.a }]} /><Block x={236} y={92} w={150} name="B2, x is not" lines={[{ v: absBlocks[2][0], tone: tone.b }]} color={tone.b} />
    <Path points={[[88, 136], [150, 164]]} color={tone.a} width={2.6} /><Path points={[[312, 136], [250, 164]]} color={tone.b} width={2.6} /><Block x={92} y={166} w={216} name="B3" lines={[{ v: absBlocks[3][0], tone: tone.hold }, absBlocks[3][1]]} color={tone.hold} strong />
  </>;
}

function NewNameEachTime() {
  return <><Mark x={96} y={18}>one name, three values</Mark><Code x={16} y={28} w={160} lines={['r = 0', 'r = 0 - x', 'r = x']} row={30} /><Arrow x1={184} y1={78} x2={214} y2={78} color={c.axis} width={2.4} /><Mark x={304} y={18}>three names</Mark><Code x={224} y={28} w={160} lines={[{ text: 'r1 = 0', tone: tone.rest }, { text: 'r2 = 0 - x', tone: tone.a }, { text: 'r3 = x', tone: tone.b }]} row={30} /><Note x={200} y={154}>a name now stands for one value, wherever it is read</Note></>;
}

function LoopHeaderPhis() { return <LoopGraph lines={loopSsa} marks={['phi']} w={214} />; }

function OneLlvmLine() {
  const items = [{ v: '%t1', tone: tone.a }, { v: '=', tone: tone.rest }, { v: 'icmp slt', tone: tone.b }, { v: 'i32', tone: tone.good }, { v: '%x,', tone: tone.a }, { v: '0', tone: tone.a }];
  const words = [[36, 'the result', 26], [124, 'compare, signed', 104], [184, 'on 32-bit integers', 26], [240, 'the operands', 104]];
  return <><Chips x={18} y={48} h={32} items={items} />{words.map(([x, text, y]) => <g key={text}><path d={y < 48 ? `M${x} 32V46` : `M${x} 82V${y - 14}`} stroke={c.axis} strokeWidth="1.8" /><Mark x={text === 'the result' ? 14 : x} y={y} anchor={text === 'the result' ? 'start' : 'middle'}>{text}</Mark></g>)}<Note x={200} y={136}>the result has type i1: a single bit, true or false</Note></>;
}

function ValueAndBlock() {
  return <>
    <Slot x={24} y={14} w={130} h={34} tone={tone.a}>B1: %r2</Slot><Slot x={246} y={14} w={130} h={34} tone={tone.b}>B2: %x</Slot><Path points={[[89, 48], [142, 88]]} color={tone.a} width={2.6} /><Path points={[[311, 48], [300, 88]]} color={tone.b} width={2.6} />
    <Label x={12} y={108} anchor="start" size={13} mono>%r4 = phi</Label><Slot x={98} y={90} w={120} h={32} tone={tone.a} strong>[ %r2, %B1 ]</Slot><Slot x={244} y={90} w={120} h={32} tone={tone.b} strong>[ %x, %B2 ]</Slot><Label x={231} y={112} size={14} mono>,</Label><Note x={200} y={146}>each pair: a value, and the block it comes from</Note>
  </>;
}

function ThreeWaysOut() {
  const row = (y, words, end, color, ok) => <g><Slot x={8} y={y} w={164} h={32} tone={tone.a}>{words}</Slot><Arrow x1={174} y1={y + 16} x2={216} y2={y + 16} color={color} /><Slot x={218} y={y} w={150} h={32} tone={color} strong mono={false}>{end}</Slot>{ok ? <Tick x={384} y={y + 16} /> : <Cross x={384} y={y + 16} />}</g>;
  return <><Mark x={90} y={16}>a / b</Mark><Mark x={292} y={16}>what the check must do</Mark>{row(26, '10 / 2', 'divide: 5', tone.good, true)}{row(66, '10 / 0', 'trap', tone.bad)}{row(106, 'smallest / −1', 'trap', tone.bad)}<Note x={200} y={162}>without checks, LLVM may assume the last two never happen</Note></>;
}

export default {
  'why-an-ir': [184, OrderWrittenOut], 'small-graph': [172, SmallGraph], 'one-shape': [182, OneShape],
  'three-address-code': [graphHeight(loopBlocks), () => <LoopGraph lines={loopBlocks} />], 'three-places': [138, ThreePlaces], 'and-branches': [204, AndBranches],
  dominance: [190, BothRoutes], 'dominator-tree': [196, DominatorTree], 'where-it-ends': [194, WhereItEnds],
  'static-single-assignment': [236, ChooseByRoute], 'new-name-each-time': [164, NewNameEachTime], 'loop-header-phis': [graphHeight(loopSsa), LoopHeaderPhis],
  'llvm-ir': [146, OneLlvmLine], 'value-and-block': [156, ValueAndBlock], 'three-ways-out': [172, ThreeWaysOut],
};
