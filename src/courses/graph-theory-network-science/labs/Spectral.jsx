import React, { useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { format } from './graph-core.js';
import { families, spectralGraph, spectralSummary } from './spectral-model.js';
import { DataTable, GraphView, Select, Toggle } from './lab-kit.jsx';

export default function Spectral({ initialFamily = 'barbell' }) {
  const [family, setFamily] = useState(initialFamily);
  const [size, setSize] = useState(4);
  const [bridges, setBridges] = useState(1);
  const [normalized, setNormalized] = useState(false);
  const graph = spectralGraph({ family, size, bridges });
  const result = spectralSummary(graph, normalized);
  const high = Math.max(2, Math.ceil(Math.max(...result.values)));
  const { side, groups } = result;
  const group = side ?? Object.fromEntries(groups.flatMap((members, i) => members.map(node => [node, i])));

  return <div className="graph-lab">
    <div className="graph-controls">
      <Select name="Graph family" value={family} onChange={setFamily} options={Object.entries(families).map(([key, entry]) => [key, entry.label])} />
      {family !== 'three' && <Slider name={family === 'barbell' ? 'Cluster size (vertices)' : 'Half the graph size (vertices)'}
        min={family === 'barbell' ? 3 : 1} max={7} value={family === 'barbell' ? Math.max(3, size) : size} onChange={setSize} />}
      {(family === 'three' || family === 'barbell') && <Slider name="Bridges (edges per adjacent pair of clusters)"
        min={0} max={3} value={bridges} onChange={setBridges} />}
      <Toggle checked={normalized} onChange={setNormalized}>Normalized Laplacian</Toggle>
    </div>
    <GraphView label={side ? "Graph with circle and square sign groups. Dashed edges cross the split." : "Disconnected graph grouped by connected component."}
      nodes={graph.nodes} positions={graph.positions} edges={graph.edges.map(([u, v]) => [u, v])} group={group}
      edgeStyle={(u, v) => side && side[u] !== side[v] ? { stroke: 'var(--danger)', strokeWidth: 3, strokeDasharray: '7 4' } : {}} />
    {side ? <p>Circle side: {graph.nodes.filter(node => side[node] === 0).join(', ')}. Squares mark the other side.</p>
      : <p>The graph is disconnected. Its zero eigenspace has multiple directions, so this view shows connected components. {groups.map(nodes => nodes.join(', ')).join(' · ')}.</p>}
    <Axes label="Ascending Laplacian eigenvalues, with a diamond at the second eigenvalue" responsive
      xLabel="Eigenvalue index" yLabel="Eigenvalue" xTicks={[1, 2, graph.nodes.length].filter((tick, i, ticks) => ticks.indexOf(tick) === i)}
      xDomain={[0.5, graph.nodes.length + 0.5]} yTicks={[0, high / 2, high]} yDomain={[0, high + 0.25]}>
      {(x, y) => result.values.map((value, i) => <g key={i}>
        <line x1={x(i + 1)} x2={x(i + 1)} y1={y(0)} y2={y(value)} stroke="var(--chart-secondary)" strokeWidth={2} />
        {i === 1 ? <path transform={`translate(${x(i + 1)} ${y(value)})`} d="M0 -6 6 0 0 6 -6 0Z" fill="var(--text)" />
          : <circle cx={x(i + 1)} cy={y(value)} r={3.5} fill="var(--chart-secondary)" />}
      </g>)}
    </Axes>
    <Metrics items={[
      ['Second eigenvalue (diamond)', format(result.lambda2, 4)], ['Zero eigenvalues', result.zeroCount],
      ['Connected components', groups.length],
      ...(side ? [['Sign-cut edges', result.cutEdges.length], ['Sign-cut conductance', format(result.conductance)],
        ['Sign-cut modularity', format(result.modularity, 4)]] : []),
    ]} />
    <p className="lab-model-note">Simple undirected unit edges, at most 14 vertices. The Jacobi eigensolver uses tolerance 10⁻¹⁰. Signs are one candidate partition. Use the normalized spectrum for Cheeger’s inequality.</p>
    <DataTable label="Spectrum" columns={['Index', 'Eigenvalue']} rows={result.values.map((value, i) => [i + 1, format(value, 8)])} />
    {side ? <DataTable label="Fiedler coordinates" columns={['Vertex', 'Coordinate', 'Sign side']}
      rows={graph.nodes.map((node, i) => [node, format(result.vector[i], 6), side[node] ? 'Square' : 'Circle'])} />
      : <DataTable label="Connected component membership" columns={['Vertex', 'Component']}
        rows={graph.nodes.map(node => [node, group[node] + 1])} />}
  </div>;
}
