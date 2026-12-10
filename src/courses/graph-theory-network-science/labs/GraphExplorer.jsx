import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import {
  adjacencyMatrix, bfsDistances, bipartition, bridgesAndCutVertices, components, condensation, degrees,
  distanceSummary, eulerStatus, format, greedyColoring, makeGraph,
} from './graph-core.js';
import { explorerFixtures } from './fixtures.js';
import { DataTable, GraphView, Select, Toggle } from './lab-kit.jsx';

const fixtureOptions = explorerFixtures.map(({ id, name }) => [id, name]);
const labels = (edges, arrow) => edges.map(([u, v]) => `${u}${arrow}${v}`).join(', ') || 'None';

export default function GraphExplorer({ initialFixture = 'mesh' }) {
  const [id, setId] = useState(initialFixture);
  const fixture = explorerFixtures.find(entry => entry.id === id);
  return <div className="graph-lab">
    <Select name="Fixture" value={id} onChange={setId} options={fixtureOptions} />
    <Explorer key={id} fixture={fixture} />
  </div>;
}

function Explorer({ fixture }) {
  const [directed, setDirected] = useState(fixture.directed);
  const [source, setSource] = useState(fixture.nodes[0]);
  const [extras, setExtras] = useState([]);
  const graph = makeGraph(fixture.nodes, [...fixture.edges, ...extras.map(i => fixture.optional[i])], directed);
  const degree = degrees(graph);
  const distances = bfsDistances(graph, source);
  const diameter = distanceSummary(graph).diameter;
  const cuts = bridgesAndCutVertices(graph);
  const scc = condensation(graph);
  const split = bipartition(graph);
  const colours = greedyColoring(graph);
  const euler = eulerStatus(graph);
  const arrow = directed ? '→' : '–';

  return <>
    <div className="graph-controls">
      <Select name="Read edges as" value={directed ? 'directed' : 'undirected'} onChange={value => setDirected(value === 'directed')}
        options={[[ 'directed', 'Directed' ], [ 'undirected', 'Undirected' ]]} />
      <Select name="Source vertex" value={source} onChange={setSource} options={graph.nodes.map(node => [node, node])} />
      <fieldset><legend>Optional edges</legend>{fixture.optional.map(([u, v], i) => <Toggle key={i}
        checked={extras.includes(i)} onChange={enabled => setExtras(current => enabled ? [...current, i] : current.filter(value => value !== i))}>
        {u}{arrow}{v}
      </Toggle>)}</fieldset>
    </div>
    <GraphView label={`${fixture.name}, ${directed ? 'directed' : 'undirected'} reading`}
      nodes={graph.nodes} edges={graph.edges.map(([u, v]) => [u, v])} positions={fixture.positions}
      directed={directed} selected={source} />
    <Metrics items={[
      ['Edges', graph.edges.length], ['Degree sum (ends)', Object.values(degree).reduce((total, item) => total + item.total, 0)],
      ['Components ignoring arrows', components(graph).length], ['Diameter (hops)', format(diameter)],
      ...(directed ? [['Strong components', scc.groups.length], ['Arcs after condensation', scc.edgeCount]] : []),
    ]} />
    {directed && <p><strong>Strong component members.</strong> {scc.groups.map(group => group.join(', ')).join(' · ')}</p>}
    <p><strong>Bridges and cut vertices in the undirected reading.</strong> Bridges {labels(cuts.bridges, '–')}. Cut vertices {cuts.cutVertices.join(', ') || 'none'}.</p>
    <p><strong>Euler status in the undirected reading.</strong> {euler.status}. Odd vertices {euler.odd.join(', ') || 'none'}.</p>
    <p><strong>Colouring in the undirected reading.</strong> {split.bipartite ? 'Bipartite.' : `Odd cycle ${[...split.oddCycle, split.oddCycle[0]].join('–')}.`}
      {' '}Greedy upper bound {colours.count} colours.</p>
    <p className="lab-model-note">Edges count individually, including parallel bridges. Distances count hops following the chosen direction. The drawing puts no weight on geometric length.</p>
    <DataTable label="Degrees and distance by vertex" columns={['Vertex', 'Edge ends', ...(directed ? ['In degree', 'Out degree'] : []), 'Distance (hops)', 'Greedy colour']}
      rows={graph.nodes.map(node => [node, degree[node].total, ...(directed ? [degree[node].in, degree[node].out] : []), format(distances[node]), colours.colour[node] + 1])} />
    <DataTable label="Adjacency matrix" columns={['From / to', ...graph.nodes]} rows={adjacencyMatrix(graph).map((row, i) => [graph.nodes[i], ...row])} />
  </>;
}
