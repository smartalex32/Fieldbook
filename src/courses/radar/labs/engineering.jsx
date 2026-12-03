import React, { useState } from 'react';
import { clockBudget, zeroEventBound } from './models.js';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import './extra.css';

const processingStages = [
  { title: 'Acquire', tone: color.teal },
  { title: 'Compress', tone: 'var(--chart-cyan)' },
  { title: 'Doppler', tone: color.blue },
  { title: 'Detect', tone: 'var(--chart-violet)' },
  { title: 'Publish', tone: color.lime },
];

function Pipeline() {
  const [period, setPeriod] = useState(100);
  const [compute, setCompute] = useState(1);
  const [queue, setQueue] = useState(7);
  const stages = [19, 14 * compute, 22 * compute, 11 * compute, 6 + queue];
  const { total, margin } = clockBudget(stages, period);
  const upper = 50 * Math.ceil(Math.max(period, total) / 50);
  const x = value => 70 + 520 * value / upper;
  let elapsed = 0;
  return <div className="extra-lab">
    <figure className="lab-figure extra-plot">
      <svg viewBox="0 0 623 214" role="img" aria-label="Processing stage timeline with sequential segments and a sample-age deadline">
        {Array.from({ length: upper / 25 + 1 }, (_, i) => i * 25).map(tick => <g key={tick}>
          <path className="gridline" d={`M${x(tick)} 20V169`} /><text x={x(tick)} y="186" textAnchor="middle">{tick}</text>
        </g>)}
        {processingStages.map(({ title, tone }, index) => {
          const start = elapsed;
          elapsed += stages[index];
          return <g key={title}>
            <text x="63" y={34 + 28 * index} textAnchor="end">{title}</text>
            <rect x={x(start)} y={22 + 28 * index} width={x(elapsed) - x(start)} height="16" rx="3" fill={tone} />
          </g>;
        })}
        <path d={`M${x(period)} 17V166`} fill="none" stroke={color.amber} strokeDasharray="5 4" />
        <text x="330" y="206" textAnchor="middle">Time since acquisition started (ms)</text>
      </svg>
    </figure>
    <Legend items={ [['Product deadline', color.amber]] } />
    <div className="lab-controls">
      <Slider name="Frame deadline" min={50} max={180} step={5} value={period} format={v => v + ' ms'} onChange={setPeriod} />
      <Slider name="Compute load multiplier" min={.5} max={2.5} step={.05} value={compute} format={v => fixed(v, 2) + '×'} onChange={setCompute} />
      <Slider name="Publish queue delay" min={0} max={60} value={queue} format={v => v + ' ms'} onChange={setQueue} />
    </div>
    <Metrics items={ [['Sample age at publish', fixed(total) + ' ms'], ['Deadline margin', fixed(margin) + ' ms'], ['Result', margin >= 0 ? 'Within deadline' : 'Late']] } />
    <p className="lab-caption">Stages run in sequence in this simple budget. The true deadline is measured from acquisition time. Pipelining can improve throughput without reducing each product’s age, and real queue delay has a distribution.</p>
  </div>;
}

function Evidence() {
  const [logTrials, setLogTrials] = useState(3);
  const [confidence, setConfidence] = useState(.95);
  const trials = Math.round(10 ** logTrials);
  const probability = zeroEventBound(trials, confidence);
  const points = Array.from({ length: 96 }, (_, i) => 1 + 5 * i / 95);
  const rateLabel = value => value < .001 ? value.toExponential(2) : fixed(value, 4);
  return <div className="extra-lab">
    <Axes label="One-sided probability upper bound for a test with zero failures. Both axes use powers of ten."
      xLabel="Number of independent trials (10ˣ)" yLabel="Upper probability (10ʸ)"
      xDomain={[1, 6]} yDomain={[-6, 0]} xTicks={[1, 2, 3, 4, 5, 6]} yTicks={[-6, -5, -4, -3, -2, -1, 0]}>
      {(x, y) => <>
        <path d={'M' + points.map(point => x(point) + ' ' + y(Math.log10(zeroEventBound(10 ** point, confidence)))).join('L')}
          fill="none" stroke={color.teal} strokeWidth="2.6" />
        <circle cx={x(logTrials)} cy={y(Math.log10(probability))} r="5" fill={color.lime} />
      </>}
    </Axes>
    <div className="lab-controls">
      <Slider name="Independent trials" min={1} max={6} step={.05} value={logTrials}
        format={v => Math.round(10 ** v).toLocaleString('en-US')} onChange={setLogTrials} />
      <Slider name="Confidence level" min={.8} max={.99} step={.01} value={confidence} format={v => fixed(100 * v, 0) + '%'} onChange={setConfidence} />
    </div>
    <Metrics items={ [['Observed failures', '0 / ' + trials.toLocaleString('en-US')], ['Upper event probability', rateLabel(probability)],
      ['Expected failures per million at bound', fixed(probability * 1e6, 2)]] } />
    <p className="lab-caption">If independent trials have a fixed event probability p, the chance of observing zero events is (1 − p)ᴺ. The one-sided bound inverts this expression. Correlation, changing conditions, and biased scenario selection invalidate the simple trial model.</p>
  </div>;
}

export const engineeringLabs = { pipeline: Pipeline, evidence: Evidence };
