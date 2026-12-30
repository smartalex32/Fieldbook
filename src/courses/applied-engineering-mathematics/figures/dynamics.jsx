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
import { pulse, release, samples, arc, drive, emptying } from '../labs/illustrations.js';
const linear = pulse(false),
  capped = pulse(true);
export function response(w) {
  return chart('Drive (rad/s)', [0, 2, 4, 6, 8, 10], 'Peak (mm)', [0, 1, 2, 3, 4, 5], (x, y, trace) =>
    group(
      trace(samples(drive, 0, 10)),
      w >= Math.sqrt(32) - 0.1 &&
        line(x(Math.sqrt(32)), y(0), x(Math.sqrt(32)), y(drive(Math.sqrt(32))), teal, '4 4'),
      dot(x(w), y(drive(w)), orange, 8),
      w >= Math.sqrt(32) - 0.1 && text(139, 191, 'Peak at 5.66', teal),
    ),
  );
}
export default {
  'basin-slice': [
    'The difference between two flows raises the level',
    'At 0.2 m the outlet passes 0.1 m³/s. Spread the remaining 0.4 m³/s over 100 m² and the level rises at 0.004 m/s.',
    226,
    () =>
      group(
        path(
          [
            [80, 61],
            [80, 176],
            [305, 176],
            [305, 61],
          ],
          grey,
        ),
        box(80, 128, 225, 48),
        arrow(113, 45, 113, 123),
        text(115, 29, 'In · 0.5 m³/s', blue),
        text(194, 157, '0.2 m'),
        arrow(305, 155, 378, 155, teal),
        text(320, 196, 'Out · 0.1 m³/s', teal),
        text(185, 215, 'Surface · 100 m²'),
        arrow(231, 128, 231, 103, orange),
        text(220, 87, '4 mm/s rise'),
      ),
  ],
  'basin-gap': [
    'One time constant into filling',
    'After 200 s the level reaches 0.706 m. Only 0.294 m of the initial 0.8 m gap to equilibrium remains.',
    270,
    () =>
      chart('Time (s)', [0, 100, 200, 300], 'Depth (m)', [0, 0.2, 0.4, 0.6, 0.8, 1], (x, y, trace) =>
        group(
          trace(samples((t) => linear.sample(t).depth, 0, 300)),
          line(x(0), y(1), x(300), y(1), teal, '6 4'),
          line(x(200), y(1), x(200), y(linear.sample(200).depth), orange),
          dot(x(200), y(linear.sample(200).depth)),
          text(287, 27, 'Equilibrium', teal),
          text(266, 144, '0.706 m'),
        ),
      ),
  ],
  'emptying-time': [
    'Which outlet drains the last drop?',
    'Both start at 0.25 m³/s in a 100 m² basin. The square-root outlet from the practice question reaches zero at 200 s. The linear law with coefficient 1 m²/s still leaves 34 mm.',
    280,
    () =>
      chart('Time (s)', [0, 100, 200, 300], 'Depth (mm)', [0, 50, 100, 150, 200, 250], (x, y, trace) =>
        group(
          [false, true].map((root) =>
            trace(
              samples((t) => 1000 * emptying(t, root), 0, 300),
              root ? teal : blue,
              root ? '6 4' : null,
            ),
          ),
          text(279, 68, 'Linear', blue),
          text(279, 94, 'Square root', teal),
          dot(x(200), y(1000 * emptying(200, false)), blue, 4),
          dot(x(200), y(0), teal, 4),
        ),
      ),
  ],
  'second-order-response': [
    'Release the same bridge from rest',
    'Only the underdamped response crosses zero. The critical and overdamped cases return without ringing. A height of one means the starting displacement.',
    280,
    () =>
      chart('Time (s)', [0, 0.5, 1, 1.5, 2], 'Fraction of initial movement', [-0.5, 0, 0.5, 1], (x, y, trace) =>
        group(
          ...release.map((fn, i) => trace(samples(fn, 0, 2), [blue, teal, orange][i], [null, '7 4', '2 4'][i])),
          text(285, 66, 'Underdamped', blue),
          text(285, 91, 'Critical', teal),
          text(285, 116, 'Overdamped', orange),
        ),
      ),
  ],
  'driven-lag': [
    'The motion lags the force',
    'At 4 rad/s the two stiffness terms combine to 28 844 N/m. Dividing 100 N by that length gives 3.47 mm. Dividing the force by a stiffness at +33.69° turns the motion to −33.69°, so it peaks later than the force.',
    262,
    () =>
      group(
        line(76, 136, 346, 136),
        arrow(76, 136, 232, 136),
        arrow(232, 136, 232, 32, teal),
        arrow(76, 136, 232, 32, violet),
        arrow(76, 136, 202, 220, orange),
        path(arc(76, 136, 57, 0, -33.69), orange),
        text(303, 86, '16 000 N/m', teal),
        text(164, 122, '24 000 N/m', blue),
        text(127, 31, 'Stiffness', violet),
        text(284, 158, 'Force direction (0°)'),
        text(213, 185, '−33.69°'),
        text(237, 242, 'Motion direction', orange),
      ),
  ],
  'twin-limits': [
    'Spare depth cannot make up for excess flow',
    'The linear outlet leaves 0.3785 m of depth but sends 0.011 m³/s too much to the pipe. Each dashed limit uses the units of its own bar.',
    222,
    () =>
      group(
        ...[
          [linear.peakDepth, 1.2, 'Depth', 'm'],
          [linear.peakDischarge, 0.4, 'Flow', 'm³/s'],
        ].map(([v, limit, label, unit], i) =>
          group(
            text(28, 32 + 101 * i, label + ' · ' + v.toFixed(4) + ' ' + unit, ink, 'start'),
            box(28, 49 + 101 * i, (280 * v) / limit, 23, blue, 0.35),
            line(308, 39 + 101 * i, 308, 81 + 101 * i, orange, '4 3'),
            text(309, 98 + 101 * i, limit + ' ' + unit, orange),
          ),
        ),
      ),
  ],
  'switch-detail': [
    'What happens just after the flow cap starts?',
    'At 277.26 s the depth reaches 0.8 m. The capped case then rises at 0.001 m/s to 0.82274 m. The linear case reaches 0.82150 m.',
    270,
    () =>
      chart('Time (s)', [277, 282, 288, 294, 300], 'Depth (mm)', [799, 805, 811, 817, 823], (x, y, trace) =>
        group(
          ...[linear, capped].map((model, i) =>
            trace(
              samples((t) => model.sample(t).depth * 1000, 277, 300),
              i ? teal : blue,
              i ? '6 4' : null,
            ),
          ),
          dot(x(capped.capTime), y(800)),
          text(156, 75, 'Capped', teal),
          text(300, 180, 'Linear', blue),
        ),
      ),
  ],
};
