import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, arrow, path, group } from './parts.jsx';
import { stationChain, covarianceContour } from '../labs/station.js';
import { arc, screen, stored, picture, orderProbe } from '../labs/illustrations.js';
const bodyTurn = (angle) =>
  stationChain({ pointSensorM: [4, 0, 1], mountYawRad: 0, bodyYawRad: angle, bodyEastM: 10 });
const station = bodyTurn(Math.PI / 2);
function side() {
  const plane = (p) => picture(p, 71, 191, 48, 0, 0);
  const sensor = plane([1, 0, 2]),
    tip = plane(station.pointBodyM);
  return group(
    line(71, 191, 354, 191),
    line(71, 191, 71, 26),
    arrow(71, 191, ...sensor, teal),
    arrow(...sensor, ...tip),
    dot(...tip),
    text(175, 35, 'Forward and height'),
    text(150, 126, 'Sensor'),
    text(310, 84, 'Return'),
    text(150, 220, 'Body origin'),
  );
}
function worldPlan() {
  const start = bodyTurn(0);
  const at = (p) => picture(p, -320, 348, 40, 0, 90);
  const base = at([10, 3, 0]);
  const sweep = arc(...base, 164, 0, 90);
  return group(
    arrow(287, 98, 357, 98, grey),
    arrow(287, 98, 287, 40, grey),
    text(287, 25, 'North'),
    text(350, 121, 'East'),
    line(...base, ...at(start.pointWorldM), grey, '5 4', 3),
    dot(...at(start.originWorldM), grey),
    dot(...at(start.pointWorldM), grey),
    arrow(...base, ...at(station.originWorldM), teal),
    arrow(...at(station.originWorldM), ...at(station.pointWorldM)),
    dot(...at(station.originWorldM), teal),
    dot(...at(station.pointWorldM), blue),
    dot(...base, ink),
    path(sweep, orange),
    arrow(...sweep.at(-9), ...sweep.at(-1), orange),
    text(242, 124, '+90°', orange),
    text(167, 34, 'Return (10, 8) m', blue),
    text(158, 193, 'Sensor (10, 4) m', teal),
    text(131, 285, 'Base (10, 3) m'),
    text(282, 251, '(15, 3) m'),
    text(146, 251, '(11, 3) m'),
    text(308, 205, 'Before yaw'),
  );
}

// The two plans have fixed radii. The close view resolves the 1 m mount even
// when the full return lies beyond it. Neither uses the rotating lab camera.
export function mastDetail(sensor, tip, returnColor) {
  return group(
    [1.3, 10].map((radius, i) => {
      const x = 101 + i * 198,
        y = 125;
      const at = (v) => picture(v, x, y, 78 / radius, 0, 90);
      const [u, v] = at(sensor);
      const [tx, ty] = at(tip);
      const shared = Math.hypot(tx - u, ty - v) < 7 || Math.hypot(tx - x, ty - y) < 7;
      return group(
        text(x, 22, i ? 'Return · 10 m' : 'Mount · 1.3 m'),
        path(arc(x, y, 78, 0, 360), grey, '3 4', undefined, 1.3),
        line(x - 78, y, x + 78, y, grey, '3 4', 1),
        line(x, y - 78, x, y + 78, grey, '3 4', 1),
        text(x, 42, 'N'),
        text(x + 89, y + 5, 'E'),
        line(x, y, u, v, teal, undefined, 3),
        i === 1 && line(u, v, tx, ty, returnColor, undefined, 2.5),
        dot(x, y, ink, 3.5),
        <rect x={u - 3.5} y={v - 3.5} width="7" height="7" fill={teal} />,
        i === 1 &&
          (shared ? (
            <circle cx={tx} cy={ty} r="6" fill="none" stroke={returnColor} strokeWidth="2" />
          ) : (
            dot(tx, ty, returnColor, 4)
          )),
      );
    }),
    text(63, 233, 'Base · dot', ink),
    text(191, 233, 'Sensor · square', teal),
    text(332, 233, 'Return · circle', returnColor),
  );
}
export function precision(d) {
  const x = (t) => 41 + 316 * t;
  const [global, local] = stored(d);
  return group(
    [global, local].map((value, i) =>
      group(
        text(200, 21 + i * 94, (i ? 'Local first' : 'Global first') + ' · ' + Number(value.toFixed(3)) + ' m'),
        line(41, 69 + i * 94, 357, 69 + i * 94),
        text(200, 45 + i * 94, i ? 'Steps far too small to draw' : 'Stored values 0.5 m apart'),
        i === 0 && [0, 0.5, 1].map((t) => line(x(t), 60 + i * 94, x(t), 78 + i * 94, grey)),
        dot(x(value), 69 + i * 94, i ? teal : blue, 8),
      ),
    ),
    [0, 1].map((i) => line(x(d), 53 + i * 94, x(d), 87 + i * 94, orange, '4 3')),
    [0, 0.25, 0.5, 0.75, 1].map((t) => text(x(t), 209, t + ' m')),
    text(200, 242, 'Requested · ' + d + ' m', orange),
  );
}
export default {
  'mount-offset': [
    'Locate the sensor before adding the return',
    'At zero mount yaw, add the sensor offset (1, 0, 2) m to its reading (4, 0, 1) m. The point is at (5, 0, 3) m in body coordinates.',
    240,
    side,
  ],
  'world-return': [
    'The origin and tip move together',
    'Looking down, the dashed chain points east. Turn the body +90° about fixed world up at the base. The chain now points north. The sensor stays 2 m high and the return 3 m high. Their difference is (0, 4, 1) m.',
    304,
    worldPlan,
  ],
  'tilted-cloud': [
    'Turn a two-metre by one-metre error contour',
    'After a 45° turn about fixed world up, the two variances are both 2.5 m². The cross term is 1.5 m². The contour keeps its original radii.',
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
