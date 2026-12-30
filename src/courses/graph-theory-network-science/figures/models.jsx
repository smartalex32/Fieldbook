import React from 'react';
import { across, chain } from '../labs/cases.js';
import { twoClusterMesh } from '../labs/fixtures.js';
import { bfsDistances, degrees } from '../labs/graph-core.js';
import { blue, grey, label, Mesh, Net, orange, pair, Path, teal } from './parts.jsx';

function Stops({ east = false }) {
  return (
    <>
      <Path
        directed={east}
        y={76}
        rings={['A']}
        values={east ? ['2 others', '1 other', '0 others'] : ['Start', '1 hop', '2 hops']}
        style={() => ({ tone: blue })}
      />
      {label(200, 23, east ? 'Eastbound service' : 'Two-way service')}
    </>
  );
}

function Channels() {
  return pair((i) => (
    <>
      {label(100, 22, i ? 'Cable lost' : 'Two channels')}
      <Net
        pos={{ S1: [32, 115], S2: [168, 115] }}
        r={19}
        edges={
          i
            ? [['S1', 'S2']]
            : [
                ['S1', 'S2'],
                ['S1', 'S2'],
              ]
        }
        style={(a, b, j) => ({
          bend: j ? 75 : -75,
          tone: j ? blue : teal,
          dashed: !j,
          text: j ? 'Cable' : 'Radio',
          dy: j ? 18 : -17,
        })}
      />
      {label(100, 206, i ? '1 link' : '2 links')}
    </>
  ));
}

function Jobs() {
  return (
    <>
      <Net
        pos={{ W1: [42, 56], W2: [42, 150], J1: [156, 56], J2: [156, 150] }}
        edges={across(['W1', 'W2'], ['J1', 'J2'])}
        squares={['J1', 'J2']}
        colours={{ J1: teal, J2: teal }}
        r={20}
      />
      <Net pos={{ W1: [251, 103], W2: [357, 103] }} edges={[['W1', 'W2']]} r={20} />
      {label(99, 203, '4 job options')}
      {label(304, 203, '1 worker pair')}
    </>
  );
}

function Impossible() {
  const pos = { A: [97, 104], B: [97, 36], C: [36, 152], D: [158, 152] };
  return (
    <>
      <Net pos={pos} edges={['AB', 'AC', 'AD']} marks={{ A: 3, B: 3, C: 1, D: 1 }} rings={['A']} />
      <g transform="translate(201 0)">
        <Net pos={pos} edges={[]} ghost={['A']} marks={{ A: 0, B: 2, C: 0, D: 0 }} rings={['B']} />
      </g>
      {label(98, 200, 'Ends requested')}
      {label(300, 200, 'Still needed')}
    </>
  );
}

function Imports() {
  const pos = { web: [58, 94], http: [192, 40], tls: [322, 94] };
  return (
    <>
      <Net
        pos={pos}
        r={26}
        edges={chain(['web', 'http', 'tls']).concat([['tls', 'web']])}
        directed
        style={() => ({ tone: teal })}
      />
      {label(192, 138, 'One group · web, http, tls')}
      <g transform="translate(0 155)">
        <Net
          pos={{ app: [39, 82], loop: [176, 42], db: [176, 131], json: [342, 131], crypto: [342, 42] }}
          edges={[
            ['app', 'loop'],
            ['app', 'db'],
            ['loop', 'json'],
            ['db', 'json'],
            ['loop', 'crypto'],
          ]}
          r={31}
          directed
          marks={{ loop: 'group' }}
          colours={{ loop: teal }}
        />
      </g>
    </>
  );
}

function Meetings() {
  return pair((i) => (
    <>
      {!i && <ellipse cx="100" cy="99" rx="93" ry="87" fill={teal} fillOpacity=".12" stroke={teal} strokeWidth={2} />}
      <Net pos={{ A: [100, 54], B: [45, 135], C: [155, 135] }} edges={i ? ['AB', 'BC', 'AC'] : []} />
      {label(100, 208, i ? 'Three meetings, or one?' : 'One meeting')}
      {i === 1 && label(100, 232, 'The pairs cannot say')}
    </>
  ));
}

function Routes() {
  return ['ABA', 'ABCA', 'ABC'].map((route, i) => (
    <g key={route} transform={`translate(${i * 132} 0)`}>
      <Net
        pos={{ A: [20, 115], B: [68, 37], C: [116, 115] }}
        r={13}
        edges={['AB', 'BC', 'CA']}
        style={(_, __, j) => {
          const used = route.includes(['AB', 'BC', 'CA'][j]);
          return { tone: used ? teal : grey, dashed: !used, bold: used };
        }}
      />
      {label(68, 158, ['Walk', 'Trail', 'Path'][i])}
      {label(68, 185, [...route].join('–'))}
    </g>
  ));
}

function BowTie() {
  return (
    <>
      <ellipse cx="200" cy="91" rx="78" ry="77" fill={teal} fillOpacity=".1" stroke={teal} strokeWidth="2" />
      <Net
        pos={{ I: [40, 110], A: [158, 110], B: [200, 47], C: [241, 110], O: [355, 110], T: [89, 201] }}
        edges={['IA', 'AB', 'BC', 'CA', 'CO', 'IT']}
        directed
        style={(u, v) => ({ tone: v === 'T' ? orange : blue })}
      />
      {label(40, 68, 'In')}
      {label(355, 68, 'Out')}
      {label(200, 195, 'Strong core')}
      {label(89, 242, 'Tendril')}
    </>
  );
}

export default {
  'web-branches': [
    'Who can reach the loop?',
    'I reaches the core, and the core reaches O. The branch from I ends at T. Neither T nor the core can reach the other.',
    265,
    BowTie,
  ],
  'route-repeats': [
    'Which stops or links repeat?',
    'Follow the solid links in the order shown. A–B–A uses one link twice. A–B–C–A is both a trail and a cycle, but it repeats A so it is not a path.',
    210,
    Routes,
  ],
  'meeting-group': [
    'Who met together?',
    'The outline includes all three people in a single event. Each line on the right records only a pair.',
    255,
    Meetings,
  ],
  'stop-chain': [
    'A journey with no direct link',
    'Each edge joins consecutive bus stops. From A to C, ride one link to B and one more to C. The two hops need no direct A–C service.',
    148,
    Stops,
  ],
  'one-way-stop': [
    'Who can travel east?',
    'Follow each arrow from its tail to its tip. From A you can reach two other stops. From C there is no outgoing service on this map.',
    148,
    () => <Stops east />,
  ],
  'graph-kinds': [
    'One line per channel',
    'Removing the cable leaves 2 − 1 = 1 radio link. Erasing the only line on a merged map would show zero links and hide the surviving channel.',
    233,
    Channels,
  ],
  'job-projection': [
    'Which job do the workers share?',
    'Two workers can each do two jobs. Their four links become one worker pair when you keep only workers. The pair alone cannot name either job.',
    232,
    Jobs,
  ],
  'mesh-ends': [
    'Count plugs at each relay',
    'A and H have two ends each. The other six have three each. Divide 6 × 3 + 2 × 2 = 22 ends by two to get 11 cables.',
    228,
    () => {
      const d = degrees(twoClusterMesh);
      return <Mesh rings={['A', 'H']} values={Object.fromEntries(twoClusterMesh.nodes.map((n) => [n, d[n].total]))} />;
    },
  ],
  'impossible-degrees': [
    'An even total that cannot be wired',
    'Give one three-plug device all three possible neighbours. The other still needs two plugs, but both one-plug devices are full. A simple graph cannot repeat a cable.',
    230,
    Impossible,
  ],
  'repeat-route': [
    'Back at the starting relay',
    'A to B to C to A uses three different links. There are four visits but just three distinct vertices. The ring marks the repeated stop.',
    225,
    () => (
      <>
        <Net
          pos={{ A: [70, 168], B: [200, 42], C: [330, 168] }}
          edges={['AB', 'BC', 'CA']}
          rings={['A']}
          directed
          style={(u, v, i) => ({ text: i + 1, dx: [-16, 16, 0][i], dy: i === 2 ? 20 : -12, tone: blue })}
        />
      </>
    ),
  ],
  'mesh-layers': [
    'First arrival from A, in hops',
    'Search B and C, then D, then E, then F and G, then H. The route A–B–D–E–F–H takes five hops. Every link costs one hop.',
    226,
    () => (
      <Mesh
        rings={['A']}
        values={bfsDistances(twoClusterMesh, 'A')}
        style={(u, v) => (['AB', 'BD', 'DE', 'EF', 'FH'].includes(u + v) ? { tone: teal, bold: true } : {})}
      />
    ),
  ],
  'import-chain': [
    'One connected chain, three separate packages',
    'Ignore the arrows and the three packages form one group. Follow the arrows and no pair can reach each other both ways. Each package is its own strong component.',
    168,
    () => <Path nodes={['web', 'http', 'tls']} r={26} directed values={['Group 1', 'Group 2', 'Group 3']} />,
  ],
  'import-collapse': [
    'Replace a dependency loop with one vertex',
    'The return arrow from tls to web closes a loop. Replace those three packages by one group. That leaves 7 − 3 + 1 = 5 vertices and five arrows between groups. The json package stays separate.',
    336,
    Imports,
  ],
};
