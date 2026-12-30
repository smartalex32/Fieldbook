import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, arrow, path, group } from './parts.jsx';
import { arc, radial, screen, ruler, picture, turnedAxes, reflectedAxes } from '../labs/illustrations.js';
import { applyTransform, scale, axisRotation, inverseRigid, rigidTransform } from '../labs/geometry.js';

const map = rigidTransform(axisRotation('Z', Math.PI / 2), [5, 0, 0]);
const point = applyTransform(map, [2, 0, 0]),
  direction = applyTransform(map, [2, 0, 0], 0);
const plan = (p) => screen(p, 55, 174, 46);
const ray = radial(60, 8);

export function rotation(angle) {
  const { fixed, turned, axes, readings, feet } = ruler(angle);
  const left = (p) => screen(p, 102, 135, 31);
  const right = (p) => screen(p, 296, 135, 31);
  const pair = (p) => '(' + p.map((v) => +v.toFixed(2)).join(', ') + ') m';
  return group(
    text(102, 25, 'Turn arrow'),
    line(15, 135, 189, 135),
    line(102, 48, 102, 222),
    arrow(102, 135, ...left(fixed), grey, true),
    arrow(102, 135, ...left(turned)),
    text(102, 250, pair(turned), blue),
    text(296, 25, 'Turn ruler'),
    <g opacity=".4">
      {line(228, 135, 364, 135)}
      {line(296, 67, 296, 203)}
    </g>,
    axes.map((axis, i) => {
      const colour = i ? orange : teal;
      const [x, y] = right(scale(axis, 2.85));
      return group(
        line(...right(scale(axis, -2.5)), 296, 135, colour, undefined, 1.6),
        arrow(296, 135, ...right(scale(axis, 2.43)), colour),
        line(...right(fixed), ...right(feet[i]), colour, '4 4'),
        dot(...right(feet[i]), colour, 4),
        text(x, y + 5, i ? 'B y' : 'B x', colour),
      );
    }),
    arrow(296, 135, ...right(fixed)),
    readings.map((v, i) =>
      text(250 + 92 * i, 250, (i ? 'B y · ' : 'B x · ') + Number(v.toFixed(2)) + ' m', i ? orange : teal),
    ),
  );
}
function hand() {
  const at = (v) => picture(v, 175, 157, 142, 38, 34);
  const curl = Array.from({ length: 41 }, (_, i) => at([...radial((i * 90) / 40, 0.63), 0]));
  return group(
    arrow(175, 157, ...at([1, 0, 0])),
    arrow(175, 157, ...at([0, 1, 0]), teal),
    arrow(175, 157, ...at([0, 0, 1]), orange),
    path(curl, orange, undefined, undefined, 2),
    arrow(...curl.at(-5), ...curl.at(-1), orange),
    dot(175, 157, ink),
    text(315, 230, 'East · x', blue),
    text(292, 82, 'North · y', teal),
    text(116, 44, 'Up · z', orange),
    text(308, 151, 'Curl', orange),
    text(103, 77, 'Thumb', orange),
  );
}

function compareHands() {
  return group(
    [turnedAxes, reflectedAxes].map((axes, i) => {
      const x = 100 + 200 * i;
      const at = (p) => picture(p, x, 139, 78);
      return group(
        text(x, 25, i ? 'Reflect in ground' : 'Turn about +z'),
        axes.map((p, j) => {
          const colour = [blue, teal, orange][j];
          const [a, b] = at(scale(p, 1.3));
          return group(arrow(x, 139, ...at(p), colour), text(a, b + 5, ['x', 'y', 'z'][j], colour));
        }),
        dot(x, 139, ink),
        text(x, 269, i ? 'Determinant −1' : 'Determinant +1'),
      );
    }),
  );
}

function post() {
  const at = (v) => picture(v, 46, 194, 21, 28, 30);
  const origin = at([0, 0, 0]),
    east = at([6, 0, 0]),
    foot = at([6, 8, 0]),
    top = at([6, 8, 5]);
  return group(
    path([origin, east, foot], grey, '4 4'),
    arrow(...origin, ...foot),
    line(...foot, ...top, teal, undefined, 6),
    dot(...foot),
    text(94, 250, '6 m east'),
    text(251, 210, '8 m north'),
    text(131, 144, '10 m', blue),
    text(283, 95, '5 m up', teal),
    text(247, 34, 'Top'),
  );
}

export default {
  'right-hand': [
    'Curl from east to north',
    'Use the fixed station axes. Point your right fingers east and curl them north. Your thumb points up. This is the positive sense of a turn about +z.',
    248,
    hand,
  ],
  'rotation-or-reflection': [
    'Which map keeps the right hand?',
    'On the left a quarter turn about fixed +z sends x north and y west. Their cross product still points along z. On the right the reflection keeps x and y in place but sends z down.',
    290,
    compareHands,
  ],
  'coordinates-and-frames': [
    'One valve, two origins',
    'Looking down, the valve is 14 m east of the site origin and 4 m east of the mast. North stays 2 m and height stays 1 m.',
    208,
    () =>
      group(
        arrow(39, 134, 377, 134, grey),
        arrow(39, 134, 39, 24, grey),
        text(83, 29, 'North'),
        text(347, 189, 'East'),
        dot(39, 134, ink),
        dot(259, 134, teal),
        dot(347, 90),
        line(347, 90, 347, 134, grey, '4 4'),
        line(39, 90, 347, 90, grey, '4 4'),
        text(48, 162, 'Site'),
        text(259, 162, 'Mast'),
        text(313, 69, 'Valve'),
        text(146, 123, '10 m'),
        text(302, 123, '4 m'),
        text(80, 76, '2 m'),
      ),
  ],
  'point-pair': [
    'Changing zero preserves a displacement',
    'On the site ruler 16 − 14 = 2 m. On the mast ruler 6 − 4 = 2 m. Both arrows point east.',
    183,
    () =>
      group(
        [14, 4].map((a, i) =>
          group(
            text(69, 49 + i * 80, i ? 'Mast' : 'Site'),
            arrow(145, 44 + i * 80, 329, 44 + i * 80),
            text(145, 71 + i * 80, a + ' m'),
            text(329, 71 + i * 80, a + 2 + ' m'),
          ),
        ),
      ),
  ],
  'polar-shadow': [
    'Recover the east and north distances',
    'An 8 m ray at 60° reaches 4 m east and about 6.928 m north. The dashed legs complete the right triangle.',
    258,
    () =>
      group(
        arrow(117, 206, 117, 18, grey),
        arrow(117, 206, 342, 206, grey),
        arrow(117, 206, ...screen(ray, 117, 206, 23)),
        line(209, 47, 209, 206, teal, '5 4'),
        line(117, 47, 209, 47, teal, '5 4'),
        text(67, 52, 'North'),
        text(293, 116, '6.928 m'),
        text(164, 235, '4 m'),
        text(315, 233, 'East'),
        text(137, 101, '8 m', blue),
        path(arc(117, 206, 39, 0, 60), orange),
        text(176, 178, '60°'),
      ),
  ],
  'north-arc': [
    'One direction, two angle conventions',
    'From east turn 60° anticlockwise. From north turn 30° clockwise. Both reach the same ray.',
    255,
    () =>
      group(
        arrow(136, 207, 136, 20, grey),
        arrow(136, 207, 345, 207, grey),
        arrow(136, 207, ...screen(ray, 136, 207, 24)),
        path(arc(136, 207, 104, 90, 60), orange),
        path(arc(136, 207, 63, 0, 60), teal),
        text(99, 33, 'North'),
        text(327, 233, 'East'),
        text(161, 78, '30°', orange),
        text(220, 166, '60°', teal),
      ),
  ],
  'ground-radius': [
    'A taller post keeps the same foot',
    'Moving 6 m east and 8 m north puts the foot 10 m from the origin. Raise the post by 5 m and its horizontal radius stays 10 m.',
    274,
    post,
  ],
  'slant-range': [
    'Drop a perpendicular to the ground',
    'A 10 m sight line at 30° gives a height of 5 m and a horizontal reach of 8.66 m. The sloping range is the longer side.',
    230,
    () =>
      group(
        arrow(64, 181, 315.15, 36),
        path(
          [
            [64, 181],
            [315.15, 181],
            [315.15, 36],
          ],
          teal,
          '5 3',
        ),
        path(arc(64, 181, 65, 0, 30), orange),
        text(148, 172, '30°'),
        text(196, 82, '10 m'),
        text(192, 211, '8.66 m'),
        text(349, 114, '5 m'),
      ),
  ],
  'basis-columns': [
    'Turn both unit steps by 90°',
    'Turn about fixed +z. The first step points up to (0, 1) and the second points left to (−1, 0). Write these two pairs as columns, in that order.',
    237,
    () =>
      group(
        arrow(196, 157, 345, 157, grey),
        arrow(196, 157, 196, 32),
        arrow(196, 157, 71, 157, teal),
        path(arc(196, 157, 45, 0, 90), orange),
        text(287, 44, 'First (0, 1)', blue),
        text(108, 190, 'Second (−1, 0)', teal),
        text(337, 185, 'A x'),
        text(167, 31, 'A y'),
        text(255, 110, '90°'),
      ),
  ],
  'basis-and-rotation': [
    'The arrow and the ruler turn in opposite calculations',
    'On the left the axes stay fixed. The arrow turns 90° from (2, 1) to (−1, 2) m. On the right the same starting arrow stays still. Turn the ruler 90° and the dashed guides give 1 m along B x and −2 m along B y.',
    270,
    () => rotation(90),
  ],
  'offset-switch': [
    'Only the point gets the translation',
    'Turning the 2 m step 90° about fixed +z puts it along positive y. The direction keeps (0, 2). The point gains 5 m along x and ends at (5, 2) m.',
    226,
    () =>
      group(
        arrow(55, 174, ...plan([2, 0]), grey, true),
        arrow(55, 174, ...plan(direction)),
        arrow(...plan(direction), ...plan(point), teal),
        dot(...plan(point)),
        text(92, 59, 'Turned step', blue),
        text(293, 58, 'Point (5, 2)', teal),
        text(178, 112, 'Offset · 5 m'),
        text(105, 203, 'Start · 2 m'),
      ),
  ],
  'homogeneous-transforms': [
    'Turn the offset before adding it',
    'B is turned 90° about the fixed z axis of A. The origin of C lies 1 m along the x axis of B. In A that step points up. Adding it to (5, 0) gives (5, 1) m. The dashed step skips the turn.',
    225,
    () =>
      group(
        arrow(55, 174, ...plan([5, 0])),
        arrow(...plan([5, 0]), ...plan([5, 1]), teal),
        arrow(...plan([5, 0]), ...plan([6, 0]), orange, true),
        text(271, 101, 'C (5, 1)', teal),
        text(285, 202, 'B'),
        text(54, 202, 'A'),
        text(354, 149, '(6, 0)', orange),
        text(147, 153, '5 m'),
      ),
  ],
  'reverse-map': [
    'Reverse the two operations',
    'Subtract (5, 0) m and turn clockwise by 90° about fixed +z. The original point is (2, 0) m. Expressed in the reverse frame the inverse translation is (0, 5) m.',
    222,
    () =>
      group(
        arrow(...plan(point), ...plan(direction), teal),
        arrow(55, 174, ...plan(direction), grey, true),
        path(arc(55, 174, 92, 90, 0), orange),
        arrow(144, 149, 147, 174, orange),
        arrow(55, 174, ...plan(applyTransform(inverseRigid(map), point))),
        text(275, 59, 'Start (5, 2)'),
        text(94, 56, '(0, 2)'),
        text(211, 133, '−90°'),
        text(137, 204, 'End (2, 0) m', blue),
      ),
  ],
};
