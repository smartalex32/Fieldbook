import React from 'react';
import { across, column, cycle, pairs, ring, row, traffic } from '../labs/cases.js';
import { flowLab, matchingLab, rerouteCrate } from '../labs/flow-model.js';
import { blue, grey, label, line, Mesh, Net, orange, pair, teal } from './parts.jsx';

function Rota({ path = false }) {
  const options = [
    ['W1', 'J1'],
    ['W1', 'J2'],
    ['W2', 'J1'],
  ];
  return pair((i) => {
    const pos = path
      ? row(['W2', 'J1', 'W1', 'J2'], 92, 26, 174)
      : { W1: [44, 53], W2: [44, 151], J1: [155, 53], J2: [155, 151] };
    return (
      <>
        <Net
          pos={pos}
          edges={options}
          r={path ? 18 : 20}
          squares={['J1', 'J2']}
          style={(u, v, j) => (i === Number(j > 0) ? { tone: teal, bold: true } : { dashed: true })}
        />
        {label(100, path ? 145 : 204, i ? '2 assigned' : '1 assigned')}
      </>
    );
  });
}

function Cover({ short = false }) {
  const { edges, matching, cover } = matchingLab();
  const pos = short
    ? { ...column(['W1', 'W2', 'W3'], 90, 45, 186), ...column(['J1', 'J2'], 310, 72, 160) }
    : { ...column(['W1', 'W2', 'W3', 'W4'], 87, 41, 251), ...column(['J1', 'J2', 'J3', 'J4'], 313, 41, 251) };
  return (
    <>
      <Net
        pos={pos}
        edges={edges.filter(([u]) => u in pos)}
        r={20}
        rings={short ? ['J1', 'J2'] : cover}
        squares={Object.keys(pos).filter((s) => s[0] === 'J')}
        style={(u, v) =>
          !short && matching.some(([a, b]) => u === a && v === b) ? { tone: teal, bold: true } : { dashed: !short }
        }
      />
      {label(200, short ? 232 : 301, short ? '3 workers · 2 jobs' : '3 rings · 3 assignments')}
    </>
  );
}

function Conflict() {
  const pos = { A: [33, 48], B: [167, 48], C: [33, 179], D: [167, 179] };
  return pair((i) => (
    <>
      <Net
        pos={pos}
        edges={i ? ['AD', 'BC', 'CD'] : ['AB', 'AC', 'BD']}
        rings={['A', 'D']}
        style={(a, b) => (a + b === 'AD' ? { tone: orange, bold: true } : { tone: blue })}
      />
      {label(100, 225, i ? 'Missing pairs' : 'Conflicts')}
    </>
  ));
}

function Cut() {
  return [false, true].map((remove, i) => (
    <g key={i} transform={'translate(0 ' + i * 202 + ')'}>
      <Mesh cut={!remove} remove={remove ? 'D' : null} />
      {label(200, 22, remove ? 'Remove D · 3 + 4' : 'Remove DE · 4 + 4')}
      {!remove && (
        <>
          {line([171, 110], [230, 110], grey, true)}
          {line([190, 96], [210, 124], orange, false, 4)}
        </>
      )}
    </g>
  ));
}

function Crates({ cut = false }) {
  const { flow, side } = flowLab({ bottleneck: 6, sourceSide: ['A', 'B'] });
  return (
    <>
      {cut && (
        <rect
          x={7}
          y={11}
          width={169}
          height={225}
          rx={25}
          fill={blue}
          fillOpacity={0.09}
          stroke={blue}
          strokeDasharray="5 4"
        />
      )}
      <Net
        pos={{ S: [37, 123], A: [140, 40], B: [140, 202], C: [258, 89], T: [357, 165] }}
        directed
        edges={flow}
        style={(u, v, i) => {
          const crosses = side.includes(u) && !side.includes(v);
          return {
            tone: cut ? (crosses ? orange : grey) : blue,
            dashed: cut && crosses,
            bend: i === 5 ? 62 : 0,
            text: cut ? (crosses ? flow[i][2] : null) : flow[i][3] + '/' + flow[i][2],
            dx: [-12, -11, -24, 7, 12, 0, 17][i],
            dy: [-13, 15, 0, -17, 9, 17, -13][i],
          };
        }}
      />
      {label(200, 265, cut ? 'Leaving S, A, B · crates/h' : 'Flow / capacity · crates/h')}
    </>
  );
}

export function Roads({ open = true }) {
  const { roads, drivers, minutes } = traffic(open);
  return (
    <>
      <Net
        pos={{ S: [42, 124], A: [200, 41], B: [200, 207], T: [358, 124] }}
        directed
        edges={roads}
        style={(u, v, i) => {
          const used = !open || ![1, 2].includes(i);
          return {
            tone: used ? blue : grey,
            dashed: !used,
            text: roads[i][2] + ' min',
            dx: [-11, 11, -11, 11, 33][i],
            dy: [-17, -17, 20, 20, 0][i],
          };
        }}
      />
      {label(200, 254, drivers + ' on SA and BT · ' + minutes + ' min')}
    </>
  );
}

function Reroute() {
  const { roads, booked, change, after } = rerouteCrate();
  return [booked, change, after].map((active, i) => (
    <g key={i} transform={'translate(0 ' + i * 145 + ')'}>
      {label(200, 17, ['First booking · 1 crate/h', 'Change · cancel A to B', 'New bookings · 2 crates/h'][i])}
      <Net
        pos={{ S: [38, 84], A: [200, 52], B: [200, 117], T: [362, 84] }}
        edges={i === 1 ? change : roads}
        directed
        style={(u, v) => ({
          tone: u + v === 'BA' ? orange : active.includes(u + v) ? teal : grey,
          dashed: !active.includes(u + v),
        })}
      />
    </g>
  ));
}

function DepotCut() {
  return (
    <>
      {line([200, 36], [200, 174], grey, true)}
      {label(200, 16, 'Cut')}
      <Net
        pos={{ D: [41, 106], A: [121, 60], B: [121, 151], C: [279, 60], E: [279, 151], S: [359, 106] }}
        edges={['DA', 'DB', 'AC', 'BE', 'CS', 'ES']}
        directed
        style={(u, v, j) => (j === 2 || j === 3 ? { tone: teal } : {})}
      />
      {label(41, 65, 'Depot')}
      {label(359, 65, 'Shop')}
      {label(157, 37, '5', teal)}
      {label(157, 129, '3', teal)}
      {label(200, 203, '5 + 3 = 8 boxes per hour')}
    </>
  );
}
function Ramsey() {
  return (
    <>
      {label(200, 20, 'A knows B, C and D')}
      <Net
        pos={{ A: [200, 108], B: [200, 55], C: [90, 150], D: [310, 150] }}
        r={14}
        edges={['AB', 'AC', 'AD', 'BC', 'CD', 'DB']}
        style={(u, v, i) => (i < 3 ? { tone: teal, bold: true } : { dashed: true })}
      />
      {pair((i) => (
        <>
          {label(100, 204, i ? 'Strangers' : 'Acquaintances')}
          <Net pos={ring('ABCDE', 100, 305, 73)} edges={cycle(i ? 'ACEBD' : 'ABCDE')} r={14} />
        </>
      ))}
    </>
  );
}

export default {
  'ramsey-six': [
    'Which three people form a group?',
    'Above, any dashed pair who know each other make a triangle with A. If none do, B, C and D are strangers to one another. Below, neither the five-person cycle nor its complement has a triangle.',
    404,
    Ramsey,
  ],
  'road-cut': [
    'How many boxes can cross?',
    'Every box going from depot D to shop S crosses the dashed cut. The two crossing roads can carry at most eight boxes per hour together.',
    226,
    DepotCut,
  ],
  'undo-shipment': [
    'Cancel a booking to ship one more crate',
    'Each road carries at most one crate per hour. Dashed roads are empty. Follow S to B, undo A to B, then add A to T. The two final routes go via A and via B.',
    436,
    Reroute,
  ],
  'rota-fork': [
    'Free the only job W2 can do',
    'Solid lines are assignments. Moving W1 from J1 to J2 frees J1 for W2. One change makes room for 2 − 1 = 1 more worker.',
    231,
    Rota,
  ],
  'shared-gate': [
    'How many different jobs are available?',
    'The rings mark the only jobs these three workers can do, J1 and J2. Even if every job goes to someone, 3 − 2 = 1 worker must wait.',
    257,
    () => <Cover short />,
  ],
  'alternating-jobs': [
    'Trade one assignment for two',
    'Start at free W2. Follow the unused link to J1, the assigned link back to W1 and the unused link to J2. Swap dashed and solid links to gain one job.',
    174,
    () => <Rota path />,
  ],
  'job-cover': [
    'Three people or jobs cover every option',
    'J1, J2 and W4 touch all seven options. Each ring can take part in at most one assignment. The three solid links reach that bound.',
    327,
    Cover,
  ],
  'conflict-flip': [
    'Turn every missing pair into a link',
    'Four guests give six possible pairs. Three conflict, leaving three edges in the complement. A and D can sit together because their link appears only on the right.',
    254,
    Conflict,
  ],
  'triangle-limit': [
    'Twelve links without a triangle',
    'Join each of three sites to each of four others. That makes 3 × 4 = 12 links. Any three sites include two on the same side with no link between them.',
    220,
    () => (
      <>
        <Net
          pos={{ ...row('ABC', 44, 76, 324), ...row('DEFG', 171, 39, 361) }}
          edges={across('ABC', 'DEFG')}
          squares={['D', 'E', 'F', 'G']}
        />
      </>
    ),
  ],
  'mesh-cut': [
    'Losing a cable and losing a relay',
    'Removing DE leaves two groups of four. Removing D also erases BD and CD, leaving three on the left and four on the right.',
    406,
    Cut,
  ],
  'shared-vertex': [
    'Two routes rely on C',
    'A–C–D and A–B–C–E–D share no edge. Both need C, so a single vertex failure can stop both routes.',
    211,
    () => (
      <Net
        pos={{ A: [31, 158], B: [106, 43], C: [200, 158], D: [369, 158], E: [294, 43] }}
        edges={['AC', 'CD', 'AB', 'BC', 'CE', 'ED']}
        rings={['C']}
        style={(u, v, i) => (i < 2 ? { tone: blue, bold: true } : { tone: teal, dashed: true })}
      />
    ),
  ],
  'crate-balance': [
    'Follow eight crates per hour',
    'At B, four arrive from S and one from A. Two leave for C and three for T. The five sent by C and three sent by B deliver eight to T each hour.',
    292,
    Crates,
  ],
  'crate-cut': [
    'No more than eight can leave this side',
    'Only the dashed arrows leave the shaded group. AC, BC and BT can carry 3 + 2 + 3 = 8 crates per hour. A feasible flow of eight proves this is the maximum.',
    292,
    () => <Crates cut />,
  ],
  'timetable-bounds': [
    'How many slots might be saved?',
    'Four classes conflict in every pair. They require at least four slots. A valid timetable using six leaves a gap of 6 − 4 = 2. The conflicts of E and F are not drawn, so this picture alone cannot tell whether they could share a slot.',
    241,
    () => (
      <>
        <Net pos={{ A: [49, 46], B: [161, 46], C: [49, 154], D: [161, 154] }} edges={pairs('ABCD')} />
        {Array.from('ABCDEF', (name, i) => (
          <g key={name}>
            {line([248, 32 + 29 * i], [360, 32 + 29 * i], i < 4 ? blue : teal, false, 7)}
            {label(224, 32 + 29 * i, i + 1)}
            {label(377, 32 + 29 * i, name)}
          </g>
        ))}
        {label(106, 211, 'Four-way conflict')}
        {label(301, 211, 'Six slots used')}
      </>
    ),
  ],
  'driver-shortcut': [
    'A free link that slows the trip',
    'The dashed roads each cost 45 minutes. Each solid outer leg takes its driver count divided by 100 in minutes. Sending all 4,000 via the shortcut gives 40 + 0 + 40 = 80 minutes. Splitting them evenly without it gives 20 + 45 = 65.',
    281,
    Roads,
  ],
};
