import React from 'react';
import { blue, teal, orange, grey, text, dot, line, arrow, path, group } from './parts.jsx';
import { stationChain, covarianceContour } from '../labs/station.js';
import { screen, stored, picture, orderProbe } from '../labs/illustrations.js';
const station = stationChain({ pointSensorM: [4, 0, 1], mountYawRad: 0, bodyYawRad: Math.PI / 2, bodyEastM: 10 });
function side(world) {
  const plane = (p) => screen(world ? [p[1] - 3, p[2]] : [p[0], p[2]], 71, 191, 48);
  const sensor = plane(world ? station.originWorldM : [1, 0, 2]),
    tip = plane(world ? station.pointWorldM : station.pointBodyM);
  return group(
    line(71, 191, 354, 191),
    line(71, 191, 71, 26),
    arrow(71, 191, ...sensor, teal),
    arrow(...sensor, ...tip),
    dot(...tip),
    text(175, 35, world ? 'North and height' : 'Forward and height'),
    text(150, 126, 'Sensor'),
    text(310, 84, 'Return'),
    text(150, 220, world ? 'Base (10, 3, 0) m' : 'Body origin'),
  );
}
export function precision(d) {
  const x = (t) => 41 + 316 * t;
  const [global, local] = stored(d);
  return group(
    [global, local].map((value, i) =>
      group(
        text(200, 37 + i * 94, (i ? 'Local first' : 'Global first') + ' · ' + Number(value.toFixed(3)) + ' m'),
        line(41, 69 + i * 94, 357, 69 + i * 94),
        [0, 0.5, 1].map((t) => line(x(t), 60 + i * 94, x(t), 78 + i * 94, grey)),
        dot(x(value), 69 + i * 94, i ? teal : blue, 8),
      ),
    ),
    line(x(d), 48, x(d), 185, orange, '4 3'),
    [0, 0.25, 0.5, 0.75, 1].map((t) => text(x(t), 209, t + ' m')),
    text(200, 242, 'Requested · ' + d + ' m', orange),
  );
}
export default {
  'mount-offset': [
    'Locate the sensor before adding the return',
    'At zero mount yaw, add the sensor offset (1, 0, 2) m to its reading (4, 0, 1) m. The point is at (5, 0, 3) m in body coordinates.',
    240,
    () => side(false),
  ],
  'world-return': [
    'The origin and tip move together',
    'After a 90° body turn the sensor is at (10, 4, 2) m and the tip at (10, 8, 3) m. Subtract to get the world ray (0, 4, 1) m.',
    240,
    () => side(true),
  ],
  'tilted-cloud': [
    'Turn a two-metre by one-metre error contour',
    'At 45° the two variances are both 2.5 m². The cross term is 1.5 m². The contour keeps its original radii.',
    294,
    () =>
      group(
        line(52, 146, 348, 146),
        line(200, 23, 200, 268),
        [0, Math.PI / 4].map((a, i) =>
          path(
            covarianceContour(a, 2, 1).map((p) => screen(p, 200, 146, 56)),
            i ? blue : teal,
            i ? null : '6 4',
          ),
        ),
        text(107, 53, 'Turned 45°', blue),
        text(295, 238, 'Original', teal),
        text(331, 171, 'East'),
        text(243, 29, 'North'),
      ),
  ],
  'bearing-fan': [
    'A small angle matters at long range',
    'At 50 m, increase mathematical azimuth by 0.01 rad. The northward shift is 50 sin(0.01), about 0.499992 m. The 0.5 m approximation exceeds the 0.2 m range spread.',
    244,
    () =>
      group(
        arrow(40, 55, 356, 55),
        text(198, 36, '50 m east'),
        line(356, 55, 230, 101, grey, '4 4'),
        text(106, 109, 'Tip enlarged'),
        arrow(230, 176, 230, 96, teal),
        arrow(230, 176, 262, 176, orange),
        text(295, 121, '0.5 m', teal),
        text(288, 202, '0.2 m', orange),
        dot(230, 176),
      ),
  ],
  'global-ticks': [
    'Two centimetres can disappear',
    'At 6 400 000 m the spacing of binary32 values is 0.5 m. The global coordinates round to the same tick. Storing the local offset keeps about 0.02 m.',
    265,
    () => precision(0.02),
  ],
  'probe-turns': [
    'Use a known direction to test order',
    'Both turns use fixed axes. Start along +y. A positive right-angle turn about x, then one about z, gives +z. Reverse the order to reach −x. The two unit tips are √2 apart.',
    246,
    () =>
      group(
        [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ].map((axis) => arrow(200, 138, ...picture(axis, 200, 138, 126), grey, true)),
        text(313, 182, 'x'),
        text(288, 94, 'y'),
        text(215, 25, 'z'),
        arrow(200, 138, ...picture([0, 1, 0]), orange),
        arrow(200, 138, ...picture(orderProbe('XZ'))),
        arrow(200, 138, ...picture(orderProbe('ZX')), teal),
        text(128, 52, 'x then z · +z', blue),
        text(91, 141, 'z then x · −x', teal),
        text(315, 125, 'Start +y', orange),
      ),
  ],
};
