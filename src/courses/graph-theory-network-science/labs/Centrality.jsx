import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { layoutPositions, measures, pagerank, rank } from './centrality-model.js';
import { centralityFixtures } from './fixtures.js';
import { format } from './graph-core.js';
import { DataTable, GraphView, Select } from './lab-kit.jsx';

export default function Centrality({ initialFixture = 'mesh', initialMeasure = 'degree' }) {
  const [fixtureId, setFixture] = useState(initialFixture);
  const [measure, setMeasure] = useState(initialMeasure);
  const [layout, setLayout] = useState('fixed');
  const [alpha, setAlpha] = useState(0.85);
  const [index, setIndex] = useState(0);
  const graph = centralityFixtures.find(entry => entry.id === fixtureId);
  const result = measure === 'pagerank' ? pagerank(graph, alpha) : { scores: measures[measure].score(graph) };
  const { scores } = result;
  const ranking = rank(scores);
  const maximum = ranking[0][1];
  const winners = ranking.filter(([, value]) => Math.abs(value - maximum) < 1e-8).map(([node]) => node);
  const node = graph.nodes[index];
  return <div className="graph-lab">
    <div className="graph-controls">
      <Select name="Fixture" value={fixtureId} onChange={value => { setFixture(value); setIndex(0); }}
        options={centralityFixtures.map(entry => [entry.id, entry.name])} />
      <Select name="Measure" value={measure} onChange={setMeasure} options={Object.entries(measures).map(([key, entry]) => [key, entry.label])} />
      <Select name="Layout" value={layout} onChange={setLayout}
        options={[[ 'fixed', 'Fixed' ], [ 'circular', 'Circular' ], [ 'radial', 'Radial by score' ]]} />
      <Slider name="Inspect vertex" min={0} max={graph.nodes.length - 1} value={index} format={value => graph.nodes[value]} onChange={setIndex} />
      {measure === 'pagerank' && <Slider name="Damping (probability)" min={0} max={0.95} step={0.05} value={alpha} format={value => format(value, 2)} onChange={setAlpha} />}
    </div>
    <GraphView label="Centrality fixture. A dashed ring identifies the inspected vertex." nodes={graph.nodes}
      edges={graph.edges} positions={layoutPositions(graph, layout, scores)} directed={graph.directed} selected={node} />
    <p>{measures[measure].question} Layout changes the drawing coordinates. The graph, scores and ranking stay fixed when only Layout changes.</p>
    <Metrics items={[[ 'Highest score', format(maximum, 4) ], [ 'Top vertices', winners.join(', ') ],
      [ `Score at ${node}`, format(scores[node], 4) ],
      ...(measure === 'pagerank' ? [[ 'Probability sum', format(Object.values(scores).reduce((sum, value) => sum + value, 0), 6) ],
        [ 'Iterations', result.iterations ]] : []),
    ]} />
    <ol className="graph-score-list" aria-label="Scores in descending order">
      {ranking.map(([id, value]) => <li key={id} data-selected={id === node}><strong>{id}</strong>
        <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect width={maximum ? 100 * value / maximum : 0}
          height={10} fill="var(--chart-secondary)" /></svg><span>{format(value, 4)}</span></li>)}
    </ol>
    <p className="lab-model-note">Unit edges. Directed degree, closeness and harmonic use incoming edges or paths. Directed eigenvector mode uses the undirected reading. PageRank uses uniform jumps and dangling rows, with a 10⁻¹⁰ iteration tolerance per vertex and a 200-step cap.</p>
    <DataTable label="All centralities for this graph" columns={['Vertex', ...Object.values(measures).map(entry => entry.label)]}
      rows={centralityRows(graph, alpha)} />
  </div>;
}

function centralityRows(graph, alpha) {
  const scores = Object.values(measures).map(entry => entry.score(graph, alpha));
  return graph.nodes.map(node => [node, ...scores.map(score => format(score[node], 6))]);
}
