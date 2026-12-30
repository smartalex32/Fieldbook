import React from 'react';
import { chain, cycle, row } from '../labs/cases.js';
import { adjacencyMatrix, laplacian, makeGraph } from '../labs/graph-core.js';
import { processFixtures, processSeries } from '../labs/process-model.js';
import { spectralGraph, spectralSummary, spectralSweep } from '../labs/spectral-model.js';
import { arrow, blue, dot, grey, label, line, Matrix, Net, orange, pair, Path, Plot, teal } from './parts.jsx';

function Adjacency() {
  const nodes = Array.from('123456'),
    edges = [...cycle('123'), ...chain('3456')];
  const rows = adjacencyMatrix(makeGraph(nodes, edges));
  return (
    <>
      <Net
        pos={{ 1: [35, 56], 2: [150, 56], 3: [93, 114], 4: [93, 169], 5: [35, 221], 6: [150, 221] }}
        edges={edges}
        rings={['3']}
        style={(u, v) => ([u, v].includes('3') ? { tone: orange, bold: true } : {})}
      />
      <Matrix {...{ rows }} x={232} y={66} step={27} columns={nodes} names={nodes} activeRow={2} />
      {label(299, 18, 'To')}
      {label(293, 250, 'From 3 · sum = 3')}
    </>
  );
}

function Minor() {
  const nodes = Array.from('ABC'),
    edges = cycle(nodes),
    rows = laplacian(makeGraph(nodes, edges));
  return (
    <>
      <Matrix {...{ rows }} x={173} y={54} step={31} columns={nodes} names={nodes} />
      <rect x={158} y={39} width={62} height={62} stroke={orange} strokeWidth={3} fill="none" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={'translate(' + 133 * i + ' 0)'}>
          <Net
            pos={{ A: [67, 174], B: [27, 245], C: [107, 245] }}
            edges={edges}
            r={14}
            style={(a, b, j) => (i === j ? { dashed: true } : { tone: blue, bold: true })}
          />
          {label(67, 283, 'Omit ' + edges[i].join(''))}
        </g>
      ))}
    </>
  );
}

export function Cliques({ vector = false, isolated = false }) {
  const graph = spectralGraph({ family: 'barbell' }),
    result = spectralSummary(graph);
  const pos = {
    A1: [163, 101],
    A2: [101, 157],
    A3: [34, 101],
    A4: [101, 43],
    B1: [237, 101],
    B2: [299, 43],
    B3: [366, 101],
    B4: [299, 157],
  };
  const side = (v) => (isolated ? v === 'A3' : Boolean(result.side[v]));
  return (
    <>
      <Net
        pos={pos}
        edges={graph.edges}
        r={18}
        colours={Object.fromEntries(graph.nodes.map((n) => [n, side(n) ? teal : blue]))}
        squares={graph.nodes.filter(side)}
        style={(u, v) => (side(u) !== side(v) ? { tone: orange, dashed: true, bold: true } : {})}
      />
      {vector && (
        <>
          {line([200, 191], [200, 328], grey, true)}
          {label(200, 348, '0')}
          {label(55, 348, '−0.4')}
          {label(345, 348, '+0.4')}
          {graph.nodes.map((v, i) => {
            const j = i % 4,
              y = 208 + 35 * j,
              x = 200 + 360 * result.vector[i];
            return (
              <g key={v}>
                {line([200, y], [x, y], side(v) ? teal : blue, false, 3)}
                {dot(x, y, side(v) ? teal : blue)}
                {label(side(v) ? 373 : 27, y, v)}
              </g>
            );
          })}
        </>
      )}
    </>
  );
}

function Alternation() {
  const { history, stationary } = processSeries({
    fixture: makeGraph(['A', 'B'], [['A', 'B']]),
    mode: 'walk',
    steps: 5,
  });
  const visits = history.map(([a], i) => [i, a]);
  return (
    <Plot
      curves={[[], visits.map(([t]) => [t, stationary[0]])]}
      xmax={5}
      ymax={1}
      ticks={[0, 1, 2, 3, 4, 5]}
      levels={[0, 0.5, 1]}
      unit="Probability at A"
      xUnit="Step"
    >
      {(x, y) => (
        <>
          {visits.map(([step, value]) => (
            <g key={step}>
              {line([x(step), y(0)], [x(step), y(value)], blue, false, 3)}
              {dot(x(step), y(value), blue)}
            </g>
          ))}
          {label(340, 101, 'Half', teal)}
        </>
      )}
    </Plot>
  );
}

function Parcel() {
  const { history } = processSeries({ fixture: processFixtures[1], mode: 'walk', steps: 5 });
  return history.map((values, i) => (
    <g key={i}>
      {label(49, 44 + i * 93, 'Step ' + i)}
      <Path
        nodes="ABCD"
        x0={114}
        x1={367}
        y={44 + i * 93}
        values={values.map((v) => (v === 0.5 ? '½' : v))}
        rings={Array.from('ABCD').filter((n, j) => values[j])}
      />
    </g>
  ));
}

function Sweep() {
  const graph = makeGraph([...'ABCD'], chain('ABCD'));
  return spectralSweep(graph).map(({ left, crossing, smaller }, i) => {
    const x = 92 + 108 * i,
      y = 34 + 118 * i;
    return (
      <g key={i}>
        <Net
          pos={row('ABCD', y)}
          edges={graph.edges}
          squares={left}
          style={(a, b) => (left.includes(a) !== left.includes(b) ? { tone: orange, bold: true } : {})}
        />
        {line([x, y - 22], [x, y + 22], teal, true, 3)}
        {Object.values(row('ABCD', y)).map(([x], j) => (
          <g key={j}>{label(x, y + 34, ['1', '½', '−½', '−1'][j])}</g>
        ))}
        {label(200, y + 67, 'Conductance = ' + crossing + ' / ' + smaller)}
      </g>
    );
  });
}

export default {
  'sweep-path': [
    'Move the cut one stop at a time',
    'Sorting these numbers from highest to lowest puts the stops in path order. Add one square to the left side at each step. Every cut crosses one link, but the middle cut has three ends on each side and gives the lowest ratio.',
    360,
    Sweep,
  ],
  'relay-row': [
    'A row selects the readings to add',
    'B receives from A and C. Match the row (1, 0, 1) to readings (1, 5, 2). The total at B is 1 × 1 + 0 × 5 + 1 × 2 = 3 signal units.',
    201,
    () => (
      <>
        <Path edges={['AB', 'CB']} directed values={[1, 5, 2]} rings={['B']} />
        {label(200, 21, 'Readings in signal units')}
        <Matrix rows={[[1, 0, 1]]} columns={['A', 'B', 'C']} names={['B']} x={94} y={173} step={34} activeRow={0} />
        {arrow([187, 173], [221, 173])}
        <rect x="233" y="154" width="146" height="36" rx="5" stroke={teal} fill={teal} fillOpacity=".1" />
        {label(306, 173, 'Total at B = 3')}
      </>
    ),
  ],
  'preserved-shape': [
    'Does a swap scale both entries alike?',
    'The first pair stays fixed. The second pair changes sign. The third pair has no single multiplier, so it is not an eigenvector of the swap.',
    304,
    () => (
      <>
        {label(61, 20, 'Before')}
        {label(198, 20, 'After')}
        {label(307, 20, 'Multiplier')}
        {[
          [2, 2, '× 1'],
          [1, -1, '× −1'],
          [3, 1, 'None'],
        ].map(([a, b, text], i) => (
          <g key={i} transform={`translate(0 ${i * 89 + 53})`}>
            {label(61, 0, a)}
            {label(61, 37, b)}
            {label(198, 0, b)}
            {label(198, 37, a)}
            {arrow([81, 0], [176, 37], teal)}
            {arrow([81, 37], [176, 0], blue)}
            {label(307, 18, text)}
          </g>
        ))}
      </>
    ),
  ],
  'adjacency-and-incidence': [
    'Read row 3 across the table',
    'The highlighted row has ones in columns 1, 2 and 4. They correspond to the three heavy links. A zero in column 3 means there is no self-loop.',
    279,
    Adjacency,
  ],
  'signed-column': [
    'A minus at departure, a plus at arrival',
    'Read the AB column from top to bottom. A sends, B receives and C takes no part. The sum is −1 + 1 + 0 = 0.',
    219,
    () => (
      <>
        <Net
          pos={{ A: [58, 43], B: [58, 112], C: [58, 181] }}
          edges={chain('ABC')}
          directed
          style={(u, v, i) => ({ tone: i ? grey : orange, text: u + v, dx: 34, dy: 0 })}
        />
        <Matrix
          rows={[
            [-1, 0],
            [1, -1],
            [0, 1],
          ]}
          columns={['AB', 'BC']}
          names={['A', 'B', 'C']}
          x={257}
          y={75}
          step={44}
          activeColumn={0}
        />
      </>
    ),
  ],
  'two-hop-product': [
    'Only B can be the middle step',
    'Multiply row A by column C and add. The three products are 0, 1 and 0. One walk of exactly two hops goes from A to C.',
    230,
    () => (
      <>
        <Path directed y={43} style={() => ({ tone: blue })} />
        <Matrix
          rows={[
            [0, 1, 0],
            [0, 1, 0],
          ]}
          columns={['A', 'B', 'C']}
          names={['Row A', 'Col C']}
          x={180}
          y={142}
          step={47}
          activeColumn={1}
        />
      </>
    ),
  ],
  'edge-energy': [
    'The larger disagreement counts more',
    'Subtract from left to right. A minus B is −2 and B minus C is +1. Squaring and adding gives 4 + 1 = 5 square units.',
    185,
    () => (
      <>
        <Path values={[1, 3, 2]} style={(a, b, i) => ({ text: i ? '+1' : '−2', tone: i ? teal : blue, bold: !i })} />
        {label(200, 157, 'Squared gaps · 4 + 1 = 5')}
      </>
    ),
  ],
  'flat-blocks': [
    'Zero cost with two different readings',
    'Without BC the only edge is AB, where (1 − 1)² = 0. C can have a reading of 3 without creating any disagreement across a link.',
    170,
    () => (
      <>
        <Path values={[1, 1, 3]} edges={['AB']} squares={['C']} />
        {label(278, 73, 'No link')}
      </>
    ),
  ],
  'tree-minor': [
    'Three choices of a link to leave out',
    'Keep the outlined square after removing row C and column C from the triangle’s Laplacian. The remaining determinant is 2 × 2 − (−1) × (−1) = 3. The solid links show each possible tree.',
    310,
    Minor,
  ],
  'spectral-partitioning': [
    'One sign change across thirteen links',
    'The signed bars give each vertex its entry in the second eigenvector. Only A1–B1 crosses zero. Reversing every sign exchanges the groups and leaves the same cut.',
    376,
    () => <Cliques vector />,
  ],
  'cut-volume': [
    'How large is the cut relative to its side?',
    'Each group contains six links and one end of the crossing link. The ratio is 1 ÷ (2 × 6 + 1) = 1/13. Isolate A3 instead and all three of its ends cross, giving 3/3 = 1.',
    447,
    () => (
      <>
        <Cliques />
        {label(200, 202, 'Separate the groups · 1/13')}
        <g transform="translate(0 217)">
          <Cliques isolated />
          {label(200, 202, 'Isolate A3 · 3/3')}
        </g>
      </>
    ),
  ],
  'parcel-steps': [
    'Where might the parcel be?',
    'Starting from A, the parcel must go to B. It then chooses A or C with equal chance. Each row sums to one. One actual parcel takes just one route.',
    299,
    Parcel,
  ],
  'traffic-balance': [
    'Equal traffic on AB',
    'At stationarity A holds 1/6 and must go to B. B holds 2/6 and goes to A half the time. Each direction carries 1/6 per step.',
    205,
    () => (
      <>
        <Path nodes="ABCD" edges={['BC', 'CD']} x0={45} x1={355} y={90} />
        {arrow([64, 82], [129, 82])}
        {arrow([129, 98], [64, 98], teal)}
        {label(94, 57, '1/6')}
        {label(94, 120, '1/6')}
        {['1/6', '2/6', '2/6', '1/6'].map((value, i) => (
          <g key={i}>{label(45 + (310 * i) / 3, 149, value)}</g>
        ))}
        {label(200, 179, 'Stationary shares')}
      </>
    ),
  ],
  'alternating-walk': [
    'An alternating walk misses the steady share',
    'On a single link the parcel switches ends every step. Starting at A gives probabilities 1, 0, 1, 0, 1, 0 at A. Half at each end would be stationary, but the walk never settles there.',
    264,
    Alternation,
  ],
};
