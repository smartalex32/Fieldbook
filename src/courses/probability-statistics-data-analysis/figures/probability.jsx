import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, arrow, box, path, group, chart } from './parts.jsx';
import {
  series,
  sample,
  jobs,
  density,
  quiet,
  requestMass,
  meanDensity,
  warmUpMean,
} from '../labs/illustrations.js';
import { alertOutcomes } from '../labs/models.js';

const alerts = alertOutcomes(0.02, 0.9, 0.05);
export function masses(values, label, max, cut) {
  const w = 318 / values.length;
  return group(
    text(24, 24, 'Probability', ink, 'start'),
    [0, max / 2, max].map((v) =>
      group(
        text(52, 205 - (155 * v) / max, +v.toFixed(3), ink, 'end'),
        line(60, 200 - (155 * v) / max, 378, 200 - (155 * v) / max, grey, '3 5', 1),
      ),
    ),
    values.map((v, i) =>
      group(
        box(60 + (i + 0.13) * w, 200 - (155 * v) / max, w * 0.74, (155 * v) / max, i >= cut ? orange : blue, 0.5),
        text(60 + (i + 0.5) * w, 224, i),
      ),
    ),
    text(219, 252, label),
    cut != null && line(60 + cut * w, 38, 60 + cut * w, 207, orange, '4 3'),
  );
}
export function normal(limit) {
  return chart(
    'Fill (mL)',
    [488, 494, 500, 506, 512],
    limit < 495 ? '' : 'Density per mL',
    [0, 0.05, 0.1, 0.15],
    (x, y, trace) =>
      group(
        trace([[limit, 0], ...sample(density, limit, 512), [512, 0]], teal, null, teal, 1.6),
        trace(sample(density, 488, 512)),
        line(x(limit), y(0), x(limit), 43, orange, '5 4'),
        [494, 500, 506].map((ml) => text(x(ml), 20, 'z = ' + (ml - 500) / 3)),
        limit < 495 && text(375, 78, 'Density per mL', ink, 'end'),
        arrow(x(limit), 43, x(limit) + 30, 43, teal),
        x(limit) < 252
          ? text(x(limit) + 38, 49, 'Above limit', teal, 'start')
          : text(x(limit) - 9, 49, 'Above limit', teal, 'end'),
      ),
    120,
    98,
  );
}
export default {
  'delay-overlap': [
    'Count the five double labels once',
    'There are 17 warm-up delays alone, five with both labels and 13 load delays alone. This gives 35 affected cases out of 100.',
    233,
    () =>
      group(
        series(100, (i) =>
          dot(
            23 + 18.5 * (i % 20),
            32 + 22 * Math.floor(i / 20),
            i < 17 ? blue : i < 22 ? orange : i < 35 ? teal : grey,
            7,
          ),
        ),
        ['Warm only · 17', 'Both · 5', 'Load only · 13', 'Neither · 65'].map((v, i) =>
          text(102 + (i % 2) * 190, 166 + Math.floor(i / 2) * 38, v, [blue, orange, teal, ink][i]),
        ),
      ),
  ],
  'pair-order': [
    'Three pairs or six orders',
    'Each side joins one pair of jobs. Each pair has two possible first jobs. Counting directions gives 3 × 2 = 6.',
    224,
    () =>
      group(
        text(200, 25, 'A'),
        text(49, 197, 'B'),
        text(351, 197, 'C'),
        arrow(192, 39, 68, 175),
        arrow(87, 173, 193, 55, teal),
        arrow(208, 39, 332, 175),
        arrow(313, 173, 207, 55, teal),
        arrow(74, 182, 326, 182),
        arrow(326, 200, 74, 200, teal),
      ),
  ],
  'fault-branches': [
    'Which checks produce alerts?',
    'Of 10 000 checks, 90% of 200 faulty cases alert. Just 5% of 9800 healthy cases alert, yet they produce more alerts.',
    210,
    () =>
      group(
        text(200, 25, '10 000 checks'),
        [alerts.faulty, alerts.healthy].map((n, i) => {
          const x = 101 + 198 * i;
          return group(
            arrow(200, 39, x, 74, i ? teal : blue),
            text(x, 99, n + (i ? ' healthy' : ' faulty')),
            arrow(x, 114, x, 158, i ? teal : blue),
            text(x + 41, 142, i ? '5%' : '90%'),
            text(x, 186, (i ? alerts.falseAlerts : alerts.trueAlerts) + ' alerts'),
          );
        }),
      ),
  ],
  'alert-strip': [
    'Look only at the 670 alerts',
    'A fault accounts for 180 of 670 alerts, about 26.87%. Sensitivity instead counts alerts among faulty checks.',
    154,
    () =>
      group(
        box(28, 54, 344 * alerts.posterior, 39, blue, 0.45),
        box(28 + 344 * alerts.posterior, 54, 344 * (1 - alerts.posterior), 39, teal, 0.35),
        text(78, 38, '180 faulty'),
        text(251, 38, '490 healthy'),
        text(200, 127, 'Fault share · 26.87%'),
      ),
  ],
  'five-jobs': [
    'How many of five jobs run late?',
    'At 20% per job the mean count is one. Two delays can occupy ten pairs of slots, giving 10 × 0.04 × 0.512 = 0.2048.',
    270,
    () => masses(jobs(20), 'Late jobs', 0.8),
  ],
  'first-late': [
    'Wait for the first delay',
    'Two on-time jobs followed by a late job have probability 0.8 × 0.8 × 0.2 = 0.128. The wait includes job three.',
    190,
    () =>
      group(
        [0, 1, 2].map((i) =>
          group(
            text(72 + i * 128, 29, 'Job ' + (i + 1)),
            dot(72 + i * 128, 75, i < 2 ? teal : orange, 16),
            text(72 + i * 128, 122, i < 2 ? 'On time' : 'Late'),
            text(72 + i * 128, 155, i < 2 ? '0.8' : '0.2'),
            i < 2 && arrow(96 + i * 128, 75, 176 + i * 128, 75),
          ),
        ),
      ),
  ],
  'uniform-fill': [
    'A two-millilitre interval',
    'For a uniform fill from 495 to 505 mL, the height is 0.1 per mL. The shaded 2 mL interval has probability 0.2.',
    270,
    () =>
      chart('Fill (mL)', [495, 498, 500, 502, 505], 'Density per mL', [0, 0.05, 0.1], (x, y, trace) =>
        group(
          box(x(500), y(0.1), x(502) - x(500), y(0) - y(0.1), teal, 0.4),
          trace([
            [495, 0],
            [495, 0.1],
            [505, 0.1],
            [505, 0],
          ]),
          text(x(501), 134, '20%'),
        ),
      ),
  ],
  'continuous-models': [
    'The upper tail starts two standard deviations above the mean',
    'A fill of 506 mL gives a standard score of (506 − 500)/3 = 2. The area to its right continues beyond the frame and totals about 2.28%.',
    270,
    () => normal(506),
  ],
  'request-mass': [
    'Requests in a 20-minute window',
    'Three requests per hour means one expected in a third of an hour. Zero and one each have probability 1/e. Counts above five total about 0.06%. Three or more requests are less likely, but there is no largest possible count.',
    270,
    () => masses(series(6, requestMass), 'Requests in 20 min', 0.4),
  ],
  'quiet-tail': [
    'How long until the next request?',
    'The chance of still waiting falls from 1 to 0.368 after 20 minutes and to 0.135 after 40 minutes. Each 20 minutes multiplies it by the same fraction.',
    270,
    () =>
      chart('Quiet time (min)', [0, 20, 40, 60], 'Chance of no requests', [0, 0.25, 0.5, 0.75, 1], (x, y, trace) =>
        group(
          trace(sample(quiet, 0, 60)),
          [20, 40].map((t) =>
            group(dot(x(t), y(quiet(t))), text(x(t) + 28, y(quiet(t)) - 21, quiet(t).toFixed(3))),
          ),
        ),
      ),
  ],
  'repeated-crews': [
    'Different lamps, different sample means',
    'Each crew records warm-up times for three lamps. Their totals are 30 and 33 seconds, so the two means are 10 and 11 seconds.',
    194,
    () =>
      group(
        [0, 1].map((i) =>
          group(
            text(50, 53 + i * 64, 'Crew ' + (i + 1)),
            [8, 10, 12].map((t) => dot(110 + (t + i - 8) * 48, 48 + i * 64, blue, 8)),
            line(206 + i * 48, 29 + i * 64, 206 + i * 48, 67 + i * 64, orange, null, 4),
          ),
        ),
        series(6, (i) => text(110 + i * 48, 157, 8 + i + ' s')),
        text(200, 183, 'Vertical marks show means', orange),
      ),
  ],
  'mean-shape': [
    'The average becomes less skewed',
    'Independent lamp warm-up times follow an exponential distribution with mean and standard deviation both 12 s. The dashed mark stays at 12 s. Each curve is scaled to its own peak. Compare the shapes and widths along the same time axis.',
    427,
    () =>
      group(
        [1, 4, 36].map((n, i) => {
          const base = 116 + i * 124;
          const peak = meanDensity(warmUpMean * (1 - 1 / n), n);
          const points = sample((t) => meanDensity(t, n), 0, 48, 240).map(([t, h]) => [
            34 + 7 * t,
            base - (75 * h) / peak,
          ]);
          return group(
            text(
              200,
              base - 91,
              n + (n === 1 ? ' lamp' : ' lamps') + ' · standard error ' + warmUpMean / Math.sqrt(n) + ' s',
            ),
            line(34, base, 370, base),
            line(118, base - 76, 118, base, orange, '4 4'),
            path(points, blue),
          );
        }),
        [0, 12, 24, 36, 48].map((t) => text(34 + 7 * t, 389, t)),
        text(200, 415, 'Mean warm-up time (s)'),
      ),
  ],
  'mean-width': [
    'Compare one standard error on each side',
    'With independent warm-up times of standard deviation 12 s, the mean has standard error 4 s for nine lamps and 2 s for 36. Four times as many halve the error.',
    229,
    () =>
      group(
        [1, 9, 36].map((n, i) => {
          const width = 12 / Math.sqrt(n);
          return group(
            text(200, 33 + i * 71, n + (n === 1 ? ' lamp · ±' : ' lamps · ±') + width + ' s'),
            line(200 - 13 * width, 54 + i * 71, 200 + 13 * width, 54 + i * 71, blue, null, 9),
            line(200, 42 + i * 71, 200, 67 + i * 71, ink),
          );
        }),
      ),
  ],
};
