import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, arrow, path, group, chart } from './parts.jsx';
import { geodeticToEcef, wgs84, ecefToEnuBasis } from '../labs/earth.js';
import { add, identity, scale } from '../labs/geometry.js';
import { arc, swept, screen, tangentDrop, picture, anchorDifference, localGlobe } from '../labs/illustrations.js';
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
function globe() {
  const { axes, anchor, corners, equator } = localGlobe();
  const at = (v) => picture(v, 148, 222, 120, 55, 14);
  const tip = at(anchor);
  return group(
    <circle cx="148" cy="222" r="120" stroke={grey} fill={blue} fillOpacity=".045" />,
    path(equator.map(at), grey, '4 4', undefined, 1.5),
    identity.map((axis, i) => {
      const [x, y] = at(scale(axis, 1.28));
      return group(
        arrow(148, 222, ...at(scale(axis, 1.1)), grey),
        text(x + [0, 8, -17][i], y + [7, 13, 7][i], ['X', 'Y', 'Z'][i]),
      );
    }),
    dot(148, 222, ink),
    line(148, 222, ...tip, orange, '4 3'),
    path([...corners, corners[0]].map(at), teal, undefined, teal, 1.5),
    axes.map((axis, i) => arrow(...tip, ...at(add(anchor, scale(axis, 0.74))), [blue, teal, orange][i])),
    dot(...tip, ink),
    text(303, 152, 'East', blue),
    text(171, 65, 'North', teal),
    text(264, 108, 'Up', orange),
    text(105, 269, 'Centre'),
    text(218, 28, 'Anchor at 40° N, 0° longitude'),
    line(260, 177, 304, 186, teal),
    text(345, 180, 'Tangent', teal),
    text(345, 201, 'plane', teal),
  );
}

function difference() {
  const { anchor, enlarged } = anchorDifference();
  const at = (v) => picture(v, 52, 146, 215 / wgs84.semiMajorM, 20);
  const start = at(anchor),
    end = at(enlarged);
  return group(
    arrow(52, 146, ...start, teal),
    arrow(52, 146, ...end),
    arrow(...start, ...end, orange),
    dot(52, 146, ink),
    text(66, 124, 'Centre'),
    text(250, 203, 'Anchor', teal),
    text(310, 67, 'Point', blue),
    text(339, 131, 'Difference', orange),
    text(200, 28, 'Gap enlarged ×400 000'),
    text(200, 237, 'Point − anchor = (2, 4, 6) m', orange),
  );
}
function swapAxes() {
  const [east, north, up] = ecefToEnuBasis(0, 0);
  const at = (v) => picture(v, 182, 163, 133, 42);
  return group(
    arrow(182, 163, ...at(east)),
    arrow(182, 163, ...at(north), teal),
    arrow(182, 163, ...at(up), orange),
    arrow(182, 163, ...at(scale(up, -1)), orange, true),
    dot(182, 163, ink),
    text(319, 107, 'East +Y', blue),
    text(182, 26, 'North +Z', teal),
    text(286, 225, 'Up +X', orange),
    text(71, 107, 'Down −X', orange),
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
    'At the equator and prime meridian, subtract (a, 0, 0) from (a + 2, 4, 6) m. The two position arrows start at Earth’s centre. Their tips would coincide at this scale, so only the difference is enlarged.',
    257,
    difference,
  ],
  'anchor-axes': [
    'Local axes start at the anchor',
    'The grey Earth-fixed axes start at the centre. On this sphere east and north lie in the flat patch touching the globe. Up is perpendicular to it. On an ellipsoid use the surface normal for up.',
    359,
    globe,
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
          text(177, 139, '7.85 m', teal),
          text(252, 195, '31.39 m', teal),
        ),
      ),
  ],
  'axis-swap': [
    'Swap horizontal axes and reverse the vertical',
    'At 0° latitude and longitude, east follows Y, north follows Z and up follows X. East, north, up of (4, 6, 2) m becomes north, east, down of (6, 4, −2) m.',
    247,
    swapAxes,
  ],
  'fixed-vs-sky': [
    'Same station, one hour later',
    'Longitude stays zero. In the simplified sky frame the equator turns about fixed +Z through 3600 × 0.00007292115 = 0.262516 radians, about 15°.',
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
