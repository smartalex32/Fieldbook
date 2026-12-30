import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, arrow, path, group, chart } from './parts.jsx';
import { geodeticToEcef, wgs84 } from '../labs/earth.js';
import { arc, swept, screen, tangentDrop } from '../labs/illustrations.js';
const [x, , z] = geodeticToEcef(Math.PI / 4, 0, 0, { semiMajorM: 149, flattening: 0.32 });
const fixed = geodeticToEcef(0, 0, 20);
const orbit = swept(0, 3600 * wgs84.nominalSpinRadPerSecond, 149).map((p) => screen(p, 85, 168, 1));
export function heightScale(height) {
  const y = (m) => 219 - 0.164 * (m + 100);
  const detail = (m) => 209 - 3 * m;
  const inRange = height >= 0 && height <= 50;
  return group(
    text(93, 22, 'Full range'),
    text(295, 22, 'First 50 m'),
    line(98, y(-100), 98, y(1000), grey),
    [-100, 0, 500, 1000].map((m) =>
      group(line(91, y(m), 105, y(m)), text(80, y(m) + (m === -100 ? 12 : 5), m + ' m', ink, 'end')),
    ),
    line(106, y(0), 180, y(0), teal, '5 4'),
    line(150, y(0), 150, y(height), blue, undefined, 4),
    dot(150, y(height)),
    line(275, detail(0), 275, detail(50)),
    [0, 10, 20, 30, 40, 50].map((m) =>
      group(line(268, detail(m), 282, detail(m)), text(256, detail(m) + 5, m + ' m', ink, 'end')),
    ),
    line(283, detail(0), 373, detail(0), teal, '5 4'),
    inRange
      ? group(line(330, detail(0), 330, detail(height), blue, undefined, 4), dot(330, detail(height)))
      : arrow(330, 130, 330, detail(height > 50 ? 50 : 0), orange),
    text(200, 256, inRange ? 'Height · ' + height + ' m' : height + ' m lies outside the detail view'),
  );
}
export default {
  'geodetic-and-ecef': [
    'The normal and the radius differ',
    'Flattening is exaggerated to separate the lines. On the reference ellipsoid at 45° geodetic latitude, the radius angle is about 44.808°. The normal is perpendicular to the surface.',
    298,
    () =>
      group(
        <ellipse
          cx={175}
          cy={179}
          rx={149}
          ry={149 * 0.68}
          fill={teal}
          fillOpacity=".1"
          stroke={teal}
          strokeWidth="2"
        />,
        line(26, 179, 324, 179, grey, '4 4'),
        arrow(175, 179, 175 + x, 179 - z),
        arrow(175 + x - 82, 179 - z + 82, 175 + x + 62, 179 - z - 62, orange, true),
        dot(175 + x, 179 - z),
        text(271, 45, 'Normal · 45°', orange),
        text(227, 131, 'Radius', blue),
        text(124, 207, 'Centre'),
        text(311, 285, 'Exaggerated'),
      ),
  ],
  'height-stack': [
    'Name the height surface',
    'In this example the geoid is 12 m above the ellipsoid. The point lies another 8 m above the geoid. Its ellipsoidal height is about 20 m.',
    249,
    () =>
      group(
        [0, 12, 20].map((h, i) =>
          group(
            line(34, 199 - h * 8, 355, 199 - h * 8, i === 1 ? teal : grey, '6 4'),
            text(109, 190 - h * 8, ['Ellipsoid', 'Geoid', 'Point'][i]),
          ),
        ),
        arrow(225, 199, 225, 103, teal),
        arrow(225, 103, 225, 39, blue),
        arrow(310, 199, 310, 39, orange),
        text(192, 157, '12 m'),
        text(192, 77, '8 m'),
        text(348, 125, '20 m'),
        dot(225, 39),
      ),
  ],
  'equator-dot': [
    'At the equator, height can add directly to X',
    'At latitude and longitude zero the surface lies at X = 6 378 137 m. Adding 20 m along the normal leaves both Y and Z at zero.',
    209,
    () =>
      group(
        path(arc(56, 105, 86, -90, 90), teal),
        line(56, 105, 142, 105, grey),
        dot(142, 105, teal),
        arrow(142, 105, 318, 105),
        dot(318, 105),
        text(236, 83, '20 m enlarged'),
        text(214, 37, 'Surface normal along +X'),
        text(291, 143, 'X = ' + fixed[0] + ' m'),
      ),
  ],
  'local-delta': [
    'Subtract the anchor before rotating',
    'At the equator and prime meridian, subtract (a, 0, 0) from (a + 2, 4, 6) m. The Earth radius a cancels. The difference is (2, 4, 6) m.',
    217,
    () =>
      group(
        ['X', 'Y', 'Z'].map((a, i) =>
          group(
            text(36, 47 + i * 61, a),
            arrow(83, 42 + i * 61, 83 + 39 * [2, 4, 6][i], 42 + i * 61),
            text(350, 47 + i * 61, [2, 4, 6][i] + ' m'),
          ),
        ),
        text(168, 202, 'Distance from anchor'),
      ),
  ],
  'tangent-drop': [
    'The surface falls away from the local plane',
    'Travel along a sphere of radius 6371 km at constant height. Relative to the starting plane, the surface drops 7.85 m in 10 km and 31.39 m in 20 km. The vertical scale is enlarged.',
    276,
    () =>
      chart('Surface distance (km)', [0, 5, 10, 15, 20], 'Local up (m)', [-35, -25, -15, -5, 0], (x, y, trace) =>
        group(
          line(x(0), y(0), x(20), y(0), grey, '5 4'),
          text(282, 26, 'Tangent plane'),
          trace(Array.from({ length: 101 }, (_, k) => [k / 5, -tangentDrop(k * 200)])),
          [10, 20].map((k) =>
            group(
              line(x(k), y(0), x(k), y(-tangentDrop(k * 1000)), teal, '5 3'),
              dot(x(k), y(-tangentDrop(k * 1000))),
            ),
          ),
          text(151, 139, '7.85 m', teal),
          text(306, 195, '31.39 m', teal),
        ),
      ),
  ],
  'axis-swap': [
    'Swap horizontal axes and reverse the vertical',
    'At this anchor east follows Y, north follows Z and up follows X. East, north, up of (4, 6, 2) m becomes north, east, down of (6, 4, −2) m.',
    245,
    () =>
      group(
        arrow(165, 135, 319, 135),
        arrow(165, 135, 165, 34, teal),
        arrow(165, 135, 81, 194, orange),
        arrow(165, 135, 249, 76, orange, true),
        text(313, 161, 'East +Y'),
        text(165, 24, 'North +Z'),
        text(76, 221, 'Up +X'),
        text(310, 68, 'Down −X'),
      ),
  ],
  'fixed-vs-sky': [
    'Same station, one hour later',
    'Longitude stays zero. In the simplified sky frame the equator turns through 3600 × 0.00007292115 = 0.262516 radians, about 15°.',
    231,
    () =>
      group(
        path(arc(85, 168, 149, 0, 90), grey, '4 4'),
        arrow(85, 168, ...orbit[0]),
        arrow(85, 168, ...orbit.at(-1), teal),
        path(orbit, orange),
        dot(85, 168, ink),
        text(284, 109, 'Sky · 1 h', teal),
        text(286, 194, 'Fixed · 0°', blue),
        text(161, 94, '15°', orange),
        text(85, 210, 'North pole'),
      ),
  ],
  'timing-arc': [
    'One second of rotation depends on latitude',
    'At the equator, radius times spin gives about 465 m in a second. The pole is on the axis and travels zero metres.',
    225,
    () =>
      group(
        path(arc(115, 114, 92, 0, 360), grey),
        dot(115, 114),
        text(117, 97, 'Pole · 0 m'),
        line(115, 114, 207, 114, grey),
        path(arc(115, 114, 92, 0, 28), orange),
        line(204, 91, 249, 71),
        text(306, 55, 'Equator'),
        text(307, 94, '465 m in 1 s', orange),
        text(309, 153, 'Arc enlarged'),
      ),
  ],
};
