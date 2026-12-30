import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, arrow, box, group, chart } from './parts.jsx';
import { fitLine, predict, baseline, baselineFit, calibrationInfluence } from '../labs/models.js';
import { adjusted, sample, series, pairCount, rejectionChance } from '../labs/illustrations.js';
const loads = [
  [1, 3],
  [2, 4],
  [3, 8],
];
function cloud(fitted) {
  const fit = fitLine(loads);
  return chart('Load (N)', [0, 1, 2, 3, 4], 'Reading (mV)', [0, 2, 4, 6, 8, 10], (x, y, trace) =>
    group(
      fitted
        ? trace(sample((a) => predict(fit, a), 0, 4))
        : group(line(x(2), y(0), x(2), y(10), grey, '4 4'), line(x(0), y(5), x(4), y(5), grey, '4 4')),
      dot(x(2), y(5), teal),
      loads.map(([a, b]) =>
        group(fitted && line(x(a), y(b), x(a), y(predict(fit, a)), orange, null, 4), dot(x(a), y(b), ink)),
      ),
      !fitted && text(290, 111, 'Mean pair', teal),
    ),
  );
}
export function mix(w) {
  const rows =
    w == null
      ? [
          [95, 90],
          [70, 65],
          [890 / 12, 1030 / 12],
        ]
      : [[890 / 12, 1030 / 12], adjusted(w)];
  return group(
    text(144, 25, 'Line A', blue),
    text(268, 25, 'Line B', teal),
    rows.map((row, i) =>
      group(
        text(56, 75 + 78 * i, (w == null ? ['Low', 'High', 'Overall'] : ['Overall', 'Matched'])[i]),
        row.map((v, j) =>
          group(
            box(101, 46 + i * 78 + 26 * j, 2.23 * v, 17, j ? teal : blue, 0.45),
            text(353, 60 + i * 78 + 26 * j, +v.toFixed(1) + '%'),
          ),
        ),
      ),
    ),
  );
}
export function cooling(closed, join = true) {
  const y = (v) => 215 - (v - 34) * 9;
  return group(
    text(257, 21, 'Mean temperature (°C)'),
    text(114, 251, 'Low fan'),
    text(285, 251, 'High fan'),
    [
      [52, 46],
      [48, closed],
    ].map(([a, b], i) => {
      const c = i ? teal : blue;
      return group(
        join && line(114, y(a), 285, y(b), c, i ? '6 4' : null, 3),
        dot(114, y(a), c, 7),
        dot(285, y(b), c, 7),
        text(48, y(a) + 5, i ? 'Closed' : 'Open', c),
        text(114, y(a) - 13, a),
        closed === 46 ? (i ? null : text(341, y(46) + 5, 'Both 46')) : text(323, y(b) + (i ? 15 : -6), b),
      );
    }),
  );
}
export function pairs(d) {
  return chart(
    'Target improvement (s)',
    [2, 3, 4, 5, 6, 7, 8],
    'Complete pairs',
    [0, 50, 100, 150, 200],
    (x, y, trace) =>
      group(
        trace(sample((a) => (28.02 / a) ** 2, 2, 8)),
        dot(x(d), y(pairCount(d)), orange, 7),
        line(x(d), y(0), x(d), y(pairCount(d)), orange, '3 4'),
        text(298, 75, pairCount(d) + ' pairs'),
      ),
  );
}
export default {
  'load-cloud': [
    'The mean pair is a pivot',
    'The three loads average 2 N and the readings average 5 mV. The least-squares line with an intercept must pass through this point.',
    270,
    () => cloud(false),
  ],
  'load-stems': [
    'Vertical gaps to the fitted line',
    'The slope is (2 + 3)/2 = 2.5 mV/N. The gaps +0.5, −1 and +0.5 mV add to zero, but their squares total 1.5 mV².',
    270,
    () => cloud(true),
  ],
  'influential-point': [
    'Measure the gap before refitting',
    'The baseline gives 7.2 mV at 3 N. The added point at 12.2 mV sits 5 mV above it. Refitting reduces its residual to about 4.17 mV.',
    270,
    () =>
      chart('Load (N)', [0, 1, 2, 3, 4, 5], 'Reading (mV)', [0, 3, 6, 9, 12, 15], (x, y, trace) =>
        group(
          trace(sample((t) => predict(baselineFit, t), 0, 5)),
          baseline.map(([a, b]) => dot(x(a), y(b), blue)),
          line(x(3), y(7.2), x(3), y(12.2), orange, '4 4'),
          dot(x(3), y(calibrationInfluence(3, 5).reading)),
          text(177, 87, '+5 mV'),
          text(286, 182, 'Baseline', blue),
        ),
      ),
  ],
  'prediction-bands': [
    'Same centre, two different margins',
    'With six readings and a residual spread of 2 mV, the mean margin is 2.27 mV. Include one more reading’s own variation and the margin becomes 6.00 mV.',
    200,
    () =>
      group(
        [1, 7].map((v, i) => {
          const w = 2.776 * 2 * Math.sqrt(v / 6);
          return group(
            line(200 - 27 * w, 69 + i * 84, 200 + 27 * w, 69 + i * 84, i ? teal : blue, null, 9),
            text(200, 41 + i * 84, (i ? 'New reading' : 'Mean') + ' · ±' + w.toFixed(2) + ' mV'),
          );
        }),
        [69, 153].map((y) => line(200, y - 17, 200, y + 17, ink)),
      ),
  ],
  'workload-reversal': [
    'Workload changes the ranking',
    'Line A leads by five percentage points within each workload. Its overall 89 passes in 120 jobs trail the 103 on B because the workloads differ.',
    285,
    () => mix(),
  ],
  'odds-strip': [
    'Double the odds, keep four failures',
    'One success in five gives odds of 1 to 4. Two successes in six give odds of 2 to 4 and a probability of one third.',
    159,
    () =>
      group(
        [1, 2].map((n, i) =>
          group(
            series(n + 4, (j) => dot(40 + j * 39, 44 + i * 68, j < n ? blue : grey, 13)),
            text(314, 50 + i * 68, n + ' of ' + (4 + n) + ' pass'),
          ),
        ),
      ),
  ],
  'controller-days': [
    'Six readings from two runs',
    'The controller is assigned once each day. Three readings within a day share that setting. Only two runs receive independent assignments.',
    185,
    () =>
      group(
        ['A', 'B'].map((s, i) =>
          group(
            text(96, 49 + i * 83, 'Day ' + (i + 1) + ' · ' + s),
            line(179, 44 + i * 83, 358, 44 + i * 83),
            [0, 1, 2].map((j) => dot(193 + j * 77, 44 + i * 83, i ? teal : blue, 9)),
          ),
        ),
        text(265, 168, 'Readings in time order'),
      ),
  ],
  'block-order': [
    'Balance which controller runs first',
    'The two orders put each controller first once. Randomise the order within each day and reset the machine between runs to limit carry-over.',
    180,
    () =>
      group(
        [
          ['A', 'B'],
          ['B', 'A'],
        ].map((order, i) =>
          group(
            text(44, 51 + i * 74, 'Day ' + (i + 1)),
            arrow(87, 65 + i * 74, 361, 65 + i * 74, grey),
            [124, 209, 294].map((x) => dot(x, 65 + i * 74, grey, 4)),
            order.map((s, j) => text(124 + j * 170, 51 + i * 74, s, s === 'A' ? blue : teal)),
            text(209, 51 + i * 74, 'Reset'),
          ),
        ),
        text(218, 163, 'Time within day'),
      ),
  ],
  'cooling-grid': [
    'Four combinations of lid and fan',
    'Test both speeds with each lid setting. The four temperatures are measured outcomes in this example.',
    270,
    () => cooling(38, false),
  ],
  'factorial-experiments': [
    'Compare the two drops',
    'High speed changes the open case by −6 °C and the closed case by −10 °C. Subtract the first change from the second for an interaction of −4 °C.',
    270,
    () => cooling(38),
  ],
  'pairs-needed': [
    'Smaller changes need more pairs',
    'A 4 s target gives about 49.07 pairs before rounding. Plan for at least 50 complete pairs under the normal approximation.',
    270,
    () => pairs(4),
  ],
  'repeated-chances': [
    'Five chances to raise a false alarm',
    'If all five claims hold and the tests are independent, the chance of avoiding a false alarm is 0.95⁵. The remaining chance rises to about 22.6%.',
    245,
    () =>
      group(
        series(5, (i) =>
          group(
            text(52, 39 + i * 40, 'Test ' + (i + 1)),
            box(93, 22 + i * 40, 238, 22, grey),
            box(93, 22 + i * 40, 238 * rejectionChance(i + 1), 22, orange, 0.55),
            text(366, 39 + i * 40, (100 * rejectionChance(i + 1)).toFixed(1) + '%'),
          ),
        ),
        text(200, 232, 'At least one false alarm so far'),
      ),
  ],
};
