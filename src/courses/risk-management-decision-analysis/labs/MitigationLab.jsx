import React, { useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { LabData, percent } from './LabData.jsx';
import { mitigationTrade, optionValue, riskGate } from './mitigation-model.js';

const score = value => (Math.abs(value) < 1e-10 ? 0 : value).toFixed(4);

export default function MitigationLab() {
  const [shared, setShared] = useState(2);
  const [weight, setWeight] = useState(60);
  const rate = shared / 100;
  const { options, winners, margin, switchWeight } = mitigationTrade(rate, weight / 100);
  const [, pumps, feed] = options;
  const start = feed.labourValue - pumps.labourValue;
  const end = feed.riskValue - pumps.riskValue;
  const tieLabel = switchWeight === null ? 'No tie from 0–100%' : percent(switchWeight, 2);
  const comparison = pumps.eligible && feed.eligible
    ? 'Both mitigations pass at the selected estimate'
    : 'Use the score comparison when both mitigations pass the gate';
  const weights = [...new Set([0, weight / 100, switchWeight, 1].filter(value => value !== null))].sort((a, b) => a - b);

  return <div className="extra-lab risk-lab">
    <p>Either pump can maintain circulation alone and switchover is immediate. Any loss of required circulation invalidates the run. Each local failure lasts for the rest of the shift. With no shared supply loss, local failures are independent. Better pumps change each local probability from 10% to 5%. Split feed retains the 10% local probabilities and assumes the residual shared supply loss that stops both pumps occurs at one quarter of the baseline chance.</p>
    <div className="risk-controls">
      <Slider name="Baseline shared interruption probability" value={shared} min={0} max={10} step={0.25}
        onChange={setShared} format={value => value.toFixed(2) + '% per shift'} />
      <Slider name="Residual risk weight" value={weight} min={0} max={100} step={0.5}
        onChange={setWeight} format={value => value + '%'} />
    </div>
    <Metrics items={[
      ['Highest eligible value at this estimate', winners.length ? winners.map(option => option.label).join(' / ') : 'No option passes'],
      ['Hard gate', 'At most ' + percent(riskGate, 1) + ' per shift'],
      ['Risk + labour weights', weight + '% + ' + (100 - weight) + '% = 100%'],
      ['Split feed − better pumps', score(margin)],
      ['Score tie at risk weight', tieLabel],
    ]} />
    <Axes label={'Split feed minus better pumps score against risk weight. Score tie: ' + tieLabel + '. ' + comparison + '.'}
      responsive xLabel="Residual risk weight (%)" yLabel="Score margin" xTicks={[0, 25, 50, 75, 100]}
      yTicks={[-0.6, -0.3, 0, 0.3, 0.6]} xDomain={[0, 100]} yDomain={[-0.6, 0.6]}>
      {(x, y) => <>
        <path d={`M${x(0)} ${y(0)}H${x(100)}`} stroke="var(--text)" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        <path d={`M${x(0)} ${y(start)}L${x(100)} ${y(end)}`} stroke="var(--chart-primary)"
          strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        {switchWeight !== null && <circle cx={x(switchWeight * 100)} cy={y(0)} r="5" fill="var(--plot)" stroke="var(--text)" strokeWidth="2" />}
        <circle cx={x(weight)} cy={y(margin)} r="4" fill="var(--chart-primary)" />
      </>}
    </Axes>
    <p className="lab-caption">{comparison}. The open marker indicates a score tie when one exists. Raw risk governs eligibility. To check acceptance across a credible range, test its upper end with the other model inputs fixed. The risk value scale runs from 1 at 0% to 0 at 5%, and the labour scale from 1 at 20 h to 0 at 60 h. Values are capped at the anchors.</p>
    <LabData label="Inspect the mitigation decision table"
      columns={['Option', 'Campaign labour (h)', 'Shared chance per shift', 'Local chance with intact feed', 'Residual risk per shift', 'Gate', 'Labour value', 'Risk value', 'Weighted value']}
      rows={options.map(option => [
        option.label, option.labour, percent(option.shared, 3), percent(option.local, 1), percent(option.risk, 4),
        option.eligible ? 'Eligible' : 'Over limit', score(option.labourValue), score(option.riskValue), score(option.value),
      ])} />
    <LabData label="Inspect the score margin by weight" columns={['Risk weight', 'Labour weight', 'Split feed − better pumps']}
      rows={weights.map(value => [percent(value, 4), percent(1 - value, 4), score(optionValue(feed, value) - optionValue(pumps, value))])} />
    <p className="lab-caption">Check the 2% baseline shared estimate by counting expected cases out of 10,000 shifts. Better pumps leaves 200 shared and 24.5 local cases, or 2.245%. Split feed leaves 50 shared and 99.5 local cases, or 1.495%.</p>
  </div>;
}
