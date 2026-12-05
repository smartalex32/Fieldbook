import { C0 } from './core/physics.js';
import { axis, control, read, series } from './model-plot.js';

export const verificationModels = {
  'interfaces-lifecycle-safety': {
    title: 'Checking a shared clock through a holdover interval',
    controls: [control('drift', 'Holdover clock drift', 2, 0, 10, 0.25, 'ns/s', 2),
      control('elapsed', 'Time since loss of reference', 15, 0, 60, 1, 's')],
    x: axis('Time in holdover (s)', 0, 60),
    y: axis('Clock offset magnitude (ns)', 0, 600),
    note: 'This bench scenario uses a constant worst-case drift and a 50 ns verification limit. A shared reference can affect several interfaces at once. The limit is an exercise input.',
    evaluate({ drift, elapsed }) {
      const offset = drift * elapsed;
      return { curves: [series('Drift envelope', [[0, 0], [60, drift * 60]]), series('Verification limit', [[0, 50], [60, 50]])],
        marker: [elapsed, offset], metrics: [['Clock offset', read(offset, 'ns')],
          ['Timing evidence', offset <= 50 ? 'Within exercise limit' : 'Outside exercise limit']] };
    },
  },
  'pipeline-testing-hmi': {
    title: 'Replay a display through a measurement outage',
    controls: [control('outage', 'Time since last observation', 3, 0, 12, 0.5, 's', 1)],
    x: axis('Time since last observation (s)', 0, 12),
    y: axis('Displayed age (s)', 0, 12),
    note: 'Run a deterministic outage replay. Each predicted state is drawn at the current time, but the age label should refer to the last real observation. The exercise flags coasting after one expected scan interval (2 s).',
    evaluate({ outage }) {
      return { curves: [series('Age from observation clock', [[0, 0], [12, 12]]),
        series('Incorrect age if restamped', [[0, 0], [12, 0]])], marker: [outage, outage],
        metrics: [['Displayed observation age', read(outage, 's')], ['Track indicator', outage >= 2 ? 'Coasting' : 'Recent observation']] };
    },
  },
  'uncertainty-discrepancy-hil': {
    title: 'A bench offset that survives a noiseless replay',
    controls: [control('delay', 'Unmodeled bench delay', 60, 0, 100, 1, 'ns'),
      control('reference', 'Injected delay', 140, 0, 200, 5, 'ns')],
    x: axis('Injected delay (ns)', 0, 200),
    y: axis('Reported two-way delay (ns)', 0, 300),
    note: 'The software replay implements the ideal injected delay. The bench adds a fixed instrument delay that shows up as the same residual across the sweep.',
    evaluate({ delay, reference }) {
      return { curves: [series('Bench measurement', [[0, delay], [200, 200 + delay]]),
        series('Ideal software replay', [[0, 0], [200, 200]])], marker: [reference, reference + delay],
        metrics: [['Bench discrepancy', read(delay, 'ns', 0)], ['Equivalent air range bias', read(delay * C0 / 2e9, 'm', 2)]] };
    },
  },
  'research-claims-reproduction': {
    title: 'Percentage-point and relative detection claims',
    controls: [control('baseline', 'Baseline detection probability', 70, 20, 85, 1, '%')],
    x: axis('Baseline detection probability (%)', 20, 85, [20, 35, 50, 65, 85]),
    y: axis('Claimed detection (%)', 20, 100),
    note: 'A paper says detection is 15% higher. Compare the two possible readings at the same operating point. A reproducible comparison also records trial counts, false-alarm rate and scene conditions.',
    evaluate({ baseline }) {
      return { curves: [series('15 percentage points', [[20, 35], [85, 100]]), series('15% relative', [[20, 23], [85, 97.75]])],
        marker: [baseline, baseline + 15], metrics: [['Absolute interpretation', read(baseline + 15, '%')],
          ['Relative interpretation', read(baseline * 1.15, '%')]] };
    },
  },
  'ablations-scientific-reporting': {
    title: 'Does an aggregate comparison hide a weak regime?',
    controls: [control('fraction', 'Hard scenes in the evaluation set', 20, 0, 100, 5, '%')],
    x: axis('Hard-scene weight (%)', 0, 100),
    y: axis('Pooled detection (%)', 40, 100, [40, 55, 70, 85, 100]),
    note: 'Two synthetic configurations score 92% vs 98% on easy scenes and 65% vs 45% on hard scenes. Both runs use the same scene weights. Inspect the subgroup results before claiming an across-the-board improvement.',
    evaluate({ fraction }) {
      const baseline = weight => 92 - (92 - 65) * weight / 100;
      const revised = weight => 98 - (98 - 45) * weight / 100;
      return { curves: [series('Revised configuration', [[0, revised(0)], [100, revised(100)]]),
        series('Baseline configuration', [[0, baseline(0)], [100, baseline(100)]])],
        marker: [fraction, revised(fraction)], metrics: [['Pooled change', read(revised(fraction) - baseline(fraction), 'percentage points')],
          ['Change on hard scenes', '−20 percentage points']] };
    },
  },
  'capstone-acceptance-review': {
    title: 'End-to-end acceptance with two independent gates',
    controls: [control('coverage', 'Valid coastline coverage', 92, 80, 100, 0.5, '%', 1),
      control('age', 'p99 display age', 92, 60, 120, 1, 'ms')],
    x: axis('Valid coastline coverage (%)', 80, 100),
    y: axis('p99 display age (ms)', 60, 120),
    note: 'The synthetic review assumes the remaining checks already pass. Acceptable points lie to the right of the coverage line (including the line) and at or below the display-age threshold.',
    evaluate({ coverage, age }) {
      return { curves: [series('95% coverage gate', [[95, 60], [95, 120]]), series('100 ms display age gate', [[80, 100], [100, 100]])],
        marker: [coverage, age], metrics: [['Coverage margin', read(coverage - 95, 'percentage points')],
          ['Display age margin', read(100 - age, 'ms', 0)], ['Review decision', coverage >= 95 && age <= 100 ? 'Accept' : 'Hold']] };
    },
  },
  'radar-in-military-history': {
    title: 'Relating an archived report to the next record',
    controls: [control('scan', 'Minutes after the recorded observation', 4, 0, 20, 1, 'min')],
    x: axis('Minutes after first entry', 0, 20),
    y: axis('Last report age (min)', 0, 12, [0, 3, 6, 9, 12]),
    note: 'This is a fictional museum archive exercise. Entries exist at minute 0, 8 and 19. Between them the log cannot establish what was on screen or what the operator reported.',
    evaluate({ scan }) {
      const times = [0, 8, 19];
      const latest = times.findLast(time => time <= scan);
      return { curves: [series('Time since last entry', [[0, 0], [8, 8], [8, 0], [19, 11], [19, 0], [20, 1]], 7)],
        marker: [scan, scan - latest], metrics: [['Last documented entry', read(latest, 'min', 0)], ['Elapsed since entry', read(scan - latest, 'min', 0)]] };
    },
  },
  'civil-radar-instrument-case-studies': {
    title: 'Comparing satellite and independent sea-level measurements',
    controls: [control('correction', 'Applied altimeter height correction', 0, -12, 12, 0.5, 'cm', 1)],
    x: axis('Applied correction (cm)', -12, 12),
    y: axis('Sea-level anomaly (cm)', -8, 20, [-8, 0, 8, 16]),
    note: 'This synthetic comparison uses a colocated independent sea-level reference. Agreement is evidence about the height product. It does not validate the other instruments on the same satellite.',
    evaluate({ correction }) {
      const height = 7 + correction;
      return { curves: [series('Satellite height estimate', [[-12, -5], [12, 19]]), series('Independent height reference', [[-12, 3], [12, 3]])],
        marker: [correction, height], metrics: [['Satellite anomaly', read(height, 'cm')], ['Difference from reference', read(height - 3, 'cm')]] };
    },
  },
};
