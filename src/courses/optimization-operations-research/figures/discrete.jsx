import React from 'react';
import { blue, teal, orange, grey, ink, red, text, dot, line, arrow, box, group, chart } from './parts.jsx';

import { branch, candidates } from '../labs/illustrations.js';
export function tree(step, rewardY = 3) {
  const { root, left, right, best, ceiling, gap } = branch(step, rewardY);
  const scoreX = (v) => 30 + 60 * v;
  return group(
    text(200, 26, 'x = 1, y = ½ · ' + root.score),
    step === 0
      ? text(200, 125, 'No whole plan checked')
      : group(
          arrow(199, 36, 90, 78),
          arrow(201, 36, 290, 78),
          text(85, 103, 'y = 0, x = 1'),
          text(85, 128, 'Whole plan · ' + left.score, teal),
          text(282, 103, 'y = 1, x = ½'),
          text(282, 128, 'At most ' + right.score, orange),
          right.score <= left.score
            ? group(
                line(258, 145, 306, 186, red),
                line(258, 186, 306, 145, red),
                text(282, 216, 'Below 4 · prune', red),
              )
            : step === 1
              ? text(282, 175, 'Still open', orange)
              : group(
                  arrow(272, 139, 170, 177),
                  arrow(292, 139, 325, 177),
                  text(151, 201, 'x = 0'),
                  text(151, 225, 'At most 3'),
                  text(151, 248, 'Below 4 · prune', red),
                  text(322, 201, 'x = 1'),
                  text(322, 225, '4 > 3 units'),
                  text(322, 248, 'Impossible', red),
                ),
        ),
    line(30, 307, 360, 307),
    gap > 0 && box(scoreX(best), 299, scoreX(ceiling) - scoreX(best), 16, orange, 0.4),
    text(30, 332, '0'),
    text(360, 332, '5.5'),
    dot(scoreX(ceiling), 307, orange, 10),
    text(scoreX(ceiling) + 18, 285, 'Ceiling ' + ceiling, orange, 'end'),
    best !== null && group(dot(scoreX(best), 307, teal, 6), text(scoreX(best), 343, 'Best ' + best, teal)),
    text(28, 285, gap === null ? 'Score' : 'Gap ' + gap, ink, 'start'),
  );
}
function grid(slotLists) {
  return group(
    [0, 1, 2].map((i) =>
      group(
        text(112 + i * 105, 28, 'Period ' + i),
        text(32, 75 + i * 64, 'ABC'[i]),
        line(67, 69 + 64 * i, 360, 69 + 64 * i, grey, '3 4'),
        slotLists[i].map((n) => {
          const x = 112 + n * 105,
            y = 69 + i * 64;
          return i !== n
            ? group(
                dot(x, y, grey, 10),
                line(x - 12, y - 12, x + 12, y + 12, red, undefined, 4),
                line(x - 12, y + 12, x + 12, y - 12, red, undefined, 4),
              )
            : dot(x, y, teal, 10);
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
    'Each upgrade uses two units. The three-unit limit clips the square at x + y = 1.5. The relaxed plan (1, 0.5) earns 5.5 points. Only the corner dots represent whole choices. The three green dots fit. The red corner needs four units, so it does not fit.',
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
          text(351, 134, 'Relaxed · 5.5', orange, 'end'),
          text(201, 101, 'Fractions allowed'),
          text(80, 65, '3', teal),
          text(80, 201, '0', teal),
          text(351, 201, '4', teal),
          text(353, 48, 'Needs 4 units', red, 'end'),
        ),
      ),
  ],
  'branch-and-bound': [
    'Split each unresolved choice',
    'The left branch supplies a whole plan worth 4. The right branch could still earn 5 until we split it into a score of 3 and a plan that exceeds capacity. The gap closes.',
    363,
    () => tree(2),
  ],
  'prune-fraction': [
    'Stop before splitting a fraction',
    'Suppose y earns just 1 point. Even with half of x, the right branch can earn only 2 + 1 = 3. The whole plan on the left already earns 4, so we can stop without splitting x.',
    363,
    () => tree(1, 1),
  ],
  'slot-elimination': [
    'Six time choices shrink to three',
    'A comes before B, so only 0 then 1 can work. Cross out 1 for C because B occupies it. Only period 2 remains.',
    231,
    () =>
      grid([
        [0, 1],
        [0, 1],
        [1, 2],
      ]),
  ],
  'witness-grid': [
    'What has the solver established?',
    'For an optimisation run, a plan is a set of choices that fits every rule. A proof rules out a better plan within the configured gap or rules out every plan. Check the gap limit before treating OPTIMAL as exact.',
    218,
    () =>
      group(
        text(18, 30, 'Status', ink, 'start'),
        text(226, 30, 'Plan in hand?'),
        text(344, 30, 'Proof?'),
        ['FEASIBLE', 'OPTIMAL', 'INFEASIBLE', 'UNKNOWN'].map((name, i) =>
          group(
            line(15, 44 + i * 42, 385, 44 + i * 42),
            text(18, 72 + i * 42, name, ink, 'start'),
            text(226, 72 + i * 42, i < 2 ? 'Yes' : 'No', i < 2 ? teal : ink),
            text(344, 72 + i * 42, i === 1 || i === 2 ? 'Yes' : 'No', i === 1 || i === 2 ? teal : ink),
          ),
        ),
      ),
  ],
};
