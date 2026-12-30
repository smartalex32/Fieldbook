import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, arrow, box, path, group, chart } from './parts.jsx';
import { sensorFit } from '../labs/models.js';
import { force, arc } from '../labs/illustrations.js';

const signed = (n) => String(n).replace('-', '−');
function decks(u, v, y, free = false) {
  const spring = (a, b) =>
    path(
      Array.from({ length: 13 }, (_, i) => [a + ((b - a) * i) / 12, y + (i % 2 ? (i % 4 === 1 ? 8 : -8) : 0)]),
      grey,
    );
  const a = 104 + u * 18,
    b = 296 + v * 18;
  return group(
    !free && [
      spring(24, a - 24),
      spring(b + 24, 376),
      [24, 376].map((x) => line(x, y - 22, x, y + 22, grey, null, 5)),
    ],
    spring(a + 24, b - 24),
    [a, b].map((x, i) =>
      group(
        box(x - 24, y - 14, 48, 28, i ? teal : blue),
        line(i ? 296 : 104, y - 22, i ? 296 : 104, y + 24, grey, '3 4'),
        text(x, y + 43, signed([u, v][i]) + ' mm'),
      ),
    ),
    text(200, y - 28, 'Link change · ' + signed(v - u) + ' mm'),
  );
}
const { points } = sensorFit(30);
export default {
  'vectors-and-projections': [
    'A negative pull along the brace',
    'Use the 3 across, 4 up direction. The signed pull is (3 × 6 − 4 × 8)/5 = −2.8 kN. The dashed perpendicular meets the line behind the origin.',
    286,
    () =>
      group(
        line(67, 196, 211, 4),
        arrow(145, 92, 208, 8, teal),
        arrow(145, 92, 253, 236),
        line(253, 236, 114.76, 132.32, grey, '5 4'),
        arrow(145, 92, 114.76, 132.32, orange),
        text(284, 34, 'Brace · 3 : 4', teal),
        text(85, 83, 'Origin'),
        text(68, 149, '−2.8 kN', orange),
        text(265, 262, 'Pull (6, −8) kN', blue),
        text(283, 151, 'Perpendicular'),
      ),
  ],
  'bracket-turn': [
    'Move the pull away from the hinge',
    'At the hinge the lever arm is zero. At 2 m only the 8 kN downward part turns the bracket. The 16 kN m moment points into the page along positive y.',
    237,
    () =>
      group(
        line(76, 70, 254, 70, grey, null, 10),
        dot(76, 70, ink, 10),
        text(39, 45, 'Hinge'),
        text(176, 53, '2 m'),
        arrow(254, 70, 332, 174),
        arrow(254, 70, 254, 174, teal, true),
        text(220, 136, '8 kN', teal),
        text(311, 200, '6 right, 8 down (kN)'),
        path(arc(76, 70, 42, 90, -70), orange),
        arrow(99, 105, 88, 111, orange),
        text(93, 151, '⊗ +y'),
        text(93, 175, '16 kN m', orange),
      ),
  ],
  'deck-stiffness': [
    'One moving deck needs two forces',
    'The first stiffness column gives the forces for 1 mm on the left and zero on the right. The second force holds the other deck still.',
    200,
    () =>
      group(
        decks(1, 0, 126),
        force(1, 0).map((v, i) =>
          group(
            arrow(98 + 200 * i, 49, 98 + 200 * i + v * 22, 49, orange),
            text(120 + 170 * i, 30, signed(v) + ' kN'),
          ),
        ),
      ),
  ],
  'deck-intersection': [
    'Only the crossing satisfies both loads',
    'At 3 mm and 1 mm the first row gives 9 − 1 = 8 kN. The second gives −3 + 3 = 0 kN.',
    270,
    () =>
      chart('First deck (mm)', [0, 1, 2, 3, 4], 'Second deck (mm)', [-2, 0, 1, 2, 4], (x, y, trace) =>
        group(
          trace([
            [2, -2],
            [4, 4],
          ]),
          trace(
            [
              [0, 0],
              [4, 4 / 3],
            ],
            teal,
            '6 4',
          ),
          dot(x(3), y(1)),
          text(277, 62, '8 kN row', blue),
          text(126, 113, '0 kN row', teal),
          text(337, 157, '(3, 1)'),
        ),
      ),
  ],
  'depth-line': [
    'Only the highest reading misses',
    'The line gives 1000 mm per metre. At 2 m the sensor reads 2030 mm. The enlarged gap shows the extra 30 mm.',
    270,
    () =>
      chart('Reference depth (m)', [0, 1, 2], 'Reading (mm)', [0, 1000, 2100], (x, y, trace) =>
        group(
          trace([
            [0, 0],
            [2, 2000],
          ]),
          points.map((p) => dot(x(p.depth), y(p.reading))),
          text(285, 154, 'Ideal line', blue),
          line(113, 62, 113, 114, orange),
          dot(113, 62),
          dot(113, 114, blue),
          text(181, 67, '2030 mm'),
          text(181, 119, '2000 mm'),
          text(202, 93, 'Enlarged gap'),
        ),
      ),
  ],
  'reading-plane': [
    'Where can the prediction land?',
    'Each point on the sheet gives three readings that one straight line can predict. The shortest path from the observations meets this sheet at right angles. The axes and the size of the gap are schematic.',
    275,
    () => {
      const values = (fn) => '(' + points.map((p) => signed(fn(p))).join(', ') + ') mm';
      return group(
        path(
          [
            [24, 178],
            [122, 129],
            [379, 129],
            [281, 178],
            [24, 178],
          ],
          teal,
          null,
          teal,
        ),
        text(221, 115, 'Readings a line can produce', teal),
        line(61, 155, 176, 155, teal, '4 4'),
        path(
          [
            [106, 155],
            [106, 142],
            [93, 142],
          ],
          ink,
          null,
          'none',
          2,
        ),
        arrow(93, 155, 93, 41, orange),
        dot(93, 41, blue),
        dot(93, 155, teal),
        text(109, 25, 'Actual readings', blue, 'start'),
        text(
          109,
          47,
          values((p) => p.reading),
          blue,
          'start',
        ),
        text(109, 82, 'Leftover ' + values((p) => p.residual), orange, 'start'),
        line(93, 163, 93, 208, teal, '4 4'),
        text(108, 211, 'Fitted readings', teal, 'start'),
        text(
          108,
          234,
          values((p) => p.reading - p.residual),
          teal,
          'start',
        ),
        text(200, 261, 'Schematic axes', grey),
      );
    },
  ],
  'residual-squares': [
    'Square each vertical miss',
    'The adjusted line leaves +5, −10 and +5 mm. The three square areas total 150 mm². The ideal line leaves one 30 mm miss with area 900 mm².',
    240,
    () =>
      group(
        text(106, 26, 'Fitted gaps (mm)'),
        line(23, 87, 201, 87),
        points.map(({ residual: r, depth: i }) =>
          group(
            line(50 + i * 61, 87, 50 + i * 61, 87 - r * 4, blue, null, 4),
            dot(50 + i * 61, 87 - r * 4),
            text(50 + i * 61, r > 0 ? 54 : 151, r > 0 ? '+5' : '−10'),
            box(40 + i * 61, 171, 4 * Math.abs(r), 4 * Math.abs(r)),
          ),
        ),
        box(244, 52, 120, 120, orange),
        text(304, 38, 'Ideal gap · 30 mm'),
        text(304, 118, '900 mm²'),
        text(110, 232, '25 + 100 + 25 mm²'),
      ),
  ],
  'same-line': [
    'The movement pattern survives',
    'The stiffness rows turn (1, 1) mm into (2, 2) kN. Plot the two pairs in their own units and both point the same way.',
    245,
    () =>
      group(
        line(66, 202, 331, 202),
        line(66, 202, 66, 20),
        arrow(66, 202, 236, 32, teal),
        arrow(66, 202, 151, 117),
        text(289, 58, '(2, 2) kN', teal),
        text(211, 137, '(1, 1) mm', blue),
        text(290, 228, 'Deck 1'),
        text(108, 28, 'Deck 2'),
      ),
  ],
  'eigenvectors-and-modes': [
    'Opposite movements compress the link',
    'Together the two decks leave the link unchanged. Opposite movements compress it by 2 mm, raising the stiffness factor from 2 to 4 kN/mm.',
    300,
    () =>
      group(
        text(200, 25, 'Together · 2 kN/mm', blue),
        decks(1, 1, 87),
        text(200, 173, 'Opposite · 4 kN/mm', teal),
        decks(1, -1, 237),
      ),
  ],
  'free-pair': [
    'Remove both ground springs',
    'Both decks move 1 mm to the right. Their spacing stays fixed, so the link exerts no force.',
    167,
    () =>
      group(
        decks(1, 1, 104, true),
        [104, 296].map((x) => arrow(x, 38, x + 18, 38)),
      ),
  ],
};
