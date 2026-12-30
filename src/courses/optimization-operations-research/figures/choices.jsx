import React from 'react';
import { blue, teal, orange, grey, ink, red, text, dot, line, arrow, box, path, group, chart } from './parts.jsx';

import { designs } from '../labs/pareto-model.js';
import {
  curve,
  kits,
  queue,
  queueComparison,
  serviceTrace,
  tour,
  acceptChance,
  orders,
  candidates,
} from '../labs/illustrations.js';
function cloud(cap) {
  return chart(
    'Cost (scaled units)',
    [0, 2, 4, 6, 8, 10],
    'Emissions (scaled units)',
    [0, 2, 4, 6, 8, 10],
    (x, y, trace) =>
      group(
        cap &&
          group(
            trace(
              [
                [2, 8],
                [8, 2],
              ],
              grey,
              '5 4',
            ),
            dot(x(5), y(5), grey),
            line(x(0), y(6), x(10), y(6), orange, '6 4'),
            text(319, 99, 'Cap 6', orange),
          ),
        designs.map(({ id, cost: a, emissions: b }, i) =>
          group(
            dot(x(a), y(b), i === 3 ? red : blue, 6),
            text(x(a) + [-14, -17, 17, 16][i], y(b) + [-9, -9, 3, -9][i], id),
          ),
        ),
        !cap && arrow(x(6) - 6, y(7) + 4, x(5) + 6, y(6) - 4, orange),
      ),
  );
}
export function bills(p) {
  return chart(
    'Chance of eight kits',
    [0, 0.25, 0.5, 0.75, 1],
    'Average cost (credits)',
    [8, 16, 24, 32],
    (x, y, trace) =>
      group(
        trace(curve(0, 1, 60, (v) => kits(v).small)),
        trace(
          [
            [0, 16],
            [1, 16],
          ],
          teal,
          '6 4',
        ),
        line(x(p), y(kits(p).small), x(p), y(kits(p).large), grey, '3 3'),
        dot(x(p), y(kits(p).large), teal, 5.5),
        dot(x(p), y(kits(p).small), blue, 3.5),
        text(300, 22, '4 kits · solid', blue),
        text(283, 186, '8 kits · dash', teal),
      ),
  );
}
export function waits(rates) {
  const x = (t) => 32 + t * 5.6;
  return group(
    text(32, 23, 'Minutes per job', ink, 'start'),
    text(307, 23, '12 min target', ink),
    rates.map((r, i) => {
      const q = queue(r),
        y = 71 + 84 * i;
      return group(
        text(32, y - 15, r + ' jobs/h', ink, 'start'),
        q
          ? group(
              box(x(0), y, 5.6 * q.wait, 22, orange),
              box(x(q.wait), y, 5.6 * q.service, 22, blue),
              line(x(12), y - 8, x(12), y + 31, ink, '4 3', 3),
              text(197, y + 49, +q.wait.toFixed(2) + ' wait', orange, 'end'),
              text(216, y + 49, '+'),
              text(234, y + 49, +q.service.toFixed(2) + ' service', blue, 'start'),
            )
          : group(arrow(32, y + 10, 364, y + 10, red), text(196, y + 47, 'No finite steady mean', red)),
      );
    }),
    [0, 15, 30, 45, 60].map((m) => text(x(m), rates.length === 2 ? 235 : 158, m)),
  );
}
export function chance(t) {
  const p = acceptChance(t);
  return chart(
    'Temperature (km)',
    [0.5, 2, 4, 6, 8],
    'Acceptance probability',
    [0, 0.2, 0.4, 0.6, 0.8, 1],
    (x, y, trace) =>
      group(
        box(x(t) - 5, y(p), 10, y(0) - y(p), teal, 0.35),
        trace(curve(0.5, 8, 150, acceptChance)),
        line(x(0.5), y(0.4), x(8), y(0.4), orange, '6 4'),
        line(x(t), y(0), x(t), y(p), teal, undefined, 5),
        dot(x(t), y(p)),
        text(t > 4.8 ? 180 : 309, t > 4.8 ? 162 : 137, 'Draw 0.4', orange),
        text(146, 62, 'Threshold', blue),
      ),
  );
}
function road(reverse) {
  const { stops, total, lengths } = tour(reverse);
  const dx = reverse ? 194 : 0;
  const p = [
    [102, 47],
    [177, 101],
    [150, 193],
    [27, 101],
    [54, 193],
  ].map(([a, b]) => [a + dx, b]);
  return group(
    path(
      stops.map((k) => p[k]),
      reverse ? orange : blue,
    ),
    p.map(([a, b], i) =>
      group(dot(a, b, teal, 6), text(a + [0, 14, 0, -14, 0][i], b + [-12, 4, 25, 4, 25][i], i)),
    ),
    text(dx + 103, 248, lengths.join(' + ')),
    text(dx + 103, 274, total + ' km'),
  );
}
export default {
  'design-cloud': [
    'B improves on D twice',
    'Moving from D to B cuts both cost and emissions by one unit. Compare A, B and C in pairs. Each time, the cheaper design has higher emissions, so none of them dominates another.',
    270,
    () => cloud(false),
  ],
  'unsupported-middle': [
    'A limit can recover B',
    'The midpoint of A and C at (5, 5) sits one unit below B. It is a comparison, not a design on offer. A cap of 6 excludes A and D. B costs three units less than C.',
    270,
    () => cloud(true),
  ],
  'kit-tree': [
    'Pay for extras after demand arrives',
    'Four kits at two credits cost 8. High demand adds 4 × 6 = 24 credits. At a one-in-four chance the average bill is 8 + 0.25 × 24 = 14 credits.',
    218,
    () =>
      group(
        text(87, 76, 'Reserve 4'),
        text(86, 103, '8 credits'),
        arrow(131, 91, 242, 46),
        arrow(131, 104, 242, 158),
        text(310, 40, 'Need 4 · 75%'),
        text(308, 65, '8 + 0 = 8'),
        text(309, 153, 'Need 8 · 25%'),
        text(310, 179, '8 + 24 = 32'),
      ),
  ],
  'worst-kit': [
    'Compare the largest bills',
    'Reserving four risks a bill of 32 credits. Eight kits cost 16 in either case. Choosing the smallest worst bill reverses the choice at a one-in-four chance.',
    181,
    () =>
      group(
        [kits(1).small, kits(1).large].map((v, i) =>
          group(
            text(30, 36 + i * 70, 'Reserve ' + (i ? 8 : 4) + ' kits', ink, 'start'),
            box(30, 49 + i * 70, v * 9, 21, i ? teal : blue),
            text(354, 65 + i * 70, v),
          ),
        ),
        text(200, 166, 'Worst bill (credits)'),
      ),
  ],
  'desk-time': [
    'Separate waiting from service',
    'At eight arrivals per hour, a desk serving ten takes 24 + 6 = 30 minutes per job including the queue. Serving twelve cuts that to 10 + 5 = 15. Only the second wait meets the target.',
    255,
    () => waits([10, 12]),
  ],
  'paired-queue-error': [
    'How far did the simulation miss by?',
    'The 24 pairs give a mean saving of 0.25643 h per job. The short bar extends one standard error (0.00525 h) each way. The exact saving is about 1.2 standard errors below the estimate.',
    220,
    () => {
      const { exact, estimate, low, high } = queueComparison(0.25643, 0.00525);
      const x = (hours) => 38 + 10800 * (hours - 0.24);
      return group(
        text(200, 24, 'Time saved per job (hours)'),
        text(x(exact), 57, 'Exact · 0.25', teal),
        line(x(exact), 67, x(exact), 176, teal, '5 4'),
        dot(x(exact), 78, teal),
        text(x(estimate) + 25, 109, '24 pairs · 0.25643', blue),
        line(x(low), 132, x(high), 132, blue, undefined, 4),
        [low, high].map((v) => line(x(v), 122, x(v), 142, blue)),
        dot(x(estimate), 132, blue, 7),
        line(x(0.24), 176, x(0.27), 176),
        [0.24, 0.25, 0.26, 0.27].map((v) => group(line(x(v), 176, x(v), 183), text(x(v), 205, v))),
      );
    },
  ],
  'desk-queue': [
    'The second arrival must wait',
    'The first job takes half an hour. A second arrival at 0.2 hours waits 0.3 hours before service and leaves at hour 1.',
    222,
    () =>
      group(
        serviceTrace([0, 0.2], 0.5).map(({ arrival, start, end }, i) =>
          group(
            text(38, 59 + 70 * i, 'Job ' + (i + 1)),
            i > 0 && box(78 + arrival * 288, 40 + i * 70, (start - arrival) * 288, 26, orange),
            box(78 + start * 288, 40 + i * 70, (end - start) * 288, 26, blue),
            i > 0 && text(176, 97, 'Wait', orange),
            text(78 + (start + end) * 144, 59 + 70 * i, 'Service', blue),
          ),
        ),
        [0, 0.2, 0.5, 1].map((v) => text(78 + v * 288, 167, v)),
        text(210, 203, 'Hours from first arrival'),
      ),
  ],
  'tour-flip': [
    'Reverse the last two stops',
    'Read the kilometres in visit order, starting from depot 0 via stop 1. Swapping 4 and 3 raises the trip from 23 to 25 km. Lines show connections only.',
    296,
    () => group(road(false), road(true)),
  ],
  'uphill-draw': [
    'Compare one draw with the curve',
    'For a 2 km increase, a draw of 0.4 lies above the threshold of 0.135 at 1 km and below 0.607 at 4 km. Only the warmer trial accepts.',
    270,
    () => chance(4),
  ],
  'search-growth': [
    'Choose a subset or order every visit',
    'Four yes-or-no decisions give 16 subsets. Four separate visits give 4 × 3 × 2 × 1 = 24 orders. Orders overtake subsets at four. At ten there are 1,024 subsets and 3,628,800 orders.',
    270,
    () =>
      chart('Choices or visits', [1, 2, 3, 4], 'Number of possibilities', [0, 8, 16, 24], (x, y) =>
        group(
          [1, 2, 3, 4].map((n) => {
            const width = 8;
            const left = Math.max(x(1), Math.min(x(n) - width, x(4) - 2 * width));
            return group(
              box(left, y(2 ** n), width, y(0) - y(2 ** n), blue),
              box(left + width, y(orders(n)), width, y(0) - y(orders(n)), teal),
            );
          }),
          text(145, 64, 'Subsets', blue),
          text(149, 89, 'Orders', teal),
        ),
      ),
  ],
  'upgrade-witness': [
    'Check all four whole choices',
    'The two upgrades together earn 7 points but need four units. With only three available, buying x alone scores 4 and beats y alone at 3.',
    270,
    () =>
      chart('Capacity used (units)', [0, 1, 2, 3, 4], 'Score (points)', [0, 2, 4, 6, 8], (x, y) =>
        group(
          line(x(3), y(0), x(3), y(8), orange, '5 4'),
          text(263, 63, 'Limit', orange),
          candidates.map(({ units, score }, i) =>
            group(
              dot(x(units), y(score), units > 3 ? red : blue),
              text(
                x(units) + [30, -33, 33, -27][i],
                y(score) + [-11, -7, 18, 26][i],
                ['None', 'x', 'y', 'Both'][i],
              ),
            ),
          ),
        ),
      ),
  ],
};
