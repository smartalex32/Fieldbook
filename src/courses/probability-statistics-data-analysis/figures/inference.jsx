import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, arrow, box, path, group, chart } from './parts.jsx';
import { sample, budget, passes, series, tenTrialPower } from '../labs/illustrations.js';
import { masses } from './probability.jsx';
export function floorPlot(n) {
  return chart(
    'Readings',
    [1, 25, 50, 75, 100],
    'Standard uncertainty (mm)',
    [0.18, 0.2, 0.25, 0.3, 0.35, 0.4],
    (x, y, trace) =>
      group(
        trace(sample(budget, 1, 100, 198)),
        line(x(1), y(0.2), x(100), y(0.2), teal, '5 4'),
        text(271, 150, 'Shared · 0.20 mm', teal),
        dot(x(n), y(budget(n)), orange, 5),
      ),
  );
}
function interval(x1, x2, y, color = blue) {
  return group(
    line(x1, y, x2, y, color, null, 4),
    [x1, x2].map((x) => line(x, y - 9, x, y + 9, color)),
  );
}
export default {
  'offset-cluster': [
    'Close together, far from the mark',
    'The mean of 100.9, 101 and 101.1 mm is 101 mm. The readings cluster tightly around a point 1 mm above the reference.',
    160,
    () =>
      group(
        line(55, 95, 362, 95),
        line(55, 52, 55, 111, teal),
        text(65, 37, 'Reference'),
        text(55, 137, '100 mm'),
        [0.9, 1, 1.1].map((v) => dot(55 + 256 * v, 95, blue, 9)),
        text(306, 137, '101 mm'),
        arrow(55, 60, 311, 60, orange),
        text(190, 48, '+1 mm'),
      ),
  ],
  'budget-floor': [
    'Only the repeat error shrinks',
    'Nine readings reduce the independent contribution to 0.10 mm. Combine this with 0.20 mm by taking the square root of 0.01 + 0.04 to get 0.224 mm.',
    230,
    () =>
      group(
        line(111, 38, 111, 182, teal, null, 4),
        line(111, 182, 183, 182, blue, null, 4),
        path(
          [
            [111, 167],
            [126, 167],
            [126, 182],
          ],
          grey,
        ),
        line(111, 38, 183, 182, orange, null, 4),
        text(60, 107, 'Shared', teal),
        text(60, 132, '0.20 mm'),
        text(147, 213, 'Repeats · 0.10 mm'),
        text(250, 102, 'Total · 0.224 mm', orange),
      ),
  ],
  'confidence-intervals': [
    'Six samples, one fixed mean',
    'Five intervals contain the vertical reference and one misses. These six illustrative samples cannot establish the long-run 95% coverage of a method.',
    256,
    () =>
      group(
        line(206, 38, 206, 239, grey, '4 3'),
        text(206, 25, 'Mean width · 10 mm'),
        [0, 0.08, -0.13, 0.31, -0.02, 0.09].map((d, i) =>
          group(
            interval(206 + 300 * d - 66, 206 + 300 * d + 66, 55 + 34 * i, i === 3 ? orange : blue),
            dot(206 + 300 * d, 55 + i * 34, ink),
            text(33, 61 + 34 * i, i + 1),
          ),
        ),
      ),
  ],
  'width-margin': [
    'An interval for mean width',
    'For 16 independent normal readings the standard error is 0.40/4 = 0.10 mm. Multiply by 2.131 to get a margin of 0.2131 mm.',
    148,
    () =>
      group(
        interval(59, 341, 83),
        dot(200, 83),
        text(200, 34, 'Mean · 10 mm'),
        text(59, 124, '9.787 mm'),
        text(341, 124, '10.213 mm'),
        text(273, 67, '+0.213'),
      ),
  ],
  'zero-failures': [
    'Zero observed does not rule out failures',
    'With no failures in 40 independent trials, the two-sided 95% Wilson interval extends from zero to 1.96²/(40 + 1.96²), about 8.76%.',
    148,
    () =>
      group(
        line(34, 85, 374, 85),
        interval(34, 34 + ((340 * 1.96 ** 2) / (40 + 1.96 ** 2)) * 10, 85),
        dot(34, 85),
        text(93, 40, '0 of 40 failed'),
        text(34, 122, '0%'),
        text(330, 62, '8.76%'),
        text(365, 122, '10%'),
      ),
  ],
  'null-counts': [
    'Compare nine passes with a mean of five',
    'At a pass chance of one half, ten trials have five passes on average. The marks show one possible order for nine passes.',
    158,
    () =>
      group(
        series(10, (i) => dot(38 + i * 36, 77, i < 9 ? blue : grey, 13)),
        line(200, 38, 200, 105, teal, '5 3'),
        text(200, 27, 'Expected · 5', teal),
        line(344, 53, 344, 109, orange),
        text(304, 137, 'Observed · 9', orange),
      ),
  ],
  'pass-tail': [
    'Include the observed count and everything higher',
    'Nine passes can occur in ten ways and ten passes in one way. Their combined chance is 11/1024, about 1.07%.',
    270,
    () => masses(passes, 'Passes out of ten', 0.25, 9),
  ],
  'ten-trial-power': [
    'Keep the rule and change the true pass rate',
    'Each point gives the chance of nine or ten passes among ten independent trials. At 50% a rejection is a false alarm. At 90% it detects the improvement.',
    276,
    () =>
      chart(
        'True pass rate (%)',
        [0, 25, 50, 75, 100],
        'Chance of rejection (%)',
        [0, 25, 50, 75, 100],
        (x, y, trace) =>
          group(
            trace(sample((p) => 100 * tenTrialPower(p / 100), 0, 100)),
            [50, 90].map((p) =>
              group(
                line(x(p), y(0), x(p), y(100 * tenTrialPower(p / 100)), grey, '3 3'),
                dot(x(p), y(100 * tenTrialPower(p / 100))),
              ),
            ),
            text(183, 89, 'Power · 73.6%'),
            line(253, 85, x(90) - 10, y(100 * tenTrialPower(0.9)), orange),
            text(168, 184, 'False alarm · 1.07%'),
          ),
      ),
  ],
  'tank-pairs': [
    'Subtract within each tank',
    'One tank gives 24 − 20 = 4 °C and the other 36 − 30 = 6 °C. Their mean difference is 5 °C despite different starting temperatures.',
    231,
    () =>
      group(
        text(200, 24, 'B to A (°C)'),
        [
          [20, 24],
          [30, 36],
        ].map(([b, a], i) =>
          group(
            line(48 + 17 * (b - 20), 70 + i * 39, 48 + 17 * (a - 20), 70 + i * 39, blue, null, 4),
            [b, a].map((v) => text(48 + 17 * (v - 20), 55 + i * 39, v)),
            line(48, 164 + i * 39, 48 + 17 * (a - b), 164 + i * 39, teal, null, 5),
            text(207, 169 + i * 39, '+' + (a - b) + ' °C'),
            text(304, 169 + i * 39, 'Tank ' + (i + 1)),
          ),
        ),
        text(106, 139, 'B set to zero'),
      ),
  ],
  'paired-width': [
    'The unit of comparison sets the spread',
    'Nine paired differences with spread 3 °C give a margin of 2.306 °C around 5 °C. Two independent groups of nine with the same spread each give a combined standard error of √2 °C.',
    244,
    () =>
      group(
        text(200, 28, 'Paired · 95% interval (°C)'),
        interval(86, 314, 64),
        dot(200, 64),
        [2.694, 5, 7.306].map((v, i) => text(86 + 114 * i, 97, v)),
        path(
          [
            [84, 136],
            [84, 199],
            [147, 199],
            [84, 136],
          ],
          teal,
        ),
        text(43, 172, '1 °C'),
        text(115, 225, '1 °C'),
        text(251, 159, 'Independent groups'),
        text(257, 189, 'Error · 1.41 °C', teal),
      ),
  ],
  'reject-bars': [
    'Rejects per hundred',
    'The lines differ by 12 percentage points. If the rates are equal, the pooled estimate is 36 rejects out of 200, or 18%.',
    197,
    () =>
      group(
        [24, 12].map((a, i) =>
          group(
            text(50, 56 + i * 71, i ? 'B' : 'A'),
            box(76, 35 + i * 71, 10 * a, 30, i ? teal : blue, 0.4),
            text(106 + a * 10, 56 + i * 71, a + '%'),
          ),
        ),
        line(256, 24, 256, 157, orange, '5 4'),
        text(256, 180, 'Pooled · 18%', orange),
      ),
  ],
  'shift-mosaic': [
    'The same miss matters more in a smaller cell',
    'Each shift has 40 parts. If rates match, expect 25 accepts and 15 rejects. Each miss of five contributes 25/25 or 25/15 to a total of 5.33.',
    215,
    () =>
      group(
        [30, 20].map((n, i) =>
          group(
            box(40, 49 + 75 * i, n * 8, 37, blue),
            box(40 + n * 8, 49 + 75 * i, (40 - n) * 8, 37, teal),
            text(118, 73 + 75 * i, n + ' accept'),
            text(320, 73 + 75 * i, 40 - n + ' reject'),
          ),
        ),
        line(240, 36, 240, 178, orange, '5 3'),
        text(240, 24, 'Expected split · 25 / 15'),
        text(200, 201, 'One row per shift'),
      ),
  ],
};
