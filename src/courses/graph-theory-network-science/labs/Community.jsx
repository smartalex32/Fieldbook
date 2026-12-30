import React, { useMemo, useState } from 'react';
import { LabInstrument, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { communityLab } from './community-model.js';
import { format } from './graph-core.js';
import { DataTable, GraphView, tones } from './lab-kit.jsx';

export default function Community({ motifs = false }) {
  const [pIn, setIn] = useState(0.65);
  const [pOut, setOut] = useState(0.07);
  const [resolution, setResolution] = useState(1);
  const [seed, setSeed] = useState(6);
  const result = useMemo(() => communityLab({ pIn, pOut, resolution, seed }), [pIn, pOut, resolution, seed]);
  const { graph, community } = result;
  const score = value => graph.edges.length ? format(value, 5) : 'Not defined';
  const ordered = [...graph.nodes].sort((a, b) => community[a] - community[b] || a.localeCompare(b));
  const positions = Object.fromEntries(graph.nodes.map((node, i) => [node, [36 + 54 * (i % 10), 58 + Math.floor(i / 10) * 129]]));
  function linkStyle(u, v) {
    // Lift same-row edges so long links do not look like chains of adjacent vertices.
    const span = Math.abs(positions[u][0] - positions[v][0]);
    const bend = positions[u][1] === positions[v][1] && span > 54 ? -55 - 0.17 * span : 0;
    return community[u] === community[v] ? { bend, opacity: 0.65, strokeWidth: 1.9 } :
      { bend, opacity: 0.45, strokeWidth: 1.6, strokeDasharray: '5 5' };
  }
  const groupLabels = Object.fromEntries(graph.nodes.map(node => [node, String(community[node] + 1)]));
  return <LabInstrument className="graph-lab">
    <StagePair>
      <PlotStage formula="3 planted blocks" status={graph.edges.length + ' edges'}
        captionLeft="Each row is a planted block. Numbers identify detected groups. Dashed links cross between them.">
        <GraphView label="Planted groups in three rows. Numbers show detected communities."
          nodes={graph.nodes} edges={graph.edges.map(([u, v]) => [u, v])} positions={positions} group={community} marks={groupLabels}
          viewBox="0 -20 560 378" edgeStyle={linkStyle} />
      </PlotStage>
      <PlotStage formula="Reordered matrix" status={result.detectedCount + ' groups'}
        captionLeft="Rows and columns follow detected groups. A square marks a link and dashed lines separate groups.">
        <CommunityMatrix graph={graph} ordered={ordered} labels={community} />
      </PlotStage>
    </StagePair>
    <div className="graph-controls">
      <Slider name="Within-block probability" min={0} max={1} step={0.01} value={pIn} onChange={setIn} />
      <Slider name="Between-block probability" min={0} max={1} step={0.01} value={pOut} onChange={setOut} />
      {!motifs && <Slider name="Resolution (dimensionless)" min={0.1} max={3} step={0.1} value={resolution} onChange={setResolution} />}
      <Slider name="Seed (integer)" min={1} max={40} value={seed} onChange={setSeed} />
    </div>
    <p className="lab-caption">{motifs ? 'This draw has ' + result.triangles + ' triangles. ' + (result.assortativity == null ? 'There is no variation in degrees at edge ends to compare.' : 'Degree correlation is ' + format(result.assortativity, 5) + '.') : graph.edges.length
      ? `Both partitions agree on ${format(100 * result.agreement, 1)}% of vertex pairs in this draw. Look for dense squares along the diagonal.`
      : 'There are no links. Each vertex stands alone and the blank matrix carries no evidence for grouping.'}</p>
    <Metrics items={motifs ? [
      ['Triangle count', result.triangles], ['Degree correlation', result.assortativity == null ? 'No variation' : format(result.assortativity, 5)],
    ] : [
      ['Detected groups', result.detectedCount], ['Detected modularity', score(result.detectedQ)],
      ['Planted modularity', score(result.plantedQ)], ['Singleton modularity', score(result.singletonQ)],
      ['Pair agreement', format(result.agreement, 5)],
    ]} />
    <p className="lab-model-note">Three equal planted blocks, independent undirected unit edges and a fixed-order Louvain-style search. {motifs ? 'Each triangle counts once. Changing the seed redraws the links and can change degrees. This comparison does not hold degrees fixed.' : 'Pair agreement counts pairs grouped together by both partitions or apart in both. Modularity needs at least one link. The search can miss the highest score.'}</p>
    <DataTable label="Community memberships" columns={['Vertex', 'Planted block', 'Detected group']}
      rows={graph.nodes.map(node => [node, graph.planted[node] + 1, community[node] + 1])} />
  </LabInstrument>;
}

function CommunityMatrix({ graph, ordered, labels }) {
  const cell = 7;
  const index = new Map(ordered.map((node, i) => [node, i]));
  const boundaries = ordered.flatMap((node, i) => i > 0 && labels[node] !== labels[ordered[i - 1]] ? [i] : []);
  return <svg className="graph-view" viewBox="0 0 270 232" role="img" aria-label="Adjacency matrix reordered by detected group, with dashed boundaries">
      <rect x="30" y="10" width="210" height="210" fill="none" stroke="var(--muted)" />
      {graph.edges.map(([u, v]) => [ [u, v], [v, u] ]).flat().map(([u, v]) => <rect key={u + '-' + v}
        x={30 + cell * index.get(u)} y={10 + cell * index.get(v)} width={cell - 1} height={cell - 1}
        fill={labels[u] === labels[v] ? tones[labels[u] % tones.length] : 'var(--text)'} />)}
      {boundaries.map(i => <path key={i} d={`M30 ${10 + cell * i}h210M${30 + cell * i} 10v210`}
        fill="none" stroke="var(--muted)" strokeDasharray="2 2" />)}
  </svg>;
}
