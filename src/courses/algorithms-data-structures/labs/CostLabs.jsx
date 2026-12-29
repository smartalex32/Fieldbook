import React, { useState } from 'react';
import { appendWrites, modelGrowth, modelMemory, traceMemory } from './cost.js';
import { c, Label, Segmented, Slider, StepLab, tone, useSteps } from './StepLab.jsx';

const grid = (x, y, n, size, across, color, solid = 0.6) => Array.from({ length: n }, (_, k) =>
  <rect key={k} x={x + (k % across) * size} y={y + Math.floor(k / across) * size} width={size - 1.5} height={size - 1.5} fill={color} fillOpacity={solid} />);

/** One square per comparison: arrival k stands on the line with k − 1 squares above it. */
function Triangle({ w, size }) {
  const s = Math.min(11, (w - 24) / 32);
  const base = 34 + 31 * s;
  const { halvings, triangular } = modelGrowth(size);
  return <>
    <Label x={12} y={18} anchor="start">Check against all earlier ones</Label>
    <Label x={12} y={38} anchor="start" size={13} tone={tone.extra}>{`${triangular} comparison${triangular === 1 ? '' : 's'}`}</Label>
    {Array.from({ length: size }, (_, k) => <g key={k}>{Array.from({ length: k }, (__, j) => <rect key={j} x={12 + k * s} y={base - (j + 1) * s} width={s - 1.5} height={s - 1.5} fill={tone.extra} fillOpacity="0.6" />)}</g>)}
    <line x1={12} x2={12 + 32 * s} y1={base + 1} y2={base + 1} stroke={c.axis} strokeWidth="1.6" />
    <Label x={12} y={base + 18} anchor="start" size={13} tone={c.muted}>arrivals, one column each</Label>
    <Label x={12} y={base + 46} anchor="start">{`One scan: ${size}`}</Label>{grid(12, base + 54, size, s, 32, tone.data)}
    <Label x={12} y={base + 84} anchor="start">{`Repeated halving: ${halvings}`}</Label>{grid(12, base + 92, halvings, s, 32, tone.done)}
  </>;
}

/** One square per write: copies of older records under the newly added one. */
function Appends({ w, size }) {
  const s = Math.min(14, (w - 24) / 32);
  const base = 44 + 17 * s;
  const capacity = 2 ** Math.ceil(Math.log2(size));
  return <>
    <Label x={12} y={18} anchor="start">Writes for each append</Label>
    {Array.from({ length: size }, (_, k) => {
      const { copies } = appendWrites(k + 1);
      return <g key={k}>{Array.from({ length: copies }, (__, j) => <rect key={j} x={12 + k * s} y={base - (j + 1) * s} width={s - 1.5} height={s - 1.5} fill={tone.extra} fillOpacity="0.6" />)}
        <rect x={12 + k * s} y={base - (copies + 1) * s} width={s - 1.5} height={s - 1.5} fill={tone.now} fillOpacity="0.8" /></g>;
    })}
    <line x1={12} x2={12 + 32 * s} y1={base + 1} y2={base + 1} stroke={c.axis} strokeWidth="1.6" />
    <Label x={12} y={base + 18} anchor="start" size={13} tone={c.muted}>appends, one column each</Label>
    <Label x={12} y={base + 48} anchor="start">{`Array now: ${size} of ${capacity} ${capacity === 1 ? 'slot' : 'slots'} used`}</Label>
    {Array.from({ length: capacity }, (_, k) => <rect key={k} x={12.8 + k * s} y={base + 57} width={s - 1.6} height={s + 6} fill={tone.data} fillOpacity={k < size ? 0.5 : 0.02} stroke={k < size ? tone.data : c.axis} strokeWidth="1.2" />)}
  </>;
}

/** Calls of merge sort, each as wide as the records it holds. */
function Splits({ w, size }) {
  const scale = (w - 92) / size;
  const rows = [[size]];
  while (rows.at(-1).some(n => n > 1)) rows.push(rows.at(-1).flatMap(n => n > 1 ? [Math.floor(n / 2), Math.ceil(n / 2)] : [-Math.abs(n)]));
  return <>
    <Label x={12} y={18} anchor="start">Records in each call</Label><Label x={w - 10} y={18} anchor="end" tone={tone.extra}>work</Label>
    {rows.map((row, depth) => {
      let left = 0;
      const y = 30 + depth * 42;
      return <g key={depth}>{row.map((n, k) => {
        const size1 = Math.abs(n);
        const x = 12 + left * scale;
        left += size1;
        if (n < 0) return null;
        const width = size1 * scale - 2;
        return <g key={k}><rect x={x} y={y} width={Math.max(width, 1.5)} height="30" rx="2" fill={n > 1 ? tone.data : tone.done} fillOpacity={n > 1 ? 0.25 : 0.4} stroke={n > 1 ? tone.data : tone.done} strokeWidth="1.2" />
          {width > 10 + 9 * String(n).length && <Label x={x + width / 2} y={y + 20} size={13} mono halo="none">{n}</Label>}</g>;
      })}<Label x={w - 10} y={y + 20} anchor="end" size={13} mono tone={tone.extra}>{row.filter(n => n > 1).reduce((a, b) => a + b, 0)}</Label></g>;
    })}
  </>;
}

const growthViews = {
  comparisons: { Picture: Triangle, height: w => 34 + 31 * Math.min(11, (w - 24) / 32) + 110,
    caption: 'Every small square is one counted comparison. Doubling the input about quadruples the stepped triangle, doubles the scan and adds a single halving.',
    metrics: r => [['Compare with all earlier ones', r.triangular], ['One scan', r.linear], ['Halvings', r.halvings]] },
  append: { Picture: Appends, height: w => 44 + 17 * Math.min(14, (w - 24) / 32) + 57 + 34,
    caption: 'The array starts with one slot and doubles when it is full. Each square is one record written. A tall column is an append that first had to copy every older record.',
    legend: [['new record', tone.now], ['copied record', tone.extra]],
    metrics: r => [['Copied records', r.copies], ['All writes', r.writes], ['Copies at last append', r.lastCopies]] },
  recursion: { Picture: Splits, height: (w, size) => 36 + (Math.ceil(Math.log2(size)) + 1) * 42,
    caption: 'Merging costs one unit for each record in a call. A call with one record needs no merging. The number on the right adds up the merging work of its row.',
    legend: [['call that splits and merges', tone.data], ['single record', tone.done]],
    metrics: r => [['Merging work in all', r.mergeWork], ['Rows of calls', r.levels.length]] },
};

export function GrowthLab({ initialModel = 'comparisons', initialSize = 8 }) {
  const [model, setModel] = useState(initialModel);
  const [size, setSize] = useState(initialSize);
  const { Picture, height, caption, legend, metrics } = growthViews[model];
  return <StepLab inset={0.04} title={{ comparisons: 'Comparisons', append: 'Writes to a growing array', recursion: 'Calls of merge sort' }[model]} status={`${size} ${size === 1 ? 'record' : 'records'}`}
    label={`Counted operations for ${size} record${size === 1 ? '' : 's'}, ${metrics(modelGrowth(size)).map(([name, v]) => `${name}: ${v}`).join(', ')}`} height={w => height(w, size)} draw={w => <Picture w={w} size={size} />} legend={legend} metrics={metrics(modelGrowth(size))} caption={caption}>
    <Slider name="Input size" format={value => `${value} ${value === 1 ? 'record' : 'records'}`} min={1} max={32} value={size} onChange={setSize} />
    <Segmented label="Cost model" value={model} onChange={setModel} options={[['comparisons', 'Comparisons'], ['append', 'Dynamic array'], ['recursion', 'Merge recursion']]} />
  </StepLab>;
}

export function MemoryLab({ initialLines = 2, initialPattern = 'sequential' }) {
  const [count, setCount] = useState(32);
  const [layout, setLayout] = useState('packed');
  const [lines, setLines] = useState(initialLines);
  const [pattern, setPattern] = useState(initialPattern);
  const { at, setIndex } = useSteps(999);
  const reads = traceMemory(count, layout, lines, pattern);
  const where = read => read.part === 'packed' ? (layout === 'packed' ? `record ${read.record}` : `the address of record ${read.record}`) : `record ${read.record} itself`;
  const steps = [{ message: 'The cache is empty. Nothing has been read yet.' }, ...reads.map((read, k) => ({ message: `Read ${k + 1}: ${where(read)}. ${read.hit ? 'Its line is still in the cache, so this is a hit.' : 'Its line is not in the cache, so load the line.'}` }))];
  const index = at(steps);
  const done = reads.slice(0, index);
  const cache = done.at(-1)?.cache ?? [];
  const seen = new Map(done.map(read => [`${read.part}${read.record}`, read]));
  const total = modelMemory(count, layout, lines, pattern);
  const loaded = done.filter(read => !read.hit).length;
  const now = done.at(-1);
  const rows = count / 8;
  const height = layout === 'packed' ? 34 + 8 * 32 + 12 : 34 + 8 * 24 + 40 + 8 * 24 + 10;
  const cell = (key, x, y, w, h, line) => {
    const read = seen.get(key);
    const current = now && `${now.part}${now.record}` === key;
    const color = !read ? c.axis : read.hit ? tone.done : tone.wrong;
    return <g key={key}><rect x={x} y={y} width={w} height={h} fill={color} fillOpacity={read ? 0.5 : 0.08} stroke={current ? tone.now : color} strokeWidth={current ? 3 : 1} />
      {read && !read.hit && <path d={`M${x + 3} ${y + h - 3}L${x + w - 3} ${y + 3}`} stroke={color} strokeWidth="1.6" />}{line}</g>;
  };
  const inCache = (line, x, y, w, h) => cache.includes(line) && <rect key={'c' + line} x={x} y={y} width={w} height={h} rx="3" fill="none" stroke={tone.aid} strokeWidth="2.4" />;
  const draw = w => {
    const [h, gap] = layout === 'packed' ? [22, 32] : [15, 24];
    const wide = Math.min(48, (w - 24) / 8);
    const top = 34 + 8 * gap + 30;
    const box = Math.min(56, (w - 24) / 8);
    return <>
      <Label x={12} y={18} anchor="start">{layout === 'packed' ? 'Records, eight in each line' : 'Addresses, eight in each line'}</Label>
      {Array.from({ length: rows }, (_, r) => <g key={r}>{Array.from({ length: 8 }, (__, k) => cell(`packed${r * 8 + k}`, 12 + k * wide, 32 + r * gap, wide - 2, h))}{inCache(r, 8.5, 28.5 + r * gap, wide * 8 + 5, h + 7)}</g>)}
      {layout === 'scattered' && <><Label x={12} y={top - 12} anchor="start">Records, one in each line</Label>
        {Array.from({ length: count }, (_, k) => { const [x, y] = [12 + (k % 8) * box, top + Math.floor(k / 8) * 24]; return <g key={k}>{cell(`payload${k}`, x, y, box - 6, 15)}{inCache(rows + k, x - 2.5, y - 3, box - 1, 21)}</g>; })}</>}
    </>;
  };
  return <StepLab inset={0.04} title={layout === 'packed' ? 'Packed array' : 'Array of addresses'} status={`${loaded} ${loaded === 1 ? 'line' : 'lines'} loaded`} height={height} draw={draw} steps={steps} index={index} onStep={setIndex}
    label={`${count} records, ${layout} layout. After ${index} ${index === 1 ? 'read' : 'reads'}, ${loaded} ${loaded === 1 ? 'line was' : 'lines were'} loaded. Cache hits: ${done.filter(r => r.hit).length}.`}
    legend={[['read, line had to be loaded', tone.wrong], ['read, line was there', tone.done], ['line now in the cache', tone.aid]]}
    metrics={[['Reads in all', total.accesses], ['Line fills in all', total.fills], ['Hits in all', total.hits], ['Allocations', total.allocations], ['Memory reserved', `${total.reservedBytes} bytes`]]}
    caption="A line holds 64 bytes, and a number or an address takes 8. When the cache is full, the line that has gone unused for longest makes room. Sequential access takes the records in order. Strided access takes every eighth record, then starts again one place further on.">
    <Segmented label="Access pattern" value={pattern} onChange={setPattern} options={[['sequential', 'Sequential'], ['strided', 'Strided']]} />
    <Segmented label="Layout" value={layout} onChange={setLayout} options={[['packed', 'Packed array'], ['scattered', 'Scattered records']]} />
    <Slider name="Cache lines" format={value => `${value} ${value === 1 ? 'line' : 'lines'}`} min={1} max={16} value={lines} onChange={setLines} />
    <Slider name="Record count" format={value => `${value} records`} min={8} max={64} step={8} value={count} onChange={setCount} />
  </StepLab>;
}
