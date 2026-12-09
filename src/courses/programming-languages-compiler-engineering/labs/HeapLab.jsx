import React, { useId, useMemo, useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { copying, heapScenarios, markSweep, minorCollection, referenceCounting } from '../calx/heap.js';
import { Disclosure, Picker, Stepper, Table, Toggle } from './LabParts.jsx';

const collectors = [
  ['mark-sweep', 'Mark-sweep (tricolour)'],
  ['refcount', 'Reference counting'],
  ['copying', 'Copying (Cheney semispace)'],
  ['minor', 'Minor collection with write barrier'],
  ['minor-no-barrier', 'Minor collection without write barrier'],
];

const stateStyle = {
  white: { fill: 'var(--surface)', stroke: 'var(--line-strong)', tag: 'WHITE' },
  grey: { fill: 'var(--panel)', stroke: 'var(--chart-warning)', tag: 'GREY' },
  black: { fill: 'var(--accent-soft)', stroke: 'var(--accent)', tag: 'BLACK' },
  freed: { fill: 'var(--danger-soft)', stroke: 'var(--chart-rose)', tag: 'FREED', dash: '4 3' },
  live: { fill: 'var(--green-soft)', stroke: 'var(--chart-secondary)', tag: 'LIVE' },
  old: { fill: 'var(--surface-muted)', stroke: 'var(--line-strong)', tag: 'OLD' },
};

function HeapGraph({ scenario, states, label }) {
  const id = useId();
  const ids = Object.keys(scenario.objects);
  const columns = 3;
  const place = (index) => ({ x: 130 + (index % columns) * 150, y: 40 + Math.floor(index / columns) * 90 });
  const positions = new Map(ids.map((object, index) => [object, place(index)]));
  const height = 40 + Math.ceil(ids.length / columns) * 90;
  return (
    <svg className="compiler-diagram" viewBox={`0 0 560 ${height}`} role="img" aria-labelledby={id}>
      <title id={id}>{label}</title>
      <defs>
        <marker id={`${id}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 8 4 0 8z" fill="var(--chart-axis)" />
        </marker>
      </defs>
      {scenario.roots.map((root, index) => {
        const target = positions.get(root);
        return (
          <g key={root}>
            <text x="14" y={24 + index * 18} style={{ fontSize: 12 }}>{`root ${index + 1}`}</text>
            <path d={`M64 ${20 + index * 18} C 90 ${20 + index * 18}, ${target.x - 60} ${target.y}, ${target.x - 42} ${target.y}`} fill="none" stroke="var(--chart-blue)" strokeWidth="2" markerEnd={`url(#${id}-arrow)`} />
          </g>
        );
      })}
      {ids.flatMap((from) => scenario.objects[from].refs.map((to) => {
        const a = positions.get(from);
        const b = positions.get(to);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const length = Math.hypot(dx, dy) || 1;
        const pad = Math.min(Math.abs(44 * length / dx), Math.abs(24 * length / dy));
        const bend = scenario.objects[to].refs.includes(from) ? 30 : 0;
        const mx = (a.x + b.x) / 2 - (dy / length) * bend;
        const my = (a.y + b.y) / 2 + (dx / length) * bend;
        return <path key={`${from}-${to}`} d={`M${a.x + (dx / length) * pad} ${a.y + (dy / length) * pad} Q${mx} ${my} ${b.x - (dx / length) * pad} ${b.y - (dy / length) * pad}`}
          fill="none" stroke="var(--chart-axis)" strokeWidth="1.5" markerEnd={`url(#${id}-arrow)`} />;
      }))}
      {ids.map((object) => {
        const { x, y } = positions.get(object);
        const style = stateStyle[states[object]] ?? stateStyle.white;
        return (
          <g key={object}>
            <rect x={x - 40} y={y - 20} width="80" height="40" rx="5" fill={style.fill} stroke={style.stroke} strokeWidth="2.5" strokeDasharray={style.dash} />
            <text x={x} y={y - 3} textAnchor="middle" style={{ fontWeight: 700 }}>{object}</text>
            <text x={x} y={y + 13} textAnchor="middle" style={{ fontSize: 10 }}>{`${style.tag} · ${scenario.objects[object].size}w`}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function HeapLab({ initialScenario = 'list-and-garbage', initialCollector = 'mark-sweep' }) {
  const [scenarioId, setScenarioId] = useState(initialScenario);
  const [collector, setCollector] = useState(initialCollector);
  const [index, setIndex] = useState(0);
  const [dropRoot, setDropRoot] = useState(false);
  const scenario = useMemo(() => {
    const selected = heapScenarios[scenarioId];
    return dropRoot && collector === 'mark-sweep' ? { ...selected, roots: [] } : selected;
  }, [scenarioId, dropRoot, collector]);
  const ids = Object.keys(scenario.objects);
  const result = useMemo(() => {
    if (collector === 'mark-sweep') return markSweep(scenario);
    if (collector === 'refcount') return referenceCounting(scenario);
    if (collector === 'copying') return copying(scenario);
    const minor = minorCollection(scenario, { rememberedSet: collector === 'minor' });
    const text = `Young objects: ${minor.young.join(', ') || 'none'}. Remembered set: ${minor.remembered.join(', ') || 'empty'}. Survivors: ${minor.survivors.join(', ') || 'none'}. Freed: ${minor.freed.join(', ') || 'none'}.`;
    return { ...minor, steps: [{ text }] };
  }, [collector, scenario]);
  const current = Math.min(index, result.steps.length - 1);
  const step = result.steps[current];
  const reset = (fn) => (value) => { fn(value); setIndex(0); };
  let states = {};
  let metrics = [];
  if (collector === 'mark-sweep') {
    states = step.colour;
    metrics = [['Grey worklist', step.worklist.join(', ') || 'empty'], ['Reclaimed', current === result.steps.length - 1 ? `${result.reclaimed} words` : 'after sweep'], ['Marking work', `${step.markingWork} visits`]];
  } else if (collector === 'refcount') {
    states = Object.fromEntries(ids.map((object) => [object, step.freed.includes(object) ? 'freed' : 'white']));
    metrics = [['Counts', Object.entries(step.counts).map(([object, count]) => `${object}=${count}`).join(' ')], ['Freed so far', step.freed.join(', ') || 'none'], ['Leaked at end', result.leaked.join(', ') || 'none']];
  } else if (collector === 'copying') {
    states = Object.fromEntries(ids.map((object) => [object, step.toSpace.includes(object) ? (step.toSpace.indexOf(object) < step.scan ? 'black' : 'grey') : current === result.steps.length - 1 ? 'freed' : 'white']));
    metrics = [['To-space order', step.toSpace.join(', ')], ['Scan pointer', step.scan], ['Copied', `${result.copiedWords} words`]];
  } else {
    states = Object.fromEntries(ids.map((object) => [object, scenario.objects[object].old ? 'old' : result.freed.includes(object) ? 'freed' : 'live']));
    metrics = [['Objects traced', result.scanned], ['Young survivors', result.survivors.join(', ') || 'none'], ['Young freed', result.freed.join(', ') || 'none']];
  }
  const label = `${scenario.title}, ${collectors.find(([key]) => key === collector)[1]}. ${ids.map((object) => `${object} is ${stateStyle[states[object]]?.tag.toLowerCase() ?? 'white'}`).join(', ')}.`;
  return (
    <div className="compiler-lab">
      <div className="compiler-controls">
        <Picker label="Heap scenario" value={scenarioId} onChange={reset(setScenarioId)} choices={Object.entries(heapScenarios).map(([key, { title }]) => [key, title])} />
        <Picker label="Collector" value={collector} onChange={reset(setCollector)} choices={collectors} />
      </div>
      {collector === 'mark-sweep' && <Toggle label="Drop the root before marking" checked={dropRoot} onChange={reset(setDropRoot)} />}
      {result.steps.length > 1 && <Stepper index={current} count={result.steps.length} onChange={setIndex} label="Collector step" />}
      <p aria-live="polite">{step.text}</p>
      <HeapGraph scenario={scenario} states={states} label={label} />
      <Metrics items={metrics} />
      <Disclosure summary="Inspect heap objects and references">
        <Table caption="Objects" columns={['Object', 'Size (words)', 'References', 'Generation', 'State']}
          rows={ids.map((object) => [object, scenario.objects[object].size, scenario.objects[object].refs.join(', ') || '—', scenario.objects[object].old ? 'old' : 'young', stateStyle[states[object]]?.tag ?? 'WHITE'])} />
        <Table caption="Collector steps" columns={['#', 'Step']} rows={result.steps.map(({ text }, position) => [position + 1, text])} />
      </Disclosure>
      <p className="compiler-note">Model: one thread, no allocation during collection, sizes in abstract words. Concurrent collectors also need barriers while marking.</p>
    </div>
  );
}
