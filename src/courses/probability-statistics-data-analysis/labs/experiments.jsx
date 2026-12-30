import { attempts } from '../figures/sampling.jsx';
import { masses, normal } from '../figures/probability.jsx';
import { floorPlot } from '../figures/inference.jsx';
import { mix, cooling, pairs } from '../figures/applications.jsx';
import {
  adjusted,
  budget,
  repeatError,
  fillTail,
  interaction,
  jobs,
  longShare,
  pairCount,
  passes,
  peaks,
  tail,
} from './illustrations.js';
export default {
  'missing-durations': {
    controls: [['Unknown refills over 40 s', 0, 5, 1, 2]],
    read(k) {
      return {
        title: 'Long attempts',
        status: longShare(k) + '%',
        view: attempts(k),
        result:
          'Counting ' +
          k +
          ' missing times as long gives ' +
          (9 + k) +
          ' of 50. The recorded times alone only narrow the share to 18–28%.',
      };
    },
  },
  'late-count': {
    controls: [['Late chance (%)', 5, 95, 5, 20]],
    read(p) {
      const values = jobs(p),
        modes = peaks(values);
      return {
        title: 'Most likely count',
        status: modes.join(' and '),
        view: masses(values, 'Late jobs', 0.8),
        result:
          'At ' +
          p +
          '%, ' +
          (modes.length === 1
            ? 'the highest bar is at ' + modes[0]
            : 'the bars at ' + modes.join(' and ') + ' tie') +
          '. The chance of exactly two delays is ' +
          (100 * values[2]).toFixed(3) +
          '%.',
      };
    },
  },
  'fill-tail': {
    controls: [['Limit (mL)', 491, 509, 1, 506]],
    read(limit) {
      return {
        title: 'Above limit',
        status: (100 * fillTail(limit)).toFixed(2) + '%',
        view: normal(limit),
        result:
          'The limit is ' +
          ((limit - 500) / 3).toFixed(2) +
          ' standard deviations from the mean. ' +
          (limit === 500
            ? 'The line splits the area equally.'
            : limit < 500
              ? 'More than half the fill volumes exceed it.'
              : 'Less than half the fill volumes exceed it.'),
      };
    },
  },
  'repeat-budget': {
    controls: [['Readings', 1, 100, 1, 9]],
    read(n) {
      return {
        title: 'Combined',
        status: budget(n).toFixed(3) + ' mm',
        view: floorPlot(n),
        result:
          'The contribution from repeats is ' +
          repeatError(n).toFixed(3) +
          ' mm. The shared 0.20 mm does not shrink.',
      };
    },
  },
  'test-tail': {
    controls: [['Observed passes', 5, 10, 1, 9]],
    read(k) {
      const p = tail(k);
      return {
        view: masses(passes, 'Passes out of ten', 0.25, k),
        title: 'Upper tail',
        status: (p * 100).toFixed(2) + '%',
        result:
          'At least ' +
          k +
          ' passes occur in ' +
          Math.round(p * 1024) +
          ' of 1024 equally likely outcomes. That is ' +
          (p < 0.05 ? 'below' : 'above') +
          ' the 5% threshold.',
      };
    },
  },
  'common-mix': {
    controls: [
      ['Light jobs on A (of 120)', 0, 120, 20, 20],
      ['Light jobs on B (of 120)', 0, 120, 20, 100],
    ],
    read(lightA, lightB) {
      const [a, b] = adjusted(lightA, lightB);
      const difference = a.total - b.total;
      const passesAhead = Math.abs(difference);
      const points = ((100 * passesAhead) / 120).toFixed(1);
      const unit = passesAhead === 1 ? 'pass' : 'passes';
      const leader = difference > 0 ? 'A' : 'B';
      const lead =
        difference === 0
          ? 'The lines tie.'
          : `Line ${leader} leads by ${passesAhead} ${unit} out of 120 jobs, about ${points} percentage points.`;
      return {
        title: 'Pass rates',
        status: a.label + ' / ' + b.label,
        view: mix([a, b]),
        height: 270,
        result:
          lead +
          ' ' +
          (lightA === lightB
            ? 'With equal mixes, A keeps its five-point advantage on both light jobs and heavy jobs.'
            : 'Both lines pass more often on light jobs than on heavy jobs. Line ' +
              (lightA > lightB ? 'A' : 'B') +
              ' has more light jobs.'),
      };
    },
  },
  'fan-effect': {
    controls: [['Closed, high speed (°C)', 34, 46, 1, 38]],
    read(c) {
      const diff = interaction(c);
      return {
        title: 'Interaction',
        status: diff + ' °C',
        view: cooling(c),
        result:
          'The drop is ' +
          (48 - c) +
          ' °C closed and 6 °C open. ' +
          (diff === 0
            ? 'Parallel lines mean equal cooling.'
            : 'Cooling is stronger in the ' + (diff < 0 ? 'closed' : 'open') + ' case.'),
      };
    },
  },
  'pair-target': {
    controls: [['Target gain (s)', 2, 8, 0.25, 4]],
    read(d) {
      return {
        view: pairs(d),
        title: 'Complete pairs',
        status: String(pairCount(d)),
        result:
          'A target of ' +
          d +
          ' s gives ' +
          ((28.02 / d) ** 2).toFixed(2) +
          ' before rounding up. Halving the target quadruples the unrounded requirement.',
      };
    },
  },
};
