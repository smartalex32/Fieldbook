import React from 'react';
import { blue, teal, orange, grey, text, dot, line, arrow, path, group } from './parts.jsx';
import {
  arc,
  hinge,
  pinTip,
  picture,
  screen,
  secondTurn,
  storedQuarterTurn,
  turnedAxes,
} from '../labs/illustrations.js';
import { scale, yawPaths, eulerRotation, transpose, radians } from '../labs/geometry.js';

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
function hinges() {
  return group(
    [true, false].map((moving, i) => {
      const x = 100 + 200 * i;
      const at = (p) => picture(p, x, 142, 74);
      const axis = moving ? turnedAxes[1] : [0, 1, 0];
      const trace = Array.from({ length: 41 }, (_, k) => at(secondTurn(moving, (90 * k) / 40)));
      return group(
        text(x, 24, moving ? 'Moving axes' : 'Fixed axes'),
        text(x, 54, moving ? 'Hinge along −x' : 'Hinge along +y', teal),
        line(...at(scale(axis, -1.35)), ...at(scale(axis, 1.35)), teal, '5 4'),
        arrow(x, 142, ...at(scale(axis, 1.55)), teal),
        arrow(x, 142, ...trace[0]),
        text(x + 39, 94, '+y', blue),
        moving
          ? group(
              path(trace, orange),
              arrow(...trace[13], ...trace[18], orange),
              arrow(x, 142, ...trace.at(-1), orange),
            )
          : dot(...trace[0], blue),
        text(x, 245, moving ? 'Ends at −z' : 'Stays at +y', moving ? orange : blue),
      );
    }),
  );
}
function halfAngle() {
  const [w, , , z] = storedQuarterTurn;
  const [x, y] = screen([w, z], 284, 151, 86);
  return group(
    text(91, 26, 'Physical · 90°'),
    text(284, 26, 'Stored · 45°'),
    arrow(57, 171, 159, 171, grey, true),
    arrow(57, 171, 57, 69),
    path(arc(57, 171, 50, 0, 90), orange),
    text(42, 58, '+y'),
    text(158, 193, '+x'),
    text(112, 120, '90°', orange),
    path(arc(284, 151, 86, 0, 360), grey, '4 4', undefined, 1.5),
    arrow(192, 151, 380, 151, grey),
    arrow(284, 240, 284, 55, grey),
    text(247, 60, 'Axis z'),
    text(350, 246, 'Scalar w'),
    line(x, 151, x, y, teal, '4 4'),
    line(284, y, x, y, teal, '4 4'),
    arrow(284, 151, x, y, teal),
    dot(x, y, teal),
    text(253, y + 20, z.toFixed(3), teal),
    text(318, 177, w.toFixed(3), teal),
    text(200, 270, '(w, x, y, z) = (0.707, 0, 0, 0.707)'),
  );
}
const [lastHinge] = transpose(eulerRotation('ZYX', [40, 90, 15].map(radians), true));
const { paths } = yawPaths(170, -170, false);
export default {
  'moving-turns': [
    'The second axis can move with the camera',
    'Start along +x. First turn +90° about +z. Both arrows now point along +y. The second +90° turn uses the moving y axis on the left and the fixed y axis on the right. A vector along the hinge stays still.',
    267,
    hinges,
  ],
  'lock-axes': [
    'Two controls share one axis line',
    'With moving axes and a 90° middle turn in intrinsic ZYX, the last x axis points along negative z. Both 40° − 15° and 60° − 35° give the same remaining 25° turn.',
    228,
    () =>
      group(
        arrow(143, 113, ...picture([0, 0, 1], 143, 113, 96)),
        arrow(143, 113, ...picture(lastHinge, 143, 113, 96), teal),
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
    'A 90° turn about fixed +z uses 45° on the unit circle. The horizontal and vertical components are both √0.5, about 0.707. The other two components are zero.',
    292,
    halfAngle,
  ],
  'yaw-crossing': [
    'A short turn across the angle cut',
    'About fixed +z, from 170° to −170° the short turn covers 20°. Subtract the printed labels and the path covers 340° the other way. The middle headings differ by half a turn.',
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
