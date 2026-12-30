import React from 'react';
import { blue, teal, orange, grey, ink, red, text, dot, line, arrow, box, group, chart } from './parts.jsx';

import { branch, candidates } from '../labs/illustrations.js';
export function tree(step) {
  const { root, left, right } = branch(step);
  return group(
    text(200, 26, 'Relaxed ceiling · ' + root.score),
    step === 0
      ? group(
          line(57, 122, 343, 122),
          dot(57 + 52 * root.score, 122),
          text(57, 150, '0'),
          text(343, 150, '5.5'),
          text(199, 194, 'No whole plan checked'),
        )
      : group(
          arrow(199, 36, 91, 96),
          arrow(201, 36, 290, 96),
          text(83, 120, 'y = 0 · score ' + left.score, teal),
          text(292, 120, 'y = 1 · at most ' + right.score),
          dot(83, 151, teal, 8),
          text(83, 186, 'x = 1 fits', teal),
          step === 1
            ? group(dot(292, 151, orange, 8), text(292, 186, 'Still open', orange))
            : group(
                arrow(287, 133, 215, 196),
                arrow(297, 133, 343, 196),
                text(206, 222, 'x = 0'),
                text(339, 222, 'x = 1'),
                text(206, 250, 'Score 3', teal),
                text(339, 250, '4 > 3 units', red),
              ),
        ),
  );
}
function grid(slotLists, eliminate) {
  return group(
    [0, 1, 2].map((i) =>
      group(
        text(112 + i * 105, 28, 'Period ' + i),
        text(32, 75 + i * 64, 'ABC'[i]),
        line(67, 69 + 64 * i, 360, 69 + 64 * i, grey, '3 4'),
        slotLists[i].map((n) => {
          const x = 112 + n * 105,
            y = 69 + i * 64;
          return eliminate && i !== n
            ? group(
                dot(x, y, grey, 10),
                line(x - 12, y - 12, x + 12, y + 12, red, undefined, 4),
                line(x - 12, y + 12, x + 12, y - 12, red, undefined, 4),
              )
            : dot(x, y, i === 2 && n === 1 ? red : teal, 10);
        }),
      ),
    ),
  );
}
export default {
  'depot-gate': [
    'A switch sets the shipping limit',
    'Multiply capacity by the switch. A closed depot permits zero tonnes. Opening permits up to 10 tonnes, even if you choose to send less.',
    201,
    () =>
      group(
        [0, 1].map((z) =>
          group(
            text(29, 37 + 88 * z, z ? 'Open · switch 1' : 'Closed · switch 0', ink, 'start'),
            line(32, 60 + 88 * z, 331, 60 + 88 * z, grey, '3 5'),
            z === 1 && box(32, 51 + 88 * z, 299, 18, blue),
            dot(32 + 299 * z, 60 + 88 * z),
            text(358, 66 + 88 * z, 10 * z + ' t'),
          ),
        ),
      ),
  ],
  'fractional-fee': [
    'A fraction underprices the depot',
    'Shipping 5 tonnes needs at least half of a 10 tonne depot. The dashed relaxation allows half the 100 credit fee. Only a fully open depot can supply the order in practice.',
    270,
    () =>
      chart('Opening fraction', [0, 0.5, 1], 'Fee (credits)', [0, 50, 100], (x, y, trace) =>
        group(
          trace(
            [
              [0.5, 50],
              [1, 100],
            ],
            blue,
            '5 4',
          ),
          line(x(0.5), y(0), x(0.5), y(50), grey, '4 4'),
          dot(x(0.5), y(50)),
          dot(x(1), y(100), teal),
          text(141, 110, 'Half · 50'),
          text(261, 57, 'Open · 100', teal),
        ),
      ),
  ],
  'upgrade-grid': [
    'Half an upgrade only fits on paper',
    'Each upgrade uses two units. The three-unit limit clips the square at x + y = 1.5. The relaxed plan (1, 0.5) earns 5.5 points. No allowed whole plan can match it.',
    270,
    () =>
      chart('Upgrade x', [0, 0.5, 1], 'Upgrade y', [0, 0.5, 1], (x, y, trace) =>
        group(
          trace(
            [
              [0, 0],
              [1, 0],
              [1, 0.5],
              [0.5, 1],
              [0, 1],
              [0, 0],
            ],
            blue,
            undefined,
            blue,
          ),
          candidates.map((p) => dot(x(p.x), y(p.y), p.units > 3 ? red : teal, 5)),
          dot(x(1), y(0.5), orange, 7),
          text(249, 145, 'Relaxed · 5.5'),
          text(133, 81, 'Allowed'),
        ),
      ),
  ],
  'branch-and-bound': [
    'Split each unresolved choice',
    'The left branch supplies a whole plan worth 4. The right branch could still earn 5 until we split it into a score of 3 and a plan that exceeds capacity. The gap closes.',
    275,
    () => tree(2),
  ],
  'slot-elimination': [
    'Six time choices shrink to three',
    'A comes before B, so only 0 then 1 can work. Cross out 1 for C because B occupies it. Only period 2 remains.',
    231,
    () =>
      grid(
        [
          [0, 1],
          [0, 1],
          [1, 2],
        ],
        true,
      ),
  ],
  'witness-grid': [
    'Check for two uses of period one',
    'The three single marks on the diagonal use distinct periods. Move C to its alternative mark under B and both would use period 1. The replacement fails.',
    231,
    () => grid([[0], [1], [1, 2]], false),
  ],
};
