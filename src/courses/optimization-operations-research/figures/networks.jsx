import React from 'react';
import { blue, teal, orange, grey, ink, text, line, group } from './parts.jsx';

import { Arrow } from '../../../components/lab/LabParts.jsx';
import { flow, fastest } from '../labs/illustrations.js';
function link([x, y], [u, v], tone, width = 3) {
  const length = Math.hypot(u - x, v - y),
    dx = (16 * (u - x)) / length,
    dy = (16 * (v - y)) / length;
  return group(
    <Arrow
      x1={x + dx}
      y1={y + dy}
      x2={u - dx}
      y2={v - dy}
      color={tone}
      width={width}
      head={Math.max(13, 2 * width)}
    />,
  );
}
function nodes(positions) {
  return group(
    Object.entries(positions).map(([k, [x, y]]) =>
      group(<circle cx={x} cy={y} r="14" fill="var(--plot)" stroke={ink} />, text(x, y + 5, k)),
    ),
  );
}
export function pipes(capacity, only = false) {
  const { arcs } = flow(capacity);
  const pos = { S: [38, 135], A: [200, 55], B: [200, 215], T: [362, 135] };
  return group(
    text(200, 21, only ? 'Capacity (t/h)' : 'Flow / capacity (t/h)'),
    !only &&
      group(
        capacity >= 4 && line(104, 42, 104, 231, orange, '5 4', 3),
        capacity <= 4 && line(100, 194, 300, 76, orange, '5 4', 3),
      ),
    ['SA', 'SB', 'AT', 'BT'].map(([a, b], i) => {
      const [f, c] = arcs[i];
      return group(
        link(pos[a], pos[b], only ? blue : f ? teal : grey, only ? 3 : 1 + 2 * f),
        text(i < 2 ? 62 : 338, i % 2 ? 214 : 63, only ? c : f + ' / ' + c),
      );
    }),
    nodes(pos),
    !only &&
      text(
        200,
        266,
        capacity === 4
          ? 'Two cuts tie at 6 t/h'
          : capacity < 4
            ? 'Cut through S→B and A→T'
            : 'Cut through S→A and S→B',
        orange,
      ),
  );
}
function lanes(offset, mode) {
  const pos = { A: [offset + 38, 55], B: [offset + 38, 190], X: [offset + 164, 55], Y: [offset + 164, 190] };
  return group(
    ['AX', 'AY', 'BX', 'BY'].map(([a, b], i) =>
      mode === 'all' || (mode === 'cross') === (i === 1 || i === 2)
        ? link(pos[a], pos[b], i === 2 && mode === 'all' ? grey : blue)
        : null,
    ),
    nodes(pos),
  );
}
export function route(minutes, step = 6) {
  const { arcs, routes, steps } = fastest(minutes);
  const pos = { A: [29, 128], B: [135, 55], C: [135, 193], D: [257, 55], E: [257, 193], F: [370, 128] };
  const labels = [
    [69, 72],
    [69, 189],
    [110, 129],
    [195, 38],
    [215, 132],
    [195, 222],
    [327, 72],
    [327, 188],
  ];
  const current = steps[step - 1];
  return group(
    text(20, 22, 'Minutes per arrow', ink, 'start'),
    arcs.map(([a, b, t], i) => {
      const active = step === 6 ? routes.some((r) => r.includes(a + b)) : a === current.from;
      return group(
        link(pos[a], pos[b], active ? blue : grey, active ? 5 : 1.5),
        text(...labels[i], t, active ? blue : ink),
      );
    }),
    nodes(pos),
    text(200, 254, step === 6 ? routes.join(' and ') : 'Update from ' + current.from, blue),
  );
}
function tour(broken) {
  const start = broken ? 34 : 238;
  const pos = { D: [start, 65], A: [start + 117, 65], B: [start + 117, 185], C: [start, 185] };
  return group(
    text(start + 58, 25, broken ? 'Two loops' : 'One tour'),
    (broken ? ['DA', 'AD', 'BC', 'CB'] : ['DA', 'AB', 'BC', 'CD']).map(([a, b], i) => {
      const dy = broken ? (i % 2 ? 6 : -6) : 0;
      return link([pos[a][0], pos[a][1] + dy], [pos[b][0], pos[b][1] + dy], broken ? orange : teal);
    }),
    nodes(pos),
  );
}
export default {
  'supply-arcs': [
    'Count the arrows at each end',
    'The source S can send 4 + 2 = 6 tonnes per hour. The terminal T could receive 3 + 5 = 8. Each route also has its own limit.',
    245,
    () => pipes(3, true),
  ],
  'network-flow': [
    'A cut proves the maximum',
    'S and A lie on one side of the dashed cut. The two crossing arrows carry 2 + 3 = 5 tonnes per hour, exactly their combined capacity.',
    285,
    () => pipes(3),
  ],
  'delivery-cost': [
    'Keep loads and prices separate',
    'Each row multiplies tonnes by credits per tonne. A sends three tonnes, B sends two and the bill is 2 + 4 + 0 + 4 = 10 credits.',
    243,
    () =>
      group(
        lanes(0, 'all'),
        text(299, 38, 'Tonnes × price'),
        ['AX · 2 × 1', 'AY · 1 × 4', 'BX · 0 × 3', 'BY · 2 × 2'].map((v, i) => text(294, 75 + 37 * i, v)),
        text(101, 228, 'B to X · unused'),
      ),
  ],
  'unit-matching': [
    'Use each endpoint once',
    'Keep the store prices above and send one tonne along each selected lane. Direct matching costs 1 + 2 = 3 credits. Crossing costs 4 + 3 = 7 credits.',
    252,
    () => group(lanes(0, 'direct'), lanes(196, 'cross'), text(100, 234, '3 credits'), text(298, 234, '7 credits')),
  ],
  'fastest-route': [
    'Going via C saves a minute',
    'With nonnegative times, settling C updates B from 4 to 2 + 1 = 3. Continue to D then F for 3 + 5 + 2 = 10 minutes.',
    274,
    () => route(1),
  ],
  'broken-tour': [
    'Count loops as well as arrows',
    'Both plans give each stop one arrival and one departure. Only the single loop lets a van from depot D reach every stop and return.',
    228,
    () => group(tour(true), tour(false)),
  ],
};
