import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Picker } from './LabParts.jsx';
import { modelGrowth, modelMemory } from './cost.js';

export function GrowthLab({ initialModel = 'comparisons' }) {
  const [model, setModel] = useState(initialModel);
  const [size, setSize] = useState(8);
  const result = modelGrowth(size);
  const choices = [
    ['comparisons', 'Comparisons'], ['append', 'Dynamic array'], ['recursion', 'Merge recursion'],
  ];
  const values = model === 'comparisons'
    ? [['Prior-pair comparisons', result.triangular, color.lime], ['Linear scan', result.linear, color.teal], ['Halvings', result.halvings, color.amber]]
    : model === 'append'
      ? [['Copied records', result.copies, color.teal], ['Total writes', result.writes, color.lime], ['Copies at last append', result.lastCopies, color.amber]]
      : [['Combining work', result.mergeWork, color.lime], ['Call levels', result.levels.length, color.teal]];
  return (
    <div className="algorithm-lab">
      <div className="algorithm-controls">
        <Picker label="Cost model" value={model} onChange={setModel} choices={choices} />
        <Slider name="Input size" format={value => value + ' records'} min={0} max={32} value={size} onChange={setSize} />
      </div>
      <Metrics items={values.map(([name, value]) => [name, value])} />
      {model === 'recursion' ? (
        <>
          <p>At each depth, non-base calls charge one unit per record in their range.</p>
          <table className="algorithm-table">
            <caption>Merge recursion by depth</caption>
            <thead><tr><th scope="col">Depth</th><th scope="col">Calls</th><th scope="col">Base cases</th><th scope="col">Work</th></tr></thead>
            <tbody>{result.levels.map(({ calls, bases, work }, depth) => (
              <tr key={depth}><th scope="row">{depth}</th><td>{calls}</td><td>{bases}</td><td>{work}</td></tr>
            ))}</tbody>
          </table>
          {result.levels.length === 0 && <p>No calls for an empty input in this model.</p>}
        </>
      ) : <CostBars label="Modelled operation counts" values={values} />}
    </div>
  );
}

export function MemoryLab() {
  const [count, setCount] = useState(32);
  const [layout, setLayout] = useState('packed');
  const [capacity, setCapacity] = useState(2);
  const [pattern, setPattern] = useState('sequential');
  const result = modelMemory(count, layout, capacity, pattern);
  return (
    <div className="algorithm-lab">
      <div className="algorithm-controls">
        <Slider name="Record count" format={value => value + ' records'} min={0} max={64} value={count} onChange={setCount} />
        <Picker label="Layout" value={layout} onChange={setLayout}
          choices={[[ 'packed', 'Packed array'], ['scattered', 'Scattered records']]} />
        <Slider name="Cache lines" format={value => value + ' lines'} min={1} max={16} value={capacity} onChange={setCapacity} />
        <Picker label="Access pattern" value={pattern} onChange={setPattern}
          choices={[[ 'sequential', 'Sequential'], ['strided', 'Strided']]} />
      </div>
      <Metrics items={[[ 'Accesses', result.accesses], ['Line fills', result.fills], ['Hits', result.hits], ['Allocations', result.allocations], ['Reserved bytes', result.reservedBytes]]} />
      <CostBars label="Memory hits and line fills" values={[[ 'Hits', result.hits, color.teal], ['Line fills', result.fills, color.lime]]} />
      <p>A packed array holds eight 8-byte records per 64-byte line. For scattered records, each 8-byte index entry points to a separate 64-byte payload slot. A full cache evicts the line used least recently. Strided access visits every eighth record, then moves to the next starting offset until every record has been read once.</p>
    </div>
  );
}

function CostBars({ label, values }) {
  const max = Math.max(1, ...values.map(([, count]) => count));
  const scale = Math.ceil(max / 4);
  const xs = values.map((_, index) => index + 1);
  return (
    <>
      <Axes label={label} xLabel="Series" yLabel="Count" xTicks={xs} yTicks={[0, scale, 2 * scale, 3 * scale, 4 * scale]}
        xDomain={[0.5, values.length + 0.5]} yDomain={[0, 4 * scale]} responsive>
        {(x, y) => values.map(([name, count, tone], index) => (
          <rect key={name} x={x(index + 1) - 12} y={y(count)} width="24" height={y(0) - y(count)} fill={tone}>
            <title>{`${name}: ${count}`}</title>
          </rect>
        ))}
      </Axes>
      <Legend items={values.map(([name, , tone], index) => [`${index + 1} · ${name}`, tone])} />
    </>
  );
}
