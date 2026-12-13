import React, { useMemo, useState } from 'react';
import { LabInstrument, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { components, format } from './graph-core.js';
import { ChartLines, DataTable, GraphView, Select, circlePositions, tones } from './lab-kit.jsx';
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

  return <LabInstrument className="graph-lab">
    <StagePair>
      <PlotStage formula={strategy === 'random' ? 'First random order' : 'Original degree rank'}
        status={`${n - removed} survivors`} captionLeft={remaining.nodes.length ?
          `Crosses mark removals. Solid links and filled dots identify one largest component of ${biggest.size} vertices.` :
          'Every vertex has been removed. No connected component remains.'}>
        <GraphView label="Surviving graph. Crosses mark removals and solid edges the largest component."
          nodes={remaining.nodes} edges={remaining.edges.map(([u, v]) => [u, v])} positions={positions} compact
          group={Object.fromEntries(remaining.nodes.map(node => [node, biggest.has(node) ? 0 : 1]))}
          overlay={node => !biggest.has(node) && <circle r={2.5} fill="var(--plot)" />}
          edgeStyle={u => biggest.has(u) ? { stroke: tones[0], strokeWidth: 2 } : { strokeDasharray: '3 3' }}>
          {order.slice(0, removed).map(node => {
            const [x, y] = positions[node];
            return <path key={node} transform={`translate(${x} ${y})`} d="M-4 -4 4 4M4 -4-4 4"
              stroke="var(--danger)" strokeWidth={2} />;
          })}
        </GraphView>
      </PlotStage>
      <PlotStage formula={'Share of ' + n} status={removed + ' removed'}
        captionLeft="The dot shows this drawing. The solid curve averages eight random orders. The dashed curve breaks degree ties by name.">
        <Axes label="Largest connected share after random or original-degree-ranked vertex removal" fitContainer height={240}
          xLabel="Fraction removed" yUnit="Largest component share" xTicks={[0, 0.25, 0.5, 0.75, 1]} xDomain={[0, 1]}
          yTicks={[0, 0.5, 1]} yDomain={[0, 1]}>
          {(x, y, top, bottom) => <>
            <line x1={x(fraction(removed))} x2={x(fraction(removed))} y1={top} y2={bottom} stroke="var(--muted)" />
            <ChartLines x={x} y={y} series={[
              { label: 'Random failure', data: curve(random) }, { label: 'Ranked removal', data: curve(ranked), index: 1 },
            ]} />
            <circle cx={x(fraction(removed))} cy={y(biggest.size / n)} r={5} fill="var(--chart-primary)" stroke="var(--plot)" strokeWidth={1.5} />
          </>}
        </Axes>
        <Legend items={[[ 'Random mean', tones[0], 'solid' ], [ 'Ranked', tones[1], 'dashed' ], [ 'Drawing', 'var(--chart-primary)', 'dot' ]]} />
      </PlotStage>
    </StagePair>
    <div className="graph-controls">
      <Select name="Graph model" value={model} onChange={setModel} options={Object.entries(resilienceModels).map(([key, text]) => [key, text.split(' (')[0]])} />
      <Select name="Displayed strategy" value={strategy} onChange={setStrategy}
        options={[[ 'random', 'Random failure' ], [ 'ranked', 'Degree-ranked removal' ]]} />
      <Slider name="Removed fraction (of original vertices)" min={0} max={n} value={removed} onChange={setRemoved}
        format={value => `${Math.round(fraction(value) * 100)}% (${value}/${n})`} />
      <Slider name="Seed (integer)" min={1} max={40} value={seed} onChange={setSeed} />
    </div>
    <Metrics items={[
      ['Largest surviving share in drawing', format(biggest.size / n)], ['Random mean share at this step', format(random[removed])],
      ['Ranked share at this step', format(ranked[removed])], ['Disconnected surviving pairs', disconnectedPairs],
      ['Original degree moment ratio', format(result.ratio)],
      ['Ideal random-failure threshold', result.threshold === null ? 'No supercritical estimate' : format(result.threshold)],
    ]} />
    <p className="lab-model-note">{resilienceModels[model]}. The denominator stays at {n} vertices. The reference threshold assumes a large uncorrelated, locally tree-like graph and uniform random failures. This experiment has a fixed synthetic topology and no load or secondary failures.</p>
    <DataTable label="Removal curves and orders" columns={['Removed', 'Fraction removed', 'Random mean share', 'Ranked share', 'Random vertex', 'Ranked vertex']}
      rows={random.map((value, count) => [count, format(fraction(count)), format(value, 4), format(ranked[count], 4),
        randomOrder[count - 1] ?? '—', rankedOrder[count - 1] ?? '—'])} />
  </LabInstrument>;
}
