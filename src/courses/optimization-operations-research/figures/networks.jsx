import React from 'react';
import { blue, teal, orange, grey, ink, text, arrow, line, group } from './parts.jsx';

import { Arrow } from '../../../components/lab/LabParts.jsx';
import { flow, fastest } from '../labs/illustrations.js';
function link([x, y], [u, v], tone, width = 3, radius = 16) {
  const length = Math.hypot(u - x, v - y),
    dx = (radius * (u - x)) / length,
    dy = (radius * (v - y)) / length;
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
  const pos = { A: [offset + 32, 64], B: [offset + 32, 188], X: [offset + 175, 64], Y: [offset + 175, 188] };
  const loads = [2, 1, 0, 2],
    prices = [1, 4, 3, 2];
  const tags = [
    [103, 54],
    [121, 162],
    [121, 100],
    [103, 215],
  ];
  return group(
    ['AX', 'AY', 'BX', 'BY'].map(([a, b], i) =>
      mode === 'all' || (mode === 'cross') === (i === 1 || i === 2)
        ? group(
            link(pos[a], pos[b], i === 2 && mode === 'all' ? grey : blue),
            text(offset + tags[i][0], tags[i][1], mode === 'all' ? loads[i] + ' t' : prices[i]),
          )
        : null,
    ),
    nodes(pos),
    mode === 'all' &&
      group(text(33, 30, 'has 3'), text(174, 30, 'needs 2'), text(33, 222, 'has 2'), text(174, 222, 'needs 3')),
  );
}
function redirect(after) {
  const y = after ? 292 : 96;
  const pos = { S: [40, y], A: [200, y - 56], B: [200, y + 56], T: [360, y] };
  const flows = after ? [4, 1, 1, 3, 2] : [4, 0, 2, 2, 2];
  const labels = [
    [94, -40],
    [94, 54],
    [178, 5],
    [306, -40],
    [306, 54],
  ];
  return group(
    text(12, y - 70, after ? 'After · 5 t/h' : 'Before · 4 t/h', ink, 'start'),
    ['SA', 'SB', 'AB', 'AT', 'BT'].map(([a, b], i) =>
      group(
        link(pos[a], pos[b], after && i >= 1 && i <= 3 ? teal : grey),
        text(labels[i][0], y + labels[i][1], flows[i]),
      ),
    ),
    nodes(pos),
    after && group(arrow(225, y + 35, 225, y - 35, orange, true), text(237, y + 5, 'Cancel 1', orange, 'start')),
  );
}
export const routeName = (r) => r.split('').join('→');
export function route(minutes, step = 6) {
  const { arcs, routes, steps } = fastest(minutes);
  const pos = { A: [30, 145], B: [137, 73], C: [137, 217], D: [257, 73], E: [257, 217], F: [370, 145] };
  const labels = [
    [71, 89],
    [71, 211],
    [118, 151],
    [197, 61],
    [217, 151],
    [197, 245],
    [326, 89],
    [326, 211],
  ];
  const current = steps[step - 1];
  const settled = new Set(steps.slice(0, step).map((s) => s.from));
  return group(
    text(200, 22, 'Minutes from A · filled means settled'),
    arcs.map(([a, b, t], i) => {
      const active = step === 6 ? routes.some((r) => r.includes(a + b)) : a === current.from;
      return group(
        link(pos[a], pos[b], active ? blue : grey, active ? 5 : 1.5, 26),
        text(...labels[i], t, active ? blue : ink),
      );
    }),
    Object.entries(pos).map(([k, [x, y]]) =>
      group(
        <circle
          cx={x}
          cy={y}
          r="24"
          fill={teal}
          fillOpacity={settled.has(k) ? 0.32 : 0}
          stroke={settled.has(k) ? teal : grey}
          strokeWidth="2"
        />,
        text(x, y - 3, k),
        text(x, y + 15, current.costs[k] ?? '∞'),
      ),
    ),
    step === 6
      ? routes.map((r, i) => text(200, 275 + i * 24, routeName(r), blue))
      : text(200, 275, 'Update from ' + current.from, blue),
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
  'reverse-flow': [
    'Undo part of an earlier delivery',
    'Add a pipe from A to B with capacity 2 t/h. The numbers show flow in tonnes per hour. Follow S→B→A→T. The dashed reverse step cancels one tonne per hour on A→B, freeing it for A→T. Both junctions still balance.',
    383,
    () => group(redirect(false), redirect(true)),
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
      ),
  ],
  'unit-matching': [
    'Use each endpoint once',
    'Each number beside an arrow is the price in credits per tonne. Send one tonne along each selected lane. Direct matching costs 1 + 2 = 3 credits. Crossing costs 4 + 3 = 7 credits.',
    257,
    () => group(lanes(0, 'direct'), lanes(196, 'cross'), text(100, 243, '3 credits'), text(298, 243, '7 credits')),
  ],
  'fastest-route': [
    'Going via C saves a minute',
    'The circles give the shortest times from A. Settling C updates B from 4 to 2 + 1 = 3. Continue to D then F for 3 + 5 + 2 = 10 minutes.',
    296,
    () => route(1),
  ],
  'broken-tour': [
    'Count loops as well as arrows',
    'Both plans give each stop one arrival and one departure. Only the single loop lets a van from depot D reach every stop and return.',
    228,
    () => group(tour(true), tour(false)),
  ],
};
