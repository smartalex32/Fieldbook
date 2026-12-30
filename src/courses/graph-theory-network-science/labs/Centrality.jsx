import React, { useState } from 'react';
import { LabInstrument, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { layoutPositions, measures, pagerank, rank } from './centrality-model.js';
import { centralityFixtures } from './fixtures.js';
import { format } from './graph-core.js';
import { DataTable, GraphView, ScoreBars, Select } from './lab-kit.jsx';

export default function Centrality({ initialFixture = 'mesh', initialMeasure = 'degree', pathsOnly = false }) {
  const choices = Object.entries(measures).filter(([key]) => !pathsOnly || ['degree','closeness','harmonic','betweenness'].includes(key));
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
  return <LabInstrument className="graph-lab">
    <StagePair>
      <PlotStage formula={graph.directed ? 'Directed network' : 'Undirected network'} status={'Inspect ' + node}
        captionLeft="The ring marks the inspected vertex. Squares are tied for first or lead alone.">
        <GraphView label={`Network. The ring marks ${node}. Leaders: ${winners.join(', ')}.`} nodes={graph.nodes}
          edges={graph.edges} positions={layoutPositions(graph, layout, scores)} directed={graph.directed} selected={node}
          group={Object.fromEntries(winners.map(id => [id, 1]))} />
      </PlotStage>
      <PlotStage formula={measures[measure].label} status={winners.length > 1 ? winners.length + ' tied' : winners[0] + ' leads'}
        captionLeft={measure === 'pagerank' && alpha === 0 ? 'Every step jumps uniformly. All pages have the same probability.' :
          'The longest bar leads. The outlined row follows the ring.'}>
        <ScoreBars label="Scores in descending order" maximum={measure === 'pagerank' ? 1 : maximum} selected={node}
          rows={ranking.map(([id, value]) => [id, value, format(value, 6)])} />
      </PlotStage>
    </StagePair>
    <div className="graph-controls">
      <Select name="Network" value={fixtureId} onChange={value => { setFixture(value); setIndex(0); }}
        options={centralityFixtures.map(entry => [entry.id, entry.name.split(' (')[0]])} />
      <Select name="Measure" value={measure} onChange={setMeasure} options={choices.map(([key, entry]) => [key, entry.label])} />
      <Select name="Layout" value={layout} onChange={setLayout}
        options={[[ 'fixed', 'Fixed' ], [ 'circular', 'Circular' ], [ 'radial', 'Radial by score' ]]} />
      <Slider name="Inspect vertex" min={0} max={graph.nodes.length - 1} value={index} format={value => graph.nodes[value]} onChange={setIndex} />
      {measure === 'pagerank' && <Slider name="Damping (probability)" min={0} max={0.95} step={0.05} value={alpha} format={value => format(value, 2)} onChange={setAlpha} />}
    </div>
    <p>{measures[measure].question} Layout changes the drawing coordinates. The graph, scores and ranking stay fixed when only Layout changes.</p>
    <Metrics items={[[ 'Highest score', format(maximum, 6) ], [ 'Top vertices', winners.join(', ') ],
      [ `Score at ${node}`, format(scores[node], 6) ],
      ...(measure === 'pagerank' ? [[ 'Probability sum', format(Object.values(scores).reduce((sum, value) => sum + value, 0), 6) ],
        [ 'Iterations', result.iterations ]] : []),
    ]} />
    <p className="lab-model-note">Unit edges. Directed degree, closeness and harmonic use incoming edges or paths. {measure === 'pagerank' ? 'Bars run from zero to one. PageRank uses uniform jumps and redistributes a dead end equally. Iteration stops when the mean absolute change falls below 10⁻¹⁰ or after 200 steps.' : 'Bars run from zero to the highest score in this view.'} {measure === 'eigenvector' && 'Eigenvector scores ignore direction and their squares sum to one.'}</p>
    <DataTable label="Scores for this network" columns={['Vertex', ...choices.map(([,entry]) => entry.label)]}
      rows={centralityRows(graph, alpha, choices)} />
  </LabInstrument>;
}

function centralityRows(graph, alpha, choices) {
  const scores = choices.map(([,entry]) => entry.score(graph, alpha));
  return graph.nodes.map(node => [node, ...scores.map(score => format(score[node], 6))]);
}
