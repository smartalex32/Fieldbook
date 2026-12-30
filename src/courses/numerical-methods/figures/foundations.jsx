import React from 'react';
import { blue, teal, orange, grey, violet, ink, text, dot, line, arrow, box, group, chart } from './parts.jsx';
import { sample, clock, residual, flow } from '../labs/illustrations.js';
import { compareRoots, jacobiTrace } from '../labs/models.js';

export function offsets(e) {
  const { ticks, offset, gap } = clock(e),
    x = (t) => 49 + 38 * t;
  return group(
    text(200, 29, 'Seconds beyond the starting count'),
    line(x(0), 119, x(8), 119),
    ticks.map((t) => line(x(t), 110, x(t), 128, blue)),
    [0, 2, 4, 6, 8].map((t) => text(x(t), 153, t + ' s')),
    arrow(x(1), 67, x(1), 103, orange),
    text(105, 55, 'Requested +1 s', orange),
    dot(x(offset), 119, teal, 8),
    text(200, 192, 'Stored +' + offset + ' s · gap ' + gap + ' s', teal),
  );
}
function tangent() {
  const start = 2;
  const { exact, trace } = compareRoots(start, 1);
  const next = trace[1].newton;
  return chart(
    'Depth (m)',
    [1, 1.25, 1.5, 1.75, 2],
    'Flow miss (m³/s)',
    [-1, 0, 1, 2],
    (x, y, draw) =>
      group(
        line(x(1), y(0), x(2), y(0)),
        draw(sample(residual, 1, start)),
        draw(
          [
            [next, 0],
            [start, residual(start)],
          ],
          orange,
          '6 3',
        ),
        arrow(x(next), y(0), x(next), y(residual(next)), teal),
        dot(x(exact), y(0), blue, 4),
        dot(x(next), y(0), orange, 4),
        dot(x(next), y(residual(next)), teal, 4),
        dot(x(start), y(residual(start)), blue),
        text(139, 94, 'Flow miss', blue),
        text(317, 170, 'Tangent', orange),
        text(118, y(0) - 15, 'Root · 1.414 m', blue),
        text(x(next) + 10, y(0) + 28, '1.5 m', orange, 'start'),
        text(x(next) - 14, y(residual(next)) - 17, 'Next start', teal, 'end'),
      ),
    260,
  );
}
function chord() {
  const jump = compareRoots(1.5, 1).trace[1].secant;
  return chart('Depth (m)', [1.35, 1.5, 1.75, 2], 'Flow miss (m³/s)', [-0.3, 0, 1, 2], (x, y, trace) =>
    group(
      trace(sample(residual, 1.35, 2)),
      line(x(1.35), y(0), x(2), y(0)),
      trace(
        [
          [jump, 0],
          [1.5, 0.25],
          [2, 2],
        ],
        orange,
        '5 3',
      ),
      dot(x(jump), y(0)),
      dot(x(1.5), y(0.25), blue),
      dot(x(2), y(2), blue),
      text(144, 65, 'Chord', orange),
      text(146, 90, jump.toFixed(5) + ' m'),
      text(323, 175, 'Miss', blue),
    ),
  );
}
function distance(sweeps) {
  const { trace } = jacobiTrace(0.6, sweeps);
  return chart('First estimate', [0, 0.5, 1, 1.5, 2], 'Second estimate', [0, 0.5, 1, 1.5, 2], (x, y, draw) =>
    group(
      draw([
        [0, 2],
        [2, 0],
      ]),
      dot(x(1), y(1), teal, 7),
      trace.map(({ first }, i) => dot(x(first), y(2 - first), [orange, violet, ink][i], 6)),
      text(296, 78, 'Target (1, 1)', teal),
      text(144, 167, sweeps === 0 ? 'Guess (0.5, 1.5)' : 'Start (0.5, 1.5)', orange),
    ),
  );
}
export default {
  'binary-tiles': [
    'Five eighths fit exactly',
    'Half a unit and one eighth fill five of the eight equal spaces. In binary the digits after the point are 101, giving 0.625.',
    158,
    () =>
      group(
        Array.from({ length: 8 }, (_, i) =>
          box(28 + i * 43, 56, 41, 39, i < 4 ? blue : i === 4 ? teal : grey, i < 5 ? 0.5 : 0.08),
        ),
        text(111, 39, '4/8', blue),
        text(222, 39, '1/8', teal),
        text(200, 130, 'One whole unit'),
      ),
  ],
  'binary-floating-point': [
    'The gap doubles at two',
    'With three significant binary digits the gap grows from 0.25 to 0.5. The tie at 1.375 rounds to 1.50 because its last stored bit is even.',
    190,
    () =>
      group(
        line(32, 110, 368, 110),
        [1, 1.25, 1.5, 1.75, 2, 2.5, 3].map((v, i) =>
          group(
            dot(32 + 168 * (v - 1), 110, v === 1.5 ? orange : blue),
            text(32 + 168 * (v - 1), 139 + (i % 2) * 25, v),
          ),
        ),
        text(137, 26, 'Midpoint · 1.375'),
        line(95, 49, 95, 110, grey, '4 4'),
        arrow(95, 64, 116, 100, orange),
        text(292, 81, 'Gap · 0.5'),
      ),
  ],
  'volume-miss': [
    'Measure the gap before the percentage',
    'The estimate exceeds the reference by 0.8 m³. Divide by 8 m³ for a 10% relative error. At zero reference this division would be undefined.',
    160,
    () =>
      group(
        line(33, 91, 367, 91),
        [8, 8.8].map((v, i) =>
          group(
            dot(85 + i * 224, 91, i ? orange : blue, 7),
            text(85 + i * 224, 129, v + ' m³'),
            text(85 + i * 224, 31, i ? 'Estimate' : 'Reference'),
          ),
        ),
        arrow(85, 60, 309, 60, orange),
        text(197, 51, '0.8 m³'),
      ),
  ],
  'order-line': [
    'Two successive reductions by four',
    'Each equal step to the left halves the time interval. Each step down quarters the volume error. The base-two logarithm of four gives order two.',
    264,
    () =>
      group(
        text(176, 25, 'Error (m³) · log scale'),
        line(75, 52, 75, 190),
        line(75, 190, 361, 190),
        [0.5, 1, 2].map((h, i) =>
          group(
            text(44, 191 - 65 * i, 0.2 * h * h),
            text(90 + 128 * i, 213, h),
            dot(90 + 128 * i, 186 - 65 * i),
            i > 0 && arrow(84 + 128 * i, 189 - 65 * i, 97 + 128 * (i - 1), 182 - 65 * (i - 1)),
          ),
        ),
        text(200, 245, 'Step (s) · log scale'),
      ),
  ],
  'gauge-bands': [
    'Two levels could coincide',
    'The gauges read 2.000 and 2.002 m, each within 1 mm. Opposite shifts change the difference by up to 2 mm, as large as the measured gap.',
    189,
    () =>
      group(
        [0, 2].map((v, i) =>
          group(
            line(44 + v * 78, 57 + i * 48, 200 + v * 78, 57 + i * 48, i ? teal : blue, null, 9),
            dot(122 + v * 78, 57 + i * 48),
            text(122 + v * 78, 39 + i * 48, (2 + v / 1000).toFixed(3) + ' m'),
          ),
        ),
        line(200, 35, 200, 128, grey, '4 4'),
        text(200, 159, 'Possible gap · 0 to 4 mm'),
      ),
  ],
  'lost-increment': [
    'A change that disappears on addition',
    'In binary64, 10⁻¹⁶ is less than half the next gap. Adding it to one rounds back to one. Dividing the change by the sum of the roots preserves about 5 × 10⁻¹⁷.',
    182,
    () =>
      group(
        text(200, 26, 'Offsets from 1 in binary64'),
        line(42, 111, 358, 111),
        dot(42, 111, blue),
        dot(358, 111, blue),
        line(200, 60, 200, 127, grey, '5 4'),
        text(267, 66, 'Halfway'),
        arrow(42, 88, 42 + 316e-16 / Number.EPSILON, 88, orange),
        text(110, 68, '10⁻¹⁶', orange),
        text(42, 149, '0'),
        text(336, 149, '2⁻⁵²'),
      ),
  ],
  'depth-zero': [
    'One crossing, two ways to read it',
    'Subtract the 2 m³/s target from the upper curve to get the lower one. The flow reaches its target at the same depth where the miss reaches zero. At depths 1 and 2 m the misses are −1 and +2 m³/s.',
    402,
    () =>
      group(
        [0, 2].map((v, i) =>
          chart(
            'Depth (m)',
            [1, 1.5, 2],
            i ? 'Miss (m³/s)' : 'Flow (m³/s)',
            [1 - v, 2 - v, 4 - v],
            (x, y, draw) =>
              group(
                draw(sample(i ? residual : flow, 1, 2)),
                line(x(1), y(2 - v), x(2), y(2 - v), teal, '5 4'),
                dot(x(Math.SQRT2), y(2 - v)),
              ),
            107,
            42 + 196 * i,
          ),
        ),
      ),
  ],
  'bracketed-roots': [
    'Keep the half with opposite signs',
    'At 1.5 m the miss is +0.25 m³/s. Keep 1 to 1.5 m because the left miss is negative. The next centre is 1.25 m.',
    195,
    () =>
      group(
        compareRoots(1.5, 1).trace.map(({ lower, upper, midpoint }, i) =>
          group(
            line(48, 61 + i * 81, 352, 61 + i * 81, grey, '4 4'),
            line(48, 61 + i * 81, 48 + (upper - lower) * 304, 61 + i * 81, blue, null, 5),
            dot(48 + 304 * (midpoint - 1), 61 + i * 81),
            text(48 + 304 * (midpoint - 1), 39 + i * 81, midpoint + ' m'),
            text(48, 86 + i * 81, '1 m'),
            text(48 + (upper - 1) * 304, 86 + i * 81, upper + ' m'),
          ),
        ),
      ),
  ],
  'tangent-jump': [
    'One Newton step',
    'At 2 m the miss is 2 m³/s and the slope is 4 m²/s. The tangent lands at 2 − 2/4 = 1.5 m, just beyond the root. Move up to the curve at 1.5 m. The next tangent gives 1.41667 m.',
    360,
    tangent,
  ],
  'chord-jump': [
    'One secant step',
    'Two misses, 0.25 and 2 m³/s, give a slope of 3.5 m²/s. The chord extended to zero proposes 1.42857 m.',
    270,
    chord,
  ],
  'vanishing-pivot': [
    'The equations almost coincide',
    'For the two sensor equations, subtract 0.99 times the first row from the second. Only 0.0199 multiplies the second unknown. The lines cross at (1, 1).',
    270,
    () =>
      chart('First estimate', [0, 0.5, 1, 1.5, 2], 'Second estimate', [0, 0.5, 1, 1.5, 2], (x, y, draw) =>
        group(
          draw([
            [0.01, 2],
            [1.99, 0],
          ]),
          draw(
            [
              [0, 1.99],
              [2, 0.01],
            ],
            teal,
            '6 4',
          ),
          dot(x(1), y(1)),
          text(275, 67, 'First row', blue),
          text(275, 94, 'Second row', teal),
        ),
      ),
  ],
  'pivot-swap': [
    'Swap whole rows to get a nonzero pivot',
    'Each row lists the two coefficients and its right-hand side. The highlighted first pivot changes from 0 to 1. The second equation now reads x₂ = 1.',
    203,
    () =>
      group(
        [false, true].map((swapped) => {
          const left = swapped ? 238 : 24;
          const rows = [
            [0, 1, 1],
            [1, 1, 2],
          ];
          if (swapped) rows.reverse();
          return group(
            text(left + 64, 26, swapped ? 'After' : 'Before'),
            ['x₁', 'x₂', 'Right'].map((label, j) => text(left + 16 + 53 * j, 64, label)),
            box(left, 81, 32, 37, swapped ? teal : orange),
            line(left + 92, 76, left + 92, 174),
            rows.map((row, i) =>
              row.map((v, j) => text(left + 16 + 53 * j, 105 + 50 * i, v, row[0] === 0 ? blue : teal)),
            ),
            !swapped && arrow(178, 123, 222, 123, grey),
          );
        }),
      ),
  ],
  'solution-distance': [
    'Every point on the line gives zero residual',
    'At coupling 1 both equations reduce to the same line. Any pair adding to two fits. The candidate differs from (1, 1) by 0.5 in each coordinate. The forward error bound no longer applies.',
    270,
    () => distance(0),
  ],
  'old-row': [
    'Read both values before writing the next row',
    'Subtract 0.6 times the other old entry from 1.6. The two new estimates are 0.7 and 1.3. Neither calculation uses a new entry.',
    201,
    () =>
      group(
        text(200, 29, 'Previous estimates'),
        text(89, 65, '0.5', blue),
        text(311, 65, '1.5', teal),
        arrow(89, 76, 311, 132),
        arrow(311, 76, 89, 132, teal),
        text(89, 155, '0.7', teal),
        text(311, 155, '1.3', blue),
        text(200, 184, 'After one sweep'),
      ),
  ],
  'shrinking-mode': [
    'The gap shrinks by a factor of 0.6',
    'All pairs sum to two. In two sweeps the largest coordinate gap to (1, 1) falls from 0.5 to 0.3 to 0.18.',
    270,
    () => distance(2),
  ],
};
