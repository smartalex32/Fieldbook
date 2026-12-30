import React, { useState } from 'react';
import { LabInstrument, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import {
  bfsDistances, bipartition, bridgesAndCutVertices, components, condensation, degrees,
  distanceSummary, eulerStatus, format, greedyColoring, makeGraph, shortestRoute,
} from './graph-core.js';
import { afterRemoval, trail } from './cases.js';
import { exams, explorerFixtures } from './fixtures.js';
import { DataTable, GraphView, NodeShape, ScoreBars, Select, Toggle, tones } from './lab-kit.jsx';

const fixtureOptions = explorerFixtures.map(({ id, name }) => [id, name.split(' (')[0]]);
const shortNames = { Art: 'A', Biology: 'B', Chemistry: 'C', Drama: 'D', North: 'N', South: 'S', Island: 'I', East: 'E', app: 'A', web: 'W', db: 'D', http: 'H', json: 'J', tls: 'T', crypto: 'C' };
// Route optional shortcuts around the intervening vertices in the fixed fixtures.
const curves = {
  'A-H': { archY: -53 }, 'A-D': { archY: 303 }, 'crypto-app': { archY: 313 },
  'tls-web': { bend: 107 }, 'North-South': { bend: 118 }, 'J1-J4': { bend: -100 }, 'W1-W2': { bend: 90 },
};
const labels = (edges, arrow) => edges.map(([u, v]) => `${u}${arrow}${v}`).join(', ') || 'None';

// Fractions along the links. Stagger the numbers where the diagonals cross.
const workerLabelAt = { 'W1-J2': 0.31, 'W2-J1': 0.24, 'W2-J3': 0.17, 'W3-J2': 0.31, 'W4-J4': 0.65 };

function trailStyle(fixture, u, v, index, curve) {
  if (fixture.id === 'konigsberg') {
    if (v === 'Island') {
      const side = (u === 'North' ? 1 : -1) * (index % 2 ? 1 : -1);
      return { bend: side * 60, labelX: index % 2 ? -8 : 8, labelY: 7 };
    }
    if (u === 'Island') return { bend: index === 5 ? -34 : 34, labelY: index === 5 ? 4 : 10 };
    if (v === 'South') return { bend: 180, labelX: -9, labelY: 7 };
    return { labelX: -32, labelY: u === 'North' ? -5 : 19 };
  }
  if (fixture.id === 'workers') {
    if (curve) return { ...curve, labelX: u === 'W1' ? -10 : 7, labelY: 7 };
    const [x1, y1] = fixture.positions[u];
    const [x2, y2] = fixture.positions[v];
    const fraction = workerLabelAt[u + '-' + v] ?? 0.5;
    return { labelX: (fraction - 0.5) * (x2 - x1), labelY: 7 + (fraction - 0.5) * (y2 - y1) };
  }
  if (u === 'crypto' && v === 'app') return { archY: 295, labelY: 7 };
  return { ...curve, labelY: 7 };
}

export default function GraphExplorer({ initialFixture = 'mesh', focus, initialSource }) {
  const [id, setId] = useState(initialFixture);
  const fixture = focus === 'colour' ? exams : explorerFixtures.find(entry => entry.id === id);
  return <LabInstrument className="graph-lab">
    <Explorer key={id} focus={focus} initialSource={initialSource} fixture={fixture} onFixture={setId} />
  </LabInstrument>;
}

function Explorer({ fixture, onFixture, focus, initialSource }) {
  const fixed = ['colour', 'cuts', 'trail'].includes(focus);
  const [directed, setDirected] = useState(!fixed && fixture.directed);
  const [remove, setRemove] = useState('');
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
    return [node, fixed || reachable.includes(node) ? 0 : 1];
  }));
  const compareRoutes = focus === 'distance' && fixture.id === 'mesh';
  const routeBG = compareRoutes ? shortestRoute(graph, 'B', 'G') : [];
  const hopsAH = compareRoutes ? bfsDistances(graph, 'A').H : null;
  const route = parity ? trail(graph) : null;
  const failure = focus === 'cuts' ? afterRemoval(graph, remove) : null;
  const edgeStyle = (u, v, index) => {
    const curve = curves[u + '-' + v];
    if (route) return trailStyle(fixture, u, v, index, curve);
    if (failure?.removed(u, v, index)) return { ...curve, opacity: 0.16 };
    if (routeBG.some((a, i) => {
      const b = routeBG[i + 1];
      return (a === u && b === v) || (!directed && a === v && b === u);
    })) return { stroke: 'var(--chart-secondary)', strokeWidth: 7, ...curve };
    if (focus === 'degree' && index >= fixture.edges.length) {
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
    return { ...curve, opacity: fixed || reachable.includes(u) ? 0.9 : 0.45 };
  };
  const changed = new Set(extras.flatMap(i => fixture.optional[i]));
  let key = 'Squares are unreachable from here.';
  if (routeBG.length) key += ' Heavy links trace a shortest route from B to G.';
  if (focus === 'groups' && directed) key += ' Heavy arrows stay inside a strong component.';
  if (failure) key = 'Dashed links are bridges. Rings mark cut vertices. The removal fades the selected item and its links.';
  if (focus === 'degree') key += ' Extra links have a heavier stroke.';
  if (parity) key = `Squares have odd degree. ${euler.status}.`;
  if (colouring) key = `A link means two exams share a student. Shapes show slots. ${cycle.length ? 'Heavy links trace an odd cycle.' : 'Two groups suffice.'}`;
  const base = bfsDistances(makeGraph(graph.nodes,graph.edges,!directed),source);
  const changedHops = graph.nodes.filter(node=>base[node]!==distances[node]);
  const highlightHops = focus === 'direction' ? changedHops : [];
  return <>
    <StagePair>
      <PlotStage formula={directed ? 'Directed edges' : 'Undirected edges'} status={graph.edges.length + ' edges'}
        captionLeft={fixed ? key : 'The dashed ring marks the source. ' + key}>
        <GraphView label={fixed ? fixture.name : `${fixture.name}, ${directed ? 'directed' : 'undirected'} reading from ${source}`}
          nodes={graph.nodes} edges={graph.edges.map(([u, v], i) => route?.order.length ? [u,v,route.order.indexOf(i)+1] : [u,v])} positions={fixture.positions}
          directed={directed} faded={remove} selected={fixed ? undefined : source} marks={shortNames} edgeStyle={edgeStyle} group={group} overlay={node => (focus === 'degree' && changed.has(node)) ||
            (focus === 'cuts' && !directed && cuts.cutVertices.includes(node)) ?
            <circle r={32} fill="none" stroke="var(--chart-primary)" strokeWidth={3}/> : null} />
      </PlotStage>
      {colouring ? <PlotStage formula="Exam slots" status={colours.count + ' slots'}
        captionLeft={'Visit in order · ' + colours.order.join(' → ')}>
        <ol>{Array.from({length: colours.count}, (_, i) => <li key={i}>
          <svg aria-hidden="true" width="24" height="24" viewBox="-32 -32 64 64" style={{verticalAlign:'middle'}}>
            <NodeShape shape={i} stroke={tones[i]} fill="none" strokeWidth={4}/>
          </svg> {graph.nodes.filter(n => colours.colour[n] === i).join(', ')}
        </li>)}</ol>
      </PlotStage> : failure ? <PlotStage formula="Remaining groups" status={failure.groups.length + ' left'}
        captionLeft={'Full bar · ' + graph.nodes.length + ' vertices. ' + failure.groups.map((g,i) => (i+1)+' · '+g.join(', ')).join('. ')}>
        <ScoreBars label="Group sizes after removal" maximum={graph.nodes.length} rows={failure.groups.map((g,i)=>[i+1,g.length])}/>
      </PlotStage> : parity ? <PlotStage formula="Degree" status={euler.odd.length + ' odd'}
        captionLeft="Borders mark odd degrees. When a trail exists, follow the numbered links in order.">
        <ScoreBars label="Edge ends per vertex" maximum={Math.max(...graph.nodes.map(n => degree[n].total))}
          highlighted={euler.odd} rows={graph.nodes.map(n=>[n,degree[n].total])}/>
      </PlotStage> : focus === 'degree' ? (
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
      {!colouring && <Select name="Network" value={fixture.id} onChange={onFixture} options={fixtureOptions} />}
      {failure && <Select name="Remove" value={remove} onChange={setRemove} options={[['','Nothing'], ...graph.edges.map(([u,v],i)=>[String(i), (i+1)+' · '+u+'–'+v]), ...graph.nodes.map(n=>[n,n])]} />}
      {!fixed && <>
      <Select name="Read edges as" value={directed ? 'directed' : 'undirected'} onChange={value => setDirected(value === 'directed')}
        options={[[ 'directed', 'Directed' ], [ 'undirected', 'Undirected' ]]} />
      <Select name="Source vertex" value={source} onChange={setSource} options={graph.nodes.map(node => [node, node])} /></>}
      <fieldset><legend>Optional edges</legend>{fixture.optional.map(([u, v], i) => <Toggle key={i}
        checked={extras.includes(i)} onChange={enabled => {
          if (Number(remove) >= fixture.edges.length) setRemove('');
          setExtras(current => enabled ? [...current, i] : current.filter(value => value !== i));
        }}>
        {u}{arrow}{v}
      </Toggle>)}</fieldset>
    </div>
    {!fixed && <p className="lab-caption">The network uses the names or initials in the bar chart. Each link takes one hop. The starting vertex counts as reached.</p>}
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
    {focus==='trail' && <p><strong>Using the links in either direction.</strong> {euler.status}. Odd vertices {euler.odd.join(', ') || 'none'}. {route.path.length>0 && 'One trail is '+route.path.join(' → ')+'.'}</p>}
    {focus==='colour' && <p>{split.bipartite ? 'Two colours suffice.' : 'Odd cycle '+[...split.oddCycle,split.oddCycle[0]].join('–')+'.'} The greedy order uses {colours.count} colours. This is an upper bound.</p>}
    {fixture.id === 'konigsberg' && <p>Each link counts separately, even when two bridges join the same banks.</p>}
    {!fixed && <p className="lab-model-note">Distances count hops following the chosen direction. The drawing puts no weight on geometric length.</p>}
    <DataTable label={fixed ? 'Edge ends by vertex' : 'Degrees and distance by vertex'} columns={['Vertex', 'Edge ends', ...(directed ? ['In degree', 'Out degree'] : []), ...(fixed ? [] : ['Distance (hops)'])]}
      rows={graph.nodes.map(node => [node, degree[node].total, ...(directed ? [degree[node].in, degree[node].out] : []), ...(fixed ? [] : [format(distances[node])])])} />
  </>;
}
