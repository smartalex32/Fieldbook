import React from 'react';
import { messages, onwardContacts, packageSnapshot, row } from '../labs/cases.js';
import { Mesh, Net, Path, Plot, blue, dot, grey, label, line, orange, teal } from './parts.jsx';

function Loops({ xs }) {
  return xs.map((x) => <circle key={x} cx={x} cy={48} r={16} fill="none" stroke={blue} strokeWidth={2.5} />);
}

export function Layer({ end, compare = false }) {
  const { input, output } = messages(end);
  const xs = [54, 200, 346];
  return (
    <>
      {label(200, 13, 'Input readings with self-links')}
      <Loops xs={xs} />
      {label(231, 39, '×1/3', blue, 'start')}
      <Path
        x0={54}
        x1={346}
        y={77}
        marks={input}
        edges={['AB', 'CB']}
        directed
        style={() => ({ tone: blue, text: '×1/√6', dy: -18 })}
      />
      {xs.map((x, i) => (
        <g key={x}>
          {label(x, 114, 'ABC'[i] + ' · ' + [2, 3, 2][i] + ' inputs')}
          {line([x, 204], [x, 204 - 13 * output[i]], teal, false, 16)}
          {label(x, 226, output[i].toFixed(3), teal)}
        </g>
      ))}
      {compare && line([177, 204 - (13 * (end + 2)) / 3], [223, 204 - (13 * (end + 2)) / 3], orange, true, 3)}
      {line([22, 204], [378, 204])}
      {label(200, 256, compare ? 'Dashed mark · plain mean at B' : 'Output at each relay', compare ? orange : teal)}
      {label(200, 285, 'B = 2/√6 + 0/3 + ' + end + '/√6 ≈ ' + output[1].toFixed(3))}
    </>
  );
}

function Packages({ complete, y }) {
  const { nodes, edges, reached } = packageSnapshot(complete);
  return (
    <g transform={'translate(0 ' + y + ')'}>
      <Net pos={row(nodes, 51, 52, 348)} edges={edges} directed r={33} colours={{ lexer: complete ? blue : grey }} />
      {label(200, 111, edges.length + (complete ? ' links' : ' link') + ' · ' + reached + ' reachable including app')}
    </g>
  );
}

function RepeatedLayers() {
  let input = { A: 2, B: 0, C: 4 };
  return Array.from({ length: 9 }, (_, layer) => {
    const values = Object.values(input);
    const { output } = messages(input.C, input);
    input = { A: output[0], B: output[1], C: output[2] };
    const row = [0, 1, 3, 8].indexOf(layer);
    if (row < 0) return null;
    return (
      <g key={layer} transform={`translate(0 ${row * 100})`}>
        {label(49, 50, 'Layer ' + layer)}
        {values.map((v, i) => (
          <g key={i}>
            {line([130 + i * 110, 66], [130 + i * 110, 66 - v * 14], i === 1 ? teal : blue, false, 24)}
            {label(130 + i * 110, 84, 'ABC'[i] + ' · ' + v.toFixed(2))}
          </g>
        ))}
        {line([90, 66], [381, 66])}
      </g>
    );
  });
}

export default {
  'smooth-features': [
    'Can we still tell A and C apart?',
    'Repeat the same layer without training. A and C lose their initial difference. With symmetric scaling on this path the limiting values are proportional to the square root of each input count, so B stays higher.',
    407,
    RepeatedLayers,
  ],
  'broken-relay': [
    'Two denominators for the same survivors',
    'B fails, leaving A alone and C linked to D. The largest group contains half of the four original devices and two thirds of the survivors.',
    146,
    () => (
      <>
        <Path nodes="ABCD" edges={['CD']} ghost={['B']} squares={['C', 'D']} colours={{ C: teal, D: teal }} y={54} />
        {label(200, 110, '2/4 original · 2/3 surviving', teal)}
      </>
    ),
  ],
  'lost-neighbour': [
    'A second relay goes offline',
    'B needs two live neighbours. Losing A leaves only C, so B fails at the next check. C has no such requirement.',
    209,
    () => (
      <>
        <Path edges={['BC']} ghost={['A']} y={36} />
        {label(200, 78, 'A lost · B has 1 of 2')}
        <Path edges={[]} ghost={['A', 'B']} y={138} />
        {label(200, 181, 'B fails · C remains')}
      </>
    ),
  ],
  'removal-mesh': [
    'Which relay fails matters',
    'Losing D breaks the mesh into groups of three and four. Losing A leaves all seven survivors connected. Both fractions use the original eight relays.',
    425,
    () => (
      <>
        <Mesh remove="D" squares={['E', 'F', 'G', 'H']} />
        {label(200, 201, 'Without D · largest group 4/8')}
        <g transform="translate(0 207)">
          <Mesh remove="A" />
          {label(200, 201, 'Without A · largest group 7/8')}
        </g>
      </>
    ),
  ],
  'branching-limit': [
    'How many routes continue?',
    'In the large tree-like model each arrival leaves three other links. If two thirds of sites fail independently, one onward neighbour remains on average. This is a limit for that model.',
    259,
    () => (
      <Plot
        curves={[onwardContacts(4)]}
        xmax={1}
        ymax={3}
        ticks={[0, 0.33, 0.67, 1]}
        levels={[0, 1, 2, 3]}
        unit="Expected onward neighbours"
        xUnit="Fraction removed"
      >
        {(x, y) => (
          <>
            {line([x(2 / 3), y(1)], [x(2 / 3), y(0)], grey, true)}
            {dot(x(2 / 3), y(1))}
            {label(x(2 / 3), y(1) - 30, '2/3 removed', orange)}
          </>
        )}
      </Plot>
    ),
  ],
  'graph-neural-networks': [
    'Averaging erases the difference',
    'Each relay keeps a link to itself and receives from its neighbour. Both apply the same rule, half of 2 plus half of 6, so both output 4.',
    187,
    () => (
      <>
        <Loops xs={[94, 306]} />
        <Path nodes="AB" x0={94} x1={306} y={77} marks={{ A: 2, B: 6 }} values={['A outputs 4', 'B outputs 4']} />
        {label(200, 158, '2/2 + 6/2 = 4', teal)}
      </>
    ),
  ],
  'weighted-message': [
    'Weight the two ends of each link',
    'The arrows show the messages arriving at B. Count a self-link once in each row. A and C each have weight sum 2 before scaling, B has 3. B gets (2 + 4)/√6, about 2.449. A plain three-way average gives 2.',
    306,
    () => <Layer end={4} />,
  ],
  'package-proof': [
    'Which packages could the app use?',
    'The import list gives a two-hop path to lexer. It cannot tell us whether any of these packages ran yesterday.',
    173,
    () => (
      <>
        <Packages complete y={0} />
        {label(200, 148, 'Calls yesterday · unknown', orange)}
      </>
    ),
  ],
  'snapshot-check': [
    'Check the saved links first',
    'The second snapshot omits the link from parser to lexer. From app, the number of reachable packages falls from three to two, counting app itself.',
    269,
    () => (
      <>
        <Packages complete y={0} />
        <Packages complete={false} y={132} />
      </>
    ),
  ],
};
