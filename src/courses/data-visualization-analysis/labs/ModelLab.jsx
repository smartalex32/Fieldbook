import React, { useState } from 'react';
import { Axes, color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Choice } from './Controls.jsx';
import { compareForecasts, intervalHalfWidth } from './models.js';

const cases = [1, 2, 3, 4, 5, 6, 7, 8];
const metric = value => value.toFixed(2) + ' K';

export default function ModelLab() {
  const [candidate, setCandidate] = useState('candidate');
  const [regime, setRegime] = useState('All');
  const [target, setTarget] = useState('mean');
  const [noiseK, setNoiseK] = useState(1.5);
  const halfWidthK = intervalHalfWidth(noiseK, target);
  const { rows, maeK, biasK, inside } = compareForecasts(candidate, regime, halfWidthK);

  return <div className="extra-lab">
    <div className="visualization-controls">
      <Choice label="Forecast" value={candidate} onChange={setCandidate} options={[[ 'baseline', 'Baseline'], ['candidate', 'Candidate']]} />
      <Choice label="Held-out regime" value={regime} onChange={setRegime} options={['All', 'Calm', 'Windy'].map(name => [name, name])} />
      <Choice label="Interval target" value={target} onChange={setTarget}
        options={[[ 'mean', 'Mean interval'], ['prediction', 'Prediction interval']]} />
      <Slider name="Assumed noise standard deviation" value={noiseK} min={0} max={3} step={0.25}
        format={metric} onChange={setNoiseK} />
    </div>
    <div aria-live="polite"><Metrics items={[
      ['Mean absolute error', metric(maeK)],
      ['Mean residual', metric(biasK)],
      ['95% pointwise half-width', metric(halfWidthK)],
      ...(target === 'prediction' ? [['Observed values inside prediction interval', inside + ' / ' + rows.length]] : []),
    ]} /></div>
    <Axes responsive label="Observed temperatures as circles and predictions as crosses with pointwise interval whiskers"
      xLabel="Held-out case" xDomain={[0.5, 8.5]} xTicks={cases} yLabel="Temperature (°C)"
      yDomain={[9, 35]} yTicks={[10, 15, 20, 25, 30, 35]}>
      {(x, y) => rows.map(({ id, caseNumber, observedC, estimateC }) => {
        const centre = x(caseNumber);
        const top = y(estimateC + halfWidthK);
        const bottom = y(estimateC - halfWidthK);
        const estimate = y(estimateC);
        return <g key={id}>
          <path d={`M${centre - 5} ${top}h10M${centre} ${top}V${bottom}m-5 0h10`}
            stroke={color.teal} strokeWidth="2" fill="none" />
          <path d={`M${centre - 4} ${estimate - 4}l8 8m0 -8l-8 8`} stroke={color.teal} strokeWidth="2" />
          <circle cx={centre + 8} cy={y(observedC)} r="4" fill={color.amber} />
        </g>;
      })}
    </Axes>
    <Axes responsive label="Observed minus predicted residuals for the displayed forecast and regime"
      xLabel="Held-out case" xDomain={[0.5, 8.5]} xTicks={cases} yLabel="Residual (K)"
      yDomain={[-5, 5]} yTicks={[-4, -2, 0, 2, 4]}>
      {(x, y) => <>
        <line x1={x(0.5)} x2={x(8.5)} y1={y(0)} y2={y(0)} stroke={color.muted} strokeDasharray="5 4" />
        {rows.map(({ id, caseNumber, residualK }) =>
          <circle key={id} cx={x(caseNumber)} cy={y(residualK)} r="5" fill={color.teal} />)}
      </>}
    </Axes>
    <details className="visualization-details">
      <summary>Read case values and residuals</summary>
      <ul>{rows.map(row => <li key={row.id}>{row.id}, {row.station} {row.regime.toLowerCase()}, observed {row.observedC} °C, predicted {row.estimateC} °C, residual {metric(row.residualK)}</li>)}</ul>
    </details>
    <p className="lab-caption">Circles in the temperature panel are nudged sideways so predictions and interval whiskers stay visible. Both intervals use four independent Gaussian calibration errors, fixed model shape and known noise. The mean interval estimates a mean response. The prediction interval adds an independent new error, and its inside count describes only the displayed cases.</p>
  </div>;
}
