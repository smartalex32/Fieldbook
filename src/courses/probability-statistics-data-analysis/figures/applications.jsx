import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, arrow, box, group, chart } from './parts.jsx';
import { fitLine, predict, baseline, baselineFit, calibrationInfluence } from '../labs/models.js';
import {
  durationAt,
  runTimes,
  adjusted,
  sample,
  series,
  pairCount,
  rejectionChance,
} from '../labs/illustrations.js';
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
      !fitted && dot(x(2), y(5), teal),
      loads.map(([a, b]) =>
        group(
          fitted && line(x(a), y(b), x(a), y(predict(fit, a)), orange, null, 4),
          dot(x(a), y(b), ink, fitted ? 3 : 5),
          fitted &&
            text(
              x(a) + (a === 2 ? 45 : -27),
              y(b) + (a === 2 ? 24 : -14),
              (b > predict(fit, a) ? '+' : '−') + Math.abs(b - predict(fit, a)) + ' mV',
              orange,
            ),
        ),
      ),
      !fitted && text(290, 111, 'Mean pair', teal),
    ),
  );
}
export function mix(rows) {
  return group(
    rows.map(({ light, heavy, rate, total, label }, i) => {
      const y = 30 + 128 * i;
      const color = i ? teal : blue;
      return group(
        text(20, y, i ? 'Line B' : 'Line A', color, 'start'),
        text(129, y, light + ' light jobs', ink, 'start'),
        text(380, y, heavy + ' heavy jobs', ink, 'end'),
        light > 0 && box(20, y + 12, light * 3, 13, color, 0.62),
        heavy > 0 && box(20 + light * 3, y + 12, heavy * 3, 13, grey, 0.25),
        box(20, y + 44, 360, 32, grey, 0.06),
        box(20, y + 44, 3.6 * rate, 32, color, 0.32),
        text(30, y + 66, total + ' passes · ' + label, ink, 'start'),
      );
    }),
  );
}

function workload() {
  const rows = adjusted(20, 100);
  return group(
    text(148, 23, 'Line A', blue),
    text(262, 23, 'Line B', teal),
    ['Light jobs', 'Heavy jobs', 'Overall'].map((name, i) =>
      group(
        text(53, 72 + 78 * i, name),
        rows.map(({ light, heavy, lightPass, heavyPass, total }, j) => {
          const [count, n] = [
            [lightPass, light],
            [heavyPass, heavy],
            [total, 120],
          ][i];
          const y = 40 + i * 78 + j * 29;
          return group(
            box(108, y, (213 * count) / n, 21, j ? teal : blue, 0.4),
            text(116, y + 16, count + '/' + n, ink, 'start'),
            text(392, y + 16, ((100 * count) / n).toFixed(1) + '%', ink, 'end'),
          );
        }),
      ),
    ),
  );
}

function duration(interaction) {
  const time = (temp, b) => durationAt(temp, b, interaction);
  return chart(
    'Temperature (°C)',
    [20, 22, 25, 28, 30],
    'Duration (s)',
    [16, 18, 20, 22, 24, 26, 28],
    (x, y, trace) =>
      group(
        line(x(25), y(16), x(25), y(28), grey, '3 5'),
        [false, true].map((b) => {
          const color = b ? teal : blue;
          const value = time(25, b);
          return group(
            trace(
              [
                [20, time(20, b)],
                [30, time(30, b)],
              ],
              color,
              b ? '6 3' : null,
            ),
            dot(x(25), y(value), color, 3.5),
            text(
              x(25) + (b ? 12 : -12),
              y(value) + (b ? 29 : -18),
              (b ? 'B  ' : 'A  ') + value + ' s',
              color,
              b ? 'start' : 'end',
            ),
          );
        }),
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
        text(114, y(a) + (i ? 24 : -13), a, c),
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
  'residual-patterns': [
    'Read the shape of the residuals',
    'Each dot is an illustrative residual in mV. Look for a bend or a change in spread as the fitted reading rises. In time order, a steady climb can reveal drift.',
    466,
    () =>
      group(
        [
          ['Curve', [3, 1, -1, -2, -2, -1, 1, 3]],
          ['Widening fan', [-0.5, 0.5, 1, -1, 2, -2, -2.5, 2.5]],
          ['Drift with time', [-3, -2, -1, -1, 0, 2, 2, 3]],
        ].map(([name, values], i) => {
          const y = 75 + 161 * i;
          return group(
            text(51, y - 52, name, ink, 'start'),
            line(49, y - 38, 49, y + 38),
            line(49, y, 370, y, grey, '4 3'),
            [-3, 0, 3].map((v) => text(25, y - v * 11 + 5, v)),
            values.map((v, j) => dot(70 + j * 40, y - v * 11, blue)),
            text(206, y + 59, i === 2 ? 'Collection order →' : 'Fitted reading (mV) →'),
          );
        }),
      ),
  ],
  'influential-point': [
    'A distant point can change the slope',
    'At 10 N the dashed extension predicts 21.2 mV. Adding 26.2 mV changes the slope from 2.00 to 2.57 mV/N. The new residual is only 0.82 mV.',
    290,
    () => {
      const result = calibrationInfluence(10, 5);
      return chart(
        'Load (N)',
        [0, 2, 4, 6, 8, 10, 12],
        'Reading (mV)',
        [0, 5, 10, 15, 20, 25, 30],
        (x, y, trace) =>
          group(
            trace(sample((t) => predict(baselineFit, t), 1, 5)),
            trace(
              sample((t) => predict(baselineFit, t), 5, 10),
              blue,
              '5 4',
            ),
            trace(
              sample((t) => predict(result.updated, t), 1, 10),
              teal,
            ),
            baseline.map(([a, b]) => dot(x(a), y(b), blue, 4)),
            line(x(10), y(predict(baselineFit, 10)), x(10), y(result.reading), orange, '3 3'),
            dot(x(10), y(result.reading)),
            text(186, 75, 'Refit · 2.57 mV/N', teal),
            text(289, 197, 'Original · 2.00 mV/N', blue),
          ),
        190,
      );
    },
  ],
  'group-spread': [
    'Variation within and between machines',
    'Each row shows three runs. The short marks show the machine means. Compare their distances from the dashed grand mean with the spread of the runs in each row.',
    278,
    () => {
      const { machines, means, grand } = runTimes();
      const x = (v) => 33 + 45 * v;
      return group(
        text(x(grand), 23, 'Grand mean · ' + grand + ' s', teal),
        line(x(grand), 32, x(grand), 214, teal, '4 4'),
        machines.map((row, i) => {
          const y = 66 + 60 * i;
          return group(
            text(30, y + 5, 'ABC'[i]),
            line(x(means[i]), y - 19, x(means[i]), y + 19, orange, null, 4),
            row.map((v) => dot(x(v), y, blue, 6)),
          );
        }),
        line(x(1), 215, x(7), 215),
        series(7, (i) => text(x(i + 1), 237, i + 1)),
        text(211, 266, 'Run time (s)'),
      );
    },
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
  'parallel-duration': [
    'Hold temperature fixed',
    'Both lines take 0.6 s longer per extra degree. At 25 °C, the dashed line for B is 2 s below A.',
    270,
    () => duration(false),
  ],
  'interacting-duration': [
    'The gap changes with temperature',
    'Line B now takes 0.9 s longer per extra degree. Its advantage drops from 2 s at 20 °C to 0.5 s at 25 °C.',
    270,
    () => duration(true),
  ],
  'workload-reversal': [
    'Workload changes the ranking',
    'Line A leads by five percentage points within each workload. Its overall 89 passes in 120 jobs trail the 103 on B because the workloads differ.',
    285,
    workload,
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
