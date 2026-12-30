import React, { useState } from 'react';
import { LabInstrument, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { linkBend } from './link-routing.js';
import { format } from './graph-core.js';
import { families, minimumSize, spectralGraph, spectralSummary } from './spectral-model.js';
import { DataTable, GraphView, ScoreBars, Select, Toggle } from './lab-kit.jsx';

export default function Spectral({ initialFamily = 'barbell', componentsOnly = false }) {
  const [family, setFamily] = useState(initialFamily);
  const [size, setSize] = useState(4);
  const [bridges, setBridges] = useState(1);
  const [normalized, setNormalized] = useState(false);
  const graph = spectralGraph({ family, size, bridges });
  const result = spectralSummary(graph, normalized);
  const ordinary = normalized ? spectralSummary(graph) : result;
  const scaled = !normalized && !componentsOnly ? spectralSummary(graph, true) : result;
  const high = normalized ? 2 : 10;
  const { groups } = result;
  const side = componentsOnly ? null : result.side;
  const group = side ?? Object.fromEntries(groups.flatMap((members, i) => members.map(node => [node, i])));

  const repeated = result.values.length > 2 && Math.abs(result.values[2] - result.lambda2) < 1e-8;
  const nearZero = result.vector?.some(value => Math.abs(value) < 1e-8);
  return <LabInstrument className="graph-lab">
    <StagePair>
      <PlotStage formula={families[family].label} status={componentsOnly ? groups.length + (groups.length === 1 ? ' component' : ' components') : side ? result.cutEdges.length + ' across cut' : 'Disconnected'}
        captionLeft={componentsOnly ? 'Vertices in the same connected component have the same shape.' : side ? 'Circles have negative coordinates. Squares form the other side. Dashed edges cross the split.' :
          'Shapes identify components. With multiple zero modes there is no unique second direction.'}>
        <GraphView label={side ? "Graph with circle and square sign groups. Dashed edges cross the split." : "Graph grouped by connected component."}
          nodes={graph.nodes} positions={graph.positions} edges={graph.edges.map(([u, v]) => [u, v])} group={group}
          edgeStyle={(u, v) => ({bend: linkBend(graph.positions,u,v), ...(side && side[u] !== side[v] ? { stroke: 'var(--chart-primary)', strokeWidth: 3, strokeDasharray: '7 4' } : {})})} />
      </PlotStage>
      <PlotStage formula={normalized ? 'Normalised Laplacian' : 'L = D − A'} status={(normalized ? 'ν₂ = ' : 'λ₂ = ') + format(result.lambda2, 6)}
        captionLeft="The diamond is the second eigenvalue. Only filled marks are zero. Count them to count components.">
        <Axes label="Ascending Laplacian eigenvalues, with a diamond at the second eigenvalue" fitContainer height={240}
          xLabel="Eigenvalue index" yUnit="Eigenvalue" xTicks={[1, 2, graph.nodes.length].filter((tick, i, ticks) => ticks.indexOf(tick) === i)}
          xDomain={[0.5, graph.nodes.length + 0.5]} yTicks={[0, high / 2, high]} yDomain={[-high * 0.08, high + 0.35]}>
          {(x, y) => <>
            <text x={x((graph.nodes.length+1)/2)} y={y(high*0.9)} fontSize={13} textAnchor="middle" fill="currentColor"
              stroke="var(--plot)" strokeWidth={5} paintOrder="stroke">{result.zeroCount} at zero</text>
            {result.values.map((value, i) => <g key={i}>
            <line x1={x(i + 1)} x2={x(i + 1)} y1={y(0)} y2={y(value)} stroke={i === 1 ? "var(--chart-primary)" : "var(--chart-secondary)"} strokeWidth={2} />
            {i === 1 ? <path transform={`translate(${x(i + 1)} ${y(value)})`} d="M0 -6 6 0 0 6 -6 0Z" fill={i < result.zeroCount ? "var(--chart-primary)" : "var(--plot)"} stroke="var(--chart-primary)" strokeWidth={2} />
              : <circle cx={x(i + 1)} cy={y(value)} r={4} stroke="var(--chart-secondary)" strokeWidth={2} fill={i < result.zeroCount ? "var(--chart-secondary)" : "var(--plot)"} />}
          </g>)}</>}
        </Axes>
      </PlotStage>
    </StagePair>
    {!componentsOnly && <>
      <p className="lab-caption">Compare the two second eigenvalues on the same scale. A full bar is 2. The outlined row matches the spectrum.</p>
      <ScoreBars label="Second eigenvalues" maximum={2} selected={normalized ? 'Normalised' : 'Ordinary'}
        rows={[['Ordinary', ordinary.lambda2, format(ordinary.lambda2, 6)], ['Normalised', scaled.lambda2, format(scaled.lambda2, 6)]]} />
    </>}
    <div className="graph-controls">
      <Select name="Graph family" value={family} onChange={setFamily} options={Object.entries(families).map(([key, entry]) => [key, key === 'barbell' ? 'Two cliques' : key === 'three' ? 'Three clusters' : entry.label])} />
      {family !== 'three' && <Slider name={family === 'barbell' ? 'Cluster size (vertices)' : 'Half the graph size (vertices)'}
        min={minimumSize(family)} max={7} value={Math.max(minimumSize(family), size)} onChange={setSize} />}
      {(family === 'three' || family === 'barbell') && <Slider name="Links per pair of groups"
        min={0} max={3} value={bridges} onChange={setBridges} />}
      {!componentsOnly && <Toggle checked={normalized} onChange={setNormalized}>Normalised Laplacian</Toggle>}
    </div>
    <p className="lab-caption">{side ? <>
      Circle side · {graph.nodes.filter(node => side[node] === 0).join(', ')}.
      {repeated && ' The second eigenvalue repeats, so different eigenvectors can give different cuts.'}
      {nearZero && ' A coordinate near zero can change sides with rounding. The split uses its unrounded sign.'}
    </> : <>Connected groups · {groups.map(nodes => nodes.join(', ')).join(' · ')}.</>}</p>
    <Metrics items={[
      ['Second eigenvalue (diamond)', format(result.lambda2, 6)], ['Zero eigenvalues', result.zeroCount],
      ['Connected components', groups.length],
      ...(side ? [['Sign-cut edges', result.cutEdges.length], ['Sign-cut conductance', format(result.conductance, 5)]] : []),
    ]} />
    <p className="lab-model-note">Each link has weight one. Count values within 10⁻⁸ of zero as zero. {componentsOnly ? 'Each connected group contributes one zero.' : 'The normalised scale runs to 2 and the ordinary scale to 10. A sign split is only one candidate.'}</p>
    <DataTable label="Spectrum" columns={['Index', 'Eigenvalue']} rows={result.values.map((value, i) => [i + 1, format(value, 8)])} />
    {side ? <DataTable label="Fiedler coordinates" columns={['Vertex', 'Coordinate', 'Sign side']}
      rows={graph.nodes.map((node, i) => [node, format(result.vector[i], 6), side[node] ? 'Square' : 'Circle'])} />
      : <DataTable label="Connected component membership" columns={['Vertex', 'Component']}
        rows={graph.nodes.map(node => [node, group[node] + 1])} />}
  </LabInstrument>;
}
