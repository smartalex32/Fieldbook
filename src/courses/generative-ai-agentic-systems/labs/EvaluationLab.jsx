import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { percent, Select } from './controls.jsx';
import { evaluatePolicy } from './models.js';

const dollars = value => value === null ? 'Undefined' : value.toFixed(4) + ' USD';

export default function EvaluationLab() {
  const [policy, setPolicy] = useState('grounded');
  const [trial, setTrial] = useState(1);
  const [outputRate, setOutputRate] = useState(8);
  const outcome = evaluatePolicy(policy, trial, 2, outputRate);
  return <>
    <div className="lab-controls">
      <Select name="Policy" value={policy} onChange={setPolicy} options={ [['lookup', 'Fixed lookup'], ['grounded', 'Grounded draft'], ['review', 'Draft plus review']]} />
      <Slider name="Recorded trial" min={1} max={2} value={trial} onChange={setTrial} />
      <Slider name="Output price (USD per million tokens)" min={0} max={16} value={outputRate} onChange={setOutputRate} />
    </div>
    <Metrics items={[
      ['Task success', percent(outcome.successRate)], ['Token charges', dollars(outcome.cost)], ['Cost per success', dollars(outcome.perSuccess)],
    ]} />
    <ul>{outcome.results.map(({ name, passed }) => <li key={name}>{name} · {passed ? 'Pass' : 'Fail'}</li>)}</ul>
    <p>The four outcomes per trial are recorded synthetic examples. Input costs 2 USD per million tokens. The fixed lookup incurs no model call charges. Infrastructure and tool costs are excluded.</p>
  </>;
}
