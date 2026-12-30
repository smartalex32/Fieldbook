import React from 'react';
import { offsets } from '../figures/foundations.jsx';
import { group, text, box, orange, line } from '../figures/parts.jsx';
import { Panels } from '../figures/approximation.jsx';
import { budget, jumps } from '../figures/dynamics.jsx';
import { clock, trapezia, allowance, descent } from './illustrations.js';
export default {
  'clock-spacing': {
    controls: [['Exponent', 22, 26, 1, 24]],
    read(e) {
      const { start, gap, offset } = clock(e);
      return {
        title: 'Stored seconds',
        status: String(start + offset),
        height: 218,
        view: offsets(e),
        result:
          'Starting at ' +
          start +
          ' s, neighbouring counts are ' +
          gap +
          ' s apart. ' +
          (offset
            ? 'One second is representable.'
            : gap === 2
              ? 'One second lands halfway. The tie goes to the neighbour whose last stored binary digit is 0, which is the starting count.'
              : 'One second is less than half a gap.'),
      };
    },
  },
  trapezia: {
    controls: [['Panels', 0, 3, 1, 1, (k) => String(2 ** k)]],
    read(k) {
      const n = 2 ** k,
        { volume } = trapezia(n);
      return {
        title: 'Volume',
        status: volume + ' m³',
        height: 375,
        view: group(
          <Panels count={n} />,
          text(200, 293, 'Extra volume from straight edges'),
          line(40, 319, 360, 319),
          box(40, 309, 240 * (volume - 8 / 3), 20, orange, 0.55),
          text(40, 355, '0'),
          text(120, 355, '⅓'),
          text(200, 355, '⅔'),
          text(280, 355, '1'),
          text(351, 355, '1⅓ m³'),
        ),
        result:
          'With ' +
          n +
          ' equal ' +
          (n === 1 ? 'panel' : 'panels') +
          ' the straight edges add ' +
          (volume - 8 / 3).toFixed(5) +
          ' m³ above the curve.',
      };
    },
  },
  'local-budget': {
    controls: [['Volume (m³)', 0, 30, 1, 10]],
    read(v) {
      const a = allowance(v);
      return {
        title: 'Miss / allowance',
        status: (0.003 / a).toFixed(3),
        view: budget(v),
        result:
          'The allowance is ' +
          (1000 * a).toFixed(1) +
          ' L. ' +
          (v >= 20
            ? 'Accept the trial. The 3 L miss is within the allowance.'
            : 'Retry from the same time. The 3 L miss is too large.'),
      };
    },
  },
  'offset-steps': {
    controls: [['Step factor', 0, 0.6, 0.05, 0.2]],
    read(step) {
      const values = descent(step);
      return {
        title: 'Final distance',
        status: Math.abs(values.at(-1) - 3).toFixed(4),
        view: jumps(step),
        result:
          'The moves start at zero. ' +
          (!step
            ? 'The setting prevents movement.'
            : step === 0.25
              ? 'One step reaches 3 and the rest stay there.'
              : step === 0.5
                ? 'Each move crosses 3 without getting closer.'
                : step > 0.5
                  ? 'Each jump crosses 3 and lands further away.'
                  : 'The gap shrinks by a factor of ' + Number(Math.abs(1 - 4 * step).toFixed(2)) + ' each step.'),
      };
    },
  },
};
