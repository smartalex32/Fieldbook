import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Choice, Table, percent, rate } from './Parts.jsx';
import { reviewRatings } from './metrics.js';

const comparisons = [
  ['humans', 'Independent human A and B'],
  ['unanimous', 'Single-category set'],
  ['judge', 'Adjudication and judge · original order'],
  ['reversed', 'Adjudication and judge · reversed order'],
];

const label = value => value === null ? 'Unresolved' : value ? 'Supported' : 'Lacks support';

export default function RaterLab({ initialView = 'humans', compareJudge = true }) {
  const available = compareJudge ? comparisons : comparisons.slice(0, 2);
  const [view, setView] = useState(available.some(([id]) => id === initialView) ? initialView : 'humans');
  const result = reviewRatings(view);
  const humans = view === 'humans' || view === 'unanimous';
  const rowLabels = humans ? ['Human A', 'Human B'] : ['Adjudicated human', 'Model judge'];

  return <div className="evaluation-lab">
    <Choice label="Rating comparison" options={available} value={view} onChange={setView} />
    <Metrics items={[
      ['Matched ratings', result.support],
      ['Excluded ratings', result.excluded],
      ['Observed agreement', rate(result.observed, result.bothYes + result.bothNo, result.support)],
      ['Expected agreement', percent(result.expected)],
      ['Cohen’s kappa', result.kappa === null ? 'Undefined' : result.kappa.toFixed(3)],
      ...(!humans ? [['Judge order changes', result.flips + '/' + result.rows.length]] : []),
    ]} />
    {result.kappa === null && <p role="status">Expected agreement is 100%. Kappa has a zero denominator.</p>}
    <Table title="Paired rating counts" columns={[rowLabels[0], rowLabels[1] + ' · supported', rowLabels[1] + ' · lacks support']}
      rows={[
        ['Supported', result.bothYes, result.leftOnly],
        ['Lacks support', result.rightOnly, result.bothNo],
      ]} />
    <Table title="Saved claim ratings" columns={['Item', ...rowLabels, ...(!humans ? ['Judge order effect'] : [])]}
      rows={result.rows.map(row => [
        row.id, label(row.left), label(row.right), ...(!humans ? [row.flipped ? 'Changed' : 'Same'] : []),
      ])} />
    <p className="evaluation-interpretation">{humans
      ? 'These initial human ratings were recorded independently. Kappa adjusts observed agreement using the category use of the two raters.'
      : 'The judge observations are fixed. An unresolved adjudication is excluded from matched agreement. The order check uses all ten judge pairs.'}</p>
  </div>;
}
