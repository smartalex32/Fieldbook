import React from 'react';
import { hubBrokerCentre, smallWeb, twoClusterMesh } from '../labs/fixtures.js';
import { clustering } from '../labs/graph-core.js';
import { measures, rank } from '../labs/centrality-model.js';
import { blue, label, line, Mesh, meshPos, Net, Path, teal } from './parts.jsx';

function Leaders() {
  const scores = ['degree', 'closeness', 'betweenness'].map((key) => rank(measures[key].score(hubBrokerCentre))[0]);
  const pos = {
    H: [102, 122],
    p: [83, 36],
    q: [31, 135],
    r: [137, 201],
    s: [175, 45],
    C: [198, 113],
    B: [264, 170],
    S: [310, 94],
    T: [370, 57],
  };
  return (
    <>
      <Net pos={pos} edges={hubBrokerCentre.edges} rings={scores.map(([v]) => v)} />
      {scores.map(([v, value], i) => (
        <g key={v}>
          {label(200, 263 + i * 27, v + ' · ' + ['Degree', 'Closeness', 'Route credit'][i] + ' = ' + Number(value.toFixed(5)))}
        </g>
      ))}
    </>
  );
}

function Split() {
  const pos = { A: [200, 31], B: [41, 113], C: [200, 195], D: [359, 113] };
  return (
    <>
      <Net pos={pos} edges={['BA', 'AD', 'BC', 'CD']} style={(u, v, i) => ({ tone: i < 2 ? blue : teal, dashed: i >= 2 })} />
      {label(200, 83, 'Via A · ½')}
      {label(200, 144, 'Via C · ½')}
    </>
  );
}

function Web() {
  return (
    <>
      <Net
        pos={{ A: [54, 53], B: [172, 53], C: [109, 164], D: [250, 164], E: [343, 53] }}
        edges={smallWeb.edges}
        directed
        rings={['E']}
        style={(u, v) => ({ tone: blue, bend: ['AC', 'CA'].includes(u + v) ? 34 : 0 })}
      />
      {label(198, 216, 'From E · redistribute')}
      {Array.from('ABCDE').map((v, i) => (
        <g key={i}>
          {line([198, 229], [48 + 76 * i, 256], teal, true)}
          {label(48 + 76 * i, 273, v + ' · ⅕')}
        </g>
      ))}
    </>
  );
}

function Triangles() {
  const { local } = clustering(twoClusterMesh);
  return (
    <>
      {['ABC', 'BCD', 'EFG', 'FGH'].map((tri, i) => (
        <polygon
          key={i}
          points={Array.from(tri)
            .map((n) => meshPos[n].join(','))
            .join(' ')}
          fill={i % 2 ? teal : blue}
          opacity=".22"
        />
      ))}
      <Mesh values={Object.fromEntries(Object.entries(local).map(([v, x]) => [v, x === 1 ? '1' : x > 0.5 ? '⅔' : '⅓']))} />
    </>
  );
}

export default {
  'contact-count': [
    'Two people tie for the most calls',
    'Each link is one call. B and C each take part in two calls. The counts 1 + 2 + 2 + 1 give six ends for three calls.',
    151,
    () => <Path nodes="ABCD" rings={['B', 'C']} values={[1, 2, 2, 1]} />,
  ],
  'incoming-calls': [
    'Receiving and making calls',
    'A and C both call B. C also calls D. B receives two calls and makes none. Arrows point towards the person answering.',
    162,
    () => (
      <>
        <Path nodes="ABCD" edges={['AB', 'CB', 'CD']} directed rings={['B']} values={[0, 2, 0, 1]} />
        {label(200, 24, 'Incoming calls')}
      </>
    ),
  ],
  'path-centralities': [
    'Three questions, three leaders',
    'H has five neighbours. C reaches eight others in a total of 13 hops. B earns 12.5 shares of shortest routes between other pairs. The scores use different units.',
    347,
    Leaders,
  ],
  'split-credit': [
    'Two equally short routes',
    'From B to D either route takes two hops. A receives half the credit. For closeness from A, the distances sum to 1 + 1 + 2 = 4, giving 3/4.',
    231,
    Split,
  ],
  'neighbour-score': [
    'Follow a link, then allow a restart',
    'A sends its half to B. Page B has no outgoing links so it shares its half equally. Keep 80% of the result and add 0.1 to each page to get (0.3, 0.7).',
    236,
    () => (
      <>
        <Path nodes="AB" x0={129} x1={310} directed y={47} style={() => ({ tone: blue })} />
        {['Start', 'Follow', 'Restart'].map((v, i) => (
          <g key={i}>
            {label(50, 100 + 48 * i, v)}
            {[
              [0.5, 0.5],
              [0.25, 0.75],
              [0.3, 0.7],
            ][i].map((a, j) => (
              <g key={j}>
                {line([78 + 181 * j, 100 + 48 * i], [78 + 181 * j + a * 103, 100 + 48 * i], j ? teal : blue, false, 9)}
                {label(196 + j * 173, 100 + 48 * i, a)}
              </g>
            ))}
          </g>
        ))}
      </>
    ),
  ],
  'spectral-centralities': [
    'A page with no way out',
    'Solid arrows are recorded links. No page links to D. At E the model redistributes probability equally to all five pages, including E. Dashed lines show that rule.',
    305,
    Web,
  ],
  'mesh-wedges': [
    'Four triangles, two measures of closure',
    'The average of the eight local shares is ⅔. Counting neighbour pairs instead gives three closed pairs per triangle, so 12 of 20 close. That gives 0.6.',
    227,
    Triangles,
  ],
  'lost-pairs': [
    'An isolated site changes the denominator',
    'Only AB, BC and AC are reachable. They cover three of six pairs. Their mean distance is (1 + 1 + 2) ÷ 3 = 4/3 hops. D adds no zero-length route.',
    161,
    () => (
      <Path nodes="ABCD" edges={['AB', 'BC']} squares={['D']} values={['0 hops', '1 hop', '2 hops', 'No route']} rings={['A']} />
    ),
  ],
};
