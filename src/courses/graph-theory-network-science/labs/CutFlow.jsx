import React, { useState } from 'react';
import { LabInstrument, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { flowLab, flowNetwork, matchingLab } from './flow-model.js';
import { workerJobs } from './fixtures.js';
import { DataTable, GraphView, ScoreBars, Toggle } from './lab-kit.jsx';

export default function CutFlow({ initialMode = 'flow' }) {
  return <LabInstrument className="graph-lab">
    {initialMode === 'matching' ? <Matching /> : <Flow />}
  </LabInstrument>;
}

function Flow() {
  const [bottleneck, setBottleneck] = useState(6);
  const [sourceSide, setSourceSide] = useState(['A', 'B']);
  const result = flowLab({ bottleneck, sourceSide });
  const crossing = (u, v) => result.side.includes(u) && !result.side.includes(v);
  const group = Object.fromEntries(flowNetwork.nodes.map(node => [node, result.side.includes(node) ? 0 : 1]));
  return <>
    <StagePair>
      <PlotStage formula="Flow / capacity" status={'Source · ' + result.side.join(', ')}
        captionLeft="Circles are on the source side. Count only dashed arrows leaving that side, in crates per hour.">
        <GraphView label="Capacity graph with circle source-side vertices and dashed crossing arrows"
          nodes={flowNetwork.nodes} positions={flowNetwork.positions} group={group} directed
          edges={result.flow.map(([u, v, capacity, flow]) => [u, v, `${flow}/${capacity}`])}
          edgeStyle={(u, v) => ({
            ...(crossing(u, v) && { stroke: 'var(--chart-primary)', strokeDasharray: '8 5', strokeWidth: 4 }),
            labelY: u === 'S' && v === 'B' ? 36 : -24,
            ...(u === 'A' && v === 'B' && { labelX: -34, labelY: 8 }),
            ...(u === 'B' && v === 'C' && { labelX: 12, labelY: 28 }),
            ...(u === 'B' && v === 'T' && { bend: 102, labelY: 36 }),
          })} />
      </PlotStage>
      <PlotStage formula="Crates per hour" status={result.minimum ? 'Minimum cut' : 'Gap · ' + (result.capacity - result.value)}
        tone={result.minimum ? 'success' : 'signal'} captionLeft={result.minimum ?
          'Flow reaches the cut bound. This proves both are optimal.' : 'The cut bounds the flow from above. Move a vertex to find a tighter bound.'}>
        <ScoreBars label="Maximum flow versus chosen cut" maximum={20}
          rows={[[ 'Flow', result.value ], [ 'Cut', result.capacity ]]} />
        <p className="graph-equation">{result.arcs.filter(([u, v]) => crossing(u, v)).map(([, , cap]) => cap).join(' + ')} = {result.capacity}</p>
      </PlotStage>
    </StagePair>
    <div className="graph-controls">
      <Slider name="Capacity C→T (crates/hour)" min={0} max={9} value={bottleneck} onChange={setBottleneck} />
      <fieldset><legend>Source side (S is fixed)</legend>{['A', 'B', 'C'].map(node => <Toggle key={node} checked={sourceSide.includes(node)}
        onChange={enabled => setSourceSide(side => enabled ? [...side, node] : side.filter(value => value !== node))}>{node}</Toggle>)}</fieldset>
    </div>
    <Metrics items={[
      ['Maximum flow (crates/hour)', result.value], ['Chosen cut (crates/hour)', result.capacity],
      ['Certificate', result.minimum ? 'Flow equals cut' : 'Cut exceeds flow'],
    ]} />
    <p>One minimum cut has source side {'{'}{result.minCutSide.join(', ')}{'}'}.</p>
    <p className="lab-model-note">Capacities are whole crates/hour. Intermediate nodes conserve flow. This network has at most one arc per unordered pair and no loops.</p>
    <DataTable label="Flow by arc" columns={['Arc', 'Capacity (crates/hour)', 'Flow (crates/hour)', 'Leaves source side']}
      rows={result.flow.map(([u, v, capacity, flow]) => [`${u}→${v}`, capacity, flow, crossing(u, v) ? 'Yes' : 'No'])} />
  </>;
}

function Matching() {
  const [extra, setExtra] = useState(false);
  const result = matchingLab(extra ? [['W2', 'J3']] : []);
  const chosen = (u, v) => result.matching.some(([a, b]) => a === u && b === v);
  return <>
    <PlotStage formula="Workers → jobs" status={result.size + ' of 4 matched'} tone={result.perfect ? 'success' : 'signal'}
      captionLeft="Solid links are assignments. Dashed links are other eligible pairs. Circles are workers, squares are jobs. Rings mark a minimum cover. Free means unmatched.">
      <GraphView label="Technician–job graph. Heavy solid links mark the chosen assignments."
        nodes={workerJobs.nodes} positions={workerJobs.positions} edges={result.edges}
        overlay={node => <>
          {result.cover.includes(node) && <circle r={29} fill="none" stroke="var(--chart-primary)" strokeWidth={3}/>}
          {!result.matching.flat().includes(node) && <text x={node.startsWith('W') ? -62 : 62} y={7}
            fill="currentColor" textAnchor="middle" fontSize={22}>free</text>}
        </>}
        group={Object.fromEntries(workerJobs.nodes.map(node => [node, Number(node.startsWith('J'))]))}
        edgeStyle={(u, v) => chosen(u, v) ? { stroke: 'var(--chart-secondary)', strokeWidth: 6 } : { strokeDasharray: '6 5' }} />
    </PlotStage>
    <div className="graph-controls">
      <Toggle checked={extra} onChange={setExtra}>Allow W2–J3</Toggle>
    </div>
    <Metrics items={[[ 'Maximum matching', result.size ], [ 'Minimum cover', result.cover.join(', ') ],
      [ 'Hall status', result.perfect ? 'All workers matched' : `${result.violator.length} workers, ${result.neighbours.length} jobs` ]]} />
    {!result.perfect && <p>Hall shortage. {result.violator.join(', ')} can collectively do only {result.neighbours.join(', ')}.</p>}
    <p className="lab-model-note">No preferences are modelled. Each worker can take one job, each job can take one worker, and each eligible pair has unit capacity.</p>
    <DataTable label="Eligible and assigned pairs" columns={['Pair', 'Chosen', 'Covered by']}
      rows={result.edges.map(([u, v]) => [`${u}–${v}`, chosen(u, v) ? 'Yes' : 'No', [u, v].filter(node => result.cover.includes(node)).join(', ')])} />
  </>;
}
