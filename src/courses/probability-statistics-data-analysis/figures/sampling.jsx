import React from 'react';
import {
  blue,
  teal,
  orange,
  grey,
  violet,
  ink,
  red,
  text,
  dot,
  line,
  arrow,
  box,
  path,
  group,
  chart,
} from './parts.jsx';
import { series, longShare } from '../labs/illustrations.js';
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
  'visit-weights': [
    'A weekday visit and a weekend visit carry different weights',
    'At 10% and 30% late, the real mix gives 8 + 6 = 14 late visits. Splitting 100 visits equally gives 5 + 15 = 20. Weight each rate by actual traffic.',
    225,
    () =>
      group(
        [80, 50].map((n, i) =>
          group(
            text(200, 32 + i * 105, i ? 'Equal draw · 20 late' : 'Traffic · 14 late'),
            box(35, 48 + i * 105, n * 3.3, 32, blue, 0.35),
            box(35 + n * 3.3, 48 + i * 105, (100 - n) * 3.3, 32, teal, 0.35),
            text(110, 72 + i * 105, n + ' weekday'),
            text(365 - (100 - n) * 1.65, 72 + i * 105, 100 - n),
            text(296, 99 + i * 105, 'Weekend', teal),
          ),
        ),
      ),
  ],
  'sampling-designs': [
    'Eight visits can cover two or four stations',
    'Each row is a station. Selecting two visits per row reaches all four stations. Taking every visit in two rows reaches only two.',
    230,
    () =>
      group(
        [0, 1].map((i) =>
          group(
            text(100 + i * 200, 28, i ? 'Whole stations' : 'Within stations'),
            series(16, (j) =>
              dot(
                47 + 200 * i + (j % 4) * 35,
                62 + 35 * Math.floor(j / 4),
                (i ? j < 8 : j % 4 < 2) ? blue : grey,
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
  'spread-blocks': [
    'Long waits count more when squared',
    'The four areas total 38 s². Divide by 3 for a sample variance of 12.67 s², or by 4 for 9.5 s² if these four waits are the whole population.',
    254,
    () =>
      group(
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
