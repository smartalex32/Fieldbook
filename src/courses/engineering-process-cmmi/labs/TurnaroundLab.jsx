import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import ScrollableTable from './ScrollableTable.jsx';
import { cohorts, summarizeCohort } from './turnaround-model.js';

const percent = value => value === null ? 'Unavailable' : (value * 100).toFixed(1) + '%';
const reportRate = (count, total, rate) => `${count}/${total} · ${percent(rate)}`;

function measures(cohort) {
  const summary = summarizeCohort(cohort);
  return {
    routine: reportRate(cohort.routine.onTime, cohort.routine.eligible, summary.routineRate),
    elevated: reportRate(cohort.elevated.onTime, cohort.elevated.eligible, summary.elevatedRate),
    pooled: reportRate(summary.onTime, summary.total, summary.pooledRate),
    fixed: percent(summary.fixedMixRate),
    rework: reportRate(cohort.rework, summary.total, summary.reworkRate),
  };
}

const baseline = measures(cohorts.baseline);
const metrics = [
  ['Routine on time', 'routine'],
  ['Elevated on time', 'elevated'],
  ['Pooled on time', 'pooled'],
  ['At baseline mix', 'fixed'],
  ['Seven-day rework', 'rework'],
];

export default function TurnaroundLab() {
  const [scenario, setScenario] = useState('mix');
  const cohort = cohorts[scenario];
  const comparison = measures(cohort);

  return <div className="process-lab">
    <p>Compare fixed sets of 30 ready requests with completed follow-up. On time means release within 24 elapsed hours. Baseline weights are 10/30 routine and 20/30 elevated. Each request eventually ships and has seven days of rework observation.</p>
    <div className="process-controls">
      <label>Comparison cohort
        <select value={scenario} onChange={event => setScenario(event.target.value)}>
          <option value="mix">{cohorts.mix.label}</option>
          <option value="pilot">{cohorts.pilot.label}</option>
        </select>
      </label>
    </div>
    <p className="process-result" role="status">{scenario === 'mix'
      ? 'The pooled rate rises. The group rates and the baseline-mix comparison stay fixed.'
      : 'Both group rates rise. Rework increases from 3 to 4 requests and crosses the trial ceiling of 10%.'}</p>
    <Metrics items={[
      ['Baseline pooled', baseline.pooled],
      [`${cohort.label} pooled`, comparison.pooled],
      [`${cohort.label} at baseline mix`, comparison.fixed],
    ]} />
    <ScrollableTable label="Turnaround comparison">
      <thead><tr><th scope="col">Measure</th><th scope="col">Baseline</th><th scope="col">{cohort.label}</th></tr></thead>
      <tbody>{metrics.map(([label, key]) => <tr key={key}>
        <th scope="row">{label}</th><td>{baseline[key]}</td><td>{comparison[key]}</td>
      </tr>)}</tbody>
    </ScrollableTable>
    <p className="lab-model-note">The baseline-mix rate applies fixed weights to the observed group rates. These synthetic counts illustrate composition and follow-up. They do not establish the pilot’s causal effect.</p>
  </div>;
}
