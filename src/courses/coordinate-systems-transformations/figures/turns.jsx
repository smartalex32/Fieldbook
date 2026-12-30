import React from 'react';
import { blue, teal, orange, grey, text, dot, line, arrow, path, group } from './parts.jsx';
import { arc, hinge, pinTip, picture, screen } from '../labs/illustrations.js';
import { applyMatrix, eulerRotation, yawPaths } from '../labs/geometry.js';

export function pin(angle) {
  const end = pinTip(angle);
  return group(
    path(arc(188, 131, 88, 0, 360), grey, '4 5'),
    path(arc(188, 131, 55, 180, 180 + angle), teal),
    line(188, 131, 100, 131, grey, '4 3'),
    arrow(188, 131, ...end),
    dot(188, 131, orange),
    dot(...end, blue),
    text(188, 24, 'Hinge viewed end-on'),
    text(57, 137, 'Start'),
    arrow(329, 135, 329, 64, teal),
    text(329, 48, '+z up', teal),
    text(
      188,
      251,
      'Tip (m) · ' +
        hinge(angle)
          .map((v) => +v.toFixed(3))
          .join(', '),
    ),
  );
}
const { paths } = yawPaths(170, -170, false);
export default {
  'moving-turns': [
    'The second axis can move with the camera',
    'Starting along x, turn 90° about z and 90° about y. The moving-axis sequence ends at −z. The fixed-axis sequence ends at +y. The two unit tips are √2 apart.',
    274,
    () =>
      group(
        arrow(200, 138, ...picture([1, 0, 0]), grey, true),
        [true, false].map((intrinsic, i) =>
          arrow(
            200,
            138,
            ...picture(applyMatrix(eulerRotation('ZYX', [Math.PI / 2, Math.PI / 2, 0], intrinsic), [1, 0, 0])),
            i ? teal : blue,
          ),
        ),
        text(311, 83, 'Fixed +y', teal),
        text(315, 188, 'Start +x'),
        text(200, 254, 'Moving −z', blue),
      ),
  ],
  'lock-axes': [
    'Two controls share one axis line',
    'At a 90° middle turn in intrinsic ZYX, the last x axis points along negative z. Both 40° − 15° and 60° − 35° give the same remaining 25° turn.',
    228,
    () =>
      group(
        arrow(143, 113, 143, 25),
        arrow(143, 113, 143, 201, teal),
        dot(143, 113),
        text(83, 36, 'First +z', blue),
        text(80, 199, 'Last +x', teal),
        text(283, 83, '40° − 15°'),
        text(283, 115, '60° − 35°'),
        text(283, 157, 'Same 25°', orange),
      ),
  ],
  'hinge-foot': [
    'Drop a perpendicular to the hinge',
    'The closest point on the hinge to (1, 0, 0) m is (0.5, 0.5, 0) m. The perpendicular distance is √0.5 m.',
    238,
    () =>
      group(
        line(98, 195, 267, 26, teal, null, 4),
        arrow(98, 195, 304, 195),
        line(201, 92, 304, 195, orange, '5 4', 3),
        path(
          [
            [189, 104],
            [201, 116],
            [213, 104],
          ],
          grey,
        ),
        dot(201, 92),
        text(117, 71, 'Foot (0.5, 0.5)'),
        text(309, 143, 'Radius', orange),
        text(310, 40, 'Hinge', teal),
        text(286, 221, 'Start (1, 0) m'),
      ),
  ],
  'axis-angle': [
    'Turn only the part across the hinge',
    'Look from the positive end of the fixed pin. The centre mark is the foot. At +90° the perpendicular points down the world z axis. Adding the foot gives (0.5, 0.5, −0.707) m and preserves the 1 m length.',
    270,
    () => pin(90),
  ],
  'half-turn-code': [
    'Store half the physical angle',
    'A 90° turn about z uses 45° in the quaternion. The scalar and z entries are both √0.5. Their squares add to one.',
    222,
    () =>
      group(
        [90, 45].map((a, i) => {
          const x = 63 + 181 * i;
          return group(
            line(x, 158, x + 111, 158),
            path(arc(x, 158, 53, 0, a), orange),
            arrow(x, 158, ...arc(x, 158, 99, 0, a).at(-1), i ? teal : blue),
            text(x + 34, 28, i ? 'Stored' : 'Physical'),
            text(x + 55, 190, a + '°'),
          );
        }),
      ),
  ],
  'yaw-crossing': [
    'A short turn across the angle cut',
    'From 170° to −170° the short turn covers 20°. Subtract the printed labels and the path covers 340° the other way. The middle headings differ by half a turn.',
    256,
    () =>
      group(
        ['short', 'raw'].map((key, i) =>
          group(
            path(
              paths.map((p) => screen(p[key], 201, 127, 99)),
              i ? teal : blue,
              i ? '5 4' : null,
            ),
            dot(...screen(paths[50][key], 201, 127, 99), i ? teal : blue),
          ),
        ),
        text(54, 132, '180°', blue),
        text(335, 132, '0°', teal),
        text(65, 89, '170°'),
        text(65, 177, '−170°'),
        text(205, 111, 'Short · 20°', blue),
        text(205, 148, 'Raw · 340°', teal),
      ),
  ],
};
