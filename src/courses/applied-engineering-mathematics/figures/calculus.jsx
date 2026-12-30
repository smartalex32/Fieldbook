import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, arrow, box, path, group, chart } from './parts.jsx';
import {
  depth,
  rate,
  windowRate,
  lining,
  storm,
  samples,
  poolDepth,
  poolGradient,
  tangentLining,
  fadingFlow,
  collected,
  motion,
} from '../labs/illustrations.js';
export function slope(seconds) {
  const { start } = windowRate(seconds);
  return chart('Time (s)', [0, 50, 100, 150], 'Depth (m)', [0, 0.2, 0.4, 0.6, 0.8], (x, y, trace) =>
    group(
      trace(samples(depth, 0, 150)),
      trace(
        [
          [0, 0],
          [150, 0.6],
        ],
        teal,
        '6 4',
      ),
      trace(
        [
          [start, depth(start)],
          [100, 0.4],
        ],
        orange,
      ),
      dot(x(start), y(depth(start))),
      dot(x(100), y(0.4), blue),
      text(124, 66, 'Window', orange),
      text(124, 90, 'Depth', blue),
      text(309, 186, 'Tangent', teal),
    ),
  );
}
export function section(w, cx, bottom, k) {
  const d = 2 / w;
  return group(
    box(cx - (w * k) / 2, bottom - d * k, w * k, d * k, teal),
    path(
      [
        [cx - (w * k) / 2, bottom - d * k],
        [cx - (w * k) / 2, bottom],
        [cx + (w * k) / 2, bottom],
        [cx + (w * k) / 2, bottom - d * k],
      ],
      blue,
      null,
      'none',
      5,
    ),
    text(cx, bottom + 25, w + ' m wide'),
    text(cx, bottom - d * k - 13, Number(d.toFixed(2)) + ' m deep'),
  );
}
export function perimeter(w) {
  return chart('Width (m)', [1, 1.5, 2, 2.5, 3], 'Lining (m)', [4, 4.25, 4.5, 4.75, 5], (x, y, trace) =>
    group(
      trace(samples(lining, 1, 3)),
      [1, 2, 3].map((a) => dot(x(a), y(lining(a)), blue)),
      w && dot(x(w), y(lining(w)), orange, 5.5),
      text(218, 83, 'Minimum · 4 m'),
      line(216, 93, 216, 201, grey, '4 5'),
    ),
  );
}
function volume(net) {
  const base = net ? 0.2 : 0;
  return chart('Time (s)', [0, 40, 120, 180, 240, 300], 'Flow (m³/s)', [0, 0.2, 0.4, 0.6], (x, y, trace) =>
    group(
      (net
        ? [
            [0, 40],
            [40, 240],
            [240, 300],
          ]
        : [
            [0, 120],
            [120, 300],
          ]
      ).map(([a, b], i) => {
        const color = net ? (i === 1 ? teal : orange) : i ? teal : blue;
        return group(
          trace([[a, base], ...samples(storm, a, b, 60), [b, base]], color, null, color, 1.5),
          net &&
            i !== 1 &&
            samples(storm, a, b, 10).map(([t, q]) => line(x(t), y(q), x(t), y(base), orange, null, 1)),
        );
      }),
      trace(samples(storm, 0, 300)),
      net
        ? group(
            line(x(0), y(0.2), x(300), y(0.2), ink, '7 4'),
            text(321, 96, 'Outlet · 0.2'),
            line(339, 104, 339, y(0.2) - 3, ink),
            text(111, 66, 'Inflow', blue),
            text(202, 143, 'Gain'),
            text(196, 195, 'Loss at both ends', orange),
          )
        : group(
            [35, 45, 55, 65, 75, 85].map((t) => line(x(t), y(0), x(t), y(storm(t)), blue, null, 1)),
            box(x(55), y(0.3), x(65) - x(55), y(0) - y(0.3), orange, 0.55),
            line(x(60), y(0.3), x(30), 86, orange),
            text(106, 70, '10 s slice', orange),
            text(164, 191, '36 m³'),
            text(255, 185, '54 m³'),
          ),
    ),
  );
}
function pairedCurves(rows, times, axis) {
  return group(
    rows.map(({ label, fn, ticks, mean }, i) => {
      const colour = i ? teal : blue;
      return chart(
        i ? axis : '',
        times,
        label,
        ticks,
        (x, y, trace) =>
          group(
            trace(samples(fn, 0, times.at(-1)), colour),
            mean !== undefined && line(x(0), y(mean), x(1), y(mean), orange, '6 4'),
            dot(x(times[1]), y(fn(times[1]))),
          ),
        96,
        44 + 184 * i,
      );
    }),
  );
}
export default {
  'lining-tangent': [
    'The tangent underestimates the lining',
    'At a width of 1.1 m the tangent predicts 4.70 m. The true length is about 4.736 m. The short vertical segment shows the extra 0.036 m.',
    278,
    () =>
      chart('Bottom width (m)', [1, 1.05, 1.1, 1.15], 'Lining (m)', [4.5, 4.6, 4.7, 4.8, 4.9, 5], (x, y, trace) =>
        group(
          trace(samples(lining, 1, 1.15)),
          trace(samples(tangentLining, 1, 1.15), teal, '6 4'),
          line(x(1.1), y(lining(1.1)), x(1.1), y(tangentLining(1.1)), orange, null, 4),
          dot(x(1), y(5)),
          text(257, 76, 'Curve', blue),
          text(123, 174, 'Tangent', teal),
          line(284, 112, x(1.1), y(4.72), orange),
          text(317, 104, '0.036 m', orange),
        ),
      ),
  ],
  'decaying-total': [
    'Slower inflow still adds water',
    'At 60 s the flow has fallen to 0.184 m³/s. The collected volume has grown to 18.96 m³. The total keeps rising because the flow stays positive.',
    386,
    () =>
      pairedCurves(
        [
          { label: 'Inflow (m³/s)', fn: fadingFlow, ticks: [0, 0.25, 0.5] },
          { label: 'Total volume (m³)', fn: collected, ticks: [0, 15, 30] },
        ],
        [0, 60, 120, 180],
        'Time (s)',
      ),
  ],
  'squared-motion': [
    'Squaring keeps both halves of a vibration',
    'For a 3 mm peak the signed mean is zero. The dashed lines mark the means. The square root of 4.5 mm² is about 2.12 mm.',
    386,
    () =>
      pairedCurves(
        [
          { label: 'Displacement (mm)', fn: motion, ticks: [-3, 0, 3], mean: 0 },
          { label: 'Squared displacement (mm²)', fn: (t) => motion(t) ** 2, ticks: [0, 4.5, 9], mean: 4.5 },
        ],
        [0, 0.25, 0.5, 0.75, 1],
        'Time (s)',
      ),
  ],
  'rates-and-derivatives': [
    'The last 100 seconds or this instant?',
    'The chord rises 0.2 m in 100 s, averaging 2 mm/s. The dashed tangent at 100 s is twice as steep at 4 mm/s.',
    270,
    () => slope(100),
  ],
  'rate-ramp': [
    'The rise gets faster at a steady rate',
    'At 100 s the rate reaches 4 mm/s. Dividing by 100 seconds gives a constant increase of 0.04 mm/s each second.',
    270,
    () =>
      chart('Time (s)', [0, 50, 100, 150], 'Rise (mm/s)', [0, 2, 4, 6], (x, y, trace) =>
        group(
          trace(samples((t) => 1000 * rate(t), 0, 150)),
          [0, 100, 150].map((t) => dot(x(t), y(1000 * rate(t)))),
          trace(
            [
              [0, 0],
              [100, 0],
              [100, 4],
            ],
            teal,
            '4 4',
          ),
          text(315, 168, '4 mm/s'),
          text(165, 200, '100 s'),
        ),
      ),
  ],
  'pool-contours': [
    'Which way adds water fastest?',
    'Each curve holds a fixed volume in the 10 m pool. At 5 m wide and 1 m deep the gradient is (10, 50) m². The arrow moves one part right for five up, perpendicular to the 50 m³ curve.',
    285,
    () =>
      chart(
        'Width (m)',
        [4, 4.5, 5, 5.5, 6],
        'Depth (m)',
        [0.5, 1, 1.5, 1.7],
        (x, y, trace) => {
          const [a, b] = poolGradient(5, 1);
          return group(
            [40, 50, 60].map((v, i) =>
              trace(
                samples((w) => poolDepth(v, w), 4, 6),
                [grey, blue, teal][i],
                i === 1 ? null : i === 0 ? '2 4' : '7 4',
              ),
            ),
            arrow(x(5), y(1), x(5 + a / 100), y(1 + b / 100), orange),
            dot(x(5), y(1)),
            text(301, 82, 'Gradient', orange),
            [40, 50, 60].map((v, i) =>
              text(x(4.07), y(poolDepth(v, 4.07)) - 9, v + ' m³', [grey, blue, teal][i], 'start'),
            ),
          );
        },
        184.8,
      ),
  ],
  'equal-area': [
    'Same water area, different lining',
    'Both sections hold 2 m² of water. Count the bottom and two walls. The deep section needs 5 m of lining and the shallow one 4 m.',
    265,
    () =>
      group(
        section(1, 101, 185, 63),
        section(2, 294, 185, 63),
        text(101, 243, '5 m lining', blue),
        text(294, 243, '4 m lining', blue),
      ),
  ],
  'lining-minimum': [
    'Check both ends of the width range',
    'The slope reaches zero at 2 m. A 1 m bottom needs 5 m of lining and a 3 m bottom needs 4.33 m. Both exceed 4 m.',
    270,
    () => perimeter(),
  ],
  'accumulation-and-balance': [
    'Two triangles of incoming water',
    'Near 60 s the highlighted slice contributes about 0.3 m³/s × 10 s = 3 m³. Half the peak flow times 120 s gives 36 m³. The 180 s tail delivers 54 m³ at the same peak.',
    270,
    () => volume(false),
  ],
  'net-storm': [
    'Subtract the outlet throughout the storm',
    'The striped ends lose water before 40 s and after 240 s. The basin gains 90 − 60 = 30 m³ overall. It needs water in store to supply the early flow.',
    270,
    () => volume(true),
  ],
  'plate-strips': [
    'Distance changes the weight of a strip',
    'On this 2 m by 1 m plate the centre lies 0.5 m above the base. At 0.75 m an equal strip counts nine times as much as one at 0.25 m for the second moment of area about the base.',
    224,
    () =>
      group(
        box(24, 39, 258, 129, grey),
        line(24, 168, 282, 168, ink),
        text(152, 197, 'Base · 2 m'),
        [0.25, 0.5, 0.75].map((v, i) =>
          group(
            line(
              24,
              168 - 129 * v,
              282,
              168 - 129 * v,
              i === 1 ? grey : blue,
              i === 1 ? '4 4' : null,
              i === 1 ? 2 : 9,
            ),
            text(334, 173 - 129 * v, v + ' m'),
          ),
        ),
        text(154, 97, 'Centre'),
        arrow(39, 103, 39, 39, ink),
        arrow(39, 103, 39, 168, ink),
        text(66, 99, '1 m'),
      ),
  ],
};
