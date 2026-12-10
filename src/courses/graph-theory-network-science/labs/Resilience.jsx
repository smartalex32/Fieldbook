import React, { useMemo, useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { components, format } from './graph-core.js';
import { ChartLines, DataTable, GraphMarks, Select, circlePositions } from './lab-kit.jsx';
import { resilienceExperiment, resilienceModels, survivors } from './resilience-model.js';

export default function Resilience() {
  const [model, setModel] = useState('ba');
  const [strategy, setStrategy] = useState('random');
  const [seed, setSeed] = useState(5);
  const [removed, setRemoved] = useState(10);
  const result = useMemo(() => resilienceExperiment(model, seed), [model, seed]);
  const { graph, random, ranked, randomOrder, rankedOrder } = result;
  const n = graph.nodes.length;
  const order = strategy === 'random' ? randomOrder : rankedOrder;
  const remaining = survivors(graph, order, removed);
  const groups = components(remaining).sort((a, b) => b.length - a.length);
  const biggest = new Set(groups[0]);
  const positions = circlePositions(graph.nodes);
  const fraction = count => count / n;
  const curve = values => values.map((value, count) => [fraction(count), value]);
  const disconnectedPairs = remaining.nodes.length * (remaining.nodes.length - 1) / 2
    - groups.reduce((sum, group) => sum + group.length * (group.length - 1) / 2, 0);

  return <div className="graph-lab">
    <div className="graph-controls">
      <Select name="Graph model" value={model} onChange={setModel} options={Object.entries(resilienceModels)} />
      <Select name="Displayed strategy" value={strategy} onChange={setStrategy}
        options={[[ 'random', 'Random failure' ], [ 'ranked', 'Degree-ranked removal' ]]} />
      <Slider name="Removed fraction (of original vertices)" min={0} max={n} value={removed} onChange={setRemoved}
        format={value => `${Math.round(fraction(value) * 100)}% (${value}/${n})`} />
      <Slider name="Seed (integer)" min={1} max={40} value={seed} onChange={setSeed} />
    </div>
    <figure className="lab-figure graph-view"><svg viewBox="0 0 560 260" role="img" aria-label="Surviving graph. Crosses mark removals and solid edges the largest component.">
      <GraphMarks nodes={remaining.nodes} edges={remaining.edges.map(([u, v]) => [u, v])} positions={positions} compact
        edgeStyle={u => biggest.has(u) ? { stroke: 'var(--chart-secondary)', strokeWidth: 1.5 } : { strokeDasharray: '3 3' }} />
      {order.slice(0, removed).map(node => {
        const [x, y] = positions[node];
        return <path key={node} transform={`translate(${x} ${y})`} d="M-4 -4 4 4M4 -4-4 4"
          stroke="var(--danger)" strokeWidth={2} />;
      })}
    </svg></figure>
    <Axes label="Largest connected share after random or original-degree-ranked vertex removal" responsive
      xLabel="Fraction removed" yLabel="Largest component share" xTicks={[0, 0.25, 0.5, 0.75, 1]} xDomain={[0, 1]}
      yTicks={[0, 0.5, 1]} yDomain={[0, 1]}>
      {(x, y, top, bottom) => <>
        <line x1={x(fraction(removed))} x2={x(fraction(removed))} y1={top} y2={bottom} stroke="var(--muted)" />
        <ChartLines x={x} y={y} series={[
          { label: 'Random failure', data: curve(random) }, { label: 'Ranked removal', data: curve(ranked), index: 1 },
        ]} />
      </>}
    </Axes>
    <p>Solid: eight random orders averaged in the plot, with the first shown in the graph. Dashed: vertices removed in original degree order, breaking ties by name. Crosses show removed vertices.</p>
    <Metrics items={[
      ['Largest surviving share in drawing', format(biggest.size / n)], ['Random mean share at this step', format(random[removed])],
      ['Ranked share at this step', format(ranked[removed])], ['Disconnected surviving pairs', disconnectedPairs],
      ['Original degree moment ratio', format(result.ratio)],
      ['Ideal random-failure threshold', result.threshold === null ? 'No supercritical estimate' : format(result.threshold)],
    ]} />
    <p className="lab-model-note">The denominator stays at {n} vertices. The reference threshold assumes a large uncorrelated, locally tree-like graph and uniform random failures. This experiment has a fixed synthetic topology and no load or secondary failures.</p>
    <DataTable label="Removal curves and orders" columns={['Removed', 'Fraction removed', 'Random mean share', 'Ranked share', 'Random vertex', 'Ranked vertex']}
      rows={random.map((value, count) => [count, format(fraction(count)), format(value, 4), format(ranked[count], 4),
        randomOrder[count - 1] ?? '—', rankedOrder[count - 1] ?? '—'])} />
  </div>;
}
