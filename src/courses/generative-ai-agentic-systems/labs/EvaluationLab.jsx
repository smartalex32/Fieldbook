import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Lines, tone } from '../parts.jsx';
import { Bench, percent, Result } from './bench.jsx';
import { evaluatePolicy } from './models.js';

const names = { lookup: 'Fixed lookup', grounded: 'Grounded draft', review: 'Draft plus review' };
const short = { lookup: 'Lookup', grounded: 'Draft', review: 'Review' };
const dollars = value => value === null ? 'Undefined' : value.toFixed(4) + ' USD';
// Dearest setting of the lab: draft plus review at 16 USD per million output tokens.
const highestCost = evaluatePolicy('review', 1, 2, 16).cost;

function ScoreSheet({ policy, trial, outputRate }) {
  const runs = Object.keys(names).map(key => ({ key, ...evaluatePolicy(key, trial, 2, outputRate) }));
  return <Drawing height={284} maxWidth={560} label={runs.map(run => `${names[run.key]} passes ${run.successes} of 4 and costs ${dollars(run.cost)}`).join('. ')}>
    {width => {
      const left = 98;
      const w = (width - left - 4) / 3;
      return <>
        {runs.map(({ key }, column) => <g key={key}>
          {key === policy && <rect x={left + column * w + 2} y="4" width={w - 4} height="276" rx="6" fill={tone.ask} fillOpacity=".08" stroke={tone.ask} strokeWidth="2" />}
          <Label x={left + (column + 0.5) * w} y={22} size={13} weight={key === policy ? 750 : 600}>{short[key]}</Label>
        </g>)}
        {runs[0].results.map(({ name }, row) => <g key={name}>
          <Lines x={6} y={46 + row * 42} anchor="start" lines={name.split(' ')} gap={15} />
          <line x1="4" x2={width - 4} y1={70 + row * 42} y2={70 + row * 42} stroke={c.grid} />
          {runs.map(({ key, results }, column) => {
            const x = left + (column + 0.5) * w;
            return results[row].passed ? <Tick key={key} x={x} y={49 + row * 42} size={7} /> : <Cross key={key} x={x} y={49 + row * 42} />;
          })}
        </g>)}
        <Label x={6} y={222} anchor="start" size={13} weight={700}>Passed</Label>
        <Label x={6} y={248} anchor="start" size={13} weight={700}>Charges</Label>
        {runs.map(({ key, successes, cost }, column) => <g key={key}>
          <Label x={left + (column + 0.5) * w} y={222} mono>{successes}/4</Label>
          <rect x={left + column * w + 8} y="234" width={cost / highestCost * (w - 16)} height="18" fill={tone.limit} fillOpacity=".4" stroke={tone.limit} />
          <Label x={left + (column + 0.5) * w} y={270} size={13} tone={c.muted}>{cost ? cost.toFixed(4) : '0'}</Label>
        </g>)}
      </>;
    }}
  </Drawing>;
}

export default function EvaluationLab() {
  const [policy, setPolicy] = useState('grounded');
  const [trial, setTrial] = useState(1);
  const [outputRate, setOutputRate] = useState(8);
  const { successes, successRate, cost, perSuccess, results } = evaluatePolicy(policy, trial, 2, outputRate);
  const failed = results.filter(({ passed }) => !passed).map(({ name }) => name.toLowerCase());
  return <Bench>
    <PlotStage formula="same four cases for all three" status={`${successes} of 4 passed`} tone={successes === 4 ? 'success' : 'signal'}>
      <ScoreSheet policy={policy} trial={trial} outputRate={outputRate} />
    </PlotStage>
    <ControlGroup title="Comparison">
      <Segmented label="Policy" value={policy} onChange={setPolicy} options={Object.entries(short)} />
      <Slider name="Recorded trial" min={1} max={2} value={trial} onChange={setTrial} />
      <Slider name="Output price (USD per million tokens)" min={0} max={16} value={outputRate} onChange={setOutputRate} />
    </ControlGroup>
    <Result items={[['Task success', percent(successRate)], ['Token charges', dollars(cost)], ['Cost per success', dollars(perSuccess)]]}>
      {failed.length ? `${names[policy]} fails the ${failed.join(' and the ')} in trial ${trial}.` : `${names[policy]} passes every case in trial ${trial}. Look at the other trial before you trust it.`}
    </Result>
    <p className="lab-caption">The results are invented recordings. Input costs 2 USD per million tokens. The lookup calls no model, and server costs are left out.</p>
  </Bench>;
}
