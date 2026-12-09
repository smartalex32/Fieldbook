import React, { useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { pertEstimate } from './estimate-model.js';
import './project-labs.css';

const formatDays = value => value.toFixed(3).replace(/\.?0+$/, '') + ' working days';

export default function EstimateLab() {
  const [optimistic, setOptimistic] = useState(2);
  const [mostLikely, setMostLikely] = useState(3);
  const [pessimistic, setPessimistic] = useState(4);
  const { expected, spread } = pertEstimate(optimistic, mostLikely, pessimistic);
  const maxPessimistic = 12;
  const lower = pertEstimate(optimistic, mostLikely, mostLikely);
  const upper = pertEstimate(optimistic, mostLikely, maxPessimistic);

  return <div className="extra-lab tpm-lab">
    <p>Estimate the same Birch fixture under one working calendar and fixed scope and capacity. Use 2 days for smooth alignment, 3 days for routine alignment and a longer pessimistic estimate when repeated checks are plausible. The controls preserve the order of the estimates.</p>
    <div className="tpm-controls">
      <Slider name="Optimistic duration" value={optimistic} min={1} max={mostLikely} onChange={setOptimistic} format={formatDays} />
      <Slider name="Most likely duration" value={mostLikely} min={optimistic} max={pessimistic} onChange={setMostLikely} format={formatDays} />
      <Slider name="Pessimistic duration" value={pessimistic} min={mostLikely} max={maxPessimistic} onChange={setPessimistic} format={formatDays} />
    </div>
    <Metrics items={[
      ['Baseline inputs', '2 / 3 / 4 working days'],
      ['Baseline mean and spread', '3 / 0.333 working days'],
      ['Selected mean', formatDays(expected)],
      ['Selected spread', formatDays(spread)],
    ]} />
    <Axes responsive xLabel="Pessimistic input (working days)" yLabel="Result (working days)"
      label={'Expected duration ' + formatDays(expected) + ' and classical spread ' + formatDays(spread) + ' at the selected inputs.'}
      xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 3, 6, 9, 12]} xDomain={[0, 12]} yDomain={[0, 12]}>
      {(x, y) => <>
        <path d={`M${x(mostLikely)} ${y(lower.expected)}L${x(maxPessimistic)} ${y(upper.expected)}`}
          fill="none" stroke="var(--chart-primary)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        <path d={`M${x(mostLikely)} ${y(lower.spread)}L${x(maxPessimistic)} ${y(upper.spread)}`}
          fill="none" stroke="var(--chart-secondary)" strokeWidth="2.5" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
        <circle cx={x(pessimistic)} cy={y(expected)} r="5" fill="var(--chart-primary)" />
        <rect x={x(pessimistic) - 4} y={y(spread) - 4} width="8" height="8" fill="var(--chart-secondary)" />
      </>}
    </Axes>
    <p className="lab-caption">The solid line and circle show the expected duration. The dashed line and square show the spread approximation. Each curve holds the optimistic and most likely durations at the selected values. Use the mean as one scheduling input in a separate scenario.</p>
  </div>;
}
