import React from 'react';
import { connection, pairs, resolutionLines } from '../labs/cases.js';
import { Net, Path, Plot, blue, dot, grey, label, line, orange, pair, teal } from './parts.jsx';
import { Cliques } from './matrices.jsx';
import { Motif } from './random.jsx';

export function Timetable({ transfer }) {
  const { arrival, departure, ready, boards, spare } = connection(transfer);
  const x = (t) => 44 + 26 * (t - 11);
  const tone = boards ? teal : orange;
  return (
    <>
      {line([x(departure), 42], [x(departure), 166], blue, true)}
      {label(x(departure), 23, 'Train leaves at 18', blue)}
      {line([44, 62], [x(arrival), 62], blue, false, 5)}
      {dot(x(arrival), 62, blue)}
      {label(48, 39, 'Bus', blue)}
      {line([x(arrival), 62], [x(arrival), 120], grey, true)}
      {line([x(arrival), 120], [x(ready), 120], tone, false, 6)}
      {dot(x(ready), 120, tone, 8)}
      {label(x(ready) + (ready === 18 ? -12 : ready === 12 ? 11 : 0), 94, 'Ready ' + ready, tone,
        ready <= 14 || ready === 19 || ready === 20 ? 'start' : 'end')}
      {line([44, 161], [356, 161])}
      {[12, 14, 16, 18, 20, 22].map((v) => (
        <g key={v}>
          {line([x(v), 157], [x(v), 166])}
          {label(x(v), 181, v)}
        </g>
      ))}
      {label(200, 208, 'Minutes past the hour')}
      {label(200, 240, spare === 0 ? 'Just in time' : Math.abs(spare) + ' min ' + (boards ? 'to spare' : 'late'), tone)}
    </>
  );
}

export default {
  'team-link': [
    'Two teams share one contact',
    'Six of the seven links join colleagues in the same team. Only C and D connect the two teams.',
    180,
    () => (
      <>
        <Net
          pos={{ A: [42, 34], B: [42, 134], C: [146, 84], D: [254, 84], E: [358, 34], F: [358, 134] }}
          edges={[...pairs('ABC'), ...pairs('DEF'), 'CD']}
          squares={['D', 'E', 'F']}
          colours={{ D: teal, E: teal, F: teal }}
          style={(u, v) => (u === 'C' && v === 'D' ? { tone: orange, bold: true, text: '1 link', dy: -21 } : {})}
        />
        {label(100, 161, '3 inside')}
        {label(300, 161, '3 inside')}
      </>
    ),
  ],
  'joint-event': [
    'A meeting becomes three pairs',
    'The oval records one meeting between A, B and C. Joining each pair gives three links. Three separate conversations would give the same triangle.',
    186,
    () =>
      pair((i) => (
        <>
          {i === 0 && <ellipse cx={100} cy={82} rx={91} ry={75} fill={teal} fillOpacity={0.12} stroke={teal} strokeWidth={2} />}
          <Net pos={{ A: [100, 36], B: [49, 115], C: [151, 115] }} edges={i ? pairs('ABC') : []} />
          {label(100, 171, i ? '3 pairs' : '1 meeting')}
        </>
      )),
  ],
  'modularity-share': [
    'What stays inside each team?',
    'Each team keeps 6 of 13 links and owns half the link ends. At resolution 1 the expected fraction is half squared. The two differences total 11/26.',
    234,
    () => (
      <>
        <Cliques />
        {label(200, 195, 'Each team owns 13 of 26 ends')}
        {label(200, 219, '2 × (6/13 − 1/4) = 11/26', teal)}
      </>
    ),
  ],
  'resolution-change': [
    'Score both divisions at the same setting',
    'At resolution 2 the two teams score −1/13. One big team scores −1. The split still wins even though both scores are negative.',
    257,
    () => (
      <Plot
        curves={resolutionLines()}
        xmax={2}
        ymax={1}
        ymin={-1}
        ticks={[0, 1, 2]}
        levels={[-1, 0, 1]}
        unit="Modularity"
        xUnit="Resolution"
      >
        {(x, y) => (
          <>
            {label(267, 65, 'Two teams', blue)}
            {label(190, 164, 'One group', teal)}
            {dot(x(2), y(-1 / 13), blue)}
            {dot(x(2), y(-1), teal)}
            {label(365, 108, '−1/13', blue, 'end')}
          </>
        )}
      </Plot>
    ),
  ],
  'star-pairs': [
    'Every spoke joins opposite extremes',
    'Count both directions. The centre has four links and each leaf has one. Every pair has one degree 1.5 above the mean and one 1.5 below, so the correlation is −1.',
    224,
    () => (
      <>
        <Net
          pos={{ H: [104, 105], A: [104, 30], B: [104, 180], C: [28, 105], D: [180, 105] }}
          marks={{ H: 4, A: 1, B: 1, C: 1, D: 1 }}
          edges={['HA', 'HB', 'HC', 'HD']}
          rings={['H']}
        />
        {label(292, 51, 'Degree pairs')}
        {label(292, 90, '4 × (4, 1)', blue)}
        {label(292, 124, '4 × (1, 4)', teal)}
        {label(292, 165, 'Mean 2.5')}
      </>
    ),
  ],
  'motif-reference': [
    'How unusual are 17 triangles?',
    'The comparison networks average 11 triangles with standard deviation 3. The observed 17 is two standard deviations above the mean.',
    206,
    Motif,
  ],
  'temporal-multilayer': [
    'A contact comes too early',
    'A reaches B at minute 8. The only contact from B to C was at minute 5. Waiting cannot recover those three minutes.',
    202,
    () => (
      <>
        <Path y={50} directed style={(u, v, i) => ({ tone: i ? orange : blue, text: i ? 'at minute 5' : 'at minute 8', dy: -23 })} />
        {line([40, 139], [360, 139])}
        {[0, 5, 8, 10].map((v) => (
          <g key={v}>
            {label(40 + 32 * v, 160, v)}
            {dot(40 + 32 * v, 139, v === 8 ? blue : v === 5 ? orange : grey)}
          </g>
        ))}
        {label(200, 112, 'B to C', orange)}
        {label(296, 112, 'A to B', blue)}
        {label(200, 186, 'Time (min)')}
      </>
    ),
  ],
  'hub-switch': [
    'Allow time to change platforms',
    'The bus arrives at minute 12. Allow four minutes on foot and you reach the train at 16. Seven minutes would put you there at 19, one minute late.',
    260,
    () => <Timetable transfer={4} />,
  ],
};
