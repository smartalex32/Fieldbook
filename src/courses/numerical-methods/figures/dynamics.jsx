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
          v !== values[i] && arrow(x(values[i]), 62 + 48 * i, x(v), 62 + 48 * i),
          dot(x(v), 62 + 48 * i),
          text(346, 68 + 48 * i, +v.toFixed(3)),
        ),
      ),
    [-9, -3, 3, 9].map((t) => text(x(t), 253, t === 3 ? 'Target 3' : t)),
  );
}
const factors = decayFactors(-3),
  decays = decayComparison(6, 8).trace.slice(0, 3);
function trend(close) {
  return chart(
    'Step (s)',
    close ? [0, 0.5, 1, 1.5, 2] : [0, 1, 2, 3, 4],
    'Volume (m³)',
    close ? [8, 8.025, 8.05, 8.075, 8.1] : [8, 8.1, 8.2, 8.3, 8.4],
    (x, y, draw) =>
      group(
        draw(sample(benchmark, 0, close ? 2 : 4), teal, '5 4'),
        (close ? [0, 1, 2] : [1, 2, 4]).map((h) => dot(x(h), y(benchmark(h)), h ? blue : orange)),
        close && line(x(1), y(8), x(1), y(8.025), orange, null, 4),
        text(154, 81, close ? 'Gap · 0.025 m³' : 'Ratio · 4'),
      ),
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
          draw(sample((t) => Math.exp(-t), 0, 0.5)),
          draw(
            [
              [0, 1],
              [0.5, 0.5],
            ],
            orange,
            '5 4',
          ),
          text(288, 86, 'Exact', blue),
          text(212, 187, 'Euler', orange),
        ),
      ),
  ],
  'four-slopes': [
    'Two trial states at the same middle time',
    'The two middle slopes use different trial levels. Weight the four slopes by 1, 2, 2 and 1, divide by six and advance half a second to 0.60677.',
    245,
    () =>
      group(
        text(88, 28, 'Time (s)'),
        text(220, 28, 'Slope per second'),
        text(351, 28, 'Weight'),
        stages(0.5).slopes.map((s, i) =>
          group(
            text(27, 69 + i * 48, i + 1),
            text(89, 69 + i * 48, [0, 0.25, 0.25, 0.5][i]),
            line(295, 73 + i * 48, 295 + 140 * s, 73 + i * 48, blue, null, 6),
            text(225, 62 + i * 48, s),
            text(351, 69 + i * 48, [1, 2, 2, 1][i]),
          ),
        ),
      ),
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
              i ? teal : blue,
              i ? '6 4' : null,
            ),
          ),
          text(153, 70, 'Forward', blue),
          text(153, 95, 'Backward', teal),
          text(152, 121, 'Exact', ink),
        ),
      ),
  ],
  'hot-neighbours': [
    'Heat flows from the old row',
    'With weights ¼, ½ and ¼ the centre falls to 5 K above reference. Its neighbours rise to 3 K. The end temperatures stay fixed.',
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
    270,
    () =>
      chart('Scaled offset', [0, 1.5, 3, 4.5, 6, 7.5], 'Score', [0, 10, 20, 30, 41], (x, y, draw) =>
        group(
          draw(sample(objective, 0, 7.5)),
          [0, 3, 7.2].map((v) => dot(x(v), y(objective(v)))),
          text(166, 66, 'Start at 0'),
          text(233, 134, 'Target · 3'),
        ),
      ),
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
    'From 4 to 2 to 1 second the volume falls from 8.40 to 8.10 to 8.025 m³. The changes have ratio four, consistent with second order.',
    270,
    () => trend(false),
  ],
  'limit-gap': [
    'Estimate the missing last step',
    'If the same trend continues, subtract 0.075/3 from the last volume. The estimated zero-step limit is 8.000 m³. The dashed curve assumes second order.',
    270,
    () => trend(true),
  ],
};
