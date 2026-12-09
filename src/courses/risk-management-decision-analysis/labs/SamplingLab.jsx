import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { LabData, percent } from './LabData.jsx';
import { simulateOutages } from './sampling-model.js';

const trialCounts = [20, 100, 500, 2000];
const benchHours = value => value.toFixed(2) + ' bench h';

export default function SamplingLab() {
  const [seed, setSeed] = useState(37);
  const [trials, setTrials] = useState(20);
  const [severe, setSevere] = useState(5);
  const { sample, model, rows, firstDraws } = simulateOutages(seed, trials, severe / 100);

  return <div className="extra-lab risk-lab">
    <p>One trial represents one Alder operating window. The candidate losses are 0, 4 and 12 bench h. A 4 h loss has a 20% chance. Changing the 12 h chance takes probability from or returns it to the zero-loss outcome.</p>
    <div className="risk-controls">
      <Slider name="Replay seed" value={seed} min={1} max={9999} onChange={setSeed} format={value => 'Seed ' + value} />
      <label className="risk-select">Trial count
        <select value={trials} onChange={event => setTrials(Number(event.target.value))}>
          {trialCounts.map(count => <option key={count} value={count}>{count} windows</option>)}
        </select>
      </label>
      <Slider name="Severe-loss probability" value={severe} min={0} max={20} onChange={setSevere} format={value => value + '%'} />
    </div>
    <Metrics items={[
      ['Mean loss · sample / exact', benchHours(sample.mean) + ' / ' + benchHours(model.mean)],
      ['Sample P10 to P90', sample.p10 + '–' + sample.p90 + ' bench h'],
      ['Exact P10 to P90', model.p10 + '–' + model.p90 + ' bench h'],
      ['Above 8 h · sample / exact', percent(sample.exceedance, 2) + ' / ' + percent(model.exceedance, 2)],
      ['Severe samples', rows[2].count + ' of ' + trials + ' windows'],
    ]} />
    <Axes label={'Sample frequency bars and dashed exact probabilities at 0, 4 and 12 bench hours. ' + rows[2].count + ' severe samples in ' + trials + ' windows.'}
      responsive xLabel="Loss (bench h)" yLabel="Share of windows (%)" xTicks={[0, 4, 12]}
      yTicks={[0, 25, 50, 75, 100]} xDomain={[-1, 13]} yDomain={[0, 100]}>
      {(x, y, _, bottom) => rows.map(row => <g key={row.loss}>
        <rect x={x(row.loss) - 8} y={y(row.observed * 100)} width={16} height={bottom - y(row.observed * 100)} fill="var(--chart-primary)" />
        <path d={'M' + (x(row.loss) - 14) + ' ' + y(row.exact * 100) + 'h28'} stroke="var(--chart-secondary)"
          strokeWidth="3" strokeDasharray="5 3" vectorEffect="non-scaling-stroke" />
      </g>)}
    </Axes>
    <Legend items={[['Sample (bar)', 'var(--chart-primary)'], ['Exact model (dashed mark)', 'var(--chart-secondary)']]} />
    <LabData label="Inspect frequency ledger" columns={['Loss (bench h)', 'Sample count', 'Sample share', 'Exact share']}
      rows={rows.map(({ loss, count, observed, exact }) => [loss, count, percent(observed, 2), percent(exact, 2)])} />
    <LabData label="Inspect the first eight draws" columns={['Trial', 'Uniform draw (rounded)', 'Mapped loss (bench h)']}
      rows={firstDraws.map(({ trial, u, loss }) => [trial, u.toFixed(10), loss])} />
    <p className="lab-caption">With severe loss at 5%, enumeration gives 0.75 × 0 h + 0.20 × 4 h + 0.05 × 12 h = 1.4 bench h per window. A zero severe count means zero sampled cases. Use the exact column to check the assumed probability.</p>
  </div>;
}
