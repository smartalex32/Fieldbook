import React, { useState } from 'react';
import { traceHeap } from './queues.js';
import { buildFenwick, buildSegments, fenwickBlock, prefixPath, querySegments, updatePath } from './ranges.js';
import { c, heapSpots, Knot, Label, Link, Mark, Note, placeTree, Segmented, Select, Slider, Slots, StepLab, tone, useSteps } from './StepLab.jsx';
import { traceTrees, treeFixtures } from './trees.js';

const keysOf = root => root ? [...keysOf(root.left), root.key, ...keysOf(root.right)] : [];

export function TreeLab() {
  const [strategy, setStrategy] = useState('avl');
  const [fixture, setFixture] = useState('deletion');
  const [deleted, setDeleted] = useState('40');
  const { at, setIndex } = useSteps(5);
  const keys = treeFixtures[fixture];
  const steps = traceTrees(keys, strategy, deleted === 'none' ? null : Number(deleted), true);
  const index = at(steps);
  const { root } = steps[index];
  const before = new Map(placeTree(steps[Math.max(0, index - 1)].root).map(n => [n.key, n.parent]));
  const all = keysOf(root);
  const levels = root?.height ?? 0;
  const text = steps[index].message.replace(' if present', '');
  return <StepLab inset={0.04} title={strategy === 'avl' ? 'AVL tree' : 'Plain binary search tree'} status={`${levels} ${levels === 1 ? 'level' : 'levels'}`} height={336} steps={steps.map((step, k) => k === index ? { message: text } : step)} index={index} onStep={setIndex}
    label={`Search tree with ${levels} level${levels === 1 ? '' : 's'}. ${placeTree(root).map(n => n.parent === null ? `${n.key} is the root` : `${n.key} is below ${n.parent}`).join(', ') || 'It is empty'}`}
    draw={w => {
      const nodes = placeTree(root, { x: 24, w: w - 48, y: 24, row: 44 });
      const cell = all.length > 1 ? (w - 48) / (all.length - 1) : 0;
      return <>
        {!root && <Note x={w / 2} y={120}>the tree is empty</Note>}
        {nodes.map(n => { const p = nodes.find(m => m.key === n.parent); return p && <Link key={'l' + n.key} from={[p.x, p.y]} to={[n.x, n.y]} r={16} plain tone={before.get(n.key) === n.parent ? c.axis : tone.now} width={before.get(n.key) === n.parent ? 1.8 : 2.8} />; })}
        {nodes.map(n => { const fresh = !before.has(n.key); return <g key={n.key}><line x1={n.x} x2={n.x} y1={n.y + 18} y2={290} stroke={c.grid} strokeWidth="1.2" strokeDasharray="3 4" /><Knot x={n.x} y={n.y} r={16} tone={fresh ? tone.now : tone.data} strong={fresh}>{n.key}</Knot></g>; })}
        {root && <><line x1={12} x2={w - 12} y1={290} y2={290} stroke={c.axis} strokeWidth="1.4" />
          {all.map((key, k) => <Label key={key} x={all.length > 1 ? 24 + k * cell : w / 2} y={308} size={13} mono>{key}</Label>)}<Note x={w / 2} y={328}>read from left to right: sorted</Note></>}
      </>;
    }}
    legend={[['new key or link', tone.now], ['unchanged key', tone.data]]}
    metrics={[['Keys', all.length], ['Levels', levels], ['Fewest levels possible', Math.ceil(Math.log2(all.length + 1))]]}
    caption="Follow the dotted lines down. The keys stay in the same order whatever shape the tree takes. A search looks at one key on each level, so fewer levels means a shorter search.">
    <Segmented label="Tree strategy" value={strategy} onChange={setStrategy} options={[['avl', 'AVL'], ['bst', 'Binary search tree']]} />
    <Select name="Insertion order" value={fixture} onChange={value => { setFixture(value); setDeleted(value === 'deletion' ? '40' : 'none'); setIndex(value === 'deletion' ? 5 : 3); }}
      options={[['deletion', 'Deletion rotation'], ['ascending', 'Ascending keys'], ['inside', 'Inside turn']]} />
    <Select name="Delete key" value={deleted} onChange={value => { setDeleted(value); setIndex(traceTrees(keys, strategy, null, true).length - (value === 'none' ? 1 : 0)); }} options={[['none', 'No deletion'], ...keys.map(key => [String(key), String(key)])]} />
  </StepLab>;
}

const heapInputs = { mixed: [6, 2, 8, 4, 7, 1], falling: [8, 7, 6, 4, 2, 1], rising: [1, 2, 4, 6, 7, 8] };

export function HeapLab() {
  const [input, setInput] = useState('mixed');
  const [removals, setRemovals] = useState(2);
  const { at, setIndex } = useSteps(8);
  const steps = traceHeap(heapInputs[input], removals);
  const index = at(steps);
  const { heap, active, removed, swaps } = steps[index];
  return <StepLab title="Smallest key at the top" status={`${swaps} ${swaps === 1 ? 'swap' : 'swaps'} so far`} height={300} steps={steps} index={index} onStep={setIndex}
    label={`Heap ${heap.join(', ') || 'empty'}. Removed ${removed.join(', ') || 'nothing yet'}. ${steps[index].message}`}
    draw={w => {
      const spots = heapSpots(6, { x: 6, w: w - 12, y: 24, row: 52 });
      const cell = Math.min(44, (w - 24) / 6);
      return <>
        {heap.map((_, i) => i > 0 && <Link key={i} from={spots[Math.floor((i - 1) / 2)]} to={spots[i]} r={16} plain tone={active.includes(i) && active.includes(Math.floor((i - 1) / 2)) ? tone.now : c.axis} width={active.includes(i) && active.length > 1 ? 2.8 : 1.8} />)}
        {spots.map(([x, y], i) => <Knot key={i} x={x} y={y} r={16} dash={i >= heap.length} strong={active.includes(i)} tone={i >= heap.length ? tone.rest : active.includes(i) ? tone.now : tone.data}>{heap[i] ?? ''}</Knot>)}
        <Mark x={12} y={176} anchor="start">The same heap as an array</Mark>
        <Slots x={12} y={186} w={cell} items={Array.from({ length: 6 }, (_, i) => i < heap.length ? { v: heap[i], tone: active.includes(i) ? tone.now : tone.data, strong: active.includes(i) } : { v: '', tone: tone.rest, dash: true })} indices />
        <Mark x={12} y={262} anchor="start">Taken out:</Mark>{removed.length ? removed.map((key, k) => <Label key={key} x={106 + k * 24} y={262} mono tone={tone.done}>{key}</Label>) : <Note x={98} y={262} anchor="start">nothing yet</Note>}
        <Note x={12} y={288} anchor="start">always the smallest key left</Note>
      </>;
    }}
    legend={[['moved in this step', tone.now], ['in the heap', tone.data]]}
    metrics={[['Keys in the heap', heap.length], ['Swaps', swaps]]}
    caption="The tree and the array show the same keys. The children of slot i are in slots 2i + 1 and 2i + 2. Adding a key or taking one out changes only one path between the top and the bottom. With a thousand keys that is fewer than ten swaps.">
    <Segmented label="Keys arrive" value={input} onChange={setInput} options={[['mixed', 'Mixed'], ['falling', 'Largest first'], ['rising', 'Smallest first']]} />
    <Slider name="Times the smallest is taken" min={0} max={6} value={removals} onChange={setRemovals} />
  </StepLab>;
}

const entries = [3, 1, 4, 2, 5, 0, 6, 2];
const total = (from, to) => entries.slice(from, to).reduce((a, b) => a + b, 0);

export function RangesLab() {
  const [index, setIndex] = useState('fenwick');
  const [task, setTask] = useState('ask');
  const [from, setFrom] = useState(1);
  const [length, setLength] = useState(5);
  const [entry, setEntry] = useState(2);
  const to = Math.min(8, from + length);
  const ask = task === 'ask';
  const tree = buildFenwick(entries);
  const segments = buildSegments(entries);
  const query = querySegments(segments, from, to);
  const [plus, minus] = [prefixPath(to), prefixPath(from)];
  // Rows of blocks: { from, to, sum, tone, mark }, drawn as wide as the entries they cover.
  let blocks;
  if (index === 'prefix') {
    blocks = Array.from({ length: 8 }, (_, k) => { const end = k + 1; const used = ask ? (end === to ? 1 : end === from ? -1 : 0) : (end > entry ? 1 : 0); return { from: 0, to: end, row: 7 - k, sum: total(0, end), used }; });
  } else if (index === 'fenwick') {
    const changed = updatePath(entry + 1, 8);
    blocks = tree.slice(1).map((sum, k) => { const [a, b] = fenwickBlock(k + 1); const both = plus.includes(b) && minus.includes(b); return { from: a - 1, to: b, row: 3 - Math.log2(b - a + 1), sum, used: ask ? both ? 0 : plus.includes(b) ? 1 : minus.includes(b) ? -1 : 0 : changed.includes(b) ? 1 : 0 }; });
  } else {
    blocks = segments.map(node => ({ from: node.from, to: node.to, row: node.depth, sum: node.sum, used: ask ? query.used.includes(node) ? 1 : 0 : node.from <= entry && entry < node.to ? 1 : 0 }));
  }
  const used = blocks.filter(b => b.used);
  const parts = used.toSorted((a, b) => b.used - a.used || a.from - b.from);
  const sumText = parts.map((b, k) => `${b.used < 0 ? ' − ' : k ? ' + ' : ''}${b.sum}`).join('') || '0';
  const row = index === 'prefix' ? 24 : 32;
  const rows = index === 'prefix' ? 8 : 4;
  const working = ask ? parts.length === 1 && parts[0].used > 0 ? String(parts[0].sum) : `${sumText} = ${total(from, to)}` : '';
  const said = ask ? `The entries from index ${from} up to ${to} add up to ${total(from, to)}. ${parts.length} stored ${parts.length === 1 ? 'total is' : 'totals are'} enough.`
    : `When the entry at index ${entry} changes, ${used.length} stored ${used.length === 1 ? 'total has' : 'totals have'} to be corrected.`;
  return <StepLab title={{ prefix: 'Running totals', fenwick: 'Fenwick tree', segment: 'Segment tree' }[index]} status={`${used.length} of ${blocks.length} stored totals ${ask ? 'used' : 'changed'}`} height={96 + rows * row + 34}
    label={`Eight entries, ${entries.join(', ')}, with stored totals. ${said}`}
    draw={w => {
      const cell = (w - 16) / 8;
      const at = k => 8 + k * cell;
      return <>
        <Slots x={8} y={22} w={cell} items={entries.map((v, k) => ({ v, tone: ask ? k >= from && k < to ? tone.data : tone.rest : k === entry ? tone.now : tone.rest, strong: ask ? k >= from && k < to : k === entry }))} indices />
        <Note x={8} y={14} anchor="start">entries</Note>
        {blocks.map(b => { const color = b.used > 0 ? ask ? tone.done : tone.now : b.used < 0 ? tone.wrong : tone.rest;
          return <g key={`${b.from}-${b.to}`}><rect x={at(b.from) + 2} y={84 + b.row * row} width={(b.to - b.from) * cell - 4} height={row - 5} rx="3" fill={color} fillOpacity={b.used ? 0.35 : 0.06} stroke={color} strokeWidth={b.used ? 2.2 : 1.2} />
            <Label x={(at(b.from) + at(b.to)) / 2} y={84 + b.row * row + (row - 5) / 2 + 5} size={13} mono halo="none">{b.used < 0 ? `−${b.sum}` : b.sum}</Label></g>; })}
        <Label x={w / 2} y={84 + rows * row + 24} mono>{working || `${used.length} to correct`}</Label>
      </>;
    }}
    legend={ask ? [['added', tone.done], ...(index === 'segment' ? [] : [['taken away', tone.wrong]]), ['not needed', tone.rest]] : [['must be corrected', tone.now], ['stays as it is', tone.rest]]}
    metrics={[[ask ? 'Stored totals used' : 'Stored totals changed', used.length], ['Sum', ask ? total(from, to) : 'not asked']].slice(0, ask ? 2 : 1)}
    caption="Each bar is a stored total and covers the entries above it. Running totals answer quickly and are slow to correct. The two trees do both with only a few bars.">
    <p className="step-kit-said" role="status">{said}</p>
    <Segmented label="What is stored" value={index} onChange={setIndex} options={[['prefix', 'Running totals'], ['fenwick', 'Fenwick tree'], ['segment', 'Segment tree']]} />
    <Segmented label="Task" value={task} onChange={setTask} options={[['ask', 'Ask for a sum'], ['change', 'Change an entry']]} />
    {ask ? <><Slider name="First index" min={0} max={7} value={from} onChange={setFrom} /><Slider name="Entries to add" min={1} max={8} value={length} onChange={setLength} format={v => from + v > 8 ? `${v}, cut to ${8 - from}` : String(v)} /></>
      : <Slider name="Index that changes" min={0} max={7} value={entry} onChange={setEntry} />}
  </StepLab>;
}
