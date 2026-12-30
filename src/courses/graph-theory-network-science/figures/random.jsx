import React from 'react';
import { across, cycle, degreeGrowth, pairs, ring } from '../labs/cases.js';
import { erdosRenyi, wattsStrogatz } from '../labs/random-model.js';
import { components } from '../labs/graph-core.js';
import { blue, dot, grey, label, line, Net, orange, pair, Plot, teal } from './parts.jsx';

function Fixed() {
  return pair((i) => (
    <>
      <Net pos={{ A: [100, 105], B: [40, 43], C: [160, 43], D: [100, 180] }} edges={i ? cycle('ABC') : ['AB', 'AC', 'AD']} />
      {label(100, 225, i ? '1 triangle' : 'No triangle')}
    </>
  ));
}

function Lottery() {
  const nodes = Array.from({ length: 20 }, (_, i) => i + 1);
  return (
    <>
      {pairs(nodes).map(([a, b]) => (
        <rect
          key={a + '-' + b}
          x={57 + 15 * (b - 2)}
          y={48 + 15 * (a - 1)}
          width="12"
          height="12"
          fill={a === 1 ? orange : blue}
          opacity={a === 1 ? 1 : 0.47}
        />
      ))}
      {label(200, 24, 'Partners for site 1 · sites 2 to 20')}
      {label(40, 54, '1')}
      {label(41, 194, '10')}
      {label(44, 325, '19')}
      {label(153, 249, '190 pairs')}
      {label(153, 275, '10 expected links')}
    </>
  );
}

function Giant() {
  return pair((i) => {
    const graph = erdosRenyi(40, (i + 1) / 39, 12),
      groups = components(graph).sort((a, b) => b.length - a.length);
    const big = groups[0];
    const pos = ring(graph.nodes, 100, 131, 81);
    return (
      <>
        {label(100, 23, 'Expected degree ' + (i + 1))}
        {graph.edges.map(([u, v]) => (
          <g key={u + v}>{line(pos[u], pos[v], big.includes(u) ? teal : grey, false, 1.6)}</g>
        ))}
        {graph.nodes.map((v) => (
          <g key={v}>{dot(...pos[v], big.includes(v) ? teal : grey, big.includes(v) ? 5 : 3)}</g>
        ))}
        {label(100, 246, big.length + ' of 40 · ' + big.length * 2.5 + '%')}
      </>
    );
  });
}

function Lattice({ shortcut = false }) {
  const { nodes, edges } = wattsStrogatz(40, 4, 0, 12),
    pos = ring(nodes, 154, 155, 113);
  return (
    <>
      {edges.map(([a, b]) => {
        const replace = shortcut && a === 'v0' && b === 'v2';
        const near = a === 'v0' || b === 'v0';
        return (
          <g key={a + b}>
            {line(pos[a], pos[replace ? 'v20' : b], replace ? orange : near ? blue : grey, false, near ? 3.5 : 1.3)}
          </g>
        );
      })}
      {nodes.map((v, i) => (
        <g key={v}>{dot(...pos[v], i === 0 || (shortcut && i === 20) ? orange : blue, i === 0 ? 7 : 4)}</g>
      ))}
      {label(154, 20, '0')}
      {label(154, 293, '20')}
      {line(pos.v2, [205, 32], grey)}
      {label(216, 25, '2')}
      {label(332, 99, shortcut ? '0 to 20' : 'At site 0')}
      {label(332, 128, shortcut ? '1 hop' : '4 links')}
      {label(332, 157, shortcut ? 'was 10' : '3 pairs')}
      {label(332, 186, shortcut ? 'hops' : 'of 6')}
    </>
  );
}

function Risk() {
  const p = (18 / 19) ** 19;
  return (
    <>
      {label(200, 28, 'Chance a site has no links')}
      {line([36, 90], [364, 90], grey, false, 22)}
      {line([36, 90], [36 + 328 * p, 90], blue, false, 22)}
      {label(36, 124, '0')}
      {label(36 + 328 * p, 60, (100 * p).toFixed(1) + '%')}
      {label(364, 124, '1')}
      {label(200, 166, 'Expected isolates · ' + (20 * p).toFixed(2) + ' of 20')}
    </>
  );
}

function Range({ motif = false }) {
  const x = (n) => 38 + n * (motif ? 16 : 25);
  const [low, high, value] = motif ? [8, 14, 17] : [3, 10, 12];
  return (
    <>
      {label(200, 20, motif ? 'Mean ± one standard deviation' : 'Range in 99 reference graphs')}
      {line([x(0), 110], [x(motif ? 20 : 13), 110])}
      {line([x(low), 110], [x(high), 110], blue, false, 14)}
      {[0, low, ...(motif ? [11] : []), high, value].map((v) => (
        <g key={v}>
          {line([x(v), 99], [x(v), 121])}
          {label(x(v), 141, v)}
        </g>
      ))}
      {dot(x(value), 110, orange, 7)}
      {label(x(value) - 7, 72, 'Observed')}
      {label(200, 180, 'Triangles')}
    </>
  );
}
export const Motif = () => <Range motif />;

export default {
  'fixed-edge-count': [
    'Keep three friendships, change the pattern',
    'The star has three links and no triangle. Reconnect D’s link between B and C. Now there is one triangle and D is alone. Counting links misses the change.',
    252,
    Fixed,
  ],
  'link-expectation': [
    'Give each pair one chance',
    'Five sites give 5 × 4 ÷ 2 = 10 potential links. At probability 0.2 the expected count is two. The solid lines show one possible draw, with three links.',
    273,
    () => (
      <>
        <Net
          pos={ring('ABCDE', 200, 120, 94)}
          edges={pairs('ABCDE')}
          style={(u, v, i) => (i % 4 === 0 ? { tone: blue, bold: true } : { dashed: true })}
        />
        {label(200, 247, '10 possible · 3 drawn')}
      </>
    ),
  ],
  'pair-lottery': [
    'Each square is one possible phone link',
    'Each row pairs a phone only with later phones. There are 19 + 18 + … + 1 = 190 pairs. With probability 1/19 per pair, expect 10 links.',
    355,
    Lottery,
  ],
  'giant-share': [
    'A large group can leave people out',
    'The larger dots mark one largest group. At seed 12, changing the expected degree from one to two takes it from 8 to 29 of 40 phones. Eleven still lie outside.',
    274,
    Giant,
  ],
  'isolated-risk': [
    'Nineteen chances to miss',
    'At probability 1/19 each of the 19 possible links from a phone fails with chance 18/19. Independence gives (18/19)¹⁹ ≈ 0.358 for missing all of them.',
    194,
    Risk,
  ],
  'ring-lattice': [
    'Two neighbours on either side',
    'Forty stops with four links each give 80 links. Around stop 0 the four neighbours are 38, 39, 1 and 2. Three of their six possible pairs are joined, so clustering is 0.5.',
    316,
    Lattice,
  ],
  'ring-shortcut': [
    'Replace a local link with an express route',
    'Replace 0–2 by 0–20. Previously the fastest route covered 20 positions in jumps of two. Now it takes one hop. The count stays at 80 links.',
    316,
    () => <Lattice shortcut />,
  ],
  'growing-seed': [
    'Count from the starting network',
    'Begin with all six links between four sites. Sixteen arrivals add three links each, giving 6 + 48 = 54. The mean degree is 108 ÷ 20 = 5.4. The lab uses a different start, a star.',
    240,
    () => (
      <>
        <Net
          pos={{ A: [62, 61], B: [178, 61], C: [62, 180], D: [178, 180], E: [326, 120] }}
          edges={[...pairs('ABCD'), ...across('E', 'ABD')]}
          style={(u, v) => (u === 'E' ? { tone: orange, dashed: true } : { tone: blue })}
          rings={['E']}
        />
        {label(120, 216, 'Start · 6 links')}
        {label(316, 211, 'First arrival · +3')}
      </>
    ),
  ],
  'age-curves': [
    'Time to collect more links',
    'The smooth approximation starts each arrival at degree two. At network size 100 it predicts 2√(100/4) = 10 for the early site and 2√(100/25) = 4 for the later one. Actual degrees change in steps.',
    267,
    () => (
      <Plot
        curves={[degreeGrowth(4), degreeGrowth(25)]}
        xmax={100}
        ymax={10}
        ticks={[0, 25, 50, 75, 100]}
        levels={[0, 2, 4, 6, 8, 10]}
        unit="Estimated degree"
        xUnit="Network size"
      >
        {(x, y) => (
          <>
            {label(180, 65, 'Joined at 4', blue)}
            {label(258, 164, 'Joined at 25', teal)}
            {dot(x(100), y(10), blue)}
            {dot(x(100), y(4), teal)}
          </>
        )}
      </Plot>
    ),
  ],
  'null-triangles': [
    'How often did the comparison reach twelve?',
    'All 99 reference graphs gave between 3 and 10 triangles. None reached 12. Include the observation in the count to estimate the upper tail as (0 + 1) ÷ (99 + 1) = 0.01.',
    211,
    Range,
  ],
  'tail-sample': [
    'Only eight points inform the tail',
    'Each mark is one site, ordered by degree. Just 8 of 600, about 1.33%, exceed the chosen threshold. A fit there says little about the other 592 sites.',
    241,
    () => (
      <>
        {Array.from({ length: 600 }, (_, i) => (
          <circle key={i} cx={26 + 8.9 * (i % 40)} cy={52 + 9 * Math.floor(i / 40)} r="3.2" fill={i >= 592 ? orange : blue} />
        ))}
        {label(200, 23, '600 sites · 40 per row')}
        {line([307, 189], [378, 189], orange)}
        {label(317, 215, '8 above cut-off')}
      </>
    ),
  ],
};
