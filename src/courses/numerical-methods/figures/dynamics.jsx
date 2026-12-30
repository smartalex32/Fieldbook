import React from 'react';
import {
  blue,
  teal,
  orange,
  grey,
  violet,
  ink,
  text,
  dot,
  line,
  arrow,
  box,
  path,
  group,
  chart,
} from './parts.jsx';
import {
  sample,
  adaptiveDrain,
  decayAt,
  valleyScore,
  valleyPath,
  allowance,
  objective,
  descent,
  temperatures,
  diffuse,
  stages,
  benchmark,
} from '../labs/illustrations.js';
import { decayComparison, decayFactors } from '../labs/models.js';
export function budget(v) {
  return chart('Volume (m³)', [0, 10, 20, 30], 'Allowance (litres)', [0, 1, 2, 3, 4], (x, y, draw) =>
    group(
      draw(sample((a) => 1000 * allowance(a), 0, 30)),
      line(x(0), y(3), x(30), y(3), orange, '5 3'),
      line(x(v), y(0), x(v), y(1000 * allowance(v)), grey, '4 4'),
      dot(x(v), y(1000 * allowance(v)), teal, 5),
      text(128, 63, 'Miss · 3 L', orange),
      text(289, 182, 'Budget', blue),
    ),
  );
}
export function jumps(step) {
  const values = descent(step),
    x = (v) => 46 + (v + 9) * 11.5;
  return group(
    text(200, 29, 'Scaled offset after each move'),
    line(x(3), 42, x(3), 231, teal, '4 4'),
    values
      .slice(1)
      .map((v, i) =>
        group(
          text(23, 68 + 48 * i, i + 1),
          Math.abs(x(v) - x(values[i])) >= 10 && arrow(x(values[i]), 62 + 48 * i, x(v), 62 + 48 * i),
          dot(x(v), 62 + 48 * i),
          text(346, 68 + 48 * i, +v.toFixed(3)),
        ),
      ),
    [-9, -3, 3, 9].map((t) => text(x(t), 253, t === 3 ? 'Target 3' : t)),
  );
}
const factors = decayFactors(-3),
  decays = decayComparison(6, 8).trace.slice(0, 3);
function changes() {
  const x = (h) => 60 + h * 73,
    y = (v) => 253 - (v - 8) * 475;
  return group(
    text(19, 23, 'Volume (m³)', ink, 'start'),
    text(202, 48, '0.30 ÷ 0.075 = 4', orange),
    line(60, 58, 60, 253),
    line(60, 253, 352, 253),
    [8, 8.1, 8.2, 8.3, 8.4].map((v) => text(32, y(v) + 5, v.toFixed(1))),
    [1, 2, 4].map((h) => group(dot(x(h), y(benchmark(h)), blue), text(x(h), 278, h))),
    [4, 2].map((h, i) => {
      const a = x(h),
        b = x(h / 2),
        mid = (a + b) / 2;
      const top = y(benchmark(h)),
        bottom = y(benchmark(h / 2));
      return group(
        line(a - 6, top, mid, top, grey, '3 4'),
        line(b + 6, bottom, mid, bottom, grey, '3 4'),
        line(mid, top, mid, bottom, orange),
        [top, bottom].map((v) => line(mid - 6, v, mid + 6, v, orange)),
        text(mid + (i ? -12 : 13), (top + bottom) / 2 + 5, i ? '−0.075' : '−0.30', orange, i ? 'end' : 'start'),
      );
    }),
    text(206, 305, 'Step (s)'),
  );
}
function limitGap() {
  return chart('Step (s)', [0, 0.5, 1, 1.5, 2], 'Volume (m³)', [8, 8.025, 8.05, 8.075, 8.1], (x, y, draw) =>
    group(
      draw(sample(benchmark, 0, 2), teal, '5 4'),
      [0, 1, 2].map((h) => dot(x(h), y(benchmark(h)), h ? blue : orange)),
      line(x(1), y(8), x(1), y(8.025), orange, null, 4),
      text(154, 81, 'Gap · 0.025 m³'),
    ),
  );
}

function trials() {
  const { slopes, next } = stages(0.5);
  const x = (t) => 57 + t * 606,
    y = (v) => 54 + (1 - v) * 540;
  return group(
    text(20, 23, 'Fraction left', ink, 'start'),
    line(57, 45, 57, 316),
    line(57, 316, 360, 316),
    [0.6, 0.7, 0.8, 0.9, 1].map((v) => text(28, y(v) + 5, v)),
    [0, 0.25, 0.5].map((t) => text(x(t), 341, t)),
    text(209, 367, 'Time (s)'),
    line(x(0.25), y(0.93), x(0.25), 316, grey, '3 4'),
    slopes.map((s, i) => {
      const t = [0, 0.25, 0.25, 0.5][i],
        level = -s;
      const left = Math.max(0, t - 0.055),
        right = Math.min(0.5, t + 0.055);
      return group(
        line(x(left), y(level + s * (left - t)), x(right), y(level + s * (right - t)), violet, null, 3),
        dot(x(t), y(level), violet, i === 3 ? 3 : 5),
        text([105, 181, 235, 335][i], [50, 224, 121, 303][i], i + 1 + ' · ×' + [1, 2, 2, 1][i], violet),
      );
    }),
    dot(x(0.5), y(next), teal, 3),
    text(317, 229, 'End 0.60677', teal),
  );
}
function adapting() {
  const { accepted, rejected } = adaptiveDrain();
  const x = (t) => 58 + t * 90,
    y = (v) => 235 - 188 * v;
  return group(
    text(19, 23, 'Fraction left', ink, 'start'),
    line(58, 43, 58, 235),
    line(58, 235, 373, 235),
    [0, 0.5, 1].map((v) => text(32, y(v) + 5, v)),
    [0, 1, 2, 3].map((t) => text(x(t), 263, t)),
    path(
      accepted.map(([t, v]) => [x(t), y(v)]),
      blue,
    ),
    accepted.map(([t, v]) => group(dot(x(t), y(v), blue, 3), line(x(t), 235, x(t), 243, blue))),
    rejected.map(([t, v]) =>
      group(...[-1, 1].map((d) => line(x(t) - 5, y(v) - d * 5, x(t) + 5, y(v) + d * 5, orange, null, 3))),
    ),
    text(216, 133, 'Rejected · 0.5 s', orange),
    text(268, 196, 'Accepted', blue),
    text(210, 289, 'Time (s)'),
  );
}
function twoRates() {
  const x = (t) => 56 + t * 78,
    y = (v) => 192 - 146 * v;
  return group(
    text(18, 22, 'Fraction left', ink, 'start'),
    line(56, 43, 56, 192),
    line(56, 192, 368, 192),
    [0, 0.5, 1].map((v) => text(28, y(v) + 5, v)),
    [1, 50].map((rate, i) =>
      path(
        sample((t) => decayAt(rate, t), 0, 4, 400).map(([t, v]) => [x(t), y(v)]),
        i ? orange : blue,
        i ? '4 3' : null,
      ),
    ),
    text(233, 108, 'Slow · 1 per second', blue),
    text(245, 151, 'Fast · 50 per second', orange),
    [0, 1, 2, 3, 4].map((t) => text(x(t), 216, t)),
    text(213, 240, 'Time (s)'),
    [125, 16].map((n, i) => {
      const base = 286 + 62 * i;
      return group(
        text(210, base - 14, i ? 'Slow part alone · 16 steps' : 'Both parts · 125 steps'),
        line(56, base, 368, base),
        Array.from({ length: n + 1 }, (_, j) =>
          line(x((4 * j) / n), base, x((4 * j) / n), base + 14, i ? blue : orange, null, i ? 2 : 1),
        ),
      );
    }),
  );
}
function offsetMoves() {
  const x = (v) => 63 + 40 * v,
    y = (v) => 223 - v * 4.25;
  const targets = [0.25, 0.6].map((step) => descent(step)[1]);
  return group(
    text(20, 22, 'Score', ink, 'start'),
    line(63, 43, 63, 223),
    line(63, 223, 369, 223),
    [0, 10, 20, 30, 40].map((v) => text(35, y(v) + 5, v)),
    line(63, y(18), 365, y(18), grey, '4 4'),
    path(sample(objective, 0, 7.5).map(([v, s]) => [x(v), y(s)])),
    [0, ...targets].map((v, i) =>
      group(
        dot(x(v), y(objective(v)), [ink, teal, orange][i]),
        text(
          x(v) + [10, 0, -26][i],
          y(objective(v)) - [15, 27, 17][i],
          +objective(v).toFixed(1),
          [ink, teal, orange][i],
        ),
        text(x(v), 246, +v.toFixed(1)),
      ),
    ),
    text(262, 247, 'Offset'),
    line(63, 255, 63, 353, grey, '3 4'),
    targets.map((v, i) => {
      const base = 296 + i * 55,
        color = i ? orange : teal;
      return group(
        i === 1 && line(x(v), y(objective(v)) + 7, x(v), 223, grey, '3 5', 1),
        line(x(v), 255, x(v), base, grey, '3 5', 1),
        arrow(x(0), base, x(v), base, color, i),
        text((x(v) + 63) / 2, base - 11, i ? 'Factor 0.6' : 'Factor 0.25', color),
      );
    }),
  );
}
function valleys() {
  return chart(
    'Scaled offset',
    [-2, -1, 0, 1, 2, 3],
    'Score',
    [0, 10, 20, 30, 40, 50],
    (x, y, draw) =>
      group(
        draw(sample(valleyScore, -1.8, 2.8, 230)),
        [-1.75, 2.65].map((start, i) => {
          const trajectory = valleyPath(start),
            end = trajectory.at(-1),
            color = i ? teal : orange;
          return group(
            dot(x(start), y(valleyScore(start)), color),
            text(x(start) + (i ? -28 : 36), y(valleyScore(start)) - 9, i ? 'Start B' : 'Start A', color),
            arrow(x(start), y(valleyScore(start)) + 10, x(end), y(valleyScore(end)) - 7, color),
            dot(x(end), y(valleyScore(end)), color),
          );
        }),
        text(130, 176, 'Local · 27', orange),
        text(215, 221, 'Global · 0', teal),
      ),
    215,
  );
}
export default {
  'first-euler': [
    'Hold the starting slope for half a second',
    'Euler takes the stored fraction from 1 to 0.5. The exact fraction is 0.60653 because the tank drains more slowly as it empties.',
    270,
    () =>
      chart('Time (s)', [0, 0.25, 0.5], 'Fraction left', [0.5, 0.6, 0.7, 0.8, 0.9, 1], (x, y, draw) =>
        group(
          draw(
            sample((t) => decayAt(1, t), 0, 0.5),
            ink,
          ),
          draw(
            [
              [0, 1],
              [0.5, 0.5],
            ],
            orange,
            '5 4',
          ),
          text(288, 86, 'Exact', ink),
          text(212, 187, 'Euler', orange),
        ),
      ),
  ],
  'four-slopes': [
    'Two trial states at the same middle time',
    'Each purple segment shows one slope. The first number gives the stage and the second its weight. The trial fractions are 1, 0.75, 0.8125 and 0.59375. The weighted step ends just above the fourth trial at 0.60677.',
    380,
    trials,
  ],
  'adaptive-drain': [
    'Accepted steps grow as the tank drains',
    'The cross marks the rejected half-second trial. Ticks mark the start and each accepted time. The first accepted step takes 0.16 s. Euler step doubling with an allowance of 0.01 continues until less than 4% remains.',
    300,
    adapting,
  ],
  'retry-step': [
    'Reject the proposal and retry',
    'A local miss of 3 L exceeds a 2 L allowance by a factor of 1.5. Retry from the old time with a shorter step.',
    189,
    () =>
      group(
        arrow(53, 80, 335, 80, orange),
        dot(53, 80),
        text(74, 53, 'Start'),
        text(278, 53, 'Trial · 3 L miss'),
        arrow(53, 132, 193, 132, teal),
        line(53, 80, 53, 151, grey, '3 4'),
        text(215, 163, 'Shorter trial from the same time'),
      ),
  ],
  'scale-floor': [
    'Keep an allowance at zero volume',
    'The fixed 0.001 m³ gives one litre at zero volume. At 10 m³ the relative part adds another litre. The three-litre miss exceeds both budgets.',
    270,
    () => budget(10),
  ],
  'factor-strip': [
    'A multiplier outside the band amplifies errors',
    'With rate times step equal to three, only backward Euler (BE) shrinks errors. Forward Euler (FE) also flips their sign.',
    275,
    () => {
      const x = (v) => 243 + 64 * v;
      return group(
        box(x(-1), 33, 128, 173, teal),
        text(x(0), 23, 'No growth', teal),
        [
          ['FE', factors.forward, orange],
          ['BE', factors.backward, teal],
          ['RK4', factors.rk4, violet],
        ].map(([name, v, c], i) => {
          const y = 77 + i * 55;
          return group(
            text(41, y + 5, name, c),
            line(x(-2), y, x(2), y, grey, '3 5', 1),
            dot(x(v), y, c, 7),
            text(x(v), y - 15, String(v).replace('-', '−'), c),
          );
        }),
        line(x(-2), 212, x(2), 212),
        [-2, -1, 0, 1, 2].map((t) => text(x(t), 235, t)),
        text(x(0), 263, 'Multiplier each step'),
      );
    },
  ],
  'two-rates': [
    'A short-lived change limits the whole run',
    'The fast part falls below 1% by 0.1 s. The top ruler uses 125 forward Euler steps of 0.032 s to keep it decaying. The bottom shows 16 steps of 0.25 s, stable for the slow part alone. Accuracy still needs checking.',
    376,
    twoRates,
  ],
  'decay-pair': [
    'A stable step can still miss the answer',
    'Two half-second steps give 4 with forward Euler and 0.0625 with backward Euler. Exact storage is only 0.00248 of the start.',
    270,
    () =>
      chart('Time (s)', [0, 0.5, 1], 'Fraction left', [-2, 0, 1, 2, 4], (x, y, draw) =>
        group(
          draw(
            sample((t) => Math.exp(-6 * t), 0, 1),
            ink,
            '2 4',
          ),
          ...['forward', 'backward'].map((key, i) =>
            draw(
              decays.map((d) => [d.time, d[key]]),
              i ? teal : orange,
              i ? '6 4' : null,
            ),
          ),
          text(153, 70, 'Forward', orange),
          text(153, 95, 'Backward', teal),
          text(152, 121, 'Exact', ink),
        ),
      ),
  ],
  'hot-neighbours': [
    'Each new value reads three old values',
    'With weights ¼, ½ and ¼ the centre falls to 5 K above reference. Its neighbours rise to 3 K. The end temperatures stay fixed. The arrows show which numbers are used. The heat itself moves outward from the hot centre.',
    206,
    () =>
      group(
        text(200, 24, 'Temperature above reference (K)'),
        [temperatures, diffuse(temperatures)].map((row, j) =>
          group(
            text(45, 65 + j * 109, j ? 'Next' : 'Old'),
            row.map((v, i) => text(103 + i * 64, 65 + j * 109, v)),
          ),
        ),
        [1, 2, 3].map((i) => arrow(103 + i * 64, 78, 231, 148, i === 2 ? blue : teal)),
        text(157, 116, '¼', teal),
        text(249, 96, '½', blue),
        text(305, 116, '¼', teal),
      ),
  ],
  'partial-differential-equations': [
    'Three views of the metal strip',
    'Points hold values. The triangular basis function reaches one at the middle and zero at both ends. Across a shared face, 2 W leaving one cell enter the next.',
    235,
    () =>
      group(
        ['Points', 'Basis', 'Cells'].map((t, i) => text(57, 42 + i * 76, t)),
        [144, 244, 344].map((x) => dot(x, 37, blue, 7)),
        path([
          [144, 132],
          [244, 78],
          [344, 132],
        ]),
        text(244, 65, '1'),
        text(128, 136, '0'),
        text(360, 136, '0'),
        box(144, 167, 100, 51),
        box(244, 167, 100, 51, teal),
        arrow(220, 193, 268, 193, orange),
        text(181, 198, '−2 W'),
        text(308, 198, '+2 W'),
      ),
  ],
  'offset-bowl': [
    'A long step can climb the far side',
    'A slope of −12 moves the offset from zero to 3 with a step factor of 0.25. At 0.6 the offset jumps to 7.2 and the score exceeds the starting score.',
    367,
    offsetMoves,
  ],
  'two-valleys': [
    'Two starts lead to different minima',
    'On this example score curve, twelve downhill steps with factor 0.01 from −1.75 settle near −1 with score 27. From 2.65 the same rule reaches the deeper valley near 2 with score nearly zero. Arrows link each start to its result.',
    318,
    valleys,
  ],
  'feasible-wall': [
    'Stop at the last allowed offset',
    'Offsets up to two are allowed. The score there is two and the slope is −4. Reaching the zero at three would violate the limit.',
    270,
    () =>
      chart('Scaled offset', [0, 1, 2, 3, 4], 'Score', [0, 5, 10, 15, 20], (x, y, draw) =>
        group(
          box(x(0), y(20), x(2) - x(0), y(0) - y(20), teal),
          draw(sample(objective, 0, 4)),
          dot(x(2), y(2)),
          dot(x(3), y(0), grey),
          text(164, 83, 'Allowed'),
          text(291, 83, 'Excluded'),
        ),
      ),
  ],
  'volume-trend': [
    'Three runs give two changes',
    'From 4 to 2 to 1 second the volume falls from 8.40 to 8.10 to 8.025 m³. The changes of −0.30 and −0.075 m³ have ratio four, consistent with second order.',
    320,
    changes,
  ],
  'limit-gap': [
    'Estimate the missing last step',
    'If the same trend continues, subtract 0.075/3 from the last volume. The estimated zero-step limit is 8.000 m³. The dashed curve assumes second order.',
    270,
    limitGap,
  ],
};
