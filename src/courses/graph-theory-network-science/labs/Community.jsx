import React, { useMemo, useState } from 'react';
import { LabInstrument, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { communityLab, degreePairs, meanNeighbourDegrees } from './community-model.js';
import { format } from './graph-core.js';
import { DataTable, GraphView, tones } from './lab-kit.jsx';

export default function Community({ motifs = false }) {
  const [pIn, setIn] = useState(0.65);
  const [pOut, setOut] = useState(0.07);
  const [resolution, setResolution] = useState(1);
  const [seed, setSeed] = useState(6);
  const result = useMemo(() => communityLab({ pIn, pOut, resolution, seed }), [pIn, pOut, resolution, seed]);
  const { graph, community } = result;
  const interpretation = pIn === 1 && pOut === 1 ? 'Every pair is linked. There is no division to find.'
    : pIn === pOut ? 'Links ignore the blocks. Any patterns in the links arise by chance.'
    : pOut > pIn ? 'Links favour different blocks.' : 'Links favour the same block. Look for dense squares along the diagonal.';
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
    {motifs ? <MotifPlots result={result} /> : <StagePair>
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
    </StagePair>}
    <div className="graph-controls">
      <Slider name="Within-block probability" min={0} max={1} step={0.01} value={pIn} onChange={setIn} />
      <Slider name="Between-block probability" min={0} max={1} step={0.01} value={pOut} onChange={setOut} />
      {!motifs && <Slider name="Resolution (dimensionless)" min={0.1} max={3} step={0.1} value={resolution} onChange={setResolution} />}
      <Slider name="Seed (integer)" min={1} max={40} value={seed} onChange={setSeed} />
    </div>
    <p className="lab-caption">{motifs ? 'This draw has ' + result.triangles + ' triangles. ' + (result.assortativity == null ? 'There is no variation in degrees at edge ends to compare.' : 'Degree correlation is ' + format(result.assortativity, 5) + '.') : graph.edges.length
      ? interpretation
      : 'There are no links. Each vertex stands alone and the blank matrix carries no evidence for grouping.'}</p>
    <Metrics items={motifs ? [
      ['Triangle count', result.triangles], ['Degree correlation', result.assortativity == null ? 'No variation' : format(result.assortativity, 5)],
    ] : [
      ['Detected groups', result.detectedCount], ['Detected modularity', score(result.detectedQ)],
      ['Planted modularity', score(result.plantedQ)], ['Singleton modularity', score(result.singletonQ)],
      ['Pair agreement', format(100*result.agreement, 1)+'%'], ['Expected by chance',format(100*result.chance,1)+'%'],
    ]} />
    <p className="lab-model-note">Three groups of ten sites. Each pair gets one independent chance of a link. {motifs ? 'Each triangle counts once. Changing the seed redraws the links and can change degrees. This comparison does not hold degrees fixed.' : 'A fixed-order Louvain search proposes groups. Pair agreement counts pairs grouped together by both partitions or apart in both. For the chance comparison, shuffle memberships while keeping group sizes. Many small groups can raise agreement simply because most pairs are apart. Modularity needs at least one link. The search can miss the highest score.'}</p>
    {motifs ? <DataTable label="Degrees across each link" columns={['Degree pair', 'Ordered pairs']}
      rows={degreePairs(graph).map(({ x, y, count }) => [x + ' to ' + y, count])} /> : <DataTable label="Community memberships" columns={['Vertex', 'Planted block', 'Detected group']}
      rows={graph.nodes.map(node => [node, graph.planted[node] + 1, community[node] + 1])} />}
  </LabInstrument>;
}

function MotifPlots({ result: { graph, triangles, assortativity } }) {
  const pairs = degreePairs(graph);
  const means = meanNeighbourDegrees(pairs);
  const ticks = pairs.every(p=>p.x<=12) ? [0,4,8,12] : [0,10,20,30];
  const domain = [0,ticks.at(-1)];
  const maxCount = Math.max(1,...pairs.map(p=>p.count));
  const radius = count => 8*Math.sqrt(count/Math.max(12,maxCount));
  // Keep the same unit for the two prompted draws. Bundle dense draws so
  // that even the complete graph (4,060 triangles) fits on a small screen.
  const unit = triangles <= 100 ? 1 : triangles <= 1000 ? 10 : 50;
  const full = Math.floor(triangles / unit);
  const remainder = triangles % unit;
  return <StagePair>
    <PlotStage formula="Triangle count" status={triangles + ' triangles'}
      captionLeft={full ? 'Each triangle mark stands for ' + unit + (unit === 1 ? ' triangle.' : ' triangles.') +
        (remainder ? ' Add the ' + remainder + ' left over.' : '') : 'No three vertices are all linked.'}>
      <svg className="graph-view" viewBox="0 0 260 234" role="img" aria-label={triangles + ' distinct triangles'}>
        {Array.from({ length: 100 }, (_, i) => <path key={i} d="M0 -8 L9 7 H-9 Z"
          transform={`translate(${18 + i % 10 * 25} ${14 + Math.floor(i / 10) * 20})`}
          stroke={i < full ? tones[0] : 'var(--line)'} fill={i < full ? tones[0] : 'none'} />)}
        <text x={130} y={224} fontSize={14} textAnchor="middle" fill="var(--text)">
          {unit === 1 ? triangles + ' of 100 marks' : full + ' × ' + unit + ' + ' + remainder + ' = ' + triangles}
        </text>
      </svg>
    </PlotStage>
    <PlotStage formula="Degree pairs" status={assortativity == null ? 'No variation' : 'r = ' + format(assortativity, 5)}
      captionLeft={pairs.length ? 'Count each link both ways. Dot area counts pairs. The line joins mean second degrees at each first degree.' :
        'There are no links, so there are no degree pairs to compare.'}>
      <Axes label="Degrees at opposite ends of each link" fitContainer height={240} xLabel="First degree" yUnit="Second degree"
        xTicks={ticks} yTicks={ticks} xDomain={domain} yDomain={domain}>
        {(x, y) => <>
          {pairs.map(p => <circle key={p.x + '-' + p.y} cx={x(p.x)} cy={y(p.y)} r={radius(p.count)} fillOpacity={0.54} fill={tones[1]} />)}
          <polyline fill="none" stroke={tones[0]} strokeWidth="2.5" points={means.map(([a,b])=>[x(a),y(b)].join(',')).join(' ')}/>
          {means.map(([a,b])=><circle key={a} cx={x(a)} cy={y(b)} r={3} fill={tones[0]}/>)}
        </>}
      </Axes>
      {!!pairs.length && <div className="extra-legend">{[...new Set([Math.ceil(maxCount/4), maxCount])].map(n=><span key={n}>
        <svg width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r={radius(n)} fillOpacity={0.54} fill={tones[1]}/></svg>
        {n} {n===1?'pair':'pairs'}</span>)}</div>}
    </PlotStage>
  </StagePair>;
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
