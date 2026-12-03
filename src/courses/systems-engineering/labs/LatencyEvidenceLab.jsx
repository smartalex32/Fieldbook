import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { classifyLatency, latencyLimitTenths } from './models.js';

const seconds = tenths => (tenths / 10).toFixed(1) + ' s';

export default function LatencyEvidenceLab() {
  const [elapsed, setElapsed] = useState(27);
  const [bound, setBound] = useState(2);
  const { lower, upper, status } = classifyLatency(elapsed, bound);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Observed elapsed time" value={elapsed} min={0} max={45} format={seconds} onChange={setElapsed} />
        <Slider name="Absolute error bound" value={bound} min={0} max={10} format={seconds} onChange={setBound} />
      </div>
      <div aria-live="polite">
        <Metrics items={[
          ['Feasible elapsed time', seconds(lower) + ' to ' + seconds(upper)],
          ['Maximum allowed', seconds(latencyLimitTenths)],
          ['Decision for this run', status],
        ]} />
      </div>
      <p className="lab-caption">The bounds assume one observed duration with a justified symmetric absolute error bound.
        True time cannot be negative. The limit is inclusive, so an interval that includes 3.0 s
        and times above it remains inconclusive. This lab classifies a single run.</p>
    </div>
  );
}
