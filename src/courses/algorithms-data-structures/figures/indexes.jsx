import React from 'react';
import { traceHeap } from '../labs/queues.js';
import { buildFenwick, buildSegments, fenwickBlock, prefixPath, querySegments, updatePath } from '../labs/ranges.js';
import { traceTrees } from '../labs/trees.js';
import { Arrow, Brace, c, Caret, Cross, heapSpots, Knot, Label, Link, Mark, Note, placeTree, Slot, Slots, tone, Wire } from './parts.jsx';

/** Binary tree from { key, left, right }, with colours by key. */
function Tree({ root, x = 20, w = 160, y = 26, row = 44, r = 15, marks = {} }) {
  const nodes = placeTree(root, { x, w, y, row });
  return <>{nodes.filter(node => node.parent !== null).map(node => { const up = nodes.find(({ key }) => key === node.parent); return <Link key={node.key} from={[up.x, up.y]} to={[node.x, node.y]} r={r} plain />; })}
    {nodes.map(node => <Knot key={node.key} x={node.x} y={node.y} r={r} tone={marks[node.key] ?? tone.data} strong={Boolean(marks[node.key])}>{node.key}</Knot>)}</>;
}

const readings = [12, 25, 31, 40, 58];
function FourQuestions() {
  const x = v => 30 + (v - 5) * 340 / 60;
  const row = (y, title, marked, extra) => <g key={title}><Mark x={8} y={y - 14} anchor="start">{title}</Mark><Wire d={`M20 ${y + 12}H384`} width={1.4} />{extra}{readings.map(v => <Knot key={v} x={x(v)} y={y + 12} r={13} tone={marked(v) ? tone.done : tone.rest} strong={marked(v)}>{v}</Knot>)}</g>;
  return <>{row(32, 'Is 40 stored?', v => v === 40)}{row(92, 'What comes next after 33?', v => v === 40, <Caret x={x(33)} y={94} down tone={tone.now} />)}{row(152, 'Which is the smallest?', v => v === 12)}{row(212, 'What lies from 20 up to 45?', v => v >= 20 && v < 45, <rect x={x(20)} y="207" width={x(45) - x(20)} height="34" rx="4" fill={tone.now} fillOpacity=".16" stroke={tone.now} strokeWidth="1.6" />)}</>;
}

function StoredHelp() {
  return <><Mark x={8} y={18} anchor="start">Daily counts</Mark><Slots x={132} y={4} w={50} items={[3, { v: 6, tone: tone.now, strong: true }, 4, 2]} /><Note x={344} y={24} anchor="start">was 1</Note>
    <Mark x={8} y={78} anchor="start">Running totals</Mark><Slots x={132} y={62} w={50} items={[{ v: 3, tone: tone.aid }, ...[9, 13, 15].map(v => ({ v, tone: tone.now, strong: true }))]} /><Note x={344} y={82} anchor="start">3 to fix</Note><Arrow x1={207} y1={38} x2={207} y2={58} color={tone.now} />
    <Mark x={8} y={138} anchor="start">Smallest count</Mark><Slot x={132} y={122} w={50} tone={tone.now} strong>2</Slot><Note x={192} y={142} anchor="start">was 1, so look again</Note><Note x={200} y={182}>a stored helper must be mended after each change</Note></>;
}

const chain = [10, 20, 30, 40, 50];
function ChainOrShallow() {
  return <><Mark x={96} y={18}>added in rising order</Mark><Tree root={traceTrees(chain, 'bst').at(-1).root} x={24} w={150} y={42} row={38} marks={{ 50: tone.now }} /><Mark x={302} y={18}>kept in balance</Mark><Tree root={traceTrees(chain, 'avl').at(-1).root} x={218} w={164} y={42} row={48} marks={{ 50: tone.now }} /><Note x={96} y={234}>5 looks to reach 50</Note><Note x={302} y={234}>3 looks to reach 50</Note></>;
}

function SuccessorMoves() {
  const before = { key: 30, left: { key: 20 }, right: { key: 50, left: { key: 40, right: { key: 45 } }, right: { key: 60 } } };
  const after = { key: 40, left: { key: 20 }, right: { key: 50, left: { key: 45 }, right: { key: 60 } } };
  return <><Mark x={96} y={18}>remove 30</Mark><Tree root={before} x={20} w={160} y={42} row={42} r={14} marks={{ 30: tone.wrong, 40: tone.now }} /><Arrow x1={184} y1={90} x2={207} y2={90} color={tone.rest} /><Mark x={304} y={18}>40 takes its place</Mark><Tree root={after} x={226} w={156} y={42} row={42} r={14} marks={{ 40: tone.now, 45: tone.aid }} /><Note x={200} y={204}>40 is the next larger key. Its child 45 moves up.</Note></>;
}

function OneRotation() {
  const [before, after] = [traceTrees([30, 20, 40, 10, 25], 'bst', 40).at(-1).root, traceTrees([30, 20, 40, 10, 25], 'avl', 40).at(-1).root];
  return <><Tree root={before} x={24} w={140} y={26} row={48} marks={{ 25: tone.now }} /><Arrow x1={182} y1={76} x2={216} y2={76} color={tone.now} width={2.6} /><Tree root={after} x={236} w={140} y={26} row={48} marks={{ 25: tone.now }} /><Note x={94} y={162}>left side too tall</Note><Note x={306} y={162}>20 on top</Note>
    <Mark x={200} y={190}>in order, both times: 10, 20, 25, 30</Mark></>;
}

function StraightenBend() {
  const trees = [{ key: 30, left: { key: 10, right: { key: 20 } } }, { key: 30, left: { key: 20, left: { key: 10 } } }, traceTrees([30, 10, 20], 'avl').at(-1).root];
  return <>{trees.map((root, k) => <g key={k}><Tree root={root} x={[20, 152, 298][k]} w={84} y={28} row={46} marks={{ 20: tone.now }} />{k < 2 && <Arrow x1={[114, 246][k]} y1={74} x2={[140, 274][k]} y2={74} color={tone.now} width={2.4} />}</g>)}<Note x={64} y={160}>a bend</Note><Note x={194} y={160}>turn left at 10</Note><Note x={340} y={160}>turn right at 30</Note></>;
}

function RedLinks() {
  const [red, black] = [tone.wrong, c.ink];
  return <><Mark x={96} y={18}>red–black tree</Mark><Link from={[120, 48]} to={[70, 88]} plain tone={red} width={4} /><Link from={[120, 48]} to={[166, 138]} plain tone={black} width={2} /><Link from={[70, 88]} to={[34, 138]} plain tone={black} width={2} /><Link from={[70, 88]} to={[104, 138]} plain tone={black} width={2} />
    {[[120, 48, 40], [70, 88, 20], [34, 138, 10], [104, 138, 30], [166, 138, 50]].map(([x, y, v]) => <Knot key={v} x={x} y={y}>{v}</Knot>)}<Mark x={66} y={58} color={red}>red</Mark>
    <Mark x={306} y={18}>the same keys, 2–3 tree</Mark><Slots x={268} y={48} w={38} items={[{ v: 20, tone: tone.wrong, strong: true }, { v: 40, tone: tone.wrong, strong: true }]} />{[[232, 10], [306, 30], [380, 50]].map(([x, v], k) => <g key={v}><Wire d={`M${268 + k * 38} 78L${x - 6 + (k === 0 ? 8 : k === 2 ? -4 : 6)} 124`} width={1.6} /><Slot x={x - 19 + (k === 2 ? -4 : 0)} y={124} w={34}>{v}</Slot></g>)}<Note x={200} y={184}>a red link glues two keys into one wider node</Note></>;
}

function WideNode() {
  return <><Slots x={104} y={24} w={64} h={34} items={[20, 40, 60]} />{['below 20', '20 to 40', '40 to 60', 'over 60'].map((text, k) => <g key={text}><Arrow x1={104 + k * 64} y1={58} x2={52 + k * 99} y2={108} color={k === 2 ? tone.now : tone.rest} width={k === 2 ? 2.8 : 1.6} /><Slot x={8 + k * 98} y={110} w={90} mono={false} tone={k === 2 ? tone.now : tone.rest} strong={k === 2}>{text}</Slot></g>)}<Mark x={52} y={46}>find 47</Mark><Note x={200} y={168}>one look at the top node rules out three of four ranges</Note></>;
}

function HeapTwice() {
  const heap = [2, 6, 4, 8];
  const spots = heapSpots(4, { x: 10, w: 190, y: 30, row: 52 });
  return <>{spots.slice(1).map((to, k) => <Link key={k} from={spots[Math.floor(k / 2)]} to={to} plain />)}{heap.map((v, i) => <g key={v}><Knot x={spots[i][0]} y={spots[i][1]} tone={i === 0 ? tone.now : tone.data} strong={i === 0}>{v}</Knot><Label x={spots[i][0] + 25} y={spots[i][1] - 6} size={13} mono tone={c.muted}>{i}</Label></g>)}
    <Slots x={226} y={40} w={40} indices items={heap.map((v, i) => ({ v, tone: i === 0 ? tone.now : tone.data, strong: i === 0 }))} /><Mark x={306} y={24}>the same heap in slots</Mark><Mark x={306} y={114}>slot 1 has children</Mark><Mark x={306} y={132}>2 × 1 + 1 = 3 and 4</Mark><Note x={306} y={150}>slot 4 is not in use</Note></>;
}

function SiftDown() {
  const steps = traceHeap([2, 6, 4, 8], 1);
  const states = [{ heap: [2, 6, 4, 8] }, ...steps.slice(-2)];
  return states.map(({ heap }, k) => { const spots = heapSpots(heap.length, { x: 6 + k * 132, w: 124, y: 46, row: 50 }); return <g key={k}><Mark x={68 + k * 132} y={18}>{['take 2', '8 fills the gap', '8 sinks below 4'][k]}</Mark>{spots.slice(1).map((to, i) => <Link key={i} from={spots[Math.floor(i / 2)]} to={to} plain r={14} />)}{heap.map((v, i) => <Knot key={v} x={spots[i][0]} y={spots[i][1]} r={14} tone={k === 0 && v === 2 ? tone.done : v === 8 && k ? tone.now : tone.data} strong={(k === 0 && v === 2) || (v === 8 && k > 0)}>{v}</Knot>)}</g>; });
}

function HeapSorted() {
  const rows = [[[8, 6, 4, 2], 4], [[6, 2, 4, 8], 3], [[4, 2, 6, 8], 2], [[2, 4, 6, 8], 0]];
  return <>{rows.map(([values, live], k) => <g key={k}><Slots x={96} y={26 + k * 40} w={46} items={values.map((v, i) => ({ v, tone: i < live ? tone.data : tone.done, strong: i >= live }))} /><Note x={298} y={46 + k * 40} anchor="start">{k === 0 ? 'largest on top' : k === 3 ? 'sorted' : `${4 - live} in place`}</Note></g>)}<Note x={8} y={46} anchor="start">max-heap</Note><Mark x={8} y={18} anchor="start" color={tone.data}>still a heap</Mark><Mark x={296} y={18} anchor="start" color={tone.done}>final place</Mark></>;
}

function SharedLetters() {
  const letters = [...'airport'];
  const spot = k => [28 + k * 49, k % 2 ? 96 : 60];
  return <>{letters.map((letter, k) => <Link key={k} from={k ? spot(k) : [28, 60]} to={spot(k + 1)} label={letter} off={k % 2 ? -13 : -13} />)}{Array.from({ length: 8 }, (_, k) => { const [x, y] = spot(k); const end = k === 3 || k === 7; return <g key={k}><Knot x={x} y={y} r={13} tone={end ? tone.done : tone.data} strong={end}>{''}</Knot>{end && <circle cx={x} cy={y} r="7" fill="none" stroke={tone.done} strokeWidth="2" />}</g>; })}
    <Mark x={spot(3)[0]} y={132} color={tone.done}>air</Mark><Mark x={spot(7)[0] - 4} y={132} color={tone.done}>airport</Mark><Note x={200} y={24}>one step for each letter</Note><Note x={200} y={160}>double ring: a whole word ends here</Note></>;
}

function GroupsMerge() {
  const node = (x, y, v, t = tone.data, strong = false) => <Knot key={v + x} x={x} y={y} tone={t} strong={strong}>{v}</Knot>;
  return <><Mark x={74} y={18}>two groups</Mark><Link from={[30, 122]} to={[30, 64]} /><Link from={[118, 122]} to={[118, 64]} />{node(30, 64, 'A', tone.aid, true)}{node(30, 122, 'B')}{node(118, 64, 'C', tone.aid, true)}{node(118, 122, 'D')}<Arrow x1={152} y1={92} x2={182} y2={92} color={tone.rest} />
    <Mark x={232} y={18}>union(B, C)</Mark><Link from={[210, 122]} to={[224, 64]} /><Link from={[258, 106]} to={[224, 64]} tone={tone.now} width={2.6} /><Link from={[258, 162]} to={[258, 106]} />{node(224, 64, 'A', tone.aid, true)}{node(206, 122, 'B')}{node(258, 106, 'C')}{node(258, 162, 'D')}
    <Mark x={344} y={18}>find(D)</Mark><Link from={[312, 122]} to={[342, 64]} /><Link from={[344, 122]} to={[342, 64]} /><Link from={[376, 122]} to={[342, 64]} tone={tone.now} width={2.6} />{node(342, 64, 'A', tone.aid, true)}{node(308, 122, 'B')}{node(344, 122, 'C')}{node(380, 122, 'D', tone.now, true)}<Note x={344} y={158}>D now points</Note><Note x={344} y={175}>straight at A</Note></>;
}

const days = [3, 1, 4, 2];
function PrefixCancel() {
  const totals = days.reduce((all, v) => [...all, all.at(-1) + v], [0]);
  return <><Mark x={8} y={48} anchor="start">counts</Mark><Slots x={104} y={28} w={54} items={days.map((v, k) => ({ v, tone: k ? tone.done : tone.rest, strong: k > 0 }))} />{totals.map((v, k) => <g key={k}><path d={`M${104 + k * 54} 60V82`} stroke={tone.rest} strokeWidth="1.4" /><Slot x={84 + k * 54} y={84} w={40} tone={k === 1 || k === 4 ? tone.aid : tone.rest} strong={k === 1 || k === 4}>{v}</Slot></g>)}<Mark x={8} y={104} anchor="start">totals</Mark>
    <Mark x={234} y={148}>10 − 3 = 7</Mark><path d="M320 118V142H290M158 118V142H180" fill="none" stroke={tone.aid} strokeWidth="1.8" /><Note x={234} y={176}>everything so far, minus what came before</Note><Brace x1={158} x2={320} y={22} up color={tone.done} /></>;
}

function DisjointBlocks() {
  const parts = [[1, 2], [2, 4], [4, 6], [6, 7]];
  return <><Slots x={20} y={96} w={45} indices items={Array.from({ length: 8 }, (_, k) => ({ v: '', tone: k > 0 && k < 7 ? tone.done : tone.rest, strong: k > 0 && k < 7, dash: k === 0 || k === 7 }))} />{parts.map(([l, r]) => <g key={l}><rect x={20 + l * 45 + 2} y="50" width={(r - l) * 45 - 4} height="30" rx="4" fill={tone.aid} fillOpacity=".22" stroke={tone.aid} strokeWidth="1.8" /><Label x={20 + (l + r) * 22.5} y={70} size={13} mono halo="none">{r - l === 1 ? '1' : '2'}</Label></g>)}<Mark x={200} y={34}>four stored blocks cover slots 1 to 6</Mark><Note x={200} y={164}>each wanted slot is counted exactly once</Note></>;
}

const six = [3, 1, 4, 2, 5, 0];
function FenwickBlocks({ path, colour, title, note }) {
  const tree = buildFenwick(six);
  const w = 56;
  return <><Mark x={8} y={18} anchor="start">{title}</Mark>{[1, 2, 3, 4, 5, 6].map(i => { const [from, to] = fenwickBlock(i); const level = Math.log2(to - from + 1); const lit = path.includes(i); return <g key={i}><rect x={32 + (from - 1) * w + 2} y={104 - level * 36} width={(to - from + 1) * w - 4} height="28" rx="4" fill={lit ? colour : tone.aid} fillOpacity={lit ? 0.34 : 0.08} stroke={lit ? colour : tone.aid} strokeWidth={lit ? 2.4 : 1.3} /><Label x={32 + to * w - w / 2} y={123 - level * 36} size={13} mono halo="none">{tree[i]}</Label></g>; })}
    <Slots x={32} y={144} w={w} items={six} indices first={1} /><Note x={200} y={214}>{note}</Note></>;
}
const FenwickQuery = () => <FenwickBlocks path={prefixPath(6)} colour={tone.done} title="Total of the first six: 5 + 10 = 15" note="block 6 covers entries 5 and 6, block 4 covers 1 to 4" />;
const FenwickUpdate = () => <FenwickBlocks path={updatePath(3, 6)} colour={tone.now} title="Entry 3 changes: mend blocks 3 and 4" note="only the blocks above entry 3 contain it" />;

function SegmentQuery() {
  const values = [3, 1, 4, 2, 5, 0, 2, 6];
  const nodes = buildSegments(values);
  const { used, visited } = querySegments(nodes, 1, 7);
  return <><Mark x={8} y={18} anchor="start">Smallest value in slots 1 to 6</Mark>{nodes.map(({ from, to, depth }) => { const lit = used.some(node => node.from === from && node.to === to); const seen = visited.some(node => node.from === from && node.to === to); return <Slot key={from + '-' + to} x={16 + from * 46 + 2} y={30 + depth * 38} w={(to - from) * 46 - 4} h={28} tone={lit ? tone.done : seen ? tone.now : tone.rest} strong={lit}>{Math.min(...values.slice(from, to))}</Slot>; })}
    {values.map((_, k) => <Label key={k} x={39 + k * 46} y={190} size={13} mono tone={c.muted}>{k}</Label>)}<Mark x={200} y={214}>min(1, 2, 0, 2) = 0, from four blocks</Mark></>;
}

function HiddenMinimum() {
  const values = [1, 6, 4, 8];
  return <><Mark x={8} y={48} anchor="start">values</Mark><Slots x={112} y={28} w={54} items={values.map((v, k) => ({ v, tone: k >= 1 ? tone.now : tone.rest, strong: k >= 1 }))} /><Mark x={8} y={98} anchor="start">smallest</Mark><Mark x={8} y={115} anchor="start">so far</Mark><Slots x={112} y={84} w={54} items={[1, 1, 1, 1].map(v => ({ v, tone: tone.aid }))} /><Cross x={350} y={99} /><Note x={220} y={144}>the first 1 hides that slots 1 to 3 hold 4 at least</Note></>;
}

export default {
  'from-keys-to-queries': [250, FourQuestions],
  'stored-help': [194, StoredHelp],
  'chain-or-shallow': [246, ChainOrShallow],
  'successor-moves': [218, SuccessorMoves],
  'balanced-search-trees': [202, OneRotation],
  'straighten-bend': [172, StraightenBend],
  'red-links': [196, RedLinks],
  'wide-node': [180, WideNode],
  'heaps-tries-and-dsu': [170, HeapTwice],
  'sift-down': [170, SiftDown],
  'heap-sorted': [190, HeapSorted],
  'shared-letters': [172, SharedLetters],
  'groups-merge': [190, GroupsMerge],
  'prefix-and-intervals': [188, PrefixCancel],
  'disjoint-blocks': [176, DisjointBlocks],
  'range-indexes': [226, FenwickQuery],
  'fenwick-update': [226, FenwickUpdate],
  'segment-query': [226, SegmentQuery],
  'hidden-minimum': [156, HiddenMinimum],
};
