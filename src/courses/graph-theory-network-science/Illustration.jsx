import React from 'react';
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

function Label({ x, y, children, size = 19, anchor = 'middle' }) {
  return <text className="graph-figure-label" x={x} y={y} textAnchor={anchor} fontSize={size}>{children}</text>;
}

function Encodings() {
  return <StaticFigure title="What can one link record?" caption="The same system can record adjacency, direction, latency, distinct channels or a group event. The representation determines what can be recovered."
    viewBox="0 0 560 230">
    {[
      ['Undirected', 'Connected', [['A', 'B']]],
      ['Directed', 'A sends to B', [['A', 'B']]],
      ['Weighted', '7 ms', [['A', 'B', '7']]],
      ['Parallel', 'Radio and cable', [['A', 'B'], ['A', 'B']]],
    ].map(([title, detail, edges], i) => <g key={title} transform={`translate(${35 + i * 132} 0)`}>
      <Label x={45} y={38}>{title}</Label>
      <GraphMarks nodes={['A', 'B']} edges={edges} positions={{ A: [14, 91], B: [76, 91] }} directed={i === 1} />
      <Label x={45} y={135} size={15}>{detail}</Label>
    </g>)}
    <ellipse cx="164" cy="186" rx="92" ry="29" fill="none" stroke="var(--chart-secondary)" strokeWidth="3" strokeDasharray="6 4" />
    <Label x={164} y={193}>A · B · C</Label>
    <Label x={362} y={193}>One joint event (hyperedge)</Label>
  </StaticFigure>;
}

function Bridges() {
  return <StaticFigure title="The seven bridges" caption="Four land masses have 3, 5, 3 and 3 bridge ends. Four odd degrees prevent an edge-once trail."
    viewBox="0 0 560 260">
    <GraphMarks {...bridgesOfKonigsberg} marks={{ North: 'N', Island: 'I', East: 'E', South: 'S' }} />
    <Label x={175} y={22}>North · 3</Label>
    <Label x={125} y={137}>Island · 5</Label>
    <Label x={490} y={137}>East · 3</Label>
    <Label x={170} y={254}>South · 3</Label>
  </StaticFigure>;
}

function Planar() {
  const graph = makeGraph(['A', 'B', 'C', 'D'], [['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'D']]);
  return <StaticFigure title="Four faces of a planar K₄" caption="Three faces are bounded by the outer triangle and its links to D. The entire outside is the fourth face. Four vertices minus six edges plus four faces gives two."
    viewBox="0 0 560 260">
    <GraphMarks nodes={graph.nodes} edges={graph.edges.map(([u, v]) => [u, v])}
      positions={{ A: [120, 210], B: [440, 210], C: [280, 30], D: [280, 150] }} />
    <Label x={227} y={126}>Face 1</Label><Label x={333} y={126}>Face 2</Label>
    <Label x={280} y={194}>Face 3</Label><Label x={455} y={51}>Face 4</Label>
  </StaticFigure>;
}

function Matrices() {
  const nodes = ['1', '2', '3', '4', '5', '6'];
  const edges = [['1', '2'], ['2', '3'], ['3', '1'], ['3', '4'], ['4', '5'], ['5', '6']];
  const graph = makeGraph(nodes, edges);
  return <StaticFigure title="Same edges, different representations" caption="The drawing and matrices encode the same six labelled vertices. A has ones at adjacent pairs. The corresponding L records degrees on the diagonal and minus one at edges. Repositioning dots preserves every entry."
    viewBox="0 0 560 205">
    <Label x={97} y={27}>Graph</Label><Label x={275} y={27}>Adjacency A</Label><Label x={460} y={27}>Laplacian L</Label>
    <GraphMarks nodes={nodes} edges={edges} positions={circlePositions(nodes, 95, 112, 67, 59)} />
    <Matrix at={207} matrix={adjacencyMatrix(graph)} />
    <Matrix at={392} matrix={laplacian(graph)} />
  </StaticFigure>;
}

function Matrix({ at, matrix }) {
  const cell = 22;
  return <g transform={`translate(${at} 56)`}>
    {matrix.map((row, i) => row.map((value, j) => <g key={`${i}-${j}`} transform={`translate(${j * cell} ${i * cell})`}>
      <rect width={cell} height={cell} stroke="var(--border)" fill={value ? 'var(--accent-soft)' : 'none'} />
      <Label x={cell / 2} y={16} size={15}>{value === -1 ? '−1' : value}</Label>
    </g>))}
  </g>;
}

function Fiedler() {
  const graph = spectralGraph({ family: 'barbell', size: 4, bridges: 1 });
  const result = spectralSummary(graph);
  return <StaticFigure title="Project a barbell onto its Fiedler vector" caption="The dashed edge is the only link between the cliques. Their Fiedler coordinates have opposite signs. Repeated values are stacked so each vertex remains visible."
    viewBox="0 0 560 310">
    <g transform="translate(0 -14)">
      <GraphMarks nodes={graph.nodes} edges={graph.edges.map(([u, v]) => [u, v])} positions={graph.positions} group={result.side}
        edgeStyle={(u, v) => result.side[u] === result.side[v] ? {} : { stroke: 'var(--danger)', strokeWidth: 3, strokeDasharray: '7 4' }} />
    </g>
    <path d="M65 247H495M280 208V274" fill="none" stroke="var(--text)" strokeDasharray="5 4" />
    {graph.nodes.map((node, i) => {
      const x = 280 + 465 * result.vector[i];
      const y = 222 + 17 * (i % 4);
      return <g key={node}>
        {result.side[node] ? <rect x={x - 5} y={y - 5} width="10" height="10" fill="var(--chart-blue)" />
          : <circle cx={x} cy={y} r={5} fill="var(--chart-secondary)" />}
        <Label x={x + (result.side[node] ? 18 : -18)} y={y + 4} size={12}>{node}</Label>
      </g>;
    })}
    <Label x={280} y={295}>0 · sign split</Label>
  </StaticFigure>;
}

function Centrality() {
  const graph = hubBrokerCentre;
  const categories = { H: 1, B: 2, C: 3 };
  const winners = ['degree', 'betweenness', 'closeness'].map(measure => {
    const [node, value] = rank(measures[measure].score(graph))[0];
    return `${node} · ${measures[measure].label} ${format(value, 3)}`;
  });
  return <StaticFigure title="Three questions give three winners" caption="H has the most immediate contacts. B sits on the greatest share of shortest routes. C has the shortest average distance to others."
    viewBox="0 0 560 294">
    <GraphMarks {...graph} group={categories} />
    {winners.map((label, i) => <Label key={label} x={92 + 188 * i} y={275} size={17}>{label}</Label>)}
  </StaticFigure>;
}

function PageLinks() {
  return <StaticFigure title="Five pages and a dangling end" caption="A directed edge points from the linking page to its target. E has no outgoing arrow. The PageRank transition adds a probability row for E and a jump chance at every step."
    viewBox="0 0 560 260">
    <GraphMarks {...smallWeb} selected="E" />
    <Label x={480} y={33}>Dangling</Label>
  </StaticFigure>;
}

function Families() {
  const graphs = [
    ['Independent pairs', erdosRenyi(16, 0.18, 8)],
    ['Rewired ring', wattsStrogatz(16, 4, 0.12, 8)],
    ['Preferential growth', barabasiAlbert(16, 2, 8)],
  ];
  return <StaticFigure title="Three ways to generate a graph" caption="Independent link choices, rewired local links and degree-biased growth can give different structures. These are one draw from each model, each with 16 vertices."
    viewBox="0 0 560 220">
    {graphs.map(([label, graph], i) => <g key={label}>
      <GraphMarks nodes={graph.nodes} edges={graph.edges.map(([u, v]) => [u, v])}
        positions={circlePositions(graph.nodes, 94 + i * 186, 106, 72, 73)} compact />
      <Label x={94 + 186 * i} y={202} size={17}>{label}</Label>
    </g>)}
  </StaticFigure>;
}

function Timeline() {
  return <StaticFigure title="A path must respect time and transfers" caption="The upper drawing contains both arrows, but A’s message reaches B after B has sent. The lower drawing includes a permitted switch from bus to rail at Hub."
    viewBox="0 0 560 270">
    <Label x={280} y={33}>Timed contacts</Label>
    <GraphMarks nodes={['A', 'B', 'C']} directed edges={[[ 'A', 'B', 'time 8' ], [ 'B', 'C', 'time 5' ]]}
      positions={{ A: [80, 84], B: [280, 84], C: [480, 84] }} />
    <Label x={280} y={154}>Layers with a transfer</Label>
    <GraphMarks nodes={['X', 'B', 'R', 'Y']} directed edges={[[ 'X', 'B', 'bus' ], [ 'B', 'R', 'switch' ], [ 'R', 'Y', 'rail' ]]}
      positions={{ X: [60, 214], B: [208, 197], R: [350, 234], Y: [500, 234] }}
      marks={{ B: 'Hub', R: 'Hub' }} edgeStyle={(u, v) => u === 'B' && v === 'R' ? { strokeDasharray: '6 4' } : {}} />
  </StaticFigure>;
}

function Drivers() {
  return <StaticFigure title="Read a driver candidate from an unmatched target" caption="In the chain A→B→C, the split graph pairs source A to target B and source B to target C. Target A remains unmatched. An input at state A also reaches the two other states."
    viewBox="0 0 560 260">
    <Label x={140} y={28}>Source copies</Label><Label x={420} y={28}>Target copies</Label>
    <GraphMarks nodes={['a', 'b', 'c', 'aa', 'bb', 'cc']} directed edges={[[ 'a', 'bb' ], [ 'b', 'cc' ]]} selected="aa"
      marks={{ a: 'A', b: 'B', c: 'C', aa: 'A', bb: 'B', cc: 'C' }}
      positions={{ a: [140, 72], b: [140, 144], c: [140, 216], aa: [420, 72], bb: [420, 144], cc: [420, 216] }} />
    <Label x={420} y={111} size={14}>Unmatched</Label>
  </StaticFigure>;
}

function MessagePassing() {
  return <StaticFigure title="Both outputs receive both features" caption="For the two-node example, each vertex has its original link plus a self-link. Both outputs receive half of 2 and half of 6, giving 4 in each."
    viewBox="0 0 560 215">
    <Label x={130} y={28}>Inputs</Label><Label x={430} y={28}>Updated features</Label>
    <GraphMarks nodes={['A', 'B', 'C', 'D']} edges={[[ 'A', 'C', '½' ], [ 'A', 'D' ], [ 'B', 'C' ], [ 'B', 'D', '½' ]]} directed
      marks={{ A: '2', B: '6', C: '4', D: '4' }}
      positions={{ A: [130, 73], B: [130, 165], C: [430, 73], D: [430, 165] }}
      edgeStyle={(u, v) => (u === 'A' && v === 'D') || (u === 'B' && v === 'C') ? { strokeDasharray: '6 4' } : {}} />
  </StaticFigure>;
}

function Study() {
  return <StaticFigure title="Make a network result reproducible" caption="Supply a relationship and boundary, the edge list, the measured statistic, the comparison model and one independent check."
    viewBox="0 0 560 170">
    {['Define', 'Record', 'Measure', 'Compare', 'Verify'].map((step, i) => <g key={step} transform={`translate(${14 + i * 109} 0)`}>
      <rect x={0} y={50} width={94} height={65} rx={6} fill="none" stroke="var(--chart-secondary)" strokeWidth={2} />
      <Label x={47} y={89} size={17}>{step}</Label>
      {i < 4 && <path d="M96 83h12m-5-4 5 4-5 4" fill="none" stroke="var(--text)" />}
    </g>)}
  </StaticFigure>;
}
