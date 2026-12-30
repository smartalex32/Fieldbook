import React from 'react';
import { column, relaxation } from '../labs/cases.js';
import { processFixtures, processSeries } from '../labs/process-model.js';
import { svgColors } from '../../../components/lab/FigureKit.jsx';
import { Matrix, Mesh, Net, Path, Plot, arrow, blue, dot, grey, label, line, orange, pair, teal } from './parts.jsx';

function Decay({ mesh = false }) {
  const rate = mesh ? 0.290725 : 2,
    initial = mesh ? 1 : 4,
    end = mesh ? 12 : 2;
  return (
    <Plot
      curves={[relaxation(rate, initial, end)]}
      xmax={end}
      ymax={initial}
      ticks={mesh ? [0, 3.44, 8, 12] : [0, 0.5, 1, 1.5, 2]}
      levels={[0, initial / 2, initial]}
      unit={mesh ? 'Remaining fraction' : 'Temperature gap (°C)'}
      xUnit="Time (s)"
    >
      {(x, y) => {
        const t = x(1 / rate),
          h = y(initial / Math.E);
        return (
          <>
            {line([t, h], [t, y(0)], grey, true)}
            {line([62, h], [t, h], grey, true)}
            {dot(t, h)}
            {label(t + 18, h - 9, mesh ? '0.368' : '1.472 °C', blue, 'start')}
          </>
        );
      }}
    </Plot>
  );
}

function stateColours(vertices, active, recovered = []) {
  return Object.fromEntries(
    [...vertices].map((v) => [v, recovered.includes(v) ? svgColors.warning : active.includes(v) ? blue : teal]),
  );
}

function Adoption() {
  const fixture = processFixtures.find((f) => f.id === 'path');
  const { history } = processSeries({ fixture, mode: 'cascade', steps: 3 });
  return history.map((values, i) => {
    const active = fixture.nodes.filter((v, j) => values[j]);
    return (
      <g key={i}>
        {label(51, 35 + 60 * i, 'Tick ' + i)}
        <Path nodes="ABCD" x0={119} y={35 + 60 * i} squares={active} colours={stateColours('ABCD', active)} />
      </g>
    );
  });
}

function Phases() {
  return pair((i) => (
    <>
      {label(100, 21, i ? 'Aligned' : 'Opposite')}
      <circle cx={100} cy={100} r={63} fill="none" stroke={grey} strokeDasharray="4 4" />
      {arrow([100, 94], [163, 94])}
      {arrow([100, 106], [i ? 163 : 37, 106], teal)}
      {dot(100, 100, grey, 3)}
      {label(100, 191, i ? '(1 + 1)/2 = 1' : '(1 − 1)/2 = 0')}
    </>
  ));
}

function Reinfection() {
  return pair((sir) => (
    <>
      {label(100, 20, sir ? 'SIR' : 'SIS')}
      {['A', 'AB', 'B', sir ? 'B' : 'AB'].map((active, i) => {
        const recovered = sir && i >= 2 ? 'A' : '';
        return (
          <g key={i}>
            <Path
              nodes="AB"
              y={63 + i * 75}
              x0={43}
              x1={157}
              squares={[...active]}
              diamonds={[...recovered]}
              colours={stateColours('AB', active, recovered)}
              edges={i === 0 ? ['AB'] : i === 2 && !sir ? ['BA'] : ['AB']}
              directed={i === 0 || (i === 2 && !sir)}
            />
            {label(
              100,
              96 + i * 75,
              ['A infects B', 'Both infectious', 'A recovers', sir ? 'A stays immune' : 'B reinfects A'][i],
            )}
          </g>
        );
      })}
    </>
  ));
}

function SeedSets() {
  return (
    <>
      <ellipse cx="142" cy="103" rx="118" ry="78" fill={blue} stroke={blue} fillOpacity=".10" strokeWidth="2" />
      <ellipse cx="277" cy="103" rx="91" ry="78" fill={teal} stroke={teal} fillOpacity=".12" strokeWidth="2" />
      <Net
        pos={{ A: [79, 103], B: [143, 103], C: [223, 103], D: [316, 103] }}
        edges={['AB', 'BC', 'DC']}
        directed
        squares={['A', 'D']}
      />
      {label(112, 209, 'A reaches 3')}
      {label(290, 209, 'D adds 1')}
    </>
  );
}

export default {
  'seed-sets': [
    'One extra seed, one extra site',
    'The outlines overlap at C. Follow the successful arrows from A and D. Count each reached vertex once, including each starting vertex.',
    232,
    SeedSets,
  ],
  reinfection: [
    'Can B infect A in return?',
    'Squares are infectious, circles susceptible and diamonds recovered. After A recovers, B can infect A again only in the SIS example.',
    346,
    Reinfection,
  ],
  'state-wire': [
    'The wire stays in place',
    'Two thermometers share their readings. Both store the same average of 10 and 14 °C after one round.',
    157,
    () =>
      pair((i) => (
        <>
          {label(100, 24, i ? 'After averaging' : 'Before')}
          <Path nodes="AB" y={76} x0={43} x1={157} values={i ? ['12 °C', '12 °C'] : ['10 °C', '14 °C']} />
        </>
      )),
  ],
  'decay-clock': [
    'How fast does the gap close?',
    'The temperature gap starts at 4 °C and decays at 2 per second. After half a second, 4 divided by e leaves about 37% of the gap.',
    258,
    Decay,
  ],
  'opposite-flows': [
    'Each gain matches a loss',
    'At one exchange per second the cooler reading rises at 4 °C/s and the warmer falls at 4 °C/s. These are initial rates. The mean stays at 12 °C.',
    157,
    () => (
      <>
        <Path
          nodes="AB"
          x0={74}
          x1={326}
          y={68}
          values={['10 °C', '14 °C']}
          edges={['BA']}
          directed
          style={() => ({ text: '4 °C gap', dy: -23, tone: orange })}
        />
        {label(74, 135, '+4 °C/s', teal)}
        {label(326, 135, '−4 °C/s', orange)}
      </>
    ),
  ],
  'mesh-relaxation': [
    'The slowest remaining difference',
    'With unit exchange rate, the mesh’s slowest changing difference decays at about 0.290725 per second. After 3.44 seconds its size is about 0.368 of the start. For the lab readings the mesh settles at 12.75 °C. Without D–E the two halves keep separate means.',
    656,
    () => (
      <>
        {label(200, 20, 'With D–E · 12.75 °C throughout')}
        <Mesh style={(a, b) => (a === 'D' && b === 'E' ? { bold: true, tone: teal } : {})} />
        <g transform="translate(0 195)">
          {label(200, 20, 'Without D–E')}
          <Mesh cut />
          {label(84, 20, '12.25 °C')}
          {label(316, 20, '13.25 °C')}
        </g>
        <g transform="translate(0 401)">
          <Decay mesh />
        </g>
      </>
    ),
  ],
  'state-counts': [
    'One active case, two people reached',
    'A recovers as B becomes infectious. One person is infectious at either time, but two have now been infectious. S means susceptible, I infectious and R recovered.',
    189,
    () =>
      pair((i) => (
        <>
          {label(100, 20, i ? 'One step later' : 'Start')}
          <Path
            x0={35}
            x1={165}
            y={69}
            values={i ? ['R', 'I', 'S'] : ['I', 'S', 'S']}
            squares={i ? ['B'] : ['A']}
            diamonds={i ? ['A'] : []}
            colours={stateColours('ABC', i ? 'B' : 'A', i ? 'A' : '')}
          />
          {label(100, 142, i ? '1 S, 1 I, 1 R' : '2 S, 1 I, 0 R')}
          {label(100, 168, i ? '2 reached' : '1 reached')}
        </>
      )),
  ],
  'fresh-branches': [
    'One link has already been used',
    'In a tree with degree four, the incoming contact leaves three new neighbours. If branches meet, counting them separately can overstate the reach.',
    212,
    () => (
      <>
        <Net
          pos={{ A: [34, 105], B: [178, 105], C: [340, 31], D: [340, 105], E: [340, 179] }}
          edges={['AB', 'BC', 'BD', 'BE']}
          directed
          style={(u) => (u === 'A' ? { tone: grey, dashed: true, text: 'Used', dy: -22 } : { tone: teal })}
        />
        {label(174, 25, '4 links')}
        {label(174, 186, '3 fresh')}
      </>
    ),
  ],
  'adoption-path': [
    'A 50% rule on a path',
    'Each square has joined. B starts with one active neighbour out of two. D joins last when its only neighbour is active. Each row uses the previous row.',
    245,
    Adoption,
  ],
  'paired-seeds': [
    'B needs both neighbours',
    'At a 100% threshold one active neighbour leaves B waiting. When both endpoints start active, B joins on the next tick.',
    154,
    () =>
      pair((i) => (
        <>
          {label(100, 24, i ? 'Two starters' : 'One starter')}
          <Path
            x0={35}
            x1={165}
            y={74}
            squares={i ? ['A', 'C'] : ['A']}
            colours={stateColours('ABC', i ? 'AC' : 'A')}
          />
          {label(100, 126, i ? '2/2 · B joins' : '1/2 · B waits')}
        </>
      )),
  ],
  'phase-average': [
    'Average two clock hands',
    'Each hand has length one. Opposite hands cancel, while aligned hands give an average of length one. The hands are offset slightly so both remain visible.',
    218,
    Phases,
  ],
  'steering-chain': [
    'Where can the input reach?',
    'One input starts at A. Each column follows one more link. The three diagonal entries multiply to a²b, so both link weights must be nonzero for full control.',
    257,
    () => (
      <>
        <Path directed y={55} style={(u, v, i) => ({ text: i ? 'b' : 'a', dy: -22, tone: teal })} />
        {label(200, 102, 'Hops from input at A')}
        <Matrix
          x={166}
          y={166}
          step={34}
          names={['A', 'B', 'C']}
          columns={[0, 1, 2]}
          rows={[
            [1, 0, 0],
            [0, 'a', 0],
            [0, 0, 'ab'],
          ]}
        />
      </>
    ),
  ],
  'synchrony-controllability': [
    'Which target has no matched arrow?',
    'Match A to B and B to C. The ring marks target A. An input there can reach every vertex along the chain.',
    249,
    () => (
      <>
        {label(102, 21, 'Sources')}
        {label(298, 21, 'Targets')}
        <Net
          pos={{ ...column('ABC', 102, 63, 218), ...column('abc', 298, 63, 218) }}
          edges={['Ab', 'Bc']}
          directed
          rings={['a']}
          marks={{ a: 'A', b: 'B', c: 'C' }}
          style={() => ({ tone: teal })}
        />
        {label(260, 60, 'Add input', orange, 'end')}
      </>
    ),
  ],
};
