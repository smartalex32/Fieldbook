import React, { useState } from 'react';
import { Axes, color, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { baseline, fitLine } from './models.js';

const base = fitLine(baseline);
const at = (line, load) => line.intercept + line.slope * load;

export default function InfluenceLab() {
  const [load, setLoad] = useState(3);
  const [offset, setOffset] = useState(5);
  const reading = at(base, load) + offset;
  const updated = fitLine([...baseline, [load, reading]]);
  const residual = reading - at(updated, load);

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Added load (N)" value={load} min={2} max={10} onChange={setLoad} />
      <Slider name="Offset from baseline fit (mV)" value={offset} min={-5} max={7} onChange={setOffset} />
    </div>
    <Metrics items={[
      ['Baseline slope', base.slope.toFixed(2) + ' mV/N'],
      ['Updated slope', updated.slope.toFixed(2) + ' mV/N'],
      ['Added reading', reading.toFixed(2) + ' mV'],
      ['Added residual', residual.toFixed(2) + ' mV'],
    ]} />
    <Axes square label="Five calibration observations, the added observation and both fitted lines"
      xLabel="Load (N)" yLabel="Output (mV)" xDomain={[0, 11]} xTicks={[0, 2, 4, 6, 8, 10]}
      yDomain={[-2, 32]} yTicks={[0, 8, 16, 24, 32]}>
      {(x, y) => {
        const right = Math.max(5, load);
        return <>
          <line x1={x(1)} y1={y(at(base, 1))} x2={x(5)} y2={y(at(base, 5))}
            stroke={color.teal} strokeWidth="3" strokeDasharray="6 5" />
          <line x1={x(1)} y1={y(at(updated, 1))} x2={x(right)} y2={y(at(updated, right))}
            stroke={color.lime} strokeWidth="3" />
          <line x1={x(load)} y1={y(reading)} x2={x(load)} y2={y(at(updated, load))}
            stroke={color.amber} strokeWidth="2" />
          {baseline.map(([input, output]) => <circle key={input} cx={x(input)} cy={y(output)} r="5" fill={color.teal} />)}
          <path d={'M' + x(load) + ' ' + (y(reading) - 7) + 'l7 7-7 7-7-7Z'} fill={color.amber} />
        </>;
      }}
    </Axes>
    <Legend items={[['Baseline fit (dashed)', color.teal], ['Updated fit (solid)', color.lime], ['Added reading (diamond)', color.amber]]} />
    <p className="lab-caption">Both lines use unweighted least squares with an intercept. The five baseline readings stay fixed. Moving the added point illustrates how one observation can change a fit, even if its residual is small. The lines end at the observed limits for their respective fits.</p>
  </div>;
}
