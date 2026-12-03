import React, { useState } from 'react';
import { Axes, color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { binomialMasses, proportionStandardError } from './models.js';

const percent = value => value + '%';

export default function PrecisionLab() {
  const [sampleSize, setSampleSize] = useState(10);
  const [eventRate, setEventRate] = useState(30);
  const p = eventRate / 100;
  const masses = binomialMasses(sampleSize, p);
  const standardError = proportionStandardError(sampleSize, p);
  const verticalStep = Math.max(5, Math.ceil(Math.max(...masses) * 100 / 20) * 5);
  const verticalMax = verticalStep * 4;

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Sample size (trials)" value={sampleSize} min={5} max={80} step={5} onChange={setSampleSize} />
      <Slider name="Event probability (%)" value={eventRate} min={5} max={95} step={5} format={percent} onChange={setEventRate} />
    </div>
    <Metrics items={[
      ['Expected sample proportion', percent(eventRate)],
      ['Standard error', (100 * standardError).toFixed(2) + ' percentage points'],
      ['Step between attainable proportions', (100 / sampleSize).toFixed(2) + ' percentage points'],
    ]} />
    <Axes square label={'Exact distribution for ' + sampleSize + ' trials at ' + percent(eventRate) + ' event probability'}
      xLabel="Sample proportion (%)" yLabel="Probability mass (%)"
      xDomain={[-5, 105]} xTicks={[0, 25, 50, 75, 100]}
      yDomain={[0, verticalMax]} yTicks={[0, verticalStep, verticalStep * 2, verticalStep * 3, verticalMax]}>
      {(x, y) => {
        const halfWidth = Math.min(12, (x(100) - x(0)) / sampleSize * 0.32);
        return <>
          <path d={'M' + x(eventRate) + ' ' + y(0) + 'V' + y(verticalMax)} stroke={color.muted} strokeDasharray="4 4" />
          {masses.map((mass, k) => <rect key={k} x={x(100 * k / sampleSize) - halfWidth} y={y(100 * mass)}
            width={2 * halfWidth} height={y(0) - y(100 * mass)} fill={color.lime} />)}
        </>;
      }}
    </Axes>
    <p className="lab-caption">Each bar is exact probability mass for one reachable sample proportion, assuming independent trials with a common event probability. The dashed line marks that probability. The vertical scale adjusts to the tallest bar. Use the horizontal spread and standard error to compare precision across sample sizes.</p>
  </div>;
}
