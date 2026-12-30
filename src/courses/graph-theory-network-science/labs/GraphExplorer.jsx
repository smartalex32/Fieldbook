import React, { useState } from 'react';
import { LabInstrument, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import {
  bfsDistances, bipartition, bridgesAndCutVertices, components, condensation, degrees,
  distanceSummary, eulerStatus, format, greedyColoring, makeGraph, shortestRoute,
} from './graph-core.js';
import { trail } from './cases.js';
import { explorerFixtures } from './fixtures.js';
import { DataTable, GraphView, ScoreBars, Select, Toggle } from './lab-kit.jsx';

const fixtureOptions = explorerFixtures.map(({ id, name }) => [id, name.split(' (')[0]]);
const shortNames = { North: 'N', South: 'S', Island: 'I', East: 'E', app: 'A', web: 'W', db: 'D', http: 'H', json: 'J', tls: 'T', crypto: 'C' };
// Route optional shortcuts around the intervening vertices in the fixed fixtures.
const curves = {
  'A-H': { archY: -53 }, 'A-D': { archY: 303 }, 'crypto-app': { archY: 313 },
  'tls-web': { bend: 107 }, 'North-South': { bend: 118 }, 'J1-J4': { bend: -100 },
};
const labels = (edges, arrow) => edges.map(([u, v]) => `${u}${arrow}${v}`).join(', ') || 'None';

export default function GraphExplorer({ initialFixture = 'mesh', focus, initialSource }) {
  const [id, setId] = useState(initialFixture);
  const fixture = explorerFixtures.find(entry => entry.id === id);
  return <LabInstrument className="graph-lab">
    <Explorer key={id} focus={focus} initialSource={initialSource} fixture={fixture} onFixture={setId} />
  </LabInstrument>;
}

function Explorer({ fixture, onFixture, focus, initialSource }) {
  const [directed, setDirected] = useState(fixture.directed);
  const [source, setSource] = useState(fixture.nodes.includes(initialSource) ? initialSource : fixture.nodes[0]);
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

  const reachable = graph.nodes.filter(node => Number.isFinite(distances[node]));
  const unreachable = graph.nodes.filter(node => !Number.isFinite(distances[node]));
  const parity = !directed && focus === 'trail';
  const colouring = !directed && focus === 'colour';
  const cycle = colouring && !split.bipartite ? split.oddCycle : [];
  const group = Object.fromEntries(graph.nodes.map(node => {
    if (parity) return [node, euler.odd.includes(node) ? 1 : 0];
    if (colouring) return [node, colours.colour[node]];
    return [node, reachable.includes(node) ? 0 : 1];
  }));
  const compareRoutes = focus === 'distance' && fixture.id === 'mesh';
  const routeBG = compareRoutes ? shortestRoute(graph, 'B', 'G') : [];
  const hopsAH = compareRoutes ? bfsDistances(graph, 'A').H : null;
  const edgeStyle = (u, v) => {
    const curve = curves[u + '-' + v];
    if (routeBG.some((a, i) => {
      const b = routeBG[i + 1];
      return (a === u && b === v) || (!directed && a === v && b === u);
    })) return { stroke: 'var(--chart-secondary)', strokeWidth: 7, ...curve };
    if (focus === 'degree' && !fixture.edges.some(([a,b])=>a===u&&b===v)) {
      return { stroke: 'var(--chart-primary)', strokeWidth: 5, ...curve };
    }
    if (focus === 'groups' && directed && scc.groups.some(members => members.includes(u) && members.includes(v))) {
      return { stroke: 'var(--chart-secondary)', strokeWidth: 5, ...curve };
    }
    if (cycle.some((node, i) => {
      const next = cycle[(i + 1) % cycle.length];
      return (node === u && next === v) || (node === v && next === u);
    })) return { stroke: 'var(--chart-primary)', strokeWidth: 5, ...curve };
    if (focus === 'cuts' && !directed && cuts.bridges.some(([a, b]) => a === u && b === v)) {
      return { stroke: 'var(--chart-primary)', strokeWidth: 5, strokeDasharray: '9 5', ...curve };
    }
    return { ...curve, opacity: reachable.includes(u) ? 0.9 : 0.45 };
  };
  const changed = new Set(extras.flatMap(i => fixture.optional[i]));
  let key = 'Squares are unreachable from here.';
  if (routeBG.length) key += ' Heavy links trace a shortest route from B to G.';
  if (focus === 'groups' && directed) key += ' Heavy arrows stay inside a strong component.';
  if (focus === 'cuts' && !directed) key += ' Heavy dashed links are bridges. Solid rings mark cut vertices.';
  if (focus === 'degree') key += ' Extra links have a heavier stroke.';
  if (parity) key = `Squares have odd degree. ${euler.status}.`;
  if (colouring) key = `Shapes show greedy colours. ${cycle.length ? 'Heavy links trace an odd cycle.' : 'Two groups suffice.'}`;
  const route = focus === 'trail' ? trail(graph) : [];
  const base = bfsDistances(makeGraph(graph.nodes,graph.edges,!directed),source);
  const changedHops = graph.nodes.filter(node=>base[node]!==distances[node]);
  const highlightHops = focus === 'direction' ? changedHops : [];
  return <>
    <StagePair>
      <PlotStage formula={directed ? 'Directed edges' : 'Undirected edges'} status={graph.edges.length + ' edges'}
        captionLeft={'The dashed ring marks the source. ' + key}>
        <GraphView label={`${fixture.name}, ${directed ? 'directed' : 'undirected'} reading from ${source}`}
          nodes={graph.nodes} edges={graph.edges.map(([u, v]) => [u, v])} positions={fixture.positions}
          directed={directed} selected={source} marks={shortNames} edgeStyle={edgeStyle} group={group} overlay={node => (focus === 'degree' && changed.has(node)) ||
            (focus === 'cuts' && !directed && cuts.cutVertices.includes(node)) ?
            <circle r={32} fill="none" stroke="var(--chart-primary)" strokeWidth={3}/> : null} />
      </PlotStage>
      {focus === 'degree' ? (
        <PlotStage formula="Degree" status={2 * graph.edges.length + ' ends'}
          captionLeft="Full bar · 6 edge ends. A border marks each vertex with extra links.">
          <ScoreBars label="Edge ends per vertex" maximum={6} selected={source} highlighted={[...changed]}
            rows={graph.nodes.map(node => [node, degree[node].total])} />
        </PlotStage>
      ) : <PlotStage formula={'Hops from ' + source} status={reachable.length + ' of ' + graph.nodes.length + ' reached'}
        captionLeft={`Full bar · ${graph.nodes.length - 1} hops. ${unreachable.length ?
          'No route to ' + unreachable.join(', ') + '.' : 'The source is zero hops away.'}`}>
        <ScoreBars label="Minimum hops from the source" maximum={graph.nodes.length - 1} selected={source} highlighted={highlightHops}
          rows={graph.nodes.map(node => [node, distances[node], format(distances[node])])} />
      </PlotStage>}
    </StagePair>
    <div className="graph-controls">
      <Select name="Network" value={fixture.id} onChange={onFixture} options={fixtureOptions} />
      <Select name="Read edges as" value={directed ? 'directed' : 'undirected'} onChange={value => setDirected(value === 'directed')}
        options={[[ 'directed', 'Directed' ], [ 'undirected', 'Undirected' ]]} />
      <Select name="Source vertex" value={source} onChange={setSource} options={graph.nodes.map(node => [node, node])} />
      <fieldset><legend>Optional edges</legend>{fixture.optional.map(([u, v], i) => <Toggle key={i}
        checked={extras.includes(i)} onChange={enabled => setExtras(current => enabled ? [...current, i] : current.filter(value => value !== i))}>
        {u}{arrow}{v}
      </Toggle>)}</fieldset>
    </div>
    <p className="lab-caption">The network uses the names or initials in the bar chart. Each link takes one hop. The starting vertex counts as reached.</p>
    {focus==='direction' && <p>Switching between directed and undirected links changes distances for {changedHops.join(', ') || 'no vertices'}. These rows have a coloured border.</p>}
    {focus==='degree' && <>
      <Metrics items={[[ 'Edges',graph.edges.length ],['Degree sum (ends)',2*graph.edges.length]]}/>
      <p>Each cable supplies two ends. Rings around the ends of extra cables mark the changes.</p>
    </>}
    {focus==='distance' && <><Metrics items={[[ 'Diameter (hops)',Number.isFinite(diameter)?diameter:'Some pairs unreachable' ]]}/>
      {compareRoutes && <p>A to H takes {hopsAH} {hopsAH === 1 ? 'hop' : 'hops'}. {routeBG.join(' → ')} takes {routeBG.length - 1} hops. The bars start at {source}. The diameter considers every starting point.</p>}</>}
    {focus==='groups' && <>
      <Metrics items={[[ 'Components ignoring arrows',components(graph).length ],...(directed?
        [['Strong components',scc.groups.length],['Arrows between groups',scc.edgeCount]]:[])]}/>
      {directed && <p><strong>Mutually reachable groups.</strong> {scc.groups.map(group=>group.join(', ')).join(' · ')}. Internal arrows disappear when each group becomes a vertex.</p>}
    </>}
    {focus==='cuts' && <p><strong>Single failures, ignoring direction.</strong> Bridges {labels(cuts.bridges,'–')}. Cut vertices {cuts.cutVertices.join(', ')||'none'}. Each test removes just one link or vertex.</p>}
    {focus==='trail' && <p><strong>Using the links in either direction.</strong> {euler.status}. Odd vertices {euler.odd.join(', ') || 'none'}. {route.length>0 && 'One trail is '+route.join(' → ')+'.'}</p>}
    {focus==='colour' && <p><strong>Conflicts ignore direction.</strong> {split.bipartite ? 'Two colours suffice.' : 'Odd cycle '+[...split.oddCycle,split.oddCycle[0]].join('–')+'.'} The greedy order uses {colours.count} colours. This is an upper bound.</p>}
    <p className="lab-model-note">Each link counts separately, even when two bridges join the same banks. Distances count hops following the chosen direction. The drawing puts no weight on geometric length.</p>
    <DataTable label="Degrees and distance by vertex" columns={['Vertex', 'Edge ends', ...(directed ? ['In degree', 'Out degree'] : []), 'Distance (hops)']}
      rows={graph.nodes.map(node => [node, degree[node].total, ...(directed ? [degree[node].in, degree[node].out] : []), format(distances[node])])} />
  </>;
}
