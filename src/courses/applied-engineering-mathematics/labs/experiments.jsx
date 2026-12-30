import { slope, perimeter, section } from '../figures/calculus.jsx';
import { group, box, text, line, teal, orange } from '../figures/parts.jsx';
import { response } from '../figures/dynamics.jsx';
import { windowRate, lining, drive } from './illustrations.js';
export default {
  'rise-window': {
    controls: [['Window (s)', 1, 100, 1, 50]],
    read(seconds) {
      const { start, slope: average } = windowRate(seconds);
      return {
        title: 'Average rise',
        status: (1000 * average).toFixed(2) + ' mm/s',
        height: 374,
        view: group(
          slope(seconds),
          text(200, 294, 'Shortfall from 4 mm/s'),
          line(42, 319, 358, 319, teal),
          box(42, 309, (316 * (0.004 - average)) / 0.002, 20, orange, 0.6),
          text(42, 353, '0'),
          text(200, 353, '1'),
          text(341, 353, '2 mm/s'),
        ),
        result:
          'From ' +
          start +
          ' to 100 s the chord gives ' +
          (1000 * average).toFixed(2) +
          ' mm/s. This is ' +
          (4 - 1000 * average).toFixed(2) +
          ' mm/s below the tangent, even with exact readings.',
      };
    },
  },
  'ditch-width': {
    controls: [['Bottom width (m)', 1, 3, 0.05, 1.5]],
    read(w) {
      return {
        title: 'Lining',
        status: lining(w).toFixed(3) + ' m',
        height: 440,
        view: group(perimeter(w), section(w, 200, 402, 53)),
        result:
          'The two walls use ' +
          (4 / w).toFixed(3) +
          ' m of lining. ' +
          (w === 2
            ? 'The total reaches its minimum of 4 m.'
            : w < 2
              ? 'Widening towards 2 m saves more on the walls than it costs on the bottom.'
              : 'Extra bottom width now costs more than the shorter walls save.'),
      };
    },
  },
  'drive-frequency': {
    controls: [['Drive (rad/s)', 0, 10, 0.05, 4]],
    read(w) {
      return {
        title: 'Steady movement',
        status: drive(w).toFixed(3) + ' mm',
        view: response(w),
        result:
          'At ' +
          w +
          ' rad/s the peak is ' +
          drive(w).toFixed(3) +
          ' mm. ' +
          (!w
            ? 'A constant force produces a fixed deflection.'
            : Math.abs(w - Math.sqrt(32)) <= 0.1
              ? 'The movement is near its largest value.'
              : w < Math.sqrt(32)
                ? 'The movement is still growing as the drive rises.'
                : 'The movement is now shrinking as the drive rises.'),
      };
    },
  },
};
