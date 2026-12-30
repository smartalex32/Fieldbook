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
            text(202, 143, 'Gain'),
            text(196, 195, 'Loss at both ends', orange),
          )
        : group(text(139, 185, '36 m³'), text(255, 185, '54 m³')),
    ),
  );
}
export default {
  'rates-and-derivatives': [
    'The last 100 seconds or this instant?',
    'The chord rises 0.2 m in 100 s, averaging 0.002 m/s. The dashed tangent at 100 s is twice as steep at 0.004 m/s.',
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
                i === 1 ? null : '6 4',
              ),
            ),
            arrow(x(5), y(1), x(5 + a / 100), y(1 + b / 100), orange),
            dot(x(5), y(1)),
            text(301, 82, 'Gradient', orange),
            text(133, 218, '40 m³', grey),
            text(218, 218, '50 m³', blue),
            text(303, 218, '60 m³', teal),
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
    'Half the peak flow times 120 s gives 36 m³. The 180 s tail delivers 54 m³ at the same peak.',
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
        text(151, 25, 'Height · 1 m'),
      ),
  ],
};
