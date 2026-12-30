import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, box, group } from './parts.jsx';
import { series, longShare, deliveries } from '../labs/illustrations.js';
export function attempts(k) {
  const x = (p) => 45 + 31 * (p - 18);
  return group(
    text(200, 25, '36 short · 9 long · 5 unknown'),
    series(50, (i) => {
      const a = 38 + (i % 10) * 36,
        b = 49 + Math.floor(i / 10) * 22;
      return group(
        dot(a, b, i < 36 ? teal : i < 45 + (k ?? 0) ? orange : grey, 9),
        i >= 45 && [-3, 3].map((offset) => line(a - 5 + offset, b + 5, a + 5 + offset, b - 5, ink)),
      );
    }),
    text(200, 176, k == null ? 'Long among all 50 attempts' : 'Scenario · ' + longShare(k) + '% long'),
    line(x(18), 207, x(28), 207, blue, null, 5),
    [18, 20, 22, 24, 26, 28].map((v) => group(line(x(v), 201, x(v), 214), text(x(v), 237, v + '%'))),
    k != null && dot(x(longShare(k)), 207, orange, 9),
  );
}
export default {
  'attempt-clock': [
    'Two presses, one refill',
    'The clock keeps running after the second press. The single attempt takes 45 seconds and passes the 40-second limit.',
    151,
    () =>
      group(
        line(38, 80, 362, 80, blue, null, 5),
        line(326, 27, 326, 106, orange, '5 4'),
        text(324, 21, 'Limit'),
        [0, 18, 40, 45].map((t) =>
          group(dot(38 + t * 7.2, 80, t === 40 ? orange : blue), text(38 + t * 7.2, 126, t + ' s')),
        ),
        text(44, 55, 'Press'),
        text(168, 55, 'Press'),
        text(367, 55, 'End'),
      ),
  ],
  'missing-times': [
    'Keep the five striped marks in the count',
    'Nine of 45 timed refills took over 40 s, or 20%. Across all attempts the share runs from 9/50 to 14/50, depending on the five missing times.',
    260,
    () => attempts(),
  ],
  'weekday-frame': [
    'Weekends never enter the draw',
    'Each dot is a visit. The frame includes four visits per weekday and leaves out Saturday and Sunday. These random draws select 4 and 14 of the 20 available visits. Neither can reach a weekend.',
    344,
    () =>
      group(
        ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((name, i) =>
          text(41 + i * 53, 26, name, i < 5 ? ink : orange),
        ),
        [
          [1, 6, 8, 17],
          [0, 1, 3, 4, 6, 8, 9, 10, 11, 13, 14, 16, 17, 19],
        ].map((draw, i) => {
          const y = 44 + i * 151;
          return group(
            box(16, y, 261, 102, blue, 0.06),
            series(28, (k) =>
              dot(41 + 53 * Math.floor(k / 4), y + 16 + 23 * (k % 4), draw.includes(k) ? blue : grey, 8),
            ),
            text(146, y + 126, draw.length + ' drawn from the frame', blue),
            text(332, y + 126, 'Excluded', orange),
          );
        }),
      ),
  ],
  'visit-weights': [
    'A weekday visit and a weekend visit carry different weights',
    'The outer ends of each bar show the late visits. At 10% and 30% late, the real mix gives 8 + 6 = 14 late visits. Splitting 100 visits equally gives 5 + 15 = 20. Weight each rate by actual traffic.',
    278,
    () =>
      group(
        [80, 50].map((n, i) => {
          const top = 73 + i * 137;
          const weekdayLate = n * 0.1;
          const weekendLate = (100 - n) * 0.3;
          return group(
            text(
              200,
              22 + i * 137,
              (i ? 'Equal draw' : 'Traffic') + ' · ' + (weekdayLate + weekendLate) + ' late',
            ),
            [
              [n, weekdayLate, blue],
              [100 - n, weekendLate, teal],
            ].map(([count, late, color], j) => {
              const start = 35 + (j ? n * 3.3 : 0);
              const end = start + 3.3 * count;
              const mark = j ? end - 3.3 * late : start;
              return group(
                box(start, top, 3.3 * count, 29, color, 0.15),
                box(mark, top, 3.3 * late, 29, color, 0.84),
                text(j ? 366 : 34, top - 11, count + (j ? ' weekend' : ' weekday'), color, j ? 'end' : 'start'),
                text(j ? 366 : 34, top + 53, late + ' late', color, j ? 'end' : 'start'),
              );
            }),
          );
        }),
      ),
  ],
  'sampling-designs': [
    'Eight visits can cover two or four stations',
    'Each row is a station. A stratified sample draws two visits at random from every station. The stations are the strata here. A cluster sample draws two stations at random and takes every visit there.',
    230,
    () =>
      group(
        [0, 1].map((i) =>
          group(
            text(100 + i * 200, 28, i ? 'Cluster' : 'Stratified'),
            series(16, (j) =>
              dot(
                47 + 200 * i + (j % 4) * 35,
                62 + 35 * Math.floor(j / 4),
                (i ? [0, 2].includes(Math.floor(j / 4)) : [0, 2, 5, 7, 8, 11, 13, 14].includes(j)) ? blue : grey,
                11,
              ),
            ),
            text(100 + i * 200, 209, i ? '2 × 4 visits' : '4 × 2 visits'),
          ),
        ),
      ),
  ],
  'describing-data': [
    'Both pumps average 11 seconds',
    'Each row totals 44 s over four runs. Only pump B takes longer than 12 seconds. The two marks above 11 on row A record two separate runs.',
    207,
    () =>
      group(
        line(169, 25, 169, 159, teal, '4 4'),
        [
          [10, 11, 11, 12],
          [8, 9, 11, 16],
        ].map((row, i) =>
          group(
            text(22, 71 + i * 62, i ? 'B' : 'A'),
            row.map((v, j) =>
              dot(58 + (v - 8) * 37, 66 + i * 62 - (row[j - 1] === v ? 20 : 0), i ? orange : blue, 9),
            ),
          ),
        ),
        line(58, 156, 354, 156),
        [8, 10, 11, 12, 14, 16].map((v) => text(58 + (v - 8) * 37, 182, v + ' s')),
      ),
  ],
  'delivery-histogram': [
    'A few slow deliveries pull the mean to the right',
    'This separate example tracks 40 parcel deliveries in minutes. Each five-minute bar includes its lower edge and excludes its upper edge. The median of each sorted half gives the 25th or 75th percentile. The band from 9.5 to 17.5 minutes holds the middle half.',
    332,
    () => {
      const { mean, median, lower, upper, counts, width } = deliveries();
      const x = (t) => 53 + 6.4 * t;
      const y = (count) => 265 - 10 * count;
      return group(
        text(x(median) - 8, 24, 'Median ' + median, blue, 'end'),
        text(x(mean) + 9, 24, 'Mean ' + mean, orange, 'start'),
        box(x(lower), 42, x(upper) - x(lower), 223, teal, 0.16),
        text(275, 86, 'Delivery count', ink),
        [0, 5, 10, 15].map((count) =>
          group(text(29, y(count) + 6, count), line(53, y(count), 373, y(count), grey, '4 4', 1)),
        ),
        counts.map((count, i) => count > 0 && box(x(width * i), y(count), 6.4 * width, 10 * count, blue, 0.28)),
        line(x(median), 31, x(median), 265, blue, '5 4', 3),
        line(x(mean), 31, x(mean), 265, orange, null, 3),
        [0, 10, 20, 30, 40, 50].map((t) => text(x(t), 288, t)),
        text(214, 318, 'Delivery time (min)'),
      );
    },
  ],
  'spread-blocks': [
    'Large gaps from the mean count more when squared',
    'The waits are 8, 9, 11 and 16 s. Each gap is measured from their 11 s mean. The four areas total 38 s². Divide by 3 for a sample variance of 12.67 s², or by 4 for 9.5 s² if these four waits are the whole population.',
    254,
    () =>
      group(
        text(94, 45, 'Mean 11 s'),
        line(30, 64, 370, 64),
        [-3, -2, 0, 5].map((v, i) => {
          const x = 59 + 92 * i;
          return group(
            line(x, 64, x, 64 - 9 * v, blue, null, 4),
            dot(x, 64 - 9 * v),
            text(x, 119, v + ' s'),
            v !== 0 && box(x - 8 * Math.abs(v), 130, 16 * Math.abs(v), 16 * Math.abs(v), teal),
            text(x, 236, v * v + ' s²'),
          );
        }),
      ),
  ],
};
