import React from 'react';
import './shift.css';
import { blue, teal, orange, ink, red, violet, text, dot, line, arrow, box, group, chart } from './parts.jsx';

import { hours, pivotWalk, reward, shift, shiftScores } from '../labs/illustrations.js';
import { barrierPlan } from '../labs/linear-model.js';

const path = [50, 10, 4, 2, 1, 0.4, 0.1, 0.02].map(barrierPlan);
const [lastX, lastY] = path.at(-1);
const plan = shift();
const [origin, first, last] = pivotWalk();
function region(mode) {
  const points = mode === 'fit' ? shift(8, 4).vertices : plan.vertices;
  const mark = mode === 'fit' ? [3, 2] : mode === 'outside' ? [8, 0] : last;
  const detail = ['walk', 'fit', 'inside'].includes(mode);
  const ticks = detail ? [0, 1, 2, 3, 4, 5] : [0, 2, 4, 6, 8];
  return chart(
    'Inspection batches',
    ticks,
    'Repair batches',
    ticks,
    (x, y, trace) =>
      group(
        trace([...points, points[0]], violet, undefined, violet, 1),
        trace([detail ? [1.5, 5] : [0, 8], [4, 0]], blue),
        trace([[0, 4], detail ? [5, 1.5] : [8, 0]], teal, '7 4'),
        mode === 'fit' &&
          trace(
            [
              [0, 4],
              [4, 0],
            ],
            orange,
            '3 3',
          ),
        mode === 'score' &&
          [12, plan.score].map((value, i) =>
            trace(
              [
                [0, value / 2],
                [value / 3, 0],
              ],
              orange,
              i ? undefined : '4 4',
            ),
          ),
        mode === 'walk' &&
          group(
            arrow(x(0), y(0), x(4) - 8, y(0), orange),
            arrow(x(4), y(0), x(last[0]) + 5, y(last[1]) + 9, orange),
            dot(x(0), y(0)),
            dot(x(4), y(0)),
          ),
        mode === 'inside' &&
          group(
            trace(path, orange),
            path.map(([a, b]) => dot(x(a), y(b), orange, 4)),
            text(156, y(0.75), 'Start · τ = 50'),
            line(x(lastX) + 5, y(lastY) - 4, x(3.5), y(3.35), orange, undefined, 1.5),
            text(x(3.6), y(3.35), 'τ = 0.02', orange, 'start'),
          ),
        mode !== 'inside' && dot(x(mark[0]), y(mark[1]), mode === 'outside' ? red : orange, 6),
        !detail &&
          group(
            text(276, 57, 'Operator · solid', blue),
            text(284, 80, 'Instrument · dash', teal),
            text(
              291,
              108,
              mode === 'outside' ? '(8, 0) fails' : '12 → 13⅓ points',
              mode === 'outside' ? red : orange,
            ),
          ),
        mode === 'fit' &&
          group(
            text(366, 62, 'Minimum 4 · dots', orange, 'end'),
            text(110, y(1.5), 'Allowed', violet),
            line(140, y(1.56), x(2.25), y(2.36), violet, undefined, 1.5),
            dot(x(2.25), y(2.36), violet, 3),
            text(x(mark[0]) + 21, y(mark[1]) + 18, '(3, 2)', ink, 'start'),
          ),
        mode === 'walk' &&
          group(
            text(369, y(3.55), 'y in, s₂ out · 13⅓', ink, 'end'),
            text(254, y(0.41), 'x in, s₁ out · 12', ink, 'end'),
          ),
      ),
    detail ? 275 : 172,
  );
}
function bars(rows, unit, scale) {
  return group(
    text(26, 24, unit, ink, 'start'),
    rows.map(([name, a, b], i) => {
      const y = 52 + i * 69;
      return group(
        text(20, y + 15, name, ink, 'start'),
        box(126, y, a * scale, 21, blue),
        box(126 + a * scale, y, b * scale, 21, teal),
        text(363, y + 16, +(a + b).toFixed(2) + ''),
      );
    }),
    text(144, 193, 'Inspection', blue),
    text(300, 193, 'Repair', teal),
  );
}
export default {
  'shift-choices': [
    'Two batches of each kind',
    'Inspection takes 4 operator-hours and 2 instrument-hours. Repair takes 2 and 4 respectively. Both totals are 6 hours.',
    213,
    () => (
      <g className="opt-shift-hours">
        {bars(
          [
            ['Operator', 4, 2],
            ['Instrument', 2, 4],
          ],
          'Hours for each resource',
          34,
        )}
      </g>
    ),
  ],
  'shift-slack': [
    'Which side has room to spare?',
    'Both resources have 2 hours left. Orange marks the most hours available and the fewest batches required. Four batches exceed the minimum by one. The score is 3 × 2 + 2 × 2 = 10 points.',
    250,
    () =>
      group(
        [...hours(2, 2), 4].map((v, i) =>
          group(
            text(
              24,
              30 + 64 * i,
              ['Operator · 6 of 8 h', 'Instrument · 6 of 8 h', 'Output · 4 batches, minimum 3'][i],
              ink,
              'start',
            ),
            box(24, 42 + i * 64, 40 * v, 16, blue),
            line(
              24 + 40 * (i === 2 ? 3 : 8),
              36 + i * 64,
              24 + 40 * (i === 2 ? 3 : 8),
              64 + i * 64,
              orange,
              undefined,
              4,
            ),
          ),
        ),
        text(196, 234, 'Shift score · ' + reward(2, 2) + ' points'),
      ),
  ],
  'shift-intersection': [
    'Meet all three limits at once',
    'The shaded triangle meets the four-batch minimum and both hour limits. The solid line limits operator time and the dashed line limits instrument time. Three inspections and two repairs take 8 operator-hours and 7 instrument-hours.',
    375,
    () => region('fit'),
  ],
  'open-ray': [
    'An endless row of possible totals',
    'Zero batches is the smallest allowed amount. With no upper limit you can always double a positive amount.',
    151,
    () =>
      group(
        arrow(42, 61, 376, 61),
        [0, 1, 2, 4, 8].map((n) => group(dot(42 + n * 38, 61, n ? blue : orange), text(42 + n * 38, 91, n))),
        text(191, 132, 'Batches'),
        text(62, 31, 'Minimum'),
      ),
  ],
  'shift-contours': [
    'Slide the score line',
    'The short dashes give 12 points at four inspections. The solid score line last touches at 8/3 batches of each kind for 40/3 points.',
    270,
    () => region('score'),
  ],
  'false-corner': [
    'Check the other limit',
    'Eight inspections use 8 instrument-hours but require 16 operator-hours. Only the filled patch satisfies both rules.',
    270,
    () => region('outside'),
  ],
  'first-pivot': [
    'Which resource runs out first?',
    'Starting with no work, each inspection uses 2 operator-hours and 1 instrument-hour. Four inspections leave 0 and 4 hours spare respectively.',
    270,
    () =>
      chart('Inspection batches', [0, 1, 2, 3, 4], 'Spare hours', [0, 2, 4, 6, 8], (x, y, trace) =>
        group(
          [blue, teal].map((c, i) =>
            group(
              trace(
                [origin, first].map((p) => [p[0], 8 - hours(...p)[i]]),
                c,
                i ? '6 4' : undefined,
              ),
              dot(x(4), y(8 - hours(...first)[i]), c),
            ),
          ),
          text(295, 61, 'Instrument', teal),
          text(140, 190, 'Operator', blue),
        ),
      ),
  ],
  'linear-solvers': [
    'Two moves between corners',
    'Start at zero. Move to four inspections for 12 points. Each repair along the operator limit uses another 1.5 spare instrument-hours and gains half a point. Both limits bind at 8/3 of each batch.',
    375,
    () => region('walk'),
  ],
  'barrier-path': [
    'Approach the same corner from inside',
    'Each dot is the best plan for one penalty weight. As the weight falls from 50 to 0.02 points, the path bends towards 8/3 batches of each kind. Both resources still have time to spare at the last dot.',
    375,
    () => region('inside'),
  ],
  'price-cover': [
    'Price the hours in a batch',
    'At 4/3 points per operator-hour and 1/3 per instrument-hour, each pair of bars covers exactly the reward. Inspection earns 3 points and repair earns 2.',
    213,
    () =>
      group(
        text(25, 26, 'Points per batch', ink, 'start'),
        [
          [8 / 3, 1 / 3],
          [4 / 3, 2 / 3],
        ].map(([a, b], i) =>
          group(
            text(20, 70 + i * 60, i ? 'Repair' : 'Inspection', ink, 'start'),
            box(125, 54 + i * 60, 68 * a, 20),
            box(125 + 68 * a, 54 + i * 60, 68 * b, 20, teal),
            text(354, 70 + i * 60, a + b),
          ),
        ),
        text(119, 187, 'Operator', blue),
        text(270, 187, 'Instrument', teal),
      ),
  ],
  'matched-bound': [
    'The plan reaches the ceiling',
    'The plan earns 5 × 8/3 points. Pricing eight hours of each resource at 4/3 and 1/3 gives the same 40/3 points. There is no gap.',
    178,
    () =>
      group(
        [reward(...last), 8 * (4 / 3 + 1 / 3)].map((v, i) =>
          group(
            text(32, 36 + i * 64, i ? 'Upper bound' : 'Plan score', ink, 'start'),
            box(32, 46 + i * 64, 21 * v, 18, i ? teal : blue),
          ),
        ),
        line(312, 24, 312, 141, orange, '5 4'),
        text(303, 162, '13⅓ points'),
      ),
  ],
  'extra-hours': [
    'Two hours buy two thirds of a point',
    'With eight operator-hours, the best score rises from 40/3 at 8 instrument-hours to 14 at 10. This view enlarges the range from 7 to 11 hours.',
    270,
    () =>
      chart('Instrument hours', [7, 8, 9, 10, 11], 'Best score (points)', [13, 13.5, 14, 14.5], (x, y, trace) =>
        group(
          trace(shiftScores(7, 11)),
          [8, 10].map((b) => dot(x(b), y(shift(b).score))),
          text(133, 124, '13⅓'),
          text(295, 79, '14'),
        ),
      ),
  ],
  'price-knee': [
    'An extra hour is worth less at each turn',
    'Each hour buys 3 points until hour 4. Between hours 4 and 16, inspections fall from four batches to zero as repairs replace them. Beyond 16 hours the operator has no time left, so the score stays at 16.',
    304,
    () =>
      chart(
        'Instrument hours',
        [0, 4, 8, 12, 16, 18],
        'Best score (points)',
        [0, 4, 8, 12, 16],
        (x, y, trace) =>
          group(
            trace(shiftScores(0, 18)),
            [0, 4, 16, 18].map((b) => dot(x(b), y(shift(b).score))),
            text(112, y(14.5), '3 per hour'),
            text(218, y(10), '1/3 per hour'),
            text(356, y(13.7), '0'),
          ),
        204,
      ),
  ],
};
