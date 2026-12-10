import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { flowLab, flowNetwork, matchingLab } from './flow-model.js';
import { workerJobs } from './fixtures.js';
import { DataTable, GraphView, Select, Toggle } from './lab-kit.jsx';

export default function CutFlow({ initialMode = 'flow' }) {
  const [mode, setMode] = useState(initialMode);
  return <div className="graph-lab">
    <Select name="Task" value={mode} onChange={setMode} options={[[ 'flow', 'Check a flow and cut' ], [ 'matching', 'Check a technician assignment' ]]} />
    {mode === 'matching' ? <Matching /> : <Flow />}
  </div>;
}

function Flow() {
  const [bottleneck, setBottleneck] = useState(6);
  const [sourceSide, setSourceSide] = useState(['A', 'B']);
  const result = flowLab({ bottleneck, sourceSide });
  const crossing = (u, v) => result.side.includes(u) && !result.side.includes(v);
  const group = Object.fromEntries(flowNetwork.nodes.map(node => [node, result.side.includes(node) ? 0 : 1]));
  return <>
    <div className="graph-controls">
      <Slider name="Capacity C→T (crates/hour)" min={0} max={9} value={bottleneck} onChange={setBottleneck} />
      <fieldset><legend>Source side (S is fixed)</legend>{['A', 'B', 'C'].map(node => <Toggle key={node} checked={sourceSide.includes(node)}
        onChange={enabled => setSourceSide(side => enabled ? [...side, node] : side.filter(value => value !== node))}>{node}</Toggle>)}</fieldset>
    </div>
    <GraphView label="Capacity graph with circle source-side vertices and dashed crossing arrows"
      nodes={flowNetwork.nodes} positions={flowNetwork.positions} group={group} directed
      edges={result.flow.map(([u, v, capacity, flow]) => [u, v, `${flow}/${capacity}`])}
      edgeStyle={(u, v) => crossing(u, v) ? { stroke: 'var(--danger)', strokeDasharray: '7 4', strokeWidth: 3 } : {}} />
    <p>Labels show flow / capacity in crates/hour. Dashed arrows leave the selected cut side.</p>
    <Metrics items={[
      ['Maximum flow (crates/hour)', result.value], ['Chosen cut (crates/hour)', result.capacity],
      ['Certificate', result.minimum ? 'Flow equals cut' : 'Cut exceeds flow'],
    ]} />
    <p>One minimum cut has source side {'{'}{result.minCutSide.join(', ')}{'}'}.</p>
    <p className="lab-model-note">Capacities are whole crates/hour. Intermediate nodes conserve flow. This fixture has at most one arc per unordered pair and no loops.</p>
    <DataTable label="Flow by arc" columns={['Arc', 'Capacity (crates/hour)', 'Flow (crates/hour)', 'Leaves source side']}
      rows={result.flow.map(([u, v, capacity, flow]) => [`${u}→${v}`, capacity, flow, crossing(u, v) ? 'Yes' : 'No'])} />
  </>;
}

function Matching() {
  const [extra, setExtra] = useState(false);
  const result = matchingLab(extra ? [['W2', 'J3']] : []);
  const chosen = (u, v) => result.matching.some(([a, b]) => a === u && b === v);
  return <>
    <Toggle checked={extra} onChange={setExtra}>Allow W2–J3</Toggle>
    <GraphView label="Technician–job graph. Heavy solid links mark the chosen assignments."
      nodes={workerJobs.nodes} positions={workerJobs.positions} edges={result.edges}
      edgeStyle={(u, v) => chosen(u, v) ? { stroke: 'var(--chart-secondary)', strokeWidth: 5 } : { strokeDasharray: '6 4' }} />
    <Metrics items={[[ 'Maximum matching', result.size ], [ 'Minimum cover', result.cover.join(', ') ],
      [ 'Hall status', result.perfect ? 'All workers matched' : `${result.violator.length} workers, ${result.neighbours.length} jobs` ]]} />
    {!result.perfect && <p>Hall shortage. {result.violator.join(', ')} can collectively do only {result.neighbours.join(', ')}.</p>}
    <p className="lab-model-note">Each worker can take one job, each job can take one worker, and each eligible pair has unit capacity.</p>
    <DataTable label="Eligible and assigned pairs" columns={['Pair', 'Chosen', 'Covered by']}
      rows={result.edges.map(([u, v]) => [`${u}–${v}`, chosen(u, v) ? 'Yes' : 'No', [u, v].filter(node => result.cover.includes(node)).join(', ')])} />
  </>;
}
