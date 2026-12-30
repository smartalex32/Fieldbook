import React from 'react';
import { blue, teal, orange, grey, ink, text, dot, line, box, path, group, chart } from './parts.jsx';
import { sample, flow, trapezia, waterLevel, levelTangent } from '../labs/illustrations.js';
import { makeInterpolants, rungeValue } from '../labs/models.js';
const spline = makeInterpolants(6);

export function Panels({ count }) {
  const id = React.useId(),
    { edge } = trapezia(count);
  return chart('Time (s)', [0, 0.5, 1, 1.5, 2], 'Flow (m³/s)', [0, 1, 2, 3, 4], (x, y, trace) =>
    group(
      <defs>
        <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 5L5 0" stroke={orange} strokeWidth="2" />
        </pattern>
      </defs>,
      <polygon
        points={[...edge, ...sample(flow, 2, 0, 160)].map(([a, b]) => x(a) + ',' + y(b)).join(' ')}
        fill={'url(#' + id + ')'}
      />,
      edge.map(([t, v]) => line(x(t), y(0), x(t), y(v))),
      trace(edge, orange, '6 3'),
      trace(sample(flow, 0, 2)),
      edge.map(([t, v]) => dot(x(t), y(v))),
      text(153, 80, 'Trapezia', orange),
      text(153, 105, 'Actual flow', blue),
    ),
  );
}
function thermalChord() {
  const data = [
    [0, 280],
    [6, 286],
  ];
  return chart('Time (s)', [0, 2, 4, 6], 'Temperature (K)', [280, 282, 284, 286], (x, y, draw) =>
    group(
      draw(data),
      data.map(([a, b]) => dot(x(a), y(b), blue)),
      draw(
        [
          [2, 280],
          [2, 282],
          [0, 282],
        ],
        orange,
        '4 4',
      ),
      dot(x(2), y(282)),
      text(146, 81, '282 K'),
    ),
  );
}
function levelSlope() {
  const x = (t) => 58 + 133 * (t - 4),
    y = (v) => 247 - (v - 1.03) * 4400;
  const plot = (data, ...style) =>
    path(
      data.map(([t, v]) => [x(t), y(v)]),
      ...style,
    );
  return group(
    text(16, 21, 'Level (m)', ink, 'start'),
    line(58, 48, 58, 285),
    line(58, 285, 324, 285),
    [1.03, 1.05, 1.07].map((v) => text(27, y(v) + 5, v)),
    [4, 5, 6].map((t) => text(x(t), 309, t, t === 5 ? orange : ink)),
    text(191, 337, 'Time (s)'),
    line(x(5), 285, x(5), y(waterLevel(5)), grey, '4 3'),
    plot(sample(waterLevel, 4, 6), blue),
    plot(sample(waterLevel, 4, 6, 1), teal, '6 4'),
    plot(sample(levelTangent, 4.4, 5.6, 1), orange),
    line(58, 247, 324, 247, teal),
    line(324, 247, 324, 71, teal),
    [4, 6].map((t) => dot(x(t), y(waterLevel(t)), blue)),
    dot(x(5), y(waterLevel(5)), orange, 4),
    text(102, 94, 'Chord', teal),
    text(179, 116, 'Level', blue),
    text(264, 211, 'Tangent', orange),
    text(226, 270, '2 s', teal),
    text(361, 165, '0.04 m', teal),
  );
}
export default {
  'thermal-chord': [
    'One third of the way to the next reading',
    'Two seconds is one third of 6 s. Add one third of the 6 K rise to 280 K for an estimate of 282 K.',
    270,
    thermalChord,
  ],
  'runge-edge': [
    'Six intervals leave room for a large miss',
    'At 0.9 the test curve gives 0.04706. The global polynomial reaches 0.65464 at the square marker despite meeting all seven samples. Two of the samples are in view.',
    270,
    () =>
      chart(
        'Scaled position',
        [0.5, 0.6, 0.7, 0.8, 0.9, 1],
        'Scaled reading',
        [-0.2, 0, 0.2, 0.4, 0.6, 0.8],
        (x, y, trace) =>
          group(
            trace(sample(rungeValue, 0.5, 1), ink),
            trace(
              sample((a) => spline.sample(a).polynomial, 0.5, 1),
              orange,
            ),
            line(x(0.9), y(rungeValue(0.9)), x(0.9), y(spline.sample(0.9).polynomial), grey, '3 4'),
            box(x(0.9) - 5, y(spline.sample(0.9).polynomial) - 5, 10, 10, orange, 0.85),
            [2 / 3, 1].map((v, i) =>
              group(
                dot(x(v), y(rungeValue(v)), blue, 5),
                text(x(v) - (i ? 4 : 0), y(-0.13), i ? '1' : '2/3', blue),
              ),
            ),
            text(283, 99, 'Miss', orange),
            text(146, 66, 'Polynomial', orange),
            text(146, 90, 'Test curve'),
            text(146, 114, 'Samples', blue),
          ),
      ),
  ],
  'spline-join': [
    'Two cubic pieces share one slope',
    'Take the same seven samples and zoom in on the middle three. The two cubic pieces meet at the middle sample with the same horizontal tangent. The natural spline also matches the rate of change of slope at the join.',
    293,
    () =>
      chart(
        'Scaled position',
        [-0.4, -0.2, 0, 0.2, 0.4],
        'Scaled reading',
        [0, 0.4, 0.8, 1.2],
        (x, y, draw) =>
          group(
            [-1, 1].map((sign, i) =>
              draw(
                sample((t) => spline.sample(t).spline, 0, sign / 3),
                i ? teal : blue,
              ),
            ),
            line(x(-0.2), y(1), x(0.2), y(1), orange, '5 3'),
            [-1 / 3, 0, 1 / 3].map((t) => dot(x(t), y(rungeValue(t)), ink)),
            text(216, 60, 'Shared slope', orange),
            text(141, 207, 'Left cubic', blue),
            text(291, 207, 'Right cubic', teal),
          ),
        190,
      ),
  ],
  'pressure-misses': [
    'Fit the pressure drift',
    'The line rises 2 kPa each hour and passes through 305/3 kPa at one hour. The middle reading is 0.667 kPa below it.',
    270,
    () =>
      chart('Time (h)', [0, 1, 2], 'Pressure (kPa)', [99, 100, 101, 102, 103, 104, 105], (x, y, draw) =>
        group(
          draw(sample((t) => 305 / 3 + 2 * (t - 1), 0, 2)),
          [100, 101, 104].map((v, i) =>
            group(line(x(i), y(v), x(i), y(305 / 3 + 2 * (i - 1)), orange, null, 4), dot(x(i), y(v), ink)),
          ),
          text(299, 165, '−0.667 kPa'),
        ),
      ),
  ],
  'centred-basis': [
    'Centre the time column',
    'For samples at 0, 1 and 2 hours the centred coordinates are −1, 0 and 1. Multiply each by one and add. The sum is zero, so the two columns are perpendicular.',
    212,
    () =>
      group(
        text(103, 27, 'Constant'),
        text(298, 27, 'Centred time'),
        [0, 1, 2].map((i) =>
          group(
            line(90, 67 + i * 48, 147, 67 + i * 48, blue, null, 12),
            text(50, 72 + i * 48, '1'),
            line(296, 67 + i * 48, 296 + 57 * (i - 1), 67 + i * 48, teal, null, 12),
            text(211, 72 + i * 48, i - 1),
          ),
        ),
        line(296, 44, 296, 191, grey, '4 3'),
      ),
  ],
  'slope-window': [
    'Place the estimate between the readings',
    'The dashed chord rises 0.04 m over 2 s. Its slope of 0.02 m/s estimates the tangent slope at 5 s. The two match exactly for this illustrative quadratic level curve.',
    350,
    levelSlope,
  ],
  'noise-wedge': [
    'The same reading errors over a shorter wait',
    'Two opposite errors of 1 mm give a 2 mm change. Over 2 s this shifts the slope by 1 mm/s. Over 0.2 s the shift is 10 mm/s.',
    226,
    () =>
      group(
        [2, 0.2].map((dt, i) =>
          group(
            text(200, 31 + i * 103, dt + ' s · ±' + 2 / dt + ' mm/s'),
            line(68, 64 + i * 103, 68 + dt * 124, 64 + i * 103),
            ...[68, 68 + dt * 124].map((x) => line(x, 47 + i * 103, x, 81 + i * 103, grey, null, 4)),
            line(68, 47 + i * 103, 68 + dt * 124, 81 + i * 103, blue),
            line(68, 81 + i * 103, 68 + dt * 124, 47 + i * 103, teal, '5 3'),
            text(349, 87 + i * 103, '±1 mm'),
          ),
        ),
      ),
  ],
  'flow-panels': [
    'Two straight edges overestimate the flow',
    'The two trapezia contribute 0.5 and 2.5 m³. Their total exceeds the curved area of 8/3 m³ by the hatched 1/3 m³.',
    270,
    () => <Panels count={2} />,
  ],
  'weighted-arc': [
    'Give the middle reading four times the weight',
    'The shaded area follows the quadratic flow. The dashed trapezium edges add an extra 1/3 m³. With equal one-second steps Simpson’s rule gives (0 + 4 × 1 + 4)/3 = 8/3 m³ exactly.',
    270,
    () =>
      chart('Time (s)', [0, 1, 2], 'Flow (m³/s)', [0, 1, 2, 3, 4], (x, y, draw) =>
        group(
          draw([...sample(flow, 0, 2), [2, 0], [0, 0]], blue, null, blue, 1),
          draw(trapezia(2).edge, grey, '4 4', undefined, 2),
          draw(sample(flow, 0, 2)),
          [1, 4, 1].map((w, i) =>
            group(
              dot(x(i), y(flow(i))),
              text(x(i) + [31, -10, -46][i], y(flow(i)) + [-53, -45, 9][i], w + ' × ' + flow(i)),
            ),
          ),
        ),
      ),
  ],
};
