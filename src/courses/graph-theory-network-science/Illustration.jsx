import React from 'react';
import { Arrow, HaloLabel, svgColors as c } from '../../components/lab/FigureKit.jsx';
import StaticFigure from '../../components/StaticFigure.jsx';
import { rank, measures } from './labs/centrality-model.js';
import { bridgesOfKonigsberg, hubBrokerCentre, smallWeb } from './labs/fixtures.js';
import { adjacencyMatrix, format, laplacian, makeGraph } from './labs/graph-core.js';
import { GraphMarks, circlePositions } from './labs/lab-kit.jsx';
import { barabasiAlbert, erdosRenyi, wattsStrogatz } from './labs/random-model.js';
import { spectralGraph, spectralSummary } from './labs/spectral-model.js';

const figures = {
  'graph-kinds': Encodings,
  'euler-and-hamilton': Bridges,
  planarity: Planar,
  'adjacency-and-incidence': Matrices,
  'spectral-partitioning': Fiedler,
  'path-centralities': Centrality,
  'spectral-centralities': PageLinks,
  'erdos-renyi': Families,
  'temporal-multilayer': Timeline,
  'synchrony-controllability': Drivers,
  'graph-neural-networks': MessagePassing,
  'network-practice': Study,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}

function Label(props) {
  return <HaloLabel size={22} strokeWidth={5} {...props} />;
}

function Encodings() {
  return <StaticFigure fitPhone title="What can one link record?" caption="The same system can record adjacency, direction, latency, distinct channels or a group event. The representation determines what can be recovered."
    viewBox="0 0 480 330">
    {[
      ['Undirected', 'Connected', [['A', 'B']]],
      ['Directed', 'A sends to B', [['A', 'B']]],
      ['Weighted', 'Latency in ms', [['A', 'B', '7']]],
      ['Parallel', 'Radio and cable', [['A', 'B'], ['A', 'B']]],
    ].map(([title, detail, edges], i) => <g key={title} transform={`translate(${i % 2 * 240} ${Math.floor(i / 2) * 136})`}>
      <Label x={120} y={25}>{title}</Label>
      <GraphMarks nodes={['A', 'B']} edges={edges} positions={{ A: [56, 68], B: [184, 68] }} directed={i === 1}
        edgeStyle={() => ({ stroke: c.primary })} />
      <Label x={120} y={122} size={20} fill={c.muted}>{detail}</Label>
    </g>)}
    <path d="M240 4V265 M10 134H470" stroke={c.grid} />
    <ellipse cx="88" cy="298" rx="76" ry="24" fill={c.secondary} fillOpacity={0.1} stroke={c.secondary} strokeWidth={3} strokeDasharray="6 4" />
    <Label x={88} y={305}>A · B · C</Label>
    <Label x={316} y={305}>Joint event (hyperedge)</Label>
  </StaticFigure>;
}

function Bridges() {
  return <StaticFigure fitPhone title="The seven bridges" caption="Four land masses have 3, 5, 3 and 3 bridge ends. Four odd degrees prevent an edge-once trail."
    viewBox="0 0 560 282">
    <path d="M20 93 H285 Q315 93 328 130 T305 181 H20" fill="none" stroke={c.primary} strokeOpacity={0.15} strokeWidth={36} />
    <GraphMarks {...bridgesOfKonigsberg} marks={{ North: 'N', Island: 'I', East: 'E', South: 'S' }} />
    <Label x={95} y={47}>North · 3</Label>
    <Label x={97} y={137}>Island · 5</Label>
    <Label x={475} y={90}>East · 3</Label>
    <Label x={95} y={228}>South · 3</Label>
  </StaticFigure>;
}

function Planar() {
  const graph = makeGraph(['A', 'B', 'C', 'D'], [['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'D']]);
  return <StaticFigure fitPhone title="Four faces of a planar K₄" caption="Three faces are bounded by the outer triangle and its links to D. The entire outside is the fourth face. Four vertices minus six edges plus four faces gives two."
    viewBox="0 0 490 324">
    <rect x={8} y={8} width={474} height={308} rx={16} fill={c.surfaceMuted} />
    <path d="M245 40 50 278 245 185Z" fill={c.primary} fillOpacity={0.16} />
    <path d="M245 40 440 278 245 185Z" fill={c.secondary} fillOpacity={0.18} />
    <path d="M50 278 245 185 440 278Z" fill={c.accent} fillOpacity={0.2} />
    <GraphMarks nodes={graph.nodes} edges={graph.edges.map(([u, v]) => [u, v])}
      positions={{ A: [50, 278], B: [440, 278], C: [245, 40], D: [245, 185] }} />
    <Label x={187} y={171}>Face 1</Label><Label x={303} y={171}>Face 2</Label>
    <Label x={245} y={253}>Face 3</Label><Label x={402} y={53}>Face 4</Label>
  </StaticFigure>;
}

function Matrices() {
  const nodes = ['1', '2', '3', '4', '5', '6'];
  const edges = [['1', '2'], ['2', '3'], ['3', '1'], ['3', '4'], ['4', '5'], ['5', '6']];
  const graph = makeGraph(nodes, edges);
  return <StaticFigure fitPhone title="Same edges, different representations" caption="The drawing and matrices encode the same six labelled vertices. A has ones at adjacent pairs. The corresponding L records degrees on the diagonal and minus one at edges. The highlighted third row records the three links at vertex 3. Moving the vertices preserves every entry."
    viewBox="0 0 520 375">
    <GraphMarks nodes={nodes} edges={edges}
      positions={{ 1: [65, 41], 2: [65, 109], 3: [160, 75], 4: [252, 75], 5: [344, 75], 6: [436, 75] }}
      edgeStyle={(u, v) => [u, v].includes('3') ? { stroke: c.secondary, strokeWidth: 5 } : {}} />
    <Label x={128} y={165}>Adjacency A</Label><Label x={390} y={165}>Laplacian L</Label>
    <Matrix at={39} matrix={adjacencyMatrix(graph)} />
    <Matrix at={300} matrix={laplacian(graph)} />
  </StaticFigure>;
}

function Matrix({ at, matrix }) {
  const cell = 30;
  return <g transform={`translate(${at} 180)`}>
    {matrix.map((row, i) => row.map((value, j) => <g key={`${i}-${j}`} transform={`translate(${j * cell} ${i * cell})`}>
      <rect width={cell} height={cell} stroke={c.line} fill={i === 2 ? c.secondary : c.primary}
        fillOpacity={i === 2 ? 0.18 : value ? 0.09 : 0} />
      <Label x={cell / 2} y={22} size={20} strokeWidth={0} fill={value ? c.ink : c.muted}>{value === -1 ? '−1' : value}</Label>
    </g>))}
  </g>;
}

function Fiedler() {
  const graph = spectralGraph({ family: 'barbell', size: 4, bridges: 1 });
  const result = spectralSummary(graph);
  return <StaticFigure fitPhone title="Project a barbell onto its Fiedler vector" caption="The dashed edge is the only link between the cliques. Their Fiedler coordinates have opposite signs. Repeated values are stacked so each vertex remains visible."
    viewBox="0 0 560 370">
    <g transform="translate(0 -14)">
      <GraphMarks nodes={graph.nodes} edges={graph.edges.map(([u, v]) => [u, v])} positions={graph.positions} group={result.side}
        edgeStyle={(u, v) => result.side[u] === result.side[v] ? {} : { stroke: 'var(--danger)', strokeWidth: 3, strokeDasharray: '7 4' }} />
    </g>
    <path d="M65 278H495M280 208V312" fill="none" stroke="var(--text)" strokeDasharray="5 4" />
    {graph.nodes.map((node, i) => {
      const x = 280 + 465 * result.vector[i];
      const y = 225 + 30 * (i % 4);
      return <g key={node}>
        {result.side[node] ? <rect x={x - 5} y={y - 5} width="10" height="10" fill="var(--chart-blue)" />
          : <circle cx={x} cy={y} r={5} fill="var(--chart-secondary)" />}
        <Label x={x + (result.side[node] ? 25 : -25)} y={y + 7}>{node}</Label>
      </g>;
    })}
    <Label x={280} y={352}>0 · sign split</Label>
  </StaticFigure>;
}

function Centrality() {
  const graph = hubBrokerCentre;
  const categories = { H: 1, B: 2, C: 3 };
  const winners = ['degree', 'betweenness', 'closeness'].map(measure => {
    const [node, value] = rank(measures[measure].score(graph))[0];
    return [node, measures[measure].label, format(value, 3)];
  });
  return <StaticFigure fitPhone title="Three questions give three winners" caption="H has the most immediate contacts. B sits on the greatest share of shortest routes. C has the shortest average distance to others."
    viewBox="0 0 560 350">
    <GraphMarks {...graph} group={categories} />
    {winners.map(([node, name, value], i) => <g key={node}>
      <Label x={92 + 188 * i} y={296}>{name}</Label>
      <Label x={92 + 188 * i} y={328} fill={c.muted}>{node} · {value}</Label>
    </g>)}
  </StaticFigure>;
}

function PageLinks() {
  return <StaticFigure fitPhone title="Five pages and a dangling end" caption="A directed edge points from the linking page to its target. E has no outgoing arrow. The PageRank transition adds a probability row for E and a jump chance at every step."
    viewBox="0 0 560 260">
    <GraphMarks {...smallWeb} selected="E" group={{ E: 1 }} edgeStyle={(u, v) =>
      v === 'E' ? { stroke: c.secondary, strokeWidth: 4 } : {}} />
    <Label x={452} y={31}>Dangling</Label>
  </StaticFigure>;
}

function Families() {
  const graphs = [
    ['Independent pairs', erdosRenyi(16, 0.18, 8)],
    ['Rewired ring', wattsStrogatz(16, 4, 0.12, 8)],
    ['Preferential growth', barabasiAlbert(16, 2, 8)],
  ];
  return <StaticFigure fitPhone title="Three ways to generate a graph" caption="Independent link choices, rewired local links and degree-biased growth can give different structures. These are one draw from each model, each with 16 vertices."
    viewBox="0 0 560 247">
    {graphs.map(([label, graph], i) => <g key={label}>
      <GraphMarks nodes={graph.nodes} edges={graph.edges.map(([u, v]) => [u, v])}
        positions={circlePositions(graph.nodes, 94 + i * 186, 106, 72, 73)} compact />
      {label.split(' ').map((word, row) =>
        <Label key={word} x={94 + 186 * i} y={206 + row * 27}>{word}</Label>)}
    </g>)}
  </StaticFigure>;
}

function Timeline() {
  return <StaticFigure fitPhone title="A path must respect time and transfers" caption="The upper drawing contains both arrows, but A’s message reaches B after B has sent. The lower drawing includes a permitted switch from bus to rail at Hub (H)."
    viewBox="0 0 560 270">
    <Label x={280} y={33}>Timed contacts</Label>
    <GraphMarks nodes={['A', 'B', 'C']} directed edges={[[ 'A', 'B', 'time 8' ], [ 'B', 'C', 'time 5' ]]}
      positions={{ A: [80, 84], B: [280, 84], C: [480, 84] }} />
    <Label x={280} y={154}>Layers with a transfer</Label>
    <GraphMarks nodes={['X', 'B', 'R', 'Y']} directed edges={[[ 'X', 'B', 'bus' ], [ 'B', 'R', 'switch' ], [ 'R', 'Y', 'rail' ]]}
      positions={{ X: [60, 214], B: [208, 197], R: [350, 234], Y: [500, 234] }}
      marks={{ B: 'H', R: 'H' }} edgeStyle={(u, v) => u === 'B' && v === 'R' ? { strokeDasharray: '6 4' } : {}} />
  </StaticFigure>;
}

function Drivers() {
  return <StaticFigure fitPhone title="Read a driver candidate from an unmatched target" caption="In the chain A→B→C, the split graph pairs source A to target B and source B to target C. Target A remains unmatched. An input at state A also reaches the two other states."
    viewBox="0 0 560 260">
    <Label x={140} y={28}>Source copies</Label><Label x={420} y={28}>Target copies</Label>
    <GraphMarks nodes={['a', 'b', 'c', 'aa', 'bb', 'cc']} directed edges={[[ 'a', 'bb' ], [ 'b', 'cc' ]]} selected="aa"
      marks={{ a: 'A', b: 'B', c: 'C', aa: 'A', bb: 'B', cc: 'C' }}
      positions={{ a: [140, 72], b: [140, 144], c: [140, 216], aa: [420, 72], bb: [420, 144], cc: [420, 216] }} />
    <Label x={305} y={79} fill={c.accent}>Unmatched</Label>
    <Arrow x1={375} y1={72} x2={389} y2={72} color={c.accent} />
  </StaticFigure>;
}

function MessagePassing() {
  return <StaticFigure fitPhone title="Both outputs receive both features" caption="For the two-node example, each vertex has its original link plus a self-link. Solid links carry half of each vertex’s own feature. Dashed links carry half of its neighbour’s feature. Each output is 1 + 3 = 4."
    viewBox="0 0 560 215">
    <Label x={130} y={28}>Inputs</Label><Label x={430} y={28}>Updated features</Label>
    <GraphMarks nodes={['A', 'B', 'C', 'D']} edges={[[ 'A', 'C', '½' ], [ 'A', 'D' ], [ 'B', 'C' ], [ 'B', 'D', '½' ]]} directed
      marks={{ A: '2', B: '6', C: '4', D: '4' }} group={{ A: 0, B: 0, C: 1, D: 1 }}
      positions={{ A: [130, 73], B: [130, 165], C: [430, 73], D: [430, 165] }}
      edgeStyle={(u, v) => (u === 'A' && v === 'D') || (u === 'B' && v === 'C') ? { strokeDasharray: '6 4' } : {}} />
  </StaticFigure>;
}

function Study() {
  return <StaticFigure fitPhone title="Make a network result reproducible" caption="Supply a relationship and boundary, the edge list, the measured statistic, the comparison model and one independent check."
    viewBox="0 0 470 312">
    {[
      ['Define', 'Three stations and paths'],
      ['Record', 'A–B and B–C'],
      ['Measure', 'A to C takes two hops'],
      ['Compare', 'Add A–C for one hop'],
      ['Verify', 'Trace both routes by hand'],
    ].map(([step, example], i) => <g key={step} transform={`translate(12 ${10 + i * 61})`}>
      <rect width={120} height={42} rx={8} fill={c.secondary} fillOpacity={0.08} stroke={c.secondary} strokeWidth={2} />
      <Label x={60} y={29} size={20} strokeWidth={0}>{step}</Label>
      <Label x={140} y={29} size={20} anchor="start">{example}</Label>
      {i < 4 && <Arrow x1={60} x2={60} y1={43} y2={59} color={c.muted} />}
    </g>)}
  </StaticFigure>;
}
