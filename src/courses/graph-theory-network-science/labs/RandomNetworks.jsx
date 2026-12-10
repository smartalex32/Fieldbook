import React, { useMemo, useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { format } from './graph-core.js';
import {
  barabasiAlbert, ccdf, erdosRenyi, erSweep, expectedEdges, measure, poissonCcdf, wattsStrogatz, wsSweep,
} from './random-model.js';
import { ChartLines, DataTable, GraphView, Select, circlePositions } from './lab-kit.jsx';

const generators = [
  ['er', 'Erdős–Rényi'], ['ws', 'Watts–Strogatz'], ['ba', 'Barabási–Albert'],
];

export default function RandomNetworks({ initialModel = 'er' }) {
  const [model, setModel] = useState(initialModel);
  const [n, setSize] = useState(40);
  const [mean, setMean] = useState(2);
  const [k, setDegree] = useState(4);
  const [rewire, setRewire] = useState(0);
  const [m, setNewEdges] = useState(2);
  const [seed, setSeed] = useState(12);
  const p = mean / (n - 1);

  const graph = useMemo(() => model === 'er' ? erdosRenyi(n, p, seed)
    : model === 'ws' ? wattsStrogatz(n, k, rewire, seed)
    : barabasiAlbert(n, m, seed), [model, n, p, k, rewire, m, seed]);
  const result = useMemo(() => measure(graph), [graph]);
  const expected = expectedEdges(model, { n, p, k, m });

  return <div className="graph-lab">
    <div className="graph-controls">
      <Select name="Random model" value={model} onChange={setModel} options={generators} />
      <Slider name="Graph size (vertices)" min={20} max={120} step={10} value={n} onChange={setSize} />
      <Slider name="Seed (integer)" min={1} max={40} value={seed} onChange={setSeed} />
      {model === 'er' && <Slider name="Mean degree (neighbours per vertex)" min={0} max={8} step={0.25} value={mean} onChange={setMean} />}
      {model === 'ws' && <>
        <Slider name="Initial ring degree (neighbours)" min={4} max={8} step={2} value={k} onChange={setDegree} />
        <Slider name="Rewiring (probability)" min={0} max={1} step={0.01} value={rewire} format={value => format(value, 2)} onChange={setRewire} />
      </>}
      {model === 'ba' && <Slider name="New edges per vertex" min={1} max={5} value={m} onChange={setNewEdges} />}
    </div>
    <GraphView label="Seeded graph draw in circular vertex order" nodes={graph.nodes} positions={circlePositions(graph.nodes)}
      edges={graph.edges.map(([u, v]) => [u, v])} compact />
    <Metrics items={[
      ['Edges in this draw', result.m], [model === 'er' ? 'Expected edges' : 'Fixed edge count', format(expected)],
      ['Observed mean degree', format(result.meanDegree)], ['Largest component share', format(result.giantFraction)],
      ['Clustering', format(result.clustering)], ['Mean distance (hops)', result.averagePath === null ? 'N/A (no edges)' : format(result.averagePath)],
      ['Reachable pairs (share)', format(result.reachableFraction)],
      ...(model === 'er' ? [['Mean-degree-one edge probability', format(1 / (n - 1), 4)]] : []),
    ]} />
    {model === 'er' ? <ErSweep n={n} seed={seed} /> : model === 'ws' ? <WsSweep n={n} k={k} seed={seed} />
      : <DegreeTail result={result} />}
    <p className="lab-model-note">These are synthetic, loopless simple graphs. The drawing is circular. Mean distance averages all reachable distinct pairs, with their share reported. A finite seeded draw can differ from the large-graph model.</p>
    <DataTable label="Vertex degrees" columns={['Vertex', 'Degree']} rows={graph.nodes.map(node => [node, result.degree[node]])} />
  </div>;
}

function ErSweep({ n, seed }) {
  const data = useMemo(() => erSweep(n, seed), [n, seed]);
  return <>
    <Axes label="Largest component share against mean degree. Dotted line marks mean degree one." responsive
      xLabel="Expected mean degree" yLabel="Largest component share" xTicks={[0, 1, 2, 3, 4, 5]} xDomain={[0, 5]} yTicks={[0, 0.5, 1]} yDomain={[0, 1]}>
      {(x, y, top, bottom) => <>
        <line x1={x(1)} x2={x(1)} y1={top} y2={bottom} stroke="var(--text)" strokeDasharray="3 4" />
        <ChartLines x={x} y={y} series={[{ label: 'Largest component', data }]} />
      </>}
    </Axes>
    <p>Solid line averages three seeded draws at each point. The dotted mean-degree-one line marks the large-graph reference.</p>
    <DataTable label="Erdős–Rényi sweep" columns={['Expected mean degree', 'Mean largest share']}
      rows={data.map(([x, y]) => [x, format(y, 4)])} />
  </>;
}

function WsSweep({ n, k, seed }) {
  const data = useMemo(() => wsSweep(n, k, seed), [n, k, seed]);
  const high = Math.max(1, ...data.map(row => Math.max(row.clusteringRatio, row.pathRatio ?? 0)));
  return <>
    <Axes label="Clustering and distance relative to the ring at sampled rewiring settings" responsive
      xLabel="Rewiring sample index" yLabel="Ratio to ring" xTicks={[0, 1, 2, 3, 4, 5]} xDomain={[0, 5]} yTicks={[0, 0.5, 1]} yDomain={[0, high * 1.04]}>
      {(x, y) => <ChartLines x={x} y={y} series={[
        { label: 'Clustering ratio', data: data.map(row => [row.index, row.clusteringRatio]) },
        { label: 'Distance ratio', data: data.map(row => [row.index, row.pathRatio]), index: 1 },
      ]} />}
    </Axes>
    <p>Solid: clustering. Dashed: distance. Samples 0–5 use rewiring probabilities 0, 0.01, 0.03, 0.1, 0.3 and 1.</p>
    <DataTable label="Rewiring sweep" columns={['Sample', 'Rewiring probability', 'Clustering ratio', 'Distance ratio']}
      rows={data.map(row => [row.index, row.p, format(row.clusteringRatio, 4), format(row.pathRatio, 4)])} />
  </>;
}

function DegreeTail({ result }) {
  const observed = ccdf(result.histogram, result.n);
  const reference = poissonCcdf(result.meanDegree, result.maxDegree);
  const high = result.maxDegree;
  return <>
    <Axes label="Degree tail for preferential attachment and comparable Poisson reference" responsive
      xLabel="Degree threshold" yLabel="Fraction at or above" xTicks={[0, Math.floor(high / 2), high]} xDomain={[0, high]} yTicks={[0, 0.5, 1]} yDomain={[0, 1]}>
      {(x, y) => <ChartLines x={x} y={y} series={[
        { label: 'Observed', data: observed }, { label: 'Poisson', data: reference, index: 1 },
      ]} />}
    </Axes>
    <p>Solid: observed degree tail. Dashed: Poisson reference matched to observed mean degree.</p>
    <DataTable label="Degree tail" columns={['At least degree', 'Observed share', 'Poisson share']}
      rows={observed.map(([degree, value], i) => [degree, format(value, 5), format(reference[i][1], 5)])} />
  </>;
}
