import React from 'react';
import { across, cableTrees, chain, cycle, pairs, refinementTree, ring, row } from '../labs/cases.js';
import { bridgesOfKonigsberg } from '../labs/fixtures.js';
import { degrees, greedyColoring, makeGraph } from '../labs/graph-core.js';
import { blue, grey, label, Net, orange, pair, teal } from './parts.jsx';

function Rename({ extra = false, missing = false }) {
  return pair((i) => {
    const ids = i ? '497' : 'ABC',
      pos = i ? { 4: [31, 141], 9: [96, 60], 7: [167, 141] } : { A: [30, 141], B: [100, 141], C: [170, 141] };
    return (
      <>
        {label(100, 22, i ? (extra ? 'Link added' : 'Redrawn') : 'Original')}
        {missing && (
          <path
            d={i ? 'M44 152 Q100 182 154 152' : 'M42 128 Q100 55 158 128'}
            stroke={grey}
            fill="none"
            strokeDasharray="2 5"
            strokeWidth="2.5"
          />
        )}
        <Net
          pos={pos}
          edges={extra && i ? cycle(ids) : chain(ids)}
          rings={missing ? [] : [ids[1]]}
          squares={missing ? [ids[1]] : []}
          diamonds={missing ? [ids[2]] : []}
          colours={missing ? { [ids[1]]: teal, [ids[2]]: orange } : {}}
          style={(u, v, j) => (j === 2 ? { tone: orange, bold: true } : { tone: blue })}
        />
        {missing && <>{label(100, 187, i ? '4–7 absent' : 'A–C absent')}</>}
        {!missing && label(100, 187, i && extra ? '3 links · cycle' : '2 links · no cycle')}
      </>
    );
  });
}

export function Triangle({ ac = 9, omit, cut, weights = true }) {
  const { cables } = cableTrees(ac);
  const pos = { A: [32, 153], B: [100, 49], C: [168, 153] };
  return (
    <Net
      pos={pos}
      edges={cables}
      style={(u, v, j) => {
        const removed = omit === u + v;
        return {
          tone: removed ? grey : cut && j === 2 ? orange : cut && u !== cut && v !== cut ? grey : blue,
          dashed: removed,
          bold: !removed && (!cut || (j !== 2 && (u === cut || v === cut))),
          text: weights ? cables[j][2] + ' m' : null,
          dx: [-21, 21, 0][j],
          dy: [-9, -9, cut ? -16 : 21][j],
        };
      }}
    />
  );
}

function Local() {
  return pair((i) => {
    const pos = i ? { ...ring('ABC', 100, 66, 42), ...ring('DEF', 100, 185, 42) } : ring('ABCDEF', 100, 125, 83);
    return (
      <>
        <Net pos={pos} edges={i ? [...cycle('ABC'), ...cycle('DEF')] : cycle('ABCDEF')} r={14} />
        {label(100, 246, i ? '2 components' : '1 component')}
      </>
    );
  });
}

function Bridges() {
  const d = degrees(bridgesOfKonigsberg),
    pos = { North: [145, 35], Island: [145, 136], South: [145, 237], East: [310, 136] };
  return (
    <>
      <Net
        pos={pos}
        r={21}
        edges={bridgesOfKonigsberg.edges}
        marks={Object.fromEntries(Object.keys(pos).map((v) => [v, d[v].total]))}
        style={(u, v, i) => ({ bend: [-53, 53, -53, 53][i] ?? 0, tone: i < 4 ? blue : teal, bold: true })}
      />
      {Object.entries(pos).map(([v, [x, y]]) => (
        <g key={v}>{label(x + (v === 'East' ? 48 : -78), y, v)}</g>
      ))}
    </>
  );
}

const planar = { A: [38, 198], B: [200, 30], C: [362, 198], D: [200, 141] };
function Redraw() {
  return pair((i) => (
    <>
      <Net
        pos={
          i
            ? { A: [24, 173], B: [100, 44], C: [176, 173], D: [100, 121] }
            : { A: [37, 173], B: [37, 47], C: [163, 47], D: [163, 173] }
        }
        edges={pairs('ABCD')}
        r={13}
        style={(u, v) => ({ tone: ['AC', 'BD'].includes(u + v) ? orange : blue })}
      />
      {label(100, 215, i ? 'No crossings' : '1 crossing')}
    </>
  ));
}

function Faces() {
  return (
    <>
      {[
        ['A', 'B', 'D'],
        ['B', 'C', 'D'],
        ['C', 'A', 'D'],
      ].map((ids, i) => (
        <polygon
          key={i}
          points={ids.map((n) => planar[n].join(',')).join(' ')}
          fill={[blue, teal, orange][i]}
          opacity=".18"
        />
      ))}
      <Net pos={planar} edges={pairs('ABCD')} />
      {label(139, 131, '1')}
      {label(261, 131, '2')}
      {label(200, 177, '3')}
      {label(200, 235, '4 · Outside')}
    </>
  );
}

function Ceiling() {
  return pair((i) => (
    <>
      <Net
        pos={i ? { ...row('ABC', 61, 32, 168), ...row('DEF', 179, 32, 168) } : ring('ABCDE', 100, 121, 76)}
        edges={i ? across('ABC', 'DEF') : pairs('ABCDE')}
        squares={i ? ['D', 'E', 'F'] : []}
        r={14}
      />
      {label(100, 20, i ? 'K₃,₃' : 'K₅')}
      {label(100, 224, i ? '9 links > 8' : '10 links > 9')}
    </>
  ));
}

function Odd() {
  return pair((i) => {
    const ids = i ? 'ABCDE' : 'ABCDEF';
    return (
      <>
        <Net
          pos={ring(ids, 100, 112, 77)}
          edges={cycle(ids)}
          r={14}
          colours={{ B: teal, D: teal, F: teal }}
          squares={['B', 'D', 'F']}
          style={(u, v) => (u === 'E' && v === 'A' ? { tone: orange, bold: true } : {})}
        />
        {label(100, 227, i ? 'A and E clash' : 'Two slots work')}
      </>
    );
  });
}

function Timetables() {
  return ['ABCD', 'ADBC'].map((order, i) => {
    const edges = chain('ABCD');
    const { colour, count } = greedyColoring(makeGraph([...'ABCD'], edges), order);
    const y = i * 117;
    return (
      <g key={order}>
        {label(200, y + 19, [...order].join(' then ') + ' · ' + count + ' slots')}
        <Net
          pos={row('ABCD', y + 59)}
          edges={edges}
          colours={Object.fromEntries([...order].map((v) => [v, [blue, teal, orange][colour[v]]]))}
        />
        {[...'ABCD'].map((v, j) => (
          <g key={v}>{label(38 + j * 108, y + 94, 'Slot ' + (colour[v] + 1))}</g>
        ))}
      </g>
    );
  });
}

function CountSides() {
  return (
    <>
      <Faces />
      {pairs('ABCD').map(([a, b]) => {
        const [x, y] = planar[a],
          [u, v] = planar[b];
        return (
          <g
            key={a + b}
            transform={`translate(${(x + u) / 2} ${(y + v) / 2}) rotate(${(Math.atan2(v - y, u - x) * 180) / Math.PI})`}
          >
            {[-1, 1].map((side) => (
              <line key={side} x1="0" x2="0" y1={side * 4} y2={side * 12} stroke={teal} strokeWidth={3} />
            ))}
          </g>
        );
      })}
      {label(200, 270, '4 faces × 3 sides = 12 = 2 × 6 edges')}
    </>
  );
}
function Arms() {
  return pair((i) => {
    const { edges, marks, neighbours } = refinementTree(i === 1);
    return (
      <>
        {label(100, 21, i ? 'Arms 1, 1, 3' : 'Arms 1, 2, 2')}
        <Net
          pos={{ A: [100, 105], B: [100, 52], C: [53, 144], D: [151, 144], E: i ? [151, 232] : [53, 194], F: [151, 191] }}
          edges={edges}
          rings={['A']}
          r={14}
          marks={marks}
        />
        {label(100, 277, 'Sees {' + neighbours.join(', ') + '}')}
      </>
    );
  });
}

export default {
  'count-edge-sides': [
    'Count each edge twice',
    'Each tick marks one side of an edge. Include the three ticks outside the triangle when counting the fourth face.',
    295,
    CountSides,
  ],
  'refine-arms': [
    'What does the centre see?',
    'Start with identical labels. Round one gives the same six degrees in each tree. In round two, compare the neighbours of the only vertex labelled 3. Their labels differ, so no renaming can match these trees.',
    302,
    Arms,
  ],
  'splice-tour': [
    'Join two closed walks at B',
    'Follow A–B–C–A. At B, take the extra loop B–D–E–B before continuing to C. The numbers give the order of all six crossings.',
    206,
    () => (
      <Net
        pos={{ A: [49, 41], B: [200, 103], C: [49, 165], D: [351, 41], E: [351, 165] }}
        edges={chain('ABDEBCA')}
        style={(_, __, i) => ({
          text: i + 1,
          tone: i > 0 && i < 4 ? teal : blue,
          bold: true,
          dx: [0, 0, 24, 0, 0, -24][i],
          dy: [-19, -19, 0, 19, 19, 0][i],
        })}
      />
    ),
  ],
  'greedy-order': [
    'Change the booking order',
    'Use the first available slot for each exam. Booking A and D first puts both in slot 1. B takes slot 2, so C needs a third slot even though two would do.',
    231,
    Timetables,
  ],
  'map-rename': [
    'The middle station survives',
    'Each map gives 1 + 2 + 1 = 4 link ends. B and 9 are the only stations with two neighbours. The bend changes no connections.',
    216,
    Rename,
  ],
  'loop-witness': [
    'A new link breaks the match',
    'The extra link from 7 to 4 creates a three-edge cycle. Renaming stations cannot change the link count from two to three.',
    216,
    () => <Rename extra />,
  ],
  'tree-break': [
    'Take out the long cable',
    'Remove the dashed 9 m cable AC. The other two still reach all three buildings. Remove either of those and one building loses its connection.',
    218,
    () =>
      pair((i) => (
        <>
          <Triangle omit={i ? 'AC' : null} />
          {label(100, 201, i ? 'Tree · 10 m' : 'Loop · 19 m')}
        </>
      )),
  ],
  'tree-cut': [
    'Check which cable leaves each side',
    'The thick line marks the chosen cable. Across the cut around A, 4 m beats 9 m. Around C, 6 m beats 9 m. Each unique shortest crossing is required. The tree needs 4 + 6 = 10 m.',
    257,
    () =>
      pair((i) => (
        <>
          <circle cx={i ? 168 : 32} cy={153} r={27} stroke={teal} strokeDasharray="5 4" strokeWidth={2.5} fill="none" />
          {label(i ? 179 : 21, 196, 'Cut', teal)}
          {label(100, 200, 'Longer crossing', orange)}
          <Triangle cut={i ? 'C' : 'A'} />
          {label(100, 233, i ? 'From C · choose BC' : 'From A · choose AB')}
        </>
      )),
  ],
  'paired-path': [
    'Check the missing link too',
    'Pair A with 4, B with 9 and C with 7. Shapes match across drawings. Dots mark the missing pair. Of three possible pairs, the remaining one is absent on both sides.',
    216,
    () => <Rename missing />,
  ],
  'cycle-twins': [
    'Same neighbour counts, different wiring',
    'Each vertex sees two neighbours, so each drawing has 6 × 2 ÷ 2 = 6 links. A count based only on identical neighbour labels misses the split into two triangles.',
    275,
    Local,
  ],
  'euler-and-hamilton': [
    'Four places with odd counts',
    'Each line is a different river crossing. The counts add to 3 + 5 + 3 + 3 = 14 ends. A single trail can have only two unpaired ends, so it cannot use all seven bridges once.',
    274,
    Bridges,
  ],
  'vertex-tour': [
    'A tour below the degree guarantee',
    'Follow A through F and close the loop at A. Every degree is 2, below 6 ÷ 2 = 3. Dirac’s sufficient condition misses this valid tour.',
    248,
    () => (
      <Net
        pos={ring('ABCDEF', 200, 124, 94)}
        edges={cycle('ABCDEF')}
        directed
        rings={['A']}
        style={() => ({ tone: blue })}
      />
    ),
  ],
  'crossing-redraw': [
    'The same six cables, redrawn',
    'Move D inside the triangle ABC. Each of four sites still connects to the other three. The count stays 4 × 3 ÷ 2 = 6, while the crossing disappears.',
    242,
    Redraw,
  ],
  planarity: [
    'Remember the outside region',
    'The connected drawing has four vertices, six edges and four faces including the outside. Euler’s count is 4 − 6 + 4 = 2.',
    260,
    Faces,
  ],
  'edge-ceiling': [
    'Two ways to exceed a planar limit',
    'A simple planar graph on five vertices has at most 3 × 5 − 6 = 9 edges. For a simple bipartite planar graph on six, the tighter limit is 2 × 6 − 4 = 8. Both examples exceed their limit.',
    254,
    Ceiling,
  ],
  'exam-triangle': [
    'Three exams force three slots',
    'A, B and C conflict in pairs. D conflicts only with A, so it can share slot 2 with B. This timetable reaches the lower bound of three.',
    227,
    () => (
      <>
        <Net
          pos={{ A: [200, 64], B: [64, 161], C: [201, 161], D: [330, 64] }}
          edges={['AB', 'AC', 'BC', 'AD']}
          colours={{ B: teal, C: orange, D: teal }}
          squares={['B', 'D']}
        />
        {label(200, 26, 'Slot 1')}
        {label(64, 199, 'Slot 2')}
        {label(201, 199, 'Slot 3')}
        {label(330, 26, 'Slot 2')}
      </>
    ),
  ],
  'odd-loop': [
    'Try alternating two slots',
    'The sixth exam takes a different slot from the first. With five exams the last and first take the same slot even though they conflict.',
    254,
    Odd,
  ],
};
