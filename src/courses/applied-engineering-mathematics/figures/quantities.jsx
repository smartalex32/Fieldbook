import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, arrow, box, path, group, chart } from './parts.jsx';
import { powerLevel, cubeMeasures, arc, logger, pointer, samples, waitFor } from '../labs/illustrations.js';
import { vibrationSum } from '../labs/models.js';

function gapChart(inverse) {
  const wait = waitFor(0.5);
  return chart(
    'Time indoors (s)',
    inverse ? [0, 90, 180, 270] : [0, 90, 180, 270],
    'Gap (K)',
    [0, 1, 2, 3, 4, 5],
    (x, y, trace) =>
      group(
        trace(samples(logger, 0, 270)),
        inverse
          ? group(
              arrow(x(0), y(0.5), x(wait), y(0.5), orange),
              arrow(x(wait), y(0.5), x(wait), y(0), orange),
              text(244, 145, '0.5 K at 207.2 s'),
              line(270, 154, x(wait), y(0.5) - 6),
            )
          : [0, 90, 180].map((t, i) =>
              group(dot(x(t), y(logger(t))), text(x(t) + 55, y(logger(t)) - 10, ['5 K', '1.84 K', '0.677 K'][i])),
            ),
      ),
  );
}
function circle(turn = false) {
  return group(
    line(28, 146, 388, 146),
    line(200, 16, 200, 274),
    text(325, 169, 'Real (mm)', ink, 'start'),
    text(277, 25, 'Imaginary (mm)'),
    path(arc(200, 146, 115, 0, 360), grey, '4 5', 'none', 1.4),
    arrow(200, 146, 131, 54),
    text(91, 42, '(−3, 4)', blue),
    turn
      ? group(
          arrow(200, 146, 108, 215, teal),
          path(arc(200, 146, 79, 126.87, 216.87), orange),
          arrow(132, 186, 137, 193, orange),
          text(71, 246, '(−4, −3)', teal),
          text(158, 132, '+90°', orange),
        )
      : group(
          line(131, 54, 131, 146, grey, '5 4'),
          line(131, 54, 200, 54, grey, '5 4'),
          text(112, 105, '4'),
          text(165, 166, '−3'),
          text(183, 92, '5'),
          path(arc(200, 146, 36, 0, 126.87), teal),
          text(268, 104, '126.87°', teal),
        ),
  );
}
function cube(side, left) {
  const point = (x, y, z) => [left + 51 * x + 22 * z, 170 - 51 * y - 15 * z];
  const { face, volume } = cubeMeasures(side);
  return group(
    Array.from({ length: side + 1 }, (_, i) =>
      group(
        path([point(0, i, 0), point(side, i, 0), point(side, i, side)], blue),
        path([point(i, 0, 0), point(i, side, 0), point(i, side, side)], blue),
        path([point(0, side, i), point(side, side, i), point(side, 0, i)], teal),
      ),
    ),
    text(left + 25.5 * side, 218, 'Face · ' + face + ' m²', blue),
    text(left + 25.5 * side, 195, side + ' m'),
    text(left + 25.5 * side, 243, 'Volume · ' + volume + ' m³', teal),
  );
}
export default {
  'unit-cubes': [
    'Double the length of every edge',
    'Length ×2, face area ×4, volume ×8. Each layer has four unit cubes and there are two layers.',
    264,
    () => group(cube(1, 54), cube(2, 211)),
  ],
  'pointer-shadow': [
    'Read the horizontal part of a turning pointer',
    'A unit pointer turns anticlockwise. Its horizontal shadow goes from +1 through 0 to −1. The dots below record those same three values of cosine.',
    310,
    () =>
      group(
        [0, 90, 180].map((angle, i) => {
          const cx = 72 + 128 * i,
            [dx, dy] = pointer(angle, 39);
          return group(
            path(arc(cx, 69, 39, 0, 180), grey, '3 4'),
            line(cx - 46, 69, cx + 46, 69),
            arrow(cx, 69, cx + dx, 69 - dy),
            line(cx + dx, 69 - dy, cx + dx, 85, grey, '3 4'),
            line(cx, 86, cx + dx, 86, orange, null, 5),
            dot(cx + dx, 86),
            text(cx, 111, ['+1', '0', '−1'][i], orange),
            text(cx, 290, angle + '°'),
            line(cx, 122, cx, 268, grey, '3 5', 1),
          );
        }),
        line(29, 203, 371, 203),
        path(
          samples((a) => pointer(a)[0], 0, 180).map(([a, v]) => [72 + (256 * a) / 180, 203 - 54 * v]),
          teal,
        ),
        [0, 90, 180].map((a, i) => dot(72 + i * 128, 203 - 54 * pointer(a)[0])),
        text(294, 164, 'Cosine', teal),
        text(54, 154, '1'),
        text(54, 209, '0'),
        text(54, 262, '−1'),
      ),
  ],

  'roof-sheet': [
    'From rain depth to pipe flow',
    'A 30 mm layer over 240 m² gives 7.2 m³ in one hour. Divide 7200 litres by 3600 seconds to get 2 L/s if all the rain reaches the pipe.',
    220,
    () =>
      group(
        [80, 140, 200, 260, 320].map((x) => arrow(x, 24, x - 12, 61, blue)),
        path(
          [
            [42, 105],
            [117, 70],
            [354, 70],
            [279, 105],
            [42, 105],
          ],
          teal,
          null,
          teal,
        ),
        box(42, 105, 237, 20, blue),
        path(
          [
            [279, 105],
            [354, 70],
            [354, 90],
            [279, 125],
          ],
          blue,
          null,
          blue,
        ),
        path(
          [
            [42, 130],
            [283, 130],
            [283, 183],
            [333, 183],
          ],
          grey,
          null,
          'none',
          8,
        ),
        arrow(284, 183, 352, 183),
        text(178, 94, '240 m²'),
        text(139, 157, '30 mm in one hour'),
        text(136, 184, 'Depth exaggerated', grey),
        text(318, 210, '2 L/s'),
      ),
  ],
  'capture-gap': [
    'Compare the shortfall with expected flow',
    'The meter reads 0.2 L/s less than expected. Divide by 2 L/s to get a 10% gap. It could come from the storm, the collection system or the meter.',
    175,
    () =>
      group(
        [2, 1.8].map((v, i) =>
          group(
            text(31, 25 + i * 75, (i ? 'Meter' : 'Roof') + ' · ' + v + ' L/s', ink, 'start'),
            box(31, 36 + i * 75, v * 162, 23, i ? teal : blue, 0.4),
          ),
        ),
        line(355, 61, 355, 144, grey, '4 3'),
        path(
          [
            [323, 145],
            [323, 153],
            [355, 153],
            [355, 145],
          ],
          orange,
        ),
        text(267, 159, '0.2 L/s'),
      ),
  ],
  'outlet-cap': [
    'The flow cap starts at 0.8 m',
    'At 0.6 m both rules give 0.3 m³/s. At 1 m the dashed line reaches 0.5 m³/s while the regulator holds flow at 0.4 m³/s.',
    270,
    () =>
      chart(
        'Water depth (m)',
        [0, 0.2, 0.4, 0.6, 0.8, 1],
        'Flow (m³/s)',
        [0, 0.1, 0.2, 0.3, 0.4, 0.5],
        (x, y, trace) =>
          group(
            trace(
              [
                [0, 0],
                [1, 0.5],
              ],
              teal,
              '6 4',
            ),
            trace([
              [0, 0],
              [0.8, 0.4],
              [1, 0.4],
            ]),
            [0.6, 0.8, 1].map((h) => dot(x(h), y(Math.min(0.5 * h, 0.4)))),
            text(299, 32, 'No cap', teal),
            text(330, 105, 'Capped', blue),
          ),
      ),
  ],
  'phase-advance': [
    'A quarter turn brings the next peak forward',
    'At one turn in 4 s a 90° advance moves the peak from 4 s to 3 s. The two curves still have the same 1 mm peak.',
    290,
    () =>
      chart(
        'Time (s)',
        [0, 1, 2, 3, 4],
        'Movement (mm)',
        [-1, 0, 1],
        (x, y, trace) =>
          group(
            [0, 90].map((a, i) =>
              trace(
                samples((t) => pointer(90 * t + a)[0], 0, 4),
                i ? teal : blue,
                i ? '7 4' : null,
              ),
            ),
            text(x(2.2), y(0.85), '+90°', teal),
            text(369, 26, '0°', blue),
            arrow(x(4), 54, x(3), 54, orange),
            text(328, 45, '1 s'),
            [3, 4].map((t) => dot(x(t), y(1))),
          ),
        165,
        74,
      ),
  ],
  'logger-gap': [
    'Equal waits close different gaps',
    'Every 90 s the gap falls to about 37% of its previous size. The first wait removes 3.16 K and the second only about 1.16 K.',
    270,
    () => gapChart(false),
  ],
  'wait-backwards': [
    'Read the curve backwards from 0.5 K',
    'Follow the threshold to the curve and down to the clock. The wait is −90 times the natural logarithm of 0.5 divided by 5, about 207.2 s.',
    270,
    () => gapChart(true),
  ],
  'power-quarter': [
    'Halve the power twice',
    'Halving twice multiplies the ratios, 1/2 × 1/2 = 1/4, and adds the changes, −3.01 − 3.01 = −6.02 dB.',
    239,
    () =>
      group(
        [4, 2, 1].map((w, i) => {
          const y = 29 + 87 * i;
          return group(
            text(31, y + 5, w + ' W'),
            box(59, y - 11, 47 * w, 22, blue, 0.45),
            text(328, y + 5, (i ? powerLevel(w, 4).toFixed(2).replace('-', '−') : '0') + ' dB', teal),
            i < 2 &&
              group(arrow(328, y + 19, 328, y + 65, teal), text(178, y + 48, 'Half the power · −3.01 dB', teal)),
          );
        }),
      ),
  ],
  'complex-numbers': [
    'One radius from two signed steps',
    'Three millimetres left and four up give a 5 mm radius. The slope magnitude 4/3 gives an angle of 53.13° above the left-hand axis. Subtract it from 180° to measure from the right.',
    292,
    () => <g transform="translate(-13 0)">{circle()}</g>,
  ],
  'turn-by-i': [
    'A quarter turn without stretching',
    'Multiplying by i changes (−3, 4) to (−4, −3) mm. The new angle is 216.87°, or −143.13° on the signed scale.',
    292,
    () => <g transform="translate(-13 0)">{circle(true)}</g>,
  ],
  'two-roots': [
    'Two pointers square to the same value',
    'On the unit circle, double +90° or −90°. Both results point left to −1, so both i and −i are square roots.',
    260,
    () =>
      group(
        line(46, 130, 354, 130),
        line(200, 25, 200, 235),
        path(arc(200, 130, 93, 0, 360), grey, '4 5'),
        [1, -1].map((s, i) =>
          group(
            arrow(200, 130, 200, 130 - s * 93, i ? teal : blue),
            path(arc(200, 130, 78, 90 * s, 180 * s), i ? teal : blue),
            text(218, 135 - s * 104, i ? '−i at −90°' : 'i at 90°', i ? teal : blue, 'start'),
          ),
        ),
        arrow(200, 130, 107, 130, orange),
        text(80, 112, '−1'),
        text(324, 112, '+1'),
      ),
  ],
  'rotating-peak': [
    'Peak length and horizontal reading',
    'At one turn per second the tip moves from (2, 0) to (0, 2) mm in 0.25 s. Its horizontal reading falls to zero.',
    222,
    () =>
      group(
        line(44, 169, 360, 169),
        line(130, 196, 130, 22),
        path(arc(130, 169, 122, 0, 90), grey, '5 4'),
        arrow(130, 169, 252, 169),
        arrow(130, 169, 130, 47, teal),
        dot(130, 169),
        text(206, 35, '0.25 s · 2 mm up', teal),
        text(261, 196, 'Start · 2 mm right', blue),
        text(90, 196, '0 mm'),
      ),
  ],
  'closing-arrows': [
    'Two equal vibrations one third of a turn apart',
    'The second tip adds (−1, √3) mm to (2, 0) mm. The sum reaches (1, √3) mm, giving a 2 mm peak at 60°.',
    246,
    () => {
      const sum = vibrationSum(120);
      const [dx, dy] = pointer(sum.phaseDegrees, sum.magnitude);
      return group(
        arrow(100, 191, 300, 191),
        arrow(300, 191, 100 + 100 * dx, 191 - 100 * dy, teal, true),
        arrow(100, 191, 100 + 100 * dx, 191 - 100 * dy, orange),
        text(200, 218, 'First · 2 mm', blue),
        text(323, 66, 'Second', teal),
        text(323, 87, '2 mm', teal),
        text(84, 81, 'Sum · 2 mm', orange),
        text(163, 169, '60°'),
        path(arc(100, 191, 40, 0, 60), grey),
        line(300, 191, 386, 191, grey, '5 4'),
        path(arc(300, 191, 43, 0, 120), teal),
        text(329, 128, '120°', teal),
      );
    },
  ],
};
