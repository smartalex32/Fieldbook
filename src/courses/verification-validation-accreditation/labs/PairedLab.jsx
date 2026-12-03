import React, { useState } from 'react';
import { Axes, color, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { agreementMargin, pairedComparison } from './models.js';

const kelvins = value => value.toFixed(3) + ' K';

export default function PairedLab() {
  const [shift, setShift] = useState(0.2);
  const [scale, setScale] = useState(1);
  const { differences, mean, deviation, lower, upper, status } = pairedComparison(shift, scale);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Mean difference" value={shift} min={-1} max={1} step={0.05} format={kelvins} onChange={setShift} />
        <Slider name="Scatter scale" value={scale} min={0.25} max={2} step={0.25}
          format={value => value.toFixed(2) + '×'} onChange={setScale} />
      </div>
      <Axes square label="Ten paired differences and the confidence interval for their mean at position 12"
        xLabel="Pair index (12 is mean)" yLabel="Difference (K)" xDomain={[0.5, 12.8]} yDomain={[-2, 2]}
        xTicks={[1, 5, 10, 12]} yTicks={[-2, -1, 0, 1, 2]}>
        {(x, y) => <>
          {[-agreementMargin, agreementMargin].map(limit => (
            <line key={limit} x1={x(0.5)} x2={x(12.8)} y1={y(limit)} y2={y(limit)}
              stroke={color.amber} strokeWidth="2" strokeDasharray="4 4" />
          ))}
          {differences.map((difference, index) => (
            <circle key={index} cx={x(index + 1)} cy={y(difference)} r="3.5" fill={color.lime} />
          ))}
          <path d={'M' + x(12) + ' ' + y(lower) + 'V' + y(upper) +
            ' M' + (x(12) - 5) + ' ' + y(lower) + 'h10 M' + (x(12) - 5) + ' ' + y(upper) + 'h10'}
            stroke={color.teal} strokeWidth="2" fill="none" />
          <rect x={x(12) - 3} y={y(mean) - 3} width="6" height="6" fill={color.teal} />
        </>}
      </Axes>
      <Legend items={[[ 'Paired differences', color.lime ], [ 'Mean and interval', color.teal ],
        [ '±0.50 K margin (dashed)', color.amber ]]} />
      <div aria-live="polite">
        <Metrics items={[
          ['Sample mean', kelvins(mean)],
          ['Sample standard deviation', kelvins(deviation)],
          ['95% interval for the mean', kelvins(lower) + ' to ' + kelvins(upper)],
          ['Mean-bias criterion', status],
        ]} />
      </div>
      <p className="lab-caption">The controls shift and scale ten fixed synthetic differences. The interval assumes
        independent pairs with approximately normal differences for inference. The rule concerns mean bias at
        one condition.</p>
    </div>
  );
}
