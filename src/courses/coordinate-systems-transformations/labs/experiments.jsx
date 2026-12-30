import { rotation } from '../figures/frames.jsx';
import { pin } from '../figures/turns.jsx';
import { precision } from '../figures/station.jsx';
import { stored, turn, hinge } from './illustrations.js';

export default {
  'turn-ruler': {
    controls: [['Turn (°)', -180, 180, 1, 90]],
    read(angle) {
      const [a, b] = turn(angle);
      const gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
      return {
        title: 'Difference between pairs',
        status: gap.toFixed(2) + ' m',
        view: rotation(angle),
        result:
          gap < 1e-10
            ? 'The two coordinate pairs agree. Reversing this turn gives the same result.'
            : 'For a ' +
              angle +
              '° turn the ruler reads the fixed arrow using the opposite angle. The two pairs differ even though both lengths are √5 m.',
      };
    },
  },
  'turn-hinge': {
    controls: [['Hinge angle (°)', -180, 180, 1, 90]],
    read(angle) {
      const [x, y, z] = hinge(angle);
      return {
        title: 'Height',
        status: +z.toFixed(3) + ' m',
        view: pin(angle),
        result:
          'The tip is at (' +
          [x, y, z].map((t) => +t.toFixed(3)).join(', ') +
          ') m. Its foot stays at (0.5, 0.5, 0) m, always 0.707 m from the tip.',
      };
    },
  },
  'round-offset': {
    controls: [['Offset (m)', 0, 1, 0.01, 0.02]],
    read(d) {
      const [global, local] = stored(d);
      return {
        title: 'Global error',
        status: (global - d).toFixed(2) + ' m',
        view: precision(d),
        result:
          'Rounding first gives ' +
          global +
          ' m. Subtracting the origin first keeps ' +
          local.toFixed(2) +
          ' m to the nearest centimetre.' +
          ([0.25, 0.75].includes(d) ? ' This is a tie, so the even tick wins.' : ''),
      };
    },
  },
};
