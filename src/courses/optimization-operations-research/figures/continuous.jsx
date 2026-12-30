import { HaloLabel } from '../../../components/lab/FigureKit.jsx';
import React from 'react';
import { blue, teal, orange, grey, text, dot, line, arrow, box, path, group, chart } from './parts.jsx';

import { curve } from '../labs/illustrations.js';
import { contourPath, descend, surfaces } from '../labs/objective-model.js';
const loadCost = (x) => surfaces.bowl.value(x, 3 - x);
const stride = descend('wells', [-1.2, 0.5], 0.1, 1).path;
const well = (x) => surfaces.wells.value(x, 0);
export default {
  'segment-test': [
    'Equal endpoints, cheaper middle',
    'Along the line where the two loads sum to 3, splits (1, 2) and (3, 0) both cost 9 points. The middle split (2, 1) costs 6, below their straight chord.',
    270,
    () =>
      chart('First load (units)', [1, 1.5, 2, 2.5, 3], 'Effort (points)', [5, 6, 7, 8, 9, 10], (x, y, trace) =>
        group(
          trace(curve(1, 3, 64, loadCost)),
          trace(
            [
              [1, 9],
              [3, 9],
            ],
            teal,
            '6 4',
          ),
          [1, 2, 3].map((a) => dot(x(a), y(loadCost(a)))),
          text(211, 65, 'Chord · 9', teal),
          text(213, 152, 'Cost · 6', blue),
        ),
      ),
  ],
  'bowl-slice': [
    'Follow the three-unit load rule',
    'Substituting the second load, 3 − x, gives 3(x − 2)² + 6. The curvature is 6. The cheapest split costs 6 points. Without the rule, two zero loads cost nothing.',
    270,
    () =>
      chart('First load (units)', [0, 1, 2, 3], 'Effort (points)', [0, 6, 12, 18], (x, y, trace) =>
        group(
          trace(curve(0, 3, 90, loadCost)),
          dot(x(2), y(6)),
          text(256, 125, 'Minimum · 6'),
          line(x(2), y(6), x(2), y(0), grey, '3 4'),
        ),
      ),
  ],
  'first-stride': [
    'One stride changes both settings',
    'The slope pair at (−1.2, 0.5) is (−1.672, 2). Subtracting one tenth of each gives (−1.0328, 0.3). Each contour connects points with equal cost. This view enlarges the first step.',
    270,
    () =>
      chart('Normalised x', [-1.5, -1.25, -1, -0.75, -0.5], 'Normalised y', [0, 0.25, 0.5, 0.75, 1], (x, y) =>
        group(
          <svg x="62" y="42" width="308" height="172" viewBox="62 42 308 172" overflow="hidden">
            {[0.75, 0.9, 1.1, 1.35, 1.7, 2.1, 2.5].map((level) => (
              <path
                key={level}
                stroke={grey}
                opacity=".55"
                strokeWidth="1.5"
                fill="none"
                d={contourPath(surfaces.wells, level, x, y)}
              />
            ))}
          </svg>,
          arrow(...stride.flatMap(([a, b]) => [x(a), y(b)]), blue),
          stride.map(([a, b]) => dot(x(a), y(b))),
          <HaloLabel x={151} y={106} size={16} strokeWidth={6}>
            Start
          </HaloLabel>,
          <HaloLabel x={264} y={183} size={16} strokeWidth={6}>
            After one
          </HaloLabel>,
        ),
      ),
  ],
  'two-valleys': [
    'A flat slope can hide a lower cost',
    'At y = 0 the slope vanishes at both bottoms and at the ridge between them. From the left minimum at 2/3 to the right at −2/3 the drop is 4/3 cost units.',
    270,
    () =>
      chart('Normalised x at y = 0', [-1.5, -1, 0, 1, 1.5], 'Cost (normalised)', [-1, 0, 1, 2], (x, y, trace) =>
        group(
          trace(curve(-1.5, 1.5, 144, well)),
          [-1, -0.25, 1].map((a) => dot(x(a), y(well(a)))),
          text(118, 146, '2/3'),
          text(208, 76, 'Ridge'),
          text(318, 173, '−2/3'),
        ),
      ),
  ],
  'lagrange-kkt': [
    'Stop at the first allowed setting',
    'The shaded range starts at 2. Moving from 3 to 2 cuts effort from 4 to 1. The free minimum at 1 lies outside the allowed range.',
    270,
    () =>
      chart('Setting (normalised)', [0, 1, 2, 3], 'Effort (normalised)', [0, 1, 2, 3, 4], (x, y, trace) =>
        group(
          box(x(2), y(4), x(3) - x(2), y(0) - y(4), teal),
          trace(curve(0, 3, 100, (v) => (v - 1) ** 2)),
          dot(x(3), y(4)),
          dot(x(2), y(1)),
          text(166, 85, 'Forbidden'),
          text(314, 198, 'Allowed', teal),
        ),
      ),
  ],
  'balanced-normals': [
    'Two slopes balance at the boundary',
    'At split (2, 1) the cost slope (4, 4) and the rule slope multiplied by four, (−4, −4), cancel. The rule has zero slack, so four times the slack is zero.',
    260,
    () =>
      group(
        line(92, 23, 311, 242, grey),
        arrow(200, 131, 292, 39),
        arrow(200, 131, 108, 223, orange),
        dot(200, 131),
        text(200, 104, '(2, 1)'),
        text(323, 24, 'Cost (4, 4)', blue),
        text(91, 247, 'Rule (−4, −4)', orange),
        text(83, 130, 'x + y = 3'),
        text(231, 249, 'Load units'),
      ),
  ],
};
